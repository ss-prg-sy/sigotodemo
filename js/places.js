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
};

// お金を使う・話すと町がにぎわう。節目をこえたら新しい建物ができる
function growTown(n) {
  const a = townLv(); S.town += n; const b = townLv();
  if (b === a) return null;
  refreshTown();
  const names = BUILDINGS.filter(x => x.lv > a && x.lv <= b).map(x => x.name);
  S.log.push('町に「' + names.join('、') + '」ができた');
  return names;
}
function showTownUp(names, then) {
  sheet('町がにぎやかになった！', '空き地に「' + names.join('、') + '」ができました。\n住人も増えたみたい。', [{ label: '見にいってみよう', main: 1, on: then || closeSheet }], listBox([['町のレベル', String(townLv())]]));
}

function enterPlace(b) {
  if (b.id === 'office') return enterOffice();
  if (b.id === 'home') return enterHome();
  if (b.kind === 'house' || b.id === 'mansion') {
    const who = npcs.filter(n => n.p.home === b.id).map(n => n.p.name).join('と');
    return toast(who ? who + 'が住んでいる' : '表札はまだない');
  }
  const h = S.t / 60;
  if (h < b.open[0] || h >= b.open[1]) return sheet(b.name, 'いまは閉まっています。\n営業時間 ' + b.open[0] + ':00〜' + b.open[1] + ':00', [{ label: 'もどる', main: 1, on: closeSheet }]);
  if (b.id === 'furn') return enterFurniture(b);
  const shop = SHOPS[b.id];
  sheet(b.name, shop.lead, shop.items.map((it, i) => {
    const key = b.id + i, used = it.once && S.visited[key], no = it.off && it.off();
    return { label: it.label, note: used ? '今日はもう満足' : no ? it.offNote : yen(it.price) + '\n' + it.note, off: used || no || S.money < it.price, on: () => {
      pay(it.price); S.visited[key] = 1; it.do(); S.t += it.min || 5;
      const up = growTown(it.town); updateHud();
      if (up) showTownUp(up); else { toast(it.label + '：' + it.note.replace('\n', ' ')); enterPlace(b); }
    } };
  }).concat({ label: '店を出る', on: closeSheet }));
}
function enterFurniture(b) {
  sheet(b.name, '買ったものは、自分の部屋に置かれます。ずっと効果が続きます。', FURNITURE.map(f => ({
    label: f.name, note: has(f.id) ? '持っている' : yen(f.price) + '\n' + f.note, off: has(f.id) || S.money < f.price, on: () => {
      pay(f.price); S.items.push(f.id); S.log.push(f.name + 'を買った'); const up = growTown(15); updateHud();
      if (up) showTownUp(up); else { toast(f.name + 'を部屋に届けてもらった'); enterFurniture(b); }
    } })).concat({ label: '店を出る', on: closeSheet }));
}
function enterOffice() {
  const back = [{ label: 'もどる', main: 1, on: closeSheet }];
  if (isHoliday()) return sheet('みなと情報システム', '今日はお休み。会社は静かです。', back);
  if (S.worked) return sheet('みなと情報システム', '今日の仕事はもう終わり。帰ろう。', back);
  if (S.t >= 16 * 60) return sheet('みなと情報システム', 'もう夕方…。今日はお休みの連絡をしておいた。', back);
  goToWork();
}
function enterHome() {
  const room = document.createElement('canvas'); drawRoom(room);
  const must = !isHoliday() && !S.worked && S.t < 16 * 60, opts = [];
  if (must) {
    opts.push({ label: '出かける', main: 1, on: closeSheet });
    opts.push({ label: '有休をとって寝る', note: 'のこり' + S.leave + '日', off: S.leave < 1, on: () => { S.leave--; S.log.push('有休をとって、ゆっくり休んだ'); addMood(12); addSta(15); sleep(false); } });
  } else {
    opts.push({ label: S.food ? '自炊して寝る' : 'カップめんを食べて寝る', note: S.food ? '体力しっかり回復' : '自炊なら回復アップ', main: 1, on: () => sleep(false) });
    opts.push({ label: 'まだ出かける', on: closeSheet });
  }
  sheet('わが家（ひだまり荘）', must ? '仕事の時間が近い。どうする？' : 'ただいま。やっぱり家は落ち着く。', opts, room);
}

function sleep(forced) {
  let sta = forced ? 14 : S.t < 23 * 60 ? 30 : 22;
  if (forced) { S.log.push('日付が変わるまで外にいて、ふらふらで帰った'); addMood(-8); }
  else if (S.food) { sta += 16; S.food = 0; addMood(5); S.log.push('自炊して、おいしく食べた'); }
  else { addMood(-3); S.log.push('カップめんですませた'); }
  if (has('bed')) sta += 15;
  addSta(sta);
  const body = el('div'); body.append(listBox([['かせいだ', yen(S.earn)], ['つかった', yen(S.spend)], ['所持金', yen(S.money)], ['町のレベル', townLv() + (townLv() < TOWN_LEVELS.length ? '（あと' + (TOWN_LEVELS[townLv()] - S.town) + 'で発展）' : '（最大）')]]));
  sheet(S.day + '日目の日記', S.log.map(x => '・' + x).join('\n'), [{ label: '朝になった', main: 1, on: nextDay }], body);
}
function nextDay() {
  Object.assign(S, { day: S.day + 1, t: 7 * 60, worked: false, visited: {}, talked: {}, log: [], earn: 0, spend: 0, rain: Math.random() < 0.22 });
  if (has('plant')) addMood(5);
  if (has('coffee')) addSta(8);
  if (isHoliday()) { S.t = 9 * 60; addMood(8); }
  save(); morning(); closeSheet();
  toast(isHoliday() ? 'お休みの日。ゆっくり起きた' : S.rain ? '雨の朝。傘を持って出かけよう' : 'おはよう！ いい天気');
}

function talkTo(n) {
  const first = !S.talked[n.p.name], f = (S.friends[n.p.name] || 0) + (first ? 1 : 0);
  let up = null;
  if (first) { S.talked[n.p.name] = 1; S.friends[n.p.name] = f; addMood(3); S.log.push(n.p.name + 'と話した'); up = growTown(4); }
  updateHud();
  const body = el('p', 'say', '「' + pick(n.p.lines) + '」');
  sheet(n.p.name, n.p.job + '　仲良し度 ' + f + (first ? '（+1）' : ''), [{ label: 'またね', main: 1, on: () => up ? showTownUp(up) : closeSheet() }], body);
}
function watchPerson(n) {
  sheet(n.p.name, n.p.job, [{ label: 'もどる', main: 1, on: closeSheet }], listBox([['いま', whereText(n)], ['仲良し度', String(S.friends[n.p.name] || 0)]]));
}
