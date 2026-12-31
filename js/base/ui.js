// 画面の部品（上の表示・下から出るカード・お知らせ）
const $ = id => document.getElementById(id);
let sheetOpen = false, toastTimer = 0;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function toast(s) {
  $('toast').textContent = s; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
}
// ---- もどる ----
// 通ってきた画面を prev でつなぎ、「もどる」は必ず1段ずつ上がる（押し続ければ、いちばん最初の画面に着く）。
// ・中身が変わっていなければ、前の画面をそのまま出す
// ・応募した・時間が進んだなどで変わっていたら、MENU の画面だけ新しく開き直す（答えた問題や払った画面へは、もどれない）
let card = null, from = null;       // card=いまのカード { title, prev, out:自分で決めた出口, close:閉じてよい, hold:もどれない知らせ, again:開き直し方, lock }
// 「経営」を開いているあいだは、時計がゆっくり進む（1秒で1分）。進んだ分は、ボタンを押したときと閉じたときに S.t へ入れる。定時か22時で止まる
const desk = { on: 0, add: 0, sum: 0 }, clockNow = () => clockText(S.t + desk.add);
function deskPay() { const n = Math.floor(desk.add); if (n > 0) { desk.add -= n; S.t += n; desk.sum += n; } }
function deskSet(on) { deskPay(); desk.on = on; if (!on) desk.add = 0; }
function deskTick(dt) { const max = working() ? endAt() : 22 * 60; if (S.t + desk.add < max) desk.add = Math.min(max - S.t, desk.add + dt); const t = clockNow(), c = $('sheet').querySelector('.now'); setText($('hTime'), t); if (c) setText(c, t); }
const stamp = () => JSON.stringify([Object.assign({}, S, { t: Math.round((S.t - desk.sum) * 10) }), scene, overview, lookout]);       // 経営中に進んだ時間だけなら、前の画面へそのままもどれる
const placeKey = () => [S.day, scene, shopIn && shopIn.id, shopF, offF, tour, S.phase, S.visit, S.company, S.worked, !!S.work].join();
const usable = p => { for (const now = stamp(), key = placeKey(); p; p = p.prev) if (!p.skip && (p.at === now || p.again && p.key === key)) return p; return null; };
const above = () => card && !card.hold ? card.prev = usable(card.prev) : null;       // 1つ上の画面
function exitOf() { return !card || card.lock ? null : card.out ? card.out : above() ? goBack : card.up ? card.up.fn : card.close || card.free ? closeSheet : null; }
// 途中のカードでも、いっきに閉じてよいか（閉じられる画面から来たもの、または setFree したもの）
const canShut = () => { if (!card || card.lock || card.out) return false; for (let p = card; p; p = p.hold ? null : p.prev) if (p.close || p.free) return true; return false; };
// name, fn=1つ上の画面。道がないとき（朝のメールから開いたときなど）に使う
function setFree(name, fn) { if (card) { card.free = 1; if (fn) card.up = { name, fn: () => { from = null; fn(); } }; showExit(); } }
function passBy() { if (card) card.skip = 1; }       // 「出した！」などの知らせ。もどる先には数えない
const shortName = t => { const s = t.replace(/（.*/, '').replace(/　.*/, ''); return s.length > 11 ? s.slice(0, 10) + '…' : s; };
function showExit() {
  const s = $('sheet'), bk = s.querySelector('.bk'), p = above(), two = !!(canShut() && (p || card.up) && !s.querySelector('.steps'));
  if (bk) { bk.hidden = !two; if (two) bk.textContent = '‹ ' + shortName(p ? p.title : card.up.name); s.querySelector('.top').classList.toggle('two', two); }
  const b = s.querySelector('.exit'), x = exitOf(); if (!b) return;
  if (two || canShut() && !p) { b.hidden = false; b.textContent = 'とじる'; }
  else { b.hidden = !x; b.textContent = card && !card.out && !p ? 'とじる' : card && card.outName || 'もどる'; }
  // 上に同じはたらきのボタンがあるときは、下の「もどる」「とじる」をかくす（ほかにボタンがないカードでは、そのまま残す）
  const low = [...s.querySelectorAll('.opts .dup')], only = low.length === s.querySelectorAll('.opts button').length;
  low.forEach(e => { e.hidden = !only && !b.hidden && (two || b.textContent !== 'とじる' || e.classList.contains('shut')); });
}
function goBack() {
  const p = above(); if (!p) return closeSheet();
  clearInterval(jobTimer);
  if (p.at !== stamp()) { from = p.prev; return p.again(); }
  card = p; $('sheet').className = p.cls; $('sheet').replaceChildren(...p.nodes); $('sheet').scrollTop = p.top; showExit();
}
// いつ開き直しても損も得もしない画面。TOP は道のはじまり（ここより上はない）
const TOP = ['enterHome', 'homeDesk', 'enterBuilding', 'huntNote', 'careerNote', 'placeList', 'bizHome'];
const MENU = [...TOP, 'famHome', 'mateHome', 'petShop', 'webHome', 'webList', 'chHome', 'chList', 'chNote', 'directory', 'coDetail', 'wordBook', 'esTasks', 'homeLife', 'compareOffers', 'recruit', 'batonHome', 'heirList', 'album', 'schoolHome', 'kidList', 'kidCard', 'enterEstate', 'enterCarShop', 'carDetail', 'sellList', 'parkHome', 'garageHome', 'betHome', 'betTable', 'enterFurniture', 'foundHome', 'raiseHome', 'aplHome', 'enterHall', 'growList', 'growCard', 'fieldHall', 'lotCard', 'enterMall', 'mallCard', 'enterShared', 'councilHome', 'capZones', 'keepList', 'mergeList', 'moveMap', 'plotHome', 'splitList', 'enterOwn', 'rentPick', 'reqHome', 'timeline', 'feteHome', 'bossHome', 'salesHome', 'venHome', 'venPick', 'venCard', 'subHome', 'treeHome', 'lotMove', 'hqMove', 'groupHome', 'buyHome', 'groupCard', 'groupAsk', 'groupRename', 'passHome', 'fundHome', 'fundPlan', 'helpHome', 'coOffice', 'coOfficeList', 'coLand'];
function setMenus() {
  MENU.forEach(n => { const f = window[n]; window[n] = (...a) => {
    if (TOP.includes(n)) { from = null; deskSet(n === 'bizHome' && S.biz ? 1 : 0); }
    const was = card; f(...a);
    if (card && card !== was) { card.again = () => window[n](...a); card.key = placeKey(); card.free = 1; card.hold = 0; showExit(); }
  }; });
}
const BACK = /もどる$|閉じる$|^(ノート|一覧|案内板)へ$|^あとで書く$/;       // 下にならぶ「もどる」のボタン。いまの画面は忘れて、上へあがる
function setExit(fn, name) { if (card) { card.out = () => { clearInterval(jobTimer); fn(); }; card.outName = name; showExit(); } }
function lockCard() { if (card) { card.lock = true; showExit(); } }
// 取り消せないことの前に、ひとこと確かめる
function sure(title, text, yes, fn) { sheet(title, text, [{ label: yes, main: 1, on: fn }, { label: 'やめておく', on: () => goBack() }]); }
// 答えたあとで選びなおせない場面のカード
function stepCard(...a) { sheet(...a); lockCard(); }
let downOut = false;
$('back').addEventListener('pointerdown', e => { downOut = e.target === $('back'); });
$('back').addEventListener('click', e => {
  deskPay();
  if (e.target === $('back')) { const x = exitOf(); if (downOut && x) x(); downOut = false; e.stopPropagation(); return; }     // カードの外をタップ＝もどる
  if (card) { card.nodes = [...$('sheet').childNodes]; card.top = $('sheet').scrollTop; card.cls = $('sheet').className; card.at = stamp(); from = card; }
}, true);
$('back').addEventListener('click', () => { from = null; if (card && !card.again && card.prev && card.prev.at !== stamp()) card.hold = 1; showExit(); });

// カードを出す。opts: [{ label, note, main, off, on }]
function sheet(title, lead, opts, body) {
  let prev = usable(from); const hold = from && from.at !== stamp() ? 1 : 0;
  for (let p = prev; p; p = p.prev) if (p.title === title) { prev = p.prev; break; }       // 同じカードにもどってきたら、そこから先は忘れる
  card = { title, prev, hold, close: !!opts && opts.some(o => o.on === closeSheet && !o.off) };
  const s = $('sheet'), top = el('div', 'top'), x = el('button', 'exit'), bk = el('button', 'bk'); bk.onclick = () => { const f = exitOf(); if (f) f(); };
  x.onclick = () => { if (canShut() && (!above() || !$('sheet').querySelector('.steps'))) return closeSheet(); const f = exitOf(); if (f) f(); };
  top.append(bk, el('h2', '', title)); if (desk.on) top.append(el('span', 'now', clockNow())); top.append(x); s.className = ''; s.replaceChildren(top); s.scrollTop = 0;
  if (lead) s.append(el('p', 'lead', lead));
  if (body) s.append(body);
  if (opts && opts.length) {
    const box = el('div', 'opts');
    opts.forEach(o => {
      if (o.head) return box.append(el('h3', 'part', o.head));       // 小見出し
      // low=ひかえめな「もどる」
      const low = !o.main && opts.length > 1 && (BACK.test(o.label) || o.on === closeSheet && /^とじる$|^閉じる$/.test(o.label)), b = el('button', o.main ? 'main' : low ? 'low' : ''); b.append(el('span', '', o.label));
      if (o.note) b.append(el('small', '', o.note)); else if (o.on === closeSheet ? /もどる$|(閉|と)じる$|出る$/.test(o.label) : BACK.test(o.label) && !/^社長|^あとで/.test(o.label)) b.classList.add('dup', ...(o.on === closeSheet ? ['shut'] : []));
      b.disabled = !!o.off; b.onclick = !BACK.test(o.label) ? o.on : e => { if (o.on === closeSheet && above()) return goBack(); from = card && card.prev; o.on(e); }; box.append(b);
    });
    s.append(box); if (opts.after) s.append(opts.after);       // after=ボタンの下に置く長い表
  }
  $('back').hidden = false; sheetOpen = true; showExit();
  return s;
}
// しるしをつけて、いくつも選ぶ一覧。o = { row:品→[名前, 小さい字], no:(品, 選んだ物)→選べないわけ, quick:[[ボタンの名前, まとめて選ぶ品]], go:選んだ物→[ボタンの字, 小さい字, 押せない], done:決めたとき }
function pickMany(list, o) {
  const on = new Set(), body = el('div'), box = el('div', 'picks'), rows = [], go = el('button', 'main'), bar = el('div', 'opts go'), t1 = el('span'), t2 = el('small'), now = () => list.filter(c => on.has(c)); go.append(t1, t2); bar.append(go);
  const draw = () => { rows.forEach(([c, b]) => { b.classList.toggle('on', on.has(c)); b.setAttribute('aria-pressed', on.has(c)); }); const [a, b, off] = o.go(now()); t1.textContent = a; t2.textContent = b; go.disabled = !!off; };
  (o.quick || []).forEach(([name, l]) => { const b = el('button', 'all', name); b.onclick = () => { let no = '', n = 0; l.forEach(c => { if (on.has(c)) return; const w = o.no(c, now()); if (w) no = no || w; else { on.add(c); n++; } }); if (!n) l.forEach(c => on.delete(c)); else if (no) toast(no); draw(); }; box.append(b); });       // もう一度押すと、はずれる
  list.forEach(c => { const b = el('button'), d = el('span'), [name, sub] = o.row(c); d.append(el('b', '', name), el('small', '', sub)); b.append(el('i'), d); b.onclick = () => { const w = on.has(c) ? '' : o.no(c, now()); if (w) return toast(w); if (!on.delete(c)) on.add(c); draw(); }; rows.push([c, b]); box.append(b); });
  go.onclick = () => o.done(now()); body.append(box, bar); draw(); return body;
}
let waiting = [];         // 朝の知らせが重なったとき、閉じるたびに次を出す
function closeSheet() { deskSet(0); $('back').hidden = true; sheetOpen = false; card = from = null; if (waiting.length) waiting.shift()(); }
// タブ：1つのカードを何枚かに分ける。list = [[名前, 見出し, しるし]]
function tabBar(list, now, go) {
  const d = el('div', 'tabs'); list.forEach(([k, name, mark]) => { const b = el('button', (k === now ? 'on' : '') + (mark ? ' mark' : ''), name); b.setAttribute('aria-pressed', k === now); b.onclick = () => go(k); d.append(b); }); return d;
}
// 質問と答え。絵のある面接や打合せは、ふきだしと白いボタン。書類（絵なし）は、青い質問の箱と A〜D の目印つきの答え
function askBox(text, talk, memo) {
  const p = el('div', talk ? 'say talk' : 'ask'); if (!talk) p.append(el('small', '', '質問')); p.append(el(talk ? 'span' : 'b', '', text)); if (memo) p.append(el('span', 'memo', memo)); return p;
}
function answerButton(box, text) {
  const abc = box.classList.contains('ans'), b = el('button', '', abc ? null : text); if (abc) b.append(el('i', '', 'ABCDEF'[box.children.length]), el('span', '', text.replace(/^「([^「」]*)」$/, '$1'))); box.append(b); return b;
}
function markAnswer(b, word) { if (b.parentNode.classList.contains('ans')) b.lastChild.prepend(el('small', '', word)); }       // 答えたあとの札
// 数字を大きく見せる4つの箱
function statBox(rows) { const d = el('div', 'stats'); rows.forEach(([a, b, c]) => { const r = el('div'); r.append(el('span', '', a), el('b', '', b)); if (c) r.append(el('small', '', c)); d.append(r); }); return d; }
function listBox(rows) {
  const d = el('div', 'list');
  rows.forEach(([a, b]) => { const r = el('div'); r.append(el('span', '', a), el('b', '', b)); d.append(r); });
  return d;
}
// 変わったときだけ書きかえる（毎回書くと、そのたびに画面の並べ直しがおきて重い）
function setText(e, s) { if (e.textContent !== s) e.textContent = s; }
const barWas = {};
function setBar(id, n) { const v = Math.round(n * 2) / 2 + '%'; if (barWas[id] !== v) $(id).style.width = barWas[id] = v; }
function updateHud() {
  setText($('hTime'), clockNow());
  setText($('hDay'), dayText(S.day) + '（' + WEEK[weekIdx()] + '）' + (S.rain ? '雨' : '晴れ'));
  setText($('hMoney'), yen(S.money));
  const r = rankIdx(), a = RANKS[r], b = RANKS[r + 1];
  setText($('hRank'), hunting() ? '学生' : titleHud());
  setText($('btnNote'), hunting() ? '就活ノート' : S.biz ? '経営' : 'キャリア');
  setText($('lExp'), hunting() ? '実力' : '経験');
  setBar('bSta', S.sta); setBar('bMood', S.mood); setBar('bExp', hunting() ? power() : b ? Math.min((S.exp - a.exp) / (b.exp - a.exp), (S.yr - a.yr) / (b.yr - a.yr)) * 100 : 100);
}
