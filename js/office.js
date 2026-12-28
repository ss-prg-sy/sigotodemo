// 会社の中：席・会議室・サーバー室・休憩室と、同僚たち
const OFFICE_W = 24, OFFICE_H = 16;
const OFFICE = [
  { id: 'elev', name: 'エレベーター', x: 0, y: 10, w: 4, h: 3, tall: 1.9, door: { x: 2, y: 13 }, verb: 'エレベーターに乗る' },
  { id: 'desk', name: '自分の席', x: 11, y: 8, w: 1, h: 1, tall: 0.8, door: { x: 11, y: 9 }, face: 'up', sit: 1, verb: '席にすわる' },
  { id: 'meet', name: '会議室A', x: 2, y: 1, w: 3, h: 2, tall: 0.5, door: { x: 5, y: 2 }, face: 'left', verb: '打合せの席につく' },
  { id: 'board', name: 'ホワイトボード', x: 10, y: -0.4, w: 3, h: 0.4, tall: 1.7, door: { x: 11, y: 0 }, face: 'up', verb: 'ホワイトボードを使う' },
  { id: 'server', name: 'サーバー室', x: 15, y: 0, w: 3, h: 1, tall: 1.7, door: { x: 16, y: 1 }, face: 'up', verb: 'サーバーを見る' },
  { id: 'vend', name: '自動販売機', x: 19, y: 0, w: 1, h: 1, tall: 1.6, door: { x: 19, y: 1 }, face: 'up', open: [0, 24], verb: '飲みものを買う' },
  { id: 'coffee', name: '休憩室のコーヒー', x: 20, y: 0, w: 2, h: 1, tall: 0.9, door: { x: 21, y: 1 }, face: 'up', open: [0, 24], verb: 'ひと休みする' },
].map(b => Object.assign({ lv: 1, spot: 1 }, b));
const ISLANDS = [[5, 7], [10, 7], [15, 7], [10, 12], [15, 12]];     // 机の島（3人ずつ向かい合わせ）の左上
const OFFICE_BLOCK = [[2, 1, 3, 2], [10, 1, 2, 2], [22, 1, 2, 1], [22, 3, 2, 1], [20, 8, 2, 1], [5, 13, 2, 1], [23, 11, 1, 2], [0, 6, 1, 1], [23, 5, 1, 1], [8, 15, 1, 1], [22, 15, 1, 1], [0, 15, 1, 1], [0, 0, 1, 1]];
const PART_X = [7, 14, 18], PART_DOOR = [5, 9, 16, 21];             // 仕切りのある列と、部屋の出入り口
const REST = [[19, 2], [20, 3], [21, 2], [20, 2], [19, 3]];

function officeSolid(x, y) {
  if (y === 4 && !PART_DOOR.includes(x)) return true;
  if (PART_X.includes(x) && y < 4) return true;
  if (ISLANDS.some(([a, b]) => x >= a && x < a + 3 && y >= b && y < b + 2)) return true;
  if (OFFICE_BLOCK.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)) return true;
  return STAFF.some(s => s.seat[0] === x && s.seat[1] === y);
}
const townie = name => PEOPLE.find(p => p.name === name);
const STAFF = [
  { p: townie('はるさん'), seat: [10, 9, 'up'] },
  { p: townie('りくさん'), seat: [12, 9, 'up'] },
  { p: townie('ゆきさん'), seat: [16, 9, 'up'] },
  { p: townie('部長'), seat: [20, 7, 'down'] },
  { p: { name: 'みなみPL', job: 'チームリーダー', c: '#b5563f', hair: '#3a2a26', lines: ['まず全体を見て、それから細部ね。', '困ったら5分で声をかけて。1時間は悩まないで。', 'PLの仕事は、みんなが迷わない地図を描くこと。'] }, seat: [11, 6, 'down'] },
  { p: { name: 'くろださん', job: 'プロジェクトマネージャー', c: '#3f4a5c', hair: '#8a8580', lines: ['予算と納期と人。この3つと毎日にらめっこです。', 'お客さまと約束する前に、チームに聞く。これだけは守ってます。', '進捗90%が、いちばんあやしいんですよ。'] }, seat: [10, 6, 'down'] },
  { p: { name: 'ももさん', job: '総務', c: '#e0909c', hair: '#6b4028', lines: ['おはようございます！ 今日もいってらっしゃい。', '備品がなくなったら、私までどうぞ。', '受付からは、みんなの顔色がよく見えるんですよ。'] }, seat: [5, 12, 'down'] },
  { p: { name: 'あおいさん', job: '人事', c: '#6f9fc4', hair: '#4a3026', lines: ['この季節は、面接つづきなんです。', '異動の希望、年に一度は聞かせてくださいね。', '採用って、会社の未来を選ぶ仕事だと思ってます。'] }, seat: [15, 6, 'down'] },
  { p: { name: 'たくみさん', job: '営業', c: '#2f5f9e', hair: '#2b2623', lines: ['新しい案件、取れそうです！ …納期は短めです。', '開発のみんなのおかげで、胸を張って売れます。', '今日は3社まわります。くつ底が減るなあ。'] }, seat: [17, 6, 'down'] },
  { p: { name: 'いわおさん', job: 'インフラ担当', c: '#5a6b4a', hair: '#55504e', lines: ['サーバーは、静かなのがいちばんの便り。', 'バックアップ、取った？ 戻せるか試した？', '夏のサーバー室は天国だよ。'] }, seat: [15, 9, 'up'] },
  { p: { name: 'けいこさん', job: '経理', c: '#8f7a4f', hair: '#3a2c28', lines: ['領収書は、月末までにお願いしますね。', '1円ずれると、帰れないんです。', '交通費の申請、忘れてませんか？'] }, seat: [10, 11, 'down'] },
  { p: { name: 'じゅんさん', job: 'テスト担当', c: '#7f5fa0', hair: '#332a30', lines: ['見つけたバグは、いい子いい子してから報告します。', '「ありえない操作」を考えるのが得意です。', '正常に動くのを見ると、逆に不安になります。'] }, seat: [12, 11, 'down'] },
  { p: { name: 'さきさん', job: 'プログラマー', c: '#d08a3a', hair: '#2f2622', lines: ['昨日の自分のコードが、他人のコードに見える。', '名前をつけるのが、いちばん難しい。', '動いた！ …なんで動いたんだろう。'] }, seat: [16, 11, 'down'] },
  { p: { name: 'のぶさん', job: 'ベテランエンジニア', c: '#4f6f6a', hair: '#c9c5c0', lines: ['このシステム、わしが20年前に作ったんよ。', '仕様書にない話は、わしに聞き。', '最後に頼れるのは、読みやすいコードやで。'] }, seat: [17, 14, 'up'] },
];
STAFF.forEach((s, i) => { s.k = i; });
const GUEST = townie('あやさん');
// かもめ坂以外の会社の人たち。会社ごとに顔ぶれが変わる（役割とセリフは STAFF と同じ）
const NAME_POOL = 'いずみ,かなえ,そら,まこと,ちはる,ゆうと,れい,みさき,だいち,ことね,はやと,あかり,けんじ,なお,しんや,ふうか,たいが,めぐみ,りょうこ,つばさ,まさる,えり,こうへい,ひかり,よしこ,ゆうき,さとる,まなみ,いつき,ちなつ,てつや,あんな,かずま,みつき,のりこ,せいじ,はづき,とおる,ゆりか,じんぺい'.split(',');
const LOOK_C = ['#4c8f8a', '#5c9a4a', '#6fb3b8', '#4b5063', '#b5563f', '#3f4a5c', '#e0909c', '#6f9fc4', '#2f5f9e', '#5a6b4a', '#8f7a4f', '#7f5fa0', '#d08a3a', '#4f6f6a'], LOOK_H = ['#3a2c28', '#2f2622', '#8a5a3c', '#77736f', '#4a3026', '#c9c5c0', '#6b4028', '#2b2623'];
const teams = {};
const officeCo = () => S.visit != null ? COMPANIES[S.visit] : S.leaving != null ? COMPANIES[S.leaving] : myCo();
// 主人公になった人の席には、新しい人が入る
function teamOf(c) {
  const key = c.id + '|' + S.gone.join(); if (teams[key]) return teams[key];
  const make = (s, i, n) => { const nm = NAME_POOL[(c.id * 7 + i * 3 + n) % NAME_POOL.length] + (i === 3 ? '部長' : i === 4 ? 'PL' : 'さん'); return { name: nm, key: c.id + ':' + nm + (n ? ':' + n : ''), job: s.p.job, lines: s.p.lines, c: LOOK_C[(i * 5 + c.id + n * 3) % 14], hair: LOOK_H[(i * 3 + c.id + n) % 8] }; };
  return teams[key] = STAFF.map((s, i) => { let p = c.id === MY_FIRST ? s.p : make(s, i, 0), n = 0; while (S.gone.includes(fkey(p))) p = make(s, i, ++n); return { k: i, seat: s.seat, p }; });
}
const staffNow = () => teamOf(officeCo());
const fkey = p => p.key || p.name;        // 仲良し度の名札

function paintOffice(c) {
  const co = rgb(CO_TYPES[officeCo().type].c), tone = (a, k) => 'rgb(' + rgb(a).map((v, i) => Math.round((v * (1 - k) + co[i] * k) * 255)).join(',') + ')';   // じゅうたんに会社の色を少し混ぜる
  const area = (x, y, w, h, a, b) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(x + i, y + j, 1, 1); } };
  area(0, 0, 24, 16, tone('#c3c9cf', 0.16), tone('#bcc4cb', 0.18));                               // じゅうたん
  area(0, 0, 7.5, 4.5, '#c9b79c', '#c4b195'); area(7.5, 0, 7, 4.5, '#a9bfb4', '#a3baae'); area(14.5, 0, 4, 4.5, '#8c96a3', '#86909d'); area(18.5, 0, 5.5, 4.5, '#d8b98d', '#d2b285');
  c.fillStyle = '#d9d5cc'; c.fillRect(0, 13, 9, 1); c.fillRect(8, 5, 1, 9); c.fillRect(0, 5, 24, 1);      // 通路
  c.fillStyle = 'rgba(40,50,70,.13)'; ISLANDS.forEach(([x, y]) => c.fillRect(x - 0.1, y - 0.9, 3.2, 3.8));
  rr(c, 19.3, 1.6, 2.6, 1.9, 0.3, '#c9826a'); rr(c, 19.45, 1.75, 2.3, 1.6, 0.25, '#d8957c');
}
// 壁に貼る絵：窓の外の景色、ホワイトボード、パソコンの画面など
function officeCells() {
  return [
    { key: 'sky', w: 24, h: 2.3, paint(c, l, w, h) {
      c.fillStyle = '#eceae4'; c.fillRect(0, 0, w, h);
      const scene2 = (k, sky, blds, night) => { for (let x = 0.4; x < w - 0.5; x += 2.35) {
        k.save(); k.beginPath(); k.rect(x, 0.25, 2.1, 1.35); k.clip(); const gr = k.createLinearGradient(0, 0.2, 0, 1.7); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); k.fillStyle = gr; k.fillRect(x, 0.2, 2.2, 1.5);
        for (let i = 0; i < 40; i++) { const bx = i * 0.62 + rnd(i, 1) * 0.3, bh = 0.35 + rnd(i, 2) * 0.75; k.fillStyle = blds[i % 3]; k.fillRect(bx, 1.65 - bh, 0.55, bh); if (night) { k.fillStyle = '#ffdf8e'; for (let y = 1.7 - bh; y < 1.55; y += 0.13) for (let q = 0; q < 3; q++) if (rnd(i * 3 + q, y * 9) > 0.45) k.fillRect(bx + 0.08 + q * 0.15, y, 0.08, 0.06); } }
        k.restore(); } };
      scene2(c, ['#8fc7e6', '#d9eef5'], ['#a9bccb', '#b9c8d4', '#9db2c4']); scene2(l, ['#1c2452', '#4a4a80'], ['#262c50', '#2f365e', '#212747'], true);
      c.fillStyle = '#d3cfc6'; c.fillRect(0, 1.62, w, 0.07); c.fillStyle = '#c4c0b7'; c.fillRect(0, h - 0.12, w, 0.12);
    } },
    { key: 'board', w: 3, h: 1.1, paint(c) { c.fillStyle = '#9aa0a8'; c.fillRect(0, 0, 3, 1.1); c.fillStyle = '#fff'; c.fillRect(0.05, 0.05, 2.9, 0.98); label(c, '今週の段取り', 0.75, 0.22, 1.2, 0.18, '#33415c'); ['#6fa8d6', '#e6a05c', '#7fbf8a', '#d6788a'].forEach((f, i) => { c.fillStyle = f; c.fillRect(0.25 + i * 0.45, 0.42 + i * 0.13, 0.95, 0.09); }); c.strokeStyle = '#c9502c'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(1.9, 0.35); c.lineTo(1.9, 0.95); c.stroke(); label(c, 'リリース！', 2.4, 0.3, 0.8, 0.15, '#c9502c'); } },
    { key: 'code', w: 0.6, h: 0.4, paint(c) { c.fillStyle = '#1f2638'; c.fillRect(0, 0, 0.6, 0.4); for (let i = 0; i < 7; i++) { c.fillStyle = ['#8fd6b0', '#f0c674', '#8ab4f0'][i % 3]; c.fillRect(0.05 + (i % 3) * 0.05, 0.05 + i * 0.045, 0.15 + rnd(i, 5) * 0.28, 0.022); } } },
    { key: 'sheet', w: 0.6, h: 0.4, paint(c) { c.fillStyle = '#f4f7f5'; c.fillRect(0, 0, 0.6, 0.4); c.fillStyle = '#4f9a72'; c.fillRect(0, 0, 0.6, 0.06); c.fillStyle = '#b9c9c0'; for (let i = 0; i < 6; i++) c.fillRect(0.03, 0.1 + i * 0.05, 0.54, 0.008); for (let i = 0; i < 4; i++) c.fillRect(0.12 + i * 0.12, 0.08, 0.008, 0.3); } },
    { key: 'elev', w: 4, h: 1.9, paint(c, l) { c.fillStyle = '#d6d2c9'; c.fillRect(0, 0, 4, 1.9); [0.45, 2.15].forEach(x => { rr(c, x, 0.42, 1.4, 1.48, 0.03, '#7d8894'); c.fillStyle = '#b7c1ca'; c.fillRect(x + 0.08, 0.5, 0.6, 1.4); c.fillRect(x + 0.72, 0.5, 0.6, 1.4); c.fillStyle = '#26304a'; c.fillRect(x + 0.45, 0.16, 0.5, 0.19); label(c, String(officeCo().floor), x + 0.7, 0.26, 0.4, 0.17, '#ffb04a'); }); } },
    { key: 'vend', w: 0.9, h: 1.55, paint(c) { rr(c, 0, 0, 0.9, 1.55, 0.03, '#c9402f'); c.fillStyle = '#f4f6f7'; c.fillRect(0.08, 0.1, 0.6, 0.85); ['#3f7fb5', '#e2a11d', '#4f9a63', '#8a5a3c', '#d0607a', '#fff'].forEach((f, i) => { for (let r = 0; r < 3; r++) { rr(c, 0.11 + (i % 6) * 0.095, 0.16 + r * 0.27, 0.07, 0.18, 0.015, ['#3f7fb5', '#e2a11d', '#4f9a63', '#8a5a3c', '#d0607a', '#666'][(i + r) % 6]); } }); c.fillStyle = '#2b3145'; c.fillRect(0.12, 1.15, 0.5, 0.2); c.fillRect(0.74, 0.4, 0.09, 0.3); } },
    { key: 'rack', w: 0.9, h: 1.6, paint(c) { c.fillStyle = '#23283a'; c.fillRect(0, 0, 0.9, 1.6); for (let i = 0; i < 9; i++) { rr(c, 0.07, 0.08 + i * 0.165, 0.76, 0.13, 0.015, '#363d54'); for (let k = 0; k < 4; k++) { c.fillStyle = rnd(i, k) > 0.8 ? '#f0a94a' : '#66e0a0'; c.fillRect(0.5 + k * 0.075, 0.125 + i * 0.165, 0.04, 0.04); } } } },
  ];
}
function makeOfficeMesh(uv) {
  const m = new Mesh(), f = new Mesh(), W = OFFICE_W, H = OFFICE_H, wall = [0.93, 0.92, 0.89], wood = [0.85, 0.72, 0.55], leg = [0.45, 0.48, 0.54], dark = [0.2, 0.23, 0.31];
  const pic = (k, x, y, z, w, h) => m.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [0, 0, 1], ONE, uv[k]);
  f.box(-0.25, -0.5, -0.25, W + 0.25, -0.02, H + 0.25, [0.62, 0.6, 0.58]);
  pic('sky', 0, 0, 0, W, 2.3); f.box(-0.25, 0, -0.25, W + 0.25, 2.36, -0.01, wall); f.box(-0.25, 0, -0.01, 0, 1.25, H, wall); f.box(W, 0, -0.01, W + 0.25, 1.25, H, wall);
  // 部屋の仕切り：下は板、上はガラスの枠だけ
  const part = (x0, z0, x1, z1) => { const X = x1 > x0, t = 0.05; m.box(x0 - (X ? 0 : t), 0, z0 - (X ? t : 0), x1 + (X ? 0 : t), 0.5, z1 + (X ? t : 0), [0.86, 0.87, 0.86]); m.box(x0 - (X ? 0 : t), 1.25, z0 - (X ? t : 0), x1 + (X ? 0 : t), 1.32, z1 + (X ? t : 0), leg); const n = Math.max(1, Math.round(X ? x1 - x0 : z1 - z0)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; m.box(x - 0.03, 0.5, z - 0.03, x + 0.03, 1.25, z + 0.03, leg); } };
  PART_X.forEach(x => part(x + 0.5, 0, x + 0.5, 4.5)); [[0, 5], [6, 9], [10, 16], [17, 21], [22, 24]].forEach(([a, b]) => part(a, 4.5, b, 4.5));
  const desk = (x, z, w, d) => { m.box(x, 0.4, z, x + w, 0.46, z + d, wood); [[x + 0.04, z + 0.06], [x + w - 0.1, z + 0.06], [x + 0.04, z + d - 0.12], [x + w - 0.1, z + d - 0.12]].forEach(([a, b]) => m.box(a, 0, b, a + 0.06, 0.4, b + 0.06, leg)); };
  const chair = (x, z, dir, col) => { const b = dir === 'up' ? 1 : -1; m.tube(x, 0, z, 0.2, 0.05, 0.05, leg, 5); m.box(x - 0.2, 0.2, z - 0.18, x + 0.2, 0.27, z + 0.18, col); m.box(x - 0.18, 0.3, z + b * 0.24 - 0.03, x + 0.18, 0.62, z + b * 0.24 + 0.03, col); };
  const pc = (x, z, dir, k) => { const s = dir === 'up' ? 1 : -1; m.box(x - 0.33, 0.56, z - 0.03, x + 0.33, 1, z + 0.03, dark); m.box(x - 0.05, 0.46, z - 0.03, x + 0.05, 0.58, z + 0.03, dark); m.box(x - 0.14, 0.46, z - 0.09, x + 0.14, 0.48, z + 0.09, dark); if (s > 0) pic(k, x - 0.3, 0.59, z + 0.04, 0.6, 0.38); m.box(x - 0.22, 0.46, z + s * 0.32 - 0.07, x + 0.22, 0.48, z + s * 0.32 + 0.07, [0.9, 0.91, 0.93]); };
  ISLANDS.forEach(([x, y], q) => {
    desk(x, y, 3, 2); m.box(x, 0.46, y + 0.97, x + 3, 0.72, y + 1.03, [0.72, 0.78, 0.83]);
    for (let i = 0; i < 3; i++) {
      const mine = q === 1 && i === 1; pc(x + i + 0.5, y + 0.72, 'down', 'code'); pc(x + i + 0.5, y + 1.26, 'up', (i + q) % 3 ? 'code' : 'sheet');
      chair(x + i + 0.5, y - 0.38, 'down', [0.36, 0.42, 0.52]); chair(x + i + 0.5, y + 2.62, 'up', mine && !hunting() ? [0.79, 0.36, 0.22] : [0.36, 0.42, 0.52]);
      if (rnd(q, i) > 0.4) m.box(x + i + 0.08, 0.46, y + 1.5, x + i + 0.2, 0.46 + rnd(i, q) * 0.16 + 0.03, y + 1.8, [0.96, 0.96, 0.93]); if (rnd(i, q + 5) > 0.5) m.tube(x + i + 0.86, 0.46, y + 1.66, 0.57, 0.045, 0.045, [0.85, 0.45, 0.35], 7);
    }
  });
  // 会議室
  [[2, 1, 3, 2], [10, 1, 2, 2]].forEach(([x, y, w, h]) => { m.box(x + 0.05, 0.4, y + 0.1, x + w - 0.05, 0.47, y + h - 0.1, wood); m.box(x + w / 2 - 0.3, 0, y + h / 2 - 0.3, x + w / 2 + 0.3, 0.4, y + h / 2 + 0.3, leg); [[x + w + 0.4, y + 0.6], [x + w + 0.4, y + 1.5], [x - 0.4, y + 0.6], [x - 0.4, y + 1.5]].forEach(([a, b]) => { m.box(a - 0.2, 0.2, b - 0.2, a + 0.2, 0.27, b + 0.2, [0.3, 0.45, 0.5]); m.tube(a, 0, b, 0.2, 0.05, 0.05, leg, 5); }); });
  m.box(2.4, 0.85, 0.02, 4.6, 2.05, 0.08, dark); pic('sheet', 2.5, 0.92, 0.09, 2, 1.06); m.box(9.95, 0.72, 0.01, 13.05, 1.9, 0.05, leg); pic('board', 10, 0.76, 0.06, 3, 1.1);
  // サーバー室
  for (let i = 0; i < 3; i++) { m.box(15.05 + i, 0, 0.1, 15.95 + i, 1.62, 0.9, dark); pic('rack', 15.05 + i, 0.01, 0.91, 0.9, 1.6); }
  // 休憩室
  m.box(19.05, 0, 0.1, 19.95, 1.56, 0.85, [0.7, 0.22, 0.17]); pic('vend', 19.05, 0, 0.86, 0.9, 1.55); m.box(20.05, 0, 0.1, 21.95, 0.8, 0.8, [0.93, 0.9, 0.84]); m.box(20.02, 0.8, 0.06, 21.98, 0.86, 0.86, wood); m.box(20.9, 0.86, 0.2, 21.3, 1.3, 0.6, dark); [20.3, 20.45, 20.6].forEach(x => m.tube(x, 0.86, 0.5, 0.98, 0.05, 0.05, ONE, 7));
  [[22, 1], [22, 3]].forEach(([x, z]) => { m.box(x + 0.05, 0.08, z + 0.1, 23.95, 0.32, z + 0.9, [0.35, 0.55, 0.53]); m.box(23.65, 0.32, z + 0.1, 23.95, 0.7, z + 0.9, [0.3, 0.5, 0.48]); }); m.tube(21, 0, 2.6, 0.36, 0.05, 0.05, leg, 5); m.tube(21, 0.36, 2.6, 0.41, 0.42, 0.42, wood, 12);
  // エレベーター・受付・部長席・コピー機
  m.box(0, 0, 10, 4, 1.9, 12.98, [0.84, 0.82, 0.78]); pic('elev', 0, 0, 13, 4, 1.9); m.box(5, 0, 13.05, 7, 0.62, 13.7, [0.75, 0.6, 0.45]); m.box(4.95, 0.62, 13, 7.05, 0.68, 13.78, [0.95, 0.93, 0.88]); m.ball(6.6, 0.84, 13.4, 0.14, 0.14, 0.14, [0.85, 0.5, 0.6], 7, 5);
  desk(20, 8, 2, 1); pc(20.5, 8.4, 'down', 'code'); chair(20.5, 7.62, 'down', [0.25, 0.22, 0.24]); m.box(21.3, 0.46, 8.3, 21.8, 0.6, 8.7, [0.96, 0.96, 0.93]);
  m.box(23.1, 0, 11.1, 23.95, 0.75, 12.8, [0.9, 0.91, 0.92]); m.box(23.05, 0.75, 11.2, 23.95, 0.95, 12.4, [0.35, 0.38, 0.45]);
  // 観葉植物
  [[0, 6], [23, 5], [8, 15], [22, 15], [0, 15], [0, 0]].forEach(([x, y]) => { m.tube(x + 0.5, 0, y + 0.5, 0.32, 0.17, 0.22, [0.92, 0.9, 0.86], 9); [[0, 0.75, 0], [0.16, 0.6, 0.1], [-0.17, 0.62, 0.05], [0.03, 0.58, -0.17]].forEach(([a, h, b]) => m.ball(x + 0.5 + a, h, y + 0.5 + b, 0.17, 0.28, 0.17, [0.3, 0.56, 0.33], 7, 5)); });
  return { m, f };
}

// ---- 同僚の動き ----
function staffPlan(n) {
  const t = S.t; if (isHoliday() || t < n.inT || t >= n.outT) return 'out';
  if (n.guest) return S.visit != null || S.work && S.work.task === 'talk' ? 'seat' : 'out';
  if (t >= 725 && t < 775) return n.k % 3 === 0 ? 'rest' : 'out';
  return n.roam ? 'roam' : 'seat';
}
function staffGoal(n) {
  if (n.plan === 'out') return { x: 2, y: 13 };
  if (n.plan === 'rest') { const r = REST[n.k % REST.length]; return { x: r[0], y: r[1] }; }
  if (n.plan === 'roam') { const r = pick([[22, 11], [21, 1], [19, 1], [9, 5], [18, 5], [22, 10], [9, 2]]); return { x: r[0], y: r[1] }; }
  return { x: n.seat[0], y: n.seat[1] };
}
function syncStaff() {
  const boss = staffNow()[7].p, all = staffNow().filter(s => S.visit == null || s.k !== 7).concat([{ p: S.visit != null ? Object.assign({}, boss, { job: '人事・面接官' }) : GUEST, seat: [1, 1, 'right'], k: 99, guest: 1 }]);
  npcs = all.map(s => Object.assign(makeWalker(2, 13, 1.8 + Math.random() * 0.5), s, { inT: s.guest ? 0 : 480 + s.k * 4 % 50, outT: s.guest ? (S.visit != null ? 1320 : 1080) : 1085 + s.k * 47 % 190, roam: false, wait: 10 + Math.random() * 50, plan: '' }));
  npcs.forEach(n => { n.plan = staffPlan(n); const g2 = staffGoal(n); n.x = g2.x; n.y = g2.y; staffArrive(n); });
}
function staffArrive(n) {
  n.inside = n.plan === 'out'; n.sit = n.plan === 'seat';
  if (n.sit) n.dir = n.seat[2]; else if (n.plan === 'rest' || n.plan === 'roam') n.dir = pick(['up', 'left', 'right', 'down']);
}
function stepStaff(dt) {
  npcs.forEach(n => {
    if (!n.guest && !n.path.length) { n.wait -= dt; if (n.wait < 0) { n.roam = !n.roam && Math.random() < 0.8; n.wait = n.roam ? 3 + Math.random() * 4 : 20 + Math.random() * 60; } }
    const plan = staffPlan(n);
    if (plan !== n.plan) { n.plan = plan; n.inside = false; n.sit = false; const g2 = staffGoal(n); walkTo(n, g2.x, g2.y, true); if (!n.path.length) staffArrive(n); }
    const was = n.path.length; stepWalker(n, dt); if (was && !n.path.length) staffArrive(n);
  });
}
