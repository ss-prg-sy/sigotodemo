// 働き方：フレックスとリモートワーク
// S.rem = { w: 何週目, n: その週に在宅した回数 } / S.duty = 今日は出社する理由 / S.solo = 家にこもって働いた連続日数
const weekNo = () => Math.floor((S.day - 1) / 7);
const remoteUsed = () => S.rem && S.rem.w === weekNo() ? S.rem.n : 0;
const remoteDays = () => STYLE[myCo().style].days || 0;            // 週に何日まで在宅できるか
const isRemote = () => !!(S.work && S.work.remote);
const canRemote = () => !hunting() && !isHoliday() && !S.work && !S.worked && (S.biz ? S.t < 17 * 60 : !S.duty && remoteUsed() < remoteDays() && S.t < 15 * 60);
// 朝に決まる、出社しないといけない日
const newDuty = () => !S.biz && !hunting() && !isHoliday() && remoteDays() && Math.random() < 0.14 ? roleJobs().server ? 'server' : 'team' : null;
const DUTY = { team: '今日はチームで集まる出社日', server: '今日はサーバー点検の当番', first: '入社日は、会社であいさつ' };

function startRemote(at) {
  S.rem = { w: weekNo(), n: remoteUsed() + 1 }; checkIn(true); remoteDesk(at);
}
// 家か喫茶店で仕事のつづき
function remoteDesk(at) {
  const w = S.work; w.place = at; if (at === 'cafe') w.cafe = true;
  if (w.task) return runJob(w.task);
  if (lunchTime()) return sheet('お昼休み', '13:00まで自由時間。町のお店へ食べに行ってもいい。', [
    { label: 'ここで軽く食べて、午後へ', note: '体力+5', main: 1, on: () => { addSta(5); S.t = 13 * 60; updateHud(); chooseJob(); } }, { label: '町へ出かける', on: at === 'home' ? leaveShop : closeSheet }]);
  chooseJob();
}
function remoteOption(at) {
  if (isRemote() && !S.worked) return [{ label: lunchTime() ? '席につく' : '仕事のつづきをする', note: at === 'home' ? '自分の机で' : 'いつもの席で', main: 1, on: () => remoteDesk(at) }];
  if (!canRemote()) return [];
  return [{ label: at === 'home' ? '在宅で仕事をはじめる' : 'ここで仕事をはじめる', note: S.biz ? '社長は毎日でもOK' : 'リモート 今週' + (remoteUsed() + 1) + '/' + remoteDays() + '日', main: !S.biz, on: () => sure('リモートで仕事をはじめる？', '今日は出社せず、' + (at === 'home' ? '家' : '喫茶こもれび') + 'で働きます。\nはじめると、今日は会社へ行く日に変えられません。', 'はじめる', () => startRemote(at)) }];
}
function remoteBody() {
  if (!isRemote() || S.work.place !== 'home') return null;
  const c = document.createElement('canvas'); drawRoom(c); return c;
}
// 1日の終わり：ひとりの日が続くと、少しさびしい
function soloCount() {
  S.solo = isRemote() && !S.work.cafe ? (S.solo || 0) + 1 : 0;
  if (S.solo >= 3) { addMood(-8); S.log.push('家で働く日が続いて、少し人が恋しい'); return '\nひとりの日が続いて、ちょっとさびしい。気分-8'; }
  return '';
}
