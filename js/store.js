// Progress is saved in this browser only (localStorage). Nothing is sent anywhere.
const KEY = 'learning-for-jane.v1';
const DAYS = [1, 2, 4, 8, 16, 35]; // days until the next review, for each level of a word
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dateKey(new Date());
const inDays = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return dateKey(d); };

const readLesson = (l, topic) => ({ ...l, topic,
  words: l.words.map(([en, pt, defEn, defPt, exEn, exPt]) => ({ id: en, en, pt, defEn, defPt, exEn, exPt, topic })) });
const LESSONS = TOPICS.flatMap(t => t.lessons.map(l => readLesson(l, t)));
const RETIRED_WORDS = RETIRED.flatMap(l => readLesson(l, TOPICS.find(t => t.id === l.topic)).words);

const Store = {
  data: null,
  ok: true,
  blank: () => ({ version: 1, name: '', chats: {}, lastLesson: '', words: {}, own: [], notes: {}, steps: {}, typing: [], texts: [], days: [], keyboard: true }),
  load() {
    try { this.data = { ...this.blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch { this.data = this.blank(); }
    this.save();
  },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); this.ok = true; } catch { this.ok = false; }
  },
  practised() { if (!this.data.days.includes(today())) this.data.days.push(today()); this.save(); },

  allWords() { return [...LESSONS.flatMap(l => l.words), ...RETIRED_WORDS.filter(w => this.data.words[w.id]), ...this.data.own]; },
  notebook() { return this.allWords().filter(w => this.data.words[w.id]); },
  due() { return this.notebook().filter(w => this.data.words[w.id].due <= today()); },
  level(w) { const n = this.data.words[w.id]?.level ?? 0; return n >= 4 ? 'known' : n >= 1 ? 'growing' : 'new'; },
  learn(w) { if (!this.data.words[w.id]) this.data.words[w.id] = { level: 0, due: inDays(1), since: today() }; this.save(); },
  missed(w) { const p = this.data.words[w.id]; if (p) p.misses = (p.misses || 0) + 1; this.save(); },
  // The word she gets wrong most often and does not know well yet.
  hardest(list) { return list.filter(w => this.data.words[w.id].misses && this.level(w) !== 'known').sort((a, b) => this.data.words[b.id].misses - this.data.words[a.id].misses)[0]; },
  // result: 'right' moves the word up, 'helped' keeps it, 'wrong' sends it back to the start
  grade(w, result) {
    const p = this.data.words[w.id];
    if (!p) return;
    if (result === 'right') { p.due = inDays(DAYS[p.level]); p.level = Math.min(p.level + 1, DAYS.length - 1); }
    else { if (result === 'wrong') { p.level = 0; this.missed(w); } p.due = inDays(1); }
    this.practised();
  },

  finish(lessonId, step) { (this.data.steps[lessonId] ??= {})[step] = today(); this.practised(); },
  done(lessonId, step) { return Boolean(this.data.steps[lessonId]?.[step]); },

  importText(text) {
    const d = JSON.parse(text), obj = x => x && typeof x === 'object' && !Array.isArray(x);
    const good = d?.version === 1 && [d.words, d.notes, d.steps, d.chats ?? {}].every(obj) && [d.own, d.typing, d.texts, d.days].every(Array.isArray)
      && Object.values(d.words).every(p => DAYS[p?.level] && /^\d{4}-\d\d-\d\d$/.test(p.due))
      && d.own.every(w => ['id', 'en', 'pt'].every(k => typeof w?.[k] === 'string'))
      && d.typing.every(t => Number.isFinite(t?.wpm) && Number.isFinite(t?.acc));
    if (!good) throw new Error('not a backup');
    this.data = { ...this.blank(), ...d };
    this.save();
  },
};
Store.load();
