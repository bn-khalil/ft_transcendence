import { PayloadTooLargeException } from '@nestjs/common';
import { Transform } from 'node:stream';
import type { TransformCallback } from 'node:stream';

// File data is capped at 100 MiB by the feed; allow 1 MiB for multipart headers.
export const MAX_UPLOAD_REQUEST_BYTES = 101 * 1024 * 1024;

export class UploadRequestStream extends Transform {
  private bytes = 0;

  constructor(private readonly maxBytes = MAX_UPLOAD_REQUEST_BYTES) {
    super();
  }

  _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.bytes += chunk.length;
    if (this.bytes > this.maxBytes) {
      callback(new PayloadTooLargeException('Upload request exceeds the size limit'));
      return;
    }
    callback(null, chunk);
  }
}
