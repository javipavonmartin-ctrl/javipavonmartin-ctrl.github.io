'use strict';
// BROBOX original score — all notes and arrangements written for this game.
// Notes are MIDI pitches; '.' denotes a rest. Each bar has eight eighth-note positions.
const BroAudio=(()=>{
const tracks=[
 {title:'Despertar entre nubes',style:'Aventura acústica',bpm:108,voice:'pluck',bass:'wood',kit:'brush',chords:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,69],[60,64,67,72],[57,60,64,71],[53,57,60,67],[55,59,62,65]],mel:['76 . 79 81 79 . 76 74','72 . 76 . 74 72 69 .','72 74 76 . 81 79 76 .','74 . 71 74 79 . 77 74','79 . 84 83 79 . 76 79','81 79 76 . 72 . 76 74','77 . 81 79 76 74 72 .','74 76 79 . 77 74 71 .'],arp:[0,2,1,3,2,1,3,2]},
 {title:'Arena y sol',style:'Percusión y cuerdas',bpm:116,voice:'reed',bass:'wood',kit:'hand',chords:[[62,65,69,72],[58,62,65,69],[55,58,62,65],[57,61,64,67],[62,65,69,74],[58,62,65,69],[55,58,62,67],[57,61,64,70]],mel:['74 76 77 . 81 79 77 76','74 . 77 81 82 . 81 77','79 . 77 74 70 74 77 .','73 76 79 . 76 73 70 .','74 77 81 86 84 81 77 .','82 81 77 74 77 . 81 .','79 77 74 70 74 77 79 .','76 73 70 73 76 . 73 72'],arp:[0,1,2,1,3,2,1,2]},
 {title:'Ecos de cristal',style:'Ambient y celesta',bpm:84,voice:'glass',bass:'soft',kit:'air',chords:[[59,62,66,73],[55,59,62,66],[62,66,69,73],[57,61,64,69],[59,62,66,71],[55,59,62,69],[64,67,71,74],[57,61,64,67]],mel:['78 . . 81 . 85 . .','83 . 81 . 78 . 74 .','81 . . 78 . 73 . .','76 . 73 . 69 . . .','78 . 81 . 86 . 85 .','83 . . 78 . 74 76 .','79 . . 83 . 86 . .','85 . 81 . 76 . . .'],arp:[0,2,3,1,2,3,1,2]},
 {title:'Corazón de la Forja',style:'Épica rítmica',bpm:134,voice:'brass',bass:'drive',kit:'forge',chords:[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,56,59,62],[57,60,64,69],[53,57,60,65],[50,53,57,62],[52,56,59,62]],mel:['69 . 72 76 77 76 72 .','69 72 77 . 76 72 69 .','74 . 77 81 79 77 74 .','71 76 80 . 83 80 76 .','81 . 84 88 86 84 81 .','77 81 84 . 81 77 76 .','74 . 77 81 84 81 77 .','80 76 74 71 68 . 71 76'],arp:[0,0,2,1,0,2,3,2]},
 {title:'Frecuencia Prisma',style:'Electrónica melódica',bpm:126,voice:'synth',bass:'drive',kit:'electro',chords:[[61,64,68,71],[57,61,64,68],[64,68,71,75],[59,63,66,69],[61,64,68,73],[57,61,64,69],[66,69,73,76],[59,63,66,71]],mel:['. 80 83 . 85 83 80 .','. 81 85 88 . 85 81 .','. 83 80 . 76 80 83 .','78 81 83 . 86 . 81 78','85 . 88 92 . 88 85 83','81 . 85 88 . 85 81 76','78 81 85 . 88 85 81 .','83 . 86 83 81 78 75 .'],arp:[0,2,1,3,0,2,3,1]},
 {title:'Salto de caramelo',style:'Pop saltarín',bpm:128,voice:'pluck',bass:'drive',kit:'electro',chords:[[60,64,67,72],[65,69,72,77],[57,60,64,69],[67,71,74,79],[60,64,67,72],[65,69,72,77],[62,65,69,74],[67,71,74,77]],mel:['72 76 79 . 76 79 84 .','81 . 77 81 84 . 81 77','76 . 72 76 81 79 76 .','74 79 83 . 86 83 79 .','84 . 79 84 88 . 84 79','81 84 89 . 84 81 77 .','77 . 81 77 74 77 81 .','79 . 83 86 . 83 79 76'],arp:[0,2,1,3,0,2,3,2]},
 {title:'Marcha de las nubes',style:'Fanfarria heroica',bpm:118,voice:'brass',bass:'wood',kit:'finale',chords:[[62,66,69,74],[59,62,66,71],[55,59,62,67],[57,61,64,69],[62,66,69,74],[64,67,71,76],[55,59,62,67],[57,61,64,69]],mel:['74 . 78 81 . 78 74 .','78 . 83 . 81 78 74 .','79 . 74 79 83 . 81 79','76 . 81 . 85 . 81 .','86 . 81 86 90 . 86 .','83 . 79 83 88 . 86 83','79 81 83 . 86 83 79 .','81 . 85 88 . 85 81 76'],arp:[0,1,2,3,2,1,3,2]},
 {title:'La última constelación',style:'Orquestal y celeste',bpm:96,voice:'strings',bass:'soft',kit:'finale',chords:[[65,69,72,76],[62,65,69,72],[58,62,65,69],[60,64,67,74],[65,69,72,77],[62,65,69,74],[58,62,65,72],[60,64,67,70]],mel:['77 . 81 . 84 86 84 .','81 . 77 81 86 . 84 .','82 . 81 77 74 . 77 .','79 . 76 79 84 . 86 .','89 . . 88 84 81 84 .','86 . 84 81 77 . 81 .','82 . 86 89 86 84 82 .','84 . 79 76 72 . 76 .'],arp:[0,2,1,3,2,3,1,2]}
];
tracks.forEach(s=>s.mel=s.mel.map(b=>b.split(' ').map(n=>n==='.'?null:+n)));
const freq=n=>440*Math.pow(2,(n-69)/12);
const voice={
 pluck:{wave:'triangle',cut:3400,a:.009,partial:2,extra:.16},reed:{wave:'triangle',cut:2100,a:.035,partial:3,extra:.13},
 glass:{wave:'sine',cut:5400,a:.014,partial:2.998,extra:.20},brass:{wave:'sawtooth',cut:1400,a:.055,partial:2,extra:.07},
 synth:{wave:'sawtooth',cut:2200,a:.013,partial:2,extra:.14},strings:{wave:'triangle',cut:2100,a:.095,partial:2,extra:.15}
};
let ctx,master,musicBus,fxBus,noise,timer,selected=0,step=0,next=0,enabled=false;
function boot(){
 if(ctx)return true;
 const root=typeof window!=='undefined'?window:null,AC=root&&(root.AudioContext||root.webkitAudioContext);
 if(!AC)return false;
 try{
 ctx=new AC();master=ctx.createGain();master.gain.value=1.0;
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=18;comp.ratio.value=3.5;master.connect(comp);comp.connect(ctx.destination);
 fxBus=ctx.createGain();fxBus.gain.value=.55;fxBus.connect(master);
 noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.65),ctx.sampleRate);let arr=noise.getChannelData(0),seed=71;for(let i=0;i<arr.length;i++){seed=(seed*1664525+1013904223)>>>0;arr[i]=seed/2147483648-1}
 return true;
 }catch{return false}
}
function tone(hz,when,dur,amp,wave='sine',bus=fxBus,opts={}){
 if(!ctx||!bus)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),a=Math.min(dur*.43,opts.a??.012),end=when+dur;
 o.type=wave;o.frequency.setValueAtTime(Math.max(20,hz),when);
 if(opts.slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,opts.slide),end);
 g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),when+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,amp*.36),Math.min(end-.006,when+a+dur*.36));g.gain.exponentialRampToValueAtTime(.0001,end);
 o.connect(g);if(opts.cut){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=opts.cut;f.Q.value=.55;g.connect(f);f.connect(bus)}else g.connect(bus);o.start(when);o.stop(end+.015);
}
function hiss(when,dur,amp,cut,type='highpass',bus=fxBus){
 if(!ctx||!noise||!bus)return;const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noise;f.type=type;f.frequency.value=cut;f.Q.value=.65;g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(amp,when+.007);g.gain.exponentialRampToValueAtTime(.0001,when+dur);s.connect(f);f.connect(g);g.connect(bus);s.start(when,0,Math.min(.64,dur));s.stop(when+dur+.01);
}
function lead(n,when,dur,amp,kind,bus){const v=voice[kind],f=freq(n);tone(f,when,dur,amp,v.wave,bus,v);tone(f*v.partial,when,dur*.64,amp*v.extra,'sine',bus,{a:.012});if(kind==='glass'||kind==='strings')tone(f,when+.16,dur*.75,amp*.19,'sine',bus,{a:.03})}
function percussion(s,i,w,v,bus){
 let k=s.kit;
 if(k==='air'){if(i===0||i===4)tone(68,w,.32,.045,'sine',bus,{slide:38});if(i===6)hiss(w,.18,.018,5200,'highpass',bus);return}
 let strong=k==='electro'?[0,2,4,6].includes(i):k==='hand'?[0,3,6].includes(i):i===0||i===4||k==='forge'&&i===5;
 if(strong)tone(k==='hand'?120:95,w,.18,k==='brush'?.052:.12,'sine',bus,{slide:k==='hand'?63:39});
 if(i===2||i===6){hiss(w,k==='forge'?.16:.11,k==='brush'?.019:.045,k==='hand'?900:1700,k==='hand'?'bandpass':'highpass',bus);if(k!=='brush')tone(165,w,.08,.026,'triangle',bus,{slide:90})}
 if(i%2===1||k==='electro')hiss(w,.05,k==='brush'?.011:.019,6500,'highpass',bus);
 if(k==='finale'&&i===0)tone(88,w,.4,.042,'triangle',bus,{slide:52});
}
function arrangement(s,j){
 const bar=Math.floor(j/8)%8,i=j%8,c=s.chords[bar],sub=60/s.bpm/2,mel=s.mel[bar][i];return {bar,i,c,sub,mel};
}
function sequence(s,j,w,bus){
 let {bar,i,c,sub,mel}=arrangement(s,j),dur=sub*(s.voice==='glass'||s.voice==='strings'?1.65:1.04);
 // Resolve sustained tones into the next harmonic phrase, not a short repeating scale.
 if(mel!==null)lead(mel,w,dur,.11,s.voice,bus);
 if(i===0){for(let n of c.slice(0,3))tone(freq(n),w,sub*7.7,.021,'triangle',bus,{a:.18,cut:1050});}
 let bassPlay=s.bass==='drive'?i%2===0:i===0||i===4||s.bass==='wood'&&i===6;
 if(bassPlay){let n=c[i===4||i===6?2:0]-24;tone(freq(n),w,sub*(s.bass==='soft'?3.65:1.48),s.bass==='drive'?.083:.063,s.bass==='drive'?'triangle':'sine',bus,{cut:730,a:.018})}
 if(s.voice!=='strings'||i%2===0){let a=c[s.arp[i]]+12;tone(freq(a),w,sub*(s.voice==='glass'?1.7:.76),s.voice==='glass'?.034:.024,s.voice==='reed'?'triangle':'sine',bus,{a:.007});}
 percussion(s,i,w,sub,bus);
 // A second melodic phrase enters halfway through the loop.
 if(bar>=4&&i%4===0)tone(freq(c[(i/4+1)%3]+12),w,sub*3.4,.022,'triangle',bus,{a:.085,cut:2200});
}
function newBus(){
 if(musicBus){let old=musicBus;old.gain.cancelScheduledValues(ctx.currentTime);old.gain.setTargetAtTime(.0001,ctx.currentTime,.075);setTimeout(()=>{try{old.disconnect()}catch{}},900)}
 musicBus=ctx.createGain();musicBus.gain.value=.0001;musicBus.gain.setTargetAtTime(1.0,ctx.currentTime,.10);musicBus.connect(master);step=0;next=ctx.currentTime+.055;
}
function schedule(){
 if(!enabled||!ctx||ctx.state!=='running')return;
 if(next<ctx.currentTime-.05)next=ctx.currentTime+.04;
 const s=tracks[selected];while(next<ctx.currentTime+.17){sequence(s,step++,next,musicBus);next+=60/s.bpm/2}
}
function enable(value){
 enabled=!!value;
 if(!enabled){if(timer)clearInterval(timer);timer=null;if(master&&ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.0001,ctx.currentTime,.035)}return false}
 if(!boot()){enabled=false;return false}
 ctx.resume().catch(()=>{});master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(1.0,ctx.currentTime,.045);
 if(!timer){newBus();schedule();timer=setInterval(schedule,55)}return true;
}
function setWorld(index){selected=index;if(enabled&&ctx)newBus()}
function effect(kind,hero=0){
 if(!enabled||!ctx)return;let w=ctx.currentTime+.005,notes=(a,d=.14,amp=.11,space=.055,wave='sine')=>a.forEach((v,i)=>tone(freq(v),w+i*space,d,amp,wave));
 switch(kind){
 case 'crystal':notes([80,84,87,92],.29,.10,.043,'triangle');hiss(w,.10,.035,5500);break;
 case 'bridge':notes([48,55,60,64,67,72],.36,.10,.075,'triangle');tone(78,w,.3,.11,'sine',fxBus,{slide:38});break;
 case 'tile':tone(freq(67+hero%12),w,.12,.04,'triangle');break;
 case 'relay':notes([72,76,79,84],.42,.10,.065,'sine');tone(110,w,.34,.09,'triangle');break;
 case 'pulse':tone(hero?130:220,w,.34,.17,'triangle',fxBus,{slide:43});hiss(w,.30,.12,1050,'lowpass');tone(620,w,.16,.08,'sine',fxBus,{slide:140});break;
 case 'smash':hiss(w,.46,.17,1600,'lowpass');tone(145,w,.36,.19,'sine',fxBus,{slide:28});notes([75,81,86],.22,.07,.035,'triangle');break;
 case 'impact':hiss(w,.20,.12,1100,'bandpass');tone(180,w,.28,.14,'triangle',fxBus,{slide:48});break;
 case 'jump':tone(hero?190:280,w,.20,.085,'triangle',fxBus,{slide:hero?460:750});break;
 case 'land':hiss(w,.07,.04,850,'lowpass');break;
 case 'swap':notes(hero?[67,72]:[72,79],.18,.075,.05,'triangle');break;
 case 'start':notes([60,67,72],.28,.085,.075,'triangle');break;
 case 'victory':notes([72,76,79,84,83,84,88,91],.48,.10,.12,'triangle');for(let n of [60,64,67,72])tone(freq(n),w+.85,.95,.055,'sine',fxBus,{a:.085});break;
 }
}
return {tracks,arrangement,enable,setWorld,effect,get active(){return enabled},get world(){return selected}};
})();
if(typeof module!=='undefined')module.exports=BroAudio;

// iPhone: Web Audio is muted by the silent switch unless an HTML media element is playing.
// A looping silent <audio> started on the first touch moves audio to the "playback" category.
(function(){ if(typeof document==='undefined') return; let done=false;
  function wav(){ const n=4410, b=new ArrayBuffer(44+n*2), v=new DataView(b); const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,44100,true);v.setUint32(28,88200,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    return URL.createObjectURL(new Blob([b],{type:'audio/wav'})); }
  window.__unlock=function(){ if(done) return; done=true; try{ const a=document.createElement('audio'); a.src=wav(); a.loop=true; a.setAttribute('playsinline',''); a.volume=0.01; a.play().catch(()=>{}); window.__silentAudio=a; }catch(e){}
    try{ if(BroAudio.active) BroAudio.enable(true); }catch(e){} };
  addEventListener('pointerdown', window.__unlock, {capture:true}); addEventListener('touchend', window.__unlock, {capture:true});
})();
