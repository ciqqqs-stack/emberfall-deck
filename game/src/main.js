'use strict';
/* Emberfall Deck — a self-contained roguelike deckbuilder. No external assets. */
const $=s=>document.querySelector(s);
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry32(1);
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
const pick=arr=>arr[Math.floor(rng()*arr.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- icons (inline SVG paths) ---------- */
const ICONS={
sword:'M14 3 L21 3 L21 10 L10 21 L7 18 L18 7 Z M4 14 L10 20 L7 23 L1 17 Z',
shield:'M12 2 L20 5 V12 C20 18 16 21 12 23 C8 21 4 18 4 12 V5 Z',
flame:'M12 2 C14 7 19 9 19 15 A7 7 0 1 1 5 15 C5 10 9 8 10 4 C11 7 12 8 13 9 C13 6 12 4 12 2 Z',
bolt:'M13 2 L4 14 H11 L9 22 L20 9 H13 Z',
skull:'M12 2 A8 8 0 0 1 20 10 C20 14 18 16 16 17 V21 H8 V17 C6 16 4 14 4 10 A8 8 0 0 1 12 2 Z M9 13 a2 2 0 1 0 0-4 a2 2 0 0 0 0 4 M15 13 a2 2 0 1 0 0-4 a2 2 0 0 0 0 4',
heart:'M12 21 C5 15 3 11 3 8 A5 5 0 0 1 12 5 A5 5 0 0 1 21 8 C21 11 19 15 12 21 Z',
drop:'M12 2 C12 2 5 11 5 16 A7 7 0 0 0 19 16 C19 11 12 2 12 2 Z',
star:'M12 2 L15 9 L22 9 L16.5 14 L18.5 21 L12 17 L5.5 21 L7.5 14 L2 9 L9 9 Z',
eye:'M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 Z M12 15 a3 3 0 1 0 0-6 a3 3 0 0 0 0 6',
moon:'M20 14 A9 9 0 1 1 10 4 A7 7 0 0 0 20 14 Z',
fist:'M7 11 V6 a2 2 0 0 1 4 0 V5 a2 2 0 0 1 4 0 v1 a2 2 0 0 1 4 2 v6 a7 7 0 0 1-7 7 h-1 a7 7 0 0 1-7-7 v-3 a2 2 0 0 1 3 0 Z',
wind:'M3 8 H15 a3 3 0 1 0-3-3 M2 13 H19 a3 3 0 1 1-3 3 M4 18 H11',
gem:'M7 3 H17 L22 9 L12 21 L2 9 Z M7 3 L12 21 L17 3 M2 9 H22',
book:'M5 3 H19 V21 H5 Z M9 3 V21',
};
const icon=(n,color)=>`<svg viewBox="0 0 24 24"><path d="${ICONS[n]||ICONS.star}" fill="${color||'#fff'}" stroke="rgba(0,0,0,.45)" stroke-width=".7"/></svg>`;

/* ---------- cards: 34 distinct ---------- */
/* eff keys: dmg,hits,all,block,draw,energy,poison,weak,vuln,strength,heal,selfDmg,exhaust,power,retainBlock,blockPerTurn,strPerTurn,doublePoison,energyIfKill... */
const CARDS={
strike:{n:'Strike',c:1,t:'Attack',r:'starter',i:'sword',col:'#8a2b1d',bg:'linear-gradient(160deg,#7a2b35,#3d1220)',d:'Deal 6 damage.',u:{dmg:9},eff:{dmg:6},ud:'Deal 9 damage.'},
defend:{n:'Defend',c:1,t:'Skill',r:'starter',i:'shield',col:'#2b4a7a',bg:'linear-gradient(160deg,#2b4a7a,#12203d)',d:'Gain 5 Block.',eff:{block:5},u:{block:8},ud:'Gain 8 Block.'},
bash:{n:'Bash',c:2,t:'Attack',r:'starter',i:'fist',col:'#6e3a12',bg:'linear-gradient(160deg,#8a5a22,#3d2408)',d:'Deal 8 damage. Apply 2 Vulnerable.',eff:{dmg:8,vuln:2},u:{dmg:10,vuln:3},ud:'Deal 10 damage. Apply 3 Vulnerable.'},
cleave:{n:'Cleave',c:1,t:'Attack',r:'common',i:'sword',col:'#7a1d2b',bg:'linear-gradient(160deg,#96222e,#420d18)',d:'Deal 8 damage to ALL enemies.',eff:{dmg:8,all:1},u:{dmg:11},ud:'Deal 11 damage to ALL enemies.'},
ironwave:{n:'Iron Wave',c:1,t:'Attack',r:'common',i:'shield',col:'#445',bg:'linear-gradient(160deg,#5a6b7a,#26313d)',d:'Gain 5 Block. Deal 5 damage.',eff:{block:5,dmg:5},u:{block:7,dmg:7},ud:'Gain 7 Block. Deal 7 damage.'},
shrug:{n:'Shrug It Off',c:1,t:'Skill',r:'common',i:'wind',col:'#2b5a4a',bg:'linear-gradient(160deg,#2e6b57,#123028)',d:'Gain 8 Block. Draw 1 card.',eff:{block:8,draw:1},u:{block:11},ud:'Gain 11 Block. Draw 1 card.'},
pommel:{n:'Pommel Strike',c:1,t:'Attack',r:'common',i:'sword',col:'#5a3a7a',bg:'linear-gradient(160deg,#6b4a8a,#2c183e)',d:'Deal 9 damage. Draw 1 card.',eff:{dmg:9,draw:1},u:{dmg:10,draw:2},ud:'Deal 10 damage. Draw 2 cards.'},
twin:{n:'Twin Strike',c:1,t:'Attack',r:'common',i:'sword',col:'#8a2b4a',bg:'linear-gradient(160deg,#a83c5e,#4d1226)',d:'Deal 5 damage twice.',eff:{dmg:5,hits:2},u:{dmg:7},ud:'Deal 7 damage twice.'},
poisonstab:{n:'Poisoned Stab',c:1,t:'Attack',r:'common',i:'drop',col:'#2e6b2e',bg:'linear-gradient(160deg,#3f7d33,#183d14)',d:'Deal 6 damage. Apply 3 Poison.',eff:{dmg:6,poison:3},u:{dmg:8,poison:4},ud:'Deal 8 damage. Apply 4 Poison.'},
deadlypoison:{n:'Deadly Poison',c:1,t:'Skill',r:'common',i:'skull',col:'#3d6b1d',bg:'linear-gradient(160deg,#4d7d22,#203d0d)',d:'Apply 5 Poison.',eff:{poison:5},u:{poison:7},ud:'Apply 7 Poison.'},
dash:{n:'Dash',c:2,t:'Attack',r:'common',i:'wind',col:'#2b6b7a',bg:'linear-gradient(160deg,#2e7d8a,#123a42)',d:'Gain 10 Block. Deal 10 damage.',eff:{block:10,dmg:10},u:{block:13,dmg:13},ud:'Gain 13 Block. Deal 13 damage.'},
legsweep:{n:'Leg Sweep',c:2,t:'Skill',r:'common',i:'wind',col:'#6b5a2b',bg:'linear-gradient(160deg,#8a7433,#40340f)',d:'Apply 2 Weak. Gain 11 Block.',eff:{weak:2,block:11,self:1},u:{weak:3,block:14},ud:'Apply 3 Weak. Gain 14 Block.'},
emberspark:{n:'Ember Spark',c:0,t:'Attack',r:'common',i:'flame',col:'#c2571d',bg:'linear-gradient(160deg,#d96b27,#5e2408)',d:'Deal 4 damage. Draw 1 card.',eff:{dmg:4,draw:1},u:{dmg:6},ud:'Deal 6 damage. Draw 1 card.'},
flamebarrier:{n:'Flame Barrier',c:2,t:'Skill',r:'uncommon',i:'flame',col:'#a83c12',bg:'linear-gradient(160deg,#c24d1d,#4d1805)',d:'Gain 12 Block. Attackers take 4 damage this turn.',eff:{block:12,thorns:4,self:1},u:{block:16,thorns:6},ud:'Gain 16 Block. Attackers take 6 damage this turn.'},
uppercut:{n:'Uppercut',c:2,t:'Attack',r:'uncommon',i:'fist',col:'#7a4a12',bg:'linear-gradient(160deg,#9c6222,#452a08)',d:'Deal 13 damage. Apply 1 Weak and 1 Vulnerable.',eff:{dmg:13,weak:1,vuln:1},u:{dmg:13,weak:2,vuln:2},ud:'Deal 13 damage. Apply 2 Weak and 2 Vulnerable.'},
inflame:{n:'Inflame',c:1,t:'Power',r:'uncommon',i:'flame',col:'#b91f2e',bg:'linear-gradient(160deg,#c22e3d,#4d0d18)',d:'Gain 2 Strength.',eff:{strength:2,self:1},u:{strength:3},ud:'Gain 3 Strength.'},
metallicize:{n:'Metallicize',c:1,t:'Power',r:'uncommon',i:'shield',col:'#5a6b7a',bg:'linear-gradient(160deg,#71808f,#2c3742)',d:'At end of turn, gain 3 Block.',eff:{power:'metal',blockPerTurn:3,self:1},u:{blockPerTurn:4},ud:'At end of turn, gain 4 Block.'},
burningpact:{n:'Burning Pact',c:1,t:'Skill',r:'uncommon',i:'book',col:'#8a2b12',bg:'linear-gradient(160deg,#a83c22,#451408)',d:'Lose 3 HP. Draw 3 cards.',eff:{selfDmg:3,draw:3,self:1},u:{draw:4},ud:'Lose 3 HP. Draw 4 cards.'},
fireball:{n:'Fireball',c:2,t:'Attack',r:'uncommon',i:'flame',col:'#e2572b',bg:'linear-gradient(160deg,#e86a2b,#5e1f05)',d:'Deal 16 damage to ALL enemies. Exhaust.',eff:{dmg:16,all:1,exhaust:1},u:{dmg:20},ud:'Deal 20 damage to ALL enemies. Exhaust.'},
riddle:{n:'Riddle with Holes',c:1,t:'Attack',r:'uncommon',i:'sword',col:'#4a2a6b',bg:'linear-gradient(160deg,#5e3a8a,#24103d)',d:'Deal 3 damage 5 times.',eff:{dmg:3,hits:5},u:{dmg:4},ud:'Deal 4 damage 5 times.'},
blur:{n:'Blur',c:1,t:'Skill',r:'uncommon',i:'moon',col:'#2b3a6b',bg:'linear-gradient(160deg,#3a4d8a,#141f42)',d:'Gain 8 Block. Block is not removed next turn.',eff:{block:8,retainBlock:1,self:1},u:{block:11},ud:'Gain 11 Block. Block is not removed next turn.'},
catalyst:{n:'Catalyst',c:1,t:'Skill',r:'uncommon',i:'drop',col:'#2e7d4f',bg:'linear-gradient(160deg,#35a05e,#123d24)',d:'Double the enemy\'s Poison.',eff:{doublePoison:1},u:{exhaust:0},ud:'Double the enemy\'s Poison. (No Exhaust)'},
glassknife:{n:'Glass Knife',c:1,t:'Attack',r:'uncommon',i:'gem',col:'#2b7a8a',bg:'linear-gradient(160deg,#35a0b5,#12424d)',d:'Deal 8 damage twice.',eff:{dmg:8,hits:2},u:{dmg:12},ud:'Deal 12 damage twice.'},
adrenaline:{n:'Adrenaline',c:0,t:'Skill',r:'rare',i:'bolt',col:'#d9a521',bg:'linear-gradient(160deg,#e8b52b,#5e4205)',d:'Gain 1 Energy. Draw 2 cards. Exhaust.',eff:{energy:1,draw:2,exhaust:1,self:1},u:{energy:2},ud:'Gain 2 Energy. Draw 2 cards. Exhaust.'},
offering:{n:'Offering',c:0,t:'Skill',r:'rare',i:'heart',col:'#96222e',bg:'linear-gradient(160deg,#b52e3d,#45101a)',d:'Lose 6 HP. Gain 2 Energy. Draw 3 cards. Exhaust.',eff:{selfDmg:6,energy:2,draw:3,exhaust:1,self:1},u:{draw:5},ud:'Lose 6 HP. Gain 2 Energy. Draw 5 cards. Exhaust.'},
bludgeon:{n:'Bludgeon',c:3,t:'Attack',r:'rare',i:'fist',col:'#6b2b12',bg:'linear-gradient(160deg,#8a3d22,#331408)',d:'Deal 32 damage.',eff:{dmg:32},u:{dmg:42},ud:'Deal 42 damage.'},
immolate:{n:'Immolate',c:2,t:'Attack',r:'rare',i:'flame',col:'#e2572b',bg:'linear-gradient(160deg,#f07a35,#6b2405)',d:'Deal 21 damage to ALL enemies. Take 4 damage.',eff:{dmg:21,all:1,selfDmg:4},u:{dmg:28},ud:'Deal 28 damage to ALL enemies. Take 4 damage.'},
feed:{n:'Feed',c:1,t:'Attack',r:'rare',i:'skull',col:'#5e1226',bg:'linear-gradient(160deg,#7d1d35,#2e0812)',d:'Deal 10 damage. Heal 4 HP. Exhaust.',eff:{dmg:10,heal:4,exhaust:1},u:{dmg:12,heal:6},ud:'Deal 12 damage. Heal 6 HP. Exhaust.'},
reaper:{n:'Reaper',c:2,t:'Attack',r:'rare',i:'moon',col:'#3d2b5e',bg:'linear-gradient(160deg,#4d3a7d,#1a1230)',d:'Deal 7 damage to ALL enemies. Heal 2 HP per enemy hit. Exhaust.',eff:{dmg:7,all:1,healPerHit:2,exhaust:1},u:{dmg:9},ud:'Deal 9 damage to ALL enemies. Heal 2 HP per enemy hit. Exhaust.'},
demonform:{n:'Demon Form',c:3,t:'Power',r:'rare',i:'eye',col:'#8a1226',bg:'linear-gradient(160deg,#a81d35,#380812)',d:'At start of turn, gain 2 Strength.',eff:{power:'demon',strPerTurn:2,self:1},u:{strPerTurn:3},ud:'At start of turn, gain 3 Strength.'},
barricade:{n:'Barricade',c:3,t:'Power',r:'rare',i:'shield',col:'#2b4a6b',bg:'linear-gradient(160deg,#355e8a,#12263d)',d:'Block is not removed at start of turn.',eff:{power:'barricade',self:1},u:{},ud:'Block is not removed at start of turn.',uc:2},
juggernaut:{n:'Juggernaut',c:2,t:'Power',r:'rare',i:'fist',col:'#5e4a12',bg:'linear-gradient(160deg,#7d6222,#332608)',d:'Whenever you gain Block, deal 5 damage to a random enemy.',eff:{power:'jugger',self:1},u:{},ud:'Whenever you gain Block, deal 7 damage to a random enemy.',jug:7},
corruption:{n:'Second Wind',c:1,t:'Skill',r:'uncommon',i:'wind',col:'#2e6b57',bg:'linear-gradient(160deg,#35a07d,#123d2e)',d:'Gain 6 Block for each card in hand. Exhaust.',eff:{blockPerHand:6,exhaust:1,self:1},u:{blockPerHand:8},ud:'Gain 8 Block for each card in hand. Exhaust.'},
spotweakness:{n:'Spot Weakness',c:1,t:'Skill',r:'uncommon',i:'eye',col:'#6b5a8a',bg:'linear-gradient(160deg,#7d6ba3,#2c2242)',d:'If the enemy intends to attack, gain 3 Strength.',eff:{spot:3},u:{spot:4},ud:'If the enemy intends to attack, gain 4 Strength.'},
};
function cardDef(inst){const b=CARDS[inst.id];if(!inst.up)return b;const eff={...b.eff,...(b.u||{})};if(inst.id==='catalyst')delete eff.exhaust;return{...b,eff,d:b.ud||b.d,c:(b.uc!=null?b.uc:b.c),n:b.n+'+'}}
const POOL=Object.keys(CARDS).filter(id=>CARDS[id].r!=='starter');

/* ---------- enemies: 10 types + boss ---------- */
const ENEMIES={
slime:{n:'Acid Slime',hp:[28,34],col:'#4da33d',kind:'slime',moves:[{k:'atk',d:6},{k:'debuff',weak:1,label:'Lick'},{k:'atk',d:8}]},
cultist:{n:'Cultist',hp:[48,54],col:'#5e3a8a',kind:'cultist',moves:[{k:'buff',str:3,label:'Ritual'},{k:'atk',d:5},{k:'atk',d:5}]},
jawworm:{n:'Jaw Worm',hp:[40,46],col:'#8a6b3d',kind:'worm',moves:[{k:'atk',d:9},{k:'block',b:6,str:2,label:'Thrash'},{k:'atk',d:6}]},
louse:{n:'Red Louse',hp:[18,24],col:'#b52e3d',kind:'louse',moves:[{k:'atk',d:5},{k:'atk',d:4},{k:'buff',str:2,label:'Grow'}]},
gremlin:{n:'Mad Gremlin',hp:[30,36],col:'#c28a2b',kind:'gremlin',moves:[{k:'atk',d:6},{k:'atk',d:3,hits:2},{k:'debuff',weak:2,label:'Taunt'}]},
sentry:{n:'Sentry',hp:[38,42],col:'#8a9aa8',kind:'sentry',moves:[{k:'atk',d:7},{k:'debuff',vuln:1,label:'Beam'},{k:'atk',d:7}]},
slaver:{n:'Slaver',hp:[46,52],col:'#7a4a2b',kind:'slaver',moves:[{k:'atk',d:10},{k:'debuff',weak:1,label:'Entangle'},{k:'atk',d:6}]},
knight:{n:'Ember Knight',hp:[62,70],col:'#c2571d',kind:'knight',moves:[{k:'atk',d:11},{k:'block',b:10,label:'Guard'},{k:'atk',d:6,hits:2}]},
wraith:{n:'Ash Wraith',hp:[44,50],col:'#9aa8c2',kind:'wraith',moves:[{k:'atk',d:8},{k:'debuff',vuln:2,label:'Haunt'},{k:'atk',d:5,hits:2}]},
spiker:{n:'Spike Slime',hp:[52,58],col:'#3d8a7d',kind:'slime',moves:[{k:'atk',d:7},{k:'buff',str:2,label:'Spikes'},{k:'atk',d:10}]},
nob:{n:'Gremlin Nob',hp:[82,88],col:'#a86b1d',kind:'gremlin',elite:1,moves:[{k:'buff',str:2,label:'Bellow'},{k:'atk',d:11},{k:'atk',d:6,hits:2}]},
lagavulin:{n:'Lagavulin',hp:[104,112],col:'#4a5e8a',kind:'wraith',elite:1,moves:[{k:'atk',d:14},{k:'debuff',weak:1,vuln:1,label:'Siphon'},{k:'atk',d:10}]},
book:{n:'Book of Stabbing',hp:[96,104],col:'#7d1d35',kind:'sentry',elite:1,moves:[{k:'atk',d:5,hits:3},{k:'atk',d:11},{k:'atk',d:4,hits:4}]},
boss:{n:'The Pyre Sovereign',hp:[240,240],col:'#e2572b',kind:'boss',boss:1,moves:[{k:'buff',str:2,label:'Ignite'},{k:'atk',d:13},{k:'atk',d:6,hits:3},{k:'debuff',weak:2,vuln:1,label:'Ashen Curse'},{k:'atk',d:19}]},
};
const RELICS={
blood:{n:'Burning Blood',i:'🩸',d:'Heal 6 HP after each combat.'},
vajra:{n:'Vajra',i:'🔱',d:'Start each combat with 1 Strength.'},
anchor:{n:'Anchor',i:'⚓',d:'Start each combat with 10 Block.'},
lantern:{n:'Lantern',i:'🏮',d:'Gain 1 Energy on the first turn of combat.'},
marbles:{n:'Bag of Marbles',i:'🔮',d:'At combat start, apply 1 Vulnerable to ALL enemies.'},
flower:{n:'Happy Flower',i:'🌻',d:'Every 3 turns, gain 1 Energy.'},
strawberry:{n:'Strawberry',i:'🍓',d:'Raise Max HP by 7.'},
meat:{n:'Meat on the Bone',i:'🍖',d:'If HP is at or below half at combat end, heal 12.'},
fan:{n:'Ornamental Fan',i:'🪭',d:'Every 3 Attacks in a turn, gain 4 Block.'},
kunai:{n:'Kunai',i:'🗡️',d:'Every 3 Attacks in a turn, gain 1 Strength.'},
};
const POTIONS={
fire:{n:'Fire Potion',i:'🔥',d:'Deal 20 damage to an enemy.',target:1},
block:{n:'Block Potion',i:'🛡️',d:'Gain 12 Block.'},
energy:{n:'Energy Potion',i:'⚡',d:'Gain 2 Energy.'},
strength:{n:'Strength Potion',i:'💪',d:'Gain 2 Strength.'},
poison:{n:'Poison Potion',i:'☠️',d:'Apply 6 Poison to an enemy.',target:1},
heal:{n:'Regen Potion',i:'💚',d:'Heal 15 HP.'},
draw:{n:'Swift Potion',i:'🌀',d:'Draw 3 cards.'},
};
const EVENTS=[
{n:'A Shrine of Embers',t:'An ancient shrine smoulders. Offerings of gold glitter in the ash.',opts:[{label:'Pray — heal 15 HP',fn:()=>heal(15)},{label:'Take the gold — gain 60 gold, lose 6 HP',fn:()=>{G.gold+=60;hurtPlayer(6,true)}},{label:'Leave',fn:()=>{}}]},
{n:'The Wandering Alchemist',t:'"A draught for the road, traveller? Or perhaps you would trade blood for power."',opts:[{label:'Buy a potion — 40 gold',need:()=>G.gold>=40,fn:()=>{G.gold-=40;gainPotion()}},{label:'Blood pact — lose 8 Max HP, gain a relic',fn:()=>{G.maxHp-=8;G.hp=Math.min(G.hp,G.maxHp);gainRelic()}},{label:'Decline',fn:()=>{}}]},
{n:'A Forgotten Forge',t:'The coals are still warm. Your blade hums in sympathy.',opts:[{label:'Upgrade a random card',fn:()=>{const c=G.deck.filter(x=>!x.up);if(c.length)pick(c).up=1}},{label:'Melt scrap — gain 45 gold',fn:()=>{G.gold+=45}},{label:'Rest by the forge — heal 10 HP',fn:()=>heal(10)}]},
{n:'The Gambler',t:'A masked figure shuffles a deck of bone cards. "Double or nothing?"',opts:[{label:'Bet 50 gold — 50% to win 120',need:()=>G.gold>=50,fn:()=>{G.gold-=50;if(rng()<0.5)G.gold+=120}},{label:'Walk away',fn:()=>{}}]},
];

/* ---------- state ---------- */
let G=null, uid=1;
const mkCard=id=>({id,up:0,uid:uid++});
function newRun(seed,asc){
  rng=mulberry32(seed); uid=1;
  G={seed,asc,screen:'map',floor:0,hp:asc>=3?68:75,maxHp:asc>=3?68:75,gold:99,
     deck:[...Array(5)].map(()=>mkCard('strike')).concat([...Array(4)].map(()=>mkCard('defend')),[mkCard('bash')]),
     relics:['blood'],potions:[null,null,null],map:genMap(),path:[],kills:0,cardsPlayed:0,turns:0,log:[],combat:null,shop:null,reward:null,event:null,msg:''};
  log('The climb begins. Seed '+seed+(asc?' · Ascension '+asc:''));
}
function genMap(){
  const rows=[];const types=['battle','battle','battle','elite','event','shop','rest'];
  for(let f=1;f<=14;f++){
    let row;
    if(f===1)row=['battle','battle','battle'];
    else if(f===8)row=['rest','shop','event'];
    else if(f===14)row=['rest','rest','shop'];
    else{row=[pick(types),pick(types),pick(types)];if(f<4)row=row.map(t=>t==='elite'?'battle':t)}
    rows.push(row);
  }
  rows.push(['boss']);return rows;
}
function log(m){if(G){G.log.unshift(m);G.log=G.log.slice(0,6)}}
function heal(n){G.hp=clamp(G.hp+n,0,G.maxHp)}
function gainPotion(){const s=G.potions.indexOf(null);if(s>=0)G.potions[s]=pick(Object.keys(POTIONS))}
function gainRelic(){const left=Object.keys(RELICS).filter(r=>!G.relics.includes(r));if(!left.length){G.gold+=60;return}const r=pick(left);G.relics.push(r);if(r==='strawberry'){G.maxHp+=7;heal(7)}log('Relic gained: '+RELICS[r].n)}
function hasRelic(r){return G.relics.includes(r)}

/* ---------- combat ---------- */
function makeEnemy(id){
  const b=ENEMIES[id];const scale=(b.boss?1:1+G.floor*0.032)+(G.asc*0.07);
  const hp=Math.round(ri(b.hp[0],b.hp[1])*scale);
  return{id,n:b.n,hp,maxHp:hp,block:0,str:0,poison:0,weak:0,vuln:0,moveIdx:ri(0,b.moves.length-1),intent:null,kind:b.kind,col:b.col,elite:!!b.elite,boss:!!b.boss};
}
function startCombat(kind){
  let ids;
  if(kind==='boss')ids=['boss'];
  else if(kind==='elite')ids=[pick(['nob','lagavulin','book'])];
  else{const pool=G.floor<=3?['slime','louse','gremlin','jawworm']:['cultist','sentry','slaver','knight','wraith','spiker','jawworm','gremlin'];
    ids=rng()<0.36&&G.floor>5?[pick(pool),pick(pool)]:[pick(pool)]}
  const c={kind,enemies:ids.map(makeEnemy),draw:shuffle(G.deck.map(x=>({...x}))),hand:[],discard:[],exhaust:[],
    energy:3,block:0,str:0,weak:0,vuln:0,turn:0,powers:{},thorns:0,retain:0,attacksThisTurn:0,selected:-1,over:false};
  G.combat=c;G.screen='combat';
  if(hasRelic('vajra'))c.str+=1;
  if(hasRelic('anchor'))c.block+=10;
  if(hasRelic('marbles'))c.enemies.forEach(e=>e.vuln+=1);
  c.enemies.forEach(rollIntent);
  startTurn(true);
  log(kind==='boss'?'The Pyre Sovereign rises!':kind==='elite'?'An elite blocks the way!':'Enemies approach!');
}
function rollIntent(e){const m=ENEMIES[e.id].moves[e.moveIdx%ENEMIES[e.id].moves.length];e.moveIdx++;e.intent=m}
function intentText(e){const m=e.intent;if(!m)return'';
  if(m.k==='atk'){let d=m.d+e.str;if(e.weak>0)d=Math.floor(d*0.75);return'⚔ '+(m.hits?d+'×'+m.hits:d)}
  if(m.k==='block')return'🛡 '+(m.label||'Defend');
  if(m.k==='buff')return'⬆ '+(m.label||'Buff');
  return'✦ '+(m.label||'Debuff')}
function startTurn(first){
  const c=G.combat;c.turn++;G.turns++;
  if(!first){ if(!(c.powers.barricade||c.retain>0))c.block=0; c.retain=Math.max(0,c.retain-1);
    if(c.powers.demon)c.str+=c.powers.demon; }
  c.energy=3+(first&&hasRelic('lantern')?1:0)+(hasRelic('flower')&&c.turn%3===0?1:0);
  c.attacksThisTurn=0;c.thorns=0;c.selected=-1;
  drawCards(5);sfx('draw');
}
function drawCards(n){const c=G.combat;
  for(let i=0;i<n;i++){if(!c.draw.length){if(!c.discard.length)break;c.draw=shuffle(c.discard);c.discard=[]}
    if(c.hand.length>=10)break;c.hand.push(c.draw.pop())}}
function gainBlock(n){const c=G.combat;c.block+=n;
  if(c.powers.jugger){const alive=c.enemies.filter(e=>e.hp>0);if(alive.length)damageEnemy(pick(alive),c.powers.jugger,true)}}
function damageEnemy(e,amount,pierce){
  if(e.hp<=0)return;let d=amount;
  const c=G.combat;
  if(!pierce){/* strength/weak applied by caller for card attacks */}
  if(e.vuln>0)d=Math.floor(d*1.5);
  let rem=d;
  if(e.block>0){const absorbed=Math.min(e.block,rem);e.block-=absorbed;rem-=absorbed}
  e.hp-=rem;floatNum(e,'-'+d,'#ffd24d');flashEnemy(e);
  if(e.hp<=0){e.hp=0;G.kills++;log(e.n+' slain!');sfx('kill')}
}
function hurtPlayer(d,ignoreBlock){
  const c=G.combat;let rem=d;
  if(c&&!ignoreBlock&&c.block>0){const a=Math.min(c.block,rem);c.block-=a;rem-=a;if(a>0)sfx('block')}
  if(rem>0){G.hp-=rem;floatNum('player','-'+rem,'#ff6b6b');shake();sfx('hurt')}
  if(G.hp<=0){G.hp=0;endRun(false)}
}
function cardDamage(base){const c=G.combat;let d=base+c.str;if(c.weak>0)d=Math.floor(d*0.75);return Math.max(0,d)}
function needsTarget(inst){const e=cardDef(inst).eff;return !e.self&&!e.all&&(e.dmg||e.poison||e.weak||e.vuln||e.doublePoison||e.spot)}
function playCard(idx,target){
  const c=G.combat;if(!c||c.over)return;const inst=c.hand[idx];if(!inst)return;
  const def=cardDef(inst),e=def.eff;
  if(def.c>c.energy){log('Not enough Energy.');return}
  const alive=c.enemies.filter(x=>x.hp>0);
  if(needsTarget(inst)&&!target){if(alive.length===1)target=alive[0];else{c.selected=idx;render();return}}
  c.energy-=def.c;c.hand.splice(idx,1);c.selected=-1;G.cardsPlayed++;
  sfx(def.t==='Attack'?'attack':def.t==='Power'?'power':'skill');
  const targets=e.all?alive:(target?[target]:[]);
  if(e.selfDmg)hurtPlayer(e.selfDmg,true);
  if(e.strength)c.str+=e.strength;
  if(e.energy)c.energy+=e.energy;
  if(e.block)gainBlock(e.block);
  if(e.blockPerHand)gainBlock(e.blockPerHand*(c.hand.length+1));
  if(e.retainBlock)c.retain=2;
  if(e.thorns)c.thorns=e.thorns;
  if(e.power)c.powers[e.power]=e.power==='metal'?e.blockPerTurn:e.power==='demon'?e.strPerTurn:e.power==='jugger'?(def.jug||5):1;
  if(e.spot&&target&&target.intent&&target.intent.k==='atk')c.str+=e.spot;
  let hitsDone=0;
  if(e.dmg){const hits=e.hits||1;
    for(const t of targets)for(let h=0;h<hits;h++){if(t.hp>0){damageEnemy(t,cardDamage(e.dmg));hitsDone++}}
    if(def.t==='Attack'){c.attacksThisTurn++;
      if(c.attacksThisTurn%3===0){if(hasRelic('fan'))gainBlock(4);if(hasRelic('kunai'))c.str+=1}}}
  for(const t of targets){if(e.poison)t.poison+=e.poison;if(e.weak)t.weak+=e.weak;if(e.vuln)t.vuln+=e.vuln;
    if(e.doublePoison)t.poison*=2}
  if(e.heal)heal(e.heal);
  if(e.healPerHit)heal(e.healPerHit*hitsDone);
  if(e.draw)drawCards(e.draw);
  if(e.exhaust||def.t==='Power')c.exhaust.push(inst);else c.discard.push(inst);
  log('Played '+def.n+'.');
  checkCombatEnd();render();
}
function endTurn(){
  const c=G.combat;if(!c||c.over)return;sfx('end');
  c.discard.push(...c.hand);c.hand=[];c.selected=-1;
  if(c.powers.metal)gainBlock(c.powers.metal);
  // poison ticks
  for(const e of c.enemies){if(e.hp>0&&e.poison>0){e.hp-=e.poison;floatNum(e,'☠'+e.poison,'#7dd87d');e.poison--;if(e.hp<=0){e.hp=0;G.kills++;log(e.n+' succumbs to poison!')}}}
  if(checkCombatEnd()){render();return}
  // enemy turns
  for(const e of c.enemies){if(e.hp<=0)continue;const m=e.intent;e.block=0;
    if(m.k==='atk'){const hits=m.hits||1;for(let h=0;h<hits;h++){if(G.hp<=0)break;
        let d=m.d+e.str;if(e.weak>0)d=Math.floor(d*0.75);if(c.vuln>0)d=Math.floor(d*1.5);
        hurtPlayer(Math.max(0,d));if(c.thorns&&e.hp>0)damageEnemy(e,c.thorns,true)}}
    else if(m.k==='block'){e.block+=(m.b||8);if(m.str)e.str+=m.str}
    else if(m.k==='buff'){if(m.str)e.str+=m.str}
    else{if(m.weak)c.weak+=m.weak;if(m.vuln)c.vuln+=m.vuln}
    if(e.weak>0)e.weak--;if(e.vuln>0)e.vuln--;rollIntent(e)}
  if(G.hp<=0){render();return}
  if(checkCombatEnd()){render();return}
  if(c.weak>0)c.weak--;if(c.vuln>0)c.vuln--;
  startTurn(false);render();
}
function checkCombatEnd(){
  const c=G.combat;if(!c||c.over)return false;
  if(c.enemies.every(e=>e.hp<=0)){c.over=true;combatWon();return true}
  return false;
}
function combatWon(){
  const c=G.combat;sfx('victory');
  if(hasRelic('blood'))heal(6);
  if(hasRelic('meat')&&G.hp<=G.maxHp/2)heal(12);
  if(c.kind==='boss'){endRun(true);return}
  const gold=c.kind==='elite'?ri(35,50):ri(12,26);G.gold+=gold;
  const choices=[];const used=new Set();
  for(let i=0;i<3;i++){let id;let guard=0;
    do{const roll=rng();const rarity=roll<0.62?'common':roll<0.92?'uncommon':'rare';
      const pool=POOL.filter(x=>CARDS[x].r===rarity&&!used.has(x));id=pick(pool.length?pool:POOL);guard++}while(used.has(id)&&guard<20);
    used.add(id);choices.push(mkCard(id))}
  G.reward={gold,choices,potion:rng()<0.4?pick(Object.keys(POTIONS)):null,relic:c.kind==='elite'};
  if(G.reward.relic)gainRelic();
  if(G.reward.potion){const s=G.potions.indexOf(null);if(s>=0)G.potions[s]=G.reward.potion;else G.reward.potion=null}
  G.screen='reward';log('Victory! +'+gold+' gold.');
}
function usePotion(slot,target){
  const id=G.potions[slot];if(!id||!G.combat||G.screen!=='combat')return;
  const p=POTIONS[id],c=G.combat,alive=c.enemies.filter(e=>e.hp>0);
  if(p.target&&!target){if(alive.length===1)target=alive[0];else{G.pendingPotion=slot;log('Choose a target for '+p.n);render();return}}
  G.potions[slot]=null;G.pendingPotion=null;sfx('potion');
  if(id==='fire')damageEnemy(target,20,true);
  if(id==='poison')target.poison+=6;
  if(id==='block')gainBlock(12);
  if(id==='energy')c.energy+=2;
  if(id==='strength')c.str+=2;
  if(id==='heal')heal(15);
  if(id==='draw')drawCards(3);
  checkCombatEnd();render();
}
function endRun(won){
  G.screen=won?'victory':'gameover';G.won=won;sfx(won?'win':'defeat');
  const score=G.floor*100+G.kills*25+G.gold+G.deck.length*5+(won?1000:0)+G.asc*200;
  G.score=score;
  try{const best=JSON.parse(localStorage.getItem('emberfall-best')||'null');
    if(!best||score>best.score)localStorage.setItem('emberfall-best',JSON.stringify({score,floor:G.floor,won,seed:G.seed,asc:G.asc,date:new Date().toISOString().slice(0,10)}))}catch(e){}
}
function chooseNode(type){
  G.floor++;G.path.push(type);sfx('node');
  if(type==='battle'||type==='elite'||type==='boss')startCombat(type);
  else if(type==='rest')G.screen='rest';
  else if(type==='shop'){genShop();G.screen='shop'}
  else if(type==='event'){G.event=pick(EVENTS);G.screen='event'}
  render();
}
function genShop(){
  const cards=[];for(let i=0;i<5;i++){const id=pick(POOL);const r=CARDS[id].r;
    cards.push({inst:mkCard(id),price:r==='rare'?ri(140,175):r==='uncommon'?ri(68,90):ri(45,60),sold:false})}
  const left=Object.keys(RELICS).filter(r=>!G.relics.includes(r));
  G.shop={cards,relic:left.length?{id:pick(left),price:ri(140,170),sold:false}:null,
    potion:{id:pick(Object.keys(POTIONS)),price:ri(48,62),sold:false},removePrice:75,removed:false};
}

/* ---------- sprites: layered inline-SVG illustrations ---------- */
function sprite(kind,col){
  const glow=`<ellipse cx="100" cy="188" rx="62" ry="12" fill="rgba(0,0,0,.5)"/>`;
  const eyes=(x1,x2,y,r)=>`<circle cx="${x1}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x1}" cy="${y}" r="${r/2}" fill="#1a0d1d"/><circle cx="${x2}" cy="${y}" r="${r/2}" fill="#1a0d1d"/>`;
  const bodies={
  hero:`<path d="M100 22 L128 70 L138 182 L62 182 L72 70 Z" fill="#5e2b3d"/><path d="M100 22 L128 70 L122 182 L78 182 L72 70 Z" fill="#7d3a4d"/><circle cx="100" cy="52" r="24" fill="#e8b98a"/><path d="M74 50 Q100 8 126 50 L118 34 Q100 22 82 34 Z" fill="#2c183e"/><path d="M126 84 L168 34 L176 42 L140 100 Z" fill="#d9dee6"/><path d="M60 92 L34 130 L58 142 L74 108 Z" fill="#8a5a2b"/><circle cx="100" cy="96" r="11" fill="#ffb84d"/><path d="M100 82 C106 92 112 96 108 106 A9 9 0 1 1 92 106 C88 96 96 92 100 82Z" fill="#e2572b"/>${eyes(91,109,52,3.4)}`,
  slime:`<path d="M34 182 Q26 92 100 66 Q174 92 166 182 Q132 196 100 186 Q66 196 34 182Z" fill="${col}"/><path d="M52 150 Q58 96 104 82 Q76 108 72 156Z" fill="rgba(255,255,255,.35)"/><circle cx="72" cy="126" r="9" fill="rgba(255,255,255,.25)"/><circle cx="132" cy="142" r="6" fill="rgba(255,255,255,.25)"/>${eyes(80,120,116,8)}<path d="M82 148 Q100 160 118 148" stroke="#12300d" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  cultist:`<path d="M100 16 L140 78 L150 184 L50 184 L60 78Z" fill="${col}"/><path d="M100 16 L126 78 L120 184 L80 184 L74 78Z" fill="rgba(255,255,255,.14)"/><ellipse cx="100" cy="66" rx="25" ry="30" fill="#170d24"/>${eyes(90,110,64,4.5)}<path d="M142 60 L162 170" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><circle cx="142" cy="50" r="13" fill="#c9a2ff"/><circle cx="142" cy="50" r="22" fill="rgba(201,162,255,.25)"/>`,
  worm:`<path d="M30 184 Q40 96 96 78 Q160 62 166 118 Q170 162 128 176 L44 184Z" fill="${col}"/><path d="M62 96 Q74 140 62 182 M98 82 Q108 132 98 182 M132 84 Q140 130 132 176" stroke="rgba(0,0,0,.3)" stroke-width="7" fill="none"/><circle cx="146" cy="104" r="30" fill="${col}"/><path d="M124 118 Q146 138 170 116 L160 132 L148 120 L136 134Z" fill="#fff3cf"/>${eyes(136,158,92,5)}`,
  louse:`<ellipse cx="100" cy="128" rx="62" ry="52" fill="${col}"/><path d="M52 96 L26 60 M74 84 L62 42 M126 84 L140 42 M148 96 L176 62 M48 160 L18 182 M152 160 L184 182" stroke="${col}" stroke-width="9" stroke-linecap="round"/><path d="M64 92 Q100 76 136 92 M58 128 H142 M66 162 Q100 176 134 162" stroke="rgba(0,0,0,.32)" stroke-width="6" fill="none"/>${eyes(80,120,118,8)}<path d="M84 148 L94 160 L104 148 L114 160" stroke="#fff" stroke-width="4" fill="none"/>`,
  gremlin:`<circle cx="100" cy="78" r="42" fill="${col}"/><path d="M60 62 L22 34 L52 88 M140 62 L178 34 L148 88" fill="${col}"/><path d="M68 116 L132 116 L142 184 L58 184Z" fill="#5e4630"/>${eyes(84,116,72,6)}<path d="M78 98 Q100 112 124 96 L114 108 L102 98 L90 108Z" fill="#fff3cf"/><path d="M140 128 L176 92 L184 100 L154 142Z" fill="#d9dee6"/>`,
  sentry:`<path d="M58 184 L66 66 Q100 34 134 66 L142 184Z" fill="${col}"/><path d="M66 66 Q100 34 134 66 L130 92 Q100 70 70 92Z" fill="rgba(0,0,0,.3)"/><circle cx="100" cy="108" r="24" fill="#1a2430"/><circle cx="100" cy="108" r="13" fill="#ffcf5c"/><circle cx="100" cy="108" r="5" fill="#7a1d12"/><path d="M58 130 L24 164 M142 130 L176 164" stroke="${col}" stroke-width="13" stroke-linecap="round"/><path d="M76 184 L84 150 H116 L124 184Z" fill="rgba(0,0,0,.35)"/>`,
  slaver:`<path d="M72 74 L128 74 L138 184 L62 184Z" fill="${col}"/><circle cx="100" cy="50" r="27" fill="#d9a878"/><path d="M72 44 Q100 12 128 44 L128 30 Q100 20 72 30Z" fill="#331408"/><path d="M76 62 Q100 76 124 62 L120 84 Q100 94 80 84Z" fill="#4d2c14"/>${eyes(90,110,50,3.6)}<path d="M134 96 Q172 110 166 150 Q162 176 140 170" stroke="#c9c9c9" stroke-width="5" fill="none"/><path d="M52 100 L24 150" stroke="#d9a878" stroke-width="13" stroke-linecap="round"/>`,
  knight:`<path d="M64 82 L136 82 L146 184 L54 184Z" fill="${col}"/><path d="M72 40 Q100 14 128 40 L124 84 L76 84Z" fill="#8a9aa8"/><path d="M84 58 H116" stroke="#170d24" stroke-width="7" stroke-linecap="round"/><path d="M100 16 Q126 2 142 20 Q118 22 106 36Z" fill="#e2572b"/><path d="M142 92 L182 40 L190 48 L158 108Z" fill="#e8edf2"/><path d="M40 96 L70 88 L70 150 Q54 162 40 148Z" fill="#5e2b12"/><circle cx="100" cy="122" r="15" fill="#ffb84d"/><path d="M100 108 C107 118 112 122 108 132 A9 9 0 1 1 92 132 C88 122 95 118 100 108Z" fill="#c22e1d"/>`,
  wraith:`<path d="M100 18 Q146 44 142 108 L152 184 L126 162 L108 188 L92 160 L72 186 L58 158 L46 182 L56 104 Q54 42 100 18Z" fill="${col}" opacity=".92"/><ellipse cx="100" cy="70" rx="27" ry="33" fill="#101826"/>${eyes(89,111,66,5)}<ellipse cx="100" cy="92" rx="8" ry="13" fill="#05080f"/><path d="M56 112 L20 140 M144 112 L180 140" stroke="${col}" stroke-width="11" stroke-linecap="round" opacity=".8"/>`,
  boss:`<path d="M100 30 L152 92 L164 188 L36 188 L48 92Z" fill="#4d1408"/><path d="M100 30 L136 92 L128 188 L72 188 L64 92Z" fill="${col}"/><path d="M62 52 Q22 16 8 44 Q40 44 54 78 M138 52 Q178 16 192 44 Q160 44 146 78" fill="#2c0d06"/><ellipse cx="100" cy="78" rx="30" ry="36" fill="#1d0803"/>${eyes(88,112,72,6)}<path d="M82 102 Q100 116 118 102 L110 116 L100 106 L90 116Z" fill="#ffd28a"/><circle cx="100" cy="146" r="21" fill="#ffd24d"/><path d="M100 124 C110 138 118 144 112 158 A13 13 0 1 1 88 158 C82 144 92 138 100 124Z" fill="#e2572b"/><path d="M44 118 L8 166 M156 118 L192 166" stroke="#7a2410" stroke-width="16" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 200 200">${glow}${bodies[kind]||bodies.slime}</svg>`;
}

/* ---------- rendering ---------- */
const NODE_ICON={battle:'⚔️',elite:'💀',rest:'🔥',shop:'🛒',event:'❓',boss:'👑'};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function cardHTML(inst,idx,opts){
  opts=opts||{};const d=cardDef(inst);const c=G&&G.combat;
  const unplay=opts.hand&&c&&d.c>c.energy;
  const sel=opts.hand&&c&&c.selected===idx;
  return `<div class="card r-${d.r}${opts.mini?' mini':''}${unplay?' unplayable':''}${sel?' selected':''}" ${opts.action?`data-action="${opts.action}" data-idx="${idx}"`:''} title="${esc(d.n)}">
    <div class="cost">${d.c}</div><div class="cname">${esc(d.n)}</div>
    <div class="art" style="background:${d.bg}">${icon(d.i,'#ffe9c4')}</div>
    <div class="ctype">${d.t} · ${d.r}</div><div class="ctext">${esc(d.d)}</div></div>`;
}
function topbar(){
  if(!G)return'';
  const relics=G.relics.map(r=>`<div class="relic" title="${RELICS[r].n}: ${RELICS[r].d}">${RELICS[r].i}</div>`).join('');
  const pots=G.potions.map((p,i)=>`<button class="potion${p?'':' empty'}" data-action="potion" data-idx="${i}" title="${p?POTIONS[p].n+': '+POTIONS[p].d:'Empty potion slot'}">${p?POTIONS[p].i:''}</button>`).join('');
  return `<div class="topbar"><b>EMBERFALL</b><span class="pill">❤️ ${G.hp}/${G.maxHp}</span>
   <span class="pill gold">🪙 ${G.gold}</span><span class="pill">Floor ${Math.max(1,G.floor)}/15</span>
   <span class="pill">🂠 Deck ${G.deck.length}</span><div class="relicbar">${relics}</div><div class="row" style="gap:5px">${pots}</div>
   <div class="spacer"></div><span class="small">seed ${G.seed}${G.asc?' · A'+G.asc:''}</span>
   <button class="iconbtn" data-action="deck">Deck</button>
   <button class="iconbtn" data-action="mute">${muted?'🔇':'🔊'}</button></div>`;
}
function statuses(o,isPlayer){
  const s=[];const c=G.combat;
  const block=isPlayer?c.block:o.block;
  if(block>0)s.push(`<span class="blockbadge">🛡 ${block}</span>`);
  const str=isPlayer?c.str:o.str;if(str)s.push(`<span class="st">💪 ${str}</span>`);
  if(o.poison>0)s.push(`<span class="st">☠ ${o.poison}</span>`);
  const weak=isPlayer?c.weak:o.weak,vuln=isPlayer?c.vuln:o.vuln;
  if(weak>0)s.push(`<span class="st">🌀 Weak ${weak}</span>`);
  if(vuln>0)s.push(`<span class="st">💔 Vuln ${vuln}</span>`);
  if(isPlayer){if(c.powers.demon)s.push(`<span class="st">👁 Demon ${c.powers.demon}</span>`);
    if(c.powers.metal)s.push(`<span class="st">⚙ Metal ${c.powers.metal}</span>`);
    if(c.powers.barricade)s.push(`<span class="st">🧱 Barricade</span>`);
    if(c.powers.jugger)s.push(`<span class="st">🥊 Juggernaut</span>`)}
  return `<div class="statuses">${s.join('')}</div>`;
}
function hpbar(hp,max){return `<div class="hpbar"><div class="hpfill" style="width:${clamp(hp/max*100,0,100)}%"></div><div class="hptext">${hp}/${max}</div></div>`}
function render(){
  const el=$('#screen');if(!el)return;
  if(!G){renderTitle(el);return}
  const s=G.screen;
  if(s==='map')renderMap(el);
  else if(s==='combat')renderCombat(el);
  else if(s==='reward')renderReward(el);
  else if(s==='shop')renderShop(el);
  else if(s==='rest')renderRest(el);
  else if(s==='event')renderEvent(el);
  else if(s==='deck')renderDeck(el);
  else if(s==='upgrade'||s==='remove')renderPickCard(el,s);
  else if(s==='victory'||s==='gameover')renderEnd(el,s==='victory');
}
function bestHTML(){try{const b=JSON.parse(localStorage.getItem('emberfall-best')||'null');
  return b?`<div class="small">Best run: <b class="gold">${b.score}</b> pts · floor ${b.floor}${b.won?' · 🏆 victory':''} · seed ${b.seed} · ${b.date}</div>`:''}catch(e){return''}}
function renderTitle(el){
  el.innerHTML=`<div class="center"><h1 class="title">EMBERFALL</h1>
  <div class="subtitle">A roguelike deckbuilder — climb the burning spire, forge your deck, slay the Pyre Sovereign.</div>
  <div class="panel" style="text-align:center">
    <div class="row"><label>Seed <input id="seed" size="10" value="${Math.floor(Math.random()*999999)}"></label>
    <label>Ascension <select id="asc">${[0,1,2,3,4,5].map(a=>`<option value="${a}">A${a}${a===0?' (normal)':''}</option>`).join('')}</select></label></div>
    <button class="bigbtn" data-action="start">⚔ Begin the Climb</button>
    <div class="small">15 floors · ${Object.keys(CARDS).length} cards · ${Object.keys(ENEMIES).length} enemy types · relics, potions, shops, events<br>
    Click a card, then click an enemy. Keys: <span class="kbd">1</span>–<span class="kbd">9</span> play card · <span class="kbd">E</span> end turn · <span class="kbd">M</span> mute</div>
    ${bestHTML()}
    <button class="btn" data-action="mute" style="margin-top:10px">${muted?'🔇 Unmute':'🔊 Sound on'}</button>
  </div></div>`;
}
function renderMap(el){
  const rows=G.map.map((row,f)=>{
    const state=f<G.floor?'done':f===G.floor?'avail':'locked';
    const nodes=row.map((t,i)=>{
      const chosen=G.path[f]===t&&f<G.floor;
      return `<button class="node ${state}${t==='boss'?' boss':''}" ${state==='avail'?`data-action="node" data-type="${t}"`:''}
        title="Floor ${f+1}: ${t}" style="${chosen?'outline:3px solid #ffd24d':''}">${NODE_ICON[t]}</button>`}).join('');
    return `<div class="maprow"><div class="floorlbl">Floor ${f+1}</div>${nodes}<div style="width:74px"></div></div>`}).join('');
  el.innerHTML=topbar()+`<div class="mapwrap"><h2>Choose your path</h2>
   <div class="small" style="margin-bottom:8px">⚔ battle · 💀 elite (relic) · 🔥 rest · 🛒 shop · ❓ event · 👑 boss on floor 15</div>
   <div class="mapgrid">${rows}</div></div>`;
}
function renderCombat(el){
  const c=G.combat;
  const enemies=c.enemies.map((e,i)=>e.hp<=0?`<div class="fighter" style="opacity:.25"><div class="sprite">${sprite(e.kind,'#555')}</div><div>${e.n} — slain</div></div>`:
   `<div class="fighter enemy${(c.selected>=0||G.pendingPotion!=null)?' targetable':''}" data-action="enemy" data-idx="${i}" id="enemy-${i}">
     <div class="intent" title="Enemy intent">${intentText(e)}</div>
     <div class="sprite">${sprite(e.kind,e.col)}</div><div><b>${e.n}</b>${e.elite?' 💀':''}${e.boss?' 👑':''}</div>
     ${hpbar(e.hp,e.maxHp)}${statuses(e,false)}</div>`).join('');
  const hand=c.hand.map((inst,i)=>cardHTML(inst,i,{hand:1,action:'card'})).join('');
  el.innerHTML=topbar()+`<div class="log">${G.log.map(l=>`<div>${esc(l)}</div>`).join('')}</div>
   <div class="arena"><div class="fighter" id="player-fig"><div class="sprite">${sprite('hero','#7d3a4d')}</div>
     <div><b>The Ember Knight</b></div>${hpbar(G.hp,G.maxHp)}${statuses({},true)}</div>
     <div class="row" style="align-items:flex-end">${enemies}</div></div>
   <div class="combatbar"><div class="energy" title="Energy">${c.energy}/3</div>
     <div class="pile">🂠 Draw ${c.draw.length}</div><div class="pile">🗑 Discard ${c.discard.length}</div>
     <div class="pile">🔥 Exhaust ${c.exhaust.length}</div>
     <div class="small">Turn ${c.turn}${c.selected>=0?' · choose a target':''}</div>
     <button id="endturn" data-action="endturn">End Turn ⏎</button></div>
   <div class="hand">${hand||'<div class="small">No cards in hand</div>'}</div>`;
}
function renderReward(el){
  const r=G.reward;
  el.innerHTML=topbar()+`<div class="center"><h2>🏆 Victory!</h2>
   <div class="panel" style="text-align:center"><div style="font-size:19px">Spoils: <span class="gold">🪙 ${r.gold} gold</span>
   ${r.potion?' · potion '+POTIONS[r.potion].i+' '+POTIONS[r.potion].n:''}${r.relic?' · a relic was claimed!':''}</div>
   <p>Choose a card to add to your deck:</p>
   <div class="row">${r.choices.map((inst,i)=>cardHTML(inst,i,{action:'reward-card'})).join('')}</div>
   <button class="btn" data-action="reward-skip" style="margin-top:16px">Skip card</button></div></div>`;
}
function renderShop(el){
  const s=G.shop;
  const cards=s.cards.map((it,i)=>`<div class="shopitem">${cardHTML(it.inst,i,{mini:1})}
    <div class="price">🪙 ${it.price}</div><button class="btn" data-action="buy-card" data-idx="${i}" ${it.sold||G.gold<it.price?'disabled':''}>${it.sold?'Sold':'Buy'}</button></div>`).join('');
  el.innerHTML=topbar()+`<div class="center"><h2>🛒 The Merchant</h2>
   <div class="shopgrid">${cards}</div>
   <div class="row" style="margin-top:16px">
    ${s.relic?`<span class="pill">${RELICS[s.relic.id].i} ${RELICS[s.relic.id].n} — ${RELICS[s.relic.id].d} <b class="gold">🪙${s.relic.price}</b></span>
      <button class="btn" data-action="buy-relic" ${s.relic.sold||G.gold<s.relic.price?'disabled':''}>${s.relic.sold?'Sold':'Buy relic'}</button>`:''}
    <span class="pill">${POTIONS[s.potion.id].i} ${POTIONS[s.potion.id].n} <b class="gold">🪙${s.potion.price}</b></span>
    <button class="btn" data-action="buy-potion" ${s.potion.sold||G.gold<s.potion.price?'disabled':''}>${s.potion.sold?'Sold':'Buy potion'}</button>
    <button class="btn" data-action="buy-remove" ${s.removed||G.gold<s.removePrice?'disabled':''}>Remove a card 🪙${s.removePrice}</button>
    <button class="bigbtn" data-action="leave">Leave shop</button></div></div>`;
}
function renderRest(el){
  const healAmt=Math.floor(G.maxHp*0.3);
  el.innerHTML=topbar()+`<div class="center"><h2>🔥 Rest Site</h2>
   <div class="panel" style="text-align:center"><p>The embers are warm. The spire can wait a moment.</p>
   <button class="bigbtn" data-action="rest-heal">Rest — heal ${healAmt} HP</button>
   <button class="bigbtn" data-action="rest-upgrade">Smith — upgrade a card</button></div></div>`;
}
function renderEvent(el){
  const ev=G.event;
  el.innerHTML=topbar()+`<div class="center"><h2>❓ ${ev.n}</h2>
   <div class="panel" style="text-align:center"><p style="font-size:18px">${ev.t}</p>
   ${ev.opts.map((o,i)=>`<button class="bigbtn" data-action="event" data-idx="${i}" ${o.need&&!o.need()?'disabled style="opacity:.4"':''}>${o.label}</button>`).join('')}
   </div></div>`;
}
function renderDeck(el){
  el.innerHTML=topbar()+`<div class="center"><h2>Your Deck (${G.deck.length})</h2>
   <div class="decklist">${G.deck.map((inst,i)=>cardHTML(inst,i,{mini:1})).join('')}</div>
   <button class="bigbtn" data-action="back">Back</button></div>`;
}
function renderPickCard(el,mode){
  const list=G.deck.map((inst,i)=>({inst,i})).filter(x=>mode==='remove'||!x.inst.up);
  el.innerHTML=topbar()+`<div class="center"><h2>${mode==='upgrade'?'🔨 Choose a card to upgrade':'🗑 Choose a card to remove'}</h2>
   <div class="decklist">${list.map(x=>cardHTML(x.inst,x.i,{mini:1,action:'pick-card'})).join('')||'<p>No eligible cards.</p>'}</div>
   <button class="btn" data-action="back">Cancel</button></div>`;
}
function renderEnd(el,won){
  el.innerHTML=topbar()+`<div class="center"><h1 class="title" style="font-size:58px">${won?'👑 VICTORY':'💀 FALLEN'}</h1>
   <div class="subtitle">${won?'The Pyre Sovereign crumbles to ash. Dawn breaks over Emberfall.':'The spire claims another knight. The embers remember you.'}</div>
   <div class="panel" style="text-align:center;font-size:18px;line-height:1.7">
    Run summary — Floor <b>${G.floor}/15</b> · Kills <b>${G.kills}</b> · Cards played <b>${G.cardsPlayed}</b> · Turns <b>${G.turns}</b><br>
    Deck <b>${G.deck.length}</b> cards · Relics <b>${G.relics.length}</b> · Gold <b class="gold">${G.gold}</b> · Seed ${G.seed} · Ascension ${G.asc}<br>
    Score <b class="gold" style="font-size:26px">${G.score}</b><br>${bestHTML()}
    <button class="bigbtn" data-action="again">↻ New Run</button></div></div>`;
}

/* ---------- fx ---------- */
function floatNum(target,text,color){
  try{const el=target==='player'?$('#player-fig'):document.getElementById('enemy-'+G.combat.enemies.indexOf(target));
    if(!el)return;const s=document.createElement('div');s.className='floatnum';s.textContent=text;s.style.color=color;
    s.style.left=(30+Math.random()*40)+'%';s.style.top='18%';el.appendChild(s);setTimeout(()=>s.remove(),1050)}catch(e){}
}
function flashEnemy(e){try{const el=document.getElementById('enemy-'+G.combat.enemies.indexOf(e));
  if(el){el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')}}catch(err){}}
function shake(){const a=$('#app');if(a){a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake')}}

/* ---------- audio: WebAudio music + SFX, no assets ---------- */
let AC=null,master=null,muted=false,musicTimer=null,chordIdx=0;
function ensureAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=muted?0:0.5;master.connect(AC.destination);startMusic()}catch(e){}
}
function tone(freq,dur,type,vol,when,slide){
  if(!AC||muted)return;const t=AC.currentTime+(when||0);
  const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||0.15,t+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);
}
function noise(dur,vol,filterFreq){
  if(!AC||muted)return;const t=AC.currentTime;const len=AC.sampleRate*dur;
  const buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const src=AC.createBufferSource();src.buffer=buf;
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=filterFreq||1200;
  const g=AC.createGain();g.gain.value=vol||0.2;src.connect(f);f.connect(g);g.connect(master);src.start(t);
}
function sfx(name){
  if(!AC||muted)return;
  if(name==='attack'){noise(0.14,0.25,2600);tone(220,0.16,'sawtooth',0.08,0,70)}
  else if(name==='skill'){tone(520,0.18,'triangle',0.12);tone(780,0.22,'triangle',0.09,0.06)}
  else if(name==='power'){tone(196,0.5,'sawtooth',0.07);tone(294,0.5,'sawtooth',0.06,0.08);tone(392,0.6,'triangle',0.1,0.16)}
  else if(name==='block'){tone(180,0.12,'square',0.08);noise(0.08,0.1,900)}
  else if(name==='hurt'){tone(140,0.25,'sawtooth',0.14,0,60);noise(0.15,0.15,700)}
  else if(name==='kill'){noise(0.35,0.22,500);tone(90,0.4,'sine',0.2,0,40)}
  else if(name==='draw'){noise(0.07,0.06,3400)}
  else if(name==='end'){tone(330,0.15,'triangle',0.1)}
  else if(name==='node'){tone(440,0.15,'triangle',0.1);tone(660,0.2,'triangle',0.09,0.08)}
  else if(name==='potion'){tone(700,0.12,'sine',0.12,0,1100);tone(1050,0.2,'sine',0.1,0.1)}
  else if(name==='victory'||name==='win'){[523,659,784,1047].forEach((f,i)=>tone(f,0.45,'triangle',0.14,i*0.13))}
  else if(name==='defeat'){[392,330,262,196].forEach((f,i)=>tone(f,0.55,'triangle',0.13,i*0.2))}
}
const CHORDS=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,220,329.6]];
const PENTA=[440,523.3,587.3,659.3,784,880];
function startMusic(){
  if(musicTimer||!AC)return;
  const step=()=>{if(muted)return;const chord=CHORDS[chordIdx%CHORDS.length];chordIdx++;
    chord.forEach(f=>tone(f,3.6,'triangle',0.035));
    tone(chord[0]/2,3.6,'sine',0.06);
    for(let i=0;i<3;i++)if(Math.random()<0.8)tone(PENTA[Math.floor(Math.random()*PENTA.length)],1.1,'sine',0.045,i*1.15+Math.random()*0.3)};
  step();musicTimer=setInterval(step,3600);
}

/* ---------- ember particles ---------- */
function initParticles(){
  const cv=$('#embers');if(!cv)return;const ctx=cv.getContext('2d');let W,H;
  const resize=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};resize();addEventListener('resize',resize);
  const ps=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),s:0.6+Math.random()*2.2,v:0.0004+Math.random()*0.0012,ph:Math.random()*6.28}));
  (function loop(t){ctx.clearRect(0,0,W,H);
    for(const p of ps){p.y-=p.v;p.x+=Math.sin(t/1400+p.ph)*0.00035;if(p.y<-0.02){p.y=1.02;p.x=Math.random()}
      const a=0.35+0.4*Math.abs(Math.sin(t/700+p.ph));
      ctx.beginPath();ctx.arc(p.x*W,p.y*H,p.s,0,6.29);ctx.fillStyle=`rgba(255,${150+Math.floor(60*Math.sin(p.ph))},60,${a})`;
      ctx.shadowColor='rgba(255,140,50,.9)';ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0}
    requestAnimationFrame(loop)})(0);
}

/* ---------- input ---------- */
let prevScreen='map';
document.addEventListener('click',ev=>{
  ensureAudio();
  const t=ev.target.closest('[data-action]');if(!t)return;
  const a=t.dataset.action,idx=+t.dataset.idx;
  if(a==='mute'){muted=!muted;if(master)master.gain.value=muted?0:0.5;render();return}
  if(a==='start'){const seed=parseInt(($('#seed')||{}).value,10)||1;const asc=parseInt(($('#asc')||{}).value,10)||0;
    newRun(seed,asc);sfx('node');render();return}
  if(!G)return;
  if(a==='again'){G=null;render();return}
  if(a==='node')chooseNode(t.dataset.type);
  else if(a==='card')playCard(idx,null);
  else if(a==='enemy'){const e=G.combat.enemies[idx];
    if(G.pendingPotion!=null)usePotion(G.pendingPotion,e);
    else if(G.combat.selected>=0)playCard(G.combat.selected,e)}
  else if(a==='endturn')endTurn();
  else if(a==='potion')usePotion(idx,null);
  else if(a==='reward-card'){G.deck.push(G.reward.choices[idx]);log('Added '+cardDef(G.reward.choices[idx]).n+' to deck.');G.screen='map';render()}
  else if(a==='reward-skip'){G.screen='map';render()}
  else if(a==='leave'){G.screen='map';render()}
  else if(a==='buy-card'){const it=G.shop.cards[idx];if(!it.sold&&G.gold>=it.price){G.gold-=it.price;it.sold=true;G.deck.push(it.inst);sfx('potion')}render()}
  else if(a==='buy-relic'){const r=G.shop.relic;if(r&&!r.sold&&G.gold>=r.price){G.gold-=r.price;r.sold=true;
    G.relics.push(r.id);if(r.id==='strawberry'){G.maxHp+=7;heal(7)}}render()}
  else if(a==='buy-potion'){const p=G.shop.potion;const s=G.potions.indexOf(null);
    if(!p.sold&&G.gold>=p.price&&s>=0){G.gold-=p.price;p.sold=true;G.potions[s]=p.id}render()}
  else if(a==='buy-remove'){if(G.gold>=G.shop.removePrice){prevScreen='shop';G.screen='remove'}render()}
  else if(a==='rest-heal'){heal(Math.floor(G.maxHp*0.3));sfx('potion');G.screen='map';render()}
  else if(a==='rest-upgrade'){prevScreen='rest-done';G.screen='upgrade';render()}
  else if(a==='event'){const o=G.event.opts[idx];if(o&&(!o.need||o.need()))o.fn();sfx('node');
    if(G.hp>0){G.screen='map';render()}}
  else if(a==='deck'){prevScreen=G.screen==='deck'?'map':G.screen;G.screen='deck';render()}
  else if(a==='back'){G.screen=prevScreen==='rest-done'?'map':prevScreen;render()}
  else if(a==='pick-card'){
    if(G.screen==='upgrade'){G.deck[idx].up=1;log('Upgraded '+cardDef(G.deck[idx]).n);G.screen='map'}
    else{G.gold-=G.shop.removePrice;G.shop.removed=true;log('Removed '+cardDef(G.deck[idx]).n);G.deck.splice(idx,1);G.screen='shop'}
    sfx('power');render()}
});
document.addEventListener('keydown',ev=>{
  ensureAudio();
  if(ev.key==='m'||ev.key==='M'){muted=!muted;if(master)master.gain.value=muted?0:0.5;render();return}
  if(!G||G.screen!=='combat')return;
  if(ev.key==='e'||ev.key==='E'||ev.key==='Enter')endTurn();
  const n=parseInt(ev.key,10);
  if(n>=1&&n<=9&&G.combat.hand[n-1])playCard(n-1,null);
  if(ev.key==='Escape'&&G.combat.selected>=0){G.combat.selected=-1;render()}
});

/* ---------- demo states for screenshots / smoke tests (?demo=title|map|combat|boss|reward) ---------- */
function demoState(name){
  if(name==='title')return;
  newRun(20261213,0);
  if(name==='map'){G.floor=4;G.path=['battle','event','elite','rest'];G.gold=187;G.hp=61;
    G.relics.push('vajra','lantern');G.potions[0]='fire';G.deck.push(mkCard('cleave'),mkCard('inflame'));return}
  if(name==='combat'||name==='boss'){
    G.floor=name==='boss'?15:6;G.hp=name==='boss'?58:64;G.gold=203;G.relics.push('vajra','anchor');
    G.potions[0]='fire';G.potions[1]='block';
    G.deck.push(mkCard('fireball'),mkCard('inflame'),mkCard('twin'));
    startCombat(name==='boss'?'boss':'battle');
    if(name==='combat'){G.combat.enemies=[makeEnemy('knight'),makeEnemy('wraith')];
      G.combat.enemies.forEach(e=>{e.hp=Math.floor(e.maxHp*0.72);rollIntent(e)});G.combat.enemies[0].vuln=2;G.combat.enemies[1].poison=4}
    else{G.combat.enemies[0].hp=171;G.combat.enemies[0].vuln=1}
    G.combat.hand=[mkCard('bash'),mkCard('fireball'),mkCard('defend'),mkCard('twin'),mkCard('inflame')];
    G.combat.hand[0].up=1;G.combat.block=9;G.combat.str=2;G.combat.energy=3;return}
  if(name==='reward'){G.floor=5;G.hp=57;G.gold=214;G.relics.push('marbles');
    G.reward={gold:42,choices:[mkCard('bludgeon'),mkCard('catalyst'),mkCard('adrenaline')],potion:'energy',relic:false};
    G.screen='reward';return}
}
(function init(){
  initParticles();
  const q=new URLSearchParams(location.search);
  if(q.get('demo'))demoState(q.get('demo'));
  render();
})();
/* expose for headless smoke tests */
if(typeof window!=='undefined')window.__emberfall={get G(){return G},newRun,startCombat,playCard,endTurn,chooseNode,CARDS,ENEMIES,cardDef};
