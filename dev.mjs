import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { siteName } from './stories.mjs';
import { extname, resolve, sep } from 'node:path';

const port = Number(process.env.PORT || 4173);
process.env.SITE_URL ||= `http://localhost:${port}`;
await import('./build.mjs');

const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
createServer(async (request, response) => {
  try {
    const url = new URL(request.url, process.env.SITE_URL);
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Unknown path');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': types['.html'] }).end(await readFile(resolve(root, '404.html')));
  }
}).listen(port, '127.0.0.1', () => console.log(`${siteName} running at http://localhost:${port}`));
