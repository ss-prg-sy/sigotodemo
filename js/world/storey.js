// 建物の階：外から見た階数と、中で行ける階数をそろえる
// shopF=お店の何階にいるか（0が1階） / offF=会社のビルの何階にいるか（nullは、いつもの階）
// ---- お店 ----
const hallRows = h => Math.max(1, Math.floor((h - 0.9) / 0.95));        // 大きな建物の、上の階の窓の段数（壁の絵 art.js と同じ）
const storeys = b => hostB(b) ? 1 : b.id === 'mall' ? 1 + Math.max(1, Math.floor((b.tall - 1.55) / 0.95)) : b.kind === 'hall' ? 1 + hallRows(b.tall) : b.kind === 'tower' ? 1 + Math.max(1, Math.floor((b.tall - 1.5) / 0.82)) : 1 + (b.up || 0);
// 上の階の中身。seat=席のある階 / goods=売り場 / same=1階と同じ設備 / 3階建てからは、いちばん上が屋上テラス
const UP_ROOM = {
  cafe: [['seat', '窓ぎわの席'], ['seat', '静かな読書席']], lounge: [['seat', '休けいラウンジ'], ['goods', 'おみやげ売り場', 'gift'], ['seat', '会員ラウンジ']], bar: [['seat', 'お座敷の階'], ['seat', '宴会の階']], sushi: [['seat', 'テーブル席'], ['seat', '個室の階']], noodle: [['seat', 'テーブル席']], bakery: [['seat', 'パンを食べる席'], ['goods', '焼き菓子売り場', 'bread']], conv: [['seat', 'イートイン'], ['goods', '日用品売り場', 'gift']],
  flower: [['goods', '鉢植えの階', 'flower'], ['goods', '季節の花の階', 'flower']], book: [['goods', '技術書の階', 'book'], ['goods', 'まんがの階', 'book'], ['seat', '読書席']], library: [['goods', '調べものの階', 'book'], ['seat', '自習室'], ['goods', '子どもの本の階', 'book']], super: [['goods', '日用品売り場', 'gift'], ['goods', 'お酒と乾物売り場', 'sake'], ['seat', '休けい所']], sento: [['seat', '湯上がり休けい処'], ['seat', '大広間']],
  game: [['same', 'なつかしのゲームの階'], ['same', 'クレーンゲームの階']], cinema: [['same', 'スクリーン2'], ['same', 'スクリーン3'], ['same', 'スクリーン4']], gym: [['same', 'マシンの階'], ['seat', '休けいラウンジ']], museum: [['same', '近代の絵の階'], ['same', '彫刻の階'], ['same', '特別展の階']], furn: [['goods', '雑貨の階', 'gift'], ['same', '寝室の家具の階']], estate: [['seat', '相談ラウンジ'], ['seat', '資料室']], carshop: [['same', '新型車の階'], ['seat', '商談ラウンジ']],
  farm: [['seat', 'いちごカフェ'], ['goods', 'ジャム売り場', 'food']], school: [['same', '2年目の教室'], ['goods', '図書室', 'book'], ['same', '特別教室']], works: [['same', '組み立ての階'], ['goods', '作品売り場', 'gift']], mall: [['goods', '服と雑貨の階', 'gift'], ['goods', '本とおもちゃの階', 'book'], ['seat', '休けい広場']],
};
// その建物の階の一覧。合体したお店は、上の階に入る
function shopFloors(b) {
  const ten = b.id === 'mall' ? [] : tenants(b), n = Math.max(storeys(b), 1 + ten.length), l = [{ name: b.id === 'mall' ? 'お店とフードコート' : ten.length ? b.name : '入口' }], u = UP_ROOM[roomKind(b)] || [['seat', '休けいの階']];
  for (let f = 1, k = 0; f < n; f++) { const s = ten[f - 1]; if (s) l.push({ shop: s, name: s.name }); else if (f === n - 1 && n > 2) l.push({ up: 'roof', name: '屋上テラス' }); else { const x = u[k++ % u.length]; l.push({ up: x[0], name: x[1], pal: x[2] }); } }
  return l;
}
// 上の階の間取り。広さは1階と同じ
function upRoom(p, fl) {
  if (fl.up === 'same') return p;
  const w = p.w, h = p.h, mid = Math.floor(w / 2), k = mid - 1, put = [], pal = fl.pal;
  if (fl.up === 'goods') {
    const row = (x, y) => put.push(pal === 'flower' ? ['isle', x, y, k, 1, pal] : ['shelf', x, y, k, pal]), back = x => put.push(pal === 'flower' ? ['isle', x, 0, k, 1, pal] : ['back', x, 0, k, pal]), walk = [];
    [0, w - k].forEach(x => { back(x); for (let y = 3; y < h - 2; y += 2) { row(x, y); walk.push([x + 1, y + 1], [x + k - 1, y - 1]); } });
    return { w, h, rug: p.rug, wall: p.wall, verb: '買い物をする', say: ['上の階まで来ると、しずかですね。', 'ここにあったのか、さがしてたんです。'], n: 4, till: [mid - 1, 2, 3], at: [mid, 3], clerk: [mid, 1, 'down'], put, walk };
  }
  const roof = fl.up === 'roof'; for (let y = roof ? 2 : 1; y < h - 1; y += y < 3 ? 3 : 2) put.push(['table', 1, y], ['table', w - 2, y]); if (w > 12) for (let y = 5; y < h - 1; y += 2) put.push(['table', mid - 3, y], ['table', mid + 3, y]);
  put.push(['sofa', mid - 1, 2]); if (roof) for (let x = 0; x < w; x += 2) put.push(['plant', x, 0]); else put.push(['plant', mid - 2, 0], ['plant', mid + 2, 0]);
  const pic = []; for (let x = 0.3; x + 1.9 < w; x += 2.1) pic.push(['win', x, roof ? 0.75 : 0.6, 2, roof ? 1.6 : 1.4]);
  return { w, h, rug: roof ? ['#a9d67c', '#9fcd72'] : p.rug, wall: roof ? '#cfe6f4' : p.wall, say: roof ? ['風が気持ちいいですね。', '町が、こんなに広がって見える。'] : ['ここ、すいてて穴場なんです。', '長居しちゃいますね。'], n: 4, rest: [mid - 1, 2, 2], put, walk: [[mid, 4], [mid - 1, h - 2]], pic };
}
function floorList() {
  const l = shopFloors(shopIn);
  sheet('階をうつる', shopIn.name + '（' + l.length + '階建て）', l.map((x, i) => ({ label: (i + 1) + '階　' + x.name, note: i === shopF ? 'いまいる階' : x.shop ? selfShut(x.shop) ? 'いまは閉店中' : PLACE_INFO[x.shop.id] : '', off: i === shopF, on: () => openRoom(shopIn, i) })).reverse().concat({ label: 'もどる', on: closeSheet }));
}
function napHere() {
  const key = 'nap' + shopIn.id + shopF; shopUsed = true; if (S.visited[key]) return toast('ここでは、もうゆっくり休んだ');
  S.visited[key] = 1; S.t += 10; addSta(3); addMood(4); S.log.push('「' + shopIn.name + '」の' + (shopF + 1) + '階で、ひと休みした'); me.sit = true; updateHud(); toast('ソファでひと休み。体力+3 気分+4');
}
Object.assign(ACTS, { stairs: floorList, nap: napHere });

// ---- 会社のビル：自社ビルを持つ会社は、ほかの階へも行ける ----
// 26階建てでも選びやすいように、行き先は意味のある8か所まで。同じ部署が続く階は「3〜6階　開発部」とまとめる。会社が大きくなるほど、行き先がふえる
const FLOOR_DEPT = [['開発部', null], ['営業部', 'consul'], ['総務と経理', 'inhouse'], ['デザイン部', 'web'], ['研究室', 'game']];
const coOwn = c => c.id === -1 ? S.biz && S.biz.own ? S.biz : null : c.firm && S.firms[c.id - BASE_CO].own ? S.firms[c.id - BASE_CO] : null;
const coFloors = c => { const b = coOwn(c); return b ? ownFloors(b) : 0; }, floorNow = () => offF || officeCo().floor;
function coStops(c) {
  const n = coFloors(c), l = [], food = n >= 5 ? 1 : 0, park = n >= 9 ? 1 : 0, a = 2 + food, m = n - a - park, k = Math.min(FLOOR_DEPT.length, m);
  if (food) l.push({ name: '社員食堂', hall: 'food', from: 2, to: 2 });
  for (let i = 0; i < k; i++) l.push({ name: craftOf(c) ? craftOf(c).dept[i] : FLOOR_DEPT[i][0], type: craftOf(c) ? null : FLOOR_DEPT[i][1], from: a + Math.floor(i * m / k), to: a + Math.floor((i + 1) * m / k) - 1 });
  if (park) l.push({ name: '空中庭園', hall: 'park', from: n - 1, to: n - 1 });
  return l.concat({ name: c.id === -1 ? '社長室のある階' : '本部', top: 1, from: n, to: n });
}
const stopNow = () => coStops(officeCo()).find(s => offF >= s.from && offF <= s.to), lookType = () => offF && stopNow().type || officeCo().type;
const stopText = s => (s.to > s.from ? s.from + '〜' : '') + s.to + '階　' + s.name;
// 部署の階：間取りは同じで、部署の人たちだけがいる
function deptFloor(p) {
  const c = officeCo(), st = stopNow(); if (st.hall) return hallFloor(st.hall);
  const serv = p.at.find(b => b.id === 'server'), all = p.isl.flatMap(([x, y]) => [0, 1, 2].flatMap(k => [[x + k, y - 1, 'down'], [x + k, y + 2, 'up']])).sort((a, b) => rnd(a[0] + offF, a[1]) - rnd(b[0] + offF, b[1]));
  return Object.assign({}, p, { dept: 1, at: p.at.filter(b => ['elev', 'vend', 'coffee'].includes(b.id)), block: p.block.concat([[serv.x, serv.y, serv.w, serv.h]]), extra: all.slice(0, clamp(Math.round(c.people / Math.max(1, coFloors(c) - 1)), 2, Math.min(all.length, 34))), mine: -1 });
}
function pickFloor() {
  const c = officeCo();
  sheet('何階へ行く？', c.bld.name + '（' + coFloors(c) + '階建て）。1階はロビーです。', coStops(c).reverse().map(s => { const here = floorNow() >= s.from && floorNow() <= s.to; return { label: stopText(s), note: here ? 'いまいる階' : s.hall ? SHOPS[s.hall].note : '', off: here, on: () => goFloor(s.top ? null : s.from) }; }).concat({ label: 'もどる', on: closeSheet }));
}
function goFloor(n) { fadeTo(() => { S.t += 1; offF = n; useFloor(); [MAP_W, MAP_H] = SIZE.office; npcs = []; rebuildSolid(); buildArt(); putMe(doorOf(liftB())); }); }

// ---- 社員食堂と空中庭園 ----
Object.assign(SHOPS, {
  food: { lead: '湯気のむこうから「おかわり、あるよ」。', note: 'ごはんが食べられる', items: [
    { label: '日替わり定食', price: 450, note: '体力+14 気分+5', min: 25, once: 1, do: () => { addSta(14); addMood(5); S.log.push('社員食堂で、日替わり定食を食べた'); } },
    { label: '食堂のプリン', price: 180, note: '気分+6', min: 10, once: 1, do: () => { addMood(6); } }] },
  park: { lead: '風が通る。町が遠くまで見わたせる。', note: 'ひと休みできる', items: [
    { label: '景色をながめる', price: 0, note: '気分+8 体力+2', min: 10, once: 1, do: () => { addMood(8); addSta(2); S.log.push('会社の空中庭園で、ひと息ついた'); } }] },
});
const FOOD_TABLES = [7, 13, 19].flatMap(x => [5, 9, 13].map(y => [x, y])), PARK_TREES = [[6, 2], [17, 3], [22, 6], [7, 8], [18, 9], [22, 13], [13, 14], [5, 15]], PARK_SEATS = [[9, 4], [14, 4], [9, 11], [15, 11], [19, 6]];
function hallFloor(k) {
  const food = k === 'food', at = [FLOORS[2].at[0], Object.assign({ id: k, lv: 1, spot: 1, face: 'up' }, food ? { name: '社員食堂', x: 8, y: 1, w: 12, h: 1, tall: 0.9, door: { x: 13, y: 2 }, verb: '食堂で食べる' } : { name: '空中庭園', x: 10, y: 0, w: 4, h: 1, tall: 1.1, door: { x: 12, y: 1 }, verb: '景色をながめる' })];
  const seats = food ? FOOD_TABLES.flatMap(([x, y]) => [0, 1, 2, 3].flatMap(i => [[x + i, y - 1, 'down'], [x + i, y + 1, 'up']])) : PARK_SEATS.flatMap(([x, y]) => [[x, y, 'down'], [x + 1, y, 'down']]);
  const plants = food ? [[0, 0], [23, 0], [0, 15], [5, 1]] : [], walk = food ? [[5, 4], [11, 7], [17, 11], [11, 12], [9, 2], [16, 2]] : [[5, 5], [12, 6], [16, 7], [11, 12], [20, 11], [8, 13], [11, 2]];
  return Object.assign({}, FLOORS[2], { dept: 1, hall: k, isl: [], part: [], wall: 0, seats: [], boss: null, lounge: null, at, plants, rest: walk, roam: walk, extra: seats.sort((a, b) => rnd(a[0], a[1]) - rnd(b[0], b[1])).slice(0, food ? 26 : 9), block: (food ? FOOD_TABLES.map(([x, y]) => [x, y, 4, 1]) : PARK_TREES.map(([x, y]) => [x, y, 1, 1]).concat([[10, 7, 5, 2]])).concat(plants.map(([x, y]) => [x, y, 1, 1])) });
}
function paintHall(c) {
  const p = floor, food = p.hall === 'food', [a, b] = food ? ['#ecdcc0', '#e6d4b5'] : ['#a4d177', '#9bca6e'];
  for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i, j, 1, 1); }
  c.fillStyle = food ? 'rgba(255,255,255,.5)' : '#ddd2bd'; if (food) c.fillRect(0, 2, p.w, 1.4); else [[0, 13, 22, 1], [4, 1, 1, 13], [4, 1, 17, 1], [20, 1, 1, 13], [12, 1, 1, 13]].forEach(r => c.fillRect(...r)); if (food) c.fillRect(0, 13, 5, 1);
}
function makeHallMesh(uv) {
  const m = new Mesh(), f = new Mesh(), p = floor, food = p.hall === 'food', W = p.w, H = p.h, wall = food ? [0.95, 0.92, 0.86] : [0.86, 0.91, 0.94], wood = [0.86, 0.66, 0.42], leg = [0.45, 0.48, 0.54], leaf = [0.36, 0.66, 0.26], e = p.at[0], z = e.y + e.h;
  const pic = (k, x, y, z, w, h) => m.quad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z], [0, 0, 1], ONE, uv[k]);
  f.box(-0.25, -0.5, -0.25, W + 0.25, -0.02, H + 0.25, [0.62, 0.6, 0.58]); f.box(-0.25, 0, -0.25, W + 0.25, 2.36, -0.01, wall); m.quad([0, 0, 0], [W, 0, 0], [W, 2.3, 0], [0, 2.3, 0], [0, 0, 1], ONE, uv.sky); [[-0.25, 0], [W, W + 0.25]].forEach(([a, b]) => f.box(a, 0, -0.01, b, food ? 1.25 : 0.7, H, wall));
  m.box(0, 0, e.y, e.w, 1.9, z - 0.02, [0.9, 0.92, 0.94]); pic('elev', 0, 0, z, e.w, 1.9); m.box(0, 1.9, z - 0.12, e.w, 2.52, z - 0.02, [0.2, 0.23, 0.31]); pic('logo', 0.04, 1.94, z, e.w - 0.08, 0.54);
  if (food) {
    m.box(8, 0, 1, 20, 0.8, 1.9, [0.94, 0.9, 0.83]); m.box(7.95, 0.8, 0.95, 20.05, 0.88, 2, wood);
    for (let i = 0; i < 9; i++) { const x = 8.8 + i * 1.3, c = [[0.85, 0.45, 0.3], [0.95, 0.8, 0.45], [0.5, 0.7, 0.35]][i % 3]; m.tube(x, 0.88, 1.5, 0.98, 0.26, 0.3, [0.8, 0.83, 0.86], 10); m.tube(x, 0.98, 1.5, 1.02, 0.25, 0.2, c, 10); }
    FOOD_TABLES.forEach(([x, y]) => { m.box(x, 0.4, y + 0.1, x + 4, 0.47, y + 0.9, wood); [x + 0.3, x + 3.6].forEach(a => m.box(a, 0, y + 0.4, a + 0.1, 0.4, y + 0.6, leg)); for (let i = 0; i < 4; i++) { [-0.38, 1.38].forEach(d => m.tube(x + i + 0.5, 0, y + d, 0.24, 0.13, 0.15, [[0.88, 0.5, 0.35], [0.4, 0.65, 0.6]][(i + x) % 2], 8)); if (rnd(x + i, y) > 0.5) { m.box(x + i + 0.2, 0.47, y + 0.55, x + i + 0.8, 0.49, y + 0.85, [0.6, 0.35, 0.25]); m.tube(x + i + 0.4, 0.49, y + 0.7, 0.55, 0.06, 0.1, ONE, 8); } } });
  } else {
    m.box(10, 0, 0.1, 14, 0.75, 0.3, [0.75, 0.8, 0.84]); [10.6, 13.2].forEach(x => { m.tube(x, 0, 0.7, 0.75, 0.06, 0.06, leg, 6); m.box(x - 0.2, 0.75, 0.5, x + 0.2, 0.98, 0.9, [0.25, 0.45, 0.65]); });
    PARK_TREES.forEach(([x, y], i) => { const a = x + 0.5, b = y + 0.5; m.tube(a, 0, b, 1, 0.09, 0.07, [0.5, 0.36, 0.24], 6); [[0, 1.3, 0], [0.3, 1.1, 0.12], [-0.3, 1.12, -0.05]].forEach(([p, h, q]) => m.ball(a + p, h, b + q, 0.42, 0.36, 0.42, i % 3 ? leaf : [0.55, 0.74, 0.3], 8, 6)); });
    PARK_SEATS.forEach(([x, y]) => { m.box(x, 0.18, y + 0.15, x + 2, 0.26, y + 0.6, wood); m.box(x, 0.26, y + 0.08, x + 2, 0.6, y + 0.15, wood); [x + 0.1, x + 1.8].forEach(a => m.box(a, 0, y + 0.2, a + 0.1, 0.18, y + 0.55, leg)); });
    m.box(10, 0, 7, 15, 0.26, 9, [0.82, 0.72, 0.6]); m.box(10.12, 0.26, 7.12, 14.88, 0.3, 8.88, [0.42, 0.62, 0.26]); for (let i = 0; i < 34; i++) m.ball(10.4 + rnd(i, 1) * 4.2, 0.4, 7.35 + rnd(i, 2) * 1.3, 0.1, 0.09, 0.1, [[0.95, 0.5, 0.6], [0.98, 0.82, 0.35], [0.97, 0.97, 0.95], [0.62, 0.5, 0.82]][i % 4], 6, 4);
  }
  p.plants.forEach(([x, y]) => { m.tube(x + 0.5, 0, y + 0.5, 0.32, 0.17, 0.22, [0.92, 0.9, 0.86], 9); m.ball(x + 0.5, 0.65, y + 0.5, 0.26, 0.36, 0.26, [0.38, 0.7, 0.2], 8, 6); });
  return { m, f };
}
