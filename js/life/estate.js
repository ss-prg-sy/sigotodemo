// 自分で建てる別荘とタワーマンション（のどか野の土地。建て方は land.js と同じ）
// S.field.lots[土地] に、name=自分でつけた名前 / r=家賃（0〜2） / fill=うまっている部屋の割合 をたす。S.stay = 泊まっている建物（つぎの朝は、そこからはじまる）
Object.assign(LAND, {
  villa: { name: 'わたしの別荘', kind: 'house', tall: 1.7, cost: 1800, pop: 6, roof: '#7a4a34', mine: 1, say: '泊まれる・友だちをよべる' },
  tawa: { name: 'タワーのどか', kind: 'tower', tall: 8, cost: 30000, pop: 260, roof: '#3f6f8a', glass: 1, mine: 1, need: 2, say: '部屋を貸して、最上階に泊まれる' },
});
const TAWA_ROOMS = [40, 90, 190, 400, 800], TAWA_RENT = [['ひかえめ', 60000], ['ふつう', 95000], ['高め', 140000]];       // 家賃は、4週ごと1部屋ぶん
const VILLA_UP = ['木のデッキ', '庭の露天ぶろ', 'プール', 'サウナ小屋', '星を見る展望台'];
const lotL = b => S.field.lots[b.id], ownName = b => lotL(b).name || LAND[lotL(b).k].name;
const tawaFull = l => l.r === 0 ? 1 : l.r === 2 ? Math.min(0.95, 0.3 + fieldLv() * 0.08) : Math.min(1, 0.6 + fieldLv() * 0.05), tawaLet = l => Math.round(TAWA_ROOMS[l.t] * (l.fill || 0));
const lotRent = l => l.k === 'villa' ? 0 : l.k === 'tawa' ? tawaLet(l) * TAWA_RENT[l.r == null ? 1 : l.r][1] / 4 : l.v * 0.003;       // 1週間に入るお金
function fillTawa() { Object.values(S.field.lots).filter(l => l.k === 'tawa').forEach(l => { const g = tawaFull(l), n = l.fill || 0; l.fill = n + (g - n) * 0.35; }); }

const DO_VILLA = [
  [0, 'デッキで本を読む', 40, 14, 6, '別荘のデッキで本を読んだ'], [0, '庭でバーベキュー', 90, 24, 16, '別荘の庭でバーベキューをした', 3000], [1, '露天ぶろに入る', 45, 18, 24, '別荘の露天ぶろに入った'],
  [2, 'プールで泳ぐ', 60, 28, -8, '別荘のプールで泳いだ'], [3, 'サウナでととのえる', 60, 24, 20, '別荘のサウナでのんびりした'], [4, '展望台で星を見る', 40, 36, 0, '別荘の展望台で星を見た', 0, 1],
], DO_TAWA = [[0, 'ラウンジでお茶', 30, 14, 8, 'タワマンのラウンジでお茶を飲んだ'], [1, '住人用ジムで運動', 50, 18, -8, 'タワマンのジムで運動した'], [2, 'スカイプールで泳ぐ', 60, 30, -8, 'タワマンのスカイプールで泳いだ'], [3, '屋上庭園を散歩', 30, 24, 6, 'タワマンの屋上庭園を歩いた'], [4, '最上階で夜景を見る', 40, 42, 0, 'タワマンの最上階で夜景を見た', 0, 1]];
function enterOwn(b) {
  const l = lotL(b), villa = l.k === 'villa', tired = isHoliday() ? 0 : 1;
  const opts = (villa ? DO_VILLA : DO_TAWA).filter(d => l.t >= d[0]).map(([, name, min, mood, sta, log, cost, night]) => {
    const key = 'own_' + name, no = S.visited[key] ? '今日はもうした' : night && S.t < 18 * 60 ? '18時から' : S.money < (cost || 0) ? 'お金が足りない' : S.t + min > 24 * 60 - 10 ? 'もうおそい' : S.sta < -sta ? '体力が足りない' : '';
    return { label: name, note: no || (cost ? yen(cost) + '　' : '') + min + '分\n' + (sta ? '体力' + (sta > 0 ? '+' : '') + sta + ' ' : '') + '気分+' + mood, off: !!no, on: () => { S.visited[key] = 1; if (cost) pay(cost); S.t += min; addMood(mood); addSta(sta); S.log.push(log); updateHud(); toast(log); enterOwn(b); } };
  });
  if (villa) { const no = S.visited.own_guest ? '今日はもうよんだ' : S.t > 18 * 60 ? '18時まで' : ''; opts.push({ label: '友だちをよぶ', note: no || '120分\n気分+26 仲良し度アップ', off: !!no, on: () => callFriend(b) }); }
  else opts.push({ label: '家賃を決める', note: 'いま：' + TAWA_RENT[l.r == null ? 1 : l.r][0], on: () => rentPick(b) });
  opts.sort((x, y) => (x.off ? 1 : 0) - (y.off ? 1 : 0));
  opts.unshift({ label: villa ? '別荘に泊まる' : '最上階の部屋に泊まる', note: '体力・気分がよく回復\n朝は' + FIELD_NAME + 'から', main: S.t >= 18 * 60 || !!tired, on: () => stayAt(b) });
  opts.push({ label: '建物を大きくする', note: l.t < UP_MAX ? 'つぎは「' + (villa ? VILLA_UP[l.t + 1] : TAWA_ROOMS[l.t + 1] + '部屋') + '」' : 'いちばん大きい', on: () => lotCard(b) }, { label: '名前をつける', on: () => nameOwn(b) }, { label: '外に出る', on: closeSheet });
  sheet(ownName(b), (l.o ? '前の主人公が建てた' : '自分で建てた') + (villa ? '別荘。窓の外は、ぜんぶ緑。' : 'タワーマンション。最上階は、自分の部屋です。') + (l.o ? '\n「自由に使っていいよ」と言われている。' : ''), opts, listBox(ownRows2(l)));
}
const ownRows2 = l => l.k === 'villa' ? [['大きさ', l.t + 1 + ' / ' + (UP_MAX + 1)], ['あるもの', VILLA_UP.slice(0, l.t + 1).join('・')]] : [['部屋', TAWA_ROOMS[l.t] + '部屋'], ['住んでいる', tawaLet(l) + '部屋（' + Math.round((l.fill || 0) * 100) + '%）'], ['家賃（4週ごと）', yen(TAWA_RENT[l.r == null ? 1 : l.r][1])], ['毎週入るお金', bigYen(Math.round(myRent(l))) + (l.o ? '\n持ち分 ' + Math.floor(lotMine(l) * 100) + '%' : '')]];
function stayAt(b) {
  const go = () => { S.stay = b.id; sleep(false); }, work = !S.biz && !hunting() && !offDays(myCo()).includes(S.day % 7);       // S.day % 7 は、あしたの曜日
  const text = (S.t < 20 * 60 ? 'まだ' + clockText(S.t) + 'です。寝ると、明日の朝になります。' : 'ゆっくり休みましょう。') + (work ? '\n明日は仕事の日です。会社へは、駅から電車で行きます。' : '');
  if (!S.biz && !hunting() && !isHoliday() && !S.worked && S.t < 16 * 60) return sure('仕事はどうする？', '今日はまだ仕事をしていません。このまま寝ると、お休みになります。\n' + text, 'それでも泊まる', go);
  sure('ここに泊まる？', text, '泊まる', go);
}
function callFriend(b) {
  const l = townFolk().filter(p => !p.cat && !p.small && !p.elder && (p.lv || 1) <= townLv()), p = l.sort((x, y) => (S.friends[fkey(y)] || 0) - (S.friends[fkey(x)] || 0))[Math.floor(Math.random() * Math.min(6, l.length))]; if (!p) return toast('まだ、よべる友だちがいない');
  const k = fkey(p), f = (S.friends[k] || 0) + 1; S.visited.own_guest = 1; S.t += 120; addMood(26); if (![3, 6, 10].includes(f)) S.friends[k] = f; S.log.push(p.name + 'を別荘によんだ'); updateHud();       // 節目のプレゼントは、会って話したときのお楽しみ
  sheet(p.name + 'が来てくれた', pick(['「空気がおいしい！ 夜までいてもいい？」', '「こんな別荘を自分で建てたなんて、すごいなあ」', '「町のみんなにも、じまんしておくね」']) + '\n庭でごはんを食べて、たくさん話した。気分+26', [{ label: 'また来てね', main: 1, on: () => enterOwn(b) }]); passBy();
}
function rentPick(b) {
  const l = lotL(b), now = l.r == null ? 1 : l.r;
  sheet('家賃を決める', '高くすると1部屋ぶんは多く入りますが、空き部屋もふえます。町がにぎわうほど、高くても人が入ります。', TAWA_RENT.map(([n, v], r) => ({ label: n, note: r === now ? 'いまの家賃' : yen(v) + '\nうまる部屋 約' + Math.round(tawaFull({ r }) * 100) + '%', off: r === now, on: () => { l.r = r; toast('家賃を「' + n + '」にした。部屋のうまり方は、少しずつ変わる'); enterOwn(b); } }))); setFree('建物', () => enterOwn(b));
}
function nameOwn(b) {
  const inp = el('input', 'name'); inp.maxLength = 12; inp.value = ownName(b); inp.setAttribute('aria-label', '建物の名前'); inp.autocomplete = 'off';
  sheet('名前をつける', '看板の名前も変わります。12文字まで。', [{ label: 'この名前にする', main: 1, on: () => { lotL(b).name = inp.value.trim() || LAND[lotL(b).k].name; showField(); enterOwn(b); } }], inp); setFree('建物', () => enterOwn(b));
}

// ---- 見た目：別荘の庭（育つと、おふろ・プール・サウナ・展望台がふえる） ----
function villaMesh(m, b) {
  const x0 = b.x + WALL_IN, x1 = b.x + b.w - WALL_IN, z = b.y + b.h - WALL_IN, wood = [0.72, 0.51, 0.33], pale = [0.9, 0.88, 0.83], water = [0.4, 0.74, 0.88], t = lotL(b).t;
  m.box(x0, 0, z, x1, 0.12, z + 0.95, wood); for (let i = 1; i < 14; i++) m.box(x0 + (x1 - x0) * i / 14, 0.12, z, x0 + (x1 - x0) * i / 14 + 0.02, 0.125, z + 0.95, [0.55, 0.38, 0.24]);
  m.tube(x0 + 0.75, 0.12, z + 0.5, 1.35, 0.03, 0.03, pale, 5); m.tube(x0 + 0.75, 1.2, z + 0.5, 1.5, 0.62, 0.04, [0.87, 0.42, 0.3], 10); m.tube(x0 + 0.75, 0.12, z + 0.5, 0.45, 0.28, 0.28, pale, 10);
  if (t >= 1) { m.tube(x1 - 0.55, 0.12, z + 0.48, 0.38, 0.42, 0.42, [0.55, 0.36, 0.22], 12); m.tube(x1 - 0.55, 0.38, z + 0.48, 0.39, 0.34, 0.34, water, 12); }
  if (t >= 2) { m.box(x1 - 2.35, 0.12, z + 0.12, x1 - 1.1, 0.2, z + 0.86, pale); m.box(x1 - 2.27, 0.2, z + 0.2, x1 - 1.18, 0.21, z + 0.78, water); }
  if (t >= 3) { const X = x0 + 1.5; m.box(X, 0.12, z + 0.12, X + 0.8, 0.95, z + 0.75, [0.62, 0.42, 0.27]); m.box(X + 0.25, 0.12, z + 0.75, X + 0.55, 0.75, z + 0.77, [0.42, 0.27, 0.17]); m.roof(X - 0.08, z + 0.05, X + 0.88, z + 0.85, 0.95, 0.35, '#4a3a34', false, '#9e6b45'); }
  if (t >= 4) { const X = x0 + 1, Z = b.y + 1, H = b.tall; m.tube(X, H - 0.1, Z, H + 1.3, 0.5, 0.5, pale, 12); m.ball(X, H + 1.3, Z, 0.52, 0.45, 0.52, [0.6, 0.72, 0.82], 12, 6); }
}
