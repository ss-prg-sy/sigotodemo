// 画面の部品（上の表示・下から出るカード・お知らせ）
const $ = id => document.getElementById(id);
let sheetOpen = false, toastTimer = 0;

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function toast(s) {
  $('toast').textContent = s; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
}
// カードを出す。opts: [{ label, note, main, off, on }]
function sheet(title, lead, opts, body) {
  const s = $('sheet'); s.replaceChildren(el('h2', '', title)); s.scrollTop = 0;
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
  $('back').hidden = false; sheetOpen = true;
  return s;
}
let waiting = [];         // 朝の知らせが重なったとき、閉じるたびに次を出す
function closeSheet() { $('back').hidden = true; sheetOpen = false; if (waiting.length) waiting.shift()(); }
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
