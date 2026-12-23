/* 一刀平分 • timing and scoring (no network, DOM or SDK dependency) */
(function(root){
'use strict';
const food = ['鲷鱼烧','牛角包','草莓蛋糕'];
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>(n/10).toFixed(1)+'%';
function portion(curve,x,flip){
  const t=limit(flip?1-x:x,0,1)*(curve.length-1), a=Math.floor(t), b=Math.min(curve.length-1,a+1);
  const p=curve[a]+(curve[b]-curve[a])*(t-a);
  return Math.round((flip?1e6-p:p)/1000);
}
class Bakery{
  constructor(atlas,saved=null){
    this.atlas=atlas;this.start(0);
    if(!saved||saved.v!==2||!Number.isInteger(saved.games)||saved.games<0||
       !Number.isInteger(saved.round)||saved.round<0||saved.round>2||
       !['aim','result','receipt'].includes(saved.mode)||!Number.isFinite(saved.ms)||saved.ms<0)return;
    const complete=saved.round+(saved.mode==='aim'?0:1);
    const legal=c=>c&&Number.isFinite(c.x)&&c.x>=0&&c.x<=1;
    const list=(c,n)=>Array.isArray(c)&&c.length===n&&c.every(legal);
    const lens=saved.cuts?.length;
    if(!list(saved.cuts,lens)||lens>3||lens<complete||lens>saved.round+1||
       (saved.mode==='receipt'&&saved.round!==2)||!list(saved.first,lens)||
       !(saved.peer===null||list(saved.peer,3))||!Number.isInteger(saved.count)||saved.count<lens||
       (lens>saved.round&&!legal(saved.last)))return;
    this.start(saved.games);this.round=saved.round;this.mode=saved.mode;this.count=saved.count;
    const unpack=(c,i)=>this.measure(i,c.x,!!c.reverse);
    this.cuts=saved.cuts.map(unpack);this.first=saved.first.map(unpack);
    this.peer=saved.peer?.map(unpack)||null;this.ms=saved.ms;
    if(lens>this.round)this.last=unpack(saved.last,this.round);
    this.improved=!!saved.improved;
  }
  start(n){
    this.games=n;this.round=0;this.ms=0;this.cuts=[];this.mode='aim';this.first=[];
    this.last=null;this.peer=null;this.count=0;this.improved=false
  }
  snapshot(){
    const f=c=>c?{x:c.x,reverse:c.reverse}:null;
    return {v:2,games:this.games,round:this.round,mode:this.mode,ms:this.ms,cuts:this.cuts.map(f),
      first:this.first.map(f),last:f(this.last),peer:this.peer?this.peer.map(f):null,count:this.count,improved:this.improved}
  }
  flip(i){return ((this.games >> (i%2))&1)===1}
  measure(i,x,reverse=false){
    const left=portion(this.atlas.food[i].mass,x,this.flip(i));
    return {left,right:1000-left,diff:Math.abs(1000-2*left),x,reverse}
  }
  get phase(){return (this.ms/[1710,1430,1210][this.round]+[0.12,1.10,.035][this.round]+this.games*.177)%2}
  get marker(){
    const t=1-Math.abs(1-this.phase);
    return .06+.88*(t+[.75,.65,.58][this.round]*Math.sin(t*2*Math.PI)/(2*Math.PI))
  }
  get ready(){return this.mode==='aim'||this.ms>=330}
  get current(){return this.last}
  get best(){return this.cuts[this.round]}
  get wins(){return this.peer?this.first.reduce((s,c,i)=>s+Number(c.diff<this.peer[i].diff),0):0}
  get losses(){return this.peer?this.first.reduce((s,c,i)=>s+Number(c.diff>this.peer[i].diff),0):0}
  get guide(){
    if(!this.last)return '';
    const c=this.last;
    if(!this.peer&&c.diff===0)return '正好各一半！';
    if(!this.peer&&c.diff<=10)return '差距不超过 1%！';
    const right=c.left<500,early=c.reverse?!right:right;
    if(this.peer)return this.peer[this.round].diff===c.diff?'这份打平':this.peer[this.round].diff>c.diff?'这份你赢了':'这份对方赢了';
    return (early?'早了':'晚了')+' · 往'+(right?'右':'左')+(c.diff>180?'挪':'一点')
  }
  get alt(){return this.mode==='receipt'?(this.peer?'互换再比':'换人挑战'):(this.mode==='result'&&!this.peer&&this.current.diff>0?'重切这份':'')}
  get avg(){return Math.round(this.cuts.reduce((s,c)=>s+c.diff,0)/Math.max(1,this.cuts.length))}
  get award(){
    if(this.peer)return this.wins===this.losses?'打平了！':this.wins>this.losses?'后手赢了':'先手赢了';
    if(this.avg<=12) return '端水大师';
    if(this.avg<=43) return '金牌分餐师';
    if(this.avg<=100) return '分得挺匀';
    const d=this.cuts.reduce((v,c)=>v+c.left-500,0);
    if(Math.abs(d)<100) return '左右为难';
    return d>0?'偏爱小橘':'偏爱小黑';
  }
  get cta(){return this.mode==='aim'?'点一下，切！':this.mode==='receipt'?(this.peer?'单人再玩':'再来一局'):this.round===2?(this.peer?'看胜负':'看成绩单'):'下一份'}
  get heading(){
    if(this.mode==='receipt')return this.award;
    if(this.mode==='result')return this.current.diff?'差了'+fmt(this.current.diff):'完美平分！';
    if(this.peer)return '换你来切';
    return this.last?'再试一刀':'一刀平分';
  }
  get sub(){
    if(this.mode==='receipt')return this.peer?'先手 '+this.losses+' ∶ '+this.wins+' 后手  ·  逐份比差距':this.count+' 刀 · 每份最佳平均差 '+fmt(this.avg);
    if(this.mode==='result'){
      const {left,right,diff}=this.current;
      const cat=left<right?'小橘':'小黑';
      if(this.peer)return this.guide+' · 对手差 '+fmt(this.peer[this.round].diff);
      if(this.improved)return '刷新纪录 · '+(diff<=10?'两只都满意':'比上次更均匀');
      if(this.best.diff<this.current.diff)return '已保留最佳 · 差 '+fmt(this.best.diff);
      if(diff<=10)return '两只猫同时打起了呼噜';
      if(diff<50)return cat+'正在数碎屑';
      if(diff<160)return cat+'要求重称';
      if(diff<400)return cat+'正盯着你的手';
      if(diff<730)return cat+'准备分家';
      return cat+'只分到了香味';
    }
    if(this.peer)return food[this.round]+' · 对方首刀差 '+fmt(this.peer[this.round].diff);
    if(this.last)return '上刀差 '+fmt(this.last.diff)+' · '+(this.last.left<500?'往右切':'往左切');
    return ['能切出两个 50% 吗？','第 2 份 · 牛角包','最后一份 · 草莓蛋糕'][this.round]
  }
  get label(){
    const basic=this.heading+'，'+this.sub+(this.sub.endsWith('？')?'':'。');
    if(this.mode==='aim')return basic+'红线移动时，轻点平分'+food[this.round]+'。';
    return basic+(this.mode==='result'?[this.current]:this.cuts).map(c=>'橘猫 '+fmt(c.left)+'，黑猫 '+fmt(c.right)).join('。');
  }
  advance(dt){if(Number.isFinite(dt)&&dt>0)this.ms+=dt}
  alternate(){
    if(!this.alt||!this.ready)return false;
    if(this.mode==='receipt'){
      const peer=this.first.slice();this.start(this.games);this.peer=peer;
    }else{this.mode='aim';this.ms=0;this.improved=false}
    return true;
  }
  tap(at=this.marker,reverse=this.phase>1){
    if(this.mode==='aim'){
      const hit=this.measure(this.round,limit(at,0,1),reverse);
      this.count++;
      this.improved=!!this.best&&hit.diff<this.best.diff;
      if(!this.best||this.improved)this.cuts[this.round]=hit;
      if(!this.first[this.round])this.first.push(hit);
      this.last=hit;this.mode='result';
    }else if(this.mode==='result'){
      if(!this.ready)return false;
      if(this.round===2)this.mode='receipt';
      else {this.round++;this.mode='aim';this.last=null;this.improved=false}
    }else{
      if(!this.ready)return false;
      this.start(this.games+1)
    }
    this.ms=0;return true
  }
}
const api={Bakery,fmt,portion,limit,food};
if(typeof module==='object' && module.exports)module.exports=api;else root.BakeryGame=api
})(typeof window!=='undefined'?window:globalThis);
