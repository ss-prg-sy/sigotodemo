// ゲームの進行：時間・操作・カメラ
let me = null, playing = false, overview = false, fast = false, wantPlace = null, lastT = 0;
const FOOT = 120, HEAD = 100;

function refreshTown() { rebuildSolid(); buildArt(); syncPeople(false); npcs.forEach(pushOut); if (me) pushOut(me); }
function morning() {
  const d = doorOf(byId('home'));
  me = makeWalker(d.x, d.y, 4.6); wantPlace = null; overview = false; fast = false;
  syncPeople(true); updateHud(); updateFoot();
}
function startGame(st) {
  S = st; npcs = []; playing = true; refreshTown(); morning(); save();
  $('title').hidden = true; $('hud').hidden = false; $('foot').hidden = false;
  if (S.day === 1) sheet('SIerに入社しました', '今日から「みなと情報システム」の新人です。\n\n・行きたい場所をタップすると歩きます\n・建物をタップすると中に入ります\n・住人をタップすると話せます\n\nまずは9:00までに、北にある会社へ行こう。', [{ label: 'いってきます', main: 1, on: closeSheet }]);
}

function goalInfo() {
  if (isHoliday()) return ['今日はお休み。すきにすごして、眠くなったら家へ。', null];
  if (S.worked) return ['退社しました。寄り道する？ それとも家に帰る？', byId('home')];
  if (S.t >= 16 * 60) return ['会社に行きそびれた…。今日は家で休もう。', byId('home')];
  if (S.t > WORK_START) return ['遅刻です！ いそいで会社へ！', byId('office')];
  return ['9:00までに会社へ（あと' + Math.ceil(WORK_START - S.t) + '分）', byId('office')];
}
const nearDoor = () => { const t = tileOf(me); return BUILDINGS.find(b => built(b) && canEnter(b) && doorOf(b).x === t.x && doorOf(b).y === t.y); };
function setText(e, s) { if (e.textContent !== s) e.textContent = s; }
function updateFoot() {
  const n = !overview && !me.path.length && nearDoor();
  setText($('goal'), overview ? '町をながめています。横になぞると町が回ります。住人をタップすると様子がわかります。（町レベル' + townLv() + '・住人' + npcs.length + '人）' : goalInfo()[0]);
  $('btnEnter').hidden = !n; if (n) setText($('btnEnter'), n.id === 'home' ? '家に入る' : n.id === 'office' ? '会社に入る' : '店に入る');
  $('btnFast').hidden = !overview; $('btnFast').classList.toggle('on', fast);
  setText($('btnView'), overview ? '自分にもどる' : '町をながめる');
}

let spin = 0;           // ながめる画面で町を回した角度
function moveCamera(dt) {
  let s, x, z, pitch, yaw = 0;
  if (!playing) { s = Math.max(vw / 17, 24); x = 14.5; z = 15; pitch = 0.74; yaw = Math.sin(lastT / 9000) * 0.22; }
  else if (overview) {
    pitch = 0.86; yaw = spin; const c = Math.abs(Math.cos(yaw)), n = Math.abs(Math.sin(yaw));
    s = Math.min(vw / (MAP_W * c + MAP_H * n + 1), (vh - HEAD - FOOT) / ((MAP_H * c + MAP_W * n) * Math.sin(pitch) + 4)); x = MAP_W / 2; z = MAP_H / 2;
    const off = (FOOT - HEAD) / 2 / s; x += Math.sin(yaw) * off; z += Math.cos(yaw) * off;
  } else {
    s = clamp(Math.min(vw, vh) / 8.4, 42, 66); pitch = 0.78;
    const hw = vw / 2 / s - 1.2; x = hw * 2 > MAP_W ? MAP_W / 2 : clamp(me.x + 0.5, hw, MAP_W - hw); z = clamp(me.y + 0.2 + 14 / s, 3, MAP_H - 1);
  }
  const k = 1 - Math.exp(-dt * 6);
  cam.s *= Math.pow(s / cam.s, k); cam.x += (x - cam.x) * k; cam.z += (z - cam.z) * k; cam.pitch += (pitch - cam.pitch) * k; cam.yaw += (yaw - cam.yaw) * k;
}

function tick(dt) {
  if (playing && !sheetOpen) {
    const sp = overview && fast ? 5 : 1;
    S.t += dt * MIN_PER_SEC * sp;
    if (S.t >= 24 * 60) { S.t = 24 * 60 - 1; updateHud(); sleep(true); return; }
    stepWalker(me, dt); stepPeople(dt * sp, S.t);
    if (!me.path.length && wantPlace) { const b = wantPlace; wantPlace = null; enterPlace(b); }
    updateHud(); updateFoot();
  } else if (!playing) stepPeople(dt, S.t);
}
// 重い機械では、絵の細かさを自動で下げてなめらかさを守る
let slow = 0, frames = 0, lastAvg = 0, speedDone = false;
function watchSpeed(ms) {
  if (speedDone || ms > 200) return;
  slow += ms; if (++frames < 90) return;
  const avg = slow / frames; slow = frames = 0;
  if (lastAvg && avg > lastAvg * 0.85) { quality = 2; speedDone = true; resize(); return; }   // 下げても速くならない＝絵のせいではない
  if (avg > 40 && quality > 1) { lastAvg = avg; quality = quality > 1.5 ? 1.5 : 1; resize(); } else lastAvg = 0;
}
function loop(now) {
  const ms = now - lastT, dt = Math.min(0.05, ms / 1000 || 0); lastT = now;
  tick(dt); moveCamera(dt); watchSpeed(ms);
  const b = playing && !overview ? goalInfo()[1] : null;
  if (!gl.isContextLost()) drawWorld(now, dt, playing ? me : null, b && doorOf(b), overview);
  requestAnimationFrame(loop);
}

// ---- 操作 ----
function tapAt(px, py) {
  if (!playing || sheetOpen) return;
  const n = npcs.filter(o => !o.inside).map(o => { const p = project(o.x + 0.5, 0.5, o.y + 0.6); return { o, d: Math.hypot(p.x - px, p.y - py) }; }).filter(o => o.d < (overview ? 20 : 34)).sort((a, b) => a.d - b.d)[0];
  const b = pickBuilding(px, py);
  if (overview) { if (n) watchPerson(n.o); else if (b) toast(b.kind === 'house' ? livesText(b) : b.name); return; }
  wantPlace = null;
  if (n && Math.hypot(n.o.x - me.x, n.o.y - me.y) < 5) { me.path = []; talkTo(n.o); return; }
  if (b) { const d = doorOf(b); if (walkTo(me, d.x, d.y)) wantPlace = b; return; }
  const t = groundAt(px, py); walkTo(me, t.x, t.y);
}
let held = null;
cv.addEventListener('pointerdown', e => { held = { x: e.clientX, y: e.clientY, spin, moved: false }; if (!overview) tapAt(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => {
  if (!held || sheetOpen || !playing) return;
  if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 9) held.moved = true;
  if (!held.moved) return;
  if (overview) { spin = held.spin - (e.clientX - held.x) / 130; return; }
  const t = groundAt(e.clientX, e.clientY);       // 押したまま動かすと、指の方へ歩き続ける
  if (walkable(t.x, t.y)) { wantPlace = null; walkTo(me, t.x, t.y); }
});
cv.addEventListener('pointerup', e => { if (held && overview && !held.moved) tapAt(e.clientX, e.clientY); });
['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { held = null; }));
addEventListener('keydown', e => {
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!d || !playing || sheetOpen || overview) return;
  e.preventDefault(); if (me.path.length > 1) me.path = []; if (me.path.length) return;
  const t = tileOf(me); wantPlace = null; walkTo(me, t.x + d[0], t.y + d[1]);
});
$('btnView').onclick = () => { overview = !overview; fast = false; spin = 0; cam.yaw = Math.atan2(Math.sin(cam.yaw), Math.cos(cam.yaw)); updateFoot(); };
$('btnFast').onclick = () => { fast = !fast; updateFoot(); };
$('btnEnter').onclick = () => { const b = nearDoor(); if (b) enterPlace(b); };
$('btnCont').onclick = () => startGame(load() || newState());
$('btnNew').onclick = () => {
  if (!load()) return startGame(newState());
  sheet('最初からはじめますか？', 'いまのセーブデータは消えます。', [{ label: 'やめておく', main: 1, on: closeSheet }, { label: '消して最初から', on: () => { closeSheet(); startGame(newState()); } }]);
};
addEventListener('resize', resize);

// 題名の画面では、うしろで町が動いている
S = newState(); S.t = 17.3 * 60; S.town = 400; resize();
if (!gl) { $('title').querySelector('p').textContent = 'このブラウザでは3Dの町を表示できません。ChromeやSafariの新しい版で開いてください。'; $('btnNew').hidden = true; throw new Error('WebGL2 が使えない'); }
refreshTown(); syncPeople(true);
$('btnCont').hidden = !load();
requestAnimationFrame(loop);
