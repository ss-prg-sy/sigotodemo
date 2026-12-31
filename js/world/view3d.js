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
  dpr = Math.min(window.devicePixelRatio || 1, quality); vw = cv.clientWidth || innerWidth; vh = cv.clientHeight || innerHeight;       // 実際に見えている大きさに合わせる（ブラウザの上下のバーでずれないように）
  cv.width = vw * dpr; cv.height = vh * dpr; fx.width = vw * dpr; fx.height = vh * dpr;
}

// pass 0 = ふつう / 1 = 影の地図をつくる / 2 = 空
// 影の地図：太陽の向きに地面へ「ずらして」ためておき、あとで「自分より上に何かあるか」を調べる
const VS = `#version 300 es
in vec3 p; in vec3 n; in vec3 c; in vec2 t;
uniform mat4 VP, M; uniform int pass; uniform vec4 sh; uniform float shR;
out vec3 col, wp, nn; out vec2 uv;
void main(){
  vec4 w = M * vec4(p, 1.0); wp = w.xyz; col = c; uv = t; nn = mat3(M) * n;
  if (pass == 1) gl_Position = vec4((w.xz + w.y * sh.xy - sh.zw) / shR, 1.0 - (w.y + 4.0) / 25.0, 1.0);
  else if (pass == 2) gl_Position = vec4(p.xy, 0.9999, 1.0);
  else gl_Position = VP * w;
}`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 col, wp, nn; in vec2 uv; uniform sampler2D tex, lit; uniform sampler2DShadow smap; uniform vec3 tint, mul, sun, amb, sunc, eye, fogCol, skyTop; uniform vec2 fog; uniform float dark, time, shR, gloom; uniform vec4 sh; uniform int mode, pass; uniform vec4 flatCol; uniform mat3 ray; uniform vec4 hole; uniform vec2 who;
out vec4 o;
float hash(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
float noise(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 q){ return noise(q) * 0.5 + noise(q * 2.1 + 7.0) * 0.27 + noise(q * 4.3 + 3.0) * 0.15 + noise(q * 8.7) * 0.08; }
float shade(vec3 n){
  float px = shR / 1024.0; vec3 q = wp + n * (px * 1.6 + 0.02); vec2 s = (q.xz + q.y * sh.xy - sh.zw) / shR * 0.5 + 0.5; float z = 1.0 - (q.y + 4.0) / 50.0 - 0.0006;
  if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0) return 1.0;
  float d = 0.0004; return (texture(smap, vec3(s + vec2(d, d * 0.4), z)) + texture(smap, vec3(s + vec2(-d * 0.4, d), z)) + texture(smap, vec3(s + vec2(-d, -d * 0.4), z)) + texture(smap, vec3(s + vec2(d * 0.4, -d), z))) * 0.25;
}
void main(){
  if (pass == 1) { o = vec4(1.0); return; }
  if (mode == 2) { o = flatCol; return; }
  if (mode == 3) {
    vec3 d = normalize(ray * vec3(wp.xy, 1.0)); float e = max(d.y, 0.0), a = abs(atan(d.x * 0.3 + d.z * 0.954, d.x * 0.954 - d.z * 0.3)); vec3 c = mix(fogCol, skyTop, smoothstep(0.0, 0.24, e));
float g = 0.0, s = 0.0;       // もくもくした雲を、空の向きごとに置く
    for (int k = 0; k < 2; k++) {
      float fk = float(k), q = a * (3.4 + fk * 2.3) + time * 0.0015 + fk * 5.3, id = floor(q), x = (fract(q) - 0.5) / (3.4 + fk * 2.3), r1 = hash(vec2(id, 3.0 + fk)), r2 = hash(vec2(id, 9.0 + fk));
      vec2 p = vec2(x + (r2 - 0.5) * 0.05, e - 0.035 - r1 * 0.13); float w = 0.05 + r2 * 0.05 - fk * 0.015, hh = p.y > 0.0 ? w * 0.42 : w * 0.16;
      float m = length(vec2(p.x / w, p.y / hh)) - (fbm(vec2(a * 42.0, e * 60.0) + id) - 0.46) * 1.5, c1 = smoothstep(1.0, 0.86, m); if (c1 > g) { g = c1; s = smoothstep(0.35, -0.5, p.y / hh + (fbm(vec2(a * 42.0, e * 60.0) + id) - 0.5)); }
    }
    o = vec4(mix(c, mix(vec3(1.0), vec3(0.78, 0.87, 0.96), s) * tint, g * (1.0 - gloom * 0.6) * (1.0 - dark * 0.7)), 1.0); return;
  }
  // 手前の建物で自分が隠れるときは、そこだけ網目にすかす
  if (hole.z > 0.0 && wp.y > 0.35 && dot(wp.xz - who, normalize(eye.xz - who)) > 0.45) { float r = distance(gl_FragCoord.xy, hole.xy) / hole.z; if (r < 1.0 && hash(floor(gl_FragCoord.xy / 2.0)) > smoothstep(0.55, 1.0, r)) discard; }
  vec3 n = normalize(nn); float dist = distance(wp, eye), vis = shade(n); vec3 L3 = amb * (0.9 + 0.1 * n.y) + sunc * max(dot(n, sun), 0.0) * vis, c;
  if (mode == 4) {
    vec2 q = wp.xz; float w1 = fbm(q * vec2(0.55, 1.1) + vec2(time * 0.12, time * 0.05)), w2 = noise(q * vec2(2.2, 5.0) + vec2(-time * 0.5, time * 0.25)), k = exp(-dist * 0.012);
    c = mix(vec3(0.03, 0.22, 0.50), vec3(0.07, 0.42, 0.70), w1) + vec3(0.10, 0.15, 0.16) * smoothstep(0.62, 0.85, w2 * 0.7 + w1 * 0.4) * k; c += vec3(0.75, 0.85, 0.9) * smoothstep(0.90, 0.97, w2 * 0.75 + w1 * 0.45) * k;
    c = c * L3 * tint;
  } else {
    vec3 b = col * mul * texture(tex, uv).rgb; vec4 L = texture(lit, uv); float hi = max(col.r, max(col.g, col.b)); if (mode == 0 && hi > 0.85 && hi - min(col.r, min(col.g, col.b)) > 0.3) L.rgb *= col * vec3(1.05, 1.1, 1.5);   // 色つきのあかりは、夜もその色で光る
    if (mode == 1) c = b * (L3 * tint + L.rgb * dark); else c = b * L3 * tint * (1.0 - L.a * dark) + L.rgb * dark;
  }
  float h = 1.0 - exp(-max(dist - fog.x, 0.0) / fog.y); o = vec4(mix(c, fogCol, h), 1.0);
}`;
let prog, U, town, flatM, ground, train, car, bus, legs, umbrella, myCars = {}, texWall, texWallLit, texGround, texGroundLit, outer, texOut, texOutLit, outerUv, skyQ, smapT, smapF, people = new Map();

function makeProgram() {
  const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); };
  prog = gl.createProgram(); add(gl.VERTEX_SHADER, VS); add(gl.FRAGMENT_SHADER, FS);
  ['p', 'n', 'c', 't'].forEach((k, i) => gl.bindAttribLocation(prog, i, k)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  U = {}; ['VP', 'M', 'pass', 'sh', 'shR', 'smap', 'amb', 'sunc', 'eye', 'fog', 'fogCol', 'skyTop', 'time', 'gloom', 'ray', 'hole', 'who', 'sun', 'tex', 'lit', 'tint', 'mul', 'dark', 'mode', 'flatCol'].forEach(k => { U[k] = gl.getUniformLocation(prog, k); });
  gl.uniform1i(U.tex, 0); gl.uniform1i(U.lit, 1); gl.uniform1i(U.smap, 2);
  smapT = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, smapT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  smapF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, smapF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, smapT, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
  const q = new Mesh(); q.quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 1, 0], [1, 1, 1]); skyQ = upload(q); outer = {};
}
// まわりの景色は、場面ごとに1回だけ作って使いまわす
function outerNow() {
  if (indoor()) return null; if (outer[scene]) return outer[scene];
  if (!texOut) { const at = makeAtlas(outerCells(), 58, 1024); outerUv = at.uv; texOut = texture(at.color); texOutLit = texture(at.light); }       // 絵はどの場面も同じなので、1回だけ描く
  const o = makeOuterMesh(outerUv, scene === 'field' ? 'field' : scene === 'city'); return outer[scene] = { m: upload(o.m, 24), f: upload(o.f), w: o.w.d.length ? upload(o.w) : null };
}
function upload(m, size) {
  const parts = size ? splitMesh(m, size) : null;
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.d), gl.STATIC_DRAW);
  [3, 3, 3, 2].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); return o + n * 4; }, 0);
  return { vao, buf, n: m.d.length / 11, parts };
}
// 大きな景色を size マスごとの区画に並べかえて、見えない区画を描かずにすませる
function splitMesh(m, size) {
  const d = m.d, T = 33, n = d.length / T, cells = new Map();
  for (let i = 0; i < n; i++) { const o = i * T, k = Math.floor((d[o] + d[o + 11] + d[o + 22]) / 3 / size) + ',' + Math.floor((d[o + 2] + d[o + 13] + d[o + 24]) / 3 / size); let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(i); }
  const out = new Float32Array(d.length), parts = []; let w = 0;
  cells.forEach(list => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], first = w / 11;
    list.forEach(i => { for (let j = 0; j < T; j++) { const v = out[w++] = d[i * T + j], a = j % 11; if (a < 3) { if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } } });
    parts.push({ first, n: list.length * 3, lo, hi });
  });
  m.d = out; return parts;
}
function drop(o) { if (o) { gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.buf); } }
function texture(img, old) {
  if (old) gl.deleteTexture(old);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  img.width = img.height = 0;       // 写し終わった下絵は、すぐ手ばなす（iPhoneは絵のメモリに上限がある）
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
// いまの場面の形を作りなおす（場面が変わったとき・建物が増えたとき）
function buildArt() {
  if (!prog) makeProgram();
  if (people.size > 90) { people.forEach(drop); people.clear(); }       // ためこんだ人の形は、場面が変わるときに手ばなす（いる人だけ作り直される）
  const room = indoor(), city = scene === 'city', far = scene === 'field';
  const at = makeAtlas(shopIn ? shopCells() : room ? officeCells() : buildingCells(places().filter(b => b.kind !== 'lot')), city || far ? 62 : PPU), tm = shopIn ? makeShopMesh(at.uv) : room ? makeOfficeMesh(at.uv) : city ? makeCityMesh(at.uv) : far ? makeFieldMesh(at.uv) : makeTownMesh(at.uv);
  texWall = texture(at.color, texWall); texWallLit = texture(at.light, texWallLit);
  const [gc, c] = canvasOf(MAP_W * 64, MAP_H * 64, 64), [lc, l] = canvasOf(MAP_W * 24, MAP_H * 24, 24); (shopIn ? paintShop : room ? paintOffice : city ? paintCity : far ? paintField : paintGround)(c, l);
  texGround = texture(gc, texGround); texGroundLit = texture(lc, texGroundLit);
  drop(town); drop(flatM); drop(ground); town = upload(tm.m, 8); flatM = upload(tm.f);
  const m = new Mesh(), q = (x0, z0, x1, z1) => { const u = (x, z) => [x / MAP_W, z / MAP_H]; m.quad([x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], [0, 1, 0], ONE, [u(x0, z1), u(x1, z1), u(x1, z0), u(x0, z0)]); };
  if (scene === 'town' && !shopIn) { q(0, 0, MAP_W, RIVER[0]); q(0, RIVER[1], MAP_W, MAP_H); q(6, RIVER[0], 8, RIVER[1]); q(22, RIVER[0], 24, RIVER[1]); q(30, RIVER[0], 32, RIVER[1]); } else q(0, 0, MAP_W, MAP_H);
  ground = upload(m); outerNow();
  if (!legs) { train = upload(makeTrainMesh()); car = upload(makeCarMesh()); bus = upload(makeBusMesh()); legs = upload(makeLegMesh()); umbrella = upload(makeUmbrellaMesh()); }
}
// スマホで別アプリに行ったあとなどに絵が消えたら、作りなおす
cv.addEventListener('webglcontextlost', e => e.preventDefault());
cv.addEventListener('webglcontextrestored', () => { prog = town = flatM = ground = legs = texOut = texOutLit = texWall = texWallLit = texGround = texGroundLit = null; people = new Map(); myCars = {}; buildArt(); });

// ---- カメラの計算 ----
function setCamera() {
  const d = vh / 2 / (cam.s * TAN), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw);
  const R = [cy, 0, -sy], F = [-sy * cp, -sp, -cy * cp], Up = [-sy * sp, cp, -cy * sp], E = [cam.x - F[0] * d, (cam.y || 0) - F[1] * d, cam.z - F[2] * d];
  const a = vw / vh, n = d * 0.18, f = d * 4 + 620, dot = v => -(v[0] * E[0] + v[1] * E[1] + v[2] * E[2]);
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
// 区画に分けた景色のうち、画面（または影の地図）に入るものだけを描く。となり合う区画はまとめて1回で
function drawParts(o, seen) {
  if (!o.parts) return draw(o); gl.uniformMatrix4fv(U.M, false, ID); gl.bindVertexArray(o.vao); let a = 0, n = 0;
  o.parts.forEach(p => { if (!seen(p.lo, p.hi)) return; if (a + n === p.first) n += p.n; else { if (n) gl.drawArrays(gl.TRIANGLES, a, n); a = p.first; n = p.n; } });
  if (n) gl.drawArrays(gl.TRIANGLES, a, n);
}
// 箱の8つの角が、すべて画面の同じ側の外にあるときだけ「見えない」
function inView(lo, hi) {
  const m = view.m; let l = 0, r = 0, b = 0, t = 0, k = 0;
  for (let i = 0; i < 8; i++) { const x = i & 1 ? hi[0] : lo[0], y = i & 2 ? hi[1] : lo[1], z = i & 4 ? hi[2] : lo[2], w = m[3] * x + m[7] * y + m[11] * z + m[15], X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13]; if (X < -w) l++; if (X > w) r++; if (Y < -w) b++; if (Y > w) t++; if (w <= 0) k++; }
  return l < 8 && r < 8 && b < 8 && t < 8 && k < 8;
}
const inShade = (sx, sz, cx, cz, R) => (lo, hi) => { const a = (l, h, s) => [l + Math.min(lo[1] * s, hi[1] * s), h + Math.max(lo[1] * s, hi[1] * s)], [x0, x1] = a(lo[0], hi[0], sx), [z0, z1] = a(lo[2], hi[2], sz); return x1 > cx - R && x0 < cx + R && z1 > cz - R && z0 < cz + R; };
function draw(o, M) { gl.uniformMatrix4fv(U.M, false, M || ID); gl.bindVertexArray(o.vao); gl.drawArrays(gl.TRIANGLES, 0, o.n); }
function bind(a, b) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); }
const YAW = { down: 0, right: Math.PI / 2, up: Math.PI, left: -Math.PI / 2 };
let ME = { me: 1 };
function dressHero() { makeLooks(S.hero); ME = LOOKS[outfit()]; }     // 主人公の見た目をセーブデータから作る

function drawBody(w, look, k) {
  if (!people.has(look)) people.set(look, upload(makePersonMesh(look)));
  const s = k * (look.tiny ? 0.52 : look.small ? 0.78 : 1), x = w.x + 0.5, z = w.y + 0.62, sw = w.sit ? -1.4 : w.moving ? Math.sin(w.step * 5) * 0.75 : 0, y = w.sit ? 0.1 : w.moving ? Math.abs(Math.cos(w.step * 5)) * 0.05 * s : 0;
  draw(people.get(look), place(x, y, z, w.yaw, s));
  if (!look.cat) { draw(legsOf(look), place(x, y, z, w.yaw, s, -0.085, 0.2, sw)); draw(legsOf(look), place(x, y, z, w.yaw, s, 0.085, 0.2, w.sit ? sw : -sw)); }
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

// 町の絵（drawWorld）と、1枚の絵（still.js の drawStill）で共通の準備
function sunlight(sun, tint, dark, time, gloom) {
  const L = Math.hypot(...sun); gl.useProgram(prog); gl.uniformMatrix4fv(U.VP, false, view.m); gl.uniform3f(U.sun, sun[0] / L, sun[1] / L, sun[2] / L); gl.uniform3fv(U.tint, tint); gl.uniform3f(U.mul, 1, 1, 1); gl.uniform1f(U.dark, dark); gl.uniform1f(U.time, time); gl.uniform1f(U.gloom, gloom);
}
function shadeOn() {       // ここからは、影の地図に描く
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, smapF); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1i(U.pass, 1); gl.uniform1i(U.mode, 2);
}
function shadeOff() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, smapT); gl.activeTexture(gl.TEXTURE0); }
function paintSky() { gl.uniform1i(U.pass, 2); gl.uniform1i(U.mode, 3); gl.depthMask(false); draw(skyQ); gl.depthMask(true); }

function drawWorld(now, dt, me, target, overview) {
  // sc = 移動の場面。カメラと、走る電車や車だけを入れかえる
  const sc = shot && shot(now), keep = [Object.assign({}, cam), TAN]; if (sc) { me = null; target = null; TAN = tanOf(48) * Math.min(1, Math.sqrt(0.85 / (vw / vh))); Object.assign(cam, sc.see, { s: vh / 2 / (sc.see.dist * TAN) }); }
  setCamera();
  const room = indoor() && !sc, here = !sc || scene === 'town', rain = S.rain && !room;
  const sky = skyTint(S.t), h = S.t / 60, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let tint = rain ? [0.8, 0.85, 0.94] : [1, 1, 1];
  tint = mix(tint, [1.1, 0.8, 0.63], sky.dusk * 0.85); tint = mix(tint, [0.3, 0.36, 0.66], sky.dark);
  if (room) tint = [1, 1, 1];             // 会社の中は、いつも明るい
  // 太陽の向き。朝は東から、夕方は西から。影の長さと向きもこれで決まる
  const sx = room ? 0.12 : clamp((h - 10.4) / 6.5, -1, 1), shx = sky.dark > 0.95 ? 0.5 : sx * 1.05, shz = room ? -0.12 : -0.55, sun = [-shx, 1.05, -shz + 0.1];
  const gloom = rain ? 1 : 0, low = mix(mix([0.7, 0.87, 0.98], [0.72, 0.77, 0.83], gloom), [1, 0.78, 0.55], sky.dusk * 0.8), top = mix([0.07, 0.36, 0.86], [0.5, 0.57, 0.67], gloom);
  const bg = room ? [0.74, 0.84, 0.93] : low.map((c, i) => c * tint[i]), power = (rain ? 0.3 : 1) * (1 - sky.dark * 0.55);
  // 影の地図がおおう広さ。いま見ている場所のまわり
  const far = overview || !playing, R = sc ? sc.R : room ? (overview ? Math.max(16, MAP_W * 0.62) : 16) : far ? 62 : 24, fwd = far ? 16 : 3, px = R / 1024, cx = Math.round((cam.x - Math.sin(cam.yaw) * fwd) / px) * px, cz = Math.round((cam.z - Math.cos(cam.yaw) * fwd) / px) * px, D = vh / 2 / (cam.s * TAN);
  sunlight(sun, tint, sky.dark, now / 1000 % 3600, gloom);
  gl.uniform4f(U.sh, shx, shz, cx, cz); gl.uniform1f(U.shR, R); gl.uniform3fv(U.eye, view.E); gl.uniform3fv(U.fogCol, bg); gl.uniform3fv(U.skyTop, top.map((c, i) => c * tint[i])); gl.uniform2f(U.fog, room ? 1e5 : D * 1.5, 330);
  gl.uniform3fv(U.amb, room ? [0.8, 0.8, 0.82] : rain ? [0.78, 0.8, 0.84] : [0.62, 0.67, 0.77]); gl.uniform3fv(U.sunc, (room ? [0.3, 0.29, 0.27] : [0.52, 0.48, 0.39]).map(c => c * power));
  gl.uniformMatrix3fv(U.ray, false, [...view.R.map(c => c * TAN * view.a), ...view.Up.map(c => c * TAN), ...view.F]);
  if (S && !sc) ME = LOOKS[outfit()];
  const crowd = sc ? [] : npcs.filter(n => !n.inside && (!room || overview || Math.abs(n.x - cam.x) < 14 && Math.abs(n.y - cam.z) < 14)).map(n => [n, n.p]); if (me) crowd.push([me, ME]);
  crowd.forEach(([w]) => { let d = (w.face != null ? w.face : YAW[w.dir]) - w.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); w.yaw += d * (1 - Math.exp(-dt * 14)); });
  const k = clamp(24 / cam.s, 1, 1.35) * 1.12, tx = sc ? sc.train == null ? null : sc.train : room ? null : trainX(now), tm = tx == null ? null : place(scene === 'city' && !sc ? tx - 12 : tx, 0, scene === 'city' && !sc ? 30 : 0, 0, 1);
  const spots = sc ? sc.car ? [[S.car, ...sc.car]] : [] : S ? carSpots() : [], out = sc && outer.town || outerNow(), drawCars = () => {
    spots.forEach(([v, ...spot]) => { const kind = v.kind; if (!myCars[kind]) myCars[kind] = upload(makeCarMesh(kind)); gl.uniform3fv(U.mul, rgb(v.col)); draw(myCars[kind], place(spot[0], 0, spot[1], spot[2], 1.12)); gl.uniform3f(U.mul, 1, 1, 1); });
    if (room || sc) return; cars.forEach(c => { gl.uniform3fv(U.mul, c.col); draw(c.bus ? bus : car, place(c.x, 0, c.z, (c.ns ? -Math.PI / 2 : 0) + (c.dir > 0 ? 0 : Math.PI), 1.12)); }); gl.uniform3f(U.mul, 1, 1, 1); };

  const hp = me && !overview && !room && hidden() && project(me.x + 0.5, 0.45, me.y + 0.62), hole = on => on && hp ? gl.uniform4f(U.hole, hp.x * dpr, (vh - hp.y) * dpr, cam.s * 2.3 * dpr, 1) : gl.uniform4f(U.hole, 0, 0, 0, 0);
  hole(0); if (me) gl.uniform2f(U.who, me.x + 0.5, me.y + 0.62);
  const lit = inShade(shx, shz, cx, cz, R), near = crowd.filter(([w]) => { const x = w.x + 0.5, z = w.y + 0.6; return lit([x - 1, 0, z - 1], [x + 1, 2, z + 1]); }), seenCrowd = crowd.filter(([w]) => { const x = w.x + 0.5, z = w.y + 0.6; return inView([x - 1, 0, z - 1], [x + 1, 2.2, z + 1]); });
  // 1回目：太陽から見た「影の地図」
  shadeOn();
  if (here) drawParts(town, lit); if (out && (far || sc || quality > 1)) drawParts(out.m, lit); if (tm) draw(train, tm); drawCars(); near.forEach(([w, p]) => drawBody(w, p, k)); if (rain) near.forEach(([w, p]) => drawUmbrella(w, p, k));
  shadeOff();
  // 2回目：画面に描く
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  if (!room && Math.tan(cam.pitch) / TAN < 1) paintSky();
  gl.uniform1i(U.pass, 0); if (out) { if (out.w) { gl.uniform1i(U.mode, 4); draw(out.w); } gl.uniform1i(U.mode, 0); bind(texOut, texOutLit); draw(out.f); hole(1); drawParts(out.m, inView); hole(0); }
  bind(texWall, texWallLit); gl.uniform1i(U.mode, 0); if (here) draw(flatM);
  bind(texGround, texGroundLit); gl.uniform1i(U.mode, 1); if (here) draw(ground);
  bind(texWall, texWallLit); gl.uniform1i(U.mode, 0); hole(1); if (here) drawParts(town, inView); hole(0); if (tm) draw(train, tm); drawCars();
  // 建物や木のうしろに隠れた自分は、うすい影絵で見せる
  if (me) {
    gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.NOTEQUAL, 77, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.depthFunc(gl.GREATER); gl.depthMask(false);
    gl.uniform1i(U.mode, 2); gl.uniform4f(U.flatCol, 0.16, 0.3, 0.62, 0.55); drawBody(me, ME, k);
    gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.uniform1i(U.mode, 0);
  }
  seenCrowd.forEach(([w, p]) => drawBody(w, p, k)); if (rain) seenCrowd.forEach(([w, p]) => drawUmbrella(w, p, k));

  if (sc) { Object.assign(cam, { y: 0 }, keep[0]); TAN = keep[1]; }
  // 手前の2Dの紙：矢印と雨
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh);
  if (rain) {
    g.strokeStyle = 'rgba(225,235,250,.5)'; g.lineWidth = 1.3; g.beginPath();
    for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * (vw + 60), y = (rnd(i, 2) * vh + now * (0.7 + rnd(i, 4) * 0.3)) % (vh + 30) - 20; g.moveTo(x, y); g.lineTo(x - 4, y + 15); }
    g.stroke();
  }
  drawFest(now); drawTags();
  const hop = Math.sin(now / 220) * 4;
  if (me && overview) { const p = project(me.x + 0.5, 1.2 * k, me.y + 0.6); arrow(p.x, p.y - 6 + hop, Math.PI / 2, '#2f5f9e', 0.75); }
  if (target) {
    const p = project(target.x + 0.5, scene === 'office' ? 1.5 : 2.3, target.y + 0.3), top = HEAD + 26, low = vh - FOOT - 24, side = 26;
    if (p.x < side || p.x > vw - side || p.y < top || p.y > low) { const q = { x: clamp(p.x, side, vw - side), y: clamp(p.y, top, low) }; arrow(q.x, q.y, Math.atan2(p.y - vh / 2, p.x - vw / 2), '#c9502c', 1); }
    else arrow(p.x, p.y - 8 + hop, Math.PI / 2, '#c9502c', 1);
  }
}
function arrow(x, y, a, f, k) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = f; g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-9, -13); g.lineTo(-4, 0); g.lineTo(-9, 13); g.closePath(); g.stroke(); g.fill(); g.restore();
}
