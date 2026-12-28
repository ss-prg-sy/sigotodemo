// お金の使い道：住まい（家賃・引っこし・ローン）と車
// S.home=住まい / S.loan={left, per} / S.car={kind, col} / S.carAt='home'|'city' / S.owe=払えなかった回数 / S.drank=今日お酒を飲んだ
const HOMES = {
  apart: { b: 'home', name: 'ひだまり荘', type: 'アパート', first: 0, rent: 45000, park: 8000, sta: 0, about: '最初から住んでいる、日当たりのいい一部屋。', good: 'とにかく安い' },
  mansion: { b: 'home2', name: 'メゾンかわせみ', type: 'マンション', first: 300000, rent: 90000, park: 12000, sta: 6, big: 1, about: '川ぞいに近い、広めの部屋。大きな家具も置ける。', good: 'ほどよい広さと値段' },
  house: { b: 'home3', name: '川むこうの一軒家', type: '庭つき一軒家', first: 2400000, rent: 30000, park: 0, sta: 10, big: 1, buy: 1, about: '静かな住宅地の、自分だけの家。駅からは遠いけれど、駐車場つき。', good: 'よく休める・庭しごと・在宅の仕事が楽' },
  tower: { b: 'home4', name: 'タワーかもめ', type: 'タワーマンション', first: 1200000, rent: 260000, park: 35000, sta: 8, big: 1, about: '駅から歩いてすぐ、32階の部屋。毎月のお金は、町でいちばん高い。', good: '窓から町をひとりじめ・駅が近い・住人用ジム' },
};
const LOAN = { first: 400000, per: 110000, n: 20 };       // 一軒家のローン：頭金と、4週ごとの返済
const homeNow = () => HOMES[S.home] || HOMES.apart, homeB = () => byId(homeNow().b);
const hasBig = id => has(id) && !!homeNow().big;           // 広い部屋でだけ使える家具
const CARS = {
  kei: { name: '中古の軽「コロン」', short: '軽', price: 350000, keep: 6000, gas: 400, min: 38, mood: 2, about: '小さくて小回りがきく。はじめての1台に。' },
  family: { name: 'ファミリーカー「ノンビリ」', short: 'ファミリーカー', price: 1100000, keep: 11000, gas: 250, min: 36, mood: 4, seats: 1, about: '燃料代が安く、ドライブに町の友だちをさそえる。' },
  sport: { name: 'スポーツカー「ビュン」', short: 'スポーツカー', price: 2800000, keep: 26000, gas: 900, min: 30, mood: 8, about: '乗るだけで気分が上がる。お金もよく食べる。' },
};
const CAR_COLORS = [['しろ', '#f2f2ee'], ['あか', '#d2452f'], ['あお', '#3f74b8'], ['みどり', '#4d8f63'], ['くろ', '#3a3e4c']];
const man = n => n >= 10000 && n % 1000 === 0 ? (n / 10000).toLocaleString('ja-JP') + '万円' : yen(n);

// ---- 4週ごとの支払い ----
function monthlyCosts() {
  const h = homeNow(), rows = [[h.buy ? '家の税金と手入れ' : '家賃', h.rent]];
  if (S.loan) rows.push(['家のローン（のこり' + S.loan.left + '回）', S.loan.per]);
  if (S.car) { if (h.park) rows.push(['駐車場', h.park]); rows.push(['車の保険と点検', CARS[S.car.kind].keep]); }
  return rows;
}
const monthlySum = () => monthlyCosts().reduce((a, r) => a + r[1], 0);
// 払えたら空、払えなければ知らせの文を返す
function payMonth() {
  const sum = monthlySum();
  if (S.money >= sum) { pay(sum); S.owe = 0; if (S.loan && --S.loan.left <= 0) { S.loan = null; S.log.push('家のローンを払い終えた！'); return '家のローンを払い終えました！ おめでとう。'; } return ''; }
  pay(S.money); S.owe = (S.owe || 0) + 1; addMood(-12); S.log.push('今月の支払いが足りなかった');
  if (S.owe < 2) return 'お金が足りず、あるだけ払いました。もう1回足りないと、' + (S.home === 'apart' && !S.car ? '困ったことになります。' : '暮らしを見直すことになります。');
  S.owe = 0;
  if (S.car) { const c = CARS[S.car.kind], back = Math.round(c.price * 0.5); S.car = null; earn(back); return '2回つづけて足りず、車を手放しました（+' + man(back) + '）。'; }
  if (S.home !== 'apart') { const back = sellBack(); setHome('apart'); earn(back); return '2回つづけて足りず、ひだまり荘にもどりました。' + (back ? '（家を売って +' + man(back) + '）' : ''); }
  return '大家さんが「出世ばらいでいいよ」と待ってくれました。';
}

// ---- 引っこし ----
const sellBack = () => homeNow().buy ? Math.max(0, Math.round(homeNow().first * 0.7) - (S.loan ? S.loan.left * S.loan.per : 0)) : 0;
function homeSigns() { Object.keys(HOMES).forEach(k => { const b = byId(HOMES[k].b); b.sign = k === 'house' ? S.home === 'house' ? 'わが家' : '売り家' : HOMES[k].name; b.verb = S.home === k ? '家に入る' : '見てみる'; }); }
function setHome(k) { if (homeNow().buy) S.loan = null; S.home = k; homeSigns(); if (scene === 'town') refreshTown(); }
const homeRows = k => { const h = HOMES[k]; return [['タイプ', h.type], [h.buy ? '買う値段' : k === 'apart' ? '引っこし代' : 'はじめのお金', h.first ? man(h.first) : 'なし'], [h.buy ? '税金と手入れ（4週ごと）' : '家賃（4週ごと）', man(h.rent)], ['駐車場（4週ごと）', h.park ? man(h.park) : '無料'], ['寝たときの体力', h.sta ? '+' + h.sta : 'ふつう'], ['いいところ', h.good]]; };
function enterEstate() {
  if (hunting()) return sheet('かもめ不動産', '「社会人になったら、またおいで。いい部屋、さがしておくよ」', [{ label: '店を出る', main: 1, on: closeSheet }]);
  sheet('かもめ不動産', '「どんな暮らしが、してみたいですか？」\nいまの4週ごとの支払いは ' + yen(monthlySum()) + '。', Object.keys(HOMES).map(k => ({ label: HOMES[k].type + '\n' + HOMES[k].name, note: S.home === k ? 'いまの家' : 'はじめ ' + (HOMES[k].first ? man(HOMES[k].first) : 'なし') + '\n4週ごと ' + man(HOMES[k].rent), off: S.home === k, on: () => homeDetail(k) })).concat({ label: '店を出る', on: closeSheet }));
}
function homeDetail(k) {
  const h = HOMES[k], back = sellBack(), opts = [], out = homeNow().buy ? '\n\nいまの家は売ることになります（' + (back ? '+' + man(back) : 'ローンと相殺で0円') + '）。' : '';
  if (S.home !== k) {
    opts.push({ label: h.buy ? 'まとめて払って買う' : 'ここに引っこす', note: S.money + back < h.first ? 'お金がたりない' : h.first ? man(h.first) : '無料', main: 1, off: S.money + back < h.first, on: () => moveHome(k, h.first, null) });
    if (h.buy) opts.push({ label: 'ローンで買う', note: S.money < LOAN.first ? '頭金がたりない' : '頭金' + man(LOAN.first) + '\n4週ごと' + man(LOAN.per) + '×' + LOAN.n + '回', off: S.money < LOAN.first, on: () => moveHome(k, LOAN.first, { left: LOAN.n, per: LOAN.per }) });
  }
  sheet(h.name, h.about + out, opts.concat({ label: 'ほかの家を見る', on: enterEstate }), listBox(homeRows(k)));
}
function moveHome(k, cost, loan) {
  const back = sellBack(); if (back) earn(back); pay(cost); setHome(k); S.loan = loan; S.t += 120; addSta(-10); addMood(20); S.log.push(HOMES[k].name + 'に引っこした'); const up = growTown(20); updateHud();
  sheet('引っこしました！', '今日から「' + HOMES[k].name + '」が、あなたの家です。', [{ label: '新しい家へ行ってみよう', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], (() => { const d = el('div'), c = document.createElement('canvas'); drawRoom(c); d.append(c, listBox([['4週ごとの支払い', yen(monthlySum())]])); return d; })());
}
// 住んでいない家の前
function visitHome(k) {
  const h = HOMES[k];
  sheet(h.name, k === 'apart' ? '前に住んでいた部屋。なつかしい。' : h.about + '\n\n住みたくなったら「かもめ不動産」へ。', [{ label: 'もどる', main: 1, on: closeSheet }], k === 'apart' ? null : listBox(homeRows(k)));
}
// 家ごとの楽しみ
function homeFun() {
  const o = [], once = (key, label, note, min, mood, sta, log) => o.push({ label, note: S.visited[key] ? '今日はもうした' : note, off: !!S.visited[key], on: () => { S.visited[key] = 1; S.t += min; addMood(mood); addSta(sta); S.log.push(log); updateHud(); toast(label + '：' + note.split('\n')[0]); enterHome(); } });
  if (S.home === 'house' && !S.rain && skyTint(S.t).dark < 0.5) once('garden', '庭しごとをする', '気分+12\n60分', 60, 12, -4, '庭に花を植えた');
  if (S.home === 'tower') { o.push({ label: '窓から町をながめる', note: skyTint(S.t).dark > 0.4 ? '夜景' : '32階から', on: lookOut }); once('gym', '住人用ジムで体を動かす', '気分+8 体力-6\n40分', 40, 8, -6, 'ジムでひと汗かいた'); }
  return o;
}
let lookout = false;
function lookOut() {
  closeSheet(); if (!S.visited.view) { S.visited.view = 1; addMood(skyTint(S.t).dark > 0.4 ? 12 : 8); S.log.push('タワーの窓から町をながめた'); }
  lookout = overview = true; spin = 0; snapCamera(); updateHud(); updateFoot();
}

// ---- 車 ----
function enterCarShop() {
  if (hunting()) return sheet('みなとモータース', '「免許を取って、社会人になったらおいで！」', [{ label: '店を出る', main: 1, on: closeSheet }]);
  const opts = Object.keys(CARS).map(k => ({ label: CARS[k].name, note: S.car && S.car.kind === k ? 'いまの車' : man(CARS[k].price), off: !!(S.car && S.car.kind === k), on: () => carDetail(k, 0) }));
  if (S.car) opts.push({ label: 'いまの車を売る', note: '+' + man(Math.round(CARS[S.car.kind].price * 0.5)), on: () => sheet('車を売りますか？', CARS[S.car.kind].name + 'を手放します。', [{ label: 'やっぱり乗りつづける', main: 1, on: enterCarShop }, { label: '売る', on: () => { earn(Math.round(CARS[S.car.kind].price * 0.5)); S.car = null; S.log.push('車を手放した'); updateHud(); enterCarShop(); } }]) });
  sheet('みなとモータース', 'ぴかぴかの車がならんでいる。車があれば、電車に乗らずに通勤でき、休みの日はドライブへ行ける。', opts.concat({ label: '店を出る', on: closeSheet }));
}
function carDetail(k, col) {
  const c = CARS[k], old = S.car ? Math.round(CARS[S.car.kind].price * 0.5) : 0, cost = c.price - old, body = el('div'), box = el('div', 'colors');
  CAR_COLORS.forEach(([n, v], i) => { const b = el('button', i === col ? 'on' : '', n); b.style.background = v; b.style.color = i === 0 ? '#33272a' : '#fff'; b.onclick = () => carDetail(k, i); box.append(b); });
  body.append(carPicture(k, CAR_COLORS[col][1]), box, listBox([['値段', yen(c.price)], ['保険と点検（4週ごと）', yen(c.keep)], ['駐車場（4週ごと）', homeNow().park ? yen(homeNow().park) : '無料'], ['会社まで', c.min + '分']]));
  sheet(c.name, c.about, [{ label: 'この車を買う', note: S.money < cost ? 'お金がたりない' : old ? '下取り -' + man(old) + '\n' + yen(cost) : yen(cost), main: 1, off: S.money < cost, on: () => {
    if (cost >= 0) pay(cost); else earn(-cost); S.car = { kind: k, col: CAR_COLORS[col][1] }; S.carAt = 'home'; addMood(18); S.log.push(c.name + 'を買った！'); const up = growTown(15); updateHud();
    sheet('納車です！', '家の前にとめておきました。\n車をタップするか、家の中から乗れます。', [{ label: 'やった！', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], carPicture(k, S.car.col));
  } }, { label: 'ほかの車を見る', on: enterCarShop }], body);
}
function carPicture(k, col) {
  const cvs = document.createElement('canvas'); cvs.width = 720; cvs.height = 260; const c = cvs.getContext('2d'); c.scale(2, 2);
  c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, 360, 130); c.fillStyle = '#b9bfc6'; c.fillRect(0, 96, 360, 34);
  const L = { kei: 112, family: 160, sport: 170 }[k], H = { kei: 46, family: 40, sport: 24 }[k], x = 180 - L / 2, base = 100;
  c.fillStyle = 'rgba(30,36,66,.2)'; c.beginPath(); c.ellipse(180, 108, L * 0.56, 7, 0, 0, 7); c.fill();
  const body = { kei: 26, family: 26, sport: 22 }[k]; c.fillStyle = shade(col, 0.96); c.beginPath(); c.moveTo(x + L * 0.14, base - body); c.lineTo(x + L * (k === 'sport' ? 0.36 : 0.22), base - body - H); c.lineTo(x + L * (k === 'sport' ? 0.66 : 0.76), base - body - H); c.lineTo(x + L * 0.88, base - body); c.closePath(); c.fill();
  c.fillStyle = '#4d6478'; c.beginPath(); c.moveTo(x + L * 0.2, base - body); c.lineTo(x + L * (k === 'sport' ? 0.38 : 0.26), base - body - H + 5); c.lineTo(x + L * (k === 'sport' ? 0.64 : 0.73), base - body - H + 5); c.lineTo(x + L * 0.82, base - body); c.closePath(); c.fill(); c.fillStyle = col; c.fillRect(x + L * 0.5 - 2, base - body - H + 3, 5, H);
  rr(c, x, base - body, L, body + 2, 9, col); rr(c, x + L - 9, base - body + 6, 8, 7, 3, '#fff2c0'); rr(c, x + 1, base - body + 6, 6, 7, 3, '#c9402f');
  [0.22, 0.78].forEach(p => { c.fillStyle = '#2b2d38'; c.beginPath(); c.arc(x + L * p, base + 1, 13, 0, 7); c.fill(); c.fillStyle = '#c9ced6'; c.beginPath(); c.arc(x + L * p, base + 1, 6, 0, 7); c.fill(); });
  return cvs;
}
// とめてある場所（いまの場面に見えるときだけ）
function carSpot() {
  if (!S.car) return null;
  if (scene === 'town' && S.carAt === 'home') return { apart: [0.9, 28.62, 0], mansion: [20, 46.62, 0], house: [29, 45.2, -Math.PI / 2], tower: [0.9, 5.5, 0] }[S.home];
  if (scene === 'city' && S.carAt === 'city') { const b = myCo().bld; return [b.x + 1.5, b.y + b.h + 0.5, 0]; }
  return null;
}
const canDrive = () => !!S.car && !S.drank && !hunting() && S.carAt === (scene === 'town' ? 'home' : 'city');
const goWorkOk = () => scene === 'town' && !isHoliday() && !S.worked && !S.work && S.t < 15 * 60;
const goHomeOk = () => scene !== 'town' && S.visit == null && (S.worked || isHoliday());
function driveWork() {
  const c = CARS[S.car.kind], h = S.t / 60, jam = h > 7 && h < 9 && Math.random() < 0.22; pay(c.gas); addMood(c.mood);
  drive('会社へ', jam ? '道が混んでいて15分よぶんにかかった。音楽を大きめに。' : pick(['信号がぜんぶ青。いい日になりそう。', 'すわって通勤できるって、すばらしい。', '好きな曲を流して、会社へ。']), c.min + (jam ? 15 : 0), () => { S.carAt = 'city'; goScene('office', doorOf(byId('elev')), checkIn); });
}
function driveHome() { const c = CARS[S.car.kind]; pay(c.gas); addMood(c.mood); drive('家へ', pick(['夜の道に、街の明かりが流れていく。', 'ラジオから、なつかしい曲。', '満員電車を思い出して、にっこり。']), c.min, () => { S.carAt = 'home'; goScene('town', doorOf(homeB())); }); }
const TRIPS = [
  { name: '海', min: 180, cost: 0, mood: 24, sta: -6, sky: [150, 205, 235], far: [70, 140, 185], text: '砂浜を歩いて、貝がらをひろった。' },
  { name: '山の展望台', min: 240, cost: 500, mood: 27, sta: -8, sky: [170, 214, 235], far: [96, 140, 104], text: '雲が下に見えた。おにぎりがおいしい。' },
  { name: '温泉', min: 300, cost: 2600, mood: 18, sta: 30, sky: [214, 206, 214], far: [130, 118, 128], text: '露天風呂で、肩まであったまった。' },
];
function carMenu() {
  const c = CARS[S.car.kind], opts = [];
  if (goWorkOk()) opts.push({ label: '車で会社へ行く', note: c.min + '分 / 燃料代' + yen(c.gas), main: 1, off: !canDrive() || S.money < c.gas, on: driveWork });
  if (goHomeOk()) opts.push({ label: '車で家へ帰る', note: S.drank ? 'お酒を飲んだので運転しない' : c.min + '分 / 燃料代' + yen(c.gas), main: 1, off: !canDrive() || S.money < c.gas, on: driveHome });
  if (scene === 'town' && isHoliday()) TRIPS.forEach(t => { const cost = t.cost + c.gas * 2; opts.push({ label: t.name + 'へドライブ', note: S.drank ? 'お酒を飲んだので運転しない' : S.visited.trip ? '今日はもう行った' : S.t > 17 * 60 ? '17時までに出発' : yen(cost) + ' / ' + t.min / 60 + '時間\n気分+' + (t.mood + c.mood) + ' 体力' + (t.sta > 0 ? '+' : '') + t.sta, off: !canDrive() || !!S.visited.trip || S.t > 17 * 60 || S.money < cost, on: () => goTrip(t, cost) }); });
  sheet(c.name, S.drank ? 'お酒を飲んだ日は、運転しない。車は置いて、電車で帰ろう。' : opts.length ? 'どこへ行こう？' : '今日はとめておこう。休みの日は、ドライブに行ける。', opts.concat({ label: 'もどる', main: opts.length ? 0 : 1, on: closeSheet }));
}
function goTrip(t, cost) {
  const c = CARS[S.car.kind], f = c.seats ? pick(npcs.filter(n => !n.p.cat && !n.p.mob)) : null; S.visited.trip = 1; pay(cost);
  drive(t.name + 'へ', f ? f.p.name + 'をさそって出発！' : 'ひとり、気ままに出発。', t.min, () => {
    addMood(t.mood + c.mood); addSta(t.sta); S.log.push(t.name + 'へドライブした'); if (f) S.friends[fkey(f.p)] = (S.friends[fkey(f.p)] || 0) + 1; syncPeople(true); updateHud();
    sheet(t.name + 'に行ってきた', t.text + (f ? '\n' + f.p.name + 'と仲良くなった（仲良し度+1）' : ''), [{ label: 'いい休日だ', main: 1, on: closeSheet }]);
  }, t);
}
// 運転席からのながめ
function drive(title, text, min, then, trip) {
  const cvs = document.createElement('canvas'); cvs.width = 880; cvs.height = 420; const c = cvs.getContext('2d'), t0 = performance.now(), night = skyTint(S.t).dark; let live = true;
  const end = () => { if (!live) return; live = false; S.t = Math.min(S.t + min, 24 * 60 - 2); updateHud(); then(); };
  const mix = (a, b) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * night)).join(',') + ')', sky = trip ? trip.sky : [168, 214, 235], far = trip ? trip.far : [150, 178, 196];
  const paint = now => {
    if (!live) return; const t = (now - t0) / 1000, hz = 84; c.setTransform(2.2, 0, 0, 2.2, 0, 0);
    c.fillStyle = mix(sky, [30, 36, 78]); c.fillRect(0, 0, 400, 191); c.fillStyle = mix(far, [44, 50, 92]);
    if (trip && trip.name === '海') c.fillRect(0, hz - 14, 400, 20); else for (let i = 0; i < 16; i++) { const h = 14 + rnd(i, 5) * 34; if (trip) { c.beginPath(); c.moveTo(i * 28 - 40, hz); c.lineTo(i * 28, hz - h * 1.3); c.lineTo(i * 28 + 40, hz); c.fill(); } else c.fillRect(i * 26 - 4, hz - h, 20, h); }
    c.fillStyle = mix([150, 190, 110], [36, 56, 60]); c.fillRect(0, hz, 400, 110); c.fillStyle = mix([120, 124, 132], [52, 56, 78]); c.beginPath(); c.moveTo(190, hz); c.lineTo(210, hz); c.lineTo(430, 191); c.lineTo(-30, 191); c.fill();
    c.fillStyle = '#f4f1e8'; for (let i = 0; i < 7; i++) { const z = ((i + t * 3.2) % 7) / 7, k = z * z, y = hz + k * 107, w = 1 + k * 11; c.fillRect(200 - w / 2, y, w, 2 + k * 16); }
    for (let i = 0; i < 8; i++) { const z = ((i / 8 + t * 0.42) % 1), k = z * z, s = i % 2 ? 1 : -1, x = 200 + s * (22 + k * 330), y = hz + k * 107, r = 3 + k * 46; c.fillStyle = mix([112, 84, 60], [50, 44, 56]); c.fillRect(x - r * 0.1, y - r, r * 0.2, r); c.fillStyle = mix([88, 150, 84], [38, 66, 66]); c.beginPath(); c.arc(x, y - r * 1.4, r * 0.7, 0, 7); c.fill(); }
    if (S.rain) { c.strokeStyle = 'rgba(230,240,255,.5)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 40; i++) { const x = rnd(i, 1) * 400, y = (rnd(i, 2) * 191 + t * 320) % 191; c.moveTo(x, y); c.lineTo(x - 3, y + 9); } c.stroke(); }
    c.fillStyle = '#2f3444'; c.beginPath(); c.moveTo(0, 191); c.lineTo(0, 160); c.quadraticCurveTo(200, 138, 400, 160); c.lineTo(400, 191); c.fill(); c.fillStyle = S.car.col; c.fillRect(0, 0, 400, 7); c.fillRect(0, 0, 9, 170); c.fillRect(391, 0, 9, 170);
    c.save(); c.translate(120, 182); c.rotate(Math.sin(t * 1.3) * 0.12); c.strokeStyle = '#171a26'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.moveTo(-34, 0); c.lineTo(34, 0); c.stroke(); c.restore();
    if (t > 3.4) return end(); requestAnimationFrame(paint);
  };
  sheet(title, text, [{ label: '着くまで飛ばす', note: (min >= 120 ? min / 60 + '時間' : min + '分'), on: end }], cvs); updateHud(); requestAnimationFrame(paint);
}
Object.assign(ACTS, { home: () => S.home === 'apart' ? enterHome() : visitHome('apart'), estate: enterEstate, carshop: enterCarShop });
['mansion', 'house', 'tower'].forEach(k => { ACTS[HOMES[k].b] = () => S.home === k ? enterHome() : visitHome(k); });
