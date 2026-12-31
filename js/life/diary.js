// スキップのあいだに起きる、小さな出来事（すべて自作）。{n}=相手の名前
// w=いつ（work 仕事の日 / off 休みの日 / hunt 就活中 / any いつでも）、who=相手（team 同僚 / town 町の人 / 名前）、m 気分・s 体力・e 経験・y お金・h 就活の力
const EVENTS = [
  { w: 'work', who: 'team', t: '{n}さんに教わった小ワザで、作業がずいぶん速くなった', e: 25 },
  { w: 'work', who: 'team', t: '{n}さんとお昼へ。仕事と関係ない話で盛り上がった', m: 8, y: -900 },
  { w: 'work', who: 'team', t: '{n}さんのミスにいち早く気づいて、いっしょに直した', e: 20, m: 4 },
  { w: 'work', who: 'team', t: '{n}さんに「助かりました」と言われた', m: 9 },
  { w: 'work', who: 'team', t: '{n}さんの送別会。花束をわたす係になった', m: 4, y: -3500 },
  { w: 'work', it: 1, t: '原因のわからない不具合。3時間さがして、全角の空白がひとつ見つかった', e: 22, m: -4 },
  { w: 'work', t: '会議が5本つづいた日。自分の仕事は夕方からだった', s: -10, m: -5 },
  { w: 'work', it: 1, t: 'お客さまから「使いやすくなった」とお礼のメールが届いた', m: 12, e: 10 },
  { w: 'work', it: 1, t: '仕様が急に変わった。先週つくった画面は、おくらいりに…', m: -9, e: 12 },
  { w: 'work', t: '社内の勉強会で、5分だけ発表した。声がふるえた', e: 28 },
  { w: 'work', t: '手順書を書きなおしたら、質問が半分にへった', e: 18, m: 5 },
  { w: 'work', t: '電車が止まって、駅で40分まった。証明書をもらった', s: -6, m: -3 },
  { w: 'work', it: 1, t: '朝から会社のネットワークが落ちて、午前は大そうじになった', m: 3 },
  { w: 'work', it: 1, t: '本番の作業がぶじに終わった。みんなで小さく拍手', e: 20, m: 8 },
  { w: 'work', t: '見積もりより早く終わって、定時ぴったりに帰れた', m: 9, s: 6 },
  { w: 'work', tr: 'food', t: 'お皿を5まい重ねて運べるようになった', e: 20, m: 6 },
  { w: 'work', tr: 'food', t: '急な雨で、お客さんがどっと来た。みんなでお皿を洗いつづけた', s: -9, e: 20 },
  { w: 'work', tr: 'food', t: 'お客さんから「また来るね」と手をふられた', m: 12, e: 10 },
  { w: 'work', tr: 'food', t: '新しいソースをこがした。なべをみがいて、午後が終わった', m: -7, e: 12 },
  { w: 'work', tr: 'food', t: '市場で、おまけの大根を3本もらった', m: 8 },
  { w: 'work', tr: 'build', t: '自分の測った柱が、1ミリもずれずに立った', e: 24, m: 9 },
  { w: 'work', tr: 'build', t: '朝から雨。工事は休みで、みんなで道具をみがいた', m: 4, s: 5 },
  { w: 'work', tr: 'build', t: '近所の子どもたちが、クレーンに手をふってくれた', m: 11, e: 8 },
  { w: 'work', tr: 'build', t: '図面が急に変わった。先週はった線を、ぜんぶ引きなおした', m: -9, e: 12 },
  { w: 'work', tr: 'build', t: '建て主さんの家族が見に来て、「ここが、わたしの部屋！」とはしゃいでいた', m: 12, e: 10 },
  { w: 'work', tr: 'bank', t: '閉店のあと、数字が1回でぴったり合った。みんなで小さくガッツポーズ', e: 20, m: 9 },
  { w: 'work', tr: 'bank', t: '10円が合わない。つくえの下から出てきたのは、1時間後だった', s: -8, m: -4, e: 10 },
  { w: 'work', tr: 'bank', t: '相談にのったお店が、今日オープンした。花をとどけに行った', m: 12, e: 12 },
  { w: 'work', tr: 'bank', t: '貯金箱をかかえた子が、窓口に来た。いっしょに1まいずつ数えた', m: 11 },
  { w: 'work', tr: 'hall', t: '「この前は、ありがとうね」と、窓口に寄ってくれた人がいた', m: 12, e: 8 },
  { w: 'work', tr: 'hall', t: '電話がなりっぱなし。お昼を食べたのは、3時だった', s: -9, e: 14 },
  { w: 'work', tr: 'hall', t: '自分の書いたお知らせが、町のあちこちにはってあった', m: 10, e: 14 },
  { w: 'work', tr: 'hall', t: '道の見回りで、カルガモの親子に会った。車に待ってもらった', m: 11 },
  { w: 'off', who: 'town', t: '{n}とばったり会って、立ち話が1時間', m: 8 },
  { w: 'off', who: 'town', t: '{n}に、おいしいお店を教えてもらった', m: 9, y: -1200 },
  { w: 'off', who: 'げんさん', t: 'げんさんと池で釣り。ボウズだったけど、空がきれいだった', m: 10 },
  { w: 'off', who: 'そうた', t: 'そうたに「ゲームの作り方」を聞かれて、いっしょに絵をかいた', m: 10, e: 6 },
  { w: 'off', who: 'マスター', t: '喫茶こもれびで、マスターが新しいブレンドをごちそうしてくれた', m: 10 },
  { w: 'off', t: '昼まで寝た。なんてぜいたくな日', s: 16, m: 4 },
  { w: 'off', t: '川ぞいをさんぽ。橋の上から、魚のむれが見えた', m: 9 },
  { w: 'off', t: '部屋の模様がえ。ベッドの下から500円が出てきた', m: 6, y: 500 },
  { w: 'off', t: 'カレーを大なべで作った。3日つづけてカレーになった', m: 7, s: 6 },
  { w: 'off', t: '買ったまま読んでいなかった技術書を、やっと1冊読みおえた', e: 24 },
  { w: 'off', t: 'たまった洗たくと部屋のかたづけで、休みが終わった', m: -2 },
  { w: 'hunt', t: '自己分析のノートが、1冊うまった', h: 'self', m: 5 },
  { w: 'hunt', t: '友だちと、おたがいの長所を10こずつ言いあった', h: 'self', m: 8 },
  { w: 'hunt', t: '基本の用語が、すらすら言えるようになってきた', h: 'study' },
  { w: 'hunt', t: '小さなプログラムが、はじめて自分の力で動いた！', h: 'study', m: 10 },
  { w: 'hunt', t: '鏡の前で自己紹介の練習。自分の早口に気づいた', h: 'talk' },
  { w: 'hunt', t: '友だちが先に内定をもらった。うれしいけど、少しあせる', m: -6 },
  { w: 'hunt', who: 'town', t: '{n}が「だいじょうぶ、見てる人は見てるよ」と言ってくれた', m: 10 },
  { w: 'hunt', t: '証明写真をとりなおした。前よりいい顔', m: 4, y: -900 },
  { w: 'any', t: 'ミケが玄関までついてきた', m: 7 },
  { w: 'any', t: '夕立のあと、町の上に大きな虹が出た', m: 8 },
  { w: 'any', t: '少しかぜぎみ。あたたかくして早くねた', s: -8 },
  { w: 'any', t: '町内のくじ引きで、お米が当たった', m: 9, y: 1500 },
  { w: 'any', t: 'かさをどこかに置き忘れてしまった', m: -4, y: -600 },
  { w: 'any', who: 'town', t: '{n}から、野菜のおすそわけをもらった', m: 7 },
];
// 今日おきること（なければ null）。同じ出来事は、ひととおり出るまでくり返さない
function dayEvent(used, rate) {
  const w = hunting() ? 'hunt' : isHoliday() ? 'off' : 'work'; if (Math.random() > rate) return null;
  const town = PEOPLE.filter(p => !p.cat && (p.lv || 1) <= townLv() && !S.gone.includes(p.name) && !p.commute), here = n => town.some(p => p.name === n);
  const ok = EVENTS.filter(e => (e.w === w || e.w === 'any') && (e.w !== 'work' || !(e.it && craftOf()) && (!e.tr || e.tr === myCo().type)) && (!e.who || e.who === 'team' ? hereNow().length > 0 : e.who === 'town' ? true : here(e.who)) && (!e.y || S.money + e.y >= 0));
  let pool = ok.filter(e => !used.has(e)); if (!pool.length) { ok.forEach(e => used.delete(e)); pool = ok; } if (!pool.length) return null;
  const e = pick(pool), p = e.who === 'team' ? pick(hereNow()).p : e.who === 'town' ? pick(town) : e.who && town.find(x => x.name === e.who); used.add(e);
  if (p) { const f = (S.friends[fkey(p)] || 0) + 1; if (![3, 6, 10].includes(f)) S.friends[fkey(p)] = f; }       // 節目のプレゼントは、会って話したときのお楽しみ
  const fx = []; if (e.m) { addMood(e.m); fx.push('気分' + (e.m > 0 ? '+' : '') + e.m); } if (e.s) { addSta(e.s); fx.push('体力' + (e.s > 0 ? '+' : '') + e.s); }
  if (e.e) fx.push('経験+' + addExp(e.e)); if (e.h) fx.push(gain(e.h, 5).split('。')[0]);
  if (e.y) { if (e.y > 0) earn(e.y); else pay(-e.y); fx.push((e.y > 0 ? '+' : '-') + yen(Math.abs(e.y))); }
  return e.t.replace('{n}さん', p ? p.name.replace(/さん$/, '') + (/(部長|PL|店長|現場監督)$/.test(p.name) ? '' : 'さん') : '').replace('{n}', p ? p.name : '') + (fx.length ? '（' + fx.join('・') + '）' : '');
}
// 日記の形にする。2週間より長いときは、週ごとに分ける
function diaryBody(list, from, days) {
  const body = el('div'); body.append(el('h3', 'part', 'あいだの出来事')); if (!list.length) { body.append(el('p', 'say', '何ごともない、おだやかな日々でした。')); return body; }
  let box = null, was = -1;
  list.forEach(x => {
    const w = days > 14 ? Math.floor((x.d - from) / 7) : 0; if (w !== was) { was = w; if (days > 14) body.append(el('p', 'week', (w + 1) + '週目')); box = el('div', 'diary'); body.append(box); }
    const r = el('div', x.big ? 'big' : ''); r.append(el('small', '', dayText(x.d) + '（' + WEEK[(x.d - 1) % 7] + '）'), el('span', '', x.t)); box.append(r);
  });
  return body;
}
