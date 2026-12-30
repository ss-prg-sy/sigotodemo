// グループの組織図：いまの会社を上に、始めた事業と、グループの会社（その下の会社も）を線でつなぐ。どの箱もさわれる
const venSales = v => v.st === 'on' ? v.put * 0.05 + Math.max(0, venMonth(v)) * 1.5 : 0;
function treeBox(tag, cls, name, what, rows, go) {
  const b = el('button', 'tbox ' + cls), g = el('span', 'nums'); b.append(el('i', '', tag), el('b', '', name), el('small', '', what)); rows.forEach(([k, v]) => { const s = el('span'); s.append(el('small', '', k), el('b', v[0] === '-' ? 'down' : '', v)); g.append(s); }); b.append(g); if (go) b.onclick = go; return b;
}
const moneyWord = n => { const a = Math.abs(n); return (n < 0 && a >= 1 ? '-' : '') + (a >= 1e4 && a < 1e6 ? Math.round(a / 1e4) + '万円' : bigYen(Math.round(a))); };
function treeOf(gid) {
  return COMPANIES.filter(c => gid && grpTag(c) === gid).map(c => {
    const f = c.firm && S.firms[c.id - BASE_CO], m = coMonth(c), v = f && f.keep && f.keep.ven || [], li = el('li'), kids = f ? treeOf(f.gid) : [];
    li.append(treeBox(f && f.sub ? '子会社' : 'グループの会社', 'co', c.name, CO_TYPES[c.type].name + (v.length ? '・' + v.map(x => VEN_ITEM[x.t][1]).join('・') : ''), [['社員', menText(c.people)], ['売上', moneyWord(m.sales)], ['利益', moneyWord(m.gain)]], () => groupCard(c))); if (kids.length) { const u = el('ul'); u.append(...kids); li.append(u); } return li;
  });
}
function treeHome() {
  const b = S.biz; if (!b) return careerNote(); const l = grpList(b.gid), vs = venOf(b), box = el('div', 'tree'), ul = el('ul'), m = b.prev, body = el('div'), gain = grpGain(b.gid) + vs.reduce((a, v) => a + venMonth(v), 0);
  body.append(statBox([['グループの社員', menText(b.n + 1 + grpMen(b.gid))], ['子会社と事業の利益', moneyWord(gain), '今月の見こみ']]));
  box.append(treeBox('いまの会社', 'hq', b.name, bizKind().name + '・社長 ' + heroOf(), [['社員', menText(b.n + 1)], [m ? '先月の売上' : '今月の売上', moneyWord((m || b.cur).i)], [m ? '先月の利益' : '今月の利益', moneyWord((m || b.cur).i - (m || b.cur).o)]], () => bizHome('now')), ul);
  ul.append(...vs.map(v => { const li = el('li'); li.append(treeBox('事業', 'ven', v.name, VEN_ITEM[v.t][1] + '・' + v.who, v.st === 'dev' ? [[venKind(v).on + 'まで', venLeft(v)], ['かけたお金', moneyWord(v.put)]] : [['調子', VEN_RES[v.res]], ['売上', moneyWord(venSales(v))], ['利益', moneyWord(venMonth(v))]], () => venCard(v))); return li; }), ...treeOf(b.gid));
  if (!vs.length && !l.length) ul.append((() => { const li = el('li'); li.append(el('p', 'hint', 'まだ、事業も子会社もありません。')); return li; })());
  body.append(box, el('p', 'hint', '箱をさわると、くわしく見られます。売上と利益は1か月分で、子会社と事業は今月の見こみです。いまの会社の売上には、グループと事業から入ったお金もふくみ、利益は、事業を始めたり会社を買ったりしたお金もひいた残りです。'));
  sheet('グループの組織図', '', [venOpt(b), subOpt(b), { label: '会社を買う・グループ', on: groupHome }, { label: '経営にもどる', on: () => bizHome('co') }], body); setFree('経営', () => bizHome('co'));
}
