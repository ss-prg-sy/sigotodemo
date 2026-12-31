// 家族：いっしょに暮らす人・子ども・動物。どれも「えらばない」ままで損はしない。別々に暮らす道も、友だちのままの道もある
// S.fam = { mate: { key, st: 'date' つきあう / 'live' いっしょに暮らす / 'wed' 結婚, day: いまの形になった日, live: 暮らしはじめた日 } | null, dates: { 名札: 出かけた回数 },
//   kids: [学校に入る前の子 { n, key, c, hair, born }], wait: 子どもが来る日, pets: [{ id, k, n, c, hair, ear, way, love }], no: つぎの番号, wed: [結婚した友だち],
//   next: つぎの出来事の日, seen: { 出来事: 最後の日 }, care: 実家の手助けがはじまった日, near: 親が町に来た, away: { key, back } | null, from: { key, name } 前の主人公が親のとき }
const newFam = () => ({ mate: null, dates: {}, kids: [], wait: 0, pets: [], no: 0, wed: [], next: 0, seen: {}, care: 0, near: 0, away: null, from: null });
const MATE_ST = { date: 'つきあっている人', live: 'いっしょに暮らす人', wed: '結婚した人' }, MATE_NO = ['部長', 'げんさん', 'つるさん', 'とめさん', '町長さん', 'カイくん', 'マスター'];
const DATE_LOVE = 5, DATE_LIVE = 10, WED_DAYS = 56, KID_WAIT = 84, KID_HOME = 336, KID_MAX = 2, KID_COST = 20000;
const F = () => S.fam, isMate = p => !!F().mate && F().mate.key === fkey(p), living = () => !!F().mate && F().mate.st !== 'date';
const exMate = k => S.elders.some(e => e.mate === k);       // 前の主人公のパートナー
const adult = p => PEOPLE.includes(p) && !p.cat && !p.small && !MATE_NO.includes(p.name) && (p.lv || 1) <= townLv() && !S.gone.includes(fkey(p));
const canDate = p => adult(p) && !F().wed.includes(fkey(p)) && !exMate(fkey(p));
const matePerson = () => F().mate && PEOPLE.find(p => fkey(p) === F().mate.key);
// どこに住んでいるか。いっしょに暮らす人と自分の子は、わが家。前の主人公のパートナーは、その人の家
function liveAt(p) {
  if (living() && isMate(p) || p.own === S.gen) return homeB().id;
  const e = S.elders.length && S.elders.find(x => x.mate === fkey(p)); return e ? e.at : p.home;
}
const PARENT = { key: 'parent', name: '実家の親', job: 'あなたの親・町に越してきた', home: 'h11', work: 'park', fun: 'bakery', c: '#8a7f9a', hair: '#b9b2ac', lines: ['いい町だねえ。来てよかったよ。', '毎日、公園まで歩いてるんだよ。', 'ちゃんと食べてるかい？'] };
const famFolk = l => { const a = F().away; return (a ? l.filter(p => fkey(p) !== a.key) : l).concat(F().near ? PARENT : []); };       // 町の人の一覧に、来た人・出かけている人を合わせる

// ---- いっしょに出かける ----
const DATES = {
  park: ['公園をひとまわり', 0, '池のまわりを、ゆっくり歩いた。'], cafe: ['喫茶店でおしゃべり', 1400, '気がつくと、2杯目のコーヒーも冷めていた。'], bakery: ['パンを買って川べりへ', 900, '焼きたてを半分こして、川をながめた。'], book: ['本屋めぐり', 1600, 'おたがいに、1冊ずつえらんであげた。'],
  izakaya: ['居酒屋で夕ごはん', 4200, '仕事の話も、子どものころの話もした。'], super: ['いっしょに買い物と料理', 2000, 'にんじんの切り方で、少しもめて、たくさん笑った。'], flower: ['花を見にいく', 1000, '名前を知らない花の名前を、2人で考えた。'], shrine: ['神社まで散歩', 300, 'おみくじを見せあった。結果は、ないしょ。'], sento: ['大きなお風呂とコーヒー牛乳', 1100, '湯上がりの風が、気持ちよかった。'],
};
const outNow = () => S.visited.date ? '今日はもう出かけた' : !freeNow() ? '休みの日か、仕事のあとに' : S.t > 21 * 60 ? 'もうおそい' : S.sta < 6 ? '体力が足りない' : '';
function dateHome(p) {
  const love = DATES[p.fun] ? p.fun : 'cafe', l = shuffle([love].concat(shuffle(Object.keys(DATES).filter(k => k !== love)).slice(0, 2)));
  sheet(p.name + 'と出かける', '「いいですね。どこへ行きましょうか」\nすきな場所だと、もっとうちとけます。', l.map(k => { const [t, y] = DATES[k]; return { label: t, note: (y ? yen(y) : '無料') + '\n90分', off: S.money < y, on: () => dateDone(p, k, k === love) }; }).concat({ label: 'もどる', on: closeSheet }));
}
function dateDone(p, k, good) {
  const [t, y, x] = DATES[k], key = fkey(p), up = good ? 2 : 1, m = good ? 20 : 13, was = F().dates[key] || 0, n = F().dates[key] = was + up; S.visited.date = 1; if (y) pay(y); S.t += 90; addSta(-6); addMood(m); S.friends[key] = (S.friends[key] || 0) + 1; S.log.push(p.name + 'と出かけた（' + t + '）'); syncPeople(true); updateHud();
  const more = !F().mate && was < DATE_LOVE && n >= DATE_LOVE ? '\n\n帰り道、だまって歩いていても、気まずくない。' + p.name + 'に話しかけると、「気持ちを伝える」がえらべます。伝えずに、友だちのままでいるのも、すてきな形です。' : '';
  sheet(t, x + (good ? '\n「ここ、大すきなんです。来られてうれしい」' : '\n「今日は、ありがとう。またさそってください」') + more, [{ label: '楽しかった', main: 1, on: closeSheet }], facePicture(p, S.hero)); $('sheet').append(el('p', 'gift', '気分+' + m + '　仲良し度+1　うちとけ度+' + up)); passBy();
}
// 話しかけたときに足すボタン（多くても2つ）
function famRows(p) {
  if (hunting() || S.visit != null) return [];
  if (p.own === S.gen) return inHome() ? kidRows(kidOf(p)) : [];
  const me1 = isMate(p), n = F().dates[fkey(p)] || 0; if (!me1 && (F().mate || !canDate(p) || (S.friends[fkey(p)] || 0) < 6)) return [];
  const no = outNow(), l = [{ label: 'いっしょに出かける', note: no || '90分　うちとけ度 ' + n, off: !!no, on: () => dateHome(p) }];
  if (me1) l.push({ label: '2人のこと', note: MATE_ST[F().mate.st], on: mateHome }); else if (n >= DATE_LOVE) l.push({ label: '気持ちを伝える', note: 'これからのこと', on: () => tellLove(p) });
  return l;
}
function tellLove(p) {
  sheet(p.name + 'に、何と伝える？', 'どちらをえらんでも、仲のよさは変わりません。', [
    { label: '「これからも、いちばん近くにいてほしい」', note: 'つきあう', main: 1, on: () => { F().mate = { key: fkey(p), st: 'date', day: S.day, live: 0 }; addMood(30); S.log.push(p.name + 'とつきあいはじめた'); remember(p.name + 'とつきあいはじめた', 'life'); updateHud(); stepCard('「…わたしも、そう思ってました」', p.name + 'と、つきあうことになった。\n\nこれからも、いっしょに出かけられます。うちとけ度が' + DATE_LIVE + 'になると、いっしょに暮らす話もできます。', [{ label: 'うれしい', main: 1, on: closeSheet }], facePicture(p, S.hero)); } },
    { label: '「いい友だちでいてくれて、ありがとう」', note: '友だちのまま', on: () => { addMood(12); S.log.push(p.name + 'に、いつものお礼を言った'); updateHud(); toast('「こちらこそ！」　気分+12'); closeSheet(); } }]);
}
function mateHome() {
  const M = F().mate, p = matePerson(), key = M.key, n = F().dates[key] || 0, days = M.live ? S.day - M.live : 0, kids = F().kids.length + ownKids().length, o = [];
  if (M.st === 'date') o.push({ label: 'いっしょに暮らす話をする', note: n < DATE_LIVE ? 'うちとけ度 ' + n + '/' + DATE_LIVE : '「' + homeNow().name + '」で', main: 1, off: n < DATE_LIVE, on: () => liveAsk(p) });
  if (M.st === 'live') o.push({ label: '結婚の話をする', note: days < WED_DAYS ? 'いっしょに暮らして8週間たったら' : 'しなくても、暮らしは同じ', off: days < WED_DAYS, on: () => wedAsk(p) });
  if (M.st !== 'date') o.push({ label: '子どものことを話しあう', note: F().wait ? 'むかえる準備中\nあと' + spanText(Math.max(1, F().wait - S.day)) : kids >= KID_MAX ? KID_MAX + '人まで' : !homeNow().big ? '広い家に引っこしたら' : days < WED_DAYS ? 'いっしょに暮らして8週間たったら' : '4週ごと ' + yen(KID_COST), off: !!F().wait || kids >= KID_MAX || !homeNow().big || days < WED_DAYS, on: () => kidAsk(p) });
  o.push({ label: M.st === 'date' ? '友だちにもどる' : '別々に暮らす', on: () => partAsk(p) });
  sheet('2人のこと', p.name + 'と。いそがなくて大丈夫。どの形でも、損や得はありません。', o.concat({ label: 'もどる', on: closeSheet }), listBox([['いま', MATE_ST[M.st]], ['うちとけ度', String(n)], ...(M.live ? [['いっしょに暮らして', spanText(Math.max(1, days))]] : [])]));
}
const liveAsk = p => sure(p.name + 'と、いっしょに暮らす？', '「' + homeNow().name + '」に、' + p.name + 'が引っこしてきます。家賃や食費は半分ずつ出しあうので、毎月のお金は変わりません。\nあとから、別々に暮らすこともできます。', 'いっしょに暮らす', () => {
  Object.assign(F().mate, { st: 'live', day: S.day, live: S.day }); addMood(30); S.log.push(p.name + 'といっしょに暮らしはじめた'); remember(p.name + 'といっしょに暮らしはじめた', 'life'); syncPeople(true); updateHud(); stepCard('「ただいま」が、ふえた', p.name + 'の本と食器が、部屋にならんだ。\n家に帰ると、' + p.name + 'に会えます。', [{ label: 'よろしくね', main: 1, on: closeSheet }], facePicture(p, S.hero)); });
const WEDS = [['2人だけで、静かに', 0, 24, '川ぞいの桜の下で、2人だけの約束をした。'], ['小さな食事会をひらく', 300000, 34, '家族と親しい人をよんで、おいしいごはんを食べた。'], ['町のみんなをよぶ', 1500000, 50, '公園が、笑い声と花びらでいっぱいになった。町じゅうが、おめでとうと言ってくれた。']];
const wedAsk = p => sheet('結婚の話', '「結婚という形にしても、しなくても、いっしょにいるよ」と、' + p.name + '。', WEDS.map(([t, y, m, x], i) => ({ label: t, note: y ? yen(y) : '無料', off: S.money < y, on: () => {
  if (y) pay(y); Object.assign(F().mate, { st: 'wed', day: S.day }); addMood(m); S.log.push(p.name + 'と結婚した'); remember(p.name + 'と結婚した（' + t + '）', 'life'); const up = i === 2 ? growTown(40) : null; updateHud(); stepCard('おめでとう！', x, [{ label: 'ありがとう', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], facePicture(p, S.hero)); } })).concat({ label: 'いまのままがいい', on: mateHome }));
const partAsk = p => sure(F().mate.st === 'date' ? '友だちにもどる？' : p.name + 'と、別々に暮らす？', (F().mate.st === 'date' ? '' : p.name + 'は、もとの家にもどります。') + (F().kids.length + ownKids().length ? '子どもは、これからも2人で見守ります。暮らすのは、この家です。' : '') + '\n仲良し度は、そのままです。', F().mate.st === 'date' ? '友だちにもどる' : '別々に暮らす', () => {
  const st = F().mate.st; F().mate = null; F().wait = 0; F().dates[fkey(p)] = 0; S.log.push(st === 'date' ? p.name + 'と、友だちにもどった' : p.name + 'と、別々に暮らすことにした'); if (st !== 'date') remember(p.name + 'と、別々に暮らすことにした', 'life'); syncPeople(true); updateHud(); closeSheet(); toast('「これからも、よろしくね」'); });

// ---- 子ども ----
const OWN_LINES = [
  ['ただいま！ おなかすいた！', 'きょう、逆上がりできたよ！', 'ねえ、お仕事って楽しい？'], ['…ふつう。学校は、ふつう。', '部活、思ったよりたいへん。', 'お弁当、おいしかった。'], ['進路、まだ決めてない。', 'この町、けっこう好きかも。', 'バイトって、してもいい？'],
  ['面接、きんちょうするね。', '働くって、どんな感じだった？', 'どこを受けるか、自分で決めたい。'], ['初めてのお給料、何に使おうかな。', '満員電車、毎日乗ってたんだね。', 'こんど、ごはんごちそうするよ。'],
];
const ownKids = () => S.kids.l.filter(k => k.own === S.gen && !S.gone.includes(k.key)), babyAge = b => townDay() - b.born, inCrib = b => babyAge(b) < 112;
const babyBody = {}, babyPerson = b => babyBody[b.key] || (babyBody[b.key] = { key: b.key, baby: b.key, name: b.n, job: 'わが子', c: b.c, hair: b.hair, tiny: 1, lines: ['あー、うー！', 'だっこ、だっこ！', 'わんわん、いた！'] });
const kidAsk = p => sure('家族をふやす？', p.name + 'と話しあって、子どもをむかえます。\n\n・' + KID_WAIT / 7 + '週間後に、家にやってきます\n・子どものためのお金が、4週ごとに ' + yen(KID_COST) + '（社会人になるまで）\n・1年たつと小学校へ。やがて就活をして、つぎの主人公にもえらべます', 'むかえる準備をする', () => { F().wait = S.day + KID_WAIT; addMood(20); S.log.push('子どもをむかえる準備をはじめた'); updateHud(); toast('小さなベッドを、2人でえらんだ'); closeSheet(); });
function nameAsk(title, lead, now, fn, pic) {
  const body = el('div'), inp = el('input', 'name'); inp.maxLength = 6; inp.value = now; inp.setAttribute('aria-label', '名前'); inp.autocomplete = 'off'; if (pic) body.append(pic); body.append(inp);
  stepCard(title, lead + '\n名前は、6文字まで。', [{ label: 'この名前にする', main: 1, on: () => { const n = inp.value.trim(); if (!n) return toast('名前を入れてください'); fn(n); } }], body);
}
function babyCome() {
  const f = F(), i = f.no++, look = KID_LOOK[(S.gen * 2 + i * 3) % 6], used = S.kids.l.map(k => k.n), n = KID_NAMES.filter(x => !used.includes(x))[(townDay() + i) % 6] || 'みなと', p = matePerson(), b = { n, key: 'own' + S.gen + '-' + i, c: look[0], hair: i % 2 && p ? p.hair : S.hero.hair, born: townDay() }; f.wait = 0; f.kids.push(b); addMood(40); S.log.push('家族がふえた');
  return () => nameAsk('家族がふえた！', '小さな手が、ぎゅっと指をにぎった。\nこの子の名前は？', n, v => { b.n = v; babyPerson(b).name = v; remember(v + 'が、家族になった', 'life'); updateHud(); stepCard('はじめまして、' + v, '家の小さなベッドで、すやすやねむっています。\n少しすると、部屋の中をよちよち歩きはじめます。', [{ label: 'よろしくね', main: 1, on: closeSheet }], facePicture(babyPerson(b), S.hero)); }, facePicture(babyPerson(b)));
}
function toSchool(b, own, home) { S.kids.l.push({ n: b.n, key: b.key, c: b.c, hair: b.hair, home, at: b.born + KID_HOME, les: 0, st: 0, own }); }
const did = (k, min) => S.visited[k] ? '今日はもうした' : S.t + min > 22 * 60 ? 'もうおそい' : '';
const famDo = (k, label, note, min, sta, fn) => { const no = did(k, min) || (S.sta < sta ? '体力が足りない' : ''); return { label, note: no || note + '\n' + min + '分', off: !!no, on: () => { S.visited[k] = 1; S.t += min; addSta(-sta); const said = fn(); S.log.push(said); updateHud(); toast(said); closeSheet(); } }; };
const kidPlay = (key, n) => famDo('pl_' + key, 'いっしょにあそぶ', '気分+12 体力-5', 45, 5, () => { addMood(12); S.friends[key] = (S.friends[key] || 0) + 1; return n + 'と' + pick(['つみ木のタワーを作った', 'かくれんぼをした', '絵本を3回読んだ', '紙ひこうきをとばした']); });
function kidRows(k) {
  const s = kidStage(k); if (s > 2) return [];
  return [kidPlay(k.key, k.n), famDo('st_' + k.key, '勉強を見る', '星+1 体力-4', 45, 4, () => { k.les++; addMood(6); return k.n + 'の' + ['宿題', '数学', 'レポート'][s] + 'を、いっしょに考えた（星 ' + k.les + '）'; })];
}
function babyCard(p) {
  const b = F().kids.find(x => x.key === p.baby); if (!b) return closeSheet();
  sheet(b.n, 'わが子　小学校まで、あと' + spanText(Math.max(1, KID_HOME - babyAge(b))), [kidPlay(b.key, b.n), { label: 'またね', on: closeSheet }], el('p', 'say', inCrib(b) ? 'すー、すー。小さなベッドで、よくねむっている。' : '「' + pick(p.lines) + '」'));
}

// ---- 動物 ----
const PET_KIND = [['dog', '茶色の犬', '#d99a4e', '#f5e9d3', 1], ['dog', '白い犬', '#f4f0e6', '#d9c7a4', 0], ['dog', '黒い犬', '#45444c', '#d8b78c', 1], ['dog', '耳のたれた犬', '#b9784a', '#f3e6d2', 0], ['cat', '三毛ねこ', '#f3ead8', '#c97a3a'], ['cat', '灰色のねこ', '#a9b0b8', '#7f8892'], ['cat', '黒ねこ', '#3c3a44', '#57535f'], ['cat', '茶トラのねこ', '#e8b574', '#c98438']];
const PET_WAY = [['あまえんぼう', 'そばにいると、安心するみたい。'], ['のんびりや', 'ひなたを見つけるのが、とくい。'], ['元気いっぱい', '1日じゅう、走っていたい。'], ['はずかしがり', '少しずつ、なれてくれる。']], PET_NAMES = ['もなか', 'きなこ', 'そら', 'まめ', 'ごま', 'むぎ', 'ゆず', 'ぽん', 'あずき', 'しお', 'くるみ', 'てん'];
const PET_FEE = { dog: 30000, cat: 20000 }, PET_KEEP = { dog: 5000, cat: 3000 }, petMax = () => homeNow().big ? 3 : 1, petWord = k => k === 'dog' ? '犬' : 'ねこ';
const petBody = {}, petPerson = t => petBody[t.id] || (petBody[t.id] = { key: t.id, pet: t.id, name: t.n, job: t.k === 'dog' ? 'わが家の犬' : 'わが家のねこ', c: t.c, hair: t.hair, cat: 1, dog: t.k === 'dog' ? 1 : 0, ear: t.ear, lines: [''] });
const petRow = () => ({ label: '犬やねこをむかえる', note: F().pets.length >= petMax() ? (homeNow().big ? '3びきまで' : 'アパートは1ぴきまで') : '新しい家族をさがしている子たち', off: F().pets.length >= petMax(), on: petShop });
function petShop() {
  const w = Math.floor(townDay() / 28), had = F().pets.map(t => t.from), l = [0, 3, 6].map((a, i) => { const j = (w * 3 + a) % PET_KIND.length; return { j, id: w + '-' + j, way: (w + i * 3 + j) % 4 }; }).filter(x => !had.includes(x.id));
  sheet('犬やねこをむかえる', '町役場では、新しい家をさがしている犬やねこを紹介しています。4週ごとに、顔ぶれがかわります。\n\nむかえたら、ずっといっしょ。いそがしくて遊べない日があっても、家でのんびり待っていてくれます。', l.map(x => { const [k, t, c, h, e] = PET_KIND[x.j]; return { label: t + '\n' + PET_WAY[x.way][0], note: '準備 ' + yen(PET_FEE[k]) + '\n4週ごと ' + yen(PET_KEEP[k]), off: S.money < PET_FEE[k], on: () => petMeet(x) }; }).concat({ label: 'もどる', on: enterHall }));
}
function petMeet(x) {
  const [k, t, c, hair, ear] = PET_KIND[x.j], pet = { id: 'pet' + S.gen + '-' + F().no + '-' + x.j, from: x.id, k, n: '', c, hair, ear, way: x.way, love: 0, d: townDay() };
  sheet(t, PET_WAY[x.way][0] + '。' + PET_WAY[x.way][1], [{ label: 'この子をむかえる', main: 1, on: () => { const used = F().pets.map(q => q.n); nameAsk('名前をつけよう', 'じっと、こちらを見ている。', pick(PET_NAMES.filter(n => !used.includes(n))), n => { pet.n = n; F().no++; F().pets.push(pet); pay(PET_FEE[k]); addMood(30); S.log.push(petWord(k) + 'の' + n + 'が、家族になった'); remember(petWord(k) + 'の' + n + 'が、家族になった', 'life'); updateHud(); stepCard(n + 'が、家族になった', '家に帰ると、' + n + 'が待っています。' + (k === 'dog' ? '\n「散歩に行く」をえらぶと、町をいっしょに歩けます。東のドッグランへも行ってみよう。' : '\nタップすると、なでたり、あそんだりできます。'), [{ label: 'よろしくね', main: 1, on: closeSheet }], facePicture(petPerson(pet), S.hero)); }, facePicture(petPerson(pet))); } }, { label: 'ほかの子を見る', on: petShop }], facePicture(petPerson(pet)));
}
const petLove = n => n >= 60 ? 'いつもいっしょ' : n >= 25 ? 'とてもなついている' : n >= 8 ? 'なれてきた' : 'まだ、どきどきしている';
function petCard(p) {
  const t = F().pets.find(x => x.id === p.pet); if (!t) return closeSheet(); const dog = t.k === 'dog', out = !!tail, no = did('walk', 60) || (S.sta < 5 ? '体力が足りない' : homeMust() || homeFar() ? '休みの日か、仕事のあとに' : S.rain ? '今日は雨' : '');
  const say = out ? 'しっぽをふって、つぎはどっちへ行くか、待っている。' : pick(dog ? ['しっぽが、ぶんぶんゆれている。', 'おなかを出して、ころんとねころがった。', '足もとで、まるくなった。'] : ['ごろごろと、のどを鳴らしている。', '前足で、もみもみしている。', 'しらんぷり。でも、しっぽはこちらを向いている。']);
  const o = [famDo('pat_' + t.id, 'なでる', '気分+5', 5, 0, () => { t.love++; addMood(5); return t.n + 'をなでた'; })];
  if (dog && !out) o.push({ label: '散歩に行く', note: no || '町をいっしょに歩く\n家にもどると終わり', off: !!no, main: no ? 0 : 1, on: () => { S.visited.walk = 1; tail = t; addSta(-5); leaveShop(); } });
  if (!dog) o.push(famDo('toy_' + t.id, 'ねこじゃらしであそぶ', '気分+9', 15, 2, () => { t.love += 2; addMood(9); return t.n + 'が、いままででいちばん高くとんだ'; }));
  sheet(t.n, petWord(t.k) + '・' + PET_WAY[t.way][0] + '　' + petLove(t.love), o.concat({ label: 'またね', on: closeSheet }), el('p', 'say', say));
}
// 散歩：犬が、うしろをついてくる。家に入ると終わり
let tail = null;
function tailNpc() { if (tail && me && !npcs.some(n => n.tail)) npcs.push(Object.assign(makeWalker(Math.round(me.x), Math.round(me.y), 4.9), { p: petPerson(tail), tail: 1, plan: 'park', off: 0, inside: false, wait: 0 })); }
function stepTail(n, dt) {
  const a = tileOf(me), b = tileOf(n), d = Math.hypot(me.x - n.x, me.y - n.y); if (d > 12) { n.x = a.x; n.y = a.y; n.path = []; } else if (d > 1.7 && !n.path.length && walkTo(n, a.x, a.y)) n.path.pop();
  n.speed = d > 3 ? 5.6 : 4.2; stepWalker(n, dt);
  if (!S.visited.run && inBox(DOGRUN, a.x, a.y)) { S.visited.run = 1; tail.love += 2; addMood(10); S.log.push('ドッグランで、' + tail.n + 'と思いきり走った'); updateHud(); toast(tail.n + 'が、うれしそうに走りまわった！ 気分+10'); }
}
// 家に入ったとき：散歩の終わりと、おかえりのあいさつ（1日1回）
function petHello() {
  if (tail) { const t = tail; tail = null; t.love += 2; addMood(8); S.log.push(t.n + 'と散歩した'); return t.n + 'と、散歩から帰ってきた。いい運動になった。'; }
  const t = pick(F().pets); if (!t || S.visited.hello) return ''; S.visited.hello = 1; t.love++; addMood(4); return t.k === 'dog' ? t.n + 'が、しっぽをふって走ってきた！' : t.n + 'が、ちらっとこちらを見て、あくびをした。';
}

// ---- 家の中の家族 ----
const homeNowP = p => p.pet || p.baby || planOf({ p, off: 20 }, S.t) === 'home';
function famHere() { const m = living() && matePerson(); return (m ? [m] : []).concat(ownKids().filter(k => kidStage(k) < 4).map(kidPerson), F().kids.map(babyPerson), F().pets.filter(t => t !== tail).map(petPerson)).filter(homeNowP); }
function homeSpot() { for (let i = 0; i < 40; i++) { const x = Math.floor(Math.random() * MAP_W), y = 1 + Math.floor(Math.random() * (MAP_H - 1)); if (walkable(x, y) && !npcs.some(n => Math.hypot(n.x - x, n.y - y) < 0.9) && !(me && Math.hypot(me.x - x, me.y - y) < 0.9)) return { x, y }; } return byOut().door; }
function syncHome(jump) {
  const l = famHere(), sleep = b => b.baby && inCrib(F().kids.find(k => k.key === b.baby)); if (jump) npcs = []; npcs = npcs.filter(n => l.includes(n.p));
  l.forEach(p => { if (npcs.some(n => n.p === p) || sleep(p)) return; const s = jump ? homeSpot() : byOut().door; npcs.push(Object.assign(makeWalker(s.x, s.y, p.baby ? 0.8 : p.pet ? 2 : 1.4), { p, wait: 1 + Math.random() * 5, inside: false, dir: pick(['down', 'left', 'right']) })); });
}
function stepHome(dt) {
  const q = Math.floor(S.t / 10); if (shopMap.q !== q) { if (shopMap.q != null) syncHome(false); shopMap.q = q; }
  npcs.forEach(n => { stepWalker(n, dt); if (n.path.length) return; n.wait -= dt; if (n.wait > 0) return; n.wait = 3 + Math.random() * 9; const s = homeSpot(); walkTo(n, s.x, s.y); });
}
const famRow = () => { const l = famHere(); return l.length ? [{ label: '家族とすごす', note: l.slice(0, 3).map(p => p.name).join('・') + (l.length > 3 ? 'ほか' : ''), on: famHome }] : []; };
function famHome() { sheet('家族とすごす', 'いま、家にいる家族です。', famHere().map(p => ({ label: p.name, note: isMate(p) ? MATE_ST[F().mate.st] : p.job, on: () => talkTo({ p }) })).concat({ label: 'もどる', on: enterHome })); }
// いっしょに暮らす人と、家ですること
const mateHomeRows = p => living() && isMate(p) && inHome() ? [famDo('meal', 'いっしょにごはんを作る', '体力+14 気分+9', 45, 0, () => { if (S.food) S.food = 0; else pay(Math.min(S.money, 800)); addSta(14); addMood(9); return p.name + 'と、ごはんを作って食べた'; })] : [];
const cribBaby = () => F().kids.find(inCrib);
ACTS.h_crib = () => { const b = cribBaby(); if (b) babyCard(babyPerson(b)); };
function cribMesh(m, B, x, y) {
  const wood = [0.93, 0.86, 0.74], b = cribBaby(); [0.12, 0.8].forEach(a => [0.1, 0.8].forEach(z => B(x + a, 0, y + z, 0.07, 0.62, 0.07, wood))); [0.1, 0.8].forEach(z => { B(x + 0.12, 0.55, y + z, 0.75, 0.05, 0.05, wood); for (let i = 1; i < 5; i++) B(x + 0.14 + i * 0.14, 0.2, y + z + 0.01, 0.03, 0.36, 0.03, wood); }); [0.12, 0.82].forEach(a => B(x + a, 0.55, y + 0.12, 0.05, 0.05, 0.72, wood));
  B(x + 0.15, 0.22, y + 0.13, 0.7, 0.1, 0.7, [0.97, 0.97, 0.98]); B(x + 0.17, 0.3, y + 0.4, 0.66, 0.1, 0.42, [0.98, 0.86, 0.6]); m.ball(x + 0.5, 0.4, y + 0.3, 0.12, 0.11, 0.11, [0.97, 0.82, 0.67], 9, 6); m.ball(x + 0.5, 0.45, y + 0.25, 0.12, 0.09, 0.1, rgb(b.hair), 8, 5);
}

// ---- お金・記録・ひきつぎ ----
function familyCosts() {
  const n = F().kids.length + ownKids().filter(k => kidStage(k) < 4).length, l = F().pets; return (n ? [['子どものためのお金（' + n + '人）', n * KID_COST]] : []).concat(l.length ? [['動物のごはんと健康のお金（' + l.length + 'ひき）', l.reduce((a, t) => a + PET_KEEP[t.k], 0)]] : []);
}
const famText = () => [living() && matePerson() ? matePerson().name + 'と暮らした' : '', F().kids.length + ownKids().length ? '子ども ' + (F().kids.length + ownKids().length) + '人' : '', F().pets.length ? F().pets.map(t => t.n).join('・') : ''].filter(Boolean).join('、');
// バトンをわたすとき：動物は、家をゆずるか、わが子がつぐと、いっしょに行く。まだ小さい子は、町の学校に入る
function passFam(old, heir, e, give) {
  const f = newFam(), o = old.fam, mine = heir.p.own === old.gen; f.no = o.no; f.wed = o.wed; if (give || mine) f.pets = o.pets; if (mine) f.from = { key: 'elder' + e.gen, name: e.name };
  if (o.away) f.away = { key: o.away.key, back: Math.max(2, o.away.back - old.day + 1) };
  o.kids.forEach(b => old.kids.l.push({ n: b.n, key: b.key, c: b.c, hair: b.hair, home: e.at, at: old.cal0 + old.day, les: 0, st: 0, own: old.gen })); old.kids.l.forEach(k => { if (k.own === old.gen) k.home = e.at; }); return f;
}
