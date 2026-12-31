// 町の地図・お店・住人・昇進などの「数字と文章」をまとめた場所。ゲームの味つけはここを変える。
const TOWN_W = 30, TOWN_H = 57;
let MAP_W = TOWN_W, MAP_H = TOWN_H;   // いま居る場面の広さ（場面が変わると入れかわる）
const RIVER = [30, 33];           // 川のはじまりと終わり（橋は BRIDGES の列だけ）
const BRIDGES = [6, 7, 22, 23];
const ROAD_X = [6, 14, 22], ROAD_Y = [6, 14, 22, 39, 49];
const MIN_PER_SEC = 2;            // 現実の1秒 = ゲームの2分
const WORK_START = 9 * 60;

// x,y,w,h はマス目。入口は下側（手前）の真ん中。lv = 町がそのレベルになると建つ。tall = 壁の高さ
const BUILDINGS = [
  { id: 'cityhall', name: 'みなと町役場', x: 8, y: 0, w: 6, h: 5, kind: 'tower', tall: 4.4, wall: '#d9e2e6', roof: '#6d8494', open: [8, 20], verb: '役場に入る' },
  { id: 'station', name: 'みなと駅', x: 24, y: 1, w: 6, h: 4, kind: 'hall', tall: 2.3, wall: '#f1e4cf', roof: '#b5533c', open: [5, 24], verb: '駅に入る' },
  { id: 'school', name: 'みなと小学校', x: 0, y: 8, w: 6, h: 5, kind: 'hall', tall: 3.1, wall: '#f5efe2', roof: '#7f98a8' },
  { id: 'super', name: 'スーパーこまねこ', x: 0, y: 18, w: 5, h: 4, kind: 'shop', tall: 2, wall: '#f7ead0', roof: '#4f9a63', open: [7, 23] },
  { id: 'cafe', name: '喫茶こもれび', x: 16, y: 19, kind: 'shop', wall: '#efd9b8', roof: '#8a5a3c', open: [7, 21] },
  { id: 'furn', name: '家具と雑貨 ころりん堂', x: 19, y: 19, kind: 'shop', wall: '#e4e6ee', roof: '#4a6fa5', open: [10, 20] },
  { id: 'bakery', name: 'パン工房 むぎ', x: 8, y: 19, kind: 'shop', wall: '#fbeed3', roof: '#d08a3a', open: [7, 20] },
  { id: 'home', name: 'わが家', sign: 'ひだまり荘', verb: '家に入る', x: 8, y: 35, w: 5, h: 3, kind: 'apart', tall: 2.4, wall: '#f3dcc0', roof: '#b8553a' },
  { id: 'sento', name: '銭湯 とびうおの湯', sign: 'とびうおの湯', x: 0, y: 25, w: 5, h: 4, kind: 'sento', tall: 1.9, wall: '#f4efe4', roof: '#3d5a73', open: [15, 24], lv: 2 },
  { id: 'flower', name: '花屋 はなうた', x: 11, y: 19, kind: 'shop', wall: '#f6e9ee', roof: '#c9668a', open: [9, 20], lv: 2 },
  { id: 'book', name: '本屋 しおり堂', x: 24, y: 19, kind: 'shop', wall: '#f2e6cf', roof: '#7a4b7d', open: [10, 21], lv: 3 },
  { id: 'izakaya', name: '居酒屋 よりみち', x: 27, y: 19, kind: 'shop', wall: '#d9b48a', roof: '#a33b2e', open: [17, 24], lv: 4 },
  { id: 'shrine', name: 'みなと神社', x: 1, y: 34, w: 4, h: 3, kind: 'shrine', tall: 1.4, wall: '#efe3cc', roof: '#4d6b5e', open: [5, 24], lv: 4 },
  { id: 'mansion', name: 'グランみなと', x: 24, y: 9, w: 5, h: 4, kind: 'tower', tall: 5.6, wall: '#ecdccb', roof: '#a5715a', lv: 5 },
  { id: 'library', name: '町の図書館', x: 8, y: 9, w: 6, h: 4, kind: 'hall', tall: 2.6, wall: '#dfe5dc', roof: '#5f7f6b', open: [9, 21], lv: 6 },
  { id: 'game', name: 'ゲームセンター ピコ', x: 27, y: 26, kind: 'shop', tall: 2.4, wall: '#4d4a78', roof: '#e0607e', open: [10, 24], lv: 7 },
  { id: 'tower', name: 'みなとタワー', x: 16, y: 1, w: 5, h: 4, kind: 'tower', tall: 9, wall: '#d5e2ea', roof: '#c9502c', open: [10, 23], lv: 8 },
  { id: 'home4', name: 'タワーかもめ', x: 0, y: 0, w: 5, h: 5, kind: 'tower', tall: 16, glass: 1, ant: 1.8, wall: '#c7d9e2', roof: '#4a6a80' },
  { id: 'home2', name: 'メゾンかわせみ', x: 16, y: 34, w: 5, h: 4, kind: 'apart', tall: 3.2, wall: '#e9e3ee', roof: '#6b6a94' },
  { id: 'home3', name: '一軒家', x: 24, y: 35, w: 4, h: 3, tall: 1.8, wall: '#fbf3e2', roof: '#3f7f86' },
  { id: 'estate', name: 'なぎさねこ不動産', x: 8, y: 43, kind: 'shop', wall: '#e3efe6', roof: '#4f8f6d', open: [9, 20] },
  { id: 'carshop', name: 'みなとモータース', x: 11, y: 43, kind: 'shop', tall: 2, wall: '#e9edf2', roof: '#c9502c', open: [9, 20] },
  { id: 'h1', x: 0, y: 41, roof: '#c66a4a' }, { id: 'h2', x: 3, y: 41, roof: '#5b87a8' },
  { id: 'h3', x: 0, y: 45, roof: '#6a9a6d' }, { id: 'h4', x: 3, y: 45, roof: '#c98a3f' },
  { id: 'h5', x: 16, y: 41, roof: '#8b6fa0' }, { id: 'h6', x: 19, y: 41, roof: '#c66a4a' },
  { id: 'h7', x: 16, y: 45, roof: '#5b87a8' }, { id: 'h8', x: 19, y: 45, roof: '#c98a3f' },
  { id: 'h9', x: 24, y: 41, roof: '#6a9a6d' }, { id: 'h10', x: 27, y: 41, roof: '#c66a4a' },
  { id: 'h11', x: 24, y: 45, roof: '#5b87a8' },
  // 南の区画：レベル9から少しずつ建つ
  { id: 'cinema', name: '映画館 なみおと座', x: 8, y: 51, w: 6, h: 4, kind: 'hall', tall: 2.8, roof: '#8a4a5c', open: [9, 24], lv: 9 },
  { id: 'gym', name: 'ジム ちからこぶ', x: 24, y: 51, w: 5, h: 4, kind: 'shop', tall: 2.1, roof: '#3f7fb0', open: [6, 23], lv: 11 },
  { id: 'sushi', name: '寿司 いそかぜ', x: 24, y: 26, kind: 'shop', roof: '#2f5f7a', open: [11, 23], lv: 13 },
  { id: 'museum', name: 'みなと美術館', x: 16, y: 9, w: 5, h: 4, kind: 'hall', tall: 3, roof: '#6d8494', open: [9, 19], lv: 16 },
  // 4つのお店が合体してできる（life/mall.js）。それまでは地図に出ない
  { id: 'mall', name: 'ショッピングモール みなと', sign: 'みなとモール', x: 16, y: 17, w: 6, h: 5, kind: 'hall', tall: 3.3, roof: '#c9502c', open: [7, 23], verb: 'モールに入る', lv: 1e9 },
].map(b => Object.assign({ w: 3, h: 3, kind: 'house', name: '住人の家', wall: '#f6ecda', lv: 1, sign: b.name, tall: b.kind === 'shop' ? 1.8 : 1.45 }, b));

// 町の壁の色：白いコンクリートと、あたたかい木の色のお店でそろえる
const SHOP_WALL = ['#dcc096', '#cfae7e', '#e6d3ae'];
function paintWalls(list) { list.forEach((b, i) => { if (b.kind === 'shop' && b.id !== 'game') b.wall = SHOP_WALL[i % 3]; else if (b.kind === 'tower' || b.kind === 'hall') b.wall = ['#eef0f2', '#e2e6ea', '#f1efe9'][i % 3]; else if (b.kind === 'house' || b.kind === 'apart') b.wall = ['#f4f1ea', '#ece6d8', '#e9ecef'][i % 3]; }); }
paintWalls(BUILDINGS);

// 川ぞいの大きな公園（まんなかに噴水の池）。STREET=れんが道の商店街の列（車は入らない）
const STREET = 22, PARK = { x: 8, y: 24, w: 14, h: 6, cx: 15, cz: 27, gate: { x: 15, y: 24 } };
const POND = [[13, 26], [14, 26], [15, 26], [16, 26], [13, 27], [14, 27], [15, 27], [16, 27]];
const LAMPS = [5, 8, 13, 16, 21, 24].flatMap(x => [[x, 5], [x, 13], [x, 21], [x, 38]]).concat([5, 24].flatMap(x => [[x, 28], [x, 46], [x, 55]]), [[14, 47], [21, 46], [21, 55], [12, 24], [17, 24], [9, 29], [20, 29]]);
const TREES = [[1, 16], [4, 16], [8, 16], [10, 16], [12, 16], [13, 17], [16, 16], [18, 16], [20, 16], [25, 16], [28, 16], [8, 17], [24, 17], [29, 17], [5, 1], [5, 4], [21, 2], [21, 4], [13, 8], [21, 9], [21, 12], [16, 8], [18, 8], [29, 9], [29, 12],
  [0, 24], [3, 24], [5, 27], [25, 24], [28, 24], [29, 29], [8, 25], [10, 24], [19, 24], [21, 25], [8, 28], [21, 28], [11, 27], [18, 27], [9, 26], [20, 26],
  [0, 34], [5, 33], [0, 37], [5, 36], [13, 34], [13, 37], [8, 33], [13, 33], [21, 34], [21, 37], [24, 33], [28, 33], [27, 46], [28, 47], [29, 45], [27, 48], [13, 41], [8, 41], [1, 52], [3, 52], [1, 54], [4, 54], [2, 53], [16, 52], [18, 51], [20, 52], [17, 54], [19, 54], [16, 55], [29, 52], [29, 55]];

const TOWN_LEVELS = [0, 30, 90, 170, 270, 390, 530, 700];   // にぎわいポイントの節目。この先もずっと続く（state.js の levelNeed）

// 等級。exp=いる経験 / yr=いる年数（28日=1か月、336日=1年）。両方そろうと上がる
const RANKS = [
  { name: '新人', exp: 0, yr: 0 },
  { name: 'プログラマー', exp: 150, yr: 84 },
  { name: 'システムエンジニア', short: 'SE', exp: 450, yr: 336 },
  { name: 'チームリーダー', short: 'リーダー', exp: 950, yr: 672 },
  { name: 'プロジェクトマネージャー', short: 'PM', exp: 1700, yr: 1344 },
];

const FURNITURE = [
  { id: 'plant', name: '観葉植物', price: 6000, note: '毎朝 気分+5' },
  { id: 'coffee', name: 'コーヒーメーカー', price: 12000, note: '毎朝 体力+8' },
  { id: 'bed', name: 'ふかふかベッド', price: 24000, note: '寝ると体力+15' },
  { id: 'pc', name: '自分用のパソコン', price: 38000, note: 'もらえる経験 1.2倍' },
  { id: 'sofa', name: '大きなソファ', price: 60000, note: '寝る前に 気分+6', big: 1 },
  { id: 'tv', name: '大きなテレビ', price: 95000, note: '休みの朝 気分+8', big: 1 },
  { id: 'desk', name: '広い机と良いいす', price: 130000, note: '在宅の仕事 つかれにくい', big: 1 },
];

const PEOPLE = [
  { name: 'はるさん', job: '同僚エンジニア', home: 'h1', work: 'station', commute: 1, fun: 'cafe', c: '#4c8f8a', hair: '#3a2c28', lines: ['仕様書の「など」って、何が入るんやろね。', '今日は定時で帰るって決めてるんだ。', 'テスト項目、あと200件。のんびりやろう。'] },
  { name: 'げんさん', job: '魚つり名人', home: 'h2', work: 'park', fun: 'super', c: '#a07a3c', hair: '#c9c9c9', lines: ['池の魚は、せかすと逃げるんじゃ。', '若いの、ちゃんと寝とるか？', '昔はここ、ぜんぶ畑だったよ。'] },
  { name: 'みおさん', job: 'スーパーの店員', home: 'h3', work: 'super', fun: 'park', c: '#d0607a', hair: '#5a3524', lines: ['夕方のお惣菜、ねらい目ですよ。', '最近お客さんが増えてうれしいんです。', '自炊、えらいですね。'] },
  { name: 'マスター', job: '喫茶店の主人', home: 'h5', work: 'cafe', fun: 'park', c: '#5b4636', hair: '#8a8580', lines: ['いつもの席、空けてありますよ。', '雨の日のコーヒーも、いいものです。', '朝の一杯、寄っていきませんか。'] },
  { name: 'そうた', job: '小学生', home: 'h4', work: 'school', fun: 'park', c: '#e08a2c', hair: '#2d2a33', small: 1, lines: ['パソコンのお仕事って、ゲームつくるの？', '池にカメがいるんだよ。', '大きくなったら、町長になる！'] },
  { name: 'ゆうこさん', job: 'ころりん堂の店長', home: 'h6', work: 'furn', fun: 'cafe', c: '#4a6fa5', hair: '#6b4028', lines: ['ベッドは人生の3分の1ですからね。', '観葉植物は、水をやりすぎないこと。', '部屋がととのうと、朝が変わりますよ。'] },
  { name: '部長', job: 'あなたの上司', home: 'h7', work: 'station', commute: 1, fun: 'super', c: '#4b5063', hair: '#77736f', lines: ['進捗どう？ いや、急かしてないよ。', '無理な残業はしないでね。ほんとに。', 'お客さん、君の説明ほめてたよ。'] },
  { name: 'なつきさん', job: 'イラストレーター', home: 'h8', work: 'cafe', fun: 'park', c: '#9a6bb0', hair: '#b5673a', lines: ['しめきり？ 知らない言葉ですね。', 'この町の屋根の色、好きなんです。', '夕焼けの時間がいちばん描きたくなる。'] },
  { name: 'つるさん', job: '銭湯の番台', home: 'h3', work: 'sento', fun: 'super', c: '#3d7a94', hair: '#dddddd', lv: 2, lines: ['一番風呂は15時だよ。', '肩、こってるねえ。', '湯上がりは牛乳に決まってる。'] },
  { name: 'りくさん', job: '新入りの後輩', home: 'h1', work: 'station', commute: 1, fun: 'park', c: '#5c9a4a', hair: '#2f2622', lv: 2, lines: ['先輩、結合テストって何と何を結合するんですか？', '名刺、もう使い切りそうです！', 'はじめて「承知しました」って言えました。'] },
  { name: 'しおりさん', job: '本屋の店主', home: 'h5', work: 'book', fun: 'cafe', c: '#7a4b7d', hair: '#3b2b36', lv: 3, lines: ['技術書の棚、ひとつ増やしましたよ。', '読まない本も、いつか読む本です。', '静かな町って、いいですよね。'] },
  { name: 'たけさん', job: '配達員', home: 'h4', work: 'super', fun: 'izakaya', c: '#c24f33', hair: '#2b2623', lv: 3, lines: ['この町の道は、ぜんぶ覚えたよ。', '荷物、置いといたからね。', '家が増えて、いそがしいのなんの。'] },
  { name: '大将', job: '居酒屋の店主', home: 'h2', work: 'izakaya', fun: 'super', c: '#2f4a6b', hair: '#262329', lv: 4, lines: ['お疲れさん！ 焼き鳥あるよ。', '愚痴はここに置いてきな。', '定時の日は早めにおいで。'] },
  { name: 'あやさん', job: 'お客さま企業の担当', home: 'mansion', work: 'station', commute: 1, fun: 'book', c: '#c98aa0', hair: '#4a2f27', lv: 5, lines: ['引っ越してきちゃいました。住みやすくて。', '先日の画面、使いやすかったです。', '仕様変更…は、今日は言いません。'] },
  { name: 'かおり先生', job: '小学校の先生', home: 'h9', work: 'school', fun: 'bakery', c: '#5f8fc0', hair: '#4a3026', lines: ['子どもたちの自由研究、パソコンが人気なんです。', '廊下は走らない。大人もですよ。', '給食の揚げパン、最高でした。'] },
  { name: 'ひな', job: '小学生', home: 'h9', work: 'school', fun: 'park', c: '#e88aa0', hair: '#6b4028', small: 1, lines: ['ミケ、見なかった？', 'かけ算、7の段がむずかしい。', 'お花屋さんになりたいな。'] },
  { name: 'りょう', job: '小学生', home: 'h10', work: 'school', fun: 'park', c: '#4aa080', hair: '#2b2623', small: 1, lines: ['電車、先頭がいちばんかっこいい！', 'かけっこ、クラスで2番だった。', '橋の上から石なげちゃだめなんだよ。'] },
  { name: '駅長さん', job: 'みなと駅の駅長', home: 'h10', work: 'station', fun: 'cafe', c: '#2f3f66', hair: '#55504e', lines: ['本日も時間どおりです。', 'お休みの日は、となり町までどうぞ。', '終電にはお気をつけて。'] },
  { name: 'こむぎさん', job: 'パン職人', home: 'h11', work: 'bakery', fun: 'park', c: '#f0d9a8', hair: '#a5643a', lines: ['朝4時から焼いてます。', 'あんパンは、つぶあん派です。', '橋をわたって通勤してるんですよ。'] },
  { name: 'とめさん', job: 'ご近所の物知り', home: 'h2', work: 'park', fun: 'bakery', c: '#8f7fa8', hair: '#e4e0dc', lines: ['この川で、むかしは泳いだもんだよ。', 'あんた、ごはん食べてるかい？', '町に人が増えて、うれしいねえ。'] },
  { name: 'ミケ', job: '公園のねこ', home: 'h1', work: 'park', fun: 'park', c: '#f3ead8', hair: '#d08a3a', cat: 1, lines: ['にゃあ。', '……（こちらをじっと見ている）', 'ごろごろ、ごろごろ。'] },
  { name: 'ハナさん', job: '花屋の店主', home: 'h8', work: 'flower', fun: 'cafe', c: '#c9668a', hair: '#7a4a34', lv: 2, lines: ['デスクに一輪、どうですか。', 'ひまわりは、朝がいちばん元気。', '花言葉？ お店でこっそり教えます。'] },
  { name: '神主さん', job: 'みなと神社の神主', home: 'h7', work: 'shrine', fun: 'cafe', c: '#eef0f2', hair: '#3a3a42', lv: 4, lines: ['リリースの前に、お参りの人が多いんです。', '落ち葉は、掃いても掃いても。', '大吉は、わりと入ってますよ。'] },
  { name: 'ゆきさん', job: 'デザイナー', home: 'mansion', work: 'station', commute: 1, fun: 'flower', c: '#6fb3b8', hair: '#8a5a3c', lv: 5, lines: ['ボタンの角、あと2ピクセル丸くしたい。', '部屋から川が見えるんです。', '余白は、サボってるんじゃないんですよ。'] },
  { name: 'ふみさん', job: '図書館の司書', home: 'h6', work: 'library', fun: 'bakery', c: '#5f7f6b', hair: '#5a4a44', lv: 6, lines: ['返却は、ゆっくりでも必ず。', '静かに本をめくる音が好きです。', '町の昔の写真、見ていきますか。'] },
  { name: 'カイくん', job: '大学生', home: 'mansion', work: 'library', fun: 'cafe', c: '#d9a03a', hair: '#3f2f2a', lv: 6, lines: ['就活、SIerも気になってます。', '卒論、まだ題名だけです。', 'レポートって、なんで前日に始まるんでしょうね。'] },
  { name: 'レトロ店長', job: 'ゲームセンターの店長', home: 'mansion', work: 'game', fun: 'izakaya', c: '#7a4fc0', hair: '#e0607e', lv: 7, lines: ['ハイスコア、まだ破られてないよ。', 'レバーは、やさしく。', '仕事帰りの1回が、いちばん燃える。'] },
  { name: 'なみさん', job: '映画館の支配人', home: 'h2', work: 'cinema', fun: 'bakery', c: '#8a4a5c', hair: '#3a2f2c', lv: 9, lines: ['まんなかの列が、おすすめです。', '予告編がいちばん好き、という人もいます。', '明かりが消える瞬間が、たまらないんです。'] },
  { name: 'げんさん', job: '寿司職人', home: 'h1', work: 'sushi', fun: 'sento', c: '#f4f6f8', hair: '#2d3038', lv: 13, lines: ['今日はいいのが入ってるよ。', '包丁は、毎日といでる。', 'しょうゆは、ちょんとつけるだけ。'] },
  { name: '町長さん', job: '町長', home: 'h5', work: 'tower', fun: 'shrine', c: '#3b4256', hair: '#b9b4ae', lv: 8, lines: ['あなたが寄り道してくれたおかげです。', 'タワーから見る夕焼けは自慢です。', 'つぎは何を建てましょうかねえ。'] },
];

// ---- 仕事ミニゲームの問題 ----
const ODD_PAIRS = [['O', '0'], ['l', '1'], ['ソ', 'ン'], ['シ', 'ツ'], ['{', '('], ['==', '='], [';', ':'], ['未', '末'], ['ロ', 'コ'], ['bug', 'dug'], ['人', '入'], ['&&', '&']];

const ORDER_SETS = [
  { t: 'システム開発の流れ', s: ['要件定義', '基本設計', '詳細設計', 'プログラミング', '単体テスト', '結合テスト', 'リリース'] },
  { t: '障害の連絡がきた！', s: ['何が起きているか確認する', '上司と関係者に知らせる', '影響の範囲を調べる', '応急処置をする', '再発防止策をまとめる'] },
  { t: '本番リリースの日', s: ['手順書を作る', '手順書をレビューしてもらう', 'バックアップを取る', '新しいプログラムを入れる', '動作を確認する', '完了を報告する'] },
  { t: 'お客さまとの打合せ', s: ['議題を決めて案内を送る', '会議室に集まる', '話を聞いてメモを取る', '決まったことを読み合わせる', '議事録を送る'] },
];

// 最初の選択肢が正解（表示するときに混ぜる）
const TALKS = [
  { q: '「画面を、いい感じに速くしてほしいんです」', a: ['どの画面が何秒なら良いか確認する', 'ぜんぶの画面を作り直すと約束する', '「いい感じですね」とメモする'] },
  { q: '「前のシステムと同じでいいです」', a: ['いまの機能を一緒に洗い出す', 'では何も聞かずに作ります', '前のシステムを見なかったことにする'] },
  { q: '「簡単な修正だから、明日までにできますよね？」', a: ['影響を調べてから返事の期限を伝える', '調べずに「できます」と言う', '聞こえなかったふりをする'] },
  { q: '「ユーザーは、だいたい100人くらいかな」', a: ['一番混む時の人数と今後の増え方を聞く', '100人ちょうどで止まるように作る', '「だいたい」と設計書に書く'] },
  { q: '「言ってなかったけど、スマホでも使います」', a: ['必要な画面と、費用や日程への影響を相談する', '無料で全部やると即答する', 'スマホを使わないようお願いする'] },
  { q: '「エラーが出たけど、何て書いてあったかは忘れました」', a: ['いつ、どの操作で出たかを聞き記録を調べる', '気のせいだと伝える', 'もう一度壊してもらう'] },
  { q: '「このボタン、赤がいいという人と青がいいという人がいて」', a: ['誰が最終決定するかを確認する', '間を取って紫にしておく', '赤と青のボタンを2つ置く'] },
  { q: '「データは消えないようにしてください」', a: ['バックアップの間隔と復旧の時間を決める', '絶対に消えないと約束する', '消すボタンだけ外しておく'] },
];
