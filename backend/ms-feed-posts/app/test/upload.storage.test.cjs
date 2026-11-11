const assert = require('node:assert/strict');
const { test } = require('node:test');
const express = require('express');
const multer = require('multer');
const request = require('supertest');
const http = require('node:http');
const { PassThrough } = require('node:stream');
const { UploadStorage } = require('../dist/attachments/upload.storage');

function app(storage = new UploadStorage(10), fileSize = 8) {
  const server = express();
  server.post('/upload', multer({ storage, limits: { fileSize, fields: 0 } }).array('files'), (req, res) => {
    res.status(201).json(req.files.map(file => ({ size: file.size, text: file.buffer.toString() })));
  });
  server.use((error, _req, res, _next) => {
    res.status(error.getStatus?.() || (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400)).json({ message: error.message });
  });
  return server;
}

test('allows exact combined limit across files', async () => {
  const response = await request(app()).post('/upload')
    .attach('files', Buffer.from('123456'), 'one.txt')
    .attach('files', Buffer.from('7890'), 'two.txt');
  assert.equal(response.status, 201);
  assert.deepEqual(response.body, [{ size: 6, text: '123456' }, { size: 4, text: '7890' }]);
});

test('rejects combined overflow and removes already buffered files', async () => {
  class TrackingStorage extends UploadStorage {
    removed = [];
    _removeFile(req, file, callback) {
      super._removeFile(req, file, error => {
        this.removed.push(file);
        callback(error);
      });
    }
  }
  const storage = new TrackingStorage(10);
  const response = await request(app(storage)).post('/upload')
    .attach('files', Buffer.from('123456'), 'one.txt')
    .attach('files', Buffer.from('78901'), 'two.txt');
  assert.equal(response.status, 413);
  assert.equal(storage.removed.length, 1);
  assert.equal(storage.removed[0].buffer, undefined);
});

test('keeps request budgets independent after success and failure', async () => {
  const server = app();
  const responses = await Promise.all([
    request(server).post('/upload').attach('files', Buffer.alloc(8), 'one.txt'),
    request(server).post('/upload').attach('files', Buffer.alloc(8), 'two.txt'),
  ]);
  assert.ok(responses.every(response => response.status === 201));
  await request(server).post('/upload').attach('files', Buffer.alloc(8), 'one.txt')
    .attach('files', Buffer.alloc(3), 'two.txt').expect(413);
  await request(server).post('/upload').attach('files', Buffer.alloc(8), 'next.txt').expect(201);
});

test('still enforces individual file limit', async () => {
  await request(app()).post('/upload').attach('files', Buffer.alloc(9), 'large.txt').expect(413);
});

test('enforces aggregate limit without Content-Length', async () => {
  const server = app(new UploadStorage(10), 20).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const status = await new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: server.address().port, path: '/upload', method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data; boundary=test', 'Transfer-Encoding': 'chunked' },
      }, res => { res.resume(); res.once('end', () => resolve(res.statusCode)); });
      req.on('error', reject);
      req.write('--test\r\nContent-Disposition: form-data; name="files"; filename="test.txt"\r\nContent-Type: text/plain\r\n\r\n');
      req.write('123456');
      req.write('78901');
      req.end('\r\n--test--\r\n');
    });
    assert.equal(status, 413);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('reports stream failure once without returning a partial buffer', async () => {
  const stream = new PassThrough();
  let calls = 0;
  const result = new Promise(resolve => new UploadStorage(10)._handleFile({}, { stream }, (error, info) => {
    calls++;
    resolve({ error, info });
  }));
  stream.write('123');
  stream.destroy(new Error('Upload interrupted'));
  const { error, info } = await result;
  assert.equal(error.message, 'Upload interrupted');
  assert.equal(info, undefined);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
});
