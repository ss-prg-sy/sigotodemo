// 社長室：自分の会社だけ、フロアの東に広い部屋がつく。大きな机・応接ソファ・経営ボード・専用エレベーターがそろっていて、部屋の中だけで仕事ができる
const CEO_W = 10, CEO_H = 9;              // 部屋の大きさ（いちばん左の列は仕切り）
const SECRETARY = { name: 'さえさん', key: 'secretary', job: '秘書', c: '#6d5a8a', hair: '#2f2622', lines: ['社長、今日の予定は、まだ動かせますよ。', 'おいそぎでなければ、お茶をどうぞ。', '社長が休んでも、みんなちゃんとやっています。', 'お客さまから、お礼の手紙が届いていました。'] };
const ceoFloors = {};
function ceoFloor(p) {
  if (ceoFloors[p.tier]) return ceoFloors[p.tier];
  const x = p.w, spot = b => Object.assign({ lv: 1, spot: 1 }, b);
  const at = p.at.filter(b => !['desk', 'meet', 'board'].includes(b.id)).concat([
    { id: 'desk', name: '社長のつくえ', x: x + 4, y: 3, w: 3, h: 1, tall: 0.8, door: { x: x + 5, y: 2 }, face: 'down', sit: 1, verb: '社長のいすにすわる' },
    { id: 'meet', name: '応接ソファ', x: x + 5, y: 6, w: 2, h: 2, tall: 0.5, door: { x: x + 7, y: 6 }, face: 'left', sit: 1, verb: 'ソファにすわる' },
    { id: 'board', name: '経営ボード', x: x + 4, y: -0.4, w: 3, h: 0.4, tall: 1.7, door: { x: x + 5, y: 0 }, face: 'up', verb: '経営ボードを見る' },
    { id: 'lift', name: '社長専用エレベーター', x: x + 8, y: 0, w: 2, h: 1, tall: 1.9, door: { x: x + 8, y: 1 }, face: 'up', verb: 'エレベーターに乗る' }].map(spot));
  return ceoFloors[p.tier] = Object.assign({}, p, { ceo: x, at, w: x + CEO_W, wall: p.wall === p.w ? x + 1 : p.wall, plants: p.plants.filter(a => a[0] !== p.w - 1 || a[1] !== 5).concat([[x + 9, 8], [x + 1, 8]]),
    block: p.block.filter(a => a[0] !== p.w - 1 || a[1] !== 5).concat([[x, 0, 1, 5], [x, 6, 1, p.h], [x + 1, CEO_H, CEO_W, p.h], [x + 1, 0, 2, 1], [x + 1, 3, 2, 1], [x + 2, 2, 1, 1], [x + 4, 3, 3, 1], [x + 5, 6, 2, 2], [x + 8, 0, 2, 1], [x + 9, 8, 1, 1], [x + 1, 8, 1, 1]]) });
}
function paintCeo(c) {
  const x = floor.ceo; c.fillStyle = '#7b4f35'; c.fillRect(x, 0, CEO_W, floor.h);
  for (let y = 0; y < CEO_H; y += 0.5) { c.fillStyle = y % 1 ? '#8a5b3e' : '#81543a'; c.fillRect(x + 0.5, y, CEO_W, 0.5); c.fillStyle = 'rgba(50,25,10,.3)'; for (let a = x + 0.5 + rnd(y * 2, 4) * 2.5; a < x + CEO_W; a += 2.5) c.fillRect(a, y, 0.03, 0.5); }
  [[x + 2.9, 1.1, 5.2, 3.6, '#8e2f3a'], [x + 3.4, 5.4, 5.2, 3.3, '#2f4a6d']].forEach(([a, b, w, h, k]) => { rr(c, a, b, w, h, 0.12, '#d9b45a'); rr(c, a + 0.1, b + 0.1, w - 0.2, h - 0.2, 0.08, k); c.strokeStyle = 'rgba(240,214,140,.7)'; c.lineWidth = 0.05; c.strokeRect(a + 0.3, b + 0.3, w - 0.6, h - 0.6); });
}
function ceoMesh(m, f, pic, chair, pc) {
  const x = floor.ceo, wood = [0.4, 0.25, 0.16], top = [0.52, 0.34, 0.21], gold = [0.9, 0.72, 0.32], hide = [0.3, 0.17, 0.12], cream = [0.93, 0.9, 0.84], B = (a, y, b, w, h, d, c) => m.box(x + a, y, b, x + a + w, y + h, b + d, c);
  // 木の仕切り。上はガラスの枠、入り口は廊下のつきあたり
  [[0, 5], [6, CEO_H]].forEach(([a, b]) => { B(0.42, 0, a, 0.16, 0.7, b - a, wood); B(0.42, 1.3, a, 0.16, 0.08, b - a, wood); for (let z = a; z <= b; z++) B(0.44, 0.7, Math.min(z, b - 0.12), 0.12, 0.6, 0.12, wood); });
  if (floor.h > CEO_H) f.box(x + 0.42, 0, CEO_H, x + CEO_W, 0.5, floor.h, [0.8, 0.8, 0.79]);
  // 本だなと、会社が大きくなるほどふえるトロフィー
  B(1.05, 0, 0.05, 1.9, 1.5, 0.6, wood); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) B(1.15 + i * 0.19, 0.12 + r * 0.46, 0.62, 0.15, 0.26 + rnd(i, r) * 0.1, 0.06, [[0.7, 0.28, 0.26], [0.25, 0.38, 0.58], [0.88, 0.82, 0.66], [0.28, 0.5, 0.4]][Math.floor(rnd(r, i) * 4)]);
  for (let i = 0; i <= floor.tier; i++) m.tube(x + 1.25 + i * 0.37, 1.5, 0.35, 1.72 + (i % 2) * 0.08, 0.05, 0.11, gold, 8);
  // 社長の大きな机
  B(4, 0, 3.12, 3, 0.44, 0.7, wood); B(3.92, 0.44, 3.02, 3.16, 0.07, 0.92, top); B(4.1, 0.1, 3.81, 2.8, 0.26, 0.03, top); B(5, 0.51, 3.7, 1, 0.12, 0.06, gold); pc(x + 4.55, 3.36, 'down', 'sheet'); B(6.45, 0.51, 3.3, 0.36, 0.05, 0.4, cream);
  B(5.12, 0.18, 2.3, 0.76, 0.16, 0.66, hide); B(5.12, 0.34, 2.18, 0.76, 0.82, 0.14, hide); [5.04, 5.86].forEach(a => B(a, 0.34, 2.34, 0.1, 0.2, 0.5, hide)); m.tube(x + 5.5, 0, 2.6, 0.18, 0.06, 0.06, gold, 6);
  // 応接ソファとガラスの机
  [[4, 0], [7, 1]].forEach(([a, s]) => { B(a + 0.05, 0.06, 5.95, 0.9, 0.22, 2, hide); B(s ? a + 0.75 : a + 0.03, 0.28, 5.95, 0.22, 0.42, 2, hide); [5.85, 7.85].forEach(z => B(a + 0.05, 0.06, z, 0.9, 0.42, 0.16, hide)); });
  B(5.2, 0.3, 6.2, 1.6, 0.05, 1.5, [0.7, 0.85, 0.9]); [[5.3, 6.3], [6.6, 6.3], [5.3, 7.5], [6.6, 7.5]].forEach(([a, z]) => B(a, 0, z, 0.08, 0.3, 0.08, gold)); m.tube(x + 6, 0.35, 6.95, 0.5, 0.07, 0.1, cream, 8); m.ball(x + 6, 0.6, 6.95, 0.15, 0.13, 0.15, [0.92, 0.5, 0.58], 7, 5);
  // 秘書の机、壁のボード、専用エレベーター
  B(1.1, 0, 3.15, 1.8, 0.4, 0.6, wood); B(1.05, 0.4, 3.05, 1.9, 0.06, 0.85, top); pc(x + 2.5, 3.4, 'down', 'sheet'); chair(x + 2.5, 2.62, 'down', hide);
  B(3.95, 0.72, 0.01, 3.1, 1.18, 0.04, gold); pic('board', x + 4, 0.76, 0.06, 3, 1.1); B(4.7, 1.98, 0.01, 1.6, 0.34, 0.03, gold); pic('ceo', x + 4.74, 2.01, 0.05, 1.52, 0.28);
  B(8, 0, 0, 2, 1.96, 0.9, wood); pic('elev', x + 8.05, 0, 0.91, 1.9, 1.9);
}
