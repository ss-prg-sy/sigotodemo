// オフィスの間取り。会社の人数で5段階に変わり、床や机の色と、置いてあるものは業種で変わる
const FLOOR_NAMES = ['小さな一室', '小さめのオフィス', 'ワンフロア', '広いフロア', '大企業のフロア', '町いちばんの本社'];      // 6つめは自社ビルだけ
const FLOOR_CAP = [25, 99, 399, 2999, 19999, 50000];            // その広さに入れる社員の数
const floorTier = c => { const i = c.id === -1 ? (S.biz ? S.biz.off : 0) : FLOOR_CAP.findIndex(n => c.people <= n); return i < 0 ? 4 : Math.min(4, i); };       // 間取りは5段階。いちばん大きな本社は、階の数だけがふえる
const ELEV = { id: 'elev', name: 'エレベーター', x: 0, y: 10, w: 4, h: 3, tall: 1.9, door: { x: 2, y: 13 }, verb: 'エレベーターに乗る' };
const MEET = { id: 'meet', name: '会議室A', x: 2, y: 1, w: 3, h: 2, tall: 0.5, door: { x: 5, y: 2 }, face: 'left', verb: '打合せの席につく' };
const spotAt = {
  desk: (x, y) => ({ id: 'desk', name: '自分の席', x, y: y - 1, w: 1, h: 1, tall: 0.8, door: { x, y }, face: 'up', sit: 1, verb: '席にすわる' }),
  board: x => ({ id: 'board', name: 'ホワイトボード', x, y: -0.4, w: 3, h: 0.4, tall: 1.7, door: { x: x + 1, y: 0 }, face: 'up', verb: 'ホワイトボードを使う' }),
  server: (x, w) => ({ id: 'server', name: 'サーバー室', x, y: 0, w, h: 1, tall: 1.7, door: { x: x + (w > 1 ? 1 : 0), y: 1 }, face: 'up', verb: 'サーバーを見る' }),
  vend: x => ({ id: 'vend', name: '自動販売機', x, y: 0, w: 1, h: 1, tall: 1.6, door: { x, y: 1 }, face: 'up', open: [0, 24], verb: '飲みものを買う' }),
  coffee: x => ({ id: 'coffee', name: '休憩室のコーヒー', x, y: 0, w: 2, h: 1, tall: 0.9, door: { x: x + 1, y: 1 }, face: 'up', open: [0, 24], verb: 'ひと休みする' }),
};
const grid2 = (xs, y) => xs.map(x => [x, y]);
// 同僚の席（office.js の STAFF と同じ順）。せまい所にない席は null
const SEATS = [[10, 9, 'up'], [12, 9, 'up'], [16, 9, 'up'], [20, 7, 'down'], [11, 6, 'down'], [10, 6, 'down'], [5, 12, 'down'], [15, 6, 'down'], [17, 6, 'down'], [15, 9, 'up'], [10, 11, 'down'], [12, 11, 'down'], [16, 11, 'down'], [17, 14, 'up']];
const SMALL_SEATS = SEATS.map((s, i) => ({ 3: [15, 11, 'down'], 10: [12, 6, 'down'], 11: [5, 9, 'up'], 12: [6, 6, 'down'], 13: [7, 9, 'up'] }[i] || s));
const REST5 = [[19, 2], [20, 3], [21, 2], [20, 2], [19, 3]];
// rooms=[左, 右, 種類] / part=仕切りの列 / wall=部屋の前の壁がどこまで続くか / door=出入り口 / isl=机の島の左上 / mine=自分の島 / fill=名前のない社員の数
const FLOORS = [
  { w: 15, h: 12, rooms: [[0, 6, 'meet']], part: [6], wall: 7, door: [5], isl: [[6, 7], [10, 7]], mine: 0, desk: [7, 9], board: 8, server: [12, 1], coffee: 13, elev: { y: 8, w: 3, door: { x: 1, y: 11 } },
    seats: [[8, 9, 'up'], [10, 9, 'up'], [6, 6, 'down'], null, [7, 6, 'down'], [12, 6, 'down'], null, [11, 6, 'down'], [11, 9, 'up'], [8, 6, 'down'], [12, 9, 'up'], [10, 6, 'down'], null, [6, 9, 'up']], max: 7,
    copy: [14, 4], deco: [13, 10], plants: [[0, 5], [0, 0]], rest: [[13, 2], [14, 2], [12, 2], [12, 3], [14, 3]], roam: [[9, 0], [13, 3], [12, 1], [9, 3], [4, 6]], fill: 0 },
  { w: 19, h: 14, rooms: [[0, 7, 'meet'], [8, 13, 'board'], [14, 18, 'rest']], part: [7, 13], wall: 19, door: [5, 9, 16], isl: grid2([5, 10, 15], 7), mine: 1, desk: [11, 9], board: 9, server: [14, 2], coffee: 17,
    seats: SMALL_SEATS, max: 11, boss: [15, 12], front: 1, table: [10, 1], copy: [18, 10], deco: [8, 12], plants: [[0, 6], [18, 5], [0, 0], [12, 13]], rest: [[17, 2], [18, 2], [16, 2], [15, 2], [17, 3]], roam: [[17, 10], [17, 1], [9, 5], [16, 5], [9, 2]], fill: 0 },
  { w: 24, h: 16, rooms: [[0, 7, 'meet'], [8, 14, 'board'], [15, 18, 'server'], [19, 23, 'rest']], part: [7, 14, 18], wall: 24, door: [5, 9, 16, 21], isl: grid2([5, 10, 15], 7).concat(grid2([10, 15], 12)), mine: 1, desk: [11, 9], board: 10, server: [15, 3], vend: 19, coffee: 20,
    seats: SEATS, max: 14, boss: [20, 8], front: 1, table: [10, 1], sofa: 22, copy: [23, 11], deco: [20, 12], plants: [[0, 6], [23, 5], [8, 15], [22, 15], [0, 15], [0, 0]], rest: REST5, roam: [[22, 11], [21, 1], [19, 1], [9, 5], [18, 5], [22, 10], [9, 2]], fill: 6 },
  { w: 34, h: 21, rooms: [[0, 7, 'meet'], [8, 14, 'board'], [15, 18, 'server'], [19, 25, 'rest'], [26, 33, 'meet']], part: [7, 14, 18, 25], wall: 34, door: [5, 9, 16, 21, 27], isl: grid2([5, 10, 15, 25, 30], 7).concat(grid2([10, 15, 20, 25, 30], 12), grid2([5, 10, 15, 20], 17)), mine: 1, desk: [11, 9], board: 10, server: [15, 3], vend: 19, coffee: 20,
    seats: SEATS, max: 14, boss: [20, 8], front: 1, table: [10, 1], more: [[29, 1, 3, 2]], sofa: 22, lounge: [25, 17, 6, 2], copy: [33, 11], deco: [32, 18], plants: [[0, 6], [33, 5], [0, 15], [0, 0], [33, 20], [0, 20], [23, 9], [24, 1]], rest: REST5.concat([[24, 3], [27, 16], [29, 19], [26, 19]]), roam: [[22, 10], [21, 1], [19, 1], [9, 5], [18, 5], [28, 5], [27, 16], [24, 15], [9, 2]], fill: 24 },
  { w: 46, h: 26, rooms: [[0, 7, 'meet'], [8, 14, 'board'], [15, 18, 'server'], [19, 31, 'rest'], [32, 38, 'meet'], [39, 45, 'meet']], part: [7, 14, 18, 31, 38], wall: 46, door: [5, 9, 16, 21, 28, 33, 40], isl: grid2([5, 10, 15, 25, 30, 35, 40], 7).concat(grid2([10, 15, 20, 25, 30, 35, 40], 12), grid2([5, 10, 15, 20, 35, 40], 17), grid2([5, 10, 15, 20, 35, 40], 22)), mine: 1, desk: [11, 9], board: 10, server: [15, 3], vend: 19, coffee: 20,
    seats: SEATS, max: 14, boss: [20, 8], front: 1, table: [10, 1], more: [[34, 1, 3, 2], [41, 1, 3, 2]], cafe: [[25, 1], [28, 1], [26, 3], [30, 3]], sofa: 22, lounge: [25, 18, 8, 4], copy: [45, 11], deco: [44, 15], plants: [[0, 6], [45, 5], [0, 15], [0, 0], [45, 25], [0, 25], [23, 9], [24, 23], [33, 23], [31, 0], [34, 16]], rest: REST5.concat([[25, 2], [28, 2], [29, 1], [27, 3], [29, 3], [26, 17], [30, 17], [28, 22], [31, 22], [24, 20], [24, 1]]), roam: [[22, 10], [21, 1], [19, 1], [9, 5], [18, 5], [28, 5], [40, 5], [28, 17], [33, 20], [24, 15], [38, 15], [9, 2]], fill: 46 },
].map((p, i) => {
  const elev = Object.assign({}, ELEV, p.elev), at = [elev, spotAt.desk(...p.desk), MEET, spotAt.board(p.board), spotAt.server(...p.server), p.vend != null && spotAt.vend(p.vend), spotAt.coffee(p.coffee)].filter(Boolean).map(b => Object.assign({ lv: 1, spot: 1 }, b));
  const block = [[2, 1, 3, 2], [p.copy[0], p.copy[1], 1, i ? 2 : 1], [p.deco[0], p.deco[1], 2, 2]].concat(p.table ? [[...p.table, 2, 2]] : [], p.more || [], p.sofa ? [[p.sofa, 1, 2, 1], [p.sofa, 3, 2, 1]] : [], p.boss ? [[...p.boss, 2, 1]] : [], p.front ? [[5, 13, 2, 1]] : [], (p.cafe || []).map(a => [...a, 1, 1]), p.lounge ? [p.lounge] : [], p.plants.map(a => [...a, 1, 1]));
  // 名前のない社員がすわる席：同僚と自分の席をのぞいて、ばらばらに
  const taken = new Set(p.seats.filter(Boolean).concat([p.desk]).map(s => s[0] + ',' + s[1]));
  const extra = p.isl.flatMap(([x, y]) => [0, 1, 2].flatMap(k => [[x + k, y - 1, 'down'], [x + k, y + 2, 'up']])).filter(s => !taken.has(s[0] + ',' + s[1])).sort((a, b) => rnd(a[0], a[1]) - rnd(b[0], b[1])).slice(0, p.fill);
  return Object.assign(p, { tier: i, at, block, extra });
});
// 業種ごとの見た目。rug=床 / plank=板ばり / wood=机 / seat=いす
const OFFICE_LOOK = {
  big: { rug: ['#c3cedb', '#bac7d6'], wood: [0.86, 0.87, 0.89], seat: [0.27, 0.36, 0.52] }, sier: { rug: ['#c9d5e2', '#c1cedd'], wood: [0.9, 0.83, 0.72], seat: [0.36, 0.42, 0.52] },
  web: { rug: ['#e2c79c', '#dabd90'], plank: 1, wood: [0.97, 0.96, 0.93], seat: [0.88, 0.52, 0.26] }, venture: { rug: ['#c9c6c0', '#c1beb8'], wood: [0.78, 0.6, 0.4], seat: [0.8, 0.3, 0.38] },
  inhouse: { rug: ['#d9d6bf', '#d1ceb5'], wood: [0.8, 0.82, 0.8], seat: [0.4, 0.52, 0.36] }, consul: { rug: ['#8f97ad', '#8790a7'], wood: [0.5, 0.34, 0.24], seat: [0.17, 0.18, 0.24] },
  game: { rug: ['#b9a9cf', '#b09fc8'], wood: [0.36, 0.34, 0.44], seat: [0.74, 0.3, 0.56] },
};
let floor = null;
function useFloor() { const c = officeCo(), p = FLOORS[floorTier(c)]; floor = offF ? deptFloor(p) : c.id === -1 ? ceoFloor(p) : p; OFFICE = floor.at; SIZE.office = [floor.w, floor.h]; }
