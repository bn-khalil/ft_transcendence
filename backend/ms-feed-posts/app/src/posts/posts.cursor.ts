import { BadRequestException } from '@nestjs/common'
import { isUUID } from 'class-validator';



export function encodeCursor(post: { createdAt: Date; id: string }): string {
  const payload = JSON.stringify({
    timestamp: post.createdAt.getTime(),
    id: post.id,
  });
  return Buffer.from(payload, 'utf8').toString('base64url');
}

export function decodeCursor(cursorToken: string): { timestamp: number; id: string } {
  try {
    const json = Buffer.from(cursorToken, 'base64url').toString('utf8');
    const parsed = JSON.parse(json);

    if (
      typeof parsed.timestamp !== 'number' ||
      !Number.isFinite(parsed.timestamp) ||
      !isUUID(parsed.id)
    ) {
      throw new Error();
    }

    return { timestamp: parsed.timestamp, id: parsed.id };
  } catch {
    throw new BadRequestException('Invalid cursor');
  }
}

export function encodeFriendFirstCursor(post: { createdAt: Date; id: string }, isFriend: boolean): string {
  const payload = JSON.stringify({
    timestamp: post.createdAt.getTime(),
    id: post.id,
    isFriend,
  });
  return Buffer.from(payload, 'utf8').toString('base64url');
}

export function decodeFriendFirstCursor(cursorToken: string): { timestamp: number; id: string; isFriend: boolean } {
  try {
    const json = Buffer.from(cursorToken, 'base64url').toString('utf8');
    const parsed = JSON.parse(json);
    if (
      typeof parsed.timestamp !== 'number' ||
      !Number.isFinite(parsed.timestamp) ||
      !isUUID(parsed.id) ||
      typeof parsed.isFriend !== 'boolean'
    ) throw new Error();
    return { timestamp: parsed.timestamp, id: parsed.id, isFriend: parsed.isFriend };
  } catch {
    throw new BadRequestException('Invalid cursor');
  }
}

export function encodeOffsetCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ offset }), 'utf8').toString('base64url');
}

export function decodeOffsetCursor(cursorToken: string): { offset: number } {
  try {
    const json = Buffer.from(cursorToken, 'base64url').toString('utf8');
    const parsed = JSON.parse(json);
    if (typeof parsed.offset !== 'number' || !Number.isFinite(parsed.offset) || parsed.offset < 0) {
      throw new Error();
    }
    return { offset: parsed.offset };
  } catch {
    throw new BadRequestException('Invalid cursor');
  }
}
