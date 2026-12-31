// グループの経営：予算をわたす・仕事をわたす・子会社のオフィス
// 会社ごとの記録は、作った会社なら S.firms[i].aid、もとからある会社なら S.aid[会社の番号]。月は grpMonth の番号
// help: { n: 応援の人数, k: 上がる調子, m: 始めた月, end: 帰る日 } も持つ
// { p: わたした予算の合計, hire: { 月: ふやした人 }, g: 設備に使ったお金, gp: その前の額, gm: ふえた月, u: { m: 宣伝を始めた月, k: 上がる調子 }, job: { 月: わたした仕事の利益 }, pw: { w: 週, n: わたした仕事の量 } }
const AID_NONE = {}, aidOf = c => (c.firm ? S.firms[c.id - BASE_CO].aid : S.aid[c.id]) || AID_NONE, firmOf = c => c.firm ? S.firms[c.id - BASE_CO] : null;
const aidEdit = c => c.firm ? firmOf(c).aid = firmOf(c).aid || {} : S.aid[c.id] = S.aid[c.id] || {};
const AD_LONG = 3, FUND_MAN = 1e6, GEAR_MAN = 250000, AD_MAN = 35000, PASS_FEE = 0.1, PASS_GAIN = 0.25;       // 宣伝がきく月の数 / 1人あたりの、人をふやす・設備・宣伝にいるお金 / わたした仕事の、紹介料と、わたした先の利益
const adUp = (c, m) => { const u = aidOf(c).u; return u && m >= u.m && m < u.m + AD_LONG ? u.k : 0; };
const gearRate = (g, men) => 0.25 * Math.min(1, (g || 0) / (men * GEAR_MAN)), gearUp = (c, m) => { const a = aidOf(c); return gearRate(a.gm > m ? a.gp : a.g, c.people); };
const roomy = f => f.n + 1 <= FLOOR_CAP[f.own], ownUp = c => { const f = firmOf(c); return f && f.own ? roomy(f) ? 0.15 : 0.05 : 0; };      // 自社ビルは家賃がいらない。いっぱいになると、よさがへる
const jobGain = (c, m) => (aidOf(c).job || {})[m] || 0, coNew = c => COMPANIES[c.id] || c, inGroup = c => !!S.biz && grpList(S.biz.gid).includes(c);
const slumps = b => grpList(b.gid).filter(c => coMonth(c).tone <= 0.65), builders = b => grpList(b.gid).filter(c => c.firm);

// ---- 社員の応援 ----
// 自分の会社の社員が、4週間だけ手つだいに行く。給料は自分の会社がはらい、そのあいだ自分の会社の仕事は進みにくくなる
const HELP_DAYS = 28, HELP_UP = 2.5, helping = c => { const h = aidOf(c).help; return h && townDay() < h.end ? h : null; };
const helpUp = (c, m) => { const h = aidOf(c).help; return !h ? 0 : m === grpMonth() ? helping(c) ? h.k : 0 : m >= h.m && m <= Math.floor((h.end - 2) / 28) ? h.k : 0; };
const awayOf = b => b.gid ? Math.min(b.n, grpList(b.gid).reduce((a, c) => a + (helping(c) ? helping(c).n : 0), 0)) : 0, helpMost = (b, c) => Math.max(0, Math.min(Math.floor(b.n * 0.3) - awayOf(b), Math.ceil(c.people * 0.18)));
const helpRate = (c, n) => Math.min(coTone(c, grpMonth()) < 0.9 ? 0.6 : 0.45, n / c.people * HELP_UP), helpLeft = c => 'あと' + (helping(c).end - townDay()) + '日';
const helpGain = (c, n) => Math.round(bigMen(c.people) * GRP_DAY * helpRate(c, n) * (1 + gearUp(c, grpMonth()) + ownUp(c))), helpPut = (c, n) => { aidEdit(c).help = { n, k: helpRate(c, n), m: grpMonth(), end: townDay() + HELP_DAYS }; };       // 1日にふえるお金 / 送り出す
const helpOpt = c => ({ label: '社員を応援に送る', note: helping(c) ? menText(helping(c).n) + 'が応援中 ' + helpLeft(c) : '4週間、手つだいに行ってもらう', on: () => helpHome(c) });
function helpHome(c) {
  c = coNew(c); const b = S.biz; if (!b || !inGroup(c)) return groupHome(); const h = helping(c), most = helpMost(b, c), tone = coMonth(c).tone, back = { label: '会社の画面にもどる', on: () => groupCard(c) };
  const list = h ? [] : [...new Set([1, Math.ceil(most / 2), most])].filter(n => n > 0 && n <= most), rows = [['いまの調子', toneWord(tone)], ['うちの社員', menText(b.n + 1) + (awayOf(b) ? '\nうち応援 ' + menText(awayOf(b)) : '')], ['うちの仕事', loadWord(b)]];
  sheet('「' + c.name + '」へ応援', h ? '「みなさんのおかげで、助かっています！」' : '4週間、社員に手つだいに行ってもらいます。相手の会社の調子が上がります。\nそのあいだ、うちは人がへって、仕事がたまりやすくなります。', (h ? [{ label: 'いますぐよびもどす', note: '調子は、もとにもどる', on: () => sure('よびもどす？', menText(h.n) + 'が、うちの会社にもどります。', 'よびもどす', () => { h.end = townDay(); toast(menText(h.n) + 'が帰ってきた'); from = null; groupCard(c); }) }] : list.map((n, i) => ({ label: menText(n) + '送る', note: '調子 ' + toneWord(tone + helpRate(c, n)) + '\n1日 約 +' + bigYen(helpGain(c, n)), main: i === list.length - 1, on: () => sure(menText(n) + 'を応援に送る？', '4週間後に、自動で帰ってきます。\n給料は、いままでどおり「' + b.name + '」がはらいます。', '送る', () => helpSend(c, n)) }))).concat(back), listBox(h ? [['応援の社員', menText(h.n)], ['帰ってくるまで', helpLeft(c)], ...rows] : rows));
  if (!h && !list.length) $('sheet').querySelector('.opts').before(el('p', 'gift', b.n < 4 ? '社員が5人になったら、送れるようになります。' : 'いまは、これ以上送れません。うちの社員の3割までです。')); setFree(c.name, () => groupCard(c));
}
function helpSend(c, n) {
  c = coNew(c); const b = S.biz; if (helping(c) || n > helpMost(b, c)) return helpHome(c); helpPut(c, n);
  addMood(6); S.log.push('「' + c.name + '」へ、社員' + menText(n) + 'が応援に行った'); updateHud(); toast('「いってきます！」 ' + menText(n) + 'が出発した'); from = null; groupCard(c);
}
// 朝：期間がおわった応援の社員が、帰ってくる
function helpBack(b) { grpList(b.gid).forEach(c => { const h = aidOf(c).help; if (!h || h.end !== townDay()) return; b.f += 1; b.say.push(['応援の社員が帰ってきた', '「' + c.name + '」から、' + menText(h.n) + 'がもどりました。「いい経験になりました！」\n評判+1']); }); }

// ---- 仕事をわたす ----
const PASS_KEEP = 3, PASS_FULL = 8, sideOf = k => IT_TYPES.includes(k) ? 'it' : k;       // 手もとには3日ぶん残す。おまかせは、8日ぶんをこえたとき
function passRoom(c) { const a = aidOf(c), w = Math.floor(townDay() / 7), all = c.people * (coMonth(c).tone < 0.9 ? 3 : 2) * (sideOf(c.type) === sideOf(S.biz.kind) ? 1 : 0.5); return Math.max(0, Math.floor(all - (a.pw && a.pw.w === w ? a.pw.n : 0))); }
const passOver = b => Math.max(0, Math.floor(b.work - (b.n + 1 - awayOf(b)) * PASS_KEEP)), passSum = b => grpList(b.gid).reduce((a, c) => a + passRoom(c), 0);
const passDays = (b, x) => { const d = x / (b.n + 1 - awayOf(b)); return (d < 10 ? Math.round(d * 10) / 10 : Math.round(d)).toLocaleString('ja-JP') + '日ぶん'; };
// 仕事をわたして、会社に入る紹介料を返す（お金は、よぶほうで足す）
function passTo(b, c, x) {
  const a = aidEdit(c), w = Math.floor(townDay() / 7), m = grpMonth(), v = x * bizUnit(b); b.work -= x; a.pw = { w, n: (a.pw && a.pw.w === w ? a.pw.n : 0) + x };
  a.job = Object.fromEntries(Object.entries(a.job || {}).filter(([k]) => +k > m - 6)); a.job[m] = Math.round((a.job[m] || 0) + v * PASS_GAIN); return Math.round(v * PASS_FEE);
}
function passAll(b, x) { let fee = 0; grpList(b.gid).map(c => [c, passRoom(c)]).sort((p, q) => q[1] - p[1]).forEach(([c, r]) => { const n = Math.min(x, r); if (n > 0) { fee += passTo(b, c, n); x -= n; } }); return fee; }
const passOpt = b => ({ label: '仕事をグループにわたす', note: b.pass ? 'あふれたら、おまかせでわたす' : passOver(b) ? 'いま ' + loadWord(b).split('（')[1].replace('）', '') : 'いまは、あふれていない', main: bizLoad(b) > 12 && passSum(b) > 0, on: () => passHome() });
function passHome() {
  const b = S.biz; if (!b) return careerNote(); const l = grpList(b.gid), over = passOver(b), sum = passSum(b), most = Math.min(over, sum), done = (fee, t) => { b.cash += fee; b.cur.i += fee; S.log.push('グループに仕事をわたした'); updateHud(); toast(t + '。紹介料 +' + bigYen(fee)); passHome(); };
  sheet('仕事をグループにわたす', '「うちで引き受けますよ！」\n自分の会社には、' + PASS_KEEP + '日ぶんを残します。わたすと、売上の1割が紹介料として入り、相手の会社の利益もふえます。', [
    { label: 'まとめてわたす', note: most ? passDays(b, most) + '・紹介料 +' + bigYen(most * bizUnit(b) * PASS_FEE) : over ? '今週は、どこもいっぱい' : 'いまは、あふれていない', main: most > 0, off: !most, on: () => done(passAll(b, most), passDays(b, most) + 'をわたした') },
    { label: b.pass ? 'おまかせをやめる' : 'あふれたら、おまかせでわたす', note: b.pass ? 'いまは、毎日自動でわたしている' : PASS_FULL + '日ぶんをこえたら自動で\nスキップ中もきく', on: () => { b.pass = b.pass ? 0 : 1; toast(b.pass ? 'あふれた仕事は、グループが引き受けます' : 'おまかせをやめた'); passHome(); } },
    { head: '1社だけにわたす' }, ...l.map(c => { const n = Math.min(over, passRoom(c)); return { label: c.name, note: (n ? passDays(b, n) + 'わたせる' : passRoom(c) ? 'まだ引き受けられる' : '今週はいっぱい') + (sideOf(c.type) === sideOf(b.kind) ? '' : '\n業種がちがうので、少なめ'), off: !n, on: () => done(passTo(b, c, n), '「' + c.name + '」に' + passDays(b, n) + 'わたした') }; }), { label: '経営にもどる', on: () => bizHome() }], listBox([['いまの仕事', loadWord(b)], ['グループが引き受けられる量', passDays(b, sum) + '\n毎週、もとにもどる'], ['会社のお金', bigYen(b.cash)]])); setFree('経営', () => bizHome());
}

// ---- 予算をわたす ----
const FUND = {
  ad: { name: '宣伝・立てなおし', about: '調子が上がる。今月をふくめて' + AD_LONG + 'か月\n調子の悪い会社ほど、よくきく' }, men: { name: '人をふやす', about: '社員がふえて、利益もふえる\nずっとつづく' }, gear: { name: '新しい設備', about: '1人あたりの利益がふえる\nずっとつづく' },
};
const adTop = c => coTone(c, grpMonth()) < 0.9 ? 0.55 : 0.35;
// その使い道で、いまわたせるいちばん多い額
function fundMost(c, k) {
  const a = aidOf(c), m = grpMonth(); if (k === 'ad') return adUp(c, m) ? 0 : c.people * AD_MAN;
  if (k === 'gear') return Math.max(0, c.people * GEAR_MAN - (a.g || 0)); return Math.max(0, Math.min(manRoom(c), Math.max(10, Math.ceil(c.people * 0.2)) - ((a.hire || {})[m] || 0))) * FUND_MAN;
}
const manRoom = c => (c.firm ? menCap(firmOf(c)) : FLOOR_CAP[4]) - c.people;       // あと何人入れるか
const fundOpt = c => ({ label: '予算をわたす', note: '人・宣伝・設備に使ってもらう', main: coMonth(c).tone < 0.9, on: () => fundHome(c) });
function fundHome(c) {
  c = coNew(c); const b = S.biz; if (!b || !inGroup(c)) return groupHome();
  sheet('「' + c.name + '」に予算をわたす', '会社のお金を、何に使ってもらう？', Object.keys(FUND).map(k => { const most = fundMost(c, k), no = most < 1e4 ? k === 'ad' ? 'いま宣伝中。終わったら、またできる' : k === 'gear' ? '設備は、もう十分そろっている' : manRoom(c) < 1 ? '社員は、これ以上ふやせない' : '今月は、もういっぱい' : b.cash < 1e4 ? 'お金がたりない' : ''; return { label: FUND[k].name, note: no || FUND[k].about, main: k === 'ad' && !no && coMonth(c).tone < 0.9, off: !!no, on: () => fundPlan(c, k) }; }).concat({ label: '会社の画面にもどる', on: () => groupCard(c) }), listBox([['いまの調子', toneWord(coMonth(c).tone)], ['社員', menText(c.people)], ['1日に入るお金', '+' + bigYen(coDay(c))], ['いままでの予算', bigYen(aidOf(c).p || 0)], ['会社のお金', bigYen(b.cash)]])); setFree(c.name, () => groupCard(c));
}
// n円わたすと、どう変わるか：{ up:調子, men:ふえる人, d:1日にふえるお金 }
function fundGain(c, k, n) {
  const m = grpMonth(), tone = coMonth(c).tone, g = aidOf(c).g || 0, men = k === 'men' ? Math.floor(n / FUND_MAN) : 0, up = k === 'ad' ? adTop(c) * Math.min(1, n / (c.people * AD_MAN)) : 0, day = (p, t, r) => bigMen(p) * GRP_DAY * t * (1 + r + ownUp(c));
  return { up, men, d: day(c.people + men, tone + up, k === 'men' ? gearRate(g, c.people + men) : k === 'gear' ? gearRate(g + n, c.people) : gearUp(c, m)) - day(c.people, tone, gearUp(c, m)) };
}
// お金をわたす。人をふやしたときは、よぶほうで syncBiz する
function fundPut(b, c, k, n) {
  const a = aidEdit(c), m = grpMonth(), { up, men } = fundGain(c, k, n); a.p = (a.p || 0) + n; b.cash -= n; b.cur.o += n;
  if (k === 'ad') a.u = { m, k: up }; if (k === 'gear') { if (a.gm !== m) { a.gp = a.g || 0; a.gm = m; } a.g = (a.g || 0) + n; }
  if (k === 'men') { a.hire = a.hire || {}; a.hire[m] = (a.hire[m] || 0) + men; if (c.firm) firmOf(c).n += men; }
}
const FUND_SAY = { ad: '「この機会に、もう一度お客さまを回ってきます！」', men: '「新しい机を、いそいで用意しますね！」', gear: '「新しい機械、みんなで取りあいです！」' };
function fundPlan(c, k) {
  c = coNew(c); const b = S.biz; if (!b || !inGroup(c)) return groupHome(); const top = Math.floor(Math.min(b.cash, fundMost(c, k)) / 1e4), low = k === 'men' ? FUND_MAN / 1e4 : 1; if (top < low) { toast('会社のお金がたりません'); return fundHome(c); }
  const m = grpMonth(), a = aidOf(c), tone = coMonth(c).tone, box = el('div'), body = el('div'); let n = 0;
  const see = () => { const { d, men, up } = fundGain(c, k, n); box.replaceChildren(listBox([k === 'men' ? ['社員', menText(c.people) + ' → ' + menText(c.people + men)] : k === 'gear' ? ['設備のよさ', '利益 +' + Math.round(gearUp(c, m) * 100) + '% → +' + Math.round(gearRate((a.g || 0) + n, c.people) * 100) + '%'] : ['調子', toneWord(tone) + ' → ' + toneWord(tone + up)], ['1日に入るお金', '約 +' + bigYen(Math.round(d)) + (k === 'ad' ? '\n' + townMonth((m + AD_LONG - 1) * 28 + 1) + '月のおわりまで' : '')], ...(k !== 'ad' && d > 0 ? [['出したお金がもどるまで', '約 ' + spanText(Math.max(28, Math.ceil(n / d / SHARE_DAYS) * 28))]] : []), ['会社のお金', bigYen(b.cash) + ' → ' + bigYen(b.cash - n)]])); };
  body.append(cashDial(low, top, Math.max(low, Math.floor(top / 2)), x => { n = k === 'men' ? Math.floor(x / FUND_MAN) * FUND_MAN : x; see(); }), el('p', 'hint', k === 'men' ? bigYen(FUND_MAN) + 'につき、1人ふえます。1か月に入れるのは、いまの人数の2割（小さな会社は10人）まで。' : k === 'gear' ? '社員1人につき' + bigYen(GEAR_MAN) + 'で、いちばんよい設備がそろいます。人がふえると、また足りなくなります。' : 'たくさん出すほど、調子が上がります。'), box);
  sheet(FUND[k].name, '「' + c.name + '」に、いくらわたす？', [{ label: 'この予算をわたす', main: 1, on: () => sure(bigYen(n) + 'をわたす？', '「' + c.name + '」の「' + FUND[k].name + '」に使います。\nわたしたお金は、もどせません。', 'わたす', () => fundGive(c, k, n)) }, { label: 'もどる', on: () => fundHome(c) }], body); setFree(c.name, () => groupCard(c));
}
function fundGive(c, k, n) {
  c = coNew(c); const b = S.biz; if (b.cash < n || fundMost(c, k) < n) return fundHome(c);
  const was = coDay(c), all = grpIn(b); fundPut(b, c, k, n); if (k === 'men') { syncBiz(); showField(); c = coNew(c); }
  addMood(6); S.log.push('「' + c.name + '」に予算をわたした'); updateHud();
  sheet('予算をわたした', FUND_SAY[k], [{ label: 'この会社を見る', main: 1, on: () => groupCard(c) }, { label: 'グループを見る', on: groupHome }], listBox([['いまの調子', toneWord(coMonth(c).tone)], ['社員', menText(c.people)], ['この会社から（1日）', bigYen(was) + ' → ' + bigYen(coDay(c))], ['グループから（1日）', bigYen(all) + ' → ' + bigYen(grpIn(b))], ['会社のお金', bigYen(b.cash)]])); setFree(c.name, () => groupCard(c)); passBy();
}
// 会社の画面に出す、いまきいていること
function aidRows(c) {
  const a = aidOf(c), m = grpMonth(), g = gearUp(c, m), o = ownUp(c), r = []; if (a.p) r.push(['いままでの予算', bigYen(a.p)]);
  if (helping(c)) r.push(['応援の社員', menText(helping(c).n) + '\n' + helpLeft(c)]);
  if (adUp(c, m)) r.push(['宣伝', townMonth((a.u.m + AD_LONG - 1) * 28 + 1) + '月のおわりまで']); if (g) r.push(['設備', '利益 +' + Math.round(g * 100) + '%']); if (o) r.push(['自社ビル', '利益 +' + Math.round(o * 100) + '%' + (o < 0.1 ? '\nいっぱい。大きくできる' : '')]); if (jobGain(c, m)) r.push(['わたした仕事の利益（今月）', '+' + bigYen(jobGain(c, m))]); return r;
}
// 月のはじめに、グループの先月をまとめて知らせる
function groupPaper(b) {
  const l = grpList(b.gid); if (!l.length || (townDay() - 1) % 28) return; const s = l.slice().sort((x, y) => coMonth(y).tone - coMonth(x).tone), bad = s.filter(c => coMonth(c).tone <= 0.65);
  b.say.push(['グループの' + monthName(grpMonth() - 1) + 'のまとめ', l.length + '社の利益は、あわせて ' + bigYen(grpGain(b.gid, 1)) + '。\n今月、いちばん調子がいいのは「' + s[0].name + '」（' + toneWord(coMonth(s[0]).tone) + '）です。' + (bad.length ? '\n「' + bad[0].name + '」' + (bad.length > 1 ? 'など' + bad.length + '社' : '') + 'が苦戦しています。「経営」の「グループ」から、' + (bad.length > 1 ? 'まとめて' : '') + '予算をわたしたり、社員を応援に送ったりして立てなおせます。' : '')]);
}

// ---- 子会社のオフィス ----
const siteLeft = f => '工事中 あと' + Math.max(1, f.site.d - S.day) + '日';
const coOfficeOpt = c => ({ label: 'オフィスを建てる・移る', note: firmOf(c).site ? siteLeft(firmOf(c)) : firmOf(c).own ? '自社ビル ' + ownFloors(firmOf(c)) + '階建て' + (roomy(firmOf(c)) ? '' : '\nいっぱい。大きくできる') : 'いまは「' + c.bld.name + '」を借りている', on: () => coOffice(c) });
function coOfficeList(lot) {
  const b = S.biz; if (!b) return careerNote(); const l = builders(b).filter(c => !lot || !firmOf(c).own && !firmOf(c).site);
  sheet(lot ? 'どの会社のビルを建てる？' : 'グループのオフィス', lot ? byId(lot).spotName + 'に、グループの会社の自社ビルを建てます。お金は「' + b.name + '」から出します。' : '子会社や、自分たちが作ってきた会社のオフィスを決められます。', l.map(c => lot ? { label: c.name, note: menText(c.people), on: () => coLand(c, lot) } : Object.assign(coOfficeOpt(c), { label: c.name })).concat(lot ? { label: 'もどる', on: () => lotCard(byId(lot)) } : { label: 'もどる', on: bizOffice })); lot ? setFree(byId(lot).spotName, () => lotCard(byId(lot))) : setFree('オフィス', bizOffice);
}
function coOffice(c) {
  c = coNew(c); const b = S.biz, f = firmOf(c); if (!b || !f || !inGroup(c)) return groupHome(); const opts = [], here = tour === c.id ? '見学がおわってから' : '', back = { label: '会社の画面にもどる', on: () => groupCard(c) }, i = FLOOR_CAP.findIndex(x => x >= c.people);
  if (f.site) opts.push({ label: f.own ? '建てかえ' : '自社ビル', note: siteLeft(f), off: true });
  else if (f.own) opts.push({ head: '建てかえて大きくする' }, ...ownRows(f, lotOf(f), c), { head: '場所を変える' }, { label: 'ビルを引っこしする', note: here || 'オフィス街・' + FIELD_NAME, off: !!here, on: () => hqMove(c) });
  else opts.push({ head: '自社ビルを建てる' }, ...landOpts(lot => coLand(c, lot)), { head: 'ほかのビルを借りる' }, ...Object.keys(SITES).map(id => { const cost = moveCost(i, id), same = f.bld === id, big = SITES[id].max < i; return { label: byId(id).name, note: here || (same ? 'いまのオフィス' : big ? '人が入りきらない' : '引っこし ' + bigYen(cost)), off: !!here || same || big || b.cash < cost, on: () => sure(byId(id).name + 'に引っこす？', '「' + b.name + '」のお金 ' + bigYen(b.cash) + ' から、' + bigYen(cost) + ' を使います。', '引っこす', () => { b.cash -= cost; b.cur.o += cost; f.bld = id; f.off = i; syncBiz(); S.log.push('「' + f.name + '」が、「' + byId(id).name + '」に移った'); updateHud(); toast('「' + f.name + '」が引っこした！'); from = null; groupCard(c); }) }; }));
  sheet('「' + c.name + '」のオフィス', '自社ビルなら家賃がなくなり、利益が15%ふえて、人もふえやすくなります。いっぱいになると、そのよさは小さくなります。\nお金は「' + b.name + '」から出します。', opts.concat(back), listBox([['いまのオフィス', c.bld.name + (f.own ? '\n' + ownFloors(f) + '階建て・' + menText(FLOOR_CAP[f.own]) + 'まで' : ' ' + c.floor + '階')], ['社員', menText(c.people)], ['会社のお金', bigYen(b.cash)]])); setFree(c.name, () => groupCard(c));
}
function coLand(c, lot) {
  c = coNew(c); const f = firmOf(c), up = () => coOffice(c);
  if (!lot) { const on = x => coLand(c, x.id); sheet('どの土地に建てる？', '青い土地が、空いています。', freeLots().map(x => ({ label: x.spotName, note: '空いている', on: () => on(x) })).concat({ label: 'もどる', on: up }), fieldMap({ pick: freeLots(), on })); }
  else sheet(lot === 'cown' ? 'オフィス街に建てる' : byId(lot).spotName, '「' + c.name + '」（' + menText(c.people) + '）のビルです。どのくらいの大きさにする？\n会社のお金：' + bigYen(S.biz.cash), ownRows(f, lot, c).concat({ label: 'もどる', on: up }));
  setFree('オフィス', up);
}
// 朝：グループや、残した会社のビルの工事がおわる
function firmSites(list) { S.firms.forEach(f => { if (!f.site || S.day < f.site.d) return; const big = f.own; f.own = f.off = f.site.i; f.site = null; list.push('「' + f.name + '」の自社ビルが' + (big ? '大きくなった' : '完成した')); remember('「' + f.name + '」の自社ビルが' + (big ? '大きくなった' : '完成した'), 'work'); }); }
