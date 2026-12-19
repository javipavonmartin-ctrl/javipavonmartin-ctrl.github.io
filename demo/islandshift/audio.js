'use strict';
// BROBOX original score — all notes and arrangements written for this game.
// Notes are MIDI pitches; '.' denotes a rest. Each bar has eight eighth-note positions.
const BroAudio=(()=>{
const tracks=[
 {"title": "Brincos en la pradera", "style": "Pop saltarín", "bpm": 128, "voice": "pluck", "chords": [[60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77]], "mel": ["72 . 76 79 . 76 81 79", "79 . 77 76 74 . 72 .", "72 . 76 79 . 76 81 84", "83 . 81 79 77 76 74 .", "84 . 84 83 84 . 79 .", "86 . 84 83 81 . 79 .", "84 . 84 83 84 86 88 .", "86 84 83 81 83 . 84 ."]},
 {"title": "Olas y cocos", "style": "Tropical", "bpm": 118, "voice": "chip", "chords": [[62, 66, 69, 74], [71, 74, 78, 83], [67, 71, 74, 79], [69, 73, 76, 81], [62, 66, 69, 74], [71, 74, 78, 83], [67, 71, 74, 79], [69, 73, 76, 81], [62, 66, 69, 74], [71, 74, 78, 83], [67, 71, 74, 79], [69, 73, 76, 81], [62, 66, 69, 74], [71, 74, 78, 83], [67, 71, 74, 79], [69, 73, 76, 81]], "mel": ["81 . 81 83 . 81 78 .", "76 . 78 . 81 . 78 .", "81 . 81 83 . 86 85 83", "81 . 78 76 78 . . .", "86 . 85 86 . 83 81 .", "83 . 81 83 . 78 76 .", "86 . 85 86 . 88 90 88", "86 85 83 81 83 . 86 ."]},
 {"title": "Bosque saltarín", "style": "Folk animado", "bpm": 132, "voice": "reed", "chords": [[57, 60, 64, 69], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [57, 60, 64, 69], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [57, 60, 64, 69], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [57, 60, 64, 69], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79]], "mel": ["69 72 76 . 72 76 81 .", "79 . 77 76 . 74 72 .", "69 72 76 . 72 76 81 84", "83 . 81 79 76 . . .", "84 . 83 81 84 . 81 .", "81 . 79 77 76 . 72 .", "84 . 83 81 84 86 88 .", "86 84 83 81 83 . 81 ."]},
 {"title": "Patinando en la nieve", "style": "Vals helado", "bpm": 124, "voice": "glass", "chords": [[64, 68, 71, 76], [69, 73, 76, 81], [73, 76, 80, 85], [71, 75, 78, 83], [64, 68, 71, 76], [69, 73, 76, 81], [73, 76, 80, 85], [71, 75, 78, 83], [64, 68, 71, 76], [69, 73, 76, 81], [73, 76, 80, 85], [71, 75, 78, 83], [64, 68, 71, 76], [69, 73, 76, 81], [73, 76, 80, 85], [71, 75, 78, 83]], "mel": ["80 . 83 . 87 . 88 .", "85 . 83 . 81 . 80 .", "80 . 83 . 87 . 90 .", "88 . 87 . 83 . . .", "92 . 90 88 92 . 95 .", "93 . 92 90 88 . 85 .", "92 . 90 88 92 . 97 95", "93 92 90 88 87 . 88 ."]},
 {"title": "Fiesta de caramelo", "style": "Electro pop", "bpm": 136, "voice": "synth", "chords": [[69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79], [69, 72, 76, 81], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79]], "mel": ["81 . 84 81 . 84 88 .", "77 . 81 77 . 81 84 .", "79 . 84 79 . 84 88 .", "86 . 84 83 79 . . .", "88 88 . 88 86 . 84 .", "89 89 . 89 88 . 84 .", "88 88 . 88 91 . 93 .", "91 . 89 88 86 . 84 ."]},
 {"title": "Dunas del desierto", "style": "Aventura árabe", "bpm": 122, "voice": "reed", "chords": [[62, 65, 69, 74], [72, 76, 79, 84], [70, 74, 77, 82], [69, 73, 76, 81], [62, 65, 69, 74], [72, 76, 79, 84], [70, 74, 77, 82], [69, 73, 76, 81], [62, 65, 69, 74], [72, 76, 79, 84], [70, 74, 77, 82], [69, 73, 76, 81], [62, 65, 69, 74], [72, 76, 79, 84], [70, 74, 77, 82], [69, 73, 76, 81]], "mel": ["74 75 78 . 79 78 75 .", "74 . 75 78 81 . 79 78", "74 75 78 . 79 81 82 .", "81 . 79 78 75 . 74 .", "86 . 87 86 . 82 81 .", "82 . 81 79 78 . 75 .", "86 . 87 90 . 87 86 .", "82 81 79 78 79 . 81 ."]},
 {"title": "Volcán en marcha", "style": "Rock épico", "bpm": 140, "voice": "brass", "chords": [[57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79], [64, 68, 71, 76], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79], [64, 68, 71, 76], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79], [64, 68, 71, 76], [57, 60, 64, 69], [65, 69, 72, 77], [67, 71, 74, 79], [64, 68, 71, 76]], "mel": ["69 . 69 72 . 74 76 .", "77 . 76 74 . 72 71 .", "69 . 69 72 . 74 76 79", "81 . 79 76 . . . .", "81 . 81 84 81 . 79 .", "77 . 77 81 77 . 76 .", "81 . 81 84 86 . 88 .", "84 . 83 81 79 . 76 ."]},
 {"title": "Cielo de campeones", "style": "Fanfarria pop", "bpm": 126, "voice": "synth", "chords": [[62, 66, 69, 74], [69, 73, 76, 81], [71, 74, 78, 83], [67, 71, 74, 79], [62, 66, 69, 74], [69, 73, 76, 81], [71, 74, 78, 83], [67, 71, 74, 79], [62, 66, 69, 74], [69, 73, 76, 81], [71, 74, 78, 83], [67, 71, 74, 79], [62, 66, 69, 74], [69, 73, 76, 81], [71, 74, 78, 83], [67, 71, 74, 79]], "mel": ["81 . 86 . 85 86 88 .", "86 . 81 . 78 . 81 .", "81 . 86 . 85 86 90 .", "88 . 86 85 83 . . .", "90 . 88 90 93 . 90 .", "88 . 86 88 90 . 86 .", "90 . 88 90 93 . 95 .", "93 91 90 88 86 . 86 ."]}
];
tracks.forEach(s=>s.mel=s.mel.map(b=>b.split(' ').map(n=>n==='.'?null:+n)));
// ---- per-game composer: each game gets its own original soundtrack from its seed ----
(function(){const SEED=typeof window!=='undefined'&&window.BROBOX_MUSIC_SEED;if(!SEED)return;
 let x=(SEED*2654435761)>>>0||7;const r=()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296},pick=a=>a[Math.floor(r()*a.length)];
 const MODES=[[0,2,4,5,7,9,11],[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,3,5,7,9,10],[0,2,4,5,7,9,10]];
 const PROGS=[[0,4,5,3],[0,5,3,4],[5,3,0,4],[0,3,4,4],[0,2,3,4],[3,4,2,5],[0,3,0,4],[5,4,3,4],[0,4,3,4],[3,0,4,5]];
 const RHY=['x.xx.x.x','x.x.xx..','xx.x.xx.','x..x..x.','x.xxx.x.','x.x.x.xx','xx.xx.x.','x...x.xx'];
 const VOICES=['pluck','chip','reed','glass','synth','brass','strings'];
 const NAMES=['Melodía','Aventura','Paseo','Fiesta','Brisa','Ritmo','Sueño','Carrera'];
 const out=[];
 for(let t=0;t<8;t++){
  const mode=pick(MODES),root=55+Math.floor(r()*12),bpm=100+Math.floor(r()*42),voice=pick(VOICES),groove=Math.floor(r()*4),bass=Math.floor(r()*3);
  const pv=pick(PROGS),pc=pick(PROGS);
  const sc=d=>{const o=Math.floor(d/7),k=((d%7)+7)%7;return root+mode[k]+12*o};
  const chord=d=>[sc(d)-12,sc(d+2)-12,sc(d+4)-12,sc(d)];
  const mkMotif=(dense)=>{const rh=pick(RHY);const m=[];let off=pick([0,2,4]);for(let i=0;i<8;i++){if(rh[i]==='x'||(dense&&r()<.25)){m.push(off);off+=pick([-2,-1,1,1,2,0,-1,3]);off=Math.max(-2,Math.min(7,off))}else m.push(null)}return m};
  const A=mkMotif(false),B=mkMotif(false),C=mkMotif(true),D=mkMotif(true);
  const vary=(m)=>m.map(v=>v===null?null:v+(r()<.3?pick([-1,1]):0));
  const bars=[A,vary(A),A,B,C,vary(C),C,D],degs=[...pv,...pc];
  const hi=[7,7,7,7,9,9,9,9];
  const mel=bars.map((m,b)=>m.map((v,i)=>{if(v===null)return null;if(b%4===3&&i>=5)return i===5?sc(degs[b]+hi[b]):null;return sc(degs[b]+v+hi[b])}));
  out.push({title:pick(NAMES)+' '+(t+1),style:'original',bpm,voice,groove,bass,chords:degs.map(chord),mel});
 }
 tracks.length=0;out.forEach(o=>tracks.push(o));
})();

const freq=n=>440*Math.pow(2,(n-69)/12);
const voice={
 pluck:{wave:'triangle',cut:3400,a:.009,partial:2,extra:.16},reed:{wave:'triangle',cut:2100,a:.035,partial:3,extra:.13},
 glass:{wave:'sine',cut:5400,a:.014,partial:2.998,extra:.20},chip:{wave:'square',cut:2600,a:.008,partial:2,extra:.10},brass:{wave:'sawtooth',cut:1400,a:.055,partial:2,extra:.07},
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
function percussion(s,i,w,ch,bus){
 const g=s.groove||0,sub=60/s.bpm/2;
 if(g===0){if(i%2===0)tone(110,w,.2,.17,'sine',bus,{slide:42,a:.004});if(i===2||i===6){hiss(w,.13,ch?.07:.05,1500,'bandpass',bus);tone(190,w,.07,.03,'triangle',bus,{slide:120})}if(i%2===1)hiss(w,.05,.032,7000,'highpass',bus)}
 else if(g===1){if(i===0||i===5)tone(105,w,.24,.18,'sine',bus,{slide:40,a:.004});if(i===4){hiss(w,.18,ch?.08:.06,1300,'bandpass',bus);tone(200,w,.08,.035,'triangle',bus,{slide:110})}hiss(w,.04,.024,7500,'highpass',bus)}
 else if(g===2){if(i===0||i===4)tone(100,w,.2,.18,'sine',bus,{slide:40,a:.004});if(i===3||i===6)hiss(w,.1,ch?.07:.05,1700,'bandpass',bus);if(i%2===1)hiss(w,.04,.028,8000,'highpass',bus)}
 else {if(i===0||i===3||i===6)tone(115,w,.18,.15,'sine',bus,{slide:45,a:.004});if(i===2||i===6)hiss(w,.12,.06,1600,'bandpass',bus);hiss(w+(i%2?sub*.25:0),.04,.03,6500,'highpass',bus)}
 if(ch&&i%2===0)hiss(w+sub/2,.035,.018,8000,'highpass',bus);
}
function sequence(s,j,w,bus){
 const sub=60/s.bpm/2,nb=s.mel.length,bar=Math.floor(j/8)%nb,i=j%8,c=s.chords[bar%s.chords.length],mel=s.mel[bar][i],ch=bar>=nb/2;
 const nextOn=i<7?s.mel[bar][i+1]:null,dur=sub*(nextOn===null&&i<7?1.9:1.0);
 if(mel!==null){lead(mel,w,dur,ch?.12:.1,s.voice,bus);if(ch)tone(freq(mel+12),w,dur*.9,.035,'square',bus,{a:.006,cut:3800});}
 // pumping chord stabs on offbeats
 if(i%2===1)for(let n of c.slice(0,3))tone(freq(n),w,sub*.8,ch?.022:.016,'sawtooth',bus,{a:.01,cut:1600});
 // octave bass on eighths
 {const bm=s.bass||0;if(bm===0)tone(freq(c[0]-24+(i%2?12:0)),w,sub*.9,.08,'triangle',bus,{cut:900,a:.006});else if(bm===1){if(i%2===0)tone(freq((i%4?c[2]:c[0])-24),w,sub*1.6,.09,'triangle',bus,{cut:800,a:.006})}else if(i===0||i===3||i===6)tone(freq(c[0]-24),w,sub*1.3,.1,'sine',bus,{cut:700,a:.01})}
 // sparkle arpeggio in the chorus
 if(ch)tone(freq(c[[0,1,2,3,2,1,2,3][i]]+12),w,sub*.6,.02,'sine',bus,{a:.004});
 percussion(s,i,w,ch,bus);
 // crash at the start of each half
 if(i===0&&(bar===0||bar===nb/2))hiss(w,1.2,.05,5000,'highpass',bus);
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
return {tracks,enable,setWorld,effect,get active(){return enabled},get world(){return selected}};
})();
if(typeof window!=='undefined')window.BroAudio=BroAudio;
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
