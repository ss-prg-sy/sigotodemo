// 町の依頼：町の人の困りごとを、会社の仕事として引き受ける。聞き取り→作るものを決める→段取り→テストのあと、つぎの朝から町が変わる
// S.req = { offer: 話を聞いてほしい所, on: { id, step: 0〜3, stars, opts: 案の数, plan, live: 動きだす日 }, done: { 場所: { p: 作ったもの, q: できばえ0〜2, day, gen, soon: 不具合が出る日 } }, bug: 不具合が出ている所, next: つぎの相談が来る日, said }
const newReq = () => ({ offer: null, on: null, done: {}, bug: null, next: 4, said: 0 });
const REQS = {
  bakery: { who: 'こむぎさん', want: '朝の行列をなんとかしたい', story: '「おかげさまで、毎朝すごい行列なんです。でも、待ちきれずに帰ってしまう人もいて…。パソコンの力で、なんとかなりませんか？」', wait: ['パンを待つ人', ['まだかなあ。会社に遅れちゃう。', '10分も待ってるんだ。', 'いいにおいで、おなかがすくね。']],
    talk: [{ q: '「行列って、どうすればへるんでしょう？」', a: ['いちばん混む時間と、待っている人数を聞く', 'すぐに大きな機械をすすめる', '「並ぶのも楽しいですよ」と返す'] }, { q: '「お客さんは、おとしよりも多くて」', a: ['スマホを使わない人の買い方も残す', '全員アプリだけにする', '若い人だけの店にする'] }, { q: '「朝は手が小麦粉だらけなんです」', a: ['さわる回数が少ないしくみを考える', '毎回パスワードを入れてもらう', '手を洗ってくださいと言う'] }],
    order: { t: 'パン屋さんのしくみ作り', s: ['朝のお店を見に行く', '画面の絵を見てもらう', 'プログラムを作る', 'お店の人にためしてもらう', '使い方の紙をはる'] }, bug: [['パン', 'バン'], ['ピザ', 'ビザ'], ['あん', 'おん'], ['8:00', '8:80'], ['小麦', '小表']],
    plans: [['予約アプリ', { mood: 5 }, '並ばずに買える', '「行列がなくなって、みんな笑顔で帰っていきます」'], ['焼き上がりのお知らせ', { sta: 5 }, '焼きたてが買える', '「お知らせが出ると、焼きたてを買いに来てくれるんです」'], ['売り切れ予想', { cut: 0.2 }, 'むだがへって、安くなる', '「作りすぎがへったので、少し安くできました」']] },
  super: { who: 'みおさん', want: '夕方のレジが混みすぎる', story: '「夕方になると、レジの前がたいへんなんです。みなさん、つかれて帰ってくる時間なのに…。何かいい方法はないですか？」', wait: ['レジを待つ人', ['夕飯のしたくに、間に合うかな。', 'レジ、もう1つ開かないかなあ。', 'アイスがとけちゃう。']],
    talk: [{ q: '「どのレジも、同じくらい混むんです」', a: ['時間ごとの人数の記録を見せてもらう', '見ないで「わかります」と言う', 'レジを全部なくす'] }, { q: '「機械が苦手な店員さんもいて」', a: ['いっしょにためしながら、ボタンをへらす', '苦手な人には休んでもらう', '説明書を100ページ書く'] }, { q: '「月末の特売の日は、使えますか？」', a: ['人が多い日と同じ条件で、先にためす', '「たぶん大丈夫」と答える', '特売をやめてもらう'] }],
    order: { t: 'スーパーのしくみ作り', s: ['夕方の売り場を見る', '困りごとに順番をつける', '小さく作ってためす', '1つのレジだけで使ってみる', '全部のレジに広げる'] }, bug: [['98円', '89円'], ['たまご', 'たまこ'], ['牛乳', '午乳'], ['大根', '犬根'], ['+8%', '+0%']],
    plans: [['セルフレジ', { mood: 5 }, '待たずに買える', '「夕方の列が、うそみたいに短くなりました」'], ['特売のお知らせ', { cut: 0.2 }, '安い日がわかる', '「お買い得がすぐ伝わるって、よろこばれてます」'], ['献立のおすすめ', { sta: 5 }, '体力がつく夕飯が決まる', '「今日は何にしよう、って悩む人がへりました」']] },
  station: { who: '駅長さん', want: '電車のおくれを早く伝えたい', story: '「電車がおくれた朝は、改札の前が人でいっぱいになります。1人ずつ説明していると、とても間に合わないのです。お力を貸していただけませんか」', wait: ['電車を待つ人', ['何分おくれているんだろう。', '会社に、なんて連絡しよう。', '放送が聞こえなかったよ。']],
    talk: [{ q: '「お客さまは、何が知りたいのでしょうね」', a: ['駅で、待っている人に聞いてみる', '駅長さんの想像だけで決める', '電車の歴史をのせる'] }, { q: '「まちがった情報は、ぜったいに出せません」', a: ['もとの記録と自動で照らし合わせる', '「だいたい」と書いておく', '手で毎回打ちこんでもらう'] }, { q: '「目や耳が不自由な方も、いらっしゃいます」', a: ['文字と音と色の、どれでも伝わるようにする', '小さな文字で全部書く', '係の人にまかせきりにする'] }],
    order: { t: '駅のしくみ作り', s: ['朝の改札を見に行く', '伝えることを決める', '画面と音を作る', '終電のあとにためす', '朝から動かして見守る'] }, bug: [['5分', '6分'], ['上り', '土り'], ['7:35', '7:53'], ['みなと', 'みなこ'], ['1番', '7番']],
    plans: [['おくれのお知らせ板', { mood: 6 }, '安心して待てる', '「質問の列がなくなって、みなさん落ちついておられます」'], ['すいている車両の案内', { sta: 6 }, 'すわって行ける', '「すわれた、とお礼を言われるようになりました」'], ['駅弁の取り置き', { cut: 0.2 }, 'むだがへって、安くなる', '「駅弁の売れのこりが、ほとんどなくなりました」']] },
  sento: { who: 'つるさん', want: '来てみたら満員、をなくしたい', story: '「せっかく来てくれたのに、満員で帰ってもらうことがあってねえ。来る前に、混み具合がわかるようにならないもんかね？」', wait: ['お風呂を待つ人', ['中は満員だって。', '桶を持って来たのになあ。', '湯ざめする前に入りたいね。']],
    talk: [{ q: '「むずかしい機械は、ごめんだよ」', a: ['番台の仕事をふやさない形を考える', '最新の機械を10台すすめる', '「なれますよ」とだけ言う'] }, { q: '「お客さんを、カメラで写すのはだめだよ」', a: ['げた箱の数など、写さない方法にする', 'こっそり写す', '写真を町にはる'] }, { q: '「常連さんは、毎日同じ時間に来るんだ」', a: ['曜日と時間ごとの人数を記録する', '常連さんに来ないでと言う', '聞き流す'] }],
    order: { t: '銭湯のしくみ作り', s: ['番台の1日を聞く', '数え方を決める', 'げた箱に部品をつける', 'お休みの日にためす', '常連さんに知らせる'] }, bug: [['ゆ', 'め'], ['男湯', '勇湯'], ['42度', '24度'], ['石けん', '右けん'], ['定休', '定体']],
    plans: [['混み具合の表示', { mood: 6 }, 'すいた時間に入れる', '「すいてる時間に来てくれるから、みんなのんびりできるよ」'], ['湯かげんの見張り番', { sta: 6 }, 'いつも、いい湯', '「湯かげんがいつもちょうどいいって、ほめられたよ」'], ['スマホ回数券', { cut: 0.25 }, '入るたびに、お得', '「小銭をさがす人がへって、番台が楽になったねえ」']] },
  library: { who: 'ふみさん', want: '読みたい本が見つからない', story: '「本はたくさんあるのに、「見つからない」と帰ってしまう方が多いんです。返ってこない本もあって…。いっしょに考えてもらえませんか？」', wait: ['本をさがす人', ['あの本、どこにあるんだろう。', '予約したいけど、紙に書くのか。', '続きの巻だけ、ないんだよなあ。']],
    talk: [{ q: '「題名を、うろおぼえの方が多くて」', a: ['あらすじや表紙の色でもさがせるようにする', '正しい題名だけ受けつける', '思い出すまで帰さない'] }, { q: '「だれが何を借りたかは、ひみつなんです」', a: ['見られる人をしぼって、記録も必要な分だけにする', '入口に名前をはり出す', '全員に見えるようにする'] }, { q: '「予算は、あまりなくて…」', a: ['いちばん困っていることから、小さく始める', '全部入りの大きな見積もりを出す', '話を聞くのをやめる'] }],
    order: { t: '図書館のしくみ作り', s: ['さがす人の様子を見る', '本の記録をそろえる', 'さがす画面を作る', '子どもにもためしてもらう', '入口に1台おく'] }, bug: [['本', '木'], ['貸出', '賃出'], ['1巻', '7巻'], ['返却', '返去'], ['絵本', '絵木']],
    plans: [['本のありか検索', { exp: 8 }, '勉強がはかどる', '「読みたい本に会えた方が、ぐんとふえました」'], ['返す日のお知らせ', { mood: 6 }, '人気の本がすぐ回ってくる', '「本がちゃんと帰ってくるようになって、うれしいです」'], ['読書席の予約', { sta: 5 }, 'ゆったりすわれる', '「席をさがして歩く方が、いなくなりました」']] },
};
const REQ_STEP = ['くわしい聞き取り', '段取りを決める', 'できたものをテスト'], REQ_JOB = ['talk', 'order', 'bug'], REQ_Q = ['もう少し', 'いい出来', '大評判'];
const reqOf = b => S.req.done[b.id], reqId = () => S.work && S.work.req === 'fix' ? S.req.bug : S.req.on && S.req.on.id;
// いまの仕事が町の依頼なら、その問題を返す（ミニゲームが使う）
const reqSet = k => { const r = S.work && S.work.req && S.work.task === k && REQS[reqId()]; return r ? k === 'order' ? [r.order] : r[k] : null; };
const reqJob = () => S.work.req === 'fix' ? byId(reqId()).name + 'の不具合を直す' : '町の依頼：' + REQ_STEP[S.req.on.step];
const reqWho = () => REQS[reqId()].who;
// 仕事をえらぶ画面に出す、町の依頼
function reqOpts(go) {
  const o = S.req.on, l = []; if (S.req.bug) l.push({ label: '不具合を直す', note: '町の依頼\n' + byId(S.req.bug).name, main: 1, on: () => go('bug', 'fix') });
  if (o && !o.live) l.push(o.step === 1 && o.plan == null ? { label: '何を作るか決める', note: '町の依頼\n' + byId(o.id).name, main: 1, on: () => reqPlan(chooseJob) } : { label: REQ_STEP[o.step], note: '町の依頼 ' + (o.step + 1) + '/3\n' + byId(o.id).name, main: 1, on: () => go(REQ_JOB[o.step], 'go') });
  return l;
}
// ミニゲームのあと：依頼を1つ進める。見せるものがあれば、つづき（go）を受けとる関数を返す
function reqDone(n) {
  const w = S.work, R = S.req, kind = w.req; w.req = null; if (!kind) return null;
  if (kind === 'fix') {
    const id = R.bug, d = R.done[id]; if (!d) return null; R.bug = null; d.q = Math.max(d.q, n === 3 ? 1 : 0); d.soon = 0; S.log.push(byId(id).name + 'の不具合を直した'); if (scene === 'town') refreshTown();
    return go => sheet('不具合が直りました', REQS[id].who + '「すぐに直してくれて、たすかりました！」\n「' + REQS[id].plans[d.p][0] + '」が、また動きはじめました。', [{ label: 'つぎへ', main: 1, on: go }]);
  }
  const o = R.on; if (!o) return null; o.stars.push(n); o.step++;
  if (o.step === 1) { o.opts = n > 1 ? 3 : 2; return reqPlan; }
  if (o.step < 3) return null;
  const sum = o.stars.reduce((a, b) => a + b, 0), r = REQS[o.id], own = !!S.biz, pay2 = own ? sum * 200000 : sum * 2000; o.live = S.day + 1; addMood(10);
  if (own) { S.biz.cash += pay2; S.biz.f += sum * 0.3; } else earn(pay2); S.log.push(byId(o.id).name + 'に「' + r.plans[o.plan][0] + '」をとどけた'); updateHud();
  return go => sheet('依頼の品ができました！', '「' + r.plans[o.plan][0] + '」を、' + r.who + 'にとどけました。明日の朝から動きだします。', [{ label: 'つぎへ', main: 1, on: go }], listBox([['できばえ', '星 ' + sum + ' / 9'], [own ? '会社に入ったお金' : '依頼の手当', '+' + bigYen(pay2)]].concat(own ? [['会社の評判', 'アップ']] : [])));
}
const effText = e => e.mood ? '使うたびに 気分+' + e.mood : e.sta ? '使うたびに 体力+' + e.sta : e.exp ? '使うたびに 経験+' + e.exp + 'くらい' : 'ねだんが' + Math.round(e.cut * 100) + '%引き';
function reqPlan(go) {
  const o = S.req.on, r = REQS[o.id], was = S.req.done[o.id], l = r.plans.map((p, i) => ({ p, i })).filter(x => !was || x.i !== was.p).concat(was ? { p: r.plans[was.p], i: was.p } : []).slice(0, o.opts);
  sheet('何を作る？', (o.opts > 2 ? 'よく話を聞けたので、案が3つ出ました。' : '聞きもらしがあったようで、案は2つだけです。') + '\nどれを選んでも、' + r.who + 'の助けになります。町での変わり方がちがいます。', l.map(({ p, i }) => ({ label: p[0], note: p[2] + '\n' + effText(p[1]), main: 1, on: () => { o.plan = i; S.log.push('「' + p[0] + '」を作ることにした'); go(); } })).concat({ label: 'あとで決める', on: go }));
}

// ---- 相談を聞く ----
const reqAt = id => !hunting() && scene === 'town' && S.req.offer === id;
const reqHear = b => reqAt(b.id) ? [{ label: REQS[b.id].who + 'の相談を聞く', note: '町の依頼', main: 1, on: () => reqTalk(b.id) }] : [];
function reqTalk(id) {
  const r = REQS[id], again = S.req.done[id];
  sheet(r.who + 'の相談', again ? '「前に作ってもらった「' + r.plans[again.p][0] + '」、とても役に立ってます。もっとよくしたいんですが、また相談に乗ってもらえますか？」' : r.story, [{ label: '引き受ける', note: '仕事の日に、会社や家で進める', main: 1, on: () => {
    S.req.offer = null; S.req.on = { id, step: 0, stars: [], opts: 3, plan: null, live: 0 }; S.log.push(r.who + 'の依頼を引き受けた');
    sheet('引き受けました', S.biz ? '会社の仕事として進めます。社員のみんなも、はりきっています。' : '会社に話すと「いいね、担当はきみだ」と言われました。', [{ label: 'わかった', main: 1, on: closeSheet }], listBox([['進め方', '仕事をえらぶ画面に出る「町の依頼」'], ['1', REQ_STEP[0]], ['2', '何を作るか決めて、' + REQ_STEP[1]], ['3', REQ_STEP[2]], ['しめきり', 'なし']])); passBy();
  } }, { label: 'また今度', on: closeSheet }], listBox([['困っていること', again ? 'もっとよくしたい' : r.want]]));
}
// 朝：できたものが動きだす・不具合が出る・新しい相談が来る
function reqMorning() {
  const R = S.req, o = R.on, list = []; let title = '町の依頼', text = '';
  if (o && o.live && S.day >= o.live) {
    const b = byId(o.id), r = REQS[o.id], sum = o.stars.reduce((a, c) => a + c, 0), q = sum >= 8 ? 2 : sum >= 5 ? 1 : 0, first = !R.done[o.id], p = PEOPLE.find(x => x.name === r.who), f = (S.friends[fkey(p)] || 0) + 1;
    R.done[o.id] = { p: o.plan, q, day: S.day, gen: S.gen, soon: q ? 0 : S.day + 3 }; R.on = null; R.next = S.day + 4; if (R.bug === o.id) R.bug = null; if (![3, 6, 10].includes(f)) S.friends[fkey(p)] = f;
    list.push(b.name + 'で「' + r.plans[o.plan][0] + '」が動きだした'); if (first) { list.push('店先の行列が、なくなった'); if (!isKept(b) && upOf(b) < UP_MAX && !S.build[b.id]) { S.up[b.id] = upOf(b) + 1; list.push('「' + b.name + '」が、' + upName(b) + 'になった'); } }
    remember(b.name + 'に「' + r.plans[o.plan][0] + '」をとどけた', 'town'); S.town += 30 + q * 20; list.push(...settleTown()); title = '町が、少し変わりました'; text = r.plans[o.plan][3] + '\n';
  }
  Object.keys(R.done).forEach(id => { const d = R.done[id]; if (d.soon && S.day >= d.soon && !R.bug) { d.soon = 0; R.bug = id; list.push(byId(id).name + 'の「' + REQS[id].plans[d.p][0] + '」に、不具合が出た。仕事のときに直そう'); } });
  if (!R.offer && !R.on && !R.bug && S.day >= R.next) {
    const ok = Object.keys(REQS).filter(id => placeDoor(id) && (PEOPLE.find(x => x.name === REQS[id].who).lv || 1) <= townLv()), id = ok.find(k => !R.done[k]) || ok.filter(k => S.day - R.done[k].day >= 14).sort((a, b) => R.done[a].day - R.done[b].day)[0];
    if (id) { R.offer = id; list.push(byId(id).name + 'の' + REQS[id].who + 'が、相談したいことがあるそうだ'); if (!R.said) { R.said = 1; text += '町の人の困りごとを、ITの仕事で解決できるようになりました。お店をたずねて、話を聞いてみましょう。\n'; } }
  }
  if (!list.length) return null; if (scene === 'town') refreshTown(); S.log.push(...list);
  return { list, show: () => sheet(title, text + list.map(t => '・' + t).join('\n'), [{ label: 'わかった', main: 1, on: closeSheet }]) };
}
const passReq = r => Object.assign({}, r, { offer: r.on ? r.on.id : r.offer, on: null, next: 4, done: Object.fromEntries(Object.entries(r.done).map(([k, d]) => [k, Object.assign({}, d, { day: 0, soon: d.soon ? 3 : 0 })])) });

// ---- 町での効きめ ----
function reqEff(b) { const d = reqOf(b); if (!d || S.req.bug === b.id) return {}; const k = [0.6, 1, 1.5][d.q]; return Object.fromEntries(Object.entries(REQS[b.id].plans[d.p][1]).map(([n, v]) => [n, n === 'cut' ? v * k : Math.round(v * k)])); }
const reqLead = b => { const d = reqOf(b); return !d ? '' : S.req.bug === b.id ? '\n「' + REQS[b.id].plans[d.p][0] + '」は、いま調子が悪いみたい。' : '\nあなたの町の仕事「' + REQS[b.id].plans[d.p][0] + '」：' + effText(reqEff(b)) + '。'; };
const reqSay = p => { const id = Object.keys(S.req.done).find(k => REQS[k].who === p.name); return id && S.req.bug !== id && Math.random() < 0.5 ? REQS[id].plans[S.req.done[id].p][3].slice(1, -1) : null; };
const reqNow = () => { const R = S.req, o = R.on; return R.bug ? byId(R.bug).name + 'で不具合' : o ? byId(o.id).name + '　' + (o.live ? '明日から動きだす' : o.step + '/3') : R.offer ? byId(R.offer).name + 'で相談を聞く' : '新しい相談を待っている'; };
function reqHome() {
  const o = S.req.on, d = Object.keys(S.req.done), body = el('div'); body.append(listBox([['いま', reqNow()]].concat(o && o.plan != null ? [['作っているもの', REQS[o.id].plans[o.plan][0]]] : [], [['解決した場所', d.length + ' / ' + Object.keys(REQS).length]])));
  if (d.length) body.append(el('h3', 'part', '町で動いているもの'), listBox(d.map(id => { const x = S.req.done[id]; return [byId(id).name, REQS[id].plans[x.p][0] + '（' + (S.req.bug === id ? '不具合' : REQ_Q[x.q]) + '）']; })));
  sheet('町の依頼', S.req.bug ? '不具合が出ています。仕事をえらぶときに「不具合を直す」を選ぼう。' : o ? o.live ? '明日の朝を、おたのしみに。' : '仕事をえらぶときに「町の依頼」を選ぶと進みます。' : S.req.offer ? 'お店の開いている時間に、たずねてみよう。' : '町の人の相談は、朝にとどきます。', [{ label: 'とじる', main: 1, on: closeSheet }], body);
}

// ---- 見た目：困っている間は店先に人が並び、解決すると小さな画面が立つ ----
const WAIT_P = ['#c98a3f', '#5f7f9a', '#a0705a', '#6a5a80'].map((c, i) => ({ mob: 1, c, hair: ['#4a3026', '#b9b4ae', '#2b2623', '#7a4a34'][i] }));
function reqCrowd() {
  npcs = npcs.filter(n => !n.fix); const R = S.req, id = R.bug || (R.on || R.offer) && [R.on ? R.on.id : R.offer].find(k => !R.done[k]); if (!id || hunting() || !placeDoor(id)) return;
  const b = byId(id), d = placeDoor(id), [name, lines] = REQS[id].wait;
  WAIT_P.forEach((p, i) => { Object.assign(p, { name, job: b.name + 'の前で待っている', lines }); npcs.push(Object.assign(makeWalker(d.x + 0.95 + i * 0.72, d.y + 0.3 + (i % 2) * 0.12, 0), { p, fix: b, dir: 'left', inside: isShut(b) })); });
}
function reqMesh(m, b) {
  if (!reqOf(b)) return; const x = doorOf(b).x - 0.35, z = b.y + b.h + 0.28, bad = S.req.bug === b.id;
  m.box(x - 0.04, 0, z - 0.04, x + 0.04, 0.62, z + 0.04, [0.35, 0.38, 0.45]); m.box(x - 0.24, 0.6, z - 0.05, x + 0.24, 1.02, z + 0.03, [0.2, 0.23, 0.3]); m.box(x - 0.2, 0.64, z + 0.03, x + 0.2, 0.98, z + 0.04, bad ? [0.95, 0.45, 0.35] : [0.45, 0.85, 0.95], true);
  [[0.88, 0.26], [0.79, 0.18], [0.7, 0.22]].forEach(([y, w]) => m.box(x - 0.15, y, z + 0.04, x - 0.15 + w, y + 0.035, z + 0.045, [1, 1, 1], true));
}
