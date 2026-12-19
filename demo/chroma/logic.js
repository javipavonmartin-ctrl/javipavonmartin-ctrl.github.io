// Chroma Bloom logic (browser + node). Board WxH. cell: {t:'e'|'rock'|'fog', c:-1|color, root:bool}
(function(root){
const COLORS=[{n:'mint',g:'✿',a:'#5ee0b0',b:'#17a37c',f:'🌿'},{n:'rose',g:'♥',a:'#ff9cc0',b:'#e0477f',f:'🌸'},{n:'sun',g:'✦',a:'#ffd86b',b:'#e89a1c',f:'🌻'},{n:'sky',g:'◆',a:'#8fd0ff',b:'#2f86d6',f:'💠'},{n:'violet',g:'✧',a:'#c6a8ff',b:'#7a52d6',f:'🪻'}];
const JOKER=9;
function rng(seed){let s=seed>>>0;return()=>{s+=0x6D2B79F5;let z=s;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return((z^z>>>14)>>>0)/4294967296}}
function shuffle(a,r){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function adj(W,H,i){const x=i%W,y=(i/W)|0,a=[];if(x>0)a.push(i-1);if(x<W-1)a.push(i+1);if(y>0)a.push(i-W);if(y<H-1)a.push(i+W);return a}
function group(L,cells,i,c){const set=new Set([i]),q=[i];while(q.length){for(const j of adj(L.W,L.H,q.pop()))if(!set.has(j)&&cells[j].t==='e'&&cells[j].c===c){set.add(j);q.push(j)}}return[...set]}
function clone(s){return{cells:s.cells.map(c=>({...c})),qi:s.qi,left:s.left.slice(),fog:s.fog,roots:s.roots,score:s.score,extra:s.extra.slice(),bloomed:s.bloomed}}
// place the current queue seed at i. returns events
function place(L,s,i,useColor){const cell=s.cells[i];if(!cell||cell.t!=='e'||cell.c>=0)return null;let color=useColor;
 if(color===undefined){if(s.extra.length)color=s.extra[0];else{if(s.qi>=L.queue.length)return null;color=L.queue[s.qi]}}
 if(s.extra.length&&useColor===undefined)s.extra.shift();else if(useColor===undefined)s.qi++;
 if(color===JOKER){// joker takes the color that makes the biggest group
  let best=-1,bs=0;for(let c=0;c<COLORS.length;c++){cell.c=c;const g=group(L,s.cells,i,c).length;if(g>bs){bs=g;best=c}}color=best}
 cell.c=color;const ev={i,color,blooms:[],fog:[],roots:0,rocks:[],joker:false};
 const g=group(L,s.cells,i,color);
 if(g.length>=3){for(const j of g){const cj=s.cells[j];cj.c=-1;cj.grown=(cj.grown||0)+1;if(cj.root){cj.root=false;s.roots--;ev.roots++}
   for(const k of adj(L.W,L.H,j)){const ck=s.cells[k];if(ck.t==='fog'){ck.t='e';s.fog--;ev.fog.push(k)}if(g.length>=4&&ck.t==='rock'){ck.t='e';ev.rocks.push(k)}}}
  s.left[color]=Math.max(0,s.left[color]-g.length);s.bloomed+=g.length;s.score+=g.length*100+Math.max(0,g.length-3)*80+ev.fog.length*50+ev.roots*150;ev.blooms=g;
  if(g.length>=5){s.extra.unshift(JOKER);ev.joker=true}}
 else s.score+=5;
 return ev}
function won(L,s){return s.left.every(v=>v===0)&&s.fog===0&&s.roots===0}
function movesLeft(L,s){return L.queue.length-s.qi+s.extra.length}
function init(L){return{cells:L.cells.map(c=>({...c})),qi:0,left:L.targets.slice(),fog:L.fog,roots:L.roots,score:0,extra:[],bloomed:0}}
// generator: groups of 3 planned; queue = missing seeds (shuffled) + decoys; verify by simulating the planned solution
function makeLevel(n,W=6,H=7){
 for(let attempt=0;attempt<200;attempt++){const r=rng(9157*n+attempt*7919+31);
  const ncol=n<6?3:n<40?4:5,groups=Math.min(9,3+Math.floor(n/12)+(r()<.4?1:0)),decoys=n<4?0:Math.min(6,1+Math.floor(n/25)+(r()<.5?1:0));
  const cells=Array.from({length:W*H},()=>({t:'e',c:-1,root:false}));const used=new Set(),plan=[],targets=[0,0,0,0,0];let ok=true;
  for(let g=0;g<groups&&ok;g++){let placed=false;
   for(let tr=0;tr<60&&!placed;tr++){const color=Math.floor(r()*ncol);let s=Math.floor(r()*W*H);if(used.has(s))continue;const shape=[s];
    while(shape.length<3){const nb=adj(W,H,shape[Math.floor(r()*shape.length)]).filter(x=>!used.has(x)&&!shape.includes(x));if(!nb.length)break;shape.push(nb[Math.floor(r()*nb.length)])}
    if(shape.length<3)continue;
    // no same-color neighbor outside the group
    if(shape.some(x=>adj(W,H,x).some(y=>!shape.includes(y)&&plan.some(p=>p.color===color&&p.cells.includes(y)))))continue;
    shape.forEach(x=>used.add(x));const pre=n<3?2:n<20?(r()<.6?2:1):n<60?(r()<.35?2:1):(r()<.25?0:1);
    const preCells=shuffle(shape.slice(),r).slice(0,Math.max(g===0?1:0,pre));preCells.forEach(x=>cells[x].c=color);
    plan.push({color,cells:shape,seeds:shape.filter(x=>!preCells.includes(x))});targets[color]+=3;placed=true}
   if(!placed)ok=false}
  if(!ok)continue;
  const free=shuffle([...Array(W*H).keys()].filter(x=>!used.has(x)),r);
  const rocks=n<8?0:Math.min(7,1+Math.floor(n/18)),fogs=n<15?0:Math.min(6,1+Math.floor(n/22)),rootsN=n<30?0:Math.min(groups,1+Math.floor(n/40));
  let fi=0;const decoyCells=[];
  for(let k=0;k<decoys&&fi<free.length;k++)decoyCells.push(free[fi++]);
  for(let k=0;k<rocks&&fi<free.length;k++)cells[free[fi++]].t='rock';
  let fc=0;for(let q=fi;q<free.length&&fc<fogs;q++){const x=free[q];if(adj(W,H,x).some(y=>used.has(y))){cells[x].t='fog';fc++;free[q]=-1}}
  for(const p of shuffle(plan.slice(),r).slice(0,rootsN))cells[p.cells[Math.floor(r()*3)]].root=true;
  // decoy colors: a color that cannot form a 3-group at its parking cell
  const steps=[];plan.forEach(p=>p.seeds.forEach(x=>steps.push({x,c:p.color,g:p})));shuffle(steps,r);
  // keep each group's seeds in a random interleaving but ensure the last seed of each group is not first overall
  for(const x of decoyCells){const nbC=new Set(adj(W,H,x).map(y=>cells[y].c).concat(plan.filter(p=>p.cells.some(z=>adj(W,H,x).includes(z))).map(p=>p.color)));
   const opts=[...Array(ncol).keys()].filter(c=>!nbC.has(c));if(!opts.length){ok=false;break}steps.splice(Math.floor(r()*(steps.length+1)),0,{x,c:opts[Math.floor(r()*opts.length)],decoy:1})}
  if(!ok)continue;
  const L={W,H,cells,queue:steps.map(s=>s.c),targets,fog:fc,roots:rootsN,par:steps.length,ncol,n};
  // simulate planned solution
  const s=init(L);let good=true;for(const st of steps){const ev=place(L,s,st.x);if(!ev){good=false;break}if(st.decoy&&ev.blooms.length){good=false;break}}
  if(!good||!won(L,s))continue;
  L.solution=steps.map(s=>s.x);return L}
 throw new Error('gen fail '+n)}
const API={COLORS,JOKER,rng,adj,group,place,won,movesLeft,init,clone,makeLevel};
if(typeof module!=='undefined')module.exports=API;else root.Bloom=API})(this);
