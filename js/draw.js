// 絵を描くところ。町はあらかじめ1枚の絵にしておき、毎回はそれを貼るだけにして軽くする
const T = 72;
const cv = document.getElementById('view'), g = cv.getContext('2d');
let baseImg, lightImg, treeImg, vw = 0, vh = 0, dpr = 1;
const cam = { x: 11, y: 16, s: 14 };

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  vw = innerWidth; vh = innerHeight;
  cv.width = vw * dpr; cv.height = vh * dpr;
}
function sheetOf(w, h) {
  const c = document.createElement('canvas'); c.width = w * T; c.height = h * T;
  const x = c.getContext('2d'); x.scale(T, T); return [c, x];
}
function rr(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(clamp(v * k, 0, 255))).join(',') + ')';
}
const rnd = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };

function buildArt() {
  let c, l;
  [baseImg, c] = sheetOf(MAP_W, MAP_H);
  [lightImg, l] = sheetOf(MAP_W, MAP_H);
  // 草地
  c.fillStyle = '#9ccb6e'; c.fillRect(0, 0, MAP_W, MAP_H);
  for (let y = 0; y < 30; y++) for (let x = 0; x < MAP_W; x++) {
    const r = rnd(x, y);
    if (r < 0.35) { c.strokeStyle = '#84b558'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + r * 2, y + 0.6); c.lineTo(x + r * 2 + 0.07, y + 0.42); c.lineTo(x + r * 2 + 0.14, y + 0.6); c.stroke(); }
    else if (r > 0.93) { c.fillStyle = r > 0.965 ? '#fff6d8' : '#f3b6c0'; c.beginPath(); c.arc(x + 0.5, y + 0.4, 0.08, 0, 7); c.fill(); }
  }
  // 道：歩道 → 車道 → 白線
  const vs = [6, 14], hs = [6, 14, 22];
  c.fillStyle = '#e6dcc6';
  vs.forEach(x => c.fillRect(x - 0.12, 0, 2.24, 30)); hs.forEach(y => c.fillRect(0, y - 0.12, MAP_W, 2.24));
  c.fillStyle = '#a9adb3';
  vs.forEach(x => c.fillRect(x + 0.3, 0, 1.4, 30)); hs.forEach(y => c.fillRect(0, y + 0.3, MAP_W, 1.4));
  c.fillStyle = '#f4f1e8';
  for (let i = 0; i < 30; i += 1) vs.forEach(x => { if (!hs.some(h => i >= h - 1 && i <= h + 2)) c.fillRect(x + 0.97, i + 0.2, 0.06, 0.55); });
  for (let i = 0; i < MAP_W; i += 1) hs.forEach(y => { if (!vs.some(v => i >= v - 1 && i <= v + 2)) c.fillRect(i + 0.2, y + 0.97, 0.55, 0.06); });
  vs.forEach(x => hs.forEach(y => { for (let k = 0; k < 4; k++) { c.fillRect(x + 0.42 + k * 0.33, y - 0.62, 0.17, 0.5); c.fillRect(x + 0.42 + k * 0.33, y + 2.12, 0.17, 0.5); } }));
  // 川
  c.fillStyle = '#d8cba6'; c.fillRect(0, 29.8, MAP_W, 0.3);
  c.fillStyle = '#6fb3cf'; c.fillRect(0, 30.05, MAP_W, 2);
  c.strokeStyle = '#a5d5e6'; c.lineWidth = 0.06;
  for (let i = 0; i < 16; i++) { const x = rnd(i, 3) * 21, y = 30.4 + rnd(i, 8) * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.8, y); c.stroke(); }
  // 公園
  rr(c, PARK.x + 0.05, PARK.y + 0.05, 5.9, 5.9, 0.5, '#b5da84');
  c.strokeStyle = '#e8d9b0'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(9.35, 9.35, 3.3, 3.3, 1.2); c.stroke();
  rr(c, 9.95, 9.95, 2.1, 2.1, 0.95, '#d8cba6'); rr(c, 10.08, 10.08, 1.84, 1.84, 0.85, '#6fb3cf');
  [[10.5, 10.6], [11.3, 11.2]].forEach(([x, y]) => { c.fillStyle = '#4f9a63'; c.beginPath(); c.arc(x, y, 0.17, 0.5, 6.1); c.lineTo(x, y); c.fill(); });
  rr(c, 9.1, 13.1, 1.1, 0.18, 0.05, '#9b6b43'); rr(c, 9.1, 13.32, 1.1, 0.24, 0.05, '#b98254');

  BUILDINGS.forEach(b => {
    // 入口から道までの小道
    const d = doorOf(b);
    if (built(b)) { rr(c, d.x + 0.1, d.y - 0.1, 0.8, 1.2, 0.1, '#e6dcc6'); drawBuilding(c, l, b); }
    else drawLot(c, b);
  });
  LAMPS.forEach(([x, y]) => {
    rr(c, x + 0.46, y - 0.35, 0.08, 1.1, 0, '#5a5f6b'); rr(c, x + 0.34, y - 0.5, 0.32, 0.22, 0.08, '#f5e9bd');
    const gr = l.createRadialGradient(x + 0.5, y, 0.1, x + 0.5, y, 2);
    gr.addColorStop(0, 'rgba(255,220,140,.75)'); gr.addColorStop(1, 'rgba(255,220,140,0)');
    l.fillStyle = gr; l.fillRect(x - 1.5, y - 2, 4, 4);
  });
  if (!treeImg) {
    let t; [treeImg, t] = sheetOf(2, 2);
    t.fillStyle = 'rgba(40,60,30,.22)'; t.beginPath(); t.ellipse(1, 1.75, 0.48, 0.17, 0, 0, 7); t.fill();
    rr(t, 0.9, 1.25, 0.2, 0.5, 0.05, '#84593a');
    [[1, 0.95, 0.55, '#4b8a4c'], [0.72, 1.05, 0.36, '#4b8a4c'], [1.28, 1.05, 0.36, '#4b8a4c'], [0.9, 0.8, 0.36, '#66a75d']].forEach(([x, y, r, f]) => { t.fillStyle = f; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill(); });
  }
}
function drawLot(c, b) {
  c.strokeStyle = '#b99a68'; c.lineWidth = 0.07; c.setLineDash([0.25, 0.2]);
  c.fillStyle = '#c9b984'; c.beginPath(); c.roundRect(b.x + 0.2, b.y + 0.2, b.w - 0.4, b.h - 0.4, 0.2); c.fill(); c.stroke(); c.setLineDash([]);
  const x = b.x + b.w / 2, y = b.y + b.h / 2;
  rr(c, x - 0.05, y, 0.1, 0.7, 0, '#84593a'); rr(c, x - 0.65, y - 0.35, 1.3, 0.55, 0.06, '#fffaf0'); label(c, '空き地', x, y - 0.07, 1.1, 0.32, '#6b5136');
}
function label(c, s, x, y, max, size, color) {
  c.font = 'bold ' + size + 'px "BIZ UDPGothic","Hiragino Maru Gothic ProN",Meiryo,sans-serif';
  const w = c.measureText(s).width;
  if (w > max) c.font = c.font.replace(/[\d.]+px/, size * max / w + 'px');
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function win(c, l, x, y, w, h) {
  rr(c, x, y, w, h, 0.05, '#8fb9cc'); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + w * 0.12, y + h * 0.12, w * 0.25, h * 0.76);
  rr(l, x, y, w, h, 0.05, '#ffdf8e');
}
function drawBuilding(c, l, b) {
  const { x, y, w, h } = b, m = 0.14, X = x + m, W = w - m * 2, base = y + h, dx = x + Math.floor(w / 2) + 0.5;
  c.fillStyle = 'rgba(50,50,70,.2)'; c.fillRect(X + 0.12, base - 0.1, W, 0.24);
  const tall = b.kind === 'office', wallH = tall ? h - 1 : b.kind === 'apart' ? 1.9 : 1.45, wy = base - wallH;
  c.fillStyle = b.wall; c.fillRect(X, wy, W, wallH);
  c.fillStyle = shade(b.wall, 0.88); c.fillRect(X, base - 0.18, W, 0.18);
  // 屋根
  if (tall) {
    rr(c, X - 0.05, y + 0.2, W + 0.1, 0.95, 0.08, shade(b.roof, 0.8)); rr(c, X + 0.1, y + 0.3, W - 0.2, 0.6, 0.05, b.roof);
    rr(c, X + 0.4, y + 0.36, 0.7, 0.4, 0.05, '#d5dade'); rr(c, X + W - 1.2, y + 0.36, 0.8, 0.4, 0.05, '#d5dade');
  } else {
    const ry = y + 0.1, rh = wy - ry + 0.12;
    c.fillStyle = b.roof; c.beginPath(); c.moveTo(X + 0.3, ry); c.lineTo(X + W - 0.3, ry); c.lineTo(X + W + 0.12, ry + rh); c.lineTo(X - 0.12, ry + rh); c.fill();
    c.strokeStyle = shade(b.roof, 0.86); c.lineWidth = 0.05;
    for (let k = 1; k < 4; k++) { const yy = ry + rh * k / 4; c.beginPath(); c.moveTo(X + 0.2 - k * 0.06, yy); c.lineTo(X + W - 0.2 + k * 0.06, yy); c.stroke(); }
    c.fillStyle = shade(b.roof, 0.75); c.fillRect(X - 0.12, ry + rh - 0.1, W + 0.24, 0.1);
  }
  // 窓と入口
  if (tall) {
    const n = w - 1;
    for (let r = 0; r < h - 2; r++) for (let k = 0; k < n; k++) win(c, l, X + 0.3 + k * (W - 0.6) / n + 0.08, wy + 0.35 + r * 0.82, (W - 0.6) / n - 0.16, 0.5);
    rr(c, dx - 0.62, base - 0.78, 1.24, 0.78, 0.05, '#4c6273'); win(c, l, dx - 0.54, base - 0.7, 0.5, 0.7); win(c, l, dx + 0.04, base - 0.7, 0.5, 0.7);
    rr(c, X + 0.3, base - 1.17, W - 0.6, 0.34, 0.05, shade(b.roof, 0.6)); label(c, b.sign, x + w / 2, base - 0.99, W - 0.9, 0.25, '#fff');
  } else if (b.kind === 'apart') {
    for (let k = 0; k < 4; k++) win(c, l, X + 0.3 + k * 1.1, wy + 0.22, 0.6, 0.45);
    c.fillStyle = shade(b.wall, 0.75); c.fillRect(X, wy + 0.8, W, 0.09);
    [0.3, 3.55].forEach(k => win(c, l, X + k, wy + 1.1, 0.7, 0.45));
    rr(c, dx - 0.34, base - 0.82, 0.68, 0.82, 0.05, '#7a4a34'); c.fillStyle = '#f0d27a'; c.beginPath(); c.arc(dx + 0.2, base - 0.4, 0.05, 0, 7); c.fill();
    rr(c, X + 1.12, base - 0.86, 0.72, 0.28, 0.03, '#fffaf0'); label(c, b.sign, X + 1.48, base - 0.71, 0.64, 0.2, '#6b3a2a');
  } else if (b.kind === 'house') {
    rr(c, dx - 0.28, base - 0.78, 0.56, 0.78, 0.05, '#8a5a3c');
    win(c, l, X + 0.25, wy + 0.5, 0.6, 0.5); win(c, l, X + W - 0.85, wy + 0.5, 0.6, 0.5);
  } else {
    rr(c, dx - 0.36, base - 0.8, 0.72, 0.8, 0.04, shade(b.roof, 0.6)); win(c, l, dx - 0.28, base - 0.72, 0.56, 0.6);
    const lw = dx - 0.36 - X - 0.35, rw = X + W - dx - 0.36 - 0.35;
    win(c, l, X + 0.18, base - 0.76, lw, 0.5); win(c, l, dx + 0.53, base - 0.76, rw, 0.5);
    if (b.kind === 'sento') {
      rr(c, X + W - 0.75, y - 0.1, 0.4, 1.2, 0.05, '#b9a48c'); rr(c, dx - 0.42, base - 0.84, 0.84, 0.32, 0.03, '#3f6fa0'); label(c, 'ゆ', dx, base - 0.68, 0.4, 0.27, '#fff');
    } else {
      for (let k = 0, n = Math.round(W / 0.3); k < n; k++) { c.fillStyle = k % 2 ? '#fffaf0' : b.roof; c.fillRect(X + k * W / n, base - 0.98, W / n + 0.01, 0.17); }
    }
    rr(c, X + 0.12, wy + 0.08, W - 0.24, 0.37, 0.05, '#fffaf0'); label(c, b.sign, x + w / 2, wy + 0.275, W - 0.45, 0.28, shade(b.roof, 0.7));
  }
}

function drawPerson(c, w, look, rain) {
  const k = look.small ? 0.78 : 1, bob = w.moving ? Math.abs(Math.sin(w.step * 5)) * 0.06 : 0, leg = w.moving ? Math.sin(w.step * 5) * 0.1 : 0;
  c.save(); c.translate(w.x + 0.5, w.y + 0.82); c.scale(k, k);
  c.fillStyle = 'rgba(40,40,60,.25)'; c.beginPath(); c.ellipse(0, 0.02, 0.27, 0.09, 0, 0, 7); c.fill();
  const side = w.dir === 'left' ? -1 : w.dir === 'right' ? 1 : 0;
  rr(c, -0.14 + side * leg, -0.17 - Math.max(0, leg), 0.12, 0.18, 0.04, '#3a3f52'); rr(c, 0.02 - side * leg, -0.17 - Math.max(0, -leg), 0.12, 0.18, 0.04, '#3a3f52');
  c.translate(0, -bob);
  rr(c, -0.2, -0.5, 0.4, 0.38, 0.12, look.c);
  if (look.me) {
    if (w.dir !== 'up') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-0.08 + side * 0.08, -0.5); c.lineTo(0.08 + side * 0.08, -0.5); c.lineTo(side * 0.08, -0.36); c.fill(); rr(c, -0.025 + side * 0.08, -0.45, 0.05, 0.2, 0.02, '#c9502c'); }
    rr(c, side < 0 ? -0.05 : 0.14, -0.28, 0.2, 0.16, 0.03, '#6b4630');
  }
  c.fillStyle = '#f6cfa8'; c.beginPath(); c.arc(0, -0.72, 0.27, 0, 7); c.fill();
  c.fillStyle = look.hair; c.beginPath();
  if (w.dir === 'up') c.arc(0, -0.74, 0.285, 0, 7);
  else { c.arc(0, -0.75, 0.285, Math.PI * 0.95, Math.PI * 2.05); c.quadraticCurveTo(side * 0.1, -0.84, -0.28, -0.7); }
  c.fill();
  if (side) { c.beginPath(); c.arc(-side * 0.14, -0.74, 0.17, 0, 7); c.fill(); }
  if (w.dir !== 'up') {
    c.fillStyle = '#2b2b3a';
    (side ? [side * 0.14] : [-0.1, 0.1]).forEach(ex => { c.beginPath(); c.ellipse(ex, -0.68, 0.03, 0.045, 0, 0, 7); c.fill(); });
  }
  if (rain) {
    c.fillStyle = '#5a5f6b'; c.fillRect(0.2, -1.15, 0.03, 0.8);
    c.fillStyle = look.me ? '#2f5f9e' : shade(look.c, 1.25); c.beginPath(); c.arc(0.08, -0.98, 0.46, Math.PI, 0); c.fill();
  }
  c.restore();
}
const ME = { me: 1, c: '#39466b', hair: '#33272a' };

// 時刻ごとの空の色
function skyTint(t) {
  const h = t / 60;
  const dark = h < 5 ? 1 : h < 7 ? (7 - h) / 2 * 0.6 : h < 17.5 ? 0 : h < 20 ? (h - 17.5) / 2.5 : 1;
  return { dark, dusk: Math.max(0, 1 - Math.abs(h - 17.9) / 1.3) };
}

function drawWorld(now, me, target, overview) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#86b35a'; g.fillRect(0, 0, cv.width, cv.height);
  const k = cam.s * dpr;
  g.setTransform(k, 0, 0, k, cv.width / 2 - cam.x * k, cv.height / 2 - cam.y * k);
  g.drawImage(baseImg, 0, 0, MAP_W, MAP_H);
  const things = TREES.map(([x, y]) => ({ y: y + 0.3, tree: x, ty: y }));
  npcs.forEach(n => { if (!n.inside) things.push({ y: n.y, n }); });
  if (me) things.push({ y: me.y + 0.01, me });
  things.sort((a, b) => a.y - b.y).forEach(o => {
    if (o.n) drawPerson(g, o.n, o.n.p, S.rain);
    else if (o.me) drawPerson(g, me, ME, S.rain);
    else g.drawImage(treeImg, o.tree - 0.5, o.ty - 0.95, 2, 2);
  });
  const sky = skyTint(S.t);
  if (S.rain) { g.fillStyle = 'rgba(70,85,120,.22)'; g.fillRect(-60, -60, 160, 160); }
  if (sky.dusk > 0) { g.fillStyle = 'rgba(255,120,50,' + sky.dusk * 0.24 + ')'; g.fillRect(-60, -60, 160, 160); }
  if (sky.dark > 0) {
    g.fillStyle = 'rgba(18,24,72,' + sky.dark * 0.58 + ')'; g.fillRect(-60, -60, 160, 160);
    g.globalAlpha = sky.dark; g.drawImage(lightImg, 0, 0, MAP_W, MAP_H); g.globalAlpha = 1;
  }
  const hop = Math.sin(now / 220) * 0.12;
  if (target) arrow(target.x + 0.5, target.y - 1.15 + hop, 0.34, '#c9502c');
  if (me && overview) arrow(me.x + 0.5, me.y - 0.55 + hop, 0.42, '#2f5f9e');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (S.rain) {
    g.strokeStyle = 'rgba(225,235,250,.55)'; g.lineWidth = 1.3; g.beginPath();
    for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * (vw + 60), y = (rnd(i, 2) * vh + now * (0.7 + rnd(i, 4) * 0.3)) % (vh + 30) - 20; g.moveTo(x, y); g.lineTo(x - 4, y + 15); }
    g.stroke();
  }
  // 目的地が画面の外なら、ふちに矢印
  if (target && !overview) {
    const sx = (target.x + 0.5 - cam.x) * cam.s + vw / 2, sy = (target.y - cam.y) * cam.s + vh / 2, p = 26;
    if (sx < 0 || sx > vw || sy < 100 || sy > vh - 110) {
      const a = Math.atan2(sy - vh / 2, sx - vw / 2);
      g.save(); g.translate(clamp(sx, p, vw - p), clamp(sy, 128, vh - 142)); g.rotate(a);
      g.fillStyle = '#c9502c'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.lineTo(-11, -13); g.lineTo(-5, 0); g.lineTo(-11, 13); g.closePath(); g.stroke(); g.fill(); g.restore();
    }
  }
}
function arrow(x, y, r, f) {
  g.fillStyle = f; g.strokeStyle = '#fff'; g.lineWidth = 0.1; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y - r); g.lineTo(x, y + r * 0.6); g.closePath(); g.stroke(); g.fill();
}

// 部屋の絵（買った家具がふえていく）
function drawRoom(c2) {
  c2.width = 880; c2.height = 480;
  const c = c2.getContext('2d'); c.scale(2.2, 2.2);
  c.fillStyle = '#f1e2c6'; c.fillRect(0, 0, 400, 130); c.fillStyle = '#cfa673'; c.fillRect(0, 130, 400, 90);
  c.fillStyle = '#bd935f'; for (let i = 0; i < 4; i++) c.fillRect(0, 148 + i * 20, 400, 1.5);
  c.fillStyle = '#e0cda9'; c.fillRect(0, 124, 400, 6);
  const night = skyTint(S.t).dark > 0.4;
  rr(c, 150, 24, 100, 70, 4, '#8a6242'); rr(c, 156, 30, 88, 58, 2, night ? '#27305e' : '#a9d8ea');
  if (night) { c.fillStyle = '#ffeeb0'; c.beginPath(); c.arc(222, 46, 8, 0, 7); c.fill(); [[170, 40], [186, 62], [206, 72]].forEach(p => c.fillRect(p[0], p[1], 2, 2)); }
  c.fillStyle = '#8a6242'; c.fillRect(198, 30, 4, 58);
  if (has('bed')) { rr(c, 18, 98, 118, 60, 8, '#8a5a3c'); rr(c, 24, 90, 108, 48, 10, '#fffaf0'); rr(c, 54, 92, 78, 52, 10, '#6f8fbf'); rr(c, 27, 95, 24, 30, 8, '#fff'); }
  else { rr(c, 22, 150, 110, 38, 8, '#fffaf0'); rr(c, 52, 148, 80, 42, 8, '#c98a7a'); rr(c, 26, 156, 22, 24, 7, '#fff'); }
  rr(c, 176, 150, 76, 10, 4, '#9b6b43'); c.fillStyle = '#7a5233'; c.fillRect(184, 160, 6, 22); c.fillRect(238, 160, 6, 22); rr(c, 206, 141, 14, 10, 3, '#fffaf0');
  if (has('pc')) { rr(c, 292, 112, 92, 8, 2, '#8a6242'); c.fillStyle = '#6d4c33'; c.fillRect(298, 120, 6, 52); c.fillRect(372, 120, 6, 52); rr(c, 312, 68, 54, 36, 3, '#2b3145'); rr(c, 316, 72, 46, 28, 1, '#7fc6b4'); c.fillStyle = '#2b3145'; c.fillRect(335, 104, 8, 8); }
  if (has('coffee')) { rr(c, 228, 126, 20, 25, 3, '#3d3f4a'); rr(c, 232, 137, 12, 11, 2, '#a5643a'); }
  if (has('plant')) { c.fillStyle = '#4b8a4c'; [[-10, -22, -0.5], [0, -30, 0], [10, -22, 0.5]].forEach(p => { c.beginPath(); c.ellipse(272 + p[0], 160 + p[1], 7, 19, p[2], 0, 7); c.fill(); }); rr(c, 261, 160, 22, 22, 4, '#c66a4a'); }
}
