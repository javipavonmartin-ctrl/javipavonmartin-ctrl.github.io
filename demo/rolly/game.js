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
 {em:'🍭',bg:'linear-gradient(#ffd1e6,#fff0f7)',wall:'#b98cf5',wallD:'#8f5fd6',floor:'#fff7fb',paint:['#ff5fa2','#ffa3c9'],ball:['#9b7bff','#6a4bff'],card:'#ffe0ef'},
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

const EXTRA={
es:{left:'Quedan',out:'¡Sin movimientos!',outTxt:'Te has quedado sin movimientos',plus3:'+3 movimientos ▶',retry:'Reintentar',mud:'🟤 Barro: Rolly se frena al pisarlo',arrow:'➡️ Flechas: cambian la dirección de Rolly',portal:'🌀 Portales: entra por uno y sale por el otro',crack:'🧊 Este suelo se rompe: solo se puede pisar una vez',plan:'¡Piensa! Tienes movimientos limitados'},
en:{left:'Left',out:'Out of moves!',outTxt:'You ran out of moves',plus3:'+3 moves ▶',retry:'Retry',mud:'🟤 Mud: Rolly stops when it lands on it',arrow:'➡️ Arrows change Rolly’s direction',portal:'🌀 Portals: go in one, come out the other',crack:'🧊 This floor breaks: you can only roll on it once',plan:'Think ahead! Moves are limited'},
fr:{left:'Reste',out:'Plus de coups !',outTxt:'Tu n’as plus de coups',plus3:'+3 coups ▶',retry:'Réessayer',mud:'🟤 Boue : Rolly s’arrête dessus',arrow:'➡️ Les flèches changent la direction',portal:'🌀 Portails : entre dans l’un, sors par l’autre',crack:'🧊 Ce sol se casse : un seul passage',plan:'Réfléchis ! Coups limités'},
de:{left:'Übrig',out:'Keine Züge mehr!',outTxt:'Du hast keine Züge mehr',plus3:'+3 Züge ▶',retry:'Nochmal',mud:'🟤 Schlamm: Rolly bleibt darauf stehen',arrow:'➡️ Pfeile ändern die Richtung',portal:'🌀 Portale: rein in eins, raus aus dem anderen',crack:'🧊 Dieser Boden bricht: nur einmal befahrbar',plan:'Denk nach! Züge sind begrenzt'},
it:{left:'Restano',out:'Mosse finite!',outTxt:'Hai finito le mosse',plus3:'+3 mosse ▶',retry:'Riprova',mud:'🟤 Fango: Rolly si ferma sopra',arrow:'➡️ Le frecce cambiano direzione',portal:'🌀 Portali: entri da uno ed esci dall’altro',crack:'🧊 Questo pavimento si rompe: un solo passaggio',plan:'Pensa! Le mosse sono limitate'},
pt:{left:'Restam',out:'Sem jogadas!',outTxt:'Ficaste sem jogadas',plus3:'+3 jogadas ▶',retry:'Tentar de novo',mud:'🟤 Lama: o Rolly para em cima',arrow:'➡️ As setas mudam a direção',portal:'🌀 Portais: entra num, sai pelo outro',crack:'🧊 Este chão parte-se: só uma passagem',plan:'Pensa! Jogadas limitadas'}};
EXTRA.ca={"left": "Queden", "out": "Sense moviments!", "outTxt": "T’has quedat sense moviments", "plus3": "+3 moviments ▶", "retry": "Tornar-hi", "mud": "🟤 Fang: el Rolly s’hi atura", "arrow": "➡️ Les fletxes canvien la direcció", "portal": "🌀 Portals: entra per un i surt per l’altre", "crack": "🧊 Aquest terra es trenca: només un pas", "plan": "Pensa! Moviments limitats"};EXTRA.nl={"left": "Over", "out": "Geen zetten meer!", "outTxt": "Je zetten zijn op", "plus3": "+3 zetten ▶", "retry": "Opnieuw", "mud": "🟤 Modder: Rolly stopt erop", "arrow": "➡️ Pijlen veranderen de richting", "portal": "🌀 Portalen: erin bij de ene, eruit bij de andere", "crack": "🧊 Deze vloer breekt: één keer erover", "plan": "Denk vooruit! Zetten zijn beperkt"};EXTRA.pl={"left": "Zostało", "out": "Brak ruchów!", "outTxt": "Skończyły się ruchy", "plus3": "+3 ruchy ▶", "retry": "Spróbuj", "mud": "🟤 Błoto: Rolly się zatrzymuje", "arrow": "➡️ Strzałki zmieniają kierunek", "portal": "🌀 Portale: wchodzisz jednym, wychodzisz drugim", "crack": "🧊 Ta podłoga pęka: tylko raz", "plan": "Myśl! Ruchy są ograniczone"};EXTRA.tr={"left": "Kalan", "out": "Hamle kalmadı!", "outTxt": "Hamlelerin bitti", "plus3": "+3 hamle ▶", "retry": "Tekrar dene", "mud": "🟤 Çamur: Rolly üstünde durur", "arrow": "➡️ Oklar yönü değiştirir", "portal": "🌀 Portallar: birinden gir, diğerinden çık", "crack": "🧊 Bu zemin kırılır: tek geçiş", "plan": "Düşün! Hamleler sınırlı"};EXTRA.ru={"left": "Осталось", "out": "Ходы кончились!", "outTxt": "У тебя закончились ходы", "plus3": "+3 хода ▶", "retry": "Заново", "mud": "🟤 Грязь: Ролли на ней останавливается", "arrow": "➡️ Стрелки меняют направление", "portal": "🌀 Порталы: входишь в один — выходишь из другого", "crack": "🧊 Этот пол ломается: только один проход", "plan": "Думай! Ходы ограничены"};EXTRA.ja={"left": "のこり", "out": "手数がない！", "outTxt": "手数がなくなった", "plus3": "+3 手 ▶", "retry": "リトライ", "mud": "🟤 どろ：Rollyが止まる", "arrow": "➡️ 矢印で向きが変わる", "portal": "🌀 ワープ：入ると反対から出る", "crack": "🧊 こわれる床：1回しか通れない", "plan": "考えよう！手数は限られている"};EXTRA.ko={"left": "남은", "out": "이동이 없어요!", "outTxt": "이동 횟수를 다 썼어요", "plus3": "+3 이동 ▶", "retry": "재도전", "mud": "🟤 진흙: Rolly가 멈춰요", "arrow": "➡️ 화살표가 방향을 바꿔요", "portal": "🌀 포털: 하나로 들어가 다른 곳으로 나와요", "crack": "🧊 깨지는 바닥: 한 번만 지나가요", "plan": "생각하세요! 이동은 제한돼요"};EXTRA.zh={"left": "剩余", "out": "步数用完了！", "outTxt": "你的步数用完了", "plus3": "+3 步 ▶", "retry": "重试", "mud": "🟤 泥巴：Rolly 会停下", "arrow": "➡️ 箭头会改变方向", "portal": "🌀 传送门：从一个进，另一个出", "crack": "🧊 会碎的地板：只能走一次", "plan": "动动脑！步数有限"};
const X=k=>((EXTRA[(navigator.language||'es').slice(0,2)]||{})[k])||EXTRA.en[k];
document.querySelectorAll('[data-t=left]').forEach(e=>e.textContent=X('left'));
const E=window.RollyEngine,LV=[];
function getLv(i){if(LV[i])return LV[i];const d=ROLLY_LEVELS[i],t=d.t.split('').map(Number),a=new Array(t.length).fill(0);for(const k in d.a)a[+k]=d.a[k];
 const L={W:d.W,H:d.H,t,a,start:d.start,par:d.par,world:d.world,total:t.filter(v=>v).length};L.limit=d.par+Math.max(1,4-Math.floor(i/25));
 const has=v=>t.includes(v);L.intro=[has(5)&&'crack',has(4)&&'portal',has(3)&&'arrow',has(2)&&'mud'].filter(Boolean);return LV[i]=L}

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
const cv=$('cv'),cx=cv.getContext('2d');let L,cur=0,st,moves,hist,anim=null,S=40,ox=0,oy=0,dpr=1,parts=[],squash=0,hintDir=-1,winsAd=0,shake=0,paintT,lastD=1,pops=[];
function start(i){cur=i;L=getLv(i);setBg(WORLDS[L.world].bg);show('play');if(soundOn&&A){if(!A.active)A.enable(true);A.setWorld(L.world%8)}
 $('lvlName').textContent=`${WORLDS[L.world].em} ${T.level} ${i+1}`;st=E.init(L);paintT=new Float32Array(L.W*L.H);paintT[L.start]=1;moves=0;hist=[];anim=null;parts=[];pops=[];hintDir=-1;
 const seen=save.seen||(save.seen={});const nw=L.intro.find(k=>!seen[k]);let tip=i===0?T.tip1:i===1?T.tip2:'';if(nw){seen[nw]=1;persist();tip=X(nw)}else if(i===2)tip=X('plan');$('tip').textContent=tip;
 $('hints').textContent=save.hints;layout();hud()}
function hud(){const left=L.limit-moves;$('moves').textContent=left;$('moves').parentElement.style.background=left<=1?'#ffdede':'';$('progFill').style.width=(st.n/L.total*100)+'%'}
function layout(){const r=$('boardWrap').getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;cv.style.width=r.width+'px';cv.style.height=r.height+'px';
 S=Math.floor(Math.min((r.width-16)/L.W,(r.height-24)/L.H,58));ox=(r.width-S*L.W)/2;oy=(r.height-S*L.H)/2;paintGrad=null}
function rr(x,y,w,h,rad){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,rad):cx.rect(x,y,w,h)}
const cxy=c=>[(c%L.W+.5)*S,(((c/L.W)|0)+.5)*S];
let paintGrad=null;
function drawTile(c,t,wd){const x=(c%L.W)*S,y=((c/L.W)|0)*S,tp=L.t[c];
 const broken=tp===5&&st.painted[c]&&c!==st.pos&&!(anim&&anim.upto<anim.path.length&&anim.path.slice(0,anim.upto).slice(-1)[0]===c);
 if(broken){cx.fillStyle='#2a2238';rr(x+2,y+2,S-4,S-4,S*.25);cx.fill();cx.strokeStyle='rgba(255,255,255,.12)';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+S*.3,y+S*.3);cx.lineTo(x+S*.55,y+S*.5);cx.lineTo(x+S*.4,y+S*.72);cx.stroke();return}
 cx.fillStyle=wd.floor;cx.fillRect(x-.5,y-.5,S+1,S+1);
 if(st.painted[c]){const k=Math.min(1,(t-paintT[c])/220);cx.fillStyle=paintGrad||(paintGrad=(()=>{const g=cx.createLinearGradient(0,0,0,L.H*S);g.addColorStop(0,wd.paint[1]);g.addColorStop(1,wd.paint[0]);return g})());const m=(1-k)*S*.5;if(k>=1)cx.fillRect(x-.5,y-.5,S+1,S+1);else{rr(x+m,y+m,S-2*m,S-2*m,S*.3*(1-k));cx.fill()}}
 else if(tp===1){cx.fillStyle='rgba(0,0,0,.06)';cx.beginPath();cx.arc(x+S/2,y+S/2,S*.07,0,7);cx.fill()}
 const mx=x+S/2,my=y+S/2;
 if(tp===2){cx.fillStyle='#8a5a32';cx.beginPath();for(let q=0;q<9;q++){const an=q/9*6.283,rr2=S*(.32+.06*Math.sin(q*2.3));q?cx.lineTo(mx+Math.cos(an)*rr2,my+Math.sin(an)*rr2):cx.moveTo(mx+Math.cos(an)*rr2,my+Math.sin(an)*rr2)}cx.closePath();cx.fill();cx.fillStyle='#a87444';cx.beginPath();cx.arc(mx-S*.08,my-S*.08,S*.12,0,7);cx.fill();cx.fillStyle='rgba(255,255,255,.35)';cx.beginPath();cx.arc(mx+S*.1,my-S*.12,S*.05,0,7);cx.fill()}
 if(tp===3){const d=L.a[c];cx.save();cx.translate(mx,my);cx.rotate(d*Math.PI/2);cx.fillStyle='rgba(255,170,0,.25)';rr(-S*.38,-S*.38,S*.76,S*.76,S*.18);cx.fill();const b=Math.sin(t/180)*S*.05;cx.fillStyle='#ff9f1c';cx.strokeStyle='#fff';cx.lineWidth=S*.05;
  for(const o of[-.14,.12]){cx.beginPath();cx.moveTo(-S*.16+o*S+b,-S*.2);cx.lineTo(S*.06+o*S+b,0);cx.lineTo(-S*.16+o*S+b,S*.2);cx.lineWidth=S*.1;cx.strokeStyle='#ff9f1c';cx.lineCap='round';cx.lineJoin='round';cx.stroke()}cx.restore()}
 if(tp===4){const pid=Math.min(c,L.a[c]),hue=(pid*67)%360;cx.save();cx.translate(mx,my);cx.rotate(t/500);for(let q=0;q<3;q++){cx.strokeStyle=`hsla(${hue},90%,${55+q*12}%,.95)`;cx.lineWidth=S*.07;cx.beginPath();cx.arc(0,0,S*(.34-q*.09),q*2,q*2+4.4);cx.stroke()}cx.fillStyle=`hsl(${hue},90%,30%)`;cx.beginPath();cx.arc(0,0,S*.09,0,7);cx.fill();cx.restore()}
 if(tp===5&&!st.painted[c]){cx.fillStyle='#cfe9ff';rr(x+3,y+3,S-6,S-6,S*.2);cx.fill();cx.strokeStyle='#8fb7dc';cx.lineWidth=2;cx.beginPath();cx.moveTo(x+S*.25,y+S*.3);cx.lineTo(x+S*.48,y+S*.48);cx.lineTo(x+S*.38,y+S*.7);cx.moveTo(x+S*.48,y+S*.48);cx.lineTo(x+S*.74,y+S*.42);cx.stroke()}}
function draw(t){const wd=WORLDS[L.world];cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,cv.width,cv.height);let sx=0,sy=0;if(shake>0){sx=(Math.random()-.5)*shake;sy=(Math.random()-.5)*shake;shake*=.85;if(shake<.3)shake=0}cx.translate(ox+sx,oy+sy);
 // advance animation
 let bx,by,stx=1,sty=1;
 if(anim){const el=t-anim.t0,stepT=anim.stepT;const fpos=Math.min(anim.path.length,el/stepT);const upto=Math.floor(fpos+.001);
  for(let q=anim.upto;q<upto;q++){const c=anim.path[q];if(!anim.prevPainted[c]&&!st._shown[c]){st._shown[c]=1;paintT[c]=t;sfx('tile');anim.count++}}anim.upto=upto;
  const i0=Math.max(0,Math.floor(fpos)-1),fromC=Math.floor(fpos)===0?anim.from:anim.path[Math.floor(fpos)-1],toC=anim.path[Math.min(anim.path.length-1,Math.floor(fpos))];
  const [fx,fy]=cxy(fromC),[tx,ty]=cxy(toC),f=fpos-Math.floor(fpos),adj=Math.abs(fromC%L.W-toC%L.W)+Math.abs(((fromC/L.W)|0)-((toC/L.W)|0))<=1;
  if(adj){bx=fx+(tx-fx)*f;by=fy+(ty-fy)*f}else{bx=f<.5?fx:tx;by=f<.5?fy:ty}
  const horiz=Math.abs(tx-fx)>Math.abs(ty-fy);stx=horiz?1.16:.88;sty=horiz?.88:1.16;if(Math.random()<.5)parts.push({x:bx,y:by,vx:(Math.random()-.5)*1.5,vy:(Math.random()-.5)*1.5,l:.7,s:S*.12,c:wd.paint[1]});
  if(fpos>=anim.path.length){finishMove(t,bx,by)}}
 else{[bx,by]=cxy(st.pos)}
 // board
 cx.fillStyle=wd.wallD;rr(-6,-2,L.W*S+12,L.H*S+12,S*.4);cx.fill();cx.fillStyle=wd.wall;rr(-6,-6,L.W*S+12,L.H*S+12,S*.4);cx.fill();
 const view=anim?anim.view:st.painted;const save0=st.painted;if(anim)st.painted=anim.view;
 for(let c=0;c<L.W*L.H;c++)if(L.t[c])drawTile(c,t,wd);
 st.painted=save0;
 cx.fillStyle='rgba(0,0,0,.10)';for(let c=0;c<L.W*L.H;c++){if(!L.t[c])continue;const x=(c%L.W)*S,y=((c/L.W)|0)*S;if(c-L.W<0||!L.t[c-L.W])cx.fillRect(x,y,S,S*.12);if(c%L.W===0||!L.t[c-1])cx.fillRect(x,y,S*.08,S)}
 if(hintDir>=0&&!anim){const a=hintDir*Math.PI/2,b=Math.sin(t/150)*S*.12;cx.save();cx.translate(bx+Math.cos(a)*(S*.85+b),by+Math.sin(a)*(S*.85+b));cx.rotate(a);cx.fillStyle='#fff';cx.strokeStyle=wd.paint[0];cx.lineWidth=3;cx.beginPath();cx.moveTo(S*.3,0);cx.lineTo(-S*.15,-S*.25);cx.lineTo(-S*.15,S*.25);cx.closePath();cx.fill();cx.stroke();cx.restore()}
 parts=parts.filter(p=>p.l>0);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.15;p.l-=.03;cx.globalAlpha=Math.max(0,Math.min(1,p.l));cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,Math.max(.1,p.s*p.l),0,7);cx.fill()}cx.globalAlpha=1;
 pops=pops.filter(p=>t-p.t0<900);for(const p of pops){const k=(t-p.t0)/900;cx.globalAlpha=1-k;cx.font=`900 ${Math.round(S*.55)}px system-ui`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText(p.txt,p.x,p.y-k*S);cx.fillStyle=wd.paint[0];cx.fillText(p.txt,p.x,p.y-k*S)}cx.globalAlpha=1;
 if(squash>0){const k=Math.sin(squash*Math.PI)*.22;if(DX[lastD]){stx=1-k;sty=1+k}else{stx=1+k;sty=1-k}squash=Math.max(0,squash-.08)}
 cx.save();cx.translate(bx,by);cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(0,S*.3,S*.3,S*.1,0,0,7);cx.fill();cx.scale(stx,sty);
 const R=S*.36,g=cx.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);g.addColorStop(0,'#ffffff');g.addColorStop(.25,wd.ball[0]);g.addColorStop(1,wd.ball[1]);cx.fillStyle=g;cx.beginPath();cx.arc(0,0,R,0,7);cx.fill();cx.strokeStyle='rgba(0,0,0,.15)';cx.lineWidth=2;cx.stroke();
 const lx=DX[lastD]*R*.22,ly=DY[lastD]*R*.22,blink=(t%3200)<120;cx.fillStyle='#fff';for(const s of[-1,1]){cx.beginPath();cx.ellipse(lx+s*R*.3,ly-R*.08,R*.2,blink?R*.04:R*.24,0,0,7);cx.fill()}
 if(!blink){cx.fillStyle='#1b1b2f';for(const s of[-1,1]){cx.beginPath();cx.arc(lx*1.4+s*R*.3,ly*1.4-R*.04,R*.11,0,7);cx.fill()}}
 cx.strokeStyle='#1b1b2f';cx.lineWidth=2;cx.beginPath();cx.arc(lx,ly+R*.28,R*.16,.2,Math.PI-.2);cx.stroke();cx.fillStyle='rgba(255,120,150,.5)';for(const s of[-1,1]){cx.beginPath();cx.arc(lx+s*R*.55,ly+R*.22,R*.1,0,7);cx.fill()}
 cx.restore()}
function move(d){if(anim||!L||$('play').classList.contains('hidden')||!$('modal').classList.contains('hidden'))return;if(moves>=L.limit){outOfMoves();return}
 const ns=E.apply(L,st,d);if(!ns){shake=2;sfx('impact');return}
 hist.push({st,moves});moves++;hintDir=-1;lastD=d;$('tip').textContent='';
 const view=st.painted.slice();st._shown=new Uint8Array(L.W*L.H);const prev=st.painted;
 anim={from:st.pos,path:ns.path,t0:performance.now(),stepT:Math.max(38,Math.min(70,420/ns.path.length)),upto:0,ns,prevPainted:prev,view,count:0};
 // painted view grows as ball passes
 anim.view=new Proxy(view,{get:(o,k)=>{if(typeof k==='string'&&/^\d+$/.test(k)){const c=+k;return o[c]||(st._shown&&st._shown[c])?1:0}return o[k]}});
 sfx('swap');hud()}
function finishMove(t,bx,by){const ns=anim.ns,d=ns.d,n=anim.count;anim=null;st={pos:ns.pos,painted:ns.painted,n:ns.n};lastD=d;squash=1;shake=4;sfx('land');
 for(let q=0;q<10;q++)parts.push({x:bx+DX[d]*S*.4,y:by+DY[d]*S*.4,vx:(Math.random()-.5)*4-DX[d]*2,vy:(Math.random()-.5)*4-DY[d]*2-1,l:1,s:S*.1,c:q%2?'#fff':WORLDS[L.world].paint[0]});
 if(n>=5){pops.push({txt:'+'+n,x:bx,y:by-S*.4,t0:t});if(n>=8)sfx('crystal')}
 hud();if(st.n===L.total)setTimeout(win,350);else if(moves>=L.limit)setTimeout(outOfMoves,500)}
function outOfMoves(){sfx('impact');modal(`<div style="font-size:60px">😵</div><h2>${X('out')}</h2><p>${X('outTxt')}</p><div class="col"><button class="btn green" id="m3">${X('plus3')}</button><button class="btn" id="rt">${X('retry')}</button><button class="btn ghost" id="mp">${T.map}</button></div>`);
 $('m3').onclick=()=>{const g=()=>{L.limit+=3;closeModal();hud()};window.BroboxAds&&BroboxAds.rewarded?BroboxAds.rewarded(g):g()};$('rt').onclick=()=>{closeModal();start(cur)};$('mp').onclick=()=>{closeModal();scrollW=L.world;openMap()}}
let tStart=null;cv.addEventListener('pointerdown',e=>{tStart={x:e.clientX,y:e.clientY}});addEventListener('pointerup',e=>{if(!tStart)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;tStart=null;if(Math.hypot(dx,dy)<18)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))});
addEventListener('pointermove',e=>{if(!tStart)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;if(Math.hypot(dx,dy)>40){tStart=null;move(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))}});
addEventListener('keydown',e=>{const k={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3}[e.key];if(k!==undefined)move(k)});
function win(){const stars=moves<=L.par?3:moves<=L.par+1?2:1,k='L'+cur,prev=save.stars[k]||0;save.stars[k]=Math.max(prev,stars);const bonus=stars*5+(prev?0:10);save.coins+=bonus;save.unlocked=Math.max(save.unlocked,Math.min(NLV,cur+2));persist();sfx('victory');
 for(let q=0;q<60;q++)parts.push({x:L.W*S/2,y:L.H*S/2,vx:(Math.random()-.5)*12,vy:-Math.random()*10,l:1.4,s:5,c:['#ff5fa2','#ffd23f','#2fe0c5','#7d5cff','#fff'][q%5]});
 setTimeout(()=>{modal(`<div style="font-size:64px">${WORLDS[L.world].em}</div><h2>${T.win[Math.floor(Math.random()*4)]}</h2><div class="stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">★</span>`).join('')}</div><p>${T.moves} ${moves} / ${L.par} · 🪙 +${bonus}</p><div class="col"><button class="btn green" id="dblB">🪙 ×2 ▶</button><button class="btn big" id="nextB">${T.next}</button><div class="row"><button class="btn ghost" id="againB">${T.again}</button><button class="btn ghost" id="mapB">${T.map}</button></div></div>`);
 $('nextB').onclick=()=>{closeModal();cur+1<NLV?start(cur+1):openMap()};$('againB').onclick=()=>{closeModal();start(cur)};$('mapB').onclick=()=>{closeModal();scrollW=L.world;openMap()};
 $('dblB').onclick=()=>{const b=$('dblB');if(b.disabled)return;b.disabled=true;b.style.opacity=.5;const g=()=>{save.coins+=bonus;persist();toast('🪙 +'+bonus)};window.BroboxAds&&BroboxAds.rewarded?BroboxAds.rewarded(g):g()};
 if(++winsAd>=3&&window.BroboxAds&&BroboxAds.interstitial){winsAd=0;try{BroboxAds.interstitial()}catch(e){}}},700)}
$('undoBtn').onclick=()=>{if(anim||!hist.length)return;const h=hist.pop();st=h.st;moves=h.moves;hintDir=-1;hud();sfx('swap')};
$('restartBtn').onclick=()=>{if(!anim)start(cur)};
$('hintBtn').onclick=()=>{if(anim)return;const go=()=>{const s=E.solve(L,st,30000);hintDir=s&&s.length?s[0]:-1;if(hintDir<0)toast('↶ '+T.undo);sfx('crystal')};if(save.hints>0){save.hints--;persist();$('hints').textContent=save.hints;go()}else if(window.BroboxAds&&BroboxAds.rewarded){toast(T.noHints);BroboxAds.rewarded(()=>{save.hints+=2;persist();$('hints').textContent=save.hints;go()})}else go()};
$('pauseBtn').onclick=()=>{modal(`<h2>${T.pause}</h2><div class="col"><button class="btn big" id="resB">${T.resume}</button><button class="btn ghost" id="quitB">${T.quit}</button></div>`);$('resB').onclick=closeModal;$('quitB').onclick=()=>{closeModal();scrollW=L.world;openMap()}};
$('playBtn').onclick=()=>{if(soundOn&&A&&!A.active)A.enable(true);scrollW=Math.floor((save.unlocked-1)/PER);openMap()};
$('mapBack').onclick=()=>{setBg(WORLDS[0].bg);show('title')};
$('soundBtn').onclick=()=>{soundOn=!soundOn;if(A)A.enable(soundOn);$('soundBtn').style.opacity=soundOn?1:.4};
$('tCoins').textContent=save.coins;
// title hero: rolling ball painting a stripe
(function(){const h=$('heroCv'),c=h.getContext('2d');h.width=600;h.height=320;let t0=performance.now();function f(t){const k=((t-t0)/2400)%1;c.clearRect(0,0,600,320);c.fillStyle='#ffffffaa';c.beginPath();c.roundRect?c.roundRect(20,170,560,70,35):c.rect(20,170,560,70);c.fill();
 const x=60+k*480;const g=c.createLinearGradient(0,170,0,240);g.addColorStop(0,'#ffa3c9');g.addColorStop(1,'#ff5fa2');c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(30,178,x-30,54,27):c.rect(30,178,x-30,54);c.fill();
 c.save();c.translate(x,150+Math.abs(Math.sin(k*Math.PI*6))*-20);const R=56,gg=c.createRadialGradient(-20,-22,5,0,0,R);gg.addColorStop(0,'#fff');gg.addColorStop(.3,'#ffe066');gg.addColorStop(1,'#f5a400');c.fillStyle=gg;c.beginPath();c.arc(0,0,R,0,7);c.fill();
 c.fillStyle='#fff';for(const s of[-1,1]){c.beginPath();c.ellipse(10+s*17,-6,11,13,0,0,7);c.fill()}c.fillStyle='#1b1b2f';for(const s of[-1,1]){c.beginPath();c.arc(14+s*17,-4,6,0,7);c.fill()}c.strokeStyle='#1b1b2f';c.lineWidth=4;c.beginPath();c.arc(10,14,10,.2,Math.PI-.2);c.stroke();c.restore();
 if(!$('title').classList.contains('hidden'))requestAnimationFrame(f);else setTimeout(()=>requestAnimationFrame(f),500)}requestAnimationFrame(f)})();
function daily(){const d=new Date().toISOString().slice(0,10);if(save.daily===d)return;const y=new Date(Date.now()-864e5).toISOString().slice(0,10);save.streak=save.daily===y?Math.min(7,save.streak+1):1;save.daily=d;const c=5*save.streak;
 modal(`<div style="font-size:60px">🎁</div><h2>${T.daily}</h2><div class="days">${[1,2,3,4,5,6,7].map(n=>`<div class="${n<=save.streak?'on':''}">${n}<br>🪙${5*n}</div>`).join('')}</div><p>🪙 +${c} · 💡 +1</p><p>${T.dailyTxt}</p><div class="col"><button class="btn big" id="dOk">${T.collect}</button></div>`);
 $('dOk').onclick=()=>{save.coins+=c;save.hints++;persist();$('tCoins').textContent=save.coins;sfx('crystal');closeModal()}}
daily();
function loop(t){if(L&&!$('play').classList.contains('hidden'))draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop);
addEventListener('resize',()=>{if(L)layout()});
if(location.hash==='#test')window.__test={start,move,state:()=>({n:st.n,total:L.total,moves,par:L.par,limit:L.limit,anim:!!anim}),sol:()=>ROLLY_LEVELS[cur].sol.split('').map(Number),hint:()=>{const s=E.solve(L,st,30000);return s&&s.length?s[0]:-1}};
})();
