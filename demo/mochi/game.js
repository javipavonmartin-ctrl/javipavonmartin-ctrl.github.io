// Mochi Merge Kitchen — Brobox Studio. Puzzle-merge restaurant game (2D, DOM).
(function(){
'use strict';
const $ = id => document.getElementById(id);
const LV = MOCHI_LEVELS, RS = MOCHI_RESTAURANTS, PER = 12;
const FLAGS = ['🇯🇵','🇮🇹','🇲🇽','🇫🇷','🇹🇭','🇪🇸','🇰🇷','🇮🇳','🇧🇷','🇹🇷'];
const TINT = ['#ffd1dc','#ffe2b3','#ffc2a1','#d6e4ff','#c9f2d2','#ffd3a8','#e3d4ff','#ffcfa0','#c8f5c1','#c7e6ff'];
const CUSTS = ['🐼','🐰','🐻','🦊','🐱','🐨','🐯','🐸','🐷','🐹','🐧','🦁'];
const DECOR = [['🏮',10],['🪴',15],['🎐',20],['🌸',30]];
const DECOR_POS = [[12,8],[78,10],[30,40],[64,42]];
const IMG = i => `art/mochi-${i}.webp`;
const A = window.BroAudio; let soundOn = true;
const sfx = (k,h=0) => { if(soundOn && A) try{ A.effect(k,h); }catch(e){} };

// save
const KEY = 'mochi-v1'; let save = { stars:{}, coins:0, spoons:2, unlocked:1, decor:{}, daily:'', streak:0, tut:0 };
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){}
const persist = () => { try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch(e){} };
const totalStars = () => Object.values(save.stars).reduce((a,b)=>a+b,0);

// screens
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); $(id).classList.remove('hidden'); }
function modal(html){ $('card').innerHTML = html; $('modal').classList.remove('hidden'); applyT(); }
function closeModal(){ $('modal').classList.add('hidden'); }
let toastT; function toast(s){ const t = $('toast'); t.textContent = s; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('show'), 1100); }

// petals on title
(function(){ const p = document.querySelector('.petals'); for(let i=0;i<18;i++){ const e = document.createElement('i'); e.style.left = Math.random()*100+'%'; e.style.animationDuration = (6+Math.random()*7)+'s'; e.style.animationDelay = (-Math.random()*10)+'s'; p.appendChild(e); } })();

// ---------- map ----------
function openMap(){ show('map'); $('mapStars').textContent = totalStars(); $('mapCoins').textContent = save.coins; const W = $('worlds'); W.innerHTML = '';
  RS.forEach((r,w) => { const first = w*PER, locked = first >= save.unlocked; let st = 0; for(let k=0;k<PER;k++) st += save.stars['L'+(first+k)]||0;
    const d = document.createElement('div'); d.className = 'wcard'+(locked?' locked':''); d.style.background = `linear-gradient(135deg,#fffaf4 60%,${TINT[w]})`;
    d.innerHTML = `<div class="wtop"><span class="wflag">${FLAGS[w]}</span><div class="wname"><b>${r[2]}</b><small>${r[1]} · ${T('countries')[w]}</small></div><span class="wstars">⭐ ${st}/${PER*3}</span></div><div class="lvls"></div>`;
    const g = d.querySelector('.lvls'); for(let k=0;k<PER;k++){ const i = first+k, b = document.createElement('button'), s = save.stars['L'+i]||0, lk = i >= save.unlocked;
      b.className = 'lv'+(lk?' lock':'')+(i===save.unlocked-1?' cur':''); b.innerHTML = lk ? '🔒' : `${i+1}<small>${'★'.repeat(s)}</small>`; b.onclick = () => { if(!lk) start(i); }; g.appendChild(b); }
    W.appendChild(d); if(i0Scroll===w) setTimeout(()=>d.scrollIntoView({block:'center'}), 50); });
}
let i0Scroll = 0;

// ---------- level ----------
let L = null, S = null, cur = 0, moves = 0, hist = [], sel = -1, busy = false, cellEls = [], custEls = [], usedHint = false;
function start(i){ cur = i; L = LV[i]; S = Mochi.initial(L); moves = 0; hist = []; sel = -1; busy = false; usedHint = false; show('play');
  const w = Math.floor(i/PER); $('shopBg').style.setProperty('--tint', TINT[w]); $('lvlName').textContent = FLAGS[w]+' '+T('level')+' '+(i+1); $('par').textContent = L.par;
  if(soundOn && A){ if(!A.active) A.enable(true); A.setWorld(w % 8); }
  drawDecor(w); drawCustomers(); buildBoard(); hud(); tutorial(); }
function drawDecor(w){ const d = $('decor'); d.innerHTML = ''; const own = save.decor['W'+w]||[]; own.forEach(k => { const s = document.createElement('span'); s.textContent = DECOR[k][0]; s.style.left = DECOR_POS[k][0]+'%'; s.style.top = DECOR_POS[k][1]+'%'; d.appendChild(s); }); }
function drawCustomers(){ const c = $('customers'); c.innerHTML = ''; custEls = L.orders.map((o,k) => { const e = document.createElement('div'); e.className = 'cust'; const face = CUSTS[(cur*3+k*5)%CUSTS.length];
  e.innerHTML = `<div class="bubble"><img src="${IMG(o.flavors[0])}"><b>+</b><img src="${IMG(o.flavors[1])}"></div><div class="face">${face}</div>`; c.appendChild(e); return e; }); }
function buildBoard(){ const B = $('board'); B.innerHTML = ''; const wrap = $('boardWrap').getBoundingClientRect(); const size = Math.floor(Math.min((wrap.width-40)/L.w, (wrap.height-30)/L.h, 92));
  B.style.gridTemplateColumns = `repeat(${L.w}, ${size}px)`; B.style.gridAutoRows = size+'px';
  cellEls = []; for(let i=0;i<L.w*L.h;i++){ const c = document.createElement('div'); c.className = 'cell'+(S.board[i]<0?' block':''); c.dataset.i = i; B.appendChild(c); cellEls.push(c); }
  render(true); }
function mochiEl(v){ const m = document.createElement('div'); m.className = 'mochi idle'+(Mochi.tier(v)===2?' prep':''); m.style.animationDelay = (-Math.random()*2.6)+'s'; m.innerHTML = `<img src="${IMG(Mochi.flavor(v))}" alt="">`; return m; }
function render(all){ cellEls.forEach((c,i) => { const v = S.board[i]; const m = c.querySelector('.mochi'); const want = v>0 ? v : 0; if(!all && m && +m.dataset.v===want) return; if(m) m.remove(); if(want){ const e = mochiEl(want); e.dataset.v = want; c.appendChild(e); } c.classList.toggle('sel', i===sel); c.classList.remove('hintA','hintB'); });
  custEls.forEach((e,k) => e.classList.toggle('done', S.done[k])); }
function hud(){ $('moves').textContent = moves; $('spoons').textContent = save.spoons; }
function tutorial(){ const t = $('tutorial'); t.innerHTML = ''; if(cur > 2) return; const msg = cur===0 ? T('tut1') : cur===1 ? T('tut3') : T('tut4'); t.innerHTML = `<span>${msg}</span>`; }

// input: tap-tap or swipe
let down = null;
$('board').addEventListener('pointerdown', e => { const c = e.target.closest('.cell'); if(!c || busy) return; down = { i:+c.dataset.i, x:e.clientX, y:e.clientY }; });
addEventListener('pointerup', e => { if(!down || busy) return; const d = down; down = null; const dx = e.clientX-d.x, dy = e.clientY-d.y;
  if(Math.hypot(dx,dy) > 22){ const dir = Math.abs(dx)>Math.abs(dy) ? (dx>0?1:-1) : (dy>0?L.w:-L.w); const j = d.i + dir; if(Math.abs(dx)>Math.abs(dy) && Math.floor(j/L.w)!==Math.floor(d.i/L.w)) return; if(j>=0 && j<L.w*L.h) tryMove(d.i, j); return; }
  if(sel>=0 && sel!==d.i && Mochi.neighbors(L, sel).includes(d.i)){ tryMove(sel, d.i); return; }
  if(sel>=0 && sel===d.i){ sel = -1; render(true); return; }
  if(S.board[d.i] > 0){ sel = d.i; sfx('tile'); render(true); const m = cellEls[d.i].querySelector('.mochi'); if(m){ m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } }
});
function center(i){ const r = cellEls[i].getBoundingClientRect(), b = $('boardWrap').getBoundingClientRect(); return { x:r.left-b.left+r.width/2, y:r.top-b.top+r.height/2, w:r.width }; }
function tryMove(a, b){ const q = Mochi.apply(L, S, a, b); sel = -1;
  if(!q){ const m = cellEls[a].querySelector('.mochi'); if(m){ m.classList.remove('nope'); void m.offsetWidth; m.classList.add('nope'); } sfx('impact'); render(true); return; }
  hist.push({ board:S.board.slice(), done:S.done.slice(), moves }); moves++; busy = true; $('tutorial').innerHTML = '';
  // slide animation
  const ma = cellEls[a].querySelector('.mochi'), A0 = center(a), B0 = center(b); if(ma){ ma.classList.remove('idle'); ma.style.transform = `translate(${B0.x-A0.x}px,${B0.y-A0.y}px)`; ma.style.zIndex = 5; }
  setTimeout(() => {
    S = { board:q.board, done:q.done };
    if(q.type==='merge'){ sfx('relay'); burst(B0.x, B0.y, ['#fff3a0','#ffffff','#ffb6c8'], 16); render(false); const m = cellEls[b].querySelector('.mochi'); if(m){ m.classList.add('pop'); } if(cur===0 && !save.tut){ $('tutorial').innerHTML = `<span>${T('tut2')}</span>`; setTimeout(()=>{ if(cur===0) $('tutorial').innerHTML = `<span>${T('tut3')}</span>`; }, 1600); } }
    else if(q.type==='serve'){ serveFx(b, q.order); render(false); }
    else { sfx('tile'); render(false); }
    hud(); busy = false;
    if(Mochi.won(S)) setTimeout(win, 900);
    else if(!Mochi.actions(L, S).length) setTimeout(() => toast(T('noMoves')), 400);
  }, 170); }
function burst(x, y, cols, n){ const fx = $('fx'); for(let k=0;k<n;k++){ const s = document.createElement('i'); s.className = 'spark'; s.style.background = cols[k%cols.length]; s.style.left = x+'px'; s.style.top = y+'px'; fx.appendChild(s); const a = Math.random()*Math.PI*2, d = 30+Math.random()*50;
  s.animate([{ transform:'translate(-50%,-50%) scale(1)', opacity:1 }, { transform:`translate(${Math.cos(a)*d-5}px,${Math.sin(a)*d-5}px) scale(.2)`, opacity:0 }], { duration:500+Math.random()*300, easing:'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => s.remove(); } }
function serveFx(b, k){ sfx('crystal'); const B0 = center(b); burst(B0.x, B0.y, ['#ffd77a','#ffffff','#9ee28f'], 24);
  const cu = custEls[k]; if(cu){ cu.classList.add('done'); const face = cu.querySelector('.face'); face.textContent = '😋'; setTimeout(()=>{ cu.classList.add('gone'); }, 900); coinFly(cu.getBoundingClientRect(), 5); }
  save.coins += 5; persist(); toast(T('served')); }
function coinFly(from, n){ for(let k=0;k<n;k++){ const c = document.createElement('div'); c.className = 'coinfly'; c.textContent = '🪙'; c.style.left = (from.left+from.width/2)+'px'; c.style.top = (from.top)+'px'; document.body.appendChild(c);
  setTimeout(() => { c.style.left = (innerWidth-60)+'px'; c.style.top = '20px'; c.style.opacity = .2; c.style.transform = 'scale(.5)'; }, 30+k*70); setTimeout(() => c.remove(), 900+k*70); } sfx('swap'); }

function win(){ const stars = usedHint ? Math.min(2, moves<=L.par?3:moves<=L.par+5?2:1) : moves<=L.par?3:moves<=L.par+5?2:1; const k = 'L'+cur, prev = save.stars[k]||0; save.stars[k] = Math.max(prev, stars);
  const bonus = stars*5 + (prev===0?10:0); save.coins += bonus; save.unlocked = Math.max(save.unlocked, Math.min(LV.length, cur+2)); save.tut = 1; persist(); sfx('victory');
  const g = T('great'); modal(`<img class="mm bob" src="${IMG(cur%6)}"><h2>${g[Math.floor(Math.random()*g.length)]}</h2><div class="stars">${[0,1,2].map(i=>`<span class="${i<stars?'on':''}">★</span>`).join('')}</div><p>🪙 +${bonus} · ${T('moves')} ${moves}/${L.par}</p>
    <div class="col"><button class="btn green" id="dblB">🪙 ×2 ▶</button><button class="btn big" id="nextB">${T('next')}</button><div class="row"><button class="btn ghost" id="againB">${T('again')}</button><button class="btn ghost" id="mapB">${T('map')}</button></div></div>`);
  $('nextB').onclick = () => { closeModal(); if(cur+1 < LV.length) start(cur+1); else openMap(); }; $('againB').onclick = () => { closeModal(); start(cur); }; $('mapB').onclick = () => { closeModal(); i0Scroll = Math.floor(cur/PER); openMap(); };
  $('dblB').onclick = () => { const b = $('dblB'); if(b.disabled) return; b.disabled = true; b.style.opacity = .5; const give = () => { save.coins += bonus; persist(); toast('🪙 +'+bonus); sfx('victory'); }; if(window.BroboxAds && BroboxAds.rewarded) BroboxAds.rewarded(give); else give(); };
  if(++winsAd >= 3 && window.BroboxAds && BroboxAds.interstitial){ winsAd = 0; try{ BroboxAds.interstitial(); }catch(e){} }
  // offer decoration when a restaurant is completed
  if((cur+1)%PER===0) setTimeout(() => shopOffer(Math.floor(cur/PER)), 50); }
let winsAd = 0;
function shopOffer(w){ /* shown from map card later */ }

// tools
$('undoBtn').onclick = () => { if(busy || !hist.length) return; const h = hist.pop(); S = { board:h.board, done:h.done }; moves = h.moves+1; drawCustomers(); render(true); hud(); sfx('swap'); };
$('restartBtn').onclick = () => { if(!busy) start(cur); };
$('hintBtn').onclick = () => { if(busy) return; const go = () => { const m = Mochi.hint(L, S); if(!m) return; usedHint = true; render(true); cellEls[m[0]].classList.add('hintA'); cellEls[m[1]].classList.add('hintB'); sfx('crystal'); };
  if(save.spoons > 0){ save.spoons--; persist(); hud(); go(); } else if(window.BroboxAds && BroboxAds.rewarded) BroboxAds.rewarded(go); else go(); };
$('pauseBtn').onclick = () => { modal(`<h2>${T('pause')}</h2><div class="col"><button class="btn big" id="resB">${T('resume')}</button><button class="btn ghost" id="decB">🏮 ${T('decor')}</button><button class="btn ghost" id="quitB">${T('quit')}</button></div>`);
  $('resB').onclick = closeModal; $('quitB').onclick = () => { closeModal(); i0Scroll = Math.floor(cur/PER); openMap(); }; $('decB').onclick = () => decorShop(Math.floor(cur/PER)); };
function decorShop(w){ const own = save.decor['W'+w]||[]; modal(`<h2>${T('decor')}</h2><p>${T('restore')} · 🪙 ${save.coins}</p><div class="shopgrid">${DECOR.map(([e,p],k)=>`<button class="sitem ${own.includes(k)?'own':''}" data-k="${k}"><i>${e}</i>${own.includes(k)?T('owned'):'🪙 '+p}</button>`).join('')}</div><div class="col"><button class="btn" id="closeB">OK</button></div>`);
  for(const b of document.querySelectorAll('.sitem')) b.onclick = () => { const k = +b.dataset.k; if(own.includes(k)) return; if(save.coins < DECOR[k][1]){ b.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:250}); return; } save.coins -= DECOR[k][1]; own.push(k); save.decor['W'+w] = own; persist(); sfx('victory'); drawDecor(w); decorShop(w); };
  $('closeB').onclick = closeModal; }

// title / daily
$('playBtn').onclick = () => { if(soundOn && A && !A.active) A.enable(true); i0Scroll = Math.floor(Math.max(0,save.unlocked-1)/PER); openMap(); };
$('mapBack').onclick = () => show('title');
$('soundBtn').onclick = () => { soundOn = !soundOn; if(A) A.enable(soundOn); $('soundBtn').style.opacity = soundOn?1:.4; };
function daily(){ const d = new Date().toISOString().slice(0,10); if(save.daily===d) return; const y = new Date(Date.now()-864e5).toISOString().slice(0,10); save.streak = save.daily===y ? Math.min(7, save.streak+1) : 1; save.daily = d;
  const coins = 5*save.streak; modal(`<img class="mm bob" src="art/chef.png"><h2>${T('daily')}</h2><div class="days">${[1,2,3,4,5,6,7].map(n=>`<div class="${n<=save.streak?'on':''}">${n}<br>🪙${5*n}</div>`).join('')}</div><p>🪙 +${coins} · 🥄 +1</p><p>${T('dailyTxt')}</p><div class="col"><button class="btn big" id="dOk">${T('collect')}</button></div>`);
  $('dOk').onclick = () => { save.coins += coins; save.spoons++; persist(); sfx('crystal'); closeModal(); }; }

// boot: preload art
(function(){ const list = ['art/chef.png','art/restaurant.webp',...[0,1,2,3,4,5].map(IMG)]; let n = 0; list.forEach(src => { const im = new Image(); im.onload = im.onerror = () => { n++; $('lb').style.width = (n/list.length*100)+'%'; if(n===list.length) ready(); }; im.src = src; }); })();
function ready(){ applyT(); $('loading').remove(); show('title'); daily();
  if(location.hash==='#test') window.__test = { start:i=>start(i), move:(a,b)=>tryMove(a,b), sol:()=>L.solution, state:()=>({ moves, won:Mochi.won(S), coins:save.coins }) }; }
addEventListener('resize', () => { if(L && !$('play').classList.contains('hidden')) buildBoard(); });
})();
