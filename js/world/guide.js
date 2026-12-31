// 町の案内：全体を見る画面の名札と、行き先えらび
const PARK_PLACE = { id: 'park', name: 'みなと公園', x: PARK.x, y: PARK.y, w: PARK.w, h: PARK.h, tall: 0.5, lv: 1 };
const PLACE_INFO = {
  cityhall: '町の記録を見る', station: '電車でオフィス街へ', super: '夕飯の材料を買う', cafe: 'ひと休み・リモートの仕事', furn: '家具を買う', bakery: 'パンで体力回復', sento: 'お風呂で体力回復', flower: '花を買う', book: '技術書とまんが', izakaya: '夜ごはんとお酒',
  shrine: 'おまいりをする', library: '本を読む', school: 'プログラミングを教える（土日）', game: 'ゲームで遊ぶ', tower: '高い所からながめる', estate: '引っこし先をさがす', carshop: '車を買う', park: '散歩・住人と話す',
  fstation: '電車で町やオフィス街へ', fsuper: '食べもの・買いもの', foffice: '土地を買う・建てる', mall: '4つのお店とフードコート', cinema: '映画を見る', gym: '体を動かす', sushi: 'お寿司を食べる', museum: '絵を見る',
  cstation: '電車で家のある町へ', conv: 'おにぎりと飲みもの', soba: '早いごはん', ccafe: 'ひと休み・資格の勉強', cbook: '専門書を買う', yakitori: '同僚と一杯', ramen: 'ラーメンを食べる',
  elev: '1階へおりる', lift: '社長室から1階へ', desk: '仕事を決める', meet: '打合せ・面談', board: '段取りの仕事', server: 'サーバーの点検', vend: '飲みものを買う', coffee: 'ひと休み',
};
const PLACE_TAG = { cityhall: '役場', station: '駅', super: 'スーパー', cafe: '喫茶店', furn: '家具', bakery: 'パン屋', sento: '銭湯', flower: '花屋', book: '本屋', izakaya: '居酒屋', shrine: '神社', library: '図書館', school: '小学校', game: 'ゲーム', tower: '展望タワー', estate: '不動産', carshop: '車屋', park: '公園',
  fstation: '駅', fsuper: '商店', foffice: '役場', mall: 'モール', cinema: '映画館', gym: 'ジム', sushi: '寿司', museum: '美術館', cstation: '駅', conv: 'コンビニ', soba: 'そば', ccafe: 'カフェ', cbook: '書店', yakitori: '焼き鳥', ramen: 'ラーメン', vend: '自販機', coffee: '休憩室' };
// 行き先の一覧での分け方
const PLACE_GROUP = [['通勤と家', b => isMine(b) || /station|elev|lift/.test(b.id) || b.co && b.co.length && !hunting() && b === myCo().bld], ['食べる・休む', b => /^(fsuper|cafe|bakery|sento|izakaya|sushi|conv|soba|ccafe|yakitori|ramen|vend|coffee)$/.test(b.id)], ['買う', b => /^(super|mall|furn|flower|book|cbook|estate|carshop)$/.test(b.id)], ['すごす', b => /^(fest|park|shrine|school|library|game|tower|cinema|gym|museum|cityhall|foffice)$/.test(b.id)], ['仕事の場所', b => /^(desk|meet|board|server)$/.test(b.id)], ['自分の土地と建物', b => !!b.land], ['オフィスビル', b => !!b.co], ['ほかの家', () => true]];
const isMine = b => scene === 'town' && b === homeB();
const placeName = b => isMine(b) ? 'わが家' : b.id === 'home' ? HOMES.apart.name : b.id === 'home3' ? HOMES.house.name : b.name;
const tagName = b => isMine(b) ? 'わが家' : PLACE_TAG[b.id] || (b.id === 'home3' ? '一軒家' : placeName(b));
const placeInfo = b => reqAt(b.id) ? REQS[b.id].who + 'が相談したいそうだ' : tenants(b).length ? (tenants(b).some(s => reqAt(s.id)) ? '相談したい人がいる' : PLACE_INFO[b.id]) + '\n中に：' + tenants(b).map(s => PLACE_TAG[s.id]).join('・') : b.land && b.kind === 'lot' ? lotNote(b).split('\n')[0] === '空いている' ? '土地を買って建てられる' : '工事中' : b.land && !b.co.length ? '自分で建てた建物' : b.id === 'cown' || b.land ? (b.co.length ? '自分の会社のビル' : '建てているところ') : isMine(b) ? '寝る・パソコンを使う' : PLACE_INFO[b.id] || (b.rooms ? (!hunting() && b === myCo().bld ? '自分の会社があるビル' : b.co.length + '社の会社が入るビル') : 'どんな家か見てみる');
const selfShut = b => !!b.open && (S.t < b.open[0] * 60 || S.t >= b.open[1] * 60), isShut = b => selfShut(b) && (b.id === 'mall' || tenants(b).every(selfShut));
function goals() {
  const l = places().filter(b => built(b) && canEnter(b) && !(scene === 'office' && guestNow() && ['desk', 'board', 'server'].includes(b.id)));
  return scene === 'town' ? l.concat(PARK_PLACE) : l;
}
const doorTo = b => b === PARK_PLACE ? PARK.gate : doorOf(b);
function walkMin(b) { const t = tileOf(me), d = doorTo(b), p = findPath(t.x, t.y, d.x, d.y); return p ? Math.ceil(p.length / me.speed * MIN_PER_SEC) : null; }

// ---- 行き先の一覧と、場所のカード ----
// 多いときは、することごとのタブに分ける
const PLACE_TABS = [['near', '家と駅', [0]], ['eat', '食べる', [1]], ['buy', '買う', [2]], ['fun', 'すごす', [3]], ['etc', 'ほか', [4, 5, 6, 7]]]; let placeTab = '';
function placeList(tab) {
  const next = goalInfo()[1], list = goals().map(b => ({ b, m: walkMin(b), g: PLACE_GROUP.findIndex(x => x[1](b)) })).filter(o => o.m != null).sort((a, b) => a.g - b.g || isShut(a.b) - isShut(b.b) || a.m - b.m), opts = []; let was = -1;
  const row = ({ b, m }) => ({ label: placeName(b), note: (isShut(b) ? 'いまは閉店中' : m ? '歩いて' + m + '分' : 'すぐそこ') + '\n' + placeInfo(b), main: b === next, on: () => placeCard(b) });
  const first = list.find(o => o.b === next); if (first) opts.push({ head: 'つぎの目的地' }, row(first));
  const rest = list.filter(o => o !== first), tabs = PLACE_TABS.filter(x => rest.some(o => x[2].includes(o.g))), many = rest.length > 9 && tabs.length > 2; if (typeof tab === 'string') placeTab = tab; const on = tabs.find(x => x[0] === placeTab) || tabs[0];
  rest.filter(o => !many || on[2].includes(o.g)).forEach(o => { if (o.g !== was && (!many || on[0] === 'etc')) opts.push({ head: PLACE_GROUP[was = o.g][0] }); else if (first && was < 0) opts.push({ head: on[1] }); was = o.g; opts.push(row(o)); });
  const body = many ? el('div') : null; if (many) body.append(tabBar(tabs.map(x => [x[0], x[1]]), on[0], placeList)); sheet('どこへ行く？', many ? '' : 'えらぶと、何ができるか見られます。', opts.concat({ label: 'とじる', on: closeSheet }), body);
}
function placeCard(b) {
  const m = walkMin(b), shop = SHOPS[b.id], rows = [];
  if (b.open) rows.push(['開いている時間', b.open[1] - b.open[0] === 24 ? '24時間' : b.open[0] + ':00〜' + b.open[1] + ':00' + (isShut(b) ? '（いまは閉まっている）' : '')]);
  if (scene === 'town' && b !== PARK_PLACE && !isHomeB(b) && upOf(b)) rows.push(['大きさ', upName(b)]);
  if (hasRoom(b) && storeys(b) > 1) rows.push(['階', storeys(b) + '階建て']);
  if (shop) (scene === 'town' ? menuOf(b) : shop.items).forEach(it => rows.push([it.label, it.price ? yen(it.price) : '無料']));
  sheet(placeName(b), placeInfo(b) + (shop ? '\n' + shop.lead : ''), [{ label: 'ここへ向かう', note: m == null ? 'いまは行けない' : m ? '歩いて' + m + '分' : 'すぐそこ', main: 1, off: m == null, on: () => headTo(b) }, { label: 'ほかの場所を見る', on: placeList }, { label: 'とじる', on: closeSheet }], rows.length ? listBox(rows) : null);
}
function leaveView() { overview = lookout = fast = false; spin = 0; cam.yaw = Math.atan2(Math.sin(cam.yaw), Math.cos(cam.yaw)); }
function headTo(b) {
  const d = doorTo(b); closeSheet(); leaveView(); me.path = []; wantPlace = null;
  if (walkTo(me, d.x, d.y)) { if (b !== PARK_PLACE) wantPlace = b; toast(placeName(b) + 'へ向かいます'); }
  updateFoot();
}

// ---- 全体を見る画面の名札 ----
let tags = [];
function drawTags() {
  tags = []; if (!me || !overview || lookout) return;
  const top = HEAD, low = $('foot').getBoundingClientRect().top - 6, next = goalInfo()[1], used = [];
  const rank = b => b === next ? 0 : isMine(b) ? 1 : /station|elev|lift/.test(b.id) ? 2 : HOMES[Object.keys(HOMES).find(k => HOMES[k].b === b.id)] ? 5 : b.rooms || b.kind === 'shop' ? 3 : 4;
  g.font = 'bold 11.5px "Hiragino Maru Gothic ProN","BIZ UDPGothic","Meiryo",sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
  goals().map(b => ({ b, r: rank(b), p: project(b.x + b.w / 2, b.tall + (b.kind === 'tower' || b.kind === 'hall' || b.spot ? 0.2 : 0.9), b.y + b.h / 2) })).sort((a, b) => a.r - b.r || b.p.y - a.p.y).forEach(({ b, p }) => {
    if (p.x < 6 || p.x > vw - 6 || p.y < top || p.y > low) return;
    const w = g.measureText(tagName(b)).width + 16, h = 22, x = clamp(p.x, w / 2 + 5, vw - w / 2 - 5);
    for (const up of [18, 42, 66]) {
      const y = p.y - up; if (y - h / 2 < top || used.some(q => Math.abs(q.x - x) < (q.w + w) / 2 + 3 && Math.abs(q.y - y) < h + 3)) continue;
      const t = { b, x, y, w, h, px: p.x, py: p.y }; used.push(t); tags.push(t); return;
    }
    used.push({ x: p.x, y: p.y, w: 10, h: 10 }); tags.push({ b, x: p.x, y: p.y, w: 10, h: 10, dot: 1 });
  });
  tags.slice().reverse().forEach(t => {
    const go = t.b === next, mine = isMine(t.b), c = go ? '#c9502c' : mine ? '#1f66c1' : '#fff', shut = isShut(t.b);
    if (t.dot) { g.beginPath(); g.arc(t.x, t.y, 5, 0, 7); g.fillStyle = '#1f66c1'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.fill(); g.stroke(); return; }
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(t.px, t.py); g.lineTo(clamp(t.px, t.x - t.w / 2 + 8, t.x + t.w / 2 - 8), t.y); g.stroke();
    rr(g, t.x - t.w / 2, t.y - t.h / 2, t.w, t.h, 7, c); g.fillStyle = c === '#fff' ? shut ? '#7b8799' : '#1f2d4a' : '#fff'; g.fillText(tagName(t.b), t.x, t.y + 0.5);
  });
}
const tagAt = (x, y) => tags.map(t => ({ t, d: Math.hypot(Math.max(0, Math.abs(t.x - x) - t.w / 2), Math.max(0, Math.abs(t.y - y) - t.h / 2)) })).filter(o => o.d < 12).sort((a, b) => a.d - b.d).map(o => o.t.b)[0];
$('btnGo').onclick = () => placeList();
