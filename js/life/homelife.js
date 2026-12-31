// 家ですごす：家の中でできること。どれも1日1回
const HOME_DO = [
  { k: 'nap', name: 'ひと眠りする', note: '体力+14', min: 45, sta: 14, off: () => S.t < 11 * 60 ? '起きたばかり' : S.t >= 21 * 60 ? 'もう寝る時間' : '', log: 'ひと眠りして、すっきりした' },
  { k: 'bath', name: 'お風呂に入る', note: '体力+8 気分+6', min: 30, sta: 8, mood: 6, log: '家のお風呂であたたまった' },
  { k: 'cook', name: 'ごはんを作って食べる', note: '体力+16 気分+7', min: 45, sta: 16, mood: 7, off: () => S.food ? '' : 'スーパーで材料を買おう', do: () => { S.food = 0; }, log: '家でごはんを作って食べた' },
  { k: 'clean', name: '部屋をそうじする', note: '気分+9 体力-4', min: 30, sta: -4, mood: 9, log: '部屋をきれいにした' },
  { k: 'movie', name: () => hasBig('tv') ? '大きなテレビで映画を見る' : 'スマホで動画を見る', note: () => '気分+' + (hasBig('tv') ? 16 : 10), min: 60, mood: () => hasBig('tv') ? 16 : 10, log: '家で映画や動画を楽しんだ' },
  { k: 'train', name: '筋トレをする', note: '気分+8 体力-7', min: 20, sta: -7, mood: 8, log: '筋トレをした' },
  { k: 'study', name: () => has('pc') ? 'パソコンで作って学ぶ' : '参考書で勉強する', note: () => (hunting() ? '基礎力アップ' : '経験 +' + (has('pc') ? 16 : 10) + 'くらい') + ' 体力-6', min: 60, sta: -6, do: () => studyHome(has('pc') ? 16 : 10), log: '家で勉強した' },
  { k: 'call', name: '友だちに電話する', note: () => '気分+8' + (hunting() ? ' 話す力アップ' : ''), min: 30, mood: 8, off: () => S.t < 9 * 60 ? 'まだ朝早い' : S.t >= 22 * 60 ? 'もう夜おそい' : '', do: () => hunting() ? gain('talk', 4) : '', log: '友だちと電話で話した' },
  { k: 'sell', name: 'いらない物をフリマに出す', note: '+800円 体力-3', min: 30, sta: -3, do: () => { earn(800); }, log: 'いらない物が、フリマで売れた' },
  { k: 'plant', name: '観葉植物の世話をする', note: '気分+5', min: 10, mood: 5, show: () => has('plant'), log: '観葉植物に水をあげた' },
];
function studyHome(n) { if (hunting()) return gain('study', n * 0.45); return '経験+' + addExp(n); }
const val = v => typeof v === 'function' ? v() : v;
const homeLeft = () => HOME_DO.filter(h => (!h.show || h.show()) && !S.visited['h_' + h.k]).length + (canRehearse() && !S.visited.h_talk ? 1 : 0);
const canRehearse = () => hunting() || chOpen().some(chIv);
// できること1つぶんのボタン。again=したあとに開く画面（家具からのときは、カードを閉じて部屋にもどる）
function homeRow(h, again) {
    const sta = val(h.sta) || 0, no = S.visited['h_' + h.k] ? '今日はもうした' : h.off && h.off() || (S.t + h.min > 24 * 60 - 10 ? 'もうおそい' : S.sta < -sta ? '体力が足りない' : '');
    return { label: val(h.name), note: no || val(h.note) + '\n' + h.min + '分', off: !!no, on: () => {
      S.visited['h_' + h.k] = 1; S.t += h.min; addSta(sta); addMood(val(h.mood) || 0); const said = h.do && h.do(); S.log.push(h.log); updateHud(); toast(h.log + (said ? '　' + said : '')); again();
    } };
}
const talkRow = () => { const no = S.visited.h_talk ? '今日はもうした' : S.sta < 6 ? '体力が足りない' : S.t > 23 * 60 ? 'もうおそい' : ''; return { label: '面接の練習をする', note: no || '質問2つ 体力-6\n40分', off: !!no, on: rehearse }; };
const wakeRow = again => ({ label: '起きる時間を決める', note: (S.biz ? '社長の日と、お休みの朝' : 'お休みの日の朝') + '\nいま ' + S.wake + ':00', on: () => wakePick(again) });
function homeLife() {
  const opts = HOME_DO.filter(h => !h.show || h.show()).map(h => homeRow(h, homeLife)); if (canRehearse()) opts.unshift(talkRow());
  opts.sort((a, b) => (a.off ? 1 : 0) - (b.off ? 1 : 0));
  if (!hunting()) opts.push(wakeRow(homeLife));
  sheet('家ですごす', homeMust() ? 'いま ' + clockText(S.t) + '。仕事は' + startText(myCo()).replace('までに', '') + 'からなので、のんびりしすぎに注意。' : 'いま ' + clockText(S.t) + '。何をしよう？', opts.concat({ label: '家の画面にもどる', main: 1, on: enterHome })); setFree('わが家', enterHome);
}
function wakePick(again) {
  sheet('何時に起きる？', S.biz ? '社長の日と、お休みの日の朝に使います。お店は、10時ごろにはだいたい開いています。' : 'お休みの日の朝に使います。仕事の日は、' + clockText(wakeAt()) + 'に起きます。', [7, 8, 9, 10].map(h => ({ label: h + ':00', note: h === S.wake ? 'いまの時間' : '', main: h === S.wake, on: () => { S.wake = h; toast('明日から、' + h + ':00に起きます'); again(); } })).concat({ label: 'もどる', on: again })); setFree();
}
// 鏡の前で練習。本番と同じ問題が出るので、答え方の理由をおぼえられる
function rehearse() {
  playQuiz('面接の練習', '鏡の前で、声に出してみよう。', shuffle((hunting() ? IV_QS : CH_QS).concat(DEEP_QS)).slice(0, 2), 0, pts => {
    S.visited.h_talk = 1; S.t += 40; addSta(-6); S.log.push('家で面接の練習をした'); const r = hunting() ? gain('talk', 3 + pts * 2) : '経験+' + addExp(4 + pts * 3); updateHud();
    sheet('練習おわり', pts >= 1.5 ? '鏡の中の自分が、少したのもしく見えた。' : '言葉につまった。どこを直せばいいかは、わかった。', [{ label: '家ですごす', main: 1, on: homeLife }], el('p', 'gift', r)); passBy();
  });
}
