"use strict";
const $ = id => document.getElementById(id);
const rnd = (a,b)=>a+Math.random()*(b-a);
const shuf = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
//__BANK__
//__BANK2__
/* ================= 音效 ================= */
let AC=null;
function beep(f,d,type,vol){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain(); o.type=type||'sine'; o.frequency.value=f; g.gain.value=vol||.06;
  o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(d||.1)); o.stop(AC.currentTime+(d||.1)+.02);}catch(e){} }

/* ================= SVG 素材 ================= */
/* t = 品阶：每件收藏分 1～3 阶。k='g' 加暴击率（每阶 +5%），k='f' 加防御（每阶 +1），都只在本次游戏内有效
   收藏图是豆包生图的透明底 PNG：assets/col/<id>.png → assets/modules/col_<id>.b64，构建时把「两条下划线 + COL_ + id + 两条下划线」占位符换成图片 */
const GEMS=[{id:'g1',n:'红玛瑙',t:1,k:'g'},{id:'g2',n:'绿翡翠',t:1,k:'g'},{id:'g3',n:'蓝水晶',t:2,k:'g'},{id:'g4',n:'紫晶',t:2,k:'g'},{id:'g5',n:'黄玉',t:3,k:'g'},{id:'g6',n:'钻石',t:3,k:'g'},{id:'g7',n:'粉水晶',t:1,k:'g'},{id:'g8',n:'琥珀',t:2,k:'g'},];
const FOSSILS=[{id:'f1',n:'三叶虫',t:1,k:'f'},{id:'f2',n:'菊石',t:1,k:'f'},{id:'f3',n:'恐龙蛋',t:2,k:'f'},{id:'f4',n:'鱼化石',t:2,k:'f'},{id:'f5',n:'树叶化石',t:3,k:'f'},{id:'f6',n:'恐龙脚印',t:3,k:'f'},{id:'f7',n:'贝壳化石',t:1,k:'f'},{id:'f8',n:'恐龙骨头',t:2,k:'f'},];
/* 打地鼠 / 保龄球 / 热气球 各自掉落的一套收藏 */
const HOARD=[{id:'h1',n:'玻璃弹珠',t:1,k:'g'},{id:'h2',n:'花纽扣',t:1,k:'f'},{id:'h3',n:'小口哨',t:1,k:'g'},{id:'h4',n:'铜钥匙',t:2,k:'f'},{id:'h5',n:'彩色陀螺',t:2,k:'g'},{id:'h6',n:'小铜铃',t:2,k:'f'},{id:'h7',n:'金怀表',t:3,k:'g'},{id:'h8',n:'音乐盒',t:3,k:'f'},];
const TROPHY=[{id:'c1',n:'小铜杯',t:1,k:'f'},{id:'c2',n:'彩色保龄球',t:1,k:'g'},{id:'c3',n:'迷你球瓶',t:1,k:'f'},{id:'c4',n:'银奖杯',t:2,k:'g'},{id:'c5',n:'纪念奖牌',t:2,k:'f'},{id:'c6',n:'水晶保龄球',t:2,k:'g'},{id:'c7',n:'金大奖杯',t:3,k:'f'},{id:'c8',n:'冠军金球',t:3,k:'g'},];
const SKY=[{id:'y1',n:'小云朵',t:1,k:'f'},{id:'y2',n:'小风筝',t:1,k:'g'},{id:'y3',n:'纸飞机',t:1,k:'f'},{id:'y4',n:'小彩虹',t:2,k:'g'},{id:'y5',n:'热气球模型',t:2,k:'f'},{id:'y6',n:'小飞艇',t:2,k:'g'},{id:'y7',n:'闪闪星星',t:3,k:'f'},{id:'y8',n:'月牙',t:3,k:'g'},];
/* 实验室小物：配平天平时获得 z1-z8 */
const SCI=[{id:'z1',n:'小烧杯',t:1,k:'g'},{id:'z2',n:'试管',t:1,k:'f'},{id:'z3',n:'放大镜',t:1,k:'g'},{id:'z4',n:'黄铜砝码',t:2,k:'f'},{id:'z5',n:'小齿轮',t:2,k:'g'},{id:'z6',n:'磁铁',t:2,k:'f'},{id:'z7',n:'望远镜',t:3,k:'g'},{id:'z8',n:'金奖章',t:3,k:'f'},];
/* ---- 工具：每种玩法五档，价格与加成相同，外观不同 ---- */
const TOOL_COST=[0,30,80,150,300], TOOL_BONUS=[0,1,2,3,5], TOOL_DROP=[.22,.26,.30,.34,.38];
const TOOL_COL=['#b08050','#c8ccd4','#ffd23d','#7fe3ff'];
const TOOL_SETS={
 mine:{t:'矿镐',icon:'⛏',use:'挖宝矿洞用',names:['小木镐','铁头镐','黄铜镐','冰晶镐','星河镐']},
 fish:{t:'鱼竿',icon:'🎣',use:'泡泡捕鱼用',names:['竹钓竿','老藤竿','珊瑚竿','月光竿','星海竿']},
 mole:{t:'小锤',icon:'🔨',use:'敲捣蛋鬼用',names:['啪啪锤','咚咚锤','咣咣锤','叮当锤','轰天锤']},
 bowl:{t:'保龄球',icon:'🎳',use:'保龄球用',names:['木头球','铁弹球','金铃球','水晶球','流星球']},
 balloon:{t:'弓箭',icon:'🏹',use:'热气球上射箭用',names:['橡皮弹弓','柳木弓','牛角弓','银月弓','银河弓']},
 wheel:{t:'齿轮',icon:'🎡',use:'转轮盘用',names:['小发条','摆轮','铜齿轮','陀飞轮','星盘']}
};
let _gid=0;
/* i=4 为彩虹款：渐变 id 每次自增，避免多个实例共用同一个 id 丢失着色 */
function toolSVG(g,i){ const gid='tg'+(++_gid), fill=i===4?'url(#'+gid+')':TOOL_COL[i];
  const defs=i===4?'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".5" stop-color="#ffd23d"/><stop offset="1" stop-color="#4aa8ff"/></linearGradient></defs>':'';
  if(g==='fish') return '<svg viewBox="0 0 64 64">'+defs+'<path d="M12 56L50 14" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/><path d="M50 14q10 8 2 20" stroke="#8a5a33" stroke-width="3" fill="none"/><circle cx="22" cy="46" r="6" fill="'+fill+'" stroke="rgba(0,0,0,.2)" stroke-width="2"/><path d="M52 34v12" stroke="#556" stroke-width="1.5"/><circle cx="52" cy="49" r="3" fill="'+fill+'"/></svg>';
  if(g==='mole') return '<svg viewBox="0 0 64 64">'+defs+'<rect x="29" y="20" width="7" height="38" rx="3" fill="#8a5a33" transform="rotate(8 32 40)"/><rect x="12" y="10" width="40" height="17" rx="6" fill="'+fill+'" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M14 16h36" stroke="#fff" opacity=".45" stroke-width="2"/></svg>';
  if(g==='bowl') return '<svg viewBox="0 0 64 64">'+defs+'<circle cx="32" cy="40" r="20" fill="'+fill+'" stroke="rgba(0,0,0,.22)" stroke-width="2"/><circle cx="25" cy="33" r="5" fill="#fff" opacity=".55"/><circle cx="38" cy="36" r="4" fill="#fff" opacity=".35"/><circle cx="31" cy="46" r="3" fill="#fff" opacity=".3"/></svg>';
  if(g==='balloon' && i===0) return '<svg viewBox="0 0 64 64">'+defs+'<path d="M32 60v-16" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M32 44L21 16" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M32 44L43 16" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M21 16L32 30L43 16" stroke="#e2685f" stroke-width="2.6" fill="none"/><circle cx="32" cy="30" r="5" fill="'+fill+'" stroke="rgba(0,0,0,.22)" stroke-width="1.4"/></svg>';
  if(g==='balloon') return '<svg viewBox="0 0 64 64">'+defs+'<path d="M42 6q-16 26 0 52" stroke="'+fill+'" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 6v52" stroke="#e2e5ea" stroke-width="1.6"/><path d="M10 32h36" stroke="'+fill+'" stroke-width="3.4" stroke-linecap="round"/><path d="M50 32l-8-6M50 32l-8 6" stroke="'+fill+'" stroke-width="3.4" stroke-linecap="round"/><path d="M10 27l-4 5M10 37l-4-5" stroke="'+fill+'" stroke-width="3" stroke-linecap="round"/></svg>';
  if(g==='wheel') return '<svg viewBox="0 0 64 64">'+defs+'<g fill="'+fill+'" stroke="rgba(0,0,0,.22)" stroke-width="1.5">'
    +'<rect x="28" y="2" width="8" height="9" rx="2"/><rect x="28" y="53" width="8" height="9" rx="2"/>'
    +'<rect x="2" y="28" width="9" height="8" rx="2"/><rect x="53" y="28" width="9" height="8" rx="2"/>'
    +'<rect x="8" y="9" width="9" height="8" rx="2" transform="rotate(-45 12 13)"/><rect x="47" y="9" width="9" height="8" rx="2" transform="rotate(45 51 13)"/>'
    +'<rect x="8" y="47" width="9" height="8" rx="2" transform="rotate(45 32 51)"/><rect x="47" y="47" width="9" height="8" rx="2" transform="rotate(-45 51 51)"/></g>'
    +'<circle cx="32" cy="32" r="19" fill="'+fill+'" stroke="rgba(0,0,0,.24)" stroke-width="2"/>'
    +'<circle cx="32" cy="32" r="8" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2"/>'
    +'<circle cx="32" cy="32" r="3" fill="#fff" opacity=".85"/><path d="M20 24q6-8 14-7" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/></svg>';
  return '<svg viewBox="0 0 64 64">'+defs+'<rect x="28" y="20" width="7" height="38" rx="3" fill="#8a5a33"/><path d="M10 22q22-14 44 0l-5 8q-17-10-34 0z" fill="'+fill+'" stroke="rgba(0,0,0,.25)" stroke-width="2"/></svg>'; }
function toolDesc(g,i){ return (i===0?'基础工具':'答对一题多得 '+TOOL_BONUS[i]+' 金币，')+'　掉落收藏品的机会 '+Math.round(TOOL_DROP[i]*100)+'%'; }
const FISH=[
 {id:'s1',n:'小丑鱼',c:'#ff8a3d',b:'#fff4dc',shape:'o',t:1,k:'g'},{id:'s2',n:'蓝唐鱼',c:'#3f8ef7',b:'#ffd23d',shape:'o',t:1,k:'f'},{id:'s3',n:'黄金鱼',c:'#ffd23d',b:'#fff6c2',shape:'o',t:1,k:'g'},{id:'s4',n:'紫纹鱼',c:'#b06aff',b:'#f0e2ff',shape:'o',t:1,k:'f'},{id:'s5',n:'红鲤鱼',c:'#ff5a6e',b:'#ffe6ea',shape:'l',t:1,k:'g'},{id:'s6',n:'绿灯鱼',c:'#3ddc84',b:'#eafff3',shape:'o',t:2,k:'f'},{id:'s7',n:'河豚',c:'#c7d36f',b:'#fffbe0',shape:'p',t:3,k:'f'},{id:'s8',n:'金龙鱼',c:'#ffb400',b:'#fff4c2',shape:'l',t:3,k:'g'},{id:'s9',n:'斑马鱼',c:'#f4f4f4',b:'#ffffff',shape:'o',t:2,k:'g'},{id:'s10',n:'蝶翼鱼',c:'#ff9ad5',b:'#fff0f8',shape:'o',t:2,k:'f'},{id:'s11',n:'蓝天使鱼',c:'#6fc3ff',b:'#ffe066',shape:'o',t:2,k:'g'},{id:'s12',n:'灯笼鱼',c:'#5a6bd8',b:'#ffe98a',shape:'o',t:3,k:'g'},
];
/* 捕到各条鱼的机会（和 FISH 同序） */
const FISH_W=[10,10,10,10,10,6,3,1,6,6,6,3];
/* 池塘里游的鱼：直接用收藏页那张图（COL_IMG），画风一致；生图的鱼头朝右 */
function pondFish(i){ return '<img class="fimg" alt="" src="data:image/png;base64,'+COL_IMG[FISH[i].id]+'">'; }
function dk(hex,k){ const n=parseInt(hex.slice(1),16); return 'rgb('+Math.round(((n>>16)&255)*k)+','+Math.round(((n>>8)&255)*k)+','+Math.round((n&255)*k)+')'; }
/* 每种游戏只掉自己这一套收藏 */
const COLSET={mine:GEMS.concat(FOSSILS),fish:FISH,mole:HOARD,bowl:TROPHY,balloon:SKY,wheel:SCI};
const ALLCOL=COLSET.mine.concat(FISH,HOARD,TROPHY,SKY,SCI);
const COL_IMG={g1:'__COL_g1__',g2:'__COL_g2__',g3:'__COL_g3__',g4:'__COL_g4__',g5:'__COL_g5__',g6:'__COL_g6__',g7:'__COL_g7__',g8:'__COL_g8__',f1:'__COL_f1__',f2:'__COL_f2__',f3:'__COL_f3__',f4:'__COL_f4__',f5:'__COL_f5__',f6:'__COL_f6__',f7:'__COL_f7__',f8:'__COL_f8__',h1:'__COL_h1__',h2:'__COL_h2__',h3:'__COL_h3__',h4:'__COL_h4__',h5:'__COL_h5__',h6:'__COL_h6__',h7:'__COL_h7__',h8:'__COL_h8__',c1:'__COL_c1__',c2:'__COL_c2__',c3:'__COL_c3__',c4:'__COL_c4__',c5:'__COL_c5__',c6:'__COL_c6__',c7:'__COL_c7__',c8:'__COL_c8__',y1:'__COL_y1__',y2:'__COL_y2__',y3:'__COL_y3__',y4:'__COL_y4__',y5:'__COL_y5__',y6:'__COL_y6__',y7:'__COL_y7__',y8:'__COL_y8__',s1:'__COL_s1__',s2:'__COL_s2__',s3:'__COL_s3__',s4:'__COL_s4__',s5:'__COL_s5__',s6:'__COL_s6__',s7:'__COL_s7__',s8:'__COL_s8__',s9:'__COL_s9__',s10:'__COL_s10__',s11:'__COL_s11__',s12:'__COL_s12__',z1:'__COL_z1__',z2:'__COL_z2__',z3:'__COL_z3__',z4:'__COL_z4__',z5:'__COL_z5__',z6:'__COL_z6__',z7:'__COL_z7__',z8:'__COL_z8__'};
function colImg(id){ return '<img class="colimg" src="data:image/png;base64,'+COL_IMG[id]+'" alt="">'; }
/* ---- 敌人立绘：每一关一张豆包生图的透明底 PNG（assets/foe/<关卡id>.png → assets/modules/foe_<id>.b64，
   构建时替换成 foe_<id>.b64 的内容）。关卡表 LEVELS[id].foe.s / .c 只留作备用，不再参与画面 ---- */
const FOE_IMG={m1:'__FOE_m1__',m2:'__FOE_m2__',m3:'__FOE_m3__',m4:'__FOE_m4__',m5:'__FOE_m5__',f1:'__FOE_f1__',f2:'__FOE_f2__',f3:'__FOE_f3__',f4:'__FOE_f4__',f5:'__FOE_f5__',p1:'__FOE_p1__',p2:'__FOE_p2__',p3:'__FOE_p3__',p4:'__FOE_p4__',p5:'__FOE_p5__',i1:'__FOE_i1__',i2:'__FOE_i2__',i3:'__FOE_i3__',i4:'__FOE_i4__',i5:'__FOE_i5__',d1:'__FOE_d1__',d2:'__FOE_d2__',d3:'__FOE_d3__',d4:'__FOE_d4__',d5:'__FOE_d5__',r1:'__FOE_r1__',r2:'__FOE_r2__',r3:'__FOE_r3__',r4:'__FOE_r4__',r5:'__FOE_r5__'};
function foeImg(id){ return '<img class="foeimg" src="data:image/png;base64,'+FOE_IMG[id]+'" alt="'+LEVELS[id].foe.n+'">'; }
/* 结算页 / 失败页上的大头像：down = 被打倒（侧躺倒下、变灰），up = 它赢了（得意地跳） */
function foePortrait(id, mood){ return '<div class="ovfoe '+mood+'">'+foeImg(id)+'</div>'; }

/* ================= 乐园配置：六种口算 × 六种玩法（每种口算一个专属玩法） ================= */const PACKS=[
 {id:'a20', name:'20以内加减法', game:'mine', gameName:'⛏ 挖宝矿洞', grade:'对应 1～2 年级', eg:'8+5　15-9', desc:'选出正确的得数，挖开岩石，打倒守卫矿洞的敌人。', color:'linear-gradient(160deg,#a9713d,#6f4622)'},
 {id:'mul', name:'表内乘除法', game:'fish', gameName:'🐟 泡泡捕鱼', grade:'对应 2～3 年级', eg:'7×8　42÷6', desc:'在游来游去的鱼里，点出写着正确得数的那一条，赶走塘里的敌人。', color:'linear-gradient(160deg,#2f8fd6,#155a9c)'},
 {id:'h100', name:'百以内加减法', game:'mole', gameName:'🔨 打地鼠', grade:'对应 1～2 年级', eg:'30+40　36+8', desc:'捣蛋鬼们举着数字牌从洞里钻出来，算出得数敲中它（点一下就行）。', color:'linear-gradient(160deg,#3fae7a,#1f7a55)'},
 {id:'int', name:'整数口算', game:'bowl', gameName:'🎳 保龄球', grade:'对应 3～4 年级', eg:'600×7　240÷3', desc:'球瓶上写着数字，算出得数，点对的球瓶把球滚过去。', color:'linear-gradient(160deg,#6b7a8f,#3d4958)'},
 {id:'dec', name:'小数口算', game:'balloon', gameName:'🎈 热气球', grade:'对应 3～5 年级', eg:'0.5+0.3　2.5×10', desc:'篮子上写着小数，算出得数，点对的那只热气球。', color:'linear-gradient(160deg,#8a63c9,#5a3f96)'},
 {id:'frac', name:'分数百分数', game:'wheel', gameName:'🎡 分数轮盘', grade:'对应 5～6 年级', eg:'1/4+2/4　20×25%', desc:'算出分数、百分数的得数，在转个不停的轮盘上点中正确的那一格，轮盘急停就赢一局。', color:'linear-gradient(160deg,#2a9d9a,#136f6b)'}
];
/* foe = 本关敌人：n 名字 / s 外形(blob|golem|bat) / c 颜色 */
const LEVELS={
 m1:{pack:'a20',game:'mine',name:'泥土矿洞',sub:'10以内加减',gen:'w10',scene:'dirt',bg:['#8a5a33','#5e3c1e'],rock:'#a9713d',foe:{n:'泥巴史莱姆',s:'blob',c:'#8fb35a'}},
 m2:{pack:'a20',game:'mine',name:'岩石矿洞',sub:'20以内进位加法',gen:'jw',scene:'rock',bg:['#5b6470','#333a44'],rock:'#7d8794',foe:{n:'岩石守卫',s:'golem',c:'#8a95a3'}},
 m3:{pack:'a20',game:'mine',name:'水晶矿洞',sub:'20以内退位减法',gen:'tw',scene:'crystal',bg:['#5a4a8a','#332a56'],rock:'#7a63b0',foe:{n:'水晶蝙蝠',s:'bat',c:'#a58cf0'}},
 m4:{pack:'a20',game:'mine',name:'绿松矿洞',sub:'20以内不进位不退位',gen:'nc20',scene:'turq',bg:['#2f7a6a','#1b4a40'],rock:'#43a58e',foe:{n:'绿松石怪',s:'golem',c:'#4fc0a6'}},
 m5:{pack:'a20',game:'mine',name:'宝藏矿洞',sub:'20以内大闯关',gen:['w10','jw','tw','nc20'],scene:'treasure',bg:['#8a3a6a','#4e1e3c'],rock:'#b0417f',foe:{n:'宝藏守卫',s:'bat',c:'#e0609f'}},
 f1:{pack:'mul',game:'fish',name:'乘法泡泡塘',sub:'乘法口诀',gen:'mul',scene:'lotus',foe:{n:'章鱼小兵',s:'blob',c:'#ef7fa8'}},
 f2:{pack:'mul',game:'fish',name:'除法泡泡塘',sub:'用口诀求商',gen:'div',scene:'reed',foe:{n:'河豚队长',s:'blob',c:'#b9c85a'}},
 f3:{pack:'mul',game:'fish',name:'乘除大鱼塘',sub:'乘除混合',gen:'mix',scene:'coral',foe:{n:'大鲨鱼',s:'golem',c:'#5f86ad'}},
 f4:{pack:'mul',game:'fish',name:'口诀竞速塘',sub:'乘法口诀冲刺',gen:'mul',scene:'night',foe:{n:'飞鱼哨兵',s:'bat',c:'#7fc9e8'}},
 f5:{pack:'mul',game:'fish',name:'深水大鱼塘',sub:'乘除大闯关',gen:['mul','div','mix'],scene:'deep',foe:{n:'深海巨鲸',s:'golem',c:'#3f6f9f'}},
 p1:{pack:'h100',game:'mole',name:'洞口一',sub:'整十数加减',gen:'h10',pb:8,scene:'meadow',foe:{n:'灰尘团',s:'blob',c:'#9aa3ad'}},
 p2:{pack:'h100',game:'mole',name:'洞口二',sub:'两位数加减',gen:'h2d',pb:8,scene:'sand',foe:{n:'捣蛋蝙蝠',s:'bat',c:'#7d7a8c'}},
 p3:{pack:'h100',game:'mole',name:'洞口三',sub:'进位、退位',gen:'h3',pb:8,scene:'dusk',foe:{n:'乌云怪',s:'blob',c:'#6f8fb3'}},
 p4:{pack:'h100',game:'mole',name:'洞口四',sub:'100以内不进位不退位',gen:'h100',pb:8,scene:'garden',foe:{n:'苹果虫',s:'blob',c:'#c98a5a'}},
 p5:{pack:'h100',game:'mole',name:'大洞口',sub:'100以内大闯关',gen:['h10','h2d','h3','h100'],pb:8,scene:'moon',foe:{n:'太空陨石',s:'golem',c:'#8a7fa8'}},
 i1:{pack:'int',game:'bowl',name:'铜球道',sub:'整十、整百数加减',gen:'iadd',pb:6,foe:{n:'铜甲卫士',s:'golem',c:'#c98552'}},
 i2:{pack:'int',game:'bowl',name:'银球道',sub:'乘整十、整百数',gen:'imul',pb:6,foe:{n:'银甲巨人',s:'golem',c:'#cfd8e2'}},
 i3:{pack:'int',game:'bowl',name:'金球道',sub:'除整十、整百数',gen:'idiv',pb:6,foe:{n:'黄金傀儡',s:'golem',c:'#e6b93a'}},
 i4:{pack:'int',game:'bowl',name:'钻石球道',sub:'乘加、乘减',gen:'imm',pb:6,foe:{n:'钻石巨龙',s:'bat',c:'#74e4f2'}},
 i5:{pack:'int',game:'bowl',name:'王冠球道',sub:'整数大闯关',gen:['iadd','imul','idiv','imm'],pb:6,foe:{n:'王冠魔王',s:'golem',c:'#a06ee0'}},
 d1:{pack:'dec',game:'balloon',scene:'dawn',name:'晨空',sub:'小数加减法',gen:'dadd',pb:7,foe:{n:'夜影蝙蝠',s:'bat',c:'#6a63c9'}},
 d2:{pack:'dec',game:'balloon',scene:'day',name:'午后',sub:'小数点搬家',gen:'dmv',pb:7,foe:{n:'蘑菇怪',s:'blob',c:'#e0709a'}},
 d3:{pack:'dec',game:'balloon',scene:'dusk',name:'晚霞',sub:'小数乘整数',gen:'dmul',pb:7,foe:{n:'雷雨云',s:'golem',c:'#5b7fd6'}},
 d4:{pack:'dec',game:'balloon',scene:'night',name:'星夜',sub:'小数加减混合',gen:['dadd','dmv'],pb:7,foe:{n:'花精',s:'blob',c:'#f08ab8'}},
 d5:{pack:'dec',game:'balloon',scene:'rainbow',name:'彩虹',sub:'小数大闯关',gen:['dadd','dmv','dmul'],pb:7,foe:{n:'树妖',s:'golem',c:'#5f9f5f'}},
 r1:{pack:'frac',game:'wheel',name:'木桌轮盘',sub:'同分母分数加减',gen:'fadd',pb:8,scene:'wood',foe:{n:'拼图小怪',s:'blob',c:'#c98552'}},
 r2:{pack:'frac',game:'wheel',name:'铁架轮盘',sub:'分数乘法',gen:'fmul',pb:8,scene:'steel',foe:{n:'折纸蝙蝠',s:'bat',c:'#a9b2bd'}},
 r3:{pack:'frac',game:'wheel',name:'星夜轮盘',sub:'分数、小数、百分数互化',gen:'pct',pb:8,scene:'dome',foe:{n:'环形石像',s:'golem',c:'#b79cf0'}},
 r4:{pack:'frac',game:'wheel',name:'水晶轮盘',sub:'求几分之几、百分之几',gen:'pmul',pb:8,scene:'crystal',foe:{n:'百分魔术师',s:'blob',c:'#e0a83f'}},
 r5:{pack:'frac',game:'wheel',name:'王座轮盘',sub:'分数百分数大闯关',gen:['fadd','fmul','pct','pmul'],pb:8,scene:'throne',foe:{n:'分数魔王',s:'golem',c:'#e0507f'}}
};
PACKS.forEach(p=>{ p.levels=Object.keys(LEVELS).filter(id=>LEVELS[id].pack===p.id); });
/* 关卡可以写一个题型，也可以写一组题型（大闯关）：随机抽一个出题 */
function genPick(g){ return Array.isArray(g) ? g[R(0,g.length-1)] : g; }
const COLMAX = ALLCOL.length;
const HOWTO={
 mine:['点写得数对的那块石头，石头碎了就往下挖一层。','红条走满敌人就打你，答错会让它走得更快。','10 颗心掉光就输；捡到的收藏品加暴击或加防御、金币去商店换好镐。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。'],
 fish:['点写着正确得数的那条鱼，就把它捞上来。','红条走满敌人就打你，点错会让它走得更快。','10 颗心掉光就输；捡到的收藏品加暴击或加防御、金币去商店换好鱼竿。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。'],
 mole:['算出得数，点举着<em class="hl">正确得数</em>的那个捣蛋鬼。','红条走满敌人就打你，敲空会让它走得更快。','10 颗心掉光就输；捡到的收藏品加暴击或加防御、金币去商店换好锤子。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。'],
 bowl:['算出得数，点写着<em class="hl">正确得数</em>的球瓶，球会滚过去撞它。','红条走满敌人就打你，洗沟会让它走得更快。','10 颗心掉光就输；捡到的收藏品加暴击或加防御、金币去商店换好球。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。'],
 balloon:['算出得数，点写着<em class="hl">正确得数</em>的那只热气球。','红条走满敌人就打你，点错会让它走得更快。','10 颗心掉光就输；捡到的收藏品加暴击或加防御、金币去商店换好针。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。'],
 wheel:['轮盘一直在转，算出得数，点中写着<em class="hl">正确得数</em>的那一格。','红条走满敌人就打你，点错会让它走得更快。','10 颗心掉光就输；转轮盘时可能捡到实验室小物，加暴击或加防御；金币去商店换好齿轮。','连对 5 题回复半颗心；答错的题过几题还会再考一次，再答对就算学会了。','第 5 关是 Boss：它会蓄力放大招，蓄力时连对 2 题就能打断它。']
};

/* ================= 存档 ================= */
const LSK='math-park-v1';
function lsGet(){ let o; try{ o=JSON.parse(localStorage.getItem(LSK)||'{}'); }catch(e){ o={}; }
  o.lv=o.lv||{}; o.mine=o.mine||{coins:0,found:{},owned:[0],tool:0};
  o.tools=o.tools||{};
  ['mine','fish','mole','bowl','balloon','wheel'].forEach(g=>{ const t=o.tools[g]=o.tools[g]||{};
    if(g==='mine'&&(o.mine.owned||[]).length&&!t.owned){ t.owned=o.mine.owned; t.eq=o.mine.tool||0; }
    t.owned=(t.owned&&t.owned.length)?t.owned:[0]; t.eq=t.eq||0; });
  o.fish=o.fish||{album:{}}; return o; }
function lsSet(o){ try{ localStorage.setItem(LSK, JSON.stringify(o)); }catch(e){} }
function packOf(id){ return PACKS.find(p=>p.id===LEVELS[id].pack); }
function levelIdx(id){ return packOf(id).levels.indexOf(id); }
function unlocked(id){ const p=packOf(id), i=p.levels.indexOf(id); return i===0 || ((lsGet().lv[p.levels[i-1]]||{}).s>0); }
function starsOf(id){ return (lsGet().lv[id]||{}).s||0; }
function nextUncleared(pid){ const p=PACKS.find(x=>x.id===pid); for(const id of p.levels){ if(starsOf(id)===0) return id; } return p.levels[0]; }
function colTotal(o){ let n=Object.keys(o.mine.found||{}).filter(k=>o.mine.found[k]>0).length + Object.keys(o.fish.album||{}).filter(k=>o.fish.album[k]>0).length;
  return n; }
/* 本次闯关状态：从关卡列表点进任意一关、或点「再玩一次 / 再试一次」都从初始值开始，
   只沿结算页的「下一关」带着走（生命不回满）。攻击固定 1，暴击一击 4 血 */
/* 生命按「半颗心」记账：maxhp=20 即 10 颗心，显示时用 fmtHp() 折回颗数 */
const RUN={pack:null, hp:20, maxhp:20, crit:10, def:0};
const CRIT_MAX=60, CRIT_DMG=4, GEM_CRIT=5;
function runReset(){ RUN.hp=RUN.maxhp; RUN.crit=10; RUN.def=0; }
function runEnter(pid){ RUN.pack=pid; runReset(); }   /* 回到关卡列表 = 这一次闯关结束 */
function goHome(){ RUN.pack=null; show('home'); renderHome(); }
function toolEq(g){ return lsGet().tools[g].eq||0; }
/* 生命以半颗心为单位：base 是「颗」，返回半颗数；每 2 点防御抵半颗，最少掉半颗 */
function fmtHp(h){ const w=Math.floor(h/2); return h%2 ? w+'.5' : ''+w; }
function enemyDmg(base, def){ return Math.max(1, base*2-Math.floor(def/2)); }
/* 本关敌人血量：固定值，越靠后的关越厚 */
/* 第 5 关是 Boss：血更厚（24），会蓄力放大招 */
function enemyMax(id){ const i=levelIdx(id); return 14+2*Math.min(3,i)+(i===4?4:0); }
function statLine(){ return '本次状态：❤ '+fmtHp(RUN.hp)+' / '+fmtHp(RUN.maxhp)+'　<i class="si atk"></i>攻击 1　<i class="si crit"></i>暴击率 '+RUN.crit+'%　<i class="si def"></i>防御 '+RUN.def; }

/* ================= 视图切换 ================= */
const VIEW={home:$('home'),launch:$('launchView'),mine:$('mineView'),fish:$('fishView'),mole:$('moleView'),bowl:$('bowlView'),balloon:$('balloonView'),wheel:$('wheelView'),col:$('colView'),shop:$('shopView'),rule:$('ruleView')};
function show(v){ for(const k in VIEW) VIEW[k].style.display='none'; VIEW[v].style.display=''; window.scrollTo(0,0); }
const starsTxt = s => '★★★'.slice(0,s)+'☆☆☆'.slice(0,3-s);

/* ================= 首页 ================= */
function renderHome(){
  const o=lsGet();
  $('hcoins').textContent='🪙 '+o.mine.coins;
  $('hcol').textContent='🎁 '+colTotal(o)+' / '+COLMAX;
  $('pkGrid').innerHTML=PACKS.map(p=>{ const done=p.levels.filter(id=>starsOf(id)>0).length;
    const ico = toolSVG(p.game,3);
    return '<div class="pk" role="button" tabindex="0" data-p="'+p.id+'" style="background:'+p.color+'">'
      +'<div class="pkt">'+p.name+'</div><div class="pkg">'+p.grade+'</div><div class="pke">'+p.eg+'</div>'
      +'<div class="pkgm">'+p.gameName+'</div><div class="pkp">⭐ '+done+'/'+p.levels.length+'</div><div class="pkico">'+ico+'</div>'
      +(done?'<button class="pkreset" data-r="'+p.id+'" title="重置这一类">↺ 重置</button>':'')+'</div>'; }).join('');
  $('pkGrid').querySelectorAll('.pk').forEach(b=>{ b.onclick=()=>openLaunch(b.dataset.p);
    b.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openLaunch(b.dataset.p); } }; });
  $('pkGrid').querySelectorAll('.pkreset').forEach(b=>{ b.onclick=e=>{ e.stopPropagation(); askResetPack(b.dataset.r); }; });
}
/* ---- 重新开始：清空全部进度，回到刚安装时的样子（先弹窗确认） ---- */
function askConfirm(title, text, small, yesLabel, onYes){
  if($('resetBox')) return;
  const ov=document.createElement('div'); ov.className='rset'; ov.id='resetBox';
  ov.innerHTML='<div class="rsetb"><div class="rsett">'+title+'</div>'
    +'<p>'+text+'</p>'+(small?'<p class="rsmall">'+small+'</p>':'')
    +'<div class="btns"><button class="btn main" data-act="yes">'+yesLabel+'</button><button class="btn soft" data-act="no">我再想想</button></div></div>';
  document.body.appendChild(ov);
  ov.onclick=e=>{ const a=e.target.getAttribute('data-act'); if(!a) return;
    ov.remove(); if(a==='yes') onYes(); };
}
function askReset(){
  askConfirm('🔄 重新开始？','关卡记录、星数、金币、工具和收藏都会清空，回到刚开始玩的样子。','这个操作不能撤回。','确定，重新开始',
    ()=>{ try{ localStorage.removeItem(LSK); }catch(err){} battleStop(); B.phase='idle'; RUN.pack=null; runReset(); renderHome(); });
}
/* 重置某一种口算：只清这一类五关的星星和最高连击，后面的关重新锁上；金币、工具、收藏不动 */
function resetLevels(ids){ const o=lsGet(); ids.forEach(id=>{ delete o.lv[id]; }); lsSet(o); }
function askResetPack(pid){
  const p=PACKS.find(x=>x.id===pid);
  askConfirm('↺ 重置「'+p.name+'」？','这一类五关的星星和最高连击都会清空，除第一关外会重新锁上。金币、工具和收藏不受影响。','这个操作不能撤回。','确定，重置这一类',
    ()=>{ resetLevels(p.levels); if(RUN.pack===pid) runReset(); renderHome(); });
}
/* 重置某一关：连同它后面的关一起清（否则前一关 0 星、后一关却有星星，解锁会对不上） */
function askResetLevel(id){
  const p=packOf(id), rest=p.levels.slice(p.levels.indexOf(id));
  askConfirm('↺ 重置「'+LEVELS[id].name+'」？',
    (rest.length>1?'这一关和它后面 '+(rest.length-1)+' 关的星星、最高连击都会清空，后面的关会重新锁上。':'这一关的星星和最高连击都会清空。')
    +'金币、工具和收藏不受影响。','这个操作不能撤回。','确定，重置这一关',
    ()=>{ resetLevels(rest); renderLaunch(); });
}
/* ================= 关卡选择 ================= */
const CUR={pack:'a20'};
function openLaunch(pid){ runEnter(pid); CUR.pack=pid; renderLaunch(); show('launch'); }
function renderLaunch(){
  const p=PACKS.find(x=>x.id===CUR.pack), o=lsGet();
  $('launchTitle').textContent=p.name;
  $('launchCoins').textContent='🪙 '+o.mine.coins;
  $('launchDesc').innerHTML='<b>'+p.gameName+'</b>　'+p.desc+'<br><span style="color:#8799ad">'+p.grade+'　例：'+p.eg+'</span>'
    +'<div class="runbar"><span class="rbt">每次闯关都从这里开始</span>❤ '+fmtHp(RUN.maxhp)+'　<i class="si atk"></i>攻击 1　<i class="si crit"></i>暴击率 '+RUN.crit+'%　<i class="si def"></i>防御 '+RUN.def
    +'<span class="rnote">闯关中捡到的收藏品只让这一轮变强，可以带到下一关；再玩一次就恢复成上面这样。</span></div>';
  $('launchHow').innerHTML='<b>怎么玩</b><ol>'+HOWTO[p.game].map(t=>'<li>'+t+'</li>').join('')+'</ol>';
  $('lvGrid').innerHTML=p.levels.map(id=>{ const L=LEVELS[id], s=starsOf(id), ok=unlocked(id);
    const col = L.bg ? 'linear-gradient(160deg,'+L.bg.join(',')+')' : p.color;
    return '<div class="lvl'+(ok?'':' lock')+'" role="button" tabindex="0" data-id="'+id+'" style="background:'+col+'">'
      +'<div class="ln">'+(ok?'':'🔒 ')+L.name+'</div><div class="ls">'+L.sub+'</div><div class="lf">'+(ok?'敌人：'+L.foe.n+' · '+enemyMax(id)+' 血':'打赢上一关解锁')+'</div>'
      +'<div class="lc '+(s?'done':'nost')+'">'+(s?starsTxt(s):'未挑战')+'</div>'
      +(s?'<button class="lvlreset" data-r="'+id+'" title="重置这一关">↺</button>':'')+'</div>'; }).join('');
  $('lvGrid').querySelectorAll('.lvl').forEach(b=>{ const go=()=>{ if(b.classList.contains('lock')){ beep(200,.12,'sawtooth',.05); return; } startLevel(b.dataset.id); };
    b.onclick=go; b.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } }; });
  $('lvGrid').querySelectorAll('.lvlreset').forEach(b=>{ b.onclick=e=>{ e.stopPropagation(); askResetLevel(b.dataset.r); }; });
  const nid=nextUncleared(p.id);
  $('launchStart').textContent='▶ 开始 · '+LEVELS[nid].name+(starsOf(nid)?'（再玩一次）':'');
  $('launchStart').onclick=()=>startLevel(nid);
  let extra='';
  if(p.game==='mine') extra='<div class="colh">⛏ 本轮战场<span>五关五个场景，每关都有小动效</span></div><div class="scenelist">'+p.levels.map(id=>{ const s=LEVELS[id].scene;
    return '<div class="scl"><i class="scdot '+s+'"></i>'+LEVELS[id].name+'</div>'; }).join('')+'</div>';
  $('launchExtra').innerHTML=extra;
  $('launchShop').onclick=()=>{ renderShop('launch'); show('shop'); };
}
function startLevel(id){ const g=LEVELS[id].game;
  if(g==='mine') startMine(id); else if(g==='fish') startFish(id); else if(g==='mole') startMole(id); else if(g==='bowl') startBowl(id); else if(g==='wheel') startWheel(id); else startBalloon(id); }
function starsFor(w){ return w===0?3:w<=2?2:1; }
function saveResult(id, stars, extra){
  const o=lsGet(), old=o.lv[id]||{s:0,c:0}, rec=stars>old.s||extra>old.c;
  o.lv[id]={s:Math.max(old.s||0,stars), c:Math.max(old.c||0,extra)}; lsSet(o); return rec;
}
function settleActions(id, againFn){
  const p=packOf(id), i=p.levels.indexOf(id), nxt=p.levels[i+1];
  return { next:nxt,
    html:'<div class="btns">'+(nxt?'<button class="btn main" data-act="next">下一关 · '+LEVELS[nxt].name+' →</button>':'<button class="btn main" data-act="launch">这一类全部通关 · 回关卡</button>')
      +'<button class="btn soft" data-act="again">再玩一次</button><button class="btn soft" data-act="launch">回关卡列表</button><button class="btn soft" data-act="home">回乐园</button></div>',
    bind(ov){ ov.querySelectorAll('[data-act]').forEach(b=>{ b.onclick=()=>{ const a=b.dataset.act;
      if(a==='next') startLevel(nxt); else if(a==='again'){ runReset(); againFn(); } else if(a==='launch') openLaunch(p.id); else goHome(); }; }); } };
}
function addCoins(n){ const o=lsGet(); o.mine.coins=(o.mine.coins||0)+n; lsSet(o); }
function comboHTML(el, combo){ if(combo>=2){ const m=combo>=5?3:combo>=3?2:1; el.className='combo on'+(combo>=5?' hot':''); el.innerHTML='🔥 连击 <b>'+combo+'</b>'+(m>1?' ×'+m:''); } else { el.className='combo'; el.innerHTML=''; } }
const coinMult = c => c>=5?3:c>=3?2:1;
/* 答对的金币：1～3 基础 + 工具加成，再乘连击倍数 */
function gainCoins(g, combo){ const n=(1+Math.floor(Math.random()*3)+TOOL_BONUS[toolEq(g)])*coinMult(combo); addCoins(n); return n; }
/* 错题回归：答错的题记进 st.requeue，再答对 3 题后重新考一次；重考答对就不再出现（n = 当前已答对题数） */
function queueWrong(st, q, n){ if(!q) return; st.requeue=st.requeue||[]; if(st.requeue.some(x=>x.q.c===q.c)) return; st.requeue.push({q:q,due:n+3}); }
function dueWrong(st, n){ const r=st.requeue&&st.requeue[0]; return (r&&n>=r.due)?r:null; }
/* 连击奖励：每连对 5 题回复半颗心（生命已满就不加）；答对提示里追加「连击奖励 / 这道题你学会了」 */
function comboHeal(combo){ if(combo<=0||combo%5||RUN.hp>=RUN.maxhp) return false;
  RUN.hp=Math.min(RUN.maxhp,RUN.hp+1);
  try{ battleHUD(); statGainFx('heal','连击 '+combo+' ❤ 回复半颗心',$('phearts')); }catch(e){}
  return true; }
function bonusTxt(st, healed){ return (typeof B!=='undefined'&&B.boss&&B.bossBonus?'　<b class="learned">👑 打败 Boss！奖励金币 +'+B.bossBonus+'</b>':'')+(healed?'　<b class="heal">❤️ 连击奖励：回复半颗心</b>':'')+((st&&st.retest)?'　<b class="learned">✅ 这道题你学会了</b>':''); }
/* 掉落：每种游戏只掉自己这一套收藏；关卡越靠后品阶越高；final=制胜一击必出当前最高品阶 */
function rollDrop(id, g, final){
  if(!final && Math.random()>=TOOL_DROP[toolEq(g)]) return null;
  const set=COLSET[g]||COLSET.mine, maxT=1+Math.min(2,levelIdx(id));
  if(final){ const pool=set.filter(x=>x.t===maxT); return pool[R(0,pool.length-1)]; }
  const pool=set.filter(x=>x.t<=maxT), w=pool.map(x=>x.t===maxT?1:x.t===maxT-1?3:6);
  let tot=w.reduce((x,y)=>x+y,0), x=Math.random()*tot, pick=pool[0];
  for(let i=0;i<pool.length;i++){ x-=w[i]; if(x<=0){ pick=pool[i]; break; } } return pick;
}
/* 得到道具：记进图鉴（永久），并立刻加强本次游戏的状态 */
/* 重复的收藏自动换成金币（按品阶 2 / 5 / 10）；集齐一整套奖励 30 金币（每套一次，记在 mine.setdone） */
const DUP_COINS=[0,2,5,10], SET_BONUS=30;
function setDone(o,key){ const bag=key==='fish'?o.fish.album:o.mine.found; return COLSET[key].every(x=>bag[x.id]>0); }
function setBonus(key){ const o=lsGet(), bag=key==='fish'?o.fish.album:o.mine.found;
  if(!COLSET[key].every(x=>bag[x.id]>0)) return 0;
  o.mine.setdone=o.mine.setdone||{}; if(o.mine.setdone[key]) return 0;
  o.mine.setdone[key]=1; o.mine.coins=(o.mine.coins||0)+SET_BONUS; lsSet(o); return SET_BONUS; }
function applyDrop(item){ const o=lsGet(), bag=item.id.charAt(0)==='s'?(o.fish.album=o.fish.album||{}):(o.mine.found=o.mine.found||{});
  const isNew=!bag[item.id]; bag[item.id]=(bag[item.id]||0)+1; lsSet(o);
  item.dup=isNew?0:DUP_COINS[item.t]; if(item.dup) addCoins(item.dup);
  if(isNew){ const key=Object.keys(COLSET).find(k=>COLSET[k].some(x=>x.id===item.id)); item.setBonus=key?setBonus(key):0; } else item.setBonus=0;
  const k=item.k||(item.id.charAt(0)==='g'?'g':'f');
  if(k==='g'){ const was=RUN.crit; RUN.crit=Math.min(CRIT_MAX, RUN.crit+GEM_CRIT*item.t);
    item.gainTxt=RUN.crit>was ? '暴击率 +'+(RUN.crit-was)+'%' : '暴击率已满（'+CRIT_MAX+'%）'; }
  else { RUN.def+=item.t; item.gainTxt='防御 +'+item.t; }
  return isNew; }
function dropText(item){ return (item.gainTxt||'')+(item.dup?'，已经有了 · 换成金币 +'+item.dup:'')+(item.setBonus?'，🎉 集齐这一套！奖励金币 +'+item.setBonus:''); }
/* 属性增长的动画：状态牌闪光 + 大图标弹出 + 火花四溅 + 飘字 + 数字跳动。
   三种属性各有一种颜色：攻击（橙红）、暴击率（紫）、防御（蓝） */
const STAT_FX={atk:{ico:'攻',color:'#ff6a2a'},crit:{ico:'暴',color:'#c22bd8'},def:{ico:'防',color:'#1f7fd8'},heal:{ico:'❤',color:'#ff4d6d'}};
function statGainFx(kind, txt, numEl){
  const p=$('pstat'), st=STAT_FX[kind]||STAT_FX.crit; if(!p) return;
  p.style.setProperty('--gc', st.color);
  p.classList.remove('gain'); void p.offsetWidth; p.classList.add('gain');
  setTimeout(()=>p.classList.remove('gain'),1000);
  const big=document.createElement('span'); big.className='gico'; big.textContent=st.ico; p.appendChild(big);
  setTimeout(()=>big.remove(),900);
  const tag=document.createElement('span'); tag.className='sgain'; tag.innerHTML='<i>'+st.ico+'</i>'+txt; p.appendChild(tag);
  setTimeout(()=>tag.remove(),1500);
  for(let i=0;i<10;i++){ const ang=(i*36+Math.random()*24)*Math.PI/180, d=30+Math.random()*30;
    const sp=document.createElement('span'); sp.className='spk';
    sp.style.setProperty('--dx',(Math.cos(ang)*d).toFixed(1)+'px'); sp.style.setProperty('--dy',(Math.sin(ang)*d-14).toFixed(1)+'px');
    sp.style.animationDelay=(Math.random()*100).toFixed(0)+'ms'; p.appendChild(sp); setTimeout(()=>sp.remove(),1000); }
  if(numEl){ numEl.classList.remove('bump'); void numEl.offsetWidth; numEl.classList.add('bump'); }
  beep(880,.08,'triangle',.06); setTimeout(()=>beep(1320,.1,'triangle',.06),90); setTimeout(()=>beep(1760,.12,'triangle',.05),180);
}
/* 得到道具时播放属性增长动画 */
function dropFloat(item){ const k=item.k==='g'?'crit':'def'; statGainFx(k, item.gainTxt||'', k==='crit'?$('pcrit'):$('pdef')); }
function lootChips(counts, svgOf, nameOf){ return Object.keys(counts).map(id=>'<span class="li">'+svgOf(id)+nameOf(id)+' ×'+counts[id]+'</span>').join(''); }

/* ================= 战斗：每种玩法共用 ================= */
const B={phase:'idle'};
function battleSetup(id, view, fbEl){
  battleStop();
  if(RUN.hp<=0) runReset();   /* 上一次生命用完了又直接进来：按新的一次游戏算 */
  const L=LEVELS[id], idx=levelIdx(id), emax=enemyMax(id);
  /* 敌人出手间隔：前三关用关卡自己的 pb（百以内 8 秒、整数 6 秒、小数 7 秒，没写的 6 秒）；
     第 4、5 关题目更难、小玩家来不及，统一放宽到 8 秒（2026-12-08 家长反馈） */
  const period = idx>=3 ? 8 : (L.pb || 6);
  Object.assign(B,{id:id, view:view, fb:fbEl, phase:'play', emax:emax, ehp:emax, hits:0,
    period:period, base:1+(idx>=2?1:0)+(L.pack==='dec'?1:0), last:Date.now(), timer:null,
    boss:idx===4, charge:false, chargeHits:0, chargeStart:0, chargeDur:0, attackN:0, bossBonus:0});
  const old=$('battle'); if(old) old.remove();
  const el=document.createElement('div'); el.className='battle'+(idx===4?' boss':''); el.id='battle';
  el.innerHTML='<div class="bfoe"><div class="bfoeico" id="bfoeIco">'+foeImg(id)+'</div><div class="bfoeinfo">'
    +'<div class="bname">'+(idx===4?'<i class="btag">👑 Boss</i>':'')+L.foe.n+'<span class="bhpnum" id="bhpnum"></span></div>'
    +'<div class="bhp"><i id="bhpbar"></i></div><div class="bgauge"><i id="bgbar"></i></div>'
    +'<div class="bhint" id="bhint">在它出手前答对，就不会挨打</div></div></div>';
  view.insertBefore(el, view.querySelector('.dots'));
  view.querySelector('.dots').style.display='none';
  /* 玩家状态牌：矿洞里放在小矿工旁边；其他玩法没有角色，放在题目牌上方 */
  const ops=$('pstat'); if(ops) ops.remove();
  const ps=document.createElement('div'); ps.id='pstat'; ps.className='pstat '+(L.game==='mine'?'inmine':'strip');
  ps.innerHTML='<div class="pt">🧒 我</div><div class="phearts" id="phearts"></div><div class="pstat2"><span class="ps"><i class="si atk"></i>攻击 <b>1</b></span><span class="ps"><i class="si crit"></i>暴击率 <b id="pcrit"></b></span><span class="ps"><i class="si def"></i>防御 <b id="pdef"></b></span></div>';
  if(L.game==='mine') $('mine').appendChild(ps);
  else if(L.game==='fish') view.insertBefore(ps, $('pond'));
  else view.insertBefore(ps, view.querySelector('.dhead'));
  battleHUD(); B.timer=setInterval(battleTick,100);
}
function battleStop(){ if(B.timer){ clearInterval(B.timer); B.timer=null; } }
function battleHUD(){
  $('bhpnum').textContent=B.ehp+' / '+B.emax; $('bhpbar').style.width=(100*B.ehp/B.emax)+'%';
  $('phearts').innerHTML=Array.from({length:RUN.maxhp/2},(_,i)=>{ const v=RUN.hp-2*i; return '<span class="ht'+(v>=2?'':v===1?' half':' lost')+'">❤</span>'; }).join('');
  $('pcrit').textContent=RUN.crit+'%'; $('pdef').textContent=RUN.def;
}
function battleTick(){
  if(B.phase!=='play') return;
  if(B.charge){ const c=Math.min(1,(Date.now()-B.chargeStart)/B.chargeDur); $('bgbar').style.width=(c*100)+'%'; $('bgbar').className='charge'; if(c>=1) bossHeavy(); return; }
  const g=Math.max(0,Math.min(1,(Date.now()-B.last)/(B.period*1000)));
  $('bgbar').style.width=(g*100)+'%'; $('bgbar').className=g>=.75?'warn':'';
  if(g>=1){ if(B.boss&&B.attackN%2===1) bossCharge(); else enemyAttack(); }
}
/* 玩家答对：打敌人，倒计时重新开始。返回 {win 敌人被打倒, crit 这一击暴击, dmg 伤害} */
function battleHit(){
  if(B.phase!=='play') return {win:false, crit:false, dmg:0};
  const crit=Math.random()*100<RUN.crit, dmg=Math.min(crit?CRIT_DMG:1, B.ehp);
  B.ehp-=dmg; B.last=Date.now(); $('bgbar').style.width='0%'; $('bgbar').className='';
  /* Boss 蓄力期间连对 2 题 = 打断：Boss 愣住 2 秒 */
  if(B.charge){ B.chargeHits++; if(B.chargeHits>=2){ B.charge=false; B.last=Date.now()+2000; const ic=$('bfoeIco'); ic.classList.remove('charging');
    $('bhint').textContent='✅ 打断成功！'+LEVELS[B.id].foe.n+' 愣住了'; beep(1500,.12,'triangle',.07); setTimeout(()=>beep(1900,.1,'triangle',.06),90);
    setTimeout(()=>{ if(!B.charge&&B.phase==='play'&&$('bhint')) $('bhint').textContent='在它出手前答对，就不会挨打'; },2200); } }
  if(B.boss&&B.ehp<=0){ B.bossBonus=30; addCoins(30); }
  if(B.fb){ const t=B.fb.querySelector('.tip.bad'); if(t) t.remove(); }
  const ico=$('bfoeIco'); ico.classList.remove('hurt'); void ico.offsetWidth; ico.classList.add('hurt');
  ico.insertAdjacentHTML('beforeend','<span class="fdmg'+(crit?' crit':'')+'">'+(crit?'暴击 ':'')+'-'+dmg+'</span>');
  if(crit){ ico.insertAdjacentHTML('beforeend','<span class="cburst">💥</span>'); beep(1300,.12,'square',.07); }
  setTimeout(()=>{ ico.querySelectorAll('.fdmg,.cburst').forEach(f=>f.remove()); },560);
  battleHUD();
  if(B.ehp<=0){ B.phase='win'; battleStop(); return {win:true, crit:crit, dmg:dmg}; }
  return {win:false, crit:crit, dmg:dmg};
}
/* 答错：敌人被激怒，倒计时前进 20%（最多到 95%，不会立刻出手） */
function battleEnrage(){
  if(B.phase!=='play') return;
  if(B.charge){ B.chargeStart-=.2*B.chargeDur; }
  const g=Math.max(0,Math.min(1,(Date.now()-B.last)/(B.period*1000)));
  B.last=Date.now()-Math.min(.95,g+.2)*B.period*1000;
  const ico=$('bfoeIco'); ico.classList.remove('angry'); void ico.offsetWidth; ico.classList.add('angry');
}
/* Boss 蓄力：紫红色倒计时条走满就放大招（掉 2 倍多的心）；期间连对 2 题可打断 */
function bossCharge(){
  B.charge=true; B.chargeHits=0; B.chargeDur=B.period*1000; B.chargeStart=Date.now(); B.last=Date.now();
  $('bfoeIco').classList.add('charging'); $('bhint').textContent='⚠ 蓄力中！连对 2 题就能打断它';
  beep(220,.5,'sawtooth',.05); setTimeout(()=>beep(330,.5,'sawtooth',.05),260);
}
function bossHeavy(){
  B.charge=false; B.last=Date.now(); const ic=$('bfoeIco'); ic.classList.remove('charging');
  const dmg=Math.max(3,(B.base+1)*2-Math.floor(RUN.def/2));
  RUN.hp=Math.max(0,RUN.hp-dmg); B.hits++;
  ic.classList.remove('atk'); void ic.offsetWidth; ic.classList.add('atk');
  B.view.classList.remove('shake'); void B.view.offsetWidth; B.view.classList.add('shake');
  beep(90,.4,'sawtooth',.1); setTimeout(()=>beep(60,.3,'square',.08),120);
  battleHUD();
  if(RUN.hp<=0){ B.phase='lose'; battleStop(); RUN.pack=null; B.onLose(); return; }
  if(B.fb) B.fb.innerHTML='<div class="tip bad">'+LEVELS[B.id].foe.n+' 放大了招！你掉了 <b>'+fmtHp(dmg)+'</b> 颗心（剩余 '+fmtHp(RUN.hp)+' 颗）。它蓄力的时候连对 2 题，就能打断它。</div>';
}
function enemyAttack(){
  B.attackN++; B.last=Date.now();
  const dmg=enemyDmg(B.base, RUN.def);
  RUN.hp=Math.max(0,RUN.hp-dmg); B.hits++;
  const ico=$('bfoeIco'); ico.classList.remove('atk'); void ico.offsetWidth; ico.classList.add('atk');
  B.view.classList.remove('shake'); void B.view.offsetWidth; B.view.classList.add('shake');
  beep(110,.22,'sawtooth',.09); setTimeout(()=>beep(80,.18,'square',.06),90);
  battleHUD();
  if(RUN.hp<=0){ B.phase='lose'; battleStop(); RUN.pack=null; B.onLose(); return; }
  if(B.fb) B.fb.innerHTML='<div class="tip bad">'+LEVELS[B.id].foe.n+' 出手了！你掉了 <b>'+fmtHp(dmg)+'</b> 颗心（剩余 '+fmtHp(RUN.hp)+' 颗）。在它出手前答对，就不会挨打。</div>';
}
function loseOverlay(ov, id, againFn, drops){
  const p=packOf(id), act=settleActions(id, againFn);
  ov.style.display='flex';
  ov.innerHTML=foePortrait(id,'up')+'<h3>被 '+LEVELS[id].foe.n+' 打败了</h3><div class="losehp">❤ 0 / '+fmtHp(RUN.maxhp)+'</div>'
   +'<p>生命用完了。再试一次时，生命、暴击率和防御都会恢复到初始值。</p>'
   +(drops?'<div class="lootlist">'+drops+'</div>':'')
   +'<p class="small">小提示：在敌人出手前答对就不会挨打；宝石让这一次的暴击率变高，化石让这一次的防御变高；金币可以去工具商店买更好的工具。</p>'
   +'<div class="btns"><button class="btn main" data-act="again">再试一次</button><button class="btn soft" data-act="launch">回关卡列表</button><button class="btn soft" data-act="home">回乐园</button></div>';
  act.bind(ov); beep(160,.4,'sawtooth',.06);
}

/* ================= 玩法一：挖宝矿洞 ================= */
const M={id:'m1',layer:0,q:null,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''};
/* 五个场景各自的装饰元素（用 JS 生成，配合 CSS 动画动起来） */
function sceneDeco(scene){
  let h='';
  if(scene==='dirt'){ // 泥土洞：洞顶滴水、地上水洼、墙上草根
    h+='<div class="deco drip d1"></div><div class="deco drip d2"></div><div class="deco drip d3"></div>';
    h+='<div class="deco splat s1"></div><div class="deco splat s2"></div>';
    h+='<div class="deco root r1"></div><div class="deco root r2"></div><div class="deco root r3"></div>';
    h+='<div class="deco worm"></div>';
  } else if(scene==='rock'){ // 岩石洞：顶上落小碎石、石缝冒灰
    for(let i=0;i<8;i++) h+='<div class="deco pebble p'+i+'"></div>';
    h+='<div class="deco dust du1"></div><div class="deco dust du2"></div><div class="deco dust du3"></div>';
    h+='<div class="deco crack c1"></div><div class="deco crack c2"></div>';
  } else if(scene==='crystal'){ // 水晶洞：晶体反光、光点往上飘
    for(let i=0;i<10;i++) h+='<div class="deco spark sp'+i+'"></div>';
    h+='<div class="deco shard sh1"></div><div class="deco shard sh2"></div><div class="deco shard sh3"></div>';
    h+='<div class="deco glow gl1"></div><div class="deco glow gl2"></div>';
  } else if(scene==='turq'){ // 绿松洞：萤火虫绕圈、洞口垂藤
    for(let i=0;i<7;i++) h+='<div class="deco fly f'+i+'"></div>';
    h+='<div class="deco vine v1"></div><div class="deco vine v2"></div><div class="deco vine v3"></div>';
    h+='<div class="deco dew dw1"></div><div class="deco dew dw2"></div>';
  } else { // 宝藏洞：金币闪光、宝箱光柱
    for(let i=0;i<9;i++) h+='<div class="deco shine s'+i+'"></div>';
    h+='<div class="deco beam b1"></div><div class="deco beam b2"></div>';
    h+='<div class="deco coin cn1"></div><div class="deco coin cn2"></div><div class="deco coin cn3"></div>';
  }
  return '<div class="decoWrap" aria-hidden="true">'+h+'</div>';
}
/* 五个场景各自的“布景”：不同关卡的洞壁、岩柱、晶体、藤蔓、宝箱都不一样 */
function sceneScenery(scene){
  let h='';
  if(scene==='dirt'){
    h+='<svg class="sc sd1" viewBox="0 0 200 80" preserveAspectRatio="none"><path d="M0 0h200v24q-28 20-58 4t-64 8T0 30z" fill="rgba(74,44,18,.6)"/><path d="M26 34q-6 30 4 44M88 30q8 22 2 50M150 32q-8 24 0 46" stroke="rgba(110,74,40,.8)" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
    h+='<svg class="sc sd2" viewBox="0 0 150 90" preserveAspectRatio="none"><path d="M0 90V52q26-16 48-2t42-4q32-14 60 6v38z" fill="rgba(88,56,26,.55)"/><circle cx="26" cy="70" r="8" fill="rgba(0,0,0,.22)"/><circle cx="104" cy="76" r="10" fill="rgba(0,0,0,.18)"/><circle cx="72" cy="60" r="5" fill="rgba(255,255,255,.12)"/></svg>';
  } else if(scene==='rock'){
    h+='<svg class="sc sr1" viewBox="0 0 120 170" preserveAspectRatio="none"><path d="M0 170V64l26-36 30 20 26-26 38 30v118z" fill="rgba(46,52,60,.6)"/><path d="M30 40l22 44M84 26l14 62" stroke="rgba(255,255,255,.14)" stroke-width="3"/></svg>';
    h+='<svg class="sc sr2" viewBox="0 0 110 130" preserveAspectRatio="none"><path d="M110 130V48L84 16 52 42 22 20 0 52v78z" fill="rgba(52,58,68,.55)"/></svg>';
    h+='<svg class="sc sr3" viewBox="0 0 260 60" preserveAspectRatio="none"><path d="M0 0h260v18q-34 18-70 2t-74 8T0 24z" fill="rgba(40,46,54,.55)"/></svg>';
  } else if(scene==='crystal'){
    h+='<svg class="sc sy1" viewBox="0 0 130 130" preserveAspectRatio="none"><path d="M14 130 30 44l18 86z" fill="rgba(176,146,255,.55)" stroke="rgba(255,255,255,.4)" stroke-width="2"/><path d="M44 130 64 22l22 108z" fill="rgba(198,170,255,.62)" stroke="rgba(255,255,255,.45)" stroke-width="2"/><path d="M80 130 98 58l18 72z" fill="rgba(160,196,255,.5)" stroke="rgba(255,255,255,.35)" stroke-width="2"/></svg>';
    h+='<svg class="sc sy2" viewBox="0 0 110 100" preserveAspectRatio="none"><path d="M6 100 22 34l16 66z" fill="rgba(190,160,255,.5)" stroke="rgba(255,255,255,.35)" stroke-width="2"/><path d="M40 100 60 10l22 90z" fill="rgba(214,186,255,.6)" stroke="rgba(255,255,255,.4)" stroke-width="2"/></svg>';
    h+='<svg class="sc sy3" viewBox="0 0 240 50" preserveAspectRatio="none"><path d="M0 0h240v12q-30 16-64 2t-70 6T0 18z" fill="rgba(90,74,140,.55)"/></svg>';
  } else if(scene==='turq'){
    h+='<svg class="sc st1" viewBox="0 0 360 90" preserveAspectRatio="none"><path d="M0 0h360v16q-42 30-84 4t-92 10-92-8-92 8V0z" fill="rgba(18,66,54,.62)"/><path d="M40 28q-4 40 8 56M120 26q6 36-4 58M210 30q-6 34 6 52M300 26q6 38-4 56" stroke="rgba(46,140,104,.75)" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
    h+='<svg class="sc st2" viewBox="0 0 150 90" preserveAspectRatio="none"><ellipse cx="62" cy="74" rx="62" ry="36" fill="rgba(38,104,78,.6)"/><ellipse cx="44" cy="60" rx="22" ry="11" fill="rgba(126,206,132,.42)"/><ellipse cx="96" cy="66" rx="16" ry="8" fill="rgba(126,206,132,.32)"/></svg>';
  } else {
    h+='<svg class="sc sb1" viewBox="0 0 130 100" preserveAspectRatio="none"><rect x="8" y="38" width="114" height="56" rx="8" fill="rgba(122,82,42,.85)" stroke="rgba(60,38,16,.8)" stroke-width="3"/><path d="M8 48q57-42 114 0z" fill="rgba(152,104,52,.92)" stroke="rgba(60,38,16,.8)" stroke-width="3"/><rect x="8" y="58" width="114" height="9" fill="rgba(255,208,86,.8)"/><rect x="56" y="60" width="18" height="20" rx="3" fill="#ffd23d" stroke="#a97a10" stroke-width="2"/></svg>';
    h+='<svg class="sc sb2" viewBox="0 0 120 70" preserveAspectRatio="none"><ellipse cx="26" cy="56" rx="17" ry="9" fill="#e8b73a"/><ellipse cx="52" cy="62" rx="20" ry="10" fill="#f0c64e"/><ellipse cx="80" cy="54" rx="16" ry="9" fill="#d8a52f"/><ellipse cx="96" cy="64" rx="14" ry="8" fill="#f0c64e"/></svg>';
    h+='<svg class="sc sb3" viewBox="0 0 240 46" preserveAspectRatio="none"><path d="M0 0h240v10q-32 16-68 2t-70 6T0 16z" fill="rgba(96,40,70,.55)"/></svg>';
  }
  return '<div class="scWrap" aria-hidden="true">'+h+'</div>';
}
/* 矿洞里的木头支架、吊灯、梯子 */
function mineShell(){
  return '<div class="mshell" aria-hidden="true"><div class="mvign"></div>'
   +'<div class="mframe"><div class="brace l"></div><div class="brace r"></div><div class="post l"></div><div class="post r"></div><div class="beam"></div></div>'
   +'<div class="ladder"></div><div class="lantern"></div><div class="mledge"></div></div>';
}
function startMine(id){
  Object.assign(M,{id:id,layer:0,q:null,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  const mineEl=$('mine');
  mineEl.dataset.scene=L.scene||'dirt';
  $('mbg').style.background='linear-gradient(180deg,'+L.bg[0]+','+L.bg[1]+')';
  $('rock').style.background=L.rock;
  mineEl.classList.remove('digdown','quake');
  mineEl.querySelectorAll('.decoWrap,.scWrap,.mshell,.rchunk,.impact,.chip').forEach(x=>x.remove());
  mineEl.insertAdjacentHTML('afterbegin', sceneScenery(L.scene||'dirt')+sceneDeco(L.scene||'dirt')+mineShell());
  $('lvname').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('toolbadge').innerHTML=toolSVG('mine',toolEq('mine'));
  $('over').style.display='none';
  show('mine'); battleSetup(id, VIEW.mine, $('fb')); mineHUD(); nextMineQ();
  $('fb').innerHTML='<div class="tip">点下面的正确得数：挖开这一层，敌人掉血，你得到金币。</div>';
}
function nextMineQ(){
  const due=dueWrong(M, M.layer); let q;
  if(due){ q=due.q; M.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[M.id].gen)); tries++; }while(q.c===M.prevC && tries<12); }
  M.retest=!!due;
  M.prevC=q.c; M.q=q;
  $('eq').innerHTML=q.c+'<small>= ?</small>';
  const rock=$('rock'); rock.classList.remove('break','hit','enter'); rock.style.opacity=1;
  if(M.layer>0){ void rock.offsetWidth; rock.classList.add('enter'); }
  $('mine').classList.remove('digdown');
  const opts=optsFor(q);
  $('answers').innerHTML=opts.map(v=>'<button class="ans" data-v="'+v+'">'+optLabel(q,v)+'</button>').join('');
  $('answers').querySelectorAll('.ans').forEach(b=>{ b.onclick=()=>mineAnswer(Number(b.dataset.v), b); });
}
function mineHUD(){
  $('depthn').textContent='⬇ '+(M.layer*2)+'m';
  $('depthNow').textContent=(M.layer*2)+'m';
  $('coinn').textContent='🪙 '+M.coins;
  $('pgtxt').textContent='已挖 '+M.layer+' 层 · 第 '+(M.layer+1)+' 题';
  comboHTML($('combo'), M.combo);
}
function mineAnswer(v, btn){
  if(M.busy||B.phase!=='play') return;
  if(v===M.q.f){ btn.classList.add('good'); mineDig(); }
  else{
    btn.classList.add('bad'); M.wrong++; M.combo=0; queueWrong(M,M.q,M.layer); mineHUD(); battleEnrage();
    beep(200,.14,'sawtooth',.05);
    const rock=$('rock'); rock.classList.add('hit'); setTimeout(()=>rock.classList.remove('hit'),320);
    $('fb').innerHTML='<div class="tip">挖不动！<b>'+M.q.c+' = '+optLabel(M.q,M.q.f)+'</b>，不是 '+optLabel(M.q,v)+'。<span class="fam">'+(M.q.fam||'')+'</span>　敌人被激怒了，先换一题——这道题过几题还会再考你一次。</div>';
    M.busy=true; setTimeout(()=>{ M.busy=false; if(B.phase==='play') nextMineQ(); },650);
  }
}
function mineDig(){
  M.busy=true; M.combo++; if(M.combo>M.maxCombo) M.maxCombo=M.combo;
  const r=battleHit(), win=r.win;
  beep(520,.07,'square',.05);
  const miner=$('miner'); miner.classList.remove('swing'); void miner.offsetWidth; miner.classList.add('swing');
  setTimeout(()=>miner.classList.remove('swing'),640);
  const rock=$('rock');
  /* 镐头落到石头左肩（约 0.2s）：石头裂开、碎石飞溅、矿洞震一下 */
  setTimeout(()=>{ if(!rock.parentNode) return; rock.classList.add('hit'); mineImpact(rock,false); },200);
  /* 石头碎成一块块掉下去（约 0.44s），镜头跟着往下沉 */
  setTimeout(()=>{ if(!rock.parentNode) return; rock.classList.remove('hit'); rock.classList.add('break'); rockShatter(rock);
    const mn=$('mine'); mn.classList.remove('digdown'); void mn.offsetWidth; mn.classList.add('digdown');
    beep(180,.12,'sawtooth',.04); },440);
  setTimeout(()=>{
    const coins=gainCoins('mine',M.combo); M.coins+=coins; const healed=comboHeal(M.combo);
    const item=rollDrop(M.id,'mine',win);
    let dropMsg='';
    if(item){ const isNew=applyDrop(item); M.counts[item.id]=(M.counts[item.id]||0)+1; if(isNew) M.newFound.push(item); dropMsg='，挖到 <b>'+item.n+'</b>（'+dropText(item)+'）'; }
    beep(900+Math.min(8,M.combo)*48,.1,'triangle',.06);
    if(item){ $('mine').insertAdjacentHTML('beforeend','<div class="lootpop">'+colImg(item.id)+'<div class="ln">'+item.n+'</div></div>');
      setTimeout(()=>{ const lp=$('mine').querySelector('.lootpop'); if(lp) lp.remove(); },820); }
    M.layer++; mineHUD(); battleHUD(); if(item) dropFloat(item);
    $('fb').innerHTML='<div class="tip back">✔ '+M.q.c+' = <b>'+optLabel(M.q,M.q.f)+'</b>　敌人 −<b>'+r.dmg+'</b> 血'+(r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+coins+'</b>'+dropMsg+bonusTxt(M,healed)+'。</div>';
    setTimeout(()=>{ if(win) mineSettle(); else { M.busy=false; if(B.phase==='play') nextMineQ(); } },720);
  },560);
}
/* 镐头砸在石头左肩：冲击圈 + 碎石；light=true 是待机时的小动静 */
function mineImpact(rock, light){
  const mine=$('mine'); if(!mine||!rock) return;
  const mr=mine.getBoundingClientRect(), rr=rock.getBoundingClientRect();
  const x=rr.left-mr.left+rr.width*0.25, y=rr.top-mr.top+rr.height*0.08;
  const tc=TOOL_COL[Math.min(3,toolEq('mine'))];
  const n=light?4:13;
  if(!light){ const imp=document.createElement('div'); imp.className='impact'; imp.style.left=x+'px'; imp.style.top=y+'px'; mine.appendChild(imp);
    setTimeout(()=>imp.remove(),520);
    mine.classList.remove('quake'); void mine.offsetWidth; mine.classList.add('quake'); setTimeout(()=>mine.classList.remove('quake'),320); }
  for(let i=0;i<n;i++){ const s=document.createElement('div'); s.className='chip'; s.style.background=i%3?tc:'#fff6c8';
    s.style.left=x+'px'; s.style.top=y+'px'; mine.appendChild(s);
    const a=light?rnd(-2.4,-.9):rnd(-2.9,1.3), sp=light?rnd(14,40):rnd(40,130);
    s.animate([{transform:'translate(0,0) rotate(0) scale(1)',opacity:1},
      {transform:'translate('+Math.cos(a)*sp+'px,'+Math.sin(a)*sp+'px) rotate('+(i%2?160:-160)+'deg) scale(.5)',opacity:0}],
      {duration:light?380:rnd(420,640),easing:'cubic-bezier(.2,.7,.4,1)'});
    setTimeout(()=>s.remove(),700); }
}
/* 石头碎成 8 块，各自翻着掉下去 */
function rockShatter(rock){
  const mine=$('mine'); if(!mine||!rock) return;
  const mr=mine.getBoundingClientRect(), rr=rock.getBoundingClientRect(), bg=rock.style.background;
  for(let i=0;i<8;i++){ const c=document.createElement('div'); c.className='rchunk';
    const w=rnd(22,46), h=rnd(16,30);
    c.style.cssText='background:'+bg+';width:'+w+'px;height:'+h+'px;left:'+Math.round(rr.left-mr.left+rnd(4,rr.width-w-4))+'px;top:'+Math.round(rr.top-mr.top+rnd(6,rr.height-h-4))+'px';
    mine.appendChild(c);
    c.animate([{transform:'translate(0,0) rotate(0)',opacity:1},
      {transform:'translate('+rnd(-70,70)+'px,'+rnd(60,160)+'px) rotate('+rnd(-150,150)+'deg)',opacity:0}],
      {duration:rnd(480,720),easing:'cubic-bezier(.4,.1,.7,1)'});
    setTimeout(()=>c.remove(),760); }
}
function mineSettle(){
  const st=starsFor(M.wrong+B.hits), rec=saveResult(M.id, st, M.coins), L=LEVELS[M.id];
  const act=settleActions(M.id, ()=>startMine(M.id));
  const ov=$('over'); ov.style.display='flex';
  ov.innerHTML=foePortrait(M.id,'down')+'<h3>打倒了 '+L.foe.n+'！</h3>'
   +'<div class="stars3">'+[1,2,3].map(i=>'<span class="st'+(i<=st?'':' off')+'">★</span>').join('')+'</div>'
   +'<div class="sc2">'+(M.layer*2)+'m<small>挖掘深度　🪙 '+M.coins+'　最高连击 '+M.maxCombo+'</small></div>'
   +(rec?'<div class="newrec">🎉 新纪录</div>':'')
   +'<div class="lootlist">'+(Object.keys(M.counts).length?lootChips(M.counts,colImg,id=>ALLCOL.find(x=>x.id===id).n):'<span class="li">这一趟全是金币</span>')+'</div>'
   +(M.newFound.length?'<p>🎉 新收藏：'+M.newFound.map(x=>x.n).join('、')+'</p>':'')
   +'<p>'+statLine()+'</p><p>'+((M.wrong+B.hits)===0?'一次都没答错、一下都没挨打！':'答错 '+M.wrong+' 次，挨打 '+B.hits+' 下')+'　点「下一关」会带着这些状态走；点「再玩一次」则恢复初始值。</p>'+act.html;
  act.bind(ov); beep(1100,.3,'triangle',.07);
}

/* ================= 玩法二：泡泡捕鱼 ================= */
const F={id:'f1',q:null,caught:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},fishLog:{},newFound:[],busy:false,prevC:''};
const FISH_TOPS=[84,150,214,272];
/* 五个池塘场景：荷叶塘、芦苇塘、珊瑚湾、夜光塘、深海，各自有静态布景 + 动效 */
function pondScene(scene){
  let h='';
  if(scene==='lotus'){
    h+='<svg class="ps pl1" viewBox="0 0 120 60"><defs><radialGradient id="lpg" cx=".38" cy=".3" r=".88"><stop offset="0" stop-color="#68d296"/><stop offset=".68" stop-color="#34a970"/><stop offset="1" stop-color="#1f7f56"/></radialGradient></defs><ellipse cx="60" cy="34" rx="56" ry="23" fill="url(#lpg)" stroke="#1c7149" stroke-width="1.4"/><g stroke="#1c7448" stroke-width="1.5" opacity=".4"><path d="M60 34L16 24M60 34L28 50M60 34L92 50M60 34L104 24M60 34L60 57"/></g><path d="M60 34L86 12M60 34L34 12" stroke="#0f5c3a" stroke-width="2.4" opacity=".35"/></svg>';
    h+='<svg class="ps pl2" viewBox="0 0 120 60"><defs><radialGradient id="lpg2" cx=".42" cy=".3" r=".9"><stop offset="0" stop-color="#7adca3"/><stop offset=".7" stop-color="#3fb37a"/><stop offset="1" stop-color="#248a5e"/></radialGradient></defs><ellipse cx="60" cy="32" rx="48" ry="19" fill="url(#lpg2)" stroke="#1f7a52" stroke-width="1.3"/><g stroke="#1f7a52" stroke-width="1.4" opacity=".38"><path d="M60 32L22 24M60 32L34 46M60 32L88 46M60 32L98 24M60 32L60 13"/></g></svg>';
    h+='<svg class="ps pl3" viewBox="0 0 80 92"><path d="M40 90V56" stroke="#2f9f6a" stroke-width="5" stroke-linecap="round"/><path d="M40 86q-14-2-18-12q10-2 18 6M40 86q14-2 18-12q-10-2-18 6" fill="#39a86e"/><g fill="#ffb7d2" stroke="#ef86ad" stroke-width="1.2"><ellipse cx="40" cy="30" rx="11" ry="20"/><ellipse cx="24" cy="38" rx="11" ry="18" transform="rotate(-34 24 38)"/><ellipse cx="56" cy="38" rx="11" ry="18" transform="rotate(34 56 38)"/></g><g fill="#ff8dbb"><ellipse cx="40" cy="40" rx="9" ry="15"/><ellipse cx="29" cy="45" rx="8" ry="13" transform="rotate(-30 29 45)"/><ellipse cx="51" cy="45" rx="8" ry="13" transform="rotate(30 51 45)"/></g><ellipse cx="40" cy="45" rx="7.5" ry="7.5" fill="#ffe08a" stroke="#e8b83a" stroke-width="1"/></svg>';
    h+='<div class="pdragon"></div><div class="pdragon d2"></div>';
  } else if(scene==='reed'){
    h+='<svg class="ps pr1" viewBox="0 0 70 200"><g stroke="#3f9f5f" stroke-width="6" fill="none" stroke-linecap="round"><path d="M18 200q-6-70 4-120"/><path d="M38 200q10-80 0-150"/><path d="M56 200q-4-60 6-100"/></g><g fill="#b98a4a"><ellipse cx="24" cy="72" rx="7" ry="18" transform="rotate(8 24 72)"/><ellipse cx="38" cy="44" rx="7" ry="18"/><ellipse cx="62" cy="92" rx="6" ry="16" transform="rotate(-6 62 92)"/></g></svg>';
    h+='<svg class="ps pr2" viewBox="0 0 70 200"><g stroke="#4bb06b" stroke-width="6" fill="none" stroke-linecap="round"><path d="M20 200q-8-60 2-110"/><path d="M44 200q8-70 0-140"/></g><g fill="#c49a55"><ellipse cx="22" cy="82" rx="7" ry="17"/><ellipse cx="44" cy="56" rx="7" ry="17"/></g></svg>';
    h+='<div class="pfog"></div>';
  } else if(scene==='coral'){
    h+='<svg class="ps pc1" viewBox="0 0 140 120"><path d="M20 120q-4-40 10-56q2 22 12 30q-8-40 6-60q14 22 12 50q6-26 20-30q6 22-2 44q12-18 26-16q-2 30-20 38z" fill="#ff7fa8" stroke="#e05a86" stroke-width="3"/></svg>';
    h+='<svg class="ps pc2" viewBox="0 0 130 110"><path d="M14 110q2-34 16-46q0 20 10 26q-4-34 12-46q10 20 8 44q8-16 18-16q2 26-10 38z" fill="#ffb347" stroke="#e08b22" stroke-width="3"/></svg>';
    h+='<svg class="ps pc3" viewBox="0 0 70 50"><path d="M34 2l8 16 18 2-13 12 4 18-17-9-17 9 4-18L8 20l18-2z" fill="#ffd166" stroke="#e0a72a" stroke-width="2"/></svg>';
    h+='<div class="pfish pfish1"></div><div class="pfish pfish2"></div>';
  } else if(scene==='night'){
    for(let i=0;i<9;i++) h+='<div class="pstar ps'+i+'"></div>';
    h+='<svg class="ps pn1" viewBox="0 0 80 120"><defs><radialGradient id="jly" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="rgba(225,245,255,.85)"/><stop offset=".7" stop-color="rgba(160,205,255,.5)"/><stop offset="1" stop-color="rgba(120,175,240,.35)"/></radialGradient></defs><path d="M40 8q26 0 26 30q0 10-6 16H20q-6-6-6-16Q14 8 40 8z" fill="url(#jly)" stroke="rgba(225,245,255,.8)" stroke-width="2"/><path d="M26 56q-6 22 2 40M36 56q-4 26 0 46M46 56q6 24-2 42M56 56q8 20 2 36" stroke="rgba(200,230,255,.55)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
    h+='<div class="pmoon"></div>';
  } else {
    h+='<svg class="ps pdp1" viewBox="0 0 260 90"><path d="M10 60q60-44 130-24q40 12 66-10l30 22q-26 26-56 8q-46-26-104 6z" fill="rgba(30,70,120,.5)"/></svg>';
    h+='<svg class="ps pdp2" viewBox="0 0 120 180"><g stroke="#1f8a6a" stroke-width="7" fill="none" stroke-linecap="round"><path d="M30 180q-10-70 6-120"/><path d="M58 180q12-80 2-140"/><path d="M86 180q-6-60 6-100"/></g></svg>';
    h+='<div class="pray"></div>';
  }
  return '<div class="pondScene" aria-hidden="true">'+h+'</div>';
}
function startFish(id){
  Object.assign(F,{id:id,q:null,caught:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},fishLog:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  $('fishLv').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('fishOver').style.display='none';
  const pd=$('pond'); pd.dataset.scene=L.scene||'lotus';
  pd.querySelectorAll('.pondScene,.bub,.weed').forEach(x=>x.remove());
  pd.insertAdjacentHTML('afterbegin', pondScene(L.scene||'lotus'));
  for(let i=0;i<9;i++){ const b=document.createElement('div'); b.className='bub'; const sz=6+Math.random()*16;
    b.style.cssText='left:'+(5+Math.random()*90)+'%;bottom:30px;width:'+sz+'px;height:'+sz+'px;animation-duration:'+(5+Math.random()*6).toFixed(1)+'s;animation-delay:'+(-Math.random()*8).toFixed(1)+'s;'; pd.appendChild(b); }
  const w1=document.createElement('div'); w1.className='weed'; w1.style.left='6px'; w1.innerHTML='<svg width="60" height="120" viewBox="0 0 60 120"><path d="M10 120q-12-30 2-60q10 20 4 60zM30 120q-6-50 8-100q14 30 2 100zM50 120q14-40 0-70q-10 24-6 70z" fill="#2f9f6a" opacity=".85"/></svg>'; pd.appendChild(w1);
  const w2=document.createElement('div'); w2.className='weed'; w2.style.right='6px'; w2.style.animationDelay='-2s';
  w2.innerHTML='<svg width="50" height="96" viewBox="0 0 60 120"><path d="M10 120q-12-30 2-60q10 20 4 60zM32 120q-6-50 8-100q14 30 2 100z" fill="#3fb67e" opacity=".85"/></svg>'; pd.appendChild(w2);
  show('fish'); battleSetup(id, VIEW.fish, $('fishFb')); fishHUD(); nextFishQ();
  $('fishFb').innerHTML='<div class="tip">鱼身上写着数字。算一算，点出写着<em class="hl">正确得数</em>的那条鱼：敌人掉血，你得到金币。</div>';
}
function fishHUD(){
  $('fishNet').textContent='🐟 '+F.caught;
  $('fishCoins').textContent='🪙 '+F.coins;
  $('fishPgtxt').textContent='已捕 '+F.caught+' 条 · 第 '+(F.caught+1)+' 题';
  comboHTML($('fishCombo'), F.combo);
}
function spawnFish(top, dir, v, dur, delay){
  const el=document.createElement('div'); el.className='fish '+dir;
  const pw=$('pond').clientWidth;
  el.style.top=(top-35)+'px'; el.style.setProperty('--dur',(dur||6+Math.random()*4).toFixed(1)+'s'); el.style.setProperty('--dl',(delay||0)+'s');
  el.style.setProperty('--pw',(pw+150)+'px'); el.style.setProperty('--bd',(-Math.random()*1.7).toFixed(2)+'s');
  el.style.left = dir==='R' ? '-130px' : (pw+14)+'px';
  el.dataset.v=v; el.dataset.top=top; el.dataset.dir=dir;
  el.innerHTML='<div class="fwrap">'+pondFish(R(0,FISH.length-1))+'<div class="fnum">'+optLabel(F.q,v)+'</div></div>';
  el.onclick=()=>fishTap(el, Number(el.dataset.v));
  $('lanes').appendChild(el); return el;
}
function nextFishQ(){
  const due=dueWrong(F, F.right); let q;
  if(due){ q=due.q; F.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[F.id].gen)); tries++; }while(q.c===F.prevC && tries<12); }
  F.retest=!!due;
  F.prevC=q.c; F.q=q;
  $('qsign').innerHTML=q.c+'<small>= ?</small>';
  $('lanes').innerHTML='';
  const lanes=shuf([0,1,2,3]);
  optsFor(q).forEach((v,i)=>{ spawnFish(FISH_TOPS[lanes[i]], Math.random()<.5?'R':'L', v, 6+Math.random()*4, -Math.random()*8); });
}
function fishTap(el, v){
  if(F.busy||B.phase!=='play'||!el.parentNode) return;
  if(v===F.q.f){ fishCatch(el); return; }
  F.wrong++; F.combo=0; queueWrong(F,F.q,F.right); fishHUD(); battleEnrage(); beep(200,.14,'sawtooth',.05);
  el.onclick=null;
  const dir0=el.dataset.dir, pos0=freezeFish(el);
  el.querySelector('.fwrap').classList.add('panic'); pondBubbles(pos0.cx,pos0.cy,5);
  el.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+((dir0==='R'?1:-1)*200)+'px,'+rnd(-30,30)+'px) scale(.85)',opacity:0}],
    {duration:420,easing:'cubic-bezier(.3,.6,.5,1)',fill:'forwards'});
  $('fishFb').innerHTML='<div class="tip">游走了！<b>'+F.q.c+' = '+optLabel(F.q,F.q.f)+'</b>，不是 '+optLabel(F.q,v)+'。<span class="fam">'+(F.q.fam||'')+'</span>　敌人被激怒了，题没变，快再找一找；这道题待会儿还会再考你一次。</div>';
  const top=Number(el.dataset.top), dir=dir0;
  setTimeout(()=>el.remove(),440);
  setTimeout(()=>{ if(B.phase==='play' && F.q && $('lanes').parentNode){
    const used=Array.from($('lanes').children).map(x=>Number(x.dataset.v));
    const cand=optsFor(F.q).filter(x=>x!==F.q.f && used.indexOf(x)<0);
    spawnFish(top, dir, cand.length?cand[0]:F.q.f+3, 7, 0); } },650);
}
function fishCatch(el){
  F.busy=true; F.combo++; if(F.combo>F.maxCombo) F.maxCombo=F.combo;
  const r=battleHit(), win=r.win;
  el.onclick=null;
  const dir=el.dataset.dir, pos=freezeFish(el);
  el.style.zIndex=6;
  /* 1) 鱼线从鱼竿尖甩到鱼嘴 */
  const tip=rodTip(), mouth={x:pos.cx+(dir==='R'?1:-1)*pos.w*0.36, y:pos.cy};
  const line=hookLine(mouth, tip);
  const wr=el.querySelector('.fwrap'), fi=$('fisher');
  /* 2) 钩住：鱼拼命甩，水面炸开水花 */
  setTimeout(()=>{ line.taut(); wr.classList.add('hooked'); pondSplash(pos.cx,pos.cy); beep(620,.08,'sine',.05); },140);
  /* 3) 收线：钓鱼人往后一仰，鱼被拽向鱼竿，鱼线跟着鱼走 */
  const tx=tip.x+12, ty=tip.y+36;
  setTimeout(()=>{ if(fi){ fi.classList.remove('pull'); void fi.offsetWidth; fi.classList.add('pull'); }
    wr.classList.remove('hooked'); wr.classList.add('panic');
    el.animate([{transform:'translate(0,0)'},{transform:'translate('+(tx-pos.cx)+'px,'+(ty-pos.cy)+'px)'}],
      {duration:460,easing:'cubic-bezier(.5,.05,.8,.5)',fill:'forwards'});
    const t0=Date.now(), fv=setInterval(()=>{ const pr=$('pond').getBoundingClientRect(), rr=el.getBoundingClientRect();
      line.to(rr.left-pr.left+rr.width/2+(dir==='R'?1:-1)*rr.width*0.36, rr.top-pr.top+rr.height/2);
      if(Date.now()-t0>470) clearInterval(fv); },40);
  },360);
  /* 制胜一击必出稀有鱼 */
  let sp; if(win){ const rare=FISH.filter(x=>x.t===3); sp=rare[R(0,rare.length-1)]; } else{ const tot=FISH_W.reduce((a,b)=>a+b,0); let x=Math.random()*tot; sp=FISH[0]; for(let i=0;i<FISH.length;i++){ x-=FISH_W[i]; if(x<=0){ sp=FISH[i]; break; } } }
  const coins=gainCoins('fish',F.combo); F.coins+=coins; const healed=comboHeal(F.combo);
  const item=rollDrop(F.id,'fish',win);
  let dropMsg='';
  if(item){ const isNew=applyDrop(item); F.counts[item.id]=(F.counts[item.id]||0)+1; if(isNew) F.newFound.push(item);
    dropMsg='，捞到 <b>'+item.n+'</b>（'+dropText(item)+'）';
    el.insertAdjacentHTML('afterend','<div class="lootpop pondloot">'+colImg(item.id)+'<div class="ln">'+item.n+'</div></div>');
    setTimeout(()=>{ const lp=$('lanes').querySelector('.pondloot'); if(lp) lp.remove(); },820); }
  const o=lsGet(); o.fish.album[sp.id]=(o.fish.album[sp.id]||0)+1; lsSet(o); const sbon=setBonus('fish'); if(sbon) dropMsg+='，🎉 集齐鱼类图鉴！奖励金币 +'+sbon;
  if(o.fish.album[sp.id]===1) F.newFound.push({n:sp.n});
  F.fishLog[sp.id]=(F.fishLog[sp.id]||0)+1;
  F.caught++; fishHUD(); battleHUD(); if(item) dropFloat(item);
  beep(900+Math.min(8,F.combo)*48,.12,'triangle',.06);
  $('fishFb').innerHTML='<div class="tip back">✔ '+F.q.c+' = <b>'+optLabel(F.q,F.q.f)+'</b>　捕到 <b>'+sp.n+'</b>，敌人 −<b>'+r.dmg+'</b> 血'+(r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+coins+'</b>'+dropMsg+bonusTxt(F,healed)+'。</div>';
  /* 4) 鱼被提出水面：放大闪一下，鱼竿旁弹出「捕到 xx」 */
  setTimeout(()=>{ wr.classList.remove('panic');
    el.animate([{transform:'translate('+(tx-pos.cx)+'px,'+(ty-pos.cy)+'px) scale(1)',opacity:1},
      {transform:'translate('+(tx-pos.cx)+'px,'+(ty-pos.cy-14)+'px) scale(1.35)',opacity:0}],
      {duration:230,easing:'ease-out',fill:'forwards'});
    line.svg.remove();
    const tag=document.createElement('div'); tag.className='catchtag'; tag.style.left=(tx+66)+'px'; tag.style.top=(ty-44)+'px';
    tag.textContent='🐟 捕到 '+sp.n; $('pond').appendChild(tag);
    setTimeout(()=>tag.remove(),1000); setTimeout(()=>el.remove(),250);
    beep(1250,.1,'triangle',.06);
  },840);
  setTimeout(()=>{ if(win) fishSettle(); else { F.busy=false; if(B.phase==='play') nextFishQ(); } },1020);
}
/* 把游动中的鱼定在当前位置（游动是 transform 动画，换动画前先定住，否则会跳回起点） */
function freezeFish(el){
  const pr=$('pond').getBoundingClientRect(), r=el.getBoundingClientRect();
  el.style.animation='none'; el.style.marginLeft='0'; el.style.left=(r.left-pr.left)+'px'; el.style.top=(r.top-pr.top)+'px';
  return {cx:r.left-pr.left+r.width/2, cy:r.top-pr.top+r.height/2, w:r.width, h:r.height};
}
/* 鱼竿尖在池塘里的位置（按钓鱼人立绘算，换图后不用手调坐标） */
function rodTip(){ const pr=$('pond').getBoundingClientRect(), fr=$('fisher').getBoundingClientRect();
  return {x:fr.right-pr.left-8, y:fr.top-pr.top+8}; }
/* SVG 命名空间只是标识符，不会联网 */
const SVGNS='http://www.w3.org/2000/svg';
/* 鱼线：先从竿尖「甩」到鱼嘴（130ms 画出来），再变成绷紧的虚线 */
function hookLine(mouth, tip){
  const svg=document.createElementNS(SVGNS,'svg'); svg.setAttribute('class','fline');
  const ln=document.createElementNS(SVGNS,'line');
  ln.setAttribute('x1',tip.x); ln.setAttribute('y1',tip.y); ln.setAttribute('x2',mouth.x); ln.setAttribute('y2',mouth.y);
  svg.appendChild(ln); $('pond').appendChild(svg);
  const len=Math.hypot(mouth.x-tip.x,mouth.y-tip.y); ln.style.strokeDasharray=len+' '+len; ln.style.strokeDashoffset=len;
  const an=ln.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:130,easing:'ease-out',fill:'forwards'});
  return { svg:svg,
    taut(){ an.cancel(); ln.style.strokeDashoffset='0'; ln.style.strokeDasharray='5 3'; },
    to(x,y){ ln.setAttribute('x2',x); ln.setAttribute('y2',y); } };
}
/* 水花：一圈椭圆涟漪 + 10 滴水往上溅再落下 */
function pondSplash(cx,cy){
  const pd=$('pond');
  const ring=document.createElement('div'); ring.className='ring'; ring.style.left=cx+'px'; ring.style.top=cy+'px'; pd.appendChild(ring);
  setTimeout(()=>ring.remove(),650);
  for(let i=0;i<10;i++){ const d=document.createElement('div'); d.className='drop'; d.style.left=cx+'px'; d.style.top=cy+'px'; pd.appendChild(d);
    const dx=rnd(-70,70), up=rnd(30,84);
    d.animate([{transform:'translate(0,0) scale(.6)',opacity:1},
      {transform:'translate('+(dx*.6)+'px,'+(-up)+'px) scale(1)',opacity:1,offset:.45},
      {transform:'translate('+dx+'px,'+rnd(20,50)+'px) scale(.5)',opacity:0}],{duration:rnd(420,560),easing:'ease-out'});
    setTimeout(()=>d.remove(),600); }
  pondBubbles(cx,cy,4);
}
function pondBubbles(cx,cy,n){
  const pd=$('pond');
  for(let i=0;i<n;i++){ const b=document.createElement('div'); b.className='fbub'; const sz=4+Math.random()*6;
    b.style.cssText='left:'+(cx+rnd(-26,26))+'px;top:'+(cy+rnd(-10,10))+'px;width:'+sz+'px;height:'+sz+'px;'; pd.appendChild(b);
    b.animate([{transform:'translateY(0)',opacity:.9},{transform:'translateY('+rnd(-50,-90)+'px)',opacity:0}],{duration:rnd(400,700),easing:'ease-out'});
    setTimeout(()=>b.remove(),720); }
}
function fishSettle(){
  const st=starsFor(F.wrong+B.hits), rec=saveResult(F.id, st, F.coins), L=LEVELS[F.id];
  const act=settleActions(F.id, ()=>startFish(F.id));
  const ov=$('fishOver'); ov.style.display='flex';
  ov.innerHTML=foePortrait(F.id,'down')+'<h3>赶走了 '+L.foe.n+'！</h3>'
   +'<div class="stars3">'+[1,2,3].map(i=>'<span class="st'+(i<=st?'':' off')+'">★</span>').join('')+'</div>'
   +'<div class="sc2">'+F.caught+' 条鱼<small>　🪙 '+F.coins+'　最高连击 '+F.maxCombo+'</small></div>'
   +(rec?'<div class="newrec">🎉 新纪录</div>':'')
   +'<div class="lootlist">'+Object.keys(F.fishLog).map(id=>{ const c=FISH.find(x=>x.id===id); return '<span class="li"><span class="fmini">'+colImg(id)+'</span>'+c.n+' ×'+F.fishLog[id]+'</span>'; }).join('')+'</div>'
   +(Object.keys(F.counts).length?'<div class="lootlist">'+lootChips(F.counts,colImg,id=>ALLCOL.find(x=>x.id===id).n)+'</div>':'')
   +(F.newFound.length?'<p>🎉 新收录：'+F.newFound.map(x=>x.n).join('、')+'</p>':'')
   +'<p>'+statLine()+'</p><p>'+((F.wrong+B.hits)===0?'一次都没点错、一下都没挨打！':'点错 '+F.wrong+' 次，挨打 '+B.hits+' 下')+'　点「下一关」会带着这些状态走；点「再玩一次」则恢复初始值。</p>'+act.html;
  act.bind(ov); beep(1100,.3,'triangle',.07);
}

/* ================= 点选类玩法公用 ================= */
/* 答对一次：打敌人、加金币、掉落、记数（三种点选玩法共用） */
function hitPacket(st, toolKey){
  const r=battleHit();
  st.right++; st.combo++; if(st.combo>st.maxCombo) st.maxCombo=st.combo;
  const coins=gainCoins(toolKey,st.combo); st.coins+=coins; const healed=comboHeal(st.combo);
  const item=rollDrop(st.id,toolKey,r.win); let msg='';
  if(item){ const isNew=applyDrop(item); st.counts[item.id]=(st.counts[item.id]||0)+1; if(isNew) st.newFound.push(item);
    msg='，得到 <b>'+item.n+'</b>（'+dropText(item)+'）'; }
  return {r:r, coins:coins, item:item, msg:msg, healed:healed};
}
/* 答错一次：连击清零、敌人激怒、提示写进下方提示条 */
function modeWrong(st, fb, txt){
  st.wrong++; st.combo=0; queueWrong(st,st.q,st.right); battleEnrage(); beep(200,.14,'sawtooth',.05);
  fb.innerHTML=txt;
}
/* 三种点选玩法共用的胜利弹层 */
function modeSettle(cfg){
  const st=cfg.st, id=st.id, L=LEVELS[id], stars=starsFor(st.wrong+B.hits), rec=saveResult(id, stars, st.coins);
  const act=settleActions(id, cfg.again), ov=cfg.ov;
  ov.style.display='flex';
  ov.innerHTML=foePortrait(id,'down')+'<h3>'+cfg.title+L.foe.n+'！</h3>'
   +'<div class="stars3">'+[1,2,3].map(i=>'<span class="st'+(i<=stars?'':' off')+'">★</span>').join('')+'</div>'
   +'<div class="sc2">'+cfg.big+'<small>　🪙 '+st.coins+'　最高连击 '+st.maxCombo+'</small></div>'
   +(rec?'<div class="newrec">🎉 新纪录</div>':'')
   +'<div class="lootlist">'+(Object.keys(st.counts).length?lootChips(st.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'<span class="li">这一趟全是金币</span>')+'</div>'
   +(st.newFound.length?'<p>🎉 新收藏：'+st.newFound.map(x=>x.n).join('、')+'</p>':'')
   +'<p>'+statLine()+'</p><p>'+((st.wrong+B.hits)===0?cfg.perfect:cfg.imperfect)+'　点「下一关」会带着这些状态走；点「再玩一次」则恢复初始值。</p>'+act.html;
  act.bind(ov); beep(1100,.3,'triangle',.07);
}

/* ================= 玩法三：打地鼠（百以内加减法） ================= */
const MOLE={id:'p1',q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''};
/* 从洞里钻出来的是这一关的敌人（豆包生图立绘，和战斗条里的是同一个），数字牌挡在它身前 */
function moleImg(){ return '<img class="moleimg" src="data:image/png;base64,'+FOE_IMG[MOLE.id]+'" alt="'+LEVELS[MOLE.id].foe.n+'">'; }
function flowerSVG(c){
  return '<svg viewBox="0 0 40 64"><path d="M20 62V36" stroke="#3f9f5f" stroke-width="3.4" stroke-linecap="round"/>'
   +'<path d="M20 50q-9-3-12-10q9 0 12 7z" fill="#4fae5b"/>'
   +'<g fill="'+c+'"><circle cx="20" cy="18" r="8"/><circle cx="10" cy="25" r="7"/><circle cx="30" cy="25" r="7"/>'
   +'<circle cx="14" cy="34" r="6"/><circle cx="26" cy="34" r="6"/></g>'
   +'<circle cx="20" cy="27" r="6" fill="#ffd23d" stroke="#e8a52a" stroke-width="1.4"/></svg>';
}
function butterflySVG(c){
  return '<svg viewBox="0 0 44 34"><g fill="'+c+'" stroke="rgba(0,0,0,.18)" stroke-width="1.2">'
   +'<ellipse cx="14" cy="13" rx="12" ry="10" transform="rotate(-16 14 13)"/>'
   +'<ellipse cx="30" cy="13" rx="12" ry="10" transform="rotate(16 30 13)"/>'
   +'<ellipse cx="16" cy="25" rx="9" ry="7" transform="rotate(-10 16 25)"/>'
   +'<ellipse cx="28" cy="25" rx="9" ry="7" transform="rotate(10 28 25)"/></g>'
   +'<ellipse cx="22" cy="19" rx="3" ry="9" fill="#5a4a3a"/><path d="M22 11q-4-6-7-8M22 11q4-6 7-8" stroke="#5a4a3a" stroke-width="1.6" fill="none"/></svg>';
}
/* 打地鼠五关的地面场景：草地、沙丘、黄昏、菜园、月夜（每关换，两套小装饰各来一处） */
function moleDecor(scene, alt){
  let h='';
  if(scene==='sand'){
    h+='<svg class="mdune" viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 60V34q40-18 80 0t60-4 60 10v20z" fill="rgba(226,190,120,.75)"/></svg>';
    h+='<i class="mpeb p1"></i><i class="mpeb p2"></i>'+(alt?'<i class="mpeb p3"></i>':'');
  } else if(scene==='dusk'){
    h+='<div class="msun"></div><div class="mcloud c1"></div><div class="mcloud c2"></div>';
    h+='<svg class="mdune top" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M0 0h200v16q-44 16-88 0T0 18z" fill="rgba(120,80,120,.35)"/></svg>';
  } else if(scene==='garden'){
    h+='<div class="mfence">'+Array.from({length:3},()=>'<i></i>').join('')+'</div>';
    h+='<div class="mcarrot"><span></span></div>'+(alt?'<div class="mcarrot r"><span></span></div>':'');
    h+='<div class="mbfl g">'+butterflySVG('#ffe08a')+'</div>';
  } else if(scene==='moon'){
    h+='<div class="mmoon2"></div>';
    for(let i=0;i<3;i++) h+='<i class="mstar s'+(i+1)+'"></i>';
    h+='<div class="mfire"></div>';
  } else {
    h+='<div class="mflw f1">'+flowerSVG('#ff9ec4')+'</div>';
    h+='<div class="mflw f2">'+flowerSVG('#ffd166')+'</div>';
    h+='<div class="mbfl">'+butterflySVG('#ffd0e0')+'</div>';
  }
  return h;
}
function startMole(id){
  Object.assign(MOLE,{id:id,q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  $('moleLv').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('moleOver').style.display='none';
  const field=$('moleField');
  field.dataset.scene=L.scene||'meadow';
  field.innerHTML=Array.from({length:4},(_,i)=>'<div class="mhole">'+moleDecor(L.scene||'meadow', i%2===1)
    +'<div class="mole">'+moleImg()+'<span class="msign"></span></div><div class="mmound"></div><div class="mrim"></div></div>').join('')
    +'<div class="hammerkid" id="hammerKid"><img src="data:image/png;base64,__HAMMER__" alt="小锤手"></div>';
  field.onclick=e=>{ const m=e.target.closest('.mole'); if(!m||!m.classList.contains('up')||m.classList.contains('miss')) return; moleHit(m, Number(m.dataset.v)); };
  show('mole'); battleSetup(id, VIEW.mole, $('moleFb')); moleHUD(); nextMoleQ();
  $('moleFb').innerHTML='<div class="tip">捣蛋鬼举着数字牌从洞里钻出来了！先算出得数，再点举着<em class="hl">正确得数</em>的那只，用小锤敲它。</div>';
}
function moleHUD(){
  $('moleHits').textContent='🔨 '+MOLE.right;
  $('moleCoins').textContent='🪙 '+MOLE.coins;
  $('molePgtxt').textContent='敲中 '+MOLE.right+' 只 · 第 '+(MOLE.right+1)+' 题';
  comboHTML($('moleCombo'), MOLE.combo);
}
function nextMoleQ(){
  const due=dueWrong(MOLE, MOLE.right); let q;
  if(due){ q=due.q; MOLE.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[MOLE.id].gen)); tries++; }while(q.c===MOLE.prevC && tries<12); }
  MOLE.retest=!!due;
  MOLE.prevC=q.c; MOLE.q=q;
  $('moleQ').innerHTML=q.c+'<small>= ?</small>';
  const moles=[...document.querySelectorAll('#moleField .mole')];
  moles.forEach(m=>{ m.className='mole'; m.onclick=null; m.dataset.v=''; });
  shuf(optsFor(q)).forEach((v,i)=>{ const m=moles[i]; if(!m) return;
    const label=optLabel(q,v), sign=m.querySelector('.msign');
    m.dataset.v=v; sign.textContent=label; sign.className='msign'+(label.length>3?' long':'');
    setTimeout(()=>{ if(m.parentNode) m.classList.add('up'); }, 70*i+40); });
}
function moleHit(m, v){
  if(MOLE.busy||B.phase!=='play') return;
  if(v===MOLE.q.f){
    MOLE.busy=true;
    const kid=$('hammerKid'); if(kid){ kid.classList.remove('swing'); void kid.offsetWidth; kid.classList.add('swing'); }
    m.insertAdjacentHTML('beforeend','<div class="hammer"><svg viewBox="0 0 64 64"><rect x="28" y="22" width="8" height="38" rx="4" fill="#8a5a33"/><rect x="9" y="6" width="46" height="20" rx="7" fill="#c3cad3" stroke="#7a838f" stroke-width="2"/><rect x="12" y="9" width="16" height="5" rx="2.5" fill="#eef2f7"/></svg></div>');
    /* 锤子抡到头顶才砸下去：0.46s 的挥锤动画，约 0.28s 命中 */
    setTimeout(()=>{
      if(!m.parentNode) return;
      m.insertAdjacentHTML('beforeend','<span class="bash"><svg viewBox="0 0 60 60"><g stroke="#fff7bf" stroke-width="6" stroke-linecap="round"><path d="M30 2v12M30 46v12M2 30h12M46 30h12M8 8l9 9M43 43l9 9M52 8l-9 9M17 43l-9 9"/></g><circle cx="30" cy="30" r="9" fill="#fff" opacity=".95"/></svg></span>');
      m.classList.add('bonk');
      if(m.parentElement){ m.parentElement.classList.add('hitcell');
        setTimeout(()=>{ if(m.parentElement) m.parentElement.classList.remove('hitcell'); },300); }
    },280);
    setTimeout(()=>m.classList.remove('up'),310);
    beep(520,.07,'square',.05);
    const p=hitPacket(MOLE,'mole');
    setTimeout(()=>m.classList.remove('up'),150);
    setTimeout(()=>{
      moleHUD(); battleHUD(); if(p.item) dropFloat(p.item);
      if(p.item){ m.insertAdjacentHTML('beforeend','<div class="lootpop mloot">'+colImg(p.item.id)+'<div class="ln">'+p.item.n+'</div></div>');
        setTimeout(()=>{ const lp=m.querySelector('.mloot'); if(lp) lp.remove(); },820); }
      beep(900+Math.min(8,MOLE.combo)*48,.1,'triangle',.06);
      $('moleFb').innerHTML='<div class="tip back">✔ '+MOLE.q.c+' = <b>'+optLabel(MOLE.q,MOLE.q.f)+'</b>　敌人 −<b>'+p.r.dmg+'</b> 血'+(p.r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+p.coins+'</b>'+p.msg+bonusTxt(MOLE,p.healed)+'。</div>';
      setTimeout(()=>{
        if(p.r.win){ B.phase='win'; battleStop();
          modeSettle({st:MOLE,ov:$('moleOver'),title:'敲跑了 ',again:()=>startMole(MOLE.id),big:MOLE.right+' 个捣蛋鬼',perfect:'一个没漏、一下都没挨打！',imperfect:'敲空 '+MOLE.wrong+' 次，挨打 '+B.hits+' 下'}); }
        else { MOLE.busy=false; if(B.phase==='play') nextMoleQ(); }
      },720);
    },430);
  } else {
    m.classList.remove('up'); m.classList.add('miss');
    modeWrong(MOLE,$('moleFb'),'<div class="tip">敲空了！<b>'+MOLE.q.c+' = '+optLabel(MOLE.q,MOLE.q.f)+'</b>，不是 '+optLabel(MOLE.q,v)+'。<span class="fam">'+(MOLE.q.fam||'')+'</span>　敌人被激怒了，题没变，快算一算。</div>');
    setTimeout(()=>{ if(m.parentNode) m.classList.remove('miss'); },420);
  }
}

/* ================= 玩法四：保龄球（整数口算） ================= */
const BOWL={id:'i1',q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''};
/* 球瓶和球都画成带高光、带阴影的立体感 SVG，比纯色块精致 */
function pinSVG(){
  const d="M32 4C25 4 21 9 21 15c0 7 5 10 6 18 1 8-3 12-7 22-5 12-7 27-5 42 2 15 7 23 10 33 1.5 6 1 10 2 12h10c1-2 .5-6 2-12 3-10 8-18 10-33 2-15 0-30-5-42-4-10-8-14-7-22 1-8 6-11 6-18 0-6-4-11-11-11z";
  return '<svg viewBox="0 0 64 152" class="pinsvg">'
   +'<defs><linearGradient id="pinG" x1="0" y1="0" x2="1" y2="0">'
   +'<stop offset="0" stop-color="#a9b8cb"/><stop offset=".16" stop-color="#e4ebf4"/>'
   +'<stop offset=".38" stop-color="#ffffff"/><stop offset=".68" stop-color="#f3f7fc"/>'
   +'<stop offset="1" stop-color="#9dadc2"/></linearGradient>'
   +'<path id="pinP" d="'+d+'"/><clipPath id="pinC"><use href="#pinP"/></clipPath></defs>'
   +'<use href="#pinP" fill="url(#pinG)" stroke="#8b9db4" stroke-width="1.8"/>'
   +'<g clip-path="url(#pinC)" fill="#e0402f"><rect x="0" y="19.5" width="64" height="6"/><rect x="0" y="27.5" width="64" height="5"/></g>'
   +'<g clip-path="url(#pinC)"><path d="M27 38q4-2 6-12" stroke="#ffffff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/><path d="M19.5 58q-4 18-1 34" stroke="#ffffff" stroke-width="4.5" fill="none" opacity=".5" stroke-linecap="round"/></g>'
   +'<ellipse cx="32" cy="147" rx="20" ry="4.5" fill="rgba(70,40,10,.22)"/></svg>';
}
function ballSVG(){
  return '<svg viewBox="0 0 64 64" class="ballsvg"><defs>'
   +'<radialGradient id="ballG" cx=".34" cy=".3" r=".78">'
   +'<stop offset="0" stop-color="#a9deff"/><stop offset=".45" stop-color="#3f86d8"/><stop offset="1" stop-color="#173f79"/></radialGradient></defs>'
   +'<circle cx="32" cy="32" r="29" fill="url(#ballG)" stroke="#12335f" stroke-width="2"/>'
   +'<circle cx="23" cy="20" r="4.4" fill="#0e2a4f"/><circle cx="32" cy="18" r="4.4" fill="#0e2a4f"/><circle cx="27.5" cy="28" r="4.4" fill="#0e2a4f"/>'
   +'<path d="M14 30q6-14 22-18" stroke="#dff4ff" stroke-width="3.4" fill="none" opacity=".75" stroke-linecap="round"/></svg>';
}
function startBowl(id){
  Object.assign(BOWL,{id:id,q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  $('bowlLv').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('bowlOver').style.display='none';
  $('bowlLane').innerHTML=''
   +'<div class="gutter gl"></div><div class="gutter gr"></div>'
   +'<div class="laneshine"></div>'
   +'<div class="blanes">'+Array.from({length:4},()=>'<div class="blane"><button class="pin">'+pinSVG()+'<span class="pnum"></span></button></div>').join('')+'</div>'
   +'<div class="deckdots">'+Array.from({length:7},()=>'<b></b>').join('')+'</div>'
   +'<div class="ball">'+ballSVG()+'</div>';
  show('bowl'); battleSetup(id, VIEW.bowl, $('bowlFb')); bowlHUD(); nextBowlQ();
  $('bowlFb').innerHTML='<div class="tip">球瓶上写着数字，算出得数，点写着<em class="hl">正确得数</em>的那个球瓶，把球滚过去。</div>';
}
function bowlHUD(){
  $('bowlStrike').textContent='🎳 '+BOWL.right;
  $('bowlCoins').textContent='🪙 '+BOWL.coins;
  $('bowlPgtxt').textContent='击倒 '+BOWL.right+' 个 · 第 '+(BOWL.right+1)+' 题';
  comboHTML($('bowlCombo'), BOWL.combo);
}
function nextBowlQ(){
  const due=dueWrong(BOWL, BOWL.right); let q;
  if(due){ q=due.q; BOWL.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[BOWL.id].gen)); tries++; }while(q.c===BOWL.prevC && tries<12); }
  BOWL.retest=!!due;
  BOWL.prevC=q.c; BOWL.q=q;
  $('bowlQ').innerHTML=q.c+'<small>= ?</small>';
  const ball=$('bowlLane').querySelector('.ball');
  if(ball){ ball.classList.remove('roll','ingutter','parked'); }
  const pins=[...document.querySelectorAll('#bowlLane .pin')];
  pins.forEach((p,i)=>{ p.className='pin'; p.style.animationDelay=(i*.37)+'s'; p.onclick=null; });
  shuf(optsFor(q)).forEach((v,i)=>{ const p=pins[i]; if(!p) return;
    p.dataset.v=v; const lbl=optLabel(q,v), pn=p.querySelector('.pnum'); pn.textContent=lbl; pn.className='pnum'+(lbl.length>3?' long':'');
    p.onclick=()=>bowlHit(p, Number(p.dataset.v)); });
}
/* 球真的滚：先横移到所选球道，再笔直滚上去，一路旋转、越滚越小；点错就滚进边沟 */
function bowlRoll(pin, dx, dy, gutter, gx){
  const lane=$('bowlLane'), ball=lane.querySelector('.ball'); if(!ball) return;
  ball.style.setProperty('--dx', Math.round(dx)+'px');
  ball.style.setProperty('--dy', Math.round(dy)+'px');
  ball.style.setProperty('--gx', Math.round(gutter?gx:dx)+'px');
  ball.classList.remove('roll','ingutter','parked');
  void ball.offsetWidth;
  ball.classList.add('roll'); if(gutter) ball.classList.add('ingutter');
  setTimeout(()=>ball.classList.add('parked'), gutter?620:660);
}
/* 撞上球瓶那一下的木屑/小星芒 */
function bowlDust(lane, x, y, n){
  const wrap=document.createElement('div'); wrap.className='binpact';
  wrap.style.left=x+'px'; wrap.style.top=y+'px';
  let h=''; for(let i=0;i<n;i++){ h+='<i style="--a:'+Math.round(i*360/n+(i%2?9:0))+'deg;--d:'+(24+(i%4)*11)+'px;--t:'+(.3+(i%3)*.09)+'s"></i>'; }
  wrap.innerHTML=h; lane.appendChild(wrap);
  setTimeout(()=>wrap.remove(),700);
}
function bowlHit(pin, v){
  if(BOWL.busy||B.phase!=='play') return;
  const lane=$('bowlLane'), lr=lane.getBoundingClientRect(), pr=pin.getBoundingClientRect();
  const dx=(pr.left+pr.width/2)-(lr.left+lr.width/2), dy=(pr.top-lr.top+pr.height*0.62)-lr.height*0.97+37;
  if(v===BOWL.q.f){
    BOWL.busy=true; pin.onclick=null;
    bowlRoll(pin, dx, dy, false, dx); beep(300,.12,'triangle',.05);
    setTimeout(()=>{
      pin.classList.add('hit'); beep(680,.1,'square',.06);
      const row=lane.querySelector('.pinrow');
      if(row){ row.classList.add('knock'); setTimeout(()=>row.classList.remove('knock'),640); }
      bowlDust(lane, lr.width/2+dx, lr.height+dy, 9);
    },520);
    const p=hitPacket(BOWL,'bowl');
    setTimeout(()=>{
      bowlHUD(); battleHUD(); if(p.item) dropFloat(p.item);
      if(p.item){ pin.insertAdjacentHTML('beforeend','<div class="lootpop bloot">'+colImg(p.item.id)+'<div class="ln">'+p.item.n+'</div></div>');
        setTimeout(()=>{ const lp=pin.querySelector('.bloot'); if(lp) lp.remove(); },820); }
      $('bowlFb').innerHTML='<div class="tip back">✔ 全中！'+BOWL.q.c+' = <b>'+optLabel(BOWL.q,BOWL.q.f)+'</b>　敌人 −<b>'+p.r.dmg+'</b> 血'+(p.r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+p.coins+'</b>'+p.msg+bonusTxt(BOWL,p.healed)+'。</div>';
      setTimeout(()=>{
        if(p.r.win){ B.phase='win'; battleStop();
          modeSettle({st:BOWL,ov:$('bowlOver'),title:'撞飞了 ',again:()=>startBowl(BOWL.id),big:BOWL.right+' 个球瓶',perfect:'一球没歪、一下都没挨打！',imperfect:'洗沟 '+BOWL.wrong+' 次，挨打 '+B.hits+' 下'}); }
        else { BOWL.busy=false; if(B.phase==='play') nextBowlQ(); }
      },900);
    },980);
  } else {
    const gutter=dx>0?lr.width*0.40:-lr.width*0.40;
    bowlRoll(pin, dx, dy*0.62, true, gutter);
    modeWrong(BOWL,$('bowlFb'),'<div class="tip">球滚进沟里了！<b>'+BOWL.q.c+' = '+optLabel(BOWL.q,BOWL.q.f)+'</b>，不是 '+optLabel(BOWL.q,v)+'。<span class="fam">'+(BOWL.q.fam||'')+'</span>　敌人被激怒了，题没变，再算一次。</div>');
  }
}

/* ================= 玩法五：热气球（小数口算） ================= */
const BAL={id:'d1',q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''};
function balloonSVG(c){ return '<svg viewBox="0 0 64 82"><path d="M32 2q22 0 22 26q0 20-22 32q-22-12-22-32q0-26 22-26z" fill="'+c+'" stroke="rgba(0,0,0,.18)" stroke-width="2"/><path d="M16 22q4-12 14-14q-8 6-10 16q-3-1-4-2z" fill="#fff" opacity=".45"/><path d="M26 60l-4 10h20l-4-10" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/><rect x="24" y="68" width="16" height="12" rx="3" fill="#c9a06a" stroke="#8a6a3a" stroke-width="2"/></svg>'; }
const BAL_COL=['#ff8ab0','#7fc9e8','#ffd23d','#9fd47f','#b99cf5'];
/* 小数五关的天空：清晨 / 午后 / 晚霞 / 星夜 / 彩虹（每关换一套布景） */
const BAL_POS=[{l:4,t:10,w:112},{l:26,t:24,w:100},{l:50,t:8,w:108},{l:73,t:22,w:96}];
function balScene(scene){
  const hill=(a,b)=>'<svg class="bhill" viewBox="0 0 400 90" preserveAspectRatio="none"><path d="M0 90V54q64-30 126-8t104-12 170 14v42z" fill="'+a+'"/><path d="M0 90V70q70-16 140 0t260-6v26z" fill="'+b+'"/></svg>';
  const cloud=(cls)=>'<div class="bcloud '+cls+'"></div>';
  if(scene==='day'){
    return '<div class="bsun"></div>'+cloud('a')+cloud('b')+cloud('c')
      +'<svg class="bbird" viewBox="0 0 40 16"><path d="M2 12q8-8 16 0M22 12q8-8 16 0" stroke="#5b7391" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>'
      +hill('rgba(140,200,120,.55)','rgba(110,180,95,.7)');
  }
  if(scene==='dusk'){
    return '<div class="bsun low"></div>'+cloud('d')+cloud('e')
      +'<svg class="bbird" viewBox="0 0 40 16"><path d="M2 10q8-7 16 0M22 10q8-7 16 0" stroke="#6b4a63" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'
      +hill('rgba(120,80,130,.45)','rgba(80,50,100,.6)');
  }
  if(scene==='night'){
    let stars='';
    for(let i=0;i<10;i++) stars+='<i class="bst" s'+(i+1)+'"></i>';
    return '<div class="bmoon"></div>'+stars+hill('rgba(40,50,95,.75)','rgba(22,28,60,.9)');
  }
  if(scene==='rainbow'){
    return '<svg class="brainbow" viewBox="0 0 200 100"><g fill="none" stroke-width="7" stroke-linecap="round">'
      +'<path d="M18 100a82 82 0 0 1 164 0" stroke="#ff8f8f"/><path d="M26 100a74 74 0 0 1 148 0" stroke="#ffbf72"/>'
      +'<path d="M34 100a66 66 0 0 1 132 0" stroke="#ffe066"/><path d="M42 100a58 58 0 0 1 116 0" stroke="#9ede83"/>'
      +'<path d="M50 100a50 50 0 0 1 100 0" stroke="#86cdf0"/><path d="M58 100a42 42 0 0 1 84 0" stroke="#c0a6f7"/></g></svg>'
      +cloud('f')+cloud('g')+hill('rgba(150,210,130,.5)','rgba(115,190,100,.65)');
  }
  // dawn
  return '<div class="bsun dawn"></div>'+cloud('h')+cloud('i')+hill('rgba(255,190,150,.5)','rgba(240,160,130,.62)');
}

function startBalloon(id){
  Object.assign(BAL,{id:id,q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  $('balLv').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('balOver').style.display='none';
  const scene=L.scene||'dawn', sky=$('balSky'); sky.dataset.scene=scene;
  sky.innerHTML=balScene(scene)+Array.from({length:4},(_,i)=>{ const p=BAL_POS[i];
    return '<div class="bal" style="left:'+p.l+'%;top:'+p.t+'%;width:'+p.w+'px">'+balloonSVG(BAL_COL[i])+'<span class="bnum"></span></div>'; }).join('')
    +'<div class="archer" id="archer"><img src="data:image/png;base64,__ARCHER__" alt="弓箭手"></div>';
  show('balloon'); battleSetup(id, VIEW.balloon, $('balFb')); balHUD(); nextBalQ();
  $('balFb').innerHTML='<div class="tip">篮子上写着数字，算出得数，点写着<em class="hl">正确得数</em>的热气球。</div>';
}
function balHUD(){
  $('balPop').textContent='🎈 '+BAL.right;
  $('balCoins').textContent='🪙 '+BAL.coins;
  $('balPgtxt').textContent='戳破 '+BAL.right+' 只 · 第 '+(BAL.right+1)+' 题';
  comboHTML($('balCombo'), BAL.combo);
}
function nextBalQ(){
  const due=dueWrong(BAL, BAL.right); let q;
  if(due){ q=due.q; BAL.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[BAL.id].gen)); tries++; }while(q.c===BAL.prevC && tries<12); }
  BAL.retest=!!due;
  BAL.prevC=q.c; BAL.q=q;
  $('balQ').innerHTML=q.c+'<small>= ?</small>';
  const bs=[...document.querySelectorAll('#balSky .bal')];
  bs.forEach(b=>{ b.querySelectorAll('.confetti,.burst').forEach(x=>x.remove());
    b.className='bal'+(b.dataset.reborn?' born':''); b.onclick=null; b.dataset.reborn=''; });
  shuf(optsFor(q)).forEach((v,i)=>{ const b=bs[i]; if(!b) return;
    b.dataset.v=v; b.querySelector('.bnum').textContent=optLabel(q,v);
    b.onclick=()=>balHit(b, Number(b.dataset.v)); });
}
/* 射箭：从弓的位置飞一支箭到目标点，返回飞行时长(ms) */
function balShoot(sky, bx, by){
  const ar=sky.querySelector('.archer'); if(!ar) return 220;
  ar.classList.remove('shoot'); void ar.offsetWidth; ar.classList.add('shoot');
  const sr=sky.getBoundingClientRect(), rr=ar.getBoundingClientRect();
  const sx=rr.left-sr.left+rr.width*0.64, sy=rr.top-sr.top+rr.height*0.44;
  const a=document.createElement('div'); a.className='arrow';
  a.innerHTML='<svg viewBox="0 0 34 6"><path d="M1 3h23" stroke="#8a5a33" stroke-width="2.4" stroke-linecap="round"/><path d="M24 3l9-3v6z" fill="#d7e0ea" stroke="#8a95a3" stroke-width="1"/><path d="M1 3l6-2.6M1 3l6 2.6" stroke="#e8734a" stroke-width="2" stroke-linecap="round"/></svg>';
  a.style.left=sx+'px'; a.style.top=(sy-3)+'px';
  const ang=Math.atan2(by-sy,bx-sx)*180/Math.PI;
  const dist=Math.max(90,Math.hypot(bx-sx,by-sy));
  const dur=Math.min(620,Math.max(280,Math.round(dist*1.05)));
  sky.appendChild(a);
  const an=a.animate([{transform:'translate(0,0) rotate('+ang+'deg)'},
    {transform:'translate('+(bx-sx)+'px,'+(by-sy)+'px) rotate('+ang+'deg)'}],
    {duration:dur,easing:'cubic-bezier(.2,.6,.5,1)'});
  an.onfinish=()=>a.remove();
  return dur;
}
function balHit(b, v){
  if(BAL.busy||B.phase!=='play') return;
  if(v===BAL.q.f){
    BAL.busy=true; b.onclick=null; b.dataset.reborn='1';
    const sky=$('balSky'), sr=sky.getBoundingClientRect(), br=b.getBoundingClientRect();
    const bx=br.left-sr.left+br.width/2, by=br.top-sr.top+br.height*0.42;
    const dur=balShoot(sky, bx, by);
    beep(760,.08,'triangle',.06);
    setTimeout(()=>{
      b.classList.add('pop');
      b.insertAdjacentHTML('beforeend','<span class="burst"></span>');
      for(let i=0;i<12;i++){ const c=document.createElement('span'); c.className='confetti'+(i%3===0?' rnd':'');
        c.style.setProperty('--dx',Math.round(rnd(-52,52))+'px'); c.style.setProperty('--dy',Math.round(rnd(-46,52))+'px');
        c.style.setProperty('--rot',Math.round(rnd(-180,180))+'deg');
        c.style.background=BAL_COL[i%BAL_COL.length]; c.style.animationDelay=(i*14)+'ms'; b.appendChild(c); }
      beep(880,.09,'triangle',.07);
    }, Math.max(90, dur-40));
    const p=hitPacket(BAL,'balloon');
    setTimeout(()=>{
      balHUD(); battleHUD(); if(p.item) dropFloat(p.item);
      if(p.item){ b.insertAdjacentHTML('beforeend','<div class="lootpop baloot">'+colImg(p.item.id)+'<div class="ln">'+p.item.n+'</div></div>');
        setTimeout(()=>{ const lp=b.querySelector('.baloot'); if(lp) lp.remove(); },820); }
      $('balFb').innerHTML='<div class="tip back">✔ '+BAL.q.c+' = <b>'+optLabel(BAL.q,BAL.q.f)+'</b>　敌人 −<b>'+p.r.dmg+'</b> 血'+(p.r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+p.coins+'</b>'+p.msg+bonusTxt(BAL,p.healed)+'。</div>';
      setTimeout(()=>{
        if(p.r.win){ B.phase='win'; battleStop();
          modeSettle({st:BAL,ov:$('balOver'),title:'吹跑了 ',again:()=>startBalloon(BAL.id),big:BAL.right+' 只气球',perfect:'一个没点错、一下都没挨打！',imperfect:'点错 '+BAL.wrong+' 次，挨打 '+B.hits+' 下'}); }
        else { BAL.busy=false; if(B.phase==='play') nextBalQ(); }
      },700);
    },380);
  } else {
    b.classList.add('miss'); b.onclick=null;
    const sky=$('balSky'), sr=sky.getBoundingClientRect(), br=b.getBoundingClientRect();
    balShoot(sky, br.left-sr.left+br.width/2+rnd(-30,30), br.top-sr.top-90);
    modeWrong(BAL,$('balFb'),'<div class="tip">射偏了！<b>'+BAL.q.c+' = '+optLabel(BAL.q,BAL.q.f)+'</b>，不是 '+optLabel(BAL.q,v)+'。<span class="fam">'+(BAL.q.fam||'')+'</span>　敌人被激怒了，题没变，再算一次。</div>');
    setTimeout(()=>{ if(b.parentNode) b.classList.remove('miss'); },420);
  }
}

/* ================= 玩法六：分数轮盘（分数百分数） ================= */
const WH={id:'r1',q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''};
const WH_COL=['#e2574c','#2f8fd6','#efa53c','#7f66dd'];
/* 四张答案牌挂在圆盘上，圆盘一直转；每张牌自己反向转，数字始终正着看 */
function whSlots(){
  return Array.from({length:4},(_,i)=>
    '<div class="whslot" style="transform:rotate('+(i*90)+'deg) translateY(-130px)">'
    +'<div class="whalign" style="transform:rotate('+(-i*90)+'deg)">'
    +'<div class="whcard" data-i="'+i+'" style="--c:'+WH_COL[i]+'"><span class="whlab"></span></div>'
    +'</div></div>').join('');
}
function whSpeed(){
  const rate=Math.min(2.6,1+WH.combo*0.2);
  document.querySelectorAll('#whStage .whring, #whStage .whhubIn, #whStage .whcard').forEach(el=>{
    const as=el.getAnimations?el.getAnimations():[];
    as.forEach(a=>{ try{ a.updatePlaybackRate(rate); }catch(e){} });
  });
}
function whShake(k){ const st=$('whStage'); st.classList.add(k); setTimeout(()=>st.classList.remove(k),320); }
function whRun(p){
  $('whRing').style.animationPlayState=p?'running':'paused';
  document.querySelectorAll('#whStage .whhubIn, #whStage .whcard').forEach(el=>{ el.style.animationPlayState=p?'running':'paused'; });
}
function startWheel(id){
  Object.assign(WH,{id:id,q:null,right:0,wrong:0,combo:0,maxCombo:0,coins:0,counts:{},newFound:[],busy:false,prevC:''});
  const L=LEVELS[id];
  $('whLv').innerHTML=L.name+'<em>'+L.sub+'</em>';
  $('whOver').style.display='none';
  const st=$('whStage'); st.dataset.scene=L.scene||'wood';
  st.innerHTML='<div class="whrays"></div><div class="whring" id="whRing">'
    +'<div class="whorbit"><i class="whfid" style="transform:rotate(0) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(30deg) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(90deg) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(150deg) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(210deg) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(270deg) translateY(-150px)"></i>'
    +'<i class="whfid" style="transform:rotate(330deg) translateY(-150px)"></i></div>'
    +'<div class="whhub" id="whHub"><div class="whhubIn"><span class="whq" id="whTitle"></span></div></div>'
    +whSlots()+'</div>';
  show('wheel'); battleSetup(id, VIEW.wheel, $('whFb')); whHUD(); nextWhQ();
  $('whFb').innerHTML='<div class="tip">轮盘一直在转，算出得数，点中写着<em class="hl">正确得数</em>的那一格。</div>';
}
function whHUD(){
  $('whPop').textContent='🎡 '+WH.right;
  $('whCoins').textContent='🪙 '+WH.coins;
  $('whPgtxt').textContent='转对 '+WH.right+' 次 · 第 '+(WH.right+1)+' 题';
  comboHTML($('whCombo'), WH.combo);
  whSpeed();
}
function nextWhQ(){
  const due=dueWrong(WH, WH.right); let q;
  if(due){ q=due.q; WH.requeue.shift(); } else{ let tries=0; do{ q=genOne(genPick(LEVELS[WH.id].gen)); tries++; }while(q.c===WH.prevC && tries<12); }
  WH.retest=!!due;
  WH.prevC=q.c; WH.q=q;
  $('whTitle').innerHTML=q.c;
  $('whHub').classList.remove('ok');
  const cs=[...document.querySelectorAll('#whStage .whcard')];
  cs.forEach(c=>{ c.classList.remove('hit','bad'); c.onclick=null; });
  shuf(optsFor(q)).forEach((v,i)=>{ const c=cs[i]; if(!c) return;
    c.dataset.v=v; c.querySelector('.whlab').innerHTML=optLabel(q,v);
    c.onclick=()=>whHit(c, Number(c.dataset.v)); });
  whRun(true); whSpeed();
}
function whHit(c, v){
  if(WH.busy||B.phase!=='play') return;
  const st=$('whStage');
  if(v===WH.q.f){
    WH.busy=true; c.onclick=null;
    whRun(false);
    c.classList.add('hit');
    $('whHub').classList.add('ok');
    whShake('shake');
    st.insertAdjacentHTML('beforeend','<div class="whburst"></div>');
    beep(880,.1,'triangle',.07);
    const pk=hitPacket(WH,'wheel');
    setTimeout(()=>{
      whHUD(); battleHUD(); if(pk.item) dropFloat(pk.item);
      if(pk.item){ st.insertAdjacentHTML('beforeend','<div class="lootpop whloot">'+colImg(pk.item.id)+'<div class="ln">'+pk.item.n+'</div></div>');
        setTimeout(()=>{ const lp=st.querySelector('.whloot'); if(lp) lp.remove(); },820); }
      $('whFb').innerHTML='<div class="tip back">✔ '+WH.q.c+' = <b>'+optLabel(WH.q,WH.q.f)+'</b>　轮盘急停，敌人 −<b>'+pk.r.dmg+'</b> 血'+(pk.r.crit?'（💥 暴击！）':'')+'，金币 <b>+'+pk.coins+'</b>'+pk.msg+bonusTxt(WH,pk.healed)+'。</div>';
      setTimeout(()=>{
        const b=st.querySelector('.whburst'); if(b) b.remove();
        if(pk.r.win){ B.phase='win'; battleStop();
          modeSettle({st:WH,ov:$('whOver'),title:'转晕了 ',again:()=>startWheel(WH.id),big:WH.right+' 格答案',perfect:'一格没点错、一下都没挨打！',imperfect:'点错 '+WH.wrong+' 次，挨打 '+B.hits+' 下'}); }
        else { WH.busy=false; if(B.phase==='play') nextWhQ(); }
      },820);
    },430);
  } else {
    c.classList.add('bad'); c.onclick=null;
    whShake('badshake');
    beep(220,.12,'sawtooth',.05);
    modeWrong(WH,$('whFb'),'<div class="tip">点偏了！<b>'+WH.q.c+' = '+optLabel(WH.q,WH.q.f)+'</b>，不是 '+optLabel(WH.q,v)+'。<span class="fam">'+(WH.q.fam||'')+'</span>　轮盘还在转，题没变，再算一次。</div>');
    setTimeout(()=>{ if(c.parentNode){ c.classList.remove('bad'); c.onclick=()=>whHit(c, Number(c.dataset.v)); } },600);
  }
}

/* ================= 收藏 / 商店 ================= */
function renderCol(){
  const o=lsGet(), found=o.mine.found||{}, album=o.fish.album||{};
  $('colCount').textContent='🎁 '+colTotal(o)+' / '+COLMAX;
  const eff=c=>c.k==='g'?'✦ 暴击率 +'+(GEM_CRIT*c.t)+'%':'🛡 防御 +'+c.t;
  const item=(c,k)=>{ return '<div class="colitem'+(k?'':' off')+'">'+colImg(c.id)+'<div class="cn">'+(k?c.n:'???')+'</div><div class="cc">'+(k?'×'+k+' · '+eff(c):'未发现')+'</div></div>'; };
  $('colGrid').innerHTML=GEMS.map(c=>item(c,found[c.id]||0)).join('');
  $('colFos').innerHTML=FOSSILS.map(c=>item(c,found[c.id]||0)).join('');
  $('colHole').innerHTML=HOARD.map(c=>item(c,found[c.id]||0)).join('');
  $('colCup').innerHTML=TROPHY.map(c=>item(c,found[c.id]||0)).join('');
  $('colSky').innerHTML=SKY.map(c=>item(c,found[c.id]||0)).join('');
  $('colSci').innerHTML=SCI.map(c=>item(c,found[c.id]||0)).join('');
  ['mine','fish','mole','bowl','balloon','wheel'].forEach(k=>{ const el=$('done_'+k); if(el) el.textContent=setDone(o,k)?'✅ 已集齐':''; });
  $('colFishCount').textContent=FISH.filter(c=>album[c.id]).length+' / '+FISH.length;
  $('colFish').innerHTML=FISH.map(c=>{ const k=album[c.id]||0;
    return '<div class="colitem cfish'+(k?'':' off')+'">'+colImg(c.id)+'<div class="cn">'+(k?c.n:'???')+'</div><div class="cc">'+(k?'×'+k+' · '+eff(c):'未捕获')+'</div></div>'; }).join('');
}
/* 工具商店：记住是从乐园还是从关卡页进来的，返回时回到来的地方 */
const SHOP={ret:'home'};
function renderShop(ret){
  if(ret) SHOP.ret=ret;
  $('backHome4').textContent=SHOP.ret==='launch'?'← 关卡':'← 乐园';
  $('shopBack2').textContent=SHOP.ret==='launch'?'← 返回关卡列表':'← 返回乐园';
  const o=lsGet(); $('shopCoins').textContent='🪙 '+(o.mine.coins||0);
  $('shopGrid').innerHTML=Object.keys(TOOL_SETS).map(g=>{ const S=TOOL_SETS[g], t=o.tools[g];
    return '<div class="colh">'+S.icon+' '+S.t+'<span>'+S.use+'</span></div><div class="shopgrid">'+S.names.map((n,i)=>{
      const owned=t.owned.indexOf(i)>=0, eq=t.eq===i;
      const btn= eq?'<button class="pb eq" disabled>使用中</button>' : owned?'<button class="pb" data-eq="'+g+':'+i+'">换上</button>'
        : '<button class="pb" data-buy="'+g+':'+i+'" '+((o.mine.coins||0)<TOOL_COST[i]?'disabled':'')+'>🪙 '+TOOL_COST[i]+'</button>';
      return '<div class="pickrow">'+toolSVG(g,i)+'<div><div class="pn">'+n+'</div><div class="pd">'+toolDesc(g,i)+'</div></div>'+btn+'</div>'; }).join('')+'</div>'; }).join('');
  $('shopGrid').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{ const [g,i]=b.dataset.eq.split(':'), x=lsGet(); x.tools[g].eq=Number(i); lsSet(x); beep(1000,.1,'triangle',.06); renderShop(); });
  $('shopGrid').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ const [g,i]=b.dataset.buy.split(':'), x=lsGet(), n=Number(i);
    if((x.mine.coins||0)>=TOOL_COST[n]){ x.mine.coins-=TOOL_COST[n]; x.tools[g].owned.push(n); x.tools[g].eq=n; lsSet(x); beep(1300,.15,'triangle',.07); renderShop(); } });
}
B.onLose=function(){
  const id=B.id, g=LEVELS[id].game;
  if(g==='mine') loseOverlay($('over'), id, ()=>{ runReset(); startMine(M.id); }, Object.keys(M.counts).length?lootChips(M.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
  else if(g==='fish') loseOverlay($('fishOver'), id, ()=>{ runReset(); startFish(F.id); }, Object.keys(F.counts).length?lootChips(F.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
  else if(g==='mole') loseOverlay($('moleOver'), id, ()=>{ runReset(); startMole(MOLE.id); }, Object.keys(MOLE.counts).length?lootChips(MOLE.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
  else if(g==='bowl') loseOverlay($('bowlOver'), id, ()=>{ runReset(); startBowl(BOWL.id); }, Object.keys(BOWL.counts).length?lootChips(BOWL.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
  else if(g==='wheel') loseOverlay($('whOver'), id, ()=>{ runReset(); startWheel(WH.id); }, Object.keys(WH.counts).length?lootChips(WH.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
  else loseOverlay($('balOver'), id, ()=>{ runReset(); startBalloon(BAL.id); }, Object.keys(BAL.counts).length?lootChips(BAL.counts,colImg,x=>ALLCOL.find(y=>y.id===x).n):'');
};

/* ================= 方法卡 / 打印（按口算类型分页） ================= */
//__RC__
//__FIT__
//__TAB__
const chip = t => '<span class="rcc">'+t+'</span>';
function rcBlock(title, em, secs){
  return '<div class="rctitle">先记方法 · '+title+'<em>'+em+'</em></div><div class="rc">'+secs.map((s,i)=>'<div class="rcsec"><div class="rch"><span class="rno">'+(i+1)+'</span>'+s[0]+'<em>'+s[1]+'</em></div><div class="rcline"><i>'+(s[2]||'例')+'</i><span class="rcs">'+s[3].map(chip).join('')+'</span></div></div>').join('')+'</div>';
}
function kjTable(){
  let h='<table class="kj"><tr><th>×</th>'; for(let j=1;j<=9;j++) h+='<th>'+j+'</th>'; h+='</tr>';
  for(let i=1;i<=9;i++){ h+='<tr><th>'+i+'</th>'; for(let j=1;j<=9;j++) h+='<td'+(j>i?' class="e"':'')+'>'+(i*j)+'</td>'; h+='</tr>'; }
  return h+'</table>';
}
const DRILL={mul:[['mul',18],['div',18]], h100:[['h10',12],['h2d',12],['h3',12]], int:[['iadd',9],['imul',9],['idiv',9],['imm',9]], dec:[['dadd',12],['dmv',12],['dmul',12]], frac:[['fadd',9],['fmul',9],['pct',9],['pmul',9]]};
function drillHTML(pid){
  const qs=genSet(DRILL[pid]);
  return '<div class="sec"><h3><span class="tag n">口算练习表</span>'+qs.length+' 道 · 写在题后面，再对照小字核对</h3><div class="chips">'+qs.map((q,i)=>'<div class="cp '+(i%2?'g':'n')+'">'+q.c+'<small>= '+optLabel(q,q.f)+'</small></div>').join('')+'</div></div>';
}
const RCARDS={
 mul:()=>rcBlock('表内乘除法','① 背口诀 ② 用口诀求商 ③ 易错提醒',[
   ['乘法：背熟口诀，看到就算','口诀是乘除法共用的钥匙','记',  ['三七二十一','六八四十八','七八五十六']],
   ['除法：想口诀，找商','除数 × 商 = 被除数','例',  ['42÷6 → 想 六七四十二，商是 7','63÷9 → 想 七九六十三，商是 7']],
   ['易错提醒','点错鱼，多半是这三个坑','坑', ['乘法算总数，除法算每份','积差不多的要分清：6×7=42，6×8=48','商别填成除数：42÷6=7，不是 6']]]),
 h100:()=>rcBlock('百以内加减法','① 整十数 ② 十位个位分开算 ③ 进位退位',[
   ['整十数：几个十相加减','把 10 看成“一份”','例', ['30+40 → 3个十加4个十=70','80-30 → 8个十减3个十=50']],
   ['两位数加减：十位和十位算，个位和个位算','相同数位才能直接加减','例', ['56+30 → 50+30=80，再加6=86','47-4 → 7-4=3，十位不变=53']],
   ['进位加：个位满十，向十位进 1','先算个位','例', ['36+8 → 6+8=14，30+14=44']],
   ['退位减：个位不够减，向十位借 1 当 10','借了别忘还','例', ['44-6 → 14-6=8，30+8=38']],
   ['易错提醒','','坑', ['看清符号：+ 合起来，- 去掉','进位后十位要多 1','借走的 1 别忘了减']]]),
 int:()=>rcBlock('整数口算','① 先算数再添 0 ② 拆开来算 ③ 先乘后加减',[
   ['整十、整百数：先按一位数算，再添 0','有几个 0 就添几个','例', ['600×7 → 先算 6×7=42，添两个 0=4200','240÷3 → 先算 24÷3=8，添一个 0=80']],
   ['几百几十加减整十数：十位和十位算','百位一般不变','例', ['360+200 → 3个百加2个百=560','580-30 → 8个十减3个十=5个十，得 550']],
   ['一位数乘两位数：拆开乘，再合起来','拆成几十和几','例', ['23×3 → 20×3=60，3×3=9，合起来是 69']],
   ['乘加、乘减：先算乘法，再算加减','乘法是老大，先算它','例', ['4×6+5 → 先算 4×6=24，再算 24+5=29','5×7-8 → 先算 5×7=35，再算 35-8=27']]]),
 dec:()=>rcBlock('小数口算','① 小数点对齐 ② 小数点搬家 ③ 先乘再点小数点',[
   ['小数加减：小数点对齐，再相加减','十分位和十分位算','例', ['0.5+0.3 → 5+3=8，得 0.8','2.5-0.7 → 十分位不够减，借 1 当 10，得 1.8']],
   ['小数点搬家','乘 10、100，点向右移；除以 10，点向左移','例', ['2.5×10 → 小数点右移一位=25','2.5×100 → 右移两位=250','2.5÷10 → 左移一位=0.25']],
   ['小数乘整数：先按整数乘，再点小数点','因数里有几位小数，积就点几位','例', ['1.2×3 → 12×3=36，点一位=3.6']],
   ['易错提醒','','坑', ['小数点对齐再加减','别数错 0 的个数','得数末尾的 0 可以去掉：2.0=2']]]),
 frac:()=>rcBlock('分数百分数','① 分母不变 ② 分子乘分子 ③ 百分数是分母为 100 的分数',[
   ['同分母分数加减：分母不变，分子相加减','分子加（减）分子','例', [frH(1,4)+'+'+frH(2,4)+' → 1+2=3，得 '+frH(3,4), frH(5,8)+'−'+frH(2,8)+' → 5−2=3，得 '+frH(3,8), frH(3,6)+'+'+frH(3,6)+' → 得 1']],
   ['分数乘整数：分子乘整数，分母不变','能约分的先约分','例', [frH(2,3)+'×3 → 2×3=6，得 2', frH(3,4)+'×8 → 先约分 8÷4=2，3×2=6']],
   ['分数乘分数：分子乘分子，分母乘分母','得数约成最简分数','例', [frH(1,2)+'×'+frH(1,3)+' → 分子 1×1=1，分母 2×3=6，得 '+frH(1,6), frH(1,2)+'×'+frH(2,5)+' → 先约分，得 '+frH(1,5)]],
   ['百分数：就是分母为 100 的分数','25%=1/4，50%=1/2，40%=2/5','例', ['0.4 → 小数点右移两位，得 40%', '75% → 去掉 %，小数点左移两位，得 0.75', frH(3,5)+' → 分母化成 100，得 60%']],
   ['求一个数的几分之几、百分之几：用乘法','先用这个数除以分母','例', ['20×'+frH(1,4)+' → 20÷4=5', '24×'+frH(3,4)+' → 24÷4=6，6×3=18', '40×25% → 25% 就是 '+frH(1,4)+'，40÷4=10']]])
};
let ruleBuilt=false;
function buildRules(){
  if(ruleBuilt) return; ruleBuilt=true;
  const rc=rcHTML();
  $('psecs').innerHTML=
    '<div class="psec on" data-p="a20"><div class="sec rule">'+rc+'</div><div class="sec rule print-only tb">'+tableHTML()+'</div></div>'
    +['mul','h100','int','dec','frac'].map(k=>'<div class="psec" data-p="'+k+'"><div class="sec rule">'+RCARDS[k]()+(k==='mul'?kjTable():'')+'</div>'+drillHTML(k)+'</div>').join('');
  $('ptabs').innerHTML=PACKS.map(p=>'<button class="ptab'+(p.id==='a20'?' on':'')+'" data-p="'+p.id+'">'+p.name+'</button>').join('');
  $('ptabs').querySelectorAll('.ptab').forEach(b=>b.onclick=()=>{
    $('ptabs').querySelectorAll('.ptab').forEach(x=>x.classList.toggle('on',x===b));
    $('psecs').querySelectorAll('.psec').forEach(s=>s.classList.toggle('on', s.dataset.p===b.dataset.p));
    document.documentElement.style.setProperty('--rck','1');
    if(b.dataset.p==='a20') fitRulePrint();
    window.scrollTo(0,0);
  });
}

/* 池塘水面隔一会儿冒一圈淡淡的涟漪 */
setInterval(()=>{
  const fv=$('fishView'); if(!fv||fv.style.display==='none'||B.phase!=='play') return;
  const r=document.createElement('div'); r.className='ring soft';
  r.style.left=rnd(8,92)+'%'; r.style.top=rnd(10,70)+'px'; $('pond').appendChild(r);
  setTimeout(()=>r.remove(),1400);
},1700);
/* 小矿工待机时每 2.6 秒也抡一次镐（minerDig 的 72%），镐头落到石头上崩几粒小碎石 */
setInterval(()=>{
  const mv=$('mineView'), mine=$('mine');
  if(!mv||!mine||mv.style.display==='none') return;
  setTimeout(()=>{ if(mv.style.display==='none') return; mineImpact($('rock'),true); },1870);
},2600);

/* ================= 启动 ================= */
function leaveGame(){ battleStop(); B.phase='idle'; }
$('goCol').onclick=()=>{ renderCol(); show('col'); };
$('goShop').onclick=()=>{ renderShop('home'); show('shop'); };
$('goRule').onclick=()=>{ buildRules(); show('rule'); };
$('goReset').onclick=()=>askReset();
$('backHome2').onclick=()=>{ RUN.pack=null; show('home'); };
$('backHome3').onclick=()=>{ RUN.pack=null; show('home'); };
const shopBack=()=>{ if(SHOP.ret==='launch'){ renderLaunch(); show('launch'); } else goHome(); };
$('backHome4').onclick=shopBack; $('shopBack2').onclick=shopBack;
$('launchBack').onclick=()=>goHome();
$('mineBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[M.id].pack); };
$('fishBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[F.id].pack); };
$('moleBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[MOLE.id].pack); };
$('bowlBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[BOWL.id].pack); };
$('balBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[BAL.id].pack); };
$('whBack').onclick=()=>{ leaveGame(); openLaunch(LEVELS[WH.id].pack); };
$('printBtn').onclick=()=>{ buildRules(); setTimeout(()=>window.print(),80); };
renderHome(); show('home');
setTimeout(()=>{ buildRules(); fitRulePrint(); },150);
