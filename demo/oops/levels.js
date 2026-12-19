// OOPS! — level generator + solver. Grid rooms, turn-based stealth.
// Tiles: 0 floor (noise 1), 1 squeaky wood (noise 3), 2 carpet (noise 0), 9 blocked (furniture/wall)
export const ROOMS = [
  { id:'living',  floor:0xd9b38c, wood:0xb07a4a, rug:0x7fb3d5, wall:0xf3e3c3, light:0xffe2b0, music:0 },
  { id:'kitchen', floor:0xe9e4d8, wood:0xb98552, rug:0xe8a87c, wall:0xd8efe2, light:0xfff1d0, music:1 },
  { id:'bedroom', floor:0xcdb6e0, wood:0x9d7bb0, rug:0xf2b5c9, wall:0xe6dcf5, light:0xd9c9ff, music:2 },
  { id:'bath',    floor:0xd4ecf2, wood:0x8ab7c4, rug:0xffffff, wall:0xe7f6f8, light:0xe0f7ff, music:3 },
  { id:'garden',  floor:0x9fd67a, wood:0xa8763e, rug:0xf6e08a, wall:0x8fd3ff, light:0xfff6d8, music:4 },
  { id:'attic',   floor:0xc8a27a, wood:0x8a5a34, rug:0xc96b5a, wall:0xe9d3b5, light:0xffc98a, music:5 },
];
export const LEVELS_PER_ROOM = 12;
export const W = 7, H = 9;
const FURN = ['Couch_Medium1','Bookshelf','Table_RoundSmall','Drawer_1','Houseplant_2','Kitchen_Fridge','Kitchen_2Drawers','Chair_1','NightStand_1','Shelf_Small1','Trashcan_Small1','Houseplant_5'];

function rng(seed){ let s = seed>>>0 || 1; return () => { s = (s*1664525 + 1013904223)>>>0; return s/4294967296; }; }

// noise rules
export const RULES = { max: 10, decay: 1, cost: [1, 3, 0] };

// BFS solver. state = x,y,mask,noise,phase. Returns min turns or -1.
export function solve(L, limit = 80){
  const { grid, items, exit, start, snore } = L, n = items.length, full = (1<<n)-1;
  const idx = new Map(items.map((it,i)=>[it.x+','+it.y, i]));
  const key = (x,y,m,z,t) => (((x*H+y)*(1<<n)+m)*(RULES.max+1)+z)*snore.cycle + t;
  const seen = new Uint8Array(W*H*(1<<n)*(RULES.max+1)*snore.cycle);
  let cur = [[start.x,start.y,0,0,0]]; seen[key(start.x,start.y,0,0,0)] = 1;
  for(let step=1; step<=limit; step++){
    const nxt = [];
    for(const [x,y,m,z,t] of cur){
      const loud = t < snore.loud, nt = (t+1)%snore.cycle;
      for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
        const X = x+dx, Y = y+dy; if(X<0||Y<0||X>=W||Y>=H) continue; const c = grid[Y][X]; if(c===9) continue;
        let Z = Math.max(0, z - RULES.decay); if(dx||dy) Z += loud ? 0 : RULES.cost[c]; if(Z >= RULES.max) continue;
        let M = m; const i = idx.get(X+','+Y); if(i!==undefined) M |= 1<<i;
        if(M===full && X===exit.x && Y===exit.y) return step;
        const k = key(X,Y,M,Z,nt); if(seen[k]) continue; seen[k] = 1; nxt.push([X,Y,M,Z,nt]);
      }
    }
    if(!nxt.length) return -1; cur = nxt;
  }
  return -1;
}

export function buildLevel(r, l){
  const n = r*LEVELS_PER_ROOM + l, diff = Math.min(1, n/66);
  for(let attempt=0; attempt<1500; attempt++){
    const R = rng(n*7919 + 13 + attempt*104729);
    const grid = Array.from({length:H}, () => Array(W).fill(0));
    const props = [];
    // dad sleeps at the top (bed/couch occupies 3 tiles)
    const dad = { x: 2 + Math.floor(R()*3), y: 0 };
    for(let dx=-1; dx<=1; dx++) grid[0][dad.x+dx] = 9;
    // carpets
    const rugs = 1 + Math.floor(R()*2);
    for(let i=0;i<rugs;i++){ const x = Math.floor(R()*(W-2)), y = 2+Math.floor(R()*(H-4)); for(let a=0;a<2;a++) for(let b=0;b<2;b++) grid[y+b][x+a] = 2; }
    // squeaky planks (more with difficulty)
    const planks = 3 + Math.floor(diff*10 + R()*3);
    for(let i=0;i<planks;i++){ const horiz = R()<.5, x = Math.floor(R()*W), y = 1+Math.floor(R()*(H-2)), len = 2+Math.floor(R()*3);
      for(let k=0;k<len;k++){ const X = horiz ? x+k : x, Y = horiz ? y : y+k; if(X<W && Y<H && grid[Y][X]===0) grid[Y][X] = 1; } }
    // furniture
    const furn = 2 + Math.floor(diff*5 + R()*2);
    for(let i=0;i<furn;i++){ const x = Math.floor(R()*W), y = 2+Math.floor(R()*(H-3)); if(grid[y][x]===9) continue; grid[y][x] = 9; props.push({ x, y, m: FURN[Math.floor(R()*FURN.length)], rot: Math.floor(R()*4) }); }
    const start = { x: Math.floor(R()*W), y: H-1 }; if(grid[start.y][start.x]===9) continue; grid[start.y][start.x] = 0;
    const exit = { x: R()<.5 ? 0 : W-1, y: 1+Math.floor(R()*3) }; if(grid[exit.y][exit.x]===9) continue;
    const nItems = 1 + Math.min(4, Math.floor(1 + diff*3 + R()*1.2));
    const items = [], kinds = ['cookie','toy','sock','alarm','dog'];
    for(let i=0;i<nItems*6 && items.length<nItems;i++){ const x = Math.floor(R()*W), y = 1+Math.floor(R()*(H-2));
      if(grid[y][x]===9 || (x===start.x&&y===start.y) || (x===exit.x&&y===exit.y) || items.some(t=>t.x===x&&t.y===y)) continue;
      let k = kinds[Math.floor(R()*(diff<.15?3:diff<.35?4:5))]; items.push({ x, y, k }); }
    if(items.length<nItems) continue;
    const snore = { cycle: 4 + Math.floor(R()*2), loud: 2 };
    const L = { room:r, level:l, grid, items, start, exit, dad, props, snore };
    const best = solve(L, 60); if(best<0) continue;
    // must need some thought: not trivially short, and noise matters later on
    const noNoise = solveFree(L);
    if(best < 6 + diff*6) continue;
    if(diff > .2 && best === noNoise && attempt < 700) continue;
    L.par = best; L.free = noNoise; return L;
  }
  throw new Error('no level '+r+'-'+l);
}
function solveFree(L){ const saved = RULES.max; RULES.max = 999; const s = solveCapped(L); RULES.max = saved; return s; }
function solveCapped(L){ // plain BFS ignoring noise (pos,mask)
  const { grid, items, exit, start } = L, n = items.length, full = (1<<n)-1; const idx = new Map(items.map((it,i)=>[it.x+','+it.y,i]));
  const seen = new Set([start.x+','+start.y+',0']); let cur = [[start.x,start.y,0]];
  for(let step=1; step<80; step++){ const nxt = []; for(const [x,y,m] of cur) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+dx,Y=y+dy; if(X<0||Y<0||X>=W||Y>=H||grid[Y][X]===9) continue; let M=m; const i=idx.get(X+','+Y); if(i!==undefined) M|=1<<i; if(M===full&&X===exit.x&&Y===exit.y) return step; const k=X+','+Y+','+M; if(seen.has(k)) continue; seen.add(k); nxt.push([X,Y,M]); } cur = nxt; }
  return -1;
}
