
const R = (a,b)=>a+Math.floor(Math.random()*(b-a+1));
function mkQ(c,f,d,fam,k){ return {c:c, f:f, d:d, py:String(f), w:'= ?', fam:fam, k:k}; }
function distractor(ans, deltas, lo, hi){
  const pool = shuf(deltas.map(x=>ans+x).concat(deltas.map(x=>ans-x)))
    .filter(v=>v>=lo && v<=hi && v!==ans);
  return pool.length ? pool[0] : ans+1;
}
const GEN = {
  w10(){ /* 10以内加减 */
    if(Math.random()<.5){
      const a=R(1,9), b=R(1,10-a), s=a+b;
      return mkQ(a+'+'+b, s, distractor(s,[1,2],0,10),
        '从大数接着数：'+Math.max(a,b)+' 再数 '+Math.min(a,b)+' 个', 'w10');
    }
    const a=R(2,10), b=R(1,a-1), s=a-b;
    return mkQ(a+'-'+b, s, distractor(s,[1,2],0,10),
      '想加算减：'+b+'+'+s+'='+a, 'w10');
  },
  nc20(){ /* 20以内不进位不退位（10加几、十几±几） */
    if(Math.random()<.5){
      if(Math.random()<.3){ const b=R(1,9);
        return mkQ('10+'+b, 10+b, distractor(10+b,[1,10],10,19), '10 加几就是十几', 'nc20'); }
      const o=R(1,8), a=10+o, b=R(1,9-o), s=a+b;
      return mkQ(a+'+'+b, s, distractor(s,[1,10],11,19),
        '个位相加：'+o+'+'+b+'='+(o+b)+'，十位不变', 'nc20');
    }
    const o=R(2,9), a=10+o, b=R(1,o-1), s=a-b;
    return mkQ(a+'-'+b, s, distractor(s,[1,10],10,19),
      '个位相减：'+o+'-'+b+'='+(o-b)+'，十位不变', 'nc20');
  },
  jw(){ /* 20以内进位加法 */
    let a,b; do{ a=R(2,9); b=R(2,9); }while(a+b<=10);
    const s=a+b, big=Math.max(a,b), sm=Math.min(a,b);
    return mkQ(a+'+'+b, s, distractor(s,[1,2],11,18),
      '凑十法：看 '+big+' 想 '+(10-big)+'，把 '+sm+' 分成 '+(10-big)+' 和 '+(sm-(10-big))+'，凑成 10 再加', 'jw');
  },
  tw(){ /* 20以内退位减法 */
    const a=R(11,18), b=R(Math.max(2,a-9),9), s=a-b;
    return mkQ(a+'-'+b, s, distractor(s,[1,2],1,9),
      '想加算减：'+b+'+'+s+'='+a+'，所以 '+a+'-'+b+'='+s, 'tw');
  },
  h100(){ /* 100以内：整十加减、两位数±整十、两位数±一位（不进位不退位） */
    const t=R(0,5);
    if(t===0){ const x=R(1,8), y=R(1,10-x), s=(x+y)*10;
      return mkQ(x*10+'+'+y*10, s, distractor(s,[10],10,100),
        x+'个十加'+y+'个十是'+(x+y)+'个十', 'h100'); }
    if(t===1){ const x=R(2,10), y=R(1,x-1), s=(x-y)*10;
      return mkQ(x*10+'-'+y*10, s, distractor(s,[10],0,90),
        x+'个十减'+y+'个十是'+(x-y)+'个十', 'h100'); }
    if(t===2){ const tt=R(1,6), o=R(1,9), a=tt*10+o, b=R(1,9-tt)*10, s=a+b;
      return mkQ(a+'+'+b, s, distractor(s,[10,1],11,99),
        '十位相加：'+tt*10+'+'+b+'='+(tt*10+b)+'，个位不变', 'h100'); }
    if(t===3){ const tt=R(2,9), o=R(1,9), a=tt*10+o, b=R(1,tt-1)*10, s=a-b;
      return mkQ(a+'-'+b, s, distractor(s,[10,1],1,99),
        '十位相减：'+tt*10+'-'+b+'='+(tt*10-b)+'，个位不变', 'h100'); }
    if(t===4){ const tt=R(2,8), o=R(1,8), a=tt*10+o, b=R(1,9-o), s=a+b;
      return mkQ(a+'+'+b, s, distractor(s,[1,10],11,99),
        '个位相加：'+o+'+'+b+'='+(o+b)+'，十位不变', 'h100'); }
    const tt=R(2,9), o=R(2,9), a=tt*10+o, b=R(1,o-1), s=a-b;
    return mkQ(a+'-'+b, s, distractor(s,[1,10],11,99),
      '个位相减：'+o+'-'+b+'='+(o-b)+'，十位不变', 'h100');
  }
};
function genOne(k){ return GEN[k](); }
function genSet(plan){
  const out=[], seen={};
  plan.forEach(p=>{
    for(let i=0;i<p[1];i++){
      let q, tries=0;
      do{ q=genOne(p[0]); tries++; }while(seen[q.c] && tries<60);
      seen[q.c]=1; out.push(q);
    }
  });
  return out;
}
function bossQ(){
  const cur = (S.boss && S.boss.q) ? S.boss.q.c : '';
  const ks=['jw','tw','h100','nc20','w10'];
  let q, tries=0;
  do{ q=genOne(ks[R(0,ks.length-1)]); tries++; }while(q.c===cur && tries<20);
  return q;
}

