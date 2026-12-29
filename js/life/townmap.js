// まちづくり会議の地図：町を上から見た小さな図。えらべる建物をさわってえらび、合体や引っこしは矢印で見せる
// o = { pick:[えらべる建物], on:さわったとき, from, to:矢印の建物, swap:入れかえ, yard:跡地にするか, area:目立たせる地区, zones:地区をさわる, mark:[印をつける建物], note:説明 }
const MAP_K = 22, MAP_Y = 0.66, MAP_HEAD = 6;       // 1マスの点の数 / たてを少しちぢめて、画面に入りやすくする
const mapTag = b => { const p = planNow(); return p.into[b.id] ? '跡地' : isMine(b) ? 'わが家' : { school: '学校', mansion: 'マンション' }[b.id] || PLACE_TAG[b.id] || (b.kind === 'house' && b.id !== 'home3' ? plotName(b).replace(/の家$/, '').replace(/さん$/, '') + '宅' : b.id.startsWith('home') ? '住まい' : placeName(b)); };
function townMap(o) {
  const box = el('div', 'tmap'), cvs = document.createElement('canvas'), W = TOWN_W * MAP_K, H = Math.round(TOWN_H * MAP_K * MAP_Y) + MAP_HEAD * 2; cvs.width = W; cvs.height = H;
  const c = cvs.getContext('2d'), X = x => x * MAP_K, Y = y => MAP_HEAD + y * MAP_K * MAP_Y, all = BUILDINGS.filter(b => built(b) || planNow().into[b.id]), pick = o.pick || [], mid = b => [X(b.x + b.w / 2), Y(b.y + b.h / 2)];
  c.fillStyle = '#d7ebbd'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fc6e6'; c.fillRect(0, Y(RIVER[0]), W, Y(RIVER[1]) - Y(RIVER[0]));
  c.fillStyle = '#fff'; ROAD_X.forEach(x => { c.fillRect(X(x), 0, X(2), x === 14 ? Y(RIVER[0]) : H); if (x === 14) c.fillRect(X(x), Y(RIVER[1]), X(2), H); }); ROAD_Y.forEach(y => c.fillRect(0, Y(y), W, Y(2) - Y(0)));
  rr(c, X(PARK.x), Y(PARK.y), X(PARK.w), Y(PARK.h) - Y(0), 10, '#a9d67c'); label(c, '公園', X(PARK.x + PARK.w / 2), Y(PARK.y + PARK.h / 2), 100, 20, '#3f6b2a');
  all.forEach(b => {
    const yard = planNow().into[b.id], on = pick.includes(b), a = o.from === b, z = o.to === b, m = o.mark && o.mark.includes(b), k = a ? '#e07b1f' : z ? '#c9502c' : m ? '#8b5fb0' : on ? '#1f66c1' : yard ? '#7dbb5a' : isMine(b) ? '#5b87a8' : '#a9b4c0', x = X(b.x) + 2, y = Y(b.y) + 2, w = X(b.w) - 4, h = Y(b.h) - Y(0) - 4;
    if (a || z) rr(c, x - 6, y - 6, w + 12, h + 12, 12, '#fff'); rr(c, x, y, w, h, 7, k); const quiet = !(a || z || m || on);
    if (!quiet || b.kind !== 'house') label(c, mapTag(b), x + w / 2, y + h / 2 + 1, w - 6, 21, '#fff');
  });
  if (o.zones) PLAN_ZONES.forEach(zn => { const y0 = Y(zn[2]), y1 = Y(Math.min(zn[3], TOWN_H)), on = !o.area || o.area === zn[0], v = planNow().cap[zn[0]]; c.fillStyle = on ? 'rgba(31,102,193,.13)' : 'rgba(255,255,255,.55)'; c.fillRect(0, y0, W, y1 - y0); c.strokeStyle = '#1f66c1'; c.lineWidth = 4; c.setLineDash([14, 9]); c.strokeRect(3, y0 + 2, W - 6, y1 - y0 - 4); c.setLineDash([]); if (!on) return; const t = zn[1] + '：' + CAPS[o.v != null ? o.v : v == null ? CAP_FREE : v][0]; rr(c, W / 2 - 190, (y0 + y1) / 2 - 22, 380, 44, 22, '#fff'); label(c, t, W / 2, (y0 + y1) / 2 + 1, 360, 25, '#1f4f8f'); });
  // 矢印：ここから → ここへ
  const arrowTo = (p, q, bend, k) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, m = [(p[0] + q[0]) / 2 + nx * bend, (p[1] + q[1]) / 2 + ny * bend], cut = Math.min(46, d * 0.42), e = Math.atan2(q[1] - m[1], q[0] - m[0]), E = [q[0] - Math.cos(e) * cut, q[1] - Math.sin(e) * cut];
    [['#fff', 17], [k, 9]].forEach(([s, w], i) => { c.strokeStyle = c.fillStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], E[0] - Math.cos(e) * 14, E[1] - Math.sin(e) * 14); c.stroke(); const r = i ? 24 : 31; c.beginPath(); c.moveTo(E[0] + Math.cos(e) * r * 0.6, E[1] + Math.sin(e) * r * 0.6); [2.35, -2.35].forEach(t => c.lineTo(E[0] + Math.cos(e + t) * r, E[1] + Math.sin(e + t) * r)); c.fill(); }); };
  const pin = (b, t, k, dy) => { const [x, y] = mid(b), w = t.length * 22 + 20, px = clamp(x, w / 2 + 3, W - w / 2 - 3), py = clamp(y + dy, 20, H - 20); rr(c, px - w / 2 - 3, py - 19, w + 6, 38, 19, '#fff'); rr(c, px - w / 2, py - 16, w, 32, 16, k); label(c, t, px, py + 1, w - 12, 21, '#fff'); };
  if (o.from && o.to) {
    const p = mid(o.from), q = mid(o.to), up = p[1] <= q[1] ? -1 : 1, half = b => (Y(b.h) - Y(0)) / 2 + 22;
    arrowTo(p, q, o.swap ? 46 : 34, '#e07b1f'); if (o.swap) arrowTo(q, p, 46, '#c9502c');
    [[o.from, '#e07b1f'], [o.to, '#c9502c']].forEach(([b, k]) => { const x = X(b.x) + 2, y = Y(b.y) + 2, w = X(b.w) - 4, h = Y(b.h) - Y(0) - 4; rr(c, x, y, w, h, 7, k); label(c, mapTag(b), x + w / 2, y + h / 2 + 1, w - 6, 21, '#fff'); });       // 店の名前は、矢印の上に出す
    pin(o.from, o.swap ? '引っこし' : o.yard ? 'あとは' + YARDS[o.yard][0] : '動くお店', '#e07b1f', up * half(o.from)); pin(o.to, o.swap ? '入れかわる' : 'ここに合体', '#c9502c', -up * half(o.to));
  } else if (o.from) pin(o.from, o.fromText || '動くお店', '#e07b1f', -(Y(o.from.h) - Y(0)) / 2 - 22);
  cvs.setAttribute('role', 'img'); cvs.setAttribute('aria-label', o.note || '町の地図');
  if (o.on) { cvs.classList.add('tap'); cvs.onclick = e => { const r = cvs.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * TOWN_W, y = ((e.clientY - r.top) / r.height * H - MAP_HEAD) / MAP_K / MAP_Y; if (o.zones) return o.on(PLAN_ZONES.find(z => y < z[3])); const near = pick.map(b => ({ b, d: Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d < 1) o.on(near.b); else toast(o.pickText || '青い建物をえらべます'); }; }
  if (o.note) box.append(el('p', 'mnote', o.note)); box.append(cvs); return box;
}
// 案の中身を、地図で見せる
function planMap(p) {
  const a = p.kind === 'cap' ? null : byId(p.a), b = p.b && byId(p.b);
  if (p.kind === 'cap') { const z = PLAN_ZONES.find(x => x[0] === p.a), cut = lowered(z, p.v); return townMap({ zones: 1, area: p.a, v: p.v, mark: cut, note: cut.length ? 'むらさきの ' + cut.length + 'けんが、低くなります。' : 'いま低くなる建物はありません。これから高くなりすぎないように決めておけます。' }); }
  if (p.kind === 'merge') return townMap({ from: a, to: b, yard: p.v });
  if (p.kind === 'swap') return townMap({ from: a, to: b, swap: 1 });
  if (p.kind === 'split') return townMap({ from: a, fromText: 'ここへもどる', mark: [hostB(a)].filter(Boolean), note: 'むらさきの建物から出て、オレンジの場所へもどります。' });
  return townMap({ from: a, fromText: isKept(a) ? 'また大きくなる' : 'このまま残す' });
}
const lowered = (z, v) => BUILDINGS.filter(b => built(b) && areaOf(b) === z && b.tall > CAPS[v][1] && !SYMBOLS.includes(b.id));
