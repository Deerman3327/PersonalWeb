/* Fog prints. The coverage grid and capsule interpolation are independent of screen pixel density. */
(function(){
'use strict';
const sites=['雪山来信','浅海漫游','枫叶来客','星海鲸歌'],W=420,H=748;
const dark='#173950',teal='#186e67',paper='#fffbef',frame='#8a593d';
const L=16,T=90,w=388,h=485,cols=80,rows=100;
function box(c,x,y,width,height,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,width,height,r);c.fill()}
function oval(c,x,y,r,s,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,0,0,Math.PI*2);c.fill()}
function text(c,x,y,txt,size,color=dark,heavy=700){c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=heavy+' '+size+'px system-ui,"Noto Sans CJK SC",sans-serif';c.fillText(txt,x,y,396)}
function stroke(c,p,col,w){c.beginPath();p(c);c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function frost(api){
 const fog=api.canvas(w*2,h*2),f=fog.getContext('2d');f.scale(2,2);
 // A separate visual random stream keeps the reveal order unaffected.
 let seed=9031,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const grad=f.createLinearGradient(0,0,w,h);
 grad.addColorStop(0,'#eff8ffed');grad.addColorStop(.55,'#a8c5d7eb');grad.addColorStop(1,'#e9eef2e6');f.fillStyle=grad;f.fillRect(0,0,w,h);
 for(let n=0;n<10500;n++){
  const x=rand()*w,y=rand()*h,r=rand()**5*1.45+.22;
  oval(f,x,y,r,r,n%2?'#fff8':'#37587a13')
 }
 for(let i=0;i<310;i++){
  let x=rand()*w,y=rand()*h,r=rand()**3*5+.8,s=r*(1+rand()*.4);
  if(i%11===4)stroke(f,c=>{c.moveTo(x,y);c.lineTo(x+rand()*1.5,y-r*11)},'#fffffe40',r*.87);
  oval(f,x,y,r,s,'#415c784d');oval(f,x,y+.19*s,.88*r,.88*s,'#ddedfbba');oval(f,x-r*.25,y-s*.46,r*.38,s*.28,'#ffffffd9')
 }
 return fog
}
globalThis.Arcade.clean=function(api){
 const stage=Math.min(2,Math.max(0,api.stage|0));
 // Local window coordinates. Alternate mirrors reveal each scene a different way.
 const axes=['左右双刷','上下双刷','中心双刷','四向齐刷'];
 const dew=[
   [[65,77],[132,239],[65,399]],
   [[48,148],[154,62],[239,170],[332,58]],
   [[59,54],[181,139],[67,264],[142,419],[286,278]],
   [[56,57],[139,142],[46,206]]
 ];
 // Four constellations: envelope, fish, maple leaf, dipper.
 const paths=[
   [[51,145],[194,254],[337,145],[337,352],[51,352],[51,145]],
   [[55,156],[234,327],[338,227],[232,129],[55,323],[55,156]],
   [[193,418],[192,341],[48,245],[145,250],[195,72],[244,250],[337,245],[192,341]],
   [[44,109],[118,126],[167,204],[167,300],[209,399],[332,345],[296,234]]
 ];
 const art=api.art.views,cover=frost(api),mask=api.canvas(w*2,h*2),m=mask.getContext('2d');
 const order=[0,1,2,3],cells=new Uint8Array(rows*cols);
 let resumeAt,round=0,t=0,sec=0,progress=0,n=0,points=0,drag=null,start=false,phase=0,show=0,flecks=[],note=0,prev=0,strokes=0;
 const place=()=>order[round];
 const goals=()=>stage===1?dew[round]:paths[round];
 let picked=0,collected=new Set();
 function copies(x,y){
   if(stage!==1)return [[x,y]];
   const pair=[[x,y]];
   if(round===0||round===3)pair.push([w-x,y]);
   if(round===1||round===3)pair.push([x,h-y]);
   if(round>1)pair.push([w-x,h-y]);
   return pair
 }
 function hit(a,b,x,y,u,v,r){
   const dx=x-a,dy=y-b;
   const k=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy||1)));
   return Math.hypot(a+k*dx-u,b+k*dy-v)<r?k:-1
 }
 function collect(a,b,x,y){
   const points=goals();
   if(stage===1){
     for(const [j,point] of points.entries()){
       if(collected.has(j))continue;
       const twins=copies(...point);
       if(twins.some(([u,v])=>hit(a,b,x,y,u,v,39)>=0)){
         for(const [u,v] of twins)clear(u,v,u,v,67);
         collected.add(j);picked++
       }
     }
   }else{
     // One coalesced touchmove can cross several successive targets.
     // Only count them in the order the finger passed over them.
     let last=-1;
     while(picked<points.length){
       const [u,v]=points[picked],at=hit(a,b,x,y,u,v,37);
       if(at<0||at<last)break;
       clear(u,v,u,v,69);last=at;picked++
     }
   }
 }
 function targets(c){
   const points=goals();
   c.save();c.translate(L,T);
   if(stage===1){
     for(const [i,pt] of points.entries()){
       if(collected.has(i))continue;
       for(const [u,v] of copies(...pt)){
          const br=16+Math.sin(t*3+i)*1.5;
          oval(c,u,v,br+7,br+7,'#fffff783');
          oval(c,u,v,br+2,br+2,paper);oval(c,u,v,br,br,'#147b99');
          oval(c,u,v+3,br*.77,br*.69,'#52cfe3');
          oval(c,u-5,v-6,4,4,'#fffffe');
          oval(c,u+5,v+6,3,2,'#defcff')
       }
     }
   }else{
     if(picked>1){
       stroke(c,d=>{d.moveTo(...points[0]);for(let i=1;i<picked;i++)d.lineTo(...points[i])},'#fff3c3e0',4)
     }
     c.save();c.setLineDash([4,8]);
     stroke(c,d=>{d.moveTo(...points[Math.max(0,picked-1)]);for(let j=Math.max(picked,1);j<points.length;j++)d.lineTo(...points[j])},'#45647c9c',3);
     c.restore();
     for(let j=points.length-1;j>=0;j--){
       if(j===picked)continue;
       const [x,y]=points[j];
       if(j<picked){
         // On a closed shape the origin doubles as a later target.
         if(points.slice(picked).some(p=>p[0]===x&&p[1]===y))continue;
         oval(c,x,y,11,11,'#b9761e');
         c.save();c.translate(x,y);c.beginPath();
         for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?4.3:9;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
         c.closePath();c.fillStyle='#fff7b5';c.fill();c.restore()
       }else{oval(c,x,y,16,16,'#ffffffed');text(c,x,y,j+1+'',17,dark,800)}
     }
     if(picked<points.length){
       const [x,y]=points[picked],rad=31+Math.sin(t*5)*3;
       oval(c,x,y,rad,rad,'#fff2b480');oval(c,x,y,26,26,paper);oval(c,x,y,24,24,'#ed9326');
       text(c,x,y,picked+1+'',27,paper,900)
     }
   }
   c.restore()
 }
 function wipe(x,y,rad){
   const unit=w/cols;
   for(let j=Math.max(0,Math.floor((y-rad)/unit));j<Math.min(rows,Math.ceil((y+rad)/unit));j++){
    for(let i=Math.max(0,Math.floor((x-rad)/unit));i<Math.min(cols,Math.ceil((x+rad)/unit));i++){
      const k=j*cols+i;
      if(!cells[k]&&((i+.5)*unit-x)**2+((j+.5)*unit-y)**2<rad*rad){cells[k]=1;n++}
    }
   }
 }
 function clear(a,b,x,y,r){
    m.save();m.globalCompositeOperation='destination-out';m.scale(2,2);
    for(let rr of [r+5,r])stroke(m,c=>{c.moveTo(a,b);c.lineTo(x+.01,y+.01)},rr===r?'#000':'#0005',rr*2);
    m.restore();
    let k=Math.ceil(Math.hypot(a-x,b-y)/8)||1;
    for(let i=0;i<=k;i++)wipe(a+(x-a)*i/k,b+(y-b)*i/k,r)
 }
 function prepare(){
   picked=0;collected.clear();cells.fill(0); n=sec=show=progress=strokes=prev=note=phase=0;start=false;drag=null;resumeAt=null;flecks=[];
   m.clearRect(0,0,mask.width,mask.height);m.drawImage(cover,0,0);const y=[202,156,183,164][place()];
   clear(147,y+12,212,y-8,38);clear(174,y+30,220,y+16,35);
   progress=stage?0:Math.floor(n*100/(cols*rows));
 }
 prepare();
 function rub(x,y){
    x=Math.max(0,Math.min(w,x-L));y=Math.max(0,Math.min(h,y-T));
    let old=n,a=drag?.x??x,b=drag?.y??y;
    if(stage){
      const from=copies(a,b);
      for(const [i,to] of copies(x,y).entries())clear(...from[i],...to,stage===1?41:47);
      collect(a,b,x,y)
    }else clear(a,b,x,y,51);
    drag={x,y};
    progress=stage?Math.round(100*picked/goals().length):Math.floor(n*100/(cols*rows));
    if(progress>=prev+10){prev=Math.floor(progress/10)*10;api.tone([392,440,523,587,659,784,880,1046,1175][Math.min(8,prev/10-1)],.23,'sine',.083);api.buzz(7)}
    if(n>old+8&&t>note){
     note=t+.054;
     for(let i=0;i<4;i++)flecks.push({x,y,dx:70*Math.sin(i*1.2+t*21),dy:-50-25*i,u:0})
    }
    if(stage?picked===goals().length:progress>=90){
      phase=1;drag=null;progress=100;show=0;
      const stars=strokes<=1?3:strokes<=3?2:1;
      points+=stars;api.sound('perfect');api.buzz(18)
    }
 }
 function down(x,y){
    if(phase===1&&show>.48&&x>40&&x<380&&y>=640&&y<736){
      if(round===3){phase=2;api.finish({title:points===12?'一笔擦亮四景':'四张明信片',score:points,detail:'共收集 '+points+' / 12 颗星 · 每扇窗一笔擦完得 3 星'})}
      else {round++;prepare();api.sound('go')}
      return
    }
    if(phase||x<4||y<T-9||y>T+h+8)return;
    if(!round&&!strokes)api.start();if(!resumeAt||Math.hypot(x-L-resumeAt.x,y-T-resumeAt.y)>55)strokes++;
    resumeAt=null;start=true;api.sound('pop');rub(x,y)
 }
 function move(x,y){if(drag)rub(x,y)}
 function up(x,y,cancel=false){
    if(drag&&cancel)resumeAt={...drag};
    else if(drag&&Number.isFinite(x)&&Number.isFinite(y))rub(x,y);
    drag=null
 }
 function step(dt){
   t+=dt;if(phase)show+=dt;else if(start)sec+=dt;
   for(let i=flecks.length-1;i>=0;i--){let a=flecks[i];a.u+=dt;a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=365*dt;if(a.u>.51)flecks.splice(i,1)}
 }
 function draw(c){
   c.fillStyle='#f9f1de';c.fillRect(0,0,W,H);
   text(c,210,33,phase?sites[place()]:stage===1?axes[round]+' · 擦掉水珠':stage===2?'一笔星图 · 连到 '+goals().length+' 号':start?'擦到 90% 就能看全景':'雾后面藏着什么？',25,dark,800);
   for(let i=0;i<4;i++){box(c,140+i*36,62,30,6,3,i<round||i===round&&phase?teal:i===round?'#e79048':'#dfd6be')}
   box(c,8,T-8,w+16,h+16,18,'#ba8762');box(c,12,T-4,w+8,h+8,14,frame);
   c.save();c.beginPath();c.roundRect(L,T,w,h,11);c.clip();
   let iw=art.width/2,ih=art.height/2,p=place(),z=phase?1+.055*(1-Math.exp(-show*2)):1;
   c.drawImage(art,(p%2)*iw+3,Math.floor(p/2)*ih+3,iw-6,ih-6,L-w*(z-1)/2,T-h*(z-1)/2,w*z,h*z);
   c.globalAlpha=phase?Math.max(0,1-show*2.7):1;c.drawImage(mask,L,T,w,h);c.globalAlpha=1;
   if(!start&&!stage){
     const x=202+75*Math.sin(t*2.4),y=T+344-18*Math.sin(t*4.8);
     stroke(c,c=>{c.moveTo(120,y+2);c.quadraticCurveTo(203,y-14,300,y+6)},'#ffffffa8',8);
     oval(c,x,y,28,28,'#ffffff48');oval(c,x,y,15,15,paper)
   }
   if(stage&&!phase)targets(c);
   if(resumeAt){
     let a=resumeAt;oval(c,a.x+L,a.y+T,26,26,'#ffffffad');oval(c,a.x+L,a.y+T,14,14,teal)
   }
   if(drag){
     const rad=stage===1?40:48;
     for(const [x0,y0] of copies(drag.x,drag.y)){
       let x=L+x0,y=T+y0;oval(c,x,y,rad,rad,'#ddffff36');
       stroke(c,c=>c.arc(x,y,rad,0,Math.PI*2),'#fff9',2.5)
     }
   }
   if(phase){
     for(let i=0;i<26;i++){
       let r=Math.max(0,Math.cos(t*2.5+i))*3.5;
       const x=18+(i*139)%w,y=T+((i*93+620-(p===0?-1:1)*show*19)%h+h)%h;
       oval(c,x,y,r,r,'#fffff3da');
       if(p===3){oval(c,x,y,r*.38,r*3,'#fffa');oval(c,x,y,r*3,r*.38,'#fffa')}
     }
   }
   for(let a of flecks){c.globalAlpha=1-a.u/.51;oval(c,a.x+L,a.y+T,2,4,'#fffe')}c.restore();
   if(!phase){
     box(c,29,605,288,12,6,'#ddd6c2');box(c,29,605,288*progress/100,12,6,teal);
     text(c,360,610,stage?picked+' / '+goals().length+(stage===1?' 组':''):progress+'%',stage===1?18:22,teal);
     const cue=stage===1?(round===3?'一笔可以擦掉四颗':'擦一颗，另一颗也会消失'):stage===2?'跟着数字，滑到 '+(picked+1)+' 号':start?'第 '+(round+1)+' 扇  ·  已擦 '+strokes+' 笔':'滑动手指，擦开水雾';
     text(c,210,660,resumeAt?'从绿点接着擦，不多算一笔':cue,25,teal);
     text(c,210,703,stage?'一笔得 3 星  ·  '+(strokes?'已擦 '+strokes+' 笔':'不计时'):'不计时，试试一笔擦干净',17,dark,500)
   }else{
     const stars=strokes===1?3:strokes<=3?2:1;
     text(c,210,616,(stars===3?'一笔擦亮！':strokes+' 笔擦亮')+'   '+'★'.repeat(stars)+'☆'.repeat(3-stars),23,'#995319',800);
     box(c,50,652,320,68,34,teal);text(c,210,685,round===3?'查看四景成绩':'下一扇窗  ·  '+(round+2)+' / 4',23,paper)
   }
 }
 return {step,draw,down,move,up,pause(){up(null,null,true)},key(k,pressed){if(k===' '&&pressed)down(210,685)}}
}
})();
