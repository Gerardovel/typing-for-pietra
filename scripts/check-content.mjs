// Checks data/lessons.js for common editing mistakes. Run: node scripts/check-content.mjs
import { createRequire } from 'node:module';
const { TOPICS } = createRequire(import.meta.url)('../data/lessons.js');
const problems = [], seen = new Set();
let count = 0;
for (const t of TOPICS) for (const l of t.lessons) {
  if (!l.id.startsWith(t.id + '-')) problems.push(`${l.id}: lesson id must start with "${t.id}-"`);
  for (const w of l.words) {
    count++;
    if (w.length !== 6 || w.some(x => !x?.trim())) problems.push(`${l.id}: "${w[0]}" needs 6 filled fields`);
    else if (!w[4].toLowerCase().includes(w[0].toLowerCase())) problems.push(`${l.id}: example for "${w[0]}" does not contain it`);
    if (seen.has(w[0])) problems.push(`${l.id}: "${w[0]}" appears twice`);
    seen.add(w[0]);
    if (/[^\x20-\x7e]/.test(w[0] + w[4])) problems.push(`${l.id}: "${w[0]}" has a character that is hard to type`);
  }
}
console.log(problems.length ? problems.join('\n') : `OK: ${count} words in ${TOPICS.flatMap(t => t.lessons).length} lessons`);
process.exit(problems.length ? 1 : 0);
