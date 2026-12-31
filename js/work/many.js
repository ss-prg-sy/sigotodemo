// グループにまとめて：何社もえらんで、いっきに買う・予算をわたす・社員を応援に送る（えらぶ画面は ui.js の pickMany）
// 合計 sum を、それぞれの上限 caps にあわせて分ける。どこにも low は入れて、あまりは前から1つずつ
function shareOut(sum, caps, low) {
  const out = caps.map(c => Math.min(c, low)), room = caps.map((c, i) => c - out[i]), all = room.reduce((a, n) => a + n, 0); let rest = Math.min(sum - out.reduce((a, n) => a + n, 0), all);
  if (rest <= 0) return out; const first = rest; room.forEach((r, i) => { const n = Math.floor(first * r / all); out[i] += n; rest -= n; });
  for (let i = 0; rest > 0; i = (i + 1) % caps.length) if (out[i] < caps[i]) { out[i]++; rest--; } return out;
}
const coNames = l => '「' + l[0].name + '」' + (l.length > 1 ? 'など' + l.length + '社' : ''), shortRows = r => r.length > 8 ? r.slice(0, 7).concat([['ほか', r.length - 7 + '社']]) : r;

// ---- 会社を買う ----
const buyList = b => COMPANIES.filter(c => !grpName(c) && !buyNo(c)).sort((x, y) => buyCost(x) - buyCost(y)), costSum = l => l.reduce((a, c) => a + buyCost(c), 0);
function buyMany() {
  const b = S.biz; if (!b) return closeSheet(); const l = buyList(b), left = on => b.cash - costSum(on);
  sheet('まとめて会社を買う', '買いたい会社をタップして選ぼう。名前は、いまのままです（あとから変えられます）。\n会社のお金：' + bigYen(b.cash), null, pickMany(l, {
    row: c => [c.name, CO_TYPES[c.type].name + '・' + menText(c.people) + '・' + bigYen(buyCost(c)) + '・' + toneWord(coMonth(c).tone)], no: (c, on) => left(on) < buyCost(c) ? 'お金がたりません。あと ' + bigYen(left(on)) : '', quick: [['安いほうから、買えるだけ選ぶ', l]],
    go: on => on.length ? [on.length + '社を買う', bigYen(costSum(on)) + '（のこり ' + bigYen(left(on)) + '）'] : ['会社を選んでください', '', 1],
    done: on => sure(on.length + '社を買う？', shortRows(on.map(c => [c.name, bigYen(buyCost(c))])).map(r => '・' + r.join('　')).join('\n') + '\n\n会社のお金 ' + bigYen(b.cash) + ' → ' + bigYen(left(on)) + '\nもとにはもどせません。' + (left(on) < bizDayCost(b) * 28 ? '\nのこりは、1か月ぶんの給料などに足りません。' : ''), 'まとめて買う', () => buyAll(on)),
  })); setFree('会社を買う', buyHome);
}
function buyAll(cs) {
  const b = S.biz, was = grpIn(b), sum = costSum(cs); if (!cs.length || b.cash < sum || cs.some(buyNo)) return buyHome();
  cs.forEach(c => buyPut(b, c)); addMood(20); S.log.push(coNames(cs) + 'をグループにむかえた'); remember(coNames(cs) + 'が、「' + b.name + '」グループに入った', 'work'); updateHud();
  sheet(cs.length + '社が、なかまになった！', '「これから、よろしくお願いします」\n名刺の列が、ろうかの先までつづいている。', [{ label: 'グループを見る', main: 1, on: groupHome }, { label: 'とじる', on: closeSheet }], listBox([['使ったお金', bigYen(sum)], ['グループの会社', grpList(b.gid).length + '社'], ['グループから（1日）', '+' + bigYen(was) + ' → +' + bigYen(grpIn(b))], ['評判', '+' + cs.length * 3]])); setFree(); passBy();
}

// ---- 予算と応援 ----
const fundStep = k => k === 'men' ? FUND_MAN : 1e4, helpFree = b => Math.floor(b.n * 0.3) - awayOf(b), isLow = c => coMonth(c).tone <= 0.9;
const aidList = (b, k) => grpList(b.gid).filter(c => k === 'help' ? !helping(c) && helpMost(b, c) > 0 : fundMost(c, k) >= fundStep(k)).map(c => [c, coMonth(c).tone]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
const AID_SAY = { ad: AD_LONG + 'か月、調子が上がる', men: '利益が、ずっとふえる', gear: '1人あたりの利益がふえる' };
const AID_NO = { ad: 'いまは、どこも宣伝中', men: '今月は、どこもいっぱい', gear: '設備は、どこも十分', help: 'いまは、これ以上送れない' };
function aidMany() {
  const b = S.biz; if (!b) return careerNote(); const all = grpList(b.gid), low = all.filter(isLow).length; if (!all.length) return groupHome();
  const row = (k, name, about) => { const n = aidList(b, k).length, no = k !== 'help' && b.cash < fundStep(k) ? 'お金がたりない' : n ? '' : k === 'help' && b.n < 4 ? '社員が5人になったら' : AID_NO[k]; return { label: name, note: no || about + '\n' + n + '社から選べる', main: k === 'ad' && !no && low > 0, off: !!no, on: () => aidPick(k) }; };
  sheet('まとめて手を打つ', '何をする？ つぎの画面で、会社をいくつでも選べます。', [...Object.keys(FUND).map(k => row(k, FUND[k].name, AID_SAY[k])), row('help', '応援を送る', '4週間、社員が手つだう'), { label: 'グループにもどる', on: groupHome }],
    listBox([['ひと休み・苦戦中の会社', low + '社 / ' + all.length + '社'], ['グループから（1日）', '+' + bigYen(grpIn(b))], ['会社のお金', bigYen(b.cash)], ['うちの社員', menText(b.n + 1) + (awayOf(b) ? '\nうち応援 ' + menText(awayOf(b)) : '')]])); setFree('グループ', groupHome);
}
function aidPick(k) {
  const b = S.biz, l = aidList(b, k), low = l.filter(isLow), help = k === 'help', most = help ? helpFree(b) : Math.floor(b.cash / fundStep(k));
  sheet(help ? '応援に送る会社' : FUND[k].name + 'の会社', '調子の悪い順にならんでいます。' + (help ? '\nうちから送れるのは、あと' + menText(most) + '。' : '\n会社のお金：' + bigYen(b.cash)), null, pickMany(l, {
    row: c => [c.name, toneWord(coMonth(c).tone) + '・' + menText(c.people) + '・' + (help ? menText(helpMost(b, c)) : bigYen(fundMost(c, k))) + 'まで'], no: (c, on) => on.length < most ? '' : help ? '送れる社員が、もういません' : '会社のお金がたりません',
    quick: [...(low.length && low.length < l.length ? [['調子の悪い' + low.length + '社を選ぶ', low]] : []), ['ぜんぶ選ぶ（' + l.length + '社）', l]],
    go: on => on.length ? ['つぎへ（' + on.length + '社）', help ? '何人送るかを決める' : 'いくらわたすかを決める'] : ['会社を選んでください', '', 1], done: on => help ? aidMen(on) : aidMoney(k, on),
  })); setFree('まとめて手を打つ', aidMany);
}
function aidMoney(k, cs) {
  const b = S.biz, u = fundStep(k), caps = cs.map(c => Math.floor(fundMost(c, k) / u)), most = Math.min(Math.floor(b.cash / u), caps.reduce((a, n) => a + n, 0)), box = el('div'), body = el('div'), m = grpMonth(); let parts = [], sum = 0;
  const say = (c, n, g) => k === 'men' ? menText(c.people) + ' → ' + menText(c.people + g.men) : k === 'gear' ? '利益 +' + Math.round(gearUp(c, m) * 100) + '% → +' + Math.round(gearRate((aidOf(c).g || 0) + n, c.people) * 100) + '%' : toneWord(coMonth(c).tone) + ' → ' + toneWord(coMonth(c).tone + g.up);
  const see = x => { parts = shareOut(Math.floor(x / u), caps, 1).map(n => n * u); sum = parts.reduce((a, n) => a + n, 0); const g = cs.map((c, i) => fundGain(c, k, parts[i])); box.replaceChildren(listBox([['わたすお金の合計', bigYen(sum)], ['1日に入るお金', '約 +' + bigYen(Math.round(g.reduce((a, r) => a + r.d, 0))) + (k === 'ad' ? '\n' + townMonth((m + AD_LONG - 1) * 28 + 1) + '月のおわりまで' : '')], ['会社のお金', bigYen(b.cash) + ' → ' + bigYen(b.cash - sum)]]), el('h3', 'part', '会社ごと'), listBox(shortRows(cs.map((c, i) => [c.name, bigYen(parts[i]) + '\n' + say(c, parts[i], g[i])])))); };
  body.append(cashDial(cs.length * u / 1e4, most * u / 1e4, Math.max(cs.length, Math.ceil(most / 2)) * u / 1e4, see), el('p', 'hint', '合計の金額です。会社の大きさにあわせて、自動で分けます。'), box);
  sheet('合計でいくらわたす？', FUND[k].name + '・' + cs.length + '社', [{ label: 'この予算をわたす', main: 1, on: () => sure(cs.length + '社に、合計' + bigYen(sum) + 'をわたす？', coNames(cs) + 'の「' + FUND[k].name + '」に使います。\nわたしたお金は、もどせません。', 'わたす', () => aidGive(k, cs, parts, sum)) }], body); setFree('まとめて手を打つ', aidMany);
}
const aidDone = (b, title, text, was, rows) => { addMood(6); updateHud(); sheet(title, text, [{ label: 'グループを見る', main: 1, on: groupHome }, { label: 'ほかの手も打つ', on: aidMany }], listBox([...rows, ['グループから（1日）', '+' + bigYen(was) + ' → +' + bigYen(grpIn(b))], ['会社のお金', bigYen(b.cash)]])); setFree('グループ', groupHome); passBy(); };
function aidGive(k, cs, parts, sum) {
  const b = S.biz, was = grpIn(b); if (b.cash < sum || cs.some((c, i) => fundMost(c, k) < parts[i])) return aidMany();
  cs.forEach((c, i) => fundPut(b, c, k, parts[i])); if (k === 'men') { syncBiz(); showField(); } S.log.push(coNames(cs) + 'に予算をわたした');
  aidDone(b, cs.length + '社に予算をわたした', FUND_SAY[k], was, [['わたしたお金', bigYen(sum)]]);
}
function aidMen(cs) {
  const b = S.biz, caps = cs.map(c => helpMost(b, c)), most = Math.min(helpFree(b), caps.reduce((a, n) => a + n, 0)), low = cs.length, list = [...new Set([low, Math.ceil((low + most) / 2), most])];
  sheet('合計で何人送る？', cs.length + '社に、4週間手つだいに行ってもらいます。会社の大きさにあわせて、自動で分けます。\nそのあいだ、うちは人がへって、仕事がたまりやすくなります。', list.map((n, i) => {
    const parts = shareOut(n, caps, 1), add = cs.reduce((a, c, j) => a + helpGain(c, parts[j]), 0);
    return { label: menText(n) + '送る', note: '1日 約 +' + bigYen(add), main: i === list.length - 1, on: () => sure('合計' + menText(n) + 'を応援に送る？', shortRows(cs.map((c, j) => [c.name, menText(parts[j])])).map(r => '・' + r.join('　')).join('\n') + '\n\n4週間後に、自動で帰ってきます。\n給料は、いままでどおり「' + b.name + '」がはらいます。', '送る', () => aidSend(cs, parts, n)) };
  }), listBox([['うちの社員', menText(b.n + 1) + (awayOf(b) ? '\nうち応援 ' + menText(awayOf(b)) : '')], ['うちの仕事', loadWord(b)]])); setFree('まとめて手を打つ', aidMany);
}
function aidSend(cs, parts, n) {
  const b = S.biz, was = grpIn(b); if (n > helpFree(b) || cs.some(helping)) return aidMany(); cs.forEach((c, i) => helpPut(c, parts[i])); S.log.push(coNames(cs) + 'へ、社員' + menText(n) + 'が応援に行った');
  aidDone(b, menText(n) + 'が出発した', '「いってきます！」\n駅のホームが、うちの社員でいっぱいになった。', was, [['応援の社員', menText(awayOf(b))]]);
}
