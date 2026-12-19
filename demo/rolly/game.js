// Rolly — Brobox Studio. Roll-and-paint maze puzzle.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const LANGS={
es:{tag:'¡Rueda y pinta todo el laberinto!',play:'JUGAR',hint:'Pista',undo:'Deshacer',restart:'Reiniciar',moves:'Movimientos',level:'Nivel',worlds:['Chuches','Jardín','Océano','Galaxia','Lava'],win:['¡Genial!','¡Perfecto!','¡Increíble!','¡Bravo!'],next:'Siguiente',again:'Repetir',map:'Mapa',daily:'Regalo diario',dailyTxt:'¡Vuelve mañana a por más!',collect:'¡Recoger!',pause:'Pausa',resume:'Seguir',quit:'Salir al mapa',tip1:'Desliza para rodar: Rolly no para hasta chocar',tip2:'Pinta todas las casillas para ganar',noHints:'Mira un vídeo para conseguir pistas'},
en:{tag:'Roll and paint the whole maze!',play:'PLAY',hint:'Hint',undo:'Undo',restart:'Restart',moves:'Moves',level:'Level',worlds:['Candy','Garden','Ocean','Galaxy','Lava'],win:['Great!','Perfect!','Amazing!','Bravo!'],next:'Next',again:'Replay',map:'Map',daily:'Daily gift',dailyTxt:'Come back tomorrow for more!',collect:'Collect!',pause:'Pause',resume:'Resume',quit:'Back to map',tip1:'Swipe to roll: Rolly only stops at a wall',tip2:'Paint every tile to win',noHints:'Watch a video to get hints'},
fr:{tag:'Roule et peins tout le labyrinthe !',play:'JOUER',hint:'Indice',undo:'Annuler',restart:'Recommencer',moves:'Coups',level:'Niveau',worlds:['Bonbons','Jardin','Océan','Galaxie','Lave'],win:['Génial !','Parfait !','Incroyable !','Bravo !'],next:'Suivant',again:'Rejouer',map:'Carte',daily:'Cadeau du jour',dailyTxt:'Reviens demain !',collect:'Récupérer !',pause:'Pause',resume:'Continuer',quit:'Retour à la carte',tip1:'Glisse pour rouler : Rolly s\'arrête au mur',tip2:'Peins toutes les cases pour gagner',noHints:'Regarde une vidéo pour des indices'},
de:{tag:'Roll und mal das ganze Labyrinth an!',play:'SPIELEN',hint:'Tipp',undo:'Zurück',restart:'Neustart',moves:'Züge',level:'Level',worlds:['Süßes','Garten','Ozean','Galaxie','Lava'],win:['Super!','Perfekt!','Unglaublich!','Bravo!'],next:'Weiter',again:'Nochmal',map:'Karte',daily:'Tagesgeschenk',dailyTxt:'Komm morgen wieder!',collect:'Abholen!',pause:'Pause',resume:'Weiter',quit:'Zur Karte',tip1:'Wische zum Rollen: Rolly stoppt erst an der Wand',tip2:'Male alle Felder an, um zu gewinnen',noHints:'Video ansehen für Tipps'},
it:{tag:'Rotola e colora tutto il labirinto!',play:'GIOCA',hint:'Aiuto',undo:'Annulla',restart:'Ricomincia',moves:'Mosse',level:'Livello',worlds:['Caramelle','Giardino','Oceano','Galassia','Lava'],win:['Grande!','Perfetto!','Incredibile!','Bravo!'],next:'Avanti',again:'Ripeti',map:'Mappa',daily:'Regalo del giorno',dailyTxt:'Torna domani!',collect:'Prendi!',pause:'Pausa',resume:'Continua',quit:'Alla mappa',tip1:'Scorri per rotolare: Rolly si ferma solo al muro',tip2:'Colora tutte le caselle per vincere',noHints:'Guarda un video per gli aiuti'},
pt:{tag:'Rola e pinta o labirinto todo!',play:'JOGAR',hint:'Dica',undo:'Desfazer',restart:'Reiniciar',moves:'Jogadas',level:'Nível',worlds:['Doces','Jardim','Oceano','Galáxia','Lava'],win:['Ótimo!','Perfeito!','Incrível!','Bravo!'],next:'Seguinte',again:'Repetir',map:'Mapa',daily:'Prémio diário',dailyTxt:'Volta amanhã!',collect:'Recolher!',pause:'Pausa',resume:'Continuar',quit:'Voltar ao mapa',tip1:'Desliza para rolar: o Rolly só para na parede',tip2:'Pinta todas as casas para ganhar',noHints:'Vê um vídeo para ganhar dicas'},
ca:{tag:'Roda i pinta tot el laberint!',play:'JUGAR',hint:'Pista',undo:'Desfer',restart:'Reiniciar',moves:'Moviments',level:'Nivell',worlds:['Llaminadures','Jardí','Oceà','Galàxia','Lava'],win:['Genial!','Perfecte!','Increïble!','Bravo!'],next:'Següent',again:'Repetir',map:'Mapa',daily:'Regal diari',dailyTxt:'Torna demà!',collect:'Recollir!',pause:'Pausa',resume:'Continuar',quit:'Tornar al mapa',tip1:'Llisca per rodar: el Rolly només para a la paret',tip2:'Pinta totes les caselles per guanyar',noHints:'Mira un vídeo per tenir pistes'},
nl:{tag:'Rol en verf het hele doolhof!',play:'SPELEN',hint:'Hint',undo:'Terug',restart:'Opnieuw',moves:'Zetten',level:'Level',worlds:['Snoep','Tuin','Oceaan','Melkweg','Lava'],win:['Top!','Perfect!','Geweldig!','Bravo!'],next:'Volgende',again:'Opnieuw',map:'Kaart',daily:'Dagcadeau',dailyTxt:'Kom morgen terug!',collect:'Pakken!',pause:'Pauze',resume:'Verder',quit:'Naar kaart',tip1:'Veeg om te rollen: Rolly stopt pas bij een muur',tip2:'Verf elk vakje om te winnen',noHints:'Bekijk een video voor hints'},
pl:{tag:'Tocz się i maluj cały labirynt!',play:'GRAJ',hint:'Podpowiedź',undo:'Cofnij',restart:'Od nowa',moves:'Ruchy',level:'Poziom',worlds:['Słodycze','Ogród','Ocean','Galaktyka','Lawa'],win:['Super!','Idealnie!','Niesamowite!','Brawo!'],next:'Dalej',again:'Powtórz',map:'Mapa',daily:'Prezent dnia',dailyTxt:'Wróć jutro!',collect:'Odbierz!',pause:'Pauza',resume:'Dalej',quit:'Do mapy',tip1:'Przesuń, by toczyć: Rolly staje dopiero na ścianie',tip2:'Pomaluj wszystkie pola, by wygrać',noHints:'Obejrzyj wideo, by dostać podpowiedzi'},
tr:{tag:'Yuvarlan ve tüm labirenti boya!',play:'OYNA',hint:'İpucu',undo:'Geri al',restart:'Yeniden',moves:'Hamle',level:'Seviye',worlds:['Şeker','Bahçe','Okyanus','Galaksi','Lav'],win:['Harika!','Mükemmel!','İnanılmaz!','Bravo!'],next:'Sonraki',again:'Tekrar',map:'Harita',daily:'Günlük hediye',dailyTxt:'Yarın yine gel!',collect:'Al!',pause:'Duraklat',resume:'Devam',quit:'Haritaya dön',tip1:'Kaydır ve yuvarlan: Rolly duvara çarpınca durur',tip2:'Kazanmak için her kareyi boya',noHints:'İpucu için video izle'},
ru:{tag:'Катись и раскрась весь лабиринт!',play:'ИГРАТЬ',hint:'Подсказка',undo:'Отмена',restart:'Заново',moves:'Ходы',level:'Уровень',worlds:['Конфеты','Сад','Океан','Галактика','Лава'],win:['Отлично!','Идеально!','Невероятно!','Браво!'],next:'Дальше',again:'Ещё раз',map:'Карта',daily:'Подарок дня',dailyTxt:'Возвращайся завтра!',collect:'Забрать!',pause:'Пауза',resume:'Продолжить',quit:'На карту',tip1:'Проведи пальцем: Ролли катится до стены',tip2:'Раскрась все клетки, чтобы победить',noHints:'Смотри видео для подсказок'},
ja:{tag:'ころがって迷路をぜんぶぬろう！',play:'あそぶ',hint:'ヒント',undo:'もどす',restart:'やり直し',moves:'手数',level:'レベル',worlds:['おかし','おにわ','うみ','うちゅう','マグマ'],win:['すごい！','パーフェクト！','最高！','ブラボー！'],next:'次へ',again:'もう一度',map:'マップ',daily:'デイリーギフト',dailyTxt:'また明日！',collect:'受け取る！',pause:'ポーズ',resume:'つづける',quit:'マップへ',tip1:'スワイプでころがる：壁まで止まらないよ',tip2:'ぜんぶのマスをぬったらクリア',noHints:'動画を見てヒントをゲット'},
ko:{tag:'굴러가며 미로를 모두 칠하세요!',play:'플레이',hint:'힌트',undo:'되돌리기',restart:'다시',moves:'이동',level:'레벨',worlds:['사탕','정원','바다','은하','용암'],win:['좋아요!','완벽해요!','대단해요!','브라보!'],next:'다음',again:'다시',map:'지도',daily:'일일 선물',dailyTxt:'내일 또 와요!',collect:'받기!',pause:'일시정지',resume:'계속',quit:'지도로',tip1:'스와이프해서 굴러요: 벽에 닿아야 멈춰요',tip2:'모든 칸을 칠하면 승리',noHints:'영상을 보고 힌트 받기'},
zh:{tag:'滚动起来，涂满整个迷宫！',play:'开始',hint:'提示',undo:'撤销',restart:'重来',moves:'步数',level:'关卡',worlds:['糖果','花园','海洋','银河','熔岩'],win:['真棒！','完美！','太厉害了！','好样的！'],next:'下一关',again:'再玩',map:'地图',daily:'每日礼物',dailyTxt:'明天再来！',collect:'领取！',pause:'暂停',resume:'继续',quit:'返回地图',tip1:'滑动来滚动：撞到墙才会停',tip2:'涂满所有格子就能过关',noHints:'看视频获得提示'}};
const T=LANGS[(navigator.language||'es').slice(0,2)]||LANGS.en;
document.querySelectorAll('[data-t]').forEach(e=>{const v=T[e.dataset.t];if(typeof v==='string')e.textContent=v});
const PER=20,NLV=100;
const WORLDS=[
 {em:'🍭',bg:'linear-gradient(#ffd1e6,#fff0f7)',wall:'#ff8fc1',wallD:'#d9619a',floor:'#fff7fb',paint:['#ff5fa2','#ffa3c9'],ball:['#9b7bff','#6a4bff'],card:'#ffe0ef'},
 {em:'🌷',bg:'linear-gradient(#c9f2c4,#f2fff0)',wall:'#62c370',wallD:'#3f9a4d',floor:'#fbfff7',paint:['#ffb02e','#ffd77a'],ball:['#ff7aa8','#e0407a'],card:'#dcf7d8'},
 {em:'🐠',bg:'linear-gradient(#9fe3ff,#e6f8ff)',wall:'#2f9ee0',wallD:'#1f73ad',floor:'#f4fcff',paint:['#ff7a59','#ffb39f'],ball:['#ffe066','#f5b400'],card:'#d7f1ff'},
 {em:'🪐',bg:'linear-gradient(#2c1f66,#5a3fb0)',wall:'#7d5cff',wallD:'#4c33b8',floor:'#ece6ff',paint:['#2fe0c5','#9cf5e6'],ball:['#ff8fc1','#e0407a'],card:'#e5dcff'},
 {em:'🌋',bg:'linear-gradient(#4a1f1f,#9a3a22)',wall:'#5b4444',wallD:'#352525',floor:'#fff3ea',paint:['#ff6a1a','#ffb36b'],ball:['#5ee0ff','#1f9fd0'],card:'#ffe0cf'}];
const DX=[1,0,-1,0],DY=[0,1,0,-1];
const A=window.BroAudio;let soundOn=true;const sfx=k=>{if(soundOn&&A)try{A.effect(k)}catch(e){}};
const KEY='rolly-v1';let save={stars:{},coins:0,hints:3,unlocked:1,daily:'',streak:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const totalStars=()=>Object.values(save.stars).reduce((a,b)=>a+b,0);

// ---------- generator: carve by sliding moves, stop cells reserved as walls ----------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function slide(L,open,p,d){let x=p%L.W,y=(p/L.W)|0,n=[];for(;;){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=L.W||ny>=L.H||!open[ny*L.W+nx])break;x=nx;y=ny;n.push(y*L.W+x)}return n}
function makeLevel(i){const r=rng(104729*(i+3)+17);const W=Math.min(11,5+Math.floor(i/10)+(r()<.5?0:1)),H=Math.min(15,Math.round(W*(1.25+r()*.2)));
 const best={};for(let tries=0;tries<30;tries++){const open=new Uint8Array(W*H),res=new Uint8Array(W*H),L={W,H};
  const inner=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;let sx=1+Math.floor(r()*(W-2)),sy=1+Math.floor(r()*(H-2)),p=sy*W+sx;open[p]=1;const start=p,moves=[];
  const target=Math.min(.78,.46+i*.004)*(W-2)*(H-2),maxL=Math.max(3,Math.floor(Math.max(W,H)*.6));let count=1,last=-1;
  for(let st=0;st<400&&count<target;st++){const ds=[0,1,2,3].sort(()=>r()-.5);let done=false;
   for(const d of ds){if(d===(last+2)%4&&r()<.7)continue;const x=p%W,y=(p/W)|0;let len=1+Math.floor(r()*maxL),cells=[];
    // follow existing slide first: if next cells are already open we must pass through them
    let cx=x,cy=y;for(let k=0;k<30;k++){const nx=cx+DX[d],ny=cy+DY[d];if(!inner(nx,ny)||res[ny*W+nx])break;const c=ny*W+nx;if(cells.length>=len&&!open[c])break;cells.push(c);cx=nx;cy=ny}
    if(!cells.length)continue;const ex=cx+DX[d],ey=cy+DY[d],stop=ey*W+ex;if(inner(ex,ey)){if(open[stop])continue;res[stop]=1}
    cells.forEach(c=>{if(!open[c]){open[c]=1;count++}});moves.push(d);p=cells[cells.length-1];last=d;done=true;break}
   if(!done)break}
  // validate by replaying the moves
  const Lv={W,H,open,start};let q=start;const painted=new Uint8Array(W*H);painted[q]=1;let ok=true;for(const d of moves){const n=slide(Lv,open,q,d);if(!n.length){ok=false;break}n.forEach(c=>painted[c]=1);q=n[n.length-1]}
  const total=open.reduce((a,b)=>a+b,0);if(!ok||painted.reduce((a,b)=>a+b,0)!==total)continue;
  // every reachable stop must be able to get back to start (no dead ends)
  const reach=p0=>{const seen=new Set([p0]),qq=[p0];while(qq.length){const a=qq.pop();for(let d=0;d<4;d++){const n=slide(Lv,open,a,d);if(n.length){const e=n[n.length-1];if(!seen.has(e)){seen.add(e);qq.push(e)}}}}return seen};
  const all=reach(start);let strong=true;for(const s0 of all){if(!reach(s0).has(start)){strong=false;break}}if(!strong)continue;
  const score=total+moves.length*.5;if(!best.lv||score>best.score){best.score=score;best.lv={W,H,open,start,sol:moves,total,world:Math.floor(i/PER)}}
  if(total>=target*.9)break}
 const lv=best.lv;lv.par=Math.min(lv.sol.length,greedyLen(lv));return lv}
function nextHint(L,open,pos,painted){// BFS over stop positions; first move of shortest path that paints something new
 const seen=new Map([[pos,-1]]),qu=[[pos,-1]];while(qu.length){const [p,first]=qu.shift();for(let d=0;d<4;d++){const n=slide(L,open,p,d);if(!n.length)continue;const f=first<0?d:first;if(n.some(c=>!painted[c]))return f;const e=n[n.length-1];if(!seen.has(e)){seen.set(e,f);qu.push([e,f])}}}return -1}
function greedyLen(L){const painted=new Uint8Array(L.W*L.H);let p=L.start,k=0;painted[p]=1;for(let g=0;g<500;g++){if(painted.reduce((a,b)=>a+b,0)===L.total)return k;const d=nextHint(L,L.open,p,painted);if(d<0)return 999;const n=slide(L,L.open,p,d);n.forEach(c=>painted[c]=1);p=n[n.length-1];k++}return 999}
const LV=[];const getLv=i=>LV[i]||(LV[i]=makeLevel(i));

// ---------- UI ----------
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden'));$(id).classList.remove('hidden')}
function modal(h){$('card').innerHTML=h;$('modal').classList.remove('hidden')}
const closeModal=()=>$('modal').classList.add('hidden');
let tT;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),1000)}
const setBg=b=>document.getElementById('app').style.setProperty('--bg',b);
let scrollW=0;
function openMap(){show('map');setBg(WORLDS[0].bg);$('mapStars').textContent=totalStars();$('mapCoins').textContent=save.coins;const Wd=$('worlds');Wd.innerHTML='';
 WORLDS.forEach((wd,w)=>{const f=w*PER;let st=0;for(let k=0;k<PER;k++)st+=save.stars['L'+(f+k)]||0;const d=document.createElement('div');d.className='wcard'+(f>=save.unlocked?' locked':'');d.style.background=`linear-gradient(135deg,#fff 55%,${wd.card})`;
  d.innerHTML=`<div class="wtop"><span class="em">${wd.em}</span><b>${T.worlds[w]}</b><span class="ws">⭐ ${st}/${PER*3}</span></div><div class="lvls"></div>`;const g=d.querySelector('.lvls');
  for(let k=0;k<PER;k++){const i=f+k,b=document.createElement('button'),s=save.stars['L'+i]||0,lk=i>=save.unlocked;b.className='lv'+(lk?' lock':'')+(i===save.unlocked-1?' cur':'');b.innerHTML=lk?'🔒':`${i+1}<small>${'★'.repeat(s)}</small>`;b.onclick=()=>{if(!lk)start(i)};g.appendChild(b)}
  Wd.appendChild(d);if(w===scrollW)setTimeout(()=>{const c=d.querySelector('.cur');(c||d).scrollIntoView({block:'center'})},60)})}

// ---------- play ----------
const cv=$('cv'),cx=cv.getContext('2d');let L,cur=0,pos,painted,pcount,moves,hist,anim=null,S=40,ox=0,oy=0,dpr=1,parts=[],squash=0,hintDir=-1,winsAd=0,shake=0,face=0,paintT;
function start(i){cur=i;L=getLv(i);setBg(WORLDS[L.world].bg);show('play');if(soundOn&&A){if(!A.active)A.enable(true);A.setWorld(L.world%8)}
 $('lvlName').textContent=`${WORLDS[L.world].em} ${T.level} ${i+1}`;pos=L.start;painted=new Uint8Array(L.W*L.H);painted[pos]=1;paintT=new Float32Array(L.W*L.H);paintT[pos]=1;pcount=1;moves=0;hist=[];anim=null;parts=[];hintDir=-1;
 $('tip').textContent=i===0?T.tip1:i===1?T.tip2:'';$('hints').textContent=save.hints;layout();hud()}
function hud(){$('moves').textContent=moves;$('progFill').style.width=(pcount/L.total*100)+'%'}
function layout(){paintGrad=null;const r=$('boardWrap').getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;cv.style.width=r.width+'px';cv.style.height=r.height+'px';
 S=Math.floor(Math.min((r.width-16)/L.W,(r.height-16)/L.H,56));ox=(r.width-S*L.W)/2;oy=(r.height-S*L.H)/2}
function rr(x,y,w,h,rad){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,rad):cx.rect(x,y,w,h)}
let paintGrad=null;function draw(t){const wd=WORLDS[L.world];cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,cv.width,cv.height);let sx=0,sy=0;if(shake>0){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake*=.85;if(shake<.3)shake=0}cx.translate(ox+sx,oy+sy);
 // board base
 cx.fillStyle=wd.wallD;rr(-6,-2,L.W*S+12,L.H*S+12,S*.4);cx.fill();cx.fillStyle=wd.wall;rr(-6,-6,L.W*S+12,L.H*S+12,S*.4);cx.fill();
 for(let c=0;c<L.W*L.H;c++){if(!L.open[c])continue;const x=(c%L.W)*S,y=((c/L.W)|0)*S;cx.fillStyle=wd.floor;cx.fillRect(x-.5,y-.5,S+1,S+1);
  if(painted[c]){const k=Math.min(1,(t-paintT[c])/220);cx.fillStyle=paintGrad||(paintGrad=(()=>{const g=cx.createLinearGradient(0,0,0,L.H*S);g.addColorStop(0,wd.paint[1]);g.addColorStop(1,wd.paint[0]);return g})());const m=(1-k)*S*.5;if(k>=1){cx.fillRect(x-.5,y-.5,S+1,S+1)}else{rr(x+m,y+m,S-2*m,S-2*m,S*.3*(1-k));cx.fill()}
   if(k<1){cx.fillStyle=`rgba(255,255,255,${.6*(1-k)})`;rr(x+1,y+1,S-2,S-2,S*.22);cx.fill()}} else {cx.fillStyle='rgba(0,0,0,.05)';cx.beginPath();cx.arc(x+S/2,y+S/2,S*.07,0,7);cx.fill()}}
 // wall inner shadows (top edge of open cells under walls)
 cx.fillStyle='rgba(0,0,0,.10)';for(let c=0;c<L.W*L.H;c++){if(!L.open[c])continue;const x=(c%L.W)*S,y=((c/L.W)|0)*S;if(c-L.W<0||!L.open[c-L.W])cx.fillRect(x,y,S,S*.12);if(c%L.W===0||!L.open[c-1])cx.fillRect(x,y,S*.08,S)}
 // hint arrow
 if(hintDir>=0&&!anim){const x=(pos%L.W+.5)*S,y=(((pos/L.W)|0)+.5)*S,a=hintDir*Math.PI/2,b=Math.sin(t/150)*S*.12;cx.save();cx.translate(x+Math.cos(a)*(S*.85+b),y+Math.sin(a)*(S*.85+b));cx.rotate(a);cx.fillStyle='#fff';cx.strokeStyle=wd.paint[0];cx.lineWidth=3;cx.beginPath();cx.moveTo(S*.3,0);cx.lineTo(-S*.15,-S*.25);cx.lineTo(-S*.15,S*.25);cx.closePath();cx.fill();cx.stroke();cx.restore()}
 // particles
 parts=parts.filter(p=>p.l>0);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.l-=.03;cx.globalAlpha=Math.max(0,p.l);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,Math.max(.1,p.s*p.l),0,7);cx.fill()}cx.globalAlpha=1;
 // ball
 let bx=(pos%L.W+.5)*S,by=(((pos/L.W)|0)+.5)*S,stx=1,sty=1;
 if(anim){const k=Math.min(1,(t-anim.t0)/anim.dur),e=k*k*(3-2*k)*.35+k*.65,fx=(anim.from%L.W+.5)*S,fy=(((anim.from/L.W)|0)+.5)*S,tx=(anim.to%L.W+.5)*S,ty=(((anim.to/L.W)|0)+.5)*S;bx=fx+(tx-fx)*e;by=fy+(ty-fy)*e;
  const upto=k>=1?anim.cells.length:Math.floor(e*anim.cells.length+.5);for(let q=0;q<upto;q++){const c=anim.cells[q];if(!painted[c]){painted[c]=1;paintT[c]=t;pcount++;hud();sfx('tile')}}
  const st=DX[anim.d]!==0;stx=st?1.18:.86;sty=st?.86:1.18;if(Math.random()<.5)parts.push({x:bx,y:by,vx:(Math.random()-.5)*1.5,vy:(Math.random()-.5)*1.5,l:.7,s:S*.12,c:wd.paint[1]});
  if(k>=1){pos=anim.to;const d=anim.d;anim=null;squash=1;shake=4;sfx('land');for(let q=0;q<10;q++)parts.push({x:bx+DX[d]*S*.4,y:by+DY[d]*S*.4,vx:(Math.random()-.5)*4-DX[d]*2,vy:(Math.random()-.5)*4-DY[d]*2-1,l:1,s:S*.1,c:q%2?'#fff':wd.paint[0]});
   if(pcount===L.total)setTimeout(win,350)}}
 if(squash>0){const d=lastD;const k=Math.sin(squash*Math.PI)*.22;if(DX[d]){stx=1-k;sty=1+k}else{stx=1+k;sty=1-k}squash=Math.max(0,squash-.08)}
 cx.save();cx.translate(bx,by);cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(0,S*.3,S*.3,S*.1,0,0,7);cx.fill();cx.scale(stx,sty);
 const R=S*.36,g=cx.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);g.addColorStop(0,'#ffffff');g.addColorStop(.25,wd.ball[0]);g.addColorStop(1,wd.ball[1]);cx.fillStyle=g;cx.beginPath();cx.arc(0,0,R,0,7);cx.fill();cx.strokeStyle='rgba(0,0,0,.15)';cx.lineWidth=2;cx.stroke();
 const lx=DX[lastD]*R*.22,ly=DY[lastD]*R*.22,blink=(t%3200)<120;cx.fillStyle='#fff';for(const s of[-1,1]){cx.beginPath();cx.ellipse(lx+s*R*.3,ly-R*.08,R*.2,blink?R*.04:R*.24,0,0,7);cx.fill()}
 if(!blink){cx.fillStyle='#1b1b2f';for(const s of[-1,1]){cx.beginPath();cx.arc(lx*1.4+s*R*.3,ly*1.4-R*.04,R*.11,0,7);cx.fill()}}
 cx.strokeStyle='#1b1b2f';cx.lineWidth=2;cx.beginPath();cx.arc(lx,ly+R*.28,R*.16,.2,Math.PI-.2);cx.stroke();cx.fillStyle='rgba(255,120,150,.5)';for(const s of[-1,1]){cx.beginPath();cx.arc(lx+s*R*.55,ly+R*.22,R*.1,0,7);cx.fill()}
 cx.restore()}
let lastD=1;
function move(d){if(anim||!L||$('play').classList.contains('hidden')||!$('modal').classList.contains('hidden'))return;const n=slide(L,L.open,pos,d);if(!n.length){shake=2;sfx('impact');return}
 hist.push({pos,painted:painted.slice(),pcount,moves});moves++;hintDir=-1;lastD=d;$('tip').textContent='';anim={from:pos,to:n[n.length-1],cells:n,d,t0:performance.now(),dur:Math.max(140,n.length*55)};sfx('swap');hud()}
let tStart=null;cv.addEventListener('pointerdown',e=>{tStart={x:e.clientX,y:e.clientY}});addEventListener('pointerup',e=>{if(!tStart)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;tStart=null;if(Math.hypot(dx,dy)<18)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))});
addEventListener('pointermove',e=>{if(!tStart)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;if(Math.hypot(dx,dy)>40){tStart=null;move(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))}});
addEventListener('keydown',e=>{const k={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3}[e.key];if(k!==undefined)move(k)});
function win(){const stars=moves<=L.par?3:moves<=L.par+3?2:1,k='L'+cur,prev=save.stars[k]||0;save.stars[k]=Math.max(prev,stars);const bonus=stars*5+(prev?0:10);save.coins+=bonus;save.unlocked=Math.max(save.unlocked,Math.min(NLV,cur+2));persist();sfx('victory');
 for(let q=0;q<60;q++)parts.push({x:L.W*S/2,y:L.H*S/2,vx:(Math.random()-.5)*12,vy:-Math.random()*10,l:1.4,s:5,c:['#ff5fa2','#ffd23f','#2fe0c5','#7d5cff','#fff'][q%5]});
 setTimeout(()=>{modal(`<div style="font-size:64px">${WORLDS[L.world].em}</div><h2>${T.win[Math.floor(Math.random()*4)]}</h2><div class="stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">★</span>`).join('')}</div><p>${T.moves} ${moves} · 🪙 +${bonus}</p><div class="col"><button class="btn green" id="dblB">🪙 ×2 ▶</button><button class="btn big" id="nextB">${T.next}</button><div class="row"><button class="btn ghost" id="againB">${T.again}</button><button class="btn ghost" id="mapB">${T.map}</button></div></div>`);
 $('nextB').onclick=()=>{closeModal();cur+1<NLV?start(cur+1):openMap()};$('againB').onclick=()=>{closeModal();start(cur)};$('mapB').onclick=()=>{closeModal();scrollW=L.world;openMap()};
 $('dblB').onclick=()=>{const b=$('dblB');if(b.disabled)return;b.disabled=true;b.style.opacity=.5;const g=()=>{save.coins+=bonus;persist();toast('🪙 +'+bonus)};window.BroboxAds&&BroboxAds.rewarded?BroboxAds.rewarded(g):g()};
 if(++winsAd>=3&&window.BroboxAds&&BroboxAds.interstitial){winsAd=0;try{BroboxAds.interstitial()}catch(e){}}},700)}
$('undoBtn').onclick=()=>{if(anim||!hist.length)return;const h=hist.pop();pos=h.pos;painted=h.painted;pcount=h.pcount;moves=h.moves+1;hintDir=-1;hud();sfx('swap')};
$('restartBtn').onclick=()=>{if(!anim)start(cur)};
$('hintBtn').onclick=()=>{if(anim)return;const go=()=>{hintDir=nextHint(L,L.open,pos,painted);if(hintDir<0)toast('↶ '+T.undo);sfx('crystal')};if(save.hints>0){save.hints--;persist();$('hints').textContent=save.hints;go()}else if(window.BroboxAds&&BroboxAds.rewarded){toast(T.noHints);BroboxAds.rewarded(()=>{save.hints+=2;persist();$('hints').textContent=save.hints;go()})}else go()};
$('pauseBtn').onclick=()=>{modal(`<h2>${T.pause}</h2><div class="col"><button class="btn big" id="resB">${T.resume}</button><button class="btn ghost" id="quitB">${T.quit}</button></div>`);$('resB').onclick=closeModal;$('quitB').onclick=()=>{closeModal();scrollW=L.world;openMap()}};
$('playBtn').onclick=()=>{if(soundOn&&A&&!A.active)A.enable(true);scrollW=Math.floor((save.unlocked-1)/PER);openMap()};
$('mapBack').onclick=()=>{setBg(WORLDS[0].bg);show('title')};
$('soundBtn').onclick=()=>{soundOn=!soundOn;if(A)A.enable(soundOn);$('soundBtn').style.opacity=soundOn?1:.4};
$('tCoins').textContent=save.coins;
// title hero: rolling ball painting a stripe
(function(){const h=$('heroCv'),c=h.getContext('2d');h.width=600;h.height=320;let t0=performance.now();function f(t){const k=((t-t0)/2400)%1;c.clearRect(0,0,600,320);c.fillStyle='#ffffffaa';c.beginPath();c.roundRect?c.roundRect(20,170,560,70,35):c.rect(20,170,560,70);c.fill();
 const x=60+k*480;const g=c.createLinearGradient(0,170,0,240);g.addColorStop(0,'#ffa3c9');g.addColorStop(1,'#ff5fa2');c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(30,178,x-30,54,27):c.rect(30,178,x-30,54);c.fill();
 c.save();c.translate(x,150+Math.abs(Math.sin(k*Math.PI*6))*-20);const R=56,gg=c.createRadialGradient(-20,-22,5,0,0,R);gg.addColorStop(0,'#fff');gg.addColorStop(.3,'#ffa3c9');gg.addColorStop(1,'#ff5fa2');c.fillStyle=gg;c.beginPath();c.arc(0,0,R,0,7);c.fill();
 c.fillStyle='#fff';for(const s of[-1,1]){c.beginPath();c.ellipse(10+s*17,-6,11,13,0,0,7);c.fill()}c.fillStyle='#1b1b2f';for(const s of[-1,1]){c.beginPath();c.arc(14+s*17,-4,6,0,7);c.fill()}c.strokeStyle='#1b1b2f';c.lineWidth=4;c.beginPath();c.arc(10,14,10,.2,Math.PI-.2);c.stroke();c.restore();
 if(!$('title').classList.contains('hidden'))requestAnimationFrame(f);else setTimeout(()=>requestAnimationFrame(f),500)}requestAnimationFrame(f)})();
function daily(){const d=new Date().toISOString().slice(0,10);if(save.daily===d)return;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);save.streak=save.daily===y?Math.min(7,save.streak+1):1;save.daily=d;const c=5*save.streak;
 modal(`<div style="font-size:60px">🎁</div><h2>${T.daily}</h2><div class="days">${[1,2,3,4,5,6,7].map(n=>`<div class="${n<=save.streak?'on':''}">${n}<br>🪙${5*n}</div>`).join('')}</div><p>🪙 +${c} · 💡 +1</p><p>${T.dailyTxt}</p><div class="col"><button class="btn big" id="dOk">${T.collect}</button></div>`);
 $('dOk').onclick=()=>{save.coins+=c;save.hints++;persist();$('tCoins').textContent=save.coins;sfx('crystal');closeModal()}}
daily();
function loop(t){if(L&&!$('play').classList.contains('hidden'))draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop);
addEventListener('resize',()=>{if(L)layout()});
if(location.hash==='#test')window.__test={start,move,state:()=>({pcount,total:L.total,moves,par:L.par,sol:L.sol.length,anim:!!anim}),hint:()=>nextHint(L,L.open,pos,painted),lv:i=>{const l=getLv(i);return[l.W,l.H,l.total,l.sol.length,l.par]}};
})();
