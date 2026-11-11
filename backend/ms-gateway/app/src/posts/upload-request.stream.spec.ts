import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { UploadRequestStream } from './upload-request.stream';

async function forward(chunks: Buffer[], maxBytes: number): Promise<Buffer> {
  const output: Buffer[] = [];
  await pipeline(
    Readable.from(chunks),
    new UploadRequestStream(maxBytes),
    new Writable({ write(chunk, _encoding, done) { output.push(chunk); done(); } }),
  );
  return Buffer.concat(output);
}

describe('UploadRequestStream', () => {
  it('preserves bytes at the exact limit', async () => {
    await expect(forward([Buffer.from('123'), Buffer.from('45')], 5))
      .resolves.toEqual(Buffer.from('12345'));
  });

  it('rejects aggregate overflow across chunks with 413', async () => {
    await expect(forward([Buffer.alloc(3), Buffer.alloc(3)], 5))
      .rejects.toMatchObject({ status: 413 });
  });

  it('rejects an oversized first chunk', async () => {
    await expect(forward([Buffer.alloc(6)], 5))
      .rejects.toMatchObject({ status: 413 });
  });

  it('keeps concurrent request budgets separate', async () => {
    const results = await Promise.all([forward([Buffer.alloc(5)], 5), forward([Buffer.alloc(5)], 5)]);
    expect(results.map(buffer => buffer.length)).toEqual([5, 5]);
  });
});
