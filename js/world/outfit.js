// 主人公の服。場面で自動的に着がえる
// suit=スーツ / work=シャツと社員証（服装が自由な会社） / plain=ふだん着 / room=部屋着
const FREE_WEAR = ['web', 'venture', 'game'];       // 服装が自由な会社のタイプ
const PANTS = { suit: [[0.23, 0.25, 0.32], [0.3, 0.2, 0.17]], work: [[0.72, 0.62, 0.47], [0.93, 0.94, 0.95]], plain: [[0.3, 0.43, 0.62], [0.95, 0.95, 0.96]], room: [[0.62, 0.66, 0.72], [0.93, 0.72, 0.45]] };       // ズボンとくつの色
let LOOKS = {};
function makeLooks(h) {
  const own = h.c === '#39466b' ? '#e0a23f' : h.c, tops = { suit: '#39466b', work: '#dfe9f3', plain: own, room: '#a9c3dc' }; LOOKS = {};
  Object.keys(tops).forEach(w => { LOOKS[w] = Object.assign({}, h, { me: 1, wear: w, c: tops[w] }); });
}
// いまの場面に合う服
function outfit() {
  const job = !hunting() && FREE_WEAR.includes(myCo().type) ? 'work' : 'suit';
  if (inHome()) return 'room';
  if (S.visit != null) return 'suit';                                     // よその会社の面接
  if (hunting()) return scene === 'town' ? 'plain' : 'suit';               // 就活で行くオフィス街はスーツ
  if (scene === 'office') return job;
  if (isRemote() || isHoliday() || S.off || S.homeDay === S.day && S.worked) return 'plain';       // 家に帰って着がえたあとも
  return job;
}
// 胸もとなど、服ごとの形（mesh.js の makePersonMesh から呼ぶ）
function wearParts(m, p) {
  const white = [1, 1, 1], c = rgb(p.c, 0.82), bag = [0.42, 0.27, 0.19];
  if (p.wear === 'suit') { m.box(-0.05, 0.36, 0.15, 0.05, 0.52, 0.185, white); m.box(-0.022, 0.24, 0.185, 0.022, 0.48, 0.205, [0.79, 0.31, 0.17]); m.box(0.2, 0.08, -0.1, 0.29, 0.24, 0.17, bag); }
  if (p.wear === 'work') { [-0.055, 0.055].forEach(x => m.box(x - 0.01, 0.34, 0.145, x + 0.01, 0.52, 0.175, [0.12, 0.4, 0.76])); m.box(-0.06, 0.24, 0.17, 0.06, 0.35, 0.2, white); m.box(-0.04, 0.29, 0.2, 0.04, 0.33, 0.206, [0.12, 0.4, 0.76]); m.box(0.2, 0.08, -0.1, 0.29, 0.24, 0.17, bag); }
  if (p.wear === 'plain') { m.ball(0, 0.49, -0.1, 0.19, 0.075, 0.13, c, 10, 5); m.box(-0.1, 0.22, 0.15, 0.1, 0.31, 0.195, c); [-0.045, 0.045].forEach(x => m.box(x - 0.009, 0.36, 0.145, x + 0.009, 0.48, 0.175, white)); }       // パーカー
  if (p.wear === 'room') { [0.24, 0.33, 0.42].forEach(y => m.tube(0, y, 0, y + 0.035, 0.196 - (y - 0.17) * 0.13, 0.192 - (y - 0.17) * 0.13, white, 10)); }       // しましまの部屋着
}
// 足。服ごとにズボンの色が変わる
function legsOf(p) {
  if (!p.wear) return legs;
  const k = 'legs-' + p.wear; if (!people.has(k)) people.set(k, upload(makeLegMesh(PANTS[p.wear]))); return people.get(k);
}
