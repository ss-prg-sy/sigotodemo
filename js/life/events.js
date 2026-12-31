// 人生の出来事：半年に1回くらい、朝に起きる。実家・友だち・思いがけない日
// 大事なもの（big）は、スキップの途中でも止まって聞く。小さいものは、スキップ中だけ auto の答えで進んで、日記に残る
// o = 答え [{ l 文, r その後, y お金, m 気分, s 体力, e 経験, f 仲良し度, min 時間（休みの日だけ）, leave 有休, food, ok えらべるか, do }]
const hv = (v, c) => typeof v === 'function' ? v(c) : v;
const palsFor = min => PEOPLE.filter(p => adult(p) && !isMate(p) && (S.friends[fkey(p)] || 0) >= min && !(F().away && F().away.key === fkey(p)));
const needed = p => Object.values(REQS).some(r => r.who === p.name);
const folksOf = () => F().from ? { name: F().from.name, home: F().from.name + 'の家', near: 1 } : { name: '親', home: '実家', near: F().near };
const LIFE = [
  // ---- 実家と親 ----
  { id: 'box', ok: c => !c.fo.near, t: 'ふるさとから、荷物がとどいた', x: 'お米と、みかんと、新聞紙にくるまれた漬けもの。\n「体に気をつけて。野菜も食べること」と、手紙が入っていた。', auto: 1, log: '実家から荷物がとどいた', food: 1,
    o: [{ l: '電話して、お礼を言う', m: 14, r: '「ちゃんと食べてるなら、それでいいの」と笑っていた。' }, { l: '手紙を書いて送る', m: 11, y: -120, r: '何を書くか、少し迷った。迷った時間も、わるくなかった。' }, { l: 'みかんを、近所にもくばる', m: 9, r: '町のあちこちで、みかんの皮のにおいがした。', do: () => { S.town += 5; } }] },
  { id: 'visit', off: 1, ok: c => !F().care, t: c => c.fo.near ? c.fo.home + 'から、「ごはんを食べにおいで」' : '「たまには、帰っておいで」', x: c => c.fo.near ? '今日は休み。なつかしい家の、いつものカレー。' : '今日は休み。電車に乗れば、夕方には帰ってこられる。', auto: 2, log: c => c.fo.home + 'の話をした',
    o: [{ l: c => c.fo.near ? '食べにいく' : '日帰りで帰る', y: c => c.fo.near ? 0 : -12000, min: c => c.fo.near ? 150 : 420, m: 28, s: 14, r: 'なにも変わっていない部屋で、少しだけ昼寝をした。' }, { l: 'おかしを送る', y: -3000, m: 10, r: '「気をつかわなくていいのに」と、うれしそうな声。' }, { l: 'また今度にする', m: 3, r: '「いつでもいいよ。元気でいてね」' }] },
  { id: 'care', big: 1, ok: () => S.day > 504 && !F().care && !F().near, t: c => c.fo.home + 'から、電話', x: c => c.fo.name + 'が、階段で足をひねったそう。しばらく、買い物や家のことに手助けがいる。\n\n「無理しなくていいからね」と、電話の声は明るい。どれをえらんでも、まちがいではありません。', auto: 3, log: c => c.fo.home + 'の手助けのしかたを決めた',
    o: [{ l: '休みをとって、手伝いにいく', leave: 3, m: 12, s: -10, r: '3日間、買い物と料理と、昔話。「助かったよ」のひとことが、うれしかった。' }, { l: '家事を手伝うサービスをたのむ', y: -120000, m: 8, r: '週に2回、来てもらうことにした。「話し相手もできたよ」と、電話の声がはずんでいた。' }, { l: 'この町に、越してきてもらう', y: -80000, ok: c => !c.fo.near, m: 14, r: '町に、親が越してきました。公園で会えます。', do: () => { F().near = 1; remember('親が、この町に越してきた', 'life'); } }, { l: '毎晩、電話で話す', m: 4, r: '近所の人も、手を貸してくれているそう。毎晩の電話が、おたがいの楽しみになった。' }], after: () => { F().care = S.day; } },
  { id: 'talk', ok: () => !!F().near, t: '親が、玄関に立っていた', x: '「作りすぎたから」と、大きななべを持っている。', auto: 0, food: 1, log: '親が、煮物を持ってきてくれた', o: [{ l: 'いっしょに食べる', m: 14, s: 8, r: '味は、子どものころと同じだった。' }, { l: 'お礼に、パンをわたす', y: -500, m: 11, r: '「この町のパンは、おいしいねえ」' }] },
  // ---- 友だちの節目 ----
  { id: 'wed', gap: 250, off: 1, big: 1, pal: 6, ok: c => !F().wed.includes(fkey(c.p)) && !(F().dates[fkey(c.p)] > 0) && !exMate(fkey(c.p)), t: c => c.p.name + 'の結婚式', x: c => c.p.name + 'から、招待状がとどいていた日。よく晴れている。', auto: 1, log: c => c.p.name + 'の結婚をお祝いした',
    o: [{ l: '出席して、スピーチもする', y: -30000, min: 240, m: 28, f: 2, r: c => '声がふるえた。でも、いちばん大きな拍手をくれたのは、' + c.p.name + 'だった。' }, { l: '出席する', y: -30000, min: 240, m: 20, f: 1, r: '花びらが、空にまった。' }, { l: 'お祝いの手紙と花を送る', y: -5000, m: 10, f: 1, r: '「手紙、2人で読みました」と、写真が送られてきた。' }, { l: '心の中で、お祝いする', m: 4, r: 'しあわせになりますように。' }], after: c => { F().wed.push(fkey(c.p)); remember(c.p.name + 'の結婚を、お祝いした', 'life'); } },
  { id: 'class', off: 1, ok: () => true, t: '同窓会のおしらせ', x: 'なつかしい名前がならんだ、はがきが1枚。会は、今日の昼から。', auto: 1, log: '同窓会のはがきがとどいた',
    o: [{ l: '行ってみる', y: -6000, min: 240, m: 20, e: 10, r: 'みんな、ちがう仕事をしていた。だれの話も、おもしろかった。' }, { l: '家でゆっくりする', s: 16, m: 4, r: '昔のアルバムを、少しだけひらいた。' }] },
  { id: 'ask', pal: 3, ok: () => true, t: c => c.p.name + 'から、相談', x: c => '「ちょっと、聞いてもらってもいいですか。仕事のことで…」\n' + c.p.name + 'の声が、いつもより小さい。', auto: 0, log: c => c.p.name + 'の相談にのった',
    o: [{ l: '最後まで、だまって聞く', m: 9, f: 1, r: '「話したら、すっきりしました」' }, { l: '自分のときの話をする', e: 14, m: 5, f: 1, r: '「そうか、みんな同じなんですね」' }, { l: 'おいしいものを食べにさそう', y: -3000, m: 14, f: 1, r: '食べているうちに、いつもの笑い声がもどってきた。' }] },
  { id: 'leave', gap: 200, pal: 4, ok: c => !F().away && !needed(c.p) && !c.p.commute, t: c => c.p.name + 'が、しばらく町を出る', x: c => '「となりの県へ、2か月くらい勉強に行ってきます」\n大きな荷物を持って、駅へ向かうところ。', auto: 0, log: c => c.p.name + 'を見送った',
    o: [{ l: '駅のホームまで見送る', m: 10, f: 1, r: '電車が見えなくなるまで、手をふった。' }, { l: '手作りのおにぎりをわたす', y: -400, m: 12, f: 1, r: '「電車の中で食べます！」' }, { l: '手紙を書く約束をする', m: 9, f: 1, r: '「かならず、返事を書きますね」' }], after: c => { F().away = { key: fkey(c.p), back: S.day + 56 }; npcs = npcs.filter(n => n.p !== c.p); } },
  { id: 'anniv', ok: () => living() && S.day - F().mate.live >= 300, gap: 330, t: 'いっしょに暮らしはじめた日', x: () => 'カレンダーに、小さな丸。' + matePerson().name + 'も、おぼえていたみたい。', auto: 2, log: () => matePerson().name + 'と、記念日をすごした',
    o: [{ l: 'ごちそうを食べにいく', y: -16000, m: 28, r: '来年も、また来ようと話した。' }, { l: '花を買って帰る', y: -3000, m: 18, r: '花びんを出すと、もう1つ花束があった。同じことを考えていた。' }, { l: '家で、いつものごはん', m: 16, r: 'いつものごはんが、いちばんおいしい。' }] },
  // ---- 思いがけない日 ----
  { id: 'cold', gap: 150, ok: () => true, t: '朝から、体がだるい', x: 'のどが、少しいがいがする。', auto: 1, log: '体調がいまひとつの朝だった',
    o: [{ l: '今日は、ゆっくり休む', leave: 1, s: 26, m: 6, r: 'ふとんの中で、雨の音のような静けさを聞いていた。', ok: () => !isHoliday() && !S.biz, do: () => { S.off = 1; S.worked = true; } }, { l: 'あたたかくして、いつもどおり', s: -9, r: 'マフラーを1枚ふやした。昼には、少し楽になった。' }, { l: 'しょうが湯を作る', y: -300, s: -3, m: 3, r: 'ゆずの皮も、少し入れた。' }] },
  { id: 'fridge', gap: 600, ok: () => S.day > 60, t: '冷蔵庫が、動かない', x: '朝、中のものが、ぬるくなっていた。', auto: 1, log: '冷蔵庫がこわれた',
    o: [{ l: '新しいのを買う', y: -90000, m: 10, r: '音がしずかで、びっくりした。' }, { l: '修理をたのむ', y: -18000, m: 2, r: '「まだまだ使えますよ」と、修理の人が笑った。' }, { l: 'しばらく、なしですごす', m: -8, r: '毎日その日の分だけ買う暮らし。2週間後、ころりん堂の店長が中古を安くゆずってくれた。' }] },
  { id: 'help', off: 1, pal: 3, ok: c => !!placeDoor(c.p.work) && !['station', 'park', 'school'].includes(c.p.work), t: c => c.p.name + 'から、「今日だけ手伝って！」', x: c => '人が足りなくて、こまっているみたい。' + (byId(c.p.work) ? byId(c.p.work).name + 'で、昼すぎまで。' : ''), auto: 1, log: c => c.p.name + 'から、手伝いをたのまれた',
    o: [{ l: '手伝う', min: 240, s: -14, m: 14, f: 2, r: () => myCo().type === 'hall' ? 'お礼に、夕飯の材料をどっさりもらった。' : 'エプロン姿が、けっこう似合っていたらしい。お礼と、夕飯の材料をもらった。', do: () => { S.food = 1; if (myCo().type !== 'hall') earn(8000); } }, { l: '今日は休みたいと伝える', s: 10, r: '「そうだよね。ゆっくり休んで！」' }] },
  { id: 'key', gap: 300, ok: () => true, t: '家のかぎが、見つからない', x: 'かばんの中にも、ポケットにもない。', auto: 0, log: '家のかぎをなくしかけた',
    o: [{ l: '昨日の道を、もどってさがす', s: -7, m: 8, r: '公園のベンチの下で、きらっと光っていた。' }, { l: 'かぎ屋さんをよぶ', y: -12000, m: 1, r: '5分であいた。ついでに、新しいかぎも作ってもらった。' }, { l: '大家さんに相談する', m: 4, r: '合いかぎを貸してくれた。「わたしも、よくやるのよ」' }] },
  { id: 'parcel', ok: () => true, t: '知らない荷物がとどいた', x: '名前が、1文字だけちがう。', auto: 0, log: 'まちがいの荷物がとどいた',
    o: [{ l: '近所を1けんずつまわって、とどける', s: -5, m: 13, r: '3けん目で見つかった。お礼に、りんごを2つもらった。', do: () => { S.town += 3; } }, { l: '配達のたけさんに連絡する', m: 7, r: '「すみません！ すぐ取りに行きます！」' }] },
  { id: 'purse', gap: 250, ok: () => true, t: '道で、さいふを拾った', x: '中には、町のポイントカードがぎっしり。', auto: 0, log: '落とし物のさいふをとどけた',
    o: [{ l: '町役場にとどける', m: 12, r: '夕方、「持ち主が見つかりました」と電話がきた。' }, { l: '近くのお店にあずける', m: 8, r: '「それ、うちのお客さんのだ！」と、すぐに分かった。' }] },
  { id: 'photo', gap: 500, ok: () => S.day > 90, t: '引き出しから、古い写真', x: 'この町に来たばかりのころの、自分がいた。', auto: 0, log: '古い写真を見つけた', o: [{ l: 'かべにかざる', m: 12, r: '見るたびに、少し笑ってしまう。' }, { l: '日記にはさむ', m: 10, e: 6, r: 'あのころ書いていた目標が、いくつかかなっていた。' }] },
];
// いま起こせる出来事と、その相手
function lifePick() {
  const fo = folksOf(), off = isHoliday(), l = LIFE.map(e => { const ps = e.pal ? shuffle(palsFor(e.pal)) : [null], p = ps.find(q => (!e.off || off) && (!F().seen[e.id] || S.day - F().seen[e.id] > (e.gap || 84)) && (q || !e.pal) && e.ok({ p: q, fo })); return p === undefined ? null : [e, { p, fo }]; }).filter(Boolean);
  if (!l.length) return null; const fresh = l.filter(x => !F().seen[x[0].id]), week = l.filter(x => x[0].off); return pick(week.length && Math.random() < 0.6 ? week : fresh.length ? fresh : l);
}
const optOff = (o, c) => { const y = hv(o.y, c) || 0; return S.money + y < 0 ? 'お金がたりない' : o.leave && !S.biz && S.leave < o.leave ? '有休がたりない' : ''; };
const lifeOpts = (e, c) => e.o.filter(o => !o.ok || o.ok(c));
function lifeDo(e, o, c) {
  const y = hv(o.y, c) || 0, min = hv(o.min, c) || 0, fx = []; if (y) { pay(-y); fx.push('-' + yen(-y)); } if (o.m) { addMood(o.m); fx.push('気分' + (o.m > 0 ? '+' : '') + o.m); } if (o.s) { addSta(o.s); fx.push('体力' + (o.s > 0 ? '+' : '') + o.s); }
  if (o.e) fx.push('経験+' + addExp(o.e)); if (o.f) { const k = fkey(c.p); S.friends[k] = (S.friends[k] || 0) + o.f; fx.push('仲良し度+' + o.f); } if (o.leave && !S.biz) { S.leave -= o.leave; earn(dayPay(rankIdx()) * (o.leave === 1 ? 1 : 0)); fx.push('有休-' + o.leave + '日'); }
  if (min && !skipping && isHoliday()) S.t = Math.min(21 * 60, S.t + min); if (e.food) S.food = 1; if (o.do) o.do(c); if (e.after) e.after(c); S.log.push(hv(e.log, c)); return fx.join('　');
}
function lifeShow(e, c) {
  const time = n => n % 60 ? Math.floor(n / 60) + '時間半' : n / 60 + '時間', pic = c.p ? facePicture(c.p, S.hero) : null;
  stepCard(hv(e.t, c), hv(e.x, c), lifeOpts(e, c).map(o => { const no = optOff(o, c), y = hv(o.y, c) || 0, min = hv(o.min, c) || 0; return { label: hv(o.l, c), note: no || [y ? '-' + yen(-y) : '', o.leave ? S.biz ? '' : '有休 ' + o.leave + '日' : '', min && isHoliday() ? time(min) : ''].filter(Boolean).join('\n'), off: !!no, on: () => { const r = hv(o.r, c), t = lifeDo(e, o, c); syncPeople(true); updateHud(); stepCard(hv(o.l, c).replace(/^「|」$/g, ''), r, [{ label: 'わかった', main: 1, on: closeSheet }], t ? el('p', 'gift', t) : null); } }; }), pic);
}
// 朝のしらべ（places.js の dawn から）。返すのは { list: 日記の文, show: カード, stop: スキップを止めるか }
function lifeMorning(busy) {
  if (hunting()) return null; const f = F(), list = [], out = { list, show: null, stop: 0 }; tail = null;
  if (f.mate && (!matePerson() || !adult(matePerson()))) f.mate = null;
  if (f.away && S.day >= f.away.back) { const p = PEOPLE.find(q => fkey(q) === f.away.key); f.away = null; if (p) { S.friends[fkey(p)] = (S.friends[fkey(p)] || 0) + 1; addMood(8); list.push(p.name + 'が、町に帰ってきた。おみやげをもらった'); } }
  if (f.care && S.day === f.care + 56) { addMood(12); list.push(folksOf().name + 'が、また元気に歩けるようになった'); }
  f.kids.filter(b => babyAge(b) >= KID_HOME).forEach(b => { f.kids = f.kids.filter(x => x !== b); toSchool(b, S.gen, homeB().id); list.push(b.n + 'が、小学校に入った'); remember(b.n + 'が、小学校に入った', 'life'); out.show = () => sheet(b.n + 'が、小学生になった', '大きなランドセルが、歩いていくみたい。\n家で「勉強を見る」と、星がふえます。土日のプログラミング教室にも来ます。', [{ label: 'いってらっしゃい', main: 1, on: closeSheet }], facePicture(kidPerson(ownKids().find(k => k.key === b.key)), S.hero)); });
  if (skipping && weekIdx() === 6) ownKids().filter(k => kidStage(k) < 3).forEach(k => { k.les++; });
  if (f.wait && S.day >= f.wait) { out.show = babyCome(); out.stop = 1; list.push('家族がふえた'); return out; }
  if (!f.next) f.next = Math.max(30, S.day + 28 + Math.floor(Math.random() * 29));
  if (!out.show && !busy && !festNow() && S.day >= f.next && (isHoliday() || Math.random() < 0.35)) {
    const v = lifePick(); if (v) { const [e, c] = v; f.next = S.day + 145 + Math.floor(Math.random() * 43); f.seen[e.id] = S.day;
      if (skipping && !e.big) { const l = lifeOpts(e, c), o = optOff(e.o[e.auto], c) || !l.includes(e.o[e.auto]) ? l.slice().reverse().find(q => !optOff(q, c)) : e.o[e.auto]; if (o) { const t = lifeDo(e, o, c); list.push(hv(e.log, c) + (t ? '（' + t.replace(/　/g, '・') + '）' : '')); } }
      else { out.show = () => lifeShow(e, c); out.stop = 1; if (skipping) list.push(hv(e.t, c)); } } }
  if (list.length && !skipping) S.log.push(...list); return list.length || out.show ? out : null;
}
