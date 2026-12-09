/* ================= 题库二：表内乘除 / 百以内 / 整数 / 小数 =================
   题目对象：{c 题面, f 得数(按 u 换算的整数), d 默认干扰项, py 得数文本, fam 方法提示, k 题型, u 小数单位(1/10/100), ol 干扰项候选}
   小数一律用整数保存：u=10 表示十分之一为 1，u=100 表示百分之一为 1，避免浮点误差 */
const CN='零一二三四五六七八九';
function cnNum(n){ if(n<10) return CN[n]; if(n===10) return '十'; if(n<20) return '十'+CN[n-10]; return CN[Math.floor(n/10)]+'十'+(n%10?CN[n%10]:''); }
function fmtN(v,u){ u=u||1; v=Math.round(v); if(u===1) return String(v);
  const s=String(Math.abs(v)).padStart(u===10?2:3,'0'); const i=s.length-(u===10?1:2);
  let out=(i===0?'0':s.slice(0,i))+'.'+s.slice(i); out=out.replace(/\.?0+$/,''); return (v<0?'-':'')+out; }
const pos = a => a.filter(v=>v>0 && Number.isInteger(v));
function mkQ2(c,f,fam,k,u,ol){ u=u||1; return {c:c, f:f, d:(ol&&ol.find(v=>v!==f&&v>0&&Number.isInteger(v)))||f+1, py:fmtN(f,u), w:'= ?', fam:fam, k:k, u:u, ol:ol||null}; }
function kouJue(a,b){ const p=a*b; return cnNum(Math.min(a,b))+cnNum(Math.max(a,b))+(p<10?'得':'')+cnNum(p); }

/* ---- 表内乘除 ---- */
function mulQ(){ let a=R(2,9), b=R(2,9); if(Math.random()<.08){ if(Math.random()<.5) a=1; else b=1; } if(Math.random()<.5){ const t=a; a=b; b=t; }
  const p=a*b; return mkQ2(a+'×'+b, p, '口诀：'+kouJue(a,b), 'mul', 1, pos([p+a,p-a,p+b,p-b,p+1,p-1])); }
function divQ(){ const a=R(2,9), b=R(2,9), c=a*b;
  return mkQ2(c+'÷'+b, a, '想口诀：'+kouJue(a,b)+'，商是 '+a, 'div', 1, pos([b,a+1,a-1,a+2])); }

/* ---- 百以内加减（简单） ---- */
function h10Q(){ if(Math.random()<.5){ const x=R(1,8), y=R(1,10-x);
    return mkQ2(x*10+'+'+y*10,(x+y)*10, x+'个十加'+y+'个十是'+(x+y)+'个十','h10',1,pos([(x+y+1)*10,(x+y-1)*10,x*10+y,(x+y)*10+10])); }
  const x=R(2,10), y=R(1,x-1);
  return mkQ2(x*10+'-'+y*10,(x-y)*10, x+'个十减'+y+'个十是'+(x-y)+'个十','h10',1,pos([(x-y+1)*10,(x-y-1)*10,x*10-y,(x-y)*10+10])); }
function h2dQ(){ const t=R(0,3);
  if(t===0){ const tt=R(1,6), o=R(1,9), a=tt*10+o, b=R(1,9-tt)*10; return mkQ2(a+'+'+b,a+b,'十位相加：'+tt*10+'+'+b+'='+(tt*10+b)+'，个位不变','h2d',1,pos([a+b+10,a+b-10,a+b+1,a+b-1])); }
  if(t===1){ const tt=R(2,9), o=R(1,9), a=tt*10+o, b=R(1,tt-1)*10; return mkQ2(a+'-'+b,a-b,'十位相减：'+tt*10+'-'+b+'='+(tt*10-b)+'，个位不变','h2d',1,pos([a-b+10,a-b-10,a-b+1,a-b-1])); }
  if(t===2){ const tt=R(2,8), o=R(1,8), a=tt*10+o, b=R(1,9-o); return mkQ2(a+'+'+b,a+b,'个位相加：'+o+'+'+b+'='+(o+b)+'，十位不变','h2d',1,pos([a+b+10,a+b-10,a+b+1])); }
  const tt=R(2,9), o=R(2,9), a=tt*10+o, b=R(1,o-1); return mkQ2(a+'-'+b,a-b,'个位相减：'+o+'-'+b+'='+(o-b)+'，十位不变','h2d',1,pos([a-b+10,a-b-10,a-b-1])); }
function h3Q(){ const t=R(0,4);
  if(t===0){ const tt=R(2,8), o=R(5,9), b=R(10-o,9), a=tt*10+o; return mkQ2(a+'+'+b,a+b,'个位相加满十：'+o+'+'+b+'='+(o+b)+'，向十位进 1','h3',1,pos([a+b+10,a+b-10,a+b-1,a+b+1])); }
  if(t===1){ const tt=R(2,9), o=R(0,5), b=R(o+1,9), a=tt*10+o; return mkQ2(a+'-'+b,a-b,'个位不够减：向十位借 1 当 10，'+(o+10)+'-'+b+'='+(o+10-b),'h3',1,pos([a-b+10,a-b-10,a-b+2,a-b+1])); }
  if(t===2){ const t1=R(1,8), t2=R(1,9-t1), o1=R(0,9), o2=R(0,9-o1), a=t1*10+o1, b=t2*10+o2; return mkQ2(a+'+'+b,a+b,'十位加十位：'+t1*10+'+'+t2*10+'='+(t1+t2)*10+'，个位加个位：'+o1+'+'+o2+'='+(o1+o2),'h3',1,pos([a+b+10,a+b-10,a+b+1])); }
  if(t===3){ const t1=R(1,7), t2=R(1,8-t1), o1=R(5,9), o2=R(10-o1,9), a=t1*10+o1, b=t2*10+o2; return mkQ2(a+'+'+b,a+b,'个位：'+o1+'+'+o2+'='+(o1+o2)+'，向十位进 1；十位：'+t1+'+'+t2+'+1='+(t1+t2+1),'h3',1,pos([a+b+10,a+b-10,a+b-2])); }
  const t1=R(2,9), t2=R(1,t1-1), o1=R(1,9), o2=R(0,o1), a=t1*10+o1, b=t2*10+o2; return mkQ2(a+'-'+b,a-b,'十位减十位，个位减个位：'+o1+'-'+o2+'='+(o1-o2),'h3',1,pos([a-b+10,a-b-10,a-b+1])); }

/* ---- 整数口算（三四年级） ---- */
function iaddQ(){ const t=R(0,3);
  if(t===0){ const x=R(1,9), y=R(1,10-x); return mkQ2(x*100+'+'+y*100,(x+y)*100,x+'个百加'+y+'个百是'+(x+y)+'个百','iadd',1,pos([(x+y+1)*100,(x+y-1)*100,(x+y)*10,x*100+y])); }
  if(t===1){ const x=R(2,10), y=R(1,x-1); return mkQ2(x*100+'-'+y*100,(x-y)*100,x+'个百减'+y+'个百是'+(x-y)+'个百','iadd',1,pos([(x-y+1)*100,(x-y-1)*100,(x-y)*10])); }
  if(t===2){ const h=R(1,9), t2=R(0,8), k=R(1,9-t2), a=h*100+t2*10; return mkQ2(a+'+'+k*10,a+k*10,t2+'个十加'+k+'个十是'+(t2+k)+'个十，百位不变','iadd',1,pos([a+k*10+100,a+k*10-100,a+k*10+10,a+k*10-10])); }
  const h=R(1,9), t2=R(1,9), k=R(1,t2), a=h*100+t2*10; return mkQ2(a+'-'+k*10,a-k*10,t2+'个十减'+k+'个十是'+(t2-k)+'个十，百位不变','iadd',1,pos([a-k*10+100,a-k*10-100,a-k*10+10,a-k*10-10])); }
function imulQ(){ const t=R(0,2), a=R(2,9);
  if(t===0) return mkQ2(a+'×10',a*10,'先算 '+a+'×1='+a+'，再在后面添一个 0','imul',1,pos([a*100,a+10,a*10+10,a*10-10]));
  if(t===1) return mkQ2(a+'×100',a*100,'先算 '+a+'×1='+a+'，再在后面添两个 0','imul',1,pos([a*10,a*1000,a*100+100,a*100-100]));
  const t2=R(1,Math.floor(9/a)), o=R(1,Math.floor(9/a)), b=t2*10+o; return mkQ2(a+'×'+b,a*b,'拆开乘：'+b+'='+t2*10+'+'+o+'，'+a+'×'+t2*10+'='+a*t2*10+'，'+a+'×'+o+'='+a*o+'，合起来是 '+a*b,'imul',1,pos([a*b+10,a*b-10,a*b+a,a*b-a])); }
function idivQ(){ const a=R(2,9), b=R(2,9), m=Math.random()<.5?10:100, c=a*b*m;
  return mkQ2(c+'÷'+a,b*m,'想 '+(a*b)+'÷'+a+'='+b+'，再在后面添 '+(m===10?'一个 0':'两个 0'),'idiv',1,pos([b,a*m,b*m*10,b*m/10,b*m+10])); }
function immQ(){ const a=R(2,9), b=R(2,9), p=a*b;
  if(Math.random()<.5){ const c=R(1,9); return mkQ2(a+'×'+b+'+'+c,p+c,'先算乘法：'+a+'×'+b+'='+p+'，再算 '+p+'+'+c+'='+(p+c),'imm',1,pos([a*(b+c),p+c+1,p+c-1,p+c+10])); }
  const c=R(1,p-1); return mkQ2(a+'×'+b+'-'+c,p-c,'先算乘法：'+a+'×'+b+'='+p+'，再算 '+p+'-'+c+'='+(p-c),'imm',1,pos([a*(b-c),p-c+1,p-c-1,p-c+10])); }

/* ---- 小数口算（单位：十分之一） ---- */
function daddQ(){ const t=R(0,3);
  if(t===0){ const t1=R(0,8), t2=R(1,9-t1), i1=R(0,5), i2=R(0,4), f=i1*10+t1+i2*10+t2; return mkQ2(fmtN(i1*10+t1,10)+'+'+fmtN(i2*10+t2,10),f,'小数点对齐，十分位相加：'+t1+'+'+t2+'='+(t1+t2),'dadd',10,pos([f+1,f-1,f+10,f+3,f*10])); }
  if(t===1){ const t1=R(1,9), t2=R(10-t1,9), i1=R(0,4), i2=R(0,4), f=(i1+i2+1)*10+(t1+t2-10); return mkQ2(fmtN(i1*10+t1,10)+'+'+fmtN(i2*10+t2,10),f,'十分位相加满十：'+t1+'+'+t2+'='+(t1+t2)+'，向个位进 1','dadd',10,pos([f+1,f-1,f+10,f-10,f*10])); }
  if(t===2){ const i1=R(1,6), i2=R(0,i1); let t1=R(1,9), t2=R(0,t1); if(i2===0&&t2===0) t2=1; if(i1===i2&&t1===t2){ if(t1<9) t1=t1+1; else t2=t2-1; }
    const a=i1*10+t1, b=i2*10+t2; return mkQ2(fmtN(a,10)+'-'+fmtN(b,10),a-b,'小数点对齐，十分位相减：'+t1+'-'+t2+'='+(t1-t2),'dadd',10,pos([a-b+1,a-b-1,a-b+10,a-b-10])); }
  const i1=R(1,6), t1=R(0,8), t2=R(t1+1,9), i2=R(0,i1-1), a=i1*10+t1, b=i2*10+t2;
  return mkQ2(fmtN(a,10)+'-'+fmtN(b,10),a-b,'十分位不够减：向个位借 1 当 10，'+(t1+10)+'-'+t2+'='+(t1+10-t2),'dadd',10,pos([a-b+1,a-b-1,a-b+10,a-b-10])); }
/* ---- 小数点搬家（单位：百分之一） ---- */
function dmvQ(){ const a=R(1,9), b=R(1,9), v=a*100+b*10, t=R(0,2);
  if(t===0) return mkQ2(fmtN(v,100)+'×10',v*10,'乘 10，小数点向右移动一位','dmv',100,pos([v,v*100,v/10]));
  if(t===1) return mkQ2(fmtN(v,100)+'×100',v*100,'乘 100，小数点向右移动两位','dmv',100,pos([v*10,v,v*1000]));
  return mkQ2(fmtN(v,100)+'÷10',v/10,'除以 10，小数点向左移动一位','dmv',100,pos([v,v*10,v/100])); }
function dmulQ(){ const i=R(0,2), t=R(1,9), n=R(2,9), x=i*10+t, f=x*n;
  return mkQ2(fmtN(x,10)+'×'+n,f,'先按整数算 '+x+'×'+n+'='+x*n+'，再从右边数出 1 位，点上小数点','dmul',10,pos([f*10,f+5,f-5,f+10])); }

const GEN2 = { mul:mulQ, div:divQ, mix:()=>Math.random()<.5?mulQ():divQ(),
  h10:h10Q, h2d:h2dQ, h3:h3Q, iadd:iaddQ, imul:imulQ, idiv:idivQ, imm:immQ, dadd:daddQ, dmv:dmvQ, dmul:dmulQ };
/* ---- 分数、百分数（六年级拓展：只收简单、能口算的） ----
   得数的写法用 mode 标记：'frac' 分数（f 按单位 u 记账，显示时约分）/ 'pct' 百分数 / 'dec' 小数 / 'int' 整数；
   src 是给自检脚本用的纯文本算式（a/b 表示分数，p% 表示百分数）。
   分数题的干扰项必须和得数「不相等」：6/9 和 2/3 是同一个数，不能当错误选项 */
const gcdF=(a,b)=>{ while(b){ const t=a%b; a=b; b=t; } return a; };
function frT(n,d){ const g=gcdF(n,d); n/=g; d/=g; return d===1?String(n):n+'/'+d; }
function frH(n,d){ const g=gcdF(n,d); n/=g; d/=g; return d===1?String(n):'<span class="frx"><sup>'+n+'</sup>/<sub>'+d+'</sub></span>'; }
function mkF(c,f,u,fam,k,ol,src,mode){
  const okv=shuf(ol.filter(v=>v>0&&Number.isInteger(v)&&frT(v,u)!==frT(f,u)));
  const q=mkQ2(c,f,fam,k,u,okv); q.mode=mode||'frac'; q.src=src;
  q.py=mode==='pct'?f+'%':(mode==='dec'?fmtN(f,u):(mode==='int'?String(f):frT(f,u))); return q; }
/* 常用百分数与对应的最简分数（百分数都是 5 的倍数，单位 20 下是整数） */
const PCT=[[50,1,2],[25,1,4],[75,3,4],[20,1,5],[40,2,5],[60,3,5],[80,4,5],[10,1,10],[30,3,10],[70,7,10],[90,9,10],[5,1,20],[15,3,20]];
function frRaw(n,d){ return '<span class="frx"><sup>'+n+'</sup>/<sub>'+d+'</sub></span>'; }
function coprime(lo,hi){ let a,b,t=0; do{ b=R(lo,hi); a=R(1,b-1); t++; }while(gcdF(a,b)!==1&&t<40); return [a,b]; }
function faddQ(){ const den=R(3,10), plus=Math.random()<.5; let a,b;
  if(plus){ a=R(1,den-2); b=Math.random()<.2?den-a:R(1,den-a); } else { a=R(2,den-1); b=R(1,a-1); }
  const n=plus?a+b:a-b, res=frT(n,den);
  return mkF(frRaw(a,den)+(plus?'+':'−')+frRaw(b,den), n, den,
    '分母不变，分子相'+(plus?'加':'减')+'：'+a+(plus?'+':'−')+b+'='+n+'，得 '+frT(n,den)+(n+'/'+den!==res?'，约分后是 '+res:''),
    'fadd', [n+1,n-1,n+2,n-2,n+3,n-3,plus?a:b+1], a+'/'+den+(plus?'+':'-')+b+'/'+den); }
function fmulQ(){ if(Math.random()<.5){ let n=R(2,6), a, b, t=0;
    if(Math.random()<.7){ do{ [a,b]=coprime(3,10); t++; }while(a*n>=b&&t<40); }
    else { [a,b]=coprime(3,10); n=b*R(1,Math.floor(24/b)); }
    const p=a*n, res=frT(p,b);
    return mkF(frH(a,b)+'×'+n, p, b, '分母不变，分子乘整数：'+a+'×'+n+'='+p+'，得 '+frT(p,b)+(p+'/'+b!==res?'，约分后是 '+res:''),
      'fmul', [p+1,p-1,p+2,p-2,p+3,a,p+b,(a+1)*n], a+'/'+b+'*'+n); }
  let a,b,c,d; [a,b]=coprime(2,8); [c,d]=coprime(2,8);
  const p=a*c, u=b*d, res=frT(p,u);
  return mkF(frH(a,b)+'×'+frH(c,d), p, u, '分子乘分子：'+a+'×'+c+'='+p+'；分母乘分母：'+b+'×'+d+'='+u+'，得 '+frT(p,u)+(p+'/'+u!==res?'，约分后是 '+res:''),
    'fmul', [p+1,p-1,p+2,p-2,p+3,a*d,b*c,(a+1)*c,p+b,p+d], a+'/'+b+'*'+c+'/'+d); }
function pctQ(){ const t=R(0,3), e=PCT[R(0,PCT.length-1)], p=e[0];
  if(t===0) return mkF(p+'%', p/5, 20, p+'% 就是 '+p+'/100，约分后是 '+frT(e[1],e[2]), 'pct',
    shuf(PCT.map(x=>x[0]/5)).concat([p/5+1,p/5-1,p/5+2]), p+'%', 'frac');
  if(t===1) return mkF(frH(e[1],e[2]), p, 1, e[1]+'/'+e[2]+' 就是 '+p+'/100，所以是 '+p+'%', 'pct',
    [p+10,p-10,p+5,p-5,p+20,100-p], e[1]+'/'+e[2], 'pct');
  if(t===2) return mkF(fmtN(p,100), p, 1, '小数点向右移动两位，再添上 %：'+p+'%', 'pct',
    [p+10,p-10,p+5,p-5,p*10,Math.round(p/10)], String(p/100), 'pct');
  return mkF(p+'%', p, 100, '去掉 %，小数点向左移动两位：'+fmtN(p,100), 'pct',
    [p+10,p-10,p+5,p-5,p*10,Math.round(p/10)], p+'%', 'dec'); }
function pmulQ(){ if(Math.random()<.5){ const b=R(2,10), a=R(1,b-1), st=b/gcdF(a,b), n=st*R(1,Math.floor(24/st)), r=n*a/b;
    return mkF(n+'×'+frH(a,b), r, 1, '求 '+n+' 的 '+frT(a,b)+'：'+n+'÷'+b+'='+(n/b)+(a>1?'，再乘 '+a+' 得 '+r:'，得 '+r),
      'pmul', [n*a,r+1,r-1,r+2,r-2,n,r+5], n+'*'+a+'/'+b, 'int'); }
  const e=PCT[R(0,PCT.length-1)], p=e[0], st=100/gcdF(p,100), n=st*R(1,Math.floor(60/st)), r=n*p/100;
  return mkF(n+'×'+p+'%', r, 1, (e[2]<=10 ? p+'% 就是 '+frT(e[1],e[2])+'：'+n+'÷'+e[2]+'='+(n/e[2])+(e[1]>1?'，再乘 '+e[1]+' 得 '+r:'，得 '+r)
      : '先算 '+n+'×'+p+'='+n*p+'，再从右边数两位点上小数点，得 '+r),
    'pmul', [r+1,r-1,r+2,r-2,n,r+5,r+10], n+'*'+p+'%', 'int'); }
Object.assign(GEN, { fadd:faddQ, fmul:fmulQ, pct:pctQ, pmul:pmulQ });
Object.assign(GEN, GEN2);
/* 旧题库（bank.js）的题没有 u / ol 字段：统一补 u=1，供选项与像素键盘比较使用；
   旧题库的干扰项 d 偶尔为 0（如 2-1），今日5题只用到 f 与 d，这里改成 f+1 */
const _genOneBase = genOne;
genOne = function(k){ const q=_genOneBase(k); if(!q.u) q.u=1; if(!(q.d>0)||q.d===q.f) q.d=q.f+1; return q; };

/* ---- 选项：四个得数（整数直接显示，小数按单位还原） ---- */
function optsFor(q){ const u=q.u||1, set=new Set([q.f]);
  if(q.ol){ for(const v of q.ol){ if(set.size>=4) break; if(v!==q.f&&v>0&&Number.isInteger(v)) set.add(v); } }
  else{ const deltas=[[1,2],[1,10],[2,10],[10]]; let guard=0;
    while(set.size<4&&guard<60){ const d=distractor(q.f,deltas[guard%4],1,100); if(d!==q.f&&d>0) set.add(d); guard++; } }
  let g=1; while(set.size<4){ set.add(q.f+g*(q.mode==='frac'?1:u*3)); g++; }
  return shuf([...set]); }
function optLabel(q,v){
  if(q.mode==='frac') return frH(v,q.u);
  if(q.mode==='pct') return v+'%';
  return q.u===1 ? String(v) : fmtN(v,q.u); }
