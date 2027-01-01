{
const main = document.getElementById('main');
const $ = (q, r = main) => r.querySelector(q);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const D = () => Store.data;
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const NUM = { 2: 'two', 3: 'three', 5: 'five', 7: 'seven', 8: 'eight', 10: 'ten', 40: 'forty', '19th': 'nineteenth', '2nd': 'second', ii: 'second' };
// Compare answers kindly: capitals, punctuation and extra spaces do not count.
const clean = s => s.toLowerCase().replace(/[’‘´`]/g, "'").replace(/-/g, ' ').replace(/[^a-z0-9' ]/g, '').split(/\s+/).filter(Boolean).map(w => NUM[w] || w);
const same = (a, b) => clean(a).join(' ') === clean(b).join(' ');
// Which words of the target were found, in order (longest common subsequence).
function matchWords(target, said) {
  const a = clean(target), b = clean(said), n = a.length, m = b.length;
  const t = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? 1 + t[i + 1][j + 1] : Math.max(t[i + 1][j], t[i][j + 1]);
  const hit = Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) if (a[i] === b[j]) { hit[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  return hit;
}
// An example sentence whose words explain their grammar when pointed at or tapped.
// inner(word, i) returns the HTML of a word; focus is off where Tab would get in the way of typing.
function sentence(w, { inner = esc, cls = () => '', gap = ' ', focus = true } = {}) {
  const notes = grammarOf(w.id);
  return w.exEn.split(' ').map((x, i) => `<span class="${notes ? 'g ' : ''}${cls(i)}"${notes ? ` data-w="${esc(w.id)}" data-i="${i}"${focus ? ' role="button" tabindex="0"' : ''}` : ''}>${inner(x, i)}</span>`).join(gap);
}
const marked = (w, said) => { const hit = matchWords(w.exEn, said); return sentence(w, { cls: i => hit[i] ? 'ok' : 'miss' }); };

// ---------- shared pieces ----------
const listen = (text, label = 'Ouvir') => Speech.canListen ? `<span class="listen"><button class="soft" data-say="${esc(text)}">${label}</button><button class="soft" data-say="${esc(text)}" data-slow="1">Devagar</button></span>` : '';
const bubble = (line, big) => `<div class="bubble${big ? ' big' : ''}">${big ? '' : '<img src="assets/momo-face.svg" alt="" width="64" height="64">'}<div><p>${esc(line.pt)}</p>${line.en ? `<p class="en" lang="en">${esc(line.en)}</p>${listen(line.en)}` : ''}</div></div>`;
const feedback = (kind, html) => { const f = $('#feedback'); f.className = kind; f.innerHTML = html; };
const TYPED = 'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="en"';
const LEVEL = { new: 'Nova', growing: 'Aprendendo', known: 'Já sei' };
const STEPS = [['meet', 'Conhecer'], ['type', 'Digitar'], ['spell', 'Soletrar'], ['speak', 'Falar'], ['write', 'Escrever']];
const nextStep = l => STEPS.find(([s]) => !Store.done(l.id, s));
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// ---------- home ----------
function memoryLine() {
  const old = Object.entries(D().chats).filter(([, c]) => c.date < today());
  if (!old.length) return null;
  const [id, c] = old[new Date().getDate() % old.length], o = Coach.chats.find(x => x.id === id)?.options[c.option];
  return o ? { en: o[4], pt: o[5] } : null;
}
function home() {
  if (!D().name) return hello();
  const due = Store.due(), last = LESSONS.find(l => l.id === D().lastLesson);
  const before = D().days.filter(d => d < today()).at(-1);
  const line = Coach.say('welcome', { name: D().name, due: due.length, hardest: Store.hardest(due), memory: memoryLine(), lastLesson: last,
    daysAway: before && !D().days.includes(today()) ? Math.round((new Date(today()) - new Date(before)) / 864e5) : 0 });
  const go = (last && nextStep(last) && last) || LESSONS.find(l => nextStep(l)) || LESSONS[0], step = nextStep(go) || STEPS[0];
  const lesson = `<a class="${due.length ? 'button second' : 'button'}" href="#${go.id}-${step[0]}">${step[0] === 'meet' ? 'Começar' : 'Continuar'} "${esc(go.pt)}"</a>`;
  main.innerHTML = `<section class="hero"><div><h1>Vamos praticar inglês?</h1>${bubble(line, true)}
    <p class="row">${due.length ? `<a class="button" href="#review">Rever ${count(due.length, 'palavra', 'palavras')}</a>` : ''}${lesson}</p></div>
    <img src="assets/momo.svg" alt="Momo, um gato preto, com as patas em um teclado" width="600" height="440"></section>
    <section class="band chat" id="chat"></section>
    <section class="topics">${TOPICS.map(t => `<div class="topic ${t.id}"><h2>${t.pt}<span lang="en">${t.en}</span></h2><ul>${t.lessons.map(l => {
      const n = STEPS.filter(([s]) => Store.done(l.id, s)).length;
      return `<li><a href="#${l.id}"><b>${l.pt}</b><span lang="en">${l.en}</span><span class="dots" role="img" aria-label="${n} de 5 etapas feitas">${STEPS.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></a></li>`; }).join('')}</ul></div>`).join('')}</section>`;
  chat();
}
function hello() {
  main.innerHTML = `<section class="hero"><div><h1>Oi! Eu sou o ${Coach.name}.</h1><p>Vou praticar inglês com você e lembrar das palavras que você aprender. Como você se chama?</p>
    <form id="nameform"><label for="name">Seu nome</label><div class="row"><input id="name" maxlength="40" autocomplete="given-name" required><button class="button">Começar</button></div></form></div>
    <img src="assets/momo.svg" alt="Momo, um gato preto, com as patas em um teclado" width="600" height="440"></section>`;
  $('#nameform').onsubmit = e => { e.preventDefault(); const n = $('#name').value.trim(); if (n) { D().name = n; Store.save(); home(); main.focus(); } };
}
function chat() {
  const box = $('#chat'), doneToday = Object.values(D().chats).some(c => c.date === today());
  const c = !doneToday && Coach.chats.find(c => !D().chats[c.id]);
  if (!c) { box.remove(); return; }
  box.innerHTML = `<h2>Uma conversa rápida</h2>${bubble(c)}<div class="answers">${c.options.map((o, i) => `<button class="answer" data-i="${i}"><b lang="en">${esc(o[0])}</b><span>${esc(o[1])}</span></button>`).join('')}</div>`;
  box.querySelectorAll('.answer').forEach(b => b.onclick = () => {
    const o = c.options[b.dataset.i];
    D().chats[c.id] = { option: Number(b.dataset.i), date: today() };
    Store.practised();
    box.innerHTML = `<h2>Uma conversa rápida</h2><p class="said" lang="en">${esc(o[0])}</p>${bubble({ en: o[2], pt: o[3] })}`;
    Speech.say(o[2]);
  });
}

// ---------- lesson ----------
const lessonTop = (l, step) => `<section class="lessontop ${l.topic.id}"><p><a href="#home">${l.topic.pt}</a></p><h1>${l.pt}<span lang="en">${l.en}</span></h1>
  <nav class="steps" aria-label="Etapas">${STEPS.map(([s, name]) => `<a href="#${l.id}-${s}" class="${Store.done(l.id, s) ? 'done' : ''}" ${s === step ? 'aria-current="step"' : ''}>${name}${Store.done(l.id, s) ? '<span class="sr"> (feita)</span>' : ''}</a>`).join('')}</nav></section>`;
function lesson(l, step) {
  step ||= (nextStep(l) || STEPS[0])[0];
  D().lastLesson = l.id; Store.save();
  main.innerHTML = lessonTop(l, step) + `<section class="band work">${bubble(Coach.say(step))}<div id="work"></div></section>`;
  ({ meet, type: typing, spell: spelling, speak: speaking, write: writing })[step](l, $('#work'));
}
function finished(l, step, html = '') {
  Store.finish(l.id, step);
  const i = STEPS.findIndex(s => s[0] === step), next = STEPS[i + 1];
  main.querySelector('.lessontop').outerHTML = lessonTop(l, step);
  $('#work').innerHTML = `<div class="end"><h2>Etapa concluída</h2>${html}<p class="row">${next ? `<a class="button" href="#${l.id}-${next[0]}">Próxima etapa: ${next[1]}</a>` : '<a class="button" href="#home">Voltar ao início</a>'}<button class="button second" id="again">Repetir</button></p></div>`;
  $('#again').onclick = () => lesson(l, step);
  $('.end .button').focus();
}
const counter = (i, n) => `<p class="count">${i + 1} de ${n}</p>`;

function meet(l, box) {
  let i = 0;
  const show = () => {
    const w = l.words[i]; Store.learn(w);
    box.innerHTML = `${counter(i, l.words.length)}<article class="card"><h2 lang="en">${esc(w.en)}</h2><p class="pt">${esc(w.pt)}</p>${listen(w.en)}
      <dl><dt>Em inglês</dt><dd lang="en">${esc(w.defEn)}</dd><dt>Em português</dt><dd>${esc(w.defPt)}</dd><dt>Exemplo</dt><dd><span lang="en">${sentence(w)}</span><br>${esc(w.exPt)}</dd></dl>${listen(w.exEn, 'Ouvir o exemplo')}</article>
      <p class="row"><button class="button" id="next">${i + 1 < l.words.length ? 'Próxima palavra' : 'Terminar'}</button>${i ? '<button class="button second" id="back">Voltar</button>' : ''}</p>`;
    $('#next').onclick = () => { if (++i < l.words.length) show(); else finished(l, 'meet', '<p>Estas palavras já estão no seu caderno. A primeira revisão é amanhã.</p>'); };
    if (i) $('#back').onclick = () => { i--; show(); };
    $('#next').focus({ preventScroll: true });
  };
  show();
}

// Brazilian keyboard, with the finger that presses each key (0 = left little finger ... 7 = right little finger).
const ROWS = [['qwertyuiop', '0123344567'], ['asdfghjklç', '0123344567'], ['zxcvbnm,.;', '0123344567']];
const FINGER = ['mindinho esquerdo', 'anelar esquerdo', 'médio esquerdo', 'indicador esquerdo', 'indicador direito', 'médio direito', 'anelar direito', 'mindinho direito'];
function keyHint(ch) {
  if (ch === undefined) return '';
  if (ch === ' ') return 'Espaço: polegar';
  const r = ROWS.find(r => r[0].includes(ch.toLowerCase()));
  return `${esc(ch)}${r ? `: ${FINGER[r[1][r[0].indexOf(ch.toLowerCase())]]}` : ''}${/[A-Z]/.test(ch) ? ', segurando Shift' : ''}`;
}
const keyboard = ch => `<div class="keys" aria-hidden="true">${ROWS.map(r => `<div>${[...r[0]].map((k, i) => `<kbd class="f${r[1][i]}${ch?.toLowerCase() === k ? ' now' : ''}">${k}</kbd>`).join('')}</div>`).join('')}<div><kbd class="wide${/[A-Z]/.test(ch || '') ? ' now' : ''}">Shift</kbd><kbd class="space${ch === ' ' ? ' now' : ''}">espaço</kbd></div></div>`;

function typing(l, box) {
  let i = 0, chars = 0, ms = 0, keys = 0, errors = 0;
  const show = () => {
    const w = l.words[i], goal = w.exEn;
    let start = 0, before = '';
    box.innerHTML = `${counter(i, l.words.length)}<p class="sentence" lang="en" aria-label="${esc(goal)}">${sentence(w, { focus: false, gap: '<span data-k> </span>', inner: x => [...x].map(c => `<span data-k>${esc(c)}</span>`).join('') })}</p><p class="pt">${esc(w.exPt)}</p>${listen(goal)}
      <label for="typed">Digite a frase em inglês</label><input id="typed" ${TYPED}><p id="hint"></p><div id="board"></div>
      <p class="row"><button class="button second" id="skip">Pular esta frase</button><button class="button second" id="kb"></button></p>`;
    const input = $('#typed');
    const draw = () => {
      const v = input.value;
      box.querySelectorAll('.sentence [data-k]').forEach((c, k) => { c.className = k < v.length ? (v[k] === goal[k] ? 'ok' : 'bad') : k === v.length ? 'now' : ''; });
      const wrong = [...v].findIndex((c, k) => c !== goal[k]), ch = goal[v.length];
      $('#hint').innerHTML = wrong >= 0 ? 'Apague com Backspace até a letra em vermelho.' : `Próxima tecla: <b>${keyHint(ch)}</b>`;
      $('#board').innerHTML = D().keyboard ? keyboard(wrong >= 0 ? '' : ch) : '';
      $('#kb').textContent = D().keyboard ? 'Esconder teclado' : 'Mostrar teclado';
    };
    const next = () => { if (++i < l.words.length) show(); else end(); };
    input.oninput = e => {
      const v = input.value.replace(/[’‘´]/g, "'");
      if (v !== input.value) input.value = v;
      if (e.isComposing) return;
      start ||= Date.now();
      if (v.length > before.length) { keys += v.length - before.length; for (let k = before.length; k < v.length; k++) if (v[k] !== goal[k]) errors++; }
      before = v;
      draw();
      if (v === goal) { chars += goal.length - 1; ms += Date.now() - start; next(); }
    };
    $('#skip').onclick = next;
    $('#kb').onclick = () => { D().keyboard = !D().keyboard; Store.save(); draw(); input.focus(); };
    draw(); input.focus({ preventScroll: true });
  };
  const end = () => {
    if (!chars) return finished(l, 'type');
    const wpm = Math.round(chars / 5 / (ms / 60000)), acc = Math.max(0, Math.round(100 * (1 - errors / keys)));
    const best = Math.max(0, ...D().typing.filter(t => t.lesson === l.id).map(t => t.wpm));
    D().typing.push({ date: today(), lesson: l.id, wpm, acc });
    finished(l, 'type', `<p class="figures"><span><b>${wpm}</b> palavras por minuto</span><span><b>${acc}%</b> de acerto</span></p>${best ? `<p>Seu melhor nesta lição antes de hoje: ${best} palavras por minuto.</p>` : ''}${bubble(Coach.say('typed', { acc }))}`);
  };
  show();
}

// Ask for one word. done('right' | 'helped' | 'wrong') once she has written it correctly or seen the answer.
function askWord(w, box, top, done) {
  let hints = 0, tries = 0;
  box.innerHTML = `${top}<p class="ask">${esc(w.pt)}</p><p class="pt">${esc(w.defPt)}</p><p lang="en">${esc(w.defEn)}</p>${listen(w.en, 'Ouvir a palavra')}
    <form id="f"><label for="word">Escreva em inglês</label><div class="row"><input id="word" ${TYPED}><button class="button">Conferir</button></div></form>
    <p class="row"><button class="soft" id="hintb">Mostrar uma letra</button><button class="soft" id="give">Não lembro</button></p><div id="feedback" aria-live="polite"></div>`;
  const input = $('#word'); input.focus({ preventScroll: true });
  const close = (kind, result, extra) => {
    box.querySelectorAll('#f button,#f input,#hintb,#give').forEach(b => b.disabled = true);
    feedback(kind, `<p class="answerword" lang="en">${esc(w.en)}</p>${extra}${w.exEn ? `<p><span lang="en">${sentence(w)}</span><br>${esc(w.exPt)}</p>` : ''}<button class="button" id="next">Continuar</button>`);
    $('#next').onclick = () => done(result); $('#next').focus();
    Speech.say(w.en);
  };
  $('#f').onsubmit = e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    if (same(input.value, w.en)) return close('good', hints || tries ? 'helped' : 'right', bubble(Coach.say(hints || tries ? 'helped' : 'right')));
    if (++tries >= 3) return close('bad', 'wrong', bubble(Coach.say('wrong')));
    feedback('bad', `${bubble(Coach.say('almost'))}<p>Você escreveu: <b lang="en">${esc(input.value)}</b></p>`);
    input.select();
  };
  $('#hintb').onclick = () => { hints = Math.min(hints + 1, w.en.length - 1); feedback('', `<p class="letters" lang="en">${[...w.en].map((c, k) => k < hints || c === ' ' ? esc(c) : '_').join(' ')}</p>`); input.focus(); };
  $('#give').onclick = () => close('bad', 'wrong', bubble(Coach.say('wrong')));
}

function spelling(l, box) {
  const queue = shuffle(l.words), missed = new Set(); let done = 0;
  const next = () => {
    const w = queue.shift();
    if (!w) return finished(l, 'spell', `<p>${missed.size ? `Vamos rever amanhã: <b lang="en">${[...missed].map(esc).join(', ')}</b>.` : 'Todas certas de primeira.'}</p>`);
    Store.learn(w);
    askWord(w, box, counter(done, l.words.length), r => {
      if (r === 'wrong') { if (!missed.has(w.en)) Store.missed(w); missed.add(w.en); queue.push(w); } else done++;
      next();
    });
  };
  next();
}

function speaking(l, box) {
  let i = 0, works = Boolean(Speech.Recognition);
  const show = () => {
    const w = l.words[i];
    box.innerHTML = `${counter(i, l.words.length)}<p class="sentence" lang="en">${sentence(w)}</p><p class="pt">${esc(w.exPt)}</p>${listen(w.exEn)}
      ${works ? '<p class="row"><button class="button" id="mic">Falar agora</button></p>' : '<p class="note">O microfone não está disponível aqui. Ouça a frase, repita em voz alta e compare você mesma. No Chrome, no Edge ou no Safari, com o microfone liberado, eu consigo ouvir você.</p>'}
      <div id="feedback" aria-live="polite"></div><p class="row"><button class="button ${works ? 'second' : ''}" id="next">${works ? 'Próxima frase' : 'Consegui dizer'}</button></p>`;
    $('#next').onclick = () => { Speech.stop(); if (++i < l.words.length) show(); else finished(l, 'speak', '<p>Você falou inglês em voz alta. Essa é a parte que mais custa começar.</p>'); };
    if (!works) return;
    const mic = $('#mic');
    mic.onclick = () => {
      if (Speech.active) return;
      mic.textContent = 'Ouvindo...'; mic.classList.add('on');
      Speech.hear(r => {
        if (!mic.isConnected) return;
        mic.textContent = 'Falar de novo'; mic.classList.remove('on');
        if (r.error === 'denied') { works = false; return show(); }
        if (r.error) return feedback('bad', `<p>${r.error === 'silence' ? 'Não ouvi nada. Chegue mais perto do microfone e tente de novo.' : 'Não consegui ouvir agora. Confira a internet e tente de novo.'}</p>`);
        const all = matchWords(w.exEn, r.text).every(Boolean);
        feedback(all ? 'good' : '', `${bubble(Coach.say(all ? 'spoke' : 'spokePart'))}<p class="compare" lang="en">${marked(w, r.text)}</p><p>Eu ouvi: <span lang="en">${esc(r.text)}</span></p>`);
      });
    };
  };
  show();
}

function writing(l, box) {
  const set = shuffle(l.words).slice(0, 3); let i = 0;
  const translate = () => {
    const w = set[i];
    box.innerHTML = `${counter(i, 4)}<p class="ask">${esc(w.exPt)}</p><form id="f"><label for="tr">Escreva esta frase em inglês</label><textarea id="tr" rows="2" ${TYPED}></textarea>
      <p class="row"><button class="button">Conferir</button><button type="button" class="soft" id="give">Ver a frase</button></p></form><p>Use a palavra <b lang="en">${esc(w.en)}</b>.</p><div id="feedback" aria-live="polite"></div>`;
    const t = $('#tr'); t.focus({ preventScroll: true });
    const reveal = shown => {
      const ok = !shown && same(t.value, w.exEn);
      feedback(ok ? 'good' : '', `${ok ? bubble(Coach.say('right')) : shown ? '' : '<p>Compare com a minha frase. As palavras sublinhadas ficaram diferentes. Pode haver mais de um jeito certo de dizer.</p>'}<p class="compare" lang="en">${shown ? sentence(w) : marked(w, t.value)}</p>${listen(w.exEn)}<p class="row"><button class="button" id="next">Continuar</button></p>`);
      $('#next').onclick = () => { if (++i < set.length) translate(); else free(); };
    };
    $('#f').onsubmit = e => { e.preventDefault(); if (t.value.trim()) reveal(false); };
    $('#give').onclick = () => reveal(true);
  };
  const free = () => {
    box.innerHTML = `${counter(3, 4)}<p class="ask" lang="en">${esc(l.promptEn)}</p><p class="pt">${esc(l.promptPt)}</p><form id="f"><label for="text">Escreva duas ou três frases em inglês</label><textarea id="text" rows="5" lang="en" placeholder="${esc(l.starter)} ..."></textarea>
      <p>Tente usar estas palavras:</p><p class="chips" lang="en">${l.words.map(w => `<span>${esc(w.en)}</span>`).join('')}</p><p class="row"><button class="button">Guardar texto</button></p></form>`;
    const t = $('#text'); t.focus({ preventScroll: true });
    const used = () => { const s = ` ${clean(t.value).join(' ')} `; return l.words.map(w => new RegExp(` ${w.en}(s|es|d|ed|ing)? `).test(s)); };
    t.oninput = () => used().forEach((u, k) => box.querySelectorAll('.chips span')[k].classList.toggle('on', u));
    $('#f').onsubmit = e => {
      e.preventDefault();
      const text = t.value.trim(); if (!text) return;
      D().texts.push({ date: today(), lesson: l.id, text });
      finished(l, 'write', `${bubble(Coach.say('wrote'))}<blockquote lang="en">${esc(text)}</blockquote><p>Você usou ${count(used().filter(Boolean).length, 'palavra', 'palavras')} da lição. Eu ainda não corrijo a gramática. Para isso, mostre o texto a alguém que fale inglês.</p>${listen(text, 'Ouvir meu texto')}`);
    };
  };
  translate();
}

// ---------- review ----------
function review() {
  const due = Store.due();
  main.innerHTML = `<section class="plain"><h1>Revisar</h1></section><section class="band work"><div id="work"></div></section>`;
  const box = $('#work');
  if (!due.length) {
    const next = Store.notebook().map(w => D().words[w.id].due).sort()[0];
    box.innerHTML = bubble({ pt: next ? `Nada para rever hoje. A próxima revisão é em ${next.split('-').reverse().join('/')}.` : 'Aqui aparecem as palavras das lições, no dia certo para lembrar. Comece por uma lição.' }) + '<p class="row"><a class="button" href="#home">Escolher uma lição</a></p>';
    return;
  }
  const queue = shuffle(due).slice(0, 12), total = queue.length, missed = new Set(); let done = 0;
  const top = () => (done || missed.size ? '' : bubble(Coach.say('review'))) + counter(done, total);
  const answer = (w, r) => {
    if (!missed.has(w.id)) Store.grade(w, r);
    if (r === 'wrong') { missed.add(w.id); queue.push(w); } else done++;
    next();
  };
  const next = () => {
    const w = queue.shift();
    if (!w) {
      const left = Store.due().length;
      box.innerHTML = `${bubble(Coach.say('reviewDone'))}<p class="figures"><span><b>${total - missed.size}</b> lembradas</span><span><b>${missed.size}</b> para rever amanhã</span></p><p class="row">${left ? `<button class="button" id="more">Rever mais ${left}</button>` : '<a class="button" href="#home">Voltar ao início</a>'}</p>`;
      if (left) $('#more').onclick = review;
      return;
    }
    // A new word is recognised first; once it has grown, she writes it from memory.
    if (D().words[w.id].level === 0 && !missed.has(w.id)) choose(w); else askWord(w, box, top(), r => answer(w, r));
  };
  const choose = w => {
    const near = shuffle(Store.allWords().filter(x => x.pt !== w.pt && x.topic?.id === w.topic?.id)), rest = shuffle(LESSONS.flatMap(l => l.words).filter(x => x.pt !== w.pt && !near.includes(x)));
    const options = shuffle([w, ...[...near, ...rest].slice(0, 3)]);
    box.innerHTML = `${top()}<p class="ask" lang="en">${esc(w.en)}</p>${listen(w.en)}<p>O que quer dizer?</p><div class="answers">${options.map((o, k) => `<button class="answer" data-k="${k}"><b>${esc(o.pt)}</b></button>`).join('')}</div><div id="feedback" aria-live="polite"></div>`;
    box.querySelectorAll('.answer').forEach(b => b.onclick = () => {
      const ok = options[b.dataset.k] === w;
      box.querySelectorAll('.answer').forEach(x => { x.disabled = true; if (options[x.dataset.k] === w) x.classList.add('right'); });
      feedback(ok ? 'good' : 'bad', `${bubble(Coach.say(ok ? 'right' : 'wrong'))}<p><b lang="en">${esc(w.en)}</b>: ${esc(w.pt)}. ${esc(w.defPt)}</p>${w.exEn ? `<p><span lang="en">${sentence(w)}</span><br>${esc(w.exPt)}</p>` : ''}<button class="button" id="next">Continuar</button>`);
      $('#next').onclick = () => answer(w, ok ? 'right' : 'wrong'); $('#next').focus();
    });
  };
  next();
}

// ---------- notebook ----------
function notebook() {
  main.innerHTML = `<section class="plain"><h1>Meu caderno de palavras</h1><p>Cada palavra que você conhece nas lições entra aqui. Você também pode anotar as suas. Passe o mouse ou toque nas palavras pontilhadas para entender a gramática.</p></section>
    <section class="band"><details id="adder"><summary>Anotar uma palavra nova</summary><form id="add">
      <label for="aen">Palavra em inglês</label><input id="aen" required maxlength="60" ${TYPED}>
      <label for="apt">Em português</label><input id="apt" required maxlength="80">
      <label for="aden">Explicação em inglês (opcional)</label><input id="aden" maxlength="200" lang="en">
      <label for="adpt">Explicação em português (opcional)</label><input id="adpt" maxlength="200">
      <p id="adderr" role="alert"></p><button class="button">Guardar no caderno</button></form></details>
    <div class="filters"><div><label for="q">Procurar</label><input id="q" type="search"></div><div><label for="ft">Assunto</label><select id="ft"><option value="">Todos</option>${TOPICS.map(t => `<option value="${t.id}">${t.pt}</option>`).join('')}<option value="own">Minhas palavras</option></select></div>
      <div><label for="fl">Situação</label><select id="fl"><option value="">Todas</option>${Object.entries(LEVEL).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div></div>
    <p id="n" aria-live="polite"></p><div id="list"></div></section>`;
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const draw = () => {
    const q = fold($('#q').value.trim()), t = $('#ft').value, lv = $('#fl').value, all = Store.notebook();
    const list = all.filter(w => (!q || fold(w.en + ' ' + w.pt).includes(q)) && (!t || (w.topic?.id || 'own') === t) && (!lv || Store.level(w) === lv)).sort((a, b) => a.en.localeCompare(b.en));
    $('#n').textContent = all.length ? count(list.length, 'palavra', 'palavras') : 'Seu caderno ainda está vazio. Comece por uma lição.';
    $('#list').innerHTML = list.map(w => `<article class="word" data-id="${esc(w.id)}"><div><h2 lang="en">${esc(w.en)}</h2><p class="pt">${esc(w.pt)}</p><p class="level ${Store.level(w)}">${LEVEL[Store.level(w)]}</p>${listen(w.en)}</div>
      <div>${w.defEn ? `<p lang="en">${esc(w.defEn)}</p>` : ''}${w.defPt ? `<p>${esc(w.defPt)}</p>` : ''}${w.exEn ? `<p class="ex"><span lang="en">${sentence(w)}</span><br>${esc(w.exPt)}</p>` : ''}
      <label>Minha dica para lembrar<input class="tip" maxlength="200" value="${esc(D().notes[w.id])}"></label>${w.topic ? '' : '<button class="soft del">Apagar palavra</button>'}</div></article>`).join('');
    $('#list').querySelectorAll('.word').forEach(a => {
      const id = a.dataset.id;
      a.querySelector('.tip').oninput = e => { D().notes[id] = e.target.value; Store.save(); };
      const del = a.querySelector('.del');
      if (del) del.onclick = () => {
        if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = 'Apagar mesmo? Toque de novo'; return; }
        D().own = D().own.filter(w => w.id !== id); delete D().words[id]; delete D().notes[id]; Store.save(); draw();
      };
    });
  };
  ['#q', '#ft', '#fl'].forEach(x => $(x).oninput = draw);
  $('#add').onsubmit = e => {
    e.preventDefault();
    const v = k => $(k).value.trim(), en = v('#aen'), pt = v('#apt');
    if (!en || !pt) return;
    if (!clean(en).length) { $('#adderr').textContent = 'Escreva a palavra com letras do inglês.'; return; }
    if (Store.notebook().some(w => same(w.en, en))) { $('#adderr').textContent = 'Essa palavra já está no caderno.'; return; }
    const w = { id: 'own-' + Date.now(), en, pt, defEn: v('#aden'), defPt: v('#adpt'), exEn: '', exPt: '' };
    D().own.push(w); Store.learn(w); e.target.reset(); $('#adderr').textContent = ''; $('#adder').open = false; draw();
  };
  draw();
}

// ---------- progress ----------
function progress() {
  const words = Store.notebook(), by = k => words.filter(w => Store.level(w) === k).length, runs = D().typing.slice(-12), top = Math.max(1, ...runs.map(r => r.wpm));
  main.innerHTML = `<section class="plain"><h1>Meu progresso</h1><p class="figures"><span><b>${words.length}</b> palavras no caderno</span><span><b>${by('known')}</b> que você já sabe</span><span><b>${D().days.length}</b> dias de prática</span></p></section>
    <section class="band two"><div><h2>Velocidade ao digitar</h2>${runs.length ? `<p>Palavras por minuto, da mais antiga à mais recente.</p><ol class="bars">${runs.map(r => `<li><span>${esc(String(r.date).slice(5).split('-').reverse().join('/'))}</span><i><u style="width:${100 * r.wpm / top}%"></u></i><b>${r.wpm}</b></li>`).join('')}</ol>` : '<p>Depois da primeira etapa de digitação, sua velocidade aparece aqui.</p>'}</div>
    <div><h2>Meus textos</h2>${D().texts.length ? D().texts.slice().reverse().map(t => `<blockquote lang="en">${esc(t.text)}<footer lang="pt-BR">${esc(String(t.date).split('-').reverse().join('/'))}</footer></blockquote>`).join('') : '<p>Os textos que você escrever nas lições ficam guardados aqui.</p>'}</div></section>
    <section class="band two"><div><h2>Cópia de segurança</h2><p>O progresso fica só neste navegador. Guarde uma cópia para não perder nada ou para levar a outro aparelho.</p><p class="row"><button class="button" id="save">Baixar cópia</button><label class="button second" for="file">Abrir uma cópia</label><input type="file" id="file" class="sr" accept=".json,application/json"></p><p id="msg" role="status"></p></div>
    <div><h2>Seu nome</h2><form id="ren"><label for="nm">Como o ${Coach.name} chama você</label><div class="row"><input id="nm" maxlength="40" required value="${esc(D().name)}"><button class="button second">Salvar</button></div></form></div></section>`;
  $('#save').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D(), null, 1)], { type: 'application/json' }));
    a.download = `ingles-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  let pending = null;
  $('#file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    pending = await f.text(); e.target.value = '';
    $('#msg').innerHTML = 'Isso troca o progresso deste navegador pelo da cópia. <button class="soft" id="yes">Trocar</button>';
    $('#yes').onclick = () => { try { Store.importText(pending); progress(); $('#msg').textContent = 'Cópia aberta.'; } catch { $('#msg').textContent = 'Este arquivo não é uma cópia do progresso. Nada foi trocado.'; } };
  };
  $('#ren').onsubmit = e => { e.preventDefault(); const n = $('#nm').value.trim(); if (n) { D().name = n; Store.save(); $('#msg').textContent = ''; e.target.querySelector('button').textContent = 'Salvo'; } };
}

// ---------- grammar explanations ----------
const tip = document.getElementById('tip');
let tipWord = null, tipTimer = 0;
const wordAt = e => e.target.closest?.('.g');
function showTip(el) {
  clearTimeout(tipTimer);
  const g = grammarOf(el.dataset.w)?.[el.dataset.i];
  if (!g) return;
  tipWord = el.dataset.w + el.dataset.i;
  tip.innerHTML = `<b lang="en">${esc(g.word)}</b><span>${esc(g.text)}</span>`;
  tip.hidden = false;
  const r = el.getBoundingClientRect(), box = tip.getBoundingClientRect();
  tip.style.left = `${Math.max(12, Math.min(r.left + r.width / 2 - box.width / 2, document.documentElement.clientWidth - box.width - 12))}px`;
  tip.style.top = `${r.bottom + 8 + box.height > innerHeight && r.top > box.height + 8 ? r.top - box.height - 8 : r.bottom + 8}px`;
}
const hideTip = () => { clearTimeout(tipTimer); tip.hidden = true; tipWord = null; };
const hideSoon = () => { clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 250); };
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const el = wordAt(e);
  if (el) { if (tip.hidden || tipWord !== el.dataset.w + el.dataset.i) showTip(el); else clearTimeout(tipTimer); } else if (e.target.closest?.('#tip')) clearTimeout(tipTimer); else if (!tip.hidden) hideSoon();
});
// Pressing a word must not take the cursor out of the box she is typing in.
document.addEventListener('mousedown', e => { if (wordAt(e) && document.activeElement?.matches('input,textarea')) e.preventDefault(); });
document.addEventListener('click', e => { const el = wordAt(e); if (el) showTip(el); else if (!e.target.closest?.('#tip')) hideTip(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hideTip();
  else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.g')) { e.preventDefault(); showTip(e.target); }
});
addEventListener('scroll', hideTip, { passive: true });

// ---------- navigation ----------
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) Speech.say(b.dataset.say, b.dataset.slow); });
function route(first) {
  Speech.stop(); hideTip(); if (Speech.canListen) speechSynthesis.cancel();
  const h = location.hash.slice(1) || 'home', l = LESSONS.find(l => h === l.id || h.startsWith(l.id + '-'));
  const step = l && h.slice(l.id.length + 1);
  const view = l ? () => lesson(l, STEPS.some(s => s[0] === step) ? step : '') : { review, notebook, progress }[h] || home;
  view();
  document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.hash.slice(1) === (l ? 'home' : h)));
  if (!Store.ok) main.insertAdjacentHTML('afterbegin', '<p class="warn">Este navegador não está deixando guardar o progresso. Você pode praticar, mas as palavras somem ao fechar a página.</p>');
  scrollTo(0, 0);
  if (first !== true && !main.contains(document.activeElement)) main.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
route(true);
}
