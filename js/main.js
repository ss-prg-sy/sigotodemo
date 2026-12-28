// ゲームの進行：時間・操作・カメラ
let me = null, playing = false, overview = false, fast = false, wantPlace = null, lastT = 0;
const FOOT = 120, HEAD = 100;

function refreshTown() { rebuildSolid(); buildArt(); syncPeople(false); npcs.forEach(pushOut); if (me) pushOut(me); }
function morning() {
  if (scene !== 'town') setScene('town');
  putMe(doorOf(homeB())); syncPeople(true); updateHud(); updateFoot();
}
function startGame(st) {
  S = st; playing = true; dressHero(); homeSigns(); setScene('town'); morning(); save();
  $('title').hidden = true; $('hud').hidden = false; $('foot').hidden = false;
  if (hunting() && S.day > HUNT_DAYS) return graduation();
  if (S.gen > 1 && S.day === 1) return genIntro();
  if (hunting() && S.day === 1) sheet('就活、はじめます', '卒業まであと' + (HUNT_DAYS - 1) + '日。それまでに、入りたい会社の内定をめざそう。\n\n・自分の家で「自己分析」\n・スーパーで「アルバイト」、喫茶店で「勉強」、役場で「模擬面接」\n・家のパソコンで会社をさがして「ES」を出す（一次面接もオンライン）\n・最終面接とOB訪問は、電車でオフィス街へ\n\n実力がつくほど、応募できる会社が増えます。いまは ' + openCount() + '社。', [{ label: 'よし、やるぞ', main: 1, on: closeSheet }]);
  else if (!hunting() && S.day === 1) sheet('SIerに入社しました', '今日から「' + myCo().name + '」の新人です。会社は、電車で行くオフィス街の「' + myCo().bld.name + '」' + myCo().floor + '階。\n\n・行きたい場所をタップすると歩きます\n・建物や机をタップすると使えます\n・人をタップすると話せます\n\nまずは「みなと駅」から電車に乗ろう。始業は9:00です。', [{ label: 'いってきます', main: 1, on: closeSheet }]);
}

// 行き先までの、いまの場面での次の目印（家・会社）
function wayTo(where) {
  if (where === 'home') return scene === 'town' ? homeB() : byId(scene === 'city' ? 'cstation' : 'elev');
  return scene === 'town' ? byId('station') : scene === 'city' ? myCo().bld : byId(where);
}
function goalInfo() {
  const w = S.work;
  if (hunting()) return huntGoal();
  const ch = chGoal(); if (ch) return ch;
  if (isHoliday()) return ['今日はお休み。すきにすごして、眠くなったら家へ。', scene === 'town' ? null : wayTo('home')];
  if (S.worked && isRemote() && scene === 'town') return ['仕事おわり！ 通勤なしで、そのまま寄り道できる。', wayTo('home')];
  if (isRemote() && !S.worked) return [lunchTime() ? 'お昼休み。町のお店で食べて、13:00までに家か喫茶こもれびへ。' : 'リモート勤務中。家か喫茶こもれびで、仕事のつづきをしよう。', wayTo('home')];
  if (S.worked) return [scene === 'office' ? 'おつかれさま。エレベーターで1階へおりよう。' : scene === 'city' ? '寄り道する？ 帰るなら駅から電車へ。' : '町に帰ってきた。寄り道する？ それとも家へ？', wayTo('home')];
  if (!w) {
    if (S.t >= 16 * 60) return ['会社に行きそびれた…。今日は家で休もう。', wayTo('home')];
    if (scene === 'town' && canRemote()) return moveReady() ? ['今日は人事との面談ができる。会社の会議室Aへ行こう。', wayTo('desk')] : ['家か喫茶こもれびで働く？ 駅から会社へ行く？（' + clockText(startAt()) + 'までに）', null];
    const how = scene === 'town' ? '駅から電車で会社へ' : myCo().bld.name + 'の会社へ';
    return [S.t > startAt() && !S.delay ? '遅刻です！ いそいで' + how + '！' : how + (S.t > startAt() ? '（電車のおくれは証明書でOK）' : (isFlex() ? '（フレックス。10:00まであと' : '（始業まであと') + Math.ceil(startAt() - S.t) + '分）'), wayTo('desk')];
  }
  if (w.task) return ['「' + jobName(w.task) + '」をしに、' + byId(JOBS[w.task].at).name + 'へ', wayTo(JOBS[w.task].at)];
  if (moveReady() && scene === 'office') return ['会議室Aで、人事が面談を待っています。', byId('meet')];
  if (lunchTime()) return ['お昼休み。13:00までに席へもどろう。', wayTo('desk')];
  return [w.slot === 0 ? 'まず自分の席で、今日の仕事を決めよう。' : '自分の席で、つぎの仕事を決めよう。', wayTo('desk')];
}
const nearDoor = () => { const t = tileOf(me); return places().find(b => built(b) && canEnter(b) && doorOf(b).x === t.x && doorOf(b).y === t.y); };
function setText(e, s) { if (e.textContent !== s) e.textContent = s; }
function updateFoot() {
  const n = !overview && !me.path.length && nearDoor();
  setText($('goal'), lookout ? '32階の窓から。横になぞると向きが変わります。' : overview ? '横になぞると回ります。人をタップすると様子がわかります。' + (scene === 'town' ? '（町レベル' + townLv() + '・住人' + npcs.length + '人）' : '') : goalInfo()[0]);
  $('btnEnter').hidden = !n; if (n) setText($('btnEnter'), n.verb || '店に入る');
  $('btnFast').hidden = !overview; $('btnFast').classList.toggle('on', fast);
  setText($('btnView'), lookout ? '窓からはなれる' : overview ? '自分にもどる' : scene === 'office' ? '全体を見る' : '町をながめる');
  $('btnNote').hidden = overview;
  const sk = !overview && !me.path.length && skipTarget(); $('btnSkip').hidden = !sk; if (sk) setText($('btnSkip'), sk);
}

let spin = 0;           // ながめる画面で町を回した角度
function snapCamera() { moveCamera(9); }
const YAW0 = 0.7;       // 町はななめから見る（会社の中はまっすぐ）
// 手前の建物に隠れるときは、カメラを高くして上から見る
function hidden() {
  for (let t = 1; t < 16; t += 0.6) { const x = me.x + 0.5 + Math.sin(YAW0) * 0.79 * t, z = me.y + 0.5 + Math.cos(YAW0) * 0.79 * t, y = 0.4 + 0.613 * t; const w = places().find(b => built(b) && b.tall + (b.kind === 'tower' || b.kind === 'hall' ? 0 : 0.8) > y && x > b.x && x < b.x + b.w && z > b.y && z < b.y + b.h); if (w) return w; }
  return null;
}
function moveCamera(dt) {
  const room = scene === 'office', wideView = !playing || overview && !lookout && !room, a = vw / vh; let s, x, z, pitch, yaw = 0;
  const wide = lookout ? tanOf(62) : wideView ? tanOf(70) * Math.min(1, Math.sqrt(0.85 / a)) : tanOf(room ? 28 : 38); if (wide !== TAN) { TAN = wide; dt = 9; }
  if (lookout) {                 // タワーの窓から、町を見おろす
    pitch = 0.6; yaw = Math.PI + 0.5 + clamp(spin, -0.55, 0.55); s = vh / 2 / (TAN * 36); const d = 36 * Math.cos(pitch); x = 2.5 - Math.sin(yaw) * d; z = 2.5 - Math.cos(yaw) * d;
  } else if (wideView) {              // 空と海まで見わたす
    pitch = Math.atan(TAN * 0.7); yaw = YAW0 + (playing ? spin : Math.sin(lastT / 9000) * 0.12); s = vh / 2 / (TAN * (scene === 'city' ? 40 : 45)); x = MAP_W / 2 - (scene === 'city' ? 0 : 4); z = scene === 'city' ? 12 : 21;
  } else if (overview) {
    pitch = 0.86; yaw = spin + 0.5; const c = Math.abs(Math.cos(yaw)), n = Math.abs(Math.sin(yaw));
    s = Math.min(vw / (MAP_W * c + MAP_H * n + 1), (vh - HEAD - FOOT) / ((MAP_H * c + MAP_W * n) * Math.sin(pitch) + 4)); x = MAP_W / 2; z = MAP_H / 2;
    const off = (FOOT - HEAD) / 2 / s; x += Math.sin(yaw) * off; z += Math.cos(yaw) * off;
  } else if (room) {
    s = clamp(Math.min(vw, vh) / 7.8, 42, 70); pitch = 0.8; yaw = 0.5; x = me.x + 0.5; z = me.y + 0.5;
  } else { s = clamp(Math.min(vw, vh) / 9.4, 38, 64); const w = hidden(); pitch = w && w.tall > 3 ? 1.02 : 0.66; yaw = YAW0; x = me.x + 0.5; z = me.y + 0.5; }
  const k = 1 - Math.exp(-dt * 6);
  cam.s *= Math.pow(s / cam.s, k); cam.x += (x - cam.x) * k; cam.z += (z - cam.z) * k; cam.pitch += (pitch - cam.pitch) * k; cam.yaw += (yaw - cam.yaw) * k;
}

function tick(dt) {
  if (playing && !sheetOpen) {
    const sp = overview && fast ? 5 : 1;
    S.t += dt * MIN_PER_SEC * sp;
    if (S.t >= 24 * 60) { S.t = 24 * 60 - 1; updateHud(); sleep(true); return; }
    stepWalker(me, dt); stepPeople(dt * sp, S.t); if (scene === 'city') stepCars(dt * sp);
    if (working() && S.t >= endAt()) { me.path = []; endWork(); return; }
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
  const sp = carSpot(); if (sp) { const p = project(sp[0], 0.35, sp[1]); if (Math.hypot(p.x - px, p.y - py) < 34) { if (Math.hypot(sp[0] - me.x - 0.5, sp[1] - me.y - 0.5) < 6) { me.path = []; return carMenu(); } walkTo(me, Math.floor(sp[0]), Math.floor(sp[1] + (S.home === 'house' && scene === 'town' ? 1 : 0))); return; } }
  if (n && Math.hypot(n.o.x - me.x, n.o.y - me.y) < 5) { me.path = []; talkTo(n.o); return; }
  if (b) { const d = doorOf(b); if (walkTo(me, d.x, d.y)) wantPlace = b; return; }
  const t = groundAt(px, py); walkTo(me, t.x, t.y);
}
function chooseStart() {
  sheet('どこからはじめる？', '', [
    { label: '就活からはじめる', note: '学生。35社から選ぶ', main: 1, on: () => { closeSheet(); startGame(Object.assign(newState(), { phase: 'hunt', hunt: newHunt(), money: 20000 })); } },
    { label: 'すぐに働きはじめる', note: COMPANIES[MY_FIRST].name + 'の新人', on: () => { closeSheet(); startGame(newState()); } },
    { label: 'もどる', on: closeSheet }]);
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
$('btnView').onclick = () => { overview = !overview; lookout = false; fast = false; spin = 0; cam.yaw = Math.atan2(Math.sin(cam.yaw), Math.cos(cam.yaw)); updateFoot(); };
$('btnFast').onclick = () => { fast = !fast; updateFoot(); };
$('btnSkip').onclick = skipCommute;
$('btnNote').onclick = () => { me.path = []; wantPlace = null; if (hunting()) huntNote(); else careerNote(); };
$('btnEnter').onclick = () => { const b = nearDoor(); if (b) enterPlace(b); };
$('btnCont').onclick = () => startGame(load() || newState());
$('btnNew').onclick = () => {
  if (!load()) return chooseStart();
  sheet('最初からはじめますか？', 'いまのセーブデータは消えます。', [{ label: 'やめておく', main: 1, on: closeSheet }, { label: '消して最初から', on: () => { chooseStart(); } }]);
};
addEventListener('resize', resize);

// 題名の画面では、うしろで町が動いている
S = newState(); S.t = 10.5 * 60; S.town = 720; resize();
if (!gl) { $('title').querySelector('p').textContent = 'このブラウザでは3Dの町を表示できません。ChromeやSafariの新しい版で開いてください。'; $('btnNew').hidden = true; throw new Error('WebGL2 が使えない'); }
homeSigns(); setScene('town'); syncPeople(true);
$('btnCont').hidden = !load();
requestAnimationFrame(loop);
