// 3Dの町に貼る「絵」を描くところ（地面・建物の壁・自分の部屋）
const PPU = 80;                       // 壁の絵の細かさ（1マスあたりの点の数）
const ATLAS_W = 2048, ATLAS_H = 4096; // 壁の絵をまとめて貼る台紙

function rr(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function rgb(hex, k) { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => clamp(v * (k || 1) / 255, 0, 1)); }
function shade(hex, k) { return 'rgb(' + rgb(hex, k).map(v => Math.round(v * 255)).join(',') + ')'; }
const rnd = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
function canvasOf(w, h, k) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.scale(k, k); return [c, x]; }
function label(c, s, x, y, max, size, color) {
  c.font = 'bold ' + size + 'px "BIZ UDPGothic","Hiragino Maru Gothic ProN",Meiryo,sans-serif';
  const w = c.measureText(s).width;
  if (w > max) c.font = c.font.replace(/[\d.]+px/, size * max / w + 'px');
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
// 窓。l は「夜に光るところ」だけを描く紙
function win(c, l, x, y, w, h, lit) {
  rr(c, x - 0.04, y - 0.04, w + 0.08, h + 0.08, 0.04, 'rgba(60,60,80,.28)');
  rr(c, x, y, w, h, 0.03, '#8fb9cc');
  c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.moveTo(x + w * 0.1, y + h); c.lineTo(x + w * 0.45, y); c.lineTo(x + w * 0.7, y); c.lineTo(x + w * 0.35, y + h); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 0.05, y + h + 0.02, w + 0.1, 0.05);
  if (lit !== false) rr(l, x, y, w, h, 0.03, '#ffd98a');
}
const built = b => b.lv <= townLv();
const doorOf = b => b.door || { x: b.x + Math.floor(b.w / 2), y: b.y + b.h };
const WALL_IN = 0.14;                 // 敷地のふちから壁までのすきま

function paintWall(c, l, b, w, h, front) {
  c.fillStyle = b.wall; c.fillRect(0, 0, w, h);
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(60,50,80,.07)');
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = shade(b.wall, 0.72); c.fillRect(0, h - 0.14, w, 0.14);
  const dx = Math.floor(b.w / 2) + 0.5 - WALL_IN, dark = shade(b.roof, 0.6), k = b.kind;
  if (b.glass && !(front && b.tall < 1)) {          // ガラス張りのビル
    const g0 = c.createLinearGradient(0, 0, w, h); g0.addColorStop(0, '#d6ecf7'); g0.addColorStop(0.35, '#7fb6d9'); g0.addColorStop(0.6, '#a9d3ea'); g0.addColorStop(1, '#5f9cc6'); c.fillStyle = g0; c.fillRect(0.08, 0.08, w - 0.16, h - 1.4);
    const n = Math.round(w / 0.7), cw = (w - 0.16) / n;
    for (let y = 0.08, r = 0; y < h - 1.5; y += 0.62, r++) for (let i = 0; i < n; i++) if (rnd(i + b.x, r + (front ? 2 : 7)) > 0.4) { l.fillStyle = rnd(r, i) > 0.5 ? '#ffd98a' : '#ffeec2'; l.fillRect(0.12 + i * cw, y + 0.1, cw - 0.07, 0.44); } else { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0.08 + i * cw, y, cw, 0.62); }
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let y = 0.08; y < h - 1.3; y += 0.62) c.fillRect(0.08, y, w - 0.16, 0.07); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i <= n; i++) c.fillRect(0.08 + i * cw - 0.02, 0.08, 0.04, h - 1.4);
    if (front) { rr(c, dx - 0.9, h - 0.86, 1.8, 0.86, 0.04, dark); win(c, l, dx - 0.8, h - 0.77, 0.75, 0.74); win(c, l, dx + 0.05, h - 0.77, 0.75, 0.74); }
  } else if (k === 'tower') {
    const n = Math.max(2, Math.round(w / 0.95)), cw = (w - 0.3) / n, rows = Math.floor((h - 1.5) / 0.82);
    for (let r = 0; r < rows; r++) {
      const y = 0.3 + r * 0.82;
      if (b.id === 'mansion' && front) rr(c, 0.12, y + 0.5, w - 0.24, 0.2, 0.02, shade(b.wall, 0.82));
      for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, y, cw - 0.2, 0.48, rnd(i + b.x, r + (front ? 0 : 9)) > 0.25);
    }
    if (!front) return;
    rr(c, dx - 0.65, h - 0.8, 1.3, 0.8, 0.04, dark); win(c, l, dx - 0.55, h - 0.71, 0.5, 0.68); win(c, l, dx + 0.05, h - 0.71, 0.5, 0.68);
  } else if (k === 'hall') {
    const rows = Math.max(1, Math.floor((h - 0.9) / 0.95)), n = Math.round(w / 0.95), cw = (w - 0.3) / n;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, h - 1.95 - r * 0.9, cw - 0.2, 0.5);
    if (!front) { for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, h - 0.95, cw - 0.2, 0.5); return; }
    for (let i = 0; i < n; i++) { const x = 0.15 + i * cw; if (Math.abs(x + cw / 2 - dx) > 1.15) win(c, l, x + 0.1, h - 0.85, cw - 0.2, 0.5); }
    rr(c, dx - 0.72, h - 0.86, 1.44, 0.86, 0.04, dark); win(c, l, dx - 0.6, h - 0.74, 0.55, 0.7); win(c, l, dx + 0.05, h - 0.74, 0.55, 0.7);
  } else if (k === 'apart') {
    if (!front) { win(c, l, w / 2 - 0.3, 0.45, 0.6, 0.5); win(c, l, w / 2 - 0.3, h - 0.95, 0.6, 0.5); return; }
    for (let i = 0; i < 4; i++) win(c, l, 0.25 + i * 1.13, 0.35, 0.75, 0.5);
    win(c, l, 0.25, h - 0.92, 0.75, 0.5); win(c, l, 1.28, h - 0.92, 0.6, 0.5); win(c, l, 3.6, h - 0.92, 0.75, 0.5);
    rr(c, dx - 0.34, h - 0.86, 0.68, 0.86, 0.04, '#7a4a34'); rr(c, dx - 0.26, h - 0.78, 0.52, 0.3, 0.03, '#9b6446'); c.fillStyle = '#f0d27a'; c.beginPath(); c.arc(dx + 0.22, h - 0.38, 0.045, 0, 7); c.fill();
  } else if (k === 'house' || k === 'shrine') {
    if (!front) { win(c, l, w / 2 - 0.35, 0.42, 0.7, 0.5); return; }
    if (k === 'shrine') {
      for (let i = 0; i < 8; i++) { c.fillStyle = '#8a4a35'; c.fillRect(i * w / 7.6, 0, 0.1, h); }
      rr(c, dx - 0.6, 0.3, 1.2, h - 0.3, 0.02, '#5f3a2a'); rr(l, dx - 0.5, 0.4, 1, h - 0.6, 0.02, '#ffcf80'); return;
    }
    rr(c, dx - 0.3, h - 0.84, 0.6, 0.84, 0.04, '#8a5a3c'); rr(c, dx - 0.2, h - 0.74, 0.4, 0.26, 0.03, '#c9e0e6'); rr(l, dx - 0.2, h - 0.74, 0.4, 0.26, 0.03, '#ffd98a');
    win(c, l, 0.22, h - 0.98, 0.62, 0.52); win(c, l, w - 0.84, h - 0.98, 0.62, 0.52);
  } else {
    if (!front) { win(c, l, 0.4, h - 1.05, w - 0.8, 0.5); return; }
    const lw = dx - 0.95;
    win(c, l, 0.2, h - 0.84, Math.max(0.3, lw), 0.62); win(c, l, dx + 0.6, h - 0.84, Math.max(0.3, w - dx - 0.8), 0.62);
    rr(c, dx - 0.42, h - 0.9, 0.84, 0.9, 0.03, dark); win(c, l, dx - 0.33, h - 0.81, 0.66, 0.74);
    if (k === 'sento') { rr(c, dx - 0.5, h - 0.98, 1, 0.38, 0.03, '#3f6fa0'); label(c, 'ゆ', dx, h - 0.78, 0.5, 0.32, '#fff'); }
  }
}

// 地面の絵：草・道・公園
function paintGround(c, l) {
  c.fillStyle = '#9ccb6e'; c.fillRect(0, 0, MAP_W, MAP_H);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const r = rnd(x, y);
    if ((x + y) % 2) { c.fillStyle = 'rgba(120,175,80,.13)'; c.fillRect(x, y, 1, 1); }
    if (r < 0.35) { c.strokeStyle = '#84b558'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + r * 2, y + 0.6); c.lineTo(x + r * 2 + 0.07, y + 0.42); c.lineTo(x + r * 2 + 0.14, y + 0.6); c.stroke(); }
    else if (r > 0.9) { c.fillStyle = r > 0.95 ? '#fff6d8' : '#f3b6c0'; c.beginPath(); c.arc(x + 0.5, y + 0.4, 0.08, 0, 7); c.fill(); }
  }
  paintRoads(c, ROAD_X, ROAD_Y, MAP_W, MAP_H);
  // 川ぞいの道と、行き止まりの柵の前（x=14の道は川で終わり）
  c.fillStyle = '#d8cba6'; c.fillRect(0, RIVER[0] - 0.25, MAP_W, 0.25); c.fillRect(0, RIVER[1], MAP_W, 0.25);
  BRIDGES.filter((_, i) => i % 2 === 0).forEach(x => { c.fillStyle = '#b98a5c'; c.fillRect(x, RIVER[0] - 0.3, 2, RIVER[1] - RIVER[0] + 0.6); c.fillStyle = '#a1754a'; for (let y = RIVER[0] - 0.3; y < RIVER[1] + 0.3; y += 0.3) c.fillRect(x, y, 2, 0.04); });
  // 公園
  rr(c, PARK.x + 0.05, PARK.y + 0.05, 5.9, 5.9, 0.5, '#b5da84');
  c.strokeStyle = '#e8d9b0'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(9.35, 9.35, 3.3, 3.3, 1.2); c.stroke();
  rr(c, 9.93, 9.93, 2.14, 2.14, 0.95, '#cdbf98'); rr(c, 10.08, 10.08, 1.84, 1.84, 0.85, '#6fb3cf'); rr(c, 10.25, 10.2, 1.5, 0.8, 0.4, '#86c4dc');
  paintFeet(c, l, BUILDINGS, LAMPS);
}
// 道：歩道・車道・白線・横断歩道
function paintRoads(c, xs, ys, W, H) {
  const box = (col, a, b2, w) => { c.fillStyle = col; xs.forEach(x => c.fillRect(x + a, 0, w, H - 1 + b2)); ys.forEach(y => c.fillRect(0, y + a, W, w)); };
  box('#cfc3a8', -0.16, 0, 2.32); box('#eadfc9', -0.12, 0, 2.24); box('#c2c0bb', 0.26, 0, 1.48); box('#a3a7ae', 0.3, 0, 1.4);
  c.fillStyle = '#f4f1e8';
  for (let i = 0; i < H; i++) xs.forEach(x => { if (!ys.some(h => i >= h - 1 && i <= h + 2)) c.fillRect(x + 0.97, i + 0.2, 0.06, 0.55); });
  for (let i = 0; i < W; i++) ys.forEach(y => { if (!xs.some(v => i >= v - 1 && i <= v + 2)) c.fillRect(i + 0.2, y + 0.97, 0.55, 0.06); });
  xs.forEach(x => ys.forEach(y => { for (let k = 0; k < 4; k++) { c.fillRect(x + 0.42 + k * 0.33, y - 0.62, 0.17, 0.5); if (y + 2.7 < H) c.fillRect(x + 0.42 + k * 0.33, y + 2.12, 0.17, 0.5); } }));
}
// 建物の足もとと街灯のあかり
function paintFeet(c, l, list, lamps) {
  list.forEach(b => {
    const d = doorOf(b);
    if (!built(b)) {
      c.strokeStyle = '#a98a58'; c.lineWidth = 0.08; c.setLineDash([0.25, 0.2]); c.fillStyle = '#cbbb88';
      c.beginPath(); c.roundRect(b.x + 0.2, b.y + 0.2, b.w - 0.4, b.h - 0.4, 0.2); c.fill(); c.stroke(); c.setLineDash([]); return;
    }
    rr(c, d.x + 0.05, d.y - 0.1, 0.9, 1.2, 0.08, '#eadfc9');
    if (b.kind !== 'house') rr(c, b.x + 0.02, b.y + 0.02, b.w - 0.04, b.h + 0.1, 0.1, '#ddd2bc');
    // 壁ぎわの影：建物が地面にどっしり乗って見える
    const g2 = c.createLinearGradient(0, d.y - 0.15, 0, d.y + 0.35); g2.addColorStop(0, 'rgba(50,45,70,.38)'); g2.addColorStop(1, 'rgba(50,45,70,0)'); c.fillStyle = g2; c.fillRect(b.x + 0.1, d.y - 0.15, b.w - 0.2, 0.5);
    const y = d.y + 0.4, x = d.x + 0.5, g3 = l.createRadialGradient(x, y, 0.1, x, y, 1.5);
    g3.addColorStop(0, 'rgba(255,210,130,.6)'); g3.addColorStop(1, 'rgba(255,210,130,0)'); l.fillStyle = g3; l.fillRect(x - 2, y - 0.5, 4, 2);
  });
  lamps.forEach(([x, y]) => {
    const X = x + 0.5, Y = y + 0.5, gr = l.createRadialGradient(X, Y, 0.1, X, Y, 2.3);
    gr.addColorStop(0, 'rgba(255,215,135,.95)'); gr.addColorStop(0.5, 'rgba(255,205,120,.35)'); gr.addColorStop(1, 'rgba(255,200,110,0)');
    l.fillStyle = gr; l.fillRect(X - 2.4, Y - 2.4, 4.8, 4.8);
  });
}

// 時刻ごとの空の色
function skyTint(t) {
  const h = t / 60;
  const dark = h < 5 ? 1 : h < 7 ? (7 - h) / 2 * 0.6 : h < 17.5 ? 0 : h < 20 ? (h - 17.5) / 2.5 : 1;
  return { dark, dusk: Math.max(0, 1 - Math.abs(h - 17.9) / 1.3) };
}

// 部屋の絵（買った家具がふえていく）
// 高い階の窓：町の屋根と、遠くのビル
function roomView(c, night) {
  c.fillStyle = '#c9ced4'; c.fillRect(140, 10, 420, 112); c.save(); c.beginPath(); c.rect(146, 16, 408, 100); c.clip(); c.fillStyle = night ? '#232b57' : '#a9d8ea'; c.fillRect(146, 16, 408, 100);
  for (let i = 0; i < 22; i++) { const h = 18 + rnd(i, 7) * 42, x = 140 + i * 20; c.fillStyle = night ? '#38427a' : '#c3d6df'; c.fillRect(x, 92 - h, 16, h + 30); c.fillStyle = night ? '#ffdf94' : 'rgba(255,255,255,.7)'; for (let y = 98 - h; y < 90; y += 9) { if (rnd(i, y) > 0.35) c.fillRect(x + 3, y, 4, 4); if (rnd(y, i) > 0.35) c.fillRect(x + 9, y, 4, 4); } }
  for (let i = 0; i < 30; i++) { c.fillStyle = ['#b8553a', '#5b87a8', '#6a9a6d', '#c98a3f'][i % 4]; c.globalAlpha = night ? 0.45 : 1; c.fillRect(144 + i * 14, 94 + (i % 3) * 4, 11, 24); } c.globalAlpha = 1; c.restore();
  c.fillStyle = '#c9ced4'; [280, 416].forEach(x => c.fillRect(x, 14, 5, 104));
}
function drawRoom(c2) {
  const home = S.home, big = homeNow().big, RW = big ? 570 : 400, k = 880 / RW, look = { apart: ['#f1e2c6', '#cfa673'], mansion: ['#e6e4ec', '#c9ae8c'], house: ['#f4ead2', '#b98a5c'], tower: ['#e3e6ea', '#a79a8f'] }[home] || ['#f1e2c6', '#cfa673'];
  c2.width = 880; c2.height = Math.round(220 * k) - (big ? 0 : 4);
  const c = c2.getContext('2d'); c.scale(k, k);
  c.fillStyle = look[0]; c.fillRect(0, 0, RW, 130); c.fillStyle = look[1]; c.fillRect(0, 130, RW, 90);
  c.fillStyle = 'rgba(90,60,30,.2)'; for (let i = 0; i < 4; i++) c.fillRect(0, 148 + i * 20, RW, 1.5);
  c.fillStyle = 'rgba(150,120,80,.25)'; c.fillRect(0, 124, RW, 6);
  const night = skyTint(S.t).dark > 0.4;
  if (home === 'tower') roomView(c, night); else {
  rr(c, 150, 24, 100, 70, 4, '#8a6242'); rr(c, 156, 30, 88, 58, 2, night ? '#27305e' : '#a9d8ea');
  if (night) { c.fillStyle = '#ffeeb0'; c.beginPath(); c.arc(222, 46, 8, 0, 7); c.fill(); [[170, 40], [186, 62], [206, 72]].forEach(p => c.fillRect(p[0], p[1], 2, 2)); }
  c.fillStyle = '#8a6242'; c.fillRect(198, 30, 4, 58);
  }
  if (home === 'mansion') { rr(c, 418, 24, 110, 70, 4, '#8a6242'); rr(c, 424, 30, 98, 58, 2, night ? '#27305e' : '#a9d8ea'); c.fillStyle = '#8a6242'; c.fillRect(471, 30, 4, 58); }
  if (home === 'house') { rr(c, 412, 18, 130, 112, 3, '#8a6242'); rr(c, 418, 24, 118, 104, 2, night ? '#27305e' : '#bfe3ee'); c.fillStyle = night ? '#2f4a4a' : '#8fc36a'; c.fillRect(418, 92, 118, 36); [[438, '#e58aa0'], [462, '#f2c14e'], [500, '#e58aa0'], [522, '#fff']].forEach(([x, v]) => { c.fillStyle = v; c.beginPath(); c.arc(x, 100, 4, 0, 7); c.fill(); }); c.fillStyle = '#8a6242'; c.fillRect(475, 24, 4, 104); }
  if (big && has('tv')) { rr(c, home === 'tower' ? 440 : 272, home === 'tower' ? 84 : 8, 92, 52, 4, '#232733'); rr(c, home === 'tower' ? 444 : 276, home === 'tower' ? 88 : 12, 84, 44, 2, '#5f8fc0'); if (home === 'tower') { c.fillStyle = '#232733'; c.fillRect(480, 136, 12, 6); } }
  if (big && has('sofa')) { rr(c, 420, 138, 128, 34, 10, '#6f8f86'); rr(c, 412, 152, 144, 34, 10, '#7fa398'); rr(c, 424, 150, 58, 18, 7, '#93b5aa'); rr(c, 486, 150, 58, 18, 7, '#93b5aa'); }
  if (has('bed')) { rr(c, 18, 98, 118, 60, 8, '#8a5a3c'); rr(c, 24, 90, 108, 48, 10, '#fffaf0'); rr(c, 54, 92, 78, 52, 10, '#6f8fbf'); rr(c, 27, 95, 24, 30, 8, '#fff'); }
  else { rr(c, 22, 150, 110, 38, 8, '#fffaf0'); rr(c, 52, 148, 80, 42, 8, '#c98a7a'); rr(c, 26, 156, 22, 24, 7, '#fff'); }
  rr(c, 176, 150, 76, 10, 4, '#9b6b43'); c.fillStyle = '#7a5233'; c.fillRect(184, 160, 6, 22); c.fillRect(238, 160, 6, 22); rr(c, 206, 141, 14, 10, 3, '#fffaf0');
  if (has('pc')) { rr(c, 292, 112, 92, 8, 2, '#8a6242'); c.fillStyle = '#6d4c33'; c.fillRect(298, 120, 6, 52); c.fillRect(372, 120, 6, 52); rr(c, 312, 68, 54, 36, 3, '#2b3145'); rr(c, 316, 72, 46, 28, 1, '#7fc6b4'); c.fillStyle = '#2b3145'; c.fillRect(335, 104, 8, 8); }
  if (has('coffee')) { rr(c, 228, 126, 20, 25, 3, '#3d3f4a'); rr(c, 232, 137, 12, 11, 2, '#a5643a'); }
  if (has('plant')) { c.fillStyle = '#4b8a4c'; [[-10, -22, -0.5], [0, -30, 0], [10, -22, 0.5]].forEach(p => { c.beginPath(); c.ellipse(272 + p[0], 160 + p[1], 7, 19, p[2], 0, 7); c.fill(); }); rr(c, 261, 160, 22, 22, 4, '#c66a4a'); }
}
