// ショッピングモール：喫茶店・家具・不動産・車屋の4つを、お金を出して1つの大きな建物に合体させる。南の跡地は広場になる
// S.mall = 1 なら合体ずみ。集めているお金は S.fund.mall、工事は S.build.mall（ほかの建物と同じしくみ）
const MALL_SHOPS = ['cafe', 'furn', 'estate', 'carshop'], MALL_COST = 5e7, MALL_DAYS = 10, PLAZA = { x: 8, y: 42, w: 6, h: 5 }, PLAZA_POND = [[10, 43], [11, 43], [10, 44], [11, 44]];
const inMall = b => !!S.mall && MALL_SHOPS.includes(b.id), mallWait = b => b.id === 'mall' && !S.mall;
const shopLv = b => { const h = hostB(b); return h ? Math.max(upOf(b), upOf(h)) : upOf(b); };       // 入っている建物が大きくなると、中のお店もよくなる
function shapeMall() { const on = S && S.mall; MALL_SHOPS.forEach(id => { byId(id).lv = on ? 1e9 : 1; }); byId('mall').lv = on ? 1 : 1e9; shapePlan(); }
// モールと広場になった所の木は、どかす
const inBox = (o, x, y) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h;
const townTrees = () => S && S.mall ? TREES.filter(([x, y]) => !inBox(byId('mall'), x, y) && !inBox(PLAZA, x, y)).concat([[8, 42], [13, 42], [8, 46], [13, 46]]) : TREES;
const item = (up, town, ...a) => Object.assign(li(...a), { town }, up ? { up } : {});
SHOPS.mall = { lead: '吹きぬけのホールに、買い物をする人の声がひびく。', items: [
  item(0, 14, 'フードコートで食べる', 1300, 35, 12, 18, 'モールのフードコートで食べた'), item(0, 24, '新しい服を買う', 15000, 40, 24, 0, 'モールで新しい服を買った'),
  item(1, 26, 'マッサージを受ける', 9000, 60, 14, 32, 'モールでマッサージを受けた'), item(2, 40, '屋上の観覧車に乗る', 3000, 30, 38, 0, 'モールの屋上で観覧車に乗った'),
  item(3, 80, '高級レストランのコース', 60000, 120, 60, 36, 'モールの高級レストランで食事をした'), item(4, 160, '宝石店で買い物をする', 2000000, 60, 90, 0, 'モールの宝石店で、すてきな物を買った')] };
function enterMall(b) {
  const opts = MALL_SHOPS.map(id => { const s = byId(id); return { label: s.name, note: isShut(s) ? 'いまは閉店中' : { cafe: 'コーヒーと軽い食事', furn: '家具を買う', estate: '引っこし先をさがす', carshop: '車を買う' }[id], on: () => enterPlace(s) }; });
  sheet(b.name, 4 + tenants(b).length + 'つのお店が、1つの屋根の下に集まっています。', [{ label: 'フードコートと専門店', note: '食事・服・おたのしみ', main: 1, on: () => enterPlace(b, 1) }].concat(opts, tenants(b).map(tenantRow), canGive() && upOf(b) < UP_MAX ? { label: 'モールを大きくする', note: growNote(b).split('\n').pop(), on: () => growCard(b) } : [], { label: 'モールを出る', on: shopIn ? leaveShop : closeSheet }));
}
ACTS.mall = b => enterMall(b);
const mallNote = () => S.build.mall ? '工事中\nあと' + Math.max(1, S.build.mall - S.day) + '日' : 'あと ' + bigYen(upLeft(byId('mall')));
const mallOption = () => ({ label: 'お店を合体してモールにする', note: mallNote(), on: mallCard });
function mallCard() {
  const b = byId('mall'), left = upLeft(b), got = S.fund.mall || 0, body = el('div'), opts = [], bar = el('div', 'clock'), em = el('em'); em.style.width = Math.min(100, got / MALL_COST * 100) + '%'; bar.append(em);
  body.append(listBox(MALL_SHOPS.map(id => [byId(id).name, 'モールの中へ']).concat([['かかるお金', bigYen(MALL_COST)], ['集まったお金', S.build.mall ? 'ぜんぶ' : bigYen(got)], ['工事', S.build.mall ? 'あと' + Math.max(1, S.build.mall - S.day) + '日で完成' : MALL_DAYS + '日'], ['お店が移ったあと', '南の跡地は、噴水のある広場に']]))); if (!S.build.mall) body.append(bar);
  if (!S.build.mall) {
    if (S.money >= left) opts.push({ label: 'のこりを全部出す', note: bigYen(left) + '\n工事がはじまる', main: 1, on: () => giveSure(b, left) });
    opts.push({ label: '金額を決めて出す', note: S.money < 1e4 ? 'お金がたりない' : '1万円から', main: S.money < left, off: S.money < 1e4, on: () => giveFree(b) });
  }
  sheet('ショッピングモール計画', S.build.mall ? 'いま工事をしています。工事のあいだも、お店は開いています。' : 'カフェ・家具屋・不動産・車屋を、1つの大きなモールにまとめます。何回かに分けて出してもだいじょうぶ。', opts.concat({ label: 'とじる', main: !opts.length, on: closeSheet }), body);
}

// ---- 見た目 ----
function paintMall(c, l, b, w, h, front) {
  c.fillStyle = '#f3f0ea'; c.fillRect(0, 0, w, h); const base = 1.05, rows = Math.max(1, Math.floor((h - base - 0.5) / 0.95)), n = Math.round(w / 1.1), cw = (w - 0.3) / n, col = ['#d9573f', '#e9a53a', '#4f9a72', '#3f7fb5', '#8b6fa0'];
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.06, 0.55 + r * 0.95, cw - 0.12, 0.66, rnd(i + r * 7, 3) > 0.15);
  for (let i = 0; i < n; i++) { const x = 0.15 + i * cw; win(c, l, x + 0.05, h - 0.78, cw - 0.1, 0.7, true); c.fillStyle = col[i % 5]; c.fillRect(x + 0.02, h - 1.02, cw - 0.04, 0.2); }
  if (front) { const dx = Math.floor(b.w / 2) + 0.5 - WALL_IN; rr(c, dx - 0.95, h - 1.05, 1.9, 1.05, 0.06, '#c9502c'); win(c, l, dx - 0.82, h - 0.92, 0.8, 0.9, true); win(c, l, dx + 0.02, h - 0.92, 0.8, 0.9, true); }
}
function mallMesh(m, b) {
  const x0 = b.x + WALL_IN, x1 = b.x + b.w - WALL_IN, H = b.tall, cx = b.x + b.w / 2, cz = b.y + 1.9, glass = [0.55, 0.78, 0.92], bar = [0.95, 0.96, 0.97];
  // 屋上：ガラスの吹きぬけ、育つと観覧車
  m.tube(cx, H, cz, H + 0.25, 1.35, 1.35, bar, 14); m.ball(cx, H + 0.2, cz, 1.25, 0.8, 1.25, glass, 14, 8); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.ball(cx + Math.cos(a) * 0.9, H + 0.75, cz + Math.sin(a) * 0.9, 0.05, 0.05, 0.05, [1, 0.9, 0.6], 5, 3); }
  ['#d9573f', '#e9a53a', '#4f9a72', '#3f7fb5'].forEach((c, i) => { const X = x0 + 0.5 + (x1 - x0 - 1) * i / 3, z = b.y + b.h - 0.5; m.tube(X, H, z, H + 1, 0.03, 0.03, bar, 5); m.box(X, H + 0.55, z - 0.02, X + 0.5, H + 0.95, z + 0.02, rgb(c)); });
  if (b.up >= 2) { const X = x1 - 1, y = H + 1.35, R = 0.95, Z = b.y + 3.1; [-0.4, 0.4].forEach(o => m.box(X + o - 0.04, H, Z - 0.04, X + o + 0.04, y, Z + 0.04, bar)); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, px = X + Math.cos(a) * R, py = y + Math.sin(a) * R; m.box(px - 0.12, py - 0.12, Z - 0.1, px + 0.12, py + 0.1, Z + 0.1, rgb(['#d9573f', '#e9a53a', '#4f9a72', '#3f7fb5'][i % 4])); for (let k = 1; k < 6; k++) m.box(X + Math.cos(a) * R * k / 6 - 0.025, y + Math.sin(a) * R * k / 6 - 0.025, Z - 0.02, X + Math.cos(a) * R * k / 6 + 0.025, y + Math.sin(a) * R * k / 6 + 0.025, Z + 0.02, bar); } }
}
function paintPlaza(c) {
  const { x, y, w, h } = PLAZA; rr(c, x + 0.05, y + 0.05, w - 0.1, h - 0.1, 0.4, '#e4dccb'); c.strokeStyle = 'rgba(160,140,110,.35)'; c.lineWidth = 0.04; for (let i = 1; i < w; i++) { c.beginPath(); c.moveTo(x + i, y + 0.1); c.lineTo(x + i, y + h - 0.1); c.stroke(); } for (let i = 1; i < h; i++) { c.beginPath(); c.moveTo(x + 0.1, y + i); c.lineTo(x + w - 0.1, y + i); c.stroke(); }
  [[1.9, '#cfe0a8'], [1.65, '#e4dccb'], [1.02, '#5fa8cf']].forEach(([r, k]) => { c.fillStyle = k; c.beginPath(); c.arc(11, 44, r, 0, 7); c.fill(); });
}
function plazaMesh(m) {
  const st = [0.86, 0.85, 0.82], wt = [0.55, 0.8, 0.93]; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; m.ball(11 + Math.cos(a) * 1, 0.1, 44 + Math.sin(a) * 1, 0.19, 0.16, 0.19, st, 6, 4); }
  m.tube(11, 0, 44, 0.6, 0.16, 0.1, st, 8); m.tube(11, 0.6, 44, 0.68, 0.45, 0.5, st, 12); m.ball(11, 0.95, 44, 0.1, 0.35, 0.1, wt, 7, 5); for (let i = 0; i < 8; i++) { const a = i * 0.785; m.ball(11 + Math.cos(a) * 0.42, 0.74, 44 + Math.sin(a) * 0.42, 0.07, 0.12, 0.07, wt, 5, 3); }
  [9.2, 12.1].forEach(x => { m.box(x, 0.2, 46.1, x + 0.9, 0.27, 46.45, [0.72, 0.51, 0.33]); [x + 0.06, x + 0.76].forEach(a => m.box(a, 0, 46.15, a + 0.08, 0.2, 46.4, [0.35, 0.35, 0.4])); });
}
