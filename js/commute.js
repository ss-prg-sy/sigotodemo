// 場面の移動：電車、ビルの案内板、エレベーター
const SIZE = { town: [TOWN_W, TOWN_H], city: [CITY_W, CITY_H], office: [OFFICE_W, OFFICE_H] };
function setScene(id) { scene = id; [MAP_W, MAP_H] = SIZE[id]; npcs = []; rebuildSolid(); buildArt(); if (id === 'city') resetCars(); }
// 暗転してから場面を入れかえる
function goScene(id, tile, then) {
  closeSheet(); sheetOpen = true; $('fade').classList.add('on');
  setTimeout(() => {
    setScene(id); putMe(tile); syncPeople(true); snapCamera(); updateHud(); updateFoot();
    setTimeout(() => { sheetOpen = false; $('fade').classList.remove('on'); if (then) then(); }, 60);
  }, 230);
}
function putMe(t) { me = makeWalker(t.x, t.y, 4.6); wantPlace = null; overview = lookout = false; fast = false; }

// ---- 電車 ----
const RIDE_MIN = 25;
function trainEvent(toCity) {
  const h = S.t / 60, r = Math.random(), rush = !isHoliday() && (h < 9.5 && toCity || h > 17 && h < 20 && !toCity);
  if (rush && toCity && r < 0.12) { S.t += 18; S.delay = true; return '線路の点検で18分おくれ。「遅延証明書」をもらった'; }
  if (rush && r < 0.55) { addSta(-4); return 'ぎゅうぎゅうの満員電車。体力-4'; }
  if (r < 0.75) { addSta(3); return 'すわれた！ ひと息つけた。体力+3'; }
  return pick(['窓の外を、川がゆっくり流れていく。', 'となりの人の本の題名が気になる。', 'つり革につかまって、ぼんやり。', '車内アナウンスの声がいい声だ。']);
}
function rideTrain(toCity) {
  const text = trainEvent(toCity), cvs = document.createElement('canvas'); cvs.width = 880; cvs.height = 420;
  const c = cvs.getContext('2d'), t0 = performance.now(), night = skyTint(S.t).dark, crowd = /満員/.test(text) ? 7 : 3; let live = true;
  const end = () => { if (!live) return; live = false; S.t += RIDE_MIN; S.rides++; goScene(toCity ? 'city' : 'town', doorOf(byId(toCity ? 'cstation' : 'station'))); };
  const paint = now => {
    if (!live) return;
    const t = (now - t0) / 1000; c.setTransform(2.2, 0, 0, 2.2, 0, 0);
    const mixc = (a, b) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * night)).join(',') + ')';
    c.fillStyle = mixc([168, 214, 235], [30, 36, 78]); c.fillRect(0, 0, 400, 191);
    [[18, 0.5, [150, 178, 196], [44, 50, 92]], [60, 0.8, [118, 158, 120], [34, 48, 70]], [150, 1.15, [214, 190, 160], [60, 56, 86]]].forEach(([v, k, d, n], q) => {
      for (let i = -1; i < 14; i++) { const w = 38, n0 = Math.floor(t * v / w), x = i * w - (t * v) % w, h = (24 + rnd(i + n0, q + 1) * 46) * k; c.fillStyle = mixc(d, n); if (q === 1) { c.beginPath(); c.arc(x + 19, 150, h * 0.5, 0, 7); c.fill(); } else c.fillRect(x, 150 - h, w - 6, h + 10); if (q === 2) { c.fillStyle = night > 0.4 ? '#ffdc8a' : 'rgba(255,255,255,.55)'; for (let y = 156 - h; y < 140; y += 12) { c.fillRect(x + 6, y, 7, 6); c.fillRect(x + 19, y, 7, 6); } } }
    });
    c.fillStyle = mixc([150, 190, 110], [36, 56, 60]); c.fillRect(0, 146, 400, 45);
    // 車内
    const y = Math.sin(t * 9) * 0.7; c.save(); c.translate(0, y); c.fillStyle = '#e9e4d8';
    c.fillRect(-5, -5, 410, 25); c.fillRect(-5, 128, 410, 70); [-5, 128, 262, 395].forEach(x => c.fillRect(x, 0, 15, 190)); c.fillStyle = '#4f8f7a'; c.fillRect(-5, 152, 410, 40); c.fillStyle = '#437c69'; c.fillRect(-5, 150, 410, 4);
    c.strokeStyle = '#aab2ba'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 16); c.lineTo(400, 16); c.stroke();
    for (let i = 0; i < 9; i++) { const a = Math.sin(t * 2.4 + i * 0.4) * 0.14; c.save(); c.translate(28 + i * 44, 16); c.rotate(a); c.fillStyle = '#d8c7a0'; c.fillRect(-1.5, 0, 3, 17); c.strokeStyle = '#f7f4ea'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 23, 6.5, 0, 7); c.stroke(); c.restore(); }
    for (let i = 0; i < crowd; i++) { const x = (i + 0.5) * 400 / crowd + rnd(i, 3) * 14, mine = i === Math.floor(crowd / 2), up = Math.sin(t * 9 + i) * 0.6; rr(c, x - 21, 132 + up, 42, 70, 14, mine ? S.hero.c : CROWD_LOOKS[i].c); c.fillStyle = mine ? S.hero.hair : CROWD_LOOKS[i].hair; c.beginPath(); c.arc(x, 116 + up, 19, 0, 7); c.fill(); }
    c.restore();
    if (t > 3.6) return end();
    requestAnimationFrame(paint);
  };
  sheet(toCity ? 'オフィス街ゆき' : 'みなと駅ゆき', text, [{ label: '着くまで飛ばす', note: RIDE_MIN + '分', on: end }], cvs); updateHud(); requestAnimationFrame(paint);
}
const rideOption = () => ({ label: scene === 'town' ? '電車に乗る（オフィス街へ）' : '電車に乗る（家のある町へ）', note: '定期券 / ' + RIDE_MIN + '分', main: 1, on: () => rideTrain(scene === 'town') });
function enterCityStation() { sheet('オフィス街駅', 'たくさんの人が、改札を行きかっている。', [rideOption(), { label: 'もどる', on: closeSheet }]); }

// 慣れてきたら通勤を飛ばせる
function skipTarget() {
  if (canDrive() && goWorkOk()) return '車で会社へ';
  if (canDrive() && goHomeOk()) return '車で家へ帰る';
  if (S.rides < 2 || S.visit != null) return null;
  if (scene === 'town' && chSpot()) return 'オフィス街まで飛ばす';
  if (hunting()) return scene === 'town' ? S.t < 17 * 60 ? 'オフィス街まで飛ばす' : null : '家の前まで飛ばす';
  if (scene !== 'town' && (S.worked || isHoliday())) return '家の前まで飛ばす';
  if (scene === 'town' && !isHoliday() && !S.worked && !S.work && S.t < 15 * 60) return '会社まで飛ばす';
  return null;
}
function skipCommute() {
  if (canDrive() && goWorkOk()) return driveWork();
  if (canDrive() && goHomeOk()) return driveHome();
  if (scene === 'town' && (hunting() || S.worked)) { S.t += 35; S.rides++; goScene('city', doorOf(byId('cstation'))); }
  else if (scene === 'town') { S.t += 50; S.rides++; goScene('office', doorOf(byId('elev')), checkIn); } else { S.t += scene === 'office' ? 50 : 40; S.rides++; goScene('town', doorOf(homeB())); }
}

// ---- ビルと会社の案内 ----
const dots = n => '●'.repeat(n) + '○'.repeat(5 - n);
function enterBuilding(b) {
  const opts = [], mine = !hunting() && b.co.includes(myCo());
  if (mine) {
    const why = isHoliday() ? '今日は休み' : S.worked ? '今日の仕事は終わった' : isRemote() ? '今日はリモートの日' : !S.work && S.t >= 16 * 60 ? '今日は休みの連絡をした' : '';
    opts.push({ label: myCo().floor + '階　自分の会社へ', note: why || 'エレベーターで上がる', main: 1, off: !!why, on: () => { S.t += 2; goScene('office', doorOf(byId('elev')), checkIn); } });
  }
  if (hunting()) b.co.forEach(c => { const a = S.hunt.apps[c.id]; if (a && /^iv/.test(a.st)) opts.push({ label: c.floor + '階　' + c.name + 'の面接へ', note: officeHours() ? '受付へ' : '平日9〜18時', main: 1, off: !officeHours(), on: () => visitCompany(c) }); });
  else b.co.filter(c => chIv(c) && !chOnline(c)).forEach(c => opts.unshift({ label: c.floor + '階　' + c.name + 'の' + chName(c) + 'へ', note: chTime() ? S.sta < 8 ? '体力が足りない' : '受付へ' : '平日の仕事のあと 20:30まで', main: 1, off: !chTime() || S.sta < 8, on: () => visitCompany(c) }));
  opts.push({ label: '入居している会社を見る', note: b.co.length + '社', main: opts.length ? 0 : 1, on: () => directory(b) }, { label: '外に出る', on: closeSheet });
  sheet(b.name, '1階のロビー。大きな案内板がある。', opts);
}
function directory(b) {
  if (b.note) return chNote();
  if (b.web) return hunting() ? webList(b.web) : chList(b.web);
  sheet(b.name + '　案内板', '気になる会社をタップすると、くわしく見られます。', b.co.slice().reverse().map(c => ({ label: c.name, note: c.floor + '階\n' + (hunting() ? appState(c) : chOf(c) && chOf(c).st !== 'no' ? chState(c) : CO_TYPES[c.type].name) + (S.likes.includes(c.id) ? ' ★' : ''), on: () => coDetail(c, b) })).concat({ label: 'もどる', main: 1, on: () => enterBuilding(b) }));
}
function coDetail(c, b) {
  const k = CO_TYPES[c.type], like = S.likes.includes(c.id), body = el('div'), cmp = hunting() ? null : chCompare(c);
  const mark = hunting() ? ['選考', appState(c)] : ['転職', chState(c)];
  body.append(listBox([['社員', c.people.toLocaleString('ja-JP') + '人'], ['年収の目安', c.pay + '万円']].concat(standRows(c), [['いそがしさ', dots(c.busy)], ['成長できる', dots(c.grow)], ['安定', dots(c.stable)], mark], hunting() ? [['会社の理解', '●'.repeat(S.hunt.know[c.id] || 0) + '○'.repeat(2 - (S.hunt.know[c.id] || 0))]] : []))); if (cmp) body.prepend(cmp);
  sheet(c.name, k.name + '：' + k.about + '\n\n「' + c.catchy + '」', (hunting() ? huntOptions(c, b) : chOptions(c, b)).concat([{ label: like ? '「気になる」から外す' : '「気になる」に入れる', on: () => { S.likes = like ? S.likes.filter(i => i !== c.id) : S.likes.concat(c.id); coDetail(c, b); } }, { label: 'ことばの説明', note: '商流・工程・給与', on: () => wordBook(c, b) }, { label: b.note ? 'ノートにもどる' : b.web ? '会社の一覧にもどる' : '案内板にもどる', main: hunting() ? 0 : 1, on: () => directory(b) }]), body);
}

function wordBook(c, b) {
  const body = el('div'); WORDS.forEach(([k, t]) => { const p = el('p', 'say'); p.append(el('b', '', k), el('br'), t); body.append(p); });
  sheet('ことばの説明', '', [{ label: 'もどる', main: 1, on: () => coDetail(c, b) }], body);
}

// ---- 会社の中の場所 ----
function useElevator() {
  const busy = S.work && !S.worked, lunch = S.t >= 12 * 60 && S.t < 13 * 60;
  sheet('エレベーター', S.visit != null ? 'まだ面接が終わっていない。帰ってしまう？' : busy && !lunch ? 'まだ仕事が残っている。外の空気を吸いにいく？' : lunch ? 'お昼休み。外で食べる？ 13:00までにもどろう。' : 'おつかれさまでした。', [{ label: '1階へおりる', main: 1, on: () => { S.t += 2; const d = doorOf(officeCo().bld); S.visit = S.leaving = null; goScene('city', d); } }, { label: 'もどる', on: closeSheet }]);
}
function enterHall() {
  const lv = townLv(), rows = BUILDINGS.filter(b => b.lv > 1).sort((a, b) => a.lv - b.lv).map(b => [b.name, b.lv <= lv ? 'できました' : 'レベル' + b.lv + 'で建つ']);
  sheet('みなと町役場', '壁に「町のこれから」が貼ってある。\n' + (lv < TOWN_LEVELS.length ? 'つぎの発展まで、にぎわいあと ' + (TOWN_LEVELS[lv] - S.town) : '町は大きく育ちました'), (hunting() ? [{ label: '模擬面接をする', note: S.visited.mock ? '今日はもうやった' : '話す力アップ\n60分 / 体力-7', main: 1, off: !!S.visited.mock || S.sta < 7, on: mockInterview }] : []).concat(S.elders.length ? { label: '歴代の記録', note: S.elders.length + '人', on: () => album(enterHall) } : [], { label: 'もどる', main: hunting() ? 0 : 1, on: closeSheet }), listBox(rows));
}
const ACTS = { home: () => enterHome(), furn: b => enterFurniture(b), cityhall: enterHall, cstation: enterCityStation, elev: useElevator, desk: () => atSpot('desk'), meet: () => atSpot('meet'), board: () => atSpot('board'), server: () => atSpot('server') };
CITY.filter(b => b.rooms).forEach(b => { ACTS[b.id] = enterBuilding; });
