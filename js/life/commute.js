// 場面の移動：電車、ビルの案内板、エレベーター
const SIZE = { town: [TOWN_W, TOWN_H], city: [CITY_W, CITY_H], office: [24, 16] };
OFFICE = FLOORS[2].at;
function setScene(id) { scene = id; if (id === 'office') useFloor(); shapeTown(); [MAP_W, MAP_H] = SIZE[id]; npcs = []; rebuildSolid(); buildArt(); if (id !== 'office') resetCars(); }
// 暗転してから場面を入れかえる
function goScene(id, tile, then) {
  closeSheet(); sheetOpen = true; $('fade').classList.add('on');
  setTimeout(() => {
    setScene(id); putMe(id === 'office' ? doorOf(byId('elev')) : tile); syncPeople(true); snapCamera(); updateHud(); updateFoot();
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
  travel(toCity ? 'オフィス街ゆき' : 'みなと駅ゆき', trainEvent(toCity), RIDE_MIN + '分', 3.8, trainShot(toCity), () => { S.t += RIDE_MIN; S.rides++; goScene(toCity ? 'city' : 'town', doorOf(byId(toCity ? 'cstation' : 'station'))); });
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
// 押しまちがえても大丈夫なように、飛ぶ前にたずねる
function askSkip() {
  const name = skipTarget(); if (!name) return;
  if (canDrive() && (goWorkOk() || goHomeOk())) { const k = CARS[S.car.kind]; return sure(goWorkOk() ? '車で会社へ行く？' : '車で家へ帰る？', '約' + k.min + '分 / 燃料代 ' + yen(k.gas), '出発する', () => { closeSheet(); skipCommute(); }); }
  const min = scene === 'town' ? hunting() || S.worked ? 35 : 50 : scene === 'office' ? 50 : 40, to = name.replace('まで飛ばす', '');
  sure(to + 'まで飛ぶ？', 'いま ' + clockText(S.t) + ' → ' + clockText(S.t + min) + 'ごろに着きます（' + min + '分）。', to + 'へ飛ぶ', () => { closeSheet(); skipCommute(); });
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
  if (b.note) return hunting() ? huntNote() : chNote();
  if (b.web) return hunting() ? webList(b.web) : chList(b.web);
  sheet(b.name + '　案内板', '気になる会社をタップすると、くわしく見られます。', b.co.slice().reverse().map(c => ({ label: c.name, note: c.floor + '階\n' + (hunting() ? appState(c) : chOf(c) && chOf(c).st !== 'no' ? chState(c) : CO_TYPES[c.type].name) + (S.likes.includes(c.id) ? ' ★' : ''), on: () => coDetail(c, b) })).concat({ label: 'もどる', main: 1, on: () => enterBuilding(b) })); setFree();
}
function coDetail(c, b) {
  const k = CO_TYPES[c.type], like = S.likes.includes(c.id), body = el('div'), cmp = hunting() ? null : chCompare(c);
  const mark = hunting() ? ['選考', appState(c)] : ['転職', chState(c)];
  body.append(listBox([['社員', c.people.toLocaleString('ja-JP') + '人'], ['平均年収', c.pay + '万円']].concat(hunting() ? [['1年目の年収', firstPay(c) + '万円']] : []).concat(standRows(c), [['いそがしさ', dots(c.busy)], ['成長できる', dots(c.grow)], ['安定', dots(c.stable)], mark], hunting() ? [['会社の理解', '●'.repeat(S.hunt.know[c.id] || 0) + '○'.repeat(2 - (S.hunt.know[c.id] || 0))]] : []))); if (cmp) body.prepend(cmp);
  sheet(c.name, k.name + '：' + k.about + '\n\n「' + c.catchy + '」', (hunting() ? huntOptions(c, b) : chOptions(c, b)).concat([{ label: like ? '気になる\n（登録ずみ）' : '気になる', on: () => { S.likes = like ? S.likes.filter(i => i !== c.id) : S.likes.concat(c.id); coDetail(c, b); } }, { label: 'ことばの説明', note: '商流・工程・給与', on: () => wordBook(c, b) }, { label: b.note ? 'ノートへ' : b.web ? '一覧へ' : '案内板へ', main: hunting() ? 0 : 1, on: () => directory(b) }]), body);
  $('sheet').classList.add('co'); $('sheet').insertBefore($('sheet').querySelector('.opts'), body); setFree(b.note ? hunting() ? '就活ノート' : '転職ノート' : b.web ? '会社の一覧' : '案内板', () => directory(b));       // 表が長いので、ボタンを先に見せる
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
  const lv = townLv(), rows = BUILDINGS.filter(b => b.lv > lv).sort((a, b) => a.lv - b.lv).map(b => [b.name, 'レベル' + b.lv + 'で建つ']), o = [], info = [['町のレベル', lv + '（つぎまで あと' + townNext() + '）'], ['人口', people4().toLocaleString('ja-JP') + '人']];
  if (gaveTitle()) info.push(['あなたの呼ばれ方', gaveTitle()]);
  if (hunting()) o.push({ label: '模擬面接をする', note: S.visited.mock ? '今日はもうやった' : '話す力アップ\n60分 / 体力-7', main: 1, off: !!S.visited.mock || S.sta < 7, on: mockInterview });
  if (canGive()) o.push({ label: '建物を大きくする', note: Object.keys(S.build).length ? '工事中 ' + Object.keys(S.build).length + 'けん' : '好きな建物に、お金を出す', main: 1, on: growList });
  if (S.elders.length) o.push({ label: '歴代の記録', note: S.elders.length + '人', on: () => album(enterHall) });
  sheet('みなと町役場', '壁に「町のこれから」が貼ってある。\n' + (rows.length ? '町がにぎわうと、空き地に新しい建物ができます。' + (lv >= TOWN_LEVELS.length ? 'いまある建物も、レベルが上がるたびに大きくなります。' : '') : 'これからは、レベルが上がるたびに、いまある建物が大きくなります。よく行く場所ほど、早く育ちます。'), o.concat({ label: 'もどる', main: o.some(x => x.main) ? 0 : 1, on: closeSheet }), listBox(info.concat(rows)));
}
const ACTS = { home: () => enterHome(), furn: b => enterFurniture(b), cityhall: enterHall, cstation: enterCityStation, elev: useElevator, desk: () => atSpot('desk'), meet: () => atSpot('meet'), board: () => atSpot('board'), server: () => atSpot('server') };
CITY.filter(b => b.rooms).forEach(b => { ACTS[b.id] = enterBuilding; });
byId('cown').co = []; ACTS.cown = b => b.co.length ? enterBuilding(b) : toast('自社ビルを建てています。できあがりまで、あと' + Math.max(1, S.biz.site.d - S.day) + '日');
