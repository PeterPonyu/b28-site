/** Serves ../docs under the address the site has on GitHub Pages, with its 404 page: `node serve.mjs`. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { base } from '../scripts/site.mjs';

const docs = new URL('../docs/', import.meta.url), port = Number(process.env.PORT || 4173);
const kinds = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://127.0.0.1');
  const send = async (file, status) => {
    const body = await readFile(new URL(file, docs));
    response.writeHead(status, { 'content-type': kinds[file.split('.').pop()] ?? 'text/plain' }).end(body);
  };
  try {
    if (!pathname.startsWith(base)) throw new Error('outside the site');
    await send(pathname.slice(base.length).replace(/(^|\/)$/, '$1index.html'), 200);
  } catch {
    await send('404.html', 404);
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${base}`));
