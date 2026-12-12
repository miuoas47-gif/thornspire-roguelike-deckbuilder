'use strict';
/* Thornspire — an original roguelike deckbuilder. No dependencies, no network.
   Climb 16 floors of a living tower: draft cards, gather relics and potions,
   and cut down the Verdant Tyrant. Runs are seeded and shareable via ?seed=. */

// ---------- seeded RNG ----------
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rng=mulberry32(1);
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));           // random int inclusive
const pick=arr=>arr[Math.floor(rng()*arr.length)];
const chance=p=>rng()<p;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- cards ----------
// Fields: dmg hits block draw energy poison weak vuln str heal thorns plated regen self aoe exhaust
const CARDS={
 strike:{name:'Strike',kind:'attack',rar:'starter',cost:1,art:'🗡️',dmg:6,up:{dmg:9}},
 guard:{name:'Guard',kind:'skill',rar:'starter',cost:1,art:'🛡️',block:6,up:{block:9}},
 cleave:{name:'Cleave',kind:'attack',rar:'common',cost:1,art:'🪓',dmg:8,up:{dmg:11}},
 twin:{name:'Twin Thorns',kind:'attack',rar:'common',cost:1,art:'🌵',dmg:4,hits:2,up:{dmg:5}},
 venom:{name:'Venom Dart',kind:'attack',rar:'common',cost:1,art:'🐍',dmg:3,poison:4,up:{dmg:4,poison:6}},
 sap:{name:'Sap Strength',kind:'skill',rar:'common',cost:1,art:'🍂',weak:2,block:4,up:{weak:3,block:6}},
 expose:{name:'Expose',kind:'skill',rar:'common',cost:1,art:'🎯',vuln:2,up:{vuln:3}},
 brace:{name:'Brace',kind:'skill',rar:'common',cost:1,art:'🧱',block:8,up:{block:11}},
 jab:{name:'Quick Jab',kind:'attack',rar:'common',cost:0,art:'👊',dmg:4,up:{dmg:6}},
 shrug:{name:'Shrug It Off',kind:'skill',rar:'common',cost:1,art:'💨',block:6,draw:1,up:{block:9}},
 pommel:{name:'Pommel',kind:'attack',rar:'common',cost:1,art:'🔨',dmg:7,draw:1,up:{dmg:9,draw:2}},
 toxin:{name:'Toxin Cloud',kind:'skill',rar:'common',cost:1,art:'☠️',poison:5,up:{poison:8}},
 harvest:{name:'Harvest',kind:'attack',rar:'common',cost:1,art:'🌾',dmg:7,heal:2,up:{dmg:10,heal:3}},
 whirl:{name:'Whirlwind',kind:'attack',rar:'uncommon',cost:2,art:'🌪️',dmg:7,aoe:true,up:{dmg:10}},
 uppercut:{name:'Uppercut',kind:'attack',rar:'uncommon',cost:2,art:'🥊',dmg:12,weak:1,vuln:1,up:{dmg:15,weak:2,vuln:2}},
 rage:{name:'Ember Rage',kind:'power',rar:'uncommon',cost:1,art:'🔥',str:2,up:{str:3}},
 bark:{name:'Barkskin',kind:'power',rar:'uncommon',cost:1,art:'🌳',plated:3,up:{plated:4}},
 thornmail:{name:'Thornmail',kind:'power',rar:'uncommon',cost:1,art:'🦔',thorns:3,up:{thorns:5}},
 surge:{name:'Surge',kind:'skill',rar:'uncommon',cost:0,art:'⚡',energy:1,exhaust:true,up:{energy:2}},
 insight:{name:'Insight',kind:'skill',rar:'uncommon',cost:1,art:'🔮',draw:3,up:{draw:4}},
 bulwark:{name:'Bulwark',kind:'skill',rar:'uncommon',cost:2,art:'🏰',block:16,up:{block:21}},
 leech:{name:'Leeching Vine',kind:'attack',rar:'uncommon',cost:2,art:'🩸',dmg:10,heal:5,up:{dmg:13,heal:7}},
 barrage:{name:'Thorn Barrage',kind:'attack',rar:'uncommon',cost:2,art:'🏹',dmg:3,hits:4,up:{dmg:4}},
 catalyst:{name:'Catalyst',kind:'skill',rar:'uncommon',cost:1,art:'⚗️',poison:9,exhaust:true,up:{poison:14}},
 regen:{name:'Photosynthesis',kind:'power',rar:'uncommon',cost:1,art:'🌞',regen:3,up:{regen:4}},
 feast:{name:'Feast',kind:'skill',rar:'uncommon',cost:1,art:'🍖',heal:8,exhaust:true,up:{heal:12}},
 reckless:{name:'Reckless Swing',kind:'attack',rar:'uncommon',cost:1,art:'💥',dmg:16,self:3,up:{dmg:21}},
 executioner:{name:'Executioner',kind:'attack',rar:'rare',cost:2,art:'⚔️',dmg:22,up:{dmg:30}},
 demon:{name:'Wild Growth',kind:'power',rar:'rare',cost:3,art:'🌿',str:4,up:{str:6}},
 aegis:{name:'Aegis of Leaves',kind:'skill',rar:'rare',cost:2,art:'🍃',block:22,draw:2,up:{block:28}},
 meteor:{name:'Meteor Seed',kind:'attack',rar:'rare',cost:3,art:'☄️',dmg:18,aoe:true,up:{dmg:24}},
 offering:{name:'Blood Offering',kind:'skill',rar:'rare',cost:0,art:'🕯️',self:4,energy:2,draw:2,exhaust:true,up:{draw:3}},
 wraith:{name:'Wraith Form',kind:'power',rar:'rare',cost:3,art:'👻',plated:6,str:2,up:{cost:2}},
 venomfang:{name:'Venomfang',kind:'attack',rar:'rare',cost:2,art:'🦷',dmg:9,poison:9,up:{dmg:12,poison:12}},
 limitbreak:{name:'Overgrow',kind:'skill',rar:'rare',cost:1,art:'🌱',str:3,exhaust:true,up:{str:5}},
};
const POOL=Object.keys(CARDS).filter(id=>CARDS[id].rar!=='starter');
function cval(card,field){const d=CARDS[card.id];if(card.up&&d.up&&field in d.up)return d.up[field];return d[field]}
function cardName(card){return CARDS[card.id].name+(card.up?'+':'')}
function cardDesc(card){
  const g=f=>cval(card,f),parts=[];
  if(g('dmg'))parts.push(`Deal ${g('dmg')}${g('hits')?' × '+g('hits'):''} damage${g('aoe')?' to ALL enemies':''}.`);
  if(g('block'))parts.push(`Gain ${g('block')} Block.`);
  if(g('poison'))parts.push(`Apply ${g('poison')} Poison.`);
  if(g('weak'))parts.push(`Apply ${g('weak')} Weak.`);
  if(g('vuln'))parts.push(`Apply ${g('vuln')} Vulnerable.`);
  if(g('str'))parts.push(`Gain ${g('str')} Strength.`);
  if(g('thorns'))parts.push(`Gain ${g('thorns')} Thorns.`);
  if(g('plated'))parts.push(`Gain ${g('plated')} Plated Armor.`);
  if(g('regen'))parts.push(`Gain ${g('regen')} Regen.`);
  if(g('draw'))parts.push(`Draw ${g('draw')} card${g('draw')>1?'s':''}.`);
  if(g('energy'))parts.push(`Gain ${g('energy')} Energy.`);
  if(g('heal'))parts.push(`Heal ${g('heal')} HP.`);
  if(g('self'))parts.push(`Lose ${g('self')} HP.`);
  if(g('exhaust'))parts.push('Exhaust.');
  return parts.join(' ');
}

// ---------- relics & potions ----------
const RELICS={
 ember:{name:'Ember Heart',art:'❤️‍🔥',desc:'Heal 8 HP after each combat.'},
 boots:{name:'Swift Boots',art:'🥾',desc:'Draw 2 extra cards on turn 1.'},
 lantern:{name:'War Lantern',art:'🏮',desc:'Gain 1 Energy on turn 1.'},
 idol:{name:'Golden Idol',art:'🗿',desc:'Gain 30% more gold.'},
 whetstone:{name:'Whetstone',art:'🪨',desc:'Start each combat with 1 Strength.'},
 aegisr:{name:'Ironbark Charm',art:'🪵',desc:'Start each combat with 8 Block.'},
 berries:{name:'Sun Berries',art:'🫐',desc:'+14 Max HP.'},
 quill:{name:'Poison Quill',art:'🪶',desc:'Start each combat: apply 4 Poison to all enemies.'},
 purse:{name:'Merchant’s Purse',art:'👛',desc:'Shop prices are 25% lower.'},
 campfire:{name:'Cozy Blanket',art:'🧣',desc:'Resting heals 50% more.'},
 spike:{name:'Spiked Pauldron',art:'🦔',desc:'Start each combat with 2 Thorns.'},
 vial:{name:'Bottomless Vial',art:'🧪',desc:'Gain a random potion after each elite.'},
};
const POTIONS={
 heal:{name:'Healing Draught',art:'🧴',desc:'Heal 18 HP.'},
 fire:{name:'Fire Potion',art:'🔥',desc:'Deal 20 damage to a foe.'},
 blockp:{name:'Stone Potion',art:'🪨',desc:'Gain 14 Block.'},
 strength:{name:'Strength Potion',art:'💪',desc:'Gain 2 Strength (combat).'},
 energy:{name:'Energy Potion',art:'⚡',desc:'Gain 2 Energy.'},
 swift:{name:'Swift Potion',art:'💨',desc:'Draw 3 cards.'},
};

// ---------- enemies ----------
const FOES=[
 {name:'Bramble Imp',art:'👺',hp:[30,38],dmg:7,style:'mixed'},
 {name:'Moss Golem',art:'🗿',hp:[42,52],dmg:9,style:'heavy'},
 {name:'Thorn Cultist',art:'🧙',hp:[28,36],dmg:6,style:'buff'},
 {name:'Spore Bat',art:'🦇',hp:[24,30],dmg:5,style:'multi'},
 {name:'Venom Toad',art:'🐸',hp:[34,44],dmg:6,style:'poison'},
 {name:'Bark Wraith',art:'👻',hp:[32,40],dmg:8,style:'mixed'},
 {name:'Acid Slime',art:'🟢',hp:[38,48],dmg:7,style:'debuff'},
 {name:'Root Hound',art:'🐺',hp:[30,38],dmg:8,style:'multi'},
];
const ELITES=[
 {name:'Thorn Knight',art:'♞',hp:[92,104],dmg:11,style:'heavy'},
 {name:'Elder Treant',art:'🌲',hp:[108,122],dmg:10,style:'buff'},
 {name:'Widow of Vines',art:'🕷️',hp:[84,96],dmg:9,style:'poison'},
];
const BOSS={name:'The Verdant Tyrant',art:'👑',hp:[168,168],dmg:12,style:'boss'};

// ---------- state ----------
let S=null, muted=false, audioCtx=null;
const app=document.getElementById('app');
function newRun(seed){
  rng=mulberry32(hashSeed(seed));
  S={seed,screen:'map',hp:80,maxHp:80,gold:99,floor:0,turn:0,kills:0,cardsPlayed:0,
     deck:[...Array(5)].map(()=>({id:'strike',up:false})).concat([...Array(4)].map(()=>({id:'guard',up:false})),[{id:'cleave',up:false},{id:'venom',up:false}]),
     relics:['ember'],potions:['heal'],map:[],here:null,visited:new Set(),combat:null,reward:null,shop:null,event:null,log:[],over:null};
  genMap();
  render();
}
function genMap(){
  const rows=15;S.map=[];
  for(let r=0;r<rows;r++){
    const n=r===0?3:ri(3,4),nodes=[];
    for(let i=0;i<n;i++){
      let type='fight';
      if(r>1){const roll=rng();type=roll<.46?'fight':roll<.58?'elite':roll<.70?'event':roll<.80?'rest':roll<.90?'shop':'treasure'}
      if(r===7&&i===1)type='treasure';
      if(r===rows-1)type=i===1?'rest':'fight';
      nodes.push({id:r+'-'+i,row:r,x:n===1?50:16+(68/(n-1))*i,type,next:[]});
    }
    S.map.push(nodes);
  }
  S.map.push([{id:'boss',row:rows,x:50,type:'boss',next:[]}]);
  for(let r=0;r<rows;r++){
    const cur=S.map[r],nxt=S.map[r+1];
    for(const node of cur){
      const sorted=[...nxt].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x));
      node.next.push(sorted[0].id);
      if(sorted[1]&&chance(.55))node.next.push(sorted[1].id);
    }
    for(const node of nxt){
      if(!cur.some(c=>c.next.includes(node.id))){
        const nearest=[...cur].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x))[0];
        nearest.next.push(node.id);
      }
    }
  }
}
const nodeById=id=>S.map.flat().find(n=>n.id===id);
function available(){
  if(!S.here)return S.map[0].map(n=>n.id);
  return nodeById(S.here).next;
}
const hasRelic=id=>S.relics.includes(id);

// ---------- sound ----------
function tone(f,d=.12,type='sine',g=.05){
  if(muted)return;
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  const o=audioCtx.createOscillator(),v=audioCtx.createGain();
  o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,audioCtx.currentTime);
  v.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+d);
  o.connect(v).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d);}catch(e){}
}
const sfx={card:()=>tone(520,.09,'triangle'),hit:()=>tone(150,.14,'sawtooth',.06),hurt:()=>tone(110,.2,'square',.05),
  gold:()=>{tone(880,.08);setTimeout(()=>tone(1320,.12),70)},win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.22),i*130)),
  lose:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,.3),i*180))};

// ---------- combat ----------
function makeFoe(tpl,scale){
  const hp=Math.round(ri(tpl.hp[0],tpl.hp[1])*scale);
  return{name:tpl.name,art:tpl.art,hp,maxHp:hp,block:0,dmg:tpl.dmg+(tpl.style==='boss'?0:Math.floor(S.floor/5)),style:tpl.style,
         st:{poison:0,weak:0,vuln:0,str:0},intent:null,turns:0};
}
function startCombat(kind){
  const scale=1+S.floor*0.032;let foes=[];
  if(kind==='boss')foes=[makeFoe(BOSS,1)];
  else if(kind==='elite')foes=[makeFoe(pick(ELITES),scale)];
  else{const n=S.floor<3?1:(chance(.38)?2:1);for(let i=0;i<n;i++)foes.push(makeFoe(pick(FOES),scale))}
  S.combat={kind,foes,energy:3,hand:[],draw:shuffle(S.deck.map(c=>({...c}))),discard:[],exhaust:[],
            block:0,st:{poison:0,weak:0,vuln:0,str:0,thorns:0,plated:0,regen:0},turn:1,target:0};
  const c=S.combat;
  if(hasRelic('whetstone'))c.st.str+=1;
  if(hasRelic('aegisr'))c.block+=8;
  if(hasRelic('spike'))c.st.thorns+=2;
  if(hasRelic('quill'))foes.forEach(f=>f.st.poison+=4);
  if(hasRelic('lantern'))c.energy+=1;
  foes.forEach(chooseIntent);
  drawCards(5+(hasRelic('boots')?2:0));
  S.screen='combat';S.log=[kind==='boss'?'The Verdant Tyrant rises from the throne of roots!':kind==='elite'?'An elite guardian bars the way!':'Ambush among the thorns!'];
  render();
}
function chooseIntent(f){
  f.turns++;
  const d=f.dmg+f.st.str;
  if(f.style==='boss'){
    if(f.turns%4===0)f.intent={kind:'buff',label:'🌿 Growing stronger (+2 Str)'};
    else if(f.turns%4===2)f.intent={kind:'multi',dmg:Math.max(4,d-6),hits:3,label:`⚔️ ${Math.max(4,d-6)}×3`};
    else if(f.turns%4===3)f.intent={kind:'debuff',label:'🍂 Sap (2 Weak, 2 Vuln)'};
    else f.intent={kind:'attack',dmg:d+3,label:`⚔️ ${d+3}`};
    return;
  }
  const roll=rng();
  if(f.style==='buff'&&f.turns===1)f.intent={kind:'buff',label:'🌿 Growing (+2 Str)'};
  else if(f.style==='multi'&&roll<.6)f.intent={kind:'multi',dmg:Math.max(3,d-3),hits:2,label:`⚔️ ${Math.max(3,d-3)}×2`};
  else if(f.style==='poison'&&roll<.45)f.intent={kind:'poison',label:'☠️ Venom (3 Poison)'};
  else if(f.style==='debuff'&&roll<.4)f.intent={kind:'debuff',label:'🍂 Sap (1 Weak, 1 Vuln)'};
  else if(roll<.18)f.intent={kind:'block',label:'🛡️ Guarding'};
  else{const dmg=d+ri(0,3);f.intent={kind:'attack',dmg,label:`⚔️ ${dmg}`}}
}
function drawCards(n){
  const c=S.combat;
  for(let i=0;i<n;i++){
    if(!c.draw.length){if(!c.discard.length)break;c.draw=shuffle(c.discard);c.discard=[]}
    if(c.hand.length>=10)break;
    c.hand.push(c.draw.pop());
  }
}
function log(msg){S.log.push(msg);if(S.log.length>40)S.log.shift()}
function hurtFoe(f,amount,source){
  if(f.hp<=0)return;
  const blocked=Math.min(f.block,amount);f.block-=blocked;const dealt=amount-blocked;
  f.hp-=dealt;log(`${source} hits ${f.name} for ${dealt}${blocked?` (${blocked} blocked)`:''}.`);
  if(f.hp<=0){f.hp=0;S.kills++;log(`💀 ${f.name} falls!`);sfx.gold()}
}
function hurtPlayer(amount,source,attacker){
  const c=S.combat;let amt=amount;
  if(c.st.vuln>0)amt=Math.floor(amt*1.5);
  const blocked=Math.min(c.block,amt);c.block-=blocked;const dealt=amt-blocked;
  S.hp-=dealt;log(`${source} hits you for ${dealt}${blocked?` (${blocked} blocked)`:''}.`);
  if(dealt>0)sfx.hurt();
  if(attacker&&c.st.thorns>0&&attacker.hp>0)hurtFoe(attacker,c.st.thorns,'Thorns');
  if(S.hp<=0){S.hp=0;gameOver(false)}
}
function playCard(idx){
  const c=S.combat;if(!c||S.screen!=='combat')return;
  const card=c.hand[idx];if(!card)return;
  const cost=cval(card,'cost');
  if(cost>c.energy){log('Not enough Energy.');render();return}
  c.energy-=cost;c.hand.splice(idx,1);S.cardsPlayed++;sfx.card();
  const g=f=>cval(card,f);
  log(`You play ${cardName(card)}.`);
  if(g('self')){S.hp-=g('self');log(`You lose ${g('self')} HP.`);if(S.hp<=0){S.hp=0;gameOver(false);return}}
  if(g('block'))c.block+=g('block');
  if(g('str'))c.st.str+=g('str');
  if(g('thorns'))c.st.thorns+=g('thorns');
  if(g('plated'))c.st.plated+=g('plated');
  if(g('regen'))c.st.regen+=g('regen');
  if(g('energy'))c.energy+=g('energy');
  if(g('heal')){S.hp=Math.min(S.maxHp,S.hp+g('heal'));log(`You heal ${g('heal')} HP.`)}
  const alive=c.foes.filter(f=>f.hp>0);
  let targets=g('aoe')?alive:[alive.find((f,i)=>c.foes.indexOf(f)===c.target&&f.hp>0)||alive[0]];
  targets=targets.filter(Boolean);
  for(const f of targets){
    if(g('poison')){f.st.poison+=g('poison');log(`${f.name} gains ${g('poison')} Poison.`)}
    if(g('weak'))f.st.weak+=g('weak');
    if(g('vuln'))f.st.vuln+=g('vuln');
    if(g('dmg')){
      const hits=g('hits')||1;
      for(let h=0;h<hits&&f.hp>0;h++){
        let dmg=g('dmg')+c.st.str;
        if(c.st.weak>0)dmg=Math.floor(dmg*.75);
        if(f.st.vuln>0)dmg=Math.floor(dmg*1.5);
        hurtFoe(f,Math.max(0,dmg),cardName(card));sfx.hit();
      }
    }
  }
  if(g('draw'))drawCards(g('draw'));
  if(g('exhaust')||CARDS[card.id].kind==='power')c.exhaust.push(card);else c.discard.push(card);
  if(c.foes.every(f=>f.hp<=0)){combatWon();return}
  // keep the target marker on a living foe so the next card lands where expected
  if(!c.foes[c.target]||c.foes[c.target].hp<=0)c.target=c.foes.findIndex(f=>f.hp>0);
  render();
}
function endTurn(){
  const c=S.combat;if(!c)return;
  c.discard.push(...c.hand);c.hand=[];
  // foes act
  for(const f of c.foes){
    if(f.hp<=0)continue;
    if(f.st.poison>0){hurtFoe(f,f.st.poison,'Poison');f.st.poison--;if(f.hp<=0)continue}
    f.block=0;
    const it=f.intent;
    if(it.kind==='attack'||it.kind==='multi'){
      const hits=it.hits||1;
      for(let h=0;h<hits&&S.hp>0;h++){
        let dmg=it.dmg;if(f.st.weak>0)dmg=Math.floor(dmg*.75);
        hurtPlayer(Math.max(0,dmg),f.name,f);
      }
    }else if(it.kind==='block'){f.block+=8+Math.floor(S.floor/2);log(`${f.name} guards (${f.block} Block).`)}
    else if(it.kind==='buff'){f.st.str+=2;log(`${f.name} grows stronger (+2 Strength).`)}
    else if(it.kind==='poison'){c.st.poison+=3;log(`${f.name} envenoms you (3 Poison).`)}
    else if(it.kind==='debuff'){const n=f.style==='boss'?2:1;c.st.weak+=n;c.st.vuln+=n;log(`${f.name} saps you (${n} Weak, ${n} Vulnerable).`)}
    if(S.hp<=0)return;
    if(f.st.weak>0)f.st.weak--;if(f.st.vuln>0)f.st.vuln--;
    chooseIntent(f);
  }
  if(c.foes.every(f=>f.hp<=0)){combatWon();return}
  // new player turn
  c.turn++;c.energy=3;c.block=c.st.plated;
  if(c.st.regen>0)S.hp=Math.min(S.maxHp,S.hp+c.st.regen);
  if(c.st.poison>0){S.hp-=c.st.poison;log(`Poison deals ${c.st.poison} to you.`);c.st.poison--;if(S.hp<=0){S.hp=0;gameOver(false);return}}
  if(c.st.weak>0)c.st.weak--;if(c.st.vuln>0)c.st.vuln--;
  drawCards(5);
  log(`— Turn ${c.turn} —`);
  render();
}
function draftChoices(n=3){
  const out=[];
  while(out.length<n){
    const roll=rng();const rar=roll<.58?'common':roll<.9?'uncommon':'rare';
    const pool=POOL.filter(id=>CARDS[id].rar===rar&&!out.includes(id));
    out.push(pick(pool.length?pool:POOL));
  }
  return out;
}
function combatWon(){
  const kind=S.combat.kind;
  if(hasRelic('ember'))S.hp=Math.min(S.maxHp,S.hp+8);
  if(kind==='boss'){gameOver(true);return}
  let gold=kind==='elite'?ri(35,55):ri(12,26);
  if(hasRelic('idol'))gold=Math.round(gold*1.3);
  S.gold+=gold;
  S.reward={gold,cards:draftChoices(3),potion:chance(kind==='elite'?.7:.35)?pick(Object.keys(POTIONS)):null,
            relic:kind==='elite'?randomRelic():null};
  if(kind==='elite'&&hasRelic('vial')&&S.potions.length<3)S.potions.push(pick(Object.keys(POTIONS)));
  S.combat=null;S.screen='reward';sfx.win();
  render();
}
function randomRelic(){
  const pool=Object.keys(RELICS).filter(id=>!S.relics.includes(id));
  return pool.length?pick(pool):null;
}
function gainRelic(id){
  if(!id||S.relics.includes(id))return;
  S.relics.push(id);
  if(id==='berries'){S.maxHp+=14;S.hp+=14}
  log(`Relic gained: ${RELICS[id].name}.`);
}
function gameOver(won){
  S.over={won,floor:S.floor,kills:S.kills,cards:S.cardsPlayed,deck:S.deck.length,relics:S.relics.length,seed:S.seed};
  S.screen='over';S.combat=null;
  if(won)sfx.win();else sfx.lose();
  try{const best=JSON.parse(localStorage.getItem('thornspire-best')||'null');
    if(!best||S.floor>best.floor||(won&&!best.won))localStorage.setItem('thornspire-best',JSON.stringify(S.over));}catch(e){}
  render();
}

// ---------- nodes ----------
function enterNode(id){
  const node=nodeById(id);if(!node||!available().includes(id))return;
  S.here=id;S.visited.add(id);S.floor=node.row+1;tone(392,.12,'triangle');
  if(node.type==='fight')startCombat('fight');
  else if(node.type==='elite')startCombat('elite');
  else if(node.type==='boss')startCombat('boss');
  else if(node.type==='rest'){S.screen='rest';render()}
  else if(node.type==='shop'){makeShop();S.screen='shop';render()}
  else if(node.type==='treasure'){
    const relic=randomRelic();const gold=ri(30,60);S.gold+=gold;gainRelic(relic);
    S.event={title:'🎁 A hollow stump',text:`Inside: ${gold} gold${relic?` and the ${RELICS[relic].art} ${RELICS[relic].name} (${RELICS[relic].desc})`:''}.`,choices:[{label:'Take it and climb on',fn:()=>{S.screen='map'}}]};
    S.screen='event';sfx.gold();render();
  }
  else{S.event=makeEvent();S.screen='event';render()}
}
function makeShop(){
  const disc=hasRelic('purse')?.75:1;
  S.shop={cards:draftChoices(4).map(id=>({id,price:Math.round((CARDS[id].rar==='rare'?150:CARDS[id].rar==='uncommon'?75:50)*disc),sold:false})),
          relic:randomRelic(),relicPrice:Math.round(160*disc),potion:pick(Object.keys(POTIONS)),potionPrice:Math.round(50*disc),
          removePrice:Math.round(75*disc),removed:false};
}
const EVENTS=[
 ()=>({title:'🍄 The mushroom circle',text:'A ring of glowing mushrooms hums. Eating one might mend you — or worse.',choices:[
   {label:'Eat a mushroom (heal 12, 30% chance: lose 6 HP instead)',fn:()=>{if(chance(.3))S.hp=Math.max(1,S.hp-6);else S.hp=Math.min(S.maxHp,S.hp+12);S.screen='map'}},
   {label:'Gather spores to sell (+35 gold)',fn:()=>{S.gold+=35;S.screen='map'}}]}),
 ()=>({title:'🗡️ A fallen climber',text:'A previous climber’s pack lies beside the path, their deck scattered.',choices:[
   {label:'Take a card from their deck (draft 1 of 3)',fn:()=>{S.reward={gold:0,cards:draftChoices(3),potion:null,relic:null};S.screen='reward'}},
   {label:'Take their gold (+45)',fn:()=>{S.gold+=45;S.screen='map'}}]}),
 ()=>({title:'⛲ The sap fountain',text:'Golden sap bubbles from a crack in the bark. It smells of honey and iron.',choices:[
   {label:'Drink deep (+6 Max HP)',fn:()=>{S.maxHp+=6;S.hp+=6;S.screen='map'}},
   {label:'Bottle it (random potion)',fn:()=>{if(S.potions.length<3)S.potions.push(pick(Object.keys(POTIONS)));S.screen='map'}}]}),
 ()=>({title:'🔨 The wandering smith',text:'A badger smith sharpens blades for climbers, for a price.',choices:[
   {label:'Upgrade a random card (free)',fn:()=>{const c=pick(S.deck.filter(c=>!c.up))||pick(S.deck);if(c)c.up=true;S.screen='map'}},
   {label:'Sell scrap (+30 gold)',fn:()=>{S.gold+=30;S.screen='map'}}]}),
 ()=>({title:'🕸️ The silk merchant',text:'A spider offers a relic wrapped in silk. “Only 90 gold, climber.”',choices:[
   {label:'Buy the relic (90 gold)',fn:()=>{if(S.gold>=90){S.gold-=90;gainRelic(randomRelic())}S.screen='map'}},
   {label:'Decline politely',fn:()=>{S.screen='map'}}]}),
 ()=>({title:'🌑 A dark hollow',text:'Something glitters in the hollow. Something also breathes in there.',choices:[
   {label:'Reach in (60%: relic · 40%: lose 10 HP)',fn:()=>{if(chance(.6))gainRelic(randomRelic());else S.hp=Math.max(1,S.hp-10);S.screen='map'}},
   {label:'Walk away',fn:()=>{S.screen='map'}}]}),
];
function makeEvent(){return pick(EVENTS)()}

// ---------- rendering ----------
function cardHTML(card,attrs='',disabled=false){
  const d=CARDS[card.id];
  return `<button class="card ${d.kind} ${d.rar}" ${attrs} ${disabled?'disabled':''} title="${esc(cardName(card))}: ${esc(cardDesc(card))}">
    <span class="cost">${cval(card,'cost')}</span><h4>${esc(cardName(card))}</h4>
    <div class="kind">${d.kind}</div><div class="art">${d.art}</div><p>${esc(cardDesc(card))}</p>
    <div class="rar">${d.rar}</div></button>`;
}
function chips(st){
  const out=[];
  if(st.poison)out.push(`<span class="chip bad">☠️ Poison ${st.poison}</span>`);
  if(st.weak)out.push(`<span class="chip bad">🍂 Weak ${st.weak}</span>`);
  if(st.vuln)out.push(`<span class="chip bad">🎯 Vuln ${st.vuln}</span>`);
  if(st.str)out.push(`<span class="chip good">💪 Str ${st.str}</span>`);
  if(st.thorns)out.push(`<span class="chip good">🦔 Thorns ${st.thorns}</span>`);
  if(st.plated)out.push(`<span class="chip good">🌳 Plated ${st.plated}</span>`);
  if(st.regen)out.push(`<span class="chip good">🌞 Regen ${st.regen}</span>`);
  return out.join('');
}
function topbar(){
  return `<div class="topbar"><div class="brand">🌿 Thornspire</div>
   <div class="stats"><span>❤️ <b>${S.hp}/${S.maxHp}</b> <span class="hpbar"><i style="width:${Math.max(0,S.hp/S.maxHp*100)}%"></i></span></span>
   <span>🪙 <b>${S.gold}</b></span><span>🏔️ Floor <b>${S.floor}/16</b></span><span>🎴 Deck <b>${S.deck.length}</b></span>
   <span class="muted">seed ${esc(S.seed)}</span></div>
   <div class="relics">${S.relics.map(id=>`<span class="relic" title="${esc(RELICS[id].desc)}">${RELICS[id].art} ${esc(RELICS[id].name)}</span>`).join('')}
   ${S.potions.map((id,i)=>`<button class="potion" data-act="potion" data-i="${i}" title="${esc(POTIONS[id].desc)} (click to use)">${POTIONS[id].art} ${esc(POTIONS[id].name)}</button>`).join('')}
   <button class="btn ghost" data-act="deck">Deck</button>
   <button class="btn ghost" data-act="mute">${muted?'🔇':'🔊'}</button></div></div>`;
}
function render(){
  if(!S){renderTitle();return}
  let body='';
  if(S.screen==='map')body=mapHTML();
  else if(S.screen==='combat')body=combatHTML();
  else if(S.screen==='reward')body=rewardHTML();
  else if(S.screen==='rest')body=restHTML();
  else if(S.screen==='shop')body=shopHTML();
  else if(S.screen==='event')body=eventHTML();
  else if(S.screen==='over')body=overHTML();
  app.innerHTML=topbar()+body+(S.showDeck?deckHTML():'');
  const logEl=document.querySelector('.log');if(logEl)logEl.scrollTop=logEl.scrollHeight;
}
function renderTitle(){
  const params=new URLSearchParams(location.search);
  const seed=params.get('seed')||'';
  let best='';try{const b=JSON.parse(localStorage.getItem('thornspire-best')||'null');
    if(b)best=`<p class="muted">Best climb so far: ${b.won?'👑 victory!':'floor '+b.floor} · seed ${esc(b.seed)}</p>`}catch(e){}
  app.innerHTML=`<div class="hero"><div class="sigil">🌿</div><h1>Thornspire</h1>
   <p>A roguelike deckbuilder. Climb 16 floors of a living tower — draft cards, gather relics,
   brew potions, outwit elites — and cut down the Verdant Tyrant at the crown. Every run is seeded:
   share the link, share the tower.</p>
   <div class="seedrow"><input id="seed" placeholder="Seed (blank = random)" value="${esc(seed)}" aria-label="Run seed">
   <button class="btn big" data-act="start">▶ Begin the climb</button>
   <button class="btn ghost" data-act="mute">${muted?'🔇 Sound off':'🔊 Sound on'}</button></div>
   ${best}
   <div class="how">
    <div class="panel"><h3>🗺️ Choose your path</h3><p>Branching nodes: fights, elites, rests, shops, strange events and treasure. The crown holds the boss.</p></div>
    <div class="panel"><h3>🎴 Build the deck</h3><p>3 Energy a turn, draw 5. Poison, Weak, Vulnerable, Strength, Thorns and Plated Armor stack into combos. Draft 1 of 3 after every fight — or skip to stay lean.</p></div>
    <div class="panel"><h3>⌨️ Controls</h3><p>Click cards and foes, or press <kbd>1</kbd>–<kbd>9</kbd> to play a card, <kbd>E</kbd> to end turn, <kbd>D</kbd> for your deck. Enemy intents are always shown — plan around them.</p></div>
   </div></div>`;
}
const NODE_ICON={fight:'⚔️',elite:'💀',rest:'🔥',shop:'🛒',event:'❓',treasure:'🎁',boss:'👑'};
function mapHTML(){
  const avail=available();
  const pos=n=>({x:n.x,y:96-(n.row/15)*90});
  let lines='';
  for(const n of S.map.flat())for(const nx of n.next){const a=pos(n),b=pos(nodeById(nx));
    lines+=`<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${S.visited.has(n.id)?'#e8b64c':'#47624e'}" stroke-width="2" stroke-dasharray="5 5"/>`}
  const nodes=S.map.flat().map(n=>{const p=pos(n);
    const cls=['node',n.type==='boss'?'boss':'',avail.includes(n.id)?'avail':'',S.visited.has(n.id)?'done':'',S.here===n.id?'here':''].join(' ');
    return `<button class="${cls}" style="left:${p.x}%;top:${p.y}%" data-act="node" data-id="${n.id}" ${avail.includes(n.id)?'':'disabled'} title="${n.type} (floor ${n.row+1})" aria-label="${n.type} node, floor ${n.row+1}">${NODE_ICON[n.type]}</button>`}).join('');
  return `<h2 class="center">🗺️ The tower — floor ${S.floor} of 16</h2>
   <p class="center muted">Choose a glowing node. Elites guard relics; rests mend or upgrade; the crown is the Tyrant.</p>
   <div class="mapwrap"><svg>${lines}</svg>${nodes}</div>
   <div class="legend"><span>⚔️ fight</span><span>💀 elite (relic!)</span><span>🔥 rest</span><span>🛒 shop</span><span>❓ event</span><span>🎁 treasure</span><span>👑 boss</span></div>`;
}
function combatHTML(){
  const c=S.combat;
  const foes=c.foes.map((f,i)=>`<div class="foe ${f.hp<=0?'dead':''} ${c.target===i&&f.hp>0?'target':''}" data-act="target" data-i="${i}" role="button" title="Click to target">
    <div class="fig">${f.art}</div><h3>${esc(f.name)}</h3>
    ${f.hp>0?`<div class="intent ${f.intent.kind==='block'||f.intent.kind==='buff'?'calm':''}">${f.intent.label}</div>`:'<div class="intent calm">defeated</div>'}
    <div>❤️ <b>${f.hp}/${f.maxHp}</b> <span class="hpbar"><i style="width:${f.hp/f.maxHp*100}%"></i></span>
    ${f.block?`<span class="blockbadge">🛡️ ${f.block}</span>`:''}</div>
    <div class="chips">${chips(f.st)}</div></div>`).join('');
  const hand=c.hand.map((card,i)=>cardHTML(card,`data-act="play" data-i="${i}"`,cval(card,'cost')>c.energy)
    .replace('<div class="rar">',`<div class="rar">${i<9?'key '+(i+1)+' · ':''}`)).join('');
  return `<div class="arena"><div class="herofig"><div class="fig">🧝</div><h3>You, the climber</h3>
    <div>❤️ <b>${S.hp}/${S.maxHp}</b>${c.block?` <span class="blockbadge">🛡️ ${c.block}</span>`:''}</div>
    <div class="chips">${chips(c.st)}</div></div>
    <div class="foes">${foes}</div></div>
   <div class="combatbar"><div class="energy">⚡ Energy <b>${c.energy}</b>/3 · Turn ${c.turn}</div>
    <div class="piles">🎴 Draw ${c.draw.length} · Discard ${c.discard.length} · Exhaust ${c.exhaust.length} <span class="muted">(keys 1–9 play, E ends turn)</span></div>
    <button class="btn big" data-act="end">End turn ⏭️</button></div>
   <div class="hand">${hand||'<p class="muted">No cards in hand — end the turn.</p>'}</div>
   <div class="log">${S.log.slice(-14).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`;
}
function rewardHTML(){
  const r=S.reward;
  return `<div class="panel center"><h2>🏆 Victory!</h2>
   <p>${r.gold?`You gain <b>🪙 ${r.gold} gold</b>. `:''}${r.relic?`Relic: <b>${RELICS[r.relic].art} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].desc)} `:''}
   ${r.potion?`Potion found: <b>${POTIONS[r.potion].art} ${esc(POTIONS[r.potion].name)}</b>${S.potions.length>=3?' (belt full — left behind)':''}.`:''}</p>
   <h3>Draft a card into your deck</h3>
   <div class="choices">${r.cards.map(id=>cardHTML({id,up:false},`data-act="draft" data-id="${id}"`)).join('')}</div>
   <button class="btn ghost" data-act="skip">Skip — keep the deck lean</button></div>`;
}
function restHTML(){
  return `<div class="panel center"><h2>🔥 A quiet landing</h2>
   <p class="muted">Mend your wounds, or hone a card by firelight. Choose one.</p>
   <div class="choices">
    <button class="btn big choice" data-act="rest-heal">❤️ Rest<br><small>Heal ${Math.round(S.maxHp*.3*(hasRelic('campfire')?1.5:1))} HP</small></button>
    <button class="btn big choice" data-act="rest-upgrade">🔨 Smith<br><small>Upgrade a card of your choice</small></button>
   </div>${S.upgrading?`<h3>Choose a card to upgrade</h3><div class="deckgrid">${S.deck.map((c,i)=>c.up?'':cardHTML(c,`data-act="upgrade" data-i="${i}"`)).join('')||'<p>Every card is already upgraded.</p>'}</div>`:''}</div>`;
}
function shopHTML(){
  const sh=S.shop;
  return `<div class="panel"><h2 class="center">🛒 The root-market</h2><p class="center muted">You have 🪙 ${S.gold}. The merchant grins with too many teeth.</p>
   <div class="shopgrid">${sh.cards.map((it,i)=>`<div class="shopitem">${cardHTML({id:it.id,up:false},`data-act="buy-card" data-i="${i}"`,it.sold||S.gold<it.price)}
     <div class="price">${it.sold?'SOLD':'🪙 '+it.price}</div></div>`).join('')}
    ${sh.relic?`<div class="shopitem"><button class="card power" data-act="buy-relic" ${S.gold<sh.relicPrice?'disabled':''}>
      <h4>${esc(RELICS[sh.relic].name)}</h4><div class="kind">relic</div><div class="art">${RELICS[sh.relic].art}</div><p>${esc(RELICS[sh.relic].desc)}</p></button>
      <div class="price">🪙 ${sh.relicPrice}</div></div>`:''}
    <div class="shopitem"><button class="card skill" data-act="buy-potion" ${S.gold<sh.potionPrice||S.potions.length>=3?'disabled':''}>
      <h4>${esc(POTIONS[sh.potion].name)}</h4><div class="kind">potion</div><div class="art">${POTIONS[sh.potion].art}</div><p>${esc(POTIONS[sh.potion].desc)}</p></button>
      <div class="price">🪙 ${sh.potionPrice}</div></div>
   </div>
   <div class="center"><button class="btn" data-act="remove-mode" ${sh.removed||S.gold<sh.removePrice?'disabled':''}>✂️ Remove a card from your deck — 🪙 ${sh.removePrice}</button>
   <button class="btn big" data-act="leave-shop">Climb on ↑</button></div>
   ${S.removing?`<h3 class="center">Choose a card to remove forever</h3><div class="deckgrid">${S.deck.map((c,i)=>cardHTML(c,`data-act="remove" data-i="${i}"`)).join('')}</div>`:''}</div>`;
}
function eventHTML(){
  const e=S.event;
  return `<div class="panel center"><h2>${esc(e.title)}</h2><p style="max-width:560px;margin:14px auto;line-height:1.6">${esc(e.text)}</p>
   <div class="choices">${e.choices.map((c,i)=>`<button class="btn choice" data-act="event" data-i="${i}">${esc(c.label)}</button>`).join('')}</div></div>`;
}
function overHTML(){
  const o=S.over;
  return `<div class="panel center"><div style="font-size:4.5rem">${o.won?'👑':'💀'}</div>
   <h2>${o.won?'The Tyrant falls — the tower blooms!':'The thorns claim another climber'}</h2>
   <p class="summary">Floor reached: <b>${o.floor}/16</b> · Foes slain: <b>${o.kills}</b> · Cards played: <b>${o.cards}</b><br>
   Final deck: <b>${o.deck} cards</b> · Relics: <b>${o.relics}</b> · Seed: <b>${esc(o.seed)}</b></p>
   <p class="muted">Share this exact tower: add <code>?seed=${esc(o.seed)}</code> to the page address.</p>
   <div class="seedrow"><input id="seed" placeholder="New seed (blank = random)" aria-label="Run seed">
   <button class="btn big" data-act="start">🌿 Climb again</button></div></div>`;
}
function deckHTML(){
  const sorted=[...S.deck].sort((a,b)=>cardName(a).localeCompare(cardName(b)));
  return `<div class="modal" data-act="close-deck"><div class="panel"><h2 class="center">🎴 Your deck (${S.deck.length})</h2>
   <div class="deckgrid">${sorted.map(c=>cardHTML(c,'disabled')).join('')}</div>
   <p class="center"><button class="btn" data-act="close-deck">Close (D)</button></p></div></div>`;
}

// ---------- actions ----------
function usePotion(i){
  const id=S.potions[i];if(!id)return;
  if(S.screen!=='combat'&&id!=='heal'){log('That potion is for combat.');return}
  S.potions.splice(i,1);tone(700,.15,'triangle');
  const c=S.combat;
  if(id==='heal')S.hp=Math.min(S.maxHp,S.hp+18);
  else if(id==='fire'){const f=c.foes[c.target]&&c.foes[c.target].hp>0?c.foes[c.target]:c.foes.find(f=>f.hp>0);if(f)hurtFoe(f,20,'Fire Potion')}
  else if(id==='blockp')c.block+=14;
  else if(id==='strength')c.st.str+=2;
  else if(id==='energy')c.energy+=2;
  else if(id==='swift')drawCards(3);
  log(`Used ${POTIONS[id].name}.`);
  if(c&&c.foes.every(f=>f.hp<=0)){combatWon();return}
  render();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
  const act=el.dataset.act;
  if(act==='mute'){muted=!muted;render();return}
  if(act==='start'){
    const input=document.getElementById('seed');
    const seed=(input&&input.value.trim())||Math.random().toString(36).slice(2,9);
    try{history.replaceState(null,'','?seed='+encodeURIComponent(seed))}catch(err){}
    newRun(seed);tone(523,.15,'triangle');return;
  }
  if(!S)return;
  if(act==='deck'){S.showDeck=true;render()}
  else if(act==='close-deck'){if(e.target===el||el.tagName==='BUTTON'){S.showDeck=false;render()}}
  else if(act==='node')enterNode(el.dataset.id);
  else if(act==='play')playCard(+el.dataset.i);
  else if(act==='target'){S.combat.target=+el.dataset.i;render()}
  else if(act==='end')endTurn();
  else if(act==='potion')usePotion(+el.dataset.i);
  else if(act==='draft'){S.deck.push({id:el.dataset.id,up:false});finishReward()}
  else if(act==='skip')finishReward();
  else if(act==='rest-heal'){S.hp=Math.min(S.maxHp,S.hp+Math.round(S.maxHp*.3*(hasRelic('campfire')?1.5:1)));S.screen='map';sfx.gold();render()}
  else if(act==='rest-upgrade'){S.upgrading=true;render()}
  else if(act==='upgrade'){S.deck[+el.dataset.i].up=true;S.upgrading=false;S.screen='map';sfx.gold();render()}
  else if(act==='buy-card'){const it=S.shop.cards[+el.dataset.i];if(S.gold>=it.price&&!it.sold){S.gold-=it.price;it.sold=true;S.deck.push({id:it.id,up:false});sfx.gold();render()}}
  else if(act==='buy-relic'){if(S.gold>=S.shop.relicPrice){S.gold-=S.shop.relicPrice;gainRelic(S.shop.relic);S.shop.relic=null;sfx.gold();render()}}
  else if(act==='buy-potion'){if(S.gold>=S.shop.potionPrice&&S.potions.length<3){S.gold-=S.shop.potionPrice;S.potions.push(S.shop.potion);sfx.gold();render()}}
  else if(act==='remove-mode'){S.removing=true;render()}
  else if(act==='remove'){S.deck.splice(+el.dataset.i,1);S.gold-=S.shop.removePrice;S.shop.removed=true;S.removing=false;render()}
  else if(act==='leave-shop'){S.removing=false;S.screen='map';render()}
  else if(act==='event'){const c=S.event.choices[+el.dataset.i];S.event=null;c.fn();render()}
});
function finishReward(){
  const r=S.reward;
  if(r.relic)gainRelic(r.relic);
  if(r.potion&&S.potions.length<3)S.potions.push(r.potion);
  S.reward=null;S.screen='map';render();
}
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  if(!S){if(e.key==='Enter')document.querySelector('[data-act="start"]')?.click();return}
  if(e.key==='d'||e.key==='D'){S.showDeck=!S.showDeck;render();return}
  if(S.screen!=='combat')return;
  if(e.key>='1'&&e.key<='9')playCard(+e.key-1);
  else if(e.key==='e'||e.key==='E'||e.key===' ') {e.preventDefault();endTurn()}
});
// Small public hook: handy for automated play-tests and curious climbers.
window.Thornspire={state:()=>S,newRun,playCard,endTurn,enterNode,CARDS,RELICS,POTIONS};
renderTitle();
