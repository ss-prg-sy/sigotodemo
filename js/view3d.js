// 3Dの町を画面に映すところ（ブラウザにもともとある WebGL2 だけを使う。外部の部品なし）
const cv = document.getElementById('view'), fx = document.getElementById('fx'), g = fx.getContext('2d');
const gl = cv.getContext('webgl2', { antialias: true, stencil: true, alpha: false });
let vw = 0, vh = 0, dpr = 1, quality = 2;
const tanOf = deg => Math.tan(deg * Math.PI / 360);
let TAN = tanOf(28);     // 見える広さ（タワーの窓からは広角にする）
// x,z = 見ている地面の位置 / s = 1マスが画面で何ピクセルか / pitch = 見下ろす角度 / yaw = 町の回転
const cam = { x: 15, z: 20, s: 14, pitch: 0.85, yaw: 0 };
let view = null;       // 計算ずみのカメラ

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, quality); vw = innerWidth; vh = innerHeight;
  cv.width = vw * dpr; cv.height = vh * dpr; fx.width = vw * dpr; fx.height = vh * dpr;
}

const VS = `#version 300 es
in vec3 p; in vec3 n; in vec3 c; in vec2 t;
uniform mat4 VP, M; uniform vec3 shadow; uniform vec3 sun;
out vec3 col; out vec2 uv;
void main(){
  vec4 w = M * vec4(p, 1.0);
  if (shadow.z > 0.5) { float h = max(w.y, 0.0); w.x += h * shadow.x; w.z += h * shadow.y; w.y = 0.02; }
  col = c * (0.8 + 0.34 * max(dot(normalize(mat3(M) * n), sun), 0.0));
  uv = t; gl_Position = VP * w;
}`;
const FS = `#version 300 es
precision highp float;
in vec3 col; in vec2 uv; uniform sampler2D tex, lit; uniform vec3 tint, mul; uniform float dark; uniform int mode; uniform vec4 flatCol;
out vec4 o;
void main(){
  if (mode == 2) { o = flatCol; return; }
  vec3 b = col * mul * texture(tex, uv).rgb; vec4 L = texture(lit, uv);
  if (mode == 1) o = vec4(b * (tint + L.rgb * dark), 1.0);
  else o = vec4(b * tint * (1.0 - L.a * dark) + L.rgb * dark, 1.0);
}`;
let prog, U, town, flatM, ground, train, car, legs, umbrella, myCars = {}, texWall, texWallLit, texGround, texGroundLit, people = new Map();

function makeProgram() {
  const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); };
  prog = gl.createProgram(); add(gl.VERTEX_SHADER, VS); add(gl.FRAGMENT_SHADER, FS);
  ['p', 'n', 'c', 't'].forEach((k, i) => gl.bindAttribLocation(prog, i, k)); gl.linkProgram(prog); gl.useProgram(prog);
  U = {}; ['VP', 'M', 'shadow', 'sun', 'tex', 'lit', 'tint', 'mul', 'dark', 'mode', 'flatCol'].forEach(k => { U[k] = gl.getUniformLocation(prog, k); });
  gl.uniform1i(U.tex, 0); gl.uniform1i(U.lit, 1);
}
function upload(m) {
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.d), gl.STATIC_DRAW);
  [3, 3, 3, 2].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); return o + n * 4; }, 0);
  return { vao, buf, n: m.d.length / 11 };
}
function drop(o) { if (o) { gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.buf); } }
function texture(img, old) {
  if (old) gl.deleteTexture(old);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
// いまの場面の形を作りなおす（場面が変わったとき・建物が増えたとき）
function buildArt() {
  if (!prog) makeProgram();
  const room = scene === 'office', city = scene === 'city';
  const at = makeAtlas(room ? officeCells() : buildingCells(places()), city ? 62 : PPU), tm = room ? makeOfficeMesh(at.uv) : city ? makeCityMesh(at.uv) : makeTownMesh(at.uv);
  texWall = texture(at.color, texWall); texWallLit = texture(at.light, texWallLit);
  const [gc, c] = canvasOf(MAP_W * 64, MAP_H * 64, 64), [lc, l] = canvasOf(MAP_W * 24, MAP_H * 24, 24); (room ? paintOffice : city ? paintCity : paintGround)(c, l);
  texGround = texture(gc, texGround); texGroundLit = texture(lc, texGroundLit);
  drop(town); drop(flatM); drop(ground); town = upload(tm.m); flatM = upload(tm.f);
  const m = new Mesh(), q = (x0, z0, x1, z1) => { const u = (x, z) => [x / MAP_W, z / MAP_H]; m.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], [0, 1, 0], ONE, [u(x0, z1), u(x1, z1), u(x1, z0), u(x0, z0)]); };
  if (scene === 'town') { q(0, 0, MAP_W, RIVER[0]); q(0, RIVER[1], MAP_W, MAP_H); q(6, RIVER[0], 8, RIVER[1]); q(22, RIVER[0], 24, RIVER[1]); } else q(0, 0, MAP_W, MAP_H);
  ground = upload(m);
  if (!legs) { train = upload(makeTrainMesh()); car = upload(makeCarMesh()); legs = upload(makeLegMesh()); umbrella = upload(makeUmbrellaMesh()); }
}
// スマホで別アプリに行ったあとなどに絵が消えたら、作りなおす
cv.addEventListener('webglcontextlost', e => e.preventDefault());
cv.addEventListener('webglcontextrestored', () => { prog = town = flatM = ground = legs = texWall = texWallLit = texGround = texGroundLit = null; people = new Map(); myCars = {}; buildArt(); });

// ---- カメラの計算 ----
function setCamera() {
  const d = vh / 2 / (cam.s * TAN), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const R = [cy, 0, -sy], F = [-sy * cp, -sp, -cy * cp], Up = [-sy * sp, cp, -cy * sp], E = [cam.x - F[0] * d, -F[1] * d, cam.z - F[2] * d];
  const a = vw / vh, n = d * 0.25, f = d * 4 + 60, dot = v => -(v[0] * E[0] + v[1] * E[1] + v[2] * E[2]);
  const px = 1 / (TAN * a), py = 1 / TAN, A = (f + n) / (n - f), B = 2 * f * n / (n - f), dF = dot(F);
  const m = new Float32Array(16);
  for (let i = 0; i < 3; i++) { m[i * 4] = R[i] * px; m[i * 4 + 1] = Up[i] * py; m[i * 4 + 2] = -F[i] * A; m[i * 4 + 3] = F[i]; }
  m[12] = dot(R) * px; m[13] = dot(Up) * py; m[14] = -dF * A + B; m[15] = dF;
  view = { m, R, Up, F, E, a };
}
function project(x, y, z) {
  const m = view.m, w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return { x: ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2 * vw, y: (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2 * vh };
}
function rayAt(px, py) {
  const u = (px / vw * 2 - 1) * TAN * view.a, v = (1 - py / vh * 2) * TAN;
  return [0, 1, 2].map(i => view.F[i] + view.R[i] * u + view.Up[i] * v);
}
function groundAt(px, py) { const r = rayAt(px, py), k = -view.E[1] / r[1]; return { x: Math.floor(view.E[0] + r[0] * k), y: Math.floor(view.E[2] + r[2] * k), k }; }
// 指でさわった建物（壁や屋根をさわってもOK）
function pickBuilding(px, py) {
  const r = rayAt(px, py), E = view.E; let best = null, near = groundAt(px, py).k + 0.01;
  places().filter(built).forEach(b => {
    const lo = [b.x, 0, b.y], hi = [b.x + b.w, b.tall + (b.kind === 'tower' || b.kind === 'hall' ? 0.3 : 0.8), b.y + b.h]; let t0 = 0, t1 = 1e9;
    for (let i = 0; i < 3; i++) { const a = (lo[i] - E[i]) / r[i], c = (hi[i] - E[i]) / r[i]; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); }
    if (t0 <= t1 && t0 < near) { near = t0; best = b; }
  });
  return best;
}

// ---- 描く ----
const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
// 位置・向き・大きさ・足の振り から配置を作る
function place(x, y, z, yaw, k, lx, ly, swing) {
  const c = Math.cos(yaw) * k, s = Math.sin(yaw) * k, a = Math.cos(swing || 0), b = Math.sin(swing || 0), X = lx || 0, Y = ly || 0;
  return new Float32Array([c, 0, -s, 0, s * b, k * a, c * b, 0, s * a, -k * b, c * a, 0, x + c * X, y + k * Y, z - s * X, 1]);
}
function draw(o, M) { gl.uniformMatrix4fv(U.M, false, M || ID); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
function bind(a, b) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); }
const YAW = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
let ME = { me: 1 };
function dressHero() { ME = Object.assign({}, S.hero, { me: 1 }); }     // 主人公の見た目をセーブデータから作る

function drawBody(w, look, k) {
  if (!people.has(look)) people.set(look, upload(makePersonMesh(look)));
  const s = k * (look.small ? 0.78 : 1), x = w.x + 0.5, z = w.y + 0.62, sw = w.sit ? -1.4 : w.moving ? Math.sin(w.step * 5) * 0.75 : 0, y = w.sit ? 0.1 : w.moving ? Math.abs(Math.cos(w.step * 5)) * 0.05 * s : 0;
  draw(people.get(look), place(x, y, z, w.yaw, s));
  if (!look.cat) { draw(legs, place(x, y, z, w.yaw, s, -0.085, 0.2, sw)); draw(legs, place(x, y, z, w.yaw, s, 0.085, 0.2, w.sit ? sw : -sw)); }
}
function drawUmbrella(w, look, k) {
  if (look.cat) return;
  gl.uniform3fv(U.mul, look.me ? [0.25, 0.45, 0.75] : rgb(look.c, 1.15)); draw(umbrella, place(w.x + 0.5, 0, w.y + 0.62, w.yaw, k * (look.small ? 0.78 : 1))); gl.uniform3f(U.mul, 1, 1, 1);
}
// 電車：20秒に1本、駅で止まってから発車する
function trainX(now) {
  const t = now / 1000 % 26, stop = 16;
  if (t < 5) { const k = 1 - t / 5; return stop - 62 * k * k; }
  if (t < 9) return stop;
  if (t < 15) { const k = (t - 9) / 6; return stop + 75 * k * k; }
  return null;
}

function drawWorld(now, dt, me, target, overview) {
  setCamera();
  const room = scene === 'office', rain = S.rain && !room;
  const sky = skyTint(S.t), h = S.t / 60, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let tint = rain ? [0.8, 0.85, 0.94] : [1, 1, 1];
  tint = mix(tint, [1.1, 0.8, 0.63], sky.dusk * 0.85); tint = mix(tint, [0.3, 0.36, 0.66], sky.dark);
  if (room) tint = [1, 1, 1];             // 会社の中は、いつも明るい
  // 太陽の向き。朝は東から、夕方は西から。影の長さと向きもこれで決まる
  const sx = room ? 0.12 : clamp((h - 12.3) / 6, -1, 1), len = 0.35 + Math.abs(sx) * 0.85, shx = sky.dark > 0.95 ? 0.35 : Math.sign(sx || 1) * len * Math.min(1, Math.abs(sx) * 1.6 + 0.15), shz = room ? -0.12 : -0.38;
  const sun = [-shx, 1.05, 0.62], L = Math.hypot(...sun);
  gl.viewport(0, 0, cv.width, cv.height); const bg = room ? [0.2, 0.24, 0.34] : scene === 'city' ? [0.72, 0.72, 0.7] : [0.5, 0.68, 0.38]; gl.clearColor(bg[0] * tint[0], bg[1] * tint[1], bg[2] * tint[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
  gl.uniformMatrix4fv(U.VP, false, view.m); gl.uniform3f(U.sun, sun[0] / L, sun[1] / L, sun[2] / L); gl.uniform3fv(U.tint, tint); gl.uniform3f(U.mul, 1, 1, 1); gl.uniform1f(U.dark, sky.dark); gl.uniform3f(U.shadow, 0, 0, 0);
  const crowd = npcs.filter(n => !n.inside).map(n => [n, n.p]); if (me) crowd.push([me, ME]);
  crowd.forEach(([w]) => { let d = YAW[w.dir] - w.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); w.yaw += d * (1 - Math.exp(-dt * 14)); });
  const k = clamp(24 / cam.s, 1, 1.7) * 1.12, tx = room ? null : trainX(now), tm = tx == null ? null : place(scene === 'city' ? tx - 12 : tx, 0, scene === 'city' ? 30 : 0, 0, 1);
  const spot = carSpot(), drawCars = () => {
    if (spot) { const kind = S.car.kind; if (!myCars[kind]) myCars[kind] = upload(makeCarMesh(kind)); gl.uniform3fv(U.mul, rgb(S.car.col)); draw(myCars[kind], place(spot[0], 0, spot[1], spot[2], 1.12)); gl.uniform3f(U.mul, 1, 1, 1); }
    if (scene !== 'city') return; cars.forEach(c => { gl.uniform3fv(U.mul, c.col); draw(car, place(c.x, 0, c.z, c.dir > 0 ? 0 : Math.PI, 1.12)); }); gl.uniform3f(U.mul, 1, 1, 1); };

  bind(texWall, texWallLit); gl.uniform1i(U.mode, 0); draw(flatM);
  bind(texGround, texGroundLit); gl.uniform1i(U.mode, 1); draw(ground);
  // 影：つぶした形を1回だけうすく重ねる
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
  gl.uniform1i(U.mode, 2); gl.uniform4f(U.flatCol, 0.13, 0.13, 0.3, (rain ? 0.14 : 0.3) * (1 - sky.dark * 0.5)); gl.uniform3f(U.shadow, shx, shz, 1);
  draw(town); if (tm) draw(train, tm); drawCars(); crowd.forEach(([w, p]) => drawBody(w, p, k)); if (rain) crowd.forEach(([w, p]) => drawUmbrella(w, p, k));
  gl.uniform3f(U.shadow, 0, 0, 0); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.depthMask(true);
  bind(texWall, texWallLit); gl.uniform1i(U.mode, 0); draw(town); if (tm) draw(train, tm); drawCars();
  // 建物や木のうしろに隠れた自分は、うすい影絵で見せる
  if (me) {
    gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 77, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.depthFunc(gl.GREATER); gl.depthMask(false);
    gl.uniform1i(U.mode, 2); gl.uniform4f(U.flatCol, 0.16, 0.3, 0.62, 0.55); drawBody(me, ME, k);
    gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.uniform1i(U.mode, 0);
  }
  crowd.forEach(([w, p]) => drawBody(w, p, k)); if (rain) crowd.forEach(([w, p]) => drawUmbrella(w, p, k));

  // 手前の2Dの紙：矢印と雨
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
  if (rain) {
    g.strokeStyle = 'rgba(225,235,250,.5)'; g.lineWidth = 1.3; g.beginPath();
    for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * (vw + 60), y = (rnd(i, 2) * vh + now * (0.7 + rnd(i, 4) * 0.3)) % (vh + 30) - 20; g.moveTo(x, y); g.lineTo(x - 4, y + 15); }
    g.stroke();
  }
  const hop = Math.sin(now / 220) * 4;
  if (me && overview) { const p = project(me.x + 0.5, 1.2 * k, me.y + 0.6); arrow(p.x, p.y - 6 + hop, Math.PI / 2, '#2f5f9e', 0.75); }
  if (target) {
    const p = project(target.x + 0.5, 1.5, target.y + 0.3), top = HEAD + 26, low = vh - FOOT - 24, side = 26;
    if (p.x < side || p.x > vw - side || p.y < top || p.y > low) { const q = { x: clamp(p.x, side, vw - side), y: clamp(p.y, top, low) }; arrow(q.x, q.y, Math.atan2(p.y - vh / 2, p.x - vw / 2), '#c9502c', 1); }
    else arrow(p.x, p.y - 8 + hop, Math.PI / 2, '#c9502c', 1);
  }
}
function arrow(x, y, a, f, k) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = f; g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-9, -13); g.lineTo(-4, 0); g.lineTo(-9, 13); g.closePath(); g.stroke(); g.fill(); g.restore();
}
