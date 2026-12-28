// 画面の部品（上の表示・下から出るカード・お知らせ）
const $ = id => document.getElementById(id);
let sheetOpen = false, toastTimer = 0;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function toast(s) {
  $('toast').textContent = s; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
}
// ---- 1つ前にもどる ----
// カードから次のカードを開いたとき、ゲームの中身が何も変わっていなければ、前のカードへもどれる。
// お金を払った・答えた・時間が進んだあとは、もどれない（やり直しで得をしないように）
let card = null, from = null;       // card=いまのカード { title, prev, out:自分で決めた出口, close:閉じてよい, lock }
const stamp = () => JSON.stringify([S, scene, overview, lookout]);
function exitOf() { return !card || card.lock ? null : card.out ? card.out : card.prev ? goBack : card.close ? closeSheet : null; }
function showExit() {
  const b = $('sheet').querySelector('.exit'), x = exitOf(); if (!b) return;
  b.hidden = !x; b.textContent = card && !card.out && !card.prev ? 'とじる' : card && card.outName || 'もどる';
}
function goBack() {
  const p = card && card.prev; if (!p) return closeSheet();
  clearInterval(jobTimer); card = p; $('sheet').className = p.cls; $('sheet').replaceChildren(...p.nodes); $('sheet').scrollTop = p.top; showExit();
}
function setExit(fn, name) { if (card) { card.out = () => { clearInterval(jobTimer); fn(); }; card.outName = name; showExit(); } }
function lockCard() { if (card) { card.lock = true; showExit(); } }
// 取り消せないことの前に、ひとこと確かめる
function sure(title, text, yes, fn) { sheet(title, text, [{ label: yes, main: 1, on: fn }, { label: 'やめておく', on: () => goBack() }]); }
let downOut = false;
$('back').addEventListener('pointerdown', e => { downOut = e.target === $('back'); });
$('back').addEventListener('click', e => {
  if (e.target === $('back')) { const x = exitOf(); if (downOut && x) x(); downOut = false; e.stopPropagation(); return; }     // カードの外をタップ＝もどる
  if (card) { card.nodes = [...$('sheet').childNodes]; card.top = $('sheet').scrollTop; card.cls = $('sheet').className; card.at = stamp(); from = card; }
}, true);
$('back').addEventListener('click', () => { from = null; if (card && card.prev && card.prev.at !== stamp()) card.prev = null; showExit(); });

// カードを出す。opts: [{ label, note, main, off, on }]
function sheet(title, lead, opts, body) {
  let prev = from && from.at === stamp() ? from : null;
  for (let p = prev; p; p = p.prev) if (p.title === title) { prev = p.prev; break; }       // 同じカードにもどってきたら、そこから先は忘れる
  card = { title, prev, close: !!opts && opts.some(o => o.on === closeSheet && !o.off) };
  const s = $('sheet'), top = el('div', 'top'), x = el('button', 'exit'); x.onclick = () => { const f = exitOf(); if (f) f(); };
  top.append(el('h2', '', title), x); s.className = ''; s.replaceChildren(top); s.scrollTop = 0;
  if (lead) s.append(el('p', 'lead', lead));
  if (body) s.append(body);
  if (opts && opts.length) {
    const box = el('div', 'opts');
    opts.forEach(o => {
      const b = el('button', o.main ? 'main' : ''); b.append(el('span', '', o.label));
      if (o.note) b.append(el('small', '', o.note));
      b.disabled = !!o.off; b.onclick = o.on; box.append(b);
    });
    s.append(box);
  }
  $('back').hidden = false; sheetOpen = true; showExit();
  return s;
}
let waiting = [];         // 朝の知らせが重なったとき、閉じるたびに次を出す
function closeSheet() { $('back').hidden = true; sheetOpen = false; card = from = null; if (waiting.length) waiting.shift()(); }
function listBox(rows) {
  const d = el('div', 'list');
  rows.forEach(([a, b]) => { const r = el('div'); r.append(el('span', '', a), el('b', '', b)); d.append(r); });
  return d;
}
function updateHud() {
  $('hTime').textContent = clockText(S.t);
  $('hDay').textContent = S.day + '日目（' + WEEK[weekIdx()] + '）' + (S.rain ? '雨' : '晴れ');
  $('hMoney').textContent = S.money >= 1e6 ? Math.floor(S.money / 1e4).toLocaleString('ja-JP') + '万円' : yen(S.money);
  const r = rankIdx(), a = RANKS[r], b = RANKS[r + 1];
  $('hRank').textContent = hunting() ? '学生' : titleHud();
  $('btnNote').textContent = hunting() ? '就活ノート' : 'キャリア';
  $('lExp').textContent = hunting() ? '実力' : '経験';
  $('bSta').style.width = S.sta + '%'; $('bMood').style.width = S.mood + '%';
  $('bExp').style.width = (hunting() ? power() : b ? (S.exp - a.exp) / (b.exp - a.exp) * 100 : 100) + '%';
}
