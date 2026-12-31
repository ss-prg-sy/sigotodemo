// 転職：職務経歴書 → 応募かスカウト → 面接 → 年収交渉 → 退職のあいさつ → つぎの会社へ
// S.cv = { p: 出来(0〜3), day, role } / S.sal = 給料の個人倍率 / S.coDay = 入社した日 / S.hist = これまでの会社 / S.rec = 実績
// S.ch = { apps: { 会社: { st, day, ok, role, scout, sal, tried } }, scouts: [{ c, role, day }], plan: { c, role, sal, day, hand }, kept: 引き止めに応じた日 }
const CH_LIMIT = 7, SAL_MAX = 1.4;
const tenure = () => S.day - S.coDay, allStars = () => Object.values(S.sk).reduce((a, b) => a + b, 0);
const cvPt = () => !S.cv ? 0 : Math.max(0, S.cv.p - (S.day - S.cv.day > 56 || S.cv.role !== S.role ? 1 : 0));   // 古くなると、少し弱くなる
const market = () => Math.round(S.exp * (0.85 + cvPt() * 0.07) + Math.min(120, allStars()));                      // 市場での評価
const fitOf = c => market() / Math.max(c.need, 120);
const seatIn = (k, c) => !noSeat(k, c);
// 応募できる職種：いまの職種、ひとつ上、開発
function rolesFor(c) {
  const up = S.role === 'pl' && rankIdx() >= 3 ? 'pm' : ['dev', 'infra', 'qa'].includes(S.role) && rankIdx() >= 2 && sk('order') + sk('talk') >= 16 ? 'pl' : null;
  return [...new Set([S.role, up, didRole('pm') && 'pm', didRole('pl') && 'pl', 'dev'])].filter(k => k && seatIn(k, c));
}
// 上流の会社は、段取りや打合せの経験を見る。ほかの会社は、テストや運用の経験も見る
const upperStars = () => ['order', 'talk', 'assign', 'estimate', 'steer', 'pitch'].reduce((a, k) => a + sk(k), 0);
const skillFit = c => Math.min(6, (c.phase === 'up' || c.phase === 'high' ? upperStars() : allStars()) / 12);
const chScore = (c, a, n) => n + clamp((fitOf(c) - 1) * 40, -20, 6) + cvPt() * 2 + skillFit(c) + (a.scout ? 5 : 0) - (a.role === S.role ? 0 : 5) - (tenure() < 28 ? 8 : 0);
// 自分で作って、ゆずった会社。書類も面接もなしで、いつでももどれる
const myFirm = c => !!c.firm && S.firms[c.id - BASE_CO].gen === S.gen;
function rejoin(c, k) { S.ch.scouts = S.ch.scouts.filter(s => s.c !== c.id); S.ch.apps[c.id] = { st: 'offer', day: S.day, role: k, sal: 1, room: 0.08 }; chOffer(c); }
const canCh = c => c !== myCo() && !myFirm(c) && !isNg(c) && fitOf(c) >= 0.72 && rolesFor(c).length > 0;
const dayPayAt = (c, k, sal) => dayPayOf(c, k, sal, rankIdx());
const chOf = c => S.ch.apps[c.id], chOpen = () => Object.keys(S.ch.apps).map(i => COMPANIES[i]);
const chLast = c => chOf(c).st === 'iv2';
const chOnline = c => !chLast(c) || c.style === 'remote';
const chIv = c => !!chOf(c) && !myFirm(c) && /^iv/.test(chOf(c).st);
const chName = c => IV_NAMES[ivNo(chOf(c))];
const chTime = () => !isWeekend() && (S.worked || bossFree() || isHoliday()) && S.t >= 9 * 60 && S.t < 20.5 * 60;       // 仕事のあとか、有休の日か、平日の休み
const guestNow = () => hunting() || S.visit != null || S.leaving != null || tour != null;                   // よその会社に来ている
const chSpot = () => !hunting() && chTime() ? chOpen().find(c => chIv(c) && !chOnline(c)) : null;

function chState(c) {
  if (c === myCo()) return '在籍中';
  if (S.ch.plan) return S.ch.plan.c === c.id ? '入社まであと' + (S.ch.plan.day - S.day) + '日' : '—';
  const a = chOf(c);
  if (myFirm(c) && !(a && a.st === 'offer')) return '自分が作った会社・面接なし';
  if (isNg(c)) return 'お見送り（もう応募できない）';
  if (!a || a.st === 'no' && S.day >= a.day + 14) return !rolesFor(c).length ? '募集がない' : S.ch.scouts.some(s => s.c === c.id) ? 'スカウトあり' : fitOf(c) >= 1 ? '十分ねらえる' : canCh(c) ? '背のびすれば届く' : 'まだ遠い';
  return { doc: '書類の結果待ち', iv1: IV_NAMES[ivNo(a)] + 'へ', iv2: '最終面接へ', wait: '面接の結果待ち', offer: '内定（返事まであと' + (a.day + CH_LIMIT - S.day) + '日）', no: 'お見送り' }[a.st];
}

// ---- 職務経歴書 ----
const topJobs = () => Object.keys(S.sk).filter(k => JOBS[k]).sort((a, b) => sk(b) - sk(a));
function writeCV() {
  const top = topJobs()[0], weeks = Math.max(1, Math.floor(tenure() / 7)), r = S.rec, job = top ? jobName(top).split('：')[0] : '社内の仕事';
  const result = r.clean ? '「' + r.rel + '件の' + wordOf().rel + 'に参加。うち' + r.clean + '件は、最後まで' + wordOf().fire + 'なしで終えました」' : r.saved ? '「' + wordOf().burnt + 'で原因を分けて整理し、' + r.saved + '回おさめました」' : r.rel ? '「' + r.rel + '件の' + wordOf().rel + 'に参加し、手順を記録に残しました」' : '「' + job + 'を担当。手順を表にまとめ、だれでもできるようにしました」';
  playQuiz('職務経歴書', '会って話したくなる書き方を選ぼう。本当のことを、具体的に。', [
    { why: '職種・期間・得意なことが、3行でわかる。幅広い・何でも、だけでは印象に残らない。', q: 'はじめの3行（要約）', a: ['「' + myCo().name + 'で' + role().name + 'を担当して' + weeks + '週間。とくに' + job + 'の経験があります」', '「' + myCo().name + 'で' + role().name + 'を担当し、幅広い仕事を経験しました」', '「' + weeks + '週間、無遅刻で、任された仕事をすべてやりとげました」', '「' + job + 'のほか、できることが10こ以上あります。くわしくは面接で」'] },
    { why: '数や手順のように、あとから確かめられる事実が強い。人からの評価や気持ちだけでは、伝わりにくい。', q: 'いちばんの実績', a: [result, '「' + job + 'を担当し、上司から高く評価されました」', '「むずかしい案件でも、最後まであきらめずに取り組みました」', '「会社の売上が伸びた時期に、中心のチームで働きました」'] },
    { why: '「いつ・何に使うか」まで書くと、入ったあとの姿が目にうかぶ。', q: 'つぎの会社で生かせること', a: ['「' + job + 'で身につけたやり方を、最初の1か月で' + (upperStars() > allStars() / 2 ? '要件の整理' : '品質の見える化') + 'に生かします」', '「' + job + 'の経験を生かして、すぐに活躍します」', '「学ぶ意欲があり、どんな仕事にも前向きに挑戦します」', '「今の会社のやり方を、そのまま持ちこめます」'] },
  ], 0, p => {
    const first = !S.cv; S.cv = { p, day: S.day, role: S.role }; S.visited.cv = 1; S.t += 60; addSta(-6); S.log.push('職務経歴書を' + (first ? '書いた' : '書きなおした')); updateHud();
    sheet('職務経歴書ができた', (p >= 3 ? '読みやすくて、具体的。自信をもって出せる。' : p >= 2 ? 'いい感じ。もう少し具体的だと、もっと強い。' : '書けたけれど、少しぼんやりしている。明日、書きなおせる。') + (first ? '\n\n転職サイトに登録しました。平日の朝に、スカウトが届くことがあります。' : ''), [{ label: '会社をさがす', main: 1, on: chHome }], cvBody());
  });
}
function cvBody() {
  const d = el('div'), r = S.rec, tops = topJobs().slice(0, 3).map(k => jobName(k).split('：')[0] + ' 星' + sk(k));
  d.append(starsBox(Math.floor(cvPt())), listBox([['職種', titleNow() + '（' + role().name.replace(/（.*/, '') + '）'], ['得意な仕事', tops[0] || 'これから'], [wordOf().rel, r.rel + '件（' + wordOf().fire + 'なし ' + r.clean + '件）'], ['おさめた' + wordOf().fire, r.saved + '回'], ['市場での評価', String(market())]]));
  if (S.hist.length) d.append(el('p', 'say', 'これまで：' + S.hist.map(h => (h.n || COMPANIES[h.c].name) + '（' + Math.max(1, Math.round(h.d / 7)) + '週）').join(' → ')));
  return d;
}

// ---- 転職サイト（家のパソコン） ----
function chHome() {
  if (S.ch.plan) return chNote(true);
  const iv = chOpen().filter(c => chIv(c) && chOnline(c)), opts = iv.map(c => ({ label: c.name + 'の' + chName(c), note: chTime() ? S.sta < 8 ? '体力が足りない' : 'オンライン 50分' : '平日の仕事のあと', main: 1, off: !chTime() || S.sta < 8, on: () => chInterview(c, true) }));
  chOpen().filter(c => chOf(c).st === 'offer').forEach(c => opts.push({ label: c.name + 'の内定', note: chState(c), main: 1, on: () => coDetail(c, { web: 'open' }) }));
  opts.push({ label: S.cv ? '職務経歴書を書きなおす' : '職務経歴書を書く', note: S.visited.cv ? '今日はもう書いた' : S.sta < 6 ? '体力が足りない' : '60分 / 体力-6', main: S.cv ? 0 : 1, off: !!S.visited.cv || S.sta < 6, on: writeCV });
  COMPANIES.filter(c => c !== myCo() && myFirm(c) && !(chOf(c) && chOf(c).st === 'offer')).forEach(c => opts.push({ label: '「' + c.name + '」にもどる', note: '自分が作った会社\n書類も面接もなし', main: 1, on: () => coDetail(c, { web: 'open' }) }));
  if (S.cv) {
    if (S.ch.scouts.length) opts.push({ label: '届いているスカウト', note: S.ch.scouts.length + '通', main: 1, on: () => chList('scout') });
    opts.push(...bulkOption());
    opts.push({ label: 'いま応募できる会社', note: COMPANIES.filter(canCh).length + '社', on: () => chList('open') });
    opts.push({ head: '業界でさがす（応募できる数）' }, ...kindRows(FIELDS, l => l.filter(canCh).length, chList));
  }
  sheet('転職サイト', S.cv ? (tenure() < 28 ? '入社して4週間たたないうちは、「すぐ辞めるかも」と心配されて、少し不利です。' : '最終より前の面接はオンライン。最終面接は、仕事のあとか有休の日に会社へ行きます。') + '\n一度落ちた会社には、もう応募できません。' : 'まずは職務経歴書から。これまでの仕事を、書き出してみよう。', opts.concat({ label: 'パソコンを閉じる', on: () => enterHome() }), S.cv ? cvBody() : null); setFree('わが家', enterHome);
}
function chList(k) {
  if (k === 'it') { sheet('IT企業', FIELD_ABOUT, kindRows(IT_TYPES, l => l.filter(canCh).length, chList).concat({ label: '転職サイトにもどる', main: 1, on: chHome })); return setFree('転職サイト', chHome); }
  const list = (k === 'scout' ? S.ch.scouts.map(s => COMPANIES[s.c]) : COMPANIES.filter(c => k === 'open' ? canCh(c) : c.type === k)).sort((a, b) => b.pay - a.pay);
  sheet(k === 'scout' ? '届いているスカウト' : k === 'open' ? 'いま応募できる会社' : CO_TYPES[k].name, k === 'scout' ? '書類選考なしで、面接に進めます。返事は7日以内に。' : k === 'open' ? '平均年収が高い順。' : CO_TYPES[k].about, (k === 'open' ? bulkOption() : []).concat(list.map(c => ({ label: c.name, note: chState(c) + (S.likes.includes(c.id) ? ' ★' : '') + '\n' + FLOW[c.flow] + '・平均' + c.pay + '万円', on: () => coDetail(c, { web: k }) }))).concat(IT_TYPES.includes(k) ? { label: 'IT企業の一覧にもどる', main: 1, on: () => chList('it') } : { label: '転職サイトにもどる', main: 1, on: chHome })); IT_TYPES.includes(k) ? setFree('IT企業', () => chList('it')) : setFree('転職サイト', chHome);
}
// 会社の画面：いまの会社とくらべる表
function chCompare(c) {
  if (c === myCo()) return null;
  const k = seatIn(S.role, c) ? S.role : 'dev', d = el('div'), up = x => { const m = x.mix, all = m.order + m.talk + m.bug + m.server; return Math.round((m.order + m.talk) / all * 100); }, now = myCo();
  d.append(el('p', 'gift', 'いまの会社とくらべると'), listBox([['商流', FLOW[now.flow] + ' → ' + FLOW[c.flow]], ['上流の仕事（段取り・打合せ）', up(now) + '% → ' + up(c) + '%'], ['あなたの年収', yearPay(now, S.role, S.sal) + '万円 → ' + yearPay(c, k, 1) + '万円'], ['1日のきほん給', yen(dayPay(rankIdx())) + ' → ' + yen(dayPayAt(c, k, 1))], ['PMの席', (seatIn('pm', now) ? 'ある' : 'ない') + ' → ' + (seatIn('pm', c) ? 'ある' : 'ない')]]));
  return d;
}
function chOptions(c, b) {
  if (c === myCo() || S.ch.plan) return [];
  const a = chOf(c), sc = S.ch.scouts.find(s => s.c === c.id), opts = [];
  if (a && a.st === 'offer') return [{ label: '内定の返事をする', note: '年収 ' + yearPay(c, a.role, a.sal) + '万円\n' + roleIn(a.role, c).name.replace(/（.*/, ''), main: 1, on: () => chOffer(c) }];
  if (myFirm(c)) return rolesFor(c).map(k => ({ label: roleIn(k, c).name.replace(/（.*/, '') + 'としてもどる', note: '書類も面接もなし・社長にもどる道も\n年収 ' + yearPay(c, k, 1) + '万円', main: k === S.role, on: () => rejoin(c, k) }));
  if (chIv(c)) return [chOnline(c) ? { label: 'オンラインで' + chName(c) + 'を受ける', note: !b.web ? '家のパソコンで' : chTime() ? '50分' : '平日の仕事のあと', main: 1, off: !b.web || !chTime() || S.sta < 8, on: () => chInterview(c, true) } : { label: '受付へ行く（' + chName(c) + '）', note: b.web || b.note ? c.bld.name + ' ' + c.floor + '階で' : chTime() ? c.floor + '階' : '平日の仕事のあと 20:30まで', main: 1, off: !!b.web || !!b.note || !chTime() || S.sta < 8, on: () => visitCompany(c) }];
  if (isNg(c) || a && !(a.st === 'no' && S.day >= a.day + 14)) return [];
  if (!b.web) return [];
  if (sc) return [{ label: 'スカウトに返事をする', note: roleIn(sc.role, c).name.replace(/（.*/, '') + 'として\n書類選考なし', main: 1, on: () => { S.ch.scouts = S.ch.scouts.filter(s => s !== sc); S.ch.apps[c.id] = { st: 'iv1', day: S.day, role: sc.role, scout: 1 }; S.log.push(c.name + 'のスカウトに返事をした'); toast('面接に進みました'); coDetail(c, b); } }];
  rolesFor(c).forEach(k => opts.push({ label: roleIn(k, c).name.replace(/（.*/, '') + 'で応募する', note: !canCh(c) ? '評価があと' + Math.ceil(Math.max(c.need, 120) * 0.72 - market()) + '必要' : '書類を送る 30分', main: k === S.role, off: !canCh(c) || S.sta < 3, on: () => {
    const x = { st: 'doc', day: S.day, role: k }; x.ok = chScore(c, x, cvPt() * 5) >= 10; S.ch.apps[c.id] = x; S.t += 30; addSta(-3); S.log.push(c.name + 'に応募した'); updateHud(); toast('書類を送りました。結果は平日の朝に'); coDetail(c, b);
  } }));
  return opts;
}

// ---- 面接 ----
const CH_MOTIVE = {
  big: '「お客さまから直接聞いて、大きな仕組みを最初の計画から形にしたいです」', sier: '「近い距離で、お客さまの仕事を最初から最後まで支えたいです」', web: '「納品して終わりではなく、使われ方を見ながら育てたいです」',
  venture: '「担当を決めすぎず、必要なことを何でもやって速く形にしたいです」', inhouse: '「頼まれて作る側から、使う側に立って仕組みを選びたいです」', consul: '「作る前の『何に困っているか』から、いっしょに考えたいです」', game: '「仕事で身につけた作る力を、遊ぶ人の楽しさに使いたいです」',
};
function chInterview(c, online) {
  const a = chOf(c), last = a.st === 'iv2', ttl = (online ? 'オンライン' : '') + chName(c), final = chLast(c);
  const n = a.n || 1, qs = (n === 1 ? shuffle(CH_QS).slice(0, 2) : shuffle(CH_QS).slice(0, 1).concat(shuffle(DEEP_QS).slice(0, last ? 2 : 1))).concat(tenure() < 28 ? SHORT_Q : [], fitQ(c, { q: '「なぜ、うちなんですか」', by: CH_MOTIVE }));
  if (!online) { me.sit = true; }
  playQuiz(ttl, c.name + '（' + roleIn(a.role, c).name.replace(/（.*/, '') + 'の募集）', qs, 34, p => {
    const p3 = p / qs.length * 3; Object.assign(a, { st: 'wait', day: S.day, last: final, ok: chScore(c, a, p3 * 10) >= (last ? 31 : n > 1 ? 29 : 27), p: p3 }); S.t += 50; addSta(-8); addMood(-2); S.log.push(c.name + 'の' + ttl + 'を受けた');
    if (!online) { S.visit = null; S.leaving = c.id; } updateHud();
    sheet('面接おつかれさま', '「結果は、つぎの平日の朝にご連絡します」', [{ label: 'ありがとうございました', main: 1, on: online ? chHome : closeSheet }], starsBox(Math.max(0, Math.floor(p3))));
  }, online ? () => callView(c, null, last ? '役員' : '') : ivStage(teamOf(c)[7].p, last ? '役員' : '面接官'));
}

// ---- 朝：結果とスカウト ----
function chMorning() {
  const mails = []; if (hunting() || S.ch.plan) return mails;
  chOpen().forEach(c => {
    const a = chOf(c);
    if (myFirm(c) && a.st !== 'offer') { delete S.ch.apps[c.id]; return; }        // 前に応募していた分。面接はいらない
    if (a.st === 'offer' && S.day >= a.day + CH_LIMIT) { a.st = 'no'; a.day = S.day; mails.push([c.name, '返事の期限がすぎて、内定はなくなりました']); return; }
    if (isWeekend() || a.st !== 'doc' && a.st !== 'wait') return;
    const met = a.st === 'wait'; a.day = S.day;
    if (!a.ok) { a.st = 'no'; addNg(c); addMood(-5); if (met) S.exp += 5; mails.push([c.name, met ? '今回はご縁がなかった…。聞かれたことをメモした（経験+5）' : '書類で見送り。' + (cvPt() < 3 ? '職務経歴書を、もっと具体的にしてみよう' : '経験を積んで、ほかの会社をねらおう')]); }
    else if (met && a.last) { a.st = 'offer'; a.room = 0.03 + clamp((fitOf(c) - 0.9) * 0.08, 0, 0.05) + (a.scout ? 0.03 : 0) + (a.p >= 2.9 ? 0.02 : 0); a.sal = 1; addMood(18); mails.push([c.name, '内定です！ 年収は' + yearPay(c, a.role, 1) + '万円から。7日以内に返事を（交渉もできます）']); }
    else { const was = met ? IV_NAMES[a.n || 1] : '書類'; if (met) nextIv(c, a); else { a.st = 'iv1'; a.n = 1; } addMood(4); mails.push([c.name, was + ' 通過。つぎの' + chName(c) + '（全部で' + ivRounds(c) + '回）' + (chOnline(c) ? 'は、仕事のあとに家のパソコンで' : 'は、仕事のあとに会社（' + c.bld.name + '）へ')]); }
  });
  S.ch.scouts = S.ch.scouts.filter(s => S.day < s.day + CH_LIMIT && !isNg(COMPANIES[s.c]));
  if (S.cv && !isWeekend() && S.ch.scouts.length < 3 && Math.random() < 0.1 + cvPt() * 0.06 + (S.rec.clean ? 0.05 : 0)) {
    const list = COMPANIES.filter(c => c.type !== 'hall' && canCh(c) && fitOf(c) < 3.5 && (!chOf(c) || chOf(c).st === 'no' && S.day >= chOf(c).day + 14) && !S.ch.scouts.some(s => s.c === c.id));
    const c = list.map(x => [Math.random() * (x.pay / 400) * (S.likes.includes(x.id) ? 1.8 : 1), x]).sort((x, y) => y[0] - x[0]).map(x => x[1])[0];
    if (c) { const rs = rolesFor(c), k = rs.find(r => (r === 'pl' || r === 'pm') && r !== S.role); const r = k && Math.random() < 0.45 ? k : rs[0]; S.ch.scouts.push({ c: c.id, role: r, day: S.day }); mails.push([c.name + 'からスカウト', '「職務経歴書を拝見しました。' + roleIn(r, c).name.replace(/（.*/, '') + 'として、お話ししませんか」（家のパソコンで返事）']); }
  }
  return mails;
}
function chMails(mails) {
  const win = mails.some(m => /内定です/.test(m[1])), body = mailBox(mails);
  sheet(win ? '内定が出ました！' : 'メールが届いています', '', [{ label: win ? '転職ノートを見る' : 'わかった', main: 1, on: win ? () => chNote() : closeSheet }].concat(win ? { label: 'あとで見る', on: closeSheet } : []), body);
}
function chNote(web) {
  const back = { label: web ? 'パソコンを閉じる' : 'キャリアノートにもどる', on: web ? () => enterHome() : careerNote }, p = S.ch.plan;
  if (p) return sheet('転職ノート', 'つぎの会社が決まっています。それまでは、引きつぎをしっかり。', [Object.assign(back, { main: 1 })], listBox([['つぎの会社', COMPANIES[p.c].name], ['職種', roleIn(p.role, COMPANIES[p.c]).name.replace(/（.*/, '')], ['年収', yearPay(COMPANIES[p.c], p.role, p.sal) + '万円'], ['入社日', dayText(p.day) + '（あと' + (p.day - S.day) + '日）'], ['引きつぎ', handText(p)]]));
  const list = chOpen().filter(c => chOf(c).st !== 'no').concat(S.ch.scouts.map(s => COMPANIES[s.c]));
  sheet('転職ノート', list.length ? '会社をタップすると、くわしく見られます。' : S.cv ? '応募は、家のパソコンの転職サイトから。' : 'まずは家のパソコンで、職務経歴書を書いてみよう。', list.map(c => ({ label: c.name, note: chState(c) + '\n' + c.bld.name + ' ' + c.floor + '階', main: !!chOf(c) && chOf(c).st === 'offer', on: () => coDetail(c, { note: 1 }) })).concat(compareOption(), back), cvBody());
}
const handText = p => p.hand >= 45 ? 'ばっちり' : p.hand >= 25 ? '順調' : 'まだまだ';
// いま向かうところの案内
function chGoal() {
  if (hunting()) return null;
  if (S.visit != null) return ['会議室Aで、面接官が待っています。', byId('meet')];
  const on = chSpot();
  if (on) return ['面接：' + on.name + '（' + on.bld.name + ' ' + on.floor + '階・20:30まで）', wayBld(on.bld)];
  const net = chTime() && scene === 'town' && chOpen().find(c => chIv(c) && chOnline(c));
  if (net) return ['オンライン面接：' + net.name + '（家のパソコンで・20:30まで）', homeB()];
  return S.off && S.worked ? [(S.biz ? '今日はお休み。' : '今日は有休。') + 'すきにすごそう。', scene === 'town' ? null : wayTo('home')] : null;
}
// 有休：休んだ日も、きほん給は出る。社長には有休がないので、日数の決まりがないかわりに、その日の給料も出ない
function restOptions() {
  const n = dayPay(rankIdx()), note = 'のこり' + S.leave + '日', off = S.leave < 1, tell = '今日のきほん給 ' + yen(n) + ' は、そのままもらえます。\n有休ののこり ' + S.leave + '日 → ' + (S.leave - 1) + '日';
  const use = log => { S.leave--; earn(n); S.log.push(log); };
  return [{ label: '有休をとって寝る', note, off, on: () => sure('有休をとって寝る？', '今日は仕事を休んで、このまま明日の朝になります。\n' + tell, '休んで寝る', () => { use('有休をとって、ゆっくり休んだ'); addMood(12); addSta(15); sleep(false); }) },
    { label: '有休をとって出かける', note: '面接や遊びに', off, on: () => sure('有休をとって出かける？', '今日は仕事を休みます。\n' + tell, '有休をとる', () => { use('有休をとった'); S.off = 1; S.worked = true; addMood(8); updateHud(); closeSheet(); toast('有休をとった。のこり' + S.leave + '日'); }) }];
}

// ---- 内定と年収交渉 ----
function offerRows(c, a) { return [['職種', roleIn(a.role, c).name.replace(/（.*/, '')], ['年収', yearPay(myCo(), S.role, S.sal) + '万円 → ' + yearPay(c, a.role, a.sal) + '万円'], ['1日のきほん給', yen(dayPay(rankIdx())) + ' → ' + yen(dayPayAt(c, a.role, a.sal))]].concat(standRows(c), [['いそがしさ', dots(myCo().busy).replace(/○/g, '') + ' → ' + dots(c.busy).replace(/○/g, '')]]); }
function chOffer(c) {
  const a = chOf(c);
  sheet(c.name + 'の内定', myFirm(c) ? '「おかえりなさい！ みんな、待っていました」' : '「ぜひ、いっしょに働きましょう」', [{ label: 'この条件で入社する', main: 1, on: () => chQuit(c) }, { label: '年収を交渉する', note: a.tried ? 'もう話し合った' : '1社につき1回', off: !!a.tried, on: () => haggle(c) }, { label: '募集要項を読む', note: '仕事・お金・働き方', on: () => recruit(c) }, ...compareOption(), { label: '内定を辞退する', on: () => sure('内定を辞退する？', c.name + 'の内定は、なくなります。', '辞退する', () => { a.st = 'no'; a.day = S.day; S.log.push(c.name + 'の内定を辞退した'); chNote(); }) }, { label: 'もう少し考える', note: 'あと' + (a.day + CH_LIMIT - S.day) + '日', on: closeSheet }], listBox(offerRows(c, a)));
}
// 会社には「ここまでなら出せる」上限 room がある。理由が強いほど、上限に近い額まで通る
function haggle(c) {
  const a = chOf(c); let left = 3, said = '「ご希望の年収は、ありますか？」'; const used = {};
  const others = chOpen().filter(x => x !== c && chOf(x).st === 'offer').sort((x, y) => yearPay(y, chOf(y).role, chOf(y).sal) - yearPay(x, chOf(x).role, chOf(x).sal)), now = yearPay(myCo(), S.role, S.sal), rel = S.rec;
  const REASONS = [
    { k: 'rec', name: '実績を話す', note: rel.clean ? wordOf().fire + 'なしの' + wordOf().rel + rel.clean + '件' : rel.saved ? 'おさめた' + wordOf().fire + rel.saved + '回' : '話せる実績が少ない', g: () => rel.clean ? Math.min(0.03, 0.01 + rel.clean * 0.01) : rel.saved ? 0.01 : -0.03, ok: '「それは頼もしい実績ですね」', ng: '「もう少し、具体的なお話があれば…」' },
    { k: 'other', name: 'ほかの内定を話す', note: others[0] ? others[0].name + ' ' + yearPay(others[0], chOf(others[0]).role, chOf(others[0]).sal) + '万円' : 'ほかの内定はない', g: () => 0.03, ok: '「なるほど。うちも、がんばらないと」', ng: '', off: !others[0] },
    { k: 'now', name: 'いまの年収を話す', note: now + '万円', g: () => now >= yearPay(c, a.role, a.sal) ? 0.04 : -0.02, ok: '「いまより下がるのは、困りますよね」', ng: '「いまより、もう上がっていますね」' },
    { k: 'fit', name: '入社後にできることを話す', note: '市場での評価 ' + market(), g: () => fitOf(c) >= 1.1 ? 0.03 : fitOf(c) >= 0.9 ? 0.01 : -0.01, ok: '「すぐに活躍してもらえそうです」', ng: '「入ってから、力をつけていきましょう」' },
  ];
  const end = t => { a.tried = 1; S.t += 20; updateHud(); sheet(a.sal > 1 ? '交渉がまとまった！' : '最初の条件のままです', t + '\n年収は' + yearPay(c, a.role, a.sal) + '万円（最初の条件より' + (a.sal > 1 ? '+' + Math.round((a.sal - 1) * 100) + '%' : '±0') + '）', [{ label: '条件を見る', main: 1, on: () => chOffer(c) }]); };
  const ask = r => sheet('いくら上げてもらう？', r.name + '。のこり' + left + '回まで話せます。', [[0.03, 'ひかえめに'], [0.06, 'しっかり'], [0.1, '思いきって']].map(([n, t]) => ({ label: t + '　+' + n * 100 + '%', note: yearPay(c, a.role, a.sal + n) + '万円', on: () => {
    a.tried = 1; used[r.k] = 1; const g = r.g(), ok = a.sal - 1 + n <= a.room + g + 0.0001; left--;
    if (ok) { a.sal = Math.min(SAL_MAX, Math.round((a.sal + n) * 1000) / 1000); said = (g > 0 ? r.ok : '「わかりました」') + '\n「では、' + yearPay(c, a.role, a.sal) + '万円でいかがでしょう」'; }
    else { said = (g < 0 ? r.ng : '「うーん、その額は…」') + '\n「' + (a.sal - 1 + 0.03 <= a.room + g ? 'もう少し低ければ、考えられます」' : 'これ以上は、むずかしそうです」'); if (n >= 0.1) left--; }
    if (left <= 0) return end('「お話しできて、よかったです」'); talk();
  } })).concat({ label: '理由を選びなおす', on: talk }));
  const talk = () => { const rest = REASONS.filter(r => !used[r.k]); const body = el('div'); body.append(el('p', 'say', said), listBox([['いまの条件', yearPay(c, a.role, a.sal) + '万円'], ['話せる回数', '●'.repeat(left) + '○'.repeat(3 - left)]])); sheet('年収交渉：' + c.name, '理由を選んで、金額を伝えよう。欲ばりすぎると、話せる回数がへります。', rest.map(r => ({ label: r.name, note: r.note, off: r.off, on: () => ask(r) })).concat({ label: 'この条件で決める', main: 1, on: () => end('「ありがとうございます」') }), body); };
  talk();
}

// ---- 退職のあいさつと、つぎの会社 ----
function chQuit(c) {
  const boss = S.company === MY_FIRST ? '部長' : '上司', keep = Math.min(SAL_MAX, Math.round((S.sal + 0.06) * 1000) / 1000), can = !S.biz && !S.kept && tenure() >= 28 && keep > S.sal;
  const go = () => { let d = S.day + 14; while ((d - 1) % 7) d++; const a = chOf(c); S.ch = { apps: {}, scouts: [], plan: { c: c.id, role: a.role, sal: a.sal, day: d, hand: 0 } }; S.move = null; S.log.push(c.name + 'への転職を決めた'); addMood(10); sheet('転職が決まりました', dayText(d) + 'の月曜から「' + c.name + '」です。\nそれまでの仕事は、だいじな引きつぎ。星をたくさん集めると、気持ちよく送り出してもらえます。', [{ label: 'わかった', main: 1, on: closeSheet }]); };
  sheet('辞めることを伝える', S.biz ? '社員のみんなに集まってもらい、話をした。' : boss + 'に時間をもらって、話をした。', [{ label: 'それでも辞めます', note: c.name + 'へ', main: 1, on: go }].concat(can ? { label: '残ることにする', note: '年収 ' + yearPay(myCo(), S.role, S.sal) + ' → ' + yearPay(myCo(), S.role, keep) + '万円\nほかの内定はことわる', on: () => sure('いまの会社に残る？', 'もらっている内定は、すべてことわります。', '残る', () => { S.sal = keep; S.kept = 1; S.ch = { apps: {}, scouts: [], plan: null }; S.log.push('いまの会社に残ることにした'); addMood(8); updateHud(); sheet('「ありがとう。これからも頼むよ」', '明日からも、この会社でがんばろう。', [{ label: 'はい！', main: 1, on: closeSheet }]); }) } : [], { label: 'もう少し考える', on: closeSheet }), el('p', 'say', S.biz ? '社員たちが「あとは、まかせてください」と言ってくれた。\n会社は、社員に引きつぎます。' : can ? '「そうか…。じつは、君の給料を上げようと思っていたんだ。残ってくれないか」' : '「さびしくなるな。でも、応援するよ」'));
}
// 会社や役目が変わった日の、はじめの状態。転職・起業・社長にもどるときで共通
function newPost(o) { Object.assign(S, { roleDay: S.day, coDay: S.day, proj: null, move: null, ot: null, rem: null, solo: 0, kept: 0, carAt: 'home' }, o); S.ch = { apps: {}, scouts: [], plan: null }; }
function applyChange() {
  const p = S.ch.plan; if (!p || S.day < p.day) return null;
  const old = myCo(), oldPay = yearPay(old, S.role, S.sal), was = role().name, good = p.hand >= 45, gift = Math.round(dayPay(rankIdx()) * Math.min(20, tenure() / 14) * (good ? 1.5 : 1) / 100) * 100, c = COMPANIES[p.c], friends = teamBond();
  S.hist.push({ c: old.id, n: old.name, d: tenure(), role: S.role }); newPost({ company: c.id, role: p.role, sal: p.sal, trust: 0, leave: Math.max(S.leave, restFirst(c)) }); if (S.biz) { S.firms.push(toFirm(S.biz, heroName())); S.biz = null; syncBiz(); }
  earn(gift); addMood(good ? 25 : 12); if (S.cv) S.cv.role = p.role; S.log.push(c.name + 'に転職した'); remember('「' + c.name + '」に転職した', 'work');
  return () => sheet(c.name + ' 入社の日', (good ? '「引きつぎ、完ぺきだったよ。またいつでも顔を見せて」と、' + old.name + 'のみんなが送り出してくれた。' : '「元気でね」と、' + old.name + 'の人たちが手をふってくれた。') + (friends >= 5 ? '\n仲良しの同僚から、寄せ書きをもらった。' : '') + newHomes(oldPay), [{ label: 'いってきます', main: 1, on: closeSheet }], listBox([['退職金', '+' + yen(gift)], ['職種', was === role().name ? role().name : was + ' → ' + role().name], ['年収', oldPay + '万円 → ' + yearPay(c, S.role, S.sal) + '万円'], ['1日のきほん給', yen(dayPay(rankIdx()))], ['商流', FLOW[old.flow] + ' → ' + FLOW[c.flow]], ['勤務地', c.bld.name + ' ' + c.floor + '階'], ['始業', startText(c)], ['働き方', STYLE[c.style].name]]));
}
