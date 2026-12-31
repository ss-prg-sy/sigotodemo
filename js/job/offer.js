// 内定先の募集要項と、2社をならべた比較。数字はすべて、ゲームの中で実際にもらえる額・時間と同じ計算
const JOB_TEXT = {
  big: ['大きな案件の計画づくりから、協力会社との調整まで。資料と打合せが多め。', '配属は全国の案件ごと。数年ごとに、担当するお客さまが変わる。'],
  sier: ['お客さまのシステムの設計・開発・テスト・運用。手を動かす仕事が多め。', '案件ごとにチームを組む。早いうちから、いろいろな工程を経験できる。'],
  web: ['自社サービスの新機能づくりと改善。使う人の声を見て、毎週直していく。', '企画・デザイン・開発が1つのチーム。長く同じサービスを育てる。'],
  venture: ['企画も開発も問い合わせ対応も。決まった担当はなく、必要なことを何でも。', '少人数なので、1年目から大事な部分をまかされる。'],
  inhouse: ['社員が使うシステムの選定・導入・運用。「使い方がわからない」にも対応。', '現場の部署と近い。外の会社に開発を頼み、まとめる役も。'],
  consul: ['お客さまの課題を聞き取り、解決の道筋を資料にまとめて提案する。', '数か月ごとにお客さまが変わる。打合せと資料づくりが中心。'],
  game: ['ゲームの開発とテスト。動きや手ざわりを、納得いくまで調整する。', '作品ごとにチームを組む。発売前は、とくにいそがしい。'],
};
// その会社で、自分がもらう条件（就活＝1年目の開発 / 転職＝内定の条件 / いまの会社＝いまの条件）
function termsOf(c) {
  const a = hunting() || c === myCo() ? null : chOf(c), k = hunting() ? 'dev' : a ? a.role : S.role, sal = hunting() ? 1 : a ? a.sal || 1 : S.sal, g = hunting() ? 0 : rankIdx();
  const day = dayPayOf(c, k, sal, g), st = STYLE[c.style], from = c.start || WORK_START;
  return { k, year: yearPay(c, k, sal, g), day, home: c.home, bonus: Math.round(day * c.bonus / 100) * 100, month: day * 20 + c.home, remote: st.days || 0,
    hours: st.flex ? '10時までに出社\n9時間後に帰れる' : clockText(from) + '〜' + clockText(c.end || 18 * 60) };
}
const offerPool = () => hunting() ? offers() : chOpen().filter(c => chOf(c).st === 'offer');
const takeOffer = c => hunting() ? sure(c.name + 'に入る？', '就活はここで終わり、つぎの月曜から働きはじめます。\nほかの会社の選考と内定は、おことわりします。', 'この会社に入る', () => join(c)) : chOffer(c);

function recruit(c) {
  const t = termsOf(c), T = JOB_TEXT[c.type], body = el('div'), sum = Object.values(c.mix).reduce((a, b) => a + b, 0), warn = [];
  if (c.busy >= 4) warn.push('いそがしい会社です。仕事の日は、体力がへりやすくなります。'); if (c.stable <= 2) warn.push('会社の規模が小さく、安定は低めです。');
  if (c.wage === 'annual') warn.push('残業代は出ません。かわりに、できばえの手当が大きめです。'); if (c.wage === 'fixed') warn.push('残業代は、4週ごとに' + FIXED_OT + '回をこえたぶんから出ます。'); if (!c.bonus) warn.push('ボーナスはありません。');
  const part = (h, rows) => body.append(el('h3', 'part', h), Array.isArray(rows) ? listBox(rows) : el('p', 'say', rows));
  part('仕事の中身', T[0] + '\n' + T[1]);
  part('まかされる仕事の割合（' + roleTag('dev', c) + 'の場合）', Object.keys(c.mix).sort((a, b) => c.mix[b] - c.mix[a]).map(k => [jobOf(k, c).name, Math.round(c.mix[k] / sum * 100) + '%']));
  part('お金', [[hunting() ? '1年目の年収' : 'あなたの年収', t.year + '万円'], ['1日のきほん給', yen(t.day)], ['4週ごとのめやす', yen(t.month)], ['住宅手当（4週ごと）', c.home ? yen(c.home) : 'なし'], ['ボーナス（8週ごと）', t.bonus ? yen(t.bonus) : 'なし'], ['残業代', WAGE[c.wage]], ['社員の平均年収', c.pay + '万円']]);
  part('働き方', [['勤務地', c.bld.name + ' ' + c.floor + '階'], ['時間', t.hours], ['リモート', t.remote >= 5 ? 'ほぼ毎日できる' : t.remote ? '週' + t.remote + '日まで' : 'なし'], ['休み', restText(c)], ['有休', '入社した日に' + restFirst(c) + '日\n1年でさらに' + restYear(c, 0) + '日'], ['いそがしさ', dots(c.busy)]]);
  part('会社のこと', [['社員', c.people.toLocaleString('ja-JP') + '人'], ['立場（商流）', FLOW[c.flow]], ['担当する工程', phaseText(c)], ['成長できる', dots(c.grow)], ['安定', dots(c.stable)]]);
  part('大切にしていること', VALUE[c.type]);
  if (warn.length) part('入る前に知っておきたいこと', warn.map(w => '・' + w).join('\n'));
  sheet(c.name + '　募集要項', CO_TYPES[c.type].name + (c === myCo() && !hunting() ? '（いまの会社）' : '') + '\n「' + c.catchy + '」', (offerPool().length + (hunting() ? 0 : 1) > 1 ? [{ label: 'ほかの会社とくらべる', main: 1, on: () => compareOffers(c) }] : []).concat(offerPool().includes(c) ? { label: hunting() ? 'この会社に入る' : '内定の返事をする', on: () => takeOffer(c) } : []).concat(hunting() && offerPool().includes(c) ? declineOption(c) : []), body);
}

// 2社をならべてくらべる。3社以上あるときは、上の名前をタップして入れかえる
function compareOffers(first) {
  const pool = offerPool().concat(hunting() ? [] : [myCo()]), body = el('div'), chips = el('div', 'chips'), box = el('div', 'versus'), acts = el('div', 'opts');
  let on = (first && pool.includes(first) ? [first] : []).concat(pool.filter(c => c !== first)).slice(0, 2);
  const num = (h, f, show, low) => ({ h, show: c => show(f(c)), v: c => low ? -f(c) : f(c) }), txt = (h, show) => ({ h, show });
  const rows = [
    num(hunting() ? '1年目の年収' : 'あなたの年収', c => termsOf(c).year, v => v + '万円'), num('平均年収', c => c.pay, v => v + '万円'), num('4週ごとのめやす', c => termsOf(c).month, yen), num('住宅手当', c => c.home, v => v ? yen(v) : 'なし'),
    num('ボーナス（8週ごと）', c => termsOf(c).bonus, v => v ? yen(v) : 'なし'), txt('残業代', c => WAGE[c.wage]), num('リモート', c => termsOf(c).remote, v => v >= 5 ? 'ほぼ毎日' : v ? '週' + v + '日' : 'なし'), txt('時間', c => termsOf(c).hours), txt('休み', restText), num('有休（入社した日）', restFirst, v => v + '日'),
    num('いそがしさ', c => c.busy, dots, 1), num('成長できる', c => c.grow, dots), num('安定', c => c.stable, dots), txt('工程', phaseText), txt('立場', c => FLOW[c.flow]), txt('多い仕事', c => jobOf(Object.keys(c.mix).sort((a, b) => c.mix[b] - c.mix[a])[0], c).name), txt('勤務地', c => c.bld.name), txt('社員', c => c.people.toLocaleString('ja-JP') + '人'),
  ];
  const draw = () => {
    chips.replaceChildren(...pool.map(c => { const b = el('button', on.includes(c) ? 'on' : '', c.name + (c === myCo() && !hunting() ? '（いま）' : '')); b.setAttribute('aria-pressed', on.includes(c)); b.onclick = () => { if (!on.includes(c)) { on = [on[1], c]; draw(); } }; return b; }));
    chips.hidden = pool.length < 3; box.replaceChildren(el('span'), ...on.map(c => el('b', 'who', c.name)));
    rows.forEach(r => { box.append(el('span', '', r.h)); const v = r.v ? on.map(r.v) : [0, 0]; on.forEach((c, i) => box.append(el('div', v[i] > v[1 - i] ? 'good' : '', r.show(c)))); });
    acts.replaceChildren(...on.map(c => { const b = el('button'); b.append(el('span', '', c.name), el('small', '', '募集要項を読む')); b.onclick = () => recruit(c); return b; }), ...on.filter(c => offerPool().includes(c)).map(c => { const b = el('button', 'main'); b.append(el('span', '', c.name + (hunting() ? 'に入る' : 'に返事をする'))); b.onclick = () => takeOffer(c); return b; }));
  };
  draw(); body.append(chips, box, acts);
  sheet('内定先をくらべる', (pool.length > 2 ? '会社の名前をタップすると、入れかえられます。\n' : '') + '色つきは、数字がよいほう。どちらが合うかは、あなたしだい。', null, body);
}
const compareOption = main => offerPool().length + (hunting() ? 0 : 1) > 1 && offerPool().length ? [{ label: '内定先をくらべる', note: hunting() ? offerPool().length + '社' : 'いまの会社とも', main, on: () => compareOffers() }] : [];
