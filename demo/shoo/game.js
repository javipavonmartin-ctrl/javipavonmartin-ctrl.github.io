// Shoo! — Brobox Studio. Arrow-escape puzzle with cute critters.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const LANGS={
es:{tag:'¡Saca a todos los bichitos!',play:'JUGAR',hint:'Pista',restart:'Reiniciar',level:'Nivel',worlds:['Pradera','Playa','Bosque','Nieve','Espacio'],win:['¡Genial!','¡Perfecto!','¡Increíble!','¡Bravo!'],next:'Siguiente',again:'Repetir',map:'Mapa',lose:'¡Uy!',loseTxt:'Te has quedado sin vidas',revive:'+1 vida ▶',retry:'Reintentar',daily:'Regalo diario',dailyTxt:'¡Vuelve mañana a por más!',collect:'¡Recoger!',pause:'Pausa',resume:'Seguir',quit:'Salir al mapa',tip1:'Toca un bichito: sale corriendo hacia donde mira',tip2:'Si choca con otro, pierdes una vida',combo:'¡Combo',noHints:'Mira un vídeo para conseguir pistas'},
en:{tag:'Get all the critters out!',play:'PLAY',hint:'Hint',restart:'Restart',level:'Level',worlds:['Meadow','Beach','Forest','Snow','Space'],win:['Great!','Perfect!','Amazing!','Bravo!'],next:'Next',again:'Replay',map:'Map',lose:'Oops!',loseTxt:'You ran out of lives',revive:'+1 life ▶',retry:'Retry',daily:'Daily gift',dailyTxt:'Come back tomorrow for more!',collect:'Collect!',pause:'Pause',resume:'Resume',quit:'Back to map',tip1:'Tap a critter: it runs the way it looks',tip2:'If it bumps into another, you lose a life',combo:'Combo',noHints:'Watch a video to get hints'},
fr:{tag:'Fais sortir toutes les bestioles !',play:'JOUER',hint:'Indice',restart:'Recommencer',level:'Niveau',worlds:['Prairie','Plage','Forêt','Neige','Espace'],win:['Génial !','Parfait !','Incroyable !','Bravo !'],next:'Suivant',again:'Rejouer',map:'Carte',lose:'Oups !',loseTxt:'Plus de vies',revive:'+1 vie ▶',retry:'Réessayer',daily:'Cadeau du jour',dailyTxt:'Reviens demain !',collect:'Récupérer !',pause:'Pause',resume:'Continuer',quit:'Retour à la carte',tip1:'Touche une bestiole : elle file là où elle regarde',tip2:'Si elle en heurte une autre, tu perds une vie',combo:'Combo',noHints:'Regarde une vidéo pour des indices'},
de:{tag:'Hol alle Krabbler raus!',play:'SPIELEN',hint:'Tipp',restart:'Neustart',level:'Level',worlds:['Wiese','Strand','Wald','Schnee','Weltall'],win:['Super!','Perfekt!','Unglaublich!','Bravo!'],next:'Weiter',again:'Nochmal',map:'Karte',lose:'Hoppla!',loseTxt:'Keine Leben mehr',revive:'+1 Leben ▶',retry:'Nochmal',daily:'Tagesgeschenk',dailyTxt:'Komm morgen wieder!',collect:'Abholen!',pause:'Pause',resume:'Weiter',quit:'Zur Karte',tip1:'Tippe ein Tierchen an: Es rennt in Blickrichtung',tip2:'Stößt es an ein anderes, verlierst du ein Leben',combo:'Combo',noHints:'Video ansehen für Tipps'},
it:{tag:'Fai uscire tutti i bestioline!',play:'GIOCA',hint:'Aiuto',restart:'Ricomincia',level:'Livello',worlds:['Prato','Spiaggia','Bosco','Neve','Spazio'],win:['Grande!','Perfetto!','Incredibile!','Bravo!'],next:'Avanti',again:'Ripeti',map:'Mappa',lose:'Ops!',loseTxt:'Hai finito le vite',revive:'+1 vita ▶',retry:'Riprova',daily:'Regalo del giorno',dailyTxt:'Torna domani!',collect:'Prendi!',pause:'Pausa',resume:'Continua',quit:'Alla mappa',tip1:'Tocca un insetto: corre dove guarda',tip2:'Se ne urta un altro, perdi una vita',combo:'Combo',noHints:'Guarda un video per gli aiuti'},
pt:{tag:'Tira todos os bichinhos!',play:'JOGAR',hint:'Dica',restart:'Reiniciar',level:'Nível',worlds:['Prado','Praia','Floresta','Neve','Espaço'],win:['Ótimo!','Perfeito!','Incrível!','Bravo!'],next:'Seguinte',again:'Repetir',map:'Mapa',lose:'Ups!',loseTxt:'Ficaste sem vidas',revive:'+1 vida ▶',retry:'Tentar de novo',daily:'Prémio diário',dailyTxt:'Volta amanhã!',collect:'Recolher!',pause:'Pausa',resume:'Continuar',quit:'Voltar ao mapa',tip1:'Toca num bichinho: corre para onde olha',tip2:'Se bater noutro, perdes uma vida',combo:'Combo',noHints:'Vê um vídeo para ganhar dicas'},
ca:{tag:'Treu tots els bitxets!',play:'JUGAR',hint:'Pista',restart:'Reiniciar',level:'Nivell',worlds:['Prada','Platja','Bosc','Neu','Espai'],win:['Genial!','Perfecte!','Increïble!','Bravo!'],next:'Següent',again:'Repetir',map:'Mapa',lose:'Ups!',loseTxt:'T\'has quedat sense vides',revive:'+1 vida ▶',retry:'Tornar-hi',daily:'Regal diari',dailyTxt:'Torna demà!',collect:'Recollir!',pause:'Pausa',resume:'Continuar',quit:'Tornar al mapa',tip1:'Toca un bitxet: surt corrent cap on mira',tip2:'Si en xoca un altre, perds una vida',combo:'Combo',noHints:'Mira un vídeo per tenir pistes'},
nl:{tag:'Haal alle beestjes eruit!',play:'SPELEN',hint:'Hint',restart:'Opnieuw',level:'Level',worlds:['Weide','Strand','Bos','Sneeuw','Ruimte'],win:['Top!','Perfect!','Geweldig!','Bravo!'],next:'Volgende',again:'Opnieuw',map:'Kaart',lose:'Oeps!',loseTxt:'Geen levens meer',revive:'+1 leven ▶',retry:'Opnieuw',daily:'Dagcadeau',dailyTxt:'Kom morgen terug!',collect:'Pakken!',pause:'Pauze',resume:'Verder',quit:'Naar kaart',tip1:'Tik een beestje: het rent zijn kant op',tip2:'Botst het, dan verlies je een leven',combo:'Combo',noHints:'Bekijk een video voor hints'},
pl:{tag:'Wypuść wszystkie robaczki!',play:'GRAJ',hint:'Podpowiedź',restart:'Od nowa',level:'Poziom',worlds:['Łąka','Plaża','Las','Śnieg','Kosmos'],win:['Super!','Idealnie!','Niesamowite!','Brawo!'],next:'Dalej',again:'Powtórz',map:'Mapa',lose:'Ups!',loseTxt:'Skończyły się życia',revive:'+1 życie ▶',retry:'Spróbuj',daily:'Prezent dnia',dailyTxt:'Wróć jutro!',collect:'Odbierz!',pause:'Pauza',resume:'Dalej',quit:'Do mapy',tip1:'Dotknij robaczka: ucieka tam, gdzie patrzy',tip2:'Jeśli uderzy w innego, tracisz życie',combo:'Combo',noHints:'Obejrzyj wideo, by dostać podpowiedzi'},
tr:{tag:'Tüm böcekleri çıkar!',play:'OYNA',hint:'İpucu',restart:'Yeniden',level:'Seviye',worlds:['Çayır','Plaj','Orman','Kar','Uzay'],win:['Harika!','Mükemmel!','İnanılmaz!','Bravo!'],next:'Sonraki',again:'Tekrar',map:'Harita',lose:'Hay aksi!',loseTxt:'Canın kalmadı',revive:'+1 can ▶',retry:'Tekrar dene',daily:'Günlük hediye',dailyTxt:'Yarın yine gel!',collect:'Al!',pause:'Duraklat',resume:'Devam',quit:'Haritaya dön',tip1:'Bir böceğe dokun: baktığı yöne koşar',tip2:'Başkasına çarparsa bir can kaybedersin',combo:'Kombo',noHints:'İpucu için video izle'},
ru:{tag:'Выпусти всех жучков!',play:'ИГРАТЬ',hint:'Подсказка',restart:'Заново',level:'Уровень',worlds:['Луг','Пляж','Лес','Снег','Космос'],win:['Отлично!','Идеально!','Невероятно!','Браво!'],next:'Дальше',again:'Ещё раз',map:'Карта',lose:'Ой!',loseTxt:'Жизни закончились',revive:'+1 жизнь ▶',retry:'Заново',daily:'Подарок дня',dailyTxt:'Возвращайся завтра!',collect:'Забрать!',pause:'Пауза',resume:'Продолжить',quit:'На карту',tip1:'Нажми на жучка: он убежит, куда смотрит',tip2:'Если врежется в другого — минус жизнь',combo:'Комбо',noHints:'Смотри видео для подсказок'},
ja:{tag:'ムシたちをぜんぶ外へ！',play:'あそぶ',hint:'ヒント',restart:'やり直し',level:'レベル',worlds:['草原','ビーチ','森','雪','宇宙'],win:['すごい！','パーフェクト！','最高！','ブラボー！'],next:'次へ',again:'もう一度',map:'マップ',lose:'あっ！',loseTxt:'ライフがなくなった',revive:'+1 ライフ ▶',retry:'リトライ',daily:'デイリーギフト',dailyTxt:'また明日！',collect:'受け取る！',pause:'ポーズ',resume:'つづける',quit:'マップへ',tip1:'ムシをタップ：見ている方へ走るよ',tip2:'ぶつかるとライフが減るよ',combo:'コンボ',noHints:'動画を見てヒントをゲット'},
ko:{tag:'벌레들을 모두 내보내세요!',play:'플레이',hint:'힌트',restart:'다시',level:'레벨',worlds:['초원','해변','숲','눈','우주'],win:['좋아요!','완벽해요!','대단해요!','브라보!'],next:'다음',again:'다시',map:'지도',lose:'앗!',loseTxt:'목숨이 없어요',revive:'+1 목숨 ▶',retry:'재도전',daily:'일일 선물',dailyTxt:'내일 또 와요!',collect:'받기!',pause:'일시정지',resume:'계속',quit:'지도로',tip1:'벌레를 탭: 보는 쪽으로 달려가요',tip2:'다른 벌레와 부딪히면 목숨을 잃어요',combo:'콤보',noHints:'영상을 보고 힌트 받기'},
zh:{tag:'把小虫子都放出去！',play:'开始',hint:'提示',restart:'重来',level:'关卡',worlds:['草原','海滩','森林','雪地','太空'],win:['真棒！','完美！','太厉害了！','好样的！'],next:'下一关',again:'再玩',map:'地图',lose:'哎呀！',loseTxt:'生命用完了',revive:'+1 生命 ▶',retry:'重试',daily:'每日礼物',dailyTxt:'明天再来！',collect:'领取！',pause:'暂停',resume:'继续',quit:'返回地图',tip1:'点小虫：它会朝看的方向跑',tip2:'撞到别的虫会失去一条命',combo:'连击',noHints:'看视频获得提示'}};
const LANG=(navigator.language||'es').slice(0,2), T=LANGS[LANG]||LANGS.en;
document.querySelectorAll('[data-t]').forEach(e=>{const v=T[e.dataset.t];if(typeof v==='string')e.textContent=v});

const PER=20, NLV=100;
const WORLDS=[{em:'🌼',bg:'linear-gradient(#8fd3ff,#d9f3ff 55%,#b8ec9a 55%,#8fd970)'},{em:'🏖️',bg:'linear-gradient(#5fc8ff,#bfeaff 50%,#ffe7a8 50%,#ffd27a)'},{em:'🍄',bg:'linear-gradient(#6fbf7a,#a9dfa0 55%,#5e9e55 55%,#3f7f3c)'},{em:'❄️',bg:'linear-gradient(#a7c8ff,#e9f2ff 55%,#ffffff 55%,#d8e8ff)'},{em:'🚀',bg:'radial-gradient(circle at 70% 20%,#5a3fb0,#1b1240 70%)'}];
const PAL=[['#ff6b8b','#d9466a'],['#ffb02e','#d58200'],['#4cd07d','#249c52'],['#4fb3ff','#2381cf'],['#b07cff','#7d4ad6'],['#ff8a4c','#d45f22'],['#2fd3c4','#16998d'],['#ff5fd1','#c4359f']];
const DX=[1,0,-1,0], DY=[0,1,0,-1];
const A=window.BroAudio; let soundOn=true; const sfx=k=>{if(soundOn&&A)try{A.effect(k)}catch(e){}};
const KEY='shoo-v1'; let save={stars:{},coins:0,hints:3,unlocked:1,daily:'',streak:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const totalStars=()=>Object.values(save.stars).reduce((a,b)=>a+b,0);

// ---------- level generator (seeded, always solvable) ----------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function maskFn(kind,W,H){const cx=(W-1)/2,cy=(H-1)/2;return(x,y)=>{const nx=(x-cx)/(W/2),ny=(y-cy)/(H/2);
  switch(kind){case 1:return nx*nx+ny*ny<=1.05;case 2:return Math.abs(nx)+Math.abs(ny)<=1.1;
  case 3:{const X=nx*1.1,Y=-ny*1.15+.25;return Math.pow(X*X+Y*Y-1,3)-X*X*Y*Y*Y<=0.05}
  case 4:return !(Math.abs(nx)<.34&&Math.abs(ny)<.34);case 5:return Math.abs(nx)<.4||Math.abs(ny)<.4;default:return true}}}
function makeLevel(i){const r=rng(7919*(i+1)+13), w=Math.floor(i/PER), k=i%PER;
  const base=3+Math.min(6,Math.floor(i/9)), W=Math.min(9,base+(r()<.5?0:1)), H=Math.min(12,Math.round(W*(1.15+r()*.3)));
  const kind=i<4?0:[0,1,2,3,4,5][Math.floor(r()*6)];
  const inM=maskFn(kind,W,H), act=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)act.push(inM(x,y)?1:0);
  const longP=i<6?0:Math.min(.45,.1+i*.004), dens=i<3?.5+i*.12:Math.min(.97,.78+i*.003);
  const occ=new Int16Array(W*H).fill(-1), P=[];
  const order=[...Array(W*H).keys()].sort(()=>r()-.5);
  for(const c of order){if(!act[c]||occ[c]>=0||r()>dens)continue;const x=c%W,y=(c/W)|0;let d=Math.floor(r()*4);
    const cells=[c];if(r()<longP){const tx=x-DX[d],ty=y-DY[d],t=ty*W+tx;if(tx>=0&&ty>=0&&tx<W&&ty<H&&act[t]&&occ[t]<0)cells.push(t)}
    const id=P.length;P.push({cells,d,col:Math.floor(r()*PAL.length)});cells.forEach(q=>occ[q]=id)}
  // make solvable with greedy removal; count rounds for difficulty
  const alive=new Set(P.map((_,i)=>i));let rounds=0;
  const free=(id,o)=>{const p=P[id];let x=p.cells[0]%W,y=(p.cells[0]/W)|0;for(;;){x+=DX[p.d];y+=DY[p.d];if(x<0||y<0||x>=W||y>=H)return true;const q=o[y*W+x];if(q>=0&&q!==id)return false}};
  let guard=0;while(alive.size&&guard++<5000){const fr=[...alive].filter(id=>free(id,occ));
    if(fr.length){rounds++;fr.forEach(id=>{alive.delete(id);P[id].cells.forEach(q=>occ[q]=-1)});continue}
    const ids=[...alive].sort(()=>r()-.5);let fixed=false;
    for(const id of ids){const p=P[id],d0=p.d;const opts=p.cells.length===1?[0,1,2,3].filter(d=>d!==d0).sort(()=>r()-.5):[(d0+2)%4];
      for(const d of opts){if(p.cells.length===2){p.cells.reverse()}p.d=d;if(free(id,occ)){fixed=true;break}if(p.cells.length===2){p.cells.reverse()}p.d=d0}if(fixed)break}
    if(!fixed){const id=ids[0];alive.delete(id);P[id].dead=1;P[id].cells.forEach(q=>occ[q]=-1)}}
  const pieces=P.filter(p=>!p.dead);
  return {W,H,act,pieces,rounds,world:w}}
const LV=[];const getLv=i=>LV[i]||(LV[i]=makeLevel(i));

// ---------- UI helpers ----------
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden'));$(id).classList.remove('hidden')}
function modal(h){$('card').innerHTML=h;$('modal').classList.remove('hidden')}
const closeModal=()=>$('modal').classList.add('hidden');
let tT;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('show'),1000)}
function bugHTML(len,col,s){const c=PAL[col];return `<div class="rot"><div class="b" style="--c:${c[0]};--d:${c[1]};left:${-(len-1)*100+6}%"></div><div class="eyes"><i></i><i></i></div><div class="mark" style="--d:${c[1]};border-width:${s*.12}px 0 ${s*.12}px ${s*.15}px"></div></div>`}
(function(){const t=$('tbugs');[0,1,2,3].forEach(k=>{const e=document.createElement('div');e.className='bug';e.style.position='relative';e.innerHTML=bugHTML(1,[0,3,2,1][k],62);e.querySelector('.rot').style.transform=`rotate(${[0,90,180,270][k]}deg)`;t.appendChild(e)})})();

// ---------- map ----------
let scrollW=0;
function openMap(){show('map');document.getElementById('app').style.setProperty('--bg',WORLDS[0].bg);$('mapStars').textContent=totalStars();$('mapCoins').textContent=save.coins;const W=$('worlds');W.innerHTML='';
  WORLDS.forEach((wd,w)=>{const f=w*PER;let st=0;for(let k=0;k<PER;k++)st+=save.stars['L'+(f+k)]||0;const d=document.createElement('div');d.className='wcard'+(f>=save.unlocked?' locked':'');d.style.background=`linear-gradient(135deg,#fff 55%,${['#d7f5c8','#fff0c2','#d5efc9','#e3eeff','#e3d9ff'][w]})`;
    d.innerHTML=`<div class="wtop"><span class="em">${wd.em}</span><b>${T.worlds[w]}</b><span class="ws">⭐ ${st}/${PER*3}</span></div><div class="lvls"></div>`;const g=d.querySelector('.lvls');
    for(let k=0;k<PER;k++){const i=f+k,b=document.createElement('button'),s=save.stars['L'+i]||0,lk=i>=save.unlocked;b.className='lv'+(lk?' lock':'')+(i===save.unlocked-1?' cur':'');b.innerHTML=lk?'🔒':`${i+1}<small>${'★'.repeat(s)}</small>`;b.onclick=()=>{if(!lk)start(i)};g.appendChild(b)}
    W.appendChild(d);if(w===scrollW)setTimeout(()=>{const c=d.querySelector('.cur');(c||d).scrollIntoView({block:'center'})},60)})}

// ---------- play ----------
let L,cur=0,occ,pieces,els,lives,mist,left,busy=0,lastRun=0,combo=0,winsAd=0,S=40;
function start(i){cur=i;L=getLv(i);const w=L.world;document.getElementById('app').style.setProperty('--bg',WORLDS[w].bg);show('play');
  if(soundOn&&A){if(!A.active)A.enable(true);A.setWorld(w%8)}
  $('lvlName').textContent=`${WORLDS[w].em} ${T.level} ${i+1}`;lives=3;mist=0;combo=0;busy=0;pieces=L.pieces.map(p=>({cells:p.cells.slice(),d:p.d,col:p.col,gone:0}));left=pieces.length;
  occ=new Int16Array(L.W*L.H).fill(-1);pieces.forEach((p,id)=>p.cells.forEach(c=>occ[c]=id));
  hearts();build();$('tip').textContent=i<2?(i===0?T.tip1:T.tip2):'';$('hints').textContent=save.hints;prog()}
function hearts(){$('hearts').innerHTML=[0,1,2].map(k=>`<span class="${k<lives?'':'off'}">❤️</span>`).join('')}
function prog(){$('progFill').style.width=((1-left/pieces.length)*100)+'%'}
function build(){const B=$('board'),wr=$('boardWrap').getBoundingClientRect();S=Math.floor(Math.min((wr.width-28)/L.W,(wr.height-28)/L.H,68));
  B.style.width=(L.W*S+16)+'px';B.style.height=(L.H*S+16)+'px';B.innerHTML='';
  for(let c=0;c<L.W*L.H;c++)if(L.act[c]){const e=document.createElement('div');e.className='cell';Object.assign(e.style,{left:(8+(c%L.W)*S+3)+'px',top:(8+((c/L.W)|0)*S+3)+'px',width:(S-6)+'px',height:(S-6)+'px'});B.appendChild(e)}
  els=pieces.map((p,id)=>{if(p.gone)return null;const e=document.createElement('div');e.className='bug idle';const h=p.cells[0];
    Object.assign(e.style,{left:(8+(h%L.W)*S)+'px',top:(8+((h/L.W)|0)*S)+'px',width:S+'px',height:S+'px'});e.innerHTML=bugHTML(p.cells.length,p.col,S);
    e.querySelector('.rot').style.transform=`rotate(${p.d*90}deg)`;e.querySelector('.b').style.animationDelay=(-Math.random()*2.4)+'s';e.onpointerdown=ev=>{ev.preventDefault();tap(id)};B.appendChild(e);return e})}
function pathInfo(id){const p=pieces[id];let x=p.cells[0]%L.W,y=(p.cells[0]/L.W)|0,n=0;for(;;){x+=DX[p.d];y+=DY[p.d];if(x<0||y<0||x>=L.W||y>=L.H)return{free:true,n};const q=occ[y*L.W+x];if(q>=0&&q!==id)return{free:false,n,hit:q};n++}}
function tap(id){const p=pieces[id];if(p.gone||busy>3)return;const e=els[id];e.classList.remove('hint');const info=pathInfo(id);
  if(info.free){p.gone=1;p.cells.forEach(c=>occ[c]=-1);left--;prog();sfx('swap');const far=(Math.max(L.W,L.H)+3)*S;
    e.classList.remove('idle');e.style.pointerEvents='none';const dx=DX[p.d]*far,dy=DY[p.d]*far;
    e.animate([{transform:'translate(0,0)'},{transform:`translate(${DX[p.d]*-6}px,${DY[p.d]*-6}px) scale(1.1,.9)`,offset:.15},{transform:`translate(${dx}px,${dy}px)`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:620,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'}).onfinish=()=>e.remove();
    puffs(e,PAL[p.col][0]);const now=performance.now();combo=now-lastRun<1300?combo+1:1;lastRun=now;if(combo>=3&&combo%3===0){toast(`${T.combo} ×${combo}!`);save.coins+=combo;sfx('crystal')}
    if(left===0)setTimeout(win,650);return}
  // bump
  mist++;lives--;hearts();$('hearts').classList.remove('shake');void $('hearts').offsetWidth;$('hearts').classList.add('shake');sfx('impact');if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}
  busy++;const dist=info.n*S+S*.35;e.animate([{transform:'translate(0,0)'},{transform:`translate(${DX[p.d]*dist}px,${DY[p.d]*dist}px)`,offset:.45},{transform:`translate(${DX[p.d]*(dist-S*.2)}px,${DY[p.d]*(dist-S*.2)}px)`,offset:.6},{transform:'translate(0,0)'}],{duration:520,easing:'ease-out'}).onfinish=()=>busy--;
  const h=els[info.hit];if(h){h.classList.add('angry');setTimeout(()=>{h.classList.remove('angry');h.animate([{transform:'rotate(0)'},{transform:'rotate(-10deg)'},{transform:'rotate(10deg)'},{transform:'rotate(0)'}],{duration:300})},220);setTimeout(()=>h.classList.remove('angry'),900)}
  if(lives<=0)setTimeout(lose,600)}
function puffs(e,col){const B=$('board'),r=e.getBoundingClientRect(),b=B.getBoundingClientRect();for(let k=0;k<8;k++){const s=document.createElement('i');s.className='puff';s.style.background=k%2?'#fff':col;s.style.left=(r.left-b.left+r.width/2)+'px';s.style.top=(r.top-b.top+r.height/2)+'px';B.appendChild(s);const a=Math.random()*6.28,d=20+Math.random()*30;s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*d-7}px,${Math.sin(a)*d-7}px) scale(.2)`,opacity:0}],{duration:450}).onfinish=()=>s.remove()}}
function win(){const stars=3-Math.min(2,mist),k='L'+cur,prev=save.stars[k]||0;save.stars[k]=Math.max(prev,stars);const bonus=stars*5+(prev?0:10);save.coins+=bonus;save.unlocked=Math.max(save.unlocked,Math.min(NLV,cur+2));persist();sfx('victory');
  modal(`<div style="font-size:64px">${WORLDS[L.world].em}</div><h2>${T.win[Math.floor(Math.random()*4)]}</h2><div class="stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">★</span>`).join('')}</div><p>🪙 +${bonus}</p><div class="col"><button class="btn green" id="dblB">🪙 ×2 ▶</button><button class="btn big" id="nextB">${T.next}</button><div class="row"><button class="btn ghost" id="againB">${T.again}</button><button class="btn ghost" id="mapB">${T.map}</button></div></div>`);
  $('nextB').onclick=()=>{closeModal();cur+1<NLV?start(cur+1):openMap()};$('againB').onclick=()=>{closeModal();start(cur)};$('mapB').onclick=()=>{closeModal();scrollW=L.world;openMap()};
  $('dblB').onclick=()=>{const b=$('dblB');if(b.disabled)return;b.disabled=true;b.style.opacity=.5;const g=()=>{save.coins+=bonus;persist();toast('🪙 +'+bonus)};window.BroboxAds&&BroboxAds.rewarded?BroboxAds.rewarded(g):g()};
  if(++winsAd>=3&&window.BroboxAds&&BroboxAds.interstitial){winsAd=0;try{BroboxAds.interstitial()}catch(e){}}}
function lose(){sfx('impact');modal(`<div style="font-size:64px">😵</div><h2>${T.lose}</h2><p>${T.loseTxt}</p><div class="col"><button class="btn green" id="revB">${T.revive}</button><button class="btn" id="retB">${T.retry}</button><button class="btn ghost" id="mapB">${T.map}</button></div>`);
  $('revB').onclick=()=>{const g=()=>{lives=1;hearts();closeModal()};window.BroboxAds&&BroboxAds.rewarded?BroboxAds.rewarded(g):g()};$('retB').onclick=()=>{closeModal();start(cur)};$('mapB').onclick=()=>{closeModal();scrollW=L.world;openMap()}}
function freeOne(){for(let id=0;id<pieces.length;id++)if(!pieces[id].gone&&pathInfo(id).free)return id;return -1}
$('hintBtn').onclick=()=>{const go=()=>{const id=freeOne();if(id>=0){els[id].classList.add('hint');sfx('crystal')}};if(save.hints>0){save.hints--;persist();$('hints').textContent=save.hints;go()}else if(window.BroboxAds&&BroboxAds.rewarded){toast(T.noHints);BroboxAds.rewarded(()=>{save.hints+=2;persist();$('hints').textContent=save.hints;go()})}else go()};
$('restartBtn').onclick=()=>start(cur);
$('pauseBtn').onclick=()=>{modal(`<h2>${T.pause}</h2><div class="col"><button class="btn big" id="resB">${T.resume}</button><button class="btn ghost" id="quitB">${T.quit}</button></div>`);$('resB').onclick=closeModal;$('quitB').onclick=()=>{closeModal();scrollW=L.world;openMap()}};
$('playBtn').onclick=()=>{if(soundOn&&A&&!A.active)A.enable(true);scrollW=Math.floor((save.unlocked-1)/PER);openMap()};
$('mapBack').onclick=()=>{document.getElementById('app').style.removeProperty('--bg');show('title')};
$('soundBtn').onclick=()=>{soundOn=!soundOn;if(A)A.enable(soundOn);$('soundBtn').style.opacity=soundOn?1:.4};
$('tCoins').textContent=save.coins;
function daily(){const d=new Date().toISOString().slice(0,10);if(save.daily===d)return;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);save.streak=save.daily===y?Math.min(7,save.streak+1):1;save.daily=d;const c=5*save.streak;
  modal(`<div style="font-size:60px">🎁</div><h2>${T.daily}</h2><div class="days">${[1,2,3,4,5,6,7].map(n=>`<div class="${n<=save.streak?'on':''}">${n}<br>🪙${5*n}</div>`).join('')}</div><p>🪙 +${c} · 💡 +1</p><p>${T.dailyTxt}</p><div class="col"><button class="btn big" id="dOk">${T.collect}</button></div>`);
  $('dOk').onclick=()=>{save.coins+=c;save.hints++;persist();$('tCoins').textContent=save.coins;sfx('crystal');closeModal()}}
daily();
addEventListener('resize',()=>{if(L&&!$('play').classList.contains('hidden'))build()});
if(location.hash==='#test')window.__test={start,tap,freeOne,state:()=>({left,lives,mist}),lv:i=>{const l=getLv(i);return{W:l.W,H:l.H,n:l.pieces.length,r:l.rounds}}};
})();
