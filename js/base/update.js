// 遊びながらの更新：ときどき、自分のページ（index.html）だけを見に行き、番号（?v=）が新しくなっていたら知らせる
// 送る情報はない。ほかのサイトとは通信しない。セーブは朝だけなので、「つぎの朝に更新」を選べば、何も失わない
const VER = +((document.querySelector('script[src*="?v="]') || { src: '' }).src.split('?v=')[1] || 0), SEE_EVERY = 10 * 60e3;
let newVer = 0, sawAt = 0, updWait = false;
async function seeUpdate(asked) {
  if (!asked && (document.hidden || newVer || Date.now() - sawAt < SEE_EVERY) || !VER) return false; sawAt = Date.now();
  try {
    const r = await fetch(location.pathname, { cache: 'reload', credentials: 'omit' }), m = r.ok && (await r.text()).match(/\?v=(\d+)/); if (!m) return null;
    if (+m[1] > VER) { newVer = +m[1]; showNews(); return true; } return false;
  } catch (e) { return null; }       // 電波がないときは、つぎの機会に
}
// 夜のあいだの知らせを読み終わって、まだ何もしていない朝か（時計の進みだけは数えない）
const plainS = s => JSON.stringify(Object.assign({}, s, { t: 0 }));
const calmNow = () => { if (!playing) return true; if (sheetOpen || waiting.length || S.t > 9.5 * 60) return false; try { return plainS(JSON.parse(localStorage.getItem(SAVE_KEY))) === plainS(S); } catch (e) { return false; } };
function showNews() { const b = $('news'); b.hidden = !newVer || updWait; b.textContent = '新しい版があります　更新'; }
function reloadGame() {
  try { if (playing) sessionStorage.setItem('mg-go', '1'); sessionStorage.setItem('mg-upd', String(newVer)); } catch (e) { /* 題名の画面からになるだけ */ }
  $('fade').classList.add('on'); setTimeout(() => location.reload(), 260);
}
function updateCard() {
  const calm = !playing || calmNow(), late = playing && !calm;
  sheet('新しい版があります', late ? 'ゲームのセーブは、朝だけです。いますぐ更新すると、今日の朝からやり直しになります。' : 'いま更新しても、何も消えません。数秒で終わります。', late ? [
    { label: 'つぎの朝に更新する', note: '何も消えない', main: 1, on: () => { updWait = true; showNews(); closeSheet(); toast('つぎの朝に、自動で更新します'); } }, { label: 'いますぐ更新する', note: '今日の朝から', on: reloadGame }, { label: 'あとで', on: closeSheet }]
    : [{ label: '更新する', main: 1, on: reloadGame }, { label: 'あとで', on: closeSheet }]);
}
setInterval(() => { if (updWait && playing && calmNow()) { updWait = false; reloadGame(); } else seeUpdate(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - sawAt > 60e3) { sawAt = 0; seeUpdate(); } });

// ---- 設定 ----
function optHome() {
  const body = el('div'), row = (t, l, on, go) => { const c = el('div', 'chips'); l.forEach((n, i) => { const b = el('button', i === on ? 'on' : '', n); b.setAttribute('aria-pressed', i === on); b.onclick = () => { go(i); setVol(); optHome(); }; c.append(b); }); body.append(el('h3', 'part', t), c); };
  row('音の大きさ', ['なし', '小', '中', '大'], opt.vol, i => { opt.vol = i; }); row('押したときの音', ['なし', 'あり'], opt.se, i => { opt.se = i; }); row('町の音（鳥・風・車など）', ['なし', 'あり'], opt.air, i => { opt.air = i; });
  sheet('設定', '', [{ label: 'あそびかた', note: '動かしかた・目標', on: () => howHome('start') }, newVer ? { label: '新しい版に更新する', main: 1, on: updateCard } : { label: '新しい版があるか確かめる', note: 'いまは v' + VER, on: async () => { const r = await seeUpdate(true); if (r) updateCard(); else toast(r === null ? '確かめられませんでした。電波を見てください' : 'いまの版が、いちばん新しいです'); } }, { label: 'とじる', on: closeSheet }], body);
}
$('btnSet').onclick = $('btnSet0').onclick = optHome; $('news').onclick = updateCard;
