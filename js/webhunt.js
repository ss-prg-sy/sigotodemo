// 家のパソコンでの就活：会社さがし、ES、オンライン説明会、オンライン面接
const isLast = c => S.hunt.apps[c.id].st === 'iv2' || !twoStage(c);
// 一次面接はオンラインOK。最後の面接は会社へ行く（ほぼリモートの会社だけは、最後までオンライン）
const onlineOk = c => { const a = S.hunt.apps[c.id]; return !!a && /^iv/.test(a.st) && (!isLast(c) || c.style === 'remote'); };
const ivName = c => isLast(c) ? twoStage(c) ? '最終面接' : '面接' : '一次面接';

function webHome() {
  const iv = COMPANIES.filter(onlineOk), opts = iv.map(c => ({ label: c.name + 'の' + ivName(c), note: officeHours() ? S.sta < 10 ? '体力が足りない' : 'オンライン 50分' : '平日9〜18時', main: 1, off: !officeHours() || S.sta < 10, on: () => interview(c) }));
  opts.push({ label: 'いま応募できる会社', note: openCount() + '社', main: iv.length ? 0 : 1, on: () => webList('open') });
  Object.keys(CO_TYPES).forEach(k => opts.push({ label: CO_TYPES[k].name, note: '応募できる ' + COMPANIES.filter(c => c.type === k && canApply(c)).length + '/' + COMPANIES.filter(c => c.type === k).length + '社', on: () => webList(k) }));
  sheet('就活サイト', '家のパソコンで会社をさがせます。ES、説明会、一次面接はオンラインでOK。最終面接は会社へ行きます。', opts.concat({ label: 'パソコンを閉じる', on: () => enterHome() }));
}
function webList(k) {
  const list = COMPANIES.filter(c => k === 'open' ? canApply(c) : c.type === k).sort((a, b) => a.need - b.need), b = { web: k };
  sheet(k === 'open' ? 'いま応募できる会社' : CO_TYPES[k].name, k === 'open' ? '入りやすい順にならんでいます。' : CO_TYPES[k].about, list.map(c => ({ label: c.name, note: appState(c) + (S.likes.includes(c.id) ? ' ★' : '') + '\n' + (k === 'open' ? CO_TYPES[c.type].name : c.pay + '万円'), on: () => coDetail(c, b) })).concat({ label: '就活サイトにもどる', main: 1, on: webHome }));
}
// ビデオ通話の画面
function callView(c) {
  const cvs = document.createElement('canvas'); cvs.width = 720; cvs.height = 270; const g = cvs.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#2c3350'; g.fillRect(0, 0, 360, 135);
  const boss = (c.id === MY_FIRST ? STAFF[7].p : { c: LOOK_C[(35 + c.id) % 14], hair: LOOK_H[(21 + c.id) % 8] });
  [[boss, 8, CO_TYPES[c.type].c, '面接官'], [S.hero, 184, '#cbb893', 'あなた']].forEach(([p, x, bg, name]) => {
    g.save(); rr(g, x, 8, 168, 119, 8, bg); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, 8, 168, 119);
    const m = x + 84; rr(g, m - 38, 92, 76, 60, 24, p.c); g.fillStyle = p.hair; g.beginPath(); g.arc(m, 62, 30, 0, 7); g.fill();
    g.fillStyle = '#f3cfae'; g.beginPath(); g.ellipse(m, 69, 23, 22, 0, 0, 7); g.fill(); g.fillStyle = '#33272a'; [-9, 9].forEach(d => { g.beginPath(); g.arc(m + d, 69, 2.6, 0, 7); g.fill(); });
    g.strokeStyle = '#a5604c'; g.lineWidth = 2; g.beginPath(); g.arc(m, 76, 5, 0.3, 2.8); g.stroke();
    rr(g, x + 6, 108, 46, 15, 4, 'rgba(30,36,66,.75)'); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, x + 29, 116); g.restore();
  });
  return cvs;
}
