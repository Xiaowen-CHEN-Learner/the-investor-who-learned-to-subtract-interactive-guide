// A small static file server for the docs/ folder. No dependencies.
//
//   node tools/serve.mjs                 serves docs/ at http://localhost:4173
//   node tools/serve.mjs --port 8080     use another port (or set PORT)
//   node tools/serve.mjs --host 0.0.0.0  also answer other devices on your network,
//                                        for example a phone (or set HOST)
//   node tools/serve.mjs --dir DIR       serve another folder
//
// By default only this computer can reach the server.

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

export function createStaticServer(rootDir) {
  const root = path.resolve(rootDir);
  return createServer(async (req, res) => {
    const send = (status, body, type = 'text/plain; charset=utf-8') => {
      res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
      res.end(body);
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'Method not allowed');
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      return send(400, 'Bad request');
    }
    let file = path.join(root, pathname);
    // Never serve anything outside the root folder.
    if (file !== root && !file.startsWith(root + path.sep)) return send(403, 'Forbidden');
    try {
      let info = await stat(file);
      if (info.isDirectory()) {
        if (!pathname.endsWith('/')) {
          res.writeHead(301, { Location: `${pathname}/` });
          return res.end();
        }
        file = path.join(file, 'index.html');
        info = await stat(file);
      }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Content-Length': info.size,
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') return res.end();
      createReadStream(file).pipe(res);
    } catch {
      send(404, 'Not found');
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const option = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > -1 ? process.argv[i + 1] : undefined;
  };
  const dir = option('dir') ? path.resolve(option('dir')) : path.resolve(here, '..', 'docs');
  const port = Number(option('port') ?? process.env.PORT) || 4173;
  const host = option('host') ?? process.env.HOST ?? 'localhost';
  const open = host === '0.0.0.0' || host === '::';
  const server = createStaticServer(dir);
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Try another one:  npm start -- --port ${port + 1}`);
    } else {
      console.error(err.message);
    }
    process.exit(1);
  });
  server.listen(port, host, () => {
    console.log(`Serving ${path.relative(process.cwd(), dir) || '.'} at http://${open ? 'localhost' : host}:${port}`);
    if (open) console.log(`Other devices on your network can use http://<this computer's address>:${port}`);
    console.log('Press Ctrl+C to stop.');
  });
}
