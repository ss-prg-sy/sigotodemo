// 社長の営業：お客さまの会社をまわって、1年の契約をとる。社員が6人になって営業部ができたら、社員にまかせられる
// S.biz.cus = [{ name, need, size: SALE_SIZE の番号, day: 1日の売上, end: 契約がおわる日（町の暦） }] / S.biz.pros = { w: 週, l: 今週会える会社 } / S.biz.sell = 社員にまかせる
// n=自分の会社がこの人数になると会ってもらえる / up=契約したときのお金 / day=働く日ごとの売上 / work=ふえる仕事（人日）
const SALE_SIZE = [{ name: '町のお店', n: 0, up: 150000, day: 3000, work: 3 }, { name: '中くらいの会社', n: 4, up: 400000, day: 8000, work: 10 }, { name: '大きな会社', n: 20, up: 1500000, day: 25000, work: 40 }, { name: '全国の会社・役所', n: 100, up: 7000000, day: 120000, work: 200 }];
const SALE_CO = [['つばめ堂クリーニング', 'みどりのは歯科', 'まるっと弁当', 'こばとの森保育園', 'いろはに美容室', 'ぺだる自転車'], ['あさなぎ運輸', 'みなとのごはん食品', 'やまびこ号旅行', 'ひだまり薬局グループ', 'うみねこホテル'], ['みなぎわ銀行', 'しおさい電鉄', 'オオゾラ百貨', 'ミナモ生命'], ['うみべ県庁', 'トビウオ航空', 'まんげつスーパー本部', 'ひつじ雲郵送']];
const SALE_NEED = ['予約の受付', '在庫の管理', 'お知らせのアプリ', '売上の集計', 'ホームページ', 'シフトの表'];
// 相手がいちばん気にしていること。話のはしばしから読みとって、合う案を出す
const SALE_CARE = {
  cost: ['去年たのんだ所は、あとから追加のお金がふえてしまってね。', '大きな機械を買いかえたばかりなんです。', '決まった額をこえると、上の会議にかけないといけなくて。', 'はじめは、ためしに使ってみるくらいの気持ちなんです。'],
  fast: ['じつは、来月に大きな行事がありまして。', '電話が鳴りっぱなしで、いまも3人待たせているんです。', '同じ通りのお店は、もう始めたみたいで。', '紙の台帳が、今月でいっぱいになるんですよ。'],
  care: ['前の担当の方とは、連絡がつかなくなってしまって。', 'うちには、くわしい人がひとりもいないんです。', '止まると、その日の仕事が全部止まってしまうので。', '長くつきあえる所をさがしているんです。'],
};
const SALE_PLAN = { cost: ['小さく始める案', '使う所だけを作って、あとから足していく'], fast: ['早く見せる案', '2週間で、動くものを持ってくる'], care: ['見まもる案', '作ったあとも、毎月ようすを見に行く'] };
const SALE_PRICE = [['ひかえめ', 0.8, 0.15], ['ふつう', 1, 0], ['強気', 1.3, -0.2]];
const SALE_YEAR = 336, SALE_TEAM = 6;
const cusOf = b => b.cus || (b.cus = []), cusIn = b => (b.cus || []).reduce((a, c) => a + c.day, 0), cusMax = b => 5 + Math.min(5, Math.floor(b.n / SALE_TEAM)), saleTop = b => { let i = 0; SALE_SIZE.forEach((s, k) => { if (b.n >= s.n) i = k; }); return i; };
function newProspect(b, size, no) { const used = cusOf(b).map(c => c.name).concat(no || []), l = SALE_CO[size].filter(n => !used.includes(n)); return l.length ? { name: pick(l), need: pick(saleSet(b) ? saleSet(b).need : SALE_NEED), size, care: pick(Object.keys(SALE_CARE)), seen: 0, off: 0 } : null; }
function prospects(b) {
  if (b.pros && b.pros.w === weekNo()) return b.pros.l; const top = saleTop(b), l = [];
  [top, top, Math.max(0, top - 1), Math.max(0, top - 1)].forEach(s => { const p = newProspect(b, s, l.map(x => x.name)); if (p && l.length < 3) l.push(p); });
  b.pros = { w: weekNo(), l }; return l;
}
function signUp(b, p, k) { const z = SALE_SIZE[p.size], up = Math.round(z.up * k), c = { name: p.name, need: p.need, size: p.size, day: Math.round(z.day * k), end: townDay() + SALE_YEAR }; cusOf(b).push(c); b.cash += up; if (b.cash >= 0) b.red = 0; if (b.cur) b.cur.i += up; b.work += z.work; b.f += 0.5 + p.size * 0.5; return { c, up }; }

const saleOff = b => working() ? '仕事のあとで' : isHoliday() ? '平日に行ける' : S.t < 540 ? '9:00から' : S.t > 1020 ? '17:00まで' : (S.visited.sales || 0) > 1 ? '今日は2社まわった' : S.sta < 10 ? '体力が足りない' : cusOf(b).length >= cusMax(b) ? 'お客さまがいっぱい' : '';
const salesOpt = b => ({ label: b.sell ? 'お客さま' : '営業に行く', note: cusOf(b).length + '/' + cusMax(b) + '社' + (cusIn(b) ? '・1日 +' + bigYen(cusIn(b)) : '') + (b.sell ? '\n営業は社員におまかせ中' : '\nお客さまをふやす'), main: !b.sell && !saleOff(b), on: () => salesHome() });
function salesHome() {
  const b = S.biz; if (!b) return careerNote(); const no = saleOff(b), team = b.n >= SALE_TEAM, body = el('div'), l = cusOf(b), opts = [];
  if (l.length) { const box = el('div'); box.append(el('h3', 'part', 'いまのお客さま（1日の売上）'), listBox(l.map(c => [c.name + '\n' + c.need, '+' + yen(c.day) + '\nあと ' + spanText(Math.max(1, c.end - townDay()))]))); body.append(box); }
  if (!b.sell) opts.push({ head: '今週、会ってくれる会社' + (no ? '（' + no + '）' : '') }, ...prospects(b).map(p => ({ label: p.name, note: (p.off === 1 ? '契約した' : p.off ? 'また来週以降に' : SALE_SIZE[p.size].name + (p.seen ? '・もう一度' : '') + '\n' + p.need), off: !!no || !!p.off, on: () => sure(p.name + 'へ営業に行く？', 'かかる時間は90分、体力-10。\n1日に2社までまわれます。そのあとで出社しても、だいじょうぶです。', '行く', () => saleTalk(p)) })));
  opts.push({ label: b.sell ? '営業を自分でもする' : '営業を社員にまかせる', note: b.sell ? 'まかせるのをやめる' : team ? '毎週、社員がお客さまをさがす' : '社員が' + SALE_TEAM + '人になったら', off: !team && !b.sell, on: () => { b.sell = b.sell ? 0 : 1; toast(b.sell ? '営業部にまかせた。毎週月曜に、動いてくれる' : 'また、自分でもまわることにした'); salesHome(); } }, { label: '経営にもどる', on: () => bizHome('now') });
  sheet('営業とお客さま', '契約は1年。はじめにまとまったお金が入り、そのあとは働く日ごとに売上がふえます。\nお客さまは、いま' + cusMax(b) + '社まで。', opts, l.length ? body : null); setFree('経営', bizHome);
}
const saleFace = p => ({ name: p.name, c: LOOK_C[(p.name.length * 3 + p.size) % 14], hair: LOOK_H[p.name.charCodeAt(0) % 8] });
// 1. 話を聞く → 2. 合う案をえらぶ → 3. 値段を決める
function saleTalk(p) {
  const b = S.biz; S.visited.sales = (S.visited.sales || 0) + 1; S.t += 90; addSta(-10); b.f += 0.2; updateHud();
  const face = () => facePicture(saleFace(p), S.hero), said = shuffle((saleSet(b) ? saleSet(b).care : SALE_CARE)[p.care]), first = said[0];
  const plan = more => stepCard('どの案を出す？', '「' + first + '」' + (more ? '\n「' + more + '」' : '') + '\n\n相手がいちばん気にしているのは、なんだろう。', shuffle(Object.keys(SALE_PLAN).map(k => ({ label: SALE_PLAN[k][0], note: saleSet(b) ? saleSet(b).plan[k] : SALE_PLAN[k][1], on: () => price(k === p.care, !!more) }))));
  const price = (fit, deep) => stepCard('値段は、どうする？', (fit ? '相手が、メモを取りはじめた。手ごたえがある。' : '相手は、うなずきながら聞いている。') + '\n\n強気なほど売上は多く、ひかえめなほど決まりやすくなります。', SALE_PRICE.map(([t, k, q]) => ({ label: t, note: 'はじめに ' + bigYen(SALE_SIZE[p.size].up * k) + '\n1日 +' + yen(Math.round(SALE_SIZE[p.size].day * k)), on: () => end(clamp(0.3 + (fit ? 0.35 : 0) + (deep ? 0.05 : 0) + (p.seen ? 0.15 : 0) + Math.min(0.15, b.f / 200) + q, 0.05, 0.95), k, fit) })));
  const end = (odds, k, fit) => {
    const ok = Math.random() < odds, got = addExp(12); let t, x, rows = [['経験', '+' + got], ['評判', '+0.2']];
    if (ok) { const { c, up } = signUp(b, p, k); p.off = 1; addMood(14); S.log.push('「' + p.name + '」と契約した'); t = '契約が決まった！'; x = '「では、御社にお願いします」\n「' + p.need + '」の仕事がはじまります。'; rows = [['はじめのお金', '+' + bigYen(up)], ['1日の売上', '+' + yen(c.day)], ['お客さま', cusOf(b).length + '社'], ['経験', '+' + got]]; if (cusOf(b).length === 1 && !b.won) { b.won = 1; remember('「' + b.name + '」に、はじめてのお客さまができた', 'work'); } }
    else if (!p.seen) { p.seen = 1; addMood(-2); t = '「少し考えさせてください」'; x = (fit ? '案は気に入ってもらえた。値段か、信頼が、あと少し。' : '案が、相手の気にしていることと、少しずれていたみたい。') + '\n今週のうちなら、もう一度会ってもらえます。2回めは、決まりやすくなります。'; }
    else { p.off = 2; addMood(-4); t = '今回は、ご縁がなかった'; x = '「また、べつの機会に」\n名刺は受けとってもらえた。'; }
    updateHud(); sheet(t, x, [{ label: 'つぎへ', main: 1, on: salesHome }], (() => { const d = el('div'); d.append(face(), listBox(rows)); return d; })()); passBy();
  };
  stepCard(p.name, '「' + p.need + '」のことで、話を聞きに来た。\n\n「' + first + '」', [{ label: 'もう少し、くわしく聞く', note: '時間 +20分\n相手のことが、もっとわかる', on: () => { S.t += 20; updateHud(); plan(said[1]); } }, { label: 'すぐに案を出す', on: () => plan('') }], face());
}
// 月曜の朝：契約のおわりと更新。まかせていれば、社員が新しいお客さまを見つけてくる
function salesWeek() {
  const b = S.biz, now = townDay(), left = [];
  b.cus = cusOf(b).filter(c => { if (c.end > now) return true; if (Math.random() < 0.6 + Math.min(0.3, b.f / 200)) { c.end = now + SALE_YEAR; return true; } left.push(c.name); return false; });
  if (left.length && !b.sell) b.say.push(['契約がおわりました', '「' + left.join('」「') + '」との1年の契約が、無事におわりました。\n「経営」の「営業に行く」から、新しいお客さまをさがせます。']);
  if (b.sell && b.n >= SALE_TEAM && cusOf(b).length < cusMax(b) && Math.random() < 0.5) { const p = newProspect(b, Math.max(0, saleTop(b) - (Math.random() < 0.4 ? 1 : 0))); if (p) { signUp(b, p, 1); S.log.push('営業部が「' + p.name + '」と契約した'); } }
}
