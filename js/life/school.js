// 小学校：土日のプログラミング教室。教えた子は少しずつ大きくなって、就活生（つぎの主人公の候補）や、会社の後輩になる
// S.kids = { l: [{ n: 名前, key, c, hair, home, at: 小学校に入った日（町の暦）, les: あつめた星, st: 知らせずみの段階, co: 就職した会社 }], pc: パソコン室, next: つぎに来る子の番号 }
const KID_GROW = [672, 1008, 1344, 1680], KID_STEP = ['小学生', '中学生', '高校生', '就活中の学生', '社会人'];       // 小学校は2年、そのあとは1年ごと
const KID_FIRST = [['そうた', 560], ['りょう', 336], ['ひな', 112]], PC_COST = 3e6, CLASS_PAY = 5000;
const KID_NAMES = ['めい', 'けんた', 'こはる', 'ゆうま', 'さくら', 'つむぎ', 'いぶき', 'ゆい', 'そうま', 'ひより', 'かんた', 'ふみか'], KID_LOOK = [['#d0607a', '#4a3026'], ['#4f7fc0', '#2b2623'], ['#e0a83a', '#6b4028'], ['#5c9a6a', '#33272a'], ['#9a6bb0', '#5a3524'], ['#d9703a', '#2f2622']];
const KID_LINES = [
  ['きょう、学校でねこが動いたんだよ！', 'まちがいさがし、とくいになった！', 'つぎの教室、いつ？'],
  ['部活のあとに、ゲームを作ってます。', '小学校の教室、なつかしいな。', '数学って、プログラムで使うんですね。'],
  ['文化祭の受付アプリを作ることになって。', 'はじめて人に使ってもらえました。', '進路、IT系にしようかなって。'],
  ['先生の教室がきっかけで、いろんな会社を受けてます。', 'ES、名前のところだけ書けました。', '面接で、あの教室の話をしようと思って。'],
  ['先生に教わったこと、いまも役に立ってます。', '名刺、いちばんに先生へ渡したかったんです。', 'こんどは、ぼくたちが教える番ですね。'],
];
const kidStage = k => { const n = townDay() - k.at; let s = 0; while (s < 4 && n >= KID_GROW[s]) s++; return s; };
const kidSkill = k => Math.min(20, Math.round(k.les / 2)), kidExp = k => Math.min(300, k.les * 6);
const kidOf = p => S.kids.l.find(k => k.key === fkey(p)), kidHere = () => S.kids.l.filter(k => !S.gone.includes(k.key));
const kidBody = {};
// 段階ごとの、町の人としての姿
function kidPerson(k) {
  const s = kidStage(k), mine = k.own && k.own === S.gen, id = k.key + s + (k.own ? mine ? 'o' : k.home : ''); if (kidBody[id]) return kidBody[id];
  if (k.own) return kidBody[id] = Object.assign({ key: k.key, own: k.own, name: k.n, job: KID_STEP[s] + (mine ? '（わが子）' : '（町で育った子）'), home: k.home, work: !s ? 'school' : s === 3 ? 'library' : 'station', fun: s === 3 ? 'cafe' : 'park', c: k.c, hair: k.hair, lines: OWN_LINES[s] }, s ? { kid: 1 } : { small: 1 }, s && s !== 3 ? { commute: 1 } : {});
  const old = !s && PEOPLE.find(p => p.name === k.key); if (old) return kidBody[id] = old;
  return kidBody[id] = Object.assign({ key: k.key, name: k.n + (s > 2 ? 'さん' : ''), job: s === 3 ? '大学生・就活中（教え子）' : s === 4 ? '社会人1年目（教え子）' : KID_STEP[s] + (s ? '（教え子）' : ''), home: k.home, work: !s ? 'school' : s === 3 ? 'library' : 'station', fun: s === 3 ? 'cafe' : 'park', c: k.c, hair: k.hair, lines: KID_LINES[s] }, s ? { kid: 1 } : { small: 1 }, s && s !== 3 ? { commute: 1 } : {});
}
// 町にいる教え子。社会人になった子は、新しい3人だけが町に残る
function kidFolk() { const l = kidHere(), up = l.filter(k => kidStage(k) === 4).slice(0, -3); return l.filter(k => !up.includes(k)).map(kidPerson); }
const isPupil = p => S.kids.l.some(k => k.key === p.name);
function addKid(n, key, c, hair, home, at) { S.kids.l.push({ n, key, c, hair, home, at, les: 0, st: 0 }); }
function newKid(home) { const i = S.kids.next++, n = KID_NAMES[i % 12]; addKid(n, n + (i < 12 ? '' : ':' + i), ...KID_LOOK[i % 6], home, townDay()); return n; }
function openClass() {
  if (S.kids.l.some(k => !k.own)) return;
  KID_FIRST.forEach(([n, d]) => { const p = PEOPLE.find(x => x.name === n); addKid(n, n, p.c, p.hair, p.home, townDay() - d); });
  remember('小学校で、プログラミング教室をはじめた', 'life');
}
// 職場の後輩：同じ会社に入った教え子が、2人まで席につく
function withKids(team, id) {
  if (!S || !S.kids.l.length) return team;
  const ks = kidHere().filter(k => k.co === id && kidStage(k) === 4).slice(-2), at = [12, 1, 2].filter(i => team[i].here); if (!ks.length || !at.length) return team;
  const out = team.slice(); ks.slice(0, at.length).forEach((k, i) => { out[at[i]] = Object.assign({}, team[at[i]], { p: kidPerson(k) }); }); return out;
}
// つぎの主人公の候補：就活中の教え子
const kidHeirs = () => kidHere().filter(k => kidStage(k) === 3).map(k => ({ p: kidPerson(k), f: S.friends[k.key] || 0, hunt: 1, kid: kidSkill(k) }));

// わが子の節目。就職先は、自分でえらんでくる
function ownGrow(k, s, list, cards) {
  if (s < 3) { list.push(k.n + 'が、' + KID_STEP[s] + 'になった'); return; }
  if (s === 3) { cards.push([k, k.n + 'が、就活をはじめた', '「自分の道は、自分でさがしてみる」\n\nバトンをわたすとき、つぎの主人公にえらべます。家で見た勉強の分、' + (kidSkill(k) ? '実力が+' + kidSkill(k) + 'の状態から始まります。' : 'やる気は十分です。')]); }
  if (s === 4) { const l = COMPANIES.slice(0, BASE_CO).filter(c => c.id !== S.company), c = pick(l); k.co = COMPANIES.indexOf(c); cards.push([k, k.n + 'が、社会人になった', '「' + c.name + '」に入社しました。\n\n「行ってきます！」の声が、いつもより少し大人っぽい。']); }
  const t = k.n + (s === 3 ? 'が、就活をはじめた' : 'が、「' + COMPANIES[k.co].name + '」に入社した'); list.push(t); remember(t, 'life');
}
// 朝：大きくなった子がいたら知らせる
function kidMorning() {
  const list = [], cards = [];
  kidHere().forEach(k => {
    const s = kidStage(k); if (s === k.st) return; k.st = s;
    if (k.own && k.own !== S.gen) { if (s === 4) k.co = MY_FIRST; return; }
    if (k.own) return ownGrow(k, s, list, cards);
    if (s === 1) { const n = newKid(k.home); list.push(k.n + 'が中学生になった。小学校には、' + n + 'が入ってきた'); }
    if (s === 2) list.push(k.n + 'が高校生になった');
    if (s === 3) { const t = '教え子の' + k.n + 'が、就活をはじめた'; list.push(t); remember(t, 'life'); cards.push([k, k.n + 'が、就活をはじめた', '「先生の教室がきっかけで、やりたいことが見つかりました」\n\nバトンをわたすとき、つぎの主人公にえらべます。\n教室でおぼえた分、' + (kidSkill(k) ? '実力が+' + kidSkill(k) + 'の状態から始まります。' : 'やる気は十分です。')]); }
    if (s === 4) {
      k.co = S.company === -1 || !hunting() ? S.company : MY_FIRST; const c = COMPANIES[k.co], t = '教え子の' + k.n + 'が、「' + c.name + '」に入社した'; list.push(t); remember(t, 'life');
      cards.push([k, k.n + 'が、社会人になった', '「' + c.name + '」に入社しました。\n' + (hunting() ? '一足先に、社会人の世界へ。' : c.id === -1 && !S.biz.n ? '社員をやとうと、席について働きはじめます。' : '同じ会社の後輩です。会社で会えます。') + '\n\n「名刺、いちばんに先生へ渡したかったんです」']);
    }
  });
  if (!list.length) return null;
  const now = townFolk(); npcs = npcs.filter(n => !n.p || !(n.p.kid || n.p.small) || now.includes(n.p)); S.log.push(...list);
  const one = i => { const [k, t, x] = cards[i]; sheet(t, x, [{ label: i < cards.length - 1 ? 'つぎへ' : 'うれしいな', main: 1, on: () => i < cards.length - 1 ? one(i + 1) : closeSheet() }], facePicture(kidPerson(k), S.hero)); };
  return { list, show: cards.length ? () => one(0) : null };
}

// ---- 学校の中 ----
const kidTime = () => isWeekend() ? S.t >= 540 && S.t < 1000 : S.t < 900;
const TEACHER = { mob: 1, name: '先生', job: 'みなと小学校の先生', c: '#6f8f7a', hair: '#3a2c28', lines: ['こんにちは。ゆっくり見ていってください。'] };
const CLASSMATES = ['#e0a83a', '#5b8fc0', '#d0607a', '#6aa06a', '#9a7ac0', '#d9804a'].map((c, i) => ({ mob: 1, small: 1, name: '小学生', job: 'みなと小学校の子', c, hair: ['#2b2623', '#5a3524', '#3a2c28', '#6b4028'][i % 4], lines: [''] }));
const schoolFolk = () => shopF ? [] : townFolk().filter(p => p.work === 'school' && (p.small ? kidTime() : true)).sort((a, b) => !!a.small - !!b.small);
ROOMS.kids = { w: 11, h: 9, rug: WOOD, wall: '#f5efdc', verb: '先生と話す', out: '学校を出る', hello: '「こんにちは！」と、元気な声。', black: 'プログラミング教室は、土日の10時から', pc: 1, say: ['きょうの給食、カレーだった！', 'ねこって、プログラムで動くの？', 'さか上がり、できるようになったよ。', '大人も、学校に来るんだね。'], n: 7, till: [4, 2, 3], at: [5, 3], clerk: [5, 1, 'down'], put: [1, 3, 7, 9].flatMap(x => [4, 6].map(y => ['desk', x, y])), pic: [['black', 2.5, 0.7, 6, 1.3]] };
ROOM_OF.school = 'kids'; UP_ROOM.kids = [['same', '上級生の教室'], ['seat', '図書コーナー']];

function classOff() { return !isWeekend() ? '土日の10:00から' : S.visited.class ? '今日はもう教えた' : S.t < 600 ? '10:00から' : S.t > 900 ? '15:00まで' : S.sta < 12 ? '体力が足りない' : ''; }
function schoolHome() {
  const b = byId('school'), no = classOff(), see = S.visited.classSee ? '今日はもう見た' : isWeekend() ? '平日の15:00まで' : S.t > 870 ? '今日の授業はおわった' : '', K = S.kids;
  const opts = [{ label: 'プログラミングを教える', note: (no || 'お礼 ' + yen(CLASS_PAY) + '・' + (hunting() ? '基礎力アップ' : '経験アップ')) + '\n90分 体力-12', main: !no, off: !!no, on: teachStart },
    { label: '授業を見学する', note: (see || '気分+8') + '\n30分', off: !!see, on: () => { S.visited.classSee = 1; S.t += 30; addMood(8); S.log.push('小学校の授業を見学した'); updateHud(); toast('みんな、いっせいに手をあげた。気分+8'); schoolHome(); } },
    { label: '教え子の名簿', note: K.l.length ? kidHere().length + '人' : '教えると、のる', off: !K.l.length, on: kidList }];
  if (!hunting()) opts.push({ label: 'パソコン室を作る', note: K.pc ? 'ある（教室の星 +1）' : bigYen(PC_COST) + '\n子どもたちの星 +1', off: !!K.pc || S.money < PC_COST, on: () => sure('パソコン室を作る？', '小学校に ' + bigYen(PC_COST) + ' を寄付して、つくえに1台ずつパソコンを置きます。\n教室をひらくたびに、子どもたちの星が1つ多くなります。', '寄付する', () => { pay(PC_COST); K.pc = 1; addMood(20); S.log.push('小学校にパソコン室ができた'); remember('小学校に、パソコン室をおくった', 'town'); const up = growTown(60); if (shopIn) buildArt(); updateHud(); if (up) showTownUp(up); else { toast('子どもたちが、とびはねてよろこんだ！ 気分+20'); schoolHome(); } }) });
  if (canGive() && upOf(b) < UP_MAX) opts.push({ label: 'この建物を大きくする', note: growNote(b).split('\n').pop(), on: () => growCard(b) });
  sheet('みなと小学校', '「子どもたちに、パソコンのお仕事の話をしてくれませんか？」\n教えた子は、中学生、高校生と大きくなって、いつか就活生や、会社の後輩になります。', opts.concat({ label: shopIn ? '学校を出る' : 'とじる', on: shopIn ? leaveShop : closeSheet })); if (shopIn) setFree();
}
ACTS.school = schoolHome; byId('school').open = [8, 18]; byId('school').verb = '学校に入る';
function kidList() {
  const l = kidHere().slice().reverse();
  sheet('教え子の名簿', '小学校に2年。そのあとは1年ごとに、中学生、高校生、就活生、社会人になります。教室に来るのは、小学生のあいだです。', l.map(k => { const s = kidStage(k), left = s < 4 ? KID_GROW[s] - (townDay() - k.at) : 0; return { label: k.n + '\n' + KID_STEP[s], note: '星 ' + k.les + '\n' + (s < 4 ? KID_STEP[s + 1].replace('就活中の学生', '就活生') + 'まで ' + spanText(left) : COMPANIES[k.co] ? COMPANIES[k.co].name : ''), on: () => kidCard(k) }; }).concat({ label: 'もどる', main: 1, on: schoolHome }));
}
function kidCard(k) {
  const s = kidStage(k), body = el('div'); body.append(facePicture(kidPerson(k)), listBox([['いま', KID_STEP[s]], ['教室であつめた星', String(k.les)], ['仲良し度', String(S.friends[k.key] || 0)], ['就活生で主人公になると', '実力 +' + kidSkill(k)], ['会社の後輩になると', '経験 +' + kidExp(k)]]));
  sheet(kidPerson(k).name, s === 3 ? 'いま、つぎの主人公にえらべます（キャリアノートの「バトンをわたす」から）。' : s === 4 ? '「' + (COMPANIES[k.co] || myCo()).name + '」で働いています。' : '', [{ label: '名簿にもどる', main: 1, on: kidList }], body);
}

// ---- 教室：子どもの質問に答える。2=正しくて、わかりやすい / 1=正しいけれど、むずかしい / 0=わかりやすいけれど、まちがい ----
const KID_QS = [
  ['バグって、虫がいるの？', ['プログラムのまちがいのことだよ。虫とりみたいに、見つけて直すんだ', '仕様とちがう動きを引きおこす、コードの欠陥のことだよ', 'コンピューターがつかれてくると、出てくるんだよ']],
  ['どうして、言ったとおりに動いてくれないの？', ['書いたとおりには動いてるんだ。上から1つずつ、いっしょに読んでみよう', '実行する順番と条件の分岐が、きちんと設計できていないからだね', 'きげんの悪い日もあるから、もう1回おしてみよう']],
  ['パスワード、自分の名前じゃだめ？', ['友だちに当てられたら、かぎにならないよ。長くて、自分だけがわかる言葉にしよう', '推測による攻撃に弱いから、複雑さを高める必要があるね', '名前のうしろに1をつければ、だいじょうぶだよ']],
  ['AIって、なんでも知ってるの？', ['たくさんの文から、それらしい答えを作るんだ。まちがえることもあるから、たしかめよう', '学習データの傾向から、確率の高い出力を推定しているんだよ', '人より物知りだから、宿題もまかせてだいじょうぶだよ']],
  ['インターネットって、どこにあるの？', ['世界中のコンピューターが、線や電波でつながってるんだ。海の底にも線があるよ', '自律したネットワークどうしが、相互に接続された集まりのことだね', '空の上の人工衛星に、ぜんぶ入ってるんだよ']],
  ['同じことを100回させたい時は、100回書くの？', ['「100回くり返す」って、1回書けばいいよ。くり返しは、コンピューターのとくいわざ', 'ループ構文を使って、カウンタを増やしながら反復させるんだ', 'コピーして100回はりつけるのが、プロのやり方だよ']],
  ['保存しないと、なんで消えちゃうの？', ['いま見えてるのは、つくえの上のメモ。保存すると、ひきだしにしまってくれるんだ', 'メモリは、電源が切れると内容を保持できないからだよ', 'パソコンが、いらないものだと思って片づけちゃうんだ']],
  ['ねこが、かべをすりぬけちゃう！', ['「かべにさわったら止まる」って教えてあげよう。言われてないことは、しないんだ', '衝突を判定する処理が、まだ実装されていないんだね', 'かべを、もっとあつくすれば止まるよ']],
  ['ネットの絵、ゲームに使っていい？', ['だれかが作ったものだから、使っていいか、たしかめてからにしよう', '著作権者の許諾か、利用規約の確認が必要になるね', '名前を書いておけば、どれでも使っていいよ']],
  ['どうやったら、プログラマーになれる？', ['小さくていいから、1つ作ってみよう。できたら、だれかに見せるんだ', 'まずは計算機科学の基礎を、体系的に学ぶことだね', 'タイピングがだれよりも速くなれば、なれるよ']],
  ['コピーしたら動いた！ これで完成？', ['やったね。つぎは1か所だけ変えて、どう動くか見てみよう', '中身を理解していないコードは、あとの保守で問題になるよ', '動いたものには、もうさわらないのがコツだよ']],
  ['コンピューターって、かしこいの？', ['計算はすごく速いよ。でも、何をするか決めるのは、人なんだ', '演算性能と知能は、分けて考えるべき概念だね', 'うん。だから、言うことを聞いていればまちがいないよ']],
];
const KID_SAY = [['「わかった！ でも、ほんとかな…？」', '先生が、あとでそっと言い直してくれた。わかりやすいけれど、正しくなかったみたい。'], ['「うーん、ことばが、むずかしい…」', '正しいけれど、子どもには少しむずかしかった。'], ['「そっか！ やってみる！」', '正しくて、わかりやすい。目がかがやいた。']];
const KID_WORK = ['画面のまん中で、ねこが1ぴき止まっている', 'ねこが、右に歩いていくアニメ', 'かべにぶつかると「にゃあ」と鳴くゲーム', 'ねこが池をとびこえる、3面まであるゲーム'];
function teachStart() {
  S.visited.class = 1; const first = !S.kids.l.some(k => !k.own); openClass(); S.t += 90; addSta(-12); updateHud();
  const kids = kidHere().filter(k => !kidStage(k)), qs = shuffle(KID_QS).slice(0, 3); let sum = 0;
  const ask = i => { const [q, a] = qs[i], k = kids[i % kids.length]; stepCard(k.n + 'の質問（' + (i + 1) + '/3）', '「' + q + '」', shuffle(a.map((t, n) => ({ label: '「' + t + '」', on: () => { sum += 2 - n; const [say, why] = KID_SAY[2 - n]; stepCard(k.n + 'に答えた', say + '\n\n' + why, [{ label: i < 2 ? 'つぎの質問へ' : '教室をおわる', main: 1, on: () => i < 2 ? ask(i + 1) : teachEnd(kids, Math.round(sum / 2), first) }], facePicture(kidPerson(k), S.hero)); } }))), facePicture(kidPerson(k))); };
  ask(0);
}
function teachEnd(kids, star, first) {
  const plus = star + (S.kids.pc ? 1 : 0), got = addExp(8 + star * 4); addMood(5 + star * 3); earn(CLASS_PAY); kids.forEach(k => { k.les += plus; S.friends[k.key] = (S.friends[k.key] || 0) + 1; });
  S.log.push('小学校で、プログラミングを教えた'); const up = growTown(8); updateHud();
  sheet('教室がおわった', '今日できたもの：' + KID_WORK[star] + '。\n' + (first ? '\nこの子たちは、これから大きくなっていきます。「教え子の名簿」で見られます。' : ''), [{ label: 'またね', main: 1, on: () => up ? showTownUp(up) : schoolHome() }], listBox([['教え方', '星 ' + star + ' / 3'], ['子どもたちの星', '1人 +' + plus], [hunting() ? '基礎力' : '経験', hunting() ? 'アップ' : '+' + got], ['お礼', '+' + yen(CLASS_PAY)], ['子どもたちとの仲良し度', '+1']])); passBy();
}
