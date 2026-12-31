// まとめて応募：会社の一覧にしるしをつけて、いっきに応募する（就活はエントリーだけ。ESは別のやることとして書く）
const BULK_MAX = 10;
function bulkList() {
  const free = c => { const a = hunting() ? S.hunt.apps[c.id] : chOf(c); return !a || !hunting() && a.st === 'no' && S.day >= a.day + 14; };
  const ok = hunting() ? canApply : c => canCh(c) && !S.ch.scouts.some(s => s.c === c.id);      // スカウトは、返事をしたほうが有利なので出さない
  const star = c => S.likes.includes(c.id) ? 1 : 0;
  return COMPANIES.filter(c => free(c) && ok(c)).sort((a, b) => star(b) - star(a) || (hunting() ? a.need - b.need : b.pay - a.pay));
}
// かかる時間と体力。エントリーは登録だけなので、すぐ終わる
const bulkMin = n => hunting() ? 5 + n * 5 : 30 + (n - 1) * 10;
const bulkSta = n => hunting() ? 0 : 3 + (n - 1);
const bulkOption = () => { const n = S.ch && S.ch.plan ? 0 : bulkList().length; return n > 1 ? [{ label: hunting() ? 'まとめてエントリーする' : 'まとめて応募する', note: n + '社から選べる', main: 1, on: bulkPick }] : []; };

function bulkPick() {
  const list = bulkList(), stars = list.filter(c => S.likes.includes(c.id)), word = hunting() ? 'エントリー' : '応募';
  sheet('まとめて' + word, '応募したい会社をタップして選ぼう（' + BULK_MAX + '社まで）。' + (hunting() ? '\nESはあとから、1社ずつ書きます。' : ''), null, pickMany(list, {
    row: c => { const hint = hunting() ? S.hunt.know[c.id] ? 'メモあり' : '' : chState(c); return [c.name + (S.likes.includes(c.id) ? ' ★' : ''), CO_TYPES[c.type].name + '・平均' + c.pay + '万円' + (hint ? '・' + hint : '')]; },
    no: (c, on) => on.length < BULK_MAX ? '' : 'いちどに選べるのは' + BULK_MAX + '社まで', quick: stars.length ? [['「気になる」の' + stars.length + '社を選ぶ', stars]] : [],
    go: on => { const n = on.length, late = n && S.t + bulkMin(n) > 24 * 60 - 5, weak = n && S.sta < bulkSta(n); return [n ? n + '社に' + word + 'する' : '会社を選んでください', !n ? '' : late ? '今日は時間がたりない' : weak ? '体力がたりない' : bulkMin(n) + '分' + (bulkSta(n) ? ' / 体力-' + bulkSta(n) : ''), !n || late || weak]; },
    done: cs => hunting() ? bulkEntry(cs) : sure(cs.length + '社に応募する？', cs.map(c => '・' + c.name).join('\n'), '応募する', () => bulkDocs(cs)),
  })); setFree(hunting() ? '就活サイト' : '転職サイト', hunting() ? webHome : chHome);
}
// 就活：まとめてエントリー。ESは「やること」にのこり、1社ずつ書く
function bulkEntry(cs) {
  cs.forEach(c => { S.hunt.apps[c.id] = { st: 'todo', day: S.day }; });
  S.t += bulkMin(cs.length); S.log.push(cs.length + '社にエントリーした'); updateHud();
  sheet(cs.length + '社にエントリーした！', 'まだ応募は終わっていません。会社ごとにESを書いて出そう。先に説明会へ行くと、書きやすくなります。', [{ label: 'ESを書く', note: 'やること ' + esTodo().length + '社', main: 1, on: esTasks }, { label: 'あとで書く', on: webHome }], listBox(cs.map(c => [c.name, 'ESを書こう']))); passBy();
}
const esTodo = () => hunting() ? Object.keys(S.hunt.apps).filter(k => S.hunt.apps[k].st === 'todo').map(k => COMPANIES[k]).sort((a, b) => a.need - b.need) : [];
const esOption = main => { const n = esTodo().length; return n ? [{ label: 'やること：ESを書く', note: 'のこり' + n + '社', main, on: esTasks }] : []; };
function esTasks() {
  const list = esTodo();
  sheet('やること：ES', list.length ? '1社ずつ書いて出します。1社 60分 / 体力-6。' + (S.sta < 6 ? '\nいまは体力が足りません。' : '') : 'のこりはありません。おつかれさま！', list.map(c => ({ label: c.name, note: CO_TYPES[c.type].name + '\n' + (S.hunt.know[c.id] ? '説明会のメモあり' : '説明会はまだ'), on: () => esTask(c) })).concat({ label: list.length ? 'あとで書く' : 'とじる', main: list.length ? 0 : 1, on: closeSheet }));
}
function esTask(c) {
  sheet(c.name + 'のES', CO_TYPES[c.type].name + '：' + CO_TYPES[c.type].about + '\n\n' + fitMemo(c, S.hunt.know[c.id]), [
    { label: 'ESを書く', note: S.sta < 6 ? '体力が足りない' : S.t > 23 * 60 ? '今日はもうおそい' : '60分 / 体力-6', main: 1, off: S.sta < 6 || S.t > 23 * 60, on: () => writeES(c, null, esTasks) },
    { label: 'エントリーをとりやめる', on: () => sure('とりやめる？', c.name + 'を、やることから消します。またあとでエントリーできます。', 'とりやめる', () => { delete S.hunt.apps[c.id]; esTasks(); }) },
    { label: 'やることにもどる', on: esTasks }]); setFree('やること：ES', esTasks);
}
// 転職：職務経歴書をまとめて送る。職種は、いまの職種（募集がなければ、応募できる職種）
function bulkDocs(cs) {
  const roleOf = c => rolesFor(c)[0];
  cs.forEach(c => { const x = { st: 'doc', day: S.day, role: roleOf(c) }; x.ok = chScore(c, x, cvPt() * 5) >= 10; S.ch.apps[c.id] = x; });
  S.t += bulkMin(cs.length); addSta(-bulkSta(cs.length)); S.log.push(cs.length + '社にまとめて応募した'); updateHud();
  sheet(cs.length + '社に応募した！', '結果は、つぎの平日の朝にまとめて届きます。', [{ label: '転職サイトにもどる', main: 1, on: chHome }], listBox(cs.map(c => [c.name, roleIn(roleOf(c), c).name.replace(/（.*/, '')]))); passBy();
}
