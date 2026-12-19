(function(root){const N=5,NO=1,EA=2,SO=4,WE=8;
function rng(s){return()=>{s+=0x6d2b79f5;let z=s;z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);return((z^z>>>14)>>>0)/4294967296}}
const copy=g=>g.map(x=>({...x}));
function lineLocked(g,axis,idx){for(let i=0;i<N;i++){const t=axis==='row'?g[idx*N+i]:g[i*N+idx];if(t.lock)return true}return false}
function shift(g,m){const out=copy(g);for(let i=0;i<N;i++){const to=(i+m.dir+N)%N;if(m.axis==='row')out[m.idx*N+to]=g[m.idx*N+i];else out[to*N+m.idx]=g[i*N+m.idx]}return out}
function link(g,a,b,c){const dr=Math.floor(b/N)-Math.floor(a/N),dc=b%N-a%N,d=dr===-1?NO:dr===1?SO:dc===1?EA:WE,op=d===NO?SO:d===SO?NO:d===EA?WE:EA;g[a].mask|=d;g[b].mask|=op;g[a].color=c;g[b].color=c}
function route(g,entry,exit,c){const s=entry*N,e=exit*N+N-1;if(g[s].color!==c||!(g[s].mask&WE)||g[e].color!==c||!(g[e].mask&EA))return null;const q=[s],seen=new Map([[s,-1]]);
 while(q.length){const i=q.shift();if(i===e){const a=[];for(let k=i;k!==-1;k=seen.get(k))a.unshift(k);return a}
  for(const [d,j,op] of [[NO,i-N,SO],[EA,i%N===N-1?-1:i+1,WE],[SO,i+N,NO],[WE,i%N===0?-1:i-1,EA]])if(j>=0&&j<N*N&&!seen.has(j)&&g[j].color===c&&(g[i].mask&d)&&(g[j].mask&op)){seen.set(j,i);q.push(j)}}return null}
function solvedAll(g,ports){return ports.every(p=>route(g,p.entry,p.exit,p.color))}
// BFS minimal moves (depth-limited)
function key(g){return g.map(t=>t.id).join(',')}
function moves(g){const m=[];for(const axis of['row','col'])for(let idx=0;idx<N;idx++)if(!lineLocked(g,axis,idx))for(const dir of[-1,1])m.push({axis,idx,dir});return m}
function minSolve(g,ports,maxD,budget=120000){if(solvedAll(g,ports))return[];let frontier=[[g,[]]];const seen=new Set([key(g)]);
 for(let d=0;d<maxD;d++){const nx=[];for(const [s,path] of frontier){for(const m of moves(s)){const t=shift(s,m),k=key(t);if(seen.has(k))continue;seen.add(k);const p=path.concat([m]);if(solvedAll(t,ports))return p;nx.push([t,p]);if(seen.size>budget)return null}}frontier=nx}return null}
function generate(level){const r=rng(8431+level*3751);
 for(let att=0;att<40;att++){const g=Array.from({length:N*N},(_,id)=>({id,color:-1,mask:0,deco:r(),lock:false})),ports=[];
  const nPaths=level<40?2:3;const bands=nPaths===2?[[0,1],[3,4]]:[[0,1],[2,3],[3,4]];let bad=false;
  const used=new Set();
  for(let c=0;c<nPaths;c++){const rows=nPaths===2?bands[c]:[[0,1],[2,2],[3,4]][c];let row=rows[Math.floor(r()*2)],path=[row*N];
   for(let col=0;col<N;col++){if(col>0)path.push(row*N+col);if(rows[0]!==rows[1]&&col<N-1&&(r()<.5||(col===2&&path.length<4))){const other=rows[0]===row?rows[1]:rows[0];path.push(other*N+col);row=other}}
   if(path.some(x=>used.has(x))){bad=true;break}path.forEach(x=>used.add(x));
   const s=path[0],e=path[path.length-1];for(let k=1;k<path.length;k++)link(g,path[k-1],path[k],c);g[s].mask|=WE;g[e].mask|=EA;g[s].color=g[e].color=c;ports.push({entry:Math.floor(s/N),exit:Math.floor(e/N),color:c})}
  if(bad)continue;
  if(level>8)for(const t of g)if(t.color===-1&&r()<Math.min(.55,.12+level/160)){t.color=Math.floor(r()*nPaths);t.mask=[3,6,9,12,5,10][Math.floor(r()*6)]}
  // anchors: empty tiles that never move
  const anchors=level<20?0:level<60?1:2;const empt=g.map((t,i)=>i).filter(i=>g[i].color===-1);for(let k=0;k<anchors&&empt.length;k++){const i=empt.splice(Math.floor(r()*empt.length),1)[0];g[i].lock=true}
  const depth=Math.min(8,2+Math.floor(level/12));let cur=copy(g),last=null;
  for(let i=0;i<depth;i++){const ms=moves(cur).filter(m=>!(last&&m.axis===last.axis&&m.idx===last.idx));const m=ms[Math.floor(r()*ms.length)];cur=shift(cur,m);last=m}
  if(solvedAll(cur,ports))continue;
  const sol=minSolve(cur,ports,Math.min(depth,6));const par=sol?sol.length:depth;if(par<Math.min(depth,level<5?1:2))continue;
  return{level,grid:cur,ports,par,budget:par+(level<10?3:level<40?2:1),nPaths}}
 throw new Error('gen '+level)}
const API={N,NO,EA,SO,WE,shift,route,solvedAll,generate,lineLocked,copy,minSolve};if(typeof module!=='undefined')module.exports=API;else root.IS=API})(this);
