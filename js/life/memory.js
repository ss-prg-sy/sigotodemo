// 思い出年表：就職・起業・町の依頼・行事などを、代をこえて残していく
// S.tl = [{ d: 町ができてからの日にち, g: 何代目, k: 'work' 仕事 / 'town' 町 / 'life' くらし / 'gen' 世代, t: 文 }]
const TL_MAX = 400, TL_TABS = [['all', 'すべて'], ['work', '仕事'], ['town', '町'], ['life', 'くらし']];
let tlTab = 'all';
function remember(t, k, d) { if (!S.tl) return; S.tl.push({ d: d || townDay(), g: S.gen, k, t }); if (S.tl.length > TL_MAX) S.tl.splice(Math.max(0, S.tl.findIndex(x => x.k !== 'gen')), 1); }
// 町のレベルは、5つ上がるごとに残す
function rememberTown() { const lv = townLv(); if (S.tlv && Math.floor(lv / 5) > Math.floor(S.tlv / 5)) remember('町のレベルが' + Math.floor(lv / 5) * 5 + 'になった', 'town'); S.tlv = Math.max(lv, S.tlv); }
const genStart = g => S.elders.slice(0, g - 1).reduce((a, e) => a + Math.ceil(e.days / 7) * 7, 0);
// 年表がなかったころのセーブ：残っている記録から分かる分だけ、さかのぼって作る
function oldMemories() {
  const l = [], add = (d, g, k, t) => l.push({ d, g, k, t });
  S.elders.forEach(e => { const s = genStart(e.gen); add(s + 1, e.gen, 'gen', e.gen === 1 ? '町でのくらしがはじまった' : e.name + 'の毎日がはじまった'); add(s + e.days, e.gen, 'gen', e.name + 'がバトンをわたした（' + e.title + '）'); });
  add(townDay(1), S.gen, 'gen', S.gen === 1 ? '町でのくらしがはじまった' : S.hero.name + 'の毎日がはじまった');
  if (!hunting()) {
    let end = S.coDay; S.hist.slice().reverse().forEach(h => { end = Math.max(1, end - h.d); add(townDay(end), S.gen, 'work', '「' + (h.n || COMPANIES[h.c].name) + '」で働きはじめた'); });
    if (!S.biz) add(townDay(S.coDay), S.gen, 'work', '「' + myCo().name + '」で働きはじめた');
  }
  if (S.biz) add(S.biz.born, S.gen, 'work', '「' + S.biz.name + '」を作った');
  S.firms.forEach(b => add(b.born, b.gen, 'work', b.by + 'が「' + b.name + '」を作った'));
  Object.entries(S.req.done).forEach(([id, x]) => add(x.day ? townDay(x.day) : genStart(x.gen + 1), x.gen, 'town', byId(id).name + 'に「' + REQS[id].plans[x.p][0] + '」をとどけた'));
  return l.sort((a, b) => a.d - b.d);
}
function timeline(tab, all) {
  if (TL_TABS.some(x => x[0] === tab)) tlTab = tab;
  const body = el('div'), list = S.tl.filter(x => tlTab === 'all' || x.k === tlTab || x.k === 'gen').slice().reverse(), show = all === true ? list : list.slice(0, 40); let was = null, box = null;
  body.append(tabBar(TL_TABS, tlTab, k => timeline(k)));
  show.forEach(x => {
    const y = townYear(x.d); if (y !== was) { was = y; box = el('div', 'diary'); body.append(el('p', 'week', '町の' + y + '年目'), box); }
    const r = el('div', x.k === 'gen' ? 'big' : ''); r.append(el('small', '', townDate(x.d) + (S.gen > 1 ? '・' + x.g + '代目' : '')), el('span', '', x.t)); box.append(r);
  });
  if (!show.length) body.append(el('p', 'say', 'まだ何もありません。'));
  sheet('思い出年表', 'いまは、町の' + townYear() + '年目 ' + townDate(townDay()) + 'です。バトンをわたしても、ずっと残ります。', [show.length < list.length ? { label: 'もっと前も見る', note: 'あと' + (list.length - show.length) + '件', on: () => timeline(tlTab, true) } : null, S.elders.length ? { label: '歴代の主人公', note: S.elders.length + '人', on: () => album(() => timeline()) } : null, { label: 'とじる', main: 1, on: closeSheet }].filter(Boolean), body);
}
