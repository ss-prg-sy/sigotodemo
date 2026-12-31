// いまの状態（日付・お金・体力など）とセーブ
const SAVE_KEY = 'machigurashi-v1';
const WEEK = ['月', '火', '水', '木', '金', '土', '日'];
let S = null;

function newState() {
  return { day: 1, t: 7 * 60, money: 3000, sta: 80, mood: 70, exp: 0, town: 0, leave: restFirst(COMPANIES[MY_FIRST]), restRule: 1, rain: false,
    worked: false, food: 0, items: [], visited: {}, talked: {}, friends: {}, log: [], earn: 0, spend: 0,
    company: MY_FIRST, work: null, delay: false, rides: 0, likes: [], phase: 'job', hunt: null, ng: [], homeDay: 0, visit: null, leaving: null, ot: null, rem: null, duty: null, solo: 0, weeks: 0,
    biz: null, apl: null, did: [], role: 'dev', roleDay: 1, sk: {}, move: null, proj: null,
    home: 'apart', loan: null, car: null, cars: [], parks: 0, garage: 0, carAt: 'home', bet: { n: 0, put: 0, got: 0, top: 0, day: 0, put1: 0, got1: 0 }, owe: 0, drank: 0,
    cv: null, sal: 1, coDay: 1, hist: [], rec: { rel: 0, clean: 0, saved: 0 }, ch: { apps: {}, scouts: [], plan: null }, kept: 0, off: 0, elders: [], gone: [], lore: 0, gift: null, batonSaid: 0,
    up: {}, fund: {}, build: {}, fav: {}, grown: TOWN_LEVELS.length, gave: 0,
    mall: 0, plan: newPlan(), stay: null, req: newReq(), cal0: 0, tl: null, tlv: 0, fest: '', festSaid: '', lay: 2, laySaid: 1, firms: [], trust: 0, bought: {}, coName: {}, aid: {}, wake: 9, field: { pop: 48, lots: {}, build: {}, said: 0 },
    kids: { l: [], pc: 0, next: 0 }, fam: newFam(), coN: BASE_CO, yr: 0,
    // いまの主人公。世代交代のときは、ここを同僚や後輩（office.js の STAFF）に入れかえる。町・友だち・会社はそのまま残る
    gen: 1, hero: { name: 'あなた', c: '#39466b', hair: '#33272a' } };
}
// 朝だけセーブする（途中で閉じたら、その日の朝から）
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 保存できなくても遊べる */ } }
// もとからある会社がふえると、作った会社の番号がうしろへずれる。前のセーブの番号を、いまの番号に直す
function moveCo(s, from) {
  const up = BASE_CO - from, m = i => i >= from ? i + up : i, keys = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [m(+k), v])), put = (o, k) => { if (o && o[k] != null) o[k] = m(o[k]); };
  ['company', 'visit', 'leaving'].forEach(k => put(s, k)); ['bought', 'coName', 'aid'].forEach(k => { s[k] = keys(s[k]); }); s.ng = s.ng.map(m); s.likes = s.likes.map(m);
  s.hist.concat(s.ch.scouts, s.ch.plan, s.biz && s.biz.back).forEach(o => put(o, 'c')); s.elders.concat(s.kids.l, s.apl).forEach(o => put(o, 'co')); s.ch.apps = keys(s.ch.apps); if (s.hunt) { s.hunt.apps = keys(s.hunt.apps); s.hunt.know = keys(s.hunt.know); }
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d || !d.day) return null;
    // 有休が3日しかなかったころのセーブには、入社した日の分と、これまでの4週ごとの分をたす
    if (!d.restRule) d.leave = Math.min(REST_MAX, (d.leave || 0) + 7 + Math.floor((d.weeks || 0) / 4));
    const s = Object.assign(newState(), d), weeks = l => l.reduce((a, e) => a + Math.ceil(e.days / 7) * 7, 0);
    // 町の暦と会社の誕生日がなかったころのセーブには、歴代の日数から計算して入れる
    if (d.cal0 == null) s.cal0 = weeks(s.elders) - (s.hunt && !s.elders.length ? 28 : 0);
    if (s.biz && s.biz.born == null) s.biz.born = s.cal0 + s.biz.day;
    s.firms.forEach(b => { if (b.born == null) b.born = weeks(s.elders.slice(0, (b.gen || 1) - 1)) + 1; });
    if ((d.coN || OLD_CO) !== BASE_CO) moveCo(s, d.coN || OLD_CO); s.coN = BASE_CO;
    if (d.yr == null) s.yr = s.phase === 'hunt' ? 0 : Math.max(s.day, RANKS[expRank(s.exp)].yr);       // 年数がなかったころのセーブ。もう上がった等級は下げない
    oldLots(s);
    // 町の区画を作りなおす前のセーブ：動かした建物は、新しい並びからはじめる。動かしている途中の工事は、お金をもどす
    if (d.lay !== 2) { const w = s.plan.work; s.lay = 2; s.laySaid = 0; s.plan.at = {}; if (w && (w.kind === 'move' || w.kind === 'swap')) { s.plan.work = null; s.plan.next = 0; s.money += w.cost || 0; s.gave = Math.max(0, s.gave - (w.cost || 0)); } }
    return s;
  } catch (e) { return null; }
}

// 一度落ちた会社（S.ng）には、その主人公のあいだはもう応募できない。hunt.apps も見るのは、この決まりの前のセーブのため
const isNg = c => S.ng.includes(c.id) || !!(S.hunt && S.hunt.apps[c.id] && S.hunt.apps[c.id].st === 'no');
const addNg = c => { if (!S.ng.includes(c.id)) S.ng.push(c.id); };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const yen = n => Math.abs(n) >= 1e6 ? bigYen(n) : n.toLocaleString('ja-JP') + '円';
const clockText = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// 日にち。1か月=28日、1年=12か月。dayText は主人公の「何年目 何か月 何日」、町の暦（S.cal0 から数える）は世代がかわっても続く
const YEAR = 336, mod = (a, n) => (a % n + n) % n;
const dayText = d => (Math.floor((d - 1) / YEAR) + 1) + '年目 ' + (Math.floor((d - 1) % YEAR / 28) + 1) + 'か月 ' + ((d - 1) % 28 + 1) + '日';
const spanText = n => { const y = Math.floor(n / YEAR), m = Math.floor(n % YEAR / 28), d = n % 28; return (y ? y + '年' : '') + (m ? m + 'か月' : '') + (d || !y && !m ? d + '日' : ''); };
const townDay = d => S.cal0 + (d == null ? S.day : d), townMonth = d => mod(Math.floor((d - 1) / 28) + 3, 12) + 1, townDom = d => mod(d - 1, 28) + 1, townYear = d => Math.max(1, Math.floor(((d == null ? townDay() : d) - 1) / YEAR) + 1), townDate = d => townMonth(d) + '月' + townDom(d) + '日';
const weekIdx = () => (S.day - 1) % 7;
// isWeekend=町の土日（学校・ほかの会社・町の人） / isHoliday=自分の休み。お店・飲食の会社で働くと、水曜と木曜になる
const isWeekend = () => weekIdx() >= 5, isHoliday = () => hunting() ? isWeekend() : offDays(myCo()).includes(weekIdx());
const has = id => S.items.includes(id);

function levelOf(value, steps) { let n = 0; steps.forEach((s, i) => { if (value >= s) n = i; }); return n; }
// 経験だけで見た等級（起業と世代交代の条件） / いまの等級は、働いた年数（S.yr）もいる
const expRank = n => levelOf(n, RANKS.map(r => r.exp)), rankIdx = () => Math.min(expRank(S.exp), levelOf(S.yr, RANKS.map(r => r.yr)));
// 1日働くと年数がたまる。平日だけ働いて336日で1年（7÷5）。星8こ以上の日は多めにたまるので、がんばると4年が約3年になる
const yearUp = stars => { S.yr = Math.round((S.yr + (stars >= 8 ? 1.9 : 1.4)) * 10) / 10; };
const yearText = d => { const m = Math.ceil(d / 28), y = Math.floor(m / 12); return (y ? y + '年' : '') + (m % 12 ? m % 12 + 'か月' : ''); };
// 町のレベル。9からは終わりがない（1つ上がるのにいる「にぎわい」は、160から少しずつふえて400まで）
function levelNeed(n) { let v = TOWN_LEVELS[Math.min(n, TOWN_LEVELS.length) - 1]; for (let i = TOWN_LEVELS.length + 1; i <= n; i++) v += Math.min(400, 160 + 12 * (i - TOWN_LEVELS.length - 1)); return v; }
let lvMemo = [null, 1];
function townLv() { const t = S ? S.town : 0; if (t !== lvMemo[0]) { let n = levelOf(t, TOWN_LEVELS) + 1; if (n === TOWN_LEVELS.length) while (t >= levelNeed(n + 1)) n++; lvMemo = [t, n]; } return lvMemo[1]; }
const townNext = () => Math.ceil(levelNeed(townLv() + 1) - S.town);

function addSta(n) { S.sta = clamp(S.sta + n, 0, 100); }
function addMood(n) { S.mood = clamp(S.mood + n, 0, 100); }
function pay(n) { S.money -= n; S.spend += n; }
function earn(n) { S.money += n; S.earn += n; }
// 気分がいいほど、よく身につく（0.7〜1.3倍）
function addExp(n) {
  if (hunting()) { gain('study', n * 0.35); return 0; }     // 学生のあいだは「基礎力」になる
  const got = Math.round(n * (0.85 + myCo().grow * 0.05) * (0.7 + S.mood / 100 * 0.6) * (has('pc') ? 1.2 : 1) * (S.day <= S.lore ? 1.3 : 1));
  S.exp += got;
  return got;
}
