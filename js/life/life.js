// お金の使い道：住まい（家賃・引っこし・ローン）と車
// S.home=住まい / S.loan={left, per} / S.car={kind, col} / S.carAt='home'|'city' / S.owe=払えなかった回数 / S.drank=今日お酒を飲んだ
const HOMES = {
  apart: { b: 'home', name: 'ひだまり荘', type: 'アパート', first: 0, rent: 45000, park: 8000, slots: 1, sta: 0, about: '最初から住んでいる、日当たりのいい一部屋。', good: 'とにかく安い' },
  mansion: { b: 'home2', name: 'メゾンかわせみ', type: 'マンション', first: 300000, rent: 90000, park: 12000, slots: 1, sta: 6, big: 1, about: '広めの部屋。大きな家具も置ける。', good: 'ほどよい広さと値段' },
  house: { b: 'home3', name: '川むこうの一軒家', type: '庭つき一軒家', first: 2400000, rent: 30000, park: 0, slots: 2, sta: 10, big: 1, buy: 1, about: '静かで落ちつける、自分だけの家。駐車場つき。', good: 'よく休める・庭しごと・在宅の仕事が楽' },
  tower: { b: 'home4', name: 'タワーかもめ', type: 'タワーマンション', first: 1200000, rent: 260000, park: 35000, slots: 2, sta: 8, big: 1, about: '見晴らしのいい、32階の部屋。毎月のお金も、とびきり高い。', good: '窓から町をひとりじめ・住人用ジム' },
  gran: { b: 'mansion', name: 'グランみなと', type: '新しいマンション', first: 600000, rent: 150000, park: 20000, slots: 1, sta: 7, big: 1, fun: 'lounge', like: 'mansion', about: '住人どうしの行き来が多い、にぎやかなマンション。', good: '広い部屋・住人用ラウンジ' },
};
const LOAN = { first: 400000, per: 110000, n: 20, need: 420 }, loanOf = k => { const h = HOMES[k], l = h.loan || LOAN, n = h.near || 1; return { first: Math.round(l.first * n / 1e4) * 1e4, per: Math.round(l.per * n / 1e3) * 1e3, n: l.n, need: Math.round(l.need * n) }; };       // 買う家のローン：頭金と、4週ごとの返済、必要な年収（万円）
// 駅に近いほど高く、遠いほど安い。near = 標準の何倍か。もとからある家は、はじめの場所がちょうど1倍
const staWay = (b, x, y) => { const a = doorOf(byId('station')); return Math.abs(a.x - x - Math.floor(b.w / 2)) + Math.abs(a.y - y - b.h); };
function priceHomes() {
  Object.values(HOMES).forEach(h => {
    const b = byId(h.b), d = staWay(b, b.x, b.y); if (!h.rent0) Object.assign(h, { rent0: h.rent, first0: h.first, way0: b.plotOf ? 35 : staWay(b, b.x0, b.y0) });
    h.near = clamp(1 + (h.way0 - d) * 0.014, 0.6, 1.6); h.way = Math.max(1, Math.round(d / 4.6 * MIN_PER_SEC)); h.rent = Math.round(h.rent0 * h.near / 1e3) * 1e3; h.first = Math.round(h.first0 * h.near / 1e4) * 1e4;
  });
}
const homeKeys = () => Object.keys(HOMES).filter(k => built(byId(HOMES[k].b)));       // いま町に建っていて、住める家（空き地に建てた家は life/move.js で足す）
// 入居の審査：家賃の36か月ぶんの年収がいる（万円）。まとめて払って買う家と、最初の部屋には審査なし
const needPay = k => HOMES[k].buy || k === 'apart' ? 0 : Math.ceil(HOMES[k].rent * 36 / 1e4);
const payNow = () => yearPay(myCo(), S.role, S.sal), canRent = k => payNow() >= needPay(k);
// 年収が上がって、新しく手がとどいた家
function newHomes(was) {
  const now = payNow(), o = homeKeys().filter(k => k !== S.home && was < (needPay(k) || (HOMES[k].buy ? loanOf(k).need : 0)) && now >= (needPay(k) || loanOf(k).need)).map(k => HOMES[k].name + (HOMES[k].buy ? '（ローン）' : ''));
  return o.length ? '\n\n年収が上がって、「' + o.slice(0, 3).join('」「') + '」' + (o.length > 3 ? 'など' + o.length + 'けん' : '') + 'の審査に通るようになりました。引っこしは、なぎさねこ不動産へ。' : '';
}
const homeNow = () => HOMES[S.home] || HOMES.apart, homeB = () => byId(homeNow().b);
const hasBig = id => has(id) && !!homeNow().big;           // 広い部屋でだけ使える家具
const CARS = {
  kei: { name: '中古の軽「コロン」', short: '軽', price: 350000, keep: 6000, gas: 400, min: 38, mood: 2, about: '小さくて小回りがきく。はじめての1台に。' },
  family: { name: 'ファミリーカー「ノンビリ」', short: 'ファミリーカー', price: 1100000, keep: 11000, gas: 250, min: 36, mood: 4, seats: 1, about: '燃料代が安く、ドライブに町の友だちをさそえる。' },
  ev: { name: '電気自動車「シズカ」', short: '電気自動車', price: 4600000, keep: 18000, gas: 120, min: 34, mood: 6, seats: 1, about: '音がとても静か。燃料代がほとんどかからず、友だちもさそえる。' },
  camper: { name: 'キャンピングカー「ネドコ」', short: 'キャンピングカー', price: 7800000, keep: 34000, gas: 700, min: 42, mood: 12, seats: 1, about: 'うしろにベッドと小さな台所。通勤には大きいけれど、休みの日の楽しさは町いちばん。' },
  sport: { name: 'スポーツカー「ビュン」', short: 'スポーツカー', price: 2800000, keep: 26000, gas: 900, min: 30, mood: 8, about: '乗るだけで気分が上がる。お金もよく食べる。' },
};
const CAR_COLORS = [['しろ', '#f2f2ee'], ['あか', '#d2452f'], ['あお', '#3f74b8'], ['みどり', '#4d8f63'], ['くろ', '#3a3e4c']];
const man = n => n >= 1e8 ? bigYen(n) : n >= 10000 && n % 1000 === 0 ? (n / 10000).toLocaleString('ja-JP') + '万円' : yen(n);

// ---- 4週ごとの支払い ----
function monthlyCosts() {
  const h = homeNow(), rows = [[h.buy ? '家の税金と手入れ' : '家賃', h.rent]];
  if (S.loan) rows.push(['家のローン（のこり' + S.loan.left + '回）', S.loan.per]);
  const cars = allCars(); if (cars.length) { if (h.park) rows.push(['家の駐車場', h.park * Math.min(cars.length, h.slots)]); rows.push(['車の保険と点検' + (cars.length > 1 ? '（' + cars.length + '台）' : ''), cars.reduce((a, c) => a + CARS[c.kind].keep, 0)]); }
  if (S.parks) rows.push(['月極駐車場（' + S.parks + '台）', S.parks * PARK_FEE]); if (S.garage) rows.push(['ガレージの手入れ', GARAGE.keep]);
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
  if (S.car) { const c = allCars().sort((a, b) => carBack(b) - carBack(a))[0], back = carBack(c); dropCar(c); S.parks = Math.max(0, Math.min(S.parks, allCars().length - carSlots() + S.parks)); earn(back); return '2回つづけて足りず、' + carName(c) + 'を手放しました（+' + man(back) + '）。'; }
  if (S.home !== 'apart') { const back = sellBack(); setHome('apart'); fitCars(); earn(back); return '2回つづけて足りず、ひだまり荘にもどりました。' + (back ? '（家を売って +' + man(back) + '）' : ''); }
  return '大家さんが「出世ばらいでいいよ」と待ってくれました。';
}

// ---- 引っこし ----
const sellBack = () => homeNow().buy ? Math.max(0, Math.round(homeNow().first * 0.7) - (S.loan ? S.loan.left * S.loan.per : 0)) : 0;
function homeSigns() { Object.keys(HOMES).forEach(k => { const b = byId(HOMES[k].b); b.sign = k === 'house' ? S.home === 'house' ? 'わが家' : '売り家' : HOMES[k].name; b.verb = S.home === k ? '家に入る' : '見てみる'; }); }
function setHome(k) { if (homeNow().buy) S.loan = null; S.home = k; homeSigns(); if (scene === 'town') refreshTown(); }
const homeRows = k => { const h = HOMES[k]; return [['タイプ', h.type], ['駅から', '歩いて約' + h.way + '分' + (h.near > 1.04 ? '\n近いぶん、高め' : h.near < 0.96 ? '\n遠いぶん、安め' : '')], [h.buy ? '買う値段' : k === 'apart' ? '引っこし代' : 'はじめのお金', h.first ? man(h.first) : 'なし'], [h.buy ? '税金と手入れ（4週ごと）' : '家賃（4週ごと）', man(h.rent)], ['駐車場（1台・4週ごと）', (h.park ? man(h.park) : '無料') + '\n' + h.slots + '台まで'], [h.buy ? 'ローンに必要な年収' : '審査に必要な年収', (h.buy ? loanOf(k).need : needPay(k)) ? (h.buy ? loanOf(k).need : needPay(k)) + '万円〜' : 'なし'], ['寝たときの体力', h.sta ? '+' + h.sta : 'ふつう'], ['いいところ', h.good]]; };
function enterEstate() {
  if (hunting()) return sheet('なぎさねこ不動産', '「社会人になったら、またおいで。いい部屋、さがしておくよ」', [Object.assign(outRow(), { main: 1 })]);
  const row = k => ({ label: HOMES[k].type + '\n' + HOMES[k].name, note: S.home === k ? 'いまの家' : 'はじめ ' + (HOMES[k].first ? man(HOMES[k].first) : 'なし') + '\n4週ごと ' + man(HOMES[k].rent) + '\n駅から約' + HOMES[k].way + '分' + (canRent(k) ? '' : '\n年収' + needPay(k) + '万円から'), off: S.home === k, on: () => homeDetail(k) }), l = homeKeys(), by = (a, b) => HOMES[a].first - HOMES[b].first;
  sheet('なぎさねこ不動産', '「どんな暮らしが、してみたいですか？」\nいまの4週ごとの支払いは ' + yen(monthlySum()) + '。\nあなたの年収は ' + payNow() + '万円。', [{ head: '借りる' }, ...l.filter(k => !HOMES[k].buy).sort(by).map(row), { head: '買う' }, ...l.filter(k => HOMES[k].buy).sort(by).map(row)].concat({ label: '店を出る', on: closeSheet }));
}
function homeDetail(k) {
  const h = HOMES[k], LOAN = loanOf(k), back = sellBack(), opts = [], out = homeNow().buy ? '\n\nいまの家は売ることになります（' + (back ? '+' + man(back) : 'ローンと相殺で0円') + '）。' : '', move = k.startsWith('y-') && S.home !== k ? '\nいまの住人は、ひだまり荘に移ってくれます。' : '';
  if (S.home !== k) {
    opts.push({ label: h.buy ? 'まとめて払って買う' : 'ここに引っこす', note: !canRent(k) ? '年収' + needPay(k) + '万円から\n（いま' + payNow() + '万円）' : S.money + back < h.first ? 'お金がたりない' : h.first ? man(h.first) : '無料', main: 1, off: !canRent(k) || S.money + back < h.first, on: () => sure(h.name + 'に' + (h.buy ? '決める？' : '引っこす？'), 'はじめに払うお金：' + (h.first ? man(h.first) : 'なし') + '\n4週ごとの家賃など：' + man(h.rent) + out, h.buy ? '買う' : '引っこす', () => moveHome(k, h.first, null)) });
    if (h.buy) opts.push({ label: 'ローンで買う', note: payNow() < LOAN.need ? '年収' + LOAN.need + '万円から\n（いま' + payNow() + '万円）' : S.money < LOAN.first ? '頭金がたりない' : '頭金' + man(LOAN.first) + '\n4週ごと' + man(LOAN.per) + '×' + LOAN.n + '回', off: payNow() < LOAN.need || S.money < LOAN.first, on: () => sure('ローンで買う？', '頭金 ' + man(LOAN.first) + 'を払い、4週ごとに' + man(LOAN.per) + 'を' + LOAN.n + '回返します。' + out, 'ローンで買う', () => moveHome(k, LOAN.first, { left: LOAN.n, per: LOAN.per })) });
  }
  sheet(h.name, h.about + move + out, opts.concat({ label: 'ほかの家を見る', on: enterEstate }), listBox(homeRows(k)));
}
function moveHome(k, cost, loan) {
  const back = sellBack(); if (back) earn(back); pay(cost); setHome(k); fitCars(); S.loan = loan; S.t += 120; addSta(-10); addMood(20); S.log.push(HOMES[k].name + 'に引っこした'); remember('「' + HOMES[k].name + '」に引っこした', 'life'); const up = growTown(20); updateHud();
  sheet('引っこしました！', '今日から「' + HOMES[k].name + '」が、あなたの家です。', [{ label: '新しい家へ行ってみよう', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], (() => { const d = el('div'), c = document.createElement('canvas'); drawRoom(c); d.append(c, listBox([['4週ごとの支払い', yen(monthlySum())]])); return d; })());
}
// 住んでいない家の前
function visitHome(k) {
  const h = HOMES[k];
  sheet(h.name, k === 'apart' ? '前に住んでいた部屋。なつかしい。' : h.about + '\n\n住みたくなったら「なぎさねこ不動産」へ。', [{ label: 'もどる', main: 1, on: closeSheet }], k === 'apart' ? null : listBox(homeRows(k)));
}
// 家ごとの楽しみ：[題, 説明, 分, 気分, 体力, 日記]
const HOME_FUN = {
  lounge: ['住人用ラウンジで本を読む', '気分+8 体力+3\n40分', 40, 8, 3, 'ラウンジで本を読んだ'], nap: ['ハンモックでひるねする', '気分+6 体力+10\n45分', 45, 6, 10, 'ハンモックでひるねした'],
  tea: ['縁側でお茶を飲む', '気分+10 体力+4\n30分', 30, 10, 4, '縁側でお茶を飲んだ'], art: ['アトリエで絵をかく', '気分+15 体力-5\n90分', 90, 15, -5, 'アトリエで絵をかいた'],
};
function homeFun() {
  const o = [], once = (key, label, note, min, mood, sta, log) => o.push({ label, note: S.visited[key] ? '今日はもうした' : note, off: !!S.visited[key], on: () => { S.visited[key] = 1; S.t += min; addMood(mood); addSta(sta); S.log.push(log); updateHud(); toast(label + '：' + note.split('\n')[0]); enterHome(); } });
  const fun = homeNow().fun; if (HOME_FUN[fun]) once(fun, ...HOME_FUN[fun]);
  if ((S.home === 'house' || fun === 'garden') && !S.rain && skyTint(S.t).dark < 0.5) once('garden', '庭しごとをする', '気分+12\n60分', 60, 12, -4, '庭に花を植えた');
  if (S.home === 'tower') { o.push({ label: '窓から町をながめる', note: skyTint(S.t).dark > 0.4 ? '夜景' : '32階から', on: lookOut }); once('gym', '住人用ジムで体を動かす', '気分+8 体力-6\n40分', 40, 8, -6, 'ジムでひと汗かいた'); }
  return o;
}
let lookout = false;
function lookOut() {
  closeSheet(); if (!S.visited.view) { S.visited.view = 1; addMood(skyTint(S.t).dark > 0.4 ? 12 : 8); S.log.push('タワーの窓から町をながめた'); }
  lookout = overview = true; spin = 0; snapCamera(); updateHud(); updateFoot();
}

// ---- 車 ----
// S.car=いま乗る1台 / S.cars=ほかに持っている車 / S.parks=借りている月極駐車場の台数 / S.garage=大きなガレージを持っているか
const PARK_FEE = 12000, PARK_MAX = 4, GARAGE = { price: 8000000, n: 6, keep: 15000 };
const allCars = () => (S.car ? [S.car] : []).concat(S.cars), homeSlots = () => homeNow().slots, carSlots = () => homeSlots() + S.parks + (S.garage ? GARAGE.n : 0);
const carBack = c => Math.round(CARS[c.kind].price * 0.5), colName = v => (CAR_COLORS.find(c => c[1] === v) || ['']) [0], carName = c => CARS[c.kind].short + '（' + colName(c.col) + '）';
// 引っこしなどで、とめる場所が足りなくなったら、その分だけ月極駐車場を借りる
function fitCars() { S.parks = Math.max(S.parks, S.parks + allCars().length - carSlots()); }
function dropCar(c) { if (S.car === c) { S.car = S.cars.shift() || null; S.carAt = 'home'; } else S.cars = S.cars.filter(x => x !== c); }
const garageRows = () => [['持っている車', allCars().length + '台 / とめられるのは ' + carSlots() + '台'], ['家の駐車場', homeSlots() + '台'], ...(S.parks ? [['月極駐車場', S.parks + '台']] : []), ...(S.garage ? [['大きなガレージ', GARAGE.n + '台']] : [])];
function enterCarShop() {
  if (hunting()) return sheet('みなとモータース', '「免許を取って、社会人になったらおいで！」', [Object.assign(outRow(), { main: 1 })]);
  const opts = Object.keys(CARS).map(k => { const n = allCars().filter(c => c.kind === k).length; return { label: CARS[k].name, note: man(CARS[k].price) + (n ? '\n' + n + '台持っている' : ''), on: () => carDetail(k, 0) }; });
  opts.push({ label: '駐車場をふやす', note: carSlots() + '台までとめられる', on: parkHome }); if (S.car) opts.push({ label: '車を売る', note: allCars().length + '台', on: sellList });
  sheet('みなとモータース', 'ぴかぴかの車がならんでいる。車があれば、電車に乗らずに通勤でき、休みの日はドライブへ行ける。', opts.concat(outRow()), S.car ? listBox(garageRows().slice(0, 1)) : null);
}
function sellList() {
  sheet('車を売る', S.carAt === 'home' ? 'どの車を手放す？' : 'いま乗っている車は、会社の近くにあります。乗って帰ってから売れます。', allCars().map(c => ({ label: carName(c), note: '+' + man(carBack(c)), off: c === S.car && S.carAt !== 'home', on: () => sure(carName(c) + 'を売る？', '手放すと、もどせません。' + man(carBack(c)) + 'になります。', '売る', () => { earn(carBack(c)); dropCar(c); S.log.push(carName(c) + 'を手放した'); toast(carName(c) + 'を手放した'); updateHud(); enterCarShop(); }) })).concat({ label: '店にもどる', on: enterCarShop }));
}
// 駐車場：4週ごとに借りる月極と、いちど建てればずっと使えるガレージ
function parkHome() {
  const used = Math.max(0, allCars().length - homeSlots() - (S.garage ? GARAGE.n : 0));
  sheet('駐車場をふやす', 'とめる場所をふやすと、その分だけ車を持てます。', [
    { label: '月極駐車場を借りる（1台）', note: S.parks >= PARK_MAX ? PARK_MAX + '台まで' : '4週ごと +' + yen(PARK_FEE), main: 1, off: S.parks >= PARK_MAX, on: () => { S.parks++; toast('月極駐車場を1台ぶん借りた'); parkHome(); } },
    { label: '月極駐車場を返す（1台）', note: !S.parks ? '借りていない' : S.parks <= used ? '車がとまっている' : '4週ごと -' + yen(PARK_FEE), off: S.parks <= used, on: () => { S.parks--; toast('月極駐車場を1台ぶん返した'); parkHome(); } },
    { label: '大きなガレージを建てる', note: S.garage ? 'もう持っている' : man(GARAGE.price) + '・' + GARAGE.n + '台ぶん\n手入れ 4週ごと ' + yen(GARAGE.keep), off: !!S.garage || S.money < GARAGE.price, on: () => sure('ガレージを建てる？', GARAGE.n + '台とめられる、シャッターつきのガレージです。\n' + man(GARAGE.price) + 'を払います。引っこしても使えます。', '建てる', () => { pay(GARAGE.price); S.garage = 1; addMood(15); S.log.push('大きなガレージを建てた'); remember('大きなガレージを建てた', 'life'); updateHud(); parkHome(); }) },
    { label: '店にもどる', on: enterCarShop }], listBox(garageRows()));
}
function carDetail(k, col) {
  const c = CARS[k], old = S.car, back = old ? carBack(old) : 0, cost = c.price - back, room = allCars().length < carSlots(), away = old && S.carAt !== 'home', body = el('div'), box = el('div', 'colors');
  CAR_COLORS.forEach(([n, v], i) => { const b = el('button', i === col ? 'on' : '', n); b.style.background = v; b.style.color = i === 0 ? '#33272a' : '#fff'; b.onclick = () => carDetail(k, i); box.append(b); });
  body.append(carPicture(k, CAR_COLORS[col][1]), box, listBox([['値段', yen(c.price)], ['保険と点検（4週ごと）', yen(c.keep)], ['会社まで', c.min + '分'], ['とめる場所', room ? 'あと' + (carSlots() - allCars().length) + '台' : 'いっぱい（' + carSlots() + '台）']]));
  const buy = (swap, pr) => sure('この車を買う？', c.name + '（' + CAR_COLORS[col][0] + '）\n' + (pr >= 0 ? '払うお金 ' : 'もどるお金 ') + yen(Math.abs(pr)) + (swap ? '（' + carName(old) + 'は下取り）' : ''), '買う', () => {
    const car = { kind: k, col: CAR_COLORS[col][1] }; if (pr >= 0) pay(pr); else earn(-pr);
    if (!old || swap) { S.car = car; S.carAt = 'home'; } else if (away) S.cars.push(car); else { S.cars.push(old); S.car = car; }
    addMood(18); S.log.push(c.name + 'を買った！'); remember(c.name + 'を買った', 'life'); const up = growTown(15); updateHud();
    sheet('納車です！', S.car === car ? '家の前にとめておきました。\n車をタップするか、家の中から乗れます。' : '家のほうにとめておきました。いまの車で帰ったら、乗りかえられます。', [{ label: 'やった！', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], carPicture(k, car.col));
  });
  const opts = [{ label: old ? 'この車を買いたす' : 'この車を買う', note: !room ? 'とめる場所がない' : S.money < c.price ? 'お金がたりない' : yen(c.price), main: room ? 1 : 0, off: !room || S.money < c.price, on: () => buy(false, c.price) }];
  if (!room) opts.push({ label: '駐車場をふやす', main: 1, on: parkHome });
  if (old) opts.push({ label: 'いまの車と取りかえる', note: away ? '車で家に帰ってから' : S.money < cost ? 'お金がたりない' : '下取り -' + man(back) + '\n' + yen(cost), off: !!away || S.money < cost, on: () => buy(true, cost) });
  sheet(c.name, c.about, opts.concat({ label: 'ほかの車を見る', on: enterCarShop }), body);
}
// ガレージ：持っている車をならべて見て、今日乗る車をえらぶ
function garageHome() {
  const list = allCars(), body = el('div'); body.append(garagePicture(list), listBox(garageRows()));
  sheet('ガレージ', '今日は、どの車に乗る？', list.map((c, i) => ({ label: carName(c), note: i ? '会社まで' + CARS[c.kind].min + '分 気分+' + CARS[c.kind].mood : 'いま乗る車', off: !i, on: () => { S.cars = S.cars.filter(x => x !== c).concat(S.car); S.car = c; toast(carName(c) + 'に乗ることにした'); carMenu(); } })).concat({ label: '車のところへもどる', on: carMenu }), body);
}
// とめてある場所（いまの場面に見えるときだけ）
function carSpot() {
  if (!S.car || shopIn) return null;
  if (scene === 'town' && S.carAt === 'home') { const b = homeB(); if (S.home === 'house' && b.x === b.x0 && b.y === b.y0) return [b.x + 5, b.y + 2.2, -Math.PI / 2]; const z = b.y + b.h + (b.w < 4 && !buildingAt(b.x, b.y + b.h + 1) ? 1.4 : 0.62), busy = x => [x - 0.8, x + 0.8].some(v => buildingAt(Math.floor(v), Math.floor(z))), x = [b.x + 0.9, b.x + b.w - 0.9].find(v => !busy(v)); return [x || b.x + 0.9, z, 0]; }       // 家の前。建物が引っこしても、ついていく
  if (S.carAt === 'city' && scene === zoneOf(myCo().bld)) { const b = myCo().bld; return [b.x + 1.5, b.y + b.h + 0.5, 0]; }
  return null;
}
const canDrive = () => !!S.car && !S.drank && !hunting() && S.carAt === (scene === 'town' ? 'home' : 'city');
const goWorkOk = () => scene === 'town' && !isHoliday() && !S.worked && !S.work && S.t < 15 * 60;
const goHomeOk = () => scene !== 'town' && S.visit == null && (S.worked || isHoliday() || bossFree());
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
  if (S.carAt === 'home' && scene === 'town' && S.cars.length) opts.push({ label: 'ほかの車に乗りかえる', note: 'ガレージ・' + allCars().length + '台', on: garageHome });
  sheet(c.name, S.drank ? 'お酒を飲んだ日は、運転しない。車は置いて、電車で帰ろう。' : opts.length ? 'どこへ行こう？' : '今日はとめておこう。休みの日は、ドライブに行ける。', opts.concat({ label: 'もどる', main: opts.length ? 0 : 1, on: closeSheet }));
}
function goTrip(t, cost) {
  const c = CARS[S.car.kind], f = c.seats ? pick(npcs.filter(n => !n.p.cat && !n.p.mob)) : null; S.visited.trip = 1; pay(cost);
  drive(t.name + 'へ', f ? f.p.name + 'をさそって出発！' : 'ひとり、気ままに出発。', t.min, () => {
    addMood(t.mood + c.mood); addSta(t.sta); S.log.push(t.name + 'へドライブした'); if (f) S.friends[fkey(f.p)] = (S.friends[fkey(f.p)] || 0) + 1; syncPeople(true); updateHud();
    sheet(t.name + 'に行ってきた', t.text + (f ? '\n' + f.p.name + 'と仲良くなった（仲良し度+1）' : ''), [{ label: 'いい休日だ', main: 1, on: closeSheet }]);
  }, t);
}
// 走っている車を、うしろから見る
function drive(title, text, min, then, trip) {
  travel(title, text, min >= 120 ? min / 60 + '時間' : min + '分', 3.8, carShot(trip), () => { S.t = Math.min(S.t + min, 24 * 60 - 2); updateHud(); then(); });
}
Object.assign(ACTS, { home: () => S.home === 'apart' ? enterHome() : visitHome('apart'), estate: enterEstate, carshop: enterCarShop });
['mansion', 'house', 'tower', 'gran'].forEach(k => { ACTS[HOMES[k].b] = () => S.home === k ? enterHome() : visitHome(k); });
