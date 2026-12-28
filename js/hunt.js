// 就活：実力をつける → 会社を調べる → ES → 面接 → 内定 → 入社
// S.hunt = { self, study, talk: 実力の3つの柱, know: 会社ごとの理解, apps: 応募のようす, mail: 朝に届く知らせ }
const HUNT_DAYS = 28;
const hunting = () => S.phase === 'hunt';
const newHunt = () => ({ self: 12, study: 14, talk: 10, know: {}, apps: {}, mail: [], fails: 0 });
const power = () => Math.round((S.hunt.self + S.hunt.study + S.hunt.talk) / 3);
const needOf = c => Math.round(8 + c.need / 1900 * 72);           // 新卒に求められる実力（8〜80）
const STRETCH = 6;                                                 // 実力が少し足りなくても応募できる幅
const canApply = c => power() >= needOf(c) - STRETCH;
const openCount = () => COMPANIES.filter(canApply).length;
const twoStage = c => c.people >= 400 || c.need >= 800;            // 最終面接まである会社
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

// ---- ES（エントリーシート）と面接の問題。1つ目がいちばん良い答え、2つ目はまあまあ ----
const ES_QS = [
  { q: '自己PRを書いてください', a: ['「文化祭の会計を任され、記録の付け方を変えて集計を半日短くしました」', '「何ごとにも、まじめに取り組みます」', '「やればできるタイプです。まだやっていません」'] },
  { q: '学生時代に力を入れたこと', a: ['「バイト先で新人用の手順書を作り、覚える時間を減らしました」', '「アルバイトを3年続けました」', '「とくにありませんが、元気です」'] },
  { q: 'あなたの弱みは何ですか', a: ['「心配性ですが、確認リストを作って強みに変えています」', '「少し心配性なところです」', '「弱みは、ありません」'] },
  { q: 'チームで意見が分かれたとき、どうしますか', a: ['「目的に立ち返り、良い点と困る点を並べて話し合います」', '「多数決で決めます」', '「静かに立ち去ります」'] },
  { q: '最近、工夫したことを教えてください', a: ['「忘れ物が多いので、玄関に持ち物表を貼り、月1回まで減らしました」', '「早起きをがんばっています」', '「スマホの明るさを下げました」'] },
];
const MOTIVE = {
  big: '「多くの人の暮らしを支える大きな仕組みを、大勢で力を合わせて作りたいです」',
  sier: '「お客さまの近くで、設計から運用まで幅広く関わりたいです」',
  web: '「使う人の声を聞きながら、1つのサービスを長く育てたいです」',
  venture: '「役割にこだわらず、まだ世にないものを少人数で形にしたいです」',
  inhouse: '「いっしょに働く社員の困りごとを、ITで軽くしたいです」',
  consul: '「お客さま自身も気づいていない課題をほどき、解決の道筋を示したいです」',
  game: '「遊ぶ人の心に残る作品を、仲間と作り上げたいです」',
};
const IV_QS = [
  { q: '「まず、1分で自己紹介をお願いします」', a: ['名前・力を入れたこと・今日話したいことを短く話す', '名前と学校を言って、おじぎをする', '生まれた日のことから順番に話す'] },
  { q: '「あなたを物にたとえると？」', a: ['「付せんです。小さな気づきを残して、みんなをつなぎます」', '「うーん、水ですかね。なんとなく」', '「それは面接と関係ありますか？」'] },
  { q: '「失敗した経験を教えてください」', a: ['失敗・原因・次に変えたことを順に話す', '「寝坊したことがあります。反省しました」', '「失敗はしない主義です」'] },
  { q: '「わからないことが出てきたら、どうしますか」', a: ['「まず自分で調べ、時間を決めて相談します」', '「すぐに聞きます」', '「わかったふりをします」'] },
  { q: '「ほかにも受けている会社はありますか」', a: ['正直に答え、会社選びで大切にしていることを伝える', '「はい、いくつか」とだけ答える', '「ここが何番目かは秘密です」'] },
  { q: '「残業についてどう思いますか」', a: ['「必要な時は協力し、減らす工夫もしたいです」', '「大丈夫です、がんばります」', '「残業という言葉を初めて聞きました」'] },
  { q: '「5年後、どうなっていたいですか」', a: ['「後輩に頼られる技術を持ち、小さなチームをまとめたいです」', '「成長していたいです」', '「5年後の自分に聞いてください」'] },
  { q: '「チームに、意見の合わない人がいたら？」', a: ['「まず相手の理由を聞き、共通の目的を探します」', '「なるべく合わせます」', '「席を遠くしてもらいます」'] },
  { q: '「何か質問はありますか」', a: ['「入社1年目の方は、どんな1日を過ごしていますか」', '「とくにありません」', '「帰っていいですか」'] },
  { q: '「緊張していますか？」', a: ['「はい、でもお話しできるのが楽しみでした」', '「少しだけ…」', '（無言で天井を見る）'] },
];
const motiveQ = (c, talk) => { const other = shuffle(Object.keys(MOTIVE).filter(k => k !== c.type)); return { q: talk ? '「なぜ、' + c.name + 'なんですか」' : c.name + 'を志望する理由', a: [MOTIVE[c.type], MOTIVE[other[0]], MOTIVE[other[1]]], strict: 1 }; };

// 問題を順番に出す。良い答え=1点 / まあまあ=0.5点。sec があれば時間制限
function playQuiz(title, lead, qs, sec, done, view) {
  let i = 0, pts = 0;
  const next = () => {
    if (i === qs.length) return done(pts);
    const q = qs[i++], body = el('div'), box = el('div', 'steps'); let clock = null, over = false;
    const finish = (b, k) => {
      if (!over && pic) { const p = view(q, order, k === 0 ? 1 : k === 1 && !q.strict ? 0 : -1); pic.replaceWith(p); pic = p; }
      if (over) return; over = true; lockCard(); if (clock) clock.stop(); pts += k === 0 ? 1 : k === 1 && !q.strict ? 0.5 : 0;
      box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.ok) x.className = 'ok'; }); if (b && k > 0) b.className = k === 1 && !q.strict ? 'soso' : 'ng';
      setTimeout(next, 1200);
    };
    const order = shuffle(q.a); let pic = view && view(q, order, 0, true); if (pic) body.append(pic);
    body.append(el('p', 'say' + (pic ? ' talk' : ''), q.q)); if (sec) { const [bar, em] = timeBar(); body.append(bar); clock = countdown(sec, em, () => finish(null, 2)); } body.append(box);
    order.forEach(t => { const k = q.a.indexOf(t), b = el('button', '', t); if (k === 0) b.dataset.ok = 1; b.onclick = () => finish(b, k); box.append(b); });
    sheet(title + '（' + i + '/' + qs.length + '）', lead, null, body);
  };
  next();
}
// 合否の点数：答えの出来 + 実力の差 + 会社の理解
const huntScore = (c, pts) => pts * 12 + power() - needOf(c) + (S.hunt.know[c.id] || 0) * 5;

// ---- 会社の画面に出す就活の操作 ----
function appState(c) {
  const a = S.hunt.apps[c.id];
  if (!a) return canApply(c) ? '応募できる' : '実力あと' + (needOf(c) - STRETCH - power());
  return { es: 'ESの結果待ち', iv1: twoStage(c) ? '一次面接へ' : '面接へ', wait: '面接の結果待ち', iv2: '最終面接へ', offer: '内定！', no: S.day >= a.day + 3 ? canApply(c) ? 'もう一度応募できる' : 'また力をつけよう' : 'お見送り' }[a.st];
}
function huntOptions(c, b) {
  const a = S.hunt.apps[c.id], know = S.hunt.know[c.id] || 0, seen = S.visited['seminar' + c.id], again = !a || a.st === 'no' && S.day >= a.day + 3, opts = [];
  if (a && a.st === 'offer') return [{ label: 'この会社に入る', note: '就活を終える', main: 1, on: () => decide(c) }];
  if (b.web && onlineOk(c)) opts.push({ label: 'オンラインで' + ivName(c) + 'を受ける', note: officeHours() ? S.sta < 10 ? '体力が足りない' : '50分' : '平日9〜18時', main: 1, off: !officeHours() || S.sta < 10, on: () => interview(c) });
  else if (b.web && a && /^iv/.test(a.st)) opts.push({ label: ivName(c) + 'は会社で', note: c.bld.name + ' ' + c.floor + '階へ', off: true });
  else if (a && (a.st === 'iv1' || a.st === 'iv2')) opts.push({ label: '受付へ行く（' + (a.st === 'iv2' ? '最終面接' : '面接') + '）', note: officeHours() ? c.floor + '階' : '平日9〜18時', main: 1, off: !officeHours(), on: () => visitCompany(c) });
  if (again) opts.push({ label: a ? 'もう一度ESを書く' : 'ESを書いて応募する', note: !canApply(c) ? '実力があと' + (needOf(c) - STRETCH - power()) + '必要' : S.sta < 6 ? '体力が足りない' : '60分 / 体力-6', main: 1, off: !canApply(c) || S.sta < 6, on: () => writeES(c, b) });
  if (b.web && know === 1 && (!a || a.st !== 'no')) opts.push({ label: 'OB訪問は会社で', note: c.bld.name + ' ' + c.floor + '階へ', off: true });
  else if (know < 2 && (!a || a.st !== 'no')) opts.push({ label: know ? '社員に話を聞く（OB訪問）' : b.web ? 'オンライン説明会に出る' : '会社説明会に出る', note: seen ? '今日はもう聞いた' : officeHours() ? '会社の理解アップ\n45分' : '平日9〜18時', off: !!seen || !officeHours(), on: () => {
    S.visited['seminar' + c.id] = 1; S.hunt.know[c.id] = know + 1; S.t += 45; addSta(-4); S.log.push(c.name + (know ? 'のOB訪問をした' : 'の説明会に出た')); updateHud();
    const g2 = gain('talk', b.web ? 2 : 3); sheet(know ? '先輩の話' : '会社説明会', '「うちで大切なのは…」と、社員さんが話してくれた。', [{ label: 'メモした', main: 1, on: () => coDetail(c, b) }], (() => { const d = el('div'); d.append(el('p', 'say', know ? '「入社して驚いたのは、' + (c.busy >= 4 ? '忙しい時期の熱気かな。体力はつけておいて」' : c.busy <= 2 ? 'みんな帰るのが早いこと。自分の時間があるよ」' : '先輩がよく声をかけてくれること。聞きやすいよ」') : '求める人：' + MOTIVE[c.type].replace(/たいです」/, 'たい人」')), el('p', 'gift', '会社の理解 ' + dots(know + 1).slice(0, 2) + '　' + g2)); return d; })());
  } });
  return opts;
}
function writeES(c, b) {
  playQuiz('ES：' + c.name, 'いちばん伝わる書き方を選ぼう。', shuffle(ES_QS).slice(0, 2).concat(motiveQ(c)), 0, pts => {
    S.t += 60; addSta(-6); S.hunt.apps[c.id] = { st: 'es', day: S.day, ok: huntScore(c, pts) >= 14 }; S.log.push(c.name + 'にESを出した');
    const g2 = gain('self', 3); updateHud();
    sheet('ESを出した！', '結果は、明日の朝に届きます。\n' + g2, [{ label: 'よし、次！', main: 1, on: () => coDetail(c, b) }], starsBox(Math.floor(pts)));
  });
}
function visitCompany(c) { S.visit = c.id; S.t += 3; goScene('office', doorOf(byId('elev')), () => toast('受付をすませた。会議室Aへどうぞ')); }
function interview(online) {
  const c = online || COMPANIES[S.visit], a = S.hunt.apps[c.id], ttl = (online ? 'オンライン' : '') + ivName(c), edge = online || isLast(c) ? 0 : 4,     // 一次面接に会社まで行くと、熱意が伝わって少し有利
    last = a.st === 'iv2', sec = Math.round(13 + S.hunt.talk / 10);
  if (!online) me.sit = true;
  playQuiz(ttl, online ? c.name + 'と、画面ごしに。' : c.name + 'の面接官が、こちらを見ている。', shuffle(IV_QS).slice(0, last ? 3 : 2).concat(motiveQ(c, true)), sec, pts => {
    const full = last ? 4 : 3, p3 = pts / full * 3;
    S.t += 50; addSta(-10); addMood(-3); S.hunt.apps[c.id] = { st: 'wait', day: S.day, last: last || !twoStage(c), ok: huntScore(c, p3) + edge >= (last ? 26 : 20) };
    S.log.push(c.name + 'の' + ttl + 'を受けた'); const g2 = gain('talk', 6); if (!online) { S.visit = null; S.leaving = c.id; } updateHud();
    sheet('おつかれさまでした', '「結果は、明日の朝にご連絡します」\n' + g2, [{ label: 'ありがとうございました', main: 1, on: online ? webHome : closeSheet }], starsBox(Math.max(0, Math.floor(p3))));
  }, online ? () => callView(c) : ivStage(teamOf(c)[7].p, '面接官'));
}
// 自己分析・模擬面接
function selfStudy() { sure('自己分析をする？', '60分かけて、自分のことをノートに書き出します。\n体力-5 / 自己理解アップ', 'はじめる', doSelfStudy); }
function doSelfStudy() {
  S.visited.self = 1; S.t += 60; addSta(-5); S.log.push('自己分析をした'); const r = gain('self', 9); updateHud();
  sheet('自己分析ノート', pick(['「好きで続いたことは何？」と書いてみた。', '友だちに聞いた「自分のいいところ」を書きとめた。', 'うれしかった日を10こ、思い出してみた。', '苦手なことの、うらがわを考えてみた。']), [{ label: 'ノートを閉じる', main: 1, on: () => enterHome() }], el('p', 'gift', r));
}
function mockInterview() {
  playQuiz('模擬面接', '役場の相談員さんが、面接官の役をしてくれる。', shuffle(IV_QS).slice(0, 3), 18, pts => {
    S.visited.mock = 1; S.t += 60; addSta(-7); S.log.push('模擬面接をした'); const r = gain('talk', 5 + pts * 2); updateHud();
    sheet('模擬面接おわり', '「' + (pts >= 2.5 ? 'とても伝わりましたよ！' : pts >= 1.5 ? 'いい調子。具体的な話があると、もっと良くなります' : '大丈夫、練習ですから。結論から話してみましょう') + '」', [{ label: 'ありがとうございました', main: 1, on: () => enterHall() }], el('p', 'gift', r));
  }, ivStage(guest(5), '相談員さん'));
}

// ---- 就活ノート ----
function huntNote() {
  const h = S.hunt, body = el('div'), left = HUNT_DAYS - S.day, apps = Object.keys(h.apps).map(i => COMPANIES[i]);
  body.append(listBox(Object.keys(STAT).map(k => [STAT[k], Math.round(h[k]) + ' / 100']).concat([['実力（3つの平均）', String(power())], ['応募できる会社', openCount() + ' / ' + COMPANIES.length + '社'], ['卒業まで', 'あと' + Math.max(0, left) + '日']])));
  sheet('就活ノート', apps.length ? '応募した会社をタップすると、くわしく見られます。' : 'まだ応募していません。家のパソコンか、オフィス街のビルの案内板で、会社を選べます。\n\n・自己理解：家で自己分析\n・基礎力：喫茶店で勉強、本を読む\n・話す力：アルバイト、役場の模擬面接', apps.map(c => ({ label: c.name, note: appState(c) + '\n' + c.bld.name + ' ' + c.floor + '階', main: h.apps[c.id].st === 'offer', on: () => sheet(c.name, CO_TYPES[c.type].name + '　' + c.bld.name + ' ' + c.floor + '階\n平均年収 ' + c.pay + '万円（1年目は ' + firstPay(c) + '万円）', (h.apps[c.id].st === 'offer' ? [{ label: 'この会社に入る', main: 1, note: '就活を終える', on: () => decide(c) }] : []).concat({ label: 'ノートにもどる', on: huntNote }), listBox([['ようす', appState(c)], ['いそがしさ', dots(c.busy)], ['成長できる', dots(c.grow)], ['安定', dots(c.stable)]])) })).concat({ label: 'とじる', on: closeSheet }), body);
}

// ---- 朝：結果のメール ----
function huntMorning() {
  const mails = [];
  Object.keys(S.hunt.apps).forEach(id => {
    const a = S.hunt.apps[id], c = COMPANIES[id]; if (a.st !== 'es' && a.st !== 'wait') return;
    const interviewed = a.st === 'wait';
    if (!a.ok) {
      a.st = 'no'; a.day = S.day; S.hunt.fails++; addMood(-5);
      const weak = Object.keys(STAT).sort((x, y) => S.hunt[x] - S.hunt[y])[0]; S.hunt.self = Math.min(100, S.hunt.self + 2); S.hunt[weak] = Math.min(100, S.hunt[weak] + 3);
      mails.push([c.name, 'ご縁がなかった…。でも、振り返って' + STAT[weak] + 'が伸びた']); return;
    }
    if (interviewed && a.last) { a.st = 'offer'; addMood(20); mails.push([c.name, '内定です！ おめでとうございます']); }
    else { a.st = interviewed ? 'iv2' : 'iv1'; addMood(5); mails.push([c.name, interviewed ? '一次面接 通過。最終面接は、会社（' + c.bld.name + '）へ' : onlineOk(c) ? 'ES 通過。面接は、家のパソコンからどうぞ' : 'ES 通過。面接は、会社（' + c.bld.name + '）へ']); }
  });
  return mails;
}
const offers = () => Object.keys(S.hunt.apps).filter(i => S.hunt.apps[i].st === 'offer').map(i => COMPANIES[i]);
function showMails(mails) {
  const win2 = mails.some(m => /内定/.test(m[1])), body = el('div'); mails.forEach(m => { const p = el('p', 'say'); p.append(el('b', '', m[0]), el('br'), m[1]); body.append(p); });
  sheet(win2 ? '内定が出ました！' : 'メールが届いています', win2 ? '就活ノートから、入る会社を決められます。もっと上をめざして続けてもOK。' : '', [{ label: win2 ? '就活ノートを見る' : 'よし、今日も行こう', main: 1, on: win2 ? huntNote : closeSheet }].concat(win2 ? { label: 'まだ続ける', on: closeSheet } : []), body);
}
// 卒業の日：内定があれば選ぶ。なければ、かもめ坂の部長が声をかけてくれる
function graduation() {
  const list = offers();
  if (list.length) return sheet('卒業の日', '就活はここまで。どの会社に入る？', list.map(c => ({ label: c.name, note: CO_TYPES[c.type].name + '\n1年目 ' + firstPay(c) + '万円', on: () => sure(c.name + 'に入る？', 'ほかの会社の内定は、おことわりします。', 'この会社に入る', () => join(c)) })));
  const c = COMPANIES[MY_FIRST];
  sheet('卒業の日', '内定はまだない。帰り道、よく見かける「部長」が声をかけてくれた。', [{ label: 'お世話になります！', note: c.name, main: 1, on: () => join(c) }], el('p', 'say', '「毎日がんばってるの、見てたよ。うちに来ないか？ 小さいけど、面倒見はいいんだ」'));
}
function decide(c) { sheet(c.name + 'に決める？', '就活はここで終わり、つぎの月曜から働きはじめます。\nほかの会社の選考と内定は、おことわりします。', [{ label: 'この会社に入る', main: 1, on: () => join(c) }, { label: 'もう少し考える', on: closeSheet }]); }
function join(c) {
  const study = S.hunt.study, tried = Object.keys(S.hunt.apps).length;
  S.phase = 'job'; S.company = c.id; S.visit = null; S.exp = Math.min(140, Math.round(study * 1.3)); S.day++; while (weekIdx() !== 0) S.day++;
  Object.assign(S, { cv: null, sal: 1, coDay: S.day, hist: [], rec: { rel: 0, clean: 0, saved: 0 }, ch: { apps: {}, scouts: [], plan: null }, kept: 0, off: 0, leaving: null, ot: null, weeks: 0, role: 'dev', roleDay: S.day, sk: {}, move: null, proj: null, rem: null, solo: 0, duty: remoteDays() ? 'first' : null, t: 7 * 60, worked: false, work: null, delay: false, visited: {}, talked: {}, log: [], earn: 0, spend: 0, rain: false, rides: Math.max(S.rides, 0) }); addSta(100); addMood(20);
  save(); morning();
  sheet(c.name + ' 入社の日', (tried ? tried + '社に応募して、たどりついた場所。\n' : '') + '今日から社会人です。', [{ label: 'いってきます', main: 1, on: closeSheet }], listBox([['タイプ', CO_TYPES[c.type].name]].concat(standRows(c), [['勤務地', c.bld.name + ' ' + c.floor + '階'], ['始業', startText(c)], ['1年目の年収', firstPay(c) + '万円'], ['1日のきほん給', yen(dayPay(0))], ['いそがしさ', dots(c.busy)]])));
}
function huntGoal() {
  const h = S.hunt, left = '（卒業まであと' + Math.max(0, HUNT_DAYS - S.day) + '日）';
  if (S.visit != null) return ['会議室Aで、面接官が待っています。', byId('meet')];
  if (scene === 'office') return ['面接おつかれさま。エレベーターで1階へおりよう。', byId('elev')];
  const iv = Object.keys(h.apps).map(i => COMPANIES[i]).find(c => /^iv/.test(h.apps[c.id].st));
  const web = COMPANIES.find(onlineOk);
  if (web && scene === 'town' && !isHoliday() && S.t < 17.5 * 60) return ['オンライン面接：' + web.name + '（家のパソコンで・平日9〜18時）', homeB()];
  if (iv && !isHoliday() && S.t < 17.5 * 60) return ['面接：' + iv.name + '（' + iv.bld.name + ' ' + iv.floor + '階・平日9〜18時）', scene === 'town' ? byId('station') : iv.bld];
  if (offers().length) return ['内定があります。就活ノートで会社を決めるか、続けるか選ぼう。' + left, null];
  if (S.t > 20 * 60) return ['今日はここまで。家でゆっくり休もう。' + left, wayTo('home')];
  return [(scene === 'town' ? '実力をつけるか、家のパソコンで会社さがし。応募できる会社 ' : 'ビルの案内板で会社を選ぼう。応募できる会社 ') + openCount() + '社' + left, null];
}
