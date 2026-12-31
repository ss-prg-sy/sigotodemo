setMenus();       // 「もどる」で開き直せる画面を登録（ui.js）
// ゲームの進行：時間・操作・カメラ
let me = null, playing = false, overview = false, fast = false, wantPlace = null, lastT = 0;
const FOOT = 120, HEAD = 100;

function refreshTown() { shapeTown(); rebuildSolid(); buildArt(); syncPeople(false); npcs.forEach(pushOut); if (me) pushOut(me); }
function morning() {
  const at = S.stay && S.field.lots[S.stay] ? 'field' : 'town';       // 別荘などに泊まった朝は、いなかから
  if (scene !== at || shopIn) setScene(at);
  putMe(doorOf(at === 'field' ? byId(S.stay) : homeB())); if (at === 'town' && festDrawn !== festKey(festNow())) refreshTown(); syncPeople(true); updateHud(); updateFoot();
}
function startGame(st) {
  S = st; if (!S.tl) S.tl = oldMemories(); shapeMall(); syncBiz(); const grew = settleTown(); playing = true; dressHero(); homeSigns(); setScene('town'); morning(); save();
  $('title').hidden = true; $('hud').hidden = false; $('foot').hidden = false;
  if (hunting() && S.day > HUNT_DAYS) return graduation();
  if (!S.laySaid) { S.laySaid = 1; save(); waiting.push(layNews); }
  if (grew.length) return showTownUp(grew, null, '町が、さらに育ちました');
  if (!hunting() && S.day > 5 && !S.field.said) return fieldNews();
  if (S.gen > 1 && S.day === 1) return genIntro();
  if (S.day === 1) { waiting.push(firstCard); howFirst(); }
  if (waiting.length && !sheetOpen) waiting.shift()();
}
function layNews() { sheet('町が新しくなりました', 'まんなかに、れんが道の商店街と大きな公園ができました。駅と役場は北、住まいは川の南です。わが家の場所もかわっています。オフィス街は並木道の街に、「' + FIELD_NAME + '」は小川と田んぼの村になりました。\n\nお金・会社・建物の大きさ・合体したお店・仲良くなった人は、そのままです。まちづくり会議で動かした建物だけ、新しい並びにもどりました。', [{ label: 'わかった', main: 1, on: closeSheet }]); }
function firstCard() {
  if (hunting()) sheet('就活、はじめます', '卒業まであと' + (HUNT_DAYS - 1) + '日。それまでに、入りたい会社の内定をめざそう。\n\n・自分の家で「自己分析」\n・スーパーで「アルバイト」、喫茶店で「勉強」、役場で「模擬面接」\n・家のパソコンで会社をさがして「ES」を出す（一次面接もオンライン）\n・最終面接とOB訪問は、電車でオフィス街へ\n\n実力がつくほど、応募できる会社が増えます。一度落ちた会社には、もう応募できません。いまは ' + openCount() + '社。', [{ label: 'よし、やるぞ', main: 1, on: closeSheet }]);
  else sheet('SIerに入社しました', '今日から「' + myCo().name + '」の新人です。会社は、電車で行くオフィス街の「' + myCo().bld.name + '」' + myCo().floor + '階。\n\nまずは「みなと駅」から電車に乗ろう。始業は9:00です。', [{ label: 'いってきます', main: 1, on: closeSheet }]);
}

// 行き先までの、いまの場面での次の目印（家・会社）
const wayBld = b => scene === 'office' ? liftB() : scene === zoneOf(b) ? b : byId(STATION[scene][0]);
function wayTo(where) {
  if (where === 'home') return scene === 'town' ? homeB() : scene === 'office' ? liftB() : byId(STATION[scene][0]);
  return scene === 'office' ? byId(where) : wayBld(myCo().bld);
}
function goalInfo() {
  if (shopIn) return shopGoal();
  if (offF) return [offF + '階　' + stopNow().name + '。' + (tour != null || !working() ? '社員に話しかけてみよう。' : '仕事の席は' + officeCo().floor + '階。') + '移動はエレベーターで。', working() && tour == null && !S.biz ? liftB() : null];
  if (tour != null) return ['「' + officeCo().name + '」を見学中。社員に話しかけてみよう。帰りはエレベーターで。', null];
  const w = S.work;
  if (hunting()) return huntGoal();
  const ch = chGoal(); if (ch) return ch;
  if (isHoliday()) return ['今日はお休み。すきにすごして、眠くなったら家へ。', scene === 'town' ? null : wayTo('home')];
  if (S.worked && isRemote() && scene === 'town') return ['仕事おわり！ 通勤なしで、そのまま寄り道できる。', wayTo('home')];
  if (isRemote() && !S.worked) return [lunchTime() ? 'お昼休み。町のお店で食べて、13:00までに家か喫茶こもれびへ。' : 'リモート勤務中。家か喫茶こもれびで、仕事のつづきをしよう。', wayTo('home')];
  if (S.worked) return [scene === 'office' ? 'おつかれさま。エレベーターで1階へおりよう。' : scene !== 'town' ? '寄り道する？ 帰るなら駅から電車へ。' : '町に帰ってきた。寄り道する？ それとも家へ？', wayTo('home')];
  if (bossFree()) return scene === 'office' ? ['エレベーターで1階へおりよう。', liftB()] : scene === zoneOf(myCo().bld) ? ['社長室へ行く？ 寄り道しても、帰っても大丈夫。', myCo().bld] : ['社長の出社は自由。会社へ行っても、町や家ですごしてもOK。', null];
  if (!w) {
    if (S.t >= 16 * 60) return ['会社に行きそびれた…。今日は家で休もう。', wayTo('home')];
    if (scene === 'town' && canRemote()) return moveReady() ? ['今日は人事との面談ができる。会社の会議室Aへ行こう。', wayTo('desk')] : ['家か喫茶こもれびで働く？ 駅から会社へ行く？（' + clockText(startAt()) + 'までに）', null];
    const how = scene !== zoneOf(myCo().bld) ? '駅から電車で会社へ' : (myCo().bld.id === 'cown' || myCo().bld.land ? '本社ビルへ' : myCo().bld.name + 'の会社へ');
    return [S.t > startAt() && !S.delay ? '遅刻です！ いそいで' + how + '！' : how + (S.t > startAt() ? '（電車のおくれは証明書でOK）' : (isFlex() ? '（フレックス。10:00まであと' : '（始業まであと') + Math.ceil(startAt() - S.t) + '分）'), wayTo('desk')];
  }
  if (w.task) return ['「' + jobName(w.task) + '」をしに、' + byId(JOBS[w.task].at).name + 'へ', wayTo(JOBS[w.task].at)];
  if (moveReady() && scene === 'office') return ['会議室Aで、人事が面談を待っています。', byId('meet')];
  if (lunchTime()) return [S.biz ? 'お昼休み。すきなだけ、ゆっくりどうぞ。' : 'お昼休み。13:00までに席へもどろう。', wayTo('desk')];
  return [S.biz ? '社長のつくえで、つぎの予定を決めよう。いつ帰っても大丈夫。' : w.slot === 0 ? 'まず自分の席で、今日の仕事を決めよう。' : '自分の席で、つぎの仕事を決めよう。', wayTo('desk')];
}
const nearDoor = () => { const t = tileOf(me); return places().find(b => built(b) && canEnter(b) && doorOf(b).x === t.x && doorOf(b).y === t.y); };
function updateFoot() {
  if (shopIn) { const t = nearDoor(), home = inHome(); setText($('goal'), shopGoal()[0]); $('btnEnter').hidden = home && (!t || t.id === 'out' || me.moving); setText($('btnEnter'), t && (home || t.id === 'till') ? t.verb : mainTill().verb); setText($('btnView'), shopIn.id === 'mall' ? 'モールを出る' : shopMap.out || '店を出る'); ['btnGo', 'btnFast', 'btnNote'].forEach(id => { $(id).hidden = true; }); $('btnTime').hidden = !home && !shopMap.many; setText($('btnTime'), home ? 'できること' : '階をうつる'); return; }
  setText($('btnTime'), 'スキップ');
  const n = !overview && !me.path.length && !me.moving && nearDoor();
  setText($('goal'), lookout ? '32階の窓から。横になぞると向きが変わります。' : overview ? '名札や建物をタップすると、そこへ行けます。横になぞると回ります。' + (scene === 'town' ? '（町レベル' + townLv() + '・住人' + npcs.filter(n => !n.fix).length + '人）' : scene === 'field' ? '（' + FIELD_RANK[fieldLv() - 1] + '・人口' + Math.floor(S.field.pop).toLocaleString('ja-JP') + '人）' : '') : goalInfo()[0]);
  $('btnEnter').hidden = !n; if (n) setText($('btnEnter'), n.verb || '店に入る');
  $('btnGo').hidden = !overview || lookout; $('btnFast').hidden = !overview; $('btnFast').classList.toggle('on', fast);
  setText($('btnView'), lookout ? '窓からはなれる' : overview ? '自分にもどる' : scene === 'office' ? '全体を見る' : scene === 'field' ? 'まわりの地図' : '町の地図');
  $('btnNote').hidden = overview; $('btnTime').hidden = overview || !!me.path.length || !(canSkip() || skipTarget());
}

let spin = 0;           // ながめる画面で町を回した角度
function snapCamera() { moveCamera(9); }
const YAW0 = 0.7;       // ながめるときだけ、ななめから見る（歩くときは正面）
// 手前の建物に隠れるときは、カメラを高くして上から見る
function hidden() {
  for (let t = 1; t < 16; t += 0.6) { const x = me.x + 0.5, z = me.y + 0.5 + 0.79 * t, y = 0.4 + 0.613 * t; const w = places().find(b => built(b) && b.tall + (b.kind === 'tower' || b.kind === 'hall' ? 0 : 0.8) > y && x > b.x && x < b.x + b.w && z > b.y && z < b.y + b.h); if (w) return w; }
  return null;
}
function moveCamera(dt) {
  const room = indoor(), wideView = !playing || overview && !lookout && !room, a = vw / vh; let s, x, z, pitch, yaw = 0;
  const wide = lookout ? tanOf(62) : wideView ? tanOf(70) * Math.min(1, Math.sqrt(0.85 / a)) : tanOf(room ? 28 : 38); if (wide !== TAN) { TAN = wide; dt = 9; }
  if (lookout) {                 // タワーの窓から、町を見おろす
    pitch = 0.6; yaw = Math.PI + 0.5 + clamp(spin, -0.55, 0.55); s = vh / 2 / (TAN * 36); const d = 36 * Math.cos(pitch); x = 2.5 - Math.sin(yaw) * d; z = 2.5 - Math.cos(yaw) * d;
  } else if (wideView) {              // 空と海まで見わたす
    pitch = Math.atan(TAN * 0.7); yaw = YAW0 + (playing ? spin : Math.sin(lastT / 9000) * 0.12); s = vh / 2 / (TAN * (scene === 'city' ? 40 : 45)); x = MAP_W / 2 - (scene === 'city' ? 0 : 4); z = scene === 'city' ? 12 : 21;
    if (playing) { pitch = Math.max(pitch, 0.72); s = vh / 2 / (TAN * (scene === 'city' ? 44 : scene === 'field' ? 56 : 66)); x = MAP_W / 2; z = scene === 'city' ? 12 : scene === 'field' ? 20 : 28; }       // 遊んでいるときは、町のはしまで入るように高い所から
  } else if (overview) {
    pitch = 0.86; yaw = spin + 0.5; const c = Math.abs(Math.cos(yaw)), n = Math.abs(Math.sin(yaw));
    s = Math.min(vw / (MAP_W * c + MAP_H * n + 1), (vh - HEAD - FOOT) / ((MAP_H * c + MAP_W * n) * Math.sin(pitch) + 4)); x = MAP_W / 2; z = MAP_H / 2;
    const off = (FOOT - HEAD) / 2 / s; x += Math.sin(yaw) * off; z += Math.cos(yaw) * off;
  } else if (shopIn) {            // お店はせまいので、部屋ごと見えるように
    s = clamp(Math.min(vw / Math.min(MAP_W + 0.4, 11), (vh - HEAD - FOOT) / 7.4), 32, 66); pitch = 0.8; const half = vw / s / 2, mid = MAP_W / 2; x = MAP_W < half * 2 ? mid : clamp(me.x + 0.5, half - 0.4, MAP_W - half + 0.4); z = me.y * 0.5 + MAP_H * 0.25 + 0.2;
  } else if (room) {
    s = clamp(Math.min(vw, vh) / 7.8, 42, 70); pitch = 0.8; x = me.x + 0.5; z = me.y + 0.5;
  } else { s = clamp(Math.min(vw, vh) / 10.6, 34, 58); const w = hidden(); pitch = w && w.tall > 3 ? 1.02 : 0.7; x = me.x + 0.5; z = me.y + 0.5; }
  const k = 1 - Math.exp(-dt * 6);
  cam.s *= Math.pow(s / cam.s, k); cam.x += (x - cam.x) * k; cam.z += (z - cam.z) * k; cam.pitch += (pitch - cam.pitch) * k; cam.yaw += (yaw - cam.yaw) * k;
}

function tick(dt) {
  if (sheetOpen && (stick || keys.size)) { keys.clear(); dropStick(); }
  if (playing && !sheetOpen) {
    const sp = overview && fast ? 5 : 1;
    S.t += dt * MIN_PER_SEC * sp;
    if (S.t >= 24 * 60) { S.t = 24 * 60 - 1; updateHud(); sleep(!inHome()); return; }
    stepWalker(me, dt); steer(dt); stepPeople(dt * sp, S.t); if (!shopIn && (scene === 'city' || scene === 'field')) stepCars(dt * sp);
    if (working() && S.t >= endAt()) { me.path = []; endWork(); return; }
    if (!me.path.length && wantPlace) { const b = wantPlace; wantPlace = null; enterPlace(b); }
    updateHud(); updateFoot();
  } else if (!playing) stepPeople(dt, S.t); else if (desk.on && S.biz) deskTick(dt);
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
let rest = 0;
function loop(now) {
  const ms = now - lastT, dt = Math.min(0.05, ms / 1000 || 0); lastT = now;
  tick(dt); moveCamera(dt);
  // カードを読んでいるあいだは、うしろの町をゆっくり描いて、スマホの電池と熱をおさえる
  if (sheetOpen && playing && !shot && ++rest % 4) return requestAnimationFrame(loop);
  if (!sheetOpen) watchSpeed(ms);
  const b = playing && !overview ? goalInfo()[1] : null;
  if (!gl.isContextLost()) drawWorld(now, dt, playing ? me : null, b && doorOf(b), overview);
  requestAnimationFrame(loop);
}

// ---- 操作 ----
// 指でなぞった方向（またはWASD・矢印キー）へ、なめらかに歩く
let stick = null; const keys = new Set(), BODY = 0.28;
const roomFor = (x, y) => [-BODY, BODY].every(a => [-BODY, BODY].every(b => walkable(Math.round(x + a), Math.round(y + b))));
function steer(dt) {
  let vx = stick ? stick.x : keys.has('ArrowRight') - keys.has('ArrowLeft'), vy = stick ? stick.y : keys.has('ArrowDown') - keys.has('ArrowUp');
  const len = Math.hypot(vx, vy); if (overview || !len) return;
  if (len > 1) { vx /= len; vy /= len; }
  me.path = []; wantPlace = null; me.sit = false;
  const d = me.speed * dt, stuck = !roomFor(me.x, me.y), ok = (x, y) => roomFor(x, y) || stuck && walkable(Math.round(x), Math.round(y)), ox = me.x, oy = me.y, t = tileOf(me);
  const slide = (from, to) => from + clamp(to - from, -d, d);       // 角に引っかかったら、通れるほうへ少しずらす
  if (ok(me.x + vx * d, me.y)) me.x += vx * d; else if (Math.abs(vx) > Math.abs(vy) && walkable(t.x + Math.sign(vx), t.y)) me.y = slide(me.y, t.y);
  if (ok(me.x, me.y + vy * d)) me.y += vy * d; else if (Math.abs(vy) > Math.abs(vx) && walkable(t.x, t.y + Math.sign(vy))) me.x = slide(me.x, t.x);
  me.face = Math.atan2(vx, vy); me.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'down' : 'up';
  me.moving = true; me.step += Math.max(Math.hypot(me.x - ox, me.y - oy), d * 0.3);
}
const STICK = 46;       // 指をこれだけ動かすと、いちばん速い
function dropStick() { held = stick = null; $('stick').hidden = true; }
function moveStick(e) {
  let dx = e.clientX - held.x, dy = e.clientY - held.y; const d = Math.hypot(dx, dy);
  if (d > STICK) { held.x += dx * (1 - STICK / d); held.y += dy * (1 - STICK / d); dx *= STICK / d; dy *= STICK / d; }   // 指についてくるので、すぐ向きを変えられる
  const m = Math.min(1, 0.45 + Math.min(d, STICK) / STICK * 0.55), r = Math.hypot(dx, dy) || 1; stick = { x: dx / r * m, y: dy / r * m };
  const s = $('stick'); s.hidden = false; s.style.transform = 'translate(' + held.x + 'px,' + held.y + 'px)'; s.firstElementChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
}
function tapAt(px, py) {
  if (!playing || sheetOpen) return;
  const n = npcs.filter(o => !o.inside).map(o => { const p = project(o.x + 0.5, 0.5, o.y + 0.6); return { o, d: Math.hypot(p.x - px, p.y - py) }; }).filter(o => o.d < (overview ? 20 : 34)).sort((a, b) => a.d - b.d)[0];
  const b = pickBuilding(px, py), tag = overview && !lookout && (tagAt(px, py) || !n && b && canEnter(b) && b);
  if (tag || n || b) playSe('tap');
  if (tag) return placeCard(tag);
  if (overview) { if (n) watchPerson(n.o); else if (b) toast(b.kind === 'house' ? livesText(b) : b.name); return; }
  wantPlace = null;
  const sp = carSpot(); if (sp) { const p = project(sp[0], 0.35, sp[1]); if (Math.hypot(p.x - px, p.y - py) < 34) { if (Math.hypot(sp[0] - me.x - 0.5, sp[1] - me.y - 0.5) < 6) { me.path = []; return carMenu(); } walkTo(me, Math.floor(sp[0]), Math.floor(sp[1] + (S.home === 'house' && scene === 'town' ? 1 : 0))); return; } }
  if (n && Math.hypot(n.o.x - me.x, n.o.y - me.y) < 5) { me.path = []; talkTo(n.o); return; }
  if (b) { const d = doorOf(b); if (walkTo(me, d.x, d.y)) wantPlace = b; return; }
  const t = groundAt(px, py); if (byOut() && t.y >= MAP_H) return enterPlace(byOut());
  walkTo(me, t.x, t.y);
}
function chooseStart() {
  sheet('どこからはじめる？', '', [
    { label: '就活からはじめる', note: '学生。35社から選ぶ', main: 1, on: () => { closeSheet(); startGame(Object.assign(newState(), { phase: 'hunt', hunt: newHunt(), money: 20000, cal0: -28 })); } },
    { label: 'すぐに働きはじめる', note: COMPANIES[MY_FIRST].name + 'の新人', on: () => { closeSheet(); startGame(newState()); } },
    { label: 'もどる', on: closeSheet }]);
}
let held = null;
cv.addEventListener('pointerdown', e => { if (held) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, spin, moved: false }; });
addEventListener('pointermove', e => {
  if (!held || e.pointerId !== held.id) return;
  if (sheetOpen || !playing) return dropStick();
  if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 9) held.moved = true;
  if (!held.moved) return;
  if (overview) spin = held.spin - (e.clientX - held.x) / 130; else moveStick(e);
});
addEventListener('pointerup', e => { if (!held || e.pointerId !== held.id) return; const tap = !held.moved; dropStick(); if (tap) tapAt(e.clientX, e.clientY); });
cv.addEventListener('touchend', e => e.preventDefault(), { passive: false });       // 指をはなした直後に、出てきたカードのボタンを押してしまわないように
addEventListener('pointercancel', e => { if (held && e.pointerId === held.id) dropStick(); });
addEventListener('blur', () => { keys.clear(); dropStick(); });
// キーの文字ではなく場所で見るので、日本語入力や大文字のままでも歩ける。Ctrl+S などは、ブラウザにまかせる
const WASD = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' }, walkKey = e => WASD[e.code] || (e.key.startsWith('Arrow') ? e.key : '');
addEventListener('keydown', e => { const k = walkKey(e); if (!k || e.ctrlKey || e.metaKey || e.altKey || !playing || sheetOpen || overview) return; e.preventDefault(); keys.add(k); });
addEventListener('keyup', e => keys.delete(walkKey(e)));
$('btnView').onclick = () => { if (shopIn) return leaveShop(); overview = !overview; lookout = false; fast = false; spin = 0; cam.yaw = Math.atan2(Math.sin(cam.yaw), Math.cos(cam.yaw)); updateFoot(); };
$('btnFast').onclick = () => { fast = !fast; updateFoot(); };
$('btnNote').onclick = () => { me.path = []; wantPlace = null; if (hunting()) huntNote(); else if (S.biz) bizHome('now'); else careerNote('now'); };
$('btnEnter').onclick = () => { if (shopIn) return shopGo(); const b = nearDoor(); if (b) enterPlace(b); };
$('btnCont').onclick = () => startGame(load() || newState());
$('btnNew').onclick = () => {
  if (!load()) return chooseStart();
  sheet('最初からはじめますか？', 'いまのセーブデータは消えます。', [{ label: 'やめておく', main: 1, on: closeSheet }, { label: '消して最初から', on: () => { chooseStart(); } }]);
};
addEventListener('resize', resize); new ResizeObserver(() => { if (vw !== cv.clientWidth || vh !== cv.clientHeight) resize(); }).observe(cv);

// 題名の画面では、うしろで町が動いている
S = newState(); S.t = 10.5 * 60; S.town = 720; resize();
if (!gl) { $('title').querySelector('p').textContent = 'このブラウザでは3Dの町を表示できません。ChromeやSafariの新しい版で開いてください。'; $('btnNew').hidden = true; throw new Error('WebGL2 が使えない'); }
homeSigns(); setScene('town'); syncPeople(true);
$('btnCont').hidden = !load();
try { if (sessionStorage.getItem('mg-go')) { sessionStorage.removeItem('mg-go'); if (load()) { startGame(load()); toast('新しい版になりました'); } } } catch (e) { /* 題名の画面から */ }       // 更新したあとは、つづきから
requestAnimationFrame(loop);
