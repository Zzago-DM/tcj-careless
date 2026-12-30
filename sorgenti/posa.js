/* Il motore delle pose: ogni mossa è una serie di pose chiave nel tempo (mosse.js), qui diventano un corpo che si muove.
   Spazio del personaggio: metri, +x sinistra, +y alto, +z avanti. Angoli in gradi: giro + = verso sinistra, chino + = in avanti, piega + = verso destra.
   Direzione dell'arma: [giro, alzo], 0 = dritto avanti, 90 = a sinistra, -90 = a destra, 180 = dietro.
   Canali di una posa:  G giro di tutto il corpo · b bacino (lato, alto, avanti) · B bacino [giro,chino,piega] · P petto · T testa (orientamento vero, non sommato)
   d mano destra, s mano sinistra (dal centro del petto, girate col petto) · a verso dell'arma nella destra, c nella sinistra · w quanto la sinistra tiene l'arma
   v quanto la destra tiene l'arma (0 = la tiene solo la sinistra, la destra va in e) · x quanto si allunga la catena [destra, sinistra]
   h, j dove stringono destra e sinistra lungo l'arma · u pugni [sinistro, destro] · r strada [lato, avanti] */
export const g2r=Math.PI/180;
export const lim=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,dolce=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x);};
/* curva fra le chiavi: passa da tutte, si ferma dove due chiavi sono uguali, non scavalca mai (Fritsch-Carlson) */
export function curva(T,V){const n=T.length,c=V[0].length,m=V.map(()=>new Array(c).fill(0));
 for(let j=0;j<c;j++)for(let i=1;i<n-1;i++){const h0=T[i]-T[i-1],h1=T[i+1]-T[i],d0=(V[i][j]-V[i-1][j])/h0,d1=(V[i+1][j]-V[i][j])/h1;if(d0*d1>0){const w1=2*h1+h0,w2=h1+2*h0;m[i][j]=(w1+w2)/(w1/d0+w2/d1);}}
 let k=0;return(t,o)=>{if(n===1||t<=T[0]){for(let j=0;j<c;j++)o[j]=V[0][j];return o;}if(t>=T[n-1]){for(let j=0;j<c;j++)o[j]=V[n-1][j];return o;}
  while(k<n-2&&t>T[k+1])k++;while(k>0&&t<T[k])k--;const h=T[k+1]-T[k],x=(t-T[k])/h,x2=x*x,x3=x2*x,a=2*x3-3*x2+1,b=x3-2*x2+x,d=-2*x3+3*x2,e=x3-x2;for(let j=0;j<c;j++)o[j]=a*V[k][j]+b*h*m[k][j]+d*V[k+1][j]+e*h*m[k+1][j];return o;};}
const verso=([g,e])=>[Math.sin(g*g2r)*Math.cos(e*g2r),Math.sin(e*g2r),Math.cos(g*g2r)*Math.cos(e*g2r)];
const DIM={G:1,b:3,B:3,P:3,T:3,d:3,s:3,e:3,a:3,c:3,w:1,v:1,h:1,j:1,u:2,r:2,x:2};
/* prepara una mossa: una curva per canale. Dove la mossa non dice niente vale la guardia */
export function prepara(M,guardia={}){const c={};for(const n in DIM){const T=[],V=[];const dir=n==='a'||n==='c';for(const k of M.k){let v=k[n];if(v===undefined)continue;v=dir?verso(v):Array.isArray(v)?v:[v];
   if(dir&&V.length){/* giri larghi: una tappa in mezzo, sul cerchio */const p=V[V.length-1],co=p[0]*v[0]+p[1]*v[1]+p[2]*v[2];if(co<-.2&&co>-.995){const q=[p[0]+v[0],p[1]+v[1],p[2]+v[2]],l=Math.hypot(...q);T.push((T[T.length-1]+k.t)/2);V.push(q.map(x=>x/l));}}
   T.push(k.t);V.push(v);}
  if(!T.length&&guardia[n]!==undefined){T.push(0);V.push(dir?verso(guardia[n]):Array.isArray(guardia[n])?guardia[n]:[guardia[n]]);}
  if(T.length)c[n]=curva(T,V);}
 const volo={};if(M.volo)for(const l of['S','D']){const L=M.volo[l];volo[l]=curva(L.map(q=>q[0]),L.map(q=>[q[1],q[2],q[3],q[4]||0]));}
 return{...M,c,volo:M.volo?volo:null};}
export function motore(THREE,O,B,PE){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),M4=new THREE.Matrix4(),Y=V(0,1,0),eu=new THREE.Euler(0,0,0,'YXZ');
 const J={};for(const n in O){const p=V();for(let b=O[n];b&&B[b.name];b=b.parent)p.add(B[b.name]);J[n]=p;}
 const HA=J.piedeS.y,kb=PE.braccio,km=PE.mano;
 const base3=(d,f,o)=>{const y=t1.copy(d).normalize().negate(),x=t2.crossVectors(y,f).normalize(),z=t3.crossVectors(x,y);return o.setFromRotationMatrix(M4.makeBasis(x,y,z));},t1=V(),t2=V(),t3=V();
 /* braccia e mani a riposo: da qui si ricava come girare le ossa */
 const R={};for(const l of['S','D']){const s=l==='S'?1:-1,go=B['gomito'+l],po=B['polso'+l],gy=V(-.10,1,-.16).normalize(),gz=V(-.18,0,1);gz.addScaledVector(gy,-gz.dot(gy)).normalize();const gx=V().crossVectors(gy,gz);for(const a of[gy,gz,gx])a.x*=s;
  R[l]={s,L1:go.length()*kb,L2:po.length()*kb,q1:base3(go,V(0,0,-1),Q()).invert(),q2:base3(po,V(0,0,-1),Q()).invert(),mano:Q().setFromRotationMatrix(M4.makeBasis(V().crossVectors(gy,gz),gy,gz)).invert(),asse:po.clone().normalize(),c1:(PE.presa?PE.presa[0]:.086)*km,c2:(PE.presa?PE.presa[1]:.026)*km};R[l].L=R[l].L1+R[l].L2;}
 const giroQ=(g,c,p,o)=>o.setFromEuler(eu.set(c*g2r,g*g2r,p*g2r,'YXZ'));
 const nuovo=()=>({G:0,w:0,h:0,j:0,b:V(),r:[0,0],u:[0,0],qb:Q(),qv:Q(),qp:Q(),qt:Q(),qy:Q(),pb:V(),pp:V(),cen:V(),PD:V(),PS:V(),PE:V(),PW:V(),v:1,x:[0,0],A:V(0,0,1),C:V(0,0,1)});
 const x1=[0],x3=[0,0,0],x2=[0,0],v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),q1=Q(),q2=Q(),q3=Q();
 /* la spalla segue la mano: su quando si alza il braccio, avanti quando si allunga */
 function spalla(l,s,P,o,off){const e=l==='S'?1:-1,b=B['spalla'+l];v4.copy(P).sub(s.pp).applyQuaternion(q3.copy(s.qp).invert()).sub(b);const d=v4.length()||1,r=lim(d/R[l].L,0,1);v4.multiplyScalar(1/d);
  const f=off||v5;f.set(e*(.012*Math.max(0,v4.x*e)-.034*Math.max(0,-v4.x*e))*r-e*.016*dolce(.3,1,v4.y),.052*dolce(-.15,.85,v4.y)*dolce(.35,.9,r)-.012*Math.max(0,-v4.y)*r,(.045*Math.max(0,v4.z)-.028*Math.max(0,-v4.z))*r*r);
  return o.copy(b).add(f).applyQuaternion(s.qp).add(s.pp);}
 /* tutto quello che si ricava dalle chiavi senza toccare le ossa: bacino, busto, testa, mani, arma */
 function stato(M,t,s,arma){const c=M.c;s.G=c.G?c.G(t,x1)[0]:0;s.w=c.w?lim(c.w(t,x1)[0],0,1):0;s.v=c.v?lim(c.v(t,x1)[0],0,1):1;if(c.x)c.x(t,s.x);else s.x[0]=s.x[1]=0;if(c.r)c.r(t,s.r);else s.r[0]=s.r[1]=0;if(c.u)c.u(t,s.u);else s.u[0]=s.u[1]=1;s.h=c.h?c.h(t,x1)[0]:arma?arma.des:0;s.j=c.j?c.j(t,x1)[0]:arma?arma.sin:0;
  q1.setFromAxisAngle(Y,s.G*g2r);if(c.b)c.b(t,x3);else x3[0]=x3[1]=x3[2]=0;s.b.set(x3[0],x3[1],x3[2]);
  for(const[n,o]of[['B',s.qb],['P',s.qp],['T',s.qt]]){if(c[n])c[n](t,x3);else x3[0]=x3[1]=x3[2]=0;if(n==='P')s.qy.setFromAxisAngle(Y,(s.G+x3[0])*g2r);giroQ(x3[0],x3[1],x3[2],o).premultiply(q1);}
  s.pb.copy(s.b).applyQuaternion(q1).add(B.bacino);return resto(M,t,s,arma);}
 function schiena(s){s.qv.copy(s.qb).slerp(s.qp,.5);s.pp.copy(B.petto).applyQuaternion(s.qv).add(v1.copy(B.vita).applyQuaternion(s.qb)).add(s.pb);s.cen.set(0,.10,0).applyQuaternion(s.qp).add(s.pp);}
 function resto(M,t,s,arma){const c=M.c;schiena(s);q1.setFromAxisAngle(Y,s.G*g2r);const tel=M.telaio==='corpo'?s.qp:s.qy;
  if(c.d){c.d(t,x3);s.PD.set(x3[0],x3[1],x3[2]).applyQuaternion(tel).add(s.cen);}if(c.s){c.s(t,x3);s.PS.set(x3[0],x3[1],x3[2]).applyQuaternion(tel).add(s.cen);}if(s.v<1&&c.e){c.e(t,x3);s.PE.set(x3[0],x3[1],x3[2]).applyQuaternion(tel).add(s.cen);}
  if(c.a){c.a(t,x3);s.A.set(x3[0],x3[1],x3[2]).normalize().applyQuaternion(M.telaio==='corpo'?s.qp:q1);}if(c.c){c.c(t,x3);s.C.set(x3[0],x3[1],x3[2]).normalize().applyQuaternion(M.telaio==='corpo'?s.qp:q1);}
  if(M.pianta&&arma){const p=M.pianta,k=dolce(p.da-.05,p.da+.02,t)*(1-dolce(p.a,p.a+.07,t));if(k>0){v1.set(p.x-s.r[0],p.y,p.z-s.r[1]);v2.copy(v1).sub(s.PD).normalize();s.A.lerp(v2,k).normalize();v1.addScaledVector(s.A,-p.L*arma.L);s.PD.lerp(v1,k);}}
  arriva(s,arma);return s;}
 /* le mani non vanno oltre la portata; con due mani sull'arma decide la più lontana */
 const mx=l=>R[l].L*.985+R[l].c1*.9;
 function entro(l,s,P){spalla(l,s,P,v2);v3.copy(P).sub(v2);const d=v3.length(),m=mx(l);if(d>m)P.copy(v2).addScaledVector(v3,m/d);else if(d<.17)P.copy(v2).addScaledVector(v3,.17/(d||1));}
 function arriva(s,arma){if(!arma||arma.doppie){entro('D',s,s.PD);entro('S',s,s.PS);s.PW.copy(s.PD);return;}
  const de=s.v>.5;if(de)entro('D',s,s.PD);if(s.w>.01){const di=(s.j-s.h)*arma.L*arma.verso;for(let i=0;i<3;i++){v1.copy(s.PD).addScaledVector(s.A,di);const P=pu.copy(v1);entro('S',s,P);v1.sub(P).multiplyScalar(-s.w);s.PD.add(v1);if(de)entro('D',s,s.PD);}s.PS.lerp(v1.copy(s.PD).addScaledVector(s.A,di),s.w);}else entro('S',s,s.PS);
  /* PW: dove l'arma sarebbe stretta dalla destra, anche quando la destra l'ha lasciata */s.PW.copy(s.PD);if(s.v<1){entro('D',s,s.PE);s.PD.lerp(s.PE,1-s.v);}}
 const pu=V();
 /* da che parte sta comodo il gomito, secondo dove va la mano (spazio del petto) */
 const PO=[[0,-1,0,.30,0,-1],[0,0,1,.50,-.88,0],[1,0,0,0,-.75,-.66],[0,1,0,.80,.10,.58],[0,0,-1,.66,.10,-.74],[-1,0,0,.45,-.82,.34]];
 function polo(e,n,o){o.set(0,0,0);for(const p of PO){const w=Math.max(0,n.x*e*p[0]+n.y*p[1]+n.z*p[2]);if(w>0){const k=w*w;o.x+=k*p[3]*e;o.y+=k*p[4];o.z+=k*p[5];}}return o.normalize();}
 const qH1=Q(),qH2=Q(),qH3=Q(),a_={S:{fi:null},D:{fi:null}},n_=V(),u_=V(),w_=V(),f_=V(),W_=V(),E_=V(),fo=V(),su=V(),zh=V(),xh=V(),ap=V(),en=V(),d_=V(),k_=V(),loc=V(),S_=V(),bs={},r0=V();
 /* un braccio: dalla spalla al pugno chiuso in P. A = asse dell'arma verso il pollice (null = mano libera), E = dove deve guardare il filo, eW = quanto conta */
 function braccio(l,s,P,A,E,eW,dt,o){const r=R[l],e=r.s,m=o.mem||(o.mem={fi:null});spalla(l,s,P,S_,o.off);const qi=q3.copy(s.qp).invert();n_.copy(P).sub(S_).normalize();loc.copy(n_).applyQuaternion(qi);polo(e,loc,f_).applyQuaternion(s.qp);
  u_.copy(f_).addScaledVector(n_,-f_.dot(n_)).normalize();w_.crossVectors(n_,u_);
  const prova=(fi,fine)=>{f_.copy(u_).multiplyScalar(Math.cos(fi)).addScaledVector(w_,Math.sin(fi));su.copy(S_).sub(P).normalize();xh.set(0,0,0);let be=0,te=0,psi=0,D=0;
   for(let i=0;i<3;i++){W_.copy(P).addScaledVector(su,r.c1).addScaledVector(xh,r.c2);d_.copy(W_).sub(S_);D=d_.length();const mm=r.L*.9985,mn=Math.abs(r.L1-r.L2)+.09;if(D>mm){d_.multiplyScalar(mm/D);D=mm;}else if(D<mn){d_.multiplyScalar(mn/D);D=mn;}d_.multiplyScalar(1/D);
    k_.copy(f_).addScaledVector(d_,-f_.dot(d_)).normalize();const ca=lim((r.L1*r.L1+D*D-r.L2*r.L2)/(2*r.L1*D),-1,1),sa=Math.sqrt(1-ca*ca);E_.copy(d_).multiplyScalar(ca*r.L1).addScaledVector(k_,sa*r.L1);/* gomito, dalla spalla */fo.copy(E_).addScaledVector(d_,-D).normalize();/* dal polso al gomito */
    if(A){const c=-A.dot(fo);be=Math.asin(lim(c,-1,1));ap.copy(A).addScaledVector(fo,c);/* asta quasi in linea con l'avambraccio: il palmo non saprebbe da che parte girarsi, tiene quello di prima */if(m.ap){const q=1-ap.length();if(q>.35){v5.copy(m.ap).addScaledVector(fo,-m.ap.dot(fo));if(v5.lengthSq()>1e-4)ap.addScaledVector(v5.normalize(),(q-.35)*(q-.35)*2.2);}}if(ap.lengthSq()<1e-5)ap.copy(k_);ap.normalize();const de=lim(be*.55,-.44,.72);te=be-de;su.copy(fo).multiplyScalar(Math.cos(de)).addScaledVector(ap,Math.sin(de));zh.copy(ap).multiplyScalar(Math.cos(de)).addScaledVector(fo,-Math.sin(de));}
    else{const or=Math.hypot(fo.x,fo.z);r0.set(-e*.25,or*1.1+.1,(1-or)*1.2+.15).applyQuaternion(s.qy);zh.copy(r0).addScaledVector(fo,-r0.dot(fo)).normalize();su.copy(fo);}
    if(A&&E&&eW>.01){en.copy(su).negate();en.addScaledVector(A,-en.dot(A)).normalize();const co=en.dot(E),si=v5.crossVectors(en,E).dot(A);psi=Math.atan2(si,co);const g=lim(psi,-.62,.62)*eW;q2.setFromAxisAngle(A,g);su.applyQuaternion(q2);zh.applyQuaternion(q2);}
    xh.crossVectors(su,zh);}
   if(fine){if(A)(m.ap||(m.ap=V())).copy(ap);else m.ap=null;return 0;}let c=.55*fi*fi;const t_=Math.max(0,Math.abs(te)-.42)/.35;c+=1.3*t_*t_;if(be<-.45)c+=1.6*Math.pow((-be-.45)/.4,2);if(E&&eW>.01){const p=Math.max(0,Math.abs(psi)-.62)/.8;c+=eW*.8*p*p;}
   /* il gomito non entra nel busto */v5.copy(E_).add(S_).sub(s.pp).applyQuaternion(qi);if(v5.y<.22&&v5.y>-.5){const q=Math.hypot(v5.x/.235,v5.z/.17);if(q<1)c+=3*(1-q);}
   if(m.fi!==null)c+=.9*(fi-m.fi)*(fi-m.fi);return c;};
  let me=0,mc=1e9;const pv=m.fi===null?0:m.fi,vai=f=>{f=lim(f,-2.3,2.3);const c=prova(f);if(c<mc){mc=c;me=f;}};for(const x of[0,.05,-.05,.13,-.13,.28,-.28,.5,-.5])vai(pv+x);for(const x of[0,.6,-.6,1.2,-1.2,1.8,-1.8])vai(x);
  if(m.fi===null)m.fi=me;else m.fi+=(me-m.fi)*(1-Math.exp(-dt*26));
  /* il gomito gira attorno alla linea spalla-mano con una sua velocità, partendo da dov'era davvero un attimo prima */
  if(m.go){v5.copy(m.go).addScaledVector(n_,-m.go.dot(n_));const l_=v5.length();if(l_>.12){const f0=Math.atan2(v5.dot(w_),v5.dot(u_));let df=m.fi-f0;df-=Math.round(df/(2*Math.PI))*2*Math.PI;const mx=lim(l_*1.6,.35,1)*21*lim(dt,.002,.05);if(Math.abs(df)>mx){let x=f0+Math.sign(df)*mx;x-=Math.round(x/(2*Math.PI))*2*Math.PI;m.fi=x;}}}
  prova(m.fi,true);(m.go=m.go||V()).copy(f_);
  /* la mano resta ferma sull'impugnatura e ci gira attorno con una sua velocità: niente capovolgimenti quando l'arma passa in linea col braccio */
  {const qd=qH1.setFromRotationMatrix(M4.makeBasis(xh,su,zh));if(m.hq){const qt=A&&m.ha?qH2.setFromUnitVectors(m.ha,v5.copy(A).normalize()).multiply(m.hq):qH2.copy(m.hq),an=qt.angleTo(qd),mx=(A&&m.ha?42:30)*lim(dt,.002,.05);if(an>mx){let k=mx/an;for(let i=0;i<4;i++){v5.set(0,1,0).applyQuaternion(qH3.copy(qt).slerp(qd,k));if(v5.dot(fo)>.20||k>=1||i>2)break;k=Math.min(1,k+.09);}qd.copy(qH3);xh.set(1,0,0).applyQuaternion(qd);su.set(0,1,0).applyQuaternion(qd);zh.set(0,0,1).applyQuaternion(qd);
     W_.copy(P).addScaledVector(su,r.c1).addScaledVector(xh,r.c2);d_.copy(W_).sub(S_);let D=d_.length();const mm=r.L*.9985,mn=Math.abs(r.L1-r.L2)+.09;if(D>mm){d_.multiplyScalar(mm/D);D=mm;}else if(D<mn){d_.multiplyScalar(mn/D);D=mn;}d_.multiplyScalar(1/D);
     k_.copy(f_).addScaledVector(d_,-f_.dot(d_)).normalize();const ca=lim((r.L1*r.L1+D*D-r.L2*r.L2)/(2*r.L1*D),-1,1),sa=Math.sqrt(1-ca*ca);E_.copy(d_).multiplyScalar(ca*r.L1).addScaledVector(k_,sa*r.L1);fo.copy(E_).addScaledVector(d_,-D).normalize();}}
   (m.hq=m.hq||Q()).copy(qd);if(A)(m.ha=m.ha||V()).copy(A).normalize();else m.ha=null;}
  /* ossa */
  base3(E_,k_,o.q1).multiply(r.q1);base3(v5.copy(fo).negate(),k_,o.q2).multiply(r.q2);o.fr.setFromRotationMatrix(M4.makeBasis(xh,su,zh));o.h.copy(o.fr).multiply(r.mano);
  {const rel=q2.copy(o.q2).invert().multiply(o.h),ax=r.asse,t=rel.x*ax.x+rel.y*ax.y+rel.z*ax.z,an=2*Math.atan2(t,rel.w),t0=((an+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;/* l'avambraccio segue la mano senza mai girarsi di colpo dall'altra parte */let tw=t0;if(m.tw!==undefined){if(tw-m.tw>Math.PI)tw-=2*Math.PI;else if(tw-m.tw<-Math.PI)tw+=2*Math.PI;if(Math.abs(tw)>4.3)tw=t0;}m.tw=tw;let ta=lim(tw,-2.3,2.3)*.6;if(m.ta!==undefined){const v=15*lim(dt,.002,.05);ta=m.ta+lim(ta-m.ta,-v,v);}m.ta=ta;o.q2.multiply(q1.setFromAxisAngle(ax,ta));}
  if(A){en.copy(su).negate();en.addScaledVector(A,-en.dot(A)).normalize();o.filo.copy(en);if(E&&eW>.01){const g=lim(Math.atan2(v5.crossVectors(en,E).dot(A),en.dot(E)),-.5,.5)*eW;o.filo.applyQuaternion(q2.setFromAxisAngle(A,g));}}
  return o;}
 const arto=()=>({q1:Q(),q2:Q(),h:Q(),fr:Q(),off:V(),filo:V(1,0,0),mem:{fi:null}});
 return{V,Q,J,B,R,HA,nuovo,stato,resto,schiena,spalla,arriva,braccio,arto,giroQ,base3};}
