const S=62, COL={R:"#d7263d",L:"#f77f00",U:"#f5f5f5",D:"#ffd400",F:"#2ca02c",B:"#1f6feb"};
const FACES={R:"rotateY(90deg)",L:"rotateY(-90deg)",U:"rotateX(90deg)",D:"rotateX(-90deg)",F:"",B:"rotateY(180deg)"};
const MV={U:["y",-1,-1],D:["y",1,1],L:["x",-1,-1],R:["x",1,1],F:["z",1,1],B:["z",-1,-1]};
const view=document.getElementById("view"), info=document.getElementById("info");
let cubies=[], queue=[], busy=false, history=[], rx=-25, ry=-35;
const I=[1,0,0,0,1,0,0,0,1];

function rot(ax,deg){const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  if(ax==="x")return[1,0,0,0,c,-s,0,s,c];
  if(ax==="y")return[c,0,s,0,1,0,-s,0,c];
  return[c,-s,0,s,c,0,0,0,1];}
const mul=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return r};
const app=(a,p)=>[0,1,2].map(i=>a[i*3]*p[0]+a[i*3+1]*p[1]+a[i*3+2]*p[2]);

function build(){
  view.innerHTML="";cubies=[];
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    const el=document.createElement("div");el.className="cubie";
    const own={R:x===1,L:x===-1,U:y===-1,D:y===1,F:z===1,B:z===-1};
    for(const k in FACES){const f=document.createElement("div");f.className="f";f.dataset.i=cubies.length;f.dataset.k=k;
      f.style.transform=FACES[k]+" translateZ("+S/2+"px)";
      if(own[k])f.style.background=COL[k];el.appendChild(f);}
    view.appendChild(el);cubies.push({el,p:[x,y,z],m:I.slice()});
  }
  cubies.forEach(c=>draw(c,I));
}
function draw(c,R){
  const M=mul(R,c.m),P=app(R,c.p.map(v=>v*S));
  c.el.style.transform="matrix3d("+[M[0],M[3],M[6],0,M[1],M[4],M[7],0,M[2],M[5],M[8],0,P[0],P[1],P[2],1].join(",")+")";
}
function turn(ax,layer,dir){
  return new Promise(res=>{
    const ai={x:0,y:1,z:2}[ax];
    const sel=cubies.filter(c=>c.p[ai]===layer), t0=performance.now(), D=260;
    (function step(now){
      const k=Math.min(1,(now-t0)/D), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      const R=rot(ax,90*dir*e);sel.forEach(c=>draw(c,R));
      if(k<1)requestAnimationFrame(step);
      else{const R=rot(ax,90*dir);
        sel.forEach(c=>{c.m=mul(R,c.m).map(Math.round);c.p=app(R,c.p).map(Math.round);draw(c,I)});res();}
    })(t0);
  });
}
async function run(){
  if(busy)return;busy=true;
  while(queue.length){const q=queue.shift();await turn(q.ax,q.layer,q.dir);}
  busy=false;check();
}
function move(f,pr,rec=true){const [ax,layer,s]=MV[f];moveA(ax,layer,s*(pr?-1:1),rec);}
function moveA(ax,layer,dir,rec=true){
  if(rec){const l=history[history.length-1];
    if(l&&l.ax===ax&&l.layer===layer&&l.dir===-dir)history.pop();else history.push({ax,layer,dir});}
  queue.push({ax,layer,dir});run();
}
function solved(){
  return cubies.every(c=>c.m.every((v,i)=>v===I[i]));
}
function check(){info.textContent=solved()?"¡Cubo resuelto!":"Movimientos para resolver: "+history.length;}
document.getElementById("bScr").onclick=()=>{
  const fs="UDLRFB";let last="";
  for(let i=0;i<20;i++){let f;do{f=fs[Math.floor(Math.random()*6)]}while(f===last);last=f;move(f,Math.random()<.5);}
};
document.getElementById("bSol").onclick=()=>{
  const h=history.slice().reverse();history=[];
  h.forEach(m=>moveA(m.ax,m.layer,-m.dir,false));
};
document.getElementById("bRes").onclick=()=>{queue=[];history=[];build();check();};

const mv=document.getElementById("moves");
for(const f of "UDLRFB")for(const pr of[false,true]){
  const b=document.createElement("button");b.textContent=f+(pr?"’":"");
  b.onclick=()=>move(f,pr);mv.appendChild(b);}
addEventListener("keydown",e=>{const f=e.key.toUpperCase();if("UDLRFB".includes(f)&&f.length===1)move(f,e.shiftKey);});

function setView(){view.style.transform="rotateX("+rx+"deg) rotateY("+ry+"deg)";}
const sc=document.getElementById("scene");let drag=null;
const N={R:[1,0,0],L:[-1,0,0],U:[0,-1,0],D:[0,1,0],F:[0,0,1],B:[0,0,-1]};
let pend=null;
sc.onpointerdown=e=>{
  const t=e.target;
  if(t.classList&&t.classList.contains("f"))pend={i:+t.dataset.i,k:t.dataset.k,x:e.clientX,y:e.clientY};
  else drag=[e.clientX,e.clientY];
  sc.setPointerCapture(e.pointerId);
};
function dragMove(p,dx,dy){
  const c=cubies[p.i],n=app(c.m,N[p.k]),V=mul(rot("x",rx),rot("y",ry));
  const ni=n.findIndex(v=>v!==0);
  let best=null,bd=-Infinity;
  for(let a=0;a<3;a++){if(a===ni)continue;for(const sg of[1,-1]){
    const d=[0,0,0];d[a]=sg;const sv=app(V,d),dot=sv[0]*dx+sv[1]*dy;
    if(dot>bd){bd=dot;best=d;}}}
  const ax=[n[1]*best[2]-n[2]*best[1],n[2]*best[0]-n[0]*best[2],n[0]*best[1]-n[1]*best[0]];
  const ai=ax.findIndex(v=>v!==0);
  moveA("xyz"[ai],c.p[ai],ax[ai]);
}
sc.onpointermove=e=>{
  if(pend){
    const dx=e.clientX-pend.x,dy=e.clientY-pend.y;
    if(Math.hypot(dx,dy)<12)return;
    const p=pend;pend=null;
    if(!busy)dragMove(p,dx,dy);
    return;
  }
  if(!drag)return;ry+=(e.clientX-drag[0])*.6;rx-=(e.clientY-drag[1])*.6;drag=[e.clientX,e.clientY];setView()};
sc.onpointerup=()=>{drag=null;pend=null};
build();setView();check();

if("serviceWorker" in navigator){
  addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(console.error));
}
