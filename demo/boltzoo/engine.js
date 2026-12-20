(function(root,factory){if(typeof module==='object')module.exports=factory();else root.Rally=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';const SEG=180,ROAD=2180,PLAYERZ=1512,DT=1/120;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(v,n)=>((v%n)+n)%n,lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const cars=[
 {name:'ZIGGY',pilot:'Ziggy · zorro eléctrico',kart:'Turbocola',desc:'Equilibrado y preciso',color:'#49e3cd',accent:'#ff9579',max:1,acc:1,handling:1,turbo:1},
 {name:'BUBU',pilot:'Bubu · ajolote saltarín',kart:'Burbujamóvil',desc:'Aceleración explosiva',color:'#ff9c4a',accent:'#ffe4b2',max:.96,acc:1.15,handling:1.03,turbo:.94},
 {name:'MISO',pilot:'Miso · rana DJ',kart:'Neón saltarín',desc:'Derrapes muy precisos',color:'#b08bff',accent:'#93e87e',max:.98,acc:.98,handling:1.19,turbo:1},
 {name:'NUTS',pilot:'Nuts · mapache inventor',kart:'Tormenta de chatarra',desc:'Gran velocidad punta',color:'#f9df54',accent:'#a96134',max:1.08,acc:.92,handling:.9,turbo:1.02},
 {name:'PIX',pilot:'Pix · robot optimista',kart:'Cohete de bolsillo',desc:'Turbo duradero',color:'#ff586b',accent:'#f7f5eb',max:1.02,acc:.96,handling:.96,turbo:1.3},
 {name:'MIMI',pilot:'Mimi · capibara tranquila',kart:'Menta misil',desc:'Fácil de conducir',color:'#a2f6d6',accent:'#f77ed5',max:.97,acc:1.04,handling:1.14,turbo:.98}
];
const circuits=[
{name:'Bahía Bucle',zone:0,laps:2,seed:13,desc:'Curvas suaves junto al océano',profile:[0,.45,0,-.55,0,.7,-.6,0],hills:[0,0,.5,-.4,.15,0,-.25,0],difficulty:1},
{name:'Isla Relámpago',zone:0,laps:2,seed:27,desc:'Subidas, bajadas y eses costeras',profile:[0,.9,-1.05,.35,-.65,0,1.1,-.8,0],hills:[0,.7,-.6,.5,-.75,.2,.7,-.2,0],difficulty:2},
{name:'Cobre Express',zone:1,laps:2,seed:43,desc:'Curvas abiertas entre cañones',profile:[0,-.9,0,1.05,.45,-1.15,0,.8,-.4,0],hills:[0,.55,-.7,.65,.1,-.6,.7,-.2,.15,0],difficulty:2},
{name:'Giro de Cristal',zone:1,laps:3,seed:74,desc:'Horquillas y puentes minerales',profile:[0,1.25,-1.3,.8,-.45,0,1.45,-1.35,.9,-.6,0],hills:[0,.8,-.8,.6,-.7,.2,.9,-.65,.45,-.5,0],difficulty:3},
{name:'Órbita Neón',zone:2,laps:2,seed:85,desc:'Noches de turbo bajo la aurora',profile:[0,.8,-.85,1.35,-1.1,0,.85,-.85,1.1,-.55,0],hills:[0,.35,-.3,.5,-.4,.2,.4,-.3,.55,-.45,0],difficulty:3},
{name:'Cumbre Magnética',zone:2,laps:3,seed:117,desc:'El gran premio de los grandes derrapes',profile:[0,1.3,-1.5,1.4,-1.3,.9,-1.2,1.55,-1.6,.7,-.4,0],hills:[0,.7,-.65,.85,-.85,.45,-.55,.8,-.7,.5,-.4,0],difficulty:4},
{name:'Túnel Escarchado',zone:3,laps:2,seed:131,desc:'Hielo resbaladizo entre picos nevados',profile:[0,.8,-1.1,.35,1.3,-1.4,.7,-.5,1.1,-.8,0],hills:[0,.55,-.4,.8,-.4,.2,.9,-.6,.6,-.3,0],difficulty:4.2,hazards:['ice','barrier','ice','rock']},
{name:'Avalancha Azul',zone:3,laps:3,seed:149,desc:'Placas de hielo y curvas en descenso',profile:[0,-1.4,1.3,-.6,.9,-1.5,1.4,-1.1,1.6,-1.4,.8,0],hills:[0,.85,-.95,.4,-.3,.9,-.8,.7,-.9,.45,-.35,0],difficulty:4.4,hazards:['ice','ice','log','slider']},
{name:'Selva Tambor',zone:4,laps:2,seed:177,desc:'Troncos rodantes y ruinas selváticas',profile:[0,.95,.8,-1.4,0,.7,-1.6,1.45,-.65,.3,-1.0,0],hills:[0,.5,-.4,.3,-.6,.65,-.5,.4,.7,-.85,.3,0],difficulty:4.6,hazards:['log','slick','log','barrier']},
{name:'Ruinas Jaguar',zone:4,laps:3,seed:193,desc:'Puentes, troncos rápidos y saltos largos',profile:[0,-.8,1.6,-1.5,1,-1.6,1.5,0,-1.4,.8,-1.0,.6,0],hills:[0,.75,-.6,.8,-.55,.9,-.75,.65,-.45,.8,-.65,.4,0],difficulty:4.8,hazards:['log','log','slider','rock']},
{name:'Caldera Furia',zone:5,laps:2,seed:217,desc:'Géiseres de lava: elige el momento',profile:[0,1.2,-.8,1.35,-1.5,.7,-.8,1.45,-1.35,.8,-.4,0],hills:[0,.5,-.65,.7,-.8,.55,-.6,.75,-.5,.4,-.3,0],difficulty:5.0,hazards:['geyser','rock','geyser','pulse']},
{name:'Río de Lava',zone:5,laps:3,seed:239,desc:'Erupciones intermitentes y horquillas abrasadoras',profile:[0,-1.55,1.4,-1.3,.7,1.6,-1.55,.95,-.8,1.5,-1.4,.45,0],hills:[0,.8,-.7,.6,-.85,.75,-.9,.4,-.5,.8,-.75,.4,0],difficulty:5.2,hazards:['geyser','geyser','pulse','log']},
{name:'Valle Chicle',zone:6,laps:2,seed:261,desc:'Charcos pegajosos que frenan el kart',profile:[0,.7,1.2,-1.2,-.8,.5,-1.35,1.3,-.6,1.1,-1.2,0],hills:[0,.3,.4,-.5,.65,-.4,.75,-.5,.4,-.6,.3,0],difficulty:5.4,hazards:['gum','gum','barrier','slider']},
{name:'Tornado Caramelo',zone:6,laps:3,seed:283,desc:'Chicle, bolas rodantes y rampas encadenadas',profile:[0,-1.3,1.55,-1.5,1.2,-.9,.8,-1.6,1.6,-.9,1.45,-1.0,0],hills:[0,.65,-.6,.8,-.8,.55,-.5,.85,-.75,.55,-.6,.5,0],difficulty:5.6,hazards:['gum','log','gum','slider']},
{name:'Archipiélago Celeste',zone:7,laps:2,seed:307,desc:'Ráfagas de viento y globos de larga duración',profile:[0,.85,-1.4,.75,1.45,-1.45,.35,-.65,1.5,-1.2,.6,0],hills:[0,.8,-.75,.95,-.7,.7,-.85,.6,-.65,.9,-.5,0],difficulty:5.8,hazards:['wind','wind','slider','pulse'],flightBonus:.5},
{name:'Tormenta de Nubes',zone:7,laps:3,seed:331,desc:'Viento cruzado, cumbres y vuelos arriesgados',profile:[0,1.55,-1.6,1.35,-1.2,.85,-1.5,.7,1.5,-1.45,.85,-.7,0],hills:[0,.95,-.95,.75,-.8,.9,-.9,.65,-.65,.95,-.8,.5,0],difficulty:6.0,hazards:['wind','pulse','wind','slider'],flightBonus:.7},
{name:'Arrecife Turbo',zone:8,laps:2,seed:353,desc:'Chorros de burbujas que lanzan el kart por los aires',profile:[0,-.8,-1.35,1.3,.65,-1.55,.9,1.2,-1.3,.9,-.55,0],hills:[0,.4,-.5,.6,-.4,.7,-.6,.5,-.7,.65,-.4,0],difficulty:6.2,hazards:['bubble','rock','bubble','gum']},
{name:'Abismo Coral',zone:8,laps:3,seed:379,desc:'Chorros, corrientes y corredores de coral',profile:[0,-1.5,1.45,-1.25,1.55,-.95,.9,-1.55,1.45,-.85,1.45,-1.0,.55,0],hills:[0,.65,-.8,.75,-.5,.85,-.9,.75,-.55,.65,-.85,.7,-.4,0],difficulty:6.4,hazards:['bubble','wind','bubble','slider']},
{name:'Órbita Lunar',zone:9,laps:3,seed:401,desc:'Meteoritos en movimiento y gravedad reducida',profile:[0,.9,-1.5,1.5,-.85,1.55,-1.6,1.35,-1.3,.95,-.95,.65,0],hills:[0,.45,-.65,.6,-.55,.7,-.6,.6,-.8,.65,-.55,.35,0],difficulty:6.6,hazards:['meteor','pulse','meteor','slider'],gravity:.78},
{name:'Gran Premio Cósmico',zone:9,laps:3,seed:433,desc:'La gran final: meteoritos, energía y todas tus habilidades',profile:[0,1.58,-1.65,1.55,-1.65,1.2,-1.4,1.65,-1.6,.9,-1.3,1.5,-1.2,0],hills:[0,.8,-.85,.7,-.9,.8,-.7,.95,-.9,.7,-.8,.85,-.55,0],difficulty:7.0,hazards:['meteor','pulse','wind','geyser','meteor','slider'],gravity:.74}
];
function makeTrack(id){let cfg=circuits[id],r=rng(cfg.seed),segs=[],n=42,profile=cfg.profile,base=0;
 for(let j=0;j<profile.length;j++){let curve=profile[j]*1.3,height=cfg.hills[j]*1040,prev=base;for(let i=0;i<n;i++){let t=i/n,t2=(i+1)/n,cy=Math.sin(Math.PI*t)*height,cy2=Math.sin(Math.PI*t2)*height,cv=curve*Math.sin(Math.PI*t)**.75,k=segs.length;
 let props=[];if(k%9===3)props.push({x:-1.55-r()*1.7,kind:(k%27===3?'tree':'rock'),size:.65+r()*.65});if(k%11===5)props.push({x:1.54+r()*1.5,kind:k%33===5?'tree':'rock',size:.65+r()*.6});if(k%20===8)props.push({x:k%40===8?1.27:-1.27,kind:'lamp',size:.65});if(k%52===21)props.push({x:-1.18,kind:'flag',size:.8});
 segs.push({i:k,curve:cv,y:cy,y2:cy2,props,gate:null,obstacle:null,ramp:null,rampPart:null,crate:null,balloon:null,start:k<5});
 }base=0;}
 let nS=segs.length;for(let i=28;i<nS-18;i+=49){segs[i].gate={type:'pair',id:i};}
 for(let i=43;i<nS-15;i+=Math.max(21,Math.round(54-cfg.difficulty*7))){let z=i+Math.floor(r()*6);if(!segs[z].gate){
 let type=cfg.hazards?cfg.hazards[Math.floor(r()*cfg.hazards.length)]:id===0?'slick':id===1?(r()<.65?'slick':'barrier'):id===2?(r()<.55?'rock':'barrier'):id===3?(r()<.6?'slider':'rock'):id===4?(r()<.55?'pulse':'slider'):(r()<.45?'pulse':r()<.65?'slider':'barrier');
 segs[z].obstacle={x:[-.62,0,.62][Math.floor(r()*3)],type,id:z,phase:r()*6.28,amp:['slider','log','meteor'].includes(type)?Math.min(.52,.28+cfg.difficulty*.045):0};
 }}
 if(cfg.hazards){let first=segs.find(q=>q.obstacle);if(first){let o=first.obstacle;o.type=cfg.hazards[0];o.x=0;o.amp=['slider','log','meteor'].includes(o.type)?.40:0;}}
 // Each circuit introduces more choices. Ramps have a wide landing area and correct swept trigger.
 for(let k=17;k<nS-16;k+=Math.max(53,92-Math.min(id,10)*5)){let center=k===17?0:[-.48,.48,0][Math.floor(r()*3)],half=k===17?.84:(id<2?.53:.43);
  if(segs[k].gate||segs[k].obstacle)continue;
  for(let j=0;j<4;j++){let q=segs[k-3+j];q.rampPart={x:center,half,progress:j/4};if(q.obstacle)q.obstacle=null;}
  segs[k].ramp={x:center,half,id:k};
 }
 for(let k=36;k<nS-15;k+=Math.max(37,63-Math.min(id,8)*4)){if(segs[k].gate||segs[k].rampPart||segs[k].obstacle)continue;
  segs[k].crate={x:k===36?0:[-.55,0,.55][Math.floor(r()*3)],id:k};}
 if(id>=1)for(let k=53;k<nS-18;k+=Math.max(56,103-Math.min(id,7)*7)){let q=segs[k];if(q.gate||q.rampPart||q.obstacle||q.crate)continue;
  q.balloon={x:k===53?.43:[-.62,.62,0][Math.floor(r()*3)],id:k};}
 
 if(cfg.hazards&&!segs.some(q=>q.obstacle?.type===cfg.hazards[0])){let q=segs.slice(42,95).find(q=>!(q.gate||q.rampPart||q.crate||q.balloon||q.obstacle));if(q)q.obstacle={type:cfg.hazards[0],x:0,id:q.i,phase:r()*6.28,amp:['log','meteor'].includes(cfg.hazards[0])?.40:0}}
 return {cfg,id,segs,length:nS*SEG,laps:cfg.laps}}
function sample(track,d){let p=mod(d,track.length)/SEG,i=Math.floor(p),t=p-i,s=track.segs[i];return {i,t,s,y:lerp(s.y,s.y2,t),curve:s.curve}}
function create(trackId,carId,skill=1){let track=makeTrack(trackId),r=rng(991+trackId*17+carId),p={traction:0,sticky:0,gust:0,gustDir:1,id:carId,dist:0,x:0,speed:0,energy:40,shield:0,boost:0,driftCharge:0,drifting:false,gateHits:new Set(),obstacleHits:new Set(),collision:0,score:0,lapTimes:[],alt:0,vy:0,jumpCooldown:0,airTime:0,airKind:'',trick:false,trickTime:0,flight:0,landPulse:0,airborne:false,jumps:0,flights:0,crates:0,tricks:0,avoided:0,rampHits:new Set(),crateHits:new Set(),balloonHits:new Set(),destroyed:new Set()};
 let ids=[0,1,2,3,4,5].filter(x=>x!==carId),ai=ids.map((id,i)=>({id,dist:170+i*230,x:[-.47,.48,.0,-.45,.48][i],speed:0,pace:(.94+i*.022+r()*.025)*(.965+Math.min(track.cfg.difficulty,5)*.018+Math.max(0,track.cfg.difficulty-4)*(.012+i*.004))*skill,phase:r()*6.28,boost:0,collision:0,alt:0,vy:0,rampHits:new Set(),obstacleHits:new Set()}));
 return {track,p,ai,time:0,countdown:3.35,finished:false,finishPlace:null,finishTime:null,lap:1,events:[],rank:6,started:false,seed:r}}
function event(s,type,data={}){s.events.push({type,dist:s.p.dist,x:s.p.x,...data})}
function obstacleX(o,time){return clamp(o.x+(o.amp||0)*Math.sin(time*(o.type==='meteor'?3.1:o.type==='log'?2.1:2.7)+o.phase),-.86,.86)}
function hazardActive(o,time){return o.type!=='geyser'||Math.sin(time*2.6+o.phase)>.05}
function hazardHeight(o){return ({barrier:220,slider:155,rock:155,log:185,geyser:330,meteor:270,wind:180,ice:60,gum:60,bubble:100})[o.type]||80}
function hazardRadius(o){return ({barrier:.4,ice:.33,gum:.33,log:.32,geyser:.30,wind:.33,bubble:.27,meteor:.32})[o.type]||.25}
function launch(s,kind='jump'){let p=s.p;if(kind==='ramp'&&p.flight>0)return false;
 if(kind==='ramp'&&p.alt>180)return false;
 if(kind==='jump'&&(p.airborne||p.jumpCooldown>0||p.speed<650))return false;
 p.alt=Math.max(2,p.alt);p.vy=kind==='ramp'?2230:1800;p.airborne=true;p.airTime=0;p.airKind=kind;p.trick=false;p.trickTime=0;p.jumps++;event(s,kind);return true;}
function land(s){let p=s.p,was=p.airKind,air=p.airTime,success=Math.abs(p.x)<.98;
 p.alt=0;p.vy=0;p.airborne=false;p.jumpCooldown=.36;p.landPulse=.36;
 let reward=success?(p.trick&&p.trickTime>=.40?20:was==='flight'?15:was==='ramp'?10:0):0;
 if(reward){p.energy=clamp(p.energy+reward,0,100);p.score+=reward;p.tricks+=p.trick&&p.trickTime>=.40?1:0}
 event(s,'land',{reward,trick:p.trick&&p.trickTime>=.40,kind:was,air});p.trick=false;p.trickTime=0;p.airTime=0;p.airKind='';}
function airStep(s,input,dt){let p=s.p;p.jumpCooldown=Math.max(0,p.jumpCooldown-dt);p.landPulse=Math.max(0,p.landPulse-dt);
 if(input.jumpPress){if(!p.airborne)launch(s);else if(!p.trick&&p.airTime>.13&&(p.alt>170||p.flight>.55)){p.trick=true;p.trickTime=0;event(s,'trick')}}
 if(!p.airborne)return;p.airTime+=dt;if(p.trick)p.trickTime+=dt;
 if(p.flight>0){p.flight=Math.max(0,p.flight-dt);p.alt=lerp(p.alt,655,Math.min(1,dt*4.8));p.vy=0;if(!p.flight)p.vy=-120;}
 else{p.vy-=3350*(s.track.cfg.gravity||1)*dt;p.alt+=p.vy*dt;if(p.alt<=0)land(s)}
}

function step(s,input={},dt=DT){if(s.finished)return;let p=s.p,C=cars[p.id],T=s.track,goal=T.length*T.laps;s.countdown=Math.max(0,s.countdown-dt);if(s.countdown>0)return;s.started=true;s.time+=dt;
 let speedRatio=p.speed/(5300*C.max),cur=sample(T,p.dist).curve,dir=(input.right?1:0)-(input.left?1:0);p.collision=Math.max(0,p.collision-dt);p.traction=Math.max(0,p.traction-dt);p.sticky=Math.max(0,p.sticky-dt);p.gust=Math.max(0,p.gust-dt);p.shield=Math.max(0,p.shield-dt);p.boost=Math.max(0,p.boost-dt);airStep(s,input,dt);
 const drifting=!!(!p.airborne&&input.drift&&speedRatio>.43&&Math.abs(cur)>.15&&Math.abs(p.x)<1.02&&(dir||p.drifting));
 if(drifting){p.driftCharge=clamp(p.driftCharge+dt*(29+Math.abs(cur)*12)*C.turbo,0,100);p.energy=clamp(p.energy+dt*6,0,100)}else if(p.drifting){if(p.driftCharge>=15){let gain=Math.round(p.driftCharge*.6);p.energy=clamp(p.energy+gain,0,100);p.score+=gain;event(s,'drift',{gain})}p.driftCharge=0}p.drifting=drifting;
 if(input.boostPress&&p.energy>=28&&p.boost<=0){p.energy-=28;p.boost=1.35*C.turbo;event(s,'boost')}
 let cap=5300*C.max*(p.boost>0?1.30:1)*(drifting?.9:1)*(p.flight>0?1.12:1);
 let off=Math.abs(p.x)>.98;if(off)cap*=p.airborne?.80:.60;if(p.sticky>0&&!p.airborne)cap*=.60;
 let accel=(p.speed<cap?2100*C.acc:-4100);p.speed=clamp(p.speed+accel*dt,0,cap);
 let steer=(1.03+.63*clamp(speedRatio,0,1.35))*C.handling*(drifting?1.65:1)*(p.airborne?.80:1);
 p.x=clamp(p.x+dir*steer*dt*(p.traction>0?.60:1)-cur*speedRatio*speedRatio*(p.airborne?.20:drifting?.23:p.traction>0?.84:.52)*dt+(p.gust>0?p.gustDir*.55*dt:0),-1.50,1.50);if(p.airborne)p.traction=p.sticky=0;
 if(off&&!p.airborne)p.energy=clamp(p.energy-dt*1.5,0,100);
 let old=p.dist;p.dist+=p.speed*dt;let lap=Math.min(T.laps,Math.floor(p.dist/T.length)+1);if(lap>s.lap){p.lapTimes.push(s.time);s.lap=lap;event(s,'lap',{lap});p.energy=clamp(p.energy+14,0,100)}
 // Swept interaction even at maximum boost, once per lap.
 for(let k=Math.floor(old/SEG);k<=Math.floor(p.dist/SEG);k++){let seg=T.segs[mod(k,T.segs.length)];if(seg.gate&&!p.gateHits.has(k)){p.gateHits.add(k);if(p.x<-.13&&p.x>-.98){p.energy=clamp(p.energy+32,0,100);p.score+=30;event(s,'charge')}else if(p.x>.13&&p.x<.98){p.shield=4;p.score+=25;event(s,'shield')}}
 if(seg.ramp&&!p.rampHits.has(k)){p.rampHits.add(k);if(Math.abs(p.x-seg.ramp.x)<seg.ramp.half&&p.speed>900)launch(s,'ramp')}
 if(seg.balloon&&!p.balloonHits.has(k)&&p.airKind!=='flight'){if(Math.abs(p.x-seg.balloon.x)<.32){p.balloonHits.add(k);p.airborne=true;p.airKind='flight';p.airTime=0;p.flight=2.8+Math.min(T.cfg.difficulty,7)*.12+(T.cfg.flightBonus||0);p.alt=Math.max(p.alt,35);p.vy=0;p.trick=false;p.trickTime=0;p.flights++;p.score+=50;event(s,'balloon',{duration:p.flight})}}
 if(seg.crate&&!p.crateHits.has(k)&&Math.abs(p.x-seg.crate.x)<.28&&(p.alt<200||p.landPulse>0)){p.crateHits.add(k);let strong=p.boost>0||p.shield>0||p.landPulse>0,gain=strong?25:15;p.energy=clamp(p.energy+gain,0,100);p.score+=gain;p.crates++;if(!strong)p.speed*=.94;event(s,'explode',{gain,strong,x:seg.crate.x,dist:k*SEG+SEG*.55})}
 if(seg.obstacle&&!p.obstacleHits.has(k)){p.obstacleHits.add(k);let o=seg.obstacle,ox=obstacleX(o,s.time),radius=hazardRadius(o),threshold=hazardHeight(o);if(Math.abs(p.x-ox)<radius&&hazardActive(o,s.time)){if(p.alt>threshold){p.avoided++;p.energy=clamp(p.energy+9,0,100);p.score+=9;event(s,'avoid',{obstacle:o.type})}else if(p.shield>0){p.shield=0;event(s,'shieldBlock',{x:ox})}else if(o.type==='bubble'){if(!p.airborne){launch(s,'ramp');p.vy=2420;event(s,'bubble')}}
 else if(o.type==='ice'){p.traction=1.45;p.speed*=.83;event(s,'hazard',{obstacle:'ice',x:ox})}
 else if(o.type==='gum'){p.sticky=1.25;p.speed*=.67;event(s,'hazard',{obstacle:'gum',x:ox})}
 else if(o.type==='wind'){p.gust=1.05;p.gustDir=p.x>ox?1:-1;event(s,'hazard',{obstacle:'wind',x:ox})}
 else if(p.boost>0&&['barrier','rock','slider','log','meteor'].includes(o.type)){p.speed*=.88;p.destroyed.add(k);event(s,'explode',{gain:0,strong:true,x:ox,dist:k*SEG+SEG*.55})}else{p.speed*=o.type==='slick'?.65:.54;p.collision=.7;event(s,'slip',{obstacle:o.type,x:ox})}}}}

 for(let a of s.ai){if(a.dist>=goal)continue;let ac=sample(T,a.dist).curve,ratio=clamp(a.speed/5300,0,1),bias=Math.sin(s.time*.77+a.phase)*.34+Math.sin(s.time*.32+a.phase*2)*.24;
 if(T.id>=6){let danger=null,nearest=Infinity;for(let i=1;i<=8;i++){let q=T.segs[mod(Math.floor(a.dist/SEG)+i,T.segs.length)];if(q.obstacle&&q.obstacle.type!=='bubble'&&hazardActive(q.obstacle,s.time+i*SEG/Math.max(1000,a.speed))){let ox=obstacleX(q.obstacle,s.time+i*SEG/Math.max(1000,a.speed));if(Math.abs(a.x-ox)<hazardRadius(q.obstacle)+.22){danger=ox;nearest=i;break}}}if(danger!==null)bias=lerp(bias,danger>=0?-.64:.64,clamp((9-nearest)/6,.28,.88))}
 a.x=lerp(a.x,clamp(bias-ac*.07,-.76,.76),dt*1.6);a.boost=Math.max(0,a.boost-dt);if(s.seed()<dt*(.065+Math.max(0,T.cfg.difficulty-4)*.018))a.boost=1.15;
 let target=5300*cars[a.id].max*a.pace*(1-Math.abs(ac)*.045)*(a.boost>0?1.15:1);a.speed=clamp(a.speed+(a.speed<target?1700: -2700)*dt,0,target);let before=a.dist;a.dist+=a.speed*dt;for(let k=Math.floor(before/SEG);k<=Math.floor(a.dist/SEG);k++){let q=T.segs[mod(k,T.segs.length)];if(q.ramp&&!a.rampHits.has(k)){a.rampHits.add(k);if(Math.abs(a.x-q.ramp.x)<q.ramp.half&&a.speed>1200&&a.alt<2){a.alt=2;a.vy=2200;}}
 if(T.id>=6&&q.obstacle&&!a.obstacleHits.has(k)){a.obstacleHits.add(k);let o=q.obstacle;if(Math.abs(a.x-obstacleX(o,s.time))<hazardRadius(o)&&a.alt<hazardHeight(o)&&hazardActive(o,s.time)){if(o.type==='bubble'){a.alt=2;a.vy=2420}else a.speed*=o.type==='wind'?.90:.76}}
 }
 if(a.alt>0){a.vy-=3350*(T.cfg.gravity||1)*dt;a.alt=Math.max(0,a.alt+a.vy*dt)}if(a.dist>=goal&&!a.finishedAt)a.finishedAt=s.time;
 if(Math.abs(a.dist-p.dist)<110&&Math.abs(a.x-p.x)<.22&&Math.abs((a.alt||0)-p.alt)<135&&p.collision<=0&&s.time>2.2){if(p.shield>0){p.shield=0;a.speed*=.75;event(s,'shieldBlock')}else{p.speed*=.83;p.x=clamp(p.x+Math.sign(p.x-a.x||1)*.08,-1.5,1.5);p.collision=.65;event(s,'bump')}}}
 s.rank=1+s.ai.filter(a=>a.finishedAt||a.dist>p.dist).length;
 if(p.dist>=goal){s.finished=true;s.finishPlace=s.rank;s.finishTime=s.time;event(s,'finish',{rank:s.rank})}
}
return{SEG,ROAD,PLAYERZ,DT,cars,circuits,makeTrack,sample,create,step,mod,clamp,lerp,rng,obstacleX,hazardActive,hazardHeight,hazardRadius}
});
