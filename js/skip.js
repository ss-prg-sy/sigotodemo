// スキップ：1週間・1か月などを「おまかせ」で過ごして、まとめて進める。場所へ飛ぶのもここから
// 給料・家賃・メールなどは、1日ずつ本編と同じ計算（places.js の dawn）で進める。仕事は「ほどほど」のできばえ
const canSkip = () => !working() && S.visit == null;
const skipWaits = () => {       // 先にやったほうがいいこと
  if (hunting()) { const n = Object.values(S.hunt.apps), a = n.filter(x => /^iv/.test(x.st)).length, b = esTodo().length; return [a && '面接 ' + a + '社', b && 'ES ' + b + '社'].filter(Boolean); }
  const a = chOpen().filter(chIv).length, b = chOpen().filter(c => chOf(c).st === 'offer').length; return [a && '面接 ' + a + '社', b && '内定の返事 ' + b + '社', S.ch.scouts.length && 'スカウト ' + S.ch.scouts.length + '通'].filter(Boolean);
};
function skipMenu() {
  const go = skipTarget(), wait = skipWaits(), opts = [], left = hunting() ? HUNT_DAYS - S.day : 999;
  if (go) opts.push({ label: go, note: '場所のスキップ', on: askSkip });
  if (canSkip()) [[1, '明日の朝まで'], [7, '1週間'], [28, '1か月（4週間）'], [84, '3か月（12週間）']].forEach(([n, name]) => { if (n < left || n === 1 && left > 0) opts.push({ label: name, note: S.day + n + '日目の朝へ', main: n === 7, on: () => askDays(n, name) }); });
  if (canSkip() && left > 1 && left < 999) opts.push({ label: '卒業の日の前まで', note: HUNT_DAYS + '日目の朝へ', on: () => askDays(left, '卒業の日の前まで') });
  sheet('スキップ', canSkip() ? 'どこまで進める？' + (wait.length ? '\n\nまだやることがあります：' + wait.join('、') : '') : '仕事中は、日にちを進められません。', opts.concat({ label: 'もどる', on: closeSheet }));
}
function askDays(n, name) {
  sure(name + '、スキップする？', (hunting() ? '毎日、自己分析や勉強をしてすごします。応募や面接はしません。' : '毎日ふつうに働いて、休みの日はのんびりします。仕事のできばえは「ほどほど」、残業はなし。食事などに少しお金を使います。') + '\n\n面接の結果や内定など、大事な知らせが来たら、その日で止まります。', '進める', () => skipDays(n));
}

// 1日ぶんの「おまかせ」
function autoDay(sum, note, used, rate) {
  const before = rankIdx(), lv = townLv();
  if (hunting()) {
    if (!S.visited.self) { gain('self', 9); addSta(-5); } gain(S.day % 2 ? 'study' : 'talk', 7); addSta(-7);
  } else if (!isHoliday() && !S.worked) {
    const base = dayPay(before), jobs = Object.keys(roleJobs()); let stars = 0;
    for (let i = 0; i < SLOTS.length; i++) { const r = Math.random(), n = tired() ? 1 : r < 0.25 ? 1 : r < 0.82 ? 2 : 3, k = pick(jobs); stars += n; S.sk[k] = sk(k) + n; addSta(-Math.round(14 * (0.7 + myCo().busy * 0.1))); addMood(-5); addExp(n * 10); }
    earn(base + skillPay(base, stars)); S.worked = true; S.solo = 0; const pj = projDay(stars).text.trim(); if (/炎上|リリース/.test(pj)) note(pj, 1); sum.work++; sum.stars += stars;
    if (rankIdx() > before) { addMood(15); note(titleNow() + 'に昇進した！', 1); }
  } else if (isHoliday()) { const n = Math.min(1500, Math.max(0, S.money)); pay(n); addMood(6); addSta(10); const up = growTown(3, lv); if (up) note('町に「' + up.join('、') + '」ができた', 1); }
  const ev = dayEvent(used, rate); if (ev) note(ev);
  // 夜ごはんと睡眠
  if (S.food) { S.food = 0; addSta(16); } else if (S.money >= 700) { pay(700); addSta(12); addMood(3); }
  addSta(30 + (has('bed') ? 15 : 0) + homeNow().sta); addMood(Math.round((60 - S.mood) * 0.3));
}
function skipDays(n) {
  const sum = { from: S.day, money: S.money, exp: S.exp, self: hunting() ? power() : 0, work: 0, stars: 0, got: 0, used: 0 }, news = [], used = new Set(), rate = n < 3 ? 0.85 : n < 10 ? 0.6 : 0.35, note = (t, big) => news.push({ d: S.day, t, big }); let stop = null, why = '';
  for (let i = 0; i < n && !stop; i++) {
    const e0 = S.earn, s0 = S.spend; autoDay(sum, note, used, rate); sum.got += S.earn - e0; sum.used += S.spend - s0;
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
    if (d.baton) { why = why || '後輩たちが育ってきました'; queue.push(d.baton); }
    if (d.perk && S.money < 5000) { why = why || 'お金が少なくなっています'; queue.push(d.perk); }
    if (!hunting() && !why && chOpen().some(c => chOf(c).st === 'offer' && S.day >= chOf(c).day + CH_LIMIT - 1)) { why = '内定の返事は、今日までです'; queue.push(() => chNote()); }
    if (why) stop = queue;
  }
  save(); morning(); closeSheet(); waiting = stop || [];
  const days = S.day - sum.from, rows = [['いま', S.day + '日目の朝（' + days + '日すぎた）']];
  if (hunting()) rows.push(['実力', sum.self + ' → ' + power()], ['卒業まで', 'あと' + (HUNT_DAYS - S.day) + '日']);
  else rows.push(['働いた日', sum.work + '日'], ['できばえ', sum.work ? '1日に星 ' + (sum.stars / sum.work).toFixed(1) + 'こ' : '—'], ['経験', '+' + (S.exp - sum.exp)]);
  rows.push(['入ったお金', '+' + yen(sum.got)], ['出たお金', '-' + yen(sum.used)], ['所持金', yen(sum.money) + ' → ' + yen(S.money)]);
  const body = el('div'); body.append(listBox(rows)); body.append(diaryBody(news, sum.from, days));
  sheet(days >= 28 ? Math.floor(days / 28) + 'か月がすぎた' : days >= 7 ? Math.floor(days / 7) + '週間がすぎた' : days + '日がすぎた', why ? why + '。ここで止まりました。' : '', [{ label: stop && stop.length ? 'つぎへ' : 'おはよう', main: 1, on: closeSheet }], body);
}
$('btnTime').onclick = skipMenu;
