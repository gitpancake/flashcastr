import { createClient } from 'redis';

let client: ReturnType<typeof createClient> | null = null;

export async function getRedisClient() {
  if (!client) {
    if (!process.env.REDIS_URL) {
      console.error('[DEBUG] REDIS_URL environment variable is not set');
      throw new Error('REDIS_URL environment variable is not set');
    }

    client = createClient({
      url: process.env.REDIS_URL,
    });

    client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    await client.connect();
  }

  return client;
}

const EXPERIMENTAL_USERS_KEY = 'experimental_users';

async function withExperimentalUserFallback<T>(
  action: () => Promise<T>,
  fallback: T,
  errorLabel: string
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    console.error(errorLabel, error);
    return fallback;
  }
}

export async function getExperimentalUsersRedis(): Promise<number[]> {
  return withExperimentalUserFallback(async () => {
    const redis = await getRedisClient();
    const users = await redis.sMembers(EXPERIMENTAL_USERS_KEY);
    return Array.isArray(users) ? users.map(fid => parseInt(fid as string, 10)).filter(fid => !isNaN(fid)) : [];
  }, [], 'Error getting experimental users:');
}

export async function addExperimentalUserRedis(fid: number): Promise<boolean> {
  return withExperimentalUserFallback(async () => {
    const redis = await getRedisClient();
    const result = await redis.sAdd(EXPERIMENTAL_USERS_KEY, fid.toString());
    return result === 1;
  }, false, 'Error adding experimental user:');
}

export async function removeExperimentalUserRedis(fid: number): Promise<boolean> {
  return withExperimentalUserFallback(async () => {
    const redis = await getRedisClient();
    const result = await redis.sRem(EXPERIMENTAL_USERS_KEY, fid.toString());
    return result === 1;
  }, false, 'Error removing experimental user:');
}

export async function isExperimentalUserRedis(fid: number): Promise<boolean> {
  return withExperimentalUserFallback(async () => {
    const redis = await getRedisClient();
    const result = await redis.sIsMember(EXPERIMENTAL_USERS_KEY, fid.toString());
    return result === 1;
  }, false, 'Error checking experimental user:');
}

export async function closeRedisConnection() {
  if (client) {
    await client.disconnect();
    client = null;
  }
}
