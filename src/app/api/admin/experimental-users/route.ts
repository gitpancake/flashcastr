import { NextResponse } from 'next/server';
import {
  getExperimentalUsersRedis,
  addExperimentalUserRedis,
  removeExperimentalUserRedis
} from '~/lib/redis';
import { readJsonBody, withApiGuard } from '~/lib/apiGuard';
import { FEATURES } from '~/lib/constants';

async function readUserFid(request: Request): Promise<number | null> {
  const body = (await readJsonBody(request)) as { userFid?: unknown } | null;
  const userFid = body?.userFid;
  return userFid && typeof userFid === 'number' ? userFid : null;
}

export const GET = withApiGuard(async () => {
  const users = await getExperimentalUsersRedis();
  return NextResponse.json({ success: true, users });
}, { admin: true });

export const POST = withApiGuard(async (request, { fid: adminFid }) => {
  const userFid = await readUserFid(request);
  if (userFid === null) {
    return NextResponse.json({ error: 'Valid userFid is required' }, { status: 400 });
  }

  if (userFid === FEATURES.ADMIN_FID) {
    return NextResponse.json({ error: 'Cannot add admin to experimental users' }, { status: 400 });
  }

  const wasAdded = await addExperimentalUserRedis(userFid);
  if (!wasAdded) {
    return NextResponse.json({
      success: false,
      message: `User ${userFid} is already an experimental user`
    });
  }

  console.log(`[ADMIN] Added experimental user: ${userFid} by admin: ${adminFid}`);
  return NextResponse.json({
    success: true,
    message: `Added user ${userFid} to experimental users`,
    userFid
  });
}, { admin: true });

export const DELETE = withApiGuard(async (request, { fid: adminFid }) => {
  const userFid = await readUserFid(request);
  if (userFid === null) {
    return NextResponse.json({ error: 'Valid userFid is required' }, { status: 400 });
  }

  const wasRemoved = await removeExperimentalUserRedis(userFid);
  if (!wasRemoved) {
    return NextResponse.json({
      success: false,
      message: `User ${userFid} was not an experimental user`
    });
  }

  console.log(`[ADMIN] Removed experimental user: ${userFid} by admin: ${adminFid}`);
  return NextResponse.json({
    success: true,
    message: `Removed user ${userFid} from experimental users`,
    userFid
  });
}, { admin: true });
