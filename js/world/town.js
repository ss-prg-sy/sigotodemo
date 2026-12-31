// 町の地面・道順さがし・住人の動き
const byId = id => BUILDINGS.find(b => b.id === id) || CITY.find(b => b.id === id) || FIELD.find(b => b.id === id) || OFFICE.find(b => b.id === id);
let scene = 'town';                    // いまの場面：town（町）/ city（オフィス街）/ office（会社の中）
let shopIn = null, tour = null, shopF = 0, offF = null;        // shopIn=中に入っているお店（shop.js） / tour=見に来ているグループ会社の番号（group.js）
const indoor = () => !!shopIn || scene === 'office';
const places = () => shopIn ? shopMap.at : scene === 'town' ? townPlaces() : scene === 'city' ? CITY : scene === 'field' ? FIELD : OFFICE;
const isWater = (x, y) => y >= RIVER[0] && y < RIVER[1] && !BRIDGES.includes(x);
let solid = [];

function rebuildSolid() {
  if (shopIn) { solid = Array.from({ length: MAP_H }, (_, y) => Array.from({ length: MAP_W }, (_, x) => shopSolid(x, y))); return; }
  if (scene === 'office') { solid = Array.from({ length: MAP_H }, (_, y) => Array.from({ length: MAP_W }, (_, x) => officeSolid(x, y))); }
  if (scene === 'city') { solid = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false)); cityTrees().concat(FOUNTAIN).forEach(([x, y]) => { solid[y][x] = true; }); }
  if (scene === 'field') { solid = Array.from({ length: MAP_H }, (_, y) => Array(MAP_W).fill(y >= MAP_H - 3)); FIELD_TREES.concat(FIELD_WALL).forEach(([x, y]) => { solid[y][x] = true; }); }
  if (scene === 'office') { OFFICE.filter(b => b.id !== 'board').forEach(b => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid[y][x] = true; }); return; }
  if (scene === 'town') {
  solid = Array.from({ length: MAP_H }, (_, y) => Array(MAP_W).fill(false).map((_, x) => isWater(x, y) || y >= MAP_H - 1));
  lotsNow = lotsIn(layout()); townTrees().concat(HEDGE, festNow() ? FEST_SIDE : [], POND, memoTrees(), plazaOn() ? PLAZA_POND : [], ...yards().map(b => yardWall(b))).forEach(([x, y]) => { solid[y][x] = true; });
  }
  places().filter(built).forEach(b => {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) solid[y][x] = true;
  });
}
const walkable = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && !solid[y][x];

function buildingAt(x, y) {
  return places().find(b => built(b) && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
}

// いちばん近い道順（幅優先さがし）。行けない場所なら null
function findPath(sx, sy, gx, gy, anyGoal) {   // anyGoal = いすの上など、ふだん通れない所を目的地にしてよい
  if (!anyGoal && !walkable(gx, gy)) return null;
  const from = new Map([[sy * MAP_W + sx, -1]]), q = [[sx, sy]], goal = gy * MAP_W + gx;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i], me = y * MAP_W + x;
    if (me === goal) {
      const path = [];
      for (let k = goal; from.get(k) !== -1; k = from.get(k)) path.unshift({ x: k % MAP_W, y: Math.floor(k / MAP_W) });
      return path;
    }
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, k = ny * MAP_W + nx;
      if ((walkable(nx, ny) || (anyGoal && k === goal)) && !from.has(k)) { from.set(k, me); q.push([nx, ny]); }
    }
  }
  return null;
}

function makeWalker(x, y, speed) { return { x, y, speed, path: [], dir: 'down', yaw: 0, step: 0, moving: false }; }
const tileOf = w => ({ x: Math.round(w.x), y: Math.round(w.y) });

function walkTo(w, gx, gy, anyGoal) {
  const t = tileOf(w), p = findPath(t.x, t.y, gx, gy, anyGoal);
  if (p) w.path = p;
  return !!p;
}
function stepWalker(w, dt) {
  let left = w.speed * dt;
  w.moving = w.path.length > 0; if (w.moving) { w.sit = false; w.face = null; }
  while (left > 0 && w.path.length) {
    const n = w.path[0], dx = n.x - w.x, dy = n.y - w.y, d = Math.hypot(dx, dy);
    if (d > 0.01) w.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (d <= left) { w.x = n.x; w.y = n.y; w.path.shift(); left -= d; }
    else { w.x += dx / d * left; w.y += dy / d * left; left = 0; }
  }
  if (w.moving) w.step += dt * w.speed;
}

// ---- 住人 ----
let npcs = [];
function placeDoor(id) {
  const b = byId(S.mall && MALL_SHOPS.includes(id) ? 'mall' : planNow().into[id] || id);
  return b && built(b) ? doorOf(b) : null;
}
function parkSpot() {
  for (let i = 0; i < 50; i++) {
    const x = PARK.x + Math.floor(Math.random() * PARK.w), y = PARK.y + Math.floor(Math.random() * PARK.h);
    if (walkable(x, y)) return { x, y };
  }
  return PARK.gate;
}
// その時間に、どこに居たいか
function planOf(n, t) {
  const plan = wishOf(n, t);
  return plan === 'home' || placeDoor(plan) ? plan : 'park';
}
function wishOf(n, t) {
  if (n.p.cat) return 'park';
  const o = n.off, fun = placeDoor(n.p.fun) || n.p.fun === 'park' ? n.p.fun : 'cafe';
  if (festNow() && (isWeekend() ? t >= 600 && o % 3 : t >= 1050 && t < 1230 && o % 2) && t < 1260) return 'park';
  if (isWeekend()) {
    if (t < 540 + o) return 'home';
    if (t < 720 + o) return fun;
    if (t < 900 + o) return 'park';
    if (t < 1080 + o) return n.p.home === 'h3' ? 'cafe' : 'super';
    return 'home';
  }
  if (t < 430 + o) return 'home';
  if (n.p.small) return t < 900 ? n.p.work : t < 1040 + o ? 'park' : 'home';
  if (t < 720) return n.p.work;
  if (t < 780) return ['cafe', 'park', 'bakery'][n.off % 3];
  if (t < 1050 + o) return n.p.work;
  if (t < 1170 + o) return fun;
  return 'home';
}
function goalTile(n, plan) {
  if (plan === 'park') return parkSpot();
  return placeDoor(plan === 'home' ? liveAt(n.p) : plan) || parkSpot();
}
function syncPeople(jump) {
  if (shopIn) return syncShop(jump);
  if (scene === 'city' || scene === 'field') return syncCrowd();
  if (scene === 'office') return syncStaff();
  townFolk().filter(p => (p.lv || 1) <= townLv()).forEach(p => {
    if (npcs.some(n => n.p === p)) return;
    const d = placeDoor(liveAt(p)) || { x: 6, y: 6 };
    npcs.push(Object.assign(makeWalker(d.x, d.y, 1.7 + Math.random() * 0.7), { p, off: Math.floor(Math.random() * 50), plan: 'home', inside: true, wait: 0 }));
  });
  if (jump) npcs.filter(n => !n.fix && !n.tail).forEach(n => {     // 時間が大きく飛んだら、その時間の居場所へ移す
    n.plan = planOf(n, S.t);
    const g = goalTile(n, n.plan);
    n.x = g.x; n.y = g.y; n.path = []; n.inside = n.plan !== 'park'; n.wait = 2;
  });
  reqCrowd(); tailNpc();
}
function stepPeople(dt, t) {
  if (shopIn) return stepShop(dt);
  if (scene === 'city' || scene === 'field') return stepCrowd(dt);
  if (scene === 'office') return stepStaff(dt);
  npcs.forEach(n => {
    if (n.fix) { n.inside = isShut(n.fix); return; }
    if (n.tail) return stepTail(n, dt);
    const plan = planOf(n, t);
    if (plan !== n.plan) {
      n.plan = plan; n.inside = false;
      const g = goalTile(n, plan);
      walkTo(n, g.x, g.y);
    }
    stepWalker(n, dt);
    if (n.path.length) return;
    if (n.plan !== 'park') { n.inside = true; return; }
    n.wait -= dt;
    if (n.wait <= 0) { n.wait = 3 + Math.random() * 6; const g = parkSpot(); walkTo(n, g.x, g.y); }
  });
}
function whereText(n) {
  if (n.fix) return '順番を待っている'; if (n.tail) return 'いっしょに散歩している';
  if (n.p.mob) return 'どこかへ向かっている';
  if (scene === 'office') return n.sit ? '席で仕事中' : n.plan === 'rest' ? '休憩室でひと休み' : '社内を歩いている';
  if (n.p.commute && n.plan === 'station') return '電車で会社へ行っている';
  const place = n.plan === 'home' ? '家' : n.plan === 'park' ? '公園' : byId(n.plan).name;
  if (n.path.length && n.plan !== 'park') return place + 'へ向かっている';
  return n.plan === 'home' ? '家でくつろいでいる' : n.plan === n.p.work && n.plan !== 'park' ? place + 'で仕事中' : place + 'ですごしている';
}
// 新しい建物が建った場所に立っていたら、入口の前へどかす
function pushOut(w) {
  const t = tileOf(w), b = buildingAt(t.x, t.y);
  if (b) { const d = doorOf(b); w.x = d.x; w.y = d.y; w.path = []; }
}
