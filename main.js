import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { XRHandPrimitiveModel } from 'three/addons/webxr/XRHandPrimitiveModel.js';

// ---------- orbitais (hidrogénio, unidades atómicas, sem normalizar) ----------
const E=Math.exp;
const ORB=[
 {id:'1s',  nome:'1s',   L:7,  f:(x,y,z,r)=>E(-r), txt:'Orbital s: forma esférica. Só há uma orbital s por nível.'},
 {id:'2s',  nome:'2s',   L:16, f:(x,y,z,r)=>(2-r)*E(-r/2), txt:'Também esférica, mas maior do que a 1s e com uma superfície nodal (zona onde o eletrão nunca está).'},
 {id:'2px', nome:'2pₓ',  L:16, f:(x,y,z,r)=>x*E(-r/2), txt:'Orbital p: dois lóbulos, segundo o eixo x. Há três orbitais p (px, py, pz), com a mesma energia.'},
 {id:'2py', nome:'2pᵧ',  L:16, f:(x,y,z,r)=>y*E(-r/2), txt:'Orbital p segundo o eixo y.'},
 {id:'2pz', nome:'2p_z', L:16, f:(x,y,z,r)=>z*E(-r/2), txt:'Orbital p segundo o eixo z.'},
 {id:'3dxy',nome:'3d_xy',L:26, f:(x,y,z,r)=>x*y*E(-r/3), txt:'Orbital d: quatro lóbulos entre os eixos x e y. Há cinco orbitais d por nível (a partir de n = 3).'},
 {id:'3dxz',nome:'3d_xz',L:26, f:(x,y,z,r)=>x*z*E(-r/3), txt:'Orbital d com quatro lóbulos entre os eixos x e z.'},
 {id:'3dyz',nome:'3d_yz',L:26, f:(x,y,z,r)=>y*z*E(-r/3), txt:'Orbital d com quatro lóbulos entre os eixos y e z.'},
 {id:'3dx2',nome:'3d_x²−y²',L:26, f:(x,y,z,r)=>(x*x-y*y)*E(-r/3), txt:'Orbital d com quatro lóbulos sobre os eixos x e y.'},
 {id:'3dz2',nome:'3d_z²',L:26, f:(x,y,z,r)=>(3*z*z-r*r)*E(-r/3), txt:'Orbital d com dois lóbulos segundo z e um «anel» à volta.'},
 {id:'4fz3',nome:'4f_z³ (curiosidade)',L:38, f:(x,y,z,r)=>z*(5*z*z-3*r*r)*E(-r/4), txt:'Orbital f (fora do programa do 10.º ano): formas ainda mais complexas. Há sete orbitais f por nível (a partir de n = 4).'}
];
const FAM=[
 {n:'1s',idx:[0],v:['1s']},
 {n:'2s',idx:[1],v:['2s']},
 {n:'2p',idx:[2,3,4],v:['pₓ','pᵧ','p_z']},
 {n:'3d',idx:[5,6,7,8,9],v:['xy','xz','yz','x²−y²','z²']},
 {n:'4f',idx:[10],v:['4f']}
];
const famDe=i=>FAM.findIndex(f=>f.idx.includes(i));

// ---------- cena ----------
const ANC=new THREE.Vector3(0,1.3,-0.9); // orbital à frente do aluno
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.xr.enabled=true;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0b1020);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.01,100);
camera.position.set(0,1.5,0.9);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(ANC); controls.update();
scene.add(new THREE.HemisphereLight(0xdfe8ff,0x1a2040,1.1));
const dl=new THREE.DirectionalLight(0xffffff,1.4); dl.position.set(2,4,3); scene.add(dl);
const chao=new THREE.Mesh(new THREE.CircleGeometry(2.2,64),new THREE.MeshBasicMaterial({color:0x141c38}));
chao.rotation.x=-Math.PI/2; scene.add(chao);

const ancora=new THREE.Group(); ancora.position.copy(ANC); scene.add(ancora);
const ESC=0.42; // meio-lado do cubo em metros
function rotulo(t,cor){const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle=cor;g.font='bold 90px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,68);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(0.07,0.07,0.07);return s;}
const eixos=new THREE.Group(); ancora.add(eixos);
[['x',[1,0,0],'#ff6b6b'],['y',[0,0,-1],'#6bdc8b'],['z',[0,1,0],'#7fb0ff']].forEach(([n,d,c])=>{
  const v=new THREE.Vector3(...d).multiplyScalar(ESC*1.15);
  const g=new THREE.BufferGeometry().setFromPoints([v.clone().negate(),v]);
  eixos.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:c})));
  const s=rotulo(n,c); s.position.copy(v.clone().multiplyScalar(1.08)); eixos.add(s);
});
const nucleo=new THREE.Mesh(new THREE.SphereGeometry(0.008,16,16),new THREE.MeshBasicMaterial({color:0xffffff})); ancora.add(nucleo);

// painel de texto 3D (para os óculos)
let offlineOk=false;
const pc=document.createElement('canvas'); pc.width=1024; pc.height=300;
const ptex=new THREE.CanvasTexture(pc);
const painel3d=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.2637),new THREE.MeshBasicMaterial({map:ptex,transparent:true}));
painel3d.position.set(ANC.x,2.0,ANC.z-0.1); scene.add(painel3d);
function escreve3d(titulo,txt,modo){
  const g=pc.getContext('2d'); g.clearRect(0,0,1024,300);
  g.fillStyle='rgba(15,22,45,0.88)'; g.fillRect(0,0,1024,300);
  g.fillStyle='#fff'; g.font='bold 54px sans-serif'; g.fillText('Orbital '+titulo,24,66);
  g.fillStyle='#9fb4e8'; g.font='28px sans-serif'; g.fillText(modo+'  ·  pinça = agarrar  ·  duas mãos = tamanho',24,108);
  g.fillStyle='#e8ecf5'; g.font='30px sans-serif';
  const pal=txt.split(' '); let l='',y=156;
  for(const w of pal){ if(g.measureText(l+w).width>970){g.fillText(l,24,y);l='';y+=38;} l+=w+' '; } g.fillText(l,24,y);
  if(offlineOk){g.fillStyle='#6bdc8b';g.font='22px sans-serif';g.fillText('✓ guardado para usar sem internet',24,286);}
  ptex.needsUpdate=true;
}

// ---------- cálculo ----------
const N=56;
const matPos=new THREE.MeshStandardMaterial({color:0x4f8cff,roughness:0.35,metalness:0.05,transparent:true,opacity:0.85});
const matNeg=new THREE.MeshStandardMaterial({color:0xff9a3c,roughness:0.35,metalness:0.05,transparent:true,opacity:0.85});
const mcPos=new MarchingCubes(N,matPos,false,false,120000);
const mcNeg=new MarchingCubes(N,matNeg,false,false,120000);
[mcPos,mcNeg].forEach(m=>{m.scale.set(ESC,ESC,ESC); m.rotation.x=-Math.PI/2; ancora.add(m);});
let nuvem=null; const cache={};

function calcula(o){
  if(cache[o.id]) return cache[o.id];
  const L=o.L, n3=N*N*N, psi=new Float32Array(n3);
  for(let k=0;k<N;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const x=(i/(N-1)*2-1)*L, y=(j/(N-1)*2-1)*L, z=(k/(N-1)*2-1)*L, r=Math.hypot(x,y,z);
    psi[i+j*N+k*N*N]=o.f(x,y,z,r);
  }
  const p2=Array.from(psi,v=>v*v); const ord=p2.slice().sort((a,b)=>b-a);
  const tot=ord.reduce((a,b)=>a+b,0); let acc=0, lim=0;
  for(const v of ord){acc+=v; if(acc>=0.9*tot){lim=Math.sqrt(v);break;}}
  const cdf=new Float64Array(n3); let s=0; for(let i=0;i<n3;i++){s+=p2[i];cdf[i]=s;}
  const NP=30000, pos=new Float32Array(NP*3), col=new Float32Array(NP*3);
  const cp=new THREE.Color(0x4f8cff), cn=new THREE.Color(0xff9a3c), h=1/(N-1)*2;
  for(let q=0;q<NP;q++){
    const u=Math.random()*s; let lo=0,hi=n3-1; while(lo<hi){const m=(lo+hi)>>1; if(cdf[m]<u)lo=m+1; else hi=m;}
    const i=lo%N, j=Math.floor(lo/N)%N, k=Math.floor(lo/(N*N));
    const X=(i/(N-1)*2-1)+(Math.random()-0.5)*h, Y=(j/(N-1)*2-1)+(Math.random()-0.5)*h, Z=(k/(N-1)*2-1)+(Math.random()-0.5)*h;
    pos[q*3]=X*ESC; pos[q*3+1]=Z*ESC; pos[q*3+2]=-Y*ESC;
    const c=psi[lo]>=0?cp:cn; col[q*3]=c.r; col[q*3+1]=c.g; col[q*3+2]=c.b;
  }
  return cache[o.id]={psi,lim,pos,col};
}

let atual=0, modo='nuvem';
const nomesModo={nuvem:'nuvem',superficie:'superfície (90 %)',ambas:'nuvem + superfície'};
function mostra(idx){
  atual=(idx+ORB.length)%ORB.length; const o=ORB[atual]; const d=calcula(o);
  mcPos.reset(); mcNeg.reset();
  const n3=N*N*N; for(let i=0;i<n3;i++){ mcPos.field[i]=d.psi[i]/d.lim; mcNeg.field[i]=-d.psi[i]/d.lim; }
  mcPos.isolation=1; mcNeg.isolation=1; mcPos.update(); mcNeg.update();
  if(nuvem){ancora.remove(nuvem); nuvem.geometry.dispose();}
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(d.pos,3)); g.setAttribute('color',new THREE.BufferAttribute(d.col,3));
  nuvem=new THREE.Points(g,new THREE.PointsMaterial({size:0.006,vertexColors:true,transparent:true,opacity:0.75,depthWrite:false}));
  ancora.add(nuvem);
  aplicaModo();
  document.querySelectorAll('#botoes button').forEach((b,i)=>b.classList.toggle('ativo',i===atual));
  document.getElementById('info').innerHTML='<b>'+o.nome+'</b> — '+o.txt;
  escreve3d(o.nome,o.txt,nomesModo[modo]);
  refrescaMenu();
}
function aplicaModo(){
  const ver=(modo!=='nuvem'); mcPos.visible=ver; mcNeg.visible=ver;
  if(nuvem) nuvem.visible=(modo!=='superficie');
  matPos.opacity=matNeg.opacity=(modo==='ambas')?0.45:0.85;
}
function defineModo(m){
  modo=m; aplicaModo();
  document.querySelector('input[value='+m+']').checked=true;
  escreve3d(ORB[atual].nome,ORB[atual].txt,nomesModo[modo]);
  refrescaMenu();
}
function defineEixos(v){ eixos.visible=v; document.getElementById('eixos').checked=v; refrescaMenu(); }
function repor(){ solta(); ancora.position.copy(ANC); ancora.quaternion.identity(); ancora.scale.setScalar(1); }

// ---------- menu 3D (tocar com o dedo, ou apontar com o comando) ----------
const menu=new THREE.Group(); menu.position.set(-0.5,1.2,-0.45); scene.add(menu);
menu.lookAt(0,1.3,0.3);
const BW=0.1, BH=0.07, PITCH=0.11;
const botoes=[]; // {mesh, canvas, tex, ...}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function novoBotao(linha,col,n,y){
  const c=document.createElement('canvas'); c.width=256; c.height=180;
  const tex=new THREE.CanvasTexture(c);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(BW,BH),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  mesh.position.set((col-(n-1)/2)*PITCH,y,0); menu.add(mesh);
  const b={mesh,c,tex,hover:false,ativo:false,rotulo:'',latch:[false,false],t:0,onPress:()=>{},linha,col};
  mesh.userData.b=b; botoes.push(b); return b;
}
function desenha(b){
  const g=b.c.getContext('2d'); g.clearRect(0,0,256,180);
  g.fillStyle=b.hover?'#5b82f0':(b.ativo?'#3b63d6':'#16224a');
  rr(g,6,6,244,168,26); g.fill();
  g.lineWidth=6; g.strokeStyle=b.ativo?'#9db6ff':'#3a4f8a'; g.stroke();
  g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='middle';
  let fs=84; g.font='bold '+fs+'px sans-serif';
  while(g.measureText(b.rotulo).width>218&&fs>30){fs-=4;g.font='bold '+fs+'px sans-serif';}
  g.fillText(b.rotulo,128,94);
  b.tex.needsUpdate=true;
}
const Y=[0.13,0.045,-0.04,-0.125];
const bFam=FAM.map((f,i)=>{const b=novoBotao(0,i,5,Y[0]); b.rotulo=f.n; b.onPress=()=>{
  const cur=famDe(atual);
  if(cur===i){const k=f.idx.indexOf(atual); mostra(f.idx[(k+1)%f.idx.length]);} else mostra(f.idx[0]);
}; return b;});
const bVar=[0,1,2,3,4].map(j=>{const b=novoBotao(1,j,5,Y[1]); b.onPress=()=>{const f=FAM[famDe(atual)]; if(j<f.idx.length) mostra(f.idx[j]);}; return b;});
const MODOS=[['nuvem','Nuvem'],['superficie','Superfície'],['ambas','Ambas']];
const bModo=MODOS.map(([m,t],i)=>{const b=novoBotao(2,i,3,Y[2]); b.rotulo=t; b.onPress=()=>defineModo(m); return b;});
const bAnt=novoBotao(3,0,4,Y[3]); bAnt.rotulo='‹'; bAnt.onPress=()=>mostra(atual-1);
const bSeg=novoBotao(3,1,4,Y[3]); bSeg.rotulo='›'; bSeg.onPress=()=>mostra(atual+1);
const bEix=novoBotao(3,2,4,Y[3]); bEix.rotulo='Eixos'; bEix.onPress=()=>defineEixos(!eixos.visible);
const bRep=novoBotao(3,3,4,Y[3]); bRep.rotulo='Repor'; bRep.onPress=()=>repor();
function refrescaMenu(){
  const fi=famDe(atual), f=FAM[fi];
  bFam.forEach((b,i)=>{b.ativo=(i===fi);});
  bVar.forEach((b,j)=>{const vis=(f.idx.length>1&&j<f.idx.length); b.mesh.visible=vis; if(vis){b.rotulo=f.v[j]; b.ativo=(f.idx[j]===atual);}});
  const n=f.idx.length>1?f.idx.length:0;
  bVar.forEach((b,j)=>{b.mesh.position.x=(j-(n-1)/2)*PITCH;});
  bModo.forEach((b,i)=>{b.ativo=(MODOS[i][0]===modo);});
  bEix.ativo=eixos.visible;
  botoes.forEach(desenha);
}

// ---------- DOM (computador) ----------
const bt=document.getElementById('botoes');
ORB.forEach((o,i)=>{const b=document.createElement('button'); b.textContent=o.nome.replace(' (curiosidade)',''); b.onclick=()=>mostra(i); bt.appendChild(b);});
document.querySelectorAll('input[name=modo]').forEach(r=>r.onchange=()=>defineModo(r.value));
document.getElementById('eixos').onchange=e=>defineEixos(e.target.checked);

// ---------- mãos ----------
const maos=[0,1].map(i=>{
  const h=renderer.xr.getHand(i); scene.add(h);
  h.addEventListener('connected',()=>{ if(!h.userData.modelo){ const holder=new THREE.Object3D(); h.add(holder); h.userData.modelo=new XRHandPrimitiveModel(holder,h,'', '', {primitive:'sphere'}); } });
  return h;
});
const pivot=new THREE.Object3D(); scene.add(pivot);
const tmpA=new THREE.Vector3(), tmpB=new THREE.Vector3(), tmpC=new THREE.Vector3();
function leitura(i){
  if(window.__fake){ const f=window.__fake[i]; return f||null; }
  const j=maos[i].joints; if(!j) return null;
  const t=j['thumb-tip'], x=j['index-finger-tip'], w=j['wrist'];
  if(!t||!x||!w||!t.visible||!x.visible||!w.visible) return null;
  return {thumb:t.position,index:x.position,q:w.quaternion};
}
const pinca=[false,false], pto=[new THREE.Vector3(),new THREE.Vector3()], quat=[new THREE.Quaternion(),new THREE.Quaternion()];
let est='nada', mao=-1;
const g2={d0:0,s0:1,mid0:new THREE.Vector3(),pos0:new THREE.Vector3(),ang0:0,q0:new THREE.Quaternion()};
function solta(){ if(est==='uma'){ scene.attach(ancora); } est='nada'; mao=-1; }
const qY=new THREE.Quaternion(), eixoY=new THREE.Vector3(0,1,0);
function processaMaos(){
  menu.updateMatrixWorld(true);
  const L=[leitura(0),leitura(1)];
  L.forEach((m,i)=>{
    if(!m){pinca[i]=false;return;}
    const d=m.thumb.distanceTo(m.index);
    pinca[i]= pinca[i]? d<0.04 : d<0.025;
    pto[i].copy(m.thumb).add(m.index).multiplyScalar(0.5); quat[i].copy(m.q);
  });
  // tocar nos botões com o indicador
  const agora=performance.now();
  botoes.forEach(b=>{
    let hov=false;
    if(b.mesh.visible) for(let i=0;i<2;i++){
      const m=L[i]; if(!m){b.latch[i]=false;continue;}
      tmpC.copy(m.index); b.mesh.worldToLocal(tmpC);
      const dentro=Math.abs(tmpC.x)<BW/2&&Math.abs(tmpC.y)<BH/2;
      if(dentro&&tmpC.z>-0.03&&tmpC.z<0.05){
        hov=true;
        if(tmpC.z<0.015&&!b.latch[i]&&agora-b.t>350){ b.latch[i]=true; b.t=agora; b.onPress(); }
      }
      if(!dentro||tmpC.z>0.06) b.latch[i]=false;
    }
    if(hov!==b.hover){b.hover=hov; desenha(b);}
  });
  // agarrar com pinça (ignora pinças junto ao menu)
  const ativas=[0,1].filter(i=>L[i]&&pinca[i]);
  if(ativas.length===2){
    if(est!=='duas'){
      solta(); est='duas';
      g2.d0=pto[0].distanceTo(pto[1])||0.01; g2.s0=ancora.scale.x;
      g2.mid0.copy(pto[0]).add(pto[1]).multiplyScalar(0.5); g2.pos0.copy(ancora.position);
      g2.ang0=Math.atan2(pto[1].x-pto[0].x,pto[1].z-pto[0].z); g2.q0.copy(ancora.quaternion);
    } else {
      const ns=Math.min(3,Math.max(0.25,g2.s0*pto[0].distanceTo(pto[1])/g2.d0)), k=ns/g2.s0;
      const ang=Math.atan2(pto[1].x-pto[0].x,pto[1].z-pto[0].z);
      qY.setFromAxisAngle(eixoY,ang-g2.ang0);
      tmpA.copy(pto[0]).add(pto[1]).multiplyScalar(0.5);
      tmpB.copy(g2.pos0).sub(g2.mid0).applyQuaternion(qY).multiplyScalar(k);
      ancora.position.copy(tmpA).add(tmpB);
      ancora.quaternion.copy(qY).multiply(g2.q0);
      ancora.scale.setScalar(ns);
    }
  } else if(ativas.length===1){
    const i=ativas[0];
    if(est!=='uma'||mao!==i){
      solta();
      if(pto[i].distanceTo(ancora.position)<0.2+0.45*ancora.scale.x){
        pivot.position.copy(pto[i]); pivot.quaternion.copy(quat[i]); pivot.scale.set(1,1,1); pivot.updateMatrixWorld(true);
        pivot.attach(ancora); est='uma'; mao=i;
      }
    } else { pivot.position.copy(pto[i]); pivot.quaternion.copy(quat[i]); }
  } else if(est!=='nada'){ solta(); }
  maos.forEach(h=>{ if(h.userData.modelo&&h.joints&&h.joints['wrist']) h.userData.modelo.updateMesh(); });
}

// ---------- comandos (alternativa às mãos) ----------
const ordemModos=['nuvem','superficie','ambas'];
const ray=new THREE.Raycaster(), tmpM=new THREE.Matrix4();
for(let c=0;c<2;c++){
  const ctrl=renderer.xr.getController(c);
  ctrl.addEventListener('connected',e=>{
    if(e.data&&!e.data.hand){
      const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1.2)]),new THREE.LineBasicMaterial({color:0x9db6ff}));
      ctrl.add(l);
    }
  });
  ctrl.addEventListener('selectstart',e=>{
    if(e.data&&e.data.hand) return; // pinça de mão: tratada em processaMaos
    tmpM.identity().extractRotation(ctrl.matrixWorld);
    ray.ray.origin.setFromMatrixPosition(ctrl.matrixWorld); ray.ray.direction.set(0,0,-1).applyMatrix4(tmpM);
    const hit=ray.intersectObjects(botoes.filter(b=>b.mesh.visible).map(b=>b.mesh),false)[0];
    if(hit) hit.object.userData.b.onPress(); else mostra(atual+1);
  });
  ctrl.addEventListener('squeezestart',e=>{
    if(e.data&&e.data.hand) return;
    defineModo(ordemModos[(ordemModos.indexOf(modo)+1)%3]);
  });
  scene.add(ctrl);
}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
mostra(0);

// offline
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offlineOk=true; document.getElementById('offline').textContent='✓ Guardado para usar sem internet';
    escreve3d(ORB[atual].nome,ORB[atual].txt,nomesModo[modo]);
  }).catch(()=>{});
}
window.__orb={mostra,defineModo,repor,ancora,botoes,processaMaos,get est(){return est;},get modo(){return modo;},get atual(){return atual;},menu,pto};
window.__ok=true;
renderer.setAnimationLoop(()=>{processaMaos(); controls.update(); renderer.render(scene,camera);});
