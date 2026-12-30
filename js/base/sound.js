// 音：ボタンを押した音と、町なかの雑音（鳥・風・虫・遠くの車・雨・オフィスの空調）。曲も録音の素材もなく、すべてその場で計算して鳴らす
// 設定は、ゲームのセーブとは別の場所に残す。vol=音の大きさ（0〜3） / se=押したときの音 / air=町の音
const SET_KEY = 'machigurashi-set', VOLS = [0, 0.35, 0.7, 1.2], AIR_VOL = 3;
const opt = (() => { try { return Object.assign({ vol: 2, se: 1, air: 1 }, JSON.parse(localStorage.getItem(SET_KEY))); } catch (e) { return { vol: 2, se: 1, air: 1 }; } })();
function keepOpt() { try { localStorage.setItem(SET_KEY, JSON.stringify(opt)); } catch (e) { /* 残せなくても遊べる */ } }
let ac = null, mainVol, airVol, seVol, hiss, airBeds = {}, airNext = 0, airNow = '';

// 指でふれるまでは、ブラウザの決まりで音を出せない。はじめて押したときに用意する
function wakeSound() {
  if (!opt.vol || document.hidden) return;
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; ac = new A(); buildSound(ac); } catch (e) { ac = null; return; }       // ambient=ほかのアプリの音楽を止めない
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function buildSound(c) {
  mainVol = c.createGain(); mainVol.gain.value = VOLS[opt.vol]; const lim = c.createDynamicsCompressor(); mainVol.connect(lim).connect(c.destination);
  seVol = c.createGain(); seVol.gain.value = 1.3; seVol.connect(mainVol); airVol = c.createGain(); airVol.gain.value = opt.air ? AIR_VOL : 0; airVol.connect(mainVol);
  // 「サー」という音のもと（3秒。つなぎ目がわからないように、はしを重ねる）
  const n = c.sampleRate * 3, m = c.sampleRate / 2, raw = new Float32Array(n + m); for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
  hiss = c.createBuffer(1, n, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < n; i++) { const k = Math.min(1, i / m); d[i] = i < m ? raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k) : raw[i]; }
  airBeds = { wind: bed(c, 'bandpass', 420, 0.5), city: bed(c, 'lowpass', 300, 0.5), rain: bed(c, 'highpass', 1500, 0.4), room: bed(c, 'lowpass', 320, 0.4) }; airNow = '';
}
function bed(c, type, freq, q) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f).connect(g).connect(airVol); s.start(0, Math.random() * 2); return g; }
// 1つの音：高さ f から g へ、t 秒後から len 秒
function tone(out, f, g, t, len, vol, type) {
  const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (g !== f) o.frequency.exponentialRampToValueAtTime(g, s + len);
  a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(vol, s + Math.min(0.012, len / 4)); a.gain.exponentialRampToValueAtTime(0.0001, s + len); o.connect(a).connect(out); o.start(s); o.stop(s + len + 0.02);
}
// ---- 押したときの音 ----
const SE = {
  tap: () => tone(seVol, 620, 460, 0, 0.07, 0.22, 'triangle'), main: () => { tone(seVol, 520, 520, 0, 0.08, 0.2, 'triangle'); tone(seVol, 780, 780, 0.05, 0.12, 0.18, 'triangle'); }, back: () => tone(seVol, 420, 300, 0, 0.08, 0.2, 'triangle'),
  coin: () => [1760, 2349].forEach((f, i) => tone(seVol, f, f, i * 0.06, 0.12, 0.09)), stop: () => tone(seVol, 240, 150, 0, 0.09, 0.3, 'triangle'), ball: () => tone(seVol, 2600 + Math.random() * 1200, 2400, 0, 0.03, 0.03), lose: () => tone(seVol, 300, 220, 0, 0.22, 0.13, 'triangle'),
  reach: () => [523, 659, 523, 659, 784].forEach((f, i) => tone(seVol, f, f, i * 0.11, 0.13, 0.15, 'triangle')), jack: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(seVol, f, f, i * 0.1, 0.3, 0.17, 'triangle')),
  good: () => [659, 880, 1319].forEach((f, i) => tone(seVol, f, f, i * 0.08, 0.28, 0.2)), soso: () => [587, 587].forEach((f, i) => tone(seVol, f, f, i * 0.12, 0.16, 0.18)), bad: () => [330, 262].forEach((f, i) => tone(seVol, f, f, i * 0.13, 0.22, 0.2, 'triangle')),
};
function playSe(k) { if (ac && opt.vol && opt.se && ac.state === 'running') SE[k](); }
addEventListener('pointerup', wakeSound, true); addEventListener('touchend', wakeSound, true); addEventListener('keydown', wakeSound, true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled) return; wakeSound(); if (b.closest('.qa,.bet .opts')) return;       // 答えのボタンは、合っていたかの音だけ
  playSe(b.matches('.exit,.bk,.low') ? 'back' : b.classList.contains('main') ? 'main' : 'tap');
}, true);
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else wakeSound(); });

// ---- 町なかの雑音 ----
// いまいる場所と時間・天気で、下にずっと流れる音の大きさを決める
function airMix() {
  const h = S.t / 60, night = h >= 18.5 || h < 5, inside = scene === 'office' || !!shopIn, rain = S.rain && playing ? 1 : 0;
  if (inside) return { wind: 0, city: 0.02, rain: rain * 0.006, room: 0.05, night, inside };
  return { wind: { town: 0.03, city: 0.012, field: 0.05 }[scene] || 0.02, city: ({ town: 0.05, city: 0.17, field: 0.008 }[scene] || 0.05) * (night ? 0.6 : 1), rain: rain * 0.035, room: 0, night, inside };
}
const AIR = {
  bird() { const f = 2300 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4), v = 0.012 + Math.random() * 0.02; for (let i = 0; i < n; i++) tone(airVol, f * (1 + Math.random() * 0.12), f * (0.8 + Math.random() * 0.5), i * (0.1 + Math.random() * 0.05), 0.07 + Math.random() * 0.05, v); },
  bug() { for (let i = 0; i < 5; i++) tone(airVol, 4100, 4060, i * 0.07, 0.05, 0.009); },
  car() {       // 遠くの車：低い「ゴー」が、近づいて遠ざかる
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime, len = 3 + Math.random() * 2; s.buffer = hiss; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(900, t + len * 0.45); f.frequency.linearRampToValueAtTime(180, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(scene === 'city' ? 0.09 : 0.04, t + len * 0.45); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(g).connect(airVol); s.start(t, Math.random() * 2); s.stop(t + len);
  },
  keys() { const n = 3 + Math.floor(Math.random() * 7); let t = 0; for (let i = 0; i < n; i++) { t += 0.07 + Math.random() * 0.12; tone(airVol, 1500 + Math.random() * 700, 700, t, 0.018, 0.014, 'square'); } },
  cup() { const f = 2100 + Math.random() * 900; tone(airVol, f, f, 0, 0.3, 0.012); tone(airVol, f * 1.51, f * 1.51, 0.01, 0.2, 0.006); },
};
// 1秒に4回だけ見る。鳥や車は、間をあけてたまに鳴らす
function airTick() {
  if (!ac || ac.state !== 'running' || !opt.vol || !opt.air || !S) return;
  const m = airMix(), key = JSON.stringify(m), t = ac.currentTime;
  if (key !== airNow) { airNow = key; Object.keys(airBeds).forEach(k => airBeds[k].gain.setTargetAtTime(m[k], t, 0.8)); }
  if (t < airNext) return; airNext = t + 1.5 + Math.random() * 4;
  const l = shopIn ? ['cup', ''] : m.inside ? ['keys', 'keys', ''] : scene === 'city' ? ['car', 'car', m.night ? '' : 'bird'] : scene === 'field' ? (m.night ? ['bug', 'bug'] : ['bird', 'bird', '']) : m.night ? ['bug', 'bug', 'car'] : ['bird', 'bird', 'car', ''];
  const k = pick(S.rain ? l.filter(x => x !== 'bird' && x !== 'bug').concat('') : l); if (k) AIR[k]();
}
setInterval(airTick, 250);
function setVol() { keepOpt(); wakeSound(); if (!ac) return; const t = ac.currentTime; mainVol.gain.setTargetAtTime(VOLS[opt.vol], t, 0.05); airVol.gain.setTargetAtTime(opt.air ? AIR_VOL : 0, t, 0.15); if (!opt.vol) setTimeout(() => { if (!opt.vol) ac.suspend().catch(() => {}); }, 300); }
