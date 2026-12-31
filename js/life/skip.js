// スキップ：1週間・1か月などを「おまかせ」で過ごして、まとめて進める。場所へ飛ぶのもここから
// 給料・家賃・メールなどは、1日ずつ本編と同じ計算（places.js の dawn）で進める。仕事は「ほどほど」のできばえ
let skipping = false;
const canSkip = () => S.visit == null;
const skipWaits = () => {       // 先にやったほうがいいこと
  if (hunting()) { const n = Object.values(S.hunt.apps), a = n.filter(x => /^iv/.test(x.st)).length, b = esTodo().length; return [a && '面接 ' + a + '社', b && 'ES ' + b + '社'].filter(Boolean); }
  const a = chOpen().filter(chIv).length, b = chOpen().filter(c => chOf(c).st === 'offer').length; return [a && '面接 ' + a + '社', b && '内定の返事 ' + b + '社', S.ch.scouts.length && 'スカウト ' + S.ch.scouts.length + '通'].filter(Boolean);
};
function skipMenu() {
  const go = skipTarget(), wait = skipWaits(), opts = workSkips(), busy = opts.length > 0, left = hunting() ? HUNT_DAYS - S.day : 999;
  if (go && !busy) opts.push({ label: go, note: '場所のスキップ', on: askSkip });
  const next = !busy && canSkip() && freeNow() && [[10, 'お店が開くころまで'], [12, 'お昼まで'], [17, '夕方まで'], [19, '夜まで']].find(([h]) => S.t < h * 60 - 15); if (next) opts.push({ label: next[1], note: next[0] + ':00へ', on: () => waitTo(next[0]) });
  if (canSkip()) [[1, '明日の朝まで'], [7, '1週間'], [28, '1か月（4週間）'], [84, '3か月（12週間）']].forEach(([n, name]) => { if (n < left || n === 1 && left > 0) opts.push({ label: name, note: dayText(S.day + n) + 'の朝へ', main: n === 7 && !busy, on: () => askDays(n, name) }); });
  if (canSkip() && left > 1 && left < 999) opts.push({ label: '卒業の日の前まで', note: dayText(HUNT_DAYS) + 'の朝へ', on: () => askDays(left, '卒業の日の前まで') });
  sheet('スキップ', canSkip() ? 'どこまで進める？' + (wait.length ? '\n\nまだやることがあります：' + wait.join('、') : '') : '面接が終わってから、スキップできます。', opts.concat({ label: 'もどる', on: closeSheet }));
}
// 仕事中のスキップ：のこりの仕事を「おまかせ」で終わらせる
function workSkips() {
  if (!working() || S.visit != null) return [];
  const w = S.work, last = w.slot >= SLOTS.length - 1, o = [{ label: '定時まで', note: clockText(endAt()) + 'へ。のこりの仕事はおまかせ', main: 1, on: () => autoWork(true) }];
  if (!last) o.push({ label: SLOTS[w.slot].name + 'だけ', note: clockText(slotEnd(w.slot)) + 'へ', on: () => autoWork(false) });
  return o;
}
// 1つの仕事を「ほどほど」に終わらせて、星の数を返す
function autoSlot(jobs, tough) {
  const r = Math.random(), n = tired() ? 1 : r < 0.25 ? 1 : r < 0.82 ? 2 : 3, k = pick(jobs);
  S.sk[k] = sk(k) + n; addSta(-Math.round(tough * (0.7 + myCo().busy * 0.1))); addMood(-5); addExp(n * 10); return n;
}
function autoWork(all) {
  const w = S.work, e0 = S.exp; let sum = 0; me.path = []; wantPlace = null;
  do { const n = autoSlot(w.task ? [w.task] : Object.keys(roleJobs()), isRemote() ? 11 : 14); w.stars.push(n); sum += n; w.task = null; w.opts = null; S.t = Math.max(S.t, slotEnd(w.slot)); w.slot++; } while (all && w.slot < SLOTS.length);
  syncPeople(true); updateHud(); closeSheet();
  if (w.slot >= SLOTS.length) return endWork();
  toast('仕事が終わった。星' + sum + 'こ・経験+' + (S.exp - e0));
}
function askDays(n, name) {
  sure(name + '、スキップする？', (working() ? '今日ののこりの仕事も、おまかせで終わらせます。\n' : '') + (hunting() ? '毎日、自己分析や勉強をしてすごします。応募や面接はしません。' : '毎日ふつうに働いて、休みの日はのんびりします。仕事のできばえは「ほどほど」、残業はなし。食事などに少しお金を使います。' + (S.biz ? S.biz.auto ? '\n会社は、仕事の量にあわせて人をふやし、いっぱいになったら広いオフィスへ移ります。社員のアピールは、記録を見て決めます。' : '\n人はふやしません（「経営」で変えられます）。' : '')) + '\n\n面接の結果や内定、家族や友だちの大事な出来事があったら、その日で止まります。', '進める', () => skipDays(n));
}

// 1日ぶんの「おまかせ」
function autoDay(sum, note, used, rate) {
  const before = rankIdx(), lv = townLv(), grew = up => up && up.forEach(t => note(t, 1));
  if (hunting()) {
    if (!S.visited.self) { gain('self', 9); addSta(-5); } gain(S.day % 2 ? 'study' : 'talk', 7); addSta(-7);
  } else if (!isHoliday() && !S.worked) {
    const base = dayPay(before), jobs = Object.keys(roleJobs()); let stars = S.work ? S.work.stars.reduce((a, b) => a + b, 0) : 0;       // 仕事の途中からなら、つづきから
    for (let i = S.work ? S.work.slot : 0; i < SLOTS.length; i++) stars += autoSlot(jobs, 14);
    earn(base + skillPay(base, stars)); S.worked = true; yearUp(stars); trustUp(stars); S.solo = 0; const pd = projDay(stars), pj = pd.text.trim(); if (S.biz ? pj : pd.hot) note(pj, 1); if (S.biz) { aplAuto(note); bizAuto(note); } sum.work++; sum.stars += stars; grew(growTown(2, lv));
    if (rankIdx() > before && !S.biz) { addMood(15); remember(titleNow() + 'に昇進した', 'work'); note(titleNow() + 'に昇進した！', 1); }
  } else if (isHoliday()) { const n = Math.min(1500, Math.max(0, S.money)); pay(n); addMood(6); addSta(10); grew(growTown(6, lv)); }
  festAuto(note); const ev = dayEvent(used, rate); if (ev) note(ev);
  // 夜ごはんと睡眠
  if (S.food) { S.food = 0; addSta(16); } else if (S.money >= 700) { pay(700); addSta(12); addMood(3); }
  addSta(30 + (has('bed') ? 15 : 0) + homeNow().sta); addMood(Math.round((60 - S.mood) * 0.3));
}
function skipDays(n) {
  S.stay = null;
  const sum = { from: S.day, money: S.money, exp: S.exp, self: hunting() ? power() : 0, biz: S.biz && [S.biz.cash, S.biz.n + 1], work: 0, stars: 0, got: 0, used: 0 }, news = [], used = new Set(), rate = n < 3 ? 0.85 : n < 10 ? 0.6 : 0.35, note = (t, big) => news.push({ d: S.day, t, big }); let stop = null, why = '';
  for (let i = 0; i < n && !stop; i++) {
    skipping = true; const e0 = S.earn, s0 = S.spend; autoDay(sum, note, used, rate); sum.got += S.earn - e0; sum.used += S.spend - s0;
    const d = dawn(), mails = d.mails || []; sum.got += S.earn + (mails.some(m => m[0] === '実家') ? 10000 : 0); sum.used += S.spend; const ok = m => /通過|内定/.test(m[1]);
    mails.concat(d.news).forEach(m => note(m[0] + '：' + m[1].split('（')[0].split('。')[0], 1));
    if (d.moved) note('辞令が出て、' + role().name + 'になった', 1);
    if (d.changed) note(myCo().name + 'に入社した', 1);
    if (d.perk && S.earn) note((S.weeks % 8 === 0 && myCo().bonus ? 'ボーナスなどが入った' : '手当が入った') + '（+' + yen(S.earn) + '）', 1);
    if (d.perk && S.spend) note('家賃などを払った（-' + yen(S.spend) + '）' + (S.owe ? '。お金が足りなかった…' : ''), 1);
    const queue = [d.changed, d.moved && d.changed ? d.moved : null].filter(Boolean);
    if (mails.some(ok)) { why = '応募した会社から、知らせが来ました'; queue.push(() => showMails(mails)); }
    if (d.news.some(ok)) { why = '応募した会社から、知らせが来ました'; queue.push(() => chMails(d.news)); }
    if (d.changed) why = '新しい会社での、最初の日です';
    if (d.biz) { note(d.biz.t, 1); if (d.biz.stop) { why = '会社から、大事な知らせです'; queue.push(d.biz); } }
    if (d.boss) { why = '社員のみんなから、相談があります'; note('「' + myCo().name + '」の社長にもどってほしいと言われた', 1); queue.push(d.boss); }
    d.fete.forEach(x => { note(x.t, 1); if (x.stop) { why = why || '会社の記念日です'; queue.push(x); } });
    if (d.grow) d.grow.list.forEach(t => note(t, 1));
    if (d.kid) d.kid.list.forEach(t => note(t, 1));
    if (d.life) { d.life.list.forEach(t => note(t, 1)); if (d.life.stop) { why = why || '大事な出来事がありました'; queue.push(d.life.show); } }
    if (d.req) d.req.list.forEach(t => note(t, 1));
    if (d.field) d.field.list.forEach(t => note(t, 1));
    if (d.baton) { why = why || '後輩たちが育ってきました'; queue.push(d.baton); }
    if (d.perk && S.money < 5000) { why = why || 'お金が少なくなっています'; queue.push(d.perk); }
    if (!hunting() && !why && chOpen().some(c => chOf(c).st === 'offer' && S.day >= chOf(c).day + CH_LIMIT - 1)) { why = '内定の返事は、今日までです'; queue.push(() => chNote()); }
    if (why) stop = queue;
  }
  skipping = false; save(); morning(); closeSheet(); waiting = stop || []; const fest = festMorning();       // 着いた日が行事なら、結果より先に知らせる
  const days = S.day - sum.from, rows = [['いま', dayText(S.day) + 'の朝'], ['すぎた時間', spanText(days)]];
  if (hunting()) rows.push(['実力', sum.self + ' → ' + power()], ['卒業まで', 'あと' + (HUNT_DAYS - S.day) + '日']);
  else rows.push(['働いた日', sum.work + '日'], ['できばえ', sum.work ? '1日に星 ' + (sum.stars / sum.work).toFixed(1) + 'こ' : '—'], ['経験', '+' + (S.exp - sum.exp)]); if (!hunting() && !S.biz) rows.push(['有休', 'のこり' + S.leave + '日']);
  if (sum.biz && S.biz) rows.push(['社員', sum.biz[1].toLocaleString('ja-JP') + '人 → ' + (S.biz.n + 1).toLocaleString('ja-JP') + '人'], ['会社のお金', bigYen(sum.biz[0]) + ' → ' + bigYen(S.biz.cash)]);
  rows.push(['入ったお金', '+' + yen(sum.got)], ['出たお金', '-' + yen(sum.used)], ['所持金', yen(sum.money) + ' → ' + yen(S.money)]);
  const body = el('div'); body.append(listBox(rows)); body.append(diaryBody(news, sum.from, days));
  const more = waiting.length > 0, show = () => sheet(days >= 28 ? Math.floor(days / 28) + 'か月がすぎた' : days >= 7 ? Math.floor(days / 7) + '週間がすぎた' : days + '日がすぎた', why ? why + '。ここで止まりました。' : '', [{ label: more ? 'つぎへ' : 'おはよう', main: 1, on: closeSheet }], body);
  if (fest) { waiting.unshift(show); fest(); } else show();
}
$('btnTime').onclick = () => inHome() ? enterHome() : shopIn ? floorList() : skipMenu();
