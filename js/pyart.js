/* ===================== ภาพพิกเซลธีม Pythonia (พอร์ตจากหน้าไตเติล Pythonia) =====================
   ใช้บนหน้าแรกของเว็บรายวิชา · วาดลงแคนวาส #pyArt */
(function(){
const $=id=>document.getElementById(id);
const PS=2,LW=400,LH=225;
function mkCv(){const c=document.createElement('canvas');c.width=LW*PS;c.height=LH*PS;return c}
function P_(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x)*PS,Math.round(y)*PS,Math.max(1,Math.round(w))*PS,Math.max(1,Math.round(h))*PS)}
function disc(g,cx,cy,r,c){for(let dy=-r;dy<=r;dy++){const dx=Math.floor(Math.sqrt(r*r-dy*dy));P_(g,cx-dx,cy+dy,dx*2+1,1,c)}}
function dith(g,y,c,step){for(let x=(y%2);x<LW;x+=step)P_(g,x,y,1,1,c)}
function hsh2(a,b){let h=(a*374761393+b*668265263);h=(h^(h>>13))*1274126177;return (h^(h>>16))>>>0}

function smoke(g,x,base,h,w){
  for(let i=0;i<h;i++){
    const t=i/h,ww=Math.round(w*(0.5+t*1.9)),ox=Math.round(Math.sin(i*0.18)*t*11);
    const c=t<0.3?'#4A4A52':t<0.6?'#5E5E66':t<0.85?'#74747C':'#8A8A90';
    P_(g,x+ox-Math.floor(ww/2),base-i,ww,1,c);
    if(i%5===0)P_(g,x+ox-Math.floor(ww/2),base-i,Math.max(1,Math.round(ww*0.3)),1,'#9A9AA0')}}

function winGrid(g,x,y,w,h,lit,dark,on){
  for(let j=2;j<h-2;j+=4)for(let i=2;i<w-2;i+=4){
    const k=hsh2(x+i,y+j)%10;
    P_(g,x+i,y+j,2,2,(k<on)?lit:dark)}}

function ruinTower(g,x,base,w,h,col,col2,lit,broken){
  for(let i=0;i<h;i++){
    let ww=w;
    if(broken&&i<broken){ww=Math.max(2,w-Math.round((broken-i)*(w/(broken*1.6))*(1+(hsh2(x,i)%3)*0.2)))}
    P_(g,x,base-h+i,ww,1,col);
    P_(g,x+ww-Math.max(1,Math.round(w*0.22)),base-h+i,Math.max(1,Math.round(w*0.22)),1,col2)}
  winGrid(g,x,base-h+(broken||0)+1,w,h-(broken||0)-1,lit,col2,3);
  if(broken){for(let r=0;r<3;r++){const rx=x+2+((hsh2(x,r)%Math.max(1,w-4)));
    P_(g,rx,base-h-2-(hsh2(x,r+9)%4),1,4,'#2A3142')}}}

function spire(g,x,base,h){
  for(let i=0;i<h;i++){
    const t=i/h,w=Math.round(4+t*16);
    P_(g,x-Math.floor(w/2),base-h+i,w,1,'#16181F');
    P_(g,x+Math.floor(w/2)-Math.max(1,Math.round(w*0.3)),base-h+i,Math.max(1,Math.round(w*0.3)),1,'#0D0F14');
    if(i%9===0)P_(g,x-Math.floor(w/2),base-h+i,w,1,'#24262E');
    if(i%9===4)P_(g,x-Math.floor(w/2)+1,base-h+i,Math.max(1,w-2),1,'#3A1418')}
  P_(g,x-7,base-h-9,14,9,'#1A1C24');P_(g,x-9,base-h-6,18,3,'#22242C');
  disc(g,x,base-h-5,3,'#FF3B30');disc(g,x,base-h-5,2,'#FF8A80');
  for(let i=0;i<5;i++){P_(g,x-10-i*3,base-h+6+i*7,2,1,'#FF3B30');P_(g,x+9+i*3,base-h+10+i*7,2,1,'#FF3B30')}}

function optimus(g,x,base,s){
  const W='#D8DCE2',W2='#AEB4BE',D='#5A6070',R='#FF3B30';
  P_(g,x-5*s,base-9*s,4*s,9*s,W2);P_(g,x+1*s,base-9*s,4*s,9*s,W);
  P_(g,x-6*s,base-1*s,6*s,2*s,D);P_(g,x,base-1*s,6*s,2*s,D);
  P_(g,x-6*s,base-22*s,12*s,13*s,W);P_(g,x+2*s,base-22*s,4*s,13*s,W2);
  P_(g,x-6*s,base-16*s,12*s,1*s,D);
  P_(g,x-3*s,base-19*s,6*s,3*s,R);
  P_(g,x-10*s,base-22*s,4*s,11*s,W2);P_(g,x+6*s,base-22*s,4*s,11*s,W2);
  P_(g,x-10*s,base-12*s,4*s,3*s,D);P_(g,x+6*s,base-12*s,4*s,3*s,D);
  disc(g,x-8*s,base-23*s,3*s,W);disc(g,x+8*s,base-23*s,3*s,W);
  P_(g,x-4*s,base-29*s,8*s,7*s,W);P_(g,x+1*s,base-29*s,3*s,7*s,W2);
  P_(g,x-4*s,base-27*s,8*s,2*s,'#15171C');P_(g,x-3*s,base-27*s,3*s,2*s,R);
  P_(g,x-5*s,base-30*s,10*s,1*s,W2)}

function fortress(g,ox,oy){
  const C='#8E8A80',C2='#6E6A62',C3='#54504A',M='#7E8692',M2='#5E6672',WARM='#FFC46A';
  P_(g,ox,oy+26,112,34,C2);
  for(let i=0;i<112;i+=8)P_(g,ox+i,oy+26,7,34,(hsh2(ox+i,oy)%3)?C2:'#75716A');
  P_(g,ox,oy+26,112,3,C);
  for(let i=0;i<112;i+=14)P_(g,ox+i,oy+22,8,4,C);
  for(let i=0;i<10;i++){const px=ox+6+i*11,ph=hsh2(px,3)%5;
    P_(g,px,oy+30+ph,9,7,M2);P_(g,px,oy+30+ph,9,2,M)}
  P_(g,ox+20,oy+6,22,22,C2);P_(g,ox+20,oy+6,22,2,C);
  P_(g,ox+18,oy+2,26,5,C3);P_(g,ox+22,oy+10,6,7,'#2A3140');P_(g,ox+32,oy+10,6,7,WARM);
  P_(g,ox+29,oy-10,2,12,M);P_(g,ox+25,oy-13,10,4,M2);P_(g,ox+26,oy-12,3,2,'#9FD6F0');
  P_(g,ox+44,oy-6,2,32,M2);for(let i=0;i<4;i++)P_(g,ox+40,oy-4+i*5,10,1,M2);
  P_(g,ox+78,oy+12,18,16,C2);P_(g,ox+78,oy+12,18,2,C);
  P_(g,ox+82,oy+16,4,5,WARM);P_(g,ox+89,oy+16,4,5,'#2A3140');
  P_(g,ox+74,oy+8,26,4,C3);
  P_(g,ox+50,oy+40,16,20,'#3A3630');P_(g,ox+51,oy+41,14,19,'#5A4A38');
  for(let i=0;i<7;i++)P_(g,ox+51,oy+42+i*3,14,1,'#473A2C');
  P_(g,ox+57,oy+49,2,3,WARM);
  P_(g,ox+56,oy+36,4,5,'#2A3140');
  P_(g,ox+6,oy+34,14,18,'#2E5A8C');P_(g,ox+6,oy+34,14,2,'#1E3E64');
  P_(g,ox+10,oy+38,6,2,'#FFD75E');P_(g,ox+12,oy+40,2,4,'#FFD75E');P_(g,ox+9,oy+44,6,2,'#FFD75E');
  P_(g,ox+6,oy+52,14,3,'#1E3E64');
  for(let i=0;i<5;i++){const fx=ox+10+i*22;
    P_(g,fx,oy+20,1,6,M2);disc(g,fx,oy+19,2,'#FFE9A8')}}

function paladinTree(g,x,base){
  P_(g,x-4,base-30,8,30,'#5A4430');P_(g,x-4,base-30,3,30,'#6E5440');
  P_(g,x+2,base-30,2,30,'#453425');
  for(let i=0;i<7;i++)P_(g,x-3,base-27+i*4,5,1,'#453425');
  P_(g,x-9,base-2,18,3,'#4A3828');
  disc(g,x,base-40,16,'#2F6B3C');disc(g,x-13,base-33,11,'#2F6B3C');disc(g,x+13,base-33,11,'#2F6B3C');
  disc(g,x+2,base-52,12,'#2F6B3C');
  disc(g,x-5,base-45,9,'#43874D');disc(g,x-14,base-36,6,'#43874D');disc(g,x+8,base-44,7,'#43874D');
  disc(g,x+12,base-28,7,'#235430');disc(g,x-10,base-27,6,'#235430');
  for(let i=0;i<34;i++){const a=i*0.73,rr2=11+(hsh2(x,i)%13);
    P_(g,x+Math.round(Math.cos(a)*rr2),base-40+Math.round(Math.sin(a)*rr2*0.85),2,1,
      (i%3)?'#59A463':'#1C4826')}}

function rubble(g,x,y,w){
  for(let i=0;i<w;i++){const hh=1+(hsh2(x+i,y)%3);P_(g,x+i,y-hh,1,hh+1,(i%3)?'#6E6A62':'#54504A')}
  for(let i=0;i<4;i++){const rx=x+(hsh2(x,i)%Math.max(1,w-3)),ry=y-2-(hsh2(x,i+5)%3);
    P_(g,rx,ry,3,2,'#8E8A80');P_(g,rx,ry,3,1,'#A6A299')}}

function debris(g,x,y,k){
  if(k===0){P_(g,x,y,7,3,'#2E5A3E');P_(g,x+1,y+1,1,1,'#FFD75E');P_(g,x+4,y+1,1,1,'#FFD75E');
    P_(g,x+2,y-1,1,1,'#9AA6AF')}
  else if(k===1){for(let i=0;i<9;i++)P_(g,x+i,y+Math.round(Math.sin(i*0.8)*2),1,1,'#3A3A42')}
  else{P_(g,x,y,5,4,'#8E9298');P_(g,x,y,5,1,'#B2B6BC');P_(g,x+1,y+1,3,2,'#2A3140')}}

let SCN=null,CLD=null,cloudX=0,tRAF=null,EMB=[];
function buildScene(){
  const c=mkCv(),g=c.getContext('2d');
  const bands=[[0,16,'#17233E'],[16,32,'#1F3052'],[32,48,'#2B4268'],[48,64,'#3B587E'],
    [64,80,'#55708F'],[80,94,'#78849A'],[94,106,'#A48A86'],[106,118,'#C99272'],[118,132,'#E8A86A']];
  bands.forEach(([a,b,col])=>P_(g,0,a,LW,b-a,col));
  bands.slice(1).forEach(([a,,col])=>{dith(g,a-1,col,2);dith(g,a-2,col,4)});
  for(let i=0;i<26;i++){const sx=(i*53)%LW,sy=(i*31)%44;
    P_(g,sx,sy,1,1,(i%4)?'#8FA6C8':'#DCE6F4')}
  disc(g,300,120,15,'#FFDCA2');disc(g,300,120,11,'#FFF0CC');
  for(let i=0;i<7;i++){const a=-0.9+i*0.3;
    g.globalAlpha=.07;g.fillStyle='#FFE2B0';
    g.beginPath();g.moveTo(300*PS,120*PS);
    g.lineTo((300+Math.cos(a)*260)*PS,(120+Math.sin(a)*260)*PS);
    g.lineTo((300+Math.cos(a+0.1)*260)*PS,(120+Math.sin(a+0.1)*260)*PS);
    g.closePath();g.fill();g.globalAlpha=1}
  [[40,58,30],[110,44,38],[200,62,26],[260,38,34],[340,56,30],[160,80,22],[370,86,20]]
    .forEach(([cx,cy,w])=>{
      P_(g,cx-w,cy,w*2,4,'#6E7A92');P_(g,cx-w+3,cy-3,w*2-8,3,'#8E9AB0');
      P_(g,cx-w+9,cy-6,w,3,'#B6B0B4');P_(g,cx-w,cy+4,w*2,2,'#4E5A72')});
  const far=[[8,138,14,44],[26,138,10,30],[40,138,16,56],[60,138,12,38],[78,138,18,48],
    [100,138,10,26],[150,138,14,40],[168,138,20,60],[192,138,12,34],[214,138,16,50],
    [236,138,10,28],[252,138,18,44],[276,138,12,36],[292,138,14,52],[312,138,10,30],
    [330,138,16,42],[352,138,12,26],[368,138,18,38]];
  far.forEach(([x,b,w,hh],i)=>ruinTower(g,x,b,w,hh,'#2E3850','#232B3E','#F2C07A',(i%3===0)?Math.round(hh*0.3):0));
  spire(g,122,138,104);
  smoke(g,46,136,56,3);smoke(g,214,134,44,2);smoke(g,336,136,38,2);
  P_(g,0,136,LW,5,'#4A4740');
  P_(g,0,141,LW,16,'#6E6A62');P_(g,0,157,LW,16,'#625E56');
  for(let i=0;i<LW;i+=7)P_(g,i,141,6,1,'#7E7A72');
  for(let i=0;i<70;i++){const x=(i*37+11)%LW,y=143+((i*23)%28);
    P_(g,x,y,1+(hsh2(x,y)%3),1,'#565249')}
  for(let i=0;i<34;i++){const x=(i*29+5)%LW,y=146+((i*41)%26);
    P_(g,x,y,3,1,'#4F7A3E');P_(g,x+1,y-1,1,1,'#64954E')}
  P_(g,0,120,120,4,'#4A4740');P_(g,0,124,120,3,'#3A3833');
  [14,42,70,98].forEach(px=>{P_(g,px,127,6,14,'#4A4740');P_(g,px,127,2,14,'#5A564E')});
  P_(g,96,120,26,3,'#3A3833');
  for(let i=0;i<6;i++)P_(g,118+i*2,123+i,2,2,'#4A4740');
  const bld=[[150,172,30,22],[196,170,22,18],[232,174,26,16]];
  bld.forEach(([x,b,w,hh],i)=>{
    P_(g,x,b-hh,w,hh,'#5E5A52');P_(g,x+w-6,b-hh,6,hh,'#4A4740');
    P_(g,x,b-hh,w,2,'#75716A');
    winGrid(g,x+1,b-hh+3,w-2,hh-4,'#FFC46A','#39362F',2);
    for(let k=0;k<3;k++)P_(g,x+2+k*8,b-hh-2-(hsh2(x,k)%3),1,3,'#4A4740')});
  rubble(g,140,176,16);rubble(g,186,174,14);rubble(g,258,178,20);rubble(g,96,178,18);
  optimus(g,172,170,1);
  g.globalAlpha=.18;disc(g,172,170,16,'#FF3B30');g.globalAlpha=1;
  fortress(g,286,136);
  P_(g,0,182,LW,10,'#4C5440');P_(g,0,192,LW,33,'#3E4636');
  for(let i=0;i<LW;i+=5)P_(g,i,182,4,1,'#5E6A4A');
  for(let i=0;i<120;i++){const x=(i*31+7)%LW,y=186+((i*17)%34);
    P_(g,x,y,1,2,(i%3)?'#566047':'#46503A')}
  for(let i=0;i<26;i++){const x=(i*47+13)%LW,y=190+((i*29)%30);
    P_(g,x,y,1,3,'#6A7A4E');P_(g,x-2,y+1,1,2,'#6A7A4E');P_(g,x+2,y+1,1,2,'#6A7A4E')}
  for(let i=0;i<9;i++)debris(g,(i*53+20)%LW,196+((i*23)%24),i%3);
  paladinTree(g,36,196);
  rubble(g,220,206,26);rubble(g,300,200,20);
  P_(g,246,208,14,3,'#2A2520');
  disc(g,253,206,4,'#FF7A2A');disc(g,253,207,2,'#FFD75E');
  g.globalAlpha=.22;disc(g,253,205,14,'#FF9A3A');g.globalAlpha=1;
  for(let y=0;y<26;y++){g.fillStyle='rgba(12,20,34,'+((26-y)/26*0.3).toFixed(3)+')';
    g.fillRect(0,(199+y)*PS,LW*PS,PS)}
  return c}
function buildClouds(){
  const c=mkCv(),g=c.getContext('2d');
  [[30,70,34],[120,56,26],[210,74,30],[300,52,24],[360,78,22],[170,92,18],[60,96,16]]
    .forEach(([x,y,w])=>{
      P_(g,x-w,y,w*2,3,'#7E8AA2');P_(g,x-w+4,y-2,w*2-10,2,'#A6B0C4');
      P_(g,x-w+10,y-4,w,2,'#C8C2C6');P_(g,x-w,y+3,w*2,1,'#5E6A82')});
  return c}
function initEmbers(){EMB=[];for(let i=0;i<40;i++)EMB.push({
  x:Math.random()*LW,y:160+Math.random()*60,v:0.12+Math.random()*0.3,
  w:Math.random()*6.28,s:Math.random()<0.25?2:1})}
function titleArt(){
  const cv=$('pyArt');if(!cv)return;
  const g=cv.getContext('2d');
  if(!SCN){SCN=buildScene();CLD=buildClouds();initEmbers()}
  g.imageSmoothingEnabled=false;
  g.clearRect(0,0,cv.width,cv.height);
  g.drawImage(SCN,0,0);
  g.globalAlpha=.9;
  g.drawImage(CLD,Math.round(cloudX),0);g.drawImage(CLD,Math.round(cloudX)-cv.width,0);
  g.globalAlpha=1;
  const t=Date.now();
  const sa=Math.sin(t/2600)*0.5+1.35;
  g.globalAlpha=.13;g.fillStyle='#FF3B30';
  g.beginPath();g.moveTo(122*PS,30*PS);
  g.lineTo((122+Math.cos(sa)*230)*PS,(30+Math.sin(sa)*230)*PS);
  g.lineTo((122+Math.cos(sa+0.045)*230)*PS,(30+Math.sin(sa+0.045)*230)*PS);
  g.closePath();g.fill();g.globalAlpha=1;
  if((t%1400)<700){g.fillStyle='#FF6B60';
    [[40,98],[168,82],[292,90],[352,100]].forEach(([x,y])=>g.fillRect(x*PS,y*PS,PS,PS))}
  g.fillStyle='#FFB05A';
  EMB.forEach(p=>{p.y-=p.v;p.w+=0.03;if(p.y<120){p.y=160+Math.random()*60;p.x=Math.random()*LW}
    const px=p.x+Math.sin(p.w)*3;
    g.globalAlpha=Math.max(0,(p.y-118)/70);
    g.fillRect(Math.round(px)*PS,Math.round(p.y)*PS,p.s*PS,p.s*PS)});
  g.globalAlpha=1;
}

let cloudXv=0, rafId=0;
function frame(){
  const cv=$('pyArt');
  if(cv){ cloudX=(cloudX+.18)%cv.width; try{titleArt()}catch(e){} }
  rafId=requestAnimationFrame(frame)}
window.PY_ART_START=function(){ if(!rafId) frame() };
addEventListener('DOMContentLoaded',()=>{ if($('pyArt')) window.PY_ART_START() });
})();
