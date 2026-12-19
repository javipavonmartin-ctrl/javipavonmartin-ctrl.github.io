// OOPS! Silent Mission — Brobox Studio (three.js). Turn-based stealth on a 7x9 grid.
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { clone as skClone } from './lib/SkeletonUtils.js';
import { ROOMS, LEVELS_PER_ROOM, W, H, RULES } from './levels.js';
import { DATA } from './data.js';
import { t, roomName } from './i18n.js';

const $ = id => document.getElementById(id);
const TOTAL = DATA.length;

// ---------- renderer ----------
const canvas = $('world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio||1, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x2b2350);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
const hemi = new THREE.HemisphereLight(0xfff4e0, 0x403a66, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe7c4, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera, { left:-7, right:7, top:7, bottom:-7, near:1, far:40 }); sun.shadow.bias = -0.0008;
sun.position.set(-4, 12, 6); scene.add(sun, sun.target);
const lamp = new THREE.PointLight(0xffc27a, 6, 9, 1.6); scene.add(lamp);
function resize(){ const w = innerWidth, h = innerHeight; renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix(); frameCamera(); }
addEventListener('resize', resize);

// ---------- assets ----------
const loader = new GLTFLoader(); const ASSETS = {};
const THEME = {
  living:  { furn:['Couch_Small1','Bookshelf','Table_RoundSmall','Houseplant_2','Drawer_1','Fireplace','Houseplant_7','Shelf_Small1'], bed:['Couch_Medium1',2.6,.55], deco:['Window_Large1','Curtains_Double'], bg:0x2b2350, pat:'boards' },
  kitchen: { furn:['Kitchen_Fridge','Kitchen_Oven','Kitchen_Sink','Kitchen_2Drawers','Table_RoundLarge','Stool','Chair_1','Kitchen_Cabinet1'], bed:['Couch_Small1',2.0,.5], deco:['Window_Large1'], bg:0x1f3a3a, pat:'checker' },
  bedroom: { furn:['NightStand_1','Drawer_3','Bookshelf','Houseplant_5','Shelf_Small1','Chair_1','Light_Floor1','Bed_Single'], bed:['Bed_King',2.9,.55], deco:['Window_Large1','Curtains_Double'], bg:0x1e1b3f, pat:'boards' },
  bath:    { furn:['Bathroom_Sink','Bathroom_Toilet','Bathroom_WashingMachine','Trashcan_Small1','Houseplant_2','Shelf_Small1','Drawer_1','Bathroom_Towel'], bed:['Bathroom_Bathtub',2.6,.45], deco:['Window_Large1'], bg:0x163049, pat:'tiles' },
  garden:  { furn:['Bush_1','Plant_1','Rock_1','Flowers','CommonTree_1','Grass','Houseplant_7','Cube_Crate'], bed:['Couch_Small1',2.0,.5], deco:[], bg:0x14243f, pat:'grass' },
  attic:   { furn:['Cube_Crate','Shelf_Large','Drawer_3','Bed_Bunk','Trashcan_Small1','Chair_1','Houseplant_5','Bookshelf'], bed:['Bed_King',2.9,.55], deco:['Window_Large1'], bg:0x2a1d16, pat:'boards' },
};
const NEEDED = [...new Set(['Kid','ShibaInu','Door_1','Light_Floor1','Light_Chandelier', ...Object.values(THEME).flatMap(T => [...T.furn, T.bed[0], ...T.deco])])];
async function loadAssets(onP){ let d = 0; await Promise.all(NEEDED.map(async n => { ASSETS[n] = await loader.loadAsync('models/'+n+'.glb'); onP(++d/NEEDED.length); }));
  for(const k in ASSETS) ASSETS[k].scene.traverse(o => { if(o.isMesh){ o.name = (o.name||'m')+'__mesh'; o.castShadow = true; o.receiveShadow = true; } }); }
const _box = new Map();
function dims(src){ if(!_box.has(src)){ const b = new THREE.Box3().setFromObject(src); _box.set(src, b); } return _box.get(src); }
function propModel(name, fit){ const src = ASSETS[name].scene; const o = src.clone(true); const b = dims(src); const sx = b.max.x-b.min.x, sz = b.max.z-b.min.z, sy = b.max.y-b.min.y;
  const s = Math.min(fit/Math.max(sx,sz), 1.25/sy); o.scale.setScalar(s); o.position.y = -b.min.y*s; const g = new THREE.Group(); g.add(o); return g; }
function actor(name, height, tint){ const src = ASSETS[name]; const o = skClone(src.scene); const b = dims(src.scene); o.scale.setScalar(height/((b.max.y-b.min.y)||1));
  o.traverse(m => { if(m.isMesh){ m.frustumCulled = false; if(tint){ m.material = m.material.clone(); for(const k in tint) if(m.material.name===k) m.material.color = new THREE.Color(tint[k]); } } });
  const root = new THREE.Group(); root.add(o); const mixer = new THREE.AnimationMixer(o); const acts = {}; for(const c of src.animations) acts[c.name.split('|').pop()] = mixer.clipAction(c);
  const a = { root, o, mixer, acts, cur:null, play(n, f=.15, once=false){ const x = acts[n]; if(!x || (a.cur===x && !once)) return; x.reset(); if(once){ x.setLoop(THREE.LoopOnce); x.clampWhenFinished = true; } x.fadeIn(f).play(); if(a.cur && a.cur!==x) a.cur.fadeOut(f); a.cur = x; } };
  return a; }

// ---------- audio ----------
const A = window.BroAudio; let soundOn = true;
const sfx = (k,h=0) => { if(soundOn && A) A.effect(k,h); };

// ---------- save ----------
const KEY = 'oops-v1'; let save = { stars:{}, cookies:3, unlocked:1, daily:'', streak:0 };
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY)||'{}')); }catch{}
const persist = () => { try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch{} };

// ---------- level build ----------
let group = null, L = null, st = null, kid = null, dad = null, dog = null, itemObjs = [], tileMeshes = [], curI = 0, mode = 'title', undo = [], hintMarks = [];
const cx = x => x - (W-1)/2, cz = y => y - (H-1)/2;
function makeItem(k){ const g = new THREE.Group(); const mat = c => new THREE.MeshStandardMaterial({ color:c, roughness:.55 });
  if(k==='cookie'){ const c = new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.08,24), mat(0xd9a05b)); g.add(c); for(let i=0;i<6;i++){ const d = new THREE.Mesh(new THREE.SphereGeometry(.035,8,6), mat(0x4a2a14)); const a = i*1.05; d.position.set(Math.cos(a)*.12, .045, Math.sin(a)*.12); g.add(d); } g.rotation.x = -.5; }
  else if(k==='toy'){ const cols = [0xef4444,0x3b82f6,0xfacc15]; cols.forEach((c,i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2), mat(c)); b.position.set((i-1)*.1, .1+i*.12, 0); b.rotation.y = i*.5; g.add(b); }); }
  else if(k==='sock'){ const m = mat(0x8b5cf6); const a = new THREE.Mesh(new THREE.CapsuleGeometry(.08,.22,4,10), m); a.position.y = .2; const b = new THREE.Mesh(new THREE.CapsuleGeometry(.08,.12,4,10), m); b.rotation.z = Math.PI/2; b.position.set(.09,.06,0); const s = new THREE.Mesh(new THREE.TorusGeometry(.08,.025,6,16), mat(0xffffff)); s.rotation.x = Math.PI/2; s.position.y = .36; g.add(a,b,s); }
  else if(k==='alarm'){ const body = new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.12,24), mat(0xef4444)); body.rotation.x = Math.PI/2; body.position.y = .25; const face = new THREE.Mesh(new THREE.CircleGeometry(.16,24), new THREE.MeshBasicMaterial({ color:0xffffff })); face.position.set(0,.25,.061); g.add(body, face);
    for(const s of [-1,1]){ const bell = new THREE.Mesh(new THREE.SphereGeometry(.08,12,8,0,Math.PI*2,0,Math.PI/2), mat(0xfacc15)); bell.position.set(s*.13,.43,0); bell.rotation.z = -s*.4; g.add(bell); } const leg = new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.12), mat(0x333333)); leg.position.y = .06; g.add(leg); g.userData.ring = true; }
  else if(k==='dog'){ const d = actor('ShibaInu', .55); d.root.rotation.y = Math.PI*.8; d.play('Idle'); g.add(d.root); g.userData.actor = d; }
  const glow = new THREE.Mesh(new THREE.RingGeometry(.28,.36,32), new THREE.MeshBasicMaterial({ color:0xfff3a0, transparent:true, opacity:.7 })); glow.rotation.x = -Math.PI/2; glow.position.y = .02; g.add(glow); g.userData.glow = glow;
  return g; }

function buildRoom(i){
  if(group){ scene.remove(group); }
  group = new THREE.Group(); scene.add(group); itemObjs = []; tileMeshes = []; hintMarks = [];
  const D = DATA[i], R = ROOMS[Math.floor(i/LEVELS_PER_ROOM)];
  L = { grid: D.g.map(r => [...r].map(Number)), items: D.i.map(([x,y,k]) => ({x,y,k})), start:{x:D.s[0],y:D.s[1]}, exit:{x:D.e[0],y:D.e[1]}, dadX:D.d, props:D.p, snore:{cycle:D.sn[0],loud:D.sn[1]}, par:D.par, room:R };
  const TH = THEME[R.id], li = i%LEVELS_PER_ROOM, tod = li<4 ? 0 : li<8 ? 1 : 2; // evening / night / dawn
  const TOD = [ { bg:TH.bg, hemi:R.light, sky:0x3a2f6b, sun:0xffc98a, sunI:2.2, hemiI:1.5 }, { bg:0x0d1230, hemi:0x9fb4ff, sky:0x0b1030, sun:0x8fa8ff, sunI:1.0, hemiI:.95 }, { bg:0x3d2a4f, hemi:0xffd2e0, sky:0xff9fb8, sun:0xffd0b0, sunI:2.4, hemiI:1.4 } ][tod];
  scene.background = new THREE.Color(TOD.bg); hemi.color.set(TOD.hemi); hemi.intensity = TOD.hemiI; sun.color.set(TOD.sun); sun.intensity = TOD.sunI; lamp.intensity = tod===1 ? 14 : 6;
  // floor tiles
  const tileGeo = new THREE.BoxGeometry(.98, .12, .98);
  const matFor = c => c===1 ? new THREE.MeshStandardMaterial({ color:R.wood, roughness:.8 }) : c===2 ? new THREE.MeshStandardMaterial({ color:R.rug, roughness:1 }) : new THREE.MeshStandardMaterial({ color:R.floor, roughness:.9 });
  const mats = [matFor(0), matFor(1), matFor(2)];
  const plankLine = new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:.25 });
  const alt = new THREE.MeshStandardMaterial({ color:new THREE.Color(R.floor).offsetHSL(0,0,TH.pat==='checker'?-.28:TH.pat==='tiles'?-.08:-.05), roughness:.9 });
  const grassMats = TH.pat==='grass' ? [0,1,2].map(k => new THREE.MeshStandardMaterial({ color:new THREE.Color(R.floor).offsetHSL(0,0,(k-1)*.05), roughness:1 })) : null;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const c = L.grid[y][x]; let mm = mats[c===9?0:c]; if(c===0||c===9){ if(TH.pat==='checker'||TH.pat==='tiles') mm = (x+y)%2 ? alt : mats[0]; else if(TH.pat==='grass') mm = grassMats[(x*7+y*3)%3]; else if(TH.pat==='boards') mm = (x%2) ? alt : mats[0]; }
    const m = new THREE.Mesh(tileGeo, mm); m.position.set(cx(x), -.06, cz(y)); m.receiveShadow = true; group.add(m); tileMeshes.push(m); m.userData.tile = [x,y];
    if(c===1) for(let k=-1;k<=1;k++){ const ln = new THREE.Mesh(new THREE.PlaneGeometry(.96,.015), plankLine); ln.rotation.x = -Math.PI/2; ln.position.set(cx(x), .005, cz(y)+k*.3); group.add(ln); }
    if(c===2){ const fr = new THREE.Mesh(new THREE.RingGeometry(.4,.46,4,1), new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.35 })); fr.rotation.set(-Math.PI/2, 0, Math.PI/4); fr.position.set(cx(x), .006, cz(y)); group.add(fr); } }
  // walls
  const wallM = new THREE.MeshStandardMaterial({ color:R.wall, roughness:.95 });
  if(TH.pat==='grass'){ const fm = new THREE.MeshStandardMaterial({ color:0xf5e6c8 }); for(let k=0;k<=W;k++){ const pst = new THREE.Mesh(new THREE.BoxGeometry(.12,.9,.12), fm); pst.position.set(cx(k)-.5, .45, cz(0)-.6); group.add(pst); } const rail = new THREE.Mesh(new THREE.BoxGeometry(W+.2,.08,.06), fm); rail.position.set(0,.65,cz(0)-.6); group.add(rail); const rail2 = rail.clone(); rail2.position.y = .3; group.add(rail2);
    for(const s of [-1,1]) for(let k=0;k<3;k++){ const tr = propModel('CommonTree_1', 1.6); tr.scale.multiplyScalar(1.8); tr.position.set(s*(W/2+1.2), 0, cz(k*3)); group.add(tr); }
    const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length:600},(_,k)=> k%3===1 ? 4+Math.random()*6 : k%3===0 ? (Math.random()-.5)*30 : -8-Math.random()*6),3)), new THREE.PointsMaterial({ color:0xffffff, size:.08 })); group.add(stars);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(.7,24,16), new THREE.MeshBasicMaterial({ color:0xfff6d0 })); moon.position.set(3.5, 6, -9); group.add(moon); }
  else { const back = new THREE.Mesh(new THREE.BoxGeometry(W+.4, 2.2, .2), wallM); back.position.set(0, 1.1, cz(0)-.6); back.receiveShadow = true; group.add(back);
    for(const s of [-1,1]){ const side = new THREE.Mesh(new THREE.BoxGeometry(.2, 1.0, H+.2), wallM); side.position.set(s*(W/2+.1), .5, 0); side.receiveShadow = true; group.add(side); }
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(W+.4, .14, .24), new THREE.MeshStandardMaterial({ color:new THREE.Color(R.wall).offsetHSL(0,0,-.25) })); skirt.position.set(0,.07,cz(0)-.55); group.add(skirt);
    // picture frames
    const fc = [0xef4444,0x3b82f6,0x22c55e,0xf59e0b,0xa855f7]; for(let k=0;k<2;k++){ const fx = (k? -1:1)*(1.2+((i*7+k*3)%3)*.4); const fr = new THREE.Mesh(new THREE.BoxGeometry(.55,.42,.05), new THREE.MeshStandardMaterial({ color:0x6b4a2b })); fr.position.set(fx, 1.45, cz(0)-.48); const pic = new THREE.Mesh(new THREE.PlaneGeometry(.45,.32), new THREE.MeshStandardMaterial({ color:fc[(i+k)%5] })); pic.position.z = .03; fr.add(pic); group.add(fr); }
    if(R.id==='attic') for(let k=0;k<2;k++){ const beam = new THREE.Mesh(new THREE.BoxGeometry(W+.4,.18,.18), new THREE.MeshStandardMaterial({ color:0x5b3a22 })); beam.position.set(0, 2.05-k*.9, cz(0)-.42); group.add(beam); }
    if(R.id==='bath'){ const tileW = new THREE.Mesh(new THREE.PlaneGeometry(W+.3, .9), new THREE.MeshStandardMaterial({ color:0xbfe6ee })); tileW.position.set(0,.45,cz(0)-.49); group.add(tileW); }
    const ch = propModel('Light_Chandelier', .8); ch.position.set(0, 2.1, cz(2)); if(R.id!=='bath') group.add(ch); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(W+.6, .3, H+.6), new THREE.MeshStandardMaterial({ color:0x3b2f5c })); base.position.y = -.27; group.add(base);
  if(TH.deco.includes('Window_Large1')){ const win = propModel('Window_Large1', 1.6); win.position.set(cx(L.dadX)+2.6*(L.dadX<3?1:-1), .7, cz(0)-.48); group.add(win); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.3,1), new THREE.MeshBasicMaterial({ color:TOD.sky })); sky.position.set(win.position.x, 1.25, cz(0)-.5); group.add(sky);
    if(TH.deco.includes('Curtains_Double')){ const cu = propModel('Curtains_Double', 1.9); cu.position.set(win.position.x, .55, cz(0)-.42); group.add(cu); } }
  // door at exit (side wall)
  const door = propModel('Door_1', .9); const ds = L.exit.x===0 ? -1 : 1; door.position.set(ds*(W/2+.02), 0, cz(L.exit.y)); door.rotation.y = -ds*Math.PI/2; group.add(door);
  const exitGlow = new THREE.Mesh(new THREE.PlaneGeometry(.9,.9), new THREE.MeshBasicMaterial({ color:0x86efac, transparent:true, opacity:.0 })); exitGlow.rotation.x = -Math.PI/2; exitGlow.position.set(cx(L.exit.x), .01, cz(L.exit.y)); group.add(exitGlow); L.exitGlow = exitGlow;
  // furniture
  for(const [x,y,m,r] of L.props){ const mi = Math.abs([...m].reduce((a,ch)=>a*31+ch.charCodeAt(0),x*7+y))%TH.furn.length; const p = propModel(TH.furn[mi], .92); p.position.set(cx(x), 0, cz(y)); p.rotation.y = r*Math.PI/2; group.add(p); }
  if(TH.pat!=='grass'){ const fl = propModel('Light_Floor1', .6); fl.position.set(cx(W-1)+.2, 0, cz(0)+.1); group.add(fl); }
  lamp.position.set(cx(W-1), 1.6, cz(0)+.6); lamp.color.set(R.light);
  // dad in bed
  const [bm, bf, by] = TH.bed; const bed = propModel(bm, bf); bed.position.set(cx(L.dadX), 0, cz(0)-.15); bed.rotation.y = bm.startsWith('Couch')||bm.startsWith('Bathroom') ? 0 : Math.PI/2; group.add(bed);
  dad = new THREE.Group(); dad.position.set(cx(L.dadX), by, cz(0)-.1); group.add(dad);
  const skin = new THREE.MeshStandardMaterial({ color:0xf2c29b, roughness:.7 }), dark = new THREE.MeshBasicMaterial({ color:0x2b1d14 });
  const head = new THREE.Group(); head.position.set(-.95, .32, 0); dad.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 18), skin); hd.scale.set(1,1,.95); head.add(hd);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.31, 24, 18, 0, Math.PI*2, 0, Math.PI*.45), new THREE.MeshStandardMaterial({ color:0x5a3b22 })); hair.rotation.z = Math.PI/2; hair.position.x = -.03; head.add(hair);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 10), skin); nose.position.set(0,.3,0); head.add(nose);
  const mus = new THREE.Mesh(new THREE.CapsuleGeometry(.04,.18,4,8), new THREE.MeshStandardMaterial({ color:0x5a3b22 })); mus.rotation.x = Math.PI/2; mus.rotation.z = Math.PI/2; mus.position.set(.1,.27,0); head.add(mus);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.05,.015,6,14), dark); mouth.position.set(.2,.24,0); mouth.rotation.y = Math.PI/2; head.add(mouth); dad.userData.mouth = mouth;
  for(const z of [-.11,.11]){ const lid = new THREE.Mesh(new THREE.TorusGeometry(.06,.014,6,12,Math.PI), dark); lid.position.set(-.05,.27,z); lid.rotation.set(-Math.PI/2,0,Math.PI/2); head.add(lid); }
  const pillow = new THREE.Mesh(new THREE.CapsuleGeometry(.22,.5,4,10), new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1 })); pillow.rotation.x = Math.PI/2; pillow.scale.set(1,1,.55); pillow.position.set(-1.05,.08,0); dad.add(pillow);
  const blanket = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 1.2, 6, 14), new THREE.MeshStandardMaterial({ color:0x6d8bd6, roughness:.9 })); blanket.rotation.z = Math.PI/2; blanket.scale.set(1, 1, .75); blanket.position.set(.25, .15, 0); blanket.castShadow = true; dad.add(blanket); dad.userData.blanket = blanket; dad.userData.body = head;
  dad.userData.zz = []; for(let k=0;k<3;k++){ const z = makeZ(); z.position.set(-1.1, .6, 0); dad.add(z); dad.userData.zz.push(z); }
  // kid
  kid = actor('Kid', 1.05, { Main:0x60a5fa, Main2:0xfde68a }); kid.play('Idle');
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.13, .32, 14), new THREE.MeshStandardMaterial({ color:0xfacc15 })); cap.position.set(0, .98, -.02); cap.scale.setScalar(.95); cap.rotation.x = -.35; const pom = new THREE.Mesh(new THREE.SphereGeometry(.05,10,8), new THREE.MeshStandardMaterial({ color:0xffffff })); pom.position.set(0,.14,0); cap.add(pom); kid.root.add(cap);
  group.add(kid.root);
  // items
  for(const it of L.items){ const o = makeItem(it.k); o.position.set(cx(it.x), 0, cz(it.y)); group.add(o); itemObjs.push(o); }
  st = { x:L.start.x, y:L.start.y, noise:0, phase:0, mask:0, steps:0, over:false };
  kid.root.position.set(cx(st.x), 0, cz(st.y)); kid.root.rotation.y = 0;
  undo = []; frameCamera(); hud();
  $('lvl').textContent = (Math.floor(i/LEVELS_PER_ROOM)+1)+'-'+(i%LEVELS_PER_ROOM+1);
}
function makeZ(){ const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '900 50px Arial'; x.fillStyle = '#ffffff'; x.strokeStyle = '#5b3fa8'; x.lineWidth = 6; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('Z',32,34); x.fillText('Z',32,34);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false })); s.scale.setScalar(.35); return s; }
function frameCamera(){ if(!L) return; const asp = camera.aspect; const span = Math.max(H*.55, (W+.6)/asp*.64); camera.position.set(0, span*1.2+1.6, span*1.0+3.4); camera.lookAt(0, -.2, 1.45); }

// ---------- turn logic ----------
const loudNow = () => st.phase < L.snore.loud;
function act(dx, dy){
  if(mode!=='play' || st.over || kid.busy) return;
  const X = st.x+dx, Y = st.y+dy; const moving = dx||dy;
  if(moving && (X<0||Y<0||X>=W||Y>=H||L.grid[Y][X]===9)){ sfx('tile'); kid.play('No', .1, true); setTimeout(() => kid.play('Idle'), 600); return; }
  undo.push({ ...st }); clearHint();
  const c = moving ? L.grid[Y][X] : 0; const loud = loudNow();
  let Z = Math.max(0, st.noise - RULES.decay); let added = 0; if(moving && !loud){ added = RULES.cost[c]; Z += added; }
  st.noise = Z; st.phase = (st.phase+1)%L.snore.cycle; st.steps++;
  if(moving){ st.x = X; st.y = Y; walkTo(X, Y, dx, dy); if(c===1){ if(!loud){ popText(t('creak'), X, Y, '#f97316'); sfx('impact'); } } else sfx('land'); }
  else { popText('…', st.x, st.y, '#a78bfa'); }
  // collect
  L.items.forEach((it,i) => { if(!(st.mask>>i&1) && it.x===st.x && it.y===st.y){ st.mask |= 1<<i; collect(i); } });
  if(st.noise >= RULES.max){ wake(); return; }
  if(st.noise >= RULES.max-3 && added){ dad.userData.stir = 1; sfx('pulse'); popText('?!', L.dadX, 0, '#ef4444'); if(navigator.vibrate) try{ navigator.vibrate(40); }catch{} }
  const full = (1<<L.items.length)-1;
  if(st.mask===full){ L.exitGlow.material.opacity = .55; if(st.x===L.exit.x && st.y===L.exit.y){ win(); return; } }
  hud();
}
function walkTo(X, Y, dx, dy){ kid.busy = true; kid.play('Walk', .08); kid.root.rotation.y = Math.atan2(dx, dy); const from = kid.root.position.clone(), to = new THREE.Vector3(cx(X), 0, cz(Y)); const t0 = performance.now();
  const step = () => { const u = Math.min(1, (performance.now()-t0)/230); kid.root.position.lerpVectors(from, to, u); kid.root.position.y = Math.sin(u*Math.PI)*.06; if(u<1) requestAnimationFrame(step); else { kid.busy = false; kid.play('Idle', .2); } }; step(); }
function collect(i){ const o = itemObjs[i]; sfx('crystal'); popText(t('got'), L.items[i].x, L.items[i].y, '#22c55e'); const t0 = performance.now();
  const s0 = o.scale.x; const anim = () => { const u = (performance.now()-t0)/400; o.position.y = u*1.2; o.scale.setScalar(s0*(1-u)); if(u<1) requestAnimationFrame(anim); else o.visible = false; }; anim();
  const full = (1<<L.items.length)-1; if(st.mask===full) setTimeout(() => hint(t('exit')), 300); }
function wake(){ st.over = true; sfx('smash'); hud(); dad.userData.awake = true; kid.play('HitReact', .05, true);
  setTimeout(() => { mode = 'lose'; show('loseScreen'); }, 1400); }
function win(){ st.over = true; sfx('victory'); kid.play('Wave', .1, true) ; if(!kid.acts.Wave) kid.play('Jump', .1, true);
  const stars = st.steps <= L.par ? 3 : st.steps <= L.par+4 ? 2 : 1; const k = 'L'+curI; const prev = save.stars[k]||0; save.stars[k] = Math.max(prev, stars);
  const earned = stars>prev ? stars-prev : 0; save.cookies += earned; save.unlocked = Math.max(save.unlocked, Math.min(TOTAL, curI+2)); persist();
  setTimeout(() => { mode = 'win'; $('winStars').innerHTML = [0,1,2].map(i=>`<span class="${i<stars?'on':''}">★</span>`).join(''); $('winInfo').textContent = t('steps')+': '+st.steps+' · ⭐ '+L.par+(earned?'  · 🍪 +'+earned:''); $('winTitle').textContent = (g => g[Math.floor(Math.random()*g.length)])(t('great')); lastEarned = Math.max(1, earned); show('winScreen'); afterWinAd(); }, 1200); }
let lastEarned = 1;

// ---------- hint (BFS with parents) ----------
function solvePath(){ const n = L.items.length, full = (1<<n)-1, idx = new Map(L.items.map((it,i)=>[it.x+','+it.y,i]));
  const k = s => [s.x,s.y,s.mask,s.noise,s.phase].join(','); const start = { x:st.x, y:st.y, mask:st.mask, noise:st.noise, phase:st.phase }; const prev = new Map([[k(start), null]]); let cur = [start];
  for(let d=0; d<70; d++){ const nxt = []; for(const s of cur){ const loud = s.phase < L.snore.loud, np = (s.phase+1)%L.snore.cycle;
      for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){ const X = s.x+dx, Y = s.y+dy; if(X<0||Y<0||X>=W||Y>=H||L.grid[Y][X]===9) continue;
        let Z = Math.max(0, s.noise-RULES.decay); if(dx||dy) Z += loud ? 0 : RULES.cost[L.grid[Y][X]]; if(Z>=RULES.max) continue; let M = s.mask; const i = idx.get(X+','+Y); if(i!==undefined) M |= 1<<i;
        const ns = { x:X, y:Y, mask:M, noise:Z, phase:np }; const kk = k(ns); if(prev.has(kk)) continue; prev.set(kk, [s, dx, dy]);
        if(M===full && X===L.exit.x && Y===L.exit.y){ const path = []; let c = ns; while(prev.get(k(c))){ const [p,a,b] = prev.get(k(c)); path.unshift([a,b]); c = p; } return path; } nxt.push(ns); } } cur = nxt; }
  return null; }
function clearHint(){ for(const m of hintMarks) group.remove(m); hintMarks = []; }
function showHint(){ const path = solvePath(); if(!path){ hint('↶'); return; } clearHint(); let x = st.x, y = st.y;
  path.slice(0,6).forEach(([dx,dy], i) => { x += dx; y += dy; const m = new THREE.Mesh(dx||dy ? new THREE.CircleGeometry(.14, 16) : new THREE.RingGeometry(.12,.18,16), new THREE.MeshBasicMaterial({ color:0xfde047, transparent:true, opacity:.95-i*.12 })); m.rotation.x = -Math.PI/2; m.position.set(cx(x), .03+i*.001, cz(y)); group.add(m); hintMarks.push(m); });
  hint(t('hintTxt')); }

// ---------- UI ----------
let toastT = 0; function hint(s){ const h = $('hint'); h.textContent = s; h.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => h.classList.remove('show'), 2200); }
const pops = []; function popText(s, x, y, col){ const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = '900 40px Arial'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.strokeText(s,128,44); g.fillStyle = col; g.fillText(s,128,44);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(c), transparent:true, depthTest:false })); sp.scale.set(1.4,.35,1); sp.position.set(cx(x), 1.2, cz(y)); group.add(sp); pops.push({ sp, t:0 }); }
function hud(){ if(!st) return; $('items').innerHTML = L.items.map((it,i) => `<i class="${st.mask>>i&1?'on':''}">${({cookie:'🍪',toy:'🧸',sock:'🧦',alarm:'⏰',dog:'🐶'})[it.k]}</i>`).join('');
  $('noiseBar').style.width = Math.min(100, st.noise/RULES.max*100)+'%'; document.querySelector('.pill.noise').classList.toggle('danger', st.noise >= RULES.max-3); $('steps').textContent = st.steps;
  const loud = loudNow(); const p = $('snorePill'); p.classList.toggle('loud', loud); $('snoreTxt').textContent = loud ? 'ZZZ! ✓' : t('quiet'); }
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); if(id) $(id).classList.remove('hidden'); }
let mapRoom = 0;
function openMap(){ mode = 'map'; show('mapScreen'); renderMap(); }
function renderMap(){ $('mapWorldName').textContent = roomName(mapRoom); $('mapCoins').textContent = save.cookies; const tabs = $('worldTabs'); tabs.innerHTML = '';
  ROOMS.forEach((R,i) => { const locked = i*LEVELS_PER_ROOM >= save.unlocked; const b = document.createElement('button'); b.className = 'wtab'+(i===mapRoom?' sel':'')+(locked?' locked':''); b.style.setProperty('--c','#'+new THREE.Color(R.rug).getHexString()); b.innerHTML = `<b>${i+1}</b><span>${roomName(i)}</span>`; b.onclick = () => { if(!locked){ mapRoom = i; renderMap(); } }; tabs.appendChild(b); });
  const grid = $('levelGrid'); grid.innerHTML = ''; for(let l=0;l<LEVELS_PER_ROOM;l++){ const i = mapRoom*LEVELS_PER_ROOM+l, locked = i >= save.unlocked, s = save.stars['L'+i]||0; const b = document.createElement('button'); b.className = 'lvl'+(locked?' locked':''); b.innerHTML = locked ? '🔒' : `<b>${l+1}</b><small>${'★'.repeat(s)}${'☆'.repeat(3-s)}</small>`; b.onclick = () => { if(!locked) startLevel(i); }; grid.appendChild(b); } }
function startLevel(i){ curI = i; buildRoom(i); mode = 'play'; show('hud'); if(soundOn && A){ if(!A.active) A.enable(true); const tod = Math.floor((i%LEVELS_PER_ROOM)/4); A.setWorld((L.room.music + tod*3) % 8); }
  $('bannerB').textContent = t('level')+' '+(i%LEVELS_PER_ROOM+1); $('bannerA').textContent = roomName(Math.floor(i/LEVELS_PER_ROOM)); const bn = $('banner'); bn.classList.remove('show'); void bn.offsetWidth; bn.classList.add('show');
  setTimeout(() => hint(i===0 ? t('tip1') : i===1 ? t('tip2') : t('tagline')), 1600); }

// buttons
for(const b of document.querySelectorAll('.dp[data-d]')){ const [dx,dy] = b.dataset.d.split(',').map(Number); b.addEventListener('pointerdown', e => { e.preventDefault(); act(dx,dy); }); }
$('waitBtn').addEventListener('pointerdown', e => { e.preventDefault(); act(0,0); });
$('undoBtn').onclick = () => { if(mode!=='play' || !undo.length || kid.busy) return; const s = undo.pop(); st = s; st.over = false; kid.root.position.set(cx(st.x),0,cz(st.y)); L.items.forEach((it,i) => { const o = itemObjs[i]; const got = st.mask>>i&1; o.visible = !got; if(!got){ o.position.y = 0; o.scale.setScalar(1); } }); L.exitGlow.material.opacity = 0; clearHint(); hud(); sfx('swap'); };
$('hintBtn').onclick = () => { if(mode!=='play') return; if(save.cookies>0){ save.cookies--; persist(); showHint(); } else if(window.BroboxAds && window.BroboxAds.rewarded) window.BroboxAds.rewarded(showHint); else showHint(); };
addEventListener('keydown', e => { const m = { ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0], KeyW:[0,-1], KeyS:[0,1], KeyA:[-1,0], KeyD:[1,0], Space:[0,0] }[e.code]; if(m){ e.preventDefault(); act(...m); } });
// swipe / tap on adjacent tile
let sw = null; canvas.addEventListener('pointerdown', e => { sw = { x:e.clientX, y:e.clientY }; });
canvas.addEventListener('pointerup', e => { if(!sw || mode!=='play') return; const dx = e.clientX-sw.x, dy = e.clientY-sw.y; sw = null;
  if(Math.hypot(dx,dy) > 30){ if(Math.abs(dx)>Math.abs(dy)) act(Math.sign(dx),0); else act(0,Math.sign(dy)); return; }
  const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, -(e.clientY/innerHeight)*2+1), camera); const h = r.intersectObjects(tileMeshes)[0]; if(!h) return; const [X,Y] = h.object.userData.tile; const ddx = X-st.x, ddy = Y-st.y; if(Math.abs(ddx)+Math.abs(ddy)===1) act(ddx,ddy); else if(!ddx && !ddy) act(0,0); });
$('pauseBtn').onclick = () => { if(mode==='play'){ mode = 'pause'; show('pauseScreen'); } };
$('resumeBtn').onclick = () => { mode = 'play'; show('hud'); };
$('restartBtn').onclick = () => startLevel(curI); $('quitBtn').onclick = openMap; $('retryBtn').onclick = () => startLevel(curI); $('loseMap').onclick = openMap;
$('nextBtn').onclick = () => startLevel(Math.min(TOTAL-1, curI+1)); $('againBtn').onclick = () => startLevel(curI); $('mapBtn').onclick = openMap; $('backBtn').onclick = () => { mode = 'title'; show('titleScreen'); };
$('playBtn').onclick = () => { if(soundOn && A && !A.active) A.enable(true); mapRoom = Math.floor(Math.max(0, save.unlocked-1)/LEVELS_PER_ROOM); openMap(); };
$('soundBtn').onclick = () => { soundOn = !soundOn; if(A) A.enable(soundOn); $('soundBtn').style.opacity = soundOn ? 1 : .4; };
let winsSinceAd = 0;
$('dblBtn').onclick = () => { const b = $('dblBtn'); if(b.disabled) return; b.disabled = true; const give = () => { save.cookies += lastEarned; persist(); hint('🍪 +'+lastEarned); sfx('victory'); }; if(window.BroboxAds && window.BroboxAds.rewarded) window.BroboxAds.rewarded(give); else give(); };
function afterWinAd(){ $('dblBtn').disabled = false; if(++winsSinceAd >= 3 && window.BroboxAds && window.BroboxAds.interstitial){ winsSinceAd = 0; try{ window.BroboxAds.interstitial(); }catch(e){} } }
// daily reward
function daily(){ const d = new Date().toISOString().slice(0,10); if(save.daily===d) return false; const y = new Date(Date.now()-864e5).toISOString().slice(0,10); save.streak = save.daily===y ? Math.min(7, save.streak+1) : 1; save.daily = d;
  const amt = 1 + save.streak; $('dailyAmount').textContent = '+'+amt; $('dailyDays').innerHTML = [1,2,3,4,5,6,7].map(n => `<div class="${n<=save.streak?'got':''}"><small>${t('level')==='Nivel'?'Día':'Day'} ${n}</small><b>${1+n}</b></div>`).join('');
  $('dailyOk').onclick = () => { save.cookies += amt; persist(); sfx('crystal'); show('titleScreen'); }; show('dailyScreen'); return true; }

// ---------- loop ----------
const clock = new THREE.Clock();
function tick(){ const dt = Math.min(clock.getDelta(), 1/20), now = clock.elapsedTime;
  if(kid) kid.mixer.update(dt);
  for(const o of itemObjs){ if(!o.visible) continue; o.rotation.y += dt*1.2; if(o.userData.actor) o.userData.actor.mixer.update(dt); if(o.userData.ring) o.rotation.z = Math.sin(now*30)*.08; if(o.userData.glow) o.userData.glow.material.opacity = .45+Math.sin(now*4)*.25; }
  if(dad && st){ const loud = loudNow(); const bl = dad.userData.blanket; const br = loud ? 1+Math.sin(now*7)*.07 : 1+Math.sin(now*2.2)*.03; bl.scale.y = br;
    const awake = dad.userData.awake; if(dad.userData.stir){ dad.userData.stir = Math.max(0, dad.userData.stir-dt*1.2); dad.rotation.z = Math.sin(now*25)*.04*dad.userData.stir; } else dad.rotation.z = 0; dad.userData.body.position.y = THREE.MathUtils.lerp(dad.userData.body.position.y, awake ? .75 : .32, .1); dad.userData.mouth.scale.setScalar(awake ? 2.2 : loud ? 1.3+Math.sin(now*7)*.3 : 1);
    dad.userData.zz.forEach((z,k) => { const ph = (now*.6 + k/3)%1; z.visible = !awake; z.position.set(-1.1 + ph*.5, .6 + ph*1.3, Math.sin(ph*6+k)*.15); z.material.opacity = 1-ph; z.scale.setScalar((loud ? .5 : .28)*(.6+ph)); }); }
  for(let i=pops.length-1;i>=0;i--){ const p = pops[i]; p.t += dt; p.sp.position.y += dt*.8; p.sp.material.opacity = 1-p.t/1.1; if(p.t>1.1){ group && group.remove(p.sp); pops.splice(i,1); } }
  if(mode==='title' || mode==='map'){ camera.position.x = Math.sin(now*.15)*1.2; if(L) camera.lookAt(0,0,.6); }
  renderer.render(scene, camera); requestAnimationFrame(tick); }

// ---------- boot ----------
(async () => {
  await loadAssets(p => { $('loadingBar').style.width = (p*100)+'%'; });
  $('loading').remove(); resize(); buildRoom(Math.max(0, Math.min(TOTAL-1, save.unlocked-1)));
  document.body.classList.add('ready'); mode = 'title'; if(!daily()) show('titleScreen');
  if(location.hash==='#test') window.__test = { start:i => startLevel(i), act:(dx,dy) => act(dx,dy), solve:() => solvePath(), state:() => ({ mode, ...st, par:L.par, items:L.items.length }) };
  tick();
})();
