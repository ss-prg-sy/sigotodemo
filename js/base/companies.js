// 会社の名簿。すべてこのゲームのために考えた架空の会社。1行ふやせば会社がふえる
const CO_TYPES = {
  big: { name: '大手SIer', c: '#3f6f9e', about: '大きな案件をたくさんの人でまとめる。調整と書類が多く、PL・PMへの道が太い。' },
  sier: { name: '中小SIer', c: '#4f8f7a', about: 'お客さまの近くで、設計から運用まで幅広く手がける。案件ごとに現場が変わることも。' },
  web: { name: '自社サービス', c: '#d0743c', about: '自分たちのアプリを育てる。使う人の反応がすぐ返ってくる。' },
  venture: { name: 'ベンチャー', c: '#c9506a', about: '少人数で何でもやる。当たれば大きく、波も大きい。' },
  inhouse: { name: '社内SE', c: '#7a7f52', about: 'ふつうの会社のIT担当。社内の「助けて」にこたえる。' },
  consul: { name: 'ITコンサル', c: '#5d5a94', about: 'お客さまの課題をほどいて提案する。給料は高め、体力勝負。' },
  game: { name: 'ゲーム会社', c: '#a0528f', about: '作品を作って世に出す。発売前はとにかく忙しい。' },
};
// 会社さがしの業界。ITは会社が多いので、中でさらに種類をえらぶ。IT以外は trade.js・desk.js が CO_TYPES に足す
const IT_TYPES = Object.keys(CO_TYPES), FIELD_ABOUT = 'アプリやシステムを作って、くらしを便利にする。種類によって、働き方も給料もちがいます。';
const coKind = k => k === 'it' ? { name: 'IT企業', about: FIELD_ABOUT } : CO_TYPES[k], inKind = (c, k) => k === 'it' ? IT_TYPES.includes(c.type) : c.type === k;
const kindRows = (l, note, open) => l.map(k => { const all = COMPANIES.filter(c => inKind(c, k)); return { label: coKind(k).name, note: note(all) + '/' + all.length + '社', on: () => open(k) }; });
// 名前, タイプ, 人数, 平均年収(万円), 忙しさ, 成長, 安定（1〜5）, 必要な経験, ひとこと
const COMPANIES = [
  ['オオクジラ総合システム', 'big', 12000, 680, 3, 3, 5, 700, '町の水道から銀行まで、名前の出ない大仕事。'],
  ['ドッシリ情報サービス', 'big', 8600, 640, 3, 2, 5, 600, '石橋をたたいて、たたいた記録も残す。'],
  ['ヤマネコデータワークス', 'big', 5400, 700, 4, 4, 4, 850, '夜も動くシステムを、夜も見守る。'],
  ['カワウソ・ソリューションズ', 'big', 3900, 620, 3, 3, 4, 500, '役所のシステムなら、ここ。'],
  ['ツキノワ基盤システム', 'big', 7200, 730, 4, 3, 5, 1000, 'サーバー室の床の冷たさを知る人たち。'],
  ['かもめ坂システムズ', 'sier', 140, 420, 3, 3, 3, 0, '小さいけれど、面倒見がいい。'],
  ['シッポフリ情報技研', 'sier', 85, 370, 4, 3, 2, 0, '呼ばれたら、しっぽをふって駆けつける。'],
  ['マルメガネ・ソフト', 'sier', 210, 480, 2, 2, 4, 120, '残業を減らすのが社長の趣味。'],
  ['ヒツジ雲テクニカ', 'sier', 320, 500, 3, 3, 3, 200, '病院と学校のシステムに強い。'],
  ['ドングリ開発工房', 'sier', 38, 390, 3, 4, 2, 0, '全員で机を囲んで、全員で作る。'],
  ['ポストノシタ', 'web', 260, 640, 3, 5, 3, 550, '近所のゆずりあいアプリ。毎週新しい機能が出る。'],
  ['モグモグログ', 'web', 180, 600, 3, 4, 3, 450, '献立を考えてくれるアプリの会社。'],
  ['フンフンメロディ', 'web', 95, 570, 2, 4, 3, 400, '鼻歌から曲をさがすサービスを運営。'],
  ['アサネボウ', 'web', 60, 540, 2, 3, 2, 300, '目ざましアプリの会社。始業は11時。'],
  ['ヨリミチマップ', 'web', 140, 620, 3, 5, 3, 500, 'まっすぐ帰らないための地図。'],
  ['ロケットエンピツ', 'venture', 14, 470, 5, 5, 1, 250, '先週と今週で、作っているものがちがう。'],
  ['ゼロニイチ製作所', 'venture', 9, 440, 5, 5, 1, 150, '社長も一緒にトイレ掃除。'],
  ['ソラトブ宅配便', 'venture', 32, 560, 4, 5, 2, 600, 'ドローンで荷物を運びたい人たち。'],
  ['ムシメガネAI', 'venture', 21, 850, 5, 5, 1, 1200, '工場の小さなキズを見つけるAI。'],
  ['タネマキ', 'venture', 17, 480, 4, 4, 2, 200, '農家さんの毎日を、スマホで軽くする。'],
  ['フタアケべんとう', 'inhouse', 900, 470, 2, 2, 4, 250, '注文システムを守る。昼は社割弁当。'],
  ['カタコト鉄道グループ', 'inhouse', 6500, 600, 2, 2, 5, 650, '時刻表のうらがわを支える。'],
  ['ウツラウツラ寝具', 'inhouse', 1200, 480, 1, 2, 4, 300, '昼寝の部屋がある、ふとん屋さんのIT部。'],
  ['ミツバチ製菓', 'inhouse', 2100, 500, 2, 3, 4, 350, '工場の機械と、お菓子の香りに囲まれて。'],
  ['オモイデ百貨店', 'inhouse', 3300, 500, 3, 2, 4, 400, '古いレジを新しくする大仕事のまっさい中。'],
  ['キリヒラク・アドバイザリー', 'consul', 2400, 980, 5, 4, 4, 1500, '資料は美しく、結論から。'],
  ['サカダチ総研', 'consul', 780, 900, 4, 4, 3, 1200, 'みんなが見落とす角度から考える。'],
  ['ハシワタシ・コンサルティング', 'consul', 420, 800, 4, 4, 3, 900, '現場と経営のあいだに立つ。'],
  ['ヨナガノチエ戦略室', 'consul', 130, 1100, 5, 5, 2, 1900, '夜ふかしの知恵者たち。少数精鋭。'],
  ['マイゴノトモ・パートナーズ', 'consul', 1500, 850, 4, 3, 4, 1000, '迷った会社の、最初の相談先。'],
  ['ドットの森', 'game', 75, 460, 4, 4, 2, 350, '小さな絵で、大きな冒険を。'],
  ['ネムレナイ遊戯', 'game', 480, 580, 5, 4, 3, 800, 'その名のとおり、発売前は眠れない。'],
  ['コタツゲームス', 'game', 22, 410, 3, 4, 1, 200, '家族で遊べるゲームだけを作る。'],
  ['キンイロコントローラ', 'game', 1600, 700, 4, 4, 4, 1300, '世界中で遊ばれる大作の会社。'],
  ['ピコピコ堂', 'game', 110, 450, 3, 3, 3, 400, '昔ながらの遊びごこち、ひとすじ。'],
  // ここから IT以外。上の35社の順番は変えない（セーブは番号で会社をおぼえている。うしろに足すのは、下の BASE_CO と moveCo が番号をずらしてくれる）
  ['コンガリ製パン', 'food', 3600, 590, 3, 3, 5, 650, '町じゅうの朝ごはんを焼く。工場にも、いいにおい。'],
  ['ヒトツブノマメ食品', 'food', 1400, 540, 3, 3, 4, 450, '豆だけで、100種類のおかずを作った会社。'],
  ['オカワリ三杯亭', 'food', 820, 410, 4, 4, 3, 120, '定食のお店を40けん。店長への道が早い。'],
  ['ヒルノネコ珈琲', 'food', 240, 390, 3, 4, 3, 80, 'ねこ舌のための、ぬるめのコーヒーが名物。'],
  ['オヤツノジカン工房', 'food', 45, 370, 3, 5, 2, 0, '3時にいちばんいそがしい、焼き菓子の店。'],
  ['ハルカゼ県庁', 'hall', 4200, 610, 3, 2, 5, 850, '道も川も学校も。町と町をつなぐ役場。'],
  ['アサツユ区役所', 'hall', 1300, 570, 2, 2, 5, 550, 'ここに来ればわかる、と言われる窓口が目標。'],
  ['ジャグチ水道局', 'hall', 420, 550, 2, 2, 5, 400, 'ひねれば出る、を守りつづける。'],
  ['ハナミチ観光局', 'hall', 90, 460, 3, 3, 4, 220, '何もないと言われた町の、いい所を100こ見つけた。'],
  ['シオリ図書館機構', 'hall', 150, 430, 1, 2, 4, 160, '町の図書館を、まとめて動かす静かな職場。'],
  ['ドンブリコ銀行', 'bank', 9800, 820, 4, 3, 5, 1250, '川を流れるほど大きい、と言われる銀行。'],
  ['ハマグリノクチ銀行', 'bank', 2600, 690, 3, 2, 4, 750, '口がかたいのが、いちばんのじまん。'],
  ['コブタノオナカ貯金', 'bank', 240, 700, 3, 5, 3, 700, '窓口より、スマホのほうが得意な新しい銀行。'],
  ['キツツキ信用金庫', 'bank', 720, 540, 3, 2, 4, 350, '自転車で、商店街を1けんずつ。'],
  ['アマヤドリ信用組合', 'bank', 110, 450, 2, 2, 4, 60, '困ったときに、ひと休みできる場所。'],
  ['イワオコシ建設', 'build', 8200, 760, 4, 3, 5, 1000, '橋もトンネルも、100年使えるように。'],
  ['アリノギョウレツ土木', 'build', 1900, 610, 3, 3, 4, 500, '小さな力を集めて、大きな道を作る。'],
  ['ハシゴノウエ設計', 'build', 70, 560, 4, 4, 3, 380, '現場がすきすぎる設計事務所。'],
  ['ヤジロベエ工務店', 'build', 130, 490, 3, 2, 3, 100, '家は、つりあいが大事。'],
  ['トンカチノオト組', 'build', 36, 430, 3, 4, 2, 0, '町の修理なら、まずここに電話。'],
].map(([name, type, people, pay, busy, grow, stable, need, catchy], i) => ({ id: i, name, type, people, pay, busy, grow, stable, need, catchy }));
const BASE_CO = COMPANIES.length, OLD_CO = 35;          // もとからある会社の数（作った会社の番号は、このうしろ） / IT以外の会社を足す前の数
// 会社の立ち位置。flow=商流（お客さまから仕事がどう届くか） / phase=おもに担当する工程 / wage=給与のタイプ / mix=回ってきやすい仕事
const FLOW = { prime: '元請け', second: '2次請け', third: '3次請け', own: '自社の作品・サービス', user: '発注する側', face: '町の人に直接' };
const PHASE = { up: '企画〜要件定義', high: '要件定義〜基本設計', mid: '基本設計〜テスト', low: '詳細設計〜テスト', test: 'プログラミング〜運用', all: '企画〜運用まで全部', order: '企画・発注と運用' };
const WAGE = { ot: '残業代が全部出る', fixed: 'みなし残業こみ', annual: '年俸制（成果しだい）' };
const STAND = {
  big: { flow: 'prime', phase: 'high', wage: 'ot', mix: { order: 3, talk: 3, bug: 1, server: 1 } },
  sier: { flow: 'second', phase: 'low', wage: 'ot', mix: { order: 1, talk: 1, bug: 2, server: 2 } },
  web: { flow: 'own', phase: 'all', wage: 'fixed', mix: { order: 2, talk: 1, bug: 3, server: 2 } },
  venture: { flow: 'own', phase: 'all', wage: 'fixed', mix: { order: 1, talk: 1, bug: 1, server: 1 } },
  inhouse: { flow: 'user', phase: 'order', wage: 'ot', mix: { order: 2, talk: 3, bug: 1, server: 3 } },
  consul: { flow: 'prime', phase: 'up', wage: 'annual', mix: { order: 3, talk: 5, bug: 1, server: 1 } },
  game: { flow: 'own', phase: 'all', wage: 'fixed', mix: { order: 2, talk: 1, bug: 4, server: 1 } },
  food: { flow: 'face', phase: 'all', wage: 'ot', mix: { order: 2, talk: 2, bug: 2, server: 4 } },
  hall: { flow: 'face', phase: 'all', wage: 'ot', mix: { order: 2, talk: 3, bug: 3, server: 3 } },
  bank: { flow: 'face', phase: 'all', wage: 'ot', mix: { order: 1, talk: 3, bug: 3, server: 3 } },
  build: { flow: 'prime', phase: 'all', wage: 'ot', mix: { order: 2, talk: 1, bug: 3, server: 3 } },
};
// IT以外の会社の時間。start=始まり / end=終わり / wake=仕事の日に起きる時間 / rest=休みの曜日（ないときは土日。2=水、3=木）
const HOURS = { food: { start: 600, end: 1140, wake: 480, rest: [2, 3] }, hall: { start: 510, end: 1035, wake: 390 }, bank: { start: 510, end: 1050, wake: 390 }, build: { start: 480, end: 1020, wake: 360 } };
const LOW_MIX = { order: 1, talk: 1, bug: 4, server: 4 };
const STAND_BY_NAME = {     // 同じタイプの中での例外
  'マルメガネ・ソフト': { flow: 'prime', phase: 'mid' }, 'ヒツジ雲テクニカ': { flow: 'prime', phase: 'mid' },
  'シッポフリ情報技研': { flow: 'third', phase: 'test', mix: LOW_MIX }, 'ドングリ開発工房': { flow: 'third', phase: 'test', mix: LOW_MIX },
  'ピコピコ堂': { flow: 'second', phase: 'low', wage: 'ot' }, 'ムシメガネAI': { wage: 'annual' }, 'アリノギョウレツ土木': { flow: 'second' }, 'トンカチノオト組': { flow: 'second' },
};
COMPANIES.forEach(c => Object.assign(c, STAND[c.type], HOURS[c.type], STAND_BY_NAME[c.name]));
const WEEKEND = [5, 6], offDays = c => c.rest || WEEKEND, restText = c => offDays(c).map(i => WEEK[i] + '曜').join('・');
// 働き方。days=週に何日まで在宅できるか / flex=10時までに来ればよい（9時間後に帰れる）
const STYLE = {
  office: { name: '毎日出社' }, flex: { name: 'フレックス（出社）', flex: 1 }, fix2: { name: '週2日リモート', days: 2 }, fix3: { name: '週3日リモート', days: 3 },
  flex2: { name: 'フレックス＋週2リモート', days: 2, flex: 1 }, flex3: { name: 'フレックス＋週3リモート', days: 3, flex: 1 }, remote: { name: 'フレックス＋ほぼリモート', days: 5, flex: 1 },
};
const STYLE_OF = { big: 'flex3', sier: 'office', web: 'flex3', venture: 'office', inhouse: 'flex2', consul: 'flex3', game: 'flex2', food: 'office', hall: 'office', bank: 'office', build: 'office' };
const STYLE_BY_NAME = {
  'ドッシリ情報サービス': 'flex2', 'ツキノワ基盤システム': 'flex2', 'カワウソ・ソリューションズ': 'office',
  'ヒツジ雲テクニカ': 'flex2', 'マルメガネ・ソフト': 'fix2', 'フンフンメロディ': 'remote', 'ヨリミチマップ': 'remote', 'アサネボウ': 'fix3',
  'ロケットエンピツ': 'remote', 'タネマキ': 'remote', 'ムシメガネAI': 'flex3', 'ゼロニイチ製作所': 'flex',
  'フタアケべんとう': 'fix2', 'ウツラウツラ寝具': 'flex3', 'オモイデ百貨店': 'office', 'ハシワタシ・コンサルティング': 'flex2',
  'ネムレナイ遊戯': 'flex', 'キンイロコントローラ': 'flex3', 'コタツゲームス': 'remote', 'ピコピコ堂': 'office', 'ドンブリコ銀行': 'fix2', 'コブタノオナカ貯金': 'fix3', 'アサツユ区役所': 'fix2', 'ハルカゼ県庁': 'fix2', 'ハシゴノウエ設計': 'fix2',
};
// 待遇。home=住宅手当（4週ごと） / bonus=ボーナス（8週ごと、きほん給の何日ぶんか）
const PERK_OF = { big: [20000, 10], sier: [0, 2], web: [5000, 4], venture: [0, 0], inhouse: [12000, 6], consul: [10000, 0], game: [0, 4], food: [0, 2], hall: [12000, 9], bank: [12000, 8], build: [10000, 6] };
const PERK_BY_NAME = { 'マルメガネ・ソフト': [6000, 4], 'ヒツジ雲テクニカ': [6000, 5], 'シッポフリ情報技研': [0, 1], 'ドングリ開発工房': [0, 1], 'キンイロコントローラ': [12000, 8], 'コンガリ製パン': [12000, 7], 'ヒトツブノマメ食品': [8000, 5], 'アマヤドリ信用組合': [4000, 5], 'ヤジロベエ工務店': [0, 3], 'トンカチノオト組': [0, 2] };
// 有休：入社した日にまとめてもらい、そのあとは4週ごとに少しずつふえる（1年＝4週×13回）。長く勤めるほど、安定した会社ほど多い
const REST_YEAR = [11, 12, 14, 16, 18, 20], REST_MAX = 40;
const restPlus = c => c.stable >= 5 ? 5 : c.stable >= 4 ? 3 : 0, restFirst = c => 10 + restPlus(c), restYear = (c, y) => REST_YEAR[Math.min(y, REST_YEAR.length - 1)] + restPlus(c);
function restGain(c, days) { const k = Math.max(0, Math.floor(days / 28)), n = restYear(c, Math.floor(k / 13)), i = k % 13; return Math.ceil(n * (i + 1) / 13) - Math.ceil(n * i / 13); }
const perkText = c => (c.home ? '住宅手当' + c.home / 10000 + '万円' : '住宅手当なし') + '・' + (c.bonus ? 'ボーナス' + (c.bonus >= 8 ? '多め' : c.bonus >= 4 ? 'あり' : '少し') : 'ボーナスなし') + '・有休' + restFirst(c) + '日';
COMPANIES.forEach(c => { c.style = STYLE_BY_NAME[c.name] || STYLE_OF[c.type]; [c.home, c.bonus] = PERK_BY_NAME[c.name] || PERK_OF[c.type]; });
const standRows = c => [['立場（商流）', FLOW[c.flow]], ['担当する工程', phaseText(c)], ['給与のタイプ', WAGE[c.wage]], ['働き方', STYLE[c.style].name], ['休み', restText(c)], ['待遇', perkText(c)]];
const WORDS = [
  ['商流', '仕事が届くまでの順番。お客さまから直接受けるのが「元請け」、そこから分けてもらうのが「2次請け」「3次請け」。元に近いほど、給料は高くなりやすい。'],
  ['平均年収', 'その会社で働く人みんなの平均。1年目はこれより低く、経験をつむと近づいて、上の役職になるとこえる。'],
  ['工程', '企画 → 要件定義 → 設計 → プログラミング → テスト → 運用、という流れ。前のほうを「上流」、後ろのほうを「下流」と呼ぶ。'],
  ['残業代が全部出る', '残業したぶんだけ、お金が増える。'],
  ['みなし残業こみ', 'きほん給に、残業代が先に入っている。残業は月10回をこえたぶんから追加で出る。早く帰るほどおトク。'],
  ['フレックス', '10時から15時に仕事をしていれば、始まりと終わりを自分で決められる。早く始めた日は、早く帰れる。'],
  ['リモート', '家や喫茶店で働ける。通勤がないぶん、体力と時間が残る。サーバー点検の当番の日は出社。'],
  ['待遇', '住宅手当は4週ごと、ボーナスは8週ごとの土曜の朝に入る。大きい会社ほど手厚い。'],
  ['有休', '休んでも、その日のきほん給がもらえる休み。入社した日にまとめてもらえて、4週ごとに少しずつふえる。40日まで貯まる。'],
  ['年俸制', '残業代はないかわりに、できばえの手当が大きい。'],
  ['休み', 'たいていは土曜と日曜。お店・飲食の会社は、土日がいちばんいそがしいので、水曜と木曜が休み。'],
];
const MY_FIRST = COMPANIES.findIndex(c => c.name === 'かもめ坂システムズ');
COMPANIES.find(c => c.name === 'アサネボウ').start = 11 * 60;
const isFlex = () => !!STYLE[myCo().style].flex;
const startAt = () => myCo().start || (isFlex() ? 10 * 60 : WORK_START);
// 終わりの時間。フレックスは、始めてから9時間後（16〜19時）
const endAt = () => S.biz && S.work ? Math.max(18 * 60, Math.min(20 * 60, S.work.inT + 60)) : isFlex() && S.work ? clamp(Math.ceil((S.work.inT + 540) / 10) * 10, 16 * 60, 19 * 60) : myCo().end || 18 * 60;
const wakeAt = () => myCo().wake || 7 * 60;
const startText = c => c.id === -1 ? '社長は自由' : STYLE[c.style].flex ? '10:00までに' : clockText(c.start || WORK_START);
// 年収（万円）。会社の数字は「社員みんなの平均年収」。1年目はそれより低く、3つ目の等級で平均に並び、その上でこえる
const RANK_OVER = [0, 0, 1, 1.25, 1.55];
const rankPay = (c, g) => { const first = 285 + (c.pay - 420) * 0.4; return g === 0 ? first : g === 1 ? (first + c.pay) / 2 : c.pay * RANK_OVER[g]; };
const yearPay = (c, k, sal, g) => c.id === -1 ? S.biz ? S.biz.sal : 240 : Math.round(rankPay(c, g == null ? rankIdx() : g) * (ROLES[k] || ROLES.dev).pay * (sal || 1));
const firstPay = c => yearPay(c, 'dev', 1, 0);
// できばえ手当が、きほん給の何割か（星6つのとき）。営業と年俸制は大きい
const skillPart = (c, k) => (ROLES[k] || ROLES.dev).rate || (c.wage === 'annual' ? 0.2 : 0.1);
// 1日のきほん給 = 年収 ÷（働く260日 ＋ ボーナスの日数）。毎日もらうお金を1年ぶん足すと、だいたい年収になる
const dayPayOf = (c, k, sal, g) => Math.round(yearPay(c, k, sal, g) * 10000 / ((260 * (1 + skillPart(c, k))) + 6.5 * c.bonus) / 100) * 100;
const dayPay = r => dayPayOf(myCo(), S.role, S.sal, r);
const skillPay = (base, stars) => Math.round(base * skillPart(myCo(), S.role) * stars / 6 / 10) * 10;
const FIXED_OT = 10;                      // みなし残業にふくまれる回数（4週ごと）
const otMonth = () => Math.floor((S.day - 1) / 28);
const otCount = () => S.ot && S.ot.m === otMonth() ? S.ot.n : 0;
function overtimePay(base) {
  if (myCo().wage === 'annual' || myCo().wage === 'fixed' && otCount() < FIXED_OT) return 0;
  return Math.round(base / 2 / 100) * 100;
}
const myCo = () => COMPANIES[S.company] || COMPANIES[MY_FIRST];
