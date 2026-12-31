// グループの会社の業績：会社ごとに、月ごとの売上・費用・利益が変わる。グループに入るお金は、利益の3割
// 保存はしない。会社と月から、いつも同じ数字が出る（作った会社だけ、人数のうつりかわりを f.men に6か月ぶん残す）
const SHARE = 0.3, SHARE_DAYS = 20, GAIN = GRP_DAY * SHARE_DAYS / SHARE, bigMen = n => n <= BIG_MEN ? n : BIG_MEN + (n - BIG_MEN) * 0.55;       // GAIN=社員1人あたりの、ふつうの月の利益 / bigMen=2万人をこえた分は、利益がのびにくい
const CO_WAVE = { sier: 0.25, inhouse: 0.18, big: 0.2, consul: 0.35, web: 0.45, venture: 0.75, game: 0.8 };       // 仕事の種類ごとの、波の大きさ
const CO_NEWS = {
  sier: ['大きなシステムの納品が重なって、いそがしい月になりました。', 'つぎの案件が始まるまで、少し手が空いています。'], inhouse: ['使いやすくしたしくみが、社内で好評です。', '古い機械の入れかえに、お金がかかりました。'],
  big: ['長いおつきあいのお客さまから、追加の注文がありました。', '新しい案件の準備に、人手がかかっています。'], consul: ['むずかしい相談がまとまって、つぎの紹介もいただきました。', '相談の数が、いつもより少なめでした。'],
  web: ['アプリの新しい機能が話題になって、使う人がふえました。', '広告にお金をかけて、いまは種まきの時期です。'], venture: ['新しいサービスに、申しこみがつづいています！', '挑戦をつづけていて、費用が先に出ています。'], game: ['新作がよく売れています！ 開発室がにぎやかです。', '新作を作っているところで、発売はもう少し先です。'],
};
const grpMonth = () => Math.floor((townDay() - 1) / 28), monthName = m => townMonth(m * 28 + 1) + '月';
function coTone(c, m) {       // 調子：1がふつう。ゆっくりした波と、月ごとの小さなゆれ
  const s = c.firm ? S.firms[c.id - BASE_CO].born + 500 : c.id + 1, w = CO_WAVE[c.type] || 0.3;
  return Math.max(0.15, 1 + w * (Math.sin(m * (0.8 + rnd(s, 3) * 0.5) + rnd(s, 7) * 6.28) * 0.65 + (rnd(s, m) - 0.5) * 0.7));
}
function menAt(c, ago) { const m = grpMonth() - ago; if (ago && !c.firm) return Math.max(1, c.people - Object.entries(aidOf(c).hire || {}).reduce((a, [k, n]) => a + (+k > m ? n : 0), 0)); const l = c.firm && S.firms[c.id - BASE_CO].men || []; return !ago || !c.firm ? c.people : l[l.length - ago] || Math.max(1, Math.round(c.people / Math.pow(1.05, ago))); }
function coMonth(c, ago) {
  const m = grpMonth() - (ago || 0), n = c.firm && m < Math.floor((S.firms[c.id - BASE_CO].born - 1) / 28) ? 0 : menAt(c, ago || 0),       // できる前の月は0
    tone = coTone(c, m) + adUp(c, m) + helpUp(c, m), job = jobGain(c, m), gain = bigMen(n) * GAIN * tone * (1 + gearUp(c, m) + ownUp(c)) + job, pay = n * c.pay * 1e4 / 12 * 1.16, etc = pay * 0.25 + n * 80000;       // 1.16=会社がはらう保険料など
  return { m, tone, gain, job, pay, etc, sales: gain + pay + etc };
}
const coDay = c => Math.round(coMonth(c).gain * SHARE / SHARE_DAYS / 100) * 100, toneWord = t => t > 1.25 ? '絶好調' : t > 1.07 ? '好調' : t > 0.9 ? 'ふつう' : t > 0.65 ? 'ひと休み' : '苦戦中';
const grpGain = (gid, ago) => grpList(gid).reduce((a, c) => a + coMonth(c, ago).gain, 0);
const vsText = (a, b) => { const p = Math.round((a / b - 1) * 100); return !b ? '前の月の記録はまだない' : p > 0 ? '前の月より +' + p + '%' : p < 0 ? '前の月より ' + p + '%' : '前の月と同じくらい'; };
// 6か月の利益のグラフ。いちばん右が今月（見こみ）
function gainBars(at) {
  const l = [5, 4, 3, 2, 1, 0].map(k => [grpMonth() - k, at(k)]), top = Math.max(...l.map(x => x[1])), box = el('div', 'gains');
  l.forEach(([m, v], i) => { const d = el('div', i === 5 ? 'now' : ''), bar = el('i'); bar.style.height = Math.max(3, v / top * 64) + 'px'; d.append(el('b', '', bigYen(v).replace(/[円,]/g, '')), bar, el('span', '', i === 5 ? '今月' : monthName(m))); box.append(d); });
  return box;
}
const gainRows = c => { const a = coMonth(c), b = coMonth(c, 1); return [['今月の利益（見こみ）', bigYen(a.gain) + '\n' + vsText(a.gain, b.gain)], ['先月の利益', bigYen(b.gain)]]; };
// 会社を訪ねたときだけ聞ける、くわしい話
function coReport(c) {
  const a = coMonth(c), body = el('div'), news = CO_NEWS[c.type] || CO_NEWS.sier;
  body.append(el('p', 'say', '「' + (a.tone > 1.07 ? news[0] : a.tone > 0.9 ? 'いつもどおり、落ちついて仕事ができています。' : news[1]) + '」'), el('h3', 'part', '6か月の利益（円）'), gainBars(k => coMonth(c, k).gain), el('h3', 'part', '今月の内わけ（見こみ）'),
    listBox([['売上', bigYen(a.sales)], ...(a.job ? [['うち、わたした仕事の利益', bigYen(a.job)]] : []), ['人にかかるお金', '-' + bigYen(a.pay)], ['家賃や機械など', '-' + bigYen(a.etc)], ['のこる利益', bigYen(a.gain) + '\n売上の' + Math.round(a.gain / a.sales * 100) + '%'], ['社員1人あたりの利益', bigYen(a.gain / c.people)], ['グループに入るお金（1日）', '+' + bigYen(coDay(c)) + '\n利益の3割']]));
  sheet(c.name + 'の業績', '調子：' + toneWord(a.tone), [{ label: '見学にもどる', main: 1, on: tourCard }], body); setFree(c.name, tourCard);
}
