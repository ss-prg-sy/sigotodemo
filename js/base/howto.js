// あそびかた：はじめての人への説明と、「発展したらできること」の一覧（もくひょう）。値段や条件は、ゲームの決まりをその場で読むので、変えてもずれない
const HOW_TABS = [['start', 'はじめ'], ['hand', 'そうさ'], ['day', '1日'], ['goal', '目標'], ['help', '質問']];
let howTab = 'start';
// 小さな絵（線と丸だけ）
const HOW_ICON = {
  drag: '<circle cx="15" cy="38" r="8" fill="#d6e5f6"/><path d="M15 38C22 26 30 22 42 20" stroke="#1f66c1" stroke-dasharray="1 6"/><path d="M36 13l8 6-7 8" stroke="#1f66c1"/><circle cx="15" cy="38" r="3.5" fill="#1f66c1"/>',
  house: '<path d="M10 28L28 12l18 16" stroke="#c9502c"/><path d="M15 26v18h26V26" fill="#fff3df" stroke="#8a5a3c"/><path d="M24 44V33h8v11" fill="#c98a5a" stroke="#8a5a3c"/><circle cx="42" cy="42" r="9" stroke="#1f66c1" stroke-dasharray="4 4"/><circle cx="42" cy="42" r="3" fill="#1f66c1"/>',
  talk: '<circle cx="18" cy="24" r="7" fill="#f3cfae" stroke="#33272a"/><path d="M7 46c0-9 5-13 11-13s11 4 11 13z" fill="#4c8f8a" stroke="#2f5f5b"/><path d="M31 9h17a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H38l-5 5v-5h-2a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3z" fill="#fff" stroke="#1f66c1"/><path d="M35 17h.1M40 17h.1M45 17h.1" stroke="#1f66c1" stroke-width="3.4"/>',
  mark: '<path d="M16 9h24L28 27z" fill="#c9502c" stroke="#fff"/><path d="M8 40h40v8H8z" fill="#1f66c1" stroke="#174f9c"/><path d="M14 34h28" stroke="#9fb1c6"/>',
  map: '<path d="M8 14l13-5 14 5 13-5v33l-13 5-14-5-13 5z" fill="#e3f1dc" stroke="#4f8a5c"/><path d="M21 9v33M35 14v33" stroke="#9cc4a4"/><path d="M28 36c-6-7-7-10-7-12a7 7 0 0 1 14 0c0 2-1 5-7 12z" fill="#d9573f" stroke="#fff"/>',
};
function howRow(icon, name, text) { const r = el('div', 'how'), p = el('div'); r.innerHTML = '<svg viewBox="0 0 56 56" width="52" height="52" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HOW_ICON[icon] + '</svg>'; p.append(el('b', '', name), el('span', '', text)); r.append(p); return r; }
const howHand = () => [howRow('drag', '画面をなぞる', 'その方向へ歩きます。パソコンなら、WASDか矢印キーでも歩けます。'), howRow('house', '建物やつくえをタップ', 'そこまで歩いて、中に入ったり使ったりします。'), howRow('talk', '人をタップ', '話せます。何度も話すと、仲良くなります。'), howRow('mark', '迷ったら、赤い矢印', 'つぎに行く所のしるしです。画面の下にも、やることが出ます。')];

// ---- もくひょう：発展したらできること ----
// [題, できること, 条件, もう できたか, 進みぐあい（0〜1。町や社会人になってから）]
function howGoals() {
  const work = playing && !hunting(), exp = n => work ? S.exp / n : 0, cash = n => playing ? S.money / n : 0, lv = playing ? townLv() : 0, own = playing && !!S.biz, pay = work ? payNow() : 0, all = work ? allCars() : [];
  const shops = BUILDINGS.filter(b => b.lv > 1 && b.lv < 90 && b.id !== 'mansion').sort((a, b) => a.lv - b.lv), low = (...a) => Math.min(...a), rank = i => '経験 ' + RANKS[i].exp;
  return {
    'しごと': [
      ['会社に入る', '内定をもらって、社会人になる。IT、お店、役場、銀行、建設からえらべる', '就活の' + (HUNT_DAYS - 1) + '日のあいだに', playing && !hunting(), 0],
      [RANKS[2].name + 'になる', '年収が上がる。働く年数もいるので、あせらずに', rank(2) + '・' + yearText(RANKS[2].yr) + '働く', work && rankIdx() >= 2, work ? low(exp(RANKS[2].exp), S.yr / RANKS[2].yr) : 0],
      ['起業して社長になる', '社員をふやし、自社ビルを建て、よその会社も買える', rank(2) + '・お金 50万円', own, work ? low(exp(RANKS[2].exp), cash(5e5)) : 0],
      ['新しい事業を始める', 'アプリ、お店、まちづくり。当たると大きくのびる', '社長になって\n会社のお金 ' + man(100) + 'から', own && !!(S.biz.ven || []).length, own ? S.biz.cash / 1e6 : 0],
      ['子会社を作る', '社長のまま、もう1つの会社を持てる', '社長になって・社員' + SUB_MIN + '人\n会社のお金 ' + man(500), own && subMine(S.biz) > 0, own ? low((S.biz.n + 1) / SUB_MIN, S.biz.cash / 5e6) : 0],
      ['子会社の自社ビルを建てる', '子会社の利益がふえて、町のながめも変わる', 'お金 ' + bigYen(OWN_BUILD[1][0] * 0.6) + 'から', own && builders(S.biz).some(c => firmOf(c).own), own && builders(S.biz).length ? S.biz.cash / (OWN_BUILD[1][0] * 0.6) : 0],
      ['町いちばんの本社を建てる', '社員を5万人までふやせる。2万人をこえられるのは、町で1社だけ', '社員' + GIANT_FROM.toLocaleString('ja-JP') + '人・利益が町で1番\n会社のお金 ' + bigYen(OWN_BUILD[GIANT][0] * 0.6) + 'から', own && S.biz.own === GIANT, own && !giantOf() ? low((S.biz.n + 1) / GIANT_FROM, S.biz.cash / (OWN_BUILD[GIANT][0] * 0.6), topCo() === S.biz ? 1 : 0.5) : 0],
      ['お客さまと契約する', '社長が営業に行って、1年の契約をとる', '社長になってから', own && cusOf(S.biz).length > 0, 0]],
    'くらし': [
      ['車を買う', '電車に乗らずに通勤、休みの日はドライブ', 'お金 ' + man(CARS.kei.price) + 'から', all.length > 0, work ? cash(CARS.kei.price) : 0],
      ['広い部屋に引っこす', '大きな家具が置けて、よく休める', '年収 ' + needPay('mansion') + '万円\nお金 ' + man(HOMES.mansion.first), work && S.home !== 'apart', work ? low(pay / needPay('mansion'), cash(HOMES.mansion.first)) : 0],
      ['タワーマンションに住む', '32階の窓から、町を見おろせる', '年収 ' + needPay('tower') + '万円\nお金 ' + man(HOMES.tower.first), work && S.home === 'tower', work ? low(pay / needPay('tower'), cash(HOMES.tower.first)) : 0]],
    '町': shops.map(b => [b.name.split(' ')[0], 'ができる', '町のレベル ' + b.lv, playing && built(b), 0]).reduce((o, r) => { const last = o[o.length - 1]; if (last && last.done === r[3] && last.n < 3) { last.n++; last.names.push(r[0]); last.to = r[2]; } else o.push({ done: r[3], n: 1,  names: [r[0]], from: r[2], to: r[2] }); return o; }, []).map(g => [g.names.join('・'), g.names.includes('ゲームセンター') ? 'ゲームセンターには、パチンコやスロットも' : g.done ? '' : '新しく建つ', g.from + (g.to !== g.from ? '〜' + g.to.replace(/\D/g, '') : ''), g.done, g.done ? 1 : lv / +g.from.replace(/\D/g, '')]).concat([
      ['お店や建物を大きくする', '新しいメニューがふえる', '町のレベル ' + TOWN_LEVELS.length + '\nか、お金 50万円', work && S.gave > 0, work ? Math.max(lv / TOWN_LEVELS.length, cash(5e5)) : 0],
      ['まちづくり会議に出る', '建物を好きな場所へ動かす、お店を合体する、空き地に家を建てる', '町に ' + bigYen(COUNCIL.gave) + '出す\nか、' + COUNCIL.day + '日くらして仲良くなる', work && !!S.plan.said, work ? Math.max(S.gave / COUNCIL.gave, low(S.day / COUNCIL.day, bondSum() / COUNCIL.bond)) : 0],
      ['ショッピングモールを作る', '4つのお店が、1つの大きな建物に', '集めるお金 ' + bigYen(MALL_COST), playing && !!S.mall, work ? (S.fund.mall || 0) / MALL_COST : 0],
      ['「' + FIELD_NAME + '」を育てる', 'となりの村に、お店や別荘、本社を建てられる', '建てるお金', playing && Object.keys(S.field.lots).length > 0, 0]]),
    'つぎの世代': [['子どもたちにプログラミングを教える', '育った子が、つぎの主人公や、会社の後輩になる', '土日の10:00〜15:00\n小学校で', playing && S.kids.l.length > 0, 0], ['バトンをわたす', '後輩や学生が、つぎの主人公に。町も会社も、そのまま続く', rank(3) + '・働いて' + BATON_DAYS / 7 + '週間', playing && S.gen > 1, work ? low(exp(RANKS[3].exp), S.day / BATON_DAYS) : 0]],
  };
}
const howWords = l => { const d = listBox(l); d.classList.add('words'); return d; };
function howGoal(body) {
  const G = howGoals(), next = playing && Object.values(G).flat().filter(g => !g[3]).sort((a, b) => b[4] - a[4])[0], first = playing && hunting() ? G['しごと'][0] : next;
  body.append(el('p', 'lead', '決まったゴールはありません。気になるものを、1つえらんで目標にしてみよう。'));
  if (first) { const a = el('div', 'ask'); a.append(el('small', '', hunting() ? 'いまの目標' : 'いちばん近い目標'), el('b', '', first[0]), el('span', '', first[4] >= 1 ? 'もう条件がそろっています。' : first[2].replace('\n', '・'))); body.append(a); }
  Object.entries(G).forEach(([k, l]) => {
    body.append(el('h3', 'part', k)); const box = el('div', 'goals'); body.append(box);
    if (k === '町') box.before(el('p', 'lead', '町のレベルは、お店でお金を使ったり、人と話したりすると上がります。' + (playing ? 'いまは、レベル' + townLv() + '。' : '')));
    l.forEach(([t, can, need, done, p]) => { const r = el('div'); r.append(el('b', '', t), el('i', done ? 'ok' : p >= 1 ? 'can' : '', done ? 'できた' : p >= 1 ? 'いま、できる' : need)); if (can) r.append(el('span', '', can)); if (!done && playing && p > 0 && p < 1) { const c = el('div', 'clock'), em = el('em'); em.style.width = clamp(p, 0.03, 1) * 100 + '%'; c.append(em); r.append(c); } box.append(r); });
  });
}
const hoursText = k => clockText(HOURS[k].start) + '〜' + clockText(HOURS[k].end) + '、' + restText(HOURS[k]) + 'が休み';
const HOW = {
  start(b) {
    b.append(el('p', 'lead', 'すきな会社で働きながら、町でくらすゲームです。IT、お店・飲食、役場、銀行、建設からえらべます。決まったゴールはなく、すきなだけ続けられます。'));
    const o = el('ol', 'flow'); [['会社に入る', '学生の就活で業界をえらぶ。すぐに働く（ITの会社）でもOK'], ['働く', '仕事のミニゲームで、お金と経験がたまる'], ['くらす', '寄り道、買い物、引っこし、車。人とも仲良くなれる'], ['町が育つ', 'お店を使うほど、新しい建物ができる'], ['大きくなる', '出世、転職、起業。やがて、つぎの主人公へ']].forEach(([t, x]) => { const l = el('li'); l.append(el('b', '', t), el('span', '', x)); o.append(l); }); b.append(o);
  },
  hand(b) { b.append(...howHand(), howRow('map', '下の「町の地図」', '町ぜんぶが見えます。行きたい所をタップすると、自動で歩いて行けます。')); },
  day(b) {
    b.append(howWords([['朝', '家を出て、駅から電車で会社へ'], ['〜9:00', '自分の席で、今日の仕事をえらぶ\n（会社によって、8:00〜11:00）'], ['昼', 'ごはんを食べて、ひと休み'], ['夕方から', '寄り道、買い物、勉強'], ['夜', '家で「寝る」と、つぎの朝へ'], ['土日', 'お休み。すきにすごそう\n（お店・飲食の会社は、水曜と木曜）']]), el('h3', 'part', '上に出ている3つの線'), howWords([['体力', '寝る・食べる・お風呂でもどる。\n少ないと、仕事がむずかしくなる'], ['気分', '遊ぶ・話すで上がる。\n高いほど、経験がたまりやすい'], ['経験', '仕事や勉強でふえて、出世する\n（学生は「実力」。会社にえらばれる力）']]),
      el('p', 'gift', '時計は、歩いているあいだに進みます。カードを読んでいるときは止まるので、ゆっくりどうぞ。社長になって「経営」を開いているときだけは、ゆっくり進みます（1秒で1分）。'));
  },
  goal: howGoal,
  help(b) {
    [['家では、何をすればいい？', '決まりはありません。部屋を歩いて、気になる家具をタップすると、できることが出ます。\n・ベッド：寝ると、明日の朝に\n・つくえ：勉強、就活、転職、在宅の仕事\n・台所、お風呂、物入れなども\nソファやクッションにすわって、ぼんやりしていてもだいじょうぶ。買った家具は、部屋にふえていきます。\n下の「できること」なら、歩かずにえらべます。'], ['なかなか昇進しない', '昇進には、経験と働いた年数の両方がいります。めやすは、はじめの昇進が' + RANKS.slice(1).map(r => yearText(r.yr)).join('、つぎが') + '。1日に星を8こ以上とると、少し早くなります。\nあと何か月かは「キャリア」で見られます。「スキップ」で、月ごとに進めてもだいじょうぶ。\n起業とバトンは、年数がなくても、経験がたまればできます。'], ['IT以外でも働ける？', '就活や転職のとき、家のパソコンで業界をえらべます。仕事のミニゲーム、時間、休み、給料がちがいます。\n・お店・飲食：' + hoursText('food') + '。土日は仕事\n・役場・公務：' + hoursText('hall') + '。安定していて休みが多い\n・銀行：' + hoursText('bank') + '。給料は高め、入るのはむずかしめ\n・建設：' + hoursText('build') + '。朝が早いぶん、夕方が長い\n起業は、IT・お店・建設で。役場と銀行は、作れません。'], ['どこへ行けばいいか、わからない', '赤い矢印のほうへ。下の「町の地図」からも行けます。'], ['もっと早く進めたい', '下の「スキップ」で、明日の朝・1週間・1か月と進められます。仕事中は、のこりを「おまかせ」にできます。'], ['お店が、まだ開いていない', 'お休みの日、社長の日、学生のときは、お店の前で「開くまで待つ」がえらべます。下の「スキップ」からも、10:00やお昼まで進められます。\n社長の日とお休みの朝に起きる時間は、家の「家ですごす」で決められます（はじめは9:00）。'], ['お金がない', '学生は、スーパーでアルバイト。社会人は、働けばお金が入ります。家の「いらない物をフリマに出す」でも、少しふえます。'], ['体力がない', '早めに寝よう。スーパーで夕飯の材料を買っておくと、よく回復します。'], ['町の建物を動かしたい', '役場の「まちづくり会議」で決めます。\n「建物を引っこしする」をえらび、地図で建物、行き先の順にさわる。何けんでも、いっぺんに動かせます。動かせないのは駅だけです。\nお金は、小さな家やお店が' + bigYen(CARRY[0]) + '、中くらいの建物が' + bigYen(CARRY[1]) + '、役場やモールのような大きな建物が' + bigYen(CARRY[2]) + '。\nじゃまになる建物は、自動で空いた場所へずれます（こちらは無料）。'], ['お店を合体したあとの場所は？', '空き地としてとっておけます。あとから会議で、家や花だんにしたり、ほかの建物を動かしてきたりできます。'], ['小学校では、何ができる？', '土日の10:00〜15:00に、プログラミングを教えられます。1日1回、子どもの質問に3つ答えます。正しくて、わかりやすい答えほど、子どもたちの星がふえます。\n教えた子は、小学校を出たあと、1年ごとに中学生、高校生、就活生、社会人へ。就活生は、バトンをわたす相手にえらべます。社会人は、同じ会社の後輩になります。星が多いほど、実力や経験が高い状態から始まります。'], ['どんな会社を作れる？', '受託開発、自社アプリ、ITコンサル、ゲーム制作のほかに、「お店・飲食」と「まちづくり」もえらべます。\nアプリ、ゲーム、お店、まちづくりの会社は、それが本業になります。はじめの1つは100万円から7日で始められ、当たりやすくなります。社員が少なくても、同時に3つまで持てます。'], ['会社の種類で、仕事は変わる？', '変わります。\nIT：バグさがし、サーバーの点検など\nお店・飲食：注文どおりの調理、仕入れの計算、お客さまの声\nまちづくり：クレーンで積む、図面のまちがいさがし、建て主さんとの打合せ\n部屋や同僚、肩書きも変わります。「町の依頼」だけは、どの会社でも、ITで町の人を助ける仕事です。'], ['社長になったら、何をする？', '下の「経営」は、5つのタブに分かれています。\n・いま：営業、広告\n・人：採用、給料、働き方\n・お金：社長の年収、会社に入れるお金\n・会社：新しい事業、オフィス\n・グループ：会社を買う、子会社\n赤い丸がついたタブに、いまやるとよいことがあります。\n会社が小さいうちは「営業に行く」がおすすめ。平日の9:00〜17:00に、1日2社まで。相手の話から、気にしていることを読みとって、合う案を出します。契約は1年で、働く日ごとに売上がふえます。\n社員が' + SALE_TEAM + '人になったら、営業は社員にまかせられます。'], ['新しい事業って？', '「経営」の「会社」のタブにある「新しい事業」から始めます。会社のお金がいります。\n・アプリ、ゲーム：当たると大きいが、人気はだんだん落ちつく\n・お店：' + FIELD_NAME + 'の空き地に建つ。長く安定\n・まちづくり：工事の売上が入り、自分が動かす・建てるお金も安くなる\n町の3人の声から、いちばん多い困りごとを読みとると、当たりやすくなります。はずれても、見なおせます。'], ['社長のまま、別の会社を作れる？', '作れます。社員が' + SUB_MIN + '人になったら、「経営」の「グループ」から「新しい会社を作る（子会社）」へ。利益の3割が、毎日入ります。\nどの会社が何をしていて、いくら売れているかは「組織図を見る」でわかります。'], ['子会社のオフィスも建てられる？', '建てられます。「経営」の「会社」のタブ、「オフィスを移る・建てる」から「子会社のオフィスを決める」へ。グループの会社の画面や、' + FIELD_NAME + 'の空き地からもえらべます。お金は、いまの会社から出します。\n自社ビルになると、その会社の利益が15%ふえ、人もふえやすくなります。いっぱいになったら、大きくできます。\nはじめから町にある会社は、いまのビルのままです。'], ['仕事が多すぎるときは？', '人をふやすほかに、グループの会社へわたせます。「経営」の「いま」にある「仕事をグループにわたす」から。\n売上の1割が紹介料として入り、わたした会社の利益もふえます。引き受けられる量は、会社の人数で決まり、毎週もとにもどります。「おまかせ」にすると、' + PASS_FULL + '日ぶんをこえたとき、自動でわたします。'], ['グループの会社に、予算をわたすと？', '「経営」の「グループ」で会社をえらんで、「予算をわたす」。金額は自由です。\n・宣伝、立てなおし：' + AD_LONG + 'か月のあいだ、調子が上がる。調子の悪い会社ほど、よくきく\n・人をふやす：社員がふえて、利益もふえる\n・新しい設備：1人あたりの利益がふえる\n月のはじめに、グループの成績が会社の知らせでとどきます。'], ['' + FIELD_NAME + 'の建物を動かしたい', FIELD_NAME + '役場の「建物を引っこしする」から。空き地へ動かすことも、2つを入れかえることもできます。会議はいりません。\nいらなくなった建物は、土地をえらんで「とりこわして空き地にする」。本社ビルは「経営」の「会社」のタブから、オフィス街へも動かせます。'], ['グループの会社が、苦戦しているときは？', '助け方は2つあります。\n・お金で助ける：「予算をわたす」の「宣伝・立てなおし」\n・人で助ける：「社員を応援に送る」。4週間、相手の調子が上がります。そのあいだ、自分の会社は人がへって、仕事がたまりやすくなります。送れるのは、社員の3割まで。4週間たつと、自動で帰ってきます。'], ['パチンコやスロットで勝てる？', '減る日のほうが多いけれど、勝って帰れる日もあります。\nどの台にも、5日に1日くらい「出やすい日」があります。いつかは、つぎの日までひみつです。長く遊ぶほど減りやすいので、勝っているうちに帰るのがコツです。使うのは、ゲームの中のお金だけです。'], ['お金や年収を、早く決めたい', 'つまみの下のボタンが便利です。「+100万」「+1億」で足す、「半分」「最大」で一気に決める。数字のところを押すと、好きな金額を打ちこめます。'], ['住む家をかえたい', '「なぎさねこ不動産」でえらべます。モールができたあとは、モールの中にあります。\n町が育つと「グランみなと」が、空き地に家を建てると、その家も引っこし先にふえます。\n駅に近い家ほど、家賃や値段が高くなります。会議で家を動かすと、値段も変わります。'], ['セーブは？', '毎朝、自動でします。途中で閉じると、その日の朝からになります。\nセーブは、いま使っているブラウザの中だけにあります。ブラウザのデータを消すと、いっしょに消えます。'], ['最初からやり直したい', 'いちど閉じて開き直し、最初の画面の「はじめから」をえらぶ。いまのセーブは消えます。'], ['音を消したい', '画面の右上の「設定」から。']].forEach(([q, a]) => b.append(el('h3', 'part', q), el('p', 'say', a)));
  },
};
function howHome(tab) {
  if (HOW[tab]) howTab = tab; const body = el('div'), inner = el('div'); body.append(tabBar(HOW_TABS, howTab, howHome), inner); HOW[howTab](inner);
  const i = HOW_TABS.findIndex(t => t[0] === howTab), n = HOW_TABS[i + 1]; sheet('あそびかた', '', [n ? { label: 'つぎ：' + n[1], main: 1, on: () => howHome(n[0]) } : { label: 'わかった！', main: 1, on: closeSheet }], body); setFree();
}
// はじめての日だけ：歩き方を見せる。閉じると、いつもの始まりのカード（waiting）へ
function howFirst() { const b = el('div'); b.append(...howHand()); sheet('はじめに、動かしかた', '', [{ label: 'つぎへ', main: 1, on: closeSheet }, { label: 'もっとくわしく見る', on: () => howHome('start') }], b); }
$('btnHow').onclick = () => howHome('start');
