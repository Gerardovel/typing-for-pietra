// Listening uses the browser's own voices. Speaking uses the browser's speech recognition,
// which exists in Chrome, Edge and Safari. Chrome and Edge send the audio to their own servers to turn it into text.
const Speech = {
  canListen: 'speechSynthesis' in window,
  Recognition: window.SpeechRecognition || window.webkitSpeechRecognition,
  active: null,
  say(text, slow) {
    if (!this.canListen) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = slow ? 0.6 : 0.88;
    const v = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
    u.voice = v.find(x => /US/.test(x.lang)) || v[0] || null;
    speechSynthesis.speak(u);
  },
  // done(result): { text } when it heard something, { error: 'denied' | 'silence' | 'failed' } otherwise
  hear(done) {
    this.stop();
    if (this.canListen) speechSynthesis.cancel();
    const r = this.active = new this.Recognition();
    let out = { error: 'silence' };
    r.lang = 'en-US';
    r.onresult = e => { out = { text: [...e.results].map(x => x[0].transcript).join(' ') }; };
    r.onerror = e => { out = { error: /not-allowed|service/.test(e.error) ? 'denied' : e.error === 'no-speech' ? 'silence' : 'failed' }; };
    r.onend = () => { if (this.active === r) { this.active = null; done(out); } };
    try { r.start(); } catch { this.active = null; done({ error: 'failed' }); }
  },
  stop() { const r = this.active; this.active = null; r?.abort(); },
};
if (Speech.canListen) speechSynthesis.getVoices();
