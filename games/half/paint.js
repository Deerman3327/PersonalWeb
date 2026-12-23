/* Single-canvas renderer. Game units use an independent 480 × 960 stage. */
(function(root){
'use strict';
const {fmt,limit} = (typeof module==='object' && module.exports)?require('./game.js'):root.BakeryGame;
const ink='#432016',paper='#fff5df',orange='#ef7d00',red='#e64029',tau=Math.PI*2;
const ease=u=>1-Math.pow(1-limit(u,0,1),3);
function layout(w,h,inset={}){
 const x0=inset.left||0,x1=w-(inset.right||0),y0=inset.top||0,y1=h-(inset.bottom||0);
 const k=Math.min((x1-x0)/480,(y1-y0)/960);
 return {x:(x0+x1-480*k)/2,y:(y0+y1-960*k)/2,k};
}
function draw(c,a,atlas,g,stage,settings={}){
 const {x,y,k}=stage,quiet=!!settings.quiet;
 const progress=g.ms, result=g.mode==='result',receipt=g.mode==='receipt', index=g.round;
 const t=quiet?0:progress/1000, pop=quiet?1:ease(progress/330);
 const split=result?pop:0,food=atlas.food[index].box;
 const ox=240,oy=591, current=g.current;
 const dot=(x,y,r,fill,stroke,w=2)=>{
   c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=fill;c.fill();
   if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 };
 function type(s,x,y,size,color=ink,bold=1.7,max=440,family='"Arial Rounded MT Bold","Arial","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'){
   c.save();c.font='700 '+size+'px '+family;c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.lineWidth=bold;
   if(bold)c.strokeText(s,x,y,max);c.fillText(s,x,y,max);c.restore()
 }
 function line(points,color,width,fill=false){
   c.beginPath();for(let i=0;i<points.length;i+=2)if(i===0)c.moveTo(points[i],points[i+1]);else c.lineTo(points[i],points[i+1]);
   if(fill){c.closePath();c.fillStyle=color;c.fill()}
   else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 function capsule(x,y,w,h,r,fill,border,width=3){
   c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fillStyle=fill;c.fill();
   if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
 }
 function glint(x,y,r){
   c.save();c.translate(x,y);c.scale(r,r*1.26);c.beginPath();c.moveTo(0,-1);
   c.quadraticCurveTo(.13,-.14,1,0);c.quadraticCurveTo(.13,.14,0,1);c.quadraticCurveTo(-.13,.14,-1,0);c.quadraticCurveTo(-.13,-.14,0,-1);c.closePath();
   c.lineWidth=.18;c.fillStyle='#ffbd19';c.fill();c.strokeStyle='#82300a';c.stroke();
   dot(0,0,.21,'#fff9c5');c.restore()
 }
 function accents(cx,y,d){
   for(const dir of [-1,1]){
     c.save();c.translate(cx+dir*d,y);c.scale(dir,1);
     for(let j=-1;j<=1;j++)line([1,j*10,19-Math.abs(j)*4,j*22],orange,7.3);
     c.restore()
   }
 }
 function caption(){
   let s=g.heading;
   c.save(); c.translate(240,72);
   if((result||receipt)&&pop<1){const v=1+.075*Math.sin(pop*Math.PI);c.scale(v,v)}
   const numerals=result&&current.diff!==0;
   const size=numerals?60:(s.length>4?55:69);
   const family='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
   c.font='700 '+size+'px '+family;
   const natural=c.measureText(s).width, mw=Math.min(333,natural+(s.length-1)*4);
   accents(0,0,mw/2+19);
   if(!numerals){
     let step=size+5;
     Array.from(s).forEach((char,i)=>{
       c.save();c.translate((i-(s.length-1)/2)*step,[1,-1.7,-1,1.5,0][i]);c.rotate([-.059,-.027,.02,.058,.01][i]);
       type(char,0,0,size,ink,s==='一刀平分'?4.2:1.6,step,family);c.restore()
     })
   }else type(s,0,0,size,ink,1.8,333);
   c.restore();
   type(g.sub,240,136,g.sub.length>14?22:25,ink,.7,406);
   for(let i=0;i<3;i++){
     const x=240+(i-1)*28;
     if(g.cuts[i]?.diff<=10)glint(x,177,9);
     else dot(x,177,6.8,i<=index?ink:paper,ink,2.2)
   }
 }
 function head(n){
   let dir=n?1:-1, mood=0;
   if(result && (quiet||progress>95))mood=current.diff<=10||(n?current.right:current.left)>500?1:2;
   if(receipt)mood=1;
   const b=atlas.cat[mood*2+n].box, w=receipt?169:190,h=w*b[3]/b[2];
   const wobble=result||receipt?0:(g.marker-.5)*.105;
   const bounce=quiet?0:result?(mood===1?-17:6)*Math.sin(pop*Math.PI):3*Math.cos(t*2.7+n);
   c.save();
   c.translate(240+dir*(receipt?87:98), (receipt?365:410)+bounce);
   c.rotate((receipt?dir*.045:dir*.113)+wobble);
   c.drawImage(a.cat,...b,-w/2,-h,w,h);
   c.restore();
   if(mood===2){
     const xx=n?433:46, yy=229+1.7*Math.sin(t*3);
     c.save();c.translate(xx,yy);c.scale(dir,1);
     c.beginPath();c.moveTo(-7,19);c.lineTo(-1,8);c.bezierCurveTo(-24,5,-13,-17,-2,-11);
     c.bezierCurveTo(4,-27,24,-15,19,-6);c.bezierCurveTo(35,-1,18,16,11,7);c.closePath();
     c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.restore()
   }else{
     glint(n?385:95,(receipt?204:219)+2*Math.sin(t*2.4),9+1.8*Math.cos(t*4+n));
     glint(n?451:28,304,7+1.5*Math.sin(t*3+n))
   }
 }
 function speech(x,value,d){
   const sc=quiet?1:ease((progress-88)/225);
   if(sc<=0)return;
   c.save();c.translate(x,423);c.scale(sc,sc);
   capsule(-74,-31,148,62,31,paper,ink,3.8);
   c.beginPath();c.moveTo(-d*26,28.2);c.quadraticCurveTo(-d*21,40,-d*7,44);
   c.lineTo(-d*10,28.2);c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();
   type(fmt(value),0,1,34,ink,1.5,128);c.restore()
 }
 function aimLine(bx,bh){
   c.save(); let r=222, span=Math.min(153,Math.sqrt(Math.max(0,(r-34)**2-(bx-240)**2))-15);
   let top=oy-span,bot=oy+span;
   c.lineCap='round';c.setLineDash([13,9]);
   line([bx,top,bx,bot],'#fffdf7',8.4);line([bx,top,bx,bot],'#eb201c',5.1);c.setLineDash([]);
   for(const d of [-1,1]){
     let j=oy+d*(span+6+1.8*Math.sin(t*6));
     const p=[bx,j,bx-10,j+14*d,bx+10,j+14*d,bx,j];
     line(p,'#fffff1',4.5);line(p,'#e4221b',0,true);
   }
   c.restore()
 }
 function dish(){
   const [sx,sy,sw,sh]=food;
   const w=[367,355,302][index], h=w*sh/sw;
   const cut=result?current.x:g.marker;
   const cx=ox-w/2+cut*w,cy=oy+(index===2?2:0);
   c.save();
   if(!quiet&&!result && index && progress<330)c.translate(0,13*(1-pop));
   for(const d of (result?[-1,1]:[0])){
     c.save();
     c.translate(d*split*11,split*9-5*Math.sin(split*Math.PI));
     c.translate(cx,cy);c.rotate(split*d*.042);c.translate(-cx,-cy);
     if(d){
       c.beginPath();c.rect(d<0?cx-500:cx,cy-300,500,600);c.clip();
     }
     c.translate(ox,cy);if(g.flip(index))c.scale(-1,1);
     c.drawImage(a.food,sx,sy,sw,sh,-w/2,-h/2,w,h);
     c.restore()
   }
   if(!result){
     if(current) {
       const prev=ox+(current.x-.5)*w;
       c.save();c.setLineDash([5,7]);line([prev,oy-h/2-10,prev,oy+h/2+10],'#fff6dd',6);
       line([prev,oy-h/2-10,prev,oy+h/2+10],'#307d72',3.1);c.restore();
       capsule(prev-36,oy+h/2+12,72,32,15,'#247367','#12463c',1.8);
       type('上刀',prev,oy+h/2+27,19,paper,.75,60);
     }
     aimLine(cx,h)
   }
   else if(!quiet&&progress<560){
     const u=progress/560;c.globalAlpha=1-u;
     for(let i=0;i<14;i++){
       let v=(i%2?1:-1)*(20+i*4);
       let yy=cy+((i*23)%71)-29-(80+(i%4)*52)*u+310*u*u;
       dot(cx+v*u,yy,2.8+(i%3),i%3?'#f5aa2c':'#fff1ac','#ae580d',.9)
     }
     c.globalAlpha=1;
     if(progress<105){c.globalAlpha=1-progress/105;line([cx,cy-h/2-14,cx,cy+h/2+14],'#fff8d8',10);c.globalAlpha=1}
   }
   c.restore()
 }
 function ticket(){
   c.save();c.translate(0,(1-pop)*27);
   const l=42,r=438,top=362,bottom=801;
   function edge(x,y,dx,dy,n){
     const nx=dy/n,ny=-dx/n;
     for(let i=0;i<n;i++){
       let x0=x+dx*i/n,y0=y+dy*i/n;
       c.quadraticCurveTo(x0+dx/2/n+nx*.58,y0+dy/2/n+ny*.58,x0+dx/n,y0+dy/n)
     }
   }
   for(let z=1;z>=0;z--){
     c.save();c.translate(0,z*8);c.beginPath(); c.moveTo(l,top);edge(l,top,r-l,0,12);edge(r,top,0,bottom-top,14);
     edge(r,bottom,l-r,0,12);edge(l,bottom,0,top-bottom,14);c.closePath(); c.fillStyle=z?'#c38a52':paper;c.fill();
     if(!z){c.strokeStyle='#733608';c.lineWidth=3.5;c.stroke()}
     c.restore()
   }
   if(!g.peer)type('平分成绩单',240,407,33,ink,.8);
   else{type('先手',235,408,26,ink,.6);type('后手',365,408,26,ink,.6);type('差距',114,408,24,ink,.6)}
   if(!g.peer)for(const d of [1,-1]){
     c.save();c.translate(240+d*120,407);c.scale(d,1);c.rotate(-.6);
     line([-13,1,23,1],'#aa5712',2.8);
     for(let j=0;j<3;j++)for(let sign of [-1,1]){
       c.beginPath();c.ellipse(j*10-2,sign*6,7,3.5,sign*.94,0,tau);c.fillStyle='#c77d20';c.fill()
     }
     c.restore()
   }
   const best=Math.min(...g.cuts.map(s=>s.diff));
   for(let i=0;i<3;i++){
     const row=g.cuts[i],Y=445+i*116;
     c.setLineDash([7,7]);line([59,Y,421,Y],'#b2774f',2.3);c.setLineDash([]);
     const b=atlas.food[i].box,h=Math.min(82,110*b[3]/b[2]),w=h*b[2]/b[3];
     c.drawImage(a.food,...b,122-w/2,Y+58-h/2,w,h);
     if(g.peer){
       const opponent=g.peer[i].diff;
       type(fmt(opponent),235,Y+59,27,opponent<row.diff?'#b82c0d':ink,1,104);
       type('∶',300,Y+58,22,ink,.7,16);
       type(fmt(row.diff),365,Y+59,27,row.diff<opponent?'#b82c0d':ink,1,101);
       continue
     }
     const color=row.diff===best?'#bc381e':ink;
     type(fmt(row.left),239,Y+59,27,color,1.1,101);
     type('∶',302,Y+56,25,color,1.1,20);
     type(fmt(row.right),365,Y+59,27,color,1.1,101);
     if(row.diff===best)glint(71,Y+24,8)
   }
   c.restore()
 }
 function hint(){
   if(!result)return;
   const reveal=quiet?1:ease((progress-175)/225);if(!reveal)return;
   c.save();c.globalAlpha=reveal;
   const win=current.diff<=10, text=g.peer?'每份只切一次':g.guide;
   const wd=Math.max(165,text.length*22+30);
   const color=win?'#146455':ink;
   capsule(240-wd/2,748,wd,42,21,win?'#fff0a8':paper,color,2.4);
   type(text,240,768,21,color,.65,wd-16);
   c.restore();
   if(!quiet&&progress<1210&&(win||g.improved)){
     const v=limit((progress-80)/1130,0,1);
     c.save();c.globalAlpha=Math.sin(Math.PI*v);
     for(let i=0;i<(win?14:7);i++){
       const r=(i+1)*2.4,px=240+Math.cos(r)*(103+111*v),py=539+Math.sin(r)*(61+86*v)-v*116;
       glint(px,py,(i%3)*2+7)
     }
     c.restore()
   }
 }
 function button(){
   const lift=quiet||result||receipt?0:Math.sin(t*3.4)*1.6;
   function item(cx,w,primary,txt,key){
     const dep=settings.press===key?6:0;
     c.save();c.translate(cx,883+lift);
     capsule(-w/2,-39,w,85,42,primary?'#aa3621':'#cf9f65',ink,4);
     c.translate(0,dep);
     capsule(-w/2,-48,w,84,42,primary?red:paper,ink,4);
     c.beginPath();c.moveTo(-w/2+20,-24);c.quadraticCurveTo(-w/2+31,-39,-w/2+47,-39);c.lineTo(w/2-44,-39);
     c.strokeStyle=primary?'#ff8262':'#ffffff';c.lineWidth=3.5;c.stroke();
     type(txt,0,-7,w<220?30:41,primary?'#fff4d9':ink,w<220?.9:1.25,w-30);
     c.restore()
   }
   if(g.alt){
     item(141,179,false,g.alt,'alt');item(339,179,true,g.cta,'main')
   }else item(240,332,true,g.cta,'main');
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.translate(x,y);c.scale(k,k);
 caption();
 if(receipt){
   ticket();head(0);head(1)
 }else{
   const b=atlas.plate[0].box;
   c.save();c.globalAlpha=.26;c.drawImage(a.plate,...b,16,379,448,448);c.restore();
   c.drawImage(a.plate,...b,16,367,448,448);
   head(0);head(1);dish();
   if(result){hint();speech(121,current.left,-1);speech(359,current.right,1)}
 }
 if(!g.ready)c.globalAlpha=.3+.69*limit(progress/330,0,1);
 button();c.restore()
}
function cloth(c,art,w,h,k){
 const s=Math.max(190,Math.round(405*k)); 
 c.fillStyle='#fff1c9';c.fillRect(0,0,w,h);
 for(let py=0;py<h;py+=s)for(let px=0;px<w;px+=s)c.drawImage(art.cloth,px,py,s,s)
}
const api={layout,draw,cloth};
if(typeof module==='object' && module.exports)module.exports=api;else root.BakeryPaint=api;
})(typeof window!=='undefined'?window:globalThis);
