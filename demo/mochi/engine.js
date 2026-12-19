'use strict';
const Mochi=(()=>{
const names=['Matcha','Fresa','Mango','Cacao','Taro','Coco'],colors=['#99ad59','#e99da9','#ffc766','#96654e','#c5a5d6','#e2c7a5'];
const flavor=t=>Math.floor((t-1)/2),tier=t=>t%2?1:2,token=(f,t=1)=>f*2+t;
const pair=(a,b)=>a<b?a+','+b:b+','+a;
function neighbors(l,i){let x=i%l.w,y=Math.floor(i/l.w),r=[];if(x>0)r.push(i-1);if(x<l.w-1)r.push(i+1);if(y>0)r.push(i-l.w);if(y<l.h-1)r.push(i+l.w);return r}
function initial(l){return {board:l.board.slice(),done:l.orders.map(()=>false)}}
function apply(l,s,a,b){if(!neighbors(l,a).includes(b)||s.board[a]<=0||s.board[b]<0)return null;let x=s.board[a],y=s.board[b],board=s.board.slice(),done=s.done.slice(),type='slide',order=-1;board[a]=0;if(y===0)board[b]=x;else if(x===y&&tier(x)===1){board[b]=x+1;type='merge'}else if(tier(x)===2&&tier(y)===2&&flavor(x)!==flavor(y)){order=l.orders.findIndex((o,i)=>!done[i]&&pair(...o.flavors)===pair(flavor(x),flavor(y)));if(order<0)return null;done[order]=true;board[b]=0;type='serve'}else return null;return {board,done,type,order,a,b}}
const won=s=>s.done.every(Boolean),key=s=>s.board.join(',')+'|'+s.done.map(x=>+x).join('');
function actions(l,s){let out=[];for(let a=0;a<s.board.length;a++)if(s.board[a]>0)for(let b of neighbors(l,a)){let q=apply(l,s,a,b);if(q)out.push(q)}return out}
function distance(l,a,b){return Math.abs(a%l.w-b%l.w)+Math.abs(Math.floor(a/l.w)-Math.floor(b/l.w))}
function heuristic(l,s){let groups=Array.from({length:6},()=>[[],[]]);s.board.forEach((v,i)=>{if(v>0)groups[flavor(v)][tier(v)-1].push(i)});let h=s.done.filter(x=>!x).length;for(let g of groups){let a=g[0].slice();while(a.length>=2){let i=a.shift(),d=99,k=-1;a.forEach((j,z)=>{let v=distance(l,i,j);if(v<d){d=v;k=z}});a.splice(k,1);h+=1+Math.max(0,d-1)*.52}}
for(let [i,o] of l.orders.entries()){if(s.done[i])continue;let a=groups[o.flavors[0]][1],b=groups[o.flavors[1]][1];if(a.length&&b.length)h+=Math.max(0,Math.min(...a.flatMap(x=>b.map(y=>distance(l,x,y))))-1)*.55}
return h}
function hint(l,s){let q=initial(l);for(let m of l.solution){if(key(q)===key(s))return m;let n=apply(l,q,...m);if(!n)break;q=n}
 if(won(s))return null;let beam=[{s,first:null}],seen=new Set([key(s)]),best=null,besth=heuristic(l,s);for(let d=0;d<32;d++){let next=[];for(let x of beam)for(let q of actions(l,x.s)){let k=key(q);if(seen.has(k))continue;seen.add(k);let first=x.first||[q.a,q.b],h=heuristic(l,q);if(won(q))return first;if(h<besth){besth=h;best=first}next.push({s:q,first,h})}if(!next.length)break;next.sort((a,b)=>a.h-b.h);beam=next.slice(0,90)}return best}
return{names,colors,flavor,tier,token,pair,neighbors,initial,apply,won,key,actions,heuristic,hint}
})();if(typeof module!=='undefined')module.exports=Mochi;
