'use strict';
const LumiAudio=(()=>{
let ctx=null,master=null,timer=null,muted=false,sea=0,step=0,enabled=false;
const melody=[74,78,81,83,81,78,76,74,69,74,78,81,79,76,74,71,74,78,81,83,86,83,81,78,76,79,83,81,78,76,74,74];
const bass=[50,50,45,45,47,47,43,43],roots=[0,-2,-5,-3,2],tempos=[260,244,286,226,250];
function tone(n,d=.3,v=.05,type='sine',delay=0,glide=0){if(!ctx||muted)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;let f=440*2**((n-69)/12);o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(f*2**(glide/12),t+d*.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.035,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03)}
function pulse(){if(!enabled||muted||document.hidden)return;let s=step%32,root=roots[sea];tone(melody[s]+root,sea===2?.62:.35,.032,sea===1?'triangle':'sine');if(s%2===0)tone(melody[s]+root-12,.3,.012,'triangle',.04);if(s%4===0){let b=bass[Math.floor(s/4)]+root;tone(b,.95,.03,'sine');tone(b+7,.55,.013,'triangle',.08)}if(sea===3&&s%2===1)tone(88,.045,.009,'square');if(sea===4&&s%8===0)tone(melody[s]+root-24,1.3,.018,'sine');step++}
function start(){if(muted)return;try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.78;master.connect(ctx.destination)}ctx.resume();enabled=true;if(!timer)timer=setInterval(pulse,tempos[sea])}catch(e){}}
function world(n){sea=n;step=0;if(timer){clearInterval(timer);timer=setInterval(pulse,tempos[sea])}}
function toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.78,ctx.currentTime,.04);if(!muted)start();return muted}
function effect(kind){if(kind==='rotate'){tone(65,.16,.07,'triangle');tone(78,.13,.025,'sine',.04)}else if(kind==='light'){tone(78,.28,.065,'sine');tone(85,.45,.04,'triangle',.08)}else if(kind==='prism'){[74,78,81].forEach((n,i)=>tone(n,.28,.035,'sine',i*.05))}else if(kind==='danger')tone(47,.28,.055,'triangle',0,-2);else if(kind==='reward'){[74,78,81,86].forEach((n,i)=>tone(n,.53,.065,'sine',i*.075))}else if(kind==='win'){[74,78,81,83,81,78,86].forEach((n,i)=>tone(n,.75,.062,'triangle',i*.13));[50,57,62].forEach((n,i)=>tone(n,1.25,.04,'sine',i*.28))}}
return {start,world,toggle,effect}
})();
