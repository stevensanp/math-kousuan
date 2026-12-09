// Self-check for 口算乐园: node scripts/check_park.js <built.html>
// Verifies every generator's answer against an independent evaluator, option validity,
// pixel-art maps, DOM id references and leftover placeholders.
const fs = require('fs'), vm = require('vm'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'assets', 'math-park.html');
const html = fs.readFileSync(file, 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const MOD = path.join(__dirname, '..', 'assets', 'modules');
const rd = n => fs.readFileSync(path.join(MOD, n), 'utf8');
// whole-script syntax gate: a duplicate identifier or stray brace must stop the build here, not in the browser
try { new vm.Script(js); console.log('syntax ok'); }
catch (e) { console.error('FAIL: script does not parse: ' + e.message); process.exit(1); }

const sb = { Math, Number, String, Object, Array, JSON, Set, console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(sb);
vm.runInContext('function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}\n'
  + rd('bank.js') + '\n' + rd('bank2.js') + '\n' + js.slice(js.indexOf('/* t = 品阶'), js.indexOf('function pondFish(i)')) + '\n'
  + js.slice(js.indexOf('function dk('), js.indexOf('const PACKS=')) + '\n__foe=foeImg;__tool=toolSVG;\n'
  + js.slice(js.indexOf('/* ================= 存档'), js.indexOf('/* ================= 视图切换')) + '\n__run=RUN;__cm=CRIT_MAX;__cd=CRIT_DMG;__gc=GEM_CRIT;__all=ALLCOL;__col=colImg;__fw=FISH_W;__cs=COLSET;__ho=HOARD;__tr=TROPHY;__sk=SKY;__sci=SCI;__fish=FISH;\n'
  + js.slice(js.indexOf('function addCoins('), js.indexOf('/* ================= 战斗')) + '\n__sd=setDone;__qw=queueWrong;__dw=dueWrong;__ch=comboHeal;__bt=bonusTxt;__ts=TOOL_SETS;__tc=TOOL_COST;__gems=GEMS;__fos=FOSSILS;', sb);
let fails = 0; const ok = (c, m) => { if (!c) { fails++; if (fails <= 25) console.error('FAIL: ' + m); } };

// independent evaluator: numbers (decimals) and + - × ÷ with precedence
function ev(c) {
  const t = c.match(/\d+(?:\.\d+)?|[+\-×÷]/g); const st = []; let i = 0;
  const num = () => parseFloat(t[i++]);
  st.push(num());
  while (i < t.length) {
    const op = t[i++];
    if (op === '+' || op === '-') { st.push(op); st.push(num()); }
    else { const a = st.pop(), b = num(); st.push(op === '×' ? a * b : a / b); }
  }
  let r = st[0]; for (let k = 1; k < st.length; k += 2) r = st[k] === '+' ? r + st[k + 1] : r - st[k + 1];
  return r;
}
// 分数、百分数题的独立求值：src 里 a/b 是分数、p% 是百分数，按分数（分子/分母）精确计算
const gcdR = (a, b) => b ? gcdR(b, a % b) : a, rat = (n, d) => { const g = gcdR(n, d); return [n / g, d / g]; };
const frT = (n, d) => { const r = rat(n, d); return r[1] === 1 ? String(r[0]) : r[0] + '/' + r[1]; };
function evFrac(s) {
  const t = s.match(/\d+(?:\.\d+)?(?:%|\/\d+)?|[+\-*]/g);
  const val = x => x.endsWith('%') ? rat(parseFloat(x), 100) : x.includes('/') ? x.split('/').map(Number) : x.includes('.') ? rat(Math.round(parseFloat(x) * 100), 100) : [Number(x), 1];
  const st = [val(t[0])]; let i = 1;
  while (i < t.length) { const op = t[i++];
    if (op === '*') { const a = st.pop(), b = val(t[i++]); st.push(rat(a[0] * b[0], a[1] * b[1])); } else { st.push(op); st.push(val(t[i++])); } }
  let r = st[0]; for (let k = 1; k < st.length; k += 2) { const b = st[k + 1]; r = rat(st[k] === '+' ? r[0] * b[1] + b[0] * r[1] : r[0] * b[1] - b[0] * r[1], r[1] * b[1]); }
  return r; }
function pyOf(v, mode) { if (mode === 'frac') return frT(v[0], v[1]); if (mode === 'pct') return (v[0] * 100 / v[1]) + '%';
  if (mode === 'dec') return sb.fmtN(Math.round(v[0] * 100 / v[1]), 100); return String(v[0] / v[1]); }
const GENS = ['w10', 'nc20', 'jw', 'tw', 'h100', 'mul', 'div', 'mix', 'h10', 'h2d', 'h3', 'iadd', 'imul', 'idiv', 'imm', 'dadd', 'dmv', 'dmul', 'fadd', 'fmul', 'pct', 'pmul'];
const seen = {}; let n = 0;
for (const k of GENS) {
  seen[k] = new Set(); let maxF = 0, u = 1;
  for (let i = 0; i < 4000; i++) {
    const q = sb.genOne(k); n++; seen[k].add(q.c); u = q.u;
    ok(k === 'mix' ? (q.k === 'mul' || q.k === 'div') : q.k === k, k + ' wrong k ' + q.k);
    let v = q.src ? evFrac(q.src) : ev(q.c);
    // 分数题：f 按「单位 u 分之 f」记账，必须正好等于独立算出的分数
    // 百分数的得数按「百分之几」记账：f = 数值 × 100
    if (q.src) ok(q.mode === 'pct' ? q.f * v[1] === v[0] * 100 : q.f * v[1] === v[0] * q.u, k + ' answer ' + q.src + ' f=' + q.f + '/' + q.u + ' expect ' + v.join('/'));
    else ok(Math.round(v * q.u) === q.f, k + ' answer ' + q.c + ' f=' + q.f + ' expect ' + v);
    ok(q.f > 0, k + ' non-positive answer ' + q.c);
    ok(q.src ? pyOf(v, q.mode) === q.py : sb.fmtN(q.f, q.u) === q.py, k + ' py ' + q.c + ' got ' + q.py);
    ok(q.d !== q.f && q.d > 0 && Number.isInteger(q.d), k + ' quiz distractor ' + q.c + ' d=' + q.d + ' f=' + q.f);
    maxF = Math.max(maxF, q.f);
    const opts = sb.optsFor(q);
    ok(opts.length === 4 && new Set(opts).size === 4, k + ' opts ' + q.c + ' ' + opts);
    ok(opts.indexOf(q.f) >= 0, k + ' opts missing answer ' + q.c);
    ok(opts.every(x => x > 0 && Number.isInteger(x)), k + ' bad option ' + q.c + ' ' + opts);
    // 分数题的四个选项写成最简分数后必须各不相同（6/9 和 2/3 是同一个数）
    if (q.mode === 'frac') { const labs = opts.map(x => sb.optLabel(q, x).replace(/<[^>]+>/g, ''));
      ok(labs.filter(x => x === q.py).length === 1 && new Set(labs).size === 4, 'frac option labels ' + q.c + ' ' + labs); }
  }
  console.log(k.padEnd(5), 'distinct', String(seen[k].size).padStart(4), 'max answer', sb.fmtN(maxF, u));
}
const pick = (k, n) => Array.from({ length: n }, () => sb.genOne(k));
pick('mul', 400).forEach(q => ok(q.f <= 81, 'mul <=81 ' + q.c));
pick('div', 400).forEach(q => { const [c, b] = q.c.split('÷').map(Number); ok(c === b * q.f, 'div exact ' + q.c); ok(q.f <= 9 && b <= 9, 'div table ' + q.c); });
pick('h10', 400).forEach(q => ok(q.f <= 100 && q.f % 10 === 0, 'h10 multiples of 10 ' + q.c));
pick('h3', 400).forEach(q => ok(q.f <= 100, 'h3 <=100 ' + q.c));
pick('imm', 300).forEach(q => ok(q.f <= 90, 'imm range ' + q.c));
ok(sb.kouJue(3, 7) === '三七二十一' && sb.kouJue(2, 3) === '二三得六' && sb.kouJue(7, 8) === '七八五十六' && sb.kouJue(9, 9) === '九九八十一', 'kouJue');
ok(sb.fmtN(5, 10) === '0.5' && sb.fmtN(100, 10) === '10' && sb.fmtN(25, 100) === '0.25' && sb.fmtN(250, 100) === '2.5' && sb.fmtN(1000, 100) === '10', 'fmtN');
// genSet plans must dedupe and reach the requested count
ok(sb.genSet([['mul', 18], ['div', 18]]).length === 36, 'genSet mul drill 36');
ok(sb.genSet([['iadd', 9], ['imul', 9], ['idiv', 9], ['imm', 9]]).length === 36, 'genSet int drill 36');

// every level's gen key and art key must exist
vm.runInContext(js.slice(js.indexOf('const PACKS='), js.indexOf('const COLMAX')) + js.slice(js.indexOf('const HOWTO='), js.indexOf('/* ================= 存档')) + '\n__lv=LEVELS;__pk=PACKS;__how=HOWTO;', sb);
Object.keys(sb.__lv).forEach(id => { const L = sb.__lv[id];
  (Array.isArray(L.gen) ? L.gen : [L.gen]).forEach(g => ok(GENS.indexOf(g) >= 0, 'level ' + id + ' unknown gen ' + g));
  ok(sb.__pk.some(p => p.id === L.pack), 'level ' + id + ' unknown pack ' + L.pack);
  ok(L.foe && L.foe.n && ['blob', 'golem', 'bat'].indexOf(L.foe.s) >= 0 && /^#[0-9a-f]{6}$/i.test(L.foe.c || ''), 'level ' + id + ' bad foe');
  ok(sb.__how[L.game] && sb.__how[L.game].length >= 3, 'level ' + id + ' missing how-to for ' + L.game); });
// battle maths: hp is counted in HALF hearts (20 = 10 hearts); defence takes half a heart off every 2 points, floor is half a heart
for (let def = 0; def <= 12; def += 2) ok(sb.enemyDmg(3, def) === Math.max(1, 6 - Math.floor(def / 2)), 'enemyDmg def=' + def);
ok(sb.enemyDmg(1, 0) === 2 && sb.enemyDmg(1, 2) === 1 && sb.enemyDmg(1, 9) === 1, 'enemyDmg half-heart floor');
ok(sb.fmtHp(20) === '10' && sb.fmtHp(19) === '9.5' && sb.fmtHp(1) === '0.5', 'fmtHp');
// crit rules: attack fixed 1, crit 4x, crit chance starts 10, capped at CRIT_MAX; gems raise crit, fossils raise defence
ok(sb.__cd === 4 && sb.__cm === 60 && sb.__gc === 5, 'crit constants');
sb.runReset(); ok(sb.__run.hp === 20 && sb.__run.maxhp === 20 && sb.__run.crit === 10 && sb.__run.def === 0, 'runReset initial values');
sb.applyDrop({ id: 'g1', t: 1 }); ok(sb.__run.crit === 15, 'gem +5% crit');
sb.applyDrop({ id: 'f3', t: 3 }); ok(sb.__run.def === 3, 'fossil +def');
for (let i = 0; i < 12; i++) sb.applyDrop({ id: 'g1', t: 1 });
ok(sb.__run.crit === sb.__cm, 'crit capped at ' + sb.__cm);
sb.runReset(); ok(sb.__run.crit === 10 && sb.__run.def === 0, 'runReset after drops');
// 重复收藏换金币、集齐一套奖励（用能记住内容的假 localStorage）
{ const store = {}; sb.localStorage.getItem = key => store[key] || null; sb.localStorage.setItem = (key, v) => { store[key] = v; };
  const bag = () => JSON.parse(store['math-park-v1'] || '{}');
  const a = { id: 'g1', t: 1, k: 'g' }; sb.applyDrop(a); ok(a.dup === 0 && a.setBonus === 0, 'first copy is not a duplicate');
  const b = { id: 'g1', t: 1, k: 'g' }, b3 = { id: 'g1', t: 3, k: 'g' }; sb.applyDrop(b); sb.applyDrop(b3); ok(b.dup === 2 && b3.dup === 10 && b.setBonus === 0, 'duplicate collectible gives 2 / 5 / 10 coins by tier');
  sb.applyDrop({ id: 'g2', t: 1 }); sb.applyDrop({ id: 'g5', t: 3 }); ok(sb.applyDrop({ id: 'g5', t: 3 }) === false, 'second copy reports not new');
  sb.__cs.mine.slice(0, -1).forEach(x => sb.applyDrop({ id: x.id, t: x.t }));
  const coinsBefore = (bag().mine.coins || 0), last = { id: 'f8', t: 2, k: 'f' }; sb.applyDrop(last);
  ok(last.setBonus === 30 && bag().mine.coins === coinsBefore + 30 && bag().mine.setdone.mine === 1 && sb.__sd(bag(), 'mine') && !sb.__sd(bag(), 'fish'), 'full mine set pays 30 coins once');
  sb.applyDrop({ id: 'g1', t: 1 }); ok(!(sb.setBonus('mine') > 0), 'set bonus is not paid twice');
  sb.__fish.forEach(x => sb.applyDrop({ id: x.id, t: x.t })); ok(sb.__sd(bag(), 'fish'), 'fish set complete through drops'); }
// enemy hp is a fixed value per level (never depends on the player) and grows by level
for (const pid of sb.__pk.map(p => p.id)) sb.__pk.find(p => p.id === pid).levels.forEach((id, i) => {
  const want = 14 + 2 * Math.min(3, i) + (i === 4 ? 4 : 0);
  ok(sb.enemyMax(id) === want, 'enemyMax ' + id + ' = ' + sb.enemyMax(id) + ' want ' + want);
  ok(sb.enemyMax(id) >= 14 && sb.enemyMax(id) <= 24 && (i < 4 || sb.enemyMax(id) === 24), 'enemy hp range / boss hp ' + id); });
ok(sb.__pk.every(p => p.levels.length === 5), 'every pack has 5 levels');
ok(sb.__pk.length === 6, 'six packs');
{ const fp = sb.__pk.find(p => p.id === 'frac'); ok(fp && fp.levels.every(id => sb.__lv[id].game === 'wheel' && sb.__lv[id].pb === 8) && fp.game === 'wheel', 'fraction pack: 5 wheel levels at 8 s');
  ok(sb.genSet([['fadd', 9], ['fmul', 9], ['pct', 9], ['pmul', 9]]).length === 36, 'genSet frac drill 36'); }
// 图片 base64 只是素材，剥掉后再查旧代码，免得被随机字符串误伤
const htmlPlain = html.replace(/base64,[A-Za-z0-9+/=]+/g, 'base64,').replace(/'[A-Za-z0-9+/=]{200,}'/g, "'B64'");
const jsPlain = js.replace(/base64,[A-Za-z0-9+/=]+/g, 'base64,').replace(/'[A-Za-z0-9+/=]{200,}'/g, "'B64'");
ok(!/statsOf|pixPer|bhearts|batk|bdef|colAtk|colDef|hatk|hdef/.test(jsPlain) && !/colAtk|colDef|hatk|hdef|我的战斗力/.test(htmlPlain), 'old permanent-attack code removed');
ok(/class=\"fimg\"/.test(jsPlain) && /pondFish\(R\(0,FISH\.length-1\)\)/.test(jsPlain) && !/fishSVG/.test(jsPlain), 'pond fish reuse the collectible images');
for (let g of ['mine', 'fish', 'mole', 'bowl', 'balloon', 'wheel']) { ok(sb.__ts[g].names.length === 5 && sb.__ts[g].names.length === sb.__tc.length, 'tool tiers ' + g);
  const svgs = [0, 1, 2, 3, 4].map(i => sb.__tool(g, i)); ok(new Set(svgs).size === 5, 'tool svg distinct ' + g);
  ok(!/id="tg(\d+)".*url\(#tg(?!\1)/.test(svgs[4]) && /url\(#tg\d+\)/.test(svgs[4]), 'rainbow tool gradient ' + g); }
// 每一关的敌人都是生成立绘：构建后 30 张图都内嵌在成品里，不能再是占位符
{ const fot = html.slice(html.indexOf('const FOE_IMG={'), html.indexOf('function foeImg(')); const n = (fot.match(/[mdfpir]\d:'[A-Za-z0-9+/=]{500,}'/g) || []).length;
  ok(n === 30, 'foe images embedded: ' + n + ' (expect 30)');
  ok(!/__FOE_/.test(html), 'no foe placeholder left');
  Object.keys(sb.__lv).forEach(id => ok(/class="foeimg"/.test(sb.__foe(id)) && /data:image\/png;base64,/.test(sb.__foe(id)), 'foeImg ' + id)); }
// drop table: never negative, tier never above the level cap, ids must exist
for (const g of ['mine', 'fish', 'mole', 'bowl', 'balloon', 'wheel']) for (const id of Object.keys(sb.__lv)) for (let i = 0; i < 300; i++) { const d = sb.rollDrop(id, g, i % 2 === 0); if (!d) continue;
  ok(sb.__cs[g].some(x => x.id === d.id), 'drop id ' + d.id + ' must come from the ' + g + ' set (level ' + id + ')');
  ok(d.t <= 1 + Math.min(2, sb.levelIdx(id)), 'drop tier ' + d.id + ' in ' + id); }
// 游戏性：错题 3 题后回归；每连对 5 题回复半颗心
{ const T={right:0}; sb.__qw(T,{c:'2+3',f:5},0); sb.__qw(T,{c:'2+3',f:5},1); sb.__qw(T,{c:'4+5',f:9},1);
  ok(T.requeue.length===2 && sb.__dw(T,2)===null && sb.__dw(T,3)===T.requeue[0], 'wrong question returns after 3 correct answers');
  T.requeue.shift(); ok(sb.__dw(T,3)===null && sb.__dw(T,4)===T.requeue[0], 'second wrong question waits its turn');
  ok(sb.__bt({retest:true},false).indexOf('学会了')>=0 && sb.__bt({retest:false},true).indexOf('连击奖励')>=0 && sb.__bt({retest:false},false)==='', 'bonus texts'); }
sb.runReset(); sb.__run.hp=10;
ok(sb.__ch(4)===false && sb.__run.hp===10 && sb.__ch(5)===true && sb.__run.hp===11 && sb.__ch(6)===false && sb.__ch(10)===true && sb.__run.hp===12, 'combo heals half a heart every 5');
sb.__run.hp=19; ok(sb.__ch(15)===true && sb.__run.hp===20, 'heal capped at max hp'); sb.__ch(20); ok(sb.__run.hp===20, 'no heal at full health');
sb.runReset();
// 收藏：60 件 = 矿洞 16 + 鱼 12 + 地鼠 8 + 保龄球 8 + 热气球 8 + 披萨店食材 8，每件都有品阶和加成类型，构建后 60 张图全部内嵌
ok(sb.__all.length === 60 && new Set(sb.__all.map(x => x.id)).size === 60 && sb.__gems.length === 8 && sb.__fos.length === 8 && sb.__fish.length === 12 && sb.__fw.length === 12 && sb.__sci.length === 8, 'collectibles: 60 unique items');
sb.__all.forEach(x => ok([1, 2, 3].indexOf(x.t) >= 0 && (x.k === 'g' || x.k === 'f'), 'collectible ' + x.id + ' needs tier and kind'));
for (let t = 1; t <= 3; t++) for (const s of [sb.__cs.mine, sb.__fish, sb.__ho, sb.__tr, sb.__sk, sb.__sci]) ok(s.some(x => x.t === t && x.k === 'g') && s.some(x => x.t === t && x.k === 'f'), 'set needs crit and defence items at tier ' + t);
sb.runReset(); sb.applyDrop({ id: 'h7', t: 3, k: 'g' }); ok(sb.__run.crit === 25, 'crit collectible from the mole set');
sb.applyDrop({ id: 'c1', t: 1, k: 'f' }); ok(sb.__run.def === 1, 'defence collectible from the bowling set');
sb.runReset();
{ const t = html.slice(html.indexOf('const COL_IMG={'), html.indexOf('function colImg(')); const n = (t.match(/'[A-Za-z0-9+/=]{500,}'/g) || []).length;
  ok(n === 60, 'collectible images embedded: ' + n + ' (expect 60)'); ok(!/__COL_[a-z]\d+__/.test(html) && !/__SCI__/.test(html), 'no collectible / chef placeholder left');
  sb.__all.forEach(x => ok(/class="colimg"/.test(sb.__col(x.id)) && /data:image\/png;base64,/.test(sb.__col(x.id)), 'colImg ' + x.id)); }
// DOM ids referenced by the engine must exist in the body
const RUNTIME = new Set(['hqmsg', 'battle', 'bfoeIco', 'bhpnum', 'bhpbar', 'bgbar', 'bhint', 'pstat', 'phearts', 'pcrit', 'pdef', 'resetBox']);
['battle', 'bfoeIco', 'bhpnum', 'bhpbar', 'bgbar', 'bhint', 'pstat', 'phearts', 'pcrit', 'pdef', 'resetBox'].forEach(i => ok(js.includes('id="' + i + '"') || js.includes("id='" + i + "'"), 'runtime DOM #' + i + ' never created'));
// 重置体系：关卡页不再有 runReset 按钮；首页每类、关卡页每关各有重置；再玩一次恢复初始值
ok(!/id="runReset"/.test(js), 'launch page runReset button removed');
ok(/askResetPack/.test(js) && /askResetLevel/.test(js) && /class="pkreset"/.test(js) && /class="lvlreset"/.test(js), 'per-pack and per-level reset present');
ok(/a==='again'\)\{ runReset\(\); againFn\(\); \}/.test(js), 'play again resets run state');
ok(/function runEnter\(pid\)\{ RUN\.pack=pid; runReset\(\); \}/.test(js), 'entering launch page starts a fresh run');
ok(!/id="(bhearts|batk|bdef)"/.test(js), 'old battle hearts/atk/def removed');
ok(!/hpick|hquiz|renderDaily|今日 5 道题/.test(js) && !/hpick|hquiz/.test(html), 'daily quiz should be removed');
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const refs = new Set([...js.matchAll(/\$\('([A-Za-z0-9_]+)'\)/g)].map(m => m[1]));
for (const r of refs) ok(ids.has(r) || RUNTIME.has(r) || r.startsWith('nt'), 'missing DOM id #' + r);
ok(!/__[A-Z0-9_]+__/.test(html), 'leftover placeholder');
ok(!/id="rb"/.test(js), 'rainbow gradient id must be unique');
{ const h2 = html.split('http://www.w3.org/2000/svg').join('SVGNS'); /* SVG 命名空间不是外部资源 */
  ok(h2.indexOf('https://') < 0 && h2.indexOf('http://') < 0, 'external URL in offline file'); }
console.log(fails ? fails + ' FAILURES' : 'ALL PASS (' + n + ' questions, ' + refs.size + ' id refs, ' + ids.size + ' ids, ' + Object.keys(sb.__lv).length + ' levels)');
process.exit(fails ? 1 : 0);
