// Brobox Brothers — level generator. Deterministic: same world/level always builds the same course.
// Units: 1 tile = 2 world units. The course runs from z=0 towards negative z.
export const WORLDS = [
  { id:'meadow',  name:{es:'Prado Burbuja',en:'Bubble Meadow'},   grass:0x6fcf5b, dirt:0x9b6a43, sky:[0x7cc8ff,0xd9f4ff], fog:0xcfefff, prop:['Tree','Bush','Bush_Fruit','Plant_Large'], music:0, enemy:['Enemy'], hazard:[] },
  { id:'beach',   name:{es:'Playa Cangrejo',en:'Crab Beach'},     grass:0xf3d58a, dirt:0xc99a5b, sky:[0x5fd0f0,0xfff3c9], fog:0xfff0d0, prop:['Plant_Large','Rock_1','Bush'], music:1, enemy:['Crab','Enemy'], hazard:['Spikes'] },
  { id:'forest',  name:{es:'Bosque Fruta',en:'Fruit Forest'},     grass:0x3fae6a, dirt:0x7a4e35, sky:[0x8fd3a8,0xf0ffe0], fog:0xd8f5d8, prop:['Tree_Fruit','Tree','Bush_Fruit'], music:2, enemy:['Frog','Enemy'], hazard:['Hazard_Saw'] },
  { id:'snow',    name:{es:'Montaña Helada',en:'Frosty Peaks'},   grass:0xf2f8ff, dirt:0x8aa4c0, sky:[0x8fb8ea,0xf4fbff], fog:0xe8f4ff, prop:['Rock_2','Rock_1','Tree'], music:3, enemy:['Enemy','Bee'], hazard:['Spikes','Hazard_Saw'] },
  { id:'candy',   name:{es:'Valle Caramelo',en:'Candy Valley'},   grass:0xff9ccf, dirt:0xb96aa0, sky:[0xffb8e6,0xfff0fa], fog:0xffe6f5, prop:['Bush_Fruit','Plant_Small','Tree_Fruit'], music:4, enemy:['Bee','Frog'], hazard:['Hazard_Saw'] },
  { id:'desert',  name:{es:'Dunas del Sol',en:'Sunny Dunes'},     grass:0xe8b86a, dirt:0xb07a42, sky:[0xffb36b,0xffefcf], fog:0xffe2b8, prop:['Rock_1','Rock_2','Plant_Small'], music:5, enemy:['Crab','Enemy','Bee'], hazard:['Spikes','Hazard_Saw'] },
  { id:'lava',    name:{es:'Volcán Chispa',en:'Spark Volcano'},   grass:0x8c5a6e, dirt:0x4a2c3a, sky:[0xff7a59,0xffd3a1], fog:0xf3b49a, prop:['Rock_2','Rock_1'], music:6, enemy:['Enemy','Frog','Bee'], hazard:['Hazard_Saw','Spikes'] },
  { id:'sky',     name:{es:'Castillo Nube',en:'Cloud Castle'},    grass:0xc9b8ff, dirt:0x8a79c9, sky:[0x6d6be0,0xf3d9ff], fog:0xe6dcff, prop:['Plant_Small','Bush'], music:7, enemy:['Bee','Enemy','Crab','Frog'], hazard:['Hazard_Saw','Spikes'] },
  {id:'gale',grass:0x50cde0,dirt:0x325691,sky:[0xe88956,0xffdb9a],fog:0xffdaae,prop:['Rock_1','Tree_Fruit','Bush'],music:8,enemy:['Crab','Bee'],hazard:['Hazard_Saw']},
  {id:'luna',grass:0xb68bff,dirt:0x352069,sky:[0x1b1351,0x765ced],fog:0xb498ec,prop:['Rock_2','Bush_Fruit','Plant_Large'],music:9,enemy:['Frog','Bee','Enemy'],hazard:['Hazard_Saw','Spikes']},
];
export const LEVELS_PER_WORLD = 25;

function rng(seed){ let s = seed>>>0 || 1; return () => { s = (s*1664525 + 1013904223)>>>0; return s/4294967296; }; }

// Course pieces:
// ground: {x,z,w,d,y}  (centre x/z, size in tiles, top height y in world units)
// coin/gem/heart: {x,y,z}
// crate: {x,y,z}     (breakable by Rio)
// enemy: {kind,x,y,z,range}
// hazard: {kind,x,y,z,range}
// bouncer: {x,y,z}
// sign: {x,y,z,who,text}
export function buildLevel(worldIndex,levelIndex){
 let k=.54, best, error=1
 for(let j=0;j<5;j++){
 const m=course(worldIndex,levelIndex,k),delta=.5+m.flag.z/m.length
 if(Math.abs(delta)<error){best=m;error=Math.abs(delta)}
 if(error<.019)break
 k=Math.max(.4,Math.min(.66,k+delta*.87))
 }
 return best
}
function course(worldIndex, levelIndex, split){
  const W = WORLDS[worldIndex];
  const n = worldIndex*LEVELS_PER_WORLD + levelIndex;           // 0..199
  const diff = Math.min(1, n/180);                              // 0 easy .. 1 hard
  const early = Math.min(1, n/8);
  const r = rng(1000 + n*7919);
  const L = { world:worldIndex, level:levelIndex, movers:[], ground:[], coins:[], gems:[], hearts:[], crates:[], enemies:[], hazards:[], bouncers:[], signs:[], goal:null, start:{x:0,y:0,z:0} };
  const T = 2; // tile size
  let z = 0, y = 0, x = 0;
  const plat = (len, width=3, dy=0, dx=0) => { y += dy; x += dx; const g = {x, z: z - len*T/2, w:width, d:len, y}; L.ground.push(g); const out = {...g, z0:z - T/2, z1: z - len*T + T/2}; z -= len*T; return out; };
  const coinsAlong = (p, k=3) => { for(let i=0;i<k;i++){ L.coins.push({x:p.x + (k>1? (i%2? .7:-.7)*0:0), y:p.y+1.2, z: p.z0 - (p.d-1)*T*(i+.5)/k}); } };

  // Start area
  let p = plat(5, 4); coinsAlong(p, 3);
  const sections = 11 + Math.floor(levelIndex*0.49) + Math.floor(diff*4);
  let gemsPlaced = 0;
  const firstLevel = n===0;
  const plan = [];
  if(firstLevel){ plan.push('gap','step','enemy','crate','gap','high','bouncer','gap','coinrow','enemy','gap','step'); }
  else {
    const pool = ['gap','gap','step','enemy','coinrow','crate'];
    if(n>=2) pool.push('high');
    if(n>=3) pool.push('bouncer');
    if(n>=4) pool.push('enemy','narrow');
    if(W.hazard.length && n>=6) pool.push('hazard','hazard');
    if(n>=5) pool.push('mover');
    if(n>=12) pool.push('mover');
    if(n>=10) pool.push('zigzag');
    if(n>=16) pool.push('stairs');
    for(let i=0;i<sections;i++) plan.push(pool[Math.floor(r()*pool.length)]);
  }
  // guarantee the brother mechanics appear in every level
  if(!plan.includes('crate')) plan.splice(Math.floor(plan.length/2),0,'crate');
  if(!plan.includes('high')) plan.splice(Math.floor(plan.length*0.75),0,'high');

  L.tasks=[];
  const gateTypes=[['wall','crawl','climb','push'],['crawl','push','wall','climb'],['climb','wall','push','crawl'],['push','climb','crawl','wall']][(worldIndex+levelIndex)%4]
  let index=0
  for(const kind of plan){
    const part=++index, place=gateTypes.findIndex((_,j)=>part===Math.round(plan.length*[.14,.33,.68,.87][j]))
    if(place>=0){
      const type=gateTypes[place]
      p=plat(type==='push'?10:8,4)
      let at={type,x,y,z:p.z+2}
      L.tasks.push(at)
      if(type==='climb'){
        // A sheer face and a landing, with a second run-up after the climb.
        at.z=z
        p=plat(6,4,5.6)
        coinsAlong(p,3)
      }
    }
    if(part===Math.round(plan.length*split)){
      p=plat(6,4); L.flag={x,y,z:p.z}
      L.bridge={x,y,z};z-=14
      p=plat(6,4);coinsAlong(p,4)
    }

    const gap = Math.min(2, 1 + Math.floor(r()*(1 + diff*1.5)));      // tiles of empty space
    if(kind==='gap'){
      z -= gap*T; p = plat(3 + Math.floor(r()*3), 3, 0, (r()<.3? (r()<.5?-2:2):0));
      coinsAlong(p, 2);
      // arc of coins over the gap
      for(let i=1;i<=gap;i++) L.coins.push({x:p.x, y:p.y+2.2+Math.sin(i/(gap+1)*Math.PI)*1.4, z: p.z0 + i*T});
    } else if(kind==='step'){
      z -= T*0.5; p = plat(4, 3, (r()<.25 && y>0)? -2 : 2); coinsAlong(p,3);
    } else if(kind==='enemy'){
      z -= gap*T; p = plat(6, 4); const kinds = W.enemy;
      const k = kinds[Math.floor(r()*kinds.length)];
      L.enemies.push({kind:k, x:p.x, y:p.y + (k==='Bee'?1.6:0), z:(p.z0+p.z1)/2, range: 2.6, speed: 1.2 + diff*1.6});
      if(diff>.45 && r()<.5) L.enemies.push({kind:kinds[0], x:p.x+1.5, y:p.y, z:p.z1+2, range:1.5, speed:1.6+diff});
      coinsAlong(p,4);
    } else if(kind==='crate'){
      z -= T*0.5; p = plat(6, 3);
      const cz = (p.z0+p.z1)/2;
      for(let i=-1;i<=1;i++){ for(let h=0;h<2;h++) L.crates.push({x:p.x+i*T, y:p.y+1+h*T, z:cz}); }
      L.signs.push({x:p.x-2.2, y:p.y, z:cz+3, who:1});
      L.coins.push({x:p.x, y:p.y+1.2, z:cz-2});
    } else if(kind==='high'){
      // a tall ledge: Neo's double jump reaches it, it holds a gem. The main path continues low.
      z -= T*0.5; p = plat(5, 3);
      const side = r()<.5?-1:1;
      const g = {x:p.x + side*3*T/2 + side*T, z:(p.z0+p.z1)/2, w:2, d:2, y:p.y + 4};
      L.ground.push(g);
      L.signs.push({x:p.x + side*1.6, y:p.y, z:g.z+2.6, who:0});
      if(gemsPlaced<3){ L.gems.push({x:g.x, y:g.y+1.3, z:g.z, id:gemsPlaced}); gemsPlaced++; }
      else L.hearts.push({x:g.x, y:g.y+1.2, z:g.z});
    } else if(kind==='bouncer'){
      z -= gap*T; p = plat(3, 3);
      L.bouncers.push({x:p.x, y:p.y, z:p.z1});
      z -= T*2; p = plat(4, 3, 4); coinsAlong(p,3);
      for(let i=0;i<4;i++) L.coins.push({x:p.x, y:p.y-1+i*1.4, z:p.z0+3.2});
    } else if(kind==='narrow'){
      z -= T; p = plat(7, 1); coinsAlong(p,5);
    } else if(kind==='coinrow'){
      z -= gap*T; p = plat(6, 3);
      for(let i=0;i<6;i++) L.coins.push({x:p.x + Math.sin(i)*1.6, y:p.y+1.2, z:p.z0 - i*T});
    } else if(kind==='hazard'){
      z -= T*0.5; p = plat(7, 3);
      const hk = W.hazard[Math.floor(r()*W.hazard.length)];
      if(hk==='Hazard_Saw') L.hazards.push({kind:hk, x:p.x, y:p.y+1.4, z:(p.z0+p.z1)/2, range:2.4, speed:1.2+diff*1.6});
      else { L.hazards.push({kind:'Spikes', x:p.x-T, y:p.y, z:(p.z0+p.z1)/2, range:0, speed:0}); L.hazards.push({kind:'Spikes', x:p.x+T, y:p.y, z:(p.z0+p.z1)/2-T*2, range:0, speed:0}); }
      coinsAlong(p,3);
    } else if(kind==='mover'){
      // a 2x2 floating platform slides left-right across a wide gap: time the jump
      const amp = 2.5 + diff*1.5, speed = .9 + diff*.9;
      z -= T; L.movers.push({x:p.x, z:z - T, w:2, d:2, y:p.y, amp, speed, ph:r()*6});
      for(let i=0;i<3;i++) L.coins.push({x:p.x, y:p.y+1.4+i*.6, z:z - T});
      z -= T*2 + T; p = plat(4, 3); coinsAlong(p,2);
    } else if(kind==='zigzag'){
      for(let i=0;i<3;i++){ z -= T*1.2; p = plat(2, 2, 0, i%2? 3:-3); L.coins.push({x:p.x, y:p.y+1.2, z:p.z0-1}); }
    } else if(kind==='stairs'){
      for(let i=0;i<3;i++){ z -= T*0.6; p = plat(2, 3, 1.4); L.coins.push({x:p.x, y:p.y+1.2, z:p.z0-1}); }
    }
    if(gemsPlaced<3 && r()<0.18){ L.gems.push({x:p.x, y:p.y+1.4, z:(p.z0+p.z1)/2, id:gemsPlaced}); gemsPlaced++; }
  }
  // make sure there are always 3 gems
  while(gemsPlaced<3){ z -= T; p = plat(3,3); L.gems.push({x:p.x, y:p.y+1.4, z:(p.z0+p.z1)/2, id:gemsPlaced}); gemsPlaced++; }
  if(levelIndex===24){
    p=plat(13,9)
    L.arena={x,y,z:p.z-1}
  }
  z -= T; p = plat(6, 5);
  L.goal = {x:p.x, y:p.y, z:p.z1+T};
  L.length = -z;
  // decoration spots on the sides of wide platforms
  L.props = [];
  for(const g of L.ground){ if(g.w>=3 && g.d>=4 && r()<.7){ const side = r()<.5?-1:1; L.props.push({kind:W.prop[Math.floor(r()*W.prop.length)], x:g.x+side*(g.w*T/2-0.9), y:g.y, z:g.z+(r()-.5)*g.d, s:.35+r()*.25}); } }
  if(worldIndex>=8){
    for(const g of L.ground.filter(g=>g.d>4&&g.w>=3)){
      const side=r()<.5?1:-1
      L.props.push({kind:worldIndex===8?'windmill':'lunar',x:g.x+side*(g.w+4),z:g.z,y:g.y-1,s:1+r()*1.5})
    }
  }
  return L;
}
