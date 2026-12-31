// 仕事ぶりのアピールと昇給。社長のときは社員の話を聞いて決める。会社員のときは、自分から上司にお願いする

// ---- 社長：社員のアピールを聞く ----
// S.biz.apl = 待っている人 [{ k: 名札, i: 話の番号, s: ほんとうの働き 1〜3, ask: 希望の割合, d: 来た日 }] / pays = { 名札: { p: 上げた割合, w: 仕事が進むようになった割合 } } / met = { 名札: 前に話した日 }
const APPEALS = [
  { q: '「この前の大きな仕事、わたしが中心で進めました」', f: ['担当した作業は全体の1割ほど。中心はほかの人だった', '担当は半分ほど。予定どおりに終わらせた', '担当は7割。おくれなし、直しもほとんどなかった'] },
  { q: '「お客さまから、名前で呼ばれるようになりました」', f: ['問い合わせの返事がおそく、2回おしかりを受けている', '月に3件、ていねいな対応でお礼をもらった', 'お客さまの希望で、担当がつづいている。追加の注文も2件'] },
  { q: '「新人さんに、毎日教えています」', f: ['教えた記録は2回だけ。新人さんは別の人に聞いている', '週に3回、時間を取って教えている', '教えた2人が、もうひとりで仕事を回せるようになった'] },
  { q: '「だれよりも、おそくまで働いています」', f: ['残っている時間は長いが、終わった仕事の数は平均より少ない', '忙しい時期に、チームの分もかなり引き受けた', '自分の分を早く終えて、おくれていた2つの仕事を立てなおした'] },
  { q: '「作業のやり方を、新しくしました」', f: ['新しいやり方は、まだだれも使っていない', '自分のチームで、作業が週に2時間へった', '全部のチームが使いはじめて、まちがいが半分になった'] },
  { q: '「大きな失敗は、していないと思います」', f: ['確認もれが3回。同僚がそのたびに直していた', '失敗は小さなもの1回。すぐに自分で報告した', '失敗はなし。ほかの人の見落としも5回見つけた'] },
  { q: '「正直、目立たないかもしれませんが…」', f: ['しめきりに間にあった仕事は、半分ほど', 'たのまれた仕事を、すべて期限までに終えた', 'トラブルの前ぶれに気づき、2回とも大きくなる前に止めた'] },
];
const RAISE_CAP = 0.5, crewOf = b => b.n ? teamOf(OWN).filter(s => s.here) : [];
const groupOf = b => b.n < 60 ? 1 : Math.round(b.n * 0.04);                 // 大きな会社では、1人の話がチーム全体の昇給になる
const raiseOf = (b, key) => { const g = groupOf(b); return b.pays ? crewOf(b).reduce((a, s) => a + (b.pays[fkey(s.p)] ? b.pays[fkey(s.p)][key] : 0), 0) * g : 0; };
const raiseCost = b => raiseOf(b, 'p') * wageOf(b), avgPay = b => Math.round(wageY(b) * (1 + (b.n ? raiseOf(b, 'p') / b.n : 0)));
const crewName = (b, s) => s.p.name + (groupOf(b) > 1 ? 'のチーム（' + groupOf(b).toLocaleString('ja-JP') + '人）' : '');
const aplList = b => { const crew = crewOf(b); return (b.apl || []).map(a => Object.assign({}, a, { who: crew.find(s => fkey(s.p) === a.k) })).filter(a => a.who); };
const aplDrop = (b, a) => { b.apl = b.apl.filter(x => x.k !== a.k); };

// 月曜の朝：話したい人が来る。2週間待たせると、あきらめてしまう
function newAppeals(quiet) {
  const b = S.biz; b.apl = b.apl || []; b.met = b.met || {}; b.pays = b.pays || {};
  aplList(b).filter(a => S.day - a.d >= 14).forEach(a => { const left = noRaise(b, a); if (!quiet) b.say.push([a.who.p.name + 'の話を、聞けなかった', left ? '待っているあいだに、ほかの会社へうつっていきました。' : '「また、こんど話します」と、席にもどっていきました。']); });
  const free = shuffle(crewOf(b).filter(s => { const k = fkey(s.p), p = b.pays[k]; return !b.apl.some(a => a.k === k) && (b.met[k] == null || S.day - b.met[k] >= 56) && (!p || p.p < RAISE_CAP - 0.02); }));
  const n = (Math.random() < 0.6 ? 1 : 0) + (b.n >= 10 && Math.random() < 0.5 ? 1 : 0), come = free.slice(0, n);
  come.forEach(s => { const r = Math.random(); b.apl.push({ k: fkey(s.p), i: Math.floor(Math.random() * APPEALS.length), s: r < 0.3 ? 1 : r < 0.7 ? 2 : 3, ask: pick([0.03, 0.05, 0.08]), d: S.day }); });
  if (come.length && !quiet) b.say.push([come.map(s => s.p.name).join('と') + 'が、話したいそうです', '仕事ぶりを聞いてほしいとのこと。「経営」の「人」にある「社員のアピールを聞く」で、昇給を決められます。']);
}
function giveRaise(b, a, k) {
  const p = b.pays[a.k] || (b.pays[a.k] = { p: 0, w: 0 }), up = Math.min(RAISE_CAP - p.p, a.ask * k); p.p += up; p.w += up * [0, 0, 1.1, 1.7][a.s]; b.met[a.k] = S.day; aplDrop(b, a); syncBiz();
}
// 見送り。よく働いた人ほど、がっかりしてやめてしまうことがある
function noRaise(b, a) {
  b.met[a.k] = S.day; aplDrop(b, a); const left = b.n > 0 && Math.random() < [0, 0.03, 0.15, 0.35][a.s]; if (left) { b.n--; delete b.pays[a.k]; syncBiz(); } return left;
}
function aplHome() {
  const b = S.biz, list = aplList(b);
  sheet('社員のアピール', list.length ? '話したい社員が待っています。2週間のあいだに聞いてあげよう。' : '待っている人はいません。月曜の朝に、話したい社員が来ることがあります。', list.map((a, i) => ({ label: crewName(b, a.who), note: (a.who.p.job || '社員') + '\nあと' + Math.max(1, 14 - (S.day - a.d)) + '日', main: i === 0, on: () => aplTalk(a) })).concat({ label: '経営にもどる', main: !list.length, on: () => bizHome() }), listBox([['社員の平均年収', avgPay(b).toLocaleString('ja-JP') + '万円'], ['昇給で決めたぶん', '1日 ' + bigYen(raiseCost(b))]])); setFree('経営', bizHome);
}
function aplTalk(a) {
  const b = S.biz, x = APPEALS[a.i], g = groupOf(b), had = b.pays[a.k] ? b.pays[a.k].p : 0, now = Math.round(wageY(b) * (1 + had)), full = Math.min(a.ask, RAISE_CAP - had), busy = working() ? '仕事のあとで' : '', body = el('div');
  const to = k => '年収 ' + Math.round(wageY(b) * (1 + had + full * k)).toLocaleString('ja-JP') + '万円\n1日 +' + bigYen(wageOf(b) * full * k * g), done = (t, lead) => { updateHud(); sheet(t, lead, [{ label: aplList(b).length ? 'つぎの人の話を聞く' : '経営にもどる', main: 1, on: () => aplList(b).length ? aplHome() : bizHome() }, { label: 'とじる', on: closeSheet }]); setFree('経営', bizHome); };
  body.append(el('p', 'say', x.q), el('h3', 'part', '仕事の記録'), el('p', 'gift', x.f[a.s - 1]), listBox([['いまの年収', now.toLocaleString('ja-JP') + '万円'], ['希望', '+' + Math.round(a.ask * 100) + '%'], ['会社のお金', bigYen(b.cash)]]));
  const yes = k => () => { giveRaise(b, a, k); addMood(4); S.log.push(a.who.p.name + 'を昇給した'); done(k === 1 ? '「ありがとうございます！」' : '「もっと上をめざします」', a.s === 1 ? a.who.p.name + 'はうれしそう。でも、仕事の進み方は、あまり変わらないかもしれない。' : a.who.p.name + 'のやる気が上がって、仕事の進みが速くなった。'); };
  sheet(a.who.p.name + 'の話', '話と記録を見くらべて、昇給を決めよう。', [
    { label: '希望どおり上げる', note: busy || to(1), main: 1, off: !!busy, on: yes(1) }, { label: '半分だけ上げる', note: busy || to(0.5), off: !!busy, on: yes(0.5) },
    { label: '今回は見送る', note: busy || '理由を伝える', off: !!busy, on: () => { const left = noRaise(b, a); if (left) addMood(-6); updateHud(); done(left ? '「…そうですか」' : '「わかりました」', left ? 'しばらくして、' + a.who.p.name + 'は会社をやめていった。働きに見合う返事では、なかったのかもしれない。' : a.s === 1 ? '「まずは、結果を出してきます」と、席にもどっていった。' : '少しざんねんそう。つぎの機会には、こたえてあげたい。'); } },
    { label: 'あとで決める', on: aplHome }], body); setFree('社員のアピール', aplHome);
}
// スキップ中は、記録を見ておまかせで決める
function aplAuto(note) {
  const b = S.biz; aplList(b).forEach(a => { const n = a.who.p.name; if (a.s > 1 && b.cash > bizDayCost(b) * 10) { giveRaise(b, a, a.s === 3 ? 1 : 0.5); note(n + 'の仕事ぶりを見て、昇給した'); } else if (noRaise(b, a)) note(n + 'が、昇給を見送られて会社をやめた'); });
}

// ---- 会社員：上司に昇給をお願いする ----
// S.apl = { co, from, d: 働いた日数, s: 集めた星, rec: はじめの実績 }
const RAISE_DAYS = 40, RAISES = [[0.02, 5.5, 'ひかえめ'], [0.04, 7, 'しっかり'], [0.06, 8.5, '思いきって']];
const aplNew = d => ({ co: S.company, from: S.coDay, d: d || 0, s: 0, rec: Object.assign({}, S.rec) });
const aplNow = () => S.apl && S.apl.co === S.company && S.apl.from === S.coDay ? S.apl : (S.apl = aplNew());
function aplDay(stars) { const a = aplNow(); a.d++; a.n = (a.n || 0) + 1; a.s += stars; return a.d === RAISE_DAYS && S.sal < SAL_MAX ? '\n仕事ぶりがたまってきた。「キャリア」から、上司に昇給をお願いできる。' : ''; }
const RAISE_QS = [
  { q: '「この期間で、いちばんの成果は何ですか」', a: ['「担当した仕事で、問い合わせが月20件から8件にへりました」', '「担当した仕事を、チームで協力して期限までに出しました」', '「むずかしい仕事ばかりで、とても勉強になりました」', '「毎日休まず、だれよりも長く席にいました」'], why: '何がどう変わったかを数字で言えると、上司もその上に説明しやすい。' },
  { q: '「なぜ、いま昇給をお願いしたいのですか」', a: ['「任される仕事の広さが、いまの等級の内容をこえてきたからです」', '「成果が出たので、つぎの目標といっしょに相談したいからです」', '「同期のほうが、年収が高いと聞いたからです」', '「家賃が上がって、生活が少しきびしいからです」'], why: '会社が払う理由になるのは、仕事の中身。ほかの人とのくらべっこや生活の事情は、理由になりにくい。' },
  { q: '「うまくいかなかったことも、ありましたよね」', a: ['「確認がおくれた件ですね。いまは初日に確認の時間を取っています」', '「はい。同じことがないように、気をつけています」', '「あれは、急な変更が入ったのが原因でした」', '「とくに思いあたりません。順調でした」'], why: '失敗をみとめて、変えたやり方まで話せると、信頼につながる。' },
  { q: '「昇給したら、つぎは何をしてくれますか」', a: ['「いまの仕事を後輩2人に引きつぎ、わたしは新しい担当を1つ受け持ちます」', '「チームのために、いまの仕事の質をもっと高めます」', '「いままでどおり、しっかりがんばります」', '「上がった金額を見てから、考えたいです」'], why: 'だれと、何を、どこまで。具体的な約束があると、期待が形になる。' },
  { q: '「今期は予算がきびしくてね」', a: ['「では、どこまでできれば次に上がるか、基準を決めさせてください」', '「わかりました。半年後に、もう一度相談させてください」', '「わかりました。だいじょうぶです」', '「それなら、仕事の量をへらしてください」'], why: 'ことわられても、つぎの条件を決めておくと、話が前に進む。' },
];
function raiseFacts() { const a = aplNow(), avg = a.n ? a.s / a.n : 0, r = k => Math.max(0, S.rec[k] - (a.rec[k] || 0)); return { d: a.d, avg, rel: r('rel'), clean: r('clean'), saved: r('saved') }; }
const raiseWait = () => S.sal >= SAL_MAX ? 'もう上限まで上がった' : S.ch.plan ? '転職が決まっている' : aplNow().d < RAISE_DAYS ? '働いた日 ' + aplNow().d + '/' + RAISE_DAYS : isHoliday() ? '仕事の日に' : !S.worked || working() ? '今日の仕事のあとで' : '';
function raiseHome() {
  const f = raiseFacts(), wait = raiseWait(), y = s => yearPay(myCo(), S.role, s).toLocaleString('ja-JP') + '万円';
  sheet('昇給をお願いする', '上司に、これまでの仕事ぶりをアピールします。集めた星と実績、そして話し方で決まります。', RAISES.map(([p, , t], i) => ({ label: t + '（+' + Math.round(p * 100) + '%）', note: wait || y(S.sal) + ' → ' + y(Math.min(SAL_MAX, S.sal * (1 + p))), main: i === 0 && !wait, off: !!wait, on: () => raiseTalk(i) })).concat({ label: 'キャリアノートにもどる', main: !!wait, on: careerNote }),
    listBox([['いまの年収', y(S.sal)], ['働いた日', f.d + '日（' + RAISE_DAYS + '日でお願いできる）'], ['できばえ', f.avg ? '1日に星 ' + f.avg.toFixed(1) + 'こ' : '—'], [wordOf().rel, f.rel + '件（' + wordOf().fire + 'なし ' + f.clean + '件）'], ['おさめた' + wordOf().fire, f.saved + '回']])); setFree('キャリアノート', careerNote);
}
function raiseTalk(i) {
  const boss = teamOf(myCo())[3].p, [p, need] = RAISES[i], f = raiseFacts();
  playQuiz('昇給の面談', boss.name + 'が、評価の表をひらいた。', shuffle(RAISE_QS).slice(0, 3), 40, pts => {
    const score = f.avg / 9 * 6 + Math.min(2, f.clean * 0.5 + f.saved * 0.5) + pts, was = yearPay(myCo(), S.role, S.sal), got = score >= need ? p : score >= need - 1.2 ? p / 2 : 0;
    S.t += 30; addSta(-5); S.sal = Math.max(S.sal, Math.min(SAL_MAX, Math.round(S.sal * (1 + got) * 1000) / 1000)); S.apl = aplNew(got ? 0 : RAISE_DAYS / 2); addMood(got ? 14 : -5); S.log.push(got ? '昇給が決まった！' : '昇給は見送りだった'); updateHud();
    sheet(got === p ? '「よくがんばってくれたね」' : got ? '「半分までなら、通せそうだ」' : '「今回は、見送らせてほしい」', got ? '昇給が決まりました！' : (f.avg < 5.5 ? '仕事で星をもっと集めると、話が通りやすくなります。' : '話し方か、希望の大きさを見なおしてみよう。') + '\n20日働くと、またお願いできます。', [{ label: 'ありがとうございました', main: 1, on: closeSheet }], got ? listBox([['年収', was.toLocaleString('ja-JP') + '万円 → ' + yearPay(myCo(), S.role, S.sal).toLocaleString('ja-JP') + '万円']]) : starsBox(Math.floor(pts)));
  }, () => callView(myCo(), boss, '上司'));
}
