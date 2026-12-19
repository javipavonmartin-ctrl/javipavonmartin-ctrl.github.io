// Rolly engine (browser + node). Tiles: 0 wall,1 floor,2 mud,3 arrow(a=dir),4 portal(a=partner),5 crack
(function(root){
const DX=[1,0,-1,0],DY=[0,1,0,-1];
function slide(L,pos,d,painted){const W=L.W,H=L.H,t=L.t,a=L.a;let x=pos%W,y=(pos/W)|0,path=[],seen=new Set(),inPath=new Set(),cur=pos;
 const blocked=c=>t[c]===0||(t[c]===5&&(painted[c]||inPath.has(c)));
 for(let g=0;g<400;g++){const k=cur*4+d;if(seen.has(k))break;seen.add(k);const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=W||ny>=H)break;const c=ny*W+nx;if(blocked(c))break;
  x=nx;y=ny;cur=c;path.push(c);inPath.add(c);const tt=t[c];
  if(tt===2)break;
  if(tt===3){d=a[c];continue}
  if(tt===4){const p=a[c];const px=p%W,py=(p/W)|0;if(blocked(p)&&t[p]!==4)break;cur=p;x=px;y=py;path.push(p);inPath.add(p);continue}}
 return{path,end:cur,d}}
function apply(L,st,d){const r=slide(L,st.pos,d,st.painted);if(!r.path.length)return null;const p=st.painted.slice();let n=st.n;for(const c of r.path)if(!p[c]){p[c]=1;n++}return{pos:r.end,painted:p,n,path:r.path,d:r.d}}
function init(L){const p=new Uint8Array(L.W*L.H);p[L.start]=1;return{pos:L.start,painted:p,n:1}}
function total(L){let n=0;for(const v of L.t)if(v)n++;return n}
function key(st){let s=st.pos+':';const p=st.painted;for(let i=0;i<p.length;i+=16){let v=0;for(let j=0;j<16&&i+j<p.length;j++)v|=p[i+j]<<j;s+=String.fromCharCode(v+1)}return s}
function solve(L,st,budget){const T=total(L);if(st.n===T)return[];const q=[[st,null]],seen=new Map([[key(st),null]]);let head=0;const back=[];
 while(head<q.length){if(q.length>budget)return null;const [s]=q[head];const sk=key(s);head++;
  for(let d=0;d<4;d++){const ns=apply(L,s,d);if(!ns)continue;const k=key(ns);if(seen.has(k))continue;seen.set(k,[sk,d]);if(ns.n===T){const moves=[d];let kk=sk;while(seen.get(kk)){const [pk,pd]=seen.get(kk);moves.unshift(pd);kk=pk}return moves}q.push([ns])}}
 return undefined}
const E={DX,DY,slide,apply,init,total,solve,key};
if(typeof module!=='undefined')module.exports=E;else root.RollyEngine=E})(this);
