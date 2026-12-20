(function(){
'use strict';const R=Rally,$=id=>document.getElementById(id),C=$('canvas'),g=C.getContext('2d',{alpha:false}),M=$('map'),mg=M.getContext('2d');
const zones=['Costa Turquesa','Cañón de Cobre','Distrito Aurora','Alpes Glaciales','Selva Esmeralda','Volcanes Rojos','Valle de Dulces','Cielos Flotantes','Mar de Coral','Frontera Lunar'],asset=['coast','canyon','night','ice','jungle','lava','candy','clouds','reef','moon'];
const cups=['Explorador','Aventura','Furia','Fantástica','Cósmica'];
const hazardNames={ice:'Hielo: pérdida de agarre',log:'Troncos rodantes: esquiva o salta',geyser:'Géiseres: espera la pausa o esquiva',gum:'Chicle: reduce tu velocidad',wind:'Viento: empuja lateralmente',bubble:'Burbujas: te impulsan hacia arriba',meteor:'Meteoritos: esquiva o sobrevuela'};
const colors=[
 {grass:['#659652','#70a05b'],verge:'#c0d38c',road:['#585e68','#535962'],edge:['#f5f4dc','#d95140'],line:'#f6efdb',fog:'#a7d5d8',hill:'#155e69',rock:'#b0a081',leaf:'#258b64',leaf2:'#7ace70',sky:'#5dabb8'},
 {grass:['#b97b4b','#c08351'],verge:'#ebbc78',road:['#645b61','#5b555c'],edge:['#fff0cf','#e37339'],line:'#ffebbe',fog:'#efc08e',hill:'#87534b',rock:'#dd9962',leaf:'#496e56',leaf2:'#8fba76',sky:'#d59f77'},
 {grass:['#34465f','#384b63'],verge:'#8499c1',road:['#424558','#393e53'],edge:['#b7e6ff','#a057be'],line:'#88e5ef',fog:'#667abd',hill:'#242d59',rock:'#688aaa',leaf:'#337c9c',leaf2:'#80e5de',sky:'#303c77'},
 {grass:['#a8cbdc','#b9dbe6'],verge:'#e7f5ff',road:['#668195','#5c748a'],edge:['#f5fbff','#5fbddd'],line:'#f9ffff',fog:'#c0def2',hill:'#6b9bb9',rock:'#b6e7ff',leaf:'#214c59',leaf2:'#7fa8b2',sky:'#8fc5e4'},
 {grass:['#3b783a','#43863c'],verge:'#a5c676',road:['#5c6154','#555b4d'],edge:['#eff1a6','#a57545'],line:'#f2e7af',fog:'#9cbf8b',hill:'#2f674a',rock:'#94a985',leaf:'#236448',leaf2:'#83c754',sky:'#619e6b'},
 {grass:['#392b39','#4e3439'],verge:'#6c3940',road:['#55464c','#493b43'],edge:['#ffda79','#fd6e38'],line:'#ffce7e',fog:'#a26359',hill:'#7d3540',rock:'#7b5051',leaf:'#b64541',leaf2:'#ffac4f',sky:'#cf7350'},
 {grass:['#d981b3','#e69dc6'],verge:'#f5d1a5',road:['#896b99','#795c8e'],edge:['#fff1c9','#f870ad'],line:'#fff1d2',fog:'#f4cbe6',hill:'#dc7ab6',rock:'#d9b8e3',leaf:'#d268a8',leaf2:'#8ee2cb',sky:'#edabd5'},
 {grass:['#91b49b','#a0c6a9'],verge:'#f7ddb7',road:['#60788c','#536c82'],edge:['#ffebc5','#71cfcf'],line:'#e7fff5',fog:'#e2dcca',hill:'#82a3b4',rock:'#d3c3a0',leaf:'#63a980',leaf2:'#d1e8a4',sky:'#84c8e4'},
 {grass:['#278c9c','#2b9ba8'],verge:'#60c7b9',road:['#396f88','#35637d'],edge:['#b8ffff','#46cfcf'],line:'#b9ffef',fog:'#4db9cf',hill:'#287b98',rock:'#8cd5d3',leaf:'#4cb8a4',leaf2:'#faa1d4',sky:'#267eaf'},
 {grass:['#675d88','#756993'],verge:'#a39cbd',road:['#41425c','#373a56'],edge:['#f8cbff','#8d80da'],line:'#e8d8ff',fog:'#756399',hill:'#4a396f',rock:'#b99ac9',leaf:'#a891e7',leaf2:'#f4a8f4',sky:'#24294f'}
];
const bgs=asset.map(name=>{let im=new Image;im.src='assets/'+name+'.webp';return im});
const carImgs=R.cars.map((_,i)=>{let im=new Image;im.src='assets/car'+i+'.webp';return im});
const propImgs=Array.from({length:6},(_,i)=>{let im=new Image;im.src='assets/prop'+i+'.webp';return im});
const portraitImgs=R.cars.map((_,i)=>{let im=new Image;im.src='assets/pilot'+i+'.webp';return im});
let data={car:0,track:0,sound:true,records:{}};try{Object.assign(data,JSON.parse(localStorage.getItem('boltzoo-v01')||'{}'))}catch{}data.car=R.clamp(data.car|0,0,5);data.track=R.clamp(data.track|0,0,R.circuits.length-1);function save(){try{localStorage.setItem('boltzoo-v01',JSON.stringify(data))}catch{}}
let state=null,mode='garage',paused=false,overlay='',last=0,clock=0,acc=0,W=960,H=540,pixel=1,cameraPan=0,msgTimer=0,particles=[],blasts=[],fxQueue=[],sfxShake=0,finishHandled=false,showGo=0,prevCountdown=4,timing=0,frameCount=0,keys=new Set,held={},input={left:false,right:false,drift:false,boostPress:false,jumpPress:false};
function format(t){let n=Math.floor(t);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+'.'+Math.floor((t-n)*10)}
function renderGarage(){
 $('cars').innerHTML=R.cars.map((v,i)=>'<button class="carpick" data-car="'+i+'" aria-pressed="'+(i===data.car)+'" aria-label="'+v.pilot+', '+v.kart+'"><div class="pickart"><img class="pickpilot" src="assets/pilot'+i+'.webp" alt=""><img class="pickkart" src="assets/car'+i+'.webp" alt=""></div><strong>'+v.name+'</strong></button>').join('');
 let cup=Math.floor(data.track/4),complete=R.circuits.filter((_,i)=>data.records[i]).length,stars=R.circuits.reduce((n,_,i)=>n+(data.records[i]?.stars||0),0);
 $('seasonProgress').textContent=complete+' / '+R.circuits.length+' completados · ★ '+stars+' / '+R.circuits.length*3;
 $('cups').innerHTML=cups.map((name,i)=>{let wins=R.circuits.slice(i*4,i*4+4).filter((_,j)=>data.records[i*4+j]).length;return '<button class="cuppick" data-cup="'+i+'" aria-pressed="'+(i===cup)+'"><strong>'+name+'</strong><span>'+wins+'/4</span></button>'}).join('');
 $('tracks').innerHTML=R.circuits.slice(cup*4,cup*4+4).map((v,j)=>{let i=cup*4+j;return '<button class="trackpick" data-track="'+i+'" aria-pressed="'+(i===data.track)+'" style="background-image:url(assets/'+asset[v.zone]+'.webp)"><span class="tracknum">'+String(i+1).padStart(2,'0')+'</span><span class="trackname">'+v.name+'<small>'+v.laps+' vueltas · '+zones[v.zone]+'</small></span>'+(data.records[i]?'<span class="trackmedal">'+('★'.repeat(data.records[i].stars))+'</span>':'')+'</button>'}).join('');
 for(let b of $('cups').querySelectorAll('button'))b.onclick=()=>{data.track=+b.dataset.cup*4;save();uiTone(580,.10);renderGarage()};
 for(let b of $('cars').querySelectorAll('button'))b.onclick=()=>{data.car=+b.dataset.car;save();uiTone(740,.10);renderGarage()};
 for(let b of $('tracks').querySelectorAll('button'))b.onclick=()=>{data.track=+b.dataset.track;save();uiTone(540,.10);renderGarage()};
 let d=R.cars[data.car],t=R.circuits[data.track],rec=data.records[data.track];$('selectedPilot').textContent=d.pilot+' · '+d.kart;
 $('driverstats').innerHTML=[['Velocidad',d.max],['Aceleración',d.acc],['Manejo',d.handling],['Turbo',d.turbo]].map(([k,v])=>'<div class="stat">'+k+'<div class="statbar"><i style="width:'+Math.min(100,v/1.3*100)+'%"></i></div></div>').join('');
 $('trackRecord').textContent=rec?'Récord '+format(rec.time)+' · '+rec.rank+'º':'Sin marca';
 $('preview').style.backgroundImage='url(assets/'+asset[t.zone]+'.webp)';$('previewcar').src='assets/car'+data.car+'.webp';
 let portrait=$('pilotportrait');if(portrait){portrait.src='assets/pilot'+data.car+'.webp';portrait.alt=d.pilot}
 $('previewzone').textContent=zones[t.zone];$('raceName').textContent=(data.track+1)+'. '+t.name;$('raceSummary').textContent=t.desc+' · '+t.laps+' vueltas';$('challenge').textContent=t.hazards?hazardNames[t.hazards[0]]:data.track===0?'Aprende a saltar y derrapar':'Esquiva obstáculos y aprovecha las rampas';updateAudioIcons();
}
function updateAudioIcons(){for(let id of ['sound','raceSound']){$(id).textContent=data.sound?'♫':'♩';$(id).setAttribute('aria-pressed',String(data.sound))}}
function resize(){if(mode!=='race')return;let w=$('stage').clientWidth||960,portrait=innerWidth<600&&innerHeight>innerWidth;W=portrait?600:960;H=portrait?Math.round(Math.min(1050,Math.max(650,600*(innerHeight-(parseFloat(getComputedStyle(document.getElementById("app")||document.body).paddingTop)||16)-(parseFloat(getComputedStyle(document.getElementById("app")||document.body).paddingBottom)||24)-200)/Math.max(300,innerWidth-14)))):540;pixel=Math.min(2,Math.max(1,devicePixelRatio||1));let scale=Math.min(1.7,w/W*pixel);C.width=Math.round(W*scale);C.height=Math.round(H*scale);C.style.setProperty('--ratio',W+'/'+H)}
addEventListener('resize',resize);
function clearInput(){Object.assign(input,{left:false,right:false,drift:false,boostPress:false,jumpPress:false});keys.clear();held={};for(let id of ['left','right','drift','jump','boost'])$(id).classList.remove('held')}
function arm(k,on){if(on&&mode==='race'&&!paused&&!state?.finished){sound();if(k==='boost')input.boostPress=true;else if(k==='jump')input.jumpPress=true;else input[k]=true;$(k).classList.add('held')}else{if(k!=='boost'&&k!=='jump')input[k]=false;$(k).classList.remove('held')}}
for(let k of ['left','right','drift','jump','boost']){let b=$(k);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[k]=e.pointerId;arm(k,true)};for(let t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,e=>{if(held[k]===e.pointerId){delete held[k];arm(k,false)}})}
let keymap={ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',' ':'drift',Shift:'drift',x:'boost',ArrowUp:'jump',j:'jump',w:'jump'};
addEventListener('keydown',e=>{let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k&&mode==='race'){e.preventDefault();if(!keys.has(e.key)){keys.add(e.key);arm(k,true)}}else if(e.key==='Escape'&&mode==='race'){if(paused&&overlay==='pause')resume();else if(!paused)pause()}});
addEventListener('keyup',e=>{let k=keymap[e.key]||keymap[e.key.toLowerCase()];if(k&&mode==='race'){keys.delete(e.key);arm(k,false)}});
addEventListener('blur',()=>{clearInput();if(mode==='race'&&state?.started&&!state.finished&&!paused)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();if(mode==='race'&&!paused&&!state.finished)pause();audio?.suspend()}else if(data.sound&&audio&&!paused)audio.resume()});
function modal(html,type){overlay=type;$('dialog').innerHTML=html;$('overlay').classList.remove('hidden');clearInput()}
function close(){overlay='';$('overlay').classList.add('hidden')}
function help(){modal('<h2>Domina el circuito</h2><p><strong>Gira:</strong> usa las flechas o los dos botones de la izquierda. Los karts aceleran automáticamente.</p><p><strong>Derrape:</strong> mantén derrape mientras giras en curva; al soltarlo recuperas turbo.</p><p><strong>Puertas:</strong> atraviesa la mitad cian para recargar energía o la naranja para obtener un escudo temporal.</p><p><strong>Turbo:</strong> pulsa ⚡ cuando tengas al menos 28%. Evita charcos, barreras y rivales.</p><p><strong>Salto:</strong> pulsa ↑ / J o SALTO para elevar el kart. Pulsa de nuevo en el aire para hacer una acrobacia. Las rampas lanzan el kart; los globos de circuitos avanzados permiten volar. Rompe cajas de energía con turbo o al aterrizar. ¡Completa todas las vueltas!</p><button id="modalOk" class="primary">Entendido</button>','help');$('modalOk').onclick=close}
function start(){sound();state=R.create(data.track,data.car);mode='race';paused=false;finishHandled=false;showGo=0;prevCountdown=4;particles=[];blasts=[];fxQueue=[];sfxShake=0;acc=0;cameraPan=0;$('message').classList.remove('show');clearInput();close();$('garage').classList.add('hidden');$('race').classList.remove('hidden');$('trackHUD').textContent=(data.track+1)+' · '+state.track.cfg.name;$('racepilot').src='assets/pilot'+data.car+'.webp';resize();hud();window.scrollTo(0,0);prevCountdown=4;musicBeat=0}
function garage(){mode='garage';paused=false;clearInput();close();$('race').classList.add('hidden');$('garage').classList.remove('hidden');renderGarage();window.scrollTo(0,0)}
function pause(){if(mode!=='race'||state.finished)return;paused=true;modal('<h2>En pausa</h2><p>El circuito te espera.</p><button id="resume" class="primary">Continuar</button><button id="redo" class="secondary">Reiniciar carrera</button><button id="back" class="secondary">Volver al garaje</button>','pause');$('resume').onclick=resume;$('redo').onclick=start;if($('redoad'))$('redoad').onclick=()=>BroboxAds.rewarded(()=>{start();if(state&&state.p)state.p.energy=100});window.__bzFin=(window.__bzFin||0)+1;if(window.__bzFin%2===0&&window.BroboxAds&&BroboxAds.interstitial){try{BroboxAds.interstitial()}catch(e){}}$('back').onclick=garage}
function resume(){paused=false;close();sound()}
function finish(){if(finishHandled)return;finishHandled=true;let s=state,rank=s.finishPlace,stars=rank===1?3:rank<=3?2:1,record=data.records[data.track];if(!record||s.finishTime<record.time||stars>record.stars){data.records[data.track]={stars:Math.max(stars,record?.stars||0),time:Math.min(s.finishTime,record?.time||Infinity),rank:Math.min(rank,record?.rank||6)};save()}
 modal('<div class="resultmedal"><img src="assets/pilot'+s.p.id+'.webp" alt="'+R.cars[s.p.id].name+'"><span>'+(rank===1?'🏆':rank<=3?'🏅':'🏁')+'</span></div><h2 style="text-align:center">'+(rank===1?'¡CAMPEÓN!':rank<=3?'¡Al podio!':'¡Meta cruzada!')+'</h2><div style="text-align:center;color:#ffdd7c;font-size:31px;letter-spacing:5px">'+('★'.repeat(stars))+'<span style="color:#6b819a">'+('★'.repeat(3-stars))+'</span></div><div class="resultrow"><span>Posición</span><strong>'+rank+' de 6</strong></div><div class="resultrow"><span>Tiempo</span><strong>'+format(s.finishTime)+'</strong></div><div class="resultrow"><span>Energía acumulada</span><strong>'+s.p.score+'</strong></div><button id="next" class="primary">'+(data.track===R.circuits.length-1?'Volver al circuito inicial':'Siguiente circuito')+'</button><button id="redo" class="secondary">Revancha</button>'+(window.BroboxAds&&BroboxAds.rewarded?'<button id="redoad" class="secondary">🎬 Revancha con turbo al 100%</button>':'')+'<button id="back" class="secondary">Elegir otro kart</button>','result');
 $('next').onclick=()=>{data.track=(data.track+1)%R.circuits.length;save();start()};$('redo').onclick=start;$('back').onclick=garage;for(let i=0;i<5;i++)tone([523,659,784,1047,1318][i],.4,.085,'triangle',i*.11)
}
$('start').onclick=start;$('help').onclick=help;$('leave').onclick=()=>{if(state?.finished)garage();else pause()};$('pause').onclick=pause;for(let id of ['sound','raceSound'])$(id).onclick=()=>{data.sound=!data.sound;save();if(data.sound){sound();uiTone(660,.1)}else{audio?.suspend()}updateAudioIcons()};
function hud(){if(!state)return;let p=state.p,s=state;$('position').innerHTML=s.rank+'<sup>/6</sup>';$('lap').textContent=s.lap+'/'+s.track.laps;$('speed').innerHTML=Math.round(p.speed/5300*158)+'<em> km/h</em>';$('energybar').style.width=p.energy+'%';$('energytext').textContent=Math.round(p.energy)+'%';$('timer').textContent=format(s.time);$('boost').style.opacity=p.energy>=28?'1':'.58';$('jump').classList.toggle('air',p.airborne);$('jump').classList.toggle('dim',!p.airborne&&p.jumpCooldown>0);$('jump').querySelector('span').textContent=p.airborne?(p.trick?'EN AIRE':'TRUCO'):'SALTO';$('airhud').classList.toggle('hidden',!p.airborne);$('airlabel').textContent=p.flight>0?'VUELO '+p.flight.toFixed(1)+' s':p.trick?'¡ACROBACIA!':'EN EL AIRE';$('airbar').style.width=(p.flight>0?Math.min(100,p.flight/(2.8+Math.min(s.track.cfg.difficulty,7)*.12+(s.track.cfg.flightBonus||0))*100):Math.min(100,p.alt/740*100))+'%';$('placehud').textContent=p.flight>0?'¡VUELO!':p.airborne?'SALTO':p.sticky>0?'¡CHICLE!':p.traction>0?'¡HIELO!':p.gust>0?'¡VIENTO!':p.shield>0?'ESCUDO '+Math.ceil(p.shield)+'s':p.drifting?'DERRAPE '+Math.round(p.driftCharge)+'%':p.boost>0?'¡TURBO!':s.rank===1?'LÍDER':'P'+s.rank+' · '+R.cars[p.id].name;
 let n=Math.ceil(s.countdown-.35);$('countdown').textContent=s.countdown>0?(n>0?n:'¡YA!'):(showGo>0?'¡YA!':'');
 drawMap();}
function drawMap(){if(!state)return;const s=state;mg.clearRect(0,0,96,66);mg.strokeStyle='#e3f0ff70';mg.lineWidth=7;mg.beginPath();let point=f=>{let a=f*Math.PI*2-Math.PI/2,profile=s.track.cfg.profile,u=f*profile.length,k=Math.floor(u)%profile.length,b=R.lerp(profile[k],profile[(k+1)%profile.length],u%1)*.12;return [48+Math.cos(a)*35*(1+b),33+Math.sin(a)*22*(1+b)]};for(let k=0;k<=96;k++){let [x,y]=point(k/96);k?mg.lineTo(x,y):mg.moveTo(x,y)}mg.closePath();mg.stroke();mg.strokeStyle='#213d5c';mg.lineWidth=3;mg.stroke();mg.strokeStyle='#f8ffe9';mg.lineWidth=2;mg.beginPath();mg.moveTo(48,6);mg.lineTo(48,15);mg.stroke();
 for(let a of [...s.ai,s.p]){let [x,y]=point(R.mod(a.dist,s.track.length)/s.track.length);mg.fillStyle=R.cars[a.id].color;mg.beginPath();mg.arc(x,y,a===s.p?5:3.3,0,Math.PI*2);mg.fill();if(a===s.p){mg.strokeStyle='#fff';mg.lineWidth=1.6;mg.stroke()}}}
function note(msg){let face=$('racepilot');face.classList.remove('pop');void face.offsetWidth;face.classList.add('pop');let m=$('message');m.textContent=msg;m.classList.add('show');clearTimeout(msgTimer);msgTimer=setTimeout(()=>m.classList.remove('show'),1050)}
// Music composed for this prototype. Separate motifs for each racing region.
let audio=null,musicTimer=0,musicBeat=0,engineOsc=null,engineGain=null;const riffs=[[0,4,7,9,7,4,2,7,0,4,7,12,11,7,4,2],[0,3,7,10,7,5,3,5,0,3,8,12,10,8,7,3],[0,2,7,12,9,7,2,5,0,5,9,12,14,12,9,5],
 [0,7,12,16,14,12,7,4,0,4,9,11,12,9,7,4],
 [0,3,5,7,10,7,5,3,0,5,7,12,10,7,3,5],
 [0,1,7,8,7,1,0,6,0,3,7,10,8,6,1,3],
 [0,4,7,4,9,7,12,7,5,9,12,9,14,12,7,4],
 [0,7,9,14,12,9,7,2,4,9,11,16,14,11,7,4],
 [0,5,9,12,10,7,5,2,0,3,7,10,12,10,5,3],
 [0,3,7,12,15,12,7,10,0,5,8,12,17,15,10,7]];
function tone(freq,d=.13,vol=.035,type='triangle',delay=0,sweep=1){if(!data.sound||!audio||audio.state!=='running')return;let t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(sweep!==1)o.frequency.exponentialRampToValueAtTime(Math.max(28,freq*sweep),t+d);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.009);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(audio.destination);o.start(t);o.stop(t+d+.03)}
function uiTone(freq,d){sound();tone(freq,d,.045)}
function sound(){if(!data.sound)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audio.createOscillator();engineGain=audio.createGain();let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=260;engineOsc.type='sawtooth';engineOsc.frequency.value=50;engineGain.gain.value=0;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(audio.destination);engineOsc.start()}
 if(audio.state==='suspended')audio.resume();if(!musicTimer)musicTimer=setInterval(()=>{if(paused||document.hidden||!data.sound)return;let z=mode==='race'?state.track.cfg.zone:0,root=[261.63,220,293.66,349.23,246.94,196,329.63,293.66,233.08,207.65][z],k=musicBeat++%16;let f=root*2**(riffs[z][k]/12);tone(f,.18,.034,'triangle');if(k%2===0)tone(root/2*2**([0,5,7,3][Math.floor(k/4)]/12),.20,.05,'sine');if(k%4===0)tone(89,.10,.065,'sine',0,.42);if(k%2===1)tone(1900,.045,.009,'square')},205)
 }catch{}}
function audioFrame(){if(!audio||!engineGain)return;let running=mode==='race'&&!paused&&state.started&&!state.finished&&data.sound,ps=running?state.p.speed/5300:0;engineGain.gain.setTargetAtTime(running?.018+ps*.018:0,audio.currentTime,.08);engineOsc.frequency.setTargetAtTime(47+ps*112,audio.currentTime,.08)}
let noiseBuffer=null;
function impactSound(duration=.32,strength=.09,cut=1100){if(!data.sound||!audio||audio.state!=='running')return;try{
 if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.65),audio.sampleRate);let ch=noiseBuffer.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/ch.length,.75)}
 let at=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(cut,at);filter.frequency.exponentialRampToValueAtTime(Math.max(80,cut*.23),at+duration);gain.gain.setValueAtTime(strength,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start(at);src.stop(at+duration);
 }catch{}}
function triggerFX(type,e){fxQueue.push({...e,type});}
function events(){for(let e of state.events.splice(0)){switch(e.type){
 case 'boost':note('¡TURBO RUMBLE!');sfxShake=6;tone(140,.40,.08,'sawtooth',0,2.4);impactSound(.28,.055,1800);triggerFX('boost',e);break;
 case 'drift':note('DERRAPE +'+e.gain);tone(510,.19,.075,'triangle',0,1.7);triggerFX('drift',e);break;
 case 'charge':note('+32% ENERGÍA');tone(520,.15,.075);tone(784,.2,.060,'triangle',.08);triggerFX('charge',e);break;
 case 'shield':note('¡ESCUDO ACTIVADO!');tone(660,.25,.085,'sine');triggerFX('shield',e);break;
 case 'shieldBlock':note('¡GOLPE BLOQUEADO!');tone(290,.2,.075,'triangle');impactSound(.22,.06,1100);triggerFX('shield',e);sfxShake=5;break;
 case 'jump':note('¡SALTO!');tone(170,.22,.07,'triangle',0,2.8);impactSound(.20,.04,2300);triggerFX('jump',e);break;
 case 'ramp':note('¡SALTO GIGANTE!');tone(240,.35,.075,'triangle',0,3.8);impactSound(.30,.05,2400);triggerFX('ramp',e);break;
 case 'trick':note('¡GIRO AÉREO!');tone(440,.13,.06,'triangle',0,2);tone(880,.19,.05,'sine',.09);triggerFX('trick',e);break;
 case 'balloon':note('¡GLOBO VOLADOR!');[392,523,659,784].forEach((n,i)=>tone(n,.3,.06,'triangle',i*.075));triggerFX('flight',e);break;
 case 'land':note(e.reward?'¡ATERRIZAJE +'+e.reward+'%!':'¡ATERRIZAJE!');impactSound(.28,.065,760);tone(83,.24,.055,'sine',0,.6);sfxShake=5;triggerFX('land',e);break;
 case 'avoid':note('¡ESQUIVADO +9%!');tone(624,.17,.055,'triangle',0,1.4);triggerFX('charge',e);break;
 case 'explode':note(e.gain?'¡BOOM! +'+e.gain+'%':'¡BOOM!');impactSound(.46,.13,2200);tone(72,.38,.09,'sine',0,.43);sfxShake=e.strong?11:7;triggerFX('explode',e);break;
 case 'hazard':{let labels={ice:'¡HIELO!',gum:'¡CHICLE PEGAJOSO!',wind:'¡RÁFAGA!'};note(labels[e.obstacle]||'¡OBSTÁCULO!');tone(160,.35,.06,'triangle',0,.6);triggerFX('hazard',e);break;}
 case 'bubble':note('¡BURBUJA IMPULSORA!');tone(340,.32,.055,'sine',0,2.7);triggerFX('flight',e);break;
 case 'slip':case 'bump':sfxShake=7;note(e.type==='slip'?'¡CUIDADO!':'¡CHOQUE!');tone(95,.25,.075,'sawtooth',0,.55);impactSound(.22,.06,850);triggerFX('hit',e);break;
 case 'lap':note(e.lap===state.track.laps?'¡ÚLTIMA VUELTA!':'¡VUELTA '+e.lap+'!');tone(523,.22,.07);tone(784,.3,.06,'triangle',.08);triggerFX('lap',e);break;
 case 'finish':note('¡META!');triggerFX('finish',e);break;
 }}}

function poly(points,fill){g.fillStyle=fill;g.beginPath();for(let i=0;i<points.length;i++){let p=points[i];i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath();g.fill()}
function ellipse(x,y,rx,ry,fill){if(rx<=0||ry<=0)return;g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function line(x1,y1,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function glow(x,y,r,c,a='00'){if(r<1)return;let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+a);ellipse(x,y,r,r,grad)}
function round(x,y,w,h,r,fill){if(w<=0||h<=0)return;g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,Math.min(w/2,h/2,r));g.fill()}
function landscape(theme,zone,t){g.fillStyle=theme.sky;g.fillRect(0,0,W,H);let im=bgs[zone];if(im.naturalWidth){let ht=H*.93,iw=ht*im.naturalWidth/im.naturalHeight,offset=R.mod(cameraPan*.085,iw);for(let n=-2;n<=Math.ceil(W/iw)+2;n++){let x=n*iw-offset;g.save();if(R.mod(n+Math.floor(cameraPan*.085/iw),2)===1){g.translate(x+iw,0);g.scale(-1,1);g.drawImage(im,0,-H*.09,iw,ht)}else g.drawImage(im,x,-H*.09,iw,ht);g.restore()}}
 // atmospheric ridge in distance, mist and glow drift with the course.
 let fog=g.createLinearGradient(0,H*.25,0,H*.59);fog.addColorStop(0,'#ffffff00');fog.addColorStop(1,theme.fog+'66');g.fillStyle=fog;g.fillRect(0,H*.25,W,H*.34);
}
function ribbon(a,b,left,right,c){poly([[a.x+a.w*left,a.y+1.4],[b.x+b.w*left,b.y-.7],[b.x+b.w*right,b.y-.7],[a.x+a.w*right,a.y+1.4]],c)}
function project(z,roadX,height,camX,camY){let zz=Math.max(2,z),sc=.91/zz;return{x:W*.5+(roadX-camX)*sc*W*.5,y:H*.405+(camY-height)*sc*H*.5,w:R.ROAD*sc*W*.5,scale:sc,z}}
function projections(s){let T=s.track,p=s.p,camD=p.dist-R.PLAYERZ,base=Math.floor(camD/R.SEG),frac=R.mod(camD,R.SEG)/R.SEG,camY=R.sample(T,p.dist).y+1240+(p.alt||0)*.10,camX=p.x*R.ROAD*.91,seg0=T.segs[R.mod(base,T.segs.length)],xx=0,dx=-seg0.curve*frac*3.1,arr=[],visible=[],minY=H+30;
 for(let n=0;n<145;n++){let index=base+n,q=T.segs[R.mod(index,T.segs.length)],z=n*R.SEG-frac*R.SEG;
 let a=project(z,xx,q.y,camX,camY),b=project(z+R.SEG,xx+dx,q.y2,camX,camY);let clip=minY;
 let item={q,a,b,index,clip,visible:false,d:n};if(z+R.SEG>0&&b.y<a.y&&b.y<minY&&a.y>0){item.visible=true;minY=b.y;visible.push(item)}arr.push(item);xx+=dx;dx+=q.curve*3.1;
 }
 return {arr,visible,base,frac}}
function posAt(P,d,x){let k=Math.floor(d/R.SEG),f=R.mod(d,R.SEG)/R.SEG,I=P.arr[k-P.base];if(!I||I.a.z<=0)return null;return{x:R.lerp(I.a.x,I.b.x,f)+x*R.lerp(I.a.w,I.b.w,f),y:R.lerp(I.a.y,I.b.y,f),w:R.lerp(I.a.w,I.b.w,f),item:I}}
const noiseCanvas=document.createElement('canvas');noiseCanvas.width=64;noiseCanvas.height=64;const ng=noiseCanvas.getContext('2d'),noise=ng.createImageData(64,64),nr=R.rng(824);
for(let i=0;i<noise.data.length;i+=4){let a=nr(),v=a>.5?255:0;noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;noise.data[i+3]=Math.floor(4+nr()*12)}ng.putImageData(noise,0,0);const noisePattern=g.createPattern(noiseCanvas,'repeat');
function road(P,palette,zone){for(let z=P.visible.length-1;z>=0;z--){let item=P.visible[z],{a,b,q,d}=item,idx=q.i,k=Math.floor(idx/3)%2,r=Math.floor(idx/2)%2,y0=Math.min(H+2,a.y),y1=Math.max(-20,b.y);
 g.fillStyle=palette.grass[k];g.fillRect(0,y1,W,Math.max(1,y0-y1+1.2));if(noisePattern&&a.w>45){g.fillStyle=noisePattern;g.fillRect(0,y1,W,Math.max(1,y0-y1+1.2))}
 ribbon(a,b,-1.30,1.30,palette.verge);ribbon(a,b,-1.16,-1.0,palette.edge[r]);ribbon(a,b,1.0,1.16,palette.edge[r]);ribbon(a,b,-1,1,palette.road[k]);if(noisePattern&&a.w>40)ribbon(a,b,-1,1,noisePattern);
 ribbon(a,b,-.987,-.968,'#d7eff2b5');ribbon(a,b,.968,.987,'#d7eff2b5');
 if(idx%9<5&&!q.start){ribbon(a,b,-.345,-.325,palette.line+'a0');ribbon(a,b,.325,.345,palette.line+'a0')}
 // Asphalt wear, subtle painted racing grooves and multi-colour finish line.
 if(a.w>25&&d<42){ribbon(a,b,-.91,-.905,'#ffffff10');ribbon(a,b,.905,.91,'#ffffff12');for(let j of [-.68,.67])ribbon(a,b,j-.024,j+.024,'#080e1912');if(idx%5===1){ribbon(a,b,-1.31,-1.28,'#fff6bc77');ribbon(a,b,1.28,1.31,'#fff6bc77')}}
 if(q.rampPart){let r=q.rampPart,l=r.x-r.half,rr=r.x+r.half,pr=r.progress;let riseA=a.w*(pr*.085),riseB=b.w*((pr+.25)*.085),aa={...a,y:a.y-riseA},bb={...b,y:b.y-riseB};ribbon(a,b,l-.022,rr+.022,'#18314f');ribbon(aa,bb,l,rr,'#377b9f');ribbon(aa,bb,l,l+.055,'#b1f8ff');ribbon(aa,bb,rr-.055,rr,'#b1f8ff');let arw=(rr-l)*.31,mid=r.x,cy=(aa.y+bb.y)*.5,cx=(aa.x+bb.x)*.5+mid*(aa.w+bb.w)*.5,ww=(aa.w+bb.w)*.5*arw;if(ww>3){poly([[cx-ww,aa.y],[cx,cy-1],[cx+ww,aa.y],[cx+ww,cy],[cx,bb.y],[cx-ww,cy]],'#fcdd83')}}
 if(q.start&&idx%2===0){for(let j=0;j<12;j++){let v=-1+j/6;ribbon(a,b,v,v+1/6,(j+Math.floor(idx/2))%2?'#1a2a3a':'#e9fff2')}}
 if((zone===2||zone===9)&&idx%7===0){ribbon(a,b,-1.13,-1.1,'#93f5ff');ribbon(a,b,1.1,1.13,'#db94ff')}
 if(d>45){let f=R.clamp((d-45)/130,0,.68);g.fillStyle=palette.fog+Math.round(f*255).toString(16).padStart(2,'0');g.fillRect(0,y1,W,Math.max(1,y0-y1+1.2))}
 }}
function prop(obj,x,y,h,palette,zone,t){if(h<1.6||x<-h*2||x>W+h*2)return;let w=h*.57;
 if(zone>=3&&['tree','rock'].includes(obj.kind)){specialProp(obj,x,y,h,palette,zone,t);return;}
 let ix=obj.kind==='tree'?[0,2,4][zone]:obj.kind==='rock'?[1,3,4][zone]:(obj.kind==='lamp'&&zone===2?5:-1);if(ix>=0&&propImgs[ix]?.naturalWidth){let im=propImgs[ix],height=h*(obj.kind==='rock'?.68:1),width=height*im.naturalWidth/im.naturalHeight;ellipse(x,y,width*.44,height*.065,'#142d2744');g.drawImage(im,x-width*.5,y-height,width,height);return}

 if(obj.kind==='tree'){
  if(zone===0){let xx=x+w*.11;ellipse(x,y,w*.55,h*.09,'#102b3340');poly([[x-w*.1,y],[x+w*.1,y],[xx+w*.11,y-h*.78],[xx-w*.08,y-h*.82]],'#9c6a43');for(let n=0;n<5;n++)line(x+(xx-x)*n/5,y-h*.17*n, x+w*.09+(xx-x)*n/5,y-h*.17*n-2,'#d8ad7477',Math.max(1,h*.012));for(let i=0;i<7;i++){let ang=i*6.283/7+t*.02,le=h*.45;let vx=Math.cos(ang)*le,vy=Math.sin(ang)*le*.35;poly([[xx,y-h*.8],[xx+vx*.5-w*.12,y-h*.95+vy*.4],[xx+vx,y-h*.76+vy],[xx+vx*.52,y-h*.70+vy*.5]],i%2?palette.leaf:palette.leaf2)}ellipse(xx,y-h*.80,w*.17,w*.15,'#edc66a')}
  else if(zone===1){ellipse(x,y,w*.7,h*.08,'#512b3c58');for(let i=0;i<3;i++){let xx=x+(i-1)*w*.33,hh=h*(.68+((i+obj.size)*17%3)*.10);let fill=i===1?'#70efdc':'#32aab8';poly([[xx-w*.19,y],[xx-w*.21,y-hh*.48],[xx,y-hh],[xx+w*.22,y-hh*.45],[xx+w*.20,y]],fill);poly([[xx,y-hh],[xx,y],[xx-w*.19,y],[xx-w*.21,y-hh*.48]],'#c5fff46b')}}
  else {let a=w*.95;round(x-a*.5,y-h,a,h,Math.max(1,h*.045),'#435777');poly([[x-a*.5,y-h],[x+a*.5,y-h],[x+a*.33,y-h*1.12],[x-a*.32,y-h*1.12]],'#8f8de8');for(let i=0;i<5;i++)for(let j=0;j<2;j++){round(x-a*.34+j*a*.40,y-h*.89+i*h*.16,a*.20,h*.065,1,(i+j)%3?'#7febed':'#e08dff')}line(x-a*.43,y-h*.95,x-a*.43,y,'#b3b0f2',Math.max(1,h*.012))}
 }else if(obj.kind==='lamp'){ellipse(x,y,w*.38,h*.05,'#082b334d');line(x,y,x,y-h*.88,zone===2?'#96daeb':'#d9e7da',Math.max(1,h*.05));line(x,y-h*.86,x+w*.25,y-h*.93,'#c1d9e3',Math.max(1,h*.03));glow(x+w*.25,y-h*.91,h*.14,zone===2?'#dca2ff88':'#fff1c6a5');round(x+w*.13,y-h*.95,w*.28,h*.075,2,zone===2?'#c793ff':'#fff8cd')}
 else if(obj.kind==='flag'){line(x,y,x,y-h,'#dbede1',Math.max(1,h*.035));poly([[x,y-h],[x+w*.92,y-h*.95+Math.sin(t*7)*h*.04],[x+w*.8,y-h*.67],[x,y-h*.60]],zone===2?'#ae93ff':'#f3d16f');line(x+w*.09,y-h*.84,x+w*.6,y-h*.82,'#eafff3',Math.max(1,h*.033))}
 else{ellipse(x,y,w*.67,h*.13,'#102d3340');poly([[x-w*.65,y],[x-w*.75,y-h*.26],[x-w*.28,y-h*.55],[x+w*.33,y-h*.49],[x+w*.65,y-h*.16],[x+w*.65,y]],palette.rock);poly([[x-w*.65,y],[x-w*.75,y-h*.26],[x-w*.28,y-h*.55],[x+w*.08,y-h*.23]],'#ffffeb30');poly([[x+w*.08,y-h*.23],[x+w*.33,y-h*.49],[x+w*.65,y-h*.16],[x+w*.65,y]],'#0c1a3538')}
}

function specialProp(obj,x,y,h,p,zone,t){let w=h*.58;ellipse(x,y,w*.55,h*.09,'#10203838');
 if(zone===3&&obj.kind==='tree'){line(x,y,x,y-h*.81,'#7f7974',Math.max(1,w*.14));for(let i=0;i<3;i++){let b=y-h*(.18+i*.23),a=w*(.62-i*.12);poly([[x-a,b],[x,b-h*.53],[x+a,b]],p.leaf);poly([[x-a,b],[x,b-h*.53],[x+a,b],[x+w*.15,b-h*.1],[x-w*.12,b-h*.07]],'#def6ffcc')}}
 else if(zone===4&&obj.kind==='tree'){line(x,y,x+w*.12,y-h*.72,'#6d6246',Math.max(1,h*.07));for(let i=0;i<7;i++){let a=i*6.28/7+t*.02,dx=Math.cos(a)*w*.95,dy=Math.sin(a)*h*.30;poly([[x,y-h*.75],[x+dx*.5-w*.12,y-h*.82+dy*.35],[x+dx,y-h*.73+dy],[x+dx*.55+w*.1,y-h*.65+dy*.4]],i%2?p.leaf:p.leaf2)}}
 else if(zone===6&&obj.kind==='tree'){line(x,y,x,y-h*.56,'#f9d1da',Math.max(1,w*.09));let cy=y-h*.68;ellipse(x,cy,w*.59,w*.59,'#ffb1d0');ellipse(x,cy,w*.47,w*.47,'#ffe9a7');ellipse(x,cy,w*.34,w*.34,'#f877b1');ellipse(x,cy,w*.2,w*.2,'#ffdd9e');ellipse(x,cy,w*.08,w*.08,'#fff6dd');ellipse(x-w*.18,cy-w*.20,w*.12,w*.08,'#fff8fcaa')}
 else if(zone===7&&obj.kind==='tree'){line(x,y,x,y-h*.65,'#b89f75',Math.max(1,w*.12));ellipse(x-w*.15,y-h*.62,w*.50,h*.21,p.leaf);ellipse(x+w*.22,y-h*.76,w*.38,h*.19,p.leaf2);ellipse(x-w*.34,y-h*.78,w*.32,h*.16,'#edc3d6')}
 else if(zone===8&&obj.kind==='tree'){for(let i=0;i<5;i++){let xx=x+(i-2)*w*.18,hh=h*(.55+(i%3)*.14);line(x,y,xx,y-hh,i%2?p.leaf:p.leaf2,Math.max(1,w*.12));line(xx,y-hh*.55,xx+w*.24,y-hh*.78,'#f6bbdc',Math.max(1,w*.08));ellipse(xx,y-hh,w*.13,h*.055,'#a4f6df')}}
 else{for(let i=0;i<(obj.kind==='tree'?3:2);i++){let xx=x+(i-1)*w*.32,hh=h*(.36+i*.14+(obj.kind==='tree'?.25:0)),cw=w*.28;let color=zone===5?'#503d49':p.rock;poly([[xx-cw,y],[xx-cw*.9,y-hh*.7],[xx,y-hh],[xx+cw,y-hh*.65],[xx+cw*.86,y]],color);poly([[xx-cw,y],[xx-cw*.9,y-hh*.7],[xx,y-hh],[xx,y]],zone===5?'#e9844a68':'#ffffff53');if(zone===5||zone===9)glow(xx,y-hh*.5,cw*.65,zone===5?'#ff8b4599':'#eea1ff88')}}
}

function drawGate(x,y,w,t){let ht=w*.34,base=w*.90,post=Math.max(1,w*.018);if(ht<2)return;let yTop=y-ht;for(let p of [-.91,0,.91]){let xx=x+p*w;colorGate(p<0?'#62f9e1':p>0?'#ffcd79':'#e4f9ff',xx,y,ht,post,t);}let left=x-base,right=x+base,mid=x;let pulse=.63+.26*Math.sin(t*5);g.save();g.globalAlpha=pulse;poly([[left,yTop],[mid,yTop],[mid,y],[left,y]],'#56e7c51c');poly([[mid,yTop],[right,yTop],[right,y],[mid,y]],'#ffc76719');g.restore();line(left,yTop,mid,yTop,'#69ffe7',post*1.5);line(mid,yTop,right,yTop,'#ffd680',post*1.5);line(left,yTop+post*2,mid,yTop+post*2,'#58e8c999',post*.8);line(mid,yTop+post*2,right,yTop+post*2,'#ffc46099',post*.8);if(w>60){let size=Math.max(8,Math.min(23,w*.076));g.font='900 '+size+'px system-ui';g.textAlign='center';g.fillStyle='#ccfff6';g.fillText('⚡',x-w*.45,yTop+ht*.3);g.fillStyle='#fff0bb';g.fillText('⬡',x+w*.45,yTop+ht*.3)}
 function colorGate(c,xx,yy,h,z,t){round(xx-z,yy-h,z*2,h,z*.5,'#162c43');line(xx,yy-h,xx,yy,c,Math.max(1,z*.73));glow(xx,yy-h,h*.15,c+'88')}}
function drawObstacle(q,x,y,w,zone,t){let size=w*.16;if(size<1.4)return;
 if(q.type==='ice'){ellipse(x,y,size*1.35,size*.32,'#87d9f4b0');ellipse(x,y-size*.035,size*1.13,size*.22,'#d7f4ffe0');for(let i=0;i<3;i++)line(x-size*.85+i*size*.4,y+size*.1,x-size*.48+i*size*.4,y-size*.16,'#71b7dc',Math.max(1,size*.035));return;}
 if(q.type==='log'){let len=size*1.9,ht=size*.66;ellipse(x,y,len*.64,ht*.27,'#12261855');round(x-len*.5,y-ht,len,ht,ht*.28,'#895b3e');for(let j=0;j<3;j++)line(x-len*.42,y-ht*(.17+j*.25),x+len*.34,y-ht*(.14+j*.25),'#c3a16f',Math.max(1,size*.035));ellipse(x+len*.42,y-ht*.5,ht*.42,ht*.48,'#d8b27f');ellipse(x+len*.42,y-ht*.5,ht*.23,ht*.26,'#a4754a');return;}
 if(q.type==='geyser'){let active=R.hazardActive(q,t);ellipse(x,y,size*1.12,size*.28,'#41202d');ellipse(x,y,size*.85,size*.20,'#ff914b');if(active){glow(x,y-size*.65,size*1.25,'#ff9049a0');for(let j=0;j<5;j++){let dx=(j-2)*size*.22,hh=size*(.55+.45*Math.sin(t*10+j));poly([[x+dx-size*.2,y],[x+dx,y-hh],[x+dx+size*.22,y]],j%2?'#ffdd85':'#ff743c')}}else{for(let j=0;j<3;j++)ellipse(x+Math.sin(j*3+t)*size*.38,y-size*.15-j*size*.12,size*.12,size*.12,'#ffc177a0')}return;}
 if(q.type==='gum'){ellipse(x,y,size*1.2,size*.31,'#af387f9a');ellipse(x,y-size*.065,size*1.04,size*.25,'#f966b5');ellipse(x-size*.35,y-size*.16,size*.29,size*.07,'#ffd3ec');for(let i=0;i<4;i++)ellipse(x-size*.78+i*size*.44,y+size*.15,size*.16,size*.08,'#eb57a4');return;}
 if(q.type==='wind'){glow(x,y-size*.45,size*1.2,'#d9f7ff6a');for(let i=0;i<3;i++){let yy=y-size*(.2+i*.28),dx=Math.sin(t*8+i)*size*.18;g.strokeStyle='#e7fcffd4';g.lineWidth=Math.max(1,size*.075);g.beginPath();g.ellipse(x+dx,yy,size*(.85-i*.13),size*.17,0,.2,Math.PI*1.6);g.stroke()}return;}
 if(q.type==='bubble'){ellipse(x,y,size*.74,size*.23,'#28b9d1a0');glow(x,y-size*.5,size*1.05,'#89f6ff80');for(let j=0;j<5;j++){let f=R.mod(t*.8+j*.21,1),rad=size*(.10+f*.08),xx=x+Math.sin(j*3+t*4)*size*.42,yy=y-f*size*1.20;ellipse(xx,yy,rad,rad,'#c7ffff6e');ellipse(xx-rad*.23,yy-rad*.35,rad*.30,rad*.18,'#ffffffc0')}return;}
 if(q.type==='meteor'){ellipse(x,y,size*.95,size*.25,'#30244a8c');glow(x,y-size*.39,size,'#dc9fff80');let cx=x,cy=y-size*.5;g.save();g.translate(cx,cy);g.rotate(t*2.7+q.phase);poly([[-size*.5,0],[-size*.36,-size*.42],[size*.15,-size*.52],[size*.53,-size*.18],[size*.4,size*.43],[-size*.1,size*.54]],'#987da9');ellipse(-size*.13,-size*.18,size*.13,size*.115,'#66536e');ellipse(size*.21,size*.11,size*.18,size*.14,'#63517a');g.restore();return;}

 if(q.type==='slick'){ellipse(x,y,size,size*.24,'#1f384b99');ellipse(x,y-size*.035,size*.83,size*.16,'#aadbdf83');line(x-size*.55,y-size*.04,x+size*.12,y-size*.105,'#e3ffffc0',Math.max(1,size*.06));return;}
 if(q.type==='pulse'){let pulse=.70+.30*Math.sin(t*7+q.phase);ellipse(x,y,size*1.1,size*.27,'#301855b5');glow(x,y-size*.18,size*.83,'#d376ff98');g.save();g.globalAlpha=pulse;g.strokeStyle='#e49bff';g.lineWidth=Math.max(1,size*.10);g.beginPath();g.ellipse(x,y,size*1.07,size*.27,0,0,Math.PI*2);g.stroke();g.restore();poly([[x-size*.57,y],[x,y-size*.58],[x+size*.57,y],[x,y+size*.15]],'#8554c9');poly([[x-size*.35,y-size*.03],[x,y-size*.32],[x+size*.35,y-size*.03],[x,y+size*.055]],'#fbc1ff');return}
 if(q.type==='rock'&&zone>=3){specialProp({kind:'rock'},x,y,size*1.2,colors[zone],zone,t);return;}
 if(q.type==='rock'){let im=propImgs[zone===2?4:zone===1?3:1];if(im?.naturalWidth){let ht=size*.9,ww=ht*im.naturalWidth/im.naturalHeight;ellipse(x,y,ww*.5,size*.17,'#11243955');g.drawImage(im,x-ww*.5,y-ht,ww,ht);return}}
 if(q.type==='slider'){ellipse(x,y,size*.9,size*.22,'#061b3860');glow(x,y-size*.35,size*.9,'#7cf2ff88');round(x-size*.52,y-size*.65,size*1.04,size*.52,size*.12,'#233c60');round(x-size*.35,y-size*.58,size*.70,size*.22,size*.06,'#87efff');round(x-size*.60,y-size*.23,size*1.2,size*.19,size*.08,'#a879d8');line(x-size*.43,y-size*.25,x+size*.43,y-size*.25,'#efffff',Math.max(1,size*.045));return}
 // Striped barrier with depth, feet and warning beacons.
 let ww=size*2.15,ht=size*.73;ellipse(x,y,ww*.6,ht*.18,'#0c182b6b');round(x-ww*.5,y-ht,ww,ht*.78,Math.max(1,size*.08),'#f4e3b2');g.save();g.beginPath();g.rect(x-ww*.5,y-ht,ww,ht*.78);g.clip();for(let j=-1;j<5;j++){let lx=x-ww*.5+j*ww*.28;poly([[lx,y-ht],[lx+ww*.14,y-ht],[lx+ww*.33,y-ht*.22],[lx+ww*.19,y-ht*.22]],'#da744f')}g.restore();poly([[x-ww*.5,y-ht],[x-ww*.42,y-ht*1.14],[x+ww*.47,y-ht*1.14],[x+ww*.5,y-ht]],'#fff4dc');for(let dx of [-.38,.38]){round(x+ww*dx-ww*.06,y-ht*.22,ww*.12,ht*.24,1,'#2d4258');glow(x+ww*dx,y-ht*1.15,ht*.45,'#ffe294a8')}}
function drawCrate(x,y,w,t){let a=w*.13;if(a<1.3)return;let b=a*.40,h=a*1.40, pulse=.65+.35*Math.sin(t*5+x*.02);ellipse(x,y,a*1.12,a*.27,'#081c3266');glow(x,y-h*.52,a*1.25,'#78ffdf7b');poly([[x-a,y-h],[x+a*.45,y-h],[x+a*.45,y],[x-a,y]],'#204b66');poly([[x+a*.45,y-h],[x+a,y-h-b],[x+a,y-b],[x+a*.45,y]],'#15334e');poly([[x-a,y-h],[x-a+b,y-h-b],[x+a,y-h-b],[x+a*.45,y-h]],'#86dbe2');round(x-a*.86,y-h*.91,a*1.18,h*.79,Math.max(1,a*.12),'#56d8ef');round(x-a*.70,y-h*.77,a*.86,h*.50,Math.max(1,a*.09),'#133a57');g.save();g.globalAlpha=pulse;poly([[x-a*.14,y-h*.72],[x-a*.50,y-h*.46],[x-a*.19,y-h*.46],[x-a*.43,y-h*.17],[x+a*.14,y-h*.54],[x-a*.18,y-h*.54]],'#f8ffb2');g.restore();line(x+a*.54,y-h*.84,x+a*.94,y-h-b*.83,'#a1fdf4',Math.max(1,a*.055))}
function drawBalloon(x,y,w,t,attached=false){let a=w*.35;if(a<2)return;let bob=Math.sin(t*3.1+x*.008)*a*.11,cy=y-a*1.32+(attached?bob*.35:bob);let grad=g.createRadialGradient(x-a*.23,cy-a*.48,a*.09,x,cy,a*1.03);grad.addColorStop(0,'#fff6bb');grad.addColorStop(.24,'#ffd57f');grad.addColorStop(.62,'#ff785f');grad.addColorStop(1,'#ab3a77');glow(x,cy,a*1.5,'#ffcc7b66');ellipse(x,cy,a,a*1.06,grad);
 g.save();g.beginPath();g.ellipse(x,cy,a,a*1.06,0,0,Math.PI*2);g.clip();for(let j=-1;j<=1;j++){let dx=a*j*.52;g.strokeStyle=j===0?'#fff5b8b0':'#ffe6b35c';g.lineWidth=Math.max(1,a*.12);g.beginPath();g.ellipse(x+dx*.38,cy,a*.38,a*1.07,0,0,Math.PI*2);g.stroke()}g.restore();
 ellipse(x-a*.29,cy-a*.43,a*.24,a*.15,'#fff9e885');poly([[x-a*.16,cy+a*.97],[x+a*.16,cy+a*.97],[x+a*.08,cy+a*1.12],[x-a*.08,cy+a*1.12]],'#eec587');line(x-a*.14,cy+a*1.1,x-a*.17,y,'#ffe5b1',Math.max(1,a*.045));line(x+a*.14,cy+a*1.1,x+a*.17,y,'#ffe5b1',Math.max(1,a*.045));if(!attached){round(x-a*.22,y-a*.10,a*.44,a*.27,a*.09,'#f9d56d');glow(x,y+a*.10,a*.52,'#97fff5a0')}}
function kart(id,x,y,width,tilt=0,alpha=1,booster=false,shield=false,lift=0,flight=false){if(width<3||x<-width||x>W+width)return;let im=carImgs[id],height=width*(im.naturalWidth?im.naturalHeight/im.naturalWidth:.92);
 g.save();g.globalAlpha=alpha;g.translate(x,y);let shrink=Math.max(.46,1-lift/200);ellipse(0,-width*.017,width*.52*shrink,width*.115*shrink,'#030b1a65');g.translate(0,-lift);
 if(flight){drawBalloon(0,-height*.65,width*.82,clock,true)}
 if(booster||flight){glow(0,-width*.035,width*.65,flight?'#d5a5ff9c':'#83ffe4ac');for(let u of [-.155,.155]){let length=width*(.32+Math.sin(clock*49+u)*.06);poly([[u*width-width*.052,0],[u*width+width*.052,0],[u*width+width*.016,length],[u*width-width*.028,length*.72]],flight?'#ca94ffca':'#62ffebc4');poly([[u*width-width*.026,0],[u*width+width*.032,0],[u*width,length*.73]],'#effff3')}}
 g.translate(0,-height*.5);g.rotate(tilt);
 if(im.naturalWidth)g.drawImage(im,-width*.5,-height*.5,width,height);else{round(-width*.45,-height*.20,width*.9,height*.7,width*.14,R.cars[id].color);round(-width*.52,height*.35,width*.19,height*.23,4,'#1b2431');round(width*.33,height*.35,width*.19,height*.23,4,'#1b2431')}
 if(shield){let rr=Math.max(1,width*.023);glow(0,0,width*.62,'#ffe18b3b');g.strokeStyle='#ffd977c8';g.lineWidth=rr;g.beginPath();g.ellipse(0,0,width*.63,height*.62,0,0,Math.PI*2);g.stroke();g.fillStyle='#ffd66b1b';g.fill();g.strokeStyle='#fefbc14f';g.lineWidth=rr*.5;g.beginPath();g.ellipse(0,0,width*.67,height*.66,0,0,Math.PI*2);g.stroke()}g.restore()
}
function drawObjects(P,theme,zone,t){let s=state,p=s.p,items=[];for(let i=1;i<P.arr.length;i++){let it=P.arr[i],q=it.q;if(!it.visible||it.a.z<=0)continue;let {a,b}=it,x=R.lerp(a.x,b.x,.55),y=R.lerp(a.y,b.y,.55),w=R.lerp(a.w,b.w,.55);
 if(y>H+30||y<0||w<.8)continue;
 for(let obj of q.props)items.push({z:it.index*R.SEG+.55*R.SEG,it,draw:()=>prop(obj,x+obj.x*w,y,Math.min(H*1.9,w*.52*obj.size),theme,zone,t)});
 if(q.gate)items.push({z:it.index*R.SEG+.52*R.SEG,it,draw:()=>drawGate(x,y,w,t)});
 if(q.obstacle&&!p.destroyed.has(it.index))items.push({z:it.index*R.SEG+.56*R.SEG,it,draw:()=>drawObstacle(q.obstacle,x+R.obstacleX(q.obstacle,s.time)*w,y,w,zone,s.time)});
 if(q.crate&&!p.crateHits.has(it.index))items.push({z:it.index*R.SEG+.55*R.SEG,it,draw:()=>drawCrate(x+q.crate.x*w,y,w,t)});
 if(q.balloon&&!p.balloonHits.has(it.index))items.push({z:it.index*R.SEG+.54*R.SEG,it,draw:()=>drawBalloon(x+q.balloon.x*w,y-w*.09,w*.40,t)});
 if(q.ramp&&w>7)items.push({z:it.index*R.SEG+.86*R.SEG,it,draw:()=>{let px=x+q.ramp.x*w,py=y-w*.10;glow(px,py,w*.16,'#87eeff65');if(w>44){g.font='900 '+Math.min(18,Math.max(8,w*.055))+'px system-ui';g.textAlign='center';g.fillStyle='#ddffff';g.fillText(window.__T?__T('SALTO'):'SALTO',px,py-w*.025)}}});

 if(q.i===5){items.push({z:it.index*R.SEG+70,it,draw:()=>{let h=w*.30;for(let u of [-1.12,1.12])round(x+u*w-w*.035,y-h,w*.07,h,w*.012,'#d4eced');round(x-w*1.14,y-h,w*2.28,w*.10,w*.01,'#132f46');for(let j=0;j<12;j++)round(x-w*1.13+j*w*.187,y-h,w*.186,w*.042,0,j%2?'#e7fff5':'#253c51');if(w>70){g.font='950 '+Math.max(8,w*.061)+'px system-ui';g.textAlign='center';g.fillStyle='#ffdd75';g.fillText('BOLTZOO!',x,y-h+w*.088)}}})}
 }
 for(let a of s.ai){let d=p.dist+R.mod(a.dist-p.dist,s.track.length);if(d-p.dist>s.track.length-4*R.SEG)d-=s.track.length;let pos=posAt(P,d,a.x);if(!pos||pos.item.d<1||d>p.dist+R.SEG*125)continue;items.push({z:d,it:pos.item,draw:()=>kart(a.id,pos.x,pos.y,pos.w*.25,Math.sin(t*1.5+a.phase)*.025,1,a.boost>0,false,Math.min(H*.25,(a.alt||0)*pos.w/R.ROAD*H/W))})}
 // Player is inserted in depth order rather than drawn over all roadside objects.
 let pp=posAt(P,p.dist,p.x),sx=pp?.x??W*.5,sy=pp?.y??H*.79,pw=Math.min(W*.25,H*.34,pp?pp.w*.248:W*.19),dr=(input.right?1:0)-(input.left?1:0);sx=R.clamp(sx,-pw*.18,W+pw*.18);sy=R.clamp(sy,H*.60,H*.91);
 let lift=Math.min(H*.32,(p.alt||0)*(.91/R.PLAYERZ)*H*.5),trickAngle=p.trick?Math.PI*2*R.clamp(p.trickTime/.48,0,1):0,lean=dr*(p.drifting?.21:p.airborne?.12:.07)+Math.sin(t*38)*p.collision*.05;
 items.push({z:p.dist,it:null,draw:()=>kart(p.id,sx,sy+Math.sin(t*(p.speed>0?25:3))*Math.min(2.0,p.speed/1700),pw,lean+trickAngle,1,p.boost>0,p.shield>0,lift,p.flight>0)})
 items.sort((a,b)=>b.z-a.z);for(let item of items){g.save();if(item.it){g.beginPath();g.rect(0,0,W,Math.min(H,item.it.clip+1));g.clip()}item.draw();g.restore()}
 return {x:sx,y:sy-lift,groundY:sy,w:pw,lift}
}
// Screen-space effects are built from moving particles, luminous shockwaves and smoke.
// Capped emission keeps races smooth on small devices; reduced-motion disables shake.
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const smokeTex=document.createElement('canvas');smokeTex.width=smokeTex.height=64;const sg=smokeTex.getContext('2d'),sm=sg.createRadialGradient(32,32,1,32,32,31);sm.addColorStop(0,'#e1e9edb8');sm.addColorStop(.38,'#9bafbf80');sm.addColorStop(1,'#50627600');sg.fillStyle=sm;sg.fillRect(0,0,64,64);
function emit(x,y,n,type,col,power=1){let amount=lowMotion?Math.max(3,Math.floor(n*.5)):n;for(let i=0;i<amount;i++){let a=Math.random()*Math.PI*2,speed=(45+Math.random()*180)*power,r=3+Math.random()*7,life=type==='smoke'?.65+Math.random()*.6:type==='confetti'?1.0+Math.random()*.7:.32+Math.random()*.48;
 particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed*.72-35*power,life,max:life,size:type==='smoke'?r*2.7:r,color:col,type,rot:Math.random()*6.28,spin:(Math.random()-.5)*12,gravity:type==='smoke'?-8:type==='confetti'?110:150});
 }if(particles.length>390)particles.splice(0,particles.length-390)}
function ring(x,y,r,col,kind='energy'){blasts.push({x,y,r,col,kind,age:0,max:kind==='explosion'?.75:.60});if(blasts.length>12)blasts.shift()}
function triggerQueued(P,player){for(let q of fxQueue.splice(0)){let isBlast=q.type==='explode',pos=isBlast?posAt(P,q.dist,q.x):null,x=pos?.x??player.x,y=pos?pos.y-player.w*.20:player.y-player.w*.20;
 switch(q.type){
 case 'explode':emit(x,y,28,'spark','#ffe08c',1.8);emit(x,y,20,'shard','#55e8ea',1.4);emit(x,y,13,'smoke','#a3acbb',.50);emit(x,y,14,'spark','#ff8c56',1.45);ring(x,y,player.w*.13,'#ffb354','explosion');ring(x,y,player.w*.10,'#7cf7e9','energy');break;
 case 'jump':case 'ramp':emit(player.x,player.groundY,16,'smoke','#edf3e6',.72);emit(player.x,player.groundY,18,'spark','#a9fbff',1.18);ring(player.x,player.groundY,player.w*.16,'#9df4ff','land');break;
 case 'trick':emit(x,y,22,'spark','#e2c5ff',1.1);ring(x,y,player.w*.15,'#d7adff');break;
 case 'flight':emit(x,y,28,'spark','#ffd18a',1.2);emit(x,y,16,'confetti','#c8a9ff',.85);ring(x,y,player.w*.18,'#ffda83');break;
 case 'land':emit(player.x,player.groundY,22,'smoke','#f1ebe0',.72);emit(player.x,player.groundY,22,'spark',q.reward?'#ffde82':'#a2f5fc',1.25);ring(player.x,player.groundY,player.w*.22,q.reward?'#ffdb7b':'#9af0ff','land');break;
 case 'boost':emit(player.x,player.y,29,'spark','#7effdd',1.6);ring(player.x,player.y,player.w*.13,'#84ffe5','energy');break;
 case 'charge':emit(x,y,18,'spark','#81ffe2',.9);ring(x,y,player.w*.12,'#8affdf');break;
 case 'shield':emit(x,y,20,'shard','#ffe5a2',1);ring(x,y,player.w*.13,'#ffdd8a');break;
 case 'drift':emit(player.x,player.groundY,14,'spark','#ffcf75',.95);ring(player.x,player.groundY,player.w*.10,'#ffbf6b','land');break;
 case 'hazard':emit(x,y,17,'spark',q.obstacle==='gum'?'#ff9bdf':q.obstacle==='ice'?'#b8f5ff':'#d7ffff',.8);ring(x,y,player.w*.13,'#dff5ff');break;
 case 'hit':emit(x,y,18,'spark','#ffac67',1.16);emit(x,y,7,'smoke','#ddd3c1',.5);ring(x,y,player.w*.07,'#ffb776');break;
 case 'lap':case 'finish':for(let k=0;k<4;k++)emit(W*(.15+k*.23),H*.2,13,'confetti',['#7ffff1','#ffd875','#ff9ac4','#bda0ff'][k],.8);ring(player.x,player.groundY,player.w*.13,'#ffe196','land');break;
 }}}
function renderEffects(P,p,dt){let s=state,ps=s.p,col=R.cars[ps.id].color;triggerQueued(P,p);
 if(dt>0&&ps.speed>600){let drifting=ps.drifting&&!ps.airborne,off=Math.abs(ps.x)>1&&!ps.airborne,boost=ps.boost>0;
 if(drifting||off||boost||ps.flight>0){
 for(let side of [-1,1]){let x=p.x+side*p.w*.32,y=ps.airborne?p.y:p.groundY;
 if(Math.random()<dt*(drifting?35:off?23:boost?30:14)){let life=.38+Math.random()*.32;particles.push({x,y,vx:side*(20+Math.random()*45),vy:55+Math.random()*120,life,max:life,size:drifting?3.5:boost?4.5:4,color:boost?'#8effe4':ps.flight>0?'#d7baff':'#ffd993',type:boost||drifting?'spark':'smoke',rot:0,spin:0,gravity:70})}
 if((drifting||off)&&Math.random()<dt*22){let life=.65+Math.random()*.35;particles.push({x,y,vx:side*24,vy:35+Math.random()*55,life,max:life,size:7+Math.random()*8,color:'#d4dde2',type:'smoke',rot:0,spin:0,gravity:8})}
 }}
 }
 if(particles.length>390)particles.splice(0,particles.length-390);
 // Expanding rings are drawn before sparks, giving explosions depth.
 blasts=blasts.filter(b=>b.age<b.max);for(let b of blasts){b.age+=dt;let f=R.clamp(b.age/b.max,0,1),rad=b.r*(1+5*f),alpha=(1-f)**1.35;g.save();g.globalAlpha=alpha;g.globalCompositeOperation='screen';
 if(b.kind==='explosion'){let core=g.createRadialGradient(b.x,b.y,rad*.05,b.x,b.y,Math.max(1,rad));core.addColorStop(0,'#fff5cd');core.addColorStop(.22,'#ffdc8d9c');core.addColorStop(.50,'#f578326e');core.addColorStop(1,'#f5783200');ellipse(b.x,b.y,rad,rad*.8,core)}
 g.strokeStyle=b.col;g.lineWidth=Math.max(1,3.8*(1-f));g.beginPath();g.ellipse(b.x,b.y,rad,b.kind==='land'?rad*.28:rad*.73,0,0,Math.PI*2);g.stroke();g.globalAlpha=alpha*.38;g.lineWidth=1.5;g.beginPath();g.ellipse(b.x,b.y,rad*.73,b.kind==='land'?rad*.20:rad*.58,0,0,Math.PI*2);g.stroke();g.restore()}
 particles=particles.filter(a=>a.life>0);for(let a of particles){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=(a.gravity||0)*dt;a.rot+=a.spin*dt;let f=R.clamp(a.life/a.max,0,1);g.save();g.globalAlpha=Math.min(1,f*1.35);
 if(a.type==='smoke'){let sz=a.size*(1+(1-f)*1.25);g.globalAlpha=f*.63;g.drawImage(smokeTex,a.x-sz,a.y-sz,sz*2,sz*2)}
 else if(a.type==='shard'||a.type==='confetti'){g.translate(a.x,a.y);g.rotate(a.rot);poly([[-a.size,0],[0,-a.size*.62],[a.size*.8,0],[0,a.size*.55]],a.color);line(-a.size,0,0,-a.size*.62,'#fff8dfad',1)}
 else{g.globalCompositeOperation='screen';line(a.x-a.vx*.028,a.y-a.vy*.028,a.x,a.y,a.color,Math.max(1,a.size*.44*f));ellipse(a.x,a.y,Math.max(1,a.size*.46*f),Math.max(1,a.size*.28*f),'#fffce7')}
 g.restore();}
 if(ps.boost>0||ps.flight>0){g.save();let f0=ps.flight>0?.30:.47;g.globalAlpha=f0;for(let i=0;i<(lowMotion?12:30);i++){let f=R.mod(i*.089+clock*2.6,1),ang=(i*2.399),xx=W*.5+Math.cos(ang)*(W*.19+f*W*.55),yy=H*.405+Math.sin(ang)*(H*.15+f*H*.52);line(xx,yy,xx+Math.cos(ang)*(16+f*61),yy+Math.sin(ang)*(16+f*61),ps.flight>0?'#d9b8ff':'#afffe9',Math.max(1,1.8*(1-f*.4)))}g.restore();let vig=g.createRadialGradient(W/2,H*.49,H*.16,W/2,H*.49,W*.64);vig.addColorStop(0,'#160d4100');vig.addColorStop(.6,'#160d4100');vig.addColorStop(1,ps.flight>0?'#a56bff25':'#24ffc02a');g.fillStyle=vig;g.fillRect(0,0,W,H)}
}
function atmosphere(zone,t){if(zone<3)return;let kind=zone===3?'snow':zone===5?'ember':zone===8?'bubble':zone===9?'star':zone===7?'mist':zone===4?'pollen':'spark',n=lowMotion?10:28;
 g.save();for(let i=0;i<n;i++){let f=R.mod(i*.137+t*(kind==='snow'?.055:kind==='bubble'?-.095:kind==='ember'?-.065:.025),1),x=R.mod(i*.381+t*(kind==='mist'?.025:.009)+Math.sin(i+t*.45)*.033,1)*W,y=f*H,sz=1+i%3;g.globalAlpha=(.28+.28*Math.sin(i+t*2))*Math.min(1,f*3);if(kind==='bubble'){g.strokeStyle='#d5feff';g.lineWidth=1;g.beginPath();g.arc(x,y,sz*1.9,0,Math.PI*2);g.stroke()}else if(kind==='ember')glow(x,y,sz*2.5,'#ffb063cc');else ellipse(x,y,sz,kind==='snow'?sz:sz*.75,kind==='pollen'?'#ffdd8e':kind==='spark'?'#fff5b4':'#e7fcff')};g.restore();
}
function draw(dt){let s=state,T=s.track,p=s.p,zone=T.cfg.zone,theme=colors[zone];g.setTransform(C.width/W,0,0,C.height/H,0,0);
 cameraPan+=R.sample(T,p.dist).curve*p.speed*dt*.05;landscape(theme,zone,clock);g.save();if(!lowMotion&&sfxShake>.08)g.translate(Math.sin(clock*80)*sfxShake,Math.cos(clock*89)*sfxShake*.4);let P=projections(s);road(P,theme,zone);let player=drawObjects(P,theme,zone,clock);renderEffects(P,player,dt);g.restore();atmosphere(zone,clock);sfxShake*=Math.exp(-dt*12)}
function frame(ms){requestAnimationFrame(frame);let dt=Math.min(.05,(ms-last)/1000||0);last=ms;clock+=dt;
 if(mode==='race'&&state){if(!paused&&!state.finished){acc+=dt;while(acc>=R.DT){let was=state.countdown;R.step(state,input,R.DT);if(was>0&&state.countdown===0){showGo=.7;tone(880,.3,.085)}input.boostPress=false;input.jumpPress=false;acc-=R.DT}
 let ct=Math.ceil(state.countdown-.35);if(ct!==prevCountdown&&ct>0&&ct<4){tone(440,.13,.06);prevCountdown=ct}
 events();showGo=Math.max(0,showGo-dt);if(state.finished){let result=state;setTimeout(()=>{if(state===result&&mode==='race')finish()},700)}}draw(paused?0:dt);if(clock-timing>.08){hud();timing=clock}}
 if(++frameCount%4===0)audioFrame()
}
renderGarage();requestAnimationFrame(frame)
})();
