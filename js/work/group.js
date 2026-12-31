// 社長にもどる・会社を買ってグループにする
// S.trust = 自分が作った会社にもどってからの信頼（0〜100。101は、社長の話がもうとどいた印）
// 会社の gid = グループの名札 / S.firms[i].grp・S.bought[会社の番号] = 入っているグループの名札
const TRUST_MAX = 100, canBoss = () => !S.biz && !hunting() && myFirm(myCo()), trustNow = () => Math.min(TRUST_MAX, S.trust);
function trustUp(stars) { if (canBoss() && S.trust < TRUST_MAX) S.trust = Math.min(TRUST_MAX, S.trust + stars); }
function bossMorning() { if (!canBoss() || S.ch.plan || S.trust !== TRUST_MAX) return null; S.trust++; return () => bossHome(); }
// 残っている会社の記録から、社長としてつづきができる形にもどす。人がふえた分だけ、広さと評判もそろえる
function bizFrom(f) {
  const old = f.keep || {}, need = FLOOR_CAP.findIndex(x => x >= f.n + 1), off = Math.max(f.off, need), last = S.hist.slice().reverse().find(h => h.c >= 0 && h.c < BASE_CO && h.role !== 'ceo'), c = last ? last.c : MY_FIRST;
  const b = Object.assign({ pays: {}, ipo: 0, auto: 1, paid: 0, free: 0 }, old, { name: f.name, kind: f.kind, n: f.n, days: f.days, flex: f.flex, wage: f.wage, own: f.own ? off : 0, off, lot: f.lot, born: f.born, bld: f.bld || old.bld || 'c3', site: f.site || null });
  if (!b.own && SITES[b.bld].max < off) b.bld = 'c3';
  Object.assign(b, { f: Math.max(old.f || 0, 10 * (Math.sqrt((f.n + 1) / 1.6) - 1), 3), work: (f.n + 1) * 5, day: S.day, last: S.worked || S.off ? S.day : S.day - 1, red: 0, fete: '', hired: null, ad: -1, say: [], apl: [], met: {}, cur: { m: otMonth(), i: 0, o: 0 }, prev: null, back: { c, role: last && ROLES[last.role] && !noSeat(last.role, COMPANIES[c]) ? last.role : 'dev', sal: 1 } });
  b.mile = MILES.filter(m => f.n + 1 >= m[0]).length; b.sal = clamp(old.sal || 500, 240, salMax(b));
  const low = Math.round(bizDayCost(b) * 20), cash = Math.round(f.cash || 0); b.cash = Math.max(cash, low); b.free += b.cash - cash; return b;      // 足りない分は用意してもらう（ゆずるときのお金には数えない）
}
function takeBack() {
  const i = S.company - BASE_CO, f = S.firms[i], b = bizFrom(f), fix = l => l.filter(id => id !== BASE_CO + i).map(id => id > BASE_CO + i ? id - 1 : id);
  S.hist.push({ c: -1, n: f.name, d: tenure(), role: S.role }); S.firms.splice(i, 1); S.ng = fix(S.ng); S.likes = fix(S.likes); S.biz = b;
  newPost({ company: -1, role: 'ceo', sal: 1, duty: null, trust: 0 });
  syncBiz(); addMood(30); S.log.push('「' + b.name + '」の社長にもどった！'); remember('「' + b.name + '」の社長にもどった', 'work'); updateHud();
  sheet('おかえりなさい、社長！', '社員のみんなが、大きな拍手でむかえてくれた。\n今日からまた、あなたが社長です。', [{ label: '経営を見る', main: 1, on: () => bizHome() }, { label: 'とじる', on: closeSheet }], listBox([['会社', b.name], ['社員', menText(b.n + 1)], ['会社のお金', bigYen(b.cash)], ['オフィス', OWN.bld.name + ' ' + OWN.floor + '階'], ['社長の年収', bigYen(b.sal * 1e4)]])); setFree();
}
function bossHome() {
  if (!canBoss()) return careerNote('now');
  const c = myCo(), ok = S.trust >= TRUST_MAX, busy = bizBusy();
  sheet(ok ? '「また、社長をお願いできませんか」' : '社長にもどる', ok ? '社員のみんなが、あなたの働きぶりを見ていました。\n「' + c.name + '」の社長に、もどることができます。' : 'まずは社員として働いて、みんなの信頼をためよう。仕事で集めた星の数だけ、信頼が上がります。', [{ label: '社長にもどる', note: ok ? busy : '信頼があと' + (TRUST_MAX - trustNow()), main: 1, off: !ok || !!busy, on: () => sure('社長にもどる？', 'いまの仕事をはなれて、「' + c.name + '」の社長になります。', '引き受ける', takeBack) }, { label: ok ? 'もう少し考える' : 'とじる', note: ok ? 'キャリアノートから、いつでも' : '', on: closeSheet }], listBox([['信頼', trustNow() + ' / ' + TRUST_MAX], ['社員', menText(c.people)]])); setFree('キャリアノート', () => careerNote('now'));
}

// ---- グループ ----
const GRP_DAY = 1800, grpTag = c => c.firm ? S.firms[c.id - BASE_CO].grp : S.bought[c.id];
// グループの会社。買った会社がまたグループを持っていれば、それもふくめる
const grpList = gid => !gid ? [] : COMPANIES.filter(c => grpTag(c) === gid).flatMap(c => [c].concat(c.firm ? grpList(S.firms[c.id - BASE_CO].gid) : []));
const grpMen = gid => grpList(gid).reduce((a, c) => a + c.people, 0), grpIn = b => grpList(b.gid).reduce((a, c) => a + coDay(c), 0);
const newGid = b => b.gid = b.gid || 'g' + townDay() + '-' + Math.floor(Math.random() * 1e6);
const grpName = c => { const t = grpTag(c), p = t && (S.biz ? [S.biz] : []).concat(S.firms).find(b => b.gid === t); return p ? '「' + p.name + '」グループ' : ''; };
const grpFree = gid => { if (!gid) return; S.firms.forEach(f => { if (f.grp === gid) f.grp = ''; }); Object.keys(S.bought).forEach(k => { if (S.bought[k] === gid) delete S.bought[k]; }); };
// 作ってきた会社は話が早く、ほかの会社は高い。ほかの会社は、自分たちのほうが大きくないと話を聞いてもらえない
const buyCost = c => Math.max(5e6, Math.round(c.people * (c.firm ? 6e5 : 1e6) / 1e6) * 1e6);
const buyNo = c => { const b = S.biz, all = b.n + 1 + grpMen(b.gid); return c.type === 'hall' ? '役場は、みんなのもの' : !c.firm && all < c.people ? '社員が' + menText(c.people) + 'になったら' : b.cash < buyCost(c) ? 'お金がたりない' : ''; };
function groupHome() { S.biz ? bizHome('grp') : closeSheet(); }
// 経営の「グループ」のタブ
function bizGrp(b, body) {
  const mine = grpList(b.gid), opts = [{ label: '組織図を見る', note: '事業・子会社・売上と利益', on: () => treeHome() }, { label: '会社を買う', note: 'ほかの会社をなかまに', on: () => buyHome() }, subOpt(b)];
  if (!mine.length) body.append(el('p', 'say', 'ほかの会社を買ったり、新しい会社を作ったりすると、グループになります。平日ごとに、その会社の利益の3割が入ります。'));
  else body.append(statBox([['グループの会社', mine.length + '社', '社員 ' + menText(b.n + 1 + grpMen(b.gid))], ['今月の利益（見こみ）', bigYen(grpGain(b.gid)), vsText(grpGain(b.gid), grpGain(b.gid, 1))]]));
  if (mine.length) { opts.unshift(...mine.slice().sort((x, y) => coMonth(x).tone - coMonth(y).tone).map(c => ({ label: c.name, note: toneWord(coMonth(c).tone) + (coMonth(c).tone <= 0.65 ? '・立てなおそう' : '') + '\n今月の利益 ' + bigYen(coMonth(c).gain), on: () => groupCard(c) })), { head: 'グループを大きくする' }); if (mine.length > 1) opts.unshift({ label: 'まとめて手を打つ', note: '何社も選んで、\n予算や応援をいっきに', main: slumps(b).length > 0, on: aidMany }, { head: '会社ごと' }); const more = el('div'); more.append(el('h3', 'part', '6か月の利益の合計（円）'), gainBars(k => grpGain(b.gid, k))); opts.after = more; }
  return opts;
}
function buyHome() {
  const b = S.biz; if (!b) return closeSheet();
  const mine = grpList(b.gid), rest = COMPANIES.filter(c => c.type !== 'hall' && !mine.includes(c) && !grpName(c)).sort((x, y) => buyCost(x) - buyCost(y)), opts = [], row = c => ({ label: c.name, note: menText(c.people) + '・' + bigYen(buyCost(c)) + (buyNo(c) ? '\n' + buyNo(c) : ''), on: () => groupCard(c) }), add = (t, l) => { if (l.length) opts.push({ head: t }, ...l); };
  const many = buyList(b).length; if (many > 1) opts.push({ label: 'まとめて買う', note: many + '社から選べる', main: 1, on: buyMany });
  add('自分たちが作ってきた会社', rest.filter(c => c.firm).map(row)); add('いま買える会社', rest.filter(c => !c.firm && !buyNo(c)).map(row)); const no = rest.filter(c => !c.firm && buyNo(c)); add('まだ買えない会社' + (no.length > 5 ? '（近い5社）' : ''), no.slice(0, 5).map(row));
  sheet('会社を買う', '会社のお金で、ほかの会社をなかまにできます。会社の名前や社員はそのままで、平日ごとに利益の3割が入ります。\n会社のお金：' + bigYen(b.cash), opts.concat({ label: 'グループにもどる', on: groupHome })); setFree('グループ', groupHome);
}
function groupCard(c) {
  c = coNew(c);
  const b = S.biz; if (!b) return closeSheet();
  const has = grpList(b.gid).includes(c), cost = buyCost(c), no = has ? '' : buyNo(c), body = el('div'); body.append(listBox([['しごと', CO_TYPES[c.type].name], ['社員', menText(c.people)], ['場所', c.bld.name + ' ' + c.floor + '階'], ['いまの調子', toneWord(coMonth(c).tone)]].concat(gainRows(c), [['1日に入るお金', '+' + bigYen(coDay(c)) + '\n利益の3割']], has ? aidRows(c) : [['買うお金', bigYen(cost)], ['会社のお金', bigYen(b.cash) + (no ? '' : ' → ' + bigYen(b.cash - cost))], ['1日に出るお金', '-' + bigYen(bizDayCost(b))]])));
  if (has) body.append(el('h3', 'part', '6か月の利益（円）'), gainBars(k => coMonth(c, k).gain), el('p', 'hint', '売上や費用の内わけは、会社の中で聞けます。'));
  sheet(c.name, '「' + c.catchy + '」' + (has ? '\nグループのなかまです。' : ''), (has ? [] : [{ label: 'グループにむかえる', note: no || bigYen(cost), main: 1, off: !!no, on: () => groupAsk(c) }]).concat(has && tour !== c.id ? { label: '会社の中へ行く', note: tourNo() || (isHoliday() ? '今日はお休みで、だれもいない' : '移動 ' + tourMin(c) + '分'), main: 1, off: !!tourNo(), on: () => sure('「' + c.name + '」へ行く？', c.bld.name + 'の' + c.floor + '階です。いま ' + clockText(S.t) + ' → ' + clockText(S.t + tourMin(c)) + 'ごろに着きます。', '出かける', () => goTour(c, tourMin(c))) } : [], has ? [fundOpt(c), helpOpt(c), ...(c.firm ? [coOfficeOpt(c)] : [])] : [], has ? { label: '会社の名前を変える', on: () => groupRename(c) } : [], { label: 'グループにもどる', main: has && tour === c.id ? 1 : 0, on: groupHome }), body); setFree('グループ', groupHome);
}
// ---- グループの会社の中を見てまわる ----
const tourMin = c => scene === zoneOf(c.bld) || scene === 'office' && zoneOf(officeCo().bld) === zoneOf(c.bld) ? 10 : 45, tourNo = () => shopIn ? 'お店を出てから' : S.visit != null || S.leaving != null ? 'よその会社を出てから' : S.t > 22 * 60 ? 'もうおそい' : '';
function goTour(c, min) { S.t += min; tour = c.id; goScene('office', null, () => toast('「' + c.name + '」に着いた')); }
function tourCard() {
  const c = COMPANIES[tour], key = 'tour' + c.id, said = S.visited[key], none = !npcs.some(n => !n.inside), no = said ? '今日はもうした' : none ? 'いまは、だれもいない' : '';
  sheet(c.name, 'グループの会社です。社員に話しかけると、いまのようすが聞けます。', [{ label: '業績を聞く', note: '今月は「' + toneWord(coMonth(c).tone) + '」', main: 1, on: () => coReport(c) }, { label: 'みんなに声をかける', note: no || '15分 気分+10', off: !!no, on: () => { S.visited[key] = 1; S.t += 15; addMood(10); S.log.push('「' + c.name + '」のみんなに声をかけた'); updateHud(); toast('「社長、来てくださったんですね！」 気分+10'); tourCard(); } }, { label: '会社のくわしいこと', on: () => groupCard(c) }, { label: '1階へおりる', on: () => useElevator() }, { label: 'もどる', on: closeSheet }], listBox([['しごと', CO_TYPES[c.type].name], ['社員', menText(c.people)]].concat(gainRows(c)))); setFree();
}
function nameBox(c) { const inp = el('input', 'name'); inp.maxLength = Math.max(12, c.name.length); inp.value = c.name; inp.setAttribute('aria-label', '会社の名前'); inp.autocomplete = 'off'; return inp; }
// 使える名前なら返す。だめなら、わけを知らせる
function newName(c, inp) {
  const n = inp.value.trim(), t = !n ? '名前を入れてください' : COMPANIES.concat(OWN).some(x => x !== c && x.name === n) ? 'その名前の会社は、もうあります' : ''; if (t) toast(t); return t ? '' : n;
}
function setCoName(c, n) {
  const was = c.name; if (n === was) return; if (c.firm) S.firms[c.id - BASE_CO].name = n; else if (n === BASE_NAMES[c.id]) delete S.coName[c.id]; else S.coName[c.id] = n;
  syncBiz(); showField(); S.log.push('「' + was + '」の名前を「' + n + '」に変えた'); remember('「' + was + '」が「' + n + '」に名前を変えた', 'work');
}
function groupAsk(c) {
  const inp = nameBox(c);
  sheet('「' + c.name + '」を買う？', '会社のお金から ' + bigYen(buyCost(c)) + ' を使います。もとにはもどせません。\n名前は、そのままでも、新しくしてもかまいません（12文字まで。あとからも変えられます）。', [{ label: 'そのままの名前で買う', main: 1, on: () => groupBuy(c) }, { label: '上の名前に変えて買う', on: () => { const n = newName(c, inp); if (n) groupBuy(c, n); } }, { label: 'やめておく', on: () => groupCard(c) }], inp); setFree(c.name, () => groupCard(c));
}
function groupRename(c) {
  const inp = nameBox(c);
  sheet('会社の名前', '12文字まで。', [{ label: 'この名前にする', main: 1, on: () => { const n = newName(c, inp); if (!n) return; setCoName(c, n); toast('「' + n + '」になりました'); from = null; if (scene === 'office' && !shopIn) buildArt(); groupCard(COMPANIES[c.id]); } }, { label: '元の画面にもどる', on: () => groupCard(c) }], inp); setFree(c.name, () => groupCard(c));
}
function buyPut(b, c) { const cost = buyCost(c); newGid(b); b.cash -= cost; b.cur.o += cost; b.f += 3; if (c.firm) S.firms[c.id - BASE_CO].grp = b.gid; else S.bought[c.id] = b.gid; }
function groupBuy(c, name) {
  const b = S.biz; if (buyNo(c)) return groupHome(); buyPut(b, c);
  addMood(20); S.log.push('「' + c.name + '」をグループにむかえた'); remember('「' + c.name + '」が、「' + b.name + '」グループに入った', 'work'); if (name) { setCoName(c, name); c = COMPANIES[c.id]; } updateHud();
  sheet('「' + c.name + '」が、なかまになった！', '「これから、よろしくお願いします」\n両方の社員が、名刺をこうかんしている。', [{ label: 'グループを見る', main: 1, on: groupHome }, { label: 'とじる', on: closeSheet }], listBox([['グループの会社', grpList(b.gid).length + '社'], ['グループから（1日）', '+' + bigYen(grpIn(b))], ['評判', '+3']])); setFree();
}
