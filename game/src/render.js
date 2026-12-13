// ASHDECK rendering: chunky readable shapes, fixed card zones (no text overlap), giant labels.
export const W = 1280, H = 720;
export const PAL = {
  bg:'#171233', bg2:'#241a4d', panel:'#1e1745', ink:'#fff7e6', dim:'#cbb8ff',
  cyan:'#22d3ee', magenta:'#f43f5e', gold:'#fbbf24', ember:'#fb923c', acid:'#a3e635',
  red:'#ef4444', cream:'#fff3d6', cardRed:'#e11d48', cardBlue:'#0284c7', cardGold:'#d97706', cardPurple:'#7c3aed',
};
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
export function pill(c,x,y,w,h,fill,stroke){rr(c,x,y,w,h,h/2);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=3;c.strokeStyle=stroke;c.stroke();}}
export function txt(c,s,x,y,size,color=PAL.ink,align='center',weight=800){
  c.fillStyle=color;c.font=`${weight} ${size}px "Trebuchet MS",Verdana,sans-serif`;
  c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
}
export function wrap(c,s,x,y,maxW,size,color,lh){
  c.font=`700 ${size}px "Trebuchet MS",Verdana,sans-serif`;c.fillStyle=color;
  c.textAlign='center';c.textBaseline='middle';
  const words=s.split(' ');let line='',yy=y;
  for(const w of words){const t=line?line+' '+w:w;
    if(c.measureText(t).width>maxW&&line){c.fillText(line,x,yy);yy+=lh;line=w;}else line=t;}
  if(line)c.fillText(line,x,yy);return yy;
}
export function fitSize(c,s,maxW,start,weight=900){
  let size=start;
  while(size>10){c.font=`${weight} ${size}px "Trebuchet MS",Verdana,sans-serif`;
    if(c.measureText(s).width<=maxW)break;size-=1;}
  return size;
}
// One card face. Fixed zones: cost gem / name / art+big number / rules text / kind strip.
export function drawCard(c,card,x,y,w,h,opts={}){
  const kindCol={atk:PAL.cardRed,blk:PAL.cardBlue,skill:PAL.cardPurple,power:PAL.cardGold}[card.kind];
  const lift=opts.hover?-14:0; y+=lift;
  c.save();
  if(opts.dim)c.globalAlpha=0.55;
  // shadow + body
  rr(c,x+5,y+8,w,h,16);c.fillStyle='rgba(0,0,0,.45)';c.fill();
  rr(c,x,y,w,h,16);c.fillStyle=PAL.cream;c.fill();
  c.lineWidth=opts.hover?6:4;c.strokeStyle=opts.hover?PAL.gold:kindCol;c.stroke();
  // header band
  rr(c,x+4,y+4,w-8,44,12);c.fillStyle=kindCol;c.fill();
  const ns=fitSize(c,card.name+(opts.up?'+':''),w-58,21);
  txt(c,card.name+(opts.up?'+':''),x+w/2+14,y+27,ns,'#ffffff');
  // cost gem
  c.beginPath();c.arc(x+26,y+26,21,0,7);c.fillStyle=PAL.gold;c.fill();
  c.lineWidth=3;c.strokeStyle='#92400e';c.stroke();
  txt(c,String(card.cost),x+26,y+27,26,'#451a03');
  // art box
  rr(c,x+12,y+56,w-24,74,10);
  const g=c.createLinearGradient(x,y+56,x,y+130);g.addColorStop(0,'#2b1b5e');g.addColorStop(1,'#120b33');
  c.fillStyle=g;c.fill();
  txt(c,card.icon,x+w/2-34,y+94,44,'#ffffff');
  const big=opts.big!=null?String(opts.big):'';
  if(big)txt(c,big,x+w/2+38,y+94,52,PAL.gold);
  // rarity + kind
  txt(c,card.rarity.toUpperCase()+' · '+card.kind.toUpperCase(),x+w/2,y+144,13,'#78716c');
  // rules text zone (never overlaps art)
  wrap(c,card.text,x+w/2,y+166,w-26,16.5,'#292524',20);
  if(opts.price!=null){pill(c,x+w/2-52,y+h-40,104,32,'#451a03',PAL.gold);
    txt(c,'🪙 '+opts.price,x+w/2,y+h-23,19,PAL.gold);}
  if(opts.key!=null)txt(c,'['+opts.key+']',x+w-24,y+h-16,14,'#a8a29e');
  c.restore();
  return {x,y:y-lift,w,h};
}
// Hooded deck-keeper hero with a fan of glowing cards.
export function drawHero(c,cx,cy,s=1,t=0){
  c.save();c.translate(cx,cy+Math.sin(t*2)*3);c.scale(s,s);
  // cloak
  const g=c.createLinearGradient(0,-120,0,120);g.addColorStop(0,'#0ea5c9');g.addColorStop(1,'#155e75');
  c.fillStyle=g;c.beginPath();
  c.moveTo(0,-128);c.quadraticCurveTo(72,-110,66,-30);c.quadraticCurveTo(88,60,74,118);
  c.lineTo(-74,118);c.quadraticCurveTo(-88,60,-66,-30);c.quadraticCurveTo(-72,-110,0,-128);c.fill();
  c.lineWidth=5;c.strokeStyle='#083344';c.stroke();
  // hood shadow + eyes
  c.beginPath();c.ellipse(0,-72,44,50,0,0,7);c.fillStyle='#082f3f';c.fill();
  c.fillStyle=PAL.gold;
  c.beginPath();c.ellipse(-16,-76,7,10,0,0,7);c.fill();
  c.beginPath();c.ellipse(16,-76,7,10,0,0,7);c.fill();
  // scarf
  c.fillStyle=PAL.ember;c.beginPath();
  c.moveTo(-46,-34);c.quadraticCurveTo(0,-16,46,-34);c.lineTo(38,-6);c.quadraticCurveTo(0,8,-38,-6);c.closePath();c.fill();
  // belt + pouch
  c.fillStyle='#78350f';c.fillRect(-58,52,116,16);
  rr(c,26,62,34,38,8);c.fillStyle='#92400e';c.fill();c.strokeStyle='#451a03';c.lineWidth=3;c.stroke();
  txt(c,'🪙',43,82,20);
  // fan of cards in hand (right side)
  for(let i=-1;i<=1;i++){c.save();c.translate(66,6);c.rotate(i*0.34);
    rr(c,-20,-52,42,62,6);c.fillStyle=PAL.cream;c.fill();
    c.lineWidth=3;c.strokeStyle=PAL.cardRed;c.stroke();
    txt(c,'⚔',1,-22,24,PAL.cardRed);c.restore();}
  // staff (left)
  c.strokeStyle='#78350f';c.lineWidth=9;c.beginPath();c.moveTo(-78,110);c.lineTo(-88,-88);c.stroke();
  c.beginPath();c.arc(-89,-104,17,0,7);c.fillStyle=PAL.ember;c.fill();
  c.lineWidth=3;c.strokeStyle='#9a3412';c.stroke();
  txt(c,'🔥',-89,-104,20);
  c.restore();
}
// Enemy by shape family; furnace core glows, intent is drawn by caller.
export function drawEnemy(c,e,cx,cy,s=1,t=0,flash=0){
  c.save();c.translate(cx,cy+Math.sin(t*1.6+2)*3);c.scale(s,s);
  const col=flash>0?'#ffffff':e.hue, dark='#1c1033';
  if(e.shape==='knight'||e.shape==='brute'){
    // armored body
    const g=c.createLinearGradient(0,-130,0,130);g.addColorStop(0,col);g.addColorStop(1,dark);
    c.fillStyle=g;c.beginPath();
    c.moveTo(-78,118);c.lineTo(-92,-30);c.quadraticCurveTo(-92,-96,-40,-118);
    c.lineTo(40,-118);c.quadraticCurveTo(92,-96,92,-30);c.lineTo(78,118);c.closePath();c.fill();
    c.lineWidth=5;c.strokeStyle=dark;c.stroke();
    // pauldrons
    for(const sx of[-1,1]){c.beginPath();c.ellipse(sx*86,-72,40,34,sx*0.4,0,7);
      c.fillStyle=col;c.fill();c.strokeStyle=dark;c.lineWidth=4;c.stroke();
      c.fillStyle=PAL.gold;c.beginPath();c.arc(sx*86,-72,9,0,7);c.fill();}
    // helmet + glowing visor eyes
    c.beginPath();c.ellipse(0,-96,42,46,0,0,7);c.fillStyle='#2a1b4a';c.fill();
    c.lineWidth=3;c.strokeStyle=dark;c.stroke();
    c.fillStyle=PAL.ember;
    c.beginPath();c.ellipse(-15,-100,8,6,0,0,7);c.fill();
    c.beginPath();c.ellipse(15,-100,8,6,0,0,7);c.fill();
    rr(c,-20,-78,40,7,3);c.fillStyle='#0f0a24';c.fill();
    // crown spikes
    c.fillStyle=PAL.gold;
    for(const sx of[-26,0,26]){c.beginPath();c.moveTo(sx-9,-134);c.lineTo(sx,-162);c.lineTo(sx+9,-134);c.closePath();c.fill();}
    // furnace core
    const pulse=1+Math.sin(t*5)*0.12;
    c.beginPath();c.arc(0,6,34*pulse,0,7);c.fillStyle='#ff6d00';c.fill();
    c.beginPath();c.arc(0,6,20*pulse,0,7);c.fillStyle='#ffd54f';c.fill();
    txt(c,'🔥',0,7,30);
    // sword (right)
    c.save();c.translate(108,20);c.rotate(0.5);
    c.fillStyle='#e7e5e4';c.beginPath();c.moveTo(-8,-118);c.lineTo(0,-150);c.lineTo(8,-118);c.lineTo(8,10);c.lineTo(-8,10);c.closePath();c.fill();
    c.strokeStyle=dark;c.lineWidth=3;c.stroke();
    c.fillStyle=PAL.gold;c.fillRect(-26,10,52,12);c.fillStyle='#78350f';c.fillRect(-6,22,12,34);c.restore();
    // shield (left)
    c.beginPath();c.moveTo(-128,-46);c.lineTo(-84,-60);c.lineTo(-84,10);
    c.quadraticCurveTo(-106,44,-128,10);c.closePath();
    c.fillStyle='#312e81';c.fill();c.lineWidth=4;c.strokeStyle=PAL.gold;c.stroke();
    txt(c,'♨',-106,-12,34,PAL.ember);
  } else if(e.shape==='serpent'){
    c.strokeStyle=col;c.lineWidth=44;c.lineCap='round';c.beginPath();
    c.moveTo(-90,104);c.quadraticCurveTo(60,96,-30,34);c.quadraticCurveTo(-96,-12,10,-52);
    c.quadraticCurveTo(70,-76,58,-118);c.stroke();
    c.beginPath();c.ellipse(58,-128,40,30,0.4,0,7);c.fillStyle=col;c.fill();
    c.lineWidth=4;c.strokeStyle=dark;c.stroke();
    c.fillStyle=PAL.gold;c.beginPath();c.arc(72,-138,7,0,7);c.fill();
    c.strokeStyle=PAL.red;c.lineWidth=5;c.beginPath();c.moveTo(94,-118);c.lineTo(122,-108);c.stroke();
    txt(c,'🔥',-6,-8,34);
  } else if(e.shape==='hound'){
    c.fillStyle=col;c.beginPath();c.ellipse(0,26,96,58,0,0,7);c.fill();
    c.lineWidth=5;c.strokeStyle=dark;c.stroke();
    c.beginPath();c.ellipse(78,-38,48,40,0.3,0,7);c.fillStyle=col;c.fill();c.stroke();
    for(const sx of[-1,1]){c.beginPath();c.moveTo(52+sx*22,-70);c.lineTo(44+sx*30,-116);c.lineTo(76+sx*18,-78);
      c.closePath();c.fillStyle=dark;c.fill();}
    c.fillStyle=PAL.ember;c.beginPath();c.arc(92,-48,8,0,7);c.fill();
    c.fillStyle='#fff';for(let i=0;i<4;i++){c.beginPath();c.moveTo(96+i*9,-16);c.lineTo(100+i*9,2);c.lineTo(105+i*9,-16);c.fill();}
    c.strokeStyle=col;c.lineWidth=16;c.lineCap='round';c.beginPath();
    c.moveTo(-92,6);c.quadraticCurveTo(-140,-30,-126,-78);c.stroke();
    txt(c,'🔥',-128,-92,30);
    for(const lx of[-58,52]){c.fillStyle=dark;rr(c,lx,66,22,52,8);c.fill();}
  } else { // imp / wraith: floating robe
    const g=c.createLinearGradient(0,-140,0,130);g.addColorStop(0,col);g.addColorStop(1,dark);
    c.fillStyle=g;c.beginPath();c.moveTo(0,-142);
    c.quadraticCurveTo(76,-120,70,-20);c.quadraticCurveTo(84,70,58,116);
    for(let i=0;i<5;i++){c.lineTo(34-i*17,92);c.lineTo(18-i*17,118);}
    c.quadraticCurveTo(-84,70,-70,-20);c.quadraticCurveTo(-76,-120,0,-142);c.fill();
    c.lineWidth=5;c.strokeStyle=dark;c.stroke();
    c.beginPath();c.ellipse(0,-82,42,48,0,0,7);c.fillStyle='#14092e';c.fill();
    c.fillStyle=PAL.acid;
    c.beginPath();c.ellipse(-15,-86,7,11,0,0,7);c.fill();
    c.beginPath();c.ellipse(15,-86,7,11,0,0,7);c.fill();
    // horns / crown spikes
    c.fillStyle=PAL.gold;
    for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*30,-128);c.quadraticCurveTo(sx*66,-160,sx*58,-104);
      c.quadraticCurveTo(sx*42,-116,sx*30,-128);c.fill();}
    txt(c,'🔥',0,18,40);
    // claws
    c.strokeStyle=col;c.lineWidth=13;c.lineCap='round';
    for(const sx of[-1,1]){c.beginPath();c.moveTo(sx*62,-6);c.quadraticCurveTo(sx*104,14,sx*98,52);c.stroke();}
  }
  c.restore();
}
export function particles(c,parts){
  for(const p of parts){c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.color;
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}
  c.globalAlpha=1;
}
export function floaters(c,items){
  for(const f of items){c.globalAlpha=Math.min(1,f.life);
    txt(c,f.text,f.x,f.y,f.size||34,f.color);}
  c.globalAlpha=1;
}
