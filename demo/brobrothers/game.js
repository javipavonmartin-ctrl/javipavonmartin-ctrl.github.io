// Brobox Brothers 1.0 — main engine (three.js)
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { clone as skClone } from './lib/SkeletonUtils.js';
import { WORLDS, LEVELS_PER_WORLD, buildLevel } from './levels.js';
import { t, langName, tr, worldName } from './i18n.js';

const $ = id => document.getElementById(id);
const T = 2;
const lin = (r,g,b) => new THREE.Color().setRGB(r,g,b, THREE.LinearSRGBColorSpace);

// ---------- renderer / scene ----------
const canvas = $('world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio||1, 3));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dd, 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera, {left:-16,right:16,top:16,bottom:-16,near:1,far:80}); sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);
scene.fog = new THREE.Fog(0xcfefff, 40, 140);
function resize(){ const w = innerWidth, h = innerHeight; renderer.setSize(w,h,false); camera.aspect = w/h; camera.fov = w<h ? 62 : 48; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// ---------- assets ----------
const loader = new GLTFLoader();
const ASSETS = {};
const NEEDED = ['Character','Enemy','Crab','Frog','Bee','Coin','Gem_Blue','Gem_Green','Gem_Pink','Heart','Goal_Flag','Cube_Crate','Cube_Grass_Single','Cloud_1','Cloud_2','Cloud_3','Tree','Tree_Fruit','Bush','Bush_Fruit','Plant_Large','Plant_Small','Rock_1','Rock_2','Hazard_Saw','Spikes','Bouncer'];
async function loadAssets(onProgress){
  let done = 0;
  await Promise.all(NEEDED.map(async n => { ASSETS[n] = await loader.loadAsync('models/'+n+'.glb'); onProgress(++done/NEEDED.length); }));
  // Some models reuse a bone name for a mesh ("Body", "Head"): rename meshes so cloning/animation bind to bones.
  for(const k in ASSETS) ASSETS[k].scene.traverse(o => { if(o.isMesh && !o.isBone) o.name = (o.name||'m') + '__mesh'; });
  ASSETS.Character.scene.traverse(o => { if(o.isMesh){ o.castShadow = true; o.frustumCulled = false; } });
}
const _fit = new Map();
function fitScale(obj, height){ if(!_fit.has(obj)){ const b = new THREE.Box3().setFromObject(obj); _fit.set(obj, (b.max.y - b.min.y) || 1); } return height/_fit.get(obj); }

// Instanced copies of a static GLB (one InstancedMesh per primitive)
function instanced(name, matrices, tint){
  const group = new THREE.Group(); const src = ASSETS[name].scene; src.updateMatrixWorld(true);
  const list = [];
  src.traverse(o => { if(o.isMesh){
    let mat = o.material;
    if(tint && tint[mat.name] !== undefined){ mat = mat.clone(); mat.color = tint[mat.name] instanceof THREE.Color ? tint[mat.name] : new THREE.Color(tint[mat.name]); if(tint._emis){ mat.emissive = new THREE.Color(tint._emis); mat.emissiveIntensity = .4; } }
    const im = new THREE.InstancedMesh(o.geometry, mat, Math.max(1,matrices.length));
    im.count = matrices.length; im.castShadow = true; im.receiveShadow = true;
    const local = o.matrixWorld.clone();
    matrices.forEach((m,i) => im.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(m, local)));
    im.instanceMatrix.needsUpdate = true; im.userData.local = local;
    group.add(im); list.push(im);
  }});
  group.userData.set = (i, m) => { for(const im of list){ im.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(m, im.userData.local)); im.instanceMatrix.needsUpdate = true; } };
  return group;
}
const M4 = (x,y,z,s=1,ry=0,sx,sy,sz) => new THREE.Matrix4().compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)), new THREE.Vector3(sx??s, sy??s, sz??s));

// ---------- characters ----------
const BRO = [
  { key:'neo', name:'Neo', suit:lin(.02,.30,1.0), suit2:lin(.05,.55,.65), jump:13.6, doubleJump:true, color:'#4fb3ff' },
  { key:'rio', name:'Rio', suit:lin(1.0,.30,.03), suit2:lin(.85,.55,.05), jump:12.6, doubleJump:false, color:'#ffad3b' },
];
function makeBrother(i){
  const g = ASSETS.Character; const obj = skClone(g.scene);
  const b = BRO[i];
  obj.traverse(o => { if(o.isMesh){ o.castShadow = true; o.frustumCulled = false; const m = o.material.clone();
    if(m.name==='Main') m.color = b.suit.clone(); if(m.name==='Main2') m.color = b.suit2.clone();
    m.roughness = .55; o.material = m; } });
  const s = fitScale(g.scene, 1.75); obj.scale.setScalar(s);
  // signature accessories on the head bone
  const head = obj.getObjectByName('Head');
  let accessory; if(head){
    obj.updateMatrixWorld(true); const ws = new THREE.Vector3(); head.getWorldScale(ws); const acc = new THREE.Group(); acc.scale.setScalar(1/ws.x);
    if(i===0){ // Neo: aviator goggles + scarf
      const band = new THREE.Mesh(new THREE.TorusGeometry(.43,.06,8,24), new THREE.MeshStandardMaterial({color:0x1d2f55, roughness:.6}));
      band.rotation.x = Math.PI/2; band.position.set(0,.62,0);
      const lensMat = new THREE.MeshStandardMaterial({color:0x7ff4ff, emissive:0x1aa6c4, emissiveIntensity:.5, roughness:.15, metalness:.2});
      for(const sx of [-.17,.17]){ const rim = new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.1,18), new THREE.MeshStandardMaterial({color:0x2b3d66})); rim.rotation.x = Math.PI/2; rim.position.set(sx,.66,.36);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.11,18), lensMat); lens.rotation.x = Math.PI/2; lens.position.set(sx,.66,.38); acc.add(rim, lens); }
      acc.add(band);
    } else { // Rio: builder cap
      const capMat = new THREE.MeshStandardMaterial({color:0xffc22e, roughness:.45});
      const dome = new THREE.Mesh(new THREE.SphereGeometry(.46,24,12,0,Math.PI*2,0,Math.PI/2), capMat); dome.position.set(0,.62,0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.05,24,1,false,-Math.PI/2.2,Math.PI/1.1), capMat); brim.position.set(0,.64,.12);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(.1,.08,.5), new THREE.MeshStandardMaterial({color:0xff7a1a})); stripe.position.set(0,1.05,0);
      acc.add(dome, brim, stripe);
    }
    acc.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
    head.add(acc);accessory=acc;
  }
  const root = new THREE.Group(); root.add(obj);
  const mixer = new THREE.AnimationMixer(obj);
  const actions = {};
  for(const clip of g.animations){ const n = clip.name.split('|').pop(); actions[n] = mixer.clipAction(clip); }
  for(const n of ['Jump','Jump_Land','Punch','Wave','Yes','HitReact','Death','No']) if(actions[n]){ actions[n].setLoop(THREE.LoopOnce); actions[n].clampWhenFinished = true; }
  const ch = { root, obj, mixer, actions, current:null, i, vel:new THREE.Vector3() };
  ch.play = (name, fade=.15, force=false) => {
    const a = actions[name]; if(!a || (ch.current===a && !force)) return;
    a.reset().setEffectiveWeight(1).fadeIn(fade).play(); if(ch.current && ch.current!==a) ch.current.fadeOut(fade); ch.current = a;
  };
  if(head)faceRig(ch,head,accessory);ch.play('Idle',0);
  return ch;
}

// ---------- particles ----------
const PMAX = 700;
const pGeo = new THREE.BoxGeometry(1,1,1);
const pMat = new THREE.MeshStandardMaterial({ roughness:.5, metalness:.1 });
const parts = new THREE.InstancedMesh(pGeo, pMat, PMAX); parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parts.count = 0; parts.frustumCulled = false; parts.castShadow = false;
parts.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PMAX*3), 3);
scene.add(parts);
const P = [];
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();
function burst(x,y,z, colors, n=20, speed=6, size=.22, life=.9, gravity=18){
  for(let i=0;i<n;i++){
    if(P.length>=PMAX) P.shift();
    const a = Math.random()*Math.PI*2, up = .4+Math.random();
    P.push({x,y,z, vx:Math.cos(a)*speed*(.3+Math.random()*.8), vy:up*speed*.9, vz:Math.sin(a)*speed*(.3+Math.random()*.8),
      rx:Math.random()*6, ry:Math.random()*6, sp:(Math.random()-.5)*14, s:size*(.5+Math.random()), age:0, life:life*(.6+Math.random()*.6), g:gravity,
      c:new THREE.Color(colors[i%colors.length]) });
  }
}
const rings = [];
function ring(x,y,z,color,maxR=3,life=.5){
  const m = new THREE.Mesh(new THREE.TorusGeometry(1,.08,8,40), new THREE.MeshBasicMaterial({color, transparent:true, opacity:.9}));
  m.rotation.x = Math.PI/2; m.position.set(x,y,z); scene.add(m); rings.push({m,age:0,life,maxR});
}
function updateParticles(dt){
  let n = 0;
  for(let i=P.length-1;i>=0;i--){ const p = P[i]; p.age += dt; if(p.age>p.life){ P.splice(i,1); continue; }
    p.vy -= p.g*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; p.rx += p.sp*dt; p.ry += p.sp*.7*dt; }
  for(const p of P){ const k = 1 - Math.pow(p.age/p.life, 3); tmpE.set(p.rx,p.ry,0); tmpQ.setFromEuler(tmpE); tmpS.setScalar(p.s*k);
    tmpM.compose(tmpV.set(p.x,p.y,p.z), tmpQ, tmpS); parts.setMatrixAt(n, tmpM); parts.setColorAt(n, p.c); n++; }
  parts.count = n; parts.instanceMatrix.needsUpdate = true; if(parts.instanceColor) parts.instanceColor.needsUpdate = true;
  for(let i=rings.length-1;i>=0;i--){ const r = rings[i]; r.age += dt; const u = r.age/r.life; if(u>=1){ scene.remove(r.m); r.m.geometry.dispose(); rings.splice(i,1); continue; }
    r.m.scale.setScalar(.2 + r.maxR*(1-Math.pow(1-u,2))); r.m.material.opacity = .9*(1-u); }
}
let shake = 0;

// ---------- audio ----------
const A = window.BroAudio;
let soundOn = true; try{ soundOn = localStorage.getItem('bbros-sound') !== 'off'; }catch{}
const sfx = (k, h=0) => { if(soundOn && A) A.effect(k, h); };

// ---------- save ----------
const SAVE_KEY = 'bbros-v1';
let save = { stars:{}, coins:0, unlocked:1, daily:'', streak:0 };
try{ Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')); }catch{}
const persist = () => { try{ localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }catch{} };

// ---------- level building ----------
let L = null, levelGroup = null, movers = [], statics = [], crates = [], coins = [], gems = [], hearts = [], enemies = [], hazards = [], bouncers = [], signs = [], goal = null;
let coinMesh = null;
const tmp = new THREE.Vector3();

function clearLevel(){
 if(levelGroup){
 for(const b of bros)b.root.removeFromParent()
 scene.remove(levelGroup)
 const owned=new Set()
 levelGroup.traverse(o=>{if(o.isInstancedMesh)o.dispose()
 if(o.isSprite){o.material.map?.dispose();o.material.dispose()}
 if(o.geometry?.type==='BoxGeometry'&&o.geometry!==shapes.cube){owned.add(o.geometry);owned.add(o.material)}
 if(o.isSkinnedMesh)o.skeleton?.dispose()
 })
 for(let a of owned)a.dispose()
 }
 P.length=0
}

function loadLevel(w, l){
  lastCry=-20;clearLevel(); L = buildLevel(w, l); const W = WORLDS[w];
  levelGroup = new THREE.Group(); scene.add(levelGroup);
  document.body.style.backgroundImage='url(sky'+[0,0,0,2,2,1,1,0,1,3][w]+'.webp)'
  // sky + fog
  document.documentElement.style.setProperty('--sky1', '#'+new THREE.Color(W.sky[0]).getHexString());
  document.documentElement.style.setProperty('--sky2', '#'+new THREE.Color(W.sky[1]).getHexString());
  scene.fog.color.set(W.fog); setWeather(w===8?"meadow":w===9?"sky":W.id);
  // ground tiles (2x2x2 grass cubes) + island undersides
  const tiles = [];
  const under = new THREE.MeshStandardMaterial({ color: W.dirt, roughness:.95 });
  const under2 = new THREE.MeshStandardMaterial({ color: new THREE.Color(W.dirt).multiplyScalar(.75), roughness:.95 });
  for(const g of L.ground){
    for(let ix=0; ix<g.w; ix++) for(let iz=0; iz<g.d; iz++){
      const x = g.x - g.w*T/2 + T/2 + ix*T, z = g.z + g.d*T/2 - T/2 - iz*T;
      tiles.push(M4(x, g.y-1, z, .893));
    }
    const W1 = g.w*T*.9, D1 = g.d*T*.9;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(W1, 1.6, D1), under); b1.position.set(g.x, g.y-2.8, g.z); b1.receiveShadow = true;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(W1*.62, 1.6, D1*.7), under2); b2.position.set(g.x, g.y-4.2, g.z);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(W1*.28, 1.4, D1*.35), under); b3.position.set(g.x, g.y-5.5, g.z);
    levelGroup.add(b1,b2,b3);
  }
  const grassTint = { Green_Light: new THREE.Color(W.grass), _emis: W.id==='snow' ? 0x9fb8d8 : W.id==='sky' ? 0x6a5aa8 : null };
  levelGroup.add(instanced('Cube_Grass_Single', tiles, grassTint));
  statics = L.ground.map(g => ({ x0:g.x-g.w*T/2, x1:g.x+g.w*T/2, z0:g.z-g.d*T/2, z1:g.z+g.d*T/2, top:g.y, bottom:g.y-2 }));
  // moving platforms
  movers = (L.movers||[]).map(m => {
    const grp = new THREE.Group(); const tilesM = [];
    for(let ix=0; ix<m.w; ix++) for(let iz=0; iz<m.d; iz++) tilesM.push(M4(-m.w*T/2+T/2+ix*T, -1, m.d*T/2-T/2-iz*T, .893));
    grp.add(instanced('Cube_Grass_Single', tilesM, grassTint));
    const u = new THREE.Mesh(new THREE.ConeGeometry(m.w*T*.55, 2.4, 4), under); u.rotation.set(Math.PI, Math.PI/4, 0); u.position.y = -3.1; grp.add(u);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(m.w*.9, .05, 6, 30), new THREE.MeshBasicMaterial({ color:0xffffff })); glow.rotation.x = Math.PI/2; glow.position.y = -2.1; grp.add(glow);
    grp.position.set(m.x, m.y, m.z); levelGroup.add(grp);
    const st = { x0:0, x1:0, z0:m.z-m.d*T/2, z1:m.z+m.d*T/2, top:m.y, bottom:m.y-2, mover:true };
    statics.push(st);
    return {...m, grp, st, dx:0};
  });
  // crates
  crates = L.crates.map(c => ({...c, alive:true}));
  const crateGroup = instanced('Cube_Crate', crates.map(c => M4(c.x,c.y,c.z,.98)));
  crateGroup.userData.isCrates = true; levelGroup.add(crateGroup); crates.group = crateGroup;
  // coins (instanced, spin together)
  coins = L.coins.map(c => ({...c, alive:true}));
  coinMesh = instanced('Coin', coins.map(c => M4(c.x,c.y,c.z,.42)), { Gold: lin(1.0,.62,.08), Gold_Dark: lin(.75,.38,.03) });
  coinMesh.traverse(m => { if(m.isMesh){ m.material = m.material.clone(); m.material.emissive = new THREE.Color(0x8a5a00); m.material.emissiveIntensity = .55; m.material.metalness = .3; m.material.roughness = .3; } });
  levelGroup.add(coinMesh);
  // gems
  gems = L.gems.map((g,i) => { const kind = ['Gem_Blue','Gem_Green','Gem_Pink'][g.id%3]; const o = ASSETS[kind].scene.clone(); o.scale.setScalar(.62); o.position.set(g.x,g.y,g.z); o.traverse(m=>{ if(m.isMesh){ m.castShadow = true; m.material = m.material.clone(); m.material.emissive = new THREE.Color(0x444444); } }); levelGroup.add(o); return {...g, o, alive:true}; });
  hearts = L.hearts.map(h => { const o = ASSETS.Heart.scene.clone(); o.scale.setScalar(.55); o.position.set(h.x,h.y,h.z); levelGroup.add(o); return {...h, o, alive:true}; });
  // enemies
  enemies = L.enemies.map(e => {
    const src = ASSETS[e.kind]; const s = fitScale(src.scene, e.kind==='Frog'?1.0:e.kind==='Bee'?1.1:1.25); const o = skClone(src.scene); o.scale.setScalar(s);
    o.traverse(m=>{ if(m.isMesh){ m.castShadow = true; m.frustumCulled = false; } });
    o.position.set(e.x, e.y, e.z); levelGroup.add(o);
    const mixer = new THREE.AnimationMixer(o); const acts = {}; for(const c of src.animations){ acts[c.name.split('|').pop()] = mixer.clipAction(c); }
    const walk = acts.Walk || acts.Flying || acts.Frog_Jump || acts.Idle || Object.values(acts)[0]; walk && walk.play();
    return {...e, o, mixer, acts, alive:true, t:Math.random()*6, dying:0, r: e.kind==='Frog'?.9:.85 };
  });
  hazards = L.hazards.map(h => { const o = ASSETS[h.kind].scene.clone(); if(h.kind==='Spikes'){ o.scale.setScalar(.42); } else { o.scale.setScalar(.6); } o.position.set(h.x,h.y,h.z); o.traverse(m=>{ if(m.isMesh) m.castShadow = true; }); levelGroup.add(o); return {...h, o, t:Math.random()*6}; });
  bouncers = L.bouncers.map(b => { const src = ASSETS.Bouncer; const o = skClone(src.scene); o.scale.setScalar(.62); o.position.set(b.x,b.y,b.z); levelGroup.add(o); const mixer = new THREE.AnimationMixer(o); const acts = {}; for(const c of src.animations) acts[c.name.split('|').pop()] = mixer.clipAction(c); acts.Bouncer_Idle && acts.Bouncer_Idle.play(); if(acts.Bouncer_Bounce){ acts.Bouncer_Bounce.setLoop(THREE.LoopOnce); } return {...b, o, mixer, acts}; });
  // brother signs (floating portrait bubbles)
  signs = L.signs.map(s => { const sp = makeBubble(s.who); sp.position.set(s.x, s.y+2.6, s.z); levelGroup.add(sp); return {...s, sp}; });
  // goal flag + pedestal
  const flag = ASSETS.Goal_Flag.scene.clone(); flag.scale.setScalar(1.2); flag.position.set(L.goal.x, L.goal.y, L.goal.z); flag.traverse(m=>{ if(m.isMesh) m.castShadow = true; }); levelGroup.add(flag);
  goal = {...L.goal, o:flag, reached:false};
  // decoration
  for(const p of L.props){ const src = ASSETS[p.kind]; if(!src) continue; const o = src.scene.clone(); o.scale.setScalar(p.kind.startsWith('Rock') ? p.s*.32 : p.kind.startsWith('Tree') ? p.s*.75 : p.s); o.position.set(p.x,p.y,p.z); o.rotation.y = Math.random()*6; o.traverse(m=>{ if(m.isMesh){ m.castShadow = true; m.receiveShadow = true; } }); levelGroup.add(o); }
  // clouds far below and around
  const cloudMat = new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xdfefff, emissiveIntensity:.55, roughness:1 });
  for(let i=0;i<26;i++){ const o = ASSETS['Cloud_'+(1+i%3)].scene.clone(); o.traverse(m=>{ if(m.isMesh) m.material = cloudMat; }); const s = 2+Math.random()*3; o.scale.setScalar(s); const side = i%2? 1:-1; o.position.set(side*(16+Math.random()*30), i%3===0 ? 4+Math.random()*10 : -12 - Math.random()*14, -Math.random()*(L.length+40)+20); levelGroup.add(o); }
  // reset state
  state = { coins:0, gems:[false,false,false], hearts:3, time:0, won:false, safe:new THREE.Vector3(0,0,-3), checkpointZ:0 };
  setActive(0, true);
  for(const b of bros){ b.root.position.set(0, 0, -3); b.vel.set(0,0,0); b.ground = true; b.jumps = 0; levelGroup.add(b.root); }
  bros[1].root.position.set(-1.4, 0, -1.6);
  trail.length = 0;
  camPos.set(0, 8, 10); camLook.set(0, 1, -6);
  setupRoute();$('trace').style.setProperty('--checkpoint',(-100*L.flag.z/L.length)+'%');A && A.setWorld(W.music,l);
  updateHUD();
  showBanner(worldName(w), t('level')+' '+(l+1));
}

function makeBubble(who){
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64,58,52,0,Math.PI*2); x.fill(); x.beginPath(); x.moveTo(50,104); x.lineTo(64,126); x.lineTo(78,104); x.fill();
  x.fillStyle = who===0 ? '#4fb3ff' : '#ffad3b'; x.beginPath(); x.arc(64,58,42,0,Math.PI*2); x.fill();
  x.fillStyle = '#fff'; x.font = 'bold 44px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(who===0 ? '⇈' : '✊', 64, 60);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(c), transparent:true, depthTest:true }));
  sp.scale.set(1.4,1.4,1.4); return sp;
}

// ---------- player / brothers ----------
let bros = [], active = 0, state = null;
const trail = [];
function setActive(i, silent){
  active = i;
  document.body.dataset.bro = BRO[i].key;
  $('swapIcon').textContent = BRO[1-i].name; $('swapFace').textContent = BRO[1-i].name[0];
  $('action').hidden = i!==1;
  if(!silent){ const a = bros[i], b = bros[1-i];
    const pa = a.root.position.clone(); a.root.position.copy(b.root.position); b.root.position.copy(pa);
    a.vel.copy(b.vel);a.root.rotation.copy(b.root.rotation);a.ground=b.ground;a.jumps=b.jumps;a.leap=0;b.obj.visible=true; burst(a.root.position.x, a.root.position.y+1, a.root.position.z, [BRO[i].color,'#ffffff'], 16, 5, .16, .6, 10);
    a.play('Yes', .1, true); sfx('swap', i); hint(t(i===0?'neoTip':'rioTip'));
  }
}
function groundAt(x, z, y, r=.35){
  let top = -Infinity;
  for(const s of statics){ if(x+r>s.x0 && x-r<s.x1 && z+r>s.z0 && z-r<s.z1 && s.top<=y+.45 && s.top>top) top = s.top; }
  for(const c of crates){ if(!c.alive) continue; const ct = c.y+1; if(Math.abs(x-c.x)<1+r && Math.abs(z-c.z)<1+r && ct<=y+.45 && ct>top) top = ct; }
  return top;
}
function pushOut(p, r=.4){
  const solids = statics.slice();
  for(const c of crates) if(c.alive) solids.push({x0:c.x-1,x1:c.x+1,z0:c.z-1,z1:c.z+1,top:c.y+1,bottom:c.y-1,crate:true});
  let hitCrate = false;
  for(const s of solids){
    if(p.y >= s.top-.4 || p.y+1.6 <= s.bottom) continue;
    if(p.x+r<=s.x0 || p.x-r>=s.x1 || p.z+r<=s.z0 || p.z-r>=s.z1) continue;
    const dx0 = p.x+r - s.x0, dx1 = s.x1 - (p.x-r), dz0 = p.z+r - s.z0, dz1 = s.z1 - (p.z-r);
    const m = Math.min(dx0,dx1,dz0,dz1);
    if(m===dx0) p.x -= dx0; else if(m===dx1) p.x += dx1; else if(m===dz0) p.z -= dz0; else p.z += dz1;
    if(s.crate) hitCrate = true;
  }
  return hitCrate;
}

// ---------- input ----------
const input = { x:0, z:0, jump:false, jumpHeld:false };
const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; if(e.code==='Space'){ e.preventDefault(); pressJump(); } if(e.code==='KeyQ') pressSwap(); if(e.code==='KeyE'||e.code==='KeyF') pressAction(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const stick = { id:null, ox:0, oy:0 };
const pad = $('pad'), knob = $('knob');
function padCenter(){ const r = pad.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }
$('touch').addEventListener('pointerdown', e => { if(stick.id!==null) return; stick.id = e.pointerId;
  // the joystick stays visible bottom-left; touching elsewhere on the left side also works (relative to the touch point)
  const [cx, cy] = padCenter(); if(Math.hypot(e.clientX-cx, e.clientY-cy) < 110){ stick.ox = cx; stick.oy = cy; } else { stick.ox = e.clientX; stick.oy = e.clientY; }
  pad.classList.add('on'); $('touch').setPointerCapture(e.pointerId); moveStick(e); });
function moveStick(e){ let dx = e.clientX-stick.ox, dy = e.clientY-stick.oy; const d = Math.hypot(dx,dy), R = 50; if(d>R){ dx*=R/d; dy*=R/d; } input.x = Math.abs(dx)<6?0:dx/R; input.z = Math.abs(dy)<6?0:dy/R; knob.style.transform = `translate(${dx}px,${dy}px)`; }
$('touch').addEventListener('pointermove', e => { if(e.pointerId!==stick.id) return; moveStick(e); });
const endStick = e => { if(e.pointerId!==stick.id) return; stick.id = null; input.x = input.z = 0; knob.style.transform = ''; pad.classList.remove('on'); };
$('touch').addEventListener('pointerup', endStick); $('touch').addEventListener('pointercancel', endStick);
const tap = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
tap('jump', () => pressJump()); tap('swap', () => pressSwap()); tap('action', () => pressAction());
function pressJump(){ if(!playing()||bros[active].bend) return; const b = bros[active], d = BRO[active];
  if(b.ground){ b.vel.y = d.jump; b.ground = false; b.jumps = 1; b.play('Jump', .05, true); sfx('jump', active); burst(b.root.position.x, b.root.position.y+.1, b.root.position.z, ['#ffffff'], 6, 3, .12, .4, 4); }
  else if(d.doubleJump && b.jumps===1){ b.vel.y = 11.5; b.jumps = 2;b.leap=.51;if(Math.random()<.25)say('wow'); b.play('Jump', .05, true); sfx('jump', 0); ring(b.root.position.x, b.root.position.y, b.root.position.z, BRO[0].color, 1.6, .4); burst(b.root.position.x, b.root.position.y, b.root.position.z, [BRO[0].color,'#ffffff'], 10, 4, .14, .5, 6); }
}
function pressSwap(){ if(!playing()) return; setActive(1-active); }
let punchCd=0;
function releaseInput(){for(const k in keys)keys[k]=false;input.x=input.z=0;stick.id=null;pad.classList.remove('on');knob.style.transform=''}
window.addEventListener('blur',releaseInput)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){releaseInput();A?.enable(false);if(playing()){mode='pause';show('pauseScreen')}}
 else if(soundOn)A?.enable(true)
})
function pressAction(){ if(!playing() || active!==1 || punchCd>0) return; const b = bros[1]; punchCd = .45; b.play('Punch', .05, true);
  const f = new THREE.Vector3(Math.sin(b.root.rotation.y), 0, Math.cos(b.root.rotation.y)); const px = b.root.position.x + f.x*1.4, pz = b.root.position.z + f.z*1.4, py = b.root.position.y;
  let broke = 0;specialPunch(b.root.position);
  for(const c of crates){ if(c.alive && Math.abs(c.x-px)<1.9 && Math.abs(c.z-pz)<1.9 && c.y-1 < py+2.2 && c.y+1 > py-.2){ breakCrate(c); broke++; } }
  for(const e of enemies){ if(e.alive && !e.dying && e.o.position.distanceTo(new THREE.Vector3(px,py+.6,pz))<1.9) defeat(e); }
  if(!broke) sfx('pulse', 1);
  ring(px, py+.8, pz, '#ffb347', 1.4, .3);
}
function breakCrate(c){
  bits(c.x,c.y,c.z,0xc57839,10);dailyAdd(1); c.alive = false; crates.group.userData.set(crates.indexOf(c), M4(0,-999,0,0));
  burst(c.x, c.y, c.z, ['#b07038','#d89a55','#6e4322','#ffe0a0'], 34, 8, .32, 1.1, 22);
  ring(c.x, c.y-.6, c.z, '#ffd27a', 2.6, .45); shake = Math.max(shake, .35); sfx('smash');
  if(Math.random()<.5){ coins.push({x:c.x,y:c.y,z:c.z,alive:true,spawned:true}); spawnCoin(coins[coins.length-1]); }
}
function spawnCoin(c){ const o = ASSETS.Coin.scene.clone(); o.scale.setScalar(.42); o.position.set(c.x,c.y,c.z); levelGroup.add(o); c.o = o; c.vy = 7; }
function defeat(e){
  e.dying = 1; e.alive = false; const d = e.acts.Death || e.acts.Frog_Death; if(d){ d.setLoop(THREE.LoopOnce); d.clampWhenFinished = true; Object.values(e.acts).forEach(a=>a!==d && a.fadeOut(.1)); d.reset().play(); }
  burst(e.o.position.x, e.o.position.y+.6, e.o.position.z, ['#ffffff','#ffe066','#ff7ab6','#7cf3ff'], 26, 7, .2, .9, 16); ring(e.o.position.x, e.o.position.y+.2, e.o.position.z, '#ffffff', 2.4, .4);
  shake = Math.max(shake,.25); sfx('pulse', 0); addCoins(3, e.o.position);
}

// ---------- game flow ----------
let mode = 'menu'; let curW = 0, curL = 0;
const playing = () => mode==='play' && state && !state.won;
function lang(){ return document.documentElement.lang || 'es'; }
function addCoins(n, at){ dailyAdd(0,n); state.coins += n; save.coins += n; updateHUD(); if(at) burst(at.x, at.y+1, at.z, ['#ffd23f','#fff3a0'], 8, 4, .14, .5, 10); }
function hurt(b, knock){
  if(state.inv>0)return;say('fall'); state.hearts--; state.inv = 1.6; b.play('HitReact', .05, true); sfx('impact'); shake = Math.max(shake, .3);
  b.vel.x = knock.x*7; b.vel.z = knock.z*7; b.vel.y = 7; b.ground = false; updateHUD();
  if(state.hearts<=0){ state.hearts = 3; respawn(true); hint(t('again')); }
}
function respawn(full){if(state.flag){let f=state.arenaReached?{...L.arena,z:L.arena.z+10}:L.flag;state.safe.set(f.x,f.y,f.z);for(let a of boards){a.time=0;a.st.top=a.y;a.o.visible=true;a.o.rotation.x=0}}
 trail.length=0; const b = bros[active]; b.root.position.copy(state.safe).add(new THREE.Vector3(0,1.5,0)); b.vel.set(0,0,0); state.inv = 1.4; burst(b.root.position.x,b.root.position.y+1,b.root.position.z,[BRO[active].color,'#fff'],18,5,.18,.7,8); if(full){ updateHUD(); } }
function win(){
  state.won = true;dailyAdd(2);say('win');A?.setWorld(12);$('duel').hidden=true; const b = bros[active]; b.play('Wave', .2, true); bros[1-active].play('Yes', .2, true);
  const key = curW+'-'+curL, stars = 1 + state.gems.filter(Boolean).length - (state.gems.every(Boolean)?0:0);
  const s3 = Math.min(3, state.gems.filter(Boolean).length); const got = Math.max(1, s3);
  save.stars[key] = Math.max(save.stars[key]||0, got);
  const idx = curW*LEVELS_PER_WORLD + curL + 2; save.unlocked = Math.max(save.unlocked, Math.min(idx, WORLDS.length*LEVELS_PER_WORLD)); persist();
  sfx('victory'); let k = 0; const fw = setInterval(() => { const a = Math.random()*6.28; burst(goal.x+Math.cos(a)*3, goal.y+4+Math.random()*3, goal.z+Math.sin(a)*3, ['#ff5d8f','#ffd23f','#5df2ff','#9cff6b','#c08bff'], 40, 9, .18, 1.4, 6); ring(goal.x, goal.y+.2, goal.z, '#ffffff', 4, .6); if(++k>6) clearInterval(fw); }, 260);
  const ticket=state;setTimeout(() => { if(state!==ticket)return;mode = 'win'; $('winStars').innerHTML = [0,1,2].map(i=>`<span class="${i<got?'on':''}">★</span>`).join(''); $('winCoins').textContent = state.coins; $('winTitle').textContent = t('great')[Math.floor(Math.random()*t('great').length)]; show('winScreen'); afterWinAd(); }, 1900);
}

// ---------- HUD / UI ----------
function updateHUD(){ if(!state) return;
  $('hearts').innerHTML = [0,1,2].map(i=>`<i class="${i<state.hearts?'on':''}">♥</i>`).join('');
  $('coins').textContent = state.coins; $('gems').innerHTML = state.gems.map(g=>`<i class="${g?'on':''}">◆</i>`).join('');
  $('lvl').textContent = (curW+1)+'-'+(curL+1);
}
let hintT = 0; function hint(s){ const h = $('hint'); h.textContent = s; h.classList.add('show'); hintT = 2.6; }
let bannerT = 0; function showBanner(a,b){ $('bannerA').textContent = a; $('bannerB').textContent = b; $('banner').classList.add('show'); bannerT = 2.4; }
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id!==id); document.body.classList.toggle('in-game', id==='hud'); }
function openMap(){ A?.setWorld(10); mode = 'map'; renderMap(); show('mapScreen'); }
let mapWorld=0;
if(save.stars['7-24']&&save.unlocked===200){save.unlocked=201;persist()}
function renderMap(){
  const tabs = $('worldTabs'); tabs.innerHTML = '';
  WORLDS.forEach((W,i) => { const locked = i*LEVELS_PER_WORLD >= save.unlocked; const b = document.createElement('button'); b.className = 'wtab'+(i===mapWorld?' sel':'')+(locked?' locked':''); b.style.setProperty('--c','#'+new THREE.Color(W.grass).getHexString()); b.innerHTML = `<b>${i+1}</b><span>${worldName(i)}</span>`; b.onclick = () => { if(locked) return; mapWorld = i; renderMap(); }; tabs.appendChild(b); });
  tabs.children[mapWorld]?.scrollIntoView({block:'nearest',inline:'center'})
  const grid = $('levelGrid'); grid.innerHTML = '';
  for(let l=0;l<LEVELS_PER_WORLD;l++){ const idx = mapWorld*LEVELS_PER_WORLD+l; const locked = idx >= save.unlocked; const st = save.stars[mapWorld+'-'+l]||0;
    const b = document.createElement('button'); b.className = 'lvl'+(locked?' locked':''); b.innerHTML = locked ? '🔒' : `<b>${l+1}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)}</small>`;
    b.onclick = () => { if(locked) return; startLevel(mapWorld, l); }; grid.appendChild(b); }
  requestAnimationFrame(()=>tabs.children[mapWorld]?.scrollIntoView({block:'nearest',inline:'center'}));$('mapCoins').textContent = save.coins;
  $('mapWorldName').textContent = worldName(mapWorld);
}

// ---------- ambient weather per world (petals, leaves, snow, sparkles, sand, embers) ----------
const WX = { meadow:{c:[0xffffff,0xffd1e8,0xfff4a8],n:90,v:-.6,sw:1.2,sz:.22}, beach:{c:[0xffffff,0xd8f6ff],n:60,v:.5,sw:.6,sz:.16}, forest:{c:[0x8fd45a,0xf2b84a,0xe2703a],n:80,v:-.9,sw:1.6,sz:.26},
  snow:{c:[0xffffff],n:220,v:-1.4,sw:.8,sz:.2}, candy:{c:[0xff7ac0,0x7ad7ff,0xfff07a,0xb58cff],n:120,v:-.7,sw:1,sz:.18}, desert:{c:[0xf7d79a,0xe9b96a],n:140,v:-.2,sw:2.4,sz:.12},
  lava:{c:[0xffb04a,0xff6a2a,0xffe07a],n:140,v:1.3,sw:.9,sz:.16}, sky:{c:[0xffffff,0xfff3a8,0xd9c8ff],n:110,v:-.3,sw:.7,sz:.18} };
const wxTex = (()=>{ const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16,16,0,16,16,16); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.5,'rgba(255,255,255,.85)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); })();
let wx = null;
function setWeather(id){ if(wx){ scene.remove(wx.pts); wx.pts.geometry.dispose(); wx.pts.material.dispose(); wx = null; } const d = WX[id]; if(!d) return;
  const n = d.n, pos = new Float32Array(n*3), col = new Float32Array(n*3), ph = new Float32Array(n), cc = new THREE.Color();
  for(let i=0;i<n;i++){ pos[i*3] = (Math.random()-.5)*30; pos[i*3+1] = Math.random()*18-2; pos[i*3+2] = -3-Math.random()*25; cc.set(d.c[i%d.c.length]); col.set([cc.r,cc.g,cc.b], i*3); ph[i] = Math.random()*6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.BufferAttribute(col,3));
  const mat = new THREE.PointsMaterial({ size:d.sz*2.6, map:wxTex, vertexColors:true, transparent:true, depthWrite:false, blending: id==='lava' ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation:true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts); wx = { pts, d, ph, pos }; }
function stepWeather(dt, now){ if(!wx) return; const { pos, d, ph } = wx, cx = camera.position.x, cz = camera.position.z, cy = camera.position.y;
  for(let i=0;i<ph.length;i++){ let x = pos[i*3], y = pos[i*3+1], z = pos[i*3+2]; y += d.v*dt*(.7+(i%5)*.12); x += Math.sin(now*.9+ph[i])*d.sw*dt; z += Math.cos(now*.7+ph[i])*d.sw*.5*dt;
    if(y < cy-14) y += 26; if(y > cy+12) y -= 26; if(x < cx-15) x += 30; if(x > cx+15) x -= 30; if(z < cz-28) z += 25; if(z > cz-3) z -= 25; pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = z; }
  wx.pts.geometry.attributes.position.needsUpdate = true; }
function startLevel(w,l){releaseInput();curW = w; curL = l; loadLevel(w,l); mode = 'play'; show('hud');say('go'); if(soundOn && A && !A.active) A.enable(true); }
$('playBtn').onclick = () => { if(soundOn && A && !A.active) A.enable(true); const n = Math.max(0, save.unlocked-1); mapWorld = Math.min(WORLDS.length-1,Math.floor(n/LEVELS_PER_WORLD)); openMap(); };

// rewarded video: double this level's reward; interstitial every 3 wins (native only, via window.BroboxAds)
let winsSinceAd = 0;
$('dblBtn').onclick = () => { const b = $('dblBtn'); if(b.disabled) return; b.disabled = true; const n=state.coins,source=state;let paid=false;const give = (ok) => {if(ok===false||paid)return;paid=true; save.coins = (save.coins||0) + n; persist(); if(source===state)$('winCoins').textContent = n*2; sfx('victory'); }; if(window.BroboxAds && window.BroboxAds.rewarded) window.BroboxAds.rewarded(give); else give(); };
function afterWinAd(){ $('dblBtn').disabled = false; winsSinceAd++; if(winsSinceAd>=3 && window.BroboxAds && window.BroboxAds.interstitial){ winsSinceAd = 0; try{ window.BroboxAds.interstitial(); }catch(e){} } }
$('nextBtn').onclick = () => { let w = curW, l = curL+1; if(l>=LEVELS_PER_WORLD&&w===WORLDS.length-1){openMap();return}if(l>=LEVELS_PER_WORLD){ l = 0; w = Math.min(WORLDS.length-1, w+1); } startLevel(w,l); };
$('againBtn').onclick = () => startLevel(curW, curL);
$('mapBtn').onclick = () => openMap();
$('pauseBtn').onclick = () => { releaseInput();mode = 'pause';show('pauseScreen'); };
$('resumeBtn').onclick = () => { mode = 'play'; show('hud'); };
$('quitBtn').onclick = () => openMap();
$('backBtn').onclick = () => { mode = 'menu'; show('titleScreen'); };
$('soundBtn').onclick = () => { soundOn = !soundOn; try{ localStorage.setItem('bbros-sound', soundOn?'on':'off'); }catch{} A && A.enable(soundOn); $('soundBtn').classList.toggle('off', !soundOn); };
$('soundBtn').classList.toggle('off', !soundOn);
// daily reward
function checkDaily(){
  const today = new Date().toISOString().slice(0,10); if(save.daily===today) return;
  const y = new Date(Date.now()-864e5).toISOString().slice(0,10); save.streak = save.daily===y ? (save.streak||0)+1 : 1; save.daily = today;
  const reward = 20 + Math.min(6, save.streak-1)*10; save.coins += reward; persist();
  $('dailyDays').innerHTML = [1,2,3,4,5,6,7].map(d=>`<div class="${d<=Math.min(7,save.streak)?'got':''}"><small>${t('day')} ${d}</small><b>${20+(d-1)*10}</b></div>`).join('');
  $('dailyAmount').textContent = '+'+reward; show('dailyScreen');
}
$('dailyOk').onclick = () => { show('titleScreen'); };

// ---------- main loop ----------
const camPos = new THREE.Vector3(0,8,10), camLook = new THREE.Vector3();
const clock = new THREE.Clock();
let titleBros = null;
function tick(){
  const dt = Math.min(clock.getDelta(), 1/20); const now = clock.elapsedTime;
  if(L && state && mode==='play'){
    if(playing()) step(dt);else if(state.won){bros[active].root.rotation.y=0;bros[1-active].root.rotation.y=0;pose(dt,bros[active],0)}
    if(mode==='play')stepWeather(dt, now);
    for(const b of bros) b.mixer.update(dt);
    for(const e of enemies) e.mixer.update(dt);
    for(const b of bouncers) b.mixer.update(dt);
    // coins spin
    if(coinMesh){ coins.forEach((c,i) => { if(c.spawned){ if(c.o){ c.o.rotation.y = now*3; } return; } coinMesh.userData.set(i, c.alive ? M4(c.x, c.y+Math.sin(now*3+i)*.08, c.z, .42, now*2.6+i*.3) : M4(0,-999,0,0)); }); }
    for(const g of gems) if(g.alive){ g.o.rotation.y = now*1.8; g.o.position.y = g.y + Math.sin(now*2.4+g.id)*.15; }
    for(const h of hearts) if(h.alive) h.o.rotation.y = now*2;
    for(const s of signs) s.sp.position.y = s.y + 2.6 + Math.sin(now*3+s.x)*.12;
    // camera
    document.body.style.backgroundPosition=(50+Math.sin(camPos.x*.04)*8)+'% '+(50+Math.sin(camPos.y*.074)*7)+'%';
    const b = bros[active]; const portrait = innerWidth < innerHeight;
    const off = portrait ? new THREE.Vector3(0, 7.2, 11.5) : new THREE.Vector3(0, 5.8, 9.5);
    if(state.won){off.set(0,1.92,4.7);bros[1-active].root.position.copy(b.root.position);bros[1-active].root.position.x+=1.36}
    const want = b.root.position.clone().add(off); camPos.lerp(want, 1 - Math.pow(.0015, dt));
    const look = b.root.position.clone().add(new THREE.Vector3(0, 1.2, state.won?0:portrait? -5 : -4)); camLook.lerp(look, 1 - Math.pow(.001, dt));
    shake *= Math.pow(.02, dt);
    camera.position.copy(camPos).add(new THREE.Vector3((Math.random()-.5)*shake, (Math.random()-.5)*shake, 0)); camera.lookAt(camLook);
    if(window.__iconCam){ const c = window.__iconCam, bp = bros[0].root.position; camera.position.set(bp.x+c[0], bp.y+c[1], bp.z+c[2]); camera.lookAt(bp.x+c[3], bp.y+c[4], bp.z+c[5]); if(bros[1]){ bros[1].root.position.set(bp.x+1.15, bp.y, bp.z+.1); bros[1].root.rotation.y = bros[0].root.rotation.y; } }
    sun.position.copy(b.root.position).add(new THREE.Vector3(-8, 18, 6)); sun.target.position.copy(b.root.position);
  }
  updateParticles(dt);flyBits(dt);
  if(hintT>0){ hintT -= dt; if(hintT<=0) $('hint').classList.remove('show'); }
  if(bannerT>0){ bannerT -= dt; if(bannerT<=0) $('banner').classList.remove('show'); }
  if(mode==='play')renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

function step(dt){
  state.time += dt; state.inv = Math.max(0, (state.inv||0)-dt); punchCd = Math.max(0, punchCd-dt);
  const b = bros[active], d = BRO[active], p = b.root.position;
  for(const m of movers){ const nx = m.x + Math.sin(state.time*m.speed + m.ph)*m.amp; m.dx = nx - m.grp.position.x; m.grp.position.x = nx; m.st.x0 = nx - m.w*T/2; m.st.x1 = nx + m.w*T/2;
    if(b.ground && Math.abs(p.y - m.y) < .05 && p.x > m.st.x0-.4 && p.x < m.st.x1+.4 && p.z > m.st.z0-.4 && p.z < m.st.z1+.4) p.x += m.dx; }
  // input (camera looks towards -z)
  let ix = input.x + ((keys.ArrowRight||keys.KeyD)?1:0) - ((keys.ArrowLeft||keys.KeyA)?1:0);
  let iz = input.z + ((keys.ArrowDown||keys.KeyS)?1:0) - ((keys.ArrowUp||keys.KeyW)?1:0);
  const len = Math.hypot(ix,iz); if(len>1){ ix/=len; iz/=len; }
  const speed = b.bend?4.7:active?7.2:8.25; const accel = b.ground ? (active?38:55) : 22;
  b.vel.x += (ix*speed - b.vel.x)*Math.min(1, accel*dt/speed*1.2);
  b.vel.z += (iz*speed - b.vel.z)*Math.min(1, accel*dt/speed*1.2);
  b.vel.y -= 32*dt; if(b.vel.y < -30) b.vel.y = -30;
  const oldY = p.y;
  p.x += b.vel.x*dt; p.z += b.vel.z*dt;
  const bumped = pushOut(p);
  if(bumped && active===0 && !state.crateHintShown){ state.crateHintShown = true; hint(t('needRio')); $('swap').classList.add('nudge'); setTimeout(()=>$('swap').classList.remove('nudge'), 3000); }
  p.y += b.vel.y*dt;
  const top = groundAt(p.x, p.z, oldY);
  const wasGround = b.ground;
  if(b.vel.y <= 0 && p.y <= top && oldY >= top - .5){ p.y = top; if(!wasGround && b.vel.y < -9){ burst(p.x, p.y+.1, p.z, ['#ffffff','#e8f0ff'], 8, 3.5, .14, .4, 6); b.squish=.19;b.play('Jump_Land', .05, true); sfx('land'); } b.vel.y = 0; b.ground = true; b.jumps = 0; }
  else b.ground = false;
  route(dt,b,p,iz)
  if(b.ground){ state.safeT = (state.safeT||0) + dt; if(state.safeT > .35 && top>-50&&!state.flag&&p.z>L.flag.z+2&&!b.bend){ state.safe.set(p.x, top, p.z); } } else state.safeT = 0;
  // facing + animation
  const hv = Math.hypot(b.vel.x, b.vel.z);
  if(hv > .6){ const target = Math.atan2(b.vel.x, b.vel.z); let dr = target - b.root.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); b.root.rotation.y += dr*Math.min(1, dt*14); }
  const busy = b.current && ['Punch','HitReact','Jump_Land','Yes'].some(n=>b.actions[n]===b.current) && b.current.isRunning();
  if(b.ground && hv>5 && Math.random()<dt*14) burst(p.x - b.vel.x*.05, p.y+.08, p.z - b.vel.z*.05, ['#ffffff','#e9dcc5'], 2, 1.6, .12, .35, 2);
  if(!busy&&!b.climbing&&!b.bend&&!b.haul){ if(!b.ground) b.play(b.vel.y>0 ? 'Jump' : 'Jump_Idle', .15); else if(hv>4.5) b.play('Run', .15); else if(hv>.7) b.play('Walk', .15); else b.play('Idle', .25); }
  pose(dt,b,hv)
  // fell
  if(p.y < -10+Math.min(state.safe.y,L.flag.y)){say('fall'); sfx('impact'); state.hearts--; if(state.hearts<=0) state.hearts = 3; updateHUD(); respawn(); hint(t('fell')); }
  // buddy follows the trail
  trail.push({x:p.x, y:p.y, z:p.z, r:b.root.rotation.y, g:b.ground, t:state.time}); while(trail.length>2 && state.time - trail[1].t > .28) trail.shift();
  const bud = bros[1-active], tp = trail[0];
  if(tp){ const target = new THREE.Vector3(tp.x - Math.cos(tp.r)*1.1, tp.y, tp.z + Math.sin(tp.r)*1.1);
    const dist = bud.root.position.distanceTo(target);
    if(dist > 10){ bud.root.position.copy(target); }
    const before = bud.root.position.clone(); bud.root.position.lerp(target, Math.min(1, dt*(dist>3 ? 12 : 7)));
    const bv = before.distanceTo(bud.root.position)/dt;
    if(bv > .4){ bud.root.rotation.y = Math.atan2(bud.root.position.x-before.x, bud.root.position.z-before.z); }
    pose(dt,bud,bv);bud.play(bv>4.5 ? 'Run' : bv>.7 ? 'Walk' : (tp.g ? 'Idle' : 'Jump_Idle'), .2);
  }
  // collectibles
  coins.forEach((c,i) => { if(!c.alive) return;
    if(c.spawned && c.o){ c.vy -= 20*dt; c.y += c.vy*dt; const gt = groundAt(c.x, c.z, c.y+.5); if(c.y < gt+.6){ c.y = gt+.6; c.vy = 0; } c.o.position.set(c.x, c.y, c.z); }
    if(Math.abs(c.x-p.x)<1.05 && Math.abs(c.z-p.z)<1.05 && c.y > p.y-.4 && c.y < p.y+2.4){ c.alive = false; if(c.o){ levelGroup.remove(c.o); } addCoins(1); burst(c.x,c.y,c.z,['#ffd23f','#fff6c2'],7,3.5,.11,.4,4); sfx('tile', state.coins%12); } });
  for(const g of gems){ if(g.alive && g.o.position.distanceTo(tmp.set(p.x,p.y+.9,p.z))<1.4){ g.alive = false; levelGroup.remove(g.o); state.gems[g.id] = true; burst(g.x,g.y,g.z,['#7cf3ff','#ffffff','#ff7ab6','#b38cff'],30,7,.18,1.0,8); ring(g.x,g.y-.6,g.z,'#ffffff',3,.5); sfx('crystal'); hint(t('gem')); updateHUD(); } }
  for(const h of hearts){ if(h.alive && h.o.position.distanceTo(tmp.set(p.x,p.y+.9,p.z))<1.3){ h.alive = false; levelGroup.remove(h.o); state.hearts = Math.min(3, state.hearts+1); sfx('relay'); burst(h.x,h.y,h.z,['#ff5d7a','#fff'],14,4,.14,.6,6); updateHUD(); } }
  // enemies
  for(const e of enemies){
    if(e.dying){ e.dying -= dt*.9; if(e.dying<=0 && e.o.parent){ levelGroup.remove(e.o); burst(e.o.position.x, e.o.position.y+.5, e.o.position.z, ['#ffffff'], 10, 3, .12, .5, 4); } continue; }
    if(!e.alive) continue;
    e.t += dt*e.speed; const ox = Math.sin(e.t)*e.range; const prevX = e.o.position.x; e.o.position.x = e.x + ox;
    e.o.rotation.y = (e.o.position.x - prevX) > 0 ? Math.PI/2 : -Math.PI/2;
    if(e.kind==='Bee') e.o.position.y = e.y + Math.sin(e.t*2.2)*.4;
    const ep = e.o.position, dx = p.x-ep.x, dz = p.z-ep.z, dist = Math.hypot(dx,dz);
    const eTop = ep.y + (e.kind==='Bee'?1.2:1.15);
    if(dist < e.r+.45 && p.y < eTop+.3 && p.y+1.6 > ep.y){
      if(b.vel.y < -1 && p.y > eTop - .55){ defeat(e); b.vel.y = 12; b.jumps = 1; b.play('Jump', .05, true); }
      else hurt(b, new THREE.Vector3(dx,0,dz).normalize());
    }
  }
  // hazards
  for(const h of hazards){
    if(h.kind==='Hazard_Saw'){ h.t += dt*h.speed; h.o.position.x = h.x + Math.sin(h.t)*h.range; h.o.rotation.z += dt*10; }
    const hp = h.o.position; if(Math.abs(p.x-hp.x) < (h.kind==='Spikes'?.95:1.05) && Math.abs(p.z-hp.z) < .95 && p.y < hp.y + (h.kind==='Spikes'?1.3:.9) && p.y+1.6 > hp.y - .9){ hurt(b, new THREE.Vector3(0,0,1)); }
  }
  // bouncers
  for(const bo of bouncers){ if(b.vel.y<=0 && Math.abs(p.x-bo.x)<1.2 && Math.abs(p.z-bo.z)<1.2 && p.y < bo.y+1.4 && p.y > bo.y-.2){ b.vel.y = 19; b.ground = false; b.jumps = 1; p.y = bo.y+1.3; b.play('Jump', .05, true); sfx('bridge'); ring(bo.x, bo.y+1.1, bo.z, '#9cff6b', 2.2, .4); if(bo.acts.Bouncer_Bounce){ bo.acts.Bouncer_Bounce.reset().play(); } } }
  // signs: helper tips
  for(const s of signs){ const dd = Math.hypot(s.x-p.x, s.z-p.z); if(dd<3.5 && !s.told){ s.told = true; if(s.who!==active){ hint(t(s.who===0?'needNeo':'needRio')); $('swap').classList.add('nudge'); setTimeout(()=>$('swap').classList.remove('nudge'), 3000); } } }
  // goal
  if(!state.won && !boss?.hp && Math.abs(p.x-goal.x)<2 && Math.abs(p.z-goal.z)<2 && p.y > goal.y-.5) win();
  // invulnerability blink
  b.obj.visible = !(state.inv>0 && Math.floor(state.time*14)%2===0);
}

// ---------- title scene ----------
function setupTitle(){
  // a small island with both brothers waving
  loadLevel(0,0); mode = 'menu';
  for(const b of bros){b.root.rotation.y=0;b.play('Wave', .2, true); }
  setTimeout(()=>{ if(mode!=='menu')return;bros[0].play('Idle'); bros[1].play('Yes',.2,true); }, 1600);
}

// BB2 • shared geometry and level-specific play pieces
const shapes={cube:new THREE.BoxGeometry(),ball:new THREE.SphereGeometry(.5,16,12),gem:new THREE.OctahedronGeometry(.6),peg:new THREE.CylinderGeometry(.5,.5,1,16),cone:new THREE.ConeGeometry(.54,1,12)}
const paints=new Map(),pi=Math.PI,clamp=THREE.MathUtils.clamp
let rotors=[],boards=[],flagPost,boss,darts=[],debris=[],hintKey='',landDust=0
function part(group,x,y,z,w,h,d,color,shape='cube'){
 if(!paints.has(color))paints.set(color,new THREE.MeshStandardMaterial({color,roughness:.48,metalness:.09}))
 let o=new THREE.Mesh(shapes[shape],paints.get(color));o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);return o
}
function group(x,y,z,parent=levelGroup){let o=new THREE.Group();o.position.set(x,y,z);parent.add(o);return o}
function bits(x,y,z,color,n=12,s=.36){
 for(let j=0;j<n;j++){
 let a=Math.random()*6.28,r=1+Math.random()*5
 let o=part(levelGroup,x,y,z,s*(.6+Math.random()),s*.7,s*.82,color)
 debris.push({o,v:new THREE.Vector3(Math.sin(a)*r,3+Math.random()*7,Math.cos(a)*r),age:0})}
 while(debris.length>70)debris.shift().o.removeFromParent()
}
function flyBits(dt){
 for(let j=debris.length-1;j>=0;j--){
 let a=debris[j],p=a.o.position,old=p.y;a.age+=dt;a.v.y-=23*dt;p.addScaledVector(a.v,dt)
 a.o.rotation.x+=dt*a.v.z*2;a.o.rotation.y+=dt*6
 if(a.v.y<0){const y=groundAt(p.x,p.z,old,.06);if(old>=y&&p.y<=y){p.y=y+.02;a.v.y*=-.39;a.v.x*=.71;a.v.z*=.71}}
 if(a.age>1)a.o.scale.multiplyScalar(Math.exp(-dt*5))
 if(a.age>1.65){a.o.removeFromParent();debris.splice(j,1)}
 }}
function setupRoute(){
 rotors=[];boards=[];debris=[];boss=null;darts=[];hintKey='';punchCd=0;landDust=0;shake=0
 $('duel').hidden=true;$('track').style.width='0%';$('cry').hidden=true
 for(let b of bros){b.obj.visible=true;b.bend=0;b.squish=0;b.emote=0;b.leap=0;b.root.rotation.set(0,Math.PI,0);b.play('Idle',.01,true)}
 for(let v of L.props){
 if(v.kind==='windmill'){
 let g=group(v.x,v.y,v.z);g.scale.setScalar(v.s);part(g,0,1.3,0,1.5,4,1.5,0xffdeb2,'peg');part(g,0,3.8,0,2,1.3,2,0xdf4233,'cone')
 let hub=group(0,3,1,g);rotors.push(hub);for(let n=0;n<4;n++){let f=group(0,0,0,hub);f.rotation.z=n*pi/2;part(f,0,1.25,0,.43,2.4,.15,0xfff4df);part(f,0,1.9,.09,.43,.3,.04,0xea4a35)}
 part(hub,0,0,.2,.6,.6,.6,0xffc229,'ball')}
 if(v.kind==='lunar'){let g=group(v.x,v.y,v.z);for(let j=-1;j<2;j++)part(g,j,0,0,2,7*v.s-4*Math.abs(j),2,[0x57f7ff,0xa783ff,0xff82c0][j+1],'gem').rotation.z=-j*.42}
 }
 for(let a of L.tasks){
 let g=a.g=group(a.x,a.y,a.z),blue=0x1183dc,gold=0xffb11e
 if(a.type==='climb'){
 for(let j of [-1,1])part(g,j,2.8,.12,.22,5.9,.21,blue)
 for(let j=0;j<10;j++)part(g,0,.32+j*.56,.18,2,.14,.2,0xffd759)
 }else if(a.type==='crawl'){
 for(let j of [-1,1]){part(g,j*2.6,1.22,0,2.8,2.44,2.4,blue);part(g,j*1.29,.62,0,.17,1.24,2.5,0x92fbff)}
 part(g,0,1.93,0,2.6,1.36,2.4,blue)
 for(let j=-3;j<=3;j++)part(g,j,2.64,0,.47,.47,.47,0x87f6ff,'gem')
 }else if(a.type==='wall'){
 for(let j=0;j<4;j++)for(let k=0;k<6;k++)part(g,(k-2.5)*1.32,j*.93+.46,0,1.28,.88,1.1,(k+j)%2?0xd3542d:0xf98b3c)
 for(let j of [-1,1])part(g,0,1.7,.58,.19,1.5,.1,0xffef99).rotation.z=j*.83
 }else{
 a.block=group(0,0,0,g);a.travel=0
 part(a.block,0,1,0,2.1,2.05,2.1,0xb64c21)
 for(let j of [-1,1]){part(a.block,j*.87,1,0,.24,2.12,2.2,gold);part(a.block,j*.24,1,1.1,.2,.89,.1,0xffefd8).rotation.z=j*.7}
 for(let j of [-1,1])part(g,j*1.2,.04,-2.4,.12,.12,6,0xffd049)
 part(g,0,.06,-5,2.25,.12,2.25,0x12e9b5)
 a.lock=group(0,0,-6.8,g)
 for(let j=-4;j<=4;j++)part(a.lock,j,1.6,0,.47,3.2,.42,gold)
 part(a.lock,0,3.1,0,8.5,.25,.5,0x872d13)
 }
 const sp=makeBubble(a.type==='wall'||a.type==='push'?1:0);g.add(sp);sp.position.set(0,a.type==='climb'?6.8:a.type==='wall'?4.7:3.55,0);a.badge=sp
 }
 if(!paints.has(0x12e9b5))paints.set(0x12e9b5,new THREE.MeshStandardMaterial({color:0x12e9b5}));let f=L.flag;flagPost=group(f.x-2.6,f.y,f.z)
 part(flagPost,0,1.85,0,.13,3.7,.13,0xffedc4,'peg');part(flagPost,.79,3,0,1.55,1,.12,0xffbd22);part(flagPost,.8,3,.1,.54,.54,.23,0xfffcd3,'gem')
 for(let j=0;j<7;j++){
 let {x,y,z}=L.bridge;z-=2*j+1
 let o=group(x,y,z)
 part(o,0,-.23,0,5.6,.46,1.93,j%2?0xb65a30:0xe98b43)
 for(let k of [-1,1])part(o,2.55*k,.015,0,.21,.03,.24,0xffeb9c,'peg')
 let st={x0:x-2.8,x1:x+2.8,z0:z-1,z1:z+1,top:y,bottom:y-.45}
 boards.push({o,st,time:0,y});statics.push(st)
 }
 if(L.arena)makeBoss()
}
function mark(a,idx){if(hintKey!==a.type+idx){hintKey=a.type+idx;hint(tr(idx))}}
function smash(a){
 a.done=true;a.g.visible=false;shake=.42;sfx('smash');say('boom')
 for(let j=-3;j<=3;j++){bits(a.x+j,a.y+1.6,a.z,j%2?0xf69932:0xb64d2a,7,.54);burst(a.x+j,a.y+2,a.z,['#ffed93','#ff7552','#ffffff'],19,8,.17,.75,17)}
 ring(a.x,a.y+.6,a.z,'#ffb241',5,.5);dailyAdd(1)
}
function specialPunch(p){
 for(let a of L.tasks)if(a.type==='wall'&&!a.done&&Math.abs(p.z-a.z)<3.35&&Math.abs(p.x-a.x)<4.4&&p.y>=a.y-.42){smash(a);return}
 if(boss&&boss.hp&&p.distanceTo(boss.o.position)<4.05)bossHit(1)
}
function route(dt,b,p,iz){
 b.bend=0;b.haul=false;b.climbing=false
 for(let h of rotors)h.rotation.z+=dt*.64
 for(let a of L.tasks){
 let dz=p.z-a.z,dx=Math.abs(p.x-a.x),dy=p.y-a.y
 if(a.done||dx>4.65||dz>8||dz< -8)continue
  if(a.type==="crawl")a.g.visible=dz> -1.84; if(dz>0&&dz<7.8)mark(a,{wall:2,crawl:3,climb:4,push:5}[a.type])
 if(a.type==='wall'&&dz<1.02&&dz>-.6){p.z=a.z+1.02;b.vel.z=0}
 if(a.type==='crawl'&&Math.abs(dz)<1.86){
 if(active===0&&dx<1.09&&dy<1.1){b.bend=1;p.y=a.y;b.vel.y=0;b.ground=true;b.jumps=0}
 else if(dz>0||dz> -1.6&&active===1){p.z=a.z+1.86;b.vel.z=0}
 else p.z=a.z-1.86}
 if(a.type==='push'){
 const dist=dz+a.travel
 if(dist<1.52&&dist>-.8&&dx<1.47){
 if(active===1&&iz<-.12&&dy<.55){a.travel=Math.min(5,a.travel+dt*3.4);a.block.position.z=-a.travel;b.haul=true
 if(Math.floor(a.travel*3)>Math.floor((a.travel-dt*3.4)*3)){sfx('land');burst(a.x,a.y+.2,p.z-1,['#ffe8ac'],4,2,.12,.3,7)}}
 p.z=a.z-a.travel+1.52;b.vel.z=0}
 if(dz< -6.1&&dz> -7.3){p.z=a.z-6.1;b.vel.z=0}
 if(a.travel>=5){a.done=true;a.lock.visible=a.badge.visible=false;bits(a.x,a.y+2,a.z-6.8,0xffba39,20);shake=.18;sfx('crystal');say('wow');dailyAdd(1)}
 }
 if(a.type==='climb'&&dz>0&&dz<1.12&&dy<5.55&&dy>-.5&&iz<-.1&&dx<1.5&&active===0){
 b.climbing=true;p.z=a.z+.48;p.x+=(a.x-p.x)*dt*9;p.y+=dt*4.4;b.vel.set(0,0,0);b.ground=false;b.jumps=1
 if(p.y>=a.y+5.52){p.y=a.y+5.65;p.z=a.z-.7;b.vel.z=-3;b.climbing=false;sfx('relay')}}
 }
 let f=L.flag
 if(!state.flag&&p.z<=f.z&&p.y>f.y-1.5){
 state.flag=true;flagPost.children[1].material=paints.get(0x12e9b5);hint(tr(6));sfx('crystal');say('wow')
 burst(f.x,f.y+2,f.z,['#ffcf29','#47ffce','#ffffff'],60,7);ring(f.x,f.y+.2,f.z,'#47ffce',4,.75)}
 for(let a of boards){
 if(!a.time&&p.z>=a.st.z0&&p.z<a.st.z1&&Math.abs(p.y-a.y)<.2&&b.ground)a.time=.01
 if(a.time){a.time+=dt;a.o.rotation.x=Math.sin(a.time*40)*.06
 if(a.time>.64&&a.o.visible){a.o.visible=false;a.st.top=-999;sfx('smash');bits(a.o.position.x,a.y,a.o.position.z,0xd58446,12,.46);shake=.13}
 if(a.time>4){a.time=0;a.st.top=a.y;a.o.visible=true;a.o.rotation.x=0}}
 }
 $('track').style.width=clamp(-100*p.z/L.length,0,100)+'%'
 if(boss?.hp)fight(dt,b,p)
}
const captains=['Pompo','Claki','Bambúm','Floki','Mochi','Duna','Brasa','Cirro','Turbín','Nébola']
function makeBoss(){
 const {x,y,z}=L.arena,o=group(x,y,z),k=curW,col=[0x92db39,0xfb5041,0x24ad86,0x5adaff,0xff78b4,0xffbd30,0xed3913,0x8c74fe,0x148bce,0xbf4eff][k]
 boss={o,x,y,z,hp:3,cd:0,age:0,fire:1.75,arms:[],col}
 part(o,0,1.3,0,3.8,3.1,2.7,col,'ball')
 part(o,0,.92,1.1,2.4,1.64,.8,0xffedbf,'ball')
 part(o,0,.85,1.53,.39,.33,.15,0x461738,'ball')
 for(let j of [-1,1]){
 part(o,j*.68,1.7,1.14,1,1.19,.51,0xffffff,'ball');part(o,j*.66,1.64,1.39,.49,.79,.24,0x18214b,'ball');part(o,j*.66-.07,1.82,1.51,.17,.22,.11,0xffffff,'ball')
 part(o,j*.72,2.24,1.31,1,.21,.23,0x241733,'ball').rotation.z=j*.32
 let arm=group(j*1.52,1,0,o);boss.arms.push(arm)
 part(arm,j*.58,0,0,1.38,1.3,1.4,col,'ball')
 for(let i=0;i<k%3+1;i++)part(arm,j*(.56+.36*i),.73,0,.54,.88,.57,0xffe890,k%2?'cone':'gem')
 part(o,j*.92,.12,.17,1.36,.63,1.45,0x302455,'ball')
 }
 for(let i=0;i<3+k%4;i++){let r=i/(2+k%4)-.5;part(o,r*2.7,2.96-r*r*1.7,0,.67,1.3+.3*Math.cos(i),.76,k%2?0xffbe38:0xffffff,['gem','cone','ball'][k%3]).rotation.z=-r}
}
function bossHit(who){
 let a=boss;if(a.cd>0||!a.started||!a.hp)return
 if(who!==(a.hp===2?0:1)){hint(tr(a.hp===2?8:7));return}
 a.hp--;a.cd=1.22;shake=.35;bits(a.x,a.y+2,a.z,a.col,24);sfx('smash');say(a.hp?'boom':'laugh')
 ring(a.x,a.y+.15,a.z,'#ffb32a',5,.5);burst(a.x,a.y+1,a.z,['#ffde52','#ff5688','#31faec'],100,10,.21,1,17)
 for(let q of darts)q.o.removeFromParent();darts=[]
 if(!a.hp){a.o.visible=false;$('duel').hidden=true;A.setWorld(curW);addCoins(25)}
 else hint(tr(a.hp===2?8:7))
}
function fight(dt,b,p){
 let a=boss,t=a.age+=dt,k=curW
 if(p.z>a.z+18){if(a.started){a.started=false;$('duel').hidden=true;A.setWorld(k)}return}
 if(p.z<=a.z+10&&p.y>=a.y-.3)state.arenaReached=true
 if(!a.started){a.started=true;A.setWorld(11);hint(tr(a.hp===2?8:7))}
 a.cd-=dt;a.fire-=dt
 const r=a.o.position;r.x=a.x+Math.sin(t*(.76+k*.065))*(1.4+k*.22)
 r.z=a.z+Math.sin(t*1.53)*(k%3)*.65;r.y=a.y+Math.abs(Math.sin(t*3))*.22
 a.o.scale.y=1+.05*Math.sin(t*5)-(a.cd>0?.23*Math.sin(a.cd*pi/1.22):0)
 a.arms.forEach((v,i)=>v.rotation.z=(i?-1:1)*(.36*Math.sin(t*5)+(a.fire<.56?.82:0)))
 $('duel').hidden=false;$('duel').textContent=captains[k]+'  '+ '♥'.repeat(a.hp)+'   ·   '+(a.hp===2?'Neo ↑':'Rio ✦')
 if(p.z<a.z-3)p.z=a.z-3
 const dist=Math.hypot(p.x-r.x,p.z-r.z)
 if(dist<2&&p.y>r.y+1.86&&p.y<r.y+3.33&&b.vel.y<0){if(active===0)bossHit(0);b.vel.y=12;b.jumps=1}
 else if(dist<1.46&&p.y<r.y+1.9&&a.cd<0){hurt(b,new THREE.Vector3(0,0,1));p.z+=1}
 if(a.fire<=0&&a.cd<=0){
 a.fire=2.69-k*.086;sfx('pulse');let n=1+k%3
 for(let j=0;j<n;j++){let v=Math.atan2(p.x-r.x,Math.max(3,p.z-r.z))+(j-(n-1)/2)*.49
 darts.push({o:part(levelGroup,r.x,r.y+.64,r.z,.86,.86,.86,0xff5d73,'gem'),v,age:0})}}
 darts=darts.filter(q=>{
 q.age+=dt;let s=q.o.position;s.x+=(Math.sin(q.v)*5+(k%2?Math.sin(q.age*6)*1.5:0))*dt;s.z+=Math.cos(q.v)*(4.3+k*.32)*dt;s.y=a.y+.52+(k%4===2?Math.abs(Math.sin(q.age*5)):0);q.o.rotation.y+=dt*6
 let hit=s.distanceToSquared(tmp.set(p.x,p.y+.62,p.z))<1.06
 if(hit)hurt(b,new THREE.Vector3(0,0,1))
 if(hit||q.age>3.7){q.o.removeFromParent();return false}return true})
}

let lastCry=-20
function say(k){
 if(state.time-lastCry<1.6&&!['fall','laugh','win'].includes(k))return
 lastCry=state.time
 let ch=bros[active];ch.emote=.92;ch.mood=k
 $('cry').textContent=({go:tr(13),fall:'Ufff!',wow:'Wooow!',laugh:tr(14),boom:'Bum!',win:tr(14)})[k]
 $('cry').hidden=false
 if(soundOn)A?.speak(k,active)
}
function faceRig(ch,head,acc){
 let g=group(0,.112,.442,acc)
 ch.mouth=part(g,0,0,0,.172,.07,.054,0x390f2d,'ball')
 ch.tongue=part(g,0,-.027,.023,.102,.037,.023,0xff6583,'ball')
 ch.brows=[]
 for(let j of [-1,1]){
 let e=part(g,j*.264,.458,-.096,.12,.028,.05,0x3e2427,'ball');ch.brows.push(e)
 part(g,j*.205,.073,-.044,.1,.049,.048,0xff9473,'ball')
 }
 ch.limbs=['UpperArmL','UpperArmR','UpperLegL','UpperLegR'].map(n=>ch.obj.getObjectByName(n))
 ch.head=head;ch.ears=['Ear1L','Ear1R'].map(n=>ch.obj.getObjectByName(n))
}
function pose(dt,b,hv){
 let t=state.time,lead=b.i===active,s=lead&&b.bend,run=hv>1,climb=lead&&b.climbing,push=lead&&b.haul
 let beat=t*(b.i?12:16)
 b.emote=Math.max(0,b.emote-dt);b.squish=Math.max(0,b.squish-dt)
 if(lead&&!b.emote)$('cry').hidden=true
 let cheer=b.emote>0&&['wow','win','laugh'].includes(b.mood)
 if(b.mouth){
 let y=b.emote?.12+.06*Math.sin(t*26):run?.081:.032
 b.mouth.scale.y=y;b.mouth.scale.x=cheer?.24:b.emote?.11:.14
 b.tongue.visible=y>.07;b.tongue.position.y=-y*.26
 b.brows.forEach((v,j)=>v.rotation.z=(j?1:-1)*(cheer?-.28:run?.42:.05))
 }
 let k=1-.16*Math.sin(pi*b.squish/.19),broad=b.i?1.13:.98
 b.root.scale.set(broad/k,(s?.51:b.i?1.04:1)*k,broad/k)
 b.obj.rotation.x=s?.22:push?.33:climb?.12:run?(b.i?.13:.2):0
 b.obj.rotation.z=run&&!climb?Math.sin(beat)*.037:0
 b.actions.Run.timeScale=clamp(hv/(b.i?7.2:6.7),.68,1.42)
 if(climb||push||s)b.play(s?'Duck':climb?'Walk':'Run',.1)
 if(climb||push){
 b.limbs?.forEach((q,j)=>{if(!q)return
 if(j<2)q.rotation.x=climb?-2.25+.68*Math.sin(beat*.75+j*pi):-1.36
 else if(climb)q.rotation.x=.87*Math.sin(beat*.75+j*pi)})
 }
 if(lead&&b.jumps===2&&!b.ground&&b.leap>0){b.leap=Math.max(0,b.leap-dt);b.obj.rotation.y=2*pi*(1-b.leap/.51)}
 else b.obj.rotation.y=0
 if(lead&&b.emote){let q=b.root.position.clone();q.y+=2.76;q.project(camera);$('cry').style.left=clamp((q.x+1)*50,12,88)+'%';$('cry').style.top=clamp((1-q.y)*50,22,78)+'%'}
}
function quests(){
 let day=new Date().toISOString().slice(0,10)
 if(save.qday!==day){save.qday=day;save.tasks=[0,0,0];save.claims=[false,false,false];persist()}
 return [20+Number(day.slice(-2))%11,6,1]
}
function dailyAdd(i,n=1){
 const targets=quests();if(save.tasks[i]>=targets[i])return
 save.tasks[i]+=n
 if(save.tasks[i]>=targets[i]&&!save.claims[i]){
 save.claims[i]=true;let amount=[25,40,60][i]*([6,0].includes(new Date().getUTCDay())?2:1)
 save.coins+=amount;sfx('crystal');hint(tr(10+i)+'  +'+amount)
 }
 persist()
}
function journal(){
 const q=quests();$('qhead').textContent=tr(9)
 $('qbody').innerHTML=q.map((v,i)=>'<div>'+tr(10+i)+' &nbsp; '+Math.min(v,save.tasks[i])+' / '+v+' &nbsp; <strong>'+(save.claims[i]?'✓':'+'+[25,40,60][i]*([6,0].includes(new Date().getUTCDay())?2:1))+'</strong></div>').join('')
 show('journal')
}
$('tasksBtn').onclick=journal;$('qok').onclick=()=>show('titleScreen');

// ---------- boot ----------
(async () => {
  $('loadingBar').style.width = '5%';
  await loadAssets(f => $('loadingBar').style.width = (5+f*95)+'%');
  bros = [makeBrother(0), makeBrother(1)];
  mode="menu";A?.setWorld(10);quests();
  show('titleScreen');
  checkDaily();
  document.body.classList.add('ready');
  if(location.hash==='#test') window.__test = { start:(w,l)=>startLevel(w,l), goal:()=>{ const b=bros[active]; b.root.position.set(goal.x, goal.y+.5, goal.z); }, crate:()=>{ const c=crates.find(c=>c.alive); if(!c) return 'none'; setActive(1,true); const b=bros[1]; b.root.position.set(c.x, c.y-1, c.z+1.6); b.root.rotation.y=Math.PI; pressAction(); return crates.filter(c=>!c.alive).length; }, enemy:()=>{ const e=enemies.find(e=>e.alive); if(!e) return 'none'; const b=bros[active]; b.root.position.set(e.o.position.x, e.o.position.y, e.o.position.z); return state.hearts; }, state:()=>({mode, hearts:state.hearts, coins:state.coins, won:state.won}) };
  tick();
})();
