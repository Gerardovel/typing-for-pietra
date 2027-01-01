// Checks data/lessons.js and data/grammar.js for common editing mistakes. Run: node scripts/check-content.mjs
import { createRequire } from 'node:module';
const { TOPICS, RETIRED } = createRequire(import.meta.url)('../data/lessons.js');
const { GRAMMAR, grammarOf, bare } = createRequire(import.meta.url)('../data/grammar.js');
const problems = [], seen = new Set();
let count = 0;
for (const t of [...TOPICS, ...RETIRED.map(l => ({ id: l.topic, lessons: [l] }))]) for (const l of t.lessons) {
  if (!l.id.startsWith(t.id + '-')) problems.push(`${l.id}: lesson id must start with "${t.id}-"`);
  for (const w of l.words) {
    count++;
    if (w.length !== 6 || w.some(x => !x?.trim())) problems.push(`${l.id}: "${w[0]}" needs 6 filled fields`);
    else if (!w[4].toLowerCase().includes(w[0].toLowerCase())) problems.push(`${l.id}: example for "${w[0]}" does not contain it`);
    try {
      const have = grammarOf(w[0])?.map(g => g.word).join(' '), want = w[4].split(' ').map(bare).join(' ');
      if (have !== want) problems.push(`grammar.js: "${w[0]}" explains "${have}" but the sentence is "${want}"`);
      for (const g of grammarOf(w[0]) || []) if (!g.text || /undefined|[{}@|]/.test(g.text)) problems.push(`grammar.js: "${w[0]}": check the explanation of "${g.word}"`);
    } catch (e) { problems.push(`grammar.js: ${e.message}`); }
    if (seen.has(w[0])) problems.push(`${l.id}: "${w[0]}" appears twice`);
    seen.add(w[0]);
    if (/[^\x20-\x7e]/.test(w[0] + w[4])) problems.push(`${l.id}: "${w[0]}" has a character that is hard to type`);
  }
}
for (const id of Object.keys(GRAMMAR)) if (!seen.has(id)) problems.push(`grammar.js: "${id}" is not a lesson word`);
console.log(problems.length ? problems.join('\n') : `OK: ${count} words, ${TOPICS.flatMap(t => t.lessons).length} lessons on the site, ${RETIRED.length} retired`);
process.exit(problems.length ? 1 : 0);
