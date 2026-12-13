// ASHDECK — your 30-card deck is your HP. Damage burns cards for the whole run.
// 12 floors · 48-card pool · 5 energy · 3 bosses · 12 relics · 1 run.
import { CARDS, byId, STARTER, RELICS, ENEMIES, ROOM_KINDS, ROOM_ICON, ROOM_NAME } from './cards.js';
import { W, H, PAL, rr, pill, txt, wrap, fitSize, drawCard, drawHero, drawEnemy, particles, floaters } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const cv = document.getElementById('game'), c = cv.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

// ---------- seeded rng ----------
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let rng = mulberry(1);
const ri = n => Math.floor(rng()*n);
const pick = arr => arr[ri(arr.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}

// ---------- state ----------
let S;
function newRun(seed){
  rng = mulberry(seed);
  S = { seed, floor:1, screen:'combat', gold:90, relics:[], deck:STARTER.map(id=>({id,up:0})),
    ash:[], draw:[], hand:[], discard:[], energy:5, maxEnergy:5, block:0, thorns:0, powers:{},
    enemy:null, intent:0, turn:1, vuln:0, str:0, played:0, cardsPlayedRun:0, dmgDealt:0, dmgTaken:0,
    draft:[], shop:[], msg:'', msgT:0, parts:[], floats:[], shake:0, flash:0, hover:-1, buttons:[],
    nextEnergy:0, counter:false, lastAtk:null, best:+localStorage.getItem('ashdeck-best')||0, over:false };
  startFloor(1);
}
const alive = () => S.draw.length + S.hand.length + S.discard.length;
const ashPower = () => Math.floor(S.ash.length/4) + (hasRelic('am')?1:0);
const hasRelic = id => S.relics.includes(id);
function say(m){S.msg=m;S.msgT=3.2;}
function burst(x,y,color,n=16,sp=190){for(let i=0;i<n;i++){const a=rng()*7,v=sp*(0.3+rng());
  S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,r:2+rng()*4,life:0.7+rng()*0.6,color});}}
function float(text,x,y,color,size=36){S.floats.push({text,x,y,color,size,life:1.15});}

// ---------- floor / combat setup ----------
function startFloor(f){
  S.floor=f; const kind=ROOM_KINDS[f-1];
  if(kind==='shop'){openShop();return;}
  if(kind==='rest'){S.screen='rest';say('Forge: upgrade a card or restore burned cards.');return;}
  startCombat(f,kind);
}
function startCombat(f,kind){
  const base=ENEMIES[f-1];
  const hpMul=kind==='elite'?1.35:1;
  S.enemy={...base,hp:Math.round(base.hp*hpMul),maxHp:Math.round(base.hp*hpMul),kind,phase:1};
  S.draw=shuffle(S.deck.filter(d=>!S.ash.includes(d)).map(d=>d));
  // deck instances alive = deck minus ash instances
  S.hand=[];S.discard=[];S.block=hasRelic('gw')?6:0;S.thorns=hasRelic('tb')?2:0;
  S.powers={};S.vuln=0;S.str=0;S.turn=1;S.counter=false;S.lastAtk=null;S.nextEnergy=0;
  if(S.powers.crown)S.thorns+=2;
  S.screen='combat';
  drawCards(hasRelic('fe')?6:5);
  S.energy=S.maxEnergy+(hasRelic('st')&&(f===1||f===5||f===9)?1:0);
  rollIntent();
  say(kind==='boss'?'BOSS — damage burns your deck. Guard it!':kind==='elite'?'ELITE — relic on kill.':'Your deck is your HP. Do not let it burn.');
}
function rollIntent(){
  const e=S.enemy, base=e.intent[(S.turn-1)%e.intent.length];
  const enrage=S.turn>6?Math.floor((S.turn-6)/2):0;
  const phase=e.boss&&e.hp<=e.maxHp/2?4:0;
  if(e.boss&&e.hp<=e.maxHp/2&&e.phase===1){e.phase=2;say('⚠ BOSS PHASE 2 — intent +4!');sfx.bigHit();}
  S.intent=base+enrage+phase;
}
function drawCards(n){
  for(let i=0;i<n;i++){
    if(!S.draw.length){if(!S.discard.length)break;S.draw=shuffle(S.discard);S.discard=[];}
    if(S.hand.length<8)S.hand.push(S.draw.pop());else S.discard.push(S.draw.pop());
  }
}
// Damage to player burns cards: discard first, then draw pile, then hand.
function burnCards(n,why){
  const burned=[];
  for(let i=0;i<n;i++){
    let inst=null;
    if(S.discard.length)inst=S.discard.splice(ri(S.discard.length),1)[0];
    else if(S.draw.length)inst=S.draw.pop();
    else if(S.hand.length)inst=S.hand.splice(ri(S.hand.length),1)[0];
    if(!inst)break;
    S.ash.push(inst);burned.push(byId[inst.id].name);
  }
  if(burned.length){sfx.burn();burst(126,300,PAL.ember,26,240);S.shake=Math.max(S.shake,7);
    float('🔥 BURNED '+burned.length,330,250,PAL.ember,34);
    say('🔥 '+burned.length+' card(s) burned'+(why?' ('+why+')':'')+': '+burned.slice(0,3).join(', ')+(burned.length>3?'…':''));}
  return burned.length;
}
function restoreCards(n){
  let done=0;
  while(n-->0&&S.ash.length){const inst=S.ash.pop();S.discard.push(inst);done++;}
  if(done){float('↩ RESTORED '+done,330,250,PAL.acid,32);burst(126,300,PAL.acid,18,160);}
  return done;
}
function cardDamage(card,inst){
  if(!card.dmg&&!card.mirror)return 0;
  if(card.mirror)return S.block;
  let d=card.dmg+(inst&&inst.up?3:0)+S.str+(S.powers.form?3:0);
  if(card.ashDmg)d+=Math.floor(S.ash.length/card.ashDmg);
  if(card.thin)d+=Math.max(0,20-alive())*card.thin;
  if(S.powers.pyre)d+=Math.floor(S.ash.length/6);
  if(S.enemy&&S.enemy.kind==='boss'&&hasRelic('cr'))d=Math.round(d*1.25);
  if(S.vuln>0)d=Math.floor(d*1.5);
  return d;
}
function hitEnemy(dmg,x=905,y=300){
  if(!S.enemy||dmg<=0)return;
  S.enemy.hp-=dmg;S.dmgDealt+=dmg;S.flash=0.14;S.shake=Math.max(S.shake,dmg>14?8:4);
  float('-'+dmg,x+(rng()*70-35),y-40,PAL.gold,dmg>14?46:36);
  burst(x,y,PAL.ember,14,220);dmg>14?sfx.bigHit():sfx.hit();
  if(S.enemy.hp<=0)winCombat();
}
function playCard(i){
  if(S.screen!=='combat'||S.over)return false;
  const inst=S.hand[i];if(!inst)return false;
  const card=byId[inst.id];
  if(card.cost>S.energy){say('Not enough energy — need '+card.cost+'.');return false;}
  S.energy-=card.cost;S.hand.splice(i,1);S.played++;S.cardsPlayedRun++;
  if(hasRelic('ec')&&S.cardsPlayedRun%10===0){S.energy++;float('+1 ⚡ RELIC',430,430,PAL.gold,28);}
  if(S.powers.mom&&S.played%4===0)S.energy++;
  sfx.card();burst(640,470,PAL.cyan,8,130);
  const up=inst.up?1:0;
  if(card.dmg||card.mirror){const hits=card.hits||1;
    for(let h=0;h<hits;h++)hitEnemy(cardDamage(card,inst));
    if(card.echo&&S.lastAtk&&S.enemy&&S.enemy.hp>0)hitEnemy(S.lastAtk);
    S.lastAtk=cardDamage(card,inst);}
  if(card.block){S.block+=card.block+(up?3:0);float('🛡 +'+(card.block+(up?3:0)),430,300,PAL.cyan,32);sfx.block();}
  if(card.thorns)S.thorns+=card.thorns;
  if(card.vuln){S.vuln+=card.vuln;float('◎ VULNERABLE',905,190,PAL.magenta,28);}
  if(card.draw)drawCards(card.draw);
  if(card.energy)S.energy+=card.energy;
  if(card.power){S.powers[card.power]=true;
    if(card.power==='thorns')S.thorns+=3;
    if(card.power==='crown'){S.thorns+=2;}
    if(card.power==='str')S.str+=2;
    float('✦ POWER ON',640,210,PAL.gold,32);}
  if(card.restore)restoreCards(card.restore);
  if(card.counter){S.counter=true;float('⇄ COUNTER SET',640,250,PAL.cyan,30);}
  if(card.recycle){for(let k=0;k<card.recycle&&S.discard.length;k++)S.draw.push(S.discard.splice(ri(S.discard.length),1)[0]);drawCards(1);}
  if(card.trim&&S.draw.length){const weak=S.draw.reduce((a,d,j)=>byId[d.id].cost<byId[S.draw[a].id].cost?j:a,0);
    const inst2=S.draw.splice(weak,1)[0];S.ash.push(inst2);say('✂ Trimmed '+byId[inst2.id].name+' into ash.');}
  if(card.burnSelf)burnCards(card.burnSelf,card.name);
  if(card.id==='rooted')S.nextEnergy+=1;
  S.discard.push(inst);
  checkDeath();
  return true;
}
function endTurn(){
  if(S.screen!=='combat'||S.over)return;
  sfx.turn();
  // enemy acts on telegraphed intent
  let dmg=S.intent;
  if(S.counter){const refl=Math.floor(dmg/2);dmg-=refl;S.counter=false;
    say('⇄ Counterfire reflected '+refl+'!');hitEnemy(refl);if(!S.enemy||S.enemy.hp<=0)return;}
  const blocked=Math.min(S.block,dmg);S.block-=blocked;dmg-=blocked;
  if(blocked)float('🛡 BLOCKED '+blocked,430,300,PAL.cyan,30);
  if(dmg>0){S.dmgTaken+=dmg;sfx.hurt();S.shake=9;
    const burned=burnCards(dmg,'intent '+S.intent);
    if(burned<dmg||alive()<=0){die('Intent '+S.intent+' burned the last card.');return;}}
  if(S.thorns>0&&S.enemy&&S.enemy.hp>0){float('🌵 THORNS '+S.thorns,905,360,PAL.acid,28);hitEnemy(S.thorns);if(!S.enemy||S.enemy.hp<=0)return;}
  // new turn
  S.discard.push(...S.hand);S.hand=[];
  S.block=S.powers.skin?Math.floor(S.block/2):0;
  if(S.powers.coal)S.block+=2;
  if(S.powers.crown)S.block+=3;
  S.turn++;S.played=0;
  if(S.vuln>0)S.vuln--;
  S.energy=S.maxEnergy+S.nextEnergy;S.nextEnergy=0;
  drawCards(5+(S.powers.form?1:0));
  rollIntent();
  if(alive()<=0)die('Your deck burned to nothing.');
}
function checkDeath(){if(alive()<=0&&S.screen==='combat')die('Your deck burned to nothing.');}
function die(why){
  S.screen='death';S.over=true;sfx.lose();
  if(S.floor>S.best){S.best=S.floor;localStorage.setItem('ashdeck-best',S.best);}
  S.deathWhy=why;
}
function winCombat(){
  const e=S.enemy,kind=e.kind;
  let gold=Math.round((kind==='boss'?90:kind==='elite'?60:34)+rng()*20);
  if(hasRelic('gd'))gold=Math.round(gold*1.3);
  S.gold+=gold;sfx.coin();
  if(hasRelic('bs'))restoreCards(1);
  if(kind==='boss'&&hasRelic('pk'))restoreCards(3);
  float('🪙 +'+gold,905,220,PAL.gold,38);
  if(S.floor>=12){S.screen='win';S.over=true;sfx.win();
    S.best=12;localStorage.setItem('ashdeck-best',12);return;}
  if(kind==='elite'||kind==='boss')gainRelic();
  // draft 1 of 3 (or skip to stay thin)
  const pool=CARDS.filter(cd=>!['mend'].includes(cd.id));
  S.draft=[];const used=new Set();
  while(S.draft.length<3){const cd=pick(pool);if(used.has(cd.id))continue;used.add(cd.id);
    S.draft.push({id:cd.id,up:0});}
  S.screen='draft';sfx.draft();
  say('Victory! Draft 1 card — or skip and stay thin & deadly.');
}
function gainRelic(){
  const left=RELICS.filter(r=>!S.relics.includes(r.id));
  if(!left.length)return;const r=pick(left);S.relics.push(r.id);
  say('Relic gained: '+r.icon+' '+r.name+' — '+r.text);float(r.icon+' RELIC!',640,180,PAL.gold,40);
}
function afterDraft(inst){
  if(inst){S.deck.push(inst);say('Added '+byId[inst.id].name+'. Deck-HP now '+(alive()+1)+'.');}
  else say('Skipped. Thin deck, sharp teeth.');
  // sync piles back into deck list (alive instances + ash)
  syncDeck();
  startFloor(S.floor+1);
}
function syncDeck(){S.deck=[...S.draw,...S.hand,...S.discard,...S.ash];}
function openShop(){
  S.screen='shop';
  const pool=CARDS.filter(cd=>cd.rarity!=='common'||rng()<0.5);
  S.shop=[];const used=new Set();
  while(S.shop.length<3){const cd=pick(pool);if(used.has(cd.id))continue;used.add(cd.id);
    S.shop.push({inst:{id:cd.id,up:0},price:cd.rarity==='rare'?110:cd.rarity==='uncommon'?75:45,sold:false});}
  say('Shop: cards are health AND power. Spend wisely.');
}
function rank(){
  const score=S.floor*10+alive()-S.ash.length;
  return S.screen==='win'?(alive()>=18?'S':alive()>=12?'A':alive()>=7?'B':'C'):(S.floor>=10?'B':S.floor>=7?'C':'D');
}

// ---------- drawing ----------
function background(t){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#241a4d');g.addColorStop(0.6,PAL.bg);g.addColorStop(1,'#0d0824');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // arena floor + ember motes
  c.fillStyle='rgba(251,146,60,0.10)';c.beginPath();c.ellipse(760,486,470,44,0,0,7);c.fill();
  c.strokeStyle='rgba(203,184,255,0.16)';c.lineWidth=2;
  for(let i=0;i<7;i++){c.beginPath();c.moveTo(250+i*160,486);c.lineTo(180+i*190,720);c.stroke();}
  for(let i=0;i<36;i++){const x=(i*173)%W,y=120+((i*97+t*22)%340);
    c.globalAlpha=0.25+0.2*Math.sin(t*3+i);c.fillStyle=PAL.ember;
    c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}
  c.globalAlpha=1;
}
function countline(){
  const e=S.enemy;
  const items=[
    ['ASHDECK',null,PAL.gold,162],['FLOOR',S.floor+'/12',PAL.cyan,152],
    ['DECK-HP',alive()+'/'+(alive()+S.ash.length),PAL.cyan,188],
    ['ENERGY',S.energy+'/'+S.maxEnergy,PAL.gold,152],
    ['ASH',S.ash.length,PAL.ember,114],
    ['INTENT',e&&S.screen==='combat'?S.intent:'—',PAL.magenta,142],
    ['GOLD',S.gold,PAL.gold,128],['RELICS',S.relics.length,PAL.dim,128]];
  let x=10;
  for(const[label,val,col,w]of items){
    pill(c,x,8,w,46,'#1e1745',col);
    if(val==null)txt(c,label,x+w/2,32,27,PAL.gold);
    else{txt(c,label,x+12,32,15,PAL.dim,'left');txt(c,String(val),x+w-12,32,26,col,'right');}
    x+=w+7;
  }
}
function mapStrip(){
  const y=76;
  txt(c,'MAP',34,y,15,PAL.dim,'left');
  const x0=92,x1=1246,step=(x1-x0)/11;
  c.strokeStyle='rgba(203,184,255,0.4)';c.lineWidth=4;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
  for(let i=0;i<12;i++){
    const x=x0+i*step,kind=ROOM_KINDS[i],cur=i===S.floor-1,done=i<S.floor-1;
    c.beginPath();c.arc(x,y,cur?21:16,0,7);
    c.fillStyle=cur?PAL.gold:done?'#3b2d7a':kind==='boss'?'#7f1d2d':'#241a4d';c.fill();
    c.lineWidth=cur?4:2;c.strokeStyle=cur?'#fff':kind==='boss'?PAL.red:PAL.dim;c.stroke();
    txt(c,ROOM_ICON[kind],x,y+1,cur?20:15,done?PAL.dim:'#fff');
    txt(c,String(i+1),x,y+30,12,cur?PAL.gold:PAL.dim);
  }
}
function deckPanel(){
  const x=10,y=112,w=232,h=356;
  rr(c,x,y,w,h,16);c.fillStyle='rgba(30,23,69,0.92)';c.fill();
  c.lineWidth=3;c.strokeStyle=PAL.cyan;c.stroke();
  txt(c,'DECK = HP',x+w/2,y+28,30,PAL.cyan);
  txt(c,alive()+' alive · '+S.ash.length+' burned',x+w/2,y+56,17,PAL.ink);
  // 30+ mini cards: cyan alive, charred X burned
  const total=alive()+S.ash.length,cols=6,cw=32,ch=26,gx=x+16,gy=y+72;
  for(let i=0;i<Math.min(total,36);i++){
    const cx=gx+(i%cols)*(cw+4),cy=gy+Math.floor(i/cols)*(ch+4),burned=i>=alive();
    rr(c,cx,cy,cw,ch,5);
    c.fillStyle=burned?'#450a0a':PAL.cyan;c.fill();
    c.lineWidth=2;c.strokeStyle=burned?PAL.red:'#155e75';c.stroke();
    txt(c,burned?'✕':'≡',cx+cw/2,cy+ch/2+1,15,burned?PAL.red:'#083344');
  }
  const ly=gy+Math.ceil(Math.min(total,36)/cols)*(ch+4)+16;
  txt(c,'🔥 ASH LEDGER',x+16,ly,17,PAL.ember,'left');
  const names=S.ash.slice(-3).map(d=>byId[d.id].name);
  if(!names.length)txt(c,'nothing burned yet',x+16,ly+24,14,PAL.dim,'left');
  names.forEach((n,i)=>{txt(c,'✕ '+n,x+16,ly+24+i*20,15,'#fca5a5','left');
    c.strokeStyle=PAL.red;c.lineWidth=2;c.beginPath();
    c.moveTo(x+14,ly+24+i*20);c.lineTo(x+16+c.measureText('✕ '+n).width+8,ly+24+i*20);c.stroke();});
  txt(c,'ash power +'+ashPower()+' · draw '+S.draw.length+' · discard '+S.discard.length,x+w/2,y+h-16,13.5,PAL.dim);
}
function relicRow(){
  const x=10,y=478;
  txt(c,'RELICS',x+4,y+10,14,PAL.dim,'left');
  if(!S.relics.length)txt(c,'— win elites & bosses —',x+70,y+10,13,PAL.dim,'left');
  S.relics.slice(0,8).forEach((id,i)=>{
    const r=RELICS.find(r=>r.id===id),cx=x+30+i*54,cy=y+48;
    c.beginPath();c.arc(cx,cy,24,0,7);c.fillStyle='#3b2d7a';c.fill();
    c.lineWidth=3;c.strokeStyle=PAL.gold;c.stroke();txt(c,r.icon,cx,cy+1,24);
  });
  // controls help, bottom-left
  txt(c,'Click / 1-8 play · E end turn',x+4,618,14,PAL.dim,'left');
  txt(c,'R new run · M mute '+(isMuted()?'🔇':'🔊'),x+4,642,14,PAL.dim,'left');
  txt(c,'seed '+S.seed+' · best floor '+S.best,x+4,666,14,PAL.dim,'left');
  txt(c,'Damage burns cards. Forever.',x+4,694,15,PAL.ember,'left');
}
function combatScene(t){
  const e=S.enemy;
  // intent math banner (cause -> effect, readable in 1s)
  const burn=Math.max(0,S.intent-S.block);
  pill(c,262,112,470,52,'rgba(69,10,10,0.92)',PAL.red);
  const banner='INTENT '+S.intent+' vs BLOCK '+S.block+' → '+burn+' CARDS BURN';
  txt(c,banner,497,138,fitSize(c,banner,440,21),burn>0?'#fecaca':PAL.acid);
  // hero
  drawHero(c,420,332,1.02,t);
  pill(c,322,446,196,34,'#083344',PAL.cyan);
  txt(c,'YOU · DECK '+alive()+(S.block?' · 🛡'+S.block:''),420,464,17,PAL.cyan);
  // energy orbs
  for(let i=0;i<S.maxEnergy;i++){c.beginPath();c.arc(352+i*36,420,14,0,7);
    c.fillStyle=i<S.energy?PAL.gold:'#2a1b4a';c.fill();
    c.lineWidth=2;c.strokeStyle=PAL.gold;c.stroke();}
  txt(c,'⚡',420,398,18);
  // dashed burn arrow enemy -> deck panel
  c.save();c.strokeStyle=PAL.red;c.lineWidth=4;c.setLineDash([10,8]);
  c.beginPath();c.moveTo(790,250);c.quadraticCurveTo(520,170,252,250);c.stroke();c.restore();
  txt(c,'damage burns your deck ▶',520,196,17,PAL.ember);
  // enemy
  txt(c,e.name,905,128,fitSize(c,e.name,380,34),PAL.ink);
  pill(c,745,146,320,30,'#450a0a',PAL.magenta);
  rr(c,749,150,312*Math.max(0,e.hp/e.maxHp),22,11);c.fillStyle=PAL.magenta;c.fill();
  txt(c,'HP '+Math.max(0,e.hp)+'/'+e.maxHp,905,162,18,'#fff');
  drawEnemy(c,e,905,348,1.08,t,S.flash);
  if(S.vuln>0){pill(c,800,448,210,32,'#500724',PAL.magenta);txt(c,'◎ VULNERABLE '+S.vuln,905,465,16,'#fbcfe8');}
  // intent bubble
  pill(c,1046,196,224,92,'#7f1d1d',PAL.red);
  txt(c,'⚔ INTENT '+S.intent,1158,224,30,'#fff');
  txt(c,burn>0?'🔥 BURNS '+burn+' CARDS!':'🛡 FULLY BLOCKED',1158,260,19,burn>0?PAL.gold:PAL.acid);
  // end turn button
  const b={x:1046,y:372,w:224,h:64,act:'end'};
  rr(c,b.x,b.y,b.w,b.h,16);c.fillStyle=PAL.gold;c.fill();
  c.lineWidth=4;c.strokeStyle='#92400e';c.stroke();
  txt(c,'END TURN ⏎',b.x+b.w/2,b.y+33,27,'#451a03');
  S.buttons.push(b);
  txt(c,'TURN '+S.turn+' · STR '+S.str+' · THORNS '+S.thorns,545,464,15,PAL.dim,'left');
}
function handRow(){
  const n=S.hand.length;if(!n)return;
  const w=192,h=206,gap=8,total=n*w+(n-1)*gap;
  let x=Math.max(252,(W-total)/2+90);const y=476;
  S.hand.forEach((inst,i)=>{
    const card=byId[inst.id];
    const big=card.dmg||card.mirror?cardDamage(card,inst):card.block?card.block+(inst.up?3:0):null;
    const r=drawCard(c,card,x,y,w,h,{hover:S.hover===i,dim:card.cost>S.energy,big,up:inst.up,key:i+1});
    S.buttons.push({x:r.x,y:r.y,w,h,act:'card',i});
    x+=w+gap;
  });
}
function choiceScreen(title,sub,items,foot){
  pill(c,290,118,700,74,'rgba(30,23,69,0.95)',PAL.gold);
  txt(c,title,640,146,34,PAL.gold);txt(c,sub,640,176,17,PAL.ink);
  items.forEach((it,i)=>{
    const x=300+i*248,y=232;
    const r=drawCard(c,it.card,x,y,216,250,{big:it.big,price:it.price,up:it.up,dim:it.dim});
    S.buttons.push({x:r.x,y:r.y,w:216,h:250,act:it.act,i});
  });
  if(foot){const b={x:490,y:520,w:300,h:58,act:foot.act};
    rr(c,b.x,b.y,b.w,b.h,16);c.fillStyle='#3b2d7a';c.fill();
    c.lineWidth=3;c.strokeStyle=PAL.dim;c.stroke();
    txt(c,foot.label,640,550,21,PAL.ink);S.buttons.push(b);}
}
function shopScreen(){
  const items=S.shop.map(s=>({card:byId[s.inst.id],price:s.sold?'SOLD':s.price,
    big:byId[s.inst.id].dmg||byId[s.inst.id].block||null,act:'buy',dim:s.sold||S.gold<s.price}));
  choiceScreen('🛒 SHOP — FLOOR '+S.floor,'Gold '+S.gold+' · every card bought is +1 HP and +1 weapon',items,
    {label:'LEAVE SHOP ▶',act:'leave'});
  // restore service
  const b={x:490,y:592,w:300,h:50,act:'restore-service'};
  rr(c,b.x,b.y,b.w,b.h,14);c.fillStyle=S.ash.length&&S.gold>=40?'#14532d':'#27272a';c.fill();
  c.lineWidth=3;c.strokeStyle=PAL.acid;c.stroke();
  txt(c,'↩ Restore 4 burned — 🪙40',640,618,19,PAL.ink);S.buttons.push(b);
}
function restScreen(){
  pill(c,290,118,700,74,'rgba(30,23,69,0.95)',PAL.ember);
  txt(c,'🔥 FORGE — FLOOR '+S.floor,640,146,34,PAL.ember);
  txt(c,'Upgrade a card (+3) or restore 4 burned cards. Choose one.',640,176,17,PAL.ink);
  const cands=[...S.deck.filter(d=>!S.ash.includes(d))].slice(0,3);
  S.restCands=cands;
  cands.forEach((inst,i)=>{
    const card=byId[inst.id],x=300+i*248,y=232;
    const r=drawCard(c,card,x,y,216,250,{big:(card.dmg||card.block||0)+3,up:1});
    S.buttons.push({x:r.x,y:r.y,w:216,h:250,act:'forge',i});
  });
  const b={x:490,y:520,w:300,h:58,act:'rest-restore'};
  rr(c,b.x,b.y,b.w,b.h,16);c.fillStyle='#14532d';c.fill();
  c.lineWidth=3;c.strokeStyle=PAL.acid;c.stroke();
  txt(c,'↩ RESTORE 4 BURNED ('+S.ash.length+' in ash)',640,550,19,PAL.ink);S.buttons.push(b);
}
function endScreen(win){
  rr(c,260,130,760,420,24);c.fillStyle='rgba(23,16,51,0.97)';c.fill();c.lineWidth=3;c.strokeStyle=win?PAL.gold:PAL.red;c.stroke();
  txt(c,win?'👑 THE FIRST FIRE FALLS!':'💀 YOUR DECK BURNED OUT',640,190,40,win?PAL.gold:PAL.red);
  txt(c,win?'12 floors climbed. The deck that survived is the trophy.':(S.deathWhy||''),640,232,19,PAL.ink);
  txt(c,'RANK',640,282,16,PAL.dim);txt(c,rank(),640,330,84,PAL.gold);
  const lines=[
    'Floor '+S.floor+'/12 · Deck alive '+alive()+' · Ash '+S.ash.length+' cards',
    'Damage dealt '+S.dmgDealt+' · Damage taken '+S.dmgTaken+' · Cards played '+S.cardsPlayedRun,
    'Relics '+S.relics.length+' · Gold '+S.gold+' · Seed '+S.seed+' · Best floor '+S.best,
    S.ash.length?'Burned: '+S.ash.slice(-6).map(d=>byId[d.id].name).join(', '):'Not a single card burned. Flawless.'];
  lines.forEach((l,i)=>txt(c,l,640,396+i*30,18,PAL.ink));
  const b={x:490,y:560,w:300,h:60,act:'again'};
  rr(c,b.x,b.y,b.w,b.h,16);c.fillStyle=PAL.gold;c.fill();
  c.lineWidth=4;c.strokeStyle='#92400e';c.stroke();
  txt(c,'↻ NEW RUN (R)',640,591,24,'#451a03');S.buttons.push(b);
}
function draw(t){
  S.buttons=[];
  c.save();
  if(S.shake>0){c.translate((rng()-0.5)*S.shake,(rng()-0.5)*S.shake);S.shake*=0.82;if(S.shake<0.4)S.shake=0;}
  background(t);countline();mapStrip();deckPanel();relicRow();
  if(S.screen==='combat'){combatScene(t);handRow();}
  else if(S.screen==='draft')choiceScreen('★ DRAFT — FLOOR '+S.floor+' CLEARED',
    'Pick 1 card (+1 HP, +1 weapon) or skip to stay thin',
    S.draft.map(d=>({card:byId[d.id],big:byId[d.id].dmg||byId[d.id].block||null,act:'draft'})),
    {label:'SKIP — STAY THIN ▶',act:'skip'});
  else if(S.screen==='shop')shopScreen();
  else if(S.screen==='rest')restScreen();
  else if(S.screen==='win')endScreen(true);
  else if(S.screen==='death')endScreen(false);
  particles(c,S.parts);floaters(c,S.floats);
  if(S.msgT>0&&S.msg){pill(c,252,688,1018,28,'rgba(13,8,36,0.92)',PAL.dim);
    txt(c,S.msg,761,703,fitSize(c,S.msg,980,16,700),PAL.ink);}
  c.restore();
}
// ---------- input ----------
function act(b){
  if(!b)return;
  if(b.act==='card')playCard(b.i);
  else if(b.act==='end')endTurn();
  else if(b.act==='draft')afterDraft(S.draft[b.i]);
  else if(b.act==='skip')afterDraft(null);
  else if(b.act==='buy'){const s=S.shop[b.i];
    if(!s.sold&&S.gold>=s.price){S.gold-=s.price;s.sold=true;S.deck.push(s.inst);sfx.coin();
      say('Bought '+byId[s.inst.id].name+'. Deck-HP +1.');}}
  else if(b.act==='restore-service'){if(S.ash.length&&S.gold>=40){S.gold-=40;restoreCards(4);sfx.coin();}}
  else if(b.act==='leave'){syncDeck();startFloor(S.floor+1);}
  else if(b.act==='forge'){const inst=S.restCands[b.i];if(inst){inst.up=1;sfx.draft();
    say('Forged '+byId[inst.id].name+'+ (+3).');}syncDeck();startFloor(S.floor+1);}
  else if(b.act==='rest-restore'){restoreCards(4);syncDeck();startFloor(S.floor+1);}
  else if(b.act==='again')newRun((Math.random()*1e9)|0);
}
function pos(ev){const r=cv.getBoundingClientRect();
  return {x:(ev.clientX-r.left)*W/r.width,y:(ev.clientY-r.top)*H/r.height};}
cv.addEventListener('pointermove',ev=>{const p=pos(ev);S.hover=-1;
  for(const b of S.buttons)if(b.act==='card'&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)S.hover=b.i;});
cv.addEventListener('pointerdown',ev=>{const p=pos(ev);
  for(let i=S.buttons.length-1;i>=0;i--){const b=S.buttons[i];
    if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){act(b);break;}}});
addEventListener('keydown',ev=>{
  const k=ev.key.toLowerCase();
  if(k>='1'&&k<='8')playCard(+k-1);
  else if(k==='e'||k==='enter')endTurn();
  else if(k==='r')newRun((Math.random()*1e9)|0);
  else if(k==='m')setMuted(!isMuted());
});
// ---------- shot presets (real gameplay states) ----------
function preset(name){
  if(name==='hero'){
    newRun(20261213);S.floor=7;S.gold=140;S.relics=['ec','am','gw','tb'];
    // burn 12 named cards, keep 18 alive, mid-combat vs Furnace Knight
    const burnIds=['soot-veil','guard-stance','paper-cut','sleight','ember-jab','quick-cut','smoke-step','ward','char-cut','ash-guard','thorn-lash','riposte'];
    S.ash=[];S.deck=S.deck.filter(d=>{const i=burnIds.indexOf(d.id);
      if(i>=0&&S.ash.length<12){burnIds.splice(i,1);S.ash.push(d);return false;}return true;});
    S.deck=[...S.deck,...S.ash];
    startCombat(7,'elite');S.enemy={...ENEMIES[3],hp:55,maxHp:88,kind:'elite',phase:1};
    S.turn=3;S.block=7;S.thorns=2;S.energy=3;S.intent=14;S.vuln=0;
    const handIds=['char-cut','pyre-blade','soot-shield','inferno','ash-guard'];
    S.hand=handIds.map(id=>({id,up:0}));
    const aliveInst=S.deck.filter(d=>!S.ash.includes(d));
    S.draw=aliveInst.slice(0,8);S.discard=aliveInst.slice(8,13);
    S.msg='Intent 14 vs block 7: 7 cards will BURN. Ash power +4.';
    S.msgT=99;
  } else if(name==='boss'){
    newRun(777);S.floor=12;S.gold=210;S.relics=['ec','am','gw','tb','pk','cr'];
    S.ash=S.deck.slice(0,9);startCombat(12,'boss');
    S.enemy.hp=84;S.enemy.phase=2;S.turn=6;S.block=11;S.energy=4;S.intent=26;S.vuln=2;
    S.hand=['inferno','bulwark','pyre-blade','phoenix','flurry'].map(id=>({id,up:1}));
    const aliveInst=S.deck.filter(d=>!S.ash.includes(d));
    S.draw=aliveInst.slice(0,7);S.discard=aliveInst.slice(7,16);
    S.msg='⚠ PHASE 2 — intent 26 vs block 11: 15 cards burn unless you act.';
    S.msgT=99;
  } else if(name==='draft'){
    newRun(4242);S.floor=3;S.gold=96;S.relics=['gw'];
    S.ash=S.deck.slice(0,5);S.draw=S.deck.slice(5,18);S.discard=S.deck.slice(18,30);S.hand=[];
    S.draft=[{id:'inferno',up:0},{id:'bulwark',up:0},{id:'razor-thin',up:0}];
    S.screen='draft';S.msg='Elite down. Draft power — or skip and stay thin.';S.msgT=99;
  } else if(name==='win'){
    newRun(99);S.floor=12;S.gold=164;S.relics=['ec','am','gw','tb','pk','cr','bs'];
    S.ash=S.deck.slice(0,8);S.draw=S.deck.slice(8,20);S.discard=S.deck.slice(20,30);S.hand=[];
    S.dmgDealt=812;S.dmgTaken=47;S.cardsPlayedRun=96;S.screen='win';S.over=true;S.best=12;
  } else if(name==='shop'){
    newRun(31337);S.floor=3;S.gold=180;S.ash=S.deck.slice(0,6);
    S.draw=S.deck.slice(6,19);S.discard=S.deck.slice(19,30);S.hand=[];openShop();
    S.msg='Cards are health AND power.';S.msgT=99;
  }
}
// ---------- fuzz bot (headless verification) ----------
function botStep(){
  if(S.over)return false;
  if(S.screen==='combat'){
    // greedy: block if intent would burn >4, else biggest damage, else any playable
    const burn=Math.max(0,S.intent-S.block);
    let idx=-1,best=-1;
    S.hand.forEach((inst,i)=>{const cd=byId[inst.id];if(cd.cost>S.energy)return;
      let score=cardDamage(cd,inst)+(cd.block||0)*(burn>3?1.6:0.5)+(cd.draw||0)*2+(cd.restore||0)*3;
      if(score>best){best=score;idx=i;}});
    if(idx>=0)return playCard(idx);
    endTurn();return true;
  }
  if(S.screen==='draft'){afterDraft(S.draft[0]);return true;}
  if(S.screen==='shop'){const s=S.shop.find(s=>!s.sold&&S.gold>=s.price+40);
    if(s){S.gold-=s.price;s.sold=true;S.deck.push(s.inst);return true;}
    syncDeck();startFloor(S.floor+1);return true;}
  if(S.screen==='rest'){restoreCards(4);syncDeck();startFloor(S.floor+1);return true;}
  return false;
}
function fuzz(runs){
  let wins=0,floors=0,stuck=0;
  for(let r=0;r<runs;r++){
    newRun(1000+r*7919);
    let steps=0;
    while(!S.over&&steps<4000){if(!botStep())break;steps++;}
    if(steps>=4000||(!S.over))stuck++;
    if(S.screen==='win')wins++;
    floors+=S.floor;
  }
  return {runs,wins,avgFloor:+(floors/runs).toFixed(2),stuck};
}
// ---------- boot / loop ----------
if(SHOT)preset(SHOT);else newRun((Math.random()*1e9)|0);
window.__ashdeck={get S(){return S;},newRun,playCard,endTurn,botStep,fuzz,alive,preset};
let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(S.msgT>0&&S.msgT<90)S.msgT-=dt;
  if(S.flash>0)S.flash-=dt;
  for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.life-=dt;}
  S.parts=S.parts.filter(p=>p.life>0);
  for(const f of S.floats){f.y-=44*dt;f.life-=dt*0.8;}
  S.floats=S.floats.filter(f=>f.life>0);
  draw(now/1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
