// 会社での1日と、4つの仕事ミニゲーム。どれも終わると done(星の数 1〜3) を呼ぶ
const JOBS = {
  bug: { name: 'テスト：バグさがし', note: '1つだけ違う文字を見つける', run: playBug },
  order: { name: '段取り：順番ならべ', note: '正しい順番でタップ', run: playOrder },
  talk: { name: '打合せ：聞き取り', note: 'いちばん良い返事を選ぶ', run: playTalk },
};
let jobTimer = 0;
// 体力が少ないと、制限時間が短くなる
const tired = () => S.sta < 25;

function countdown(sec, bar, onEnd) {
  let end = performance.now() + sec * 1000;
  clearInterval(jobTimer);
  jobTimer = setInterval(() => {
    const left = end - performance.now();
    bar.style.width = Math.max(0, left / sec / 10) + '%';
    if (left <= 0) { clearInterval(jobTimer); onEnd(); }
  }, 50);
  return { minus(s) { end -= s * 1000; }, stop() { clearInterval(jobTimer); } };
}
function timeBar() { const d = el('div', 'clock'), e = el('em'); d.append(e); return [d, e]; }

function playBug(done) {
  let found = 0; const total = 5, pairs = shuffle(ODD_PAIRS), body = el('div'), [bar, em] = timeBar(), grid = el('div', 'grid');
  body.append(bar, grid);
  const s = sheet('バグさがし', '1つだけ違う文字があります。タップして直そう。', null, body);
  const finish = () => done(found >= 5 ? 3 : found >= 3 ? 2 : 1, total + '件中 ' + found + '件を修正');
  const clock = countdown(tired() ? 18 : 26, em, finish);
  const next = () => {
    s.querySelector('h2').textContent = 'バグさがし（' + (found + 1) + '/' + total + '）';
    const [a, b] = shuffle(pairs[found]), at = Math.floor(Math.random() * 25);
    grid.replaceChildren();
    for (let i = 0; i < 25; i++) {
      const x = el('button', '', i === at ? b : a);
      if (i === at) x.dataset.ok = 1;
      x.onclick = () => {
        if (i !== at) { x.classList.add('ng'); x.disabled = true; clock.minus(2); return; }
        if (++found === total) { clock.stop(); finish(); } else next();
      };
      grid.append(x);
    }
  };
  next();
}

function playOrder(done) {
  const set = pick(ORDER_SETS), box = el('div', 'steps'); let at = 0, miss = 0;
  shuffle(set.s).forEach(t => {
    const b = el('button', '', t);
    b.onclick = () => {
      if (t !== set.s[at]) { miss++; b.classList.add('ng'); setTimeout(() => b.classList.remove('ng'), 350); return; }
      b.textContent = ++at + '. ' + t; b.className = 'ok'; b.disabled = true;
      if (at === set.s.length) setTimeout(() => done(miss === 0 ? 3 : miss <= 2 ? 2 : 1, miss ? 'まちがい ' + miss + '回' : 'まちがいなし'), 500);
    };
    box.append(b);
  });
  sheet(set.t, '最初にやることから順番にタップしよう。', null, box);
}

function playTalk(done) {
  const qs = shuffle(TALKS).slice(0, 3); let i = 0, good = 0;
  const next = () => {
    if (i === 3) { done(Math.max(1, good), '3つ中 ' + good + 'つ、良い返事ができた'); return; }
    const q = qs[i++], body = el('div'), box = el('div', 'steps');
    body.append(el('p', 'say', q.q), box);
    shuffle(q.a).forEach(t => {
      const ok = t === q.a[0], b = el('button', '', t);
      if (ok) b.dataset.ok = 1;
      b.onclick = () => {
        if (ok) good++;
        box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.className = 'ok'; });
        if (!ok) b.className = 'ng';
        setTimeout(next, 1100);
      };
      box.append(b);
    });
    sheet('お客さまとの打合せ（' + i + '/3）', 'お客さまがこう言っています。どうする？', null, body);
  };
  next();
}

// 残業：夜間リリース。緑のところで止める
function playRelease(done) {
  let round = 0, hit = 0, raf = 0;
  const steps = ['バックアップ', 'プログラム入れかえ', '動作確認'];
  const next = () => {
    if (round === 3) { done(Math.max(1, hit), '3つ中 ' + hit + 'つ成功'); return; }
    const w = 24 - round * 4, z = 12 + Math.random() * (76 - w), t0 = performance.now(), speed = (tired() ? 1.35 : 1) * (0.75 + round * 0.2);
    const body = el('div'), ga = el('div', 'gauge'), zone = el('div', 'zone'), pin = el('div', 'pin');
    zone.style.left = z + '%'; zone.style.width = w + '%'; ga.append(zone, pin); body.append(ga);
    let pos = 0, live = true;
    const tick = now => { if (!live) return; const p = Math.max(0, now - t0) / 1000 * speed % 2; pos = (p < 1 ? p : 2 - p) * 100; pin.style.left = pos + '%'; raf = requestAnimationFrame(tick); };
    const s = sheet('夜間リリース：' + steps[round], '緑のところで止めよう。', [{ label: 'いま実行！', main: 1, on: () => {
      if (!live) return; live = false; cancelAnimationFrame(raf);
      const ok = pos >= z && pos <= z + w; if (ok) hit++;
      s.querySelector('h2').textContent = ok ? '成功！' : 'おしい…やり直して完了';
      round++; setTimeout(next, 800);
    } }], body);
    raf = requestAnimationFrame(tick);
  };
  next();
}

function starsBox(n) { const d = el('div', 'stars'); d.setAttribute('aria-label', '星' + n + 'つ'); for (let i = 0; i < 3; i++) d.append(el(i < n ? 'span' : 's', '', '★')); return d; }

// ---- 会社の1日 ----
function goToWork() {
  const late = S.t > WORK_START, stars = [];
  if (late) { addMood(-8); S.log.push('遅刻してしまった'); }
  const slots = late && S.t > 12 * 60 ? ['午後の仕事', '夕方の仕事'] : ['午前の仕事', '午後の仕事', '夕方の仕事'];
  let i = 0, last = '';
  const before = rankIdx();
  const nextSlot = () => {
    if (i === slots.length) { endWork(stars, late, before); return; }
    S.t = [10, 14, 16.5][3 - slots.length + i] * 60; updateHud();
    const keys = shuffle(Object.keys(JOBS).filter(k => k !== last)).slice(0, 2);
    const head = i === 0 ? (late ? '「遅刻だよ。次は気をつけてね」と部長。\n' : '「おはようございます！」\n') : i === 1 ? 'お昼ごはんを食べて、もうひと仕事。\n' : 'あと少しで定時です。\n';
    sheet(slots[i], head + 'どの仕事をやる？' + (tired() ? '\n（つかれていて、集中が続かない…）' : ''),
      keys.map(k => ({ label: JOBS[k].name, note: JOBS[k].note, on: () => { last = k; JOBS[k].run(result); } })));
  };
  const result = (n, text) => {
    stars.push(n); addSta(-14); addMood(n === 3 ? -3 : -7);
    const e = addExp(n * 10); i++; updateHud();
    sheet(n === 3 ? 'かんぺき！' : n === 2 ? 'いい仕事！' : 'なんとか終わった', text + '\n経験 +' + e, [{ label: 'つぎへ', main: 1, on: nextSlot }], starsBox(n));
  };
  nextSlot();
}
function endWork(stars, late, before) {
  const base = RANKS[before].pay, bonus = stars.reduce((a, b) => a + b, 0) * 400, cut = late ? 1500 : 0;
  earn(base + bonus - cut);
  S.worked = true; S.t = 18 * 60; S.log.push('仕事で星を' + stars.reduce((a, b) => a + b, 0) + 'こ集めた');
  syncPeople(true); updateHud();
  const rows = [['きほん給', yen(base)], ['できばえ手当', '+' + yen(bonus)]]; if (cut) rows.push(['遅刻', '-' + yen(cut)]);
  sheet('18:00 定時です', '今日もおつかれさま。このまま帰る？', [
    { label: '定時で退社する', note: '寄り道の時間たっぷり', main: 1, on: () => leaveWork(before) },
    { label: '残業する', note: '+4,000円 / 体力-22\n21:00に退社', off: S.sta < 22, on: () => playRelease((n, text) => {
      earn(4000); addSta(-22); addMood(-6); const e = addExp(n * 12);
      S.t = 21 * 60; S.log.push('残業して夜間リリースをした'); syncPeople(true); updateHud();
      sheet('リリース完了', text + '\n経験 +' + e + '　残業代 +4,000円', [{ label: '退社する', main: 1, on: () => leaveWork(before) }], starsBox(n));
    }) },
  ], listBox(rows));
}
function leaveWork(before) {
  const r = rankIdx();
  if (r > before) {
    S.log.push(RANKS[r].name + 'に昇進した！'); addMood(15);
    sheet('昇進しました！', '「これからもよろしくね」と部長。\n今日からあなたは ' + RANKS[r].name + ' です。', [{ label: 'やった！', main: 1, on: closeSheet }], listBox([['1日のきほん給', yen(RANKS[before].pay) + ' → ' + yen(RANKS[r].pay)]]));
  } else closeSheet();
  updateHud();
}
