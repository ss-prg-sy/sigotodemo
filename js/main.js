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
const nearDoor = () => { const t = tileOf(me); return BUILDINGS.find(b => built(b) && b.kind !== 'house' && b.id !== 'mansion' && doorOf(b).x === t.x && doorOf(b).y === t.y); };
function setText(e, s) { if (e.textContent !== s) e.textContent = s; }
function updateFoot() {
  const n = !overview && !me.path.length && nearDoor();
  setText($('goal'), overview ? '町をながめています。住人をタップすると様子がわかります。（町レベル' + townLv() + '・住人' + npcs.length + '人）' : goalInfo()[0]);
  $('btnEnter').hidden = !n; if (n) setText($('btnEnter'), n.id === 'home' ? '家に入る' : n.id === 'office' ? '会社に入る' : '店に入る');
  $('btnFast').hidden = !overview; $('btnFast').classList.toggle('on', fast);
  setText($('btnView'), overview ? '自分にもどる' : '町をながめる');
}

function moveCamera(dt) {
  let s, x, y; const all = Math.min(vw / MAP_W, (vh - HEAD - FOOT) / MAP_H);
  if (!playing) { s = Math.max(vw / MAP_W, vh / MAP_H); x = MAP_W / 2; y = MAP_H / 2; }
  else if (overview) { s = all; x = MAP_W / 2; y = MAP_H / 2 + (FOOT - HEAD) / 2 / s; }
  else {
    s = clamp(Math.min(vw, vh) / 9, 40, 64);
    const hw = vw / 2 / s, hh = vh / 2 / s, fit = (v, a, b) => a > b ? (a + b) / 2 : clamp(v, a, b);
    x = fit(me.x + 0.5, hw, MAP_W - hw); y = fit(me.y + 0.5, hh - HEAD / s, MAP_H - hh + FOOT / s);
  }
  const k = 1 - Math.exp(-dt * 7);
  cam.s += (s - cam.s) * k; cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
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
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0); lastT = now;
  tick(dt); moveCamera(dt);
  const b = playing && !overview ? goalInfo()[1] : null;
  drawWorld(now, playing ? me : null, b && doorOf(b), overview);
  requestAnimationFrame(loop);
}

// ---- 操作 ----
function tapAt(px, py) {
  if (!playing || sheetOpen) return;
  const wx = (px - vw / 2) / cam.s + cam.x, wy = (py - vh / 2) / cam.s + cam.y, x = Math.floor(wx), y = Math.floor(wy);
  const reach = overview ? 1.5 : 0.8;
  const n = npcs.filter(o => !o.inside).map(o => ({ o, d: Math.hypot(o.x + 0.5 - wx, o.y + 0.3 - wy) })).filter(o => o.d < reach).sort((a, b) => a.d - b.d)[0];
  if (overview) { if (n) watchPerson(n.o); return; }
  wantPlace = null;
  if (n && Math.hypot(n.o.x - me.x, n.o.y - me.y) < 5) { me.path = []; talkTo(n.o); return; }
  const b = buildingAt(x, y);
  if (b) { const d = doorOf(b); if (walkTo(me, d.x, d.y)) wantPlace = b; return; }
  walkTo(me, x, y);
}
let held = false;
cv.addEventListener('pointerdown', e => { held = true; tapAt(e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => {   // 押したまま動かすと、指の方へ歩き続ける
  if (!held || overview || sheetOpen || !playing) return;
  const x = Math.floor((e.clientX - vw / 2) / cam.s + cam.x), y = Math.floor((e.clientY - vh / 2) / cam.s + cam.y);
  if (walkable(x, y)) { wantPlace = null; walkTo(me, x, y); }
});
['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { held = false; }));
addEventListener('keydown', e => {
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!d || !playing || sheetOpen || overview) return;
  e.preventDefault(); if (me.path.length > 1) me.path = []; if (me.path.length) return;
  const t = tileOf(me); wantPlace = null; walkTo(me, t.x + d[0], t.y + d[1]);
});
$('btnView').onclick = () => { overview = !overview; fast = false; updateFoot(); };
$('btnFast').onclick = () => { fast = !fast; updateFoot(); };
$('btnEnter').onclick = () => { const b = nearDoor(); if (b) enterPlace(b); };
$('btnCont').onclick = () => startGame(load() || newState());
$('btnNew').onclick = () => {
  if (!load()) return startGame(newState());
  sheet('最初からはじめますか？', 'いまのセーブデータは消えます。', [{ label: 'やめておく', main: 1, on: closeSheet }, { label: '消して最初から', on: () => { closeSheet(); startGame(newState()); } }]);
};
addEventListener('resize', resize);

// 題名の画面では、うしろで町が動いている
S = newState(); S.t = 17.6 * 60; resize(); refreshTown(); syncPeople(true);
$('btnCont').hidden = !load();
requestAnimationFrame(loop);
