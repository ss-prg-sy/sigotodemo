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
function win(c, l, x, y, w, h, lit, warm) {
  rr(c, x - 0.04, y - 0.04, w + 0.08, h + 0.08, 0.04, 'rgba(60,60,80,.28)');
  const wg = c.createLinearGradient(0, y, 0, y + h); wg.addColorStop(0, warm ? '#ffd98c' : '#6fa3d4'); wg.addColorStop(1, warm ? '#f2a94a' : '#2c5a92'); rr(c, x, y, w, h, 0.03, wg);
  c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.moveTo(x + w * 0.1, y + h); c.lineTo(x + w * 0.45, y); c.lineTo(x + w * 0.7, y); c.lineTo(x + w * 0.35, y + h); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 0.05, y + h + 0.02, w + 0.1, 0.05);
  if (lit !== false) rr(l, x, y, w, h, 0.03, '#ffd98a');
}
const built = b => b.lv <= townLv();
const doorOf = b => b.door || { x: b.x + Math.floor(b.w / 2), y: b.y + b.h };
const WALL_IN = 0.14;                 // 敷地のふちから壁までのすきま

function paintWall(c, l, b, w, h, front) {
  if (b.id === 'mall') return paintMall(c, l, b, w, h, front);
  if (b.maru) return paintMaru(c, l, b, w, h, front);
  c.fillStyle = b.wall; c.fillRect(0, 0, w, h);
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(60,50,80,.07)');
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = shade(b.wall, 0.72); c.fillRect(0, h - 0.14, w, 0.14);
  const dx = Math.floor(b.w / 2) + 0.5 - WALL_IN, dark = shade(b.roof, 0.6), k = b.kind;
  if (b.glass && !(front && b.tall < 1)) {          // ガラス張りのビル
    const g0 = c.createLinearGradient(0, 0, w, h); g0.addColorStop(0, '#6fa9dc'); g0.addColorStop(0.35, '#2f69ab'); g0.addColorStop(0.6, '#4583c2'); g0.addColorStop(1, '#234f8b'); c.fillStyle = g0; c.fillRect(0.08, 0.08, w - 0.16, h - 1.4);
    const n = Math.round(w / 0.7), cw = (w - 0.16) / n;
    for (let y = 0.08, r = 0; y < h - 1.5; y += 0.62, r++) for (let i = 0; i < n; i++) if (rnd(i + b.x, r + (front ? 2 : 7)) > 0.4) { l.fillStyle = rnd(r, i) > 0.5 ? '#ffd98a' : '#ffeec2'; l.fillRect(0.12 + i * cw, y + 0.1, cw - 0.07, 0.44); } else { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0.08 + i * cw, y, cw, 0.62); }
    c.fillStyle = 'rgba(215,230,245,.75)'; for (let y = 0.08; y < h - 1.3; y += 0.62) c.fillRect(0.08, y, w - 0.16, 0.05); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i <= n; i++) c.fillRect(0.08 + i * cw - 0.02, 0.08, 0.04, h - 1.4);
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
    const rows = hallRows(h), n = Math.round(w / 0.95), cw = (w - 0.3) / n;
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, h - 1.95 - r * 0.9, cw - 0.2, 0.5);
    if (!front) { for (let i = 0; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, h - 0.95, cw - 0.2, 0.5); return; }
    for (let i = 0; i < n; i++) { const x = 0.15 + i * cw; if (Math.abs(x + cw / 2 - dx) > 1.15) win(c, l, x + 0.1, h - 0.85, cw - 0.2, 0.5); }
    rr(c, dx - 0.72, h - 0.86, 1.44, 0.86, 0.04, dark); win(c, l, dx - 0.6, h - 0.74, 0.55, 0.7); win(c, l, dx + 0.05, h - 0.74, 0.55, 0.7);
  } else if (k === 'apart') {
    if (!front) { for (let y = 0.45; y < h - 1.8; y += 1) win(c, l, w / 2 - 0.3, y, 0.6, 0.5); win(c, l, w / 2 - 0.3, h - 0.95, 0.6, 0.5); return; }
    for (let y = 0.35; y < h - 1.9 || y < 0.4; y += 1) for (let i = 0; i < 4; i++) win(c, l, 0.25 + i * 1.13, y, 0.75, 0.5);
    win(c, l, 0.25, h - 0.92, 0.75, 0.5); win(c, l, 1.28, h - 0.92, 0.6, 0.5); win(c, l, 3.6, h - 0.92, 0.75, 0.5);
    rr(c, dx - 0.34, h - 0.86, 0.68, 0.86, 0.04, '#7a4a34'); rr(c, dx - 0.26, h - 0.78, 0.52, 0.3, 0.03, '#9b6446'); c.fillStyle = '#f0d27a'; c.beginPath(); c.arc(dx + 0.22, h - 0.38, 0.045, 0, 7); c.fill();
  } else if (k === 'house' || k === 'shrine') {
    if (k === 'house' && b.up) for (let y = h - 1.95; y > 0.1; y -= 0.9) for (const x of front ? [0.22, w / 2 - 0.31, w - 0.84] : [w / 2 - 0.35]) { win(c, l, x, y, 0.62, 0.5); if (front && b.up >= 3) rr(c, x - 0.08, y + 0.5, 0.78, 0.14, 0.02, shade(b.wall, 0.82)); }
    if (!front) { win(c, l, w / 2 - 0.35, b.up ? h - 0.95 : 0.42, 0.7, 0.5); return; }
    if (k === 'shrine') {
      for (let i = 0; i < 8; i++) { c.fillStyle = '#8a4a35'; c.fillRect(i * w / 7.6, 0, 0.1, h); }
      rr(c, dx - 0.6, 0.3, 1.2, h - 0.3, 0.02, '#5f3a2a'); rr(l, dx - 0.5, 0.4, 1, h - 0.6, 0.02, '#ffcf80'); return;
    }
    rr(c, dx - 0.3, h - 0.84, 0.6, 0.84, 0.04, '#8a5a3c'); rr(c, dx - 0.2, h - 0.74, 0.4, 0.26, 0.03, '#c9e0e6'); rr(l, dx - 0.2, h - 0.74, 0.4, 0.26, 0.03, '#ffd98a');
    if (w > 5) [1.2, 2.1, w - 1.82].forEach(x => win(c, l, x, h - 0.98, 0.62, 0.52));
    win(c, l, 0.22, h - 0.98, 0.62, 0.52); win(c, l, w - 0.84, h - 0.98, 0.62, 0.52);
  } else {
    const U = b.up || (b.flat ? 1 : 0); if (U) { const n = Math.max(2, Math.round(w / 0.95)), cw = (w - 0.3) / n; const st = (h - (b.tall0 || h)) / U; for (let r = 0; r < U; r++) for (let i = 0, y = h - (b.tall0 || h) - (r + 0.78) * st; i < n; i++) win(c, l, 0.15 + i * cw + 0.1, y, cw - 0.2, Math.min(0.55, st * 0.6), rnd(i + b.x, y) > 0.2, b.up >= 3); }
    if (!front) { win(c, l, 0.4, h - 1.05, w - 0.8, 0.5); return; }
    const lw = dx - 0.95;
    win(c, l, 0.2, h - 0.84, Math.max(0.3, lw), 0.62, true, true); win(c, l, dx + 0.6, h - 0.84, Math.max(0.3, w - dx - 0.8), 0.62, true, true);
    rr(c, dx - 0.42, h - 0.9, 0.84, 0.9, 0.03, dark); win(c, l, dx - 0.33, h - 0.81, 0.66, 0.74, true, true);
    if (k === 'sento') { rr(c, dx - 0.5, h - 0.98, 1, 0.38, 0.03, '#3f6fa0'); label(c, 'ゆ', dx, h - 0.78, 0.5, 0.32, '#fff'); }
  }
}

// 地面の絵：草・道・公園
function paintGround(c, l) {
  c.fillStyle = '#93c84c'; c.fillRect(0, 0, MAP_W, MAP_H);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const r = rnd(x, y);
    if ((x + y) % 2) { c.fillStyle = 'rgba(120,175,80,.13)'; c.fillRect(x, y, 1, 1); }
    if (r < 0.35) { c.strokeStyle = '#7ab33a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + r * 2, y + 0.6); c.lineTo(x + r * 2 + 0.07, y + 0.42); c.lineTo(x + r * 2 + 0.14, y + 0.6); c.stroke(); }
    else if (r > 0.9) { c.fillStyle = r > 0.95 ? '#fff6d8' : '#f3b6c0'; c.beginPath(); c.arc(x + 0.5, y + 0.4, 0.08, 0, 7); c.fill(); }
  }
  paintRoads(c, ROAD_X, ROAD_Y, MAP_W, MAP_H);
  // 川ぞいの道と、行き止まりの柵の前（x=14の道は川で終わり）
  c.fillStyle = '#d5d7d6'; c.fillRect(0, RIVER[0] - 0.25, MAP_W, 0.25); c.fillRect(0, RIVER[1], MAP_W, 0.25);
  BRIDGES.filter((_, i) => i % 2 === 0).forEach(x => { c.fillStyle = '#d3d6d8'; c.fillRect(x, RIVER[0] - 0.3, 2, RIVER[1] - RIVER[0] + 0.6); c.fillStyle = '#c3c7ca'; for (let y = RIVER[0] - 0.3; y < RIVER[1] + 0.3; y += 0.3) c.fillRect(x, y, 2, 0.04); });
  paintStreet(c); paintPark(c); paintLots(c);
  if (plazaOn()) paintPlaza(c);
  yards().forEach(b => paintYard(c, b));
  paintFest(c); paintFeet(c, l, BUILDINGS.filter(b => b.lv < 1e9), townLamps());
}
// 道：歩道・車道・白線・横断歩道
// れんが道の商店街
function paintStreet(c) {
  const y0 = STREET - 0.12, h = 2.24; c.fillStyle = '#d9b892'; c.fillRect(0, y0, MAP_W, h);
  for (let j = 0; j < 8; j++) for (let i = -1; i * 0.6 < MAP_W; i++) { c.fillStyle = rnd(i * 7, j * 9) > 0.5 ? '#e3c6a3' : '#cfa87f'; c.fillRect(i * 0.6 + (j % 2) * 0.3 + 0.02, y0 + j * 0.28 + 0.02, 0.56, 0.24); }
  c.fillStyle = '#c98f63'; c.fillRect(0, y0, MAP_W, 0.1); c.fillRect(0, y0 + h - 0.1, MAP_W, 0.1);
}
function paintPark(c) {
  const { x, y, w, h, cx, cz } = PARK, H = h - 0.35; rr(c, x - 0.05, y + 0.12, w + 0.1, H, 0.7, '#a5d95c');
  c.strokeStyle = '#ecdfba'; c.lineWidth = 0.75; c.beginPath(); c.roundRect(cx - 4.6, cz - 1.9, 9.2, 3.8, 1.7); c.moveTo(x, cz); c.lineTo(cx - 4.6, cz); c.moveTo(cx + 4.6, cz); c.lineTo(x + w, cz); c.moveTo(cx, y + 0.12); c.lineTo(cx, cz - 1.9); c.stroke();
  rr(c, cx - 2.15, cz - 1.15, 4.3, 2.3, 1.1, '#cdbf98'); rr(c, cx - 2, cz - 1, 4, 2, 0.95, '#6fb3cf'); rr(c, cx - 1.6, cz - 0.8, 3.2, 0.8, 0.4, '#86c4dc');
  for (let i = 0; i < 50; i++) { const X = x + 0.6 + rnd(i, 3) * (w - 1.2), Y = y + 0.4 + rnd(i, 8) * 0.45 + (i % 2 ? H - 0.75 : 0); if (Math.abs(X - cx) < 0.7) continue; c.fillStyle = ['#f3b6c0', '#fff6d8', '#f2c14e', '#e88aa0'][i % 4]; c.beginPath(); c.arc(X, Y, 0.1, 0, 7); c.fill(); }
}
function paintRoads(c, xs, ys, W, H) {
  const box = (col, a, b2, w) => { c.fillStyle = col; xs.forEach(x => c.fillRect(x + a, 0, w, H - 1 + b2)); ys.forEach(y => c.fillRect(0, y + a, W, w)); };
  box('#b9bdc1', -0.16, 0, 2.32); box('#dcdfe1', -0.12, 0, 2.24); box('#c9cdd1', 0.2, 0, 1.6); box('#5f6673', 0.25, 0, 1.5);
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
    rr(c, d.x + 0.05, d.y - 0.1, 0.9, 1.2, 0.08, '#e3e5e6');
    if (b.kind !== 'house') rr(c, b.x + 0.02, b.y + 0.02, b.w - 0.04, b.h + 0.1, 0.1, '#dadddf');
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

