// 会社の中：席・会議室・サーバー室・休憩室と、同僚たち
let OFFICE = [];                  // いまのフロアの、使える場所（間取りは floor.js）
function officeSolid(x, y) {
  const p = floor;
  if (y === 4 && x < p.wall && !p.door.includes(x)) return true;
  if (p.part.includes(x) && y < 4) return true;
  if (p.isl.some(([a, b]) => x >= a && x < a + 3 && y >= b && y < b + 2)) return true;
  if (p.block.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)) return true;
  return p.seats.some(s => s && s[0] === x && s[1] === y) || p.extra.some(s => s[0] === x && s[1] === y);
}
const townie = name => PEOPLE.find(p => p.name === name);
const STAFF = [
  { p: townie('はるさん') },
  { p: townie('りくさん') },
  { p: townie('ゆきさん') },
  { p: townie('部長') },
  { p: { name: 'みなみPL', job: 'チームリーダー', c: '#b5563f', hair: '#3a2a26', lines: ['まず全体を見て、それから細部ね。', '困ったら5分で声をかけて。1時間は悩まないで。', 'PLの仕事は、みんなが迷わない地図を描くこと。'] } },
  { p: { name: 'くろださん', job: 'プロジェクトマネージャー', c: '#3f4a5c', hair: '#8a8580', lines: ['予算と納期と人。この3つと毎日にらめっこです。', 'お客さまと約束する前に、チームに聞く。これだけは守ってます。', '進捗90%が、いちばんあやしいんですよ。'] } },
  { p: { name: 'ももさん', job: '総務', c: '#e0909c', hair: '#6b4028', lines: ['おはようございます！ 今日もいってらっしゃい。', '備品がなくなったら、私までどうぞ。', '受付からは、みんなの顔色がよく見えるんですよ。'] } },
  { p: { name: 'あおいさん', job: '人事', c: '#6f9fc4', hair: '#4a3026', lines: ['この季節は、面接つづきなんです。', '異動の希望、年に一度は聞かせてくださいね。', '採用って、会社の未来を選ぶ仕事だと思ってます。'] } },
  { p: { name: 'たくみさん', job: '営業', c: '#2f5f9e', hair: '#2b2623', lines: ['新しい案件、取れそうです！ …納期は短めです。', '開発のみんなのおかげで、胸を張って売れます。', '今日は3社まわります。くつ底が減るなあ。'] } },
  { p: { name: 'いわおさん', job: 'インフラ担当', c: '#5a6b4a', hair: '#55504e', lines: ['サーバーは、静かなのがいちばんの便り。', 'バックアップ、取った？ 戻せるか試した？', '夏のサーバー室は天国だよ。'] } },
  { p: { name: 'けいこさん', job: '経理', c: '#8f7a4f', hair: '#3a2c28', lines: ['領収書は、月末までにお願いしますね。', '1円ずれると、帰れないんです。', '交通費の申請、忘れてませんか？'] } },
  { p: { name: 'じゅんさん', job: 'テスト担当', c: '#7f5fa0', hair: '#332a30', lines: ['見つけたバグは、いい子いい子してから報告します。', '「ありえない操作」を考えるのが得意です。', '正常に動くのを見ると、逆に不安になります。'] } },
  { p: { name: 'さきさん', job: 'プログラマー', c: '#d08a3a', hair: '#2f2622', lines: ['昨日の自分のコードが、他人のコードに見える。', '名前をつけるのが、いちばん難しい。', '動いた！ …なんで動いたんだろう。'] } },
  { p: { name: 'のぶさん', job: 'ベテランエンジニア', c: '#4f6f6a', hair: '#c9c5c0', lines: ['このシステム、わしが20年前に作ったんよ。', '仕様書にない話は、わしに聞き。', '最後に頼れるのは、読みやすいコードやで。'] } },
];
STAFF.forEach((s, i) => { s.k = i; });
const GUEST = townie('あやさん');
// かもめ坂以外の会社の人たち。会社ごとに顔ぶれが変わる（役割とセリフは STAFF と同じ）
const NAME_POOL = 'いずみ,かなえ,そら,まこと,ちはる,ゆうと,れい,みさき,だいち,ことね,はやと,あかり,けんじ,なお,しんや,ふうか,たいが,めぐみ,りょうこ,つばさ,まさる,えり,こうへい,ひかり,よしこ,ゆうき,さとる,まなみ,いつき,ちなつ,てつや,あんな,かずま,みつき,のりこ,せいじ,はづき,とおる,ゆりか,じんぺい'.split(',');
const LOOK_C = ['#4c8f8a', '#5c9a4a', '#6fb3b8', '#4b5063', '#b5563f', '#3f4a5c', '#e0909c', '#6f9fc4', '#2f5f9e', '#5a6b4a', '#8f7a4f', '#7f5fa0', '#d08a3a', '#4f6f6a'], LOOK_H = ['#3a2c28', '#2f2622', '#8a5a3c', '#77736f', '#4a3026', '#c9c5c0', '#6b4028', '#2b2623'];
const teams = {};
const officeCo = () => S.visit != null ? COMPANIES[S.visit] : S.leaving != null ? COMPANIES[S.leaving] : tour != null ? COMPANIES[tour] : myCo();
// 主人公になった人の席には、新しい人が入る。here=そのフロアで働いている人（小さな会社は人数が少ない）
const JOIN = [13, 0, 2, 4, 9, 11, 7, 1, 8, 10, 5, 12, 6, 3];
function teamOf(c) {
  const p = FLOORS[floorTier(c)], n = c.id === -1 ? c.people - 1 : p.max, on = JOIN.filter(k => p.seats[k]).slice(0, n);
  const key = c.id + '|' + c.type + '|' + S.gone.join() + '|' + p.tier + '|' + on.length; if (teams[key]) return teams[key];
  const make = (s, i, n) => { const nm = NAME_POOL[(c.id * 7 + i * 3 + n + 40) % NAME_POOL.length] + (i === 3 ? '部長' : i === 4 ? 'PL' : 'さん'); return { name: i === 4 && craftOf(c) ? nm.replace('PL', roleTag('pl', c)) : nm, key: c.id + ':' + nm + (n ? ':' + n : ''), ...craftStaff(c, i) || { job: s.p.job, lines: s.p.lines }, c: LOOK_C[(i * 5 + c.id + n * 3 + 14) % 14], hair: LOOK_H[(i * 3 + c.id + n + 8) % 8] }; };
  return teams[key] = STAFF.map((s, i) => { let q = c.id === MY_FIRST ? s.p : make(s, i, 0), n = 0; while (S.gone.includes(fkey(q))) q = make(s, i, ++n); return { k: i, seat: p.seats[i], here: on.includes(i), p: q }; });
}
const hereNow = () => staffNow().filter(s => s.here);
// 名前のない社員たち（広いフロアほど多い）
const EXTRA_JOBS = ['開発の人', 'となりのチームの人', '営業の人', 'デザインの人', '運用の人', '企画の人', '派遣で来ている人', '別のプロジェクトの人', '研究の人'];
const EXTRA_LINES = [['あ、おつかれさまです。', 'いま、すごく集中してたところ。'], ['そちらの案件、順調ですか？', 'うちのチーム、明日リリースなんです。'], ['これから外まわりです。', '名刺、切らしちゃった。'], ['この青とこの青、どっちがいいと思います？', '余白は、休けい所みたいなものです。'], ['夜のうちに直しておきました。', '静かな日が、いちばんです。'], ['会議のための会議が、さっき終わりました。', 'アイデア、募集中です。'], ['来月から、別の現場なんです。', 'ここの席、窓が見えて好きです。'], ['このフロア、広くて迷いますよね。', '席がえのたびに、筋肉痛です。'], ['10年後の役に立つ予定です。', '失敗の記録が、いちばんの宝物です。']];
const EXTRA_LOOKS = CROWD_LOOKS.map((l, i) => Object.assign({}, l, { name: '社員さん', job: EXTRA_JOBS[i], lines: EXTRA_LINES[i] }));
const extraNow = () => floor.dept ? floor.extra.map((seat, i) => ({ k: 20 + i, seat, p: craftExtra(officeCo())[(i * 5 + offF) % 9] })) : floor.extra.slice(0, S.biz && officeCo().id === -1 ? Math.ceil(Math.max(0, S.biz.n - floor.max) && Math.min(floor.fill, S.biz.n - floor.max) * styleOf(S.biz).seat) : 99).map((seat, i) => ({ k: 20 + i, seat, p: craftExtra(officeCo())[(i * 5 + officeCo().id + 9) % 9] }));
const staffNow = () => withKids(teamOf(officeCo()), officeCo().id);
const fkey = p => p.key || p.name;        // 仲良し度の名札

function paintOffice(c) {
  if (floor.hall) return paintHall(c);
  const co = rgb(CO_TYPES[officeCo().type].c), tone = (a, k) => 'rgb(' + rgb(a).map((v, i) => Math.round((v * (1 - k) + co[i] * k) * 255)).join(',') + ')';   // じゅうたんに会社の色を少し混ぜる
  const area = (x, y, w, h, a, b) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(x + i, y + j, 1, 1); } };
  const p = floor, look = OFFICE_LOOK[lookType()], ZONE = { meet: ['#dcd3c2', '#d6ccba'], board: ['#bcd0e4', '#b4cade'], server: ['#8c96a3', '#86909d'], rest: ['#dcc096', '#d5b88c'] };
  area(0, 0, p.w, p.h, tone(look.rug[0], 0.1), tone(look.rug[1], 0.12));                               // じゅうたん
  if (look.plank) plankLines(c, p, 'rgba(120,80,40,.16)');
  p.rooms.forEach(([a, b, k]) => { const x0 = a ? a - 0.5 : 0, x1 = Math.min(p.w, b + (b === p.w - 1 ? 1 : 0.5)); c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, 4.5); c.clip(); area(Math.floor(x0), 0, Math.ceil(x1 - x0) + 1, 5, ...ZONE[k]); c.restore(); });
  c.fillStyle = 'rgba(255,255,255,.62)'; if (p.tier) { c.fillRect(0, 13, 9, 1); c.fillRect(8, 5, 1, 9); c.fillRect(0, 5, p.w, 1); } if (p.tier > 2) { c.fillRect(8, 15, p.w - 8, 1); c.fillRect(23, 5, 1, p.h - 5); }      // 通路
  c.fillStyle = 'rgba(40,50,70,.13)'; p.isl.forEach(([x, y]) => c.fillRect(x - 0.1, y - 0.9, 3.2, 3.8));
  if (p.ceo) paintCeo(c);
  if (p.sofa) { rr(c, 19.3, 1.6, 2.6, 1.9, 0.3, '#c9826a'); rr(c, 19.45, 1.75, 2.3, 1.6, 0.25, '#d8957c'); }
  if (p.lounge) { const [x, y, w, h] = p.lounge; rr(c, x - 0.7, y - 0.7, w + 1.4, h + 1.4, 0.7, '#7fae7a'); rr(c, x - 0.5, y - 0.5, w + 1, h + 1, 0.6, '#93c08c'); }
}
// 壁に貼る絵：窓の外の景色、ホワイトボード、パソコンの画面など
function officeCells() {
  return [
    { key: 'ceo', w: 1.6, h: 0.3, paint(c) { c.fillStyle = '#4a2c1a'; c.fillRect(0, 0, 1.6, 0.3); label(c, '社長室', 0.8, 0.15, 1.3, 0.21, '#f3d489'); } },
    { key: 'sky', w: 24, h: 2.3, paint(c, l, w, h) {
      c.fillStyle = '#eff2f5'; c.fillRect(0, 0, w, h);
      const scene2 = (k, sky, blds, night) => { for (let x = 0.4; x < w - 0.5; x += 2.35) {
        k.save(); k.beginPath(); k.rect(x, 0.25, 2.1, 1.35); k.clip(); const gr = k.createLinearGradient(0, 0.2, 0, 1.7); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); k.fillStyle = gr; k.fillRect(x, 0.2, 2.2, 1.5);
        for (let i = 0; i < 40; i++) { const bx = i * 0.62 + rnd(i, 1) * 0.3, bh = 0.35 + rnd(i, 2) * 0.75; k.fillStyle = blds[i % 3]; k.fillRect(bx, 1.65 - bh, 0.55, bh); if (night) { k.fillStyle = '#ffdf8e'; for (let y = 1.7 - bh; y < 1.55; y += 0.13) for (let q = 0; q < 3; q++) if (rnd(i * 3 + q, y * 9) > 0.45) k.fillRect(bx + 0.08 + q * 0.15, y, 0.08, 0.06); } }
        k.restore(); } };
      scene2(c, ['#8fc7e6', '#d9eef5'], ['#a9bccb', '#b9c8d4', '#9db2c4']); scene2(l, ['#1c2452', '#4a4a80'], ['#262c50', '#2f365e', '#212747'], true);
      c.fillStyle = '#d3cfc6'; c.fillRect(0, 1.62, w, 0.07); c.fillStyle = '#c4c0b7'; c.fillRect(0, h - 0.12, w, 0.12);
    } },
    { key: 'logo', w: 4, h: 0.6, paint(c) { const k = officeCo(); c.fillStyle = CO_TYPES[k.type].c; c.fillRect(0, 0, 4, 0.6); label(c, k.name, 2, 0.3, 3.6, k.name.length > 11 ? 0.26 : 0.34, '#fff'); } },
    { key: 'poster', w: 1.6, h: 1, paint(c) { const k = officeCo(); c.fillStyle = '#fff'; c.fillRect(0, 0, 1.6, 1); c.fillStyle = CO_TYPES[k.type].c; c.fillRect(0, 0.62, 1.6, 0.38); [0.3, 0.8, 1.3].forEach((x, i) => { c.fillStyle = ['#f2c14e', '#6fb7a8', '#e2805f'][i]; c.beginPath(); c.arc(x, 0.4, 0.19, 0, 7); c.fill(); }); label(c, CO_TYPES[k.type].name, 0.8, 0.82, 1.4, 0.19, '#fff'); } },
    { key: 'play', w: 0.6, h: 0.4, paint(c) { c.fillStyle = '#1b1838'; c.fillRect(0, 0, 0.6, 0.4); c.fillStyle = '#5fd08a'; c.fillRect(0, 0.32, 0.6, 0.08); c.fillStyle = '#ffd25a'; c.fillRect(0.12, 0.2, 0.08, 0.12); c.fillStyle = '#ef6a7a'; [0.32, 0.44].forEach(x => c.fillRect(x, 0.22, 0.07, 0.1)); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) c.fillRect(rnd(i, 8) * 0.56, rnd(i, 9) * 0.15, 0.02, 0.02); } },
    { key: 'board', w: 3, h: 1.1, paint(c) { c.fillStyle = '#9aa0a8'; c.fillRect(0, 0, 3, 1.1); c.fillStyle = '#fff'; c.fillRect(0.05, 0.05, 2.9, 0.98); label(c, '今週の段取り', 0.75, 0.22, 1.2, 0.18, '#33415c'); ['#6fa8d6', '#e6a05c', '#7fbf8a', '#d6788a'].forEach((f, i) => { c.fillStyle = f; c.fillRect(0.25 + i * 0.45, 0.42 + i * 0.13, 0.95, 0.09); }); c.strokeStyle = '#c9502c'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(1.9, 0.35); c.lineTo(1.9, 0.95); c.stroke(); label(c, (craftOf(officeCo()) || { phase: PHASES }).phase[4] + '！', 2.4, 0.3, 0.8, 0.15, '#c9502c'); } },
    { key: 'code', w: 0.6, h: 0.4, paint(c) { c.fillStyle = '#1f2638'; c.fillRect(0, 0, 0.6, 0.4); for (let i = 0; i < 7; i++) { c.fillStyle = ['#8fd6b0', '#f0c674', '#8ab4f0'][i % 3]; c.fillRect(0.05 + (i % 3) * 0.05, 0.05 + i * 0.045, 0.15 + rnd(i, 5) * 0.28, 0.022); } } },
    { key: 'sheet', w: 0.6, h: 0.4, paint(c) { c.fillStyle = '#f4f7f5'; c.fillRect(0, 0, 0.6, 0.4); c.fillStyle = '#4f9a72'; c.fillRect(0, 0, 0.6, 0.06); c.fillStyle = '#b9c9c0'; for (let i = 0; i < 6; i++) c.fillRect(0.03, 0.1 + i * 0.05, 0.54, 0.008); for (let i = 0; i < 4; i++) c.fillRect(0.12 + i * 0.12, 0.08, 0.008, 0.3); } },
    { key: 'elev', w: 4, h: 1.9, paint(c, l) { c.fillStyle = '#d6d2c9'; c.fillRect(0, 0, 4, 1.9); [0.45, 2.15].forEach(x => { rr(c, x, 0.42, 1.4, 1.48, 0.03, '#7d8894'); c.fillStyle = '#b7c1ca'; c.fillRect(x + 0.08, 0.5, 0.6, 1.4); c.fillRect(x + 0.72, 0.5, 0.6, 1.4); c.fillStyle = '#26304a'; c.fillRect(x + 0.45, 0.16, 0.5, 0.19); label(c, String(floorNow()), x + 0.7, 0.26, 0.4, 0.17, '#ffb04a'); }); } },
    { key: 'vend', w: 0.9, h: 1.55, paint(c) { rr(c, 0, 0, 0.9, 1.55, 0.03, '#c9402f'); c.fillStyle = '#f4f6f7'; c.fillRect(0.08, 0.1, 0.6, 0.85); ['#3f7fb5', '#e2a11d', '#4f9a63', '#8a5a3c', '#d0607a', '#fff'].forEach((f, i) => { for (let r = 0; r < 3; r++) { rr(c, 0.11 + (i % 6) * 0.095, 0.16 + r * 0.27, 0.07, 0.18, 0.015, ['#3f7fb5', '#e2a11d', '#4f9a63', '#8a5a3c', '#d0607a', '#666'][(i + r) % 6]); } }); c.fillStyle = '#2b3145'; c.fillRect(0.12, 1.15, 0.5, 0.2); c.fillRect(0.74, 0.4, 0.09, 0.3); } },
    { key: 'rack', w: 0.9, h: 1.6, paint(c) { c.fillStyle = '#23283a'; c.fillRect(0, 0, 0.9, 1.6); for (let i = 0; i < 9; i++) { rr(c, 0.07, 0.08 + i * 0.165, 0.76, 0.13, 0.015, '#363d54'); for (let k = 0; k < 4; k++) { c.fillStyle = rnd(i, k) > 0.8 ? '#f0a94a' : '#66e0a0'; c.fillRect(0.5 + k * 0.075, 0.125 + i * 0.165, 0.04, 0.04); } } } },
  ];
}
const picOn = (m, uv) => (k, x, y, z, w, h) => m.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [0, 0, 1], ONE, uv[k]);
function liftMesh(m, e, pic) { const z = e.y + e.h; m.box(0, 0, e.y, e.w, 1.9, z - 0.02, [0.9, 0.92, 0.94]); pic('elev', 0, 0, z, e.w, 1.9); m.box(0, 1.9, z - 0.12, e.w, 2.52, z - 0.02, [0.2, 0.23, 0.31]); pic('logo', 0.04, 1.94, z, e.w - 0.08, 0.54); }
function plantMesh(m, x, y, pot, leaf) { m.tube(x + 0.5, 0, y + 0.5, 0.32, 0.17, 0.22, pot, 9); [[0, 0.75, 0], [0.16, 0.6, 0.1], [-0.17, 0.62, 0.05], [0.03, 0.58, -0.17]].forEach(([a, h, b]) => m.ball(x + 0.5 + a, h, y + 0.5 + b, 0.17, 0.28, 0.17, leaf, 7, 5)); }
function plankLines(c, p, col) { c.fillStyle = col; for (let y = 0; y < p.h; y += 0.5) { c.fillRect(0, y, p.w, 0.03); for (let x = rnd(y * 2, 3) * 3; x < p.w; x += 3) c.fillRect(x, y, 0.03, 0.5); } }       // 板ばりの線
function makeOfficeMesh(uv) {
  if (floor.hall) return makeHallMesh(uv);
  const m = new Mesh(), f = new Mesh(), p = floor, look = OFFICE_LOOK[lookType()], W = p.w, H = p.h, wall = [0.95, 0.96, 0.97], wood = look.wood, leg = [0.45, 0.48, 0.54], dark = [0.2, 0.23, 0.31];
  const pic = picOn(m, uv);
  f.box(-0.25, -0.5, -0.25, W + 0.25, -0.02, H + 0.25, [0.62, 0.6, 0.58]);
  for (let x = 0; x < W; x += 24) { const w = Math.min(24, W - x), [a, b, c, d] = uv.sky, k = a[0] + (b[0] - a[0]) * w / 24; m.quad([x, 0, 0], [x + w, 0, 0], [x + w, 2.3, 0], [x, 2.3, 0], [0, 0, 1], ONE, [a, [k, b[1]], [k, c[1]], d]); }
  f.box(-0.25, 0, -0.25, W + 0.25, 2.36, -0.01, wall); f.box(-0.25, 0, -0.01, 0, 1.25, H, wall); f.box(W, 0, -0.01, W + 0.25, 1.25, H, wall);
  // 部屋の仕切り：下は板、上はガラスの枠だけ
  const part = (x0, z0, x1, z1) => { const X = x1 > x0, t = 0.05; m.box(x0 - (X ? 0 : t), 0, z0 - (X ? t : 0), x1 + (X ? 0 : t), 0.5, z1 + (X ? t : 0), [0.62, 0.78, 0.92]); m.box(x0 - (X ? 0 : t), 1.25, z0 - (X ? t : 0), x1 + (X ? 0 : t), 1.32, z1 + (X ? t : 0), leg); const n = Math.max(1, Math.round(X ? x1 - x0 : z1 - z0)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; m.box(x - 0.03, 0.5, z - 0.03, x + 0.03, 1.25, z + 0.03, leg); } };
  p.part.forEach(x => part(x + 0.5, 0, x + 0.5, 4.5)); { let a = 0; const end = p.wall < W ? p.wall - 0.5 : W; p.door.forEach(d => { if (d > a) part(a, 4.5, d, 4.5); a = d + 1; }); if (end > a) part(a, 4.5, end, 4.5); }
  const desk = (x, z, w, d) => { m.box(x, 0.4, z, x + w, 0.46, z + d, wood); [[x + 0.04, z + 0.06], [x + w - 0.1, z + 0.06], [x + 0.04, z + d - 0.12], [x + w - 0.1, z + d - 0.12]].forEach(([a, b]) => m.box(a, 0, b, a + 0.06, 0.4, b + 0.06, leg)); };
  const chair = (x, z, dir, col) => { const b = dir === 'up' ? 1 : -1; m.tube(x, 0, z, 0.2, 0.05, 0.05, leg, 5); m.box(x - 0.2, 0.2, z - 0.18, x + 0.2, 0.27, z + 0.18, col); m.box(x - 0.18, 0.3, z + b * 0.24 - 0.03, x + 0.18, 0.62, z + b * 0.24 + 0.03, col); };
  const pc = (x, z, dir, k) => { const s = dir === 'up' ? 1 : -1; m.box(x - 0.33, 0.56, z - 0.03, x + 0.33, 1, z + 0.03, dark); m.box(x - 0.05, 0.46, z - 0.03, x + 0.05, 0.58, z + 0.03, dark); m.box(x - 0.14, 0.46, z - 0.09, x + 0.14, 0.48, z + 0.09, dark); if (s > 0) pic(k, x - 0.3, 0.59, z + 0.04, 0.6, 0.38); m.box(x - 0.22, 0.46, z + s * 0.32 - 0.07, x + 0.22, 0.48, z + s * 0.32 + 0.07, [0.9, 0.91, 0.93]); };
  p.isl.forEach(([x, y], q) => {
    desk(x, y, 3, 2); m.box(x, 0.46, y + 0.97, x + 3, 0.72, y + 1.03, [0.72, 0.78, 0.83]);
    for (let i = 0; i < 3; i++) {
      const mine = q === p.mine && i === 1; pc(x + i + 0.5, y + 0.72, 'down', 'code'); pc(x + i + 0.5, y + 1.26, 'up', (i + q) % 3 ? 'code' : 'sheet');
      chair(x + i + 0.5, y - 0.38, 'down', look.seat); chair(x + i + 0.5, y + 2.62, 'up', mine && !p.ceo && !hunting() ? [0.79, 0.36, 0.22] : look.seat);
      if (rnd(q, i) > 0.4) m.box(x + i + 0.08, 0.46, y + 1.5, x + i + 0.2, 0.46 + rnd(i, q) * 0.16 + 0.03, y + 1.8, [0.96, 0.96, 0.93]); if (rnd(i, q + 5) > 0.5) m.tube(x + i + 0.86, 0.46, y + 1.66, 0.57, 0.045, 0.045, [0.85, 0.45, 0.35], 7);
    }
  });
  // 会議室
  [[2, 1, 3, 2]].concat(p.table ? [[...p.table, 2, 2]] : [], p.more || []).forEach(([x, y, w, h]) => { m.box(x + 0.05, 0.4, y + 0.1, x + w - 0.05, 0.47, y + h - 0.1, wood); m.box(x + w / 2 - 0.3, 0, y + h / 2 - 0.3, x + w / 2 + 0.3, 0.4, y + h / 2 + 0.3, leg); [[x + w + 0.4, y + 0.6], [x + w + 0.4, y + 1.5], [x - 0.4, y + 0.6], [x - 0.4, y + 1.5]].forEach(([a, b]) => { m.box(a - 0.2, 0.2, b - 0.2, a + 0.2, 0.27, b + 0.2, [0.3, 0.45, 0.5]); m.tube(a, 0, b, 0.2, 0.05, 0.05, leg, 5); }); });
  m.box(2.4, 0.85, 0.02, 4.6, 2.05, 0.08, dark); pic('sheet', 2.5, 0.92, 0.09, 2, 1.06); (p.more || []).forEach(([x, , w]) => { m.box(x + w / 2 - 1.05, 0.85, 0.02, x + w / 2 + 1.05, 1.95, 0.08, dark); pic('sheet', x + w / 2 - 0.97, 0.92, 0.09, 1.94, 0.96); }); m.box(p.board - 0.05, 0.72, 0.01, p.board + 3.05, 1.9, 0.05, leg); pic('board', p.board, 0.76, 0.06, 3, 1.1);
  // サーバー室
  if (craftOf(officeCo())) craftRoom(m, officeCo().type, ...p.server);
  else for (let i = 0; i < p.server[1]; i++) { const x = p.server[0]; m.box(x + 0.05 + i, 0, 0.1, x + 0.95 + i, 1.62, 0.9, dark); pic('rack', x + 0.05 + i, 0.01, 0.91, 0.9, 1.6); }
  // 休憩室
  if (p.vend != null) { m.box(p.vend + 0.05, 0, 0.1, p.vend + 0.95, 1.56, 0.85, [0.7, 0.22, 0.17]); pic('vend', p.vend + 0.05, 0, 0.86, 0.9, 1.55); }
  { const x = p.coffee; m.box(x + 0.05, 0, 0.1, x + 1.95, 0.8, 0.8, [0.93, 0.9, 0.84]); m.box(x + 0.02, 0.8, 0.06, x + 1.98, 0.86, 0.86, wood); m.box(x + 0.9, 0.86, 0.2, x + 1.3, 1.3, 0.6, dark); [0.3, 0.45, 0.6].forEach(a => m.tube(x + a, 0.86, 0.5, 0.98, 0.05, 0.05, ONE, 7)); }
  const round = (x, z, r) => { m.tube(x, 0, z, 0.36, 0.05, 0.05, leg, 5); m.tube(x, 0.36, z, 0.41, r, r, wood, 12); }, stool = (x, z, c) => m.tube(x, 0, z, 0.24, 0.13, 0.15, c, 8);
  if (p.sofa) { [[p.sofa, 1], [p.sofa, 3]].forEach(([x, z]) => { m.box(x + 0.05, 0.08, z + 0.1, x + 1.95, 0.32, z + 0.9, [0.22, 0.38, 0.62]); m.box(x + 1.65, 0.32, z + 0.1, x + 1.95, 0.7, z + 0.9, [0.17, 0.31, 0.53]); }); round(21, 2.6, 0.42); }
  (p.cafe || []).forEach(([x, z], i) => { round(x + 0.5, z + 0.5, 0.44); [[-0.55, 0], [0.55, 0]].forEach(([a, b]) => stool(x + 0.5 + a, z + 0.5 + b, [[0.88, 0.5, 0.35], [0.4, 0.65, 0.6]][i % 2])); });
  // みんなの広場：大きな木をかこむベンチ
  if (p.lounge) { const [x, z, w, h] = p.lounge, cx = x + w / 2, cz = z + h / 2, big = h > 2; [[x + 0.1, z + 0.15, 1.8, h - 0.3], [x + w - 1.9, z + 0.15, 1.8, h - 0.3]].forEach(([a, b, v, u], i) => { m.box(a, 0.06, b, a + v, 0.3, b + u, [0.93, 0.62, 0.33]); m.box(i ? a + v - 0.3 : a, 0.3, b, i ? a + v : a + 0.3, 0.66, b + u, [0.85, 0.52, 0.26]); });
    m.tube(cx, 0, cz, 0.42, 0.75, 0.85, [0.93, 0.9, 0.85], 12); m.tube(cx, 0.4, cz, big ? 1.7 : 1.1, 0.09, 0.07, [0.5, 0.36, 0.24], 6); [[0, 0, 0], [0.42, -0.2, 0.2], [-0.4, -0.15, 0.1], [0.05, -0.2, -0.42]].forEach(([a, b, d]) => m.ball(cx + a, (big ? 2 : 1.35) + b, cz + d, 0.5, 0.42, 0.5, [0.36, 0.66, 0.26], 8, 6)); if (big) { round(x + 2.6, cz, 0.4); round(x + w - 2.6, cz, 0.4); } }
  // エレベーター・受付・部長席・コピー機
  liftMesh(m, p.at[0], pic);
  if (p.front) { m.box(5, 0, 13.05, 7, 0.62, 13.7, [0.75, 0.6, 0.45]); m.box(4.95, 0.62, 13, 7.05, 0.68, 13.78, [0.95, 0.93, 0.88]); m.ball(6.6, 0.84, 13.4, 0.14, 0.14, 0.14, [0.85, 0.5, 0.6], 7, 5); }
  if (p.boss) { const [x, z] = p.boss; desk(x, z, 2, 1); pc(x + 0.5, z + 0.4, 'down', 'code'); chair(x + 0.5, z - 0.38, 'down', [0.25, 0.22, 0.24]); m.box(x + 1.3, 0.46, z + 0.3, x + 1.8, 0.6, z + 0.7, [0.96, 0.96, 0.93]); }
  { const [x, z] = p.copy, d = p.tier ? 1.8 : 0.9; m.box(x + 0.1, 0, z + 0.1, x + 0.95, 0.75, z + d, [0.9, 0.91, 0.92]); m.box(x + 0.05, 0.75, z + 0.2, x + 0.95, 0.95, z + d - 0.2, [0.35, 0.38, 0.45]); }
  officeDeco(m, pic, lookType(), ...p.deco);
  if (p.ceo) ceoMesh(m, f, pic, chair, pc);
  // 観葉植物
  p.plants.forEach(([x, y]) => plantMesh(m, x, y, [0.92, 0.9, 0.86], [0.38, 0.7, 0.2]));
  return { m, f };
}

// 業種ごとに置いてあるもの（2×2マス）
function officeDeco(m, pic, type, x, z) {
  const B = (a, y, b, w, h, d, c) => m.box(x + a, y, z + b, x + a + w, y + h, z + b + d, c), paper = [0.97, 0.96, 0.93], dark = [0.2, 0.23, 0.31];
  if (type === 'game') [0, 1].forEach(i => { const c = i ? [0.3, 0.62, 0.78] : [0.85, 0.35, 0.5]; B(i + 0.1, 0, 0.5, 0.8, 0.75, 0.9, c); B(i + 0.1, 0.75, 0.5, 0.8, 0.85, 0.45, c); B(i + 0.16, 0.86, 0.95, 0.68, 0.52, 0.02, dark); pic('play', x + i + 0.2, 0.9, z + 0.98, 0.6, 0.44); B(i + 0.1, 1.6, 0.5, 0.8, 0.16, 0.6, [0.98, 0.82, 0.4]); m.ball(x + i + 0.35, 0.82, z + 1.2, 0.06, 0.06, 0.06, [0.9, 0.2, 0.2], 6, 4); });
  else if (type === 'web') [[0.55, 0.6, [0.95, 0.75, 0.3]], [1.5, 0.75, [0.35, 0.7, 0.68]], [0.95, 1.5, [0.9, 0.45, 0.4]]].forEach(([a, b, c]) => { m.ball(x + a, 0.2, z + b, 0.42, 0.22, 0.42, c, 10, 6); m.ball(x + a, 0.42, z + b - 0.16, 0.28, 0.2, 0.2, c, 9, 6); });
  else if (type === 'venture') { B(0.05, 0.5, 0.35, 1.9, 0.06, 1.25, [0.2, 0.5, 0.42]); B(0.98, 0.561, 0.35, 0.03, 0.004, 1.25, paper); B(0.96, 0.56, 0.25, 0.06, 0.16, 1.45, [0.9, 0.9, 0.92]); [[0.15, 0.45], [1.75, 0.45], [0.15, 1.4], [1.75, 1.4]].forEach(([a, b]) => B(a, 0, b, 0.08, 0.5, 0.08, dark)); m.ball(x + 0.5, 0.62, z + 1, 0.05, 0.05, 0.05, [1, 0.75, 0.3], 6, 4); }
  else if (type === 'food') { B(0.05, 0, 0.6, 1.9, 0.75, 0.7, [0.86, 0.87, 0.88]); B(0.05, 0.75, 0.6, 1.9, 0.04, 0.7, [0.25, 0.27, 0.3]); [[0.5, [0.85, 0.35, 0.25]], [1.45, [0.95, 0.75, 0.3]]].forEach(([a, c]) => { m.tube(x + a, 0.79, z + 0.95, 1.08, 0.26, 0.26, c, 10); m.ball(x + a, 1.12, z + 0.95, 0.05, 0.05, 0.05, dark, 6, 4); }); B(0.05, 1.55, 0.55, 1.9, 0.12, 0.6, [0.72, 0.74, 0.77]); [0.15, 1.75].forEach(a => B(a, 0.79, 0.6, 0.06, 0.78, 0.06, [0.72, 0.74, 0.77])); }
  else if (type === 'build') { B(0.05, 0, 0.4, 1.9, 0.6, 1.2, [0.8, 0.66, 0.46]); B(0.1, 0.6, 0.45, 1.8, 0.03, 1.1, [0.55, 0.72, 0.42]); [[0.25, 0.6, 0.45, 0.5], [0.85, 0.55, 0.35, 0.85], [1.4, 1, 0.35, 0.4]].forEach(([a, b, w, h], i) => { B(a, 0.63, b, w, h, 0.35, [[0.95, 0.93, 0.88], [0.75, 0.83, 0.9], [0.93, 0.8, 0.62]][i]); B(a - 0.03, 0.63 + h, b - 0.03, w + 0.06, 0.06, 0.41, [[0.8, 0.4, 0.3], [0.3, 0.4, 0.55], [0.4, 0.55, 0.4]][i]); }); B(1.25, 0.63, 0.55, 0.06, 1.25, 0.06, [0.95, 0.7, 0.2]); B(0.75, 1.82, 0.55, 1, 0.06, 0.06, [0.95, 0.7, 0.2]); B(0.85, 1.5, 0.57, 0.02, 0.32, 0.02, dark); }
  else if (type === 'bank') { B(0.1, 0, 0.5, 1.05, 1.5, 0.8, [0.55, 0.6, 0.64]); B(0.18, 0.1, 1.3, 0.89, 1.3, 0.04, [0.72, 0.76, 0.8]); for (let k = 0; k < 8; k++) m.ball(x + 0.62 + Math.sin(k * 0.785) * 0.22, 0.78 + Math.cos(k * 0.785) * 0.22, z + 1.37, 0.04, 0.04, 0.04, [0.9, 0.76, 0.36], 6, 4); m.ball(x + 0.62, 0.78, z + 1.37, 0.08, 0.08, 0.05, dark, 8, 5); m.ball(x + 1.55, 0.36, z + 0.95, 0.32, 0.28, 0.36, [0.95, 0.65, 0.68], 12, 8); m.ball(x + 1.55, 0.36, z + 1.3, 0.11, 0.09, 0.08, [0.9, 0.5, 0.55], 8, 5); [-0.16, 0.16].forEach(a => { B(1.5 + a, 0, 0.8, 0.1, 0.14, 0.3, [0.9, 0.5, 0.55]); m.ball(x + 1.55 + a, 0.62, z + 1.05, 0.08, 0.1, 0.05, [0.9, 0.5, 0.55], 7, 5); m.ball(x + 1.55 + a * 0.8, 0.45, z + 1.25, 0.03, 0.03, 0.03, dark, 6, 4); }); B(1.45, 0.63, 0.85, 0.2, 0.012, 0.05, dark); }
  else if (type === 'consul') { B(0.05, 0, 0.7, 1.9, 1.7, 0.6, [0.42, 0.28, 0.2]); for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) B(0.14 + i * 0.172, 0.1 + r * 0.4, 1.24, 0.14, 0.24 + rnd(i, r) * 0.08, 0.1, [[0.75, 0.3, 0.28], [0.28, 0.4, 0.6], [0.9, 0.85, 0.7], [0.3, 0.52, 0.42]][Math.floor(rnd(r, i) * 4)]); }
  else if (type === 'inhouse') [[0.1, 0, 0.5, 0], [1.05, 0, 0.5, 1], [0.55, 0.75, 0.55, 2], [0.2, 0, 1.25, 1]].forEach(([a, y, b, k]) => { const h = y ? 0.55 : k && b > 1 ? 0.45 : 0.75; B(a, y, b, 0.85, h, 0.65, [[0.82, 0.66, 0.44], [0.78, 0.61, 0.4], [0.86, 0.7, 0.48]][k]); B(a + 0.38, y + 0.001, b - 0.004, 0.1, h + 0.004, 0.66, [0.93, 0.88, 0.74]); });
  else if (type === 'big') { B(0.05, 0, 0.6, 1.9, 0.5, 0.75, [0.93, 0.94, 0.95]); B(0.12, 0.5, 0.66, 1.76, 1.1, 0.08, [0.55, 0.6, 0.68]); pic('poster', x + 0.2, 0.55, z + 0.75, 1.6, 1); [0.45, 1, 1.55].forEach((a, i) => m.tube(x + a, 0.5, z + 1.1, 0.72, 0.09, 0.05, [0.93, 0.76, 0.32], 8)); }
  else { [0, 1].forEach(i => { B(i + 0.06, 0, 0.6, 0.88, 1.25, 0.6, [0.78, 0.81, 0.84]); for (let r = 0; r < 4; r++) { B(i + 0.11, 0.06 + r * 0.3, 1.19, 0.78, 0.26, 0.03, [0.88, 0.9, 0.92]); B(i + 0.4, 0.2 + r * 0.3, 1.22, 0.2, 0.03, 0.03, dark); } }); B(0.2, 1.25, 0.7, 0.6, 0.3, 0.4, [0.82, 0.66, 0.44]); }
}

// ---- 同僚の動き ----
function staffPlan(n) {
  const t = S.t; if ((guestNow() ? isWeekend() : isHoliday()) || t < n.inT || t >= n.outT) return 'out';
  if (n.guest) return S.visit != null || S.work && S.work.task === 'talk' ? 'seat' : 'out';
  if (floor.hall) return t >= 690 && t < 810 || n.k % 3 === 0 ? 'seat' : 'out';       // 食堂と庭園は、お昼がいちばんにぎやか
  if (t >= 725 && t < 775) return n.k % 3 === 0 ? 'rest' : 'out';
  return n.roam ? 'roam' : 'seat';
}
function staffGoal(n) {
  if (n.plan === 'out') return floor.at[0].door;
  if (n.plan === 'rest') { const r = floor.rest[n.k % floor.rest.length]; return { x: r[0], y: r[1] }; }
  if (n.plan === 'roam') { const r = pick(floor.roam); return { x: r[0], y: r[1] }; }
  return { x: n.seat[0], y: n.seat[1] };
}
function syncStaff() {
  const boss = staffNow()[7].p, all = (floor.dept ? [] : hereNow()).filter(s => S.visit == null || s.k !== 7).concat(extraNow(), tour != null || floor.dept ? [] : [{ p: S.visit != null ? Object.assign({}, boss, { job: '人事・面接官' }) : GUEST, seat: floor.ceo ? [floor.ceo + 4, 6, 'right'] : [1, 1, 'right'], k: 99, guest: 1 }], floor.ceo && S.biz.n >= 5 ? [{ p: SECRETARY, seat: [floor.ceo + 2, 2, 'down'], k: 98 }] : []);
  npcs = all.map(s => Object.assign(makeWalker(floor.at[0].door.x, floor.at[0].door.y, 1.8 + Math.random() * 0.5), s, { inT: s.guest ? 0 : 480 + s.k * 4 % 50, outT: s.guest ? (S.visit != null ? 1320 : 1080) : 1085 + s.k * 47 % 190, roam: false, wait: 10 + Math.random() * 50, plan: '' }));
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
