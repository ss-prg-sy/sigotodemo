// 会社での1日と、5つの仕事ミニゲーム。どれも終わると done(星の数 1〜3) を呼ぶ
const JOBS = {
  bug: { name: 'テスト：バグさがし', note: '自分の席で', at: 'desk', run: playBug },
  order: { name: '段取り：順番ならべ', note: 'ホワイトボードで', at: 'board', run: playOrder },
  talk: { name: '打合せ：聞き取り', note: '会議室Aで', at: 'meet', run: playTalk },
  server: { name: 'サーバーの点検', note: 'サーバー室で', at: 'server', run: playServer },
};
let jobTimer = 0;
// 仕事をはじめる。1問目に答えるまでは、やめて選びなおせる
function runJob(k) {
  (S.work.req ? JOBS[k] : jobOf(k)).run(jobDone); const here = isRemote() || JOBS[k].at === 'desk';
  setExit(here ? () => { S.work.task = null; chooseJob(); } : closeSheet, 'やめる');
}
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
  let found = 0; const total = 5, pairs = shuffle(reqSet('bug') || ODD_PAIRS), body = el('div'), [bar, em] = timeBar(), grid = el('div', 'grid'); let pic = screenStage(0, total, grid);
  body.append(bar, pic);
  const s = sheet('バグさがし', '1つだけ違う文字があります。タップして直そう。', null, body);
  const finish = () => done(found >= 5 ? 3 : found >= 3 ? 2 : 1, total + '件中 ' + found + '件を修正');
  const clock = countdown(tired() ? 18 : 26, em, finish);
  const next = () => {
    s.querySelector('h2').textContent = 'バグさがし（' + (found + 1) + '/' + total + '）';
    const [a, b] = shuffle(pairs[found]), at = Math.floor(Math.random() * 25);
    if (found) { const p = screenStage(found, total, grid); pic.replaceWith(p); pic = p; }
    grid.replaceChildren();
    for (let i = 0; i < 25; i++) {
      const x = el('button', '', i === at ? b : a);
      if (i === at) x.dataset.ok = 1;
      x.onclick = () => {
        lockCard(); if (i !== at) { x.classList.add('ng'); x.disabled = true; clock.minus(2); return; }
        if (++found === total) { clock.stop(); finish(); } else next();
      };
      grid.append(x);
    }
  };
  next();
}

function playOrder(done) {
  const set = pick(orderSet()), box = el('div', 'steps'), body = el('div'); let at = 0, miss = 0, pic = boardStage(set.s.length, 0, 0); body.append(pic, box);
  const show = how => { const p = boardStage(set.s.length, at, how); pic.replaceWith(p); pic = p; };
  shuffle(set.s).forEach(t => {
    const b = el('button', '', t);
    b.onclick = () => {
      lockCard(); if (t !== set.s[at]) { miss++; show(-1); b.classList.add('ng'); setTimeout(() => b.classList.remove('ng'), 350); return; }
      b.textContent = ++at + '. ' + t; b.className = 'ok'; b.disabled = true; show(at === set.s.length ? 1 : 0);
      if (at === set.s.length) setTimeout(() => done(miss === 0 ? 3 : miss <= 2 ? 2 : 1, miss ? 'まちがい ' + miss + '回' : 'まちがいなし'), 500);
    };
    box.append(b);
  });
  sheet(set.t, '最初にやることから順番にタップしよう。', null, body);
}

function playTalk(done) {
  const qs = shuffle(talkSet()).slice(0, 3); let i = 0, good = 0;
  const next = () => {
    if (i === 3) { done(Math.max(1, good), '3つ中 ' + good + 'つ、良い返事ができた'); return; }
    const q = qs[i++], body = el('div'), box = el('div', 'steps qa');
    let pic = talkStage(0, true); body.append(pic, askBox(q.q, true), box);
    shuffle(q.a).forEach(t => {
      const ok = t === q.a[0], b = answerButton(box, t);
      if (ok) b.dataset.ok = 1;
      b.onclick = () => {
        lockCard(); if (ok) good++;
        const p = talkStage(ok ? 1 : -1); pic.replaceWith(p); pic = p;
        box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.className = 'ok'; });
        if (!ok) b.className = 'ng';
        playSe(ok ? 'good' : 'bad'); setTimeout(next, 1100);
      };
    });
    sheet((reqSet('talk') ? reqWho() + 'と打合せ（' : inHouse() ? '社員の相談（' : craftOf() ? craftOf().talkT + '（' : (isRemote() ? 'オンライン' : 'お客さまとの') + '打合せ（') + i + '/3）', (reqSet('talk') ? reqWho() : inHouse() ? '社員さん' : craftOf() ? craftOf().who : 'お客さま') + 'がこう言っています。どうする？', null, body);
  };
  next();
}

// 残業：夜間リリース。緑のところで止める
function playRelease(done, set) {
  let round = 0, hit = 0, raf = 0;
  const steps = set.steps;
  const next = () => {
    if (round === 3) { done(Math.max(1, hit), '3つ中 ' + hit + 'つ成功'); return; }
    const w = 24 - round * 4, z = 12 + Math.random() * (76 - w), t0 = performance.now(), speed = (tired() ? 1.35 : 1) * (0.75 + round * 0.2);
    const body = el('div'), ga = el('div', 'gauge'), zone = el('div', 'zone'), pin = el('div', 'pin');
    zone.style.left = z + '%'; zone.style.width = w + '%'; ga.append(zone, pin); let pic = releaseStage(set.pic, hit, 0); body.append(pic, ga);
    let pos = 0, live = true;
    const tick = now => { if (!live || t0 && !ga.isConnected && now - t0 > 300) return; const p = Math.max(0, now - t0) / 1000 * speed % 2; pos = (p < 1 ? p : 2 - p) * 100; pin.style.left = pos + '%'; raf = requestAnimationFrame(tick); };
    const s = sheet(set.name + '：' + steps[round], set.lead || '緑のところで止めよう。', [{ label: set.btn || 'いま実行！', main: 1, on: () => {
      if (!live) return; live = false; lockCard(); cancelAnimationFrame(raf);
      const ok = pos >= z && pos <= z + w; if (ok) hit++;
      const p = releaseStage(set.pic, hit, ok ? 1 : -1); pic.replaceWith(p); pic = p;
      s.querySelector('h2').textContent = ok ? '成功！' : 'おしい…やり直して完了';
      round++; setTimeout(next, 800);
    } }], body);
    raf = requestAnimationFrame(tick);
  };
  next();
}

function starsBox(n) { const d = el('div', 'stars'); d.setAttribute('aria-label', '星' + n + 'つ'); for (let i = 0; i < 3; i++) d.append(el(i < n ? 'span' : 's', '', '★')); return d; }

// サーバー点検：光った順番をおぼえて押す
function playServer(done) {
  let round = 0, good = 0;
  const next = () => {
    if (round === 3) { done(Math.max(1, good), '3回中 ' + good + '回、正しく点検できた'); return; }
    const len = 3 + round + (tired() ? 1 : 0), seq = []; while (seq.length < len) { const v = Math.floor(Math.random() * 6); if (v !== seq[seq.length - 1]) seq.push(v); }
    let at = 0, ready = false;
    const box = serverStage((i, b) => { if (!ready) return; lockCard(); const ok = i === seq[at]; b.light(ok ? 'on' : 'ng'); setTimeout(() => b.light(), 220); if (!ok || ++at === seq.length) { ready = false; if (ok) good++; s.querySelector('.lead').textContent = ok ? '正常！' : '順番がちがった…。記録を見直して完了'; round++; setTimeout(next, 900); } }), lamps = box.lamps;
    const s = sheet('サーバーの点検（' + (round + 1) + '/3）', 'ラックの光る順番をよく見て…', null, box); box.dataset.seq = seq.join('');
    seq.forEach((v, i) => { setTimeout(() => lamps[v].light('on'), 600 + i * 520); setTimeout(() => lamps[v].light(), 600 + i * 520 + 340); });
    setTimeout(() => { if (!box.isConnected) return; ready = true; box.dataset.ready = 1; s.querySelector('.lead').textContent = '同じ順番でタップしよう。'; }, 650 + len * 520);
  };
  next();
}

// ---- 会社の1日 ----
// S.work = { slot: いま何コマ目か, stars, late, task: 選んだ仕事, opts: 候補, last, before: 朝の役職 }
const SLOTS = [{ name: '午前の仕事', end: 12 * 60 }, { name: '午後の仕事', end: 15.5 * 60 }, { name: '夕方の仕事', end: 18 * 60 }];
const slotEnd = i => i === 2 ? endAt() : SLOTS[i].end;
function checkIn(remote) {
  if (S.work || S.worked || hunting()) return;
  const late = !S.biz && S.t > startAt() && !(S.delay && S.t < startAt() + 60);
  S.work = { slot: S.biz && S.t >= 15.5 * 60 ? 2 : S.t >= 12 * 60 ? 1 : 0, stars: [], late, task: null, opts: null, last: '', before: rankIdx(), inT: S.t, remote: remote === true };
  if (role().proj && !S.proj) S.proj = newProj();
  if (late) { addMood(-8); S.log.push('遅刻してしまった'); }
  updateHud(); toast(S.biz ? (isRemote() ? '家から、会社のみんなとつながった' : '「おはようございます、社長」') : late ? '「遅刻だよ。次は気をつけてね」と部長' : S.delay && S.t > startAt() ? '遅延証明書を出した。おとがめなし' : clockText(S.t) + (isRemote() ? ' リモートで仕事開始' : ' 出社。おはようございます') + (isFlex() ? '（' + clockText(endAt()) + 'まで）' : ''));
}
const working = () => S.work && !S.worked;
const lunchTime = () => working() && S.work.slot === 1 && !S.work.task && S.t < 13 * 60;
function atSpot(id) {
  const w = S.work, back = [{ label: 'もどる', main: 1, on: closeSheet }], b = byId(id);
  if (tour != null) return tourCard();
  if (guestNow()) return S.visit != null && id === 'meet' ? (hunting() ? interview() : chInterview(COMPANIES[S.visit]), setExit(closeSheet, 'もどる')) : sheet(b.name, S.visit != null ? '社員さんの場所みたい。会議室Aへ行こう。' : '面接は終わった。そっと帰ろう。', back);
  if (id === 'meet' && moveReady() && !(working() && w.task && JOBS[w.task].at === 'meet')) return sheet('会議室A', '人事が待っている。「' + roleIn(S.move.role).name + '」への面談を受ける？', [{ label: '面談を受ける', note: '30分 / 体力-5', main: 1, on: moveInterview }, { label: 'またあとで', on: closeSheet }]);
  if (!working()) return sheet(b.name, S.worked ? '今日の仕事はもう終わり。帰ろう。' : 'いまは用事がない。', back);
  if (w.task) {
    if (JOBS[w.task].at === id) return runJob(w.task);
    return sheet(b.name, 'つぎは「' + jobName(w.task) + '」。\n' + byId(JOBS[w.task].at).name + 'へ行こう。', id === 'desk' ? back.concat({ label: 'ほかの仕事に変える', on: () => { w.task = null; chooseJob(); } }) : back);
  }
  if (id !== 'desk') return sheet(b.name, 'まず自分の席で、つぎの仕事を決めよう。', back);
  if (lunchTime()) return sheet('お昼休み', '13:00まで自由時間。外で食べても、休憩室でゆっくりしてもいい。', [{ label: '持ってきたおにぎりを食べて、午後へ', note: '体力+5', main: 1, on: () => { addSta(5); S.t = 13 * 60; syncPeople(true); updateHud(); chooseJob(); } }, { label: 'まだ休む', on: closeSheet }]);
  chooseJob();
}
function chooseJob() {
  const w = S.work, far = isRemote(); if (!far) { me.sit = true; me.dir = (byId('desk') || me).face || 'up'; }
  if (!w.opts) w.opts = Object.keys(roleJobs()).filter(k => k !== w.last && !(far && k === 'server')).map(k => [Math.pow(Math.random(), 1 / roleJobs()[k]), k]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);   // 会社の立ち位置で、回ってくる仕事がかたよる
  if (S.duty === 'server' && !w.checked && !w.opts.includes('server') && w.last !== 'server') w.opts[0] = 'server';
  if (w.opts.includes('server')) w.checked = true;
  w.req = null; const go = (k, req) => { w.task = k; w.req = req || null; if (far || JOBS[k].at === 'desk') runJob(k); else { closeSheet(); toast(byId(JOBS[k].at).name + 'へ行こう'); } };
  sheet(SLOTS[w.slot].name, (role().proj && S.proj ? '「' + S.proj.n + '」' + projText() + '\n' : '') + (S.biz ? '社長、今日の予定です。どれにしますか？' : wordOf()[onFire() ? 'busy' : 'call']) + (tired() ? '\n（つかれていて、集中が続かない…）' : ''), reqOpts(go).concat(w.opts.map(k => ({ label: jobName(k), note: far ? { bug: 'この席で', order: '画面を共有して', check: 'この席で', estimate: 'この席で' }[k] || 'オンラインで' : S.biz ? byId(JOBS[k].at).name + 'で' : jobOf(k).note, on: () => go(k) }))).concat({ label: 'おまかせで終わらせる', note: 'この仕事だけ、できばえは「ほどほど」', on: () => autoWork(false) }, ...(S.biz ? [{ label: '今日はここまでにする', note: 'あとは社員にまかせる', on: endWork }] : []), { label: 'あとで決める', on: closeSheet }), remoteBody() || deskStage(null, 0));
}
function jobDone(n, text) {
  const w = S.work; w.stars.push(n); S.sk[w.task] = sk(w.task) + n; addSta(-Math.round((onFire() ? 1.3 : 1) * (isRemote() ? 11 * (w.place === 'home' ? (hasBig('desk') ? 0.8 : 1) * (S.home === 'house' ? 0.9 : 1) : 1) : 14) * (0.7 + myCo().busy * 0.1))); addMood(n === 3 ? -3 : -7);
  const e = addExp(n * 10), then = reqDone(n); w.last = w.task; w.task = null; w.opts = null;
  S.t = Math.max(S.t, slotEnd(w.slot)); w.slot++; syncPeople(true); updateHud();
  sheet(n === 3 ? 'かんぺき！' : n === 2 ? 'いい仕事！' : 'なんとか終わった', text + '\n経験 +' + e, [{ label: w.slot === 1 ? 'お昼休みにする' : 'つぎへ', main: 1, on: () => { const go = () => w.slot >= SLOTS.length ? endWork() : isRemote() && w.slot > 1 ? chooseJob() : closeSheet(); if (then) then(go); else go(); } }], winBody(n));
}
function winBody(n) { const d = el('div'); d.append(doneStage(n), starsBox(n)); return d; }
function endWork() {
  const ot = role().ot;
  const { stars, late, before } = S.work, sum = stars.reduce((a, b) => a + b, 0), base = dayPay(before), extra = overtimePay(base), bonus = skillPay(base, sum), cut = late ? 1500 : 0, left = S.work.slot < SLOTS.length, far = isRemote();
  earn(base + bonus - cut); S.worked = true; yearUp(sum); trustUp(sum); if (!S.biz) S.t = Math.max(S.t, endAt()); const solo = soloCount(), pj = projDay(sum); S.log.push('仕事で星を' + sum + 'こ集めた'); updateHud();
  const rows = [['きほん給', yen(base)], ['できばえ手当', '+' + yen(bonus)]]; rows.push(...pj.rows); if (cut) rows.push(['遅刻', '-' + yen(cut)]);
  sheet(S.biz ? 'おつかれさまです、社長' : clockText(S.t) + ' 定時です', (S.biz ? left ? 'あとは、社員のみんながやってくれます。' : '今日の仕事は、これで終わりです。' : left ? '仕事が残ってしまった…。明日がんばろう。' : far ? 'パソコンを閉じれば、もう自分の時間。' : '今日もおつかれさま。このまま帰る？') + pj.text + solo, [
    { label: far || S.biz ? '仕事を終える' : '定時で退社する', note: far ? '通勤なしで、すぐ町へ' : S.biz ? 'いつ帰っても大丈夫' : '寄り道の時間たっぷり', main: 1, on: () => leaveWork(before) },
    ...(S.biz ? [] : [{ label: '残業する', note: (extra ? '+' + yen(extra) : myCo().wage === 'annual' ? '残業代なし・経験アップ' : 'みなし残業のうち（' + (otCount() + 1) + '/' + FIXED_OT + '回）') + ' / 体力-22\n21:00に退社', off: S.sta < 22 || scene !== 'office' && !far, on: () => playRelease((n, text) => {
      earn(extra); S.ot = { m: otMonth(), n: otCount() + 1 }; addSta(-22); addMood(-6); const e = addExp(n * 12);
      S.t = Math.max(S.t, 21 * 60); S.log.push('残業して「' + ot.name + '」をした'); syncPeople(true); updateHud();
      sheet(ot.end, text + '\n経験 +' + e + (extra ? '　残業代 +' + yen(extra) : ''), [{ label: far ? '仕事を終える' : '退社する', main: 1, on: () => leaveWork(before) }], winBody(n));
    }, ot) }]),
  ], listBox(rows));
}
function leaveWork(before) {
  const r = rankIdx();
  if (r > before && !S.biz) {
    S.log.push(titleNow(r) + 'に昇進した！'); remember(titleNow(r) + 'に昇進した', 'work'); addMood(15);
    sheet('昇進しました！', '「これからもよろしくね」と部長。\n今日からあなたは ' + titleNow(r) + ' です。' + newHomes(yearPay(myCo(), S.role, S.sal, before)), [{ label: 'やった！', main: 1, on: closeSheet }], listBox([['年収', yearPay(myCo(), S.role, S.sal, before) + '万円 → ' + payNow() + '万円'], ['1日のきほん給', yen(dayPay(before)) + ' → ' + yen(dayPay(r))]]));
  } else closeSheet();
  updateHud();
}
