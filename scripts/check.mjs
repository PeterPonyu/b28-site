/** Looks through docs/ before it is published: kinds of files, links, numbers and words. Run it with `node scripts/check.mjs`. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { base, links, numbers, words } from './site.mjs';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const files = readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => statSync(root + f).isFile());
const pages = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(root + f, 'utf8')]));
const faults = [];

/* The page is drawn by its script. A picture or a table of data in this folder would be a result, so only the preview picture is allowed. */
for (const f of files) if (!/\.(html|css|js|svg|woff2|txt)$/.test(f) && !['og.png', '.nojekyll'].includes(f)) faults.push(`${f}: this kind of file does not belong on the site`);

for (const [file, html] of pages) {
  const plain = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replaceAll('&nbsp;', ' ');
  const meta = [...html.matchAll(/<meta (?:name|property)="[^"]*(?:description|title|alt)" content="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const text = `${plain} ${meta}`;

  const hit = html.match(words);
  if (hit) faults.push(`${file}: "${hit[0]}" should not be on this page`);
  if (/<img\b/i.test(html)) faults.push(`${file}: contains a picture`);

  for (const doi of text.match(/10\.\d{4,}\/[\w./-]*\w/g) ?? []) if (!links.includes(`https://doi.org/${doi}`)) faults.push(`${file}: unknown DOI ${doi}`);
  for (const n of text.replace(/10\.\d{4,}\/[\w./-]*\w/g, ' ').match(/\d+(?:[.,]\d+)*/g) ?? []) if (!numbers.includes(n)) faults.push(`${file}: the number ${n} is not in scripts/site.mjs`);

  /* 404.html is shown at any address and therefore starts from the root of the site */
  const here = new URL(file === '404.html' ? base : base + file, 'https://site.invalid');
  for (const [, to] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (/^https?:/.test(to)) { if (!links.includes(to) && !to.startsWith(`https://peterponyu.github.io${base}`)) faults.push(`${file}: unknown link ${to}`); continue; }
    const url = new URL(to, here), path = decodeURIComponent(url.pathname);
    if (!path.startsWith(base)) { faults.push(`${file}: ${to} leaves the site`); continue; }
    const target = path.slice(base.length).replace(/(^|\/)$/, '$1index.html');
    if (!files.includes(target)) faults.push(`${file}: ${to} does not exist`);
    else if (url.hash && !pages.get(target)?.includes(`id="${url.hash.slice(1)}"`)) faults.push(`${file}: ${to} has no such section`);
  }
}

if (faults.length) { console.error(faults.join('\n')); process.exit(1); }
console.log(`docs/: ${files.length} files, ${pages.size} pages, nothing to complain about`);
