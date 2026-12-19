// Bingo — the little pufferfish. three.js engine, side view under the sea.
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { clone as skClone } from './lib/SkeletonUtils.js';
import { WORLDS, LEVELS_PER_WORLD, buildLevel, TOP, BOTTOM } from './levels.js';
import { t, worldName } from './i18n.js';

const $ = id => document.getElementById(id);
const lin = (r,g,b) => new THREE.Color().setRGB(r,g,b, THREE.LinearSRGBColorSpace);

// ---------- renderer ----------
const canvas = $('world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio||1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x3aa9d6, 14, 48);
const camera = new THREE.PerspectiveCamera(45, 1, .1, 200);
const hemi = new THREE.HemisphereLight(0xdff6ff, 0x1d4f73, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-4, 14, 10); scene.add(sun);
function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// ---------- assets ----------
const loader = new GLTFLoader(); const ASSETS = {};
const NEEDED = ['Puffer','Tetra','RoyalGramma','Goldfish','Piranha','Shark','Swordfish','Lionfish','Anglerfish','SpikyBall','Chest','Rock_1','Rock_2','Plant_Large','Plant_Small','BlueTang','Dolphin'];
async function loadAssets(progress){ let d = 0; await Promise.all(NEEDED.map(async n => { ASSETS[n] = await loader.loadAsync('models/'+n+'.glb'); progress(++d/NEEDED.length); }));
  for(const k in ASSETS) ASSETS[k].scene.traverse(o => { if(o.isMesh && !o.isBone) o.name = (o.name||'m')+'__mesh'; }); }
const _fit = new Map();
function fitLen(obj, len){ if(!_fit.has(obj)){ const b = new THREE.Box3().setFromObject(obj); const s = b.getSize(new THREE.Vector3()); _fit.set(obj, Math.max(s.x,s.y,s.z)||1); } return len/_fit.get(obj); }
function fish(kind, len, tint){
  const src = ASSETS[kind]; const o = skClone(src.scene); o.scale.setScalar(fitLen(src.scene, len));
  o.traverse(m => { if(m.isMesh){ m.frustumCulled = false; if(tint){ m.material = m.material.clone(); for(const k in tint) if(m.material.name===k) m.material.color = tint[k].clone(); } } });
  const root = new THREE.Group(); const inner = new THREE.Group(); inner.add(o); inner.rotation.y = Math.PI/2; root.add(inner); // model faces +z -> turn to +x
  const mixer = new THREE.AnimationMixer(o); const acts = {}; for(const c of src.animations) acts[c.name.split('|').pop()] = mixer.clipAction(c);
  const f = { root, inner, o, mixer, acts, cur:null, play(n, fade=.2){ const a = acts[n]; if(!a || f.cur===a) return; a.reset().fadeIn(fade).play(); if(f.cur) f.cur.fadeOut(fade); f.cur = a; } };
  f.play('Swimming_Normal', 0); return f;
}

// Bingo's own look: eye sparkles, rosy cheeks, smile, orange spots, and a puff aura.
function decorateBingo(f){
  const g = new THREE.Group(); f.inner.add(g); f.deco = g;
  const E = window.__bingoEye || { x:.3, y:.12, z:.38 };
  const LP = window.__lure || { x:-.02, y:.34, z:.96 };
  const glowTex = (()=>{ const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,250,200,1)'); g.addColorStop(.35,'rgba(255,240,140,.6)'); g.addColorStop(1,'rgba(255,240,140,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending })); glow.position.set(LP.x, LP.y, LP.z); glow.scale.setScalar(1.2); g.add(glow); f.glow = glow;
  const lamp = new THREE.PointLight(0xfff2a0, 8, 7, 1.6); lamp.position.set(LP.x, LP.y, LP.z); g.add(lamp); f.lamp = lamp;
  const white = new THREE.MeshStandardMaterial({ color:0xffffff, roughness:.25, emissive:0x8a8a8a, emissiveIntensity:.35 });
  const black = new THREE.MeshBasicMaterial({ color:0x111122 }), shine = new THREE.MeshBasicMaterial({ color:0xffffff });
  const blushM = new THREE.MeshBasicMaterial({ color:0xff7aa8, transparent:true, opacity:.8 });
  const mouthM = new THREE.MeshBasicMaterial({ color:0x3a1030 }), tongueM = new THREE.MeshBasicMaterial({ color:0xff6f91 });
  f.o.traverse(m=>{ if(m.isMesh && (m.material.name==='Anglerfish_Teeth' || m.material.name==='Eyes')) m.visible = false; });
  f.pupils = [];
  for(const sx of [-1,1]){
    // big googly eyes
    const eye = new THREE.Group(); eye.position.set(sx*.36, .22, .52); g.add(eye);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), white); eye.add(ball);
    const pup = new THREE.Group(); eye.add(pup);
    const pm = new THREE.Mesh(new THREE.SphereGeometry(.105, 16, 12), black); pm.scale.set(1,1,.55); pm.position.set(sx*.06, 0, .13); pup.add(pm);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), shine); sh.position.set(sx*.09, .05, .19); pup.add(sh);
    f.pupils.push(pup);
    // eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(.025, .14, 4, 8), black); brow.rotation.set(0, 0, Math.PI/2 + sx*.25); brow.position.set(sx*.34, .47, .55); g.add(brow);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(.1, 18), blushM); blush.position.set(sx*.47, -.02, .4); blush.rotation.y = sx*1.1; blush.scale.set(1.3,.7,1); g.add(blush);
  }
  // big happy grin with tongue
  const smile = new THREE.Group(); smile.position.set(0, -.09, .82); g.add(smile); f.smile = smile;
  const grin = new THREE.Mesh(new THREE.SphereGeometry(.17, 18, 10, 0, Math.PI*2, Math.PI/2, Math.PI/2), mouthM); grin.scale.set(1.7, 1.05, .5); smile.add(grin);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 8), tongueM); tongue.scale.set(1.3,.55,.8); tongue.position.set(0, -.1, .04); smile.add(tongue);
  const tooth = new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.03), shine); for(const tx of [-.06,.06]){ const t = tooth.clone(); t.position.set(tx, -.015, .07); smile.add(t); }
  const aura = new THREE.Mesh(new THREE.SphereGeometry(.75, 24, 16), new THREE.MeshBasicMaterial({ color:0xfff3a0, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending })); g.add(aura); f.aura = aura;
}


// animated light caustics on the sea floor
let _caus = null;
function causticTex(){ if(_caus) return _caus; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N,N), T = Math.PI*2/N;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const u = i*T, v = j*T; let s = 0;
    for(let k=1;k<=3;k++){ const a = Math.sin(u*k*2 + Math.sin(v*(k+1))*1.7), b = Math.sin(v*k*2 + Math.sin(u*(k+2))*1.7); s += Math.pow(1-Math.abs(a*b), 6); }
    const val = Math.min(255, s*110); const o = (j*N+i)*4; im.data[o] = im.data[o+1] = im.data[o+2] = val; im.data[o+3] = 255; }
  x.putImageData(im,0,0); _caus = new THREE.CanvasTexture(c); _caus.wrapS = _caus.wrapT = THREE.RepeatWrapping; _caus.repeat.set(10, 3.5); _caus.colorSpace = THREE.SRGBColorSpace; return _caus; }
// ---------- particles ----------
const PMAX = 600; const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6), new THREE.MeshBasicMaterial({ transparent:true, opacity:.85, depthWrite:false }), PMAX);
parts.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PMAX*3),3); parts.count = 0; parts.frustumCulled = false; scene.add(parts);
const P = []; const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
function burst(x,y,z,colors,n=16,speed=4,size=.12,life=.8,up=0){ for(let i=0;i<n;i++){ if(P.length>=PMAX) P.shift(); const a = Math.random()*6.28, b = Math.random()*6.28;
  P.push({x,y,z, vx:Math.cos(a)*speed*(.3+Math.random()), vy:Math.sin(a)*speed*(.3+Math.random())+up, vz:Math.sin(b)*speed*.3, s:size*(.5+Math.random()), age:0, life:life*(.6+Math.random()*.7), c:new THREE.Color(colors[i%colors.length])}); } }
function stepParticles(dt){ let n = 0; for(let i=P.length-1;i>=0;i--){ const p = P[i]; p.age += dt; if(p.age>p.life){ P.splice(i,1); continue; } p.vx *= Math.pow(.25,dt); p.vy = p.vy*Math.pow(.25,dt) + 1.2*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; }
  for(const p of P){ _m.compose(_v.set(p.x,p.y,p.z), _q, _s.setScalar(p.s*(1-p.age/p.life*.6))); parts.setMatrixAt(n,_m); parts.setColorAt(n,p.c); n++; }
  parts.count = n; parts.instanceMatrix.needsUpdate = true; parts.instanceColor.needsUpdate = true; }
// ambient bubbles
const BUB = 70; const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8), new THREE.MeshStandardMaterial({ color:0xffffff, transparent:true, opacity:.35, roughness:.1, metalness:.2, emissive:0x88ccff, emissiveIntensity:.3 }), BUB); bubbles.frustumCulled = false; scene.add(bubbles);
const bub = Array.from({length:BUB}, () => ({ x:0, y:0, z:0, s:.05+Math.random()*.15, v:.6+Math.random()*1.4 }));
let shake = 0; let flashT = 0;
const rings = [];
function ring(x,y,color=0xfff3a0){ const m = new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,40), new THREE.MeshBasicMaterial({ color, transparent:true, opacity:.9, depthWrite:false })); m.position.set(x,y,0); scene.add(m); rings.push({m,age:0}); }
function stepRings(dt){ for(let i=rings.length-1;i>=0;i--){ const r = rings[i]; r.age += dt; const u = r.age/.5; if(u>=1){ scene.remove(r.m); r.m.geometry.dispose(); rings.splice(i,1); continue; } r.m.scale.setScalar(.4+u*3.2); r.m.material.opacity = .9*(1-u); } }

// ---------- audio ----------
const A = window.BroAudio; let soundOn = true; try{ soundOn = localStorage.getItem('bingo-sound')!=='off'; }catch{}
const sfx = (k,h=0) => { if(soundOn && A) A.effect(k,h); };

// ---------- save ----------
const KEY = 'bingo-v1'; let save = { stars:{}, shells:0, unlocked:1, daily:'', streak:0 };
try{ Object.assign(save, JSON.parse(localStorage.getItem(KEY)||'{}')); }catch{}
const persist = () => { try{ localStorage.setItem(KEY, JSON.stringify(save)); }catch{} };

// ---------- level ----------
let L, group, bingo, foes = [], food = [], pellets = [], pearls = [], urchins = [], chest, state, mode = 'menu', curW = 0, curL = 0, plMesh, decorSway = [];
const pearlGeo = new THREE.SphereGeometry(.38, 24, 16), pearlMat = new THREE.MeshStandardMaterial({ color:0xfff8ef, roughness:.15, metalness:.35, emissive:0xffe6f2, emissiveIntensity:.35 });
function loadLevel(w, l){
  if(group) scene.remove(group);
  L = buildLevel(w, l); const W = WORLDS[w]; group = new THREE.Group(); scene.add(group);
  document.documentElement.style.setProperty('--w1', '#'+new THREE.Color(W.water[0]).getHexString());
  document.documentElement.style.setProperty('--w2', '#'+new THREE.Color(W.water[1]).getHexString());
  scene.fog.color.set(W.fog); hemi.intensity = 2.0*W.light; sun.intensity = 2.2*W.light;
  // sea floor with gentle dunes
  const fg = new THREE.PlaneGeometry(L.length+120, 60, 160, 30); fg.rotateX(-Math.PI/2); const pa = fg.attributes.position;
  for(let i=0;i<pa.count;i++){ const x = pa.getX(i), z = pa.getZ(i); pa.setY(i, Math.sin(x*.18)*.5 + Math.cos(z*.3+x*.07)*.4); } fg.computeVertexNormals();
  const floor = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color:W.sand, roughness:1, emissive:0xffffff, emissiveMap:causticTex(), emissiveIntensity: W.light<.6 ? .15 : .45 })); floor.position.set(L.length/2, BOTTOM-.3, -18); group.add(floor);
  // light shafts from the surface
  const rayMat = new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:.07*W.light, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide });
  for(let x=-10; x<L.length+30; x+=9){ const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5+Math.random()*2.5, 30), rayMat); m.position.set(x+Math.random()*4, 4, -6-Math.random()*8); m.rotation.z = .35; group.add(m); }
  // decoration: kelp, coral, rocks, plants
  decorSway = [];
  const coralMats = W.coral.map(c => new THREE.MeshStandardMaterial({ color:c, roughness:.6, emissive:c, emissiveIntensity: W.id==='abyss'? .8 : .12 }));
  const kelpMat = new THREE.MeshStandardMaterial({ color: W.id==='abyss'? 0x2a6f6a : 0x3f9d4f, roughness:.7, emissive:0x113311, emissiveIntensity:.2 });
  for(const d of L.decor){
    if(d.type==='kelp'){ const g = new THREE.Group(); const h = 3 + d.s*4; for(let i=0;i<6;i++){ const seg = new THREE.Mesh(new THREE.CapsuleGeometry(.12*d.s, h/6, 4, 8), kelpMat); seg.position.y = i*h/6; g.add(seg); const leaf = new THREE.Mesh(new THREE.SphereGeometry(.35*d.s, 8, 6), kelpMat); leaf.scale.set(1.6,.35,.6); leaf.position.set(i%2? .3:-.3, i*h/6+.2, 0); g.add(leaf); }
      g.position.set(d.x, BOTTOM-.2, d.z); group.add(g); decorSway.push({g, ph:Math.random()*6}); }
    else if(d.type==='coral'){ const g = new THREE.Group(); const mat = coralMats[d.c%coralMats.length];
      for(let i=0;i<5;i++){ const br = new THREE.Mesh(new THREE.CylinderGeometry(.08*d.s,.16*d.s, (1+Math.random())*d.s, 7), mat); br.position.set((Math.random()-.5)*.8*d.s, .5*d.s, (Math.random()-.5)*.5); br.rotation.z = (Math.random()-.5)*.9; g.add(br);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(.17*d.s, 10, 8), mat); tip.position.copy(br.position).add(new THREE.Vector3(-Math.sin(br.rotation.z)*.5*d.s, .55*d.s, 0)); g.add(tip); }
      const base = new THREE.Mesh(new THREE.SphereGeometry(.6*d.s, 12, 8), coralMats[(d.c+1)%coralMats.length]); base.scale.y = .5; g.add(base);
      g.position.set(d.x, BOTTOM-.1, d.z); group.add(g); }
    else { const src = ASSETS[d.type==='rock' ? (d.c%2?'Rock_1':'Rock_2') : (d.c%2?'Plant_Large':'Plant_Small')]; const o = src.scene.clone(); o.scale.setScalar(d.type==='rock'? .35*d.s : .5*d.s); o.position.set(d.x, BOTTOM-.3, d.z); group.add(o); }
  }
  // Bingo
  if(!bingo){ bingo = fish('Anglerfish', 2.0, { Anglerfish_Main: lin(.18,.22,1.0), Anglerfish_Light: lin(.75,.6,1.0), Anglerfish_Fins: lin(1.0,.35,.7), Anglerfish_Teeth: lin(1,1,1) }); bingo.o.traverse(m=>{ if(!m.isMesh) return; const n = m.material.name; if(n==='Anglerfish_Main'){ m.material.emissive = new THREE.Color(0x2a3cff); m.material.emissiveIntensity = .35; } if(n==='Anglerfish_Light'){ m.material.emissive = new THREE.Color(0xd9c4ff); m.material.emissiveIntensity = .4; } if(n==='Light'){ m.material.color = new THREE.Color(0xfff6a8); m.material.emissive = new THREE.Color(0xfff07a); m.material.emissiveIntensity = 2.2; } }); decorateBingo(bingo); }
  bingo.root.position.set(2, 0, 0); group.add(bingo.root); bingo.vel = new THREE.Vector3(); bingo.size = 1; bingo.puff = 0; bingo.puffCd = 0; bingo.face = 1;
  // plankton (instanced glowing dots)
  pellets = L.plankton.map(p => ({...p, alive:true}));
  plMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.16, 1), new THREE.MeshBasicMaterial({ color: W.id==='abyss'? 0x7dfffb : 0xb9fff0 }), Math.max(1,pellets.length)); plMesh.count = pellets.length; plMesh.frustumCulled = false; group.add(plMesh);
  // food fish, foes, pearls, urchins
  food = L.food.map(f => { const fi = fish(f.kind, f.tier===2? 1.1 : .75); fi.root.position.set(f.x, f.y, 0); group.add(fi.root); return {...f, fi, alive:true, t:Math.random()*6, dir:-1}; });
  foes = L.foes.map(f => { const len = f.kind==='Shark'? 3.4 : f.kind==='Swordfish'? 2.8 : f.kind==='Anglerfish'? 2.2 : f.kind==='Lionfish'? 1.9 : 1.4;
    const fi = fish(f.kind, len); fi.root.position.set(f.x, f.y, 0); group.add(fi.root); fi.play('Swimming_Fast');
    if(f.kind==='Anglerfish'){ const l = new THREE.PointLight(0x9fffe0, 6, 8); l.position.set(len*.5, len*.35, 0); fi.root.add(l); }
    return {...f, fi, len, t:Math.random()*6, home:{x:f.x,y:f.y}, stun:0, mode:'patrol', cd:0, dir:-1}; });
  pearls = L.pearls.map(p => { const m = new THREE.Mesh(pearlGeo, pearlMat); m.position.set(p.x, p.y, 0); group.add(m); return {...p, m, alive:true}; });
  urchins = L.urchins.map(u => { const o = ASSETS.SpikyBall.scene.clone(); o.scale.setScalar(.45*u.s); o.position.set(u.x, u.y, 0); o.traverse(m=>{ if(m.isMesh){ m.material = m.material.clone(); m.material.color.set(0x5b2a86); } }); group.add(o); return {...u, o}; });
  chest = ASSETS.Chest.scene.clone(); chest.scale.setScalar(1.3); chest.position.set(L.goal.x, BOTTOM-.2, 0); group.add(chest);
  const glow = new THREE.PointLight(0xffe29a, 10, 9); glow.position.set(L.goal.x, BOTTOM+2, 1.5); group.add(glow);
  for(const b of bub){ b.x = Math.random()*40-10; b.y = BOTTOM + Math.random()*(TOP-BOTTOM+4); b.z = -Math.random()*12+2; }
  state = { hearts:3, eaten:0, pearls:[false,false,false], inv:0, time:0, won:false, growAt:[25, 65] };
  camera.position.set(6, 0, 18);
  A && A.setWorld(W.music % A.tracks.length); hud();
  banner(worldName(w), t('level')+' '+(l+1));
  if(w===0 && l===0){ setTimeout(()=>hint(t('eatTip')), 2400); setTimeout(()=>hint(t('puffTip')), 7000); }
}

// ---------- input ----------
const input = { active:false, x:0, y:0 }; const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; if(e.code==='Space'){ e.preventDefault(); doPuff(); } });
addEventListener('keyup', e => { keys[e.code] = false; });
const touch = $('touch'); let tid = null;
const setTarget = e => { input.x = e.clientX; input.y = e.clientY; };
// Two ways to swim: the arrow joystick (bottom-left) or touching anywhere so Bingo follows the finger.
const pad = $('pad'), knob = $('knob'); const joy = { on:false, x:0, y:0 };
function padCenter(){ const r = pad.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }
function moveJoy(e){ const [cx,cy] = padCenter(); let dx = e.clientX-cx, dy = e.clientY-cy; const d = Math.hypot(dx,dy), R = 50; if(d>R){ dx*=R/d; dy*=R/d; } joy.x = Math.abs(dx)<6?0:dx/R; joy.y = Math.abs(dy)<6?0:-dy/R; knob.style.transform = `translate(${dx}px,${dy}px)`; }
touch.addEventListener('pointerdown', e => { if(tid!==null) return; tid = e.pointerId; touch.setPointerCapture(e.pointerId);
  const [cx,cy] = padCenter(); if(Math.hypot(e.clientX-cx, e.clientY-cy) < 100){ joy.on = true; pad.classList.add('on'); moveJoy(e); } else { input.active = true; setTarget(e); } });
touch.addEventListener('pointermove', e => { if(e.pointerId!==tid) return; if(joy.on) moveJoy(e); else setTarget(e); });
const endT = e => { if(e.pointerId===tid){ tid = null; input.active = false; joy.on = false; joy.x = joy.y = 0; knob.style.transform = ''; pad.classList.remove('on'); } }; touch.addEventListener('pointerup', endT); touch.addEventListener('pointercancel', endT);
$('puff').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); doPuff(); });
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0,0,1), 0), hitP = new THREE.Vector3();
function screenToWorld(x,y){ ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1, -(y/innerHeight)*2+1), camera); ray.ray.intersectPlane(plane, hitP); return hitP; }
function doPuff(){ if(!playing() || bingo.puffCd>0) return; bingo.puff = .9; bingo.puffCd = 2.6; sfx('pulse',1); shake = .2; ring(bingo.root.position.x, bingo.root.position.y); ring(bingo.root.position.x, bingo.root.position.y, 0xffffff); flashT = .35;
  const bp = bingo.root.position; for(const f of foes){ const fp = f.fi.root.position; const d = Math.hypot(fp.x-bp.x, fp.y-bp.y); if(d < 5.5){ f.stun = 2.6; const k = 1/Math.max(d,.3); f.home.x = fp.x + (fp.x-bp.x)*k*5; fp.x += (fp.x-bp.x)*k*1.2; fp.y += (fp.y-bp.y)*k*1.2; burst(fp.x,fp.y,0,['#fff6a8','#ffffff'],12,4,.1,.6); eat(2, fp, '#fff6a8'); } }
  const p = bingo.root.position; burst(p.x,p.y,0,['#ffffff','#bff6ff','#ffe066'],26,6,.12,.6); $('puff').classList.add('cool'); }

// ---------- game ----------
const playing = () => mode==='play' && state && !state.won;
function hurt(dir){ if(state.inv>0 || bingo.puff>0) return; state.hearts--; state.inv = 1.8; shake = .5; sfx('impact'); hint(t('ouch')); bingo.vel.x = dir.x*10; bingo.vel.y = dir.y*10; const p = bingo.root.position; burst(p.x,p.y,0,['#ff7a7a','#ffffff'],14,5,.1,.6); hud();
  if(state.hearts<=0){ state.hearts = 3; bingo.root.position.set(Math.max(2, p.x-14), 0, 0); hud(); } }
function eat(points, at, color){ state.eaten += points; save.shells += points; burst(at.x,at.y,0,[color,'#ffffff'],8,3,.09,.5); sfx('tile', state.eaten%12);
  const tier = state.eaten >= state.growAt[1] ? 3 : state.eaten >= state.growAt[0] ? 2 : 1; if(tier>bingo.size){ bingo.size = tier; hint(t('grow')); sfx('relay'); burst(at.x,at.y,0,['#ffe066','#ffffff','#7cf3ff'],30,6,.14,.9); } hud(); }
function win(){ state.won = true; const got = Math.max(1, state.pearls.filter(Boolean).length); const k = curW+'-'+curL; save.stars[k] = Math.max(save.stars[k]||0, got); save.unlocked = Math.max(save.unlocked, Math.min(WORLDS.length*LEVELS_PER_WORLD, curW*LEVELS_PER_WORLD+curL+2)); persist(); sfx('victory');
  let c = 0; const fw = setInterval(() => { burst(L.goal.x+(Math.random()-.5)*4, BOTTOM+2+Math.random()*4, 0, ['#ffd23f','#ff7ab6','#7cf3ff','#9cff6b','#ffffff'], 40, 7, .14, 1.3, 2); if(++c>6) clearInterval(fw); }, 250);
  setTimeout(() => { mode = 'win'; $('winStars').innerHTML = [0,1,2].map(i=>`<span class="${i<got?'on':''}">★</span>`).join(''); $('winCoins').textContent = state.eaten; const g = t('great'); $('winTitle').textContent = g[Math.floor(Math.random()*g.length)]; show('winScreen'); afterWinAd(); }, 1800); }

function step(dt, now){
  state.time += dt; state.inv = Math.max(0, state.inv-dt); bingo.puff = Math.max(0, bingo.puff-dt); bingo.puffCd = Math.max(0, bingo.puffCd-dt);
  if(bingo.puffCd<=0) $('puff').classList.remove('cool');
  const p = bingo.root.position, v = bingo.vel;
  // steering: follow the finger, or keyboard
  let ax = 0, ay = 0;
  if(input.active){ const tp = screenToWorld(input.x, input.y); const dx = tp.x - p.x, dy = tp.y - p.y; const d = Math.hypot(dx,dy); if(d>.2){ ax = dx/Math.max(d,1.2); ay = dy/Math.max(d,1.2); } }
  ax += joy.x; ay += joy.y;
  ax += ((keys.ArrowRight||keys.KeyD)?1:0) - ((keys.ArrowLeft||keys.KeyA)?1:0); ay += ((keys.ArrowUp||keys.KeyW)?1:0) - ((keys.ArrowDown||keys.KeyS)?1:0);
  const max = bingo.puff>0 ? 4.5 : 8.5;
  v.x += (ax*max - v.x)*Math.min(1, dt*4); v.y += (ay*max - v.y)*Math.min(1, dt*4);
  p.x += v.x*dt; p.y += v.y*dt;
  p.y = Math.max(BOTTOM+.5, Math.min(TOP-.3, p.y)); p.x = Math.max(camera.position.x - 14, Math.min(L.length+4, p.x));
  if(Math.abs(v.x)>.4) bingo.face = Math.sign(v.x);
  bingo.inner.rotation.y += ((bingo.face>0 ? Math.PI/2 : -Math.PI/2) - bingo.inner.rotation.y)*Math.min(1, dt*8);
  bingo.inner.rotation.z = THREE.MathUtils.clamp(v.y*.05, -.4, .4) * bingo.face;
  const base = [1, 1.25, 1.5][bingo.size-1], puffK = 1;
  const sc = bingo.root.scale.x + (base*puffK - bingo.root.scale.x)*Math.min(1, dt*10); bingo.root.scale.setScalar(sc);
  bingo.play(Math.hypot(v.x,v.y)>5 ? 'Swimming_Fast' : 'Swimming_Normal');
  if(bingo.glow && !window.__iconCam){ const k = flashT>0 ? 4 : 1; bingo.glow.scale.setScalar((.8 + Math.sin(now*5)*.1)*k); bingo.lamp.intensity = (flashT>0 ? 60 : 8 + Math.sin(now*5)*1.5) * (WORLDS[curW].light<.6 ? 1.8 : 1); }
  flashT = Math.max(0, flashT-dt);
  if(bingo.pupils){ const lx = THREE.MathUtils.clamp(v.y*.03, -.25, .25); bingo.pupils.forEach((pp,i)=>{ pp.rotation.x += ((-lx + Math.sin(now*7+i)*.12*(Math.hypot(v.x,v.y)/8.5)) - pp.rotation.x)*Math.min(1,dt*12); pp.rotation.y = Math.sin(now*9+i*2)*.15*(Math.hypot(v.x,v.y)/8.5); });
    const sp = Math.hypot(v.x,v.y)/8.5, bob = Math.sin(now*(6+sp*6)); bingo.inner.scale.set(1 + sp*.1, 1 - bob*.05, 1 + bob*.05);
    bingo.smile.scale.setScalar(flashT>0 ? 1.6 : 1 + sp*.25); }
  if(bingo.aura){ bingo.aura.material.opacity += ((bingo.puff>0 ? .28 + Math.sin(now*20)*.08 : 0) - bingo.aura.material.opacity)*Math.min(1, dt*10); }
  bingo.o.visible = !(state.inv>0 && Math.floor(state.time*14)%2===0);
  const R = .55*sc;
  // plankton
  pellets.forEach((q,i) => { if(!q.alive) return; const dx = q.x-p.x, dy = q.y-p.y, d = Math.hypot(dx,dy);
    if(d < 2.6*sc){ q.x -= dx*dt*4; q.y -= dy*dt*4; } // magnet
    if(d < R+.25){ q.alive = false; eat(1, q, '#b9fff0'); } });
  // small fish
  for(const f of food){ if(!f.alive) continue; f.t += dt; const fp = f.fi.root.position; fp.x = f.x + Math.sin(f.t*.6)*3; fp.y = f.y + Math.sin(f.t*1.3)*.5; const dirx = Math.cos(f.t*.6); f.fi.inner.rotation.y = dirx>0 ? Math.PI/2 : -Math.PI/2;
    const d = Math.hypot(fp.x-p.x, fp.y-p.y); if(d < R+.45){ if(bingo.size >= f.tier){ f.alive = false; group.remove(f.fi.root); eat(3, fp, '#ffe066'); } else if(!state.bigTold){ state.bigTold = true; hint(t('bigger')); } }
    else if(d < 3 && bingo.size >= f.tier){ f.x += Math.sign(fp.x-p.x)*dt*2.5; } }
  // predators
  for(const f of foes){ const fp = f.fi.root.position; f.t += dt; f.cd = Math.max(0, f.cd-dt);
    if(f.stun>0){ f.stun -= dt; f.fi.inner.rotation.z += dt*8; fp.y += dt*1.2; continue; } f.fi.inner.rotation.z *= .9;
    const dx = p.x-fp.x, dy = p.y-fp.y, d = Math.hypot(dx,dy);
    if(f.kind==='Swordfish'){ if(f.mode==='patrol' && d<12 && f.cd<=0 && Math.abs(dy)<4){ f.mode='aim'; f.aim=.9; f.dirx = Math.sign(dx)||-1; f.ty = p.y; }
      if(f.mode==='aim'){ f.aim -= dt; fp.y += (f.ty-fp.y)*dt*3; if(f.aim<=0){ f.mode='dash'; f.dash=1.2; } }
      else if(f.mode==='dash'){ fp.x += f.dirx*f.speed*1.8*dt; f.dash -= dt; if(f.dash<=0){ f.mode='patrol'; f.cd=2.5; } }
      else { fp.x = f.home.x + Math.sin(f.t*.5)*f.range; fp.y = f.home.y + Math.sin(f.t)*.4; f.dirx = Math.cos(f.t*.5)>=0?1:-1; } }
    else { const chase = d < (f.kind==='Shark'? 9 : 6.5) && bingo.puff<=0;
      if(chase){ fp.x += dx/d*f.speed*dt; fp.y += dy/d*f.speed*dt; f.dirx = Math.sign(dx); }
      else { const hx = f.home.x + Math.sin(f.t*.45)*f.range; fp.x += (hx-fp.x)*dt*1.5; fp.y += (f.home.y + Math.sin(f.t*.8) - fp.y)*dt; f.dirx = Math.cos(f.t*.45)>=0?1:-1; } }
    f.fi.inner.rotation.y = f.dirx>0 ? Math.PI/2 : -Math.PI/2;
    const hitR = R + f.len*.32;
    if(d < hitR){ if(bingo.puff>0){ f.stun = 2.2; const k = 1/Math.max(d,.01); fp.x -= dx*k*1.5; fp.y -= dy*k*1.5; f.home.x = fp.x - dx*k*4; burst(fp.x,fp.y,0,['#ffffff','#ffe066','#7cf3ff'],22,6,.12,.7); shake = .35; sfx('smash'); eat(5, fp, '#ffffff'); }
      else hurt(new THREE.Vector2(dx,dy).normalize()); }
  }
  // urchins
  for(const u of urchins){ const d = Math.hypot(u.o.position.x-p.x, u.o.position.y-p.y); if(d < R + .55*u.s){ if(bingo.puff>0){ /* puffed spikes vs spikes: bounce */ v.x = (p.x-u.o.position.x)*6; v.y = (p.y-u.o.position.y)*6; } else hurt(new THREE.Vector2(p.x-u.o.position.x, p.y-u.o.position.y).normalize()); } }
  // pearls
  for(const q of pearls){ if(!q.alive) continue; q.m.position.y = q.y + Math.sin(now*2+q.id)*.15; if(Math.hypot(q.x-p.x, q.y-p.y) < R+.45){ q.alive = false; group.remove(q.m); state.pearls[q.id] = true; burst(q.x,q.y,0,['#ffffff','#ffe6f2','#7cf3ff'],30,6,.12,.9); sfx('crystal'); hint(t('pearl')); hud(); } }
  // goal
  if(Math.abs(p.x - L.goal.x) < 2.2 && p.y < BOTTOM+3.5) win();
}

function hud(){ if(!state) return; $('hearts').innerHTML = [0,1,2].map(i=>`<i class="${i<state.hearts?'on':''}">♥</i>`).join(''); $('eaten').textContent = state.eaten;
  $('pearls').innerHTML = state.pearls.map(g=>`<i class="${g?'on':''}">●</i>`).join(''); $('lvl').textContent = (curW+1)+'-'+(curL+1);
  const next = bingo.size>=3 ? 1 : (state.eaten - (bingo.size===2?state.growAt[0]:0)) / (state.growAt[bingo.size-1] - (bingo.size===2?state.growAt[0]:0)); $('growBar').style.width = Math.min(100, next*100)+'%'; $('sizeLbl').textContent = '×'+bingo.size; }
let hintT = 0; function hint(s){ $('hint').textContent = s; $('hint').classList.add('show'); hintT = 2.6; }
let bannerT = 0; function banner(a,b){ $('bannerA').textContent = a; $('bannerB').textContent = b; $('banner').classList.add('show'); bannerT = 2.4; }
function show(id){ for(const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id!==id); document.body.classList.toggle('in-game', id==='hud'); }

// ---------- menus ----------
let mapWorld = 0;
function renderMap(){ const tabs = $('worldTabs'); tabs.innerHTML = '';
  WORLDS.forEach((W,i) => { const locked = i*LEVELS_PER_WORLD >= save.unlocked; const b = document.createElement('button'); b.className = 'wtab'+(i===mapWorld?' sel':'')+(locked?' locked':''); b.style.setProperty('--c','#'+new THREE.Color(W.water[0]).getHexString()); b.innerHTML = `<b>${i+1}</b><span>${worldName(i)}</span>`; b.onclick = () => { if(!locked){ mapWorld = i; renderMap(); } }; tabs.appendChild(b); });
  const grid = $('levelGrid'); grid.innerHTML = '';
  for(let l=0;l<LEVELS_PER_WORLD;l++){ const locked = mapWorld*LEVELS_PER_WORLD+l >= save.unlocked, st = save.stars[mapWorld+'-'+l]||0; const b = document.createElement('button'); b.className = 'lvl'+(locked?' locked':''); b.innerHTML = locked ? '🔒' : `<b>${l+1}</b><small>${'★'.repeat(st)}${'☆'.repeat(3-st)}</small>`; b.onclick = () => { if(!locked) startLevel(mapWorld,l); }; grid.appendChild(b); }
  $('mapCoins').textContent = save.shells; $('mapWorldName').textContent = worldName(mapWorld); }
function openMap(){ mode = 'map'; renderMap(); show('mapScreen'); }
function startLevel(w,l){ curW = w; curL = l; loadLevel(w,l); mode = 'play'; show('hud'); if(soundOn && A && !A.active) A.enable(true); }
$('playBtn').onclick = () => { if(soundOn && A && !A.active) A.enable(true); mapWorld = Math.floor(Math.max(0,save.unlocked-1)/LEVELS_PER_WORLD); openMap(); };

// rewarded video: double this level's reward; interstitial every 3 wins (native only, via window.BroboxAds)
let winsSinceAd = 0;
$('dblBtn').onclick = () => { const b = $('dblBtn'); if(b.disabled) return; b.disabled = true; const give = () => { const n = state.eaten; save.shells = (save.shells||0) + n; persist(); $('winCoins').textContent = n*2; sfx('victory'); }; if(window.BroboxAds && window.BroboxAds.rewarded) window.BroboxAds.rewarded(give); else give(); };
function afterWinAd(){ $('dblBtn').disabled = false; winsSinceAd++; if(winsSinceAd>=3 && window.BroboxAds && window.BroboxAds.interstitial){ winsSinceAd = 0; try{ window.BroboxAds.interstitial(); }catch(e){} } }
$('nextBtn').onclick = () => { let w = curW, l = curL+1; if(l>=LEVELS_PER_WORLD){ l = 0; w = Math.min(WORLDS.length-1, w+1); } startLevel(w,l); };
$('againBtn').onclick = () => startLevel(curW,curL); $('mapBtn').onclick = openMap; $('quitBtn').onclick = openMap;
$('pauseBtn').onclick = () => { mode = 'pause'; show('pauseScreen'); }; $('resumeBtn').onclick = () => { mode = 'play'; show('hud'); };
$('backBtn').onclick = () => { mode = 'menu'; show('titleScreen'); };
$('soundBtn').onclick = () => { soundOn = !soundOn; try{ localStorage.setItem('bingo-sound', soundOn?'on':'off'); }catch{} A && A.enable(soundOn); $('soundBtn').classList.toggle('off', !soundOn); }; $('soundBtn').classList.toggle('off', !soundOn);
function checkDaily(){ const today = new Date().toISOString().slice(0,10); if(save.daily===today) return false; const y = new Date(Date.now()-864e5).toISOString().slice(0,10); save.streak = save.daily===y ? (save.streak||0)+1 : 1; save.daily = today; const reward = 20 + Math.min(6,save.streak-1)*10; save.shells += reward; persist();
  $('dailyDays').innerHTML = [1,2,3,4,5,6,7].map(d=>`<div class="${d<=Math.min(7,save.streak)?'got':''}"><small>${t('day')} ${d}</small><b>${20+(d-1)*10}</b></div>`).join(''); $('dailyAmount').textContent = '+'+reward; show('dailyScreen'); return true; }
$('dailyOk').onclick = () => show('titleScreen');

// ---------- loop ----------
const clock = new THREE.Clock();
function tick(){ const dt = Math.min(clock.getDelta(), 1/20), now = clock.elapsedTime; if(_caus){ _caus.offset.x = now*.02; _caus.offset.y = Math.sin(now*.3)*.05; }
  if(L){ if(mode==='play') step(dt, now);
    else if(bingo){ bingo.root.position.y = Math.sin(now*1.2)*.6; bingo.root.position.x = 4 + Math.sin(now*.5)*2; bingo.inner.rotation.y = Math.cos(now*.5)>=0 ? Math.PI/2 : -Math.PI/2; }
    bingo.mixer.update(dt); for(const f of food) if(f.alive) f.fi.mixer.update(dt); for(const f of foes) f.fi.mixer.update(dt);
    pellets.forEach((q,i) => { _m.compose(_v.set(q.x, q.y + Math.sin(now*3+i)*.08, 0), _q, _s.setScalar(q.alive ? 1 + Math.sin(now*6+i)*.2 : 0)); plMesh.setMatrixAt(i, _m); }); plMesh.instanceMatrix.needsUpdate = true;
    for(const s of decorSway) s.g.rotation.z = Math.sin(now*1.1+s.ph)*.12;
    for(const u of urchins) u.o.rotation.z += dt*.4;
    chest.rotation.y = Math.sin(now)*.2;
    // camera follows Bingo, looking slightly ahead
    const p = bingo.root.position, portrait = innerWidth < innerHeight;
    const zoom = bingo.root.scale.x; const tx = p.x + (portrait? 2 : 4), ty = p.y*.35, tz = (portrait ? 14 : 11) + zoom*3;
    camera.position.x += (tx - camera.position.x)*Math.min(1, dt*3); camera.position.y += (ty - camera.position.y)*Math.min(1, dt*3); camera.position.z += (tz - camera.position.z)*Math.min(1, dt*2);
    if(window.__iconCam){ const c = window.__iconCam; camera.position.set(p.x+c[0], p.y+c[1], c[2]); camera.lookAt(p.x+c[3], p.y+c[4], 0); if(bingo.glow) bingo.glow.scale.setScalar(.35); } else if(location.hash==='#closeup'){ camera.position.set(p.x+1.2, p.y+.4, 3.2); camera.lookAt(p.x, p.y, 0); } else {
    shake *= Math.pow(.02, dt); camera.lookAt(camera.position.x + (Math.random()-.5)*shake, camera.position.y*.6 + (Math.random()-.5)*shake, 0); }
    // ambient bubbles around the camera
    bub.forEach((b,i) => { b.y += b.v*dt; b.x += Math.sin(now+i)*dt*.2; if(b.y > TOP+3){ b.y = BOTTOM; b.x = camera.position.x + (Math.random()-.5)*30; } if(Math.abs(b.x-camera.position.x)>22) b.x = camera.position.x + (Math.random()-.5)*30; _m.compose(_v.set(b.x,b.y,b.z), _q, _s.setScalar(b.s)); bubbles.setMatrixAt(i,_m); }); bubbles.instanceMatrix.needsUpdate = true;
    // bubbles trail from Bingo
    if(mode==='play' && Math.random() < dt*8) burst(p.x - bingo.face*.6*bingo.root.scale.x, p.y+.2, 0, ['#ffffff'], 1, .6, .07, 1.2, 1.5);
  }
  stepParticles(dt); stepRings(dt);
  if(bingo && bingo.sparkles) bingo.sparkles.forEach((q,i)=>q.scale.setScalar(.85+Math.sin(now*4+i)*.15));
  if(hintT>0){ hintT -= dt; if(hintT<=0) $('hint').classList.remove('show'); }
  if(bannerT>0){ bannerT -= dt; if(bannerT<=0) $('banner').classList.remove('show'); }
  renderer.render(scene, camera); requestAnimationFrame(tick); }

(async () => {
  await loadAssets(f => $('loadingBar').style.width = (5+f*95)+'%');
  loadLevel(0,0); mode = 'menu'; show('titleScreen'); checkDaily();
  document.body.classList.add('ready');
  if(location.hash==='#test') window.__test = { start:(w,l)=>startLevel(w,l), goal:()=>{ bingo.root.position.set(L.goal.x, BOTTOM+1, 0); }, foe:()=>{ const f=foes[0]; if(!f) return 'none'; bingo.root.position.copy(f.fi.root.position); return state.hearts; }, puffFoe:()=>{ const f=foes[0]; bingo.root.position.copy(f.fi.root.position); bingo.root.position.x -= 2; bingo.puffCd=0; doPuff(); return f.kind+' '+f.stun; }, foeStun:()=>foes[0]&&foes[0].stun, eyes:()=>{ const out={}; bingo.inner.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(bingo.deco.matrixWorld).invert(); bingo.o.traverse(m=>{ if(m.isMesh){ const b=new THREE.Box3().setFromObject(m,true).applyMatrix4(inv); out[m.material.name]=[b.min.toArray().map(v=>+v.toFixed(2)),b.max.toArray().map(v=>+v.toFixed(2))]; } }); return out; }, state:()=>({mode, hearts:state.hearts, eaten:state.eaten, won:state.won, size:bingo.size}) };
  tick();
})();
