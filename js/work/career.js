// 職種・異動・プロジェクト
// S.role=いまの職種 / S.sk=仕事ごとに集めた星 / S.move=異動願い {role, st:'iv'|'ok'|'no', day} / S.proj=いまのプロジェクト
const TECH_OT = { name: '夜間リリース', steps: ['バックアップ', 'プログラム入れかえ', '動作確認'], end: 'リリース完了', pic: 'server' };
const DESK_OT = { name: '居残り仕事', steps: ['資料の仕上げ', '数字の見直し', '提出'], end: '提出完了', pic: 'desk' };
// names=等級ごとの肩書き / pay=きほん給の倍率 / jobs=回ってくる仕事と多さ / proj=プロジェクトに入る
const ROLES = {
  dev: { name: '開発', names: ['新人', 'プログラマー', 'SE', '上級SE', 'テックリード'], pay: 1, proj: 1, ot: TECH_OT, about: '作る人。会社の立ち位置によって、設計が多かったり、テストが多かったりする。' },
  infra: { name: 'インフラ', names: ['新人', 'インフラ担当', 'インフラSE', '上級インフラSE', 'アーキテクト'], pay: 1.03, proj: 1, ot: TECH_OT, jobs: { server: 5, order: 2, bug: 1, talk: 1 }, about: 'サーバーやネットワークを守る人。何も起きない日が、いちばんいい日。' },
  qa: { name: '品質（QA）', names: ['新人', 'テスト担当', 'QA', '上級QA', '品質責任者'], pay: 0.98, proj: 1, ot: TECH_OT, jobs: { bug: 5, order: 2, talk: 1 }, about: '世に出る前の、最後のとりで。見つけたバグの数だけ、平和が増える。' },
  pl: { name: 'PL（プロジェクトリーダー）', names: ['PL見習い', 'PL見習い', 'PL', '上級PL', '主席PL'], pay: 1.15, proj: 1, ot: TECH_OT, jobs: { assign: 5, steer: 1, order: 2, talk: 2, bug: 1 }, about: 'チームのまとめ役。だれに何を頼むかで、みんなの毎日が変わる。' },
  pm: { name: 'PM（プロジェクトマネージャー）', names: ['PM見習い', 'PM見習い', 'PM補佐', 'PM', '上級PM'], pay: 1.35, proj: 1, ot: DESK_OT, jobs: { estimate: 4, steer: 4, talk: 2, assign: 1 }, about: 'お金と日程と人の責任者。炎上を止める力が、いちばん強い。' },
  sales: { name: '営業', names: ['新人', '営業', '営業主任', '営業リーダー', '営業マネージャー'], pay: 0.95, rate: 0.3, ot: DESK_OT, jobs: { pitch: 4, price: 3, talk: 2, order: 1 }, about: 'お客さまと会社をつなぐ人。きほん給は少なめ、できばえの手当が大きい。' },
  hr: { name: '人事', names: ['新人', '人事担当', '人事主任', '人事リーダー', '人事マネージャー'], pay: 0.97, ot: DESK_OT, jobs: { pick: 5, talk: 3, order: 1 }, about: '人を迎え、支える人。こんどは、あなたが面接官の席にすわる。' },
  acc: { name: '経理', names: ['新人', '経理担当', '経理主任', '経理リーダー', '経理マネージャー'], pay: 0.97, ot: DESK_OT, jobs: { check: 5, order: 2, talk: 1 }, about: '会社のお金を守る人。1円のちがいに気づく目が武器。' },
};
const role = () => roleIn(S.role);              // 呼び名は、会社の業種で変わる（craft.js）
const titleNow = r => role().names[r == null ? rankIdx() : r];
// 上の表示用：長い肩書きは職種名だけにする
const titleHud = () => { const t = titleNow(); return t.length > 5 ? role().name.replace(/（.*/, '') : t; };
const roleJobs = () => { const j = Object.assign({}, role().jobs || myCo().mix); if (S.proj && S.proj.fire && j.steer) j.steer *= 4; return j; };

// ---- 職種ごとの問題 ----
const TALKS_BY = {
  sales: [
    { q: '「他社さんは、もっと安いんだけど」', a: ['何がふくまれた値段かを一緒に比べる', 'その場で半額にする', '他社の悪口を言う'] },
    { q: '「とりあえず、カタログだけ置いていって」', a: ['いまの困りごとを1つだけ聞いてから渡す', '100冊置いていく', 'だまって帰る'] },
    { q: '「この機能、いつできますか？」', a: ['開発に確かめて、返事の日を約束する', '「来週です」と言い切る', '「いつかは」と笑う'] },
    { q: '「前に買ったもの、あまり使ってなくて」', a: ['使い方を聞いて、続けられる方法を考える', '新しいものを売る', '聞かなかったことにする'] },
  ],
  hr: [
    { q: '「チームが忙しすぎて、少しつらいです」', a: ['くわしく聞いて、いっしょに減らし方を考える', '「みんな同じです」と返す', '忙しい人の表を貼り出す'] },
    { q: '「評価の理由が、よくわかりません」', a: ['基準を見せて、上司と話す場を作る', '「なんとなくです」と答える', '評価表をかくす'] },
    { q: '「育休をとりたいのですが」', a: ['制度を説明して、引きつぎを一緒に決める', '「今は無理です」と断る', '聞こえなかったふりをする'] },
    { q: '「ほかの職種にも、きょうみがあります」', a: ['やりたいことを聞き、条件と流れを伝える', '「ここにいてください」とたのむ', 'すぐ明日から異動させる'] },
  ],
  acc: [
    { q: '「領収書、なくしちゃいました」', a: ['店に再発行を頼めるか、一緒に確かめる', 'だいたいの金額で通す', '自分で領収書を書く'] },
    { q: '「この飲み会、経費になりますか？」', a: ['目的と参加した人を聞いて、ルールと照らす', '楽しそうなので通す', '自分も行くので通す'] },
    { q: '「しめきり、1日だけ過ぎました」', a: ['理由を聞いて、つぎの処理日を案内する', 'なかったことにする', '一生通さない'] },
    { q: '「この金額、合ってますか？」', a: ['元の書類と1つずつ照らし合わせる', '「たぶん」と答える', '多いほうに合わせる'] },
  ],
};
const ORDER_BY = {
  sales: [{ t: '契約までの流れ', s: ['お客さまの困りごとを聞く', '提案書を作る', '見積もりを出す', '条件を話し合う', '契約する'] }, { t: '初めての訪問', s: ['相手の会社を調べる', '約束の時間を取る', 'あいさつと名刺交換', '話を聞く', 'お礼の連絡をする'] }],
  hr: [{ t: '採用の流れ', s: ['どんな人が必要か決める', '募集を出す', 'ESを読む', '面接をする', '内定を出す', '入社の準備をする'] }, { t: '新人さんが来る日', s: ['席とパソコンを用意する', '入口で迎える', '会社の決まりを説明する', 'チームに紹介する', '1週間後に様子を聞く'] }],
  acc: [{ t: '経費の精算', s: ['領収書を受け取る', '金額と日付を確かめる', 'ルールに合うか見る', '帳簿につける', 'お金をふりこむ'] }, { t: '月末の締め', s: ['書類を全部集める', '帳簿につける', '通帳の残高と合わせる', 'ちがいの原因を直す', '上司に報告する'] }],
};
const talkSet = () => reqSet('talk') || !(S.role === 'sales' && craftOf()) && TALKS_BY[S.role] || kindSet('talk', TALKS), orderSet = () => reqSet('order') || ORDER_BY[S.role] || kindSet('order', ORDER_SETS);
const inHouse = () => S.role === 'hr' || S.role === 'acc';
const jobName = k => reqSet(k) ? reqJob() : k === 'talk' && inHouse() ? '社員の相談にのる' : jobOf(k).name;

const STEER_QS = [
  { q: 'リリース1週間前。大きなバグが見つかった', a: ['出せる機能を分けて、お客さまに相談する', '全員に残業をお願いする', 'だまって出す'] },
  { q: 'お客さまから「あと3つ機能を足したい」', a: ['日程と費用への影響を出して、順番を決めてもらう', '1つだけなら、と引き受ける', '全部すぐやると約束する'] },
  { q: 'メンバーの1人が、体調をくずした', a: ['休んでもらい、仕事を組みかえる', '軽い仕事だけお願いする', '治るまで会議で待つ'] },
  { q: '進みぐあいの報告が、ずっと「90%」のまま', a: ['残りの作業を小さく分けて、一緒に数える', '「がんばって」と声をかける', '91%になるのを待つ'] },
  { q: '開発とテストの担当が、もめている', a: ['両方の話を聞いて、直す基準を決める', '席を離す', '勝ったほうの意見にする'] },
  { q: '要件定義のもれに気づいた。まだ設計中', a: ['すぐ確認して、いま直す', 'メモだけしておく', '開発の人が気づくのを待つ'] },
];
const PITCH_QS = [
  { q: '「注文を紙で受けていて、書き写しがたいへんで…」', a: ['注文を画面で受けて、自動でまとめる仕組み', '最新の大きなサーバー', 'かっこいい会社ロゴ'] },
  { q: '「在庫が、倉庫に行くまでわからないんです」', a: ['スマホで数が見える在庫の仕組み', '社員の勤怠システム', '倉庫にかける大きな時計'] },
  { q: '「電話の問い合わせが多すぎて」', a: ['よくある質問のページと、受付の自動化', '電話機を10台ふやす', '電話番号をかくす'] },
  { q: '「ベテランが、来年やめてしまう」', a: ['手順を記録して、検索できる仕組み', 'ベテラン型ロボット', '送別会の予約システム'] },
  { q: '「データが消えたら、と思うと眠れない」', a: ['毎日の自動バックアップと、戻す練習', 'よく眠れるまくら', 'データを全部印刷する'] },
  { q: '「小さく試してから決めたいんです」', a: ['1つの部署で1か月のお試しプラン', '全社まとめて10年契約', '「試すより買いましょう」'] },
];
function quizJob(title, lead, qs, sec, view) {
  return done => playQuiz(title, lead, shuffle(typeof qs === 'function' ? qs() : qs).slice(0, 3), sec && Math.round(sec * (tired() ? 0.75 : 1)), p => done(p >= 2.5 ? 3 : p >= 1.5 ? 2 : 1, '3つ中 ' + p + '点'), view);
}
// くり返し問題の土台。make() は { q, a:[正解, ...], view } を返す
function rounds(title, lead, n, sec, make, view) {
  return done => playQuiz(title, lead, Array.from({ length: n }, make), Math.round(sec * (tired() ? 0.75 : 1)), p => done(p >= n - 0.4 ? 3 : p >= n / 2 ? 2 : 1, n + '問中 ' + p + '問 正解'), view);
}
// 割りふり：得意で、手があいている人に頼む
const WORK_KINDS = [['画面づくり', '急ぎの画面の修正'], ['データ', '集計が合わない原因さがし'], ['サーバー', 'アクセスが増える日の準備'], ['文章', 'お客さま向けの説明書'], ['テスト', 'リリース前の総点検']];
function makeAssign() {
  const [need, other] = shuffle((craftOf() || { kinds: WORK_KINDS }).kinds), who = shuffle(hereNow().filter(s => ![3, 6, 7, 8, 10].includes(s.k))).map(s => s.p.name);
  return { strict: 1, q: '「' + need[1] + '」を、だれに頼む？', a: [who[0] + '：' + need[0] + 'が得意・手があいている', who[1] + '：' + need[0] + 'が得意・仕事が山もり', who[2] + '：' + other[0] + 'が得意・手があいている'] };
}
// 見積もり：作業の量 ÷ 人数 ＋ 予備の日
function makeEstimate() {
  const men = pick([2, 3, 4, 5]), days = pick([4, 5, 6, 8, 10]), spare = pick([1, 2, 3]), right = days + spare;
  return { strict: 1, n: { men, days, spare }, q: '1人だと' + men * days + '日かかる作業を、' + men + '人で分ける。予備は' + spare + '日。何日で約束する？', a: [right + '日', days + '日', men * days + '日'].map((t, i) => i === 2 && men * days === right ? t.replace(/\d+/, right + 7) : t) };
}
// 採用：募集の条件に、2つとも合う人をえらぶ
const TRAITS = [['細かい作業が得意', '「間違いさがしなら、だれにも負けません」'], ['人と話すのが好き', '「初めて会う人とも、すぐ仲良くなれます」'], ['新しいことが好き', '「毎月ひとつ、知らないことに挑戦しています」'], ['こつこつ続けられる', '「日記を10年、1日も休んでいません」'], ['チームで動ける', '「合唱部で、みんなの声を合わせてきました」'], ['数字に強い', '「お店の売上を、毎日グラフにしていました」']];
function makePick() {
  const t = shuffle(TRAITS), n = shuffle(NAME_POOL);
  return { strict: 1, q: '募集：' + t[0][0] + '人、そして' + t[1][0] + '人', a: [n[0] + 'さん\n' + t[0][1] + '\n' + t[1][1], n[1] + 'さん\n' + t[0][1] + '\n' + t[2][1], n[2] + 'さん\n' + t[3][1] + '\n' + t[1][1]] };
}
// 経理：計算の合わない領収書をさがす
function makeCheck() {
  const items = shuffle([['電車', [180, 220, 310]], ['お茶', [130, 150, 160]], ['ノート', [240, 280, 320]], ['お弁当', [480, 550, 620]], ['切手', [84, 110, 120]], ['コピー', [10, 20, 30]]]).slice(0, 3);
  const line = (it, bad) => { const p = pick(it[1]), n = 2 + Math.floor(Math.random() * 5), sum = p * n + (bad ? pick([-1, 1]) * pick([10, 20, 100].filter(v => v < p * n)) : 0); return it[0] + ' ' + p + '円 × ' + n + ' = ' + yen(sum); };
  return { strict: 1, q: '計算が合わないのは、どれ？', a: items.map((it, i) => line(it, i === 0)) };
}
Object.assign(JOBS, {
  assign: { name: '割りふり：だれに頼む？', note: 'ホワイトボードで', at: 'board', run: rounds('仕事の割りふり', '得意で、手があいている人をえらぼう。', 4, 14, makeAssign, assignStage) },
  estimate: { name: '見積もりづくり', note: '自分の席で', at: 'desk', run: rounds('見積もり', '作業 ÷ 人数 ＋ 予備の日 ＝ 約束する日数', 4, 16, makeEstimate, estimateStage) },
  steer: { name: 'かじ取り会議', note: '会議室Aで', at: 'meet', run: quizJob('かじ取り会議', 'まとめ役の判断で、プロジェクトの行き先が変わる。', () => (craftOf() || { steer: STEER_QS }).steer, 18, (q, o, how) => assignStage({ a: [] }, hereNow().slice(0, 3).map(s => s.p.name + '：'), how)) },
  pitch: { name: '提案：ぴったりを届ける', note: '会議室Aで', at: 'meet', run: quizJob('お客さまへの提案', '困りごとに、いちばん合う提案は？', () => (craftOf() || { pitch: PITCH_QS }).pitch, 16, (q, o, how, first) => talkStage(how, first)) },
  price: { name: '値段の相談', note: '会議室Aで', at: 'meet', run: done => playRelease(done, { name: '値段の相談', steps: ['まとめ買いの割引', 'お届けの日', '最後の金額'], lead: 'おたがいにうれしい、緑のところで決めよう。', btn: 'これでどうでしょう！', pic: 'price' }) },
  pick: { name: '採用面接（面接官）', note: '会議室Aで', at: 'meet', run: rounds('採用面接', '募集の条件に、2つとも合う人は？', 3, 20, makePick, pickStage) },
  check: { name: '領収書のチェック', note: '自分の席で', at: 'desk', run: rounds('領収書のチェック', '計算ちがいを見つけよう。', 5, 15, makeCheck, checkStage) },
});

// ---- 異動と昇格 ----
const sk = k => (S.sk && S.sk[k]) || 0;
const teamBond = () => staffNow().reduce((a, s) => a + (S.friends[fkey(s.p)] || 0), 0);
// この会社にその席がない理由
function noSeat(k, co) {
  const c = co || myCo();
  if (k === 'pm' && c.flow === 'third') return '3次請けのこの会社には、' + roleTag('pm', c) + 'の席がない。元請けや自社サービスの会社にはある。';
  if (['hr', 'acc', 'sales'].includes(k) && c.people < 40) return '小さな会社なので、' + roleIn(k, c).name + 'は社長がひとりでやっている。';
  return '';
}
// 前にやったことのある職種（転職の前もふくむ）。記録のない古いセーブでは、その職種だけの仕事の星から見つける
const didRole = k => S.did.includes(k) || S.hist.some(h => h.role === k) || k === 'pm' && sk('estimate') > 0 || k === 'pl' && (sk('assign') > 0 || S.did.includes('pm'));
function roleCond(k) {
  const ez = ['big', 'consul'].includes(myCo().type) ? 0.8 : 1, star = (t, v, n) => { n = Math.ceil(n * ez); return [t + 'の星 ' + Math.min(v, n) + '/' + n, v >= n]; }, g = rankIdx();
  const rest = 14 - (S.day - (S.roleDay || 1)), list = {
    dev: [], infra: [star(jobTag('server'), sk('server'), 10)], qa: [star(jobTag('bug'), sk('bug'), 12)],
    pl: [[roleIn('dev').names[2] + 'と同じ等級（経験450）', g >= 2], star('段取りと打合せ', sk('order') + sk('talk'), 24)],
    pm: [['いま' + roleTag('pl') + 'である', S.role === 'pl'], ['上級の等級（経験950）', g >= 3], star('割りふり', sk('assign'), 15)],
    sales: [star('打合せ', sk('talk'), 12)], hr: [star('打合せ', sk('talk'), 8), ['同僚との仲良し度 合計' + Math.min(5, teamBond()) + '/5', teamBond() >= 5]],
    acc: [star('段取り', sk('order'), 8), star(jobTag('bug'), sk('bug'), 6)],
  }[k];
  if ((k === 'pl' || k === 'pm') && didRole(k)) return [[roleTag(k) + 'の経験がある', true]].concat(restCond(rest));       // 一度やった人は、ほかの職種からでも直接もどれる
  return list.concat(restCond(rest));
}
const restCond = rest => [[rest > 0 ? 'いまの仕事を2週間つづける（あと' + rest + '日）' : 'いまの仕事を2週間つづけた', rest <= 0]];
const moveBusy = () => S.move && (S.move.st === 'iv' || S.move.st === 'ok');
const moveReady = () => !hunting() && !isHoliday() && S.move && S.move.st === 'iv' && S.day > S.move.day;
const canAsk = k => !S.ch.plan && !moveBusy() && !noSeat(k) && roleCond(k).every(c => c[1]) && !(S.move && S.move.st === 'no' && S.day < S.move.day + 5);
const moveText = () => !S.move ? '' : { iv: roleIn(S.move.role).name + '：' + (S.day > S.move.day ? '会社の会議室Aで面談' : '面談は明日から'), ok: roleIn(S.move.role).name + '：月曜から異動', no: roleIn(S.move.role).name + '：今回は見送り' }[S.move.st];

// キャリアノート：いま / 年収 / 職種 / 進路 の4枚。社長のときは、いま / 進路 だけ
let careerTab = 'now';
function careerNote(tab) {
  const own = !!S.biz, got = chOpen().filter(x => chOf(x).st !== 'no').length + S.ch.scouts.length, asks = own ? [] : Object.keys(ROLES).filter(k => k !== S.role && canAsk(k));
  const list = [['now', 'いま'], ['pay', '年収', !own && !raiseWait()], ['role', '職種', asks.length], ['road', '進路', got]].filter(x => !own || x[0] === 'now' || x[0] === 'road');
  if (list.some(x => x[0] === tab)) careerTab = tab; else if (!list.some(x => x[0] === careerTab)) careerTab = 'now';
  const body = el('div'); body.append(tabBar(list, careerTab, careerNote)); const opts = { now: careerNow, pay: careerPay, role: careerRole, road: careerRoad }[careerTab](body, got, asks);
  sheet('キャリアノート', '', opts, body);
}
function careerNow(body, got, asks) {
  const c = myCo(), up = RANKS[rankIdx() + 1], rows = [['名前', (S.gen > 1 ? S.hero.name : 'あなた') + '（' + S.gen + '代目）'], ['会社', c.name], ['肩書き', (S.biz ? '' : role().name.replace(/（.*/, '') + '・') + titleNow()], ['年収', bigYen(yearPay(c, S.role, S.sal) * 1e4)]], todo = [], next = [['つぎの等級', up ? '経験 あと' + (up.exp - S.exp) : '最高の等級']];
  if (!S.biz) rows.push(['有休', 'のこり' + S.leave + '日']);
  if (role().proj && S.proj) rows.push(['プロジェクト', projText()]);
  if (S.move) rows.push(['異動願い', moveText()]);
  if (S.ch.plan) rows.push(['転職', COMPANIES[S.ch.plan.c].name + 'へ あと' + (S.ch.plan.day - S.day) + '日']);
  if (!S.biz && raiseWait() && S.sal < SAL_MAX) next.push(['昇給のお願い', raiseWait()]);
  if (!S.biz && !bizCond().every(x => x[1])) next.push(['起業', '条件 ' + bizCond().filter(x => x[1]).length + '/2']);
  if (canBoss()) next.push(['社長にもどる', '信頼 ' + trustNow() + '/' + TRUST_MAX]);
  if (!batonOk()) next.push(['バトンをわたす', '条件 ' + batonCond().filter(x => x[1]).length + '/2']);
  next.push(['町の依頼', reqNow()], ['季節の行事', festSoon()]); body.append(listBox(rows), el('h3', 'part', 'これからの目標'), listBox(next));
  // いまできることだけを、ここに集める
  if (S.biz) todo.push({ label: '会社の経営', note: S.biz.name, main: 1, on: () => bizHome('now') });
  if (canBoss()) todo.push({ label: '社長にもどる', note: S.trust >= TRUST_MAX ? 'みんなが待っている' : '信頼をためよう ' + trustNow() + '/' + TRUST_MAX, main: S.trust >= TRUST_MAX, on: () => bossHome() });
  if (S.req.said) todo.push({ label: '町の依頼を見る', note: reqNow(), on: () => reqHome() });
  if (got && !S.ch.plan) todo.push({ label: '転職の動きを見る', note: got + '社', main: 1, on: () => chNote() });
  if (!S.biz && !raiseWait()) todo.push({ label: '昇給をお願いする', note: '上司にアピール', main: 1, on: () => raiseHome() });
  if (asks.length) todo.push({ label: '異動の希望を出せる', note: asks.map(k => roleIn(k).name.replace(/（.*/, '')).join('・'), on: () => careerNote('role') });
  if (!S.biz && bizCond().every(x => x[1])) todo.push({ label: '起業できる', note: '自分の会社を作る', on: () => foundHome() });
  if (batonOk()) todo.push({ label: 'バトンをわたせる', note: 'つぎの主人公へ', on: () => batonHome() });
  return (todo.length ? [{ head: 'いまできること' }, ...todo] : []).concat({ head: 'もっと見る' }, { label: 'できることの一覧（目標）', note: '発展すると、できること', on: () => howHome('goal') }, { label: '思い出年表', note: S.tl.length + '件', on: () => timeline() });
}
// 職種ごとの年収を、等級を切りかえてくらべる
function careerPay(body) {
  const c = myCo(), sal = S.sal, chips = el('div', 'chips'), box = el('div', 'org'), wait = raiseWait();
  const show = g => {
    [...chips.children].forEach((b, i) => { b.className = i === g ? 'on' : ''; });
    const rows = Object.keys(ROLES).map(k => [k, yearPay(c, k, sal, g)]).sort((a, b) => b[1] - a[1]), top = rows[0][1];
    box.replaceChildren(...rows.map(([k, n]) => { const r = el('div', 'dept'), bar = el('i'), me2 = k === S.role, no = noSeat(k, c); bar.style.cssText = 'width:' + n / top * 100 + '%;background:' + (me2 ? '#d0743c' : no ? '#c3ccd6' : '#3f7fc0'); r.append(el('span', '', roleIn(k).name.replace(/（.*/, '') + '（' + roleIn(k).names[g] + '）' + (me2 ? ' ← いま' : no ? '※' : '')), el('b', '', n.toLocaleString('ja-JP') + '万円'), bar); return r; }));
  };
  RANKS.forEach((r, i) => { const b = el('button', '', (i + 1) + '等級' + (i === rankIdx() ? '（いま）' : '')); b.onclick = () => show(i); chips.append(b); });
  body.append(listBox([['いまの年収', bigYen(yearPay(c, S.role, sal) * 1e4)], ['会社の平均', c.pay + '万円'], ['1日のきほん給', yen(dayPay(rankIdx()))]]));
  const more = el('div'); more.append(el('h3', 'part', '職種ごとの年収'), chips, box,
    el('p', 'say', '等級は、経験がたまると上がります（' + RANKS.map((r, i) => i + 1 + '等級 ' + r.exp).join('・') + '）。\n営業は、星の数で収入が大きく変わります。' + (Object.keys(ROLES).some(k => noSeat(k, c)) ? '\n※は、この会社にはない職種です。' : '')));
  show(rankIdx()); return Object.assign([{ label: '昇給をお願いする', note: wait || '上司にアピール', main: !wait, on: () => raiseHome() }], { after: more });
}
function careerRole(body) {
  body.append(el('p', 'lead', 'いまは「' + role().name.replace(/（.*/, '') + '」。ほかの職種をタップすると、仕事の中身と条件が見られます。'));
  return Object.keys(ROLES).filter(k => k !== S.role).map(k => { const cond = roleCond(k); return { label: roleIn(k).name, note: noSeat(k) ? 'この会社にはない' : canAsk(k) ? '希望を出せる' : '条件 ' + cond.filter(x => x[1]).length + '/' + cond.length, main: canAsk(k), on: () => roleDetail(k) }; });
}
function careerRoad(body, got) {
  body.append(el('p', 'lead', '会社を変える、自分で始める、つぎの人にまかせる。急がなくてもだいじょうぶ。'));
  const o = [{ label: '転職ノート', note: S.ch.plan ? COMPANIES[S.ch.plan.c].name + 'へ あと' + (S.ch.plan.day - S.day) + '日' : got ? '動きあり ' + got + '社' : S.cv ? '職務経歴書あり' : '職務経歴書・スカウト', main: !!(got || S.ch.plan), on: () => chNote() }];
  if (!S.biz) o.push({ label: '起業する', note: bizCond().every(x => x[1]) ? '会社を作れる' : '条件 ' + bizCond().filter(x => x[1]).length + '/2', on: () => foundHome() });
  o.push({ label: 'バトンをわたす', note: batonOk() ? 'つぎの主人公へ' : '条件 ' + batonCond().filter(x => x[1]).length + '/2', on: () => batonHome() }); return o;
}
function roleDetail(k) {
  const R = roleIn(k), g = rankIdx(), jobs = Object.keys(R.jobs || myCo().mix), no = noSeat(k), body = el('div'), pay = dayPayAt(myCo(), k, S.sal);
  body.append(listBox([['肩書き', R.names[g]], ['1日のきほん給', yen(dayPay(g)) + ' → ' + yen(pay)], ['できばえの手当', R.rate ? 'とても大きい' : 'ふつう']]), el('p', 'say', 'おもな仕事：' + jobs.map(j => j === 'talk' && (k === 'hr' || k === 'acc') ? '社員の相談にのる' : jobOf(j).name).join('、')));
  body.append(el('p', 'gift', no || roleCond(k).map(c => (c[1] ? '○ ' : '・ ') + c[0]).join('\n')));
  sheet(R.name, R.about, [{ label: '異動願いを出す', note: no ? 'この会社にはない' : S.ch.plan ? '転職が決まっている' : moveBusy() ? 'ほかの希望を出している' : canAsk(k) ? '人事と面談' : S.move && S.move.st === 'no' && S.day < S.move.day + 5 ? '少し日をあけよう' : '条件がたりない', main: 1, off: !canAsk(k), on: () => { S.move = { role: k, st: 'iv', day: S.day }; S.log.push(R.name + 'への異動願いを出した'); careerNote(); toast('異動願いを出した。面談は明日から'); } }, { label: 'ノートにもどる', on: careerNote }], body);
}
const MOVE_MOTIVE = {
  dev: '「もう一度、自分の手で作る力をみがきたいです」', infra: '「止まらない仕組みで、みんなの毎日を支えたいです」', qa: '「使う人が困る前に、見つけて直せるようにしたいです」', pl: '「一人ひとりの得意を生かして、チームで進めたいです」',
  pm: '「お客さまとチームの間に立ち、最後まで責任を持ちたいです」', sales: '「作る側を知っている強みで、お客さまに合う提案をしたいです」', hr: '「働く人の話を聞いて、力を出せる場所を作りたいです」', acc: '「正しい数字で、会社の判断を支えたいです」',
};
function moveInterview() {
  const m = S.move, other = shuffle(Object.keys(ROLES).filter(k => k !== m.role)), who = staffNow()[7].p.name;
  playQuiz(['pl', 'pm'].includes(m.role) ? '昇格の面談' : '異動の面談', '人事の' + who + 'が、ゆっくりうなずいている。', shuffle(MOVE_QS).slice(0, 2).concat({ why: 'その仕事の中身に合った理由だと、本気が伝わる。', strict: 1, q: '「なぜ、' + roleIn(m.role).name + 'なんですか」', a: [MOVE_MOTIVE[m.role], MOVE_MOTIVE[other[0]], MOVE_MOTIVE[other[1]], MOVE_MOTIVE[other[2]]] }), 34, p => {
    const ok = p >= 2; S.t += 30; addSta(-5); m.st = ok ? 'ok' : 'no'; m.day = S.day; S.log.push(roleIn(m.role).name + 'の面談を受けた'); updateHud();
    sheet(ok ? '「いいですね。応援します」' : '「もう少し、準備してみましょうか」', ok ? 'つぎの月曜から、' + roleIn(m.role).name + 'です。' : '今回は見送り。5日たてば、また希望を出せます。', [{ label: 'ありがとうございました', main: 1, on: closeSheet }], starsBox(Math.floor(p)));
  }, ivStage(staffNow()[7].p, '人事の' + who));
}
// 月曜の朝：異動の日
function applyMove() {
  if (!S.move || S.move.st !== 'ok' || weekIdx() !== 0) return null;
  const old = role().name, was = dayPay(rankIdx()); if (!S.did.includes(S.role)) S.did.push(S.role); S.role = S.move.role; S.move = null; S.roleDay = S.day; S.proj = null; addMood(15); S.log.push(role().name + 'に異動した'); remember(role().name + 'になった', 'work');
  return () => sheet('辞令がでました', '今日からあなたは「' + titleNow() + '」です。', [{ label: 'がんばります！', main: 1, on: closeSheet }], listBox([['職種', old + ' → ' + role().name], ['1日のきほん給', yen(was) + ' → ' + yen(dayPay(rankIdx()))]]));
}

// ---- プロジェクトと炎上 ----
// 10日で1つ。前半（要件定義・設計）の見落とし miss が、後半（開発・テスト）の炎上になってあらわれる
const PROJ_DAYS = 10;
const PROJ_NAMES = {
  big: ['水道料金のシステム', '銀行の窓口システム', '病院どうしの連絡網'], sier: ['市場の受注システム', '学校の時間割システム', '工場の在庫システム'], web: ['お知らせ機能の作り直し', '検索をかしこくする計画', '新しいトップ画面'],
  venture: ['お試し版の公開', '投資家に見せる新機能', 'アプリの全面作り直し'], inhouse: ['勤怠システムの入れかえ', '古いサーバーの引っこし', '注文画面の改善'], consul: ['業務の見直し計画', '新しい仕組みの構想', '全社のデータ整理'], game: ['春の大型アップデート', '新作の体験版', '対戦モードの追加'],
};
const PHASES = ['要件定義', '設計', '開発', 'テスト', 'リリース'], phaseOf = d => (craftOf() || { phase: PHASES }).phase[d <= 2 ? 0 : d <= 4 ? 1 : d <= 7 ? 2 : d <= 9 ? 3 : 4];
const newProj = () => ({ n: pick(PROJ_NAMES[myCo().type]), d: 1, miss: 0, fire: 0, burn: 0 });
const projText = () => phaseOf(S.proj.d) + ' ' + S.proj.d + '/' + PROJ_DAYS + '日目' + (S.proj.fire ? '（' + wordOf().now + '）' : '');
const onFire = () => !!(role().proj && S.proj && S.proj.fire);
// 1日の終わりに進める。{ rows, text } を返す
function projDay(sum) { const more = S.biz ? '' : aplDay(sum), r = projStep(sum); r.text += more; return r; }
function projStep(sum) {
  if (S.ch.plan) S.ch.plan.hand += sum;
  if (S.biz) return bizDay(sum);
  if (!role().proj) return { rows: [], text: '' };
  const p = S.proj || (S.proj = newProj()), avg = sum / SLOTS.length, rows = [['プロジェクト', projText()]], W = wordOf(); let text = '', hot = 0;
  if (p.d <= 4) { p.miss += Math.max(0, 2.6 - avg) * (p.d <= 2 ? 1.5 : 1); if (avg < 1.8) text = '\n' + phaseOf(p.d) + 'で、何か見落とした気がする…。'; }
  else if (p.fire) {
    p.burn++;
    if (avg >= 2.3) { p.fire -= S.role === 'pm' || S.role === 'pl' ? 2 : 1; if (p.fire <= 0) { p.fire = 0; S.rec.saved++; p.miss *= 0.4; addMood(8); text = '\n' + W.saved; hot = 1; } else text = '\n' + W.low; }
    else { p.fire = Math.min(3, p.fire + 1); text = '\n' + W.up; }
  } else if (p.d < PROJ_DAYS && Math.random() < p.miss * 0.07 + Math.max(0, myCo().busy - 2) * 0.015) {
    p.fire = 2; addMood(-6); S.log.push('「' + p.n + '」' + W.log); hot = 1; text = '\n' + (p.miss > 1 ? W.miss.replace('{p}', phaseOf(p.d)) : W.sudden);
  }
  if (p.d >= PROJ_DAYS) {
    const k = p.burn === 0 && !p.fire ? 1 : p.burn < 3 && !p.fire ? 0.5 : 0.2, b = Math.round(dayPay(rankIdx()) * k / 100) * 100; earn(b); S.rec.rel++; if (k === 1) S.rec.clean++; addMood(k === 1 ? 15 : 6);
    rows.push([W.rel + '手当', '+' + yen(b)]); hot = 1; S.log.push('「' + p.n + '」' + W.did); text = '\n「' + p.n + '」' + W.out + ' ' + (k === 1 ? W.best : k === 0.5 ? W.good : W.bad); S.proj = null;
  } else p.d++;
  return { rows, text, hot };
}
