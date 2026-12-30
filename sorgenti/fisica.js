/* Fisica della nave: casse, barili, sacchi, sgabelli e sedie hanno un peso vero (Rapier), le lanterne dondolano, il ponte levatoio
   scende con il suo peso trattenuto dalle funi. Unità: metri, chili, secondi. Se il motore non parte, gli oggetti restano fermi. */
import RAPIER from '@dimforge/rapier3d-compat';
const G9=9.81,lim=(x,a,b)=>x<a?a:x>b?b:x;
/* peso al metro cubo del pezzo intero (non del legno pieno), attrito, rimbalzo, smorzamento */
const TIPI={cassa:{d:80,min:7,max:52,f:.42,r:.08,s:.25},barile:{d:90,min:12,max:55,f:.45,r:.12,s:.22},sacco:{d:420,min:12,max:42,f:.8,r:0,s:1.6},sgabello:{m:9,f:.55,r:.12,s:.3},sedia:{m:6.5,f:.55,r:.12,s:.35}};
/* tutto quello che e' a bordo resta fermo quando viene colpito o urtato; sedie e sgabelli li muove solo chi ci si siede */
const FISSI=new Set(Object.keys(TIPI));
export async function fisica(THREE,{M,S,METRO,corpi,porte,ponte,ascensore,effetti}){
 await RAPIER.init();const K=METRO*S,W=new RAPIER.World({x:0,y:-G9,z:0});W.timestep=1/60;W.numSolverIterations=6;
 /* la nave ferma: gli stessi triangoli su cui si cammina */
 const maglia=(L)=>{const v=new Float32Array(L.length*9),i=new Uint32Array(L.length*3);L.forEach((t,n)=>{for(let k=0;k<9;k++)v[n*9+k]=t[k]/METRO;for(let k=0;k<3;k++)i[n*3+k]=n*3+k;});return RAPIER.ColliderDesc.trimesh(v,i).setFriction(.8).setRestitution(.05);};
 let tutti=M.triangoli(),fermi=tutti.filter(t=>!t[15]&&!t[13]);W.createCollider(maglia(fermi));
 const gruppi={};for(const n of['cancello0','cancello1','scala']){const L=tutti.filter(t=>t[15]===n);if(L.length)gruppi[n]=W.createCollider(maglia(L));}
 /* porte: un parallelepipedo che segue l'anta */
 const ante=[];for(const p of porte)for(const g of p.ante||[]){const b=new THREE.Box3();g.children.forEach(o=>{o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox);});const c=b.getCenter(new THREE.Vector3()),h=b.getSize(new THREE.Vector3()).multiplyScalar(.5/K);const rb=W.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());W.createCollider(RAPIER.ColliderDesc.cuboid(Math.max(.03,h.x),h.y,Math.max(.03,h.z)),rb);ante.push({g,c,rb});}
 const m4=new THREE.Matrix4(),v0=new THREE.Vector3(),v1=new THREE.Vector3(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),s0=new THREE.Vector3();
 const muoviAnte=()=>{for(const a of ante){a.g.updateMatrix&&0;m4.copy(a.g.matrix).multiply(new THREE.Matrix4().makeTranslation(a.c.x,a.c.y,a.c.z)).decompose(v0,q0,s0);v0.divideScalar(K);a.rb.setNextKinematicTranslation(v0);a.rb.setNextKinematicRotation(q0);}};
 /* ponte levatoio: tavolato che ruota sul cardine */
 const po=(()=>{const L=tutti.filter(t=>t[15]==='pontesu'),c=ponte.cardine.clone().divideScalar(K);const v=new Float32Array(L.length*9),i=new Uint32Array(L.length*3);L.forEach((t,n)=>{for(let k=0;k<9;k++)v[n*9+k]=t[k]/METRO-[c.x,c.y,c.z][k%3];for(let k=0;k<3;k++)i[n*3+k]=n*3+k;});const rb=W.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(c.x,c.y,c.z));W.createCollider(RAPIER.ColliderDesc.trimesh(v,i).setFriction(.75),rb);return rb;})();
 const asc=W.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());{const A=ascensore,cx=(A.x0+A.x1)/2/METRO,cz=(A.z0+A.z1)/2/METRO;W.createCollider(RAPIER.ColliderDesc.cuboid((A.x1-A.x0)/2/METRO,.08,(A.z1-A.z0)/2/METRO).setFriction(.9),asc);asc.userData={cx,cz};asc.setTranslation({x:cx,y:A.basso/METRO-.08,z:cz});}
tutti=null;fermi=null; /* gli oggetti */
 const O=corpi.filter(c=>TIPI[c.tipo]).map(c=>{const T=TIPI[c.tipo],h=c.mezzo.map(x=>x/K),p=c.centro.clone().divideScalar(K),q=q0.setFromAxisAngle(v0.set(0,1,0),c.an||0);
  const vol=8*h[0]*h[1]*h[2],m=T.m||lim(vol*T.d,T.min,T.max),rb=W.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation({x:q.x,y:q.y,z:q.z,w:q.w}).setLinearDamping(.05).setAngularDamping(T.s).setCcdEnabled(true).setSleeping?.(true)||RAPIER.RigidBodyDesc.dynamic());
  const cs=[],met=d=>{d.setFriction(T.f).setRestitution(T.r);cs.push(W.createCollider(d,rb));};const e=.985;
  if(c.tipo==='barile'||c.tipo==='sacco'||c.tipo==='sgabello'){const r=Math.min(h[0],h[2])*(c.tipo==='sacco'?.94:.97);met(RAPIER.ColliderDesc.roundCylinder(Math.max(.01,h[1]*e-.02),Math.max(.01,r-.02),.02).setMass(m));}
  else if(c.tipo==='sedia'){met(RAPIER.ColliderDesc.cuboid(h[0]*e,h[1]*.45,h[2]*.86).setTranslation(0,-h[1]*.55,h[2]*.10).setMass(m*.8));met(RAPIER.ColliderDesc.cuboid(h[0]*e,h[1]*.54,h[2]*.13).setTranslation(0,h[1]*.45,-h[2]*.84).setMass(m*.2));}
  else{const b=Math.min(.012,Math.min(...h)*.2);met(RAPIER.ColliderDesc.roundCuboid(h[0]*e-b,h[1]*e-b,h[2]*e-b,b).setMass(m));}
  return{c,rb,cs,m,h,p0:p.clone(),q0:{x:q.x,y:q.y,z:q.z,w:q.w},vp:0,giu:0,r:Math.hypot(...h)};});
 /* assestamento: chi nasce a contatto con un altro pezzo si sistema prima che si entri */
 for(const o of O)o.rb.wakeUp();for(let i=0;i<150;i++)W.step();for(const o of O){const t=o.rb.translation(),r=o.rb.rotation();if(Math.hypot(t.x-o.p0.x,t.y-o.p0.y,t.z-o.p0.z)>.006){o.p0={x:t.x,y:t.y,z:t.z};o.q0={x:r.x,y:r.y,z:r.z,w:r.w};o.spost=1;}o.rb.setLinvel({x:0,y:0,z:0},false);o.rb.setAngvel({x:0,y:0,z:0},false);o.rb.sleep();o.mosso=true;if(FISSI.has(o.c.tipo)){o.fisso=true;o.rb.setBodyType(RAPIER.RigidBodyType.Fixed,false);}}
 const L=corpi.filter(c=>c.tipo==='lanterna').map((c,i)=>({c,l:Math.max(.22,c.lungo/K*.8),x:0,z:0,vx:0,vz:0,k:i*1.7}));
 /* manichini su molla */
 const MN=corpi.filter(c=>c.tipo==='manichino').map(c=>({c,x:0,z:0,vx:0,vz:0,gi:0,vg:0,col:0}));
 let acc=0,vicini=[],tocchi=[],sopraCorpo=null,rx=0,rz=0,T=0;const giu={x:0,y:-1,z:0};
 /* quello che serve a chi cammina: gli oggetti sono ostacoli e si può salirci sopra */
 M.stato.corpi={
  suolo(x,z,y,su,g){let m=-Infinity;if(!vicini.length)return m;const o={x:x/METRO,y:(y+su)/METRO,z:z/METRO},r=new RAPIER.Ray(o,giu);for(const b of vicini)for(const c of b.cs){const h=c.castRayAndGetNormal(r,(su+g)/METRO,false);if(h&&h.normal.y>.72){const Y=(o.y-(h.toi??h.timeOfImpact))*METRO;if(Y>m)m=Y;}}return m;},
  spingi(p,y0,y1){let b0=null;if(!vicini.length)return null;const r=4.5/METRO,a=y0/METRO,b=y1/METRO,hh=Math.max(.01,(b-a)/2-r),sh=new RAPIER.Capsule(hh,r),pos={x:p.x/METRO,y:(a+b)/2,z:p.z/METRO};
   for(const o of vicini)for(const c of o.cs){const k=c.contactShape(sh,pos,{x:0,y:0,z:0,w:1},0);if(!k||k.distance>=0)continue;let nx=k.normal1.x,nz=k.normal1.z,l=Math.hypot(nx,nz);if(l<.25)continue;const d=-k.distance*METRO;if(!b0||d>b0.d)b0={d,x:nx/l*d,z:nz/l*d,o};}
   if(b0)tocchi.push({o:b0.o,nx:b0.x/b0.d,nz:b0.z/b0.d,x:p.x,z:p.z,y:p.y});return b0;}};
 const F={
  attivi:O,manichini:MN,mondo:W,lanterne:L,
  /* prima che ci si muova: chi è vicino */
  prima(p){tocchi=[];vicini=O.filter(o=>{if(o.presa)return false;const t=o.rb.translation();return Math.hypot(t.x-p.x/METRO,t.z-p.z/METRO)<o.r+1.1&&Math.abs(t.y-p.y/METRO-.9)<o.r+1.9;});},
  /* la persona spinge con una forza limitata: un sacco cede, una cassa carica striscia piano, un barile corre via o si rovescia */
  passo(dt,p,vx,vz,corre,aTerra){T+=dt;
   const v=Math.hypot(vx,vz)/METRO;if(v>.2&&dt>0){const dx=vx/METRO/v,dz=vz/METRO/v,fatti=new Set();for(const t of tocchi){if(fatti.has(t.o))continue;fatti.add(t.o);if(t.o.fisso)continue;const co=-(dx*t.nx+dz*t.nz);if(co<.15)continue;const lv=t.o.rb.linvel(),rel=v*.9*co+(lv.x*t.nx+lv.z*t.nz);if(rel<=0)continue;const Fm=(corre?640:430)*co,J=Math.min(Fm*dt,t.o.m*rel),c=t.o.rb.translation(),alto=Math.min(c.y+t.o.h[1]*.35,p.y/METRO+1.05);
     t.o.rb.applyImpulseAtPoint({x:-t.nx*J,y:0,z:-t.nz*J},{x:(t.x-t.nx*4.7)/METRO,y:Math.max(alto,p.y/METRO+.1),z:(t.z-t.nz*4.7)/METRO},true);}}
   /* il peso di chi ci sta sopra */
   if(aTerra&&vicini.length){for(const o of vicini){const r=new RAPIER.Ray({x:p.x/METRO,y:p.y/METRO+.15,z:p.z/METRO},giu);for(const c of o.cs){const h=c.castRay(r,.3,false);if(h>0||h===0){if(!o.rb.isSleeping()||o!==sopraCorpo)o.rb.applyImpulseAtPoint({x:0,y:-75*G9*dt,z:0},{x:p.x/METRO,y:p.y/METRO,z:p.z/METRO},true);sopraCorpo=o;break;}}}}else sopraCorpo=null;
   for(const n in gruppi)gruppi[n].setEnabled(n==='scala'?M.stato.scala:!M.stato.spenti.has(n));
   acc=Math.min(acc+dt,.1);let n=0;while(acc>=1/60&&n<4){acc-=1/60;n++;muoviAnte();q1.setFromAxisAngle(v1.set(1,0,0),-ponte.fi);po.setNextKinematicRotation(q1);if(M.stato.piatt)asc.setNextKinematicTranslation({x:asc.userData.cx,y:M.stato.piatt.y/METRO-.08,z:asc.userData.cz});W.step();
    for(const o of O){if(o.fisso&&!o.presa||o.rb.isSleeping()){o.vp=0;continue;}const l=o.rb.linvel(),s=Math.hypot(l.x,l.y,l.z);if(o.vp-s>1.1&&effetti){const t=o.rb.translation();effetti.polvere(t.x*METRO,(t.y-o.h[1]*.8)*METRO,t.z*METRO,Math.min(16,5+(o.vp-s)*3),o.r*METRO*.7,.5+(o.vp-s)*.25);if(F.suUrto)F.suUrto(o.c.tipo,t.x*METRO,t.y*METRO,t.z*METRO,o.vp-s);}o.vp=s;}}
   for(const o of O){const t=o.rb.translation();if(t.y<ponte.fondo){/* caduto nel cielo: dopo un po' torna al suo posto */o.giu+=dt;if(o.giu>4&&Math.hypot(o.p0.x-p.x/METRO,o.p0.z-p.z/METRO)>6)F.rimetti(o);}
    if(o.fisso?o.mosso||o.presa:!o.rb.isSleeping()||o.mosso){const r=o.rb.rotation(),b=o.c.osso;o.mosso=o.fisso?false:!o.rb.isSleeping();q0.set(r.x,r.y,r.z,r.w);if(o.c.an)q0.multiply(q1.setFromAxisAngle(v0.set(0,1,0),-o.c.an));b.position.set(t.x*K,t.y*K,t.z*K);b.quaternion.copy(q0);}}},
  /* sedia presa da chi si siede: non e' piu' un ostacolo e segue la mano */
  get tutti(){return O;},
  prendi(o){o.rb.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased,true);o.presa=true;const t=o.rb.translation(),r=o.rb.rotation();q0.set(r.x,r.y,r.z,r.w);const a=new THREE.Euler().setFromQuaternion(q0,'YXZ').y;o.rb.setRotation(q1.setFromAxisAngle(v0.set(0,1,0),a),true);o.py=t.y;vicini=vicini.filter(x=>x!==o);},
  sposta(o,x,z){o.rb.setNextKinematicTranslation({x:x/METRO,y:o.py,z:z/METRO});o.mosso=true;},
  lascia(o){if(o.fisso){o.rb.setBodyType(RAPIER.RigidBodyType.Fixed,true);o.presa=false;o.mosso=true;return;}o.rb.setBodyType(RAPIER.RigidBodyType.Dynamic,true);o.rb.setLinvel({x:0,y:0,z:0},true);o.rb.setAngvel({x:0,y:0,z:0},true);o.presa=false;o.libera=.8;},
  verso(o){const r=o.rb.rotation(),v=v0.set(0,0,1).applyQuaternion(q0.set(r.x,r.y,r.z,r.w)),u=v1.set(0,1,0).applyQuaternion(q0);return{a:Math.atan2(v.x,v.z),dritta:u.y>.93};},
  rimetti(o){o.giu=0;o.rb.setTranslation(o.p0,false);o.rb.setRotation(o.q0,false);o.rb.setLinvel({x:0,y:0,z:0},false);o.rb.setAngvel({x:0,y:0,z:0},false);o.rb.sleep();o.mosso=true;},
  tutto(){for(const o of O)F.rimetti(o);},
  /* peso degli oggetti appoggiati sul ponte levatoio, come coppia sul cardine */
  sulPonte(z0){let c=0;for(const o of O){const t=o.rb.translation();const d=z0-t.z;if(d>0&&d<9&&t.y<ponte.cardine.y/K+1&&t.y>ponte.fondo+3)c+=o.m*G9*d;}return c;},
  /* un proiettile: primo oggetto mobile lungo la linea (o, d in unita' del disegno). urta(J) gli da' la spinta */
  tiro(o,d,max){const O_={x:o.x/METRO,y:o.y/METRO,z:o.z/METRO};let m=max/METRO,R=null;const r=new RAPIER.Ray(O_,d);
   for(const b of O){const t=b.rb.translation(),dx=t.x-O_.x,dy=t.y-O_.y,dz=t.z-O_.z,k=dx*d.x+dy*d.y+dz*d.z;if(k<-b.r||k-b.r>m||dx*dx+dy*dy+dz*dz-k*k>b.r*b.r)continue;for(const c of b.cs){const h=c.castRay(r,m,true);if(h!==null&&h>=0&&h<m){m=h;R={tipo:b.c.tipo,osso:b.c.osso,urta:J=>{if(b.fisso)return;const v=Math.min(3.2,J/b.m)*b.m;b.rb.applyImpulseAtPoint({x:d.x*v,y:d.y*v+v*.12,z:d.z*v},{x:O_.x+d.x*h,y:O_.y+d.y*h,z:O_.z+d.z*h},true);}};}}}
   const cil=(cx,cz,y0,y1,ra,f)=>{const a=d.x*d.x+d.z*d.z;if(a<1e-6)return;const ex=O_.x-cx,ez=O_.z-cz,b=ex*d.x+ez*d.z,q=b*b-a*(ex*ex+ez*ez-ra*ra);if(q<0)return;const h=(-b-Math.sqrt(q))/a,y=O_.y+d.y*h;if(h>0&&h<m&&y>y0&&y<y1){m=h;R=f(y);}};
   for(const l of MN){const q=l.c.centro;cil(q.x/K,q.z/K,q.y/K,q.y/K+1.62,.23,y=>({tipo:'sacco',osso:l.c.osso,urta:J=>{const b=(y-q.y/K)*.9;l.vx+=d.z*J*.055*b;l.vz-=d.x*J*.055*b;l.vg+=(Math.random()-.5)*J*.05;}}));}
   for(const l of L){const q=l.c.centro;cil(q.x/K,q.z/K,q.y/K-l.l-.16,q.y/K-l.l+.16,.15,()=>({tipo:'lanterna',osso:l.c.osso,urta:J=>{l.vx+=d.z*J*.12/l.l;l.vz-=d.x*J*.12/l.l;}}));}
   if(R)R.d=m*METRO;return R;},
  /* colpo d'arma: spazza davanti a chi colpisce. Restituisce i punti toccati */
  colpo(p,a,dir,lungo,J,cono=.34){const X=p.x/METRO,Y=p.y/METRO,Z=p.z/METRO,fx=Math.sin(a),fz=Math.cos(a),R=[];for(const o of O){const t=o.rb.translation(),dx=t.x-X,dz=t.z-Z,d=Math.hypot(dx,dz);if(d-o.r*.75>lungo||t.y+o.h[1]<Y+.15||t.y-o.h[1]>Y+1.9||d<.01)continue;if((dx*fx+dz*fz)/d<cono)continue;
     const lx=-fz*dir,lz=fx*dir,v=Math.min(4.6,J/o.m),j=v*o.m,h=Math.min(t.y+o.h[1]*.6,Y+1.15);if(!o.fisso)o.rb.applyImpulseAtPoint({x:(fx*.62+lx*.62)*j,y:.30*j,z:(fz*.62+lz*.62)*j},{x:t.x-dx/d*Math.min(o.h[0],o.h[2]),y:h,z:t.z-dz/d*Math.min(o.h[0],o.h[2])},true);R.push({x:(t.x-dx/d*o.r*.6)*METRO,y:h*METRO,z:(t.z-dz/d*o.r*.6)*METRO,tipo:o.c.tipo});}
   for(const l of MN){const q=l.c.centro,dx=q.x/K-X,dz=q.z/K-Z,d=Math.hypot(dx,dz);if(d-.32>lungo||Math.abs(q.y/K-Y)>1.2||(dx*fx+dz*fz)/(d+.01)<cono-.04)continue;const lx=-fz*dir,lz=fx*dir;l.vx+=(fz*.55+lz*.75)*J*.052;l.vz-=(fx*.55+lx*.75)*J*.052;l.vg+=dir*J*.05;R.push({x:(q.x/K-dx/d*.30)*METRO,y:(q.y/K+1.05)*METRO,z:(q.z/K-dz/d*.30)*METRO,tipo:'sacco'});}
   for(const l of L){const q=l.c.centro,dx=q.x/K-X,dz=q.z/K-Z,d=Math.hypot(dx,dz);if(d<lungo&&Math.abs(q.y/K-l.l-Y-1.2)<1.1&&(dx*fx+dz*fz)/(d+.01)>cono-.14){l.vx+=(fz*.6+fx*dir*.5)*3.2/l.l*.35;l.vz-=(fx*.6-fz*dir*.5)*3.2/l.l*.35;}}return R;},
  /* lanterne: pendoli mossi dal dondolio della nave e da chi le sfiora */
  dondola(dt,roll,bec,p,vx,vz){const h=dt/2;if(h<=0)return;for(const l of MN){for(let i=0;i<4;i++){const e=dt/4;l.vx+=(-230*l.x-5.2*l.vx)*e;l.vz+=(-230*l.z-5.2*l.vz)*e;l.vg+=(-150*l.gi-4.6*l.vg)*e;l.x=lim(l.x+l.vx*e,-.62,.62);l.z=lim(l.z+l.vz*e,-.62,.62);l.gi+=l.vg*e;}l.c.osso.rotation.set(l.x,l.gi,l.z);}for(const l of L){const q=l.c.centro;if(p){const dx=q.x/K-p.x/METRO,dz=q.z/K-p.z/METRO,y=q.y/K-l.l-p.y/METRO;if(dx*dx+dz*dz<.12&&y<1.75&&y>.3){l.vx+=(vz/METRO*.9/l.l-l.vx)*Math.min(1,dt*14);l.vz+=(-vx/METRO*.9/l.l-l.vz)*Math.min(1,dt*14);}}
    for(let i=0;i<2;i++){l.vx+=(-(G9/l.l)*Math.sin(l.x-bec)-.42*l.vx)*h;l.vz+=(-(G9/l.l)*Math.sin(l.z-roll)-.42*l.vz)*h;l.x+=l.vx*h;l.z+=l.vz*h;}l.x=lim(l.x,-1.1,1.1);l.z=lim(l.z,-1.1,1.1);l.c.osso.rotation.set(l.x,0,l.z);}}};
 return F;}

/* ---------- ponte levatoio: tavolato di 900 kg sul cardine, due funi elastiche sull'argano ---------- */
export function motorePonte(q,K){/* q: {ang, L (m), incl, lungo(fi) in metri} */
 const m=900,I=m*q.L*q.L/3,k=70000,sm=5200,e=.0005,der=f=>(q.lungo(f+e)-q.lungo(f-e))/(2*e),peso=f=>m*G9*q.L/2*Math.cos(q.incl-f),L0=q.lungo(0)-peso(0)/der(0)/k*1.25;  /* chiuso: funi tirate, il ponte resta premuto contro lo scafo */
 const L1=q.lungo(q.ang)-peso(q.ang)/der(q.ang)/k;                       /* fune filata: a riposo il ponte sta proprio all'angolo del disegno */
 const P={fi:0,om:0,Lr:L0,vr:0,meta:0,fermo:true,urto:0,tesa:0,vib:0,
  passo(dt,carico=0){P.urto=0;if(P.fermo&&!carico)return false;if(P.fermo&&Math.abs(carico-(P.car||0))<1)return false;P.fermo=false;P.car=carico;const n=Math.max(1,Math.ceil(dt*480)),h=dt/n;let forte=0;
   for(let i=0;i<n;i++){const fine=P.meta?L1:L0,d=fine-P.Lr,vm=P.meta?2.9:2.35,fr=Math.sqrt(2*3.4*Math.max(0,Math.abs(d)-.25))+.62,v=Math.abs(d)<.0005?0:Math.sign(d)*Math.min(vm,fr);P.vr+=lim(v-P.vr,-(v===0?60:3.2)*h,(v===0?60:3.2)*h);let nx=P.Lr+P.vr*h;if((fine-P.Lr)*(fine-nx)<=0){nx=fine;P.vr=0;}P.Lr=nx;
    const a=der(P.fi),l=q.lungo(P.fi),s=l-P.Lr;let T=0;if(s>0)T=Math.max(0,k*s+sm*a*P.om);forte=Math.max(forte,Math.abs(T-P.tesa));P.tesa=T;
    P.om+=(peso(P.fi)+carico*Math.cos(q.incl-P.fi)-T*a-I*.10*P.om-900*Math.sign(P.om)*Math.min(1,Math.abs(P.om)*40))/I*h;P.fi+=P.om*h;if(P.fi<0){P.fi=0;if(P.om<-.06)P.urto=Math.max(P.urto,-P.om);P.om=P.om<-.05?-P.om*.16:0;}}
   P.vib+=Math.min(1,forte/60000);P.vib*=Math.exp(-dt*2.6);
   if(Math.abs(P.om)<.0006&&Math.abs(P.vr)<1e-4&&Math.abs((P.meta?L1:L0)-P.Lr)<.001&&P.vib<.02){P.om=0;P.fermo=true;P.vib=0;if(!P.meta)P.fi=0;}return true;},
  colpisci(J){P.fermo=false;P.om+=J/I;}};
 P.azzera=(su=0)=>{P.meta=su;P.fi=su?q.ang:0;P.om=P.vr=P.vib=P.tesa=0;P.Lr=su?L1:L0;P.fermo=true;};return P;}
