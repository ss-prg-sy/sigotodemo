// 世代交代：いまの主人公が一線をしりぞき、後輩・同僚・学生へ視点が移る。町・住人との仲・思い出はそのまま続く
// S.elders = 歴代の主人公 / S.gone = 主人公になった人の名札（同僚や住人からはいなくなる） / S.lore = 先輩のノートの期限
const BATON_DAYS = 56, LORE_DAYS = 28;
const MEMO = [[10, 29], [19, 29], [12, 29], [17, 29], [17, 33], [19, 33], [27, 33], [2, 33]];     // 記念の桜を植える場所
const memoTrees = () => S && S.elders && S.elders.length ? MEMO.filter(clearOf(layout())).slice(0, S.elders.length) : [];
const heroName = () => S.hero.name === 'あなた' ? '初代さん' : S.hero.name;
const batonCond = () => [['はじめの日から8週間（' + Math.min(S.day, BATON_DAYS) + '/' + BATON_DAYS + '日）', S.day >= BATON_DAYS], ['仕事の経験（' + Math.min(S.exp, RANKS[3].exp) + '/' + RANKS[3].exp + '）', expRank(S.exp) >= 3]];
const batonOk = () => !hunting() && !S.ch.plan && batonCond().every(c => c[1]);
const batonBusy = () => working() ? '仕事のあとで' : S.visit != null || S.leaving != null ? 'よその会社を出てから' : '';

// ---- 歴代の主人公は、町の住人になる ----
const ROLE_WORD = {
  dev: '作ったものが動いた日のことは、ずっと覚えてるよ。', infra: '何も起きない一日。それがいちばんの自慢だった。', qa: '見つけたバグには、いまでも名前をつけてる。', pl: '人に頼むのも、りっぱな技術だよ。',
  pm: '火事は、小さいうちに言うこと。それだけだ。', sales: '売る前に聞く。最後まで、それだけだったな。', hr: '人の話は、最後まで聞くといいよ。', acc: '1円を笑わなかった人が、最後に笑うんだ。',
};
function elderPerson(e) {
  const co = e.coName || COMPANIES[e.co].name;
  return { key: 'elder' + e.gen, name: e.name, job: e.gen + '代目の主人公・元' + e.title, home: e.at, work: e.gen % 2 ? 'park' : 'cafe', fun: ['cafe', 'super', 'bakery'][e.gen % 3], c: e.c, hair: e.hair, elder: 1,
    lines: ['「' + co + '」では、ほんとうにいろいろあったなあ。', COMPANIES[e.co] && craftOf(COMPANIES[e.co]) ? craftOf(COMPANIES[e.co]).bye : ROLE_WORD[e.role] || ROLE_WORD.dev, '毎日、町がちがって見える。いい時間だよ。', e.clean ? wordOf(COMPANIES[e.co]).fire + 'なしの' + wordOf(COMPANIES[e.co]).rel + 'が' + e.clean + '回。ちょっとした自慢さ。' : '失敗の話なら、いくらでもできるよ。', '川ぞいの桜、見てくれた？'] };
}
const elderCache = {};
const townFolk = () => famFolk(PEOPLE.filter(p => !S.gone.includes(fkey(p)) && !isPupil(p)).concat(kidFolk(), S.elders.slice(-6).map(e => { const k = e.gen + e.name + e.co + e.role; return elderCache[k] || (elderCache[k] = elderPerson(e)); }), plotFolk()));
// 先輩と話すと、1日1回ヒントがもらえる
function elderTip() { if (hunting()) { addExp(12); return '仕事の話を聞かせてもらった。基礎力アップ'; } return '「こういうときはね…」と、コツを教わった。経験+' + addExp(15); }

// ---- バトンをわたす ----
function batonHome() {
  const c = batonCond(), ok = batonOk(), busy = batonBusy(), body = el('div');
  body.append(el('p', 'say', 'つぎの人に視点がうつり、あなたは町の住人になります。\n\n・つづくもの：町のにぎわい、住人との仲良し度、思い出\n・新しくなるもの：仕事、お金、家、経験\n・家族：前の主人公と、町で暮らします（動物は、家をゆずるか、わが子がつぐと、いっしょに行きます）\n・ひとつだけ、つぎの人にゆずれます'), el('p', 'gift', c.map(x => (x[1] ? '○ ' : '・ ') + x[0]).join('\n')));
  sheet('バトンをわたす', 'まだ働いていたいなら、わたさなくてもだいじょうぶ。いつでも選べます。', [{ label: 'つぎの主人公をえらぶ', note: busy || (S.ch.plan ? '転職が決まっている' : ok ? '' : '条件がたりない'), main: 1, off: !ok || !!busy, on: () => heirList(false) }, { label: '歴代の記録を見る', note: S.elders.length + '人', off: !S.elders.length, on: () => album(batonHome) }, { label: 'キャリアノートにもどる', on: careerNote }], body);
}
const HEIR_ROLE = { 4: 'pl', 5: 'pm', 6: 'hr', 7: 'hr', 8: 'sales', 9: 'infra', 10: 'acc', 11: 'qa' }, HEIR_EXP = { 1: 30, 4: 450, 5: 950, 13: 500 };
// 同僚は、いまの会社の人から。仲がいいほど、教わったことが多い
function heirs() {
  return hereNow().filter(s => s.k !== 3 && !isMate(s.p)).map(s => {
    const f = S.friends[fkey(s.p)] || 0, want = HEIR_ROLE[s.k] || 'dev', role = S.biz ? 'ceo' : noSeat(want) ? 'dev' : want;
    return { p: s.p, f, role, exp: (HEIR_EXP[s.k] == null || kidOf(s.p) ? 160 : HEIR_EXP[s.k]) + Math.min(150, f * 15) + (kidOf(s.p) ? kidExp(kidOf(s.p)) : 0) };
  }).sort((a, b) => b.f - a.f || a.exp - b.exp);
}
function studentHeir() {
  const kai = PEOPLE.find(p => p.name === 'カイくん'); if (townLv() >= kai.lv && !S.gone.includes(kai.name)) return { p: kai, f: S.friends[kai.name] || 0, hunt: 1 };
  const n = S.gen * 7 + 5, name = NAME_POOL[n % NAME_POOL.length] + 'さん'; return { p: { name, key: 'student' + S.gen, job: '町に引っこしてきた学生', c: LOOK_C[(n + 3) % 14], hair: LOOK_H[n % 8], lines: ['「この町で、がんばってみようと思います」'] }, f: 0, hunt: 1 };
}
const heirTitle = h => h.hunt ? '学生' : roleIn(h.role).names[expRank(h.exp)];
function heirList(all) {
  const list = heirs(), st = studentHeir(), row = h => ({ label: h.p.name + '\n' + h.p.job, note: (h.hunt ? '就活からはじめる' : heirTitle(h) + 'からはじめる') + '\n仲良し度 ' + h.f, on: () => heirDetail(h) });
  sheet('つぎの主人公は、だれ？', '仲良しの人ほど、あなたから教わったことが多く、少し先からはじまります。', kidHeirs().map(row).concat(row(st), (all ? list : list.slice(0, 5)).map(row), all ? [] : { label: 'ほかの同僚も見る', note: 'あと' + (list.length - 5) + '人', on: () => heirList(true) }, { label: 'もどる', main: 1, on: batonHome }));
}
function heirDetail(h) {
  const body = el('div'), c = myCo(); body.append(facePicture(h.p, S.hero)); if (S.biz) body.append(el('p', 'gift', h.hunt ? '「' + S.biz.name + '」は社員にまかせて、就活からはじめます。会社は町に残り、応募もできます。' : '「' + S.biz.name + '」の2人目の社長として、会社をつぎます。')); body.append(el('p', 'say', '「' + pick(h.p.lines).replace(/^「|」$/g, '') + '」'), listBox(h.hunt ? [['はじまり', '学生（就活28日）'], ['会社', 'これから自分でえらぶ'], ...(h.kid ? [[h.p.own ? '家や教室でおぼえた分' : '教室でおぼえた分', '実力 +' + h.kid]] : [])] : [['はじまり', c.name], ['職種', roleIn(h.role).name.replace(/（.*/, '')], ['肩書き', heirTitle(h)], ['受けついだ経験', String(h.exp)]]));
  sheet(h.p.name, h.p.job + '　仲良し度 ' + h.f, [{ label: 'この人にわたす', main: 1, on: () => giftList(h) }, { label: 'ほかの人を見る', on: () => heirList(false) }], body);
}
const giftMoney = () => Math.min(500000, Math.floor(S.money * 0.3 / 1000) * 1000);
function giftList(h) {
  const inHome = S.home !== 'apart' || S.items.length > 0, row = (label, note, off, k) => ({ label, note, off, on: () => batonSure(h, k, label) });
  sheet('ひとつだけ、ゆずろう', h.p.name + 'の新しい毎日に、何をわたす？\nのこりのお金と、' + FIELD_NAME + 'の建物の家賃は、町でのんびり暮らすあなたのものです。', [
    row('仕事のノート', h.hunt ? '実力がはじめから高い' : LORE_DAYS + '日間 経験1.3倍', false, 'note'),
    row('家と家具', inHome ? homeNow().name + '\n4週ごと ' + yen(homeNow().rent + (S.loan ? S.loan.per : 0)) : 'ゆずるものがない', !inHome, 'home'),
    row('車', S.car ? carName(S.car) + (S.cars.length ? '（いま乗る1台）' : '') + '\n保険と駐車場がかかる' : '車がない', !S.car, 'car'),
    row('おうえん資金', giftMoney() ? yen(giftMoney()) : 'お金がたりない', !giftMoney(), 'money'),
    { label: 'えらびなおす', on: () => heirDetail(h) }]);
}
function batonSure(h, gift, label) {
  sheet('バトンをわたしますか？', heroName() + 'から、' + h.p.name + 'へ。ゆずるもの：' + label + '\n\nわたすと、いまの主人公にはもどれません。', [{ label: 'バトンをわたす', main: 1, on: () => farewell(h, gift) }, { label: 'やっぱり、まだ働く', on: closeSheet }], facePicture(h.p, S.hero));
}
function elderNow(h) {
  const at = S.home === 'apart' ? 'home' : homeNow().b;
  return { gen: S.gen, name: heroName(), c: S.hero.c, hair: S.hero.hair, co: S.company, coName: myCo().name, role: S.role, title: titleNow(), days: S.day, money: S.money, pay: yearPay(myCo(), S.role, S.sal), rel: S.rec.rel, clean: S.rec.clean, jobs: S.hist.length + 1, pals: Object.values(S.friends).filter(f => f >= 6).length, at, next: h.p.name, mate: living() ? F().mate.key : null, fam: famText() };
}
const recordRows = e => [['さいごの会社', e.coName || COMPANIES[e.co].name], ['肩書き', e.title], ['働いた日数', spanText(e.days)], ['年収', bigYen(e.pay * 1e4)], [wordOf(COMPANIES[e.co]).rel, e.rel + '件（' + wordOf(COMPANIES[e.co]).fire + 'なし ' + e.clean + '件）'], ['つとめた会社', e.jobs + '社'], ['親しい人', e.pals + '人'], ...(e.fam ? [['家族', e.fam]] : [])];
function farewell(h, gift) {
  const e = elderNow(h), n = Math.max(0, MEMO.length - S.elders.length);
  sheet('おつかれさまでした', '「ありがとう」の声と、花束。\n帰り道、川ぞいに' + (n ? '記念の桜を1本植えた。' : 'ならぶ桜を、みんなで見上げた。'), [{ label: h.p.name + 'の毎日へ', main: 1, on: () => passBaton(h, gift, e) }], listBox(recordRows(e)));
}
function passBaton(h, gift, e) {
  remember(e.name + 'がバトンをわたした（' + e.title + '）', 'gen');
  const old = S, st = newState(), give = gift === 'home', friends = Object.assign({}, old.friends); delete friends[fkey(h.p)]; friends['elder' + old.gen] = Math.max(3, h.f);
  if (give) e.at = 'home';
  Object.assign(st, { gen: old.gen + 1, hero: { name: h.p.name, key: fkey(h.p), c: h.p.c, hair: h.p.hair }, town: old.town + 40, up: old.up, mall: old.mall, plan: passPlan(old.plan, old.day), req: passReq(old.req), cal0: old.cal0 + Math.ceil(old.day / 7) * 7, tl: old.tl, tlv: old.tlv, fest: old.fest, festSaid: old.festSaid, fund: old.fund, grown: old.grown, fav: old.fav, build: Object.fromEntries(Object.entries(old.build).map(([k, d]) => [k, Math.max(2, d - old.day + 1)])), friends, bought: old.bought, aid: old.aid, coName: old.coName, elders: old.elders.concat(e), gone: old.gone.concat(fkey(h.p)), kids: old.kids, fam: passFam(old, h, e, give), firms: (h.hunt && old.biz ? old.firms.concat(toFirm(old.biz, heroName())) : old.firms).map(f => f.site ? Object.assign({}, f, { site: { i: f.site.i, d: Math.max(2, f.site.d - old.day + 1) } }) : f), field: Object.assign(passLots(old.field), { build: Object.fromEntries(Object.entries(old.field.build).map(([k, w]) => [k, Object.assign({}, w, { p: 1, d: Math.max(2, w.d - old.day + 1) })])) }), rides: Math.max(2, old.rides), company: old.company, money: 50000 });
  if (h.hunt) Object.assign(st, { phase: 'hunt', hunt: newHunt(), company: MY_FIRST, money: 20000 }); else { Object.assign(st, { exp: h.exp, yr: RANKS[expRank(h.exp)].yr, role: h.role, leave: restFirst(COMPANIES[old.company]) }); if (old.biz) st.biz = Object.assign({}, old.biz, { site: old.biz.site ? { i: old.biz.site.i, d: Math.max(2, old.biz.site.d - old.day + 1) } : null, last: 0, day: 1, ad: -1, hired: null, cur: null, prev: null, say: [], apl: [], met: {}, sal: Math.min(old.biz.sal, 500), back: { c: MY_FIRST, role: 'dev', sal: 1 } }); }
  if (h.kid) ['self', 'study', 'talk'].forEach(k => { st.hunt[k] += h.kid; });
  if (gift === 'note') { if (h.hunt) ['self', 'study', 'talk'].forEach(k => { st.hunt[k] += 10; }); else st.lore = LORE_DAYS; }
  if (give) Object.assign(st, { home: old.home, loan: old.loan, items: old.items.slice() });
  if (gift === 'car') Object.assign(st, { car: old.car, carAt: 'home' });
  if (gift === 'money') st.money += Math.min(500000, Math.floor(old.money * 0.3 / 1000) * 1000);
  st.tl.push({ d: st.cal0 + 1, g: st.gen, k: 'gen', t: h.p.name + 'の毎日がはじまった' });
  st.gift = gift; waiting = []; closeSheet(); startGame(st);
}
const GIFT_WORD = { note: '「先輩のノート、毎日ひらいてます」', home: '「鍵、たしかに受け取りました」', car: '「安全運転で、だいじに乗ります」', money: '「このお金、むだにしません」' };
function genIntro() {
  const e = S.elders[S.elders.length - 1], c = myCo();
  sheet(S.gen + '代目、' + S.hero.name + 'の朝', e.name + 'からバトンを受けとって、新しい毎日がはじまる。\n' + (GIFT_WORD[S.gift] || ''), [{ label: 'いってきます', main: 1, on: closeSheet }], (() => { const d = el('div'); d.append(facePicture(S.hero, e), listBox(hunting() ? [['いま', '学生（卒業まであと' + (HUNT_DAYS - 1) + '日）'], ['応募できる会社', openCount() + '社'], ['所持金', yen(S.money)]] : [['会社', c.name], ['肩書き', titleNow()], ['勤務地', c.bld.name + ' ' + c.floor + '階'], ['始業', startText(c)], ['所持金', yen(S.money)]]), el('p', 'gift', e.name + 'は、町でのんびり暮らしています。会いに行くと、1日1回コツを教えてくれます。')); return d; })());
}
// 歴代の記録（役場かキャリアノートから）
function album(back) {
  sheet('町の歴代の記録', '川ぞいの桜は、' + Math.min(MEMO.length, S.elders.length) + '本。いまは' + S.gen + '代目です。', S.elders.slice().reverse().map(e => ({ label: e.gen + '代目　' + e.name, note: e.title + '\n' + spanText(e.days), on: () => sheet(e.gen + '代目　' + e.name, 'つぎの人：' + e.next, [{ label: '記録にもどる', main: 1, on: () => album(back) }], (() => { const d = el('div'); d.append(facePicture(e), listBox(recordRows(e))); return d; })()) })).concat({ label: 'もどる', main: 1, on: back }));
}
// 条件がそろった朝に、1回だけ知らせる
function batonNews() {
  if (S.batonSaid || !batonOk()) return null;
  S.batonSaid = 1;
  return () => sheet('後輩たちが、育ってきた', 'いつのまにか、教える側になっていた。\n\nつぎの人に「バトン」をわたせるようになりました。まだまだ働きつづけても、かまいません。', [{ label: 'もう少し、がんばる', main: 1, on: closeSheet }, { label: 'くわしく見る', note: 'キャリアノートからも見られる', on: batonHome }]);
}
