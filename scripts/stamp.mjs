// Run before every push: node scripts/stamp.mjs
// Adds a code made from each file's content to its link in index.html, so browsers fetch a file
// again as soon as it changes instead of showing the copy they saved.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const page = new URL('../index.html', import.meta.url);
const html = readFileSync(page, 'utf8').replace(/(src|href)="((?:data|js)\/[\w-]+\.js|styles\.css)(?:\?v=\w+)?"/g, (_, attr, file) =>
  `${attr}="${file}?v=${createHash('sha256').update(readFileSync(new URL('../' + file, import.meta.url))).digest('hex').slice(0, 8)}"`);
writeFileSync(page, html);
