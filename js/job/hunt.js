// 就活：実力をつける → 会社を調べる → ES → 面接 → 内定 → 入社
// S.hunt = { self, study, talk: 実力の3つの柱, know: 会社ごとの理解, apps: 応募のようす, mail: 朝に届く知らせ }
const HUNT_DAYS = 28;
const hunting = () => S.phase === 'hunt';
const newHunt = () => ({ self: 12, study: 14, talk: 10, know: {}, apps: {}, fails: 0 });
const power = () => Math.round((S.hunt.self + S.hunt.study + S.hunt.talk) / 3);
const needOf = c => Math.round(8 + c.need / 1900 * 72);           // 新卒に求められる実力（8〜80）
const STRETCH = 6;                                                 // 実力が少し足りなくても応募できる幅
const canApply = c => !isNg(c) && power() >= needOf(c) - STRETCH;
const openCount = () => COMPANIES.filter(canApply).length;
const twoStage = c => c.people >= 400 || c.need >= 800;            // 面接が多い会社
const ivRounds = c => twoStage(c) ? 3 : 2;                           // 面接の回数（一次 →（二次）→ 最終）
const ivNo = a => a.st === 'iv2' ? 9 : a.n || 1, IV_NAMES = { 1: '一次面接', 2: '二次面接', 9: '最終面接' };
// 通ったあと：つぎの面接へ進める
function nextIv(c, a) { a.n = (a.n || 1) + 1; a.st = a.n >= ivRounds(c) ? 'iv2' : 'iv1'; }
const officeHours = () => !isHoliday() && S.t >= 9 * 60 && S.t < 18 * 60;
const STAT = { self: '自己理解', study: '基礎力', talk: '話す力' };

// 実力を上げる。応募できる会社がふえたら、それも伝える
function gain(key, n) {
  const before = openCount(), v = Math.max(1, Math.round(n * 0.5 * (1 - S.hunt[key] / 115) * (tired() ? 0.5 : 1) * (0.8 + S.mood / 250)));
  S.hunt[key] = Math.min(100, S.hunt[key] + v);
  const more = openCount() - before;
  return STAT[key] + '+' + v + (more > 0 ? '。応募できる会社が' + more + '社ふえた！' : '');
}
// お店や役場にふえる、就活中だけのメニュー
const JOB_TASTE = { label: 'アルバイトをする', price: 0, note: '+3,600円 話す力アップ\n3時間 / 体力-14', min: 180, once: 1, off: () => S.sta < 14, offNote: '体力が足りない', do: () => { earn(3600); addSta(-14); S.log.push('アルバイトをした'); return gain('talk', 6); } };
const HUNT_MENU = {
  super: [JOB_TASTE], conv: [JOB_TASTE],
  cafe: [{ label: '就活の勉強をする', price: 500, note: '基礎力アップ\n90分 / 体力-7', min: 90, once: 1, off: () => S.sta < 7, offNote: '体力が足りない', do: () => { addSta(-7); S.log.push('喫茶店で勉強した'); return gain('study', 9); } }],
};

// 問題を順番に出す。良い答え=1点 / まあまあ=0.5点。sec があれば時間制限。why があれば、答えのあとに解説を見せて「次へ」を待つ
function playQuiz(title, lead, qs, sec, done, view) {
  let i = 0, pts = 0;
  const next = () => {
    if (i === qs.length) return done(pts);
    if (i) from = null;       // 答えた質問へは、もどれない
    const q = qs[i++], body = el('div'), box = el('div', 'steps qa' + (view ? '' : ' ans')); let clock = null, over = false;
    const finish = (b, k) => {
      if (!over && pic) { const p = view(q, order, k === 0 ? 1 : k === 1 && !q.strict ? 0 : -1); pic.replaceWith(p); pic = p; }
      if (over) return; over = true; lockCard(); if (clock) clock.stop(); pts += k === 0 ? 1 : k === 1 && !q.strict ? 0.5 : 0;
      box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.className = 'ok'; }); if (b && k > 0) { b.className = k === 1 && !q.strict ? 'soso' : 'ng'; markAnswer(b, 'あなたの答え'); }
      markAnswer(box.querySelector('.ok'), b && k === 0 ? 'あなたの答え・いちばん良い' : 'いちばん良い答え'); playSe(k === 0 ? 'good' : k === 1 && !q.strict ? 'soso' : 'bad');
      if (!q.why) return setTimeout(next, 1200);
      const bar = body.querySelector('.clock'); if (bar) bar.hidden = true;
      box.querySelectorAll('button').forEach(x => { x.hidden = x !== b && !x.dataset.ok; });
      const go = el('button', 'main', i === qs.length ? '答え終わる' : '次の質問へ'), opts = el('div', 'opts go'); go.onclick = next; opts.append(go);
      body.append(el('p', 'gift', (k === 0 ? 'いちばん伝わる答え！\n' : k === 1 && !q.strict ? 'おしい！\n' : b ? '伝わりにくい答えでした。\n' : '時間切れ…。\n') + q.why), opts); $('sheet').scrollTop = 0;
    };
    const order = shuffle(q.a); let pic = view && view(q, order, 0, true); if (pic) body.append(pic);
    body.append(askBox(q.q, !!pic, q.memo)); if (sec) { const [bar, em] = timeBar(); body.append(bar); clock = countdown(sec, em, () => finish(null, 2)); } body.append(box);
    order.forEach(t => { const k = q.a.indexOf(t), b = answerButton(box, t); if (k === 0) b.dataset.ok = 1; b.onclick = () => finish(b, k); });
    sheet(title + '（' + i + '/' + qs.length + '）', lead, null, body);
  };
  next();
}
// 合否の点数：答えの出来 + 実力の差 + 会社の理解
const huntScore = (c, pts) => pts * 12 + Math.min(8, power() - needOf(c)) + (S.hunt.know[c.id] || 0) * 5;

// ---- 会社の画面に出す就活の操作 ----
function appState(c) {
  const a = S.hunt.apps[c.id];
  if (isNg(c)) return 'お見送り（もう応募できない）';
  if (!a) return canApply(c) ? '応募できる' : '実力あと' + (needOf(c) - STRETCH - power());
  return { todo: 'ESを書こう', es: 'ESの結果待ち', iv1: IV_NAMES[ivNo(a)] + 'へ', wait: '面接の結果待ち', iv2: '最終面接へ', offer: '内定！', dec: '内定を辞退した' }[a.st];
}
function huntOptions(c, b) {
  const a = S.hunt.apps[c.id], know = S.hunt.know[c.id] || 0, seen = S.visited['seminar' + c.id], again = !isNg(c) && (!a || a.st === 'todo'), opts = [];
  if (a && a.st === 'offer') return [{ label: 'この会社に入る', note: '就活を終える', main: 1, on: () => decide(c) }, { label: '募集要項を読む', note: '仕事・お金・働き方', on: () => recruit(c) }].concat(compareOption(), declineOption(c));
  if (a && a.st === 'dec') return [];
  if (b.web && onlineOk(c)) opts.push({ label: 'オンラインで' + ivName(c) + 'を受ける', note: officeHours() ? S.sta < 10 ? '体力が足りない' : '50分' : '平日9〜18時', main: 1, off: !officeHours() || S.sta < 10, on: () => interview(c) });
  else if (b.web && a && /^iv/.test(a.st)) opts.push({ label: ivName(c) + 'は会社で', note: c.bld.name + ' ' + c.floor + '階へ', off: true });
  else if (a && (a.st === 'iv1' || a.st === 'iv2')) opts.push({ label: '受付へ行く（' + ivName(c) + '）', note: officeHours() ? c.floor + '階' : '平日9〜18時', main: 1, off: !officeHours(), on: () => visitCompany(c) });
  if (again) opts.push({ label: a ? 'ESを書く' : 'ESを書いて応募する', note: !canApply(c) ? '実力があと' + (needOf(c) - STRETCH - power()) + '必要' : S.sta < 6 ? '体力が足りない' : '60分 / 体力-6', main: 1, off: !canApply(c) || S.sta < 6, on: () => writeES(c, b) });
  if (b.web && know === 1 && !isNg(c)) opts.push({ label: 'OB訪問は会社で', note: c.bld.name + ' ' + c.floor + '階へ', off: true });
  else if (know < 2 && !isNg(c)) opts.push({ label: know ? '社員に話を聞く（OB訪問）' : b.web ? 'オンライン説明会に出る' : '会社説明会に出る', note: seen ? '今日はもう聞いた' : officeHours() ? '会社の理解アップ\n45分' : '平日9〜18時', off: !!seen || !officeHours(), on: () => {
    S.visited['seminar' + c.id] = 1; S.hunt.know[c.id] = know + 1; S.t += 45; addSta(-4); S.log.push(c.name + (know ? 'のOB訪問をした' : 'の説明会に出た')); updateHud();
    const g2 = gain('talk', b.web ? 2 : 3); sheet(know ? '先輩の話' : '会社説明会', '社員さんが、会社のことを話してくれた。', [{ label: 'メモした', main: 1, on: () => coDetail(c, b) }], (() => { const d = el('div'); d.append(el('p', 'say', know ? '「入社して驚いたのは、' + (c.busy >= 4 ? '忙しい時期の熱気かな。体力はつけておいて」' : c.busy <= 2 ? 'みんな帰るのが早いこと。自分の時間があるよ」' : '先輩がよく声をかけてくれること。聞きやすいよ」') : '「うちで大切にしているのは、' + VALUE[c.type] + 'です」\nESと面接で思い出せるように、メモした。'), el('p', 'gift', '会社の理解 ' + dots(know + 1).slice(0, 2) + '　' + g2)); return d; })()); passBy();
  } });
  return opts;
}
function writeES(c, b, back) {
  playQuiz('ES：' + c.name, 'いちばん伝わる書き方を選ぼう。', shuffle(ES_QS).slice(0, 2).concat(motiveQ(c)), 0, pts => {
    S.t += 60; addSta(-6); S.hunt.apps[c.id] = { st: 'es', day: S.day, ok: huntScore(c, pts) >= 21 }; S.log.push(c.name + 'にESを出した');
    const g2 = gain('self', 3); updateHud();
    sheet('ESを出した！', '結果は、明日の朝に届きます。\n' + g2, [{ label: 'よし、次！', note: esTodo().length ? 'ESのこり' + esTodo().length + '社' : '', main: 1, on: back || (() => coDetail(c, b)) }], starsBox(Math.floor(pts))); passBy();
  });
}
function visitCompany(c) { S.visit = c.id; S.t += 3; goScene('office', doorOf(byId('elev')), () => toast('受付をすませた。会議室Aへどうぞ')); }
function interview(online) {
  const c = online || COMPANIES[S.visit], a = S.hunt.apps[c.id], ttl = (online ? 'オンライン' : '') + ivName(c), edge = online || isLast(c) ? 0 : 4,     // 一次面接に会社まで行くと、熱意が伝わって少し有利
    last = a.st === 'iv2', n = a.n || 1, sec = Math.round(28 + S.hunt.talk / 6);
  if (!online) me.sit = true;
  playQuiz(ttl, '', (n === 1 ? shuffle(IV_QS).slice(0, 2) : last ? shuffle(DEEP_QS).slice(0, 2) : shuffle(IV_QS).slice(0, 1).concat(shuffle(DEEP_QS).slice(0, 1))).concat(fitSet(c, last ? 2 : 1)), sec, pts => {
    const full = last ? 4 : 3, p3 = pts / full * 3;
    S.t += 50; addSta(-10); addMood(-3); S.hunt.apps[c.id] = { st: 'wait', day: S.day, n, last, ok: huntScore(c, p3) + edge >= (last ? twoStage(c) ? 33 : 31 : n > 1 ? 30 : 27) };
    S.log.push(c.name + 'の' + ttl + 'を受けた'); const g2 = gain('talk', 6); if (!online) { S.visit = null; S.leaving = c.id; } updateHud();
    sheet('おつかれさまでした', '「結果は、明日の朝にご連絡します」\n' + g2, [{ label: 'ありがとうございました', main: 1, on: online ? webHome : closeSheet }], starsBox(Math.max(0, Math.floor(p3))));
  }, online ? () => callView(c, null, last ? '役員' : '') : ivStage(teamOf(c)[7].p, last ? '役員' : '面接官'));
}
// 自己分析・模擬面接
function selfStudy() { sure('自己分析をする？', '60分かけて、自分のことをノートに書き出します。\n体力-5 / 自己理解アップ', 'はじめる', doSelfStudy); }
function doSelfStudy() {
  S.visited.self = 1; S.t += 60; addSta(-5); S.log.push('自己分析をした'); const r = gain('self', 9); updateHud();
  sheet('自己分析ノート', pick(['「好きで続いたことは何？」と書いてみた。', '友だちに聞いた「自分のいいところ」を書きとめた。', 'うれしかった日を10こ、思い出してみた。', '苦手なことの、うらがわを考えてみた。']), [{ label: 'ノートを閉じる', main: 1, on: () => enterHome() }], el('p', 'gift', r));
}
function mockInterview() {
  playQuiz('模擬面接', '役場の相談員さんが、面接官の役をしてくれる。', shuffle(IV_QS).slice(0, 3), 34, pts => {
    S.visited.mock = 1; S.t += 60; addSta(-7); S.log.push('模擬面接をした'); const r = gain('talk', 5 + pts * 2); updateHud();
    sheet('模擬面接おわり', '「' + (pts >= 2.5 ? 'とても伝わりましたよ！' : pts >= 1.5 ? 'いい調子。具体的な話があると、もっと良くなります' : '大丈夫、練習ですから。結論から話してみましょう') + '」', [{ label: 'ありがとうございました', main: 1, on: () => enterHall() }], el('p', 'gift', r));
  }, ivStage(guest(5), '相談員さん'));
}

// ---- 就活ノート ----
function huntNote() {
  const h = S.hunt, body = el('div'), left = HUNT_DAYS - S.day, apps = Object.keys(h.apps).map(i => COMPANIES[i]);
  body.append(listBox(Object.keys(STAT).map(k => [STAT[k], Math.round(h[k]) + ' / 100']).concat([['実力（3つの平均）', String(power())], ['応募できる会社', openCount() + ' / ' + COMPANIES.length + '社'], ['卒業まで', 'あと' + Math.max(0, left) + '日']])));
  sheet('就活ノート', apps.length ? '応募した会社をタップすると、くわしく見られます。' : 'まだ応募していません。家のパソコンか、オフィス街のビルの案内板で、会社を選べます。\n\n・自己理解：家で自己分析\n・基礎力：喫茶店で勉強、本を読む\n・話す力：アルバイト、役場の模擬面接', compareOption(1).concat(esOption(offers().length > 1 ? 0 : 1), apps.map(c => ({ label: c.name, note: appState(c) + '\n' + c.bld.name + ' ' + c.floor + '階', main: h.apps[c.id].st === 'offer', on: () => sheet(c.name, CO_TYPES[c.type].name + '　' + c.bld.name + ' ' + c.floor + '階\n平均年収 ' + c.pay + '万円（1年目は ' + firstPay(c) + '万円）', (h.apps[c.id].st === 'offer' ? [{ label: 'この会社に入る', main: 1, note: '就活を終える', on: () => decide(c) }, { label: '募集要項を読む', note: '仕事・お金・働き方', on: () => recruit(c) }, declineOption(c)] : []).concat({ label: 'ノートにもどる', on: huntNote }), listBox([['ようす', appState(c)], ['いそがしさ', dots(c.busy)], ['成長できる', dots(c.grow)], ['安定', dots(c.stable)]])) }))).concat({ label: 'とじる', on: closeSheet }), body);
}

// ---- 朝：結果のメール ----
function huntMorning() {
  const mails = [];
  Object.keys(S.hunt.apps).forEach(id => {
    const a = S.hunt.apps[id], c = COMPANIES[id]; if (a.st !== 'es' && a.st !== 'wait') return;
    const interviewed = a.st === 'wait';
    if (!a.ok) {
      a.st = 'no'; a.day = S.day; addNg(c); S.hunt.fails++; addMood(-5);
      const weak = Object.keys(STAT).sort((x, y) => S.hunt[x] - S.hunt[y])[0]; S.hunt.self = Math.min(100, S.hunt.self + 2); S.hunt[weak] = Math.min(100, S.hunt[weak] + 3);
      mails.push([c.name, 'ご縁がなかった…。でも、振り返って' + STAT[weak] + 'が伸びた']); return;
    }
    if (interviewed && a.last) { a.st = 'offer'; addMood(20); mails.push([c.name, '内定です！ おめでとうございます']); }
    else { const was = interviewed ? IV_NAMES[a.n || 1] : 'ES'; if (interviewed) nextIv(c, a); else { a.st = 'iv1'; a.n = 1; } addMood(5); mails.push([c.name, was + ' 通過。つぎは' + ivName(c) + '（全部で' + ivRounds(c) + '回）。' + (onlineOk(c) ? '家のパソコンからどうぞ' : '会社（' + c.bld.name + '）へ')]); }
  });
  return mails;
}
const offers = () => Object.keys(S.hunt.apps).filter(i => S.hunt.apps[i].st === 'offer').map(i => COMPANIES[i]);
function mailBox(mails) { const body = el('div'); mails.forEach(m => { const p = el('p', 'say'); p.append(el('b', '', m[0]), el('br'), m[1]); body.append(p); }); return body; }
function showMails(mails) {
  const win2 = mails.some(m => /内定/.test(m[1])), body = mailBox(mails);
  sheet(win2 ? '内定が出ました！' : 'メールが届いています', win2 ? '就活ノートから、入る会社を決められます。もっと上をめざして続けてもOK。' : '', [{ label: win2 ? '就活ノートを見る' : 'よし、今日も行こう', main: 1, on: win2 ? huntNote : closeSheet }].concat(win2 ? { label: 'まだ続ける', on: closeSheet } : []), body);
}
// 卒業の日：内定があれば選ぶ。なければ、かもめ坂の部長が声をかけてくれる
function graduation() {
  const list = offers();
  if (list.length) return sheet('卒業の日', '就活はここまで。どの会社に入る？', list.map(c => ({ label: c.name, note: CO_TYPES[c.type].name + '\n1年目 ' + firstPay(c) + '万円', on: () => sure(c.name + 'に入る？', 'ほかの会社の内定は、おことわりします。', 'この会社に入る', () => join(c)) })).concat(list.length > 1 ? compareOption(1) : { label: '募集要項を読む', note: list[0].name, on: () => recruit(list[0]) }));
  const c = COMPANIES[MY_FIRST];
  sheet('卒業の日', '内定はまだない。帰り道、よく見かける「部長」が声をかけてくれた。', [{ label: 'お世話になります！', note: c.name, main: 1, on: () => join(c) }], el('p', 'say', '「毎日がんばってるの、見てたよ。うちに来ないか？ 小さいけど、面倒見はいいんだ」'));
}
// 内定を辞退する。落ちたわけではないので、あとの転職では受けられる（st:'dec'）
const declineOption = c => ({ label: '内定を辞退する', note: 'ほかの会社にしぼる', on: () => declineOffer(c) });
function declineOffer(c) {
  const rest = offers().length - 1;
  sure(c.name + 'の内定を辞退する？', '辞退すると、取り消せません。この就活では、もう応募もできません。\n' + (rest ? '残りの内定は' + rest + '社です。' : 'これが、いまある唯一の内定です。'), '辞退する', () => {
    S.hunt.apps[c.id] = { st: 'dec', day: S.day }; S.log.push(c.name + 'の内定を辞退した'); toast('ていねいにお礼を伝えて、辞退した'); updateHud(); huntNote();
  });
}
function decide(c) { sheet(c.name + 'に決める？', '就活はここで終わり、つぎの月曜から働きはじめます。\nほかの会社の選考と内定は、おことわりします。', [{ label: 'この会社に入る', main: 1, on: () => join(c) }, { label: 'もう少し考える', on: () => goBack() }]); }
function join(c) {
  const study = S.hunt.study, tried = Object.values(S.hunt.apps).filter(a => a.st !== 'todo').length;
  S.phase = 'job'; S.company = c.id; S.visit = null; S.exp = Math.min(140, Math.round(study * 1.3)); S.yr = 0; S.day++; while (weekIdx() !== 0) S.day++;
  Object.assign(S, { leave: restFirst(c), cv: null, sal: 1, coDay: S.day, hist: [], rec: { rel: 0, clean: 0, saved: 0 }, ch: { apps: {}, scouts: [], plan: null }, kept: 0, off: 0, leaving: null, ot: null, weeks: 0, role: 'dev', roleDay: S.day, sk: {}, move: null, proj: null, rem: null, solo: 0, duty: remoteDays() ? 'first' : null, t: wakeAt(), worked: false, work: null, delay: false, visited: {}, talked: {}, log: [], earn: 0, spend: 0, rain: false, rides: Math.max(S.rides, 0) }); addSta(100); addMood(20);
  remember('「' + c.name + '」に入社した', 'work'); save(); morning();
  sheet(c.name + ' 入社の日', (tried ? tried + '社に応募して、たどりついた場所。\n' : '') + '今日から社会人です。', [{ label: 'いってきます', main: 1, on: closeSheet }], listBox([['タイプ', CO_TYPES[c.type].name]].concat(standRows(c), [['勤務地', c.bld.name + ' ' + c.floor + '階'], ['始業', startText(c)], ['1年目の年収', firstPay(c) + '万円'], ['1日のきほん給', yen(dayPay(0))], ['いそがしさ', dots(c.busy)]])));
}
function huntGoal() {
  const h = S.hunt, left = '（卒業まであと' + Math.max(0, HUNT_DAYS - S.day) + '日）';
  if (S.visit != null) return ['会議室Aで、面接官が待っています。', byId('meet')];
  if (scene === 'office') return ['面接おつかれさま。エレベーターで1階へおりよう。', byId('elev')];
  const iv = Object.keys(h.apps).map(i => COMPANIES[i]).find(c => /^iv/.test(h.apps[c.id].st));
  const web = COMPANIES.find(onlineOk);
  if (web && scene === 'town' && !isHoliday() && S.t < 17.5 * 60) return ['オンライン面接：' + web.name + '（家のパソコンで・平日9〜18時）', homeB()];
  if (iv && !isHoliday() && S.t < 17.5 * 60) return ['面接：' + iv.name + '（' + iv.bld.name + ' ' + iv.floor + '階・平日9〜18時）', wayBld(iv.bld)];
  const todo = esTodo().length; if (todo && S.t < 21 * 60) return ['やること：ESがのこり' + todo + '社。' + (scene === 'town' ? '家のパソコンか就活ノートで書こう。' : '就活ノートから書けます。') + left, scene === 'town' ? homeB() : null];
  if (offers().length) return ['内定があります。就活ノートで会社を決めるか、続けるか選ぼう。' + left, null];
  if (S.t > 20 * 60) return ['今日はここまで。家でゆっくり休もう。' + left, wayTo('home')];
  return [(scene === 'town' ? '実力をつけるか、家のパソコンで会社さがし。応募できる会社 ' : 'ビルの案内板で会社を選ぼう。応募できる会社 ') + openCount() + '社' + left, null];
}
