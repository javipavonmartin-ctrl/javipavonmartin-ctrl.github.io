'use strict';
const Optics=(()=>{
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]],key=(x,y)=>x+','+y,limits={mirror:2,lens:2,prism:4,triple:4},colors={white:'#fff1bc',gold:'#ffd066',cyan:'#6cf0ff',violet:'#d496ff'},slash=[[3,2,1,0],[1,0,3,2]];
 const rotate=(level,states,i)=>states.map((v,j)=>j===i?(v+1)%limits[level.pieces[i].type]:v);
 const initial=l=>l.pieces.map(p=>p.start);
 const solved=l=>l.pieces.map(p=>p.solution);
 const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 function trace(l,states,phase=0){
  let map=new Map(),segments=[],hits=new Set(),wrong=new Set(),pirates=new Set(),blocks=[],turns=[],seen=new Set(),active=new Set();
  l.pieces.forEach((p,i)=>map.set(key(p.x,p.y),{...p,i}));l.ships.forEach((p,i)=>map.set(key(p.x,p.y),{...p,type:'ship',i}));
  for(let [x,y] of l.reefs||[])map.set(key(x,y),{type:'reef'});
  for(let [x,y] of l.fog||[])map.set(key(x,y),{type:'fog'});
  for(let [x,y] of l.pirates||[])map.set(key(x,y),{type:'pirate'});
  for(let [i,p] of (l.whales||[]).entries()){let [x,y]=p[phase%p.length];map.set(key(x,y),{type:'whale',i})}
  for(let [i,p] of (l.storms||[]).entries())if(p.phase===phase){map.set(key(p.x,p.y),{type:'storm',i})}
  let queue=[{x:l.source.x,y:l.source.y,d:l.source.dir,c:'white',focus:0}],steps=0;
  while(queue.length&&steps++<1200){let a=queue.shift(),[dx,dy]=dirs[a.d],x=a.x+dx,y=a.y+dy,k=key(x,y);
   if(x<0||y<0||x>=l.w||y>=l.h){segments.push({a:[a.x,a.y],b:[a.x+dx*.49,a.y+dy*.49],c:a.c,focus:a.focus});continue}
   let sk=[x,y,a.d,a.c,a.focus].join('/');segments.push({a:[a.x,a.y],b:[x,y],c:a.c,focus:a.focus});if(seen.has(sk))continue;seen.add(sk);
   let p=map.get(k),b={x,y,d:a.d,c:a.c,focus:a.focus};
   if(!p){queue.push(b);continue}
   if(p.type==='ship'){if(p.color===a.c){hits.add(p.i)}else wrong.add(p.i);continue}
   if(p.type==='pirate'){pirates.add(k);continue}
   if(['reef','storm','whale'].includes(p.type)){blocks.push({x,y,type:p.type,c:a.c});continue}
   if(p.type==='fog'){if(a.focus>0){queue.push({...b,focus:a.focus-1});turns.push({x,y,type:'clear',c:a.c})}else blocks.push({x,y,type:'fog',c:a.c});continue}
   active.add(p.i);let r=states[p.i];
   if(p.type==='mirror'){queue.push({...b,d:slash[r][a.d]});turns.push({x,y,type:'mirror',c:a.c});continue}
   if(p.type==='lens'){if(a.d%2===r){queue.push({...b,focus:2});turns.push({x,y,type:'focus',c:a.c})}else blocks.push({x,y,type:'lens',c:a.c});continue}
   if(p.type==='prism'||p.type==='triple'){if(a.c==='white'&&a.d===r){queue.push({...b,c:'gold'},{...b,d:(a.d+1)%4,c:'cyan'});if(p.type==='triple')queue.push({...b,d:(a.d+3)%4,c:'violet'});turns.push({x,y,type:'split',c:a.c})}else blocks.push({x,y,type:'prism',c:a.c});continue}
  }
  return {segments,hits:[...hits],wrong:[...wrong],pirates:[...pirates],blocks,turns,active:[...active],won:hits.size===l.ships.length&&pirates.size===0};
 }
 function evaluate(l,states){let a=trace(l,states,0),b=l.phases?trace(l,states,1):a;return {a,b,won:a.won&&b.won}}
 function cost(l,from,to){return l.pieces.reduce((n,p,i)=>n+(to[i]-from[i]+limits[p.type])%limits[p.type],0)}
 function solve(l,from=initial(l)){
  // All rotations are enumerated, pruned by the best known cost; search is deterministic.
  let n=l.pieces.length,st=from.slice(),best=null,bestCost=Infinity,visited=0;
  const proposal=solved(l);if(evaluate(l,proposal).won){best=proposal;bestCost=cost(l,from,best)}
  function dfs(i,c){if(c>=bestCost)return;if(i===n){visited++;if(evaluate(l,st).won){best=st.slice();bestCost=c}return}let mod=limits[l.pieces[i].type];for(let delta=0;delta<mod;delta++){st[i]=(from[i]+delta)%mod;dfs(i+1,c+delta)}st[i]=from[i]}
  dfs(0,0);return best?{states:best,cost:bestCost,first:best.findIndex((v,i)=>v!==from[i]),visited}:null;
 }
 return {dirs,key,limits,colors,slash,rotate,initial,solved,trace,evaluate,cost,solve,same}
})();
if(typeof module!=='undefined')module.exports=Optics;
