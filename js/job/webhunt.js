// 家のパソコンでの就活：会社さがし、ES、オンライン説明会、オンライン面接
const isLast = c => S.hunt.apps[c.id].st === 'iv2';
// 一次面接はオンラインOK。最後の面接は会社へ行く（ほぼリモートの会社だけは、最後までオンライン）
const onlineOk = c => { const a = S.hunt.apps[c.id]; return !!a && /^iv/.test(a.st) && (!isLast(c) || c.style === 'remote'); };
const ivName = c => IV_NAMES[ivNo(S.hunt.apps[c.id])];

function webHome() {
  const iv = COMPANIES.filter(onlineOk), opts = iv.map(c => ({ label: c.name + 'の' + ivName(c), note: officeHours() ? S.sta < 10 ? '体力が足りない' : 'オンライン 50分' : '平日9〜18時', main: 1, off: !officeHours() || S.sta < 10, on: () => interview(c) }));
  opts.push(...esOption(iv.length ? 0 : 1), ...bulkOption());
  opts.push({ label: 'いま応募できる会社', note: openCount() + '社', on: () => webList('open') });
  opts.push({ head: '業界でさがす（応募できる数）' }, ...kindRows(FIELDS, l => l.filter(canApply).length, webList));
  sheet('就活サイト', '家のパソコンで会社をさがせます。ES、説明会、最終より前の面接はオンラインでOK。最終面接は会社へ行きます。\n一度落ちた会社には、もう応募できません。', opts.concat({ label: 'パソコンを閉じる', on: () => enterHome() })); setFree('わが家', enterHome);
}
function webList(k) {
  if (k === 'it') { sheet('IT企業', FIELD_ABOUT, kindRows(IT_TYPES, l => l.filter(canApply).length, webList).concat({ label: '就活サイトにもどる', main: 1, on: webHome })); return setFree('就活サイト', webHome); }
  const list = COMPANIES.filter(c => k === 'open' ? canApply(c) : c.type === k).sort((a, b) => a.need - b.need), b = { web: k };
  sheet(k === 'open' ? 'いま応募できる会社' : CO_TYPES[k].name, k === 'open' ? '入りやすい順にならんでいます。' : CO_TYPES[k].about, (k === 'open' ? bulkOption() : []).concat(list.map(c => ({ label: c.name, note: appState(c) + (S.likes.includes(c.id) ? ' ★' : '') + '\n' + (k === 'open' ? CO_TYPES[c.type].name : '平均' + c.pay + '万円'), on: () => coDetail(c, b) }))).concat(IT_TYPES.includes(k) ? { label: 'IT企業の一覧にもどる', main: 1, on: () => webList('it') } : { label: '就活サイトにもどる', main: 1, on: webHome })); IT_TYPES.includes(k) ? setFree('IT企業', () => webList('it')) : setFree('就活サイト', webHome);
}
// ビデオ通話の画面
function callView(c, who, tag) {
  const cvs = document.createElement('canvas'); cvs.width = 720; cvs.height = 270; const g = cvs.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#2c3350'; g.fillRect(0, 0, 360, 135);
  const boss = who || teamOf(c)[7].p, back = new Mesh(); back.box(-3, 0, -1.2, 3, 3, -1, [0.93, 0.95, 0.97]); back.box(-1, 0.5, -1, -0.5, 1.25, -0.8, [0.72, 0.56, 0.4]); [0.55, 0.78, 1].forEach((y, i) => back.box(-0.96, y, -0.82, -0.6 - i * 0.05, y + 0.15, -0.76, [[0.2, 0.42, 0.72], [0.85, 0.36, 0.2], [0.93, 0.72, 0.26]][i])); back.ball(0.85, 0.75, -0.8, 0.18, 0.35, 0.15, [0.36, 0.68, 0.2], 9, 6);
  [[boss, 8, CO_TYPES[c.type].c, tag || '面接官'], [LOOKS.suit, 184, '#cfe0f0', S.gen > 1 ? S.hero.name : 'あなた']].forEach(([p, x, bg, name]) => {
    g.save(); rr(g, x, 8, 168, 119, 8, bg); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, 8, 168, 119);
    g.drawImage(drawStill(document.createElement('canvas'), 504, 357, [{ o: back }].concat(bodyParts(p, 0, 0, 0, 0, 1.25)), { x: 0, y: 0.8, z: 0, yaw: 0, pitch: 0.04, dist: 2.3, tan: 0.25 }, { R: 4, bg: rgb(bg) }), x, 8, 168, 119);
    rr(g, x + 6, 108, 46, 15, 4, 'rgba(30,36,66,.75)'); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + 29, 116); g.restore();
  });
  return cvs;
}
