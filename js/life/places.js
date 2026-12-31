// お店・家・住人との会話
const SHOPS = {
  super: { lead: '夕飯の材料がそろう、町のスーパー。', items: [
    { label: '夕飯の材料を買う', price: 800, note: '夜の体力回復アップ', town: 8, off: () => S.food > 0, offNote: 'もう買ってある', do: () => { S.food = 1; S.log.push('スーパーで夕飯の材料を買った'); } },
    { label: 'ごほうびプリン', price: 300, note: '気分+6', town: 3, once: 1, do: () => { addMood(6); S.log.push('プリンを食べた'); } }] },
  cafe: { lead: 'コーヒーのいい香り。窓から公園が見える。', items: [
    { label: 'ブレンドコーヒー', price: 500, note: '体力+6 気分+6', min: 15, town: 6, once: 1, do: () => { addSta(6); addMood(6); S.log.push('喫茶店でひと息ついた'); } },
    { label: 'ナポリタン', price: 950, note: '体力+14 気分+8', min: 30, town: 9, once: 1, do: () => { addSta(14); addMood(8); S.log.push('ナポリタンを食べた'); } }] },
  sento: { lead: '富士山の絵が見える、大きなお風呂。', items: [
    { label: 'ゆっくりつかる', price: 500, note: '体力+20 気分+12', min: 45, town: 8, once: 1, do: () => { addSta(20); addMood(12); S.log.push('銭湯であたたまった'); } }] },
  book: { lead: '紙のにおい。技術書の棚もある。', items: [
    { label: '技術書を買って読む', price: 1800, note: '経験 +20くらい', min: 30, town: 10, once: 1, do: () => { addExp(20); S.log.push('技術書を読んだ'); } },
    { label: 'まんがを買う', price: 600, note: '気分+10', min: 10, town: 6, once: 1, do: () => { addMood(10); S.log.push('まんがで笑った'); } }] },
  izakaya: { lead: '赤ちょうちんの下、にぎやかな声。', items: [
    { label: '焼き鳥ていしょく', price: 1800, note: '体力+15 気分+22', min: 60, town: 14, once: 1, do: () => { addSta(15); addMood(22); S.log.push('居酒屋で焼き鳥を食べた'); } }] },
  bakery: { lead: '焼きたての、いいにおい。', items: [
    { label: 'つぶあんパン', price: 220, note: '体力+7 気分+3', town: 4, once: 1, do: () => { addSta(7); addMood(3); S.log.push('焼きたてのあんパンを食べた'); } },
    { label: 'サンドイッチの箱', price: 700, note: '体力+14', min: 10, town: 7, once: 1, do: () => { addSta(14); S.log.push('サンドイッチを食べた'); } }] },
  flower: { lead: '色とりどりの花が、店先まであふれている。', items: [
    { label: '小さな花束を買う', price: 900, note: '気分+14', town: 9, once: 1, do: () => { addMood(14); S.log.push('部屋にかざる花を買った'); } }] },
  shrine: { lead: '木かげがすずしい。鈴の音がする。', items: [
    { label: 'お参りして、おみくじを引く', price: 100, note: '運だめし', min: 10, town: 4, once: 1, do: () => { const r = pick([['大吉', 22], ['吉', 12], ['小吉', 8], ['末吉', 4], ['凶', -3]]); addMood(r[1]); S.log.push('おみくじは「' + r[0] + '」だった'); return 'おみくじは「' + r[0] + '」！ 気分' + (r[1] > 0 ? '+' : '') + r[1]; } }] },
  library: { lead: '静かな図書館。窓の外に川が見える。', items: [
    { label: '勉強していく', price: 0, note: '経験 +14くらい 体力-6', min: 60, town: 5, once: 1, do: () => { addExp(14); addSta(-6); S.log.push('図書館で勉強した'); } },
    { label: '町の写真集をながめる', price: 0, note: '気分+7', min: 30, town: 4, once: 1, do: () => { addMood(7); S.log.push('昔の町の写真を見た'); } }] },
  game: { lead: 'ピコピコと、にぎやかな音。', items: [
    { label: 'シューティングで遊ぶ', price: 300, note: '気分+12', min: 20, town: 5, once: 1, do: () => { addMood(12); S.log.push('ゲームセンターで熱くなった'); } },
    { label: 'クレーンゲーム', price: 1000, note: '気分+8〜25', min: 20, town: 9, once: 1, do: () => { const ok = Math.random() < 0.45; addMood(ok ? 25 : 8); S.log.push(ok ? 'クレーンゲームでぬいぐるみが取れた！' : 'クレーンゲームは、あと少しだった'); return ok ? '取れた！ 気分+25' : 'あと少し！ 気分+8'; } }] },
  tower: { lead: '町でいちばん高い場所。', items: [
    { label: '展望台にのぼる', price: 600, note: '気分+20', min: 30, town: 10, once: 1, do: () => { addMood(20); S.log.push('タワーから町をながめた'); } }] },
  cinema: { lead: 'ポップコーンのにおいがする。', items: [
    { label: '新作の映画を見る', price: 2000, note: '気分+24', min: 120, town: 14, once: 1, do: () => { addMood(24); S.log.push('映画館で新作を見た'); } },
    { label: 'ポップコーンだけ買う', price: 500, note: '体力+5 気分+5', min: 10, town: 5, once: 1, do: () => { addSta(5); addMood(5); S.log.push('映画館のポップコーンを食べた'); } }] },
  gym: { lead: '大きな鏡と、かろやかな音楽。', items: [
    { label: '体を動かす', price: 1500, note: '気分+18 体力-8', min: 60, town: 12, once: 1, do: () => { addMood(18); addSta(-8); S.log.push('ジムで体を動かした'); } },
    { label: 'ストレッチ教室', price: 2500, note: '体力+12 気分+10', min: 45, town: 14, once: 1, do: () => { addSta(12); addMood(10); S.log.push('ストレッチ教室に出た'); } }] },
  sushi: { lead: '白い木のカウンター。いい音で包丁が鳴る。', items: [
    { label: 'お昼のにぎり', price: 2200, note: '体力+20 気分+10', min: 30, town: 14, once: 1, off: () => S.t > 15 * 60, offNote: '15時まで', do: () => { addSta(20); addMood(10); S.log.push('お昼のにぎりを食べた'); } },
    { label: 'おまかせコース', price: 18000, note: '体力+30 気分+42', min: 90, town: 35, once: 1, off: () => S.t < 17 * 60, offNote: '17時から', do: () => { addSta(30); addMood(42); S.log.push('寿司のおまかせコースを食べた'); } }] },
  museum: { lead: '足音が、しずかにひびく。', items: [
    { label: '展示を見てまわる', price: 1600, note: '気分+20 経験 +8くらい', min: 90, town: 14, once: 1, do: () => { addMood(20); addExp(8); S.log.push('美術館の展示を見た'); } },
    { label: '絵を買って部屋にかざる', price: 150000, note: '気分+60', min: 30, town: 70, once: 1, do: () => { addMood(60); S.log.push('気に入った絵を買った'); } }] },
  station: { lead: 'ホームに電車が入ってくる。', items: [
    { label: 'となり町へおでかけ', price: 3000, note: '気分+35 / 4時間', min: 240, town: 12, once: 1, off: () => !isHoliday() || S.t > 17 * 60, offNote: '休みの日の17時まで', do: () => { addMood(35); S.log.push('電車でとなり町へおでかけした'); } },
    { label: '駅弁を買う', price: 1100, note: '体力+18 気分+5', town: 8, once: 1, do: () => { addSta(18); addMood(5); S.log.push('駅弁を食べた'); } }] },
};
Object.assign(SHOPS, {
  conv: { lead: 'いらっしゃいませ。おにぎりの棚がまぶしい。', items: [
    { label: 'お弁当', price: 580, note: '体力+13', min: 10, once: 1, do: () => { addSta(13); S.log.push('コンビニのお弁当を食べた'); } },
    { label: '栄養ドリンク', price: 300, note: '体力+8 気分-2', once: 1, do: () => { addSta(8); addMood(-2); S.log.push('栄養ドリンクを飲んだ'); } }] },
  soba: { lead: 'だしの香り。みんな5分で出ていく。', items: [
    { label: 'かき揚げそば', price: 520, note: '体力+13 気分+3 / 10分', min: 10, once: 1, do: () => { addSta(13); addMood(3); S.log.push('立ち食いそばをすすった'); } }] },
  ccafe: { lead: 'パソコンを開いた人がずらり。', items: [
    { label: 'カフェラテ', price: 620, note: '体力+5 気分+8', min: 15, once: 1, do: () => { addSta(5); addMood(8); S.log.push('カフェ三日月でラテを飲んだ'); } },
    { label: '資格の勉強をする', price: 480, note: '経験 +16くらい 体力-5', min: 60, once: 1, do: () => { addExp(16); addSta(-5); S.log.push('カフェで資格の勉強をした'); } }] },
  cbook: { lead: '技術書だけで、ひとフロア。', items: [
    { label: '分厚い専門書', price: 3800, note: '経験 +38くらい', min: 40, once: 1, do: () => { addExp(38); S.log.push('分厚い専門書を読んだ'); } },
    { label: '働きかたの本', price: 1500, note: '経験 +8 気分+8', min: 20, once: 1, do: () => { addExp(8); addMood(8); S.log.push('働きかたの本を読んだ'); } }] },
  ramen: { lead: 'カウンターだけの小さな店。', items: [
    { label: 'しょうゆラーメン', price: 880, note: '体力+16 気分+8', min: 25, once: 1, do: () => { addSta(16); addMood(8); S.log.push('ラーメンをすすった'); } }] },
  yakitori: { lead: 'ネクタイをゆるめた人たちで満席。', items: [
    { label: '同僚と一杯', price: 3200, note: '気分+24 / 90分\n同僚と仲良くなる', min: 90, once: 1, do: () => { if (hunting()) { addMood(24); S.log.push('焼き鳥屋で友だちと語った'); return '友だちと語り合った。気分+24'; } if (!hereNow().length) { addMood(18); return 'ひとりで一杯。明日もがんばろう。気分+18'; } const q = pick(hereNow()).p, s = q.name; addMood(24); S.drank = 1; S.friends[fkey(q)] = (S.friends[fkey(q)] || 0) + 1; S.log.push(s + 'と焼き鳥屋で語った'); return s + 'と語り合った。仲良し度+1'; } }] },
  vend: { lead: 'ブーンと低い音がしている。', items: [
    { label: '缶コーヒー', price: 130, note: '体力+3', min: 2, once: 1, do: () => { addSta(3); } },
    { label: 'おしるこ', price: 130, note: '気分+4', min: 2, once: 1, do: () => { addMood(4); } }] },
  coffee: { lead: 'だれかが淹れてくれたコーヒーがある。', items: [
    { label: 'コーヒーをもらう', price: 0, note: '体力+3 気分+3', min: 5, once: 1, do: () => { addSta(3); addMood(3); } }] },
});
// 学生のあいだは「経験」が「基礎力」になる
const noteOf = it => hunting() ? it.note.replace(/経験 \+\d+(くらい)?/, '基礎力アップ').replace('同僚と仲良くなる', '友だちと語る') : it.note;
const canEnter = b => !!SHOPS[b.id] || !!ACTS[b.id];
function livesText(b) {
  const who = npcs.filter(n => !n.p.pet && liveAt(n.p) === b.id).map(n => n.p.name).join('と');
  return who ? who + 'が住んでいる' : '表札はまだない';
}

// お金を使う・話すと町がにぎわう。節目をこえたら新しい建物ができ、レベル9からは、いまある建物が大きくなる。起きたことを文にして返す
function growTown(n, from) {
  const a = from || townLv(); S.town += n; const b = townLv();
  if (b === a && S.grown >= b) return null;
  const list = BUILDINGS.filter(x => x.lv > a && x.lv <= Math.min(b, TOWN_LEVELS.length)).map(x => '空き地に「' + x.name + '」ができた').concat(settleTown());
  refreshTown(); S.log.push(...list); return list;
}
function showTownUp(list, then, title) {
  sheet(title || '町がにぎやかになった！', list.map(t => '・' + t).join('\n'), [{ label: '見にいってみよう', main: 1, on: then || closeSheet }], listBox([['町のレベル', String(townLv())], ['人口', people4().toLocaleString('ja-JP') + '人'], ['つぎのレベルまで', 'あと' + townNext()]]));
}

// 用事のない日は、時間を進めて待てる
const freeNow = () => hunting() || isHoliday() || S.worked || bossFree();
function waitTo(h) { S.t = Math.max(S.t, h * 60); syncPeople(true); updateHud(); closeSheet(); }
function shutCard(b) {
  const h = b.open[0], wait = S.t < h * 60, late = wait && h < 24 && !freeNow();
  sheet(b.name, 'いまは閉まっています。\n開いている時間 ' + h + ':00〜' + b.open[1] + ':00' + (late ? '\n今日は仕事があるので、帰りに寄ろう。' : ''), [...(wait && freeNow() ? [{ label: h + ':00まで待つ', note: '散歩をしながら待って、開いたら入る', main: 1, on: () => { waitTo(h); enterPlace(b); } }] : []), { label: 'もどる', main: !wait || !freeNow() ? 1 : 0, on: closeSheet }]);
}
function enterPlace(b, inner) {
  if (b.face) { me.dir = b.face; me.sit = !!b.sit; }
  if (!canEnter(b)) return toast(livesText(b));
  const into = scene === 'town' && hostB(b);
  if (scene === 'town' && !shopIn && !inner && !['mall', 'station'].includes(b.id) && tenants(b).length && !hasRoom(b)) return enterShared(b);
  if (!shopIn ? isShut(b) : (shopIn !== b || b.id === 'mall' || tenants(b).length) && selfShut(b)) return shutCard(b);
  if (!shopIn && hasRoom(b)) return goShop(b);
  if (ACTS[b.id] && !(inner && b.id === 'mall')) return ACTS[b.id](b);
  const shop = SHOPS[b.id];
  const items = scene === 'town' ? menuOf(b) : shop.items, plus = scene === 'town' ? upMood(b) : 0, fx = scene === 'town' ? reqEff(b) : {}, cost = it => fx.cut ? Math.round(it.price * (1 - fx.cut) / 10) * 10 : it.price;
  sheet(b.name, shop.lead + (plus ? '\n' + (into ? '入っている建物が' + upName(into) : upName(b)) + 'になって、すごすと気分がさらに+' + plus + '。' : '') + (scene === 'town' ? reqLead(b) : ''), reqHear(b).concat(b.id === 'station' ? rideOptions() : b.id === 'cafe' ? remoteOption('cafe') : b.id === 'game' ? { label: 'お金をかけて遊ぶ', note: 'パチンコ・スロット\nたまに勝てる', on: () => betHome() } : []).concat((hunting() ? items.concat(HUNT_MENU[b.id] || []) : items).map((it, i) => {
    const key = b.id + i, used = it.once && S.visited[key], no = it.off && it.off();
    return { label: it.label, note: used ? '今日はもう満足' : no ? it.offNote : (it.price ? yen(cost(it)) : '無料') + '\n' + noteOf(it), off: used || no || S.money < cost(it), on: () => {
      pay(cost(it)); S.visited[key] = 1; const said = it.do(); if (scene === 'town') { addMood(plus + (fx.mood || 0)); addSta(fx.sta || 0); if (fx.exp) addExp(fx.exp); S.fav[b.id] = (S.fav[b.id] || 0) + 1; } S.t += it.min || 5; if (it.min > 100) syncPeople(true);
      const up = it.town && scene === 'town' ? growTown(it.town) : null; updateHud();
      if (up) showTownUp(up); else { toast(said || it.label + '：' + noteOf(it)); enterPlace(b, inner); }
    } };
  })).concat(scene === 'town' && canGive() && built(b) && b.id !== 'mall' && (!inner || shopIn === b) && upOf(b) < UP_MAX ? { label: 'この建物を大きくする', note: growNote(b).split('\n').pop(), on: () => growCard(b) } : b.land ? { label: 'この建物を大きくする', note: S.field.lots[b.id].t < UP_MAX ? '' : 'いちばん大きい', on: () => lotCard(b) } : [], scene === 'town' && canGive() && !S.mall && MALL_SHOPS.includes(b.id) ? mallOption() : [], b.id === 'station' && tenants(b).length ? { label: '駅ビルのお店', note: tenants(b).map(s => PLACE_TAG[s.id]).join('・'), on: () => enterShared(b) } : [], b.spot ? { label: 'もどる', on: closeSheet } : outRow()));
  if (shopIn) setFree(); else if (scene === 'town' && (inner || into)) setFree(into && into.id === 'station' ? '駅ビル' : (into || b).id === 'mall' ? 'モール' : '建物', () => enterHost(into || b));
}
function enterFurniture(b) {
  sheet(b.name, '買ったものは、自分の部屋に置かれます。ずっと効果が続きます。', FURNITURE.map(f => ({
    label: f.name, note: has(f.id) ? f.big && !homeNow().big ? '持っている（広い家で使える）' : '持っている' : yen(f.price) + '\n' + f.note + (f.big && !homeNow().big ? '\n広い家むき' : ''), off: has(f.id) || !!(f.big && !homeNow().big) || S.money < f.price, on: () => {
      pay(f.price); S.items.push(f.id); S.log.push(f.name + 'を買った'); const up = growTown(15); updateHud();
      if (up) showTownUp(up); else { toast(f.name + 'を部屋に届けてもらった'); enterFurniture(b); }
    } })).concat(outRow()));
}
const sleepRow = () => ({ label: S.food ? '自炊して寝る' : 'カップめんを食べて寝る', note: S.food ? '体力しっかり回復' : '自炊なら回復アップ', main: !hunting() && !(bossFree() && S.t < 18 * 60) || S.t >= 18 * 60 || S.visited.self, on: () => S.t < 20 * 60 ? sure('もう寝る？', 'まだ' + clockText(S.t) + 'です。寝ると、明日の朝になります。', '寝る', () => sleep(false)) : sleep(false) });
// パソコンですること：就活中は自己分析と就活サイト、働いているあいだは転職サイト
function pcRows() {
  if (hunting()) return [{ label: '自己分析をする', note: S.visited.self ? '今日はもうやった' : '自己理解アップ\n60分 / 体力-5', main: S.t < 18 * 60 && !S.visited.self, off: !!S.visited.self || S.sta < 5, on: selfStudy }, { label: 'パソコンで就活をする', note: esTodo().length ? 'やること：ES ' + esTodo().length + '社' : 'エントリー・説明会・面接', on: webHome }];
  if (homeFar() || homeMust()) return [];
  const net = chOpen().some(c => chIv(c) && chOnline(c)); return [{ label: 'パソコンで転職サイトを見る', note: S.ch.plan ? '入社まであと' + (S.ch.plan.day - S.day) + '日' : net ? 'オンライン面接あり' : S.ch.scouts.length ? 'スカウト' + S.ch.scouts.length + '通' : '職務経歴書・応募', main: chTime() && net, on: chHome }];
}
// 家でできることの一覧（歩かずにえらびたいとき用）。部屋の中は homeroom.js
function enterHome() {
  const far = homeFar(), must = far || homeMust(), opts = remoteOption('home').concat(hunting() ? pcRows() : []);
  if (!far) opts.push({ label: '家ですごす', note: '休む・勉強・家事など\nのこり' + homeLeft() + 'つ', on: homeLife }, ...famRow());
  if (!must) opts.push(sleepRow()); else if (!far) opts.push(...restOptions());
  if (!hunting()) opts.push(...pcRows());
  if (!far) { if (S.car) opts.push({ label: '車に乗る', note: S.carAt === 'home' ? CARS[S.car.kind].short : '会社の近くに置いてきた', off: S.carAt !== 'home', on: carMenu }); if (!must) opts.push(...homeFun(enterHome)); }
  opts.push({ label: far ? '町へ出る' : must && canRemote() ? '会社へ出かける' : '外へ出る', on: leaveShop });
  sheet(S.home === 'house' ? 'わが家（一軒家）' : 'わが家（' + homeNow().name + '）', far ? '在宅勤務中。' + clockText(endAt()) + 'まで。' : must && S.duty ? DUTY[S.duty] + '。会社へ行こう。' : must && canRemote() ? '今日は会社へ行く？ それとも家で働く？' : must ? '仕事の時間が近い。どうする？' : bossFree() && !isHoliday() && !S.worked && S.t < 12 * 60 ? '社長の朝は、いそがなくて大丈夫。会社へ行っても、家ですごしてもいい。' : '家具をタップしても、できることが出ます。', opts);
}

function sleep(forced) {
  let sta = forced ? 14 : S.t < 23 * 60 ? 30 : 22;
  if (forced) S.stay = null; const inn = S.stay && lotL(byId(S.stay));
  if (forced) { S.log.push('終電まで帰らず、ふらふらで家についた'); addMood(-8); }
  else if (inn) { sta += 18 + inn.t * 3; addMood(12 + inn.t * 3); S.log.push('「' + ownName(byId(S.stay)) + '」に泊まって、ゆっくり夕食を食べた'); }
  else if (S.food) { sta += 16; S.food = 0; addMood(5); S.log.push('自炊して、おいしく食べた'); }
  else { addMood(-3); S.log.push('カップめんですませた'); }
  if (has('bed')) sta += 15;
  sta += homeNow().sta; if (hasBig('sofa') && !forced && !inn) { addMood(6); S.log.push('ソファでのんびりした'); }
  addSta(sta);
  const body = el('div'); body.append(listBox([['かせいだ', yen(S.earn)], ['つかった', yen(S.spend)], ['所持金', yen(S.money)], ['町のレベル', townLv() + '（あと' + townNext() + 'で発展）']]));
  sheet(dayText(S.day) + 'の日記', S.log.map(x => '・' + x).join('\n'), [{ label: '朝になった', main: 1, on: nextDay }], body);
}
// 土曜の朝：4週ごとに住宅手当と家賃など、8週ごとにボーナス
function payPerks() {
  const c = myCo(), rows = []; S.weeks++; let sum = 0; const add = (name, n) => { if (n) { earn(n); sum += n; rows.push([name, '+' + yen(n)]); } };
  if (S.weeks % 4 === 0) add('住宅手当', c.home);
  if (S.weeks % 8 === 0) add('ボーナス', Math.round(dayPay(rankIdx()) * c.bonus * (S.hist.length && tenure() < 28 ? 0.5 : 1)));   // 入ったばかりのときは半分
  let said = ''; const month = S.weeks % 4 === 0;
  if (month) { monthlyCosts().forEach(([k, v]) => rows.push([k, '-' + yen(v)])); said = payMonth(); const got = S.biz ? 0 : restGain(c, tenure()), was = S.leave; if (got) { S.leave = Math.min(REST_MAX, was + got); rows.push(['有休', S.leave > was ? '+' + (S.leave - was) + '日（のこり' + S.leave + '日）' : REST_MAX + '日（いっぱい）']); } }
  if (!month && !sum) return null;
  if (month) { if (S.weeks % 8 === 0 && c.bonus) addMood(12); rows.push(['のこりのお金', yen(S.money)]); return () => sheet(S.weeks % 8 === 0 && c.bonus ? 'ボーナスと、4週ごとの支払い' : '4週ごとの支払い', said || '家賃などを払いました。', [{ label: 'わかった', main: 1, on: closeSheet }], listBox(rows)); }
  S.log.push(rows.map(r => r[0]).join('と') + 'が入った'); if (rows.some(r => r[0] === 'ボーナス')) addMood(12);
  return () => sheet(rows.length > 1 || S.weeks % 8 === 0 ? 'ボーナスの日！' : '手当が入りました', c.name + 'から、口座にふりこみがありました。', [{ label: 'やった！', main: 1, on: closeSheet }], listBox(rows));
}
// 朝になる：日づけを進めて、夜のあいだに届いた知らせを返す（1日ずつ進むときも、まとめてスキップするときも使う）
function dawn() {
  if (S.biz && !isHoliday() && S.biz.last !== S.day) { bizDay(0); if (!S.worked) earn(dayPay(rankIdx())); }       // 社長が休んだ日も、会社は動く
  Object.assign(S, { day: S.day + 1, t: 7 * 60, worked: false, work: null, delay: false, visit: null, leaving: null, off: 0, drank: 0, visited: {}, talked: {}, log: [], earn: 0, spend: 0, rain: Math.random() < 0.22 });
  if (has('plant')) addMood(5);
  if (has('coffee')) addSta(8);
  if (S.biz || isHoliday()) S.t = S.wake * 60;
  if (isHoliday()) { addMood(8); if (hasBig('tv')) addMood(8); }
  let mails = null;
  if (hunting()) { S.t = 7 * 60; mails = huntMorning(); if (weekIdx() === 0) { S.money += 10000; mails.push(['実家', (S.bet.put - S.bet.got >= 5000 ? '仕送りを送ったよ。…まさか、遊びでなくしてないよね？' : '仕送りを送ったよ。ちゃんと食べてね') + '（+10,000円）']); } }
  const moved = hunting() ? null : applyMove(), changed = hunting() ? null : applyChange(), news = chMorning();
  const boss = bossMorning();
  if (!hunting() && !S.biz && !isHoliday()) S.t = wakeAt();
  S.duty = changed && remoteDays() ? 'first' : newDuty();
  rememberTown(); if (festNow()) S.rain = false;
  const perk = !hunting() && weekIdx() === 5 ? payPerks() : null, grow = growMorning(), kid = kidMorning(), field = fieldMorning(), req = hunting() ? null : reqMorning(), life = lifeMorning(!!(changed || moved || perk || boss || kid && kid.show || req && req.show));
  return { boss, mails, moved, changed, news, perk, grow, kid, field, req, life, biz: bizMorning(), baton: batonNews(), fete: feteMorning(), fest: festMorning() };
}
function nextDay() {
  const { boss, mails, moved, changed, news, perk, grow, kid, field, req, life, biz, baton, fete, fest } = dawn();
  save(); morning(); closeSheet();
  const show = [fest, changed, perk, moved, life && life.show, news.length ? () => chMails(news) : null, grow && grow.show, kid && kid.show, req && req.show, field && field.show, biz, boss, baton, councilNews(), ...fete].filter(Boolean);
  if (show.length) { const first = show.shift(); waiting = show; return first(); }
  if (hunting() && S.day > HUNT_DAYS) return graduation();
  if (mails && mails.length) return showMails(mails);
  toast(life ? life.list.join('。') : isHoliday() ? 'お休みの日。ゆっくり起きた' : S.biz ? 'おはようございます、社長。今日も自由にどうぞ' : S.duty ? DUTY[S.duty] + '。会社へ行こう' : canRemote() ? '出社する？ 家で働く？ 家の中で選べるよ' : S.rain ? '雨の朝。傘を持って出かけよう' : 'おはよう！ いい天気');
}

// 仲良し度の節目でおきること
const GIFTS = {
  3: ['「作りすぎちゃって」と、おかずをくれた。\n今夜は自炊できる！', () => { S.food = 1; }],
  6: ['「がんばってるの、見てるよ」と、はげましてくれた。\n気分+20、やる気が出て経験もアップ！', () => { addMood(20); addExp(25); }],
  10: ['もうすっかり親友。\n「この町に来てくれて、ありがとう」\n町のみんなにも話が広まった（にぎわい+25）', () => { S.town += 25; }],
};
const CAT_GIFTS = { 3: 'ミケが足もとに、すりすりしてきた。気分+15', 6: 'ミケがおなかを見せてくれた！ 気分+25', 10: 'ミケがひざの上でねむった。しあわせ。気分+40' };
// 勤め先がちがうときは「同僚」「上司」とは呼ばない
function jobText(p) {
  if (isMate(p)) return MATE_ST[F().mate.st];
  if (scene === 'office') return guestNow() && !/面接官/.test(p.job) ? officeCo().name + 'の人' : p.job;
  return p.commute && ['部長', 'はるさん', 'りくさん', 'ゆきさん'].includes(p.name) && (hunting() || S.company !== MY_FIRST) ? COMPANIES[MY_FIRST].name + 'の人' : p.job;
}
function talkTo(n) {
  if (n.p.pet) return petCard(n.p); if (n.p.baby) return babyCard(n.p);
  if (n.p.mob && n.till) return enterPlace(n.till);
  if (n.p.mob) return sheet(n.p.name, n.p.job, [{ label: '会釈する', main: 1, on: closeSheet }], el('p', 'say', '「' + pick(n.p.lines) + '」'));
  const first = !S.talked[fkey(n.p)], f = (S.friends[fkey(n.p)] || 0) + (first ? 1 : 0);
  let up = null, gift = '';
  if (first && f === 10) remember(n.p.name + (n.p.cat ? 'が、ひざの上でねむった' : 'と親友になった'), 'life');
  if (first) { S.talked[fkey(n.p)] = 1; S.friends[fkey(n.p)] = f; addMood(3); S.log.push(n.p.name + (n.p.cat ? 'をなでた' : 'と話した'));
    if (n.p.cat && CAT_GIFTS[f]) { gift = CAT_GIFTS[f]; addMood({ 3: 15, 6: 25, 10: 40 }[f]); } else if (!n.p.cat && GIFTS[f]) { gift = GIFTS[f][0]; }
    if (n.p.elder) gift = (gift ? gift + '\n' : '') + elderTip();
    const a = townLv(); if (GIFTS[f] && !n.p.cat) GIFTS[f][1](); if (gift) S.log.push(n.p.name + 'ともっと仲良くなった'); if (scene === 'town') up = growTown(4, a); }
  updateHud();
  const body = el('div'), line = !n.p.cat && reqSay(n.p) || pick(n.p.lines), ask = Object.keys(REQS).find(id => reqAt(id) && REQS[id].who === n.p.name); body.append(el('p', 'say', n.p.cat ? line : '「' + line + '」')); if (gift) body.append(el('p', 'gift', gift));
  sheet(n.p.name, jobText(n.p) + '　仲良し度 ' + f + (first ? '（+1）' : ''), [...(ask ? [{ label: '相談を聞く', note: '町の依頼', main: 1, on: () => reqTalk(ask) }] : []), ...(n.till ? [{ label: n.till.verb, on: () => enterPlace(n.till) }] : []), ...mateHomeRows(n.p), ...famRows(n.p), { label: 'またね', main: ask ? 0 : 1, on: () => up ? showTownUp(up) : closeSheet() }], body);
}
function watchPerson(n) {
  sheet(n.p.name, jobText(n.p), [{ label: 'もどる', main: 1, on: closeSheet }], listBox([['いま', whereText(n)]].concat(n.p.mob ? [] : [['仲良し度', String(S.friends[fkey(n.p)] || 0)]])));
}
