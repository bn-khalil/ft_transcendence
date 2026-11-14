import { PayloadTooLargeException } from '@nestjs/common';
import type { Request } from 'express';
import type { StorageEngine } from 'multer';
import { pipeline, Writable } from 'node:stream';
import { MAX_TOTAL_BYTES_PER_POST } from './attachments.constants';

export class UploadStorage implements StorageEngine {
  private readonly requests = new WeakMap<Request, { bytes: number; error?: Error }>();

  constructor(private readonly maxBytes = MAX_TOTAL_BYTES_PER_POST) {}

  _handleFile(
    req: Request,
    file: Express.Multer.File,
    callback: (error?: Error | null, info?: Partial<Express.Multer.File>) => void,
  ): void {
    let state = this.requests.get(req);
    if (!state) {
      state = { bytes: 0 };
      this.requests.set(req, state);
    }
    const budget = state;
    let chunks: Buffer[] = [];
    let size = 0;
    const maxBytes = this.maxBytes;

    const output = new Writable({
      write(chunk: Buffer, _encoding, done) {
        if (budget.error) return done(budget.error);
        if (budget.bytes + chunk.length > maxBytes) {
          budget.error = new PayloadTooLargeException('Upload exceeds the combined size limit');
          return done(budget.error);
        }
        budget.bytes += chunk.length;
        size += chunk.length;
        chunks.push(chunk);
        done();
      },
    });
    const onLimit = () => {
      budget.error = new PayloadTooLargeException('File exceeds its size limit');
      output.destroy(budget.error);
    };
    file.stream.once('limit', onLimit);

    pipeline(file.stream, output, error => {
      file.stream.removeListener('limit', onLimit);
      if (error) {
        budget.error ??= error;
        chunks = [];
        callback(error);
        return;
      }
      const buffer = Buffer.concat(chunks, size);
      chunks = [];
      callback(null, { buffer, size });
    });
  }

  _removeFile(
    _req: Request,
    file: Express.Multer.File,
    callback: (error: Error | null) => void,
  ): void {
    delete (file as Partial<Express.Multer.File>).buffer;
    callback(null);
  }
}
