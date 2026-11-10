import { BadRequestException } from '@nestjs/common'
import { isUUID } from 'class-validator';
import { error } from 'console';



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
