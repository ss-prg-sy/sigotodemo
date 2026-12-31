// お金をかけて遊ぶコーナー（ゲームセンターの奥）。使うのはゲームの中のお金だけ。当たりは回す前にくじで決め、止める場所や玉の動きでは変わらない
// ふつうの日は、平均で かけたお金の約93%がもどる。台ごとに、5日に1日くらい「出やすい日」（約111%）がある。ならすと約96〜97%＝長い目では減るが、勝って帰れる日もある
const BET_MIN = 100, BET_MAX = 10000000, BET_STEP = [100, 500, 1000, 3000, 5000, 10000, 30000, 50000, 100000, 300000, 1000000, 3000000, 10000000];
const SLOT_WIN = [['cherry', 'さくらんぼ', 10, 2], ['bell', 'すず', 13, 7], ['cat', 'ねこ', 160, 15], ['fire', '花火', 1000, 50], ['seven', '7', 6000, 300]];       // 絵柄・名前・何回に1回・何倍
const PACHI = { hit: 9, mul: 4, more: 0.52, max: 20 };       // 何回に1回・1回の当たりが何倍・もう1回つづく割合・つづく回数の上限
const BET_KIND = { pachi: { name: 'パチンコ「夜空の花火」', min: 4, go: '玉をうつ' }, slot: { name: 'スロット「ねこ小町」', min: 2, go: '回す' } };
const BET_LUCK = 1.2, luckyDay = (kind, d) => rnd(d * 3 + (kind === 'slot' ? 17 : 5), 41) < 0.2, luckOf = kind => luckyDay(kind, townDay()) ? BET_LUCK : 1;       // 出やすい日は、町の暦と台で決まる（遊んでいるときは、どの日かわからない）
let betNow = 1000;

const betDay = () => S.bet.day === S.day ? S.bet.got1 - S.bet.put1 : 0, plus = n => (n > 0 ? '+' : n < 0 ? '-' : '') + yen(Math.abs(n));
const betLate = (kind, n) => S.t + BET_KIND[kind].min * n > 24 * 60 - 10;
// くじ：結果をぜんぶ先に決める
function drawSlot() {
  let r = Math.random() / luckOf('slot'); for (const [k, , n, mul] of SLOT_WIN) { if (r < 1 / n) return { k, mul, see: [k, k, k] }; r -= 1 / n; }
  const see = [0, 1, 2].map(() => pick(REEL)); if (see[0] === see[1] && see[1] === see[2]) see[2] = pick(REEL.filter(k => k !== see[0])); return { k: '', mul: 0, see };
}
function drawPachi() {
  const d = () => 1 + Math.floor(Math.random() * 9), a = d(), r = Math.random();
  if (Math.random() < luckOf('pachi') / PACHI.hit) { let n = 1; while (n < PACHI.max && Math.random() < PACHI.more) n++; return { n, mul: n * PACHI.mul, see: [a, a, a], reach: r < 0.45 ? 3 : r < 0.8 ? 2 : 1 }; }
  if (Math.random() < 0.18) return { n: 0, mul: 0, see: [a, mod(a - 1 + (Math.random() < 0.6 ? -1 : 1), 9) + 1, a], reach: r < 0.03 ? 3 : r < 0.25 ? 2 : 1 };
  let c = d(); while (c === a) c = d(); return { n: 0, mul: 0, see: [a, d(), c], reach: 0 };
}

// ---- 画面 ----
function betHome(direct) {
  const all = S.bet.got - S.bet.put, need = hunting() ? 0 : monthlyCosts().reduce((a, r) => a + r[1], 0);
  sheet('ジャラジャラコーナー', S.money < BET_MIN ? hunting() ? 'さいふが、からっぽ…。\nスーパーのアルバイトで、かせいでこよう。' : 'さいふが、からっぽ…。今日は見るだけ。' : (betDay() > 0 ? '今日は、勝っています！ ここでやめれば、勝ちのまま帰れます。' : 'じゃらじゃらと、玉の音。\n減る日のほうが多いけれど、勝って帰れる日もあります。') + (S.money < need ? '\n家賃などに、4週ごとに' + yen(need) + 'いります。残しておこう。' : hunting() && S.money < 5000 ? '\n就活中です。つかいすぎに注意！' : ''),
    Object.keys(BET_KIND).map(k => ({ label: BET_KIND[k].name, note: (k === 'pachi' ? '当たりがつづくと大きい' : '自分で止める') + '\n1回' + BET_KIND[k].min + '分', off: S.money < BET_MIN || betLate(k, 1), on: () => betTable(k) })).concat({ label: '当たりやすさを見る', on: betOdds }, direct ? { label: 'とじる', on: closeSheet } : []),
    listBox([['所持金', yen(S.money)], ['今日の差し引き', plus(betDay())], ['きのう、出やすかった台', Object.keys(BET_KIND).filter(k => luckyDay(k, townDay() - 1)).map(k => BET_KIND[k].name.split('「')[0]).join('と') || 'なし'], ...(S.bet.n ? [['これまでの差し引き', plus(all) + '（' + S.bet.n.toLocaleString('ja-JP') + '回）'], ['いちばん大きい当たり', S.bet.top ? yen(S.bet.top) : 'まだない']] : [])]));
  if (!direct) setFree('ゲームセンター', () => enterPlace(byId('game'), 1));
}
function betOdds() {
  const body = el('div'), h = t => el('h3', 'part', t);
  body.append(h('スロット'), listBox(SLOT_WIN.map(([, name, n, mul]) => [name + 'が3つ', n.toLocaleString('ja-JP') + '回に1回 → ' + mul + '倍'])), h('パチンコ'), listBox([['数字が3つそろう', PACHI.hit + '回に1回 → ' + PACHI.mul + '倍'], ['もう1回つづく', Math.round(PACHI.more * 100) + '%（' + PACHI.max + '回まで）']]), h('倍にする勝負'), listBox([['箱を1つえらぶ', '2回に1回 → 2倍']]));
  sheet('当たりやすさ', '使うのは、ゲームの中のお金だけです。\n10,000円分遊ぶと、ふつうの日は平均で9,300円くらいもどります。\nどの台にも、5日に1日くらい「出やすい日」があり、当たりが' + BET_LUCK + '倍出ます。その日がいつかは、つぎの日までひみつです。\nそれでもならすと、長く遊ぶほど減ります。止めるタイミングや、前の結果では変わりません。', [{ label: '台をえらぶ', main: 1, on: () => betHome() }], body); setFree('台をえらぶ', betHome);
}
function betTable(kind) {
  const K = BET_KIND[kind], body = el('div', 'bet'), cv = el('canvas'), msg = el('p', 'bmsg'), row = el('div', 'bnum'), num = el('input', 'name'), info = el('div', 'binfo'), box = el('div', 'opts'), less = el('button', '', '−'), more = el('button', '', '＋');
  cv.width = 640; cv.height = 430; msg.setAttribute('aria-live', 'polite'); num.type = 'text'; num.inputMode = 'numeric'; num.maxLength = 10; num.setAttribute('aria-label', '1回にかけるお金（円）'); less.setAttribute('aria-label', 'へらす'); more.setAttribute('aria-label', 'ふやす');
  row.append(less, num, el('b', '', '円'), more); const quick = dialChips([['最小', () => BET_MIN], ['半分', () => betNow / 2], ['2倍', () => betNow * 2], ['最大', () => top()]], v => { setBet(v); idle(); }); body.append(cv, msg, row, quick, info, box);
  const V = kind === 'slot' ? slotView(cv) : pachiView(cv); let timers = [], skip = null, left = 0;
  const top = () => clamp(S.money, BET_MIN, BET_MAX), later = (f, ms) => timers.push(setTimeout(f, ms)), calm = () => { timers.forEach(clearTimeout); timers = []; };
  const setBet = v => { betNow = clamp(Math.round(v) || BET_MIN, BET_MIN, top()); num.value = betNow.toLocaleString('ja-JP'); };
  const say = (t, big) => { msg.textContent = t; msg.classList.toggle('big', !!big); }, tell = () => { info.replaceChildren(el('span', '', '所持金 ' + yen(S.money)), el('span', betDay() < 0 ? 'down' : '', '今日 ' + plus(betDay()))); };
  const btns = list => box.replaceChildren(...list.map(o => { const b = el('button', o.main ? 'main' : ''); b.append(el('span', '', o.label)); if (o.note) b.append(el('small', '', o.note)); b.disabled = !!o.off; b.onclick = o.on; return b; }));
  const lock = on => { if (on) lockCard(); else if (card) { card.lock = false; showExit(); } [less, more, num, ...quick.children].forEach(e => { e.disabled = on; }); };
  const idle = () => {
    skip = null; lock(false); setBet(betNow); tell(); const poor = S.money < BET_MIN, no = n => S.money < betNow * n || betLate(kind, n);
    if (poor) say(hunting() ? 'さいふが、からっぽ…。バイトしよう。' : 'さいふが、からっぽ…。');
    btns([{ label: K.go, note: betLate(kind, 1) ? 'もうすぐ閉店' : yen(betNow), main: 1, off: poor || no(1), on: () => play(1) }, { label: '10回まとめて', note: betLate(kind, 10) ? '時間がたりない' : yen(betNow * 10), off: no(10), on: () => play(10) }]);
  };
  const step = d => { const l = BET_STEP, i = d > 0 ? l.find(v => v > betNow) : l.slice().reverse().find(v => v < betNow); setBet(i || betNow); idle(); };
  less.onclick = () => step(-1); more.onclick = () => step(1); num.onfocus = () => { num.value = betNow; num.select(); }; num.onchange = () => { setBet(numOf(num.value)); idle(); };
  // 払う → 回す → 受けとる
  function play(n) {
    const bet = betNow, cost = bet * n; if (S.money < cost || betLate(kind, n)) return idle(); lock(true);
    const B = S.bet; if (B.day !== S.day) Object.assign(B, { day: S.day, put1: 0, got1: 0 }); const first = !B.put1; pay(cost); B.put += cost; B.put1 += cost; B.n += n; S.t += K.min * n; playSe('coin');
    if (first) { addMood(4); S.fav.game = (S.fav.game || 0) + 1; const up = growTown(5); if (up) waiting.push(() => showTownUp(up)); }
    note(); tell(); updateHud(); const rs = Array.from({ length: n }, kind === 'slot' ? drawSlot : drawPachi);
    if (n > 1) return many(rs, bet);
    const r = rs[0], done = () => { calm(); skip = null; r.mul ? won(bet * r.mul, r) : lost(); };
    say(''); if (kind === 'slot') spin(r, done); else shoot(r, done);
  }
  function note() { const w = 'ジャラジャラコーナーで遊んだ（'; S.log = S.log.filter(x => !String(x).startsWith(w)).concat(w + '差し引き ' + plus(betDay()) + '）'); }
  function lost() { addMood(-1); playSe('lose'); say(betDay() < -50000 && Math.random() < 0.3 ? 'はずれ。店員さん「今日は、ここまでにしますか？」' : pick(['はずれ', 'はずれ…', 'はずれ。つぎこそ…？'])); idle(); }
  function take(win) { earn(win); S.bet.got += win; S.bet.got1 += win; if (win > S.bet.top) { S.bet.top = win; if (win >= 100000) remember('ジャラジャラコーナーで' + yen(win) + 'を当てた', 'life'); } note(); updateHud(); }
  function won(win, r) {
    playSe(r.mul >= 15 ? 'jack' : 'good'); addMood(r.mul >= 15 ? 12 : r.mul >= 6 ? 5 : 1); left = 3; say((r.n || r.mul >= 15 ? '大当たり！ ' : '当たり！ ') + r.mul + '倍　+' + yen(win), 1); offer(win);
  }
  function offer(win) {
    if (!left) { take(win); return idle(); }
    btns([{ label: '受けとる', note: '+' + yen(win), main: 1, on: () => { take(win); playSe('coin'); idle(); } }, { label: '倍にする勝負', note: '2回に1回\n負けると0円', on: () => duel(win) }]);
  }
  function duel(win) {
    say('当たりの箱は、どっち？　あと' + left + '回'); const ok = i => { const hit = Math.random() < 0.5; left--; if (hit) { playSe('good'); say('当たり！　+' + yen(win * 2), 1); offer(win * 2); } else { playSe('bad'); say((i ? '左' : '右') + 'だった…。' + yen(win) + 'が消えた'); addMood(-3); idle(); } };
    btns([{ label: '左の箱', on: () => ok(0) }, { label: '右の箱', on: () => ok(1) }]);
  }
  function many(rs, bet) {
    V.start(); say('10回まとめて…'); const end = () => {
      calm(); const win = rs.reduce((a, r) => a + r.mul * bet, 0), best = rs.reduce((a, r) => r.mul > a.mul ? r : a), hits = rs.filter(r => r.mul).map(r => r.mul + '倍'); V.show(best); if (win) take(win); addMood(best.mul >= 20 ? 12 : win > bet * 10 ? 3 : -3); playSe(best.mul >= 20 ? 'jack' : win ? 'coin' : 'lose'); updateHud();
      say(hits.length ? '10回中 ' + hits.length + '回当たり（' + hits.join('・') + '）\n差し引き ' + plus(win - bet * 10) : '10回とも、はずれ…', win > bet * 10); idle();
    }; skip = end; btns([{ label: '早送り', main: 1, on: () => skip && skip() }]); later(end, 1100);
  }
  // スロット：左・まんなか・右を、自分で止める
  function spin(r, done) {
    V.start(); let i = 0; const names = ['左', 'まんなか', '右'], ask = () => btns([{ label: '止める（' + names[i] + '）', main: 1, on: stop }]);
    const stop = () => { if (i > 2) return; const ms = V.stop(i, r.see[i]); playSe('stop'); i++; if (i === 2 && r.see[0] === r.see[1]) { say('リーチ！', 1); later(() => playSe('reach'), 120); } if (i < 3) return ask(); skip = null; btns([{ label: '…', off: 1 }]); later(done, ms + 120); };
    skip = stop; ask();
  }
  // パチンコ：玉が落ちて、数字が回る。そろうと、もう1回つづくかも
  function shoot(r, done) {
    const T = V.shoot(r); let n = 0; const rounds = () => { calm(); if (!r.n) return done(); n++; V.round(n); playSe(n > 1 ? 'good' : 'jack'); say(n > 1 ? 'つづいた！ ' + n + '回目' : '大当たり！', 1); later(n < r.n ? rounds : done, 1050); };
    if (r.reach) later(() => { say(['', 'リーチ', 'リーチ！', '金色のリーチ！！'][r.reach], r.reach > 1); playSe('reach'); }, T.reach); later(rounds, T.end);
    skip = () => { if (n) { calm(); V.round(r.n); return done(); } V.show(r); rounds(); }; btns([{ label: '早送り', main: 1, on: () => skip && skip() }]);
  }
  cv.onclick = () => { if (skip) skip(); };
  sheet(K.name, null, null, body); setFree('台をえらぶ', betHome); say(kind === 'slot' ? 'ボタンか絵をタップで、1つずつ止まる' : '数字が3つそろうと、当たり'); idle();
}

// ---- 台の絵 ----
const REEL = ['cherry', 'leaf', 'bell', 'cherry', 'cat', 'leaf', 'fire', 'bell', 'seven'];
const FIRE_COL = ['#ff7a8a', '#ffd25a', '#7fd4ff', '#b9f08a', '#d7a6ff'];
function betIcon(c, k, x, y, s) {
  const dot = (a, b, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); }, line = (w, f, ...p) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'cherry') { line(0.09, '#4f8a3c', [-0.42, 0.3], [0.12, -0.72], [0.42, 0.42]); c.fillStyle = '#5fa63a'; c.beginPath(); c.ellipse(0.42, -0.66, 0.34, 0.15, 0.25, 0, 7); c.fill(); dot(-0.42, 0.42, 0.36, '#d92f45'); dot(0.42, 0.5, 0.36, '#e84a5c'); dot(-0.53, 0.3, 0.09, '#ffc2ca'); dot(0.31, 0.38, 0.09, '#ffd5da'); }
  if (k === 'leaf') { c.fillStyle = '#8fb3a4'; c.beginPath(); c.moveTo(-0.6, 0.55); c.quadraticCurveTo(-0.65, -0.65, 0.65, -0.65); c.quadraticCurveTo(0.6, 0.6, -0.6, 0.55); c.fill(); line(0.07, '#5f8778', [-0.75, 0.72], [0.35, -0.38]); }
  if (k === 'bell') { dot(0, 0.62, 0.17, '#a86a1c'); c.fillStyle = '#f2b52c'; c.beginPath(); c.moveTo(-0.75, 0.5); c.quadraticCurveTo(-0.48, 0.25, -0.46, -0.15); c.bezierCurveTo(-0.44, -0.9, 0.44, -0.9, 0.46, -0.15); c.quadraticCurveTo(0.48, 0.25, 0.75, 0.5); c.fill(); dot(0, -0.74, 0.12, '#d9921c'); line(0.09, '#fbe09a', [-0.24, -0.3], [-0.26, 0.15]); }
  if (k === 'cat') { c.fillStyle = '#fff'; c.strokeStyle = '#6b5a50'; c.lineWidth = 0.07; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-0.7, -0.75); c.lineTo(-0.25, -0.52); c.lineTo(0.25, -0.52); c.lineTo(0.7, -0.75); c.lineTo(0.75, 0.1); c.bezierCurveTo(0.72, 0.85, -0.72, 0.85, -0.75, 0.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f0a24a'; c.beginPath(); c.moveTo(0.7, -0.72); c.lineTo(0.25, -0.5); c.quadraticCurveTo(0.35, -0.1, 0.73, 0); c.fill(); dot(-0.3, 0.02, 0.09, '#33272a'); dot(0.3, 0.02, 0.09, '#33272a'); dot(0, 0.2, 0.07, '#e06a7a'); line(0.05, '#6b5a50', [-0.17, 0.36], [0, 0.28], [0.17, 0.36]); [-1, 1].forEach(d => { line(0.04, '#9a8a80', [d * 0.5, 0.2], [d * 0.9, 0.14]); line(0.04, '#9a8a80', [d * 0.5, 0.32], [d * 0.88, 0.38]); }); }
  if (k === 'fire') { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = i % 2 ? 0.62 : 0.85; line(0.09, FIRE_COL[i % 3], [Math.cos(a) * 0.25, Math.sin(a) * 0.25], [Math.cos(a) * q, Math.sin(a) * q]); dot(Math.cos(a) * q, Math.sin(a) * q, 0.08, FIRE_COL[(i + 1) % 5]); } dot(0, 0, 0.15, '#ff9d3c'); }
  if (k === 'seven') { c.lineJoin = 'round'; c.beginPath(); c.moveTo(-0.6, -0.8); c.lineTo(0.62, -0.8); c.lineTo(0.62, -0.45); c.quadraticCurveTo(0.12, 0.1, 0.05, 0.8); c.lineTo(-0.38, 0.8); c.quadraticCurveTo(-0.3, 0.05, 0.12, -0.42); c.lineTo(-0.6, -0.42); c.closePath(); c.strokeStyle = '#ffd25a'; c.lineWidth = 0.2; c.stroke(); c.fillStyle = '#d3243c'; c.fill(); }
  c.restore();
}
// まわりの電球。ゆっくり交互に光る（はやい点めつはしない）
function betLamps(c, on, t) { const f = Math.floor(t * 2) % 2; for (let i = 0; i < 22; i++) { const x = 20 + i * 28.57, lit = on && i % 2 === f; [13, 417].forEach(y => { c.fillStyle = lit ? '#ffe27a' : '#8a5a78'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }); } }
// 動いているあいだだけ描く。カードが閉じたら自分で止まる
function betLoop(cv, draw) {
  let raf = 0, busy = false, last = 0; const go = now => { const t = now / 1000, dt = Math.min(0.04, Math.max(0, t - last)); last = t; const keep = draw(t, dt); raf = 0; if (keep && cv.isConnected) raf = requestAnimationFrame(go); else busy = false; };
  return () => { if (busy && raf) return; busy = true; last = performance.now() / 1000; raf = requestAnimationFrame(go); };
}
function slotView(cv) {
  const c = cv.getContext('2d'), H = 112, X = [70, 240, 410], sym = (i, n) => REEL[mod(n * [1, 2, 4][i] + i * 3, 9)], R = X.map((x, i) => ({ p: [8, 4, 2][i], from: 0, to: 0, t0: 0, ms: 0, run: 0 })), secs = () => performance.now() / 1000; let lit = 0;
  const at = (r, t) => { if (r.run) return r.p + (t - r.t0) * 20; if (!r.ms) return r.p; const u = clamp((t - r.t0) * 1000 / r.ms, 0, 1); return r.from + (r.to - r.from) * (1 - (1 - u) * (1 - u)); };
  const draw = t => {
    rr(c, 0, 0, 640, 430, 18, '#5a2f52'); rr(c, 26, 28, 588, 374, 14, '#c9486a'); rr(c, 44, 46, 552, 338, 12, '#2c1a33'); betLamps(c, moving(t) || lit, t);
    R.forEach((r, i) => { const p = at(r, t), n0 = Math.floor(p), x = X[i]; c.save(); c.beginPath(); c.roundRect(x, 58, 160, 314, 8); c.clip(); c.fillStyle = '#fffaf0'; c.fillRect(x, 58, 160, 314); for (let n = n0 - 2; n <= n0 + 2; n++) betIcon(c, sym(i, n), x + 80, 215 + (p - n) * H, 43); const g = c.createLinearGradient(0, 58, 0, 372); g.addColorStop(0, 'rgba(40,20,50,.5)'); g.addColorStop(0.3, 'rgba(40,20,50,0)'); g.addColorStop(0.7, 'rgba(40,20,50,0)'); g.addColorStop(1, 'rgba(40,20,50,.5)'); c.fillStyle = g; c.fillRect(x, 58, 160, 314); c.restore(); });
    c.strokeStyle = lit ? '#ffd23c' : 'rgba(217,64,90,.75)'; c.lineWidth = lit ? 9 : 4; c.beginPath(); c.roundRect(60, 158, 520, 114, 10); c.stroke(); return moving(t);
  };
  const moving = t => R.some(r => r.run || (t - r.t0) * 1000 < r.ms + 60), kick = betLoop(cv, draw), set = (i, k) => { const r = R[i], t = secs(); r.p = at(r, t); let n = Math.ceil(r.p) + 1; while (sym(i, n) !== k) n++; return [r, t, n]; };
  draw(0);
  return {
    start() { lit = 0; const t = secs(); R.forEach(r => { r.p = mod(at(r, t), 9); r.t0 = t; r.run = 1; r.ms = 0; }); kick(); },
    stop(i, k) { const [r, t, n] = set(i, k); Object.assign(r, { from: r.p, to: n, t0: t, run: 0, ms: clamp((n - r.p) * 100, 180, 700) }); if (i === 2 && R.every((q, j) => sym(j, j === 2 ? n : q.to) === k)) setTimeout(() => { lit = 1; kick(); draw(secs()); }, r.ms); r.p = n; kick(); return r.ms; },
    show(o) { o.see.forEach((k, i) => { const [r, t, n] = set(i, k); Object.assign(r, { p: n, to: n, from: n, run: 0, ms: 0, t0: t }); }); lit = o.mul ? 1 : 0; draw(secs()); },
  };
}
function pachiView(cv) {
  const c = cv.getContext('2d'), nails = [], LCD = [205, 112, 230, 140], secs = () => performance.now() / 1000; let balls = [], t0 = 0, mode = 'rest', res = { see: [3, 5, 8], reach: 0 }, shot = 0, round = 0, hole = 0, tick = 0, T = {};
  for (let j = 0; j < 8; j++) for (let i = 0; i < 13; i++) { const x = 50 + i * 45 + (j % 2 ? 22 : 0), y = 70 + j * 42; if (x < 66 || x > 574 || x > LCD[0] - 24 && x < LCD[0] + LCD[2] + 24 && y > LCD[1] - 26 && y < LCD[1] + LCD[3] + 26 || Math.abs(x - 320) < 34 && y > 250) continue; nails.push([x, y]); }
  const drop = () => { balls.push({ age: 0, x: 190 + Math.random() * 260, y: 36, vx: (Math.random() - 0.5) * 160, vy: 40 }); };
  const move = dt => { for (let k = 0; k < 2; k++) balls.forEach(b => {
    const h = dt / 2; if (b.g) return; b.vy += 620 * h; b.x += b.vx * h; b.y += b.vy * h; if (b.x < 40) { b.x = 40; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > 600) { b.x = 600; b.vx = -Math.abs(b.vx) * 0.6; }
    const [lx, ly, lw, lh] = LCD; if (b.x > lx - 8 && b.x < lx + lw + 8 && b.y > ly - 8 && b.y < ly + lh + 8) { if (b.y < ly + 8) { b.y = ly - 8; b.vy = -Math.abs(b.vy) * 0.35; b.vx += (b.x < 320 ? -1 : 1) * 40; } else if (b.x < 320) { b.x = lx - 8; b.vx = -Math.abs(b.vx) * 0.5; } else { b.x = lx + lw + 8; b.vx = Math.abs(b.vx) * 0.5; } }
    for (const [x, y] of nails) { const dx = b.x - x, dy = b.y - y, q = dx * dx + dy * dy; if (q < 132 && q > 0) { const l = Math.sqrt(q), nx = dx / l, ny = dy / l, v = b.vx * nx + b.vy * ny; b.x = x + nx * 11.5; b.y = y + ny * 11.5; if (v < 0) { b.vx -= 1.5 * v * nx; b.vy -= 1.5 * v * ny; b.vx += (Math.random() - 0.5) * 36; if (++tick % 7 === 0) playSe('ball'); } } }
  }); balls = balls.filter(b => b.y < 425 && (b.age += dt) < 6); };
  // 数字：左 → 右 → まんなか の順に止まる。リーチのときは、まんなかがゆっくり
  const digit = (i, t) => { const end = T['s' + i], goal = res.see[i]; if (mode === 'rest' || t >= end) return goal; if (mode === 'fast') return t * 22 + i * 3; const slow = i === 1 && res.reach ? (end - T.reach / 1000) : 0.5, u = clamp((t - end + slow) / slow, 0, 1), turn = slow > 1 ? 27 : 9; return u ? goal - turn * (1 - u) * (1 - u) : goal - turn - (end - slow - t) * 22; };
  const lcd = t => {
    const [x, y, w, h] = LCD, hot = mode === 'play' && res.reach && t * 1000 > T.reach ? res.reach : 0, g = c.createLinearGradient(0, y, 0, y + h), k = round ? ['#7a1f3c', '#e8894a'] : [['#101a44', '#2f3f86'], ['#12355f', '#2f7fb8'], ['#5a1230', '#c43a4a'], ['#6b4a08', '#e0b23c']][hot];
    rr(c, x - 10, y - 10, w + 20, h + 20, 14, '#d8a53c'); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 8); c.clip(); c.fillStyle = g; c.fillRect(x, y, w, h);
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + rnd(i, 3) * w, y + rnd(i, 8) * h * 0.7, 2, 2); }
    if (round || hot > 1) for (let i = 0; i < (round ? 5 : 2); i++) { const a = (t * 0.55 + i * 0.37) % 1, q = Math.floor(t * 0.55 + i * 0.37), fx = x + 25 + rnd(i, q % 97) * (w - 50), fy = y + 20 + rnd(q % 89, i) * h * 0.55; c.globalAlpha = 1 - a; c.strokeStyle = FIRE_COL[(i + q) % 5]; c.lineWidth = 3; c.lineCap = 'round'; for (let j = 0; j < 10; j++) { const an = j * Math.PI / 5, r1 = 12 + a * 26, r2 = 18 + a * 40; c.beginPath(); c.moveTo(fx + Math.cos(an) * r1, fy + Math.sin(an) * r1); c.lineTo(fx + Math.cos(an) * r2, fy + Math.sin(an) * r2); c.stroke(); } c.globalAlpha = 1; }
    c.font = 'bold 74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    [0, 1, 2].forEach(i => { const p = digit(i, t), n = Math.round(p); [n - 1, n, n + 1].forEach(m => { const yy = y + h * (round ? 0.6 : 0.52) + (p - m) * 96; if (Math.abs(p - m) > 0.9) return; const s = String(mod(m - 1, 9) + 1), xx = x + w * (0.2 + i * 0.3); c.strokeStyle = '#fff'; c.lineWidth = 9; c.strokeText(s, xx, yy); c.fillStyle = +s === 7 ? '#d3243c' : +s % 2 ? '#d9731c' : '#1f66c1'; c.fillText(s, xx, yy); }); });
    if (round) { c.font = 'bold 23px sans-serif'; c.strokeStyle = '#7a1f3c'; c.lineWidth = 6; const s = '当たり ' + round + '回　' + round * PACHI.mul + '倍'; c.strokeText(s, 320, y + 20); c.fillStyle = '#ffe89a'; c.fillText(s, 320, y + 20); } c.restore();
  };
  const draw = (now, dt) => {
    const t = now - t0, run = mode !== 'rest';
    if (run && (t < 1.9 || round) && t > shot * 0.13) { shot++; drop(); }
    if (dt) move(dt);       // 数字が止まったあとも、玉は最後まで落ちる
    rr(c, 0, 0, 640, 430, 18, '#5a2f52'); rr(c, 26, 26, 588, 378, 26, '#1d2a5c'); c.fillStyle = '#2a3b7a'; c.beginPath(); c.ellipse(320, 215, 270, 178, 0, 0, 7); c.fill(); betLamps(c, run || round, now);
    c.fillStyle = '#f4d58a'; nails.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); });
    const s = run && mode === 'play' && !round ? clamp(t / 0.62, 0, 1.25) : 2, lucky = s < 1.25 ? [320 + 74 * Math.cos(s * 6.2) * Math.max(0, 1 - s), s < 1 ? 268 : 268 + (s - 1) * 150] : null; if (s < 1.25) hole = now; const glow = now - hole < 0.7 && s >= 1 && run;
    rr(c, 288, 296, 64, 30, 9, glow ? '#ffe27a' : '#c9486a'); rr(c, 304, 296, 32, 14, 5, '#1b1230'); lcd(t);
    balls.concat(lucky ? { x: lucky[0], y: lucky[1] } : []).forEach(b => { c.fillStyle = '#aab4c2'; c.beginPath(); c.arc(b.x, b.y, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - 2.5, b.y - 2.5, 3, 0, 7); c.fill(); });
    return run || balls.length > 0;
  };
  const kick = betLoop(cv, draw), begin = m => { t0 = secs(); mode = m; round = 0; shot = 0; balls = []; }, rest = () => setTimeout(() => { mode = 'rest'; }, 300);
  draw(0, 0);
  return {
    start() { T = { s0: 99, s1: 99, s2: 99 }; begin('fast'); kick(); },
    shoot(r) { res = r; T = { s0: 1.5, s2: 2.1, s1: r.reach ? 3.6 + r.reach * 0.5 : 2.6, reach: 2150 }; begin('play'); kick(); const end = T.s1 * 1000 + 250; if (!r.n) setTimeout(() => { if (res === r) mode = 'rest'; }, end + 200); return { reach: T.reach, end }; },
    round(n) { if (!round) { t0 = secs() - 10; shot = 77; } mode = 'play'; round = n; kick(); clearTimeout(T.off); T.off = setTimeout(() => { mode = 'rest'; }, 2600); },
    show(r) { res = r; T = {}; mode = 'rest'; round = r.n; draw(secs(), 0); kick(); if (!r.n) rest(); },
  };
}
