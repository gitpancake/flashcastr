import { createClient } from 'redis';

type RedisClient = ReturnType<typeof createClient>;

const CONNECT_TIMEOUT_MS = 3000;

let client: RedisClient | null = null;
let pendingConnect: Promise<RedisClient> | null = null;

async function connectNewClient(): Promise<RedisClient> {
  if (!process.env.REDIS_URL) {
    throw new Error('REDIS_URL environment variable is not set');
  }

  const newClient = createClient({
    url: process.env.REDIS_URL,
    socket: {
      connectTimeout: CONNECT_TIMEOUT_MS,
      reconnectStrategy: false,
    },
  });

  newClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  await newClient.connect();
  return newClient;
}

export async function getRedisClient(): Promise<RedisClient> {
  if (client && client.isOpen !== false) return client;
  client = null;

  pendingConnect ??= connectNewClient().finally(() => {
    pendingConnect = null;
  });
  client = await pendingConnect;
  return client;
}

const EXPERIMENTAL_USERS_KEY = 'experimental_users';

export async function getExperimentalUsersRedis(): Promise<number[]> {
  const redis = await getRedisClient();
  const users = await redis.sMembers(EXPERIMENTAL_USERS_KEY);
  return Array.isArray(users) ? users.map(fid => parseInt(fid as string, 10)).filter(fid => !isNaN(fid)) : [];
}

export async function addExperimentalUserRedis(fid: number): Promise<boolean> {
  const redis = await getRedisClient();
  const result = await redis.sAdd(EXPERIMENTAL_USERS_KEY, fid.toString());
  return result === 1;
}

export async function removeExperimentalUserRedis(fid: number): Promise<boolean> {
  const redis = await getRedisClient();
  const result = await redis.sRem(EXPERIMENTAL_USERS_KEY, fid.toString());
  return result === 1;
}
