// Bingo — ocean level generator (side view: x = forward, y = depth). Deterministic per level.
export const WORLDS = [
  { id:'reef',   water:[0x39c6e6,0x0d6fa8], fog:0x3aa9d6, sand:0xf3dd9c, coral:[0xff6f91,0xffc75f,0xff9671,0x9be15d], music:0, light:1.0, foes:['Piranha'], food:['Tetra','RoyalGramma'] },
  { id:'kelp',   water:[0x4fd6b0,0x0f6b5e], fog:0x2f9c86, sand:0xd9c88a, coral:[0x7ed957,0x4caf50,0xc6ff7a,0xffd166], music:2, light:.95, foes:['Piranha','Lionfish'], food:['Tetra','Goldfish'] },
  { id:'ship',   water:[0x4a8fd6,0x1b3d70], fog:0x2f5f99, sand:0xc9b98a, coral:[0xb388ff,0x80d8ff,0xffab91,0xa5d6a7], music:6, light:.85, foes:['Piranha','Shark'], food:['RoyalGramma','Tetra'] },
  { id:'ice',    water:[0xa8e6ff,0x3d7fb8], fog:0x86c4ec, sand:0xeef6ff, coral:[0xbbdefb,0xe1f5fe,0x90caf9,0xffffff], music:2, light:1.05, foes:['Swordfish','Piranha'], food:['Tetra','Goldfish'] },
  { id:'vents',  water:[0xff9e6b,0x5a2a4a], fog:0x8a4a5a, sand:0x7a5a5a, coral:[0xff7043,0xffca28,0xff8a65,0xd84315], music:3, light:.8, foes:['Lionfish','Shark','Piranha'], food:['RoyalGramma','Goldfish'] },
  { id:'lagoon', water:[0xffb3d9,0x6a4fb3], fog:0xb377c9, sand:0xffe0f0, coral:[0xff80ab,0xea80fc,0xffd180,0x84ffff], music:4, light:1.0, foes:['Swordfish','Lionfish','Piranha'], food:['Tetra','RoyalGramma'] },
  { id:'abyss',  water:[0x2a4a8a,0x05091c], fog:0x0b1a3a, sand:0x3a3f5a, coral:[0x00e5ff,0x76ff03,0xea80fc,0x40c4ff], music:5, light:.45, foes:['Anglerfish','Shark','Piranha'], food:['Tetra','Goldfish'] },
  { id:'ruins',  water:[0x9b8cff,0x2b1f6b], fog:0x5a4aa8, sand:0xcfc2ff, coral:[0xffd54f,0xb39ddb,0x80cbc4,0xff8a80], music:7, light:.9, foes:['Shark','Swordfish','Anglerfish','Lionfish'], food:['RoyalGramma','Goldfish','Tetra'] },
];
export const LEVELS_PER_WORLD = 15;
function rng(seed){ let s = seed>>>0 || 1; return () => { s = (s*1664525 + 1013904223)>>>0; return s/4294967296; }; }
export const TOP = 6.5, BOTTOM = -6.5;

export function buildLevel(w, l){
  const W = WORLDS[w], n = w*LEVELS_PER_WORLD + l, diff = Math.min(1, n/104), r = rng(777 + n*4241);
  const length = 90 + l*6 + Math.floor(diff*60);
  const L = { world:w, level:l, length, plankton:[], pearls:[], food:[], foes:[], urchins:[], decor:[], bubbles:[], goal:{x:length, y:-3.2} };
  // plankton: wavy trails and little clouds
  let x = 8;
  while(x < length-6){
    const kind = r();
    if(kind < .45){ const y0 = BOTTOM+2 + r()*(TOP-BOTTOM-4), amp = 1 + r()*2.2, k = 6 + Math.floor(r()*6); for(let i=0;i<k;i++) L.plankton.push({x:x+i*1.1, y:y0 + Math.sin(i*.7)*amp}); x += k*1.1 + 3; }
    else if(kind < .75){ const cx = x+2, cy = BOTTOM+2 + r()*(TOP-BOTTOM-4); for(let i=0;i<9;i++){ const a = i/9*Math.PI*2; L.plankton.push({x:cx+Math.cos(a)*1.6, y:cy+Math.sin(a)*1.6}); } L.plankton.push({x:cx, y:cy}); x += 7; }
    else x += 4;
  }
  // pearls in slightly tricky spots
  for(let i=0;i<3;i++){ const px = length*(.22 + i*.28) + r()*6; const py = r()<.5 ? TOP-1 : BOTTOM+1.2; L.pearls.push({x:px, y:py, id:i}); L.urchins.push({x:px+ (r()<.5?-2.2:2.2), y: py<0 ? BOTTOM+.6 : py-1.4, s:.9}); }
  // small fish schools to eat
  const schools = 4 + Math.floor(l/3);
  for(let i=0;i<schools;i++){ const sx = 15 + r()*(length-25), sy = BOTTOM+2 + r()*(TOP-BOTTOM-4), kind = W.food[Math.floor(r()*W.food.length)];
    for(let k=0;k<3+Math.floor(r()*3);k++) L.food.push({kind, x:sx + k*1.4, y:sy + (r()-.5)*2, tier: kind==='Goldfish'?2:1}); }
  // predators
  const foes = Math.max(1, Math.floor(1 + l*0.45 + diff*5));
  for(let i=0;i<foes;i++){ const kind = (n<2) ? 'Piranha' : W.foes[Math.floor(r()*W.foes.length)];
    L.foes.push({kind, x: 25 + (length-35)*(i+.5)/foes + (r()-.5)*6, y: BOTTOM+2 + r()*(TOP-BOTTOM-4), speed: (kind==='Swordfish'? 9 : kind==='Shark'? 3.2 : 2.6) * (0.8 + diff*.6), range: 3 + r()*4 }); }
  // urchins on the sea floor
  const ur = Math.floor(2 + diff*10 + l*.3);
  for(let i=0;i<ur;i++) L.urchins.push({x: 12 + r()*(length-20), y: BOTTOM+.6, s:.8+r()*.5});
  if(diff>.3) for(let i=0;i<Math.floor(diff*6);i++) L.urchins.push({x: 20 + r()*(length-30), y: TOP-.8, s:.8});
  // decoration
  for(let xx=-20; xx<length+40; xx+=1.4+r()*1.8){ const t = r(); L.decor.push({type: t<.35?'kelp': t<.7?'coral': t<.85?'rock':'plant', x:xx, z:-2-r()*14, s:.7+r()*1.2, c:Math.floor(r()*4)}); }
  return L;
}
