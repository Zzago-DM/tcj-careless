/* Il corpo in azione: colpi, estrarre e riporre, salto, capriola. Le pose vengono da mosse.js, il passo da movimenti.js.
   Qui si passa dall'una all'altra senza scatti, si piantano i piedi a terra e si tiene l'arma in pugno.
   Spazio del personaggio: metri, +x sinistra, +y alto, +z avanti. */
import {motore,prepara,g2r,lim,mix,dolce} from './posa.js';import {STILI,CAPRIOLA,SALTO,ATTERRA} from './mosse.js';
/* des/sin: dove impugnano le mani lungo l'arma (metri del modello originale); verso: da che parte sta la punta; filo: tratto della lama che lascia la scia */
export const COLPI={
 panlan:{des:.115,sin:.30,verso:-1,filo:[-.28,-.95],colore:0xcfc2ff},
 athena:{des:.66,sin:.38,verso:1,filo:[1.10,1.82],colore:0xc4ecff},
 asonnes:{doppie:1,des:-.115,verso:1,filo:[.10,.42],largo:.20,colore:0xffe2c4},
 quarto:{doppie:1,des:-.505,verso:1,filo:[-.12,.36],largo:.20,colore:0xb4e6ff}};
const NODI=['bacino','vita','petto','collo','testa','spallaS','gomitoS','polsoS','spallaD','gomitoD','polsoD'];
export function attacco(THREE,g,O,base,k,Tm,misura,pugni,PE,mv){
 const C=COLPI[k],MO=motore(THREE,O,base,PE),{V,Q,R,HA,J}=MO,M=()=>new THREE.Matrix4(),su=V(0,1,0),X=V(1,0,0);
 const v1=V(),v2=V(),v3=V(),v4=V(),q1=Q(),q2=Q(),q3=Q(),q4=Q(),m1=M(),m2=M(),m3=M();
 const arma={get L(){return misura.lung();},verso:C.verso,des:C.des,sin:C.sin||0,doppie:!!C.doppie};
 const pezzi=C.doppie?Tm.userData.pezzi:[Tm.userData.arma],giraY=Q().setFromAxisAngle(su,Math.PI);
 const A=pezzi.map((o,i)=>({o,i,mano:C.doppie?null:'D',p:V(),q:Q(),hp:V(),hq:Q(),hs:V(1,1,1),tp:V(),tq:Q(),inMano:false,ep:V(),eq:V(),h:C.des,v:o.userData.v||1}));
 /* ---------- stile: una guardia, come si porta l'arma, i colpi leggeri e pesanti ---------- */
 const pronti={};function stile(n){if(!pronti[n]){const Z=STILI[n],G=Z.guardia;pronti[n]={n,Z,guardia:prepara({k:[{t:0,...G}]},G),leggeri:Z.leggeri.map(m=>prepara(m,G)),pesanti:Z.pesanti.map(m=>prepara(m,G)),estrai:prepara(Z.estrai,G),riponi:prepara(Z.riponi,G),
   capriola:prepara({...CAPRIOLA,k:CAPRIOLA.k.map(q=>({...q,...(Z.capriola||{})}))},G),salto:prepara({...SALTO,k:SALTO.k.map((q,i)=>({...q,...(Z.salto?Z.salto[Math.min(i,Z.salto.length-1)]:{})}))},G),atterra:prepara({...ATTERRA,k:ATTERRA.k.map(q=>({...q,...(Z.atterra||{})}))},G)};}return pronti[n];}
 const nudo={capriola:prepara(CAPRIOLA),salto:prepara(SALTO),atterra:prepara(ATTERRA)};
 const nomi=Object.keys(STILI).filter(n=>STILI[n].chi===k);let S_=stile(nomi[0]);
 const st={armata:false,poi:null,fase:null,t:0,m:null,i:0,tipo:'L',dir:1,coda:null,tieni:null,colpi:0,blocco:0,eventi:[],kr:1,suColpo:null,stile:nomi[0],fretta:1,a:0,re:0};
 /* ritmo: dove la mano andrebbe più svelta di quanto può fare un braccio il tempo della mossa scorre più piano, e il resto accelera di poco: la durata resta quella */
 const RIT=new Map(),VM_=k==='athena'?13:14;function ritmo(m){let R_=RIT.get(m);if(R_)return R_;const d=.005,n=Math.ceil(m.T/d)+3,v=new Float32Array(n),x=new Float32Array(n),a=MO.nuovo();let pd=null,ps=null;for(let i=0;i<n;i++){MO.stato(m,Math.min(m.T,i*d),a,arma);if(pd){v[i]=Math.max(pd.distanceTo(a.PD),C.doppie||a.w>.5?ps.distanceTo(a.PS):0)/d;}pd=a.PD.clone();ps=a.PS.clone();}
  for(let i=0;i<n;i++){let q=0;for(let j=-2;j<=2;j++)q=Math.max(q,v[lim(i+j,0,n-1)|0]);x[i]=Math.max(1,q/VM_);}let me=0;for(let i=0;i<n;i++){let q=0;for(let j=-3;j<=3;j++)q+=x[lim(i+j,0,n-1)|0];v[i]=q/7;me+=v[i]/n;}const c=Math.min(me,1.25);R_={d,n,r:v.map(q=>c/q)};RIT.set(m,R_);return R_;}
 const scorre=(m,t,dt)=>{const R_=ritmo(m),n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(let i=0;i<n;i++)t+=h*R_.r[lim(Math.round(t/R_.d),0,R_.n-1)];return t;};
 const via_=M_=>{st.fase='colpo';st.m=M_;st.t=0;st.coda=null;st.colpi++;st.fatti=0;st.kr=1;cambia('colpo'+st.colpi,M_.entra||20);if(fonte!=='capriola'&&fonte!=='salto'&&fonte!=='atterra')avviaPiedi(M_);/* se la capriola non è ancora finita, i piedi partono quando il colpo prende il corpo */if(st.suColpo){const r=st.suColpo(M_);if(r!==undefined)st.kr=r;}};
 function colpisci(tipo){const L=tipo==='P'?S_.pesanti:S_.leggeri;st.i=st.fase==='colpo'&&st.tipo===tipo?(st.i+1)%L.length:0;st.tipo=tipo;via_(L[st.i]);}
 const inizia=()=>{parte();st.fase='estrai';st.m=S_.estrai;st.t=0;st.coda=null;cambia('estrai',14);};
 function parte(){/* chi prende quale lama: ogni mano quella dalla sua parte */if(!C.doppie)return;g.updateWorldMatrix(true,false);const x=A.map(a=>{a.o.updateWorldMatrix(true,false);v1.set(0,-.3,0).applyMatrix4(a.o.matrixWorld);return g.worldToLocal(v1).x;});const d=x[0]<x[1]?0:1;A[d].mano='D';A[1-d].mano='S';}
 const F={st,MO,nomi,pezzi:A,get attivo(){return st.fase!==null;},get colpisce(){return st.fase==='colpo'||st.fase==='estrai'&&!!st.coda;},get armata(){return st.armata;},
  /* mentre si colpisce comanda la mossa, non la leva */
  blocca(){return st.fase==='colpo'&&!(st.t>=st.m.esci&&st.vuoi);},
  stile(n){if(n&&pronti_ok(n)&&n!==st.stile){st.stile=n;S_=stile(n);if(st.fase==='colpo')fine();cambia('stile'+n,9);}return st.stile;},
  sfodera(){if(st.fase===null){inizia();st.armata=true;}else if(st.armata){st.armata=false;if(st.fase==='colpo')fine();if(st.fase==='pronta'){st.fase='riponi';st.m=S_.riponi;st.t=0;cambia('riponi',14);}else if(st.fase==='estrai'&&!A[0].inMano){F.basta();}}
   else{st.armata=true;if(st.fase==='riponi'){if(A[0].inMano){st.fase='pronta';cambia('pronta',10);}else{st.fase='estrai';st.m=S_.estrai;st.t=0;cambia('estrai',14);}}}return st.armata;},
  leggero(){F.premi('L');},pesante(){F.premi('P');},
  premi(tipo='L'){st.fretta=1;if(st.fase===null){inizia();st.armata=true;st.coda=tipo;}else if(st.fase==='riponi'){st.armata=true;if(A[0].inMano)colpisci(tipo);else{st.fase='estrai';st.m=S_.estrai;st.t=0;st.coda=tipo;cambia('estrai',14);}}
   else if(st.fase==='pronta')colpisci(tipo);else if(st.fase==='estrai')st.coda=tipo;else if(st.fase==='colpo'){if(st.t>st.m.serie*.28||st.i_)st.coda=tipo;if(st.t>=st.m.serie)colpisci(tipo);}},
  ferma(){if(st.fase==='colpo')fine();},
  /* prima del movimento del corpo: avanza il tempo della mossa, col ritmo che un braccio vero può tenere */
  avanza(dt,v=0,ex={}){st.vuoi=!!ex.vuoi;st.v=v;st.re+=dt;if(st.blocco>0){st.blocco-=dt;dt*=.05;}st.dtv=dt;st.tp=st.t;
   if(st.fase==='colpo'){st.t=scorre(st.m,st.t,dt);const m=st.m;for(const e of m.ev||[])if(e[0]>st.tp&&e[0]<=st.t||e[0]===0&&st.tp===0)st.eventi.push({tipo:e[1],v:e[2]===undefined?1:e[2],m});
     (m.tagli||[]).forEach((c,i)=>{if(c.da>st.tp&&c.da<=st.t)st.eventi.push({tipo:'lama',c,m});if(c.hit>st.tp&&c.hit<=st.t)st.eventi.push({tipo:'taglio',c,m,n:i});});
     const pr=st.coda||st.tieni;if(pr&&st.t>=m.serie){colpisci(pr);st.tp=0;}else if(st.t>=m.T||st.vuoi&&st.t>=m.esci)fine();}
   else if(st.fase==='estrai'){st.t=scorre(st.m,st.t,dt*(st.coda?1.55:1));if(st.coda&&st.t>=st.m.serie&&A[0].inMano){const c=st.coda;colpisci(c);st.tp=0;}else if(st.t>=st.m.T){st.fase='pronta';if(!st.armata){st.fase='riponi';st.m=S_.riponi;st.t=0;}cambia(st.fase,12);}}
   else if(st.fase==='riponi'){st.t=scorre(st.m,st.t,dt);if(st.t>=st.m.T){F.basta(true);}}
   /* la guardia: come stanno i piedi e il bacino da fermi con l'arma in mano */
   const f=st.fase;return f==='pronta'||f==='estrai'||f==='riponi'?{w:f==='pronta'?1:f==='estrai'?dolce(.35,.9,st.t/st.m.T):1-dolce(.3,.8,st.t/st.m.T),piedi:S_.Z.piedi}:f==='colpo'?{w:1,piedi:S_.Z.piedi}:null;},
  basta(piano){st.armata=false;st.poi=null;st.fase=null;st.m=null;st.coda=null;st.tieni=null;for(const v of veli){v.o.visible=false;v.coda=[];}if(CA)for(const o of CA)o.visible=false;for(const a of A){a.inMano=false;a.ep.set(0,0,0);a.eq.set(0,0,0);a.o.matrixAutoUpdate=true;a.o.updateMatrix();}if(piano)cambia('mv',12);else{for(const n of NODI){ec[n].set(0,0,0);vc[n].set(0,0,0);}F.pugno(0);}},
  strada(){const r=st.dr;st.dr=null;return r;},
  /* dove sta la punta dell'arma, nel mondo */
  punta(v){const a=A[0];if(!a.inMano)return false;v.set(0,C.filo[1],0).applyMatrix4(a.o.matrixWorld);return true;},
  applica(dt,ex={}){corpo(st.dtv!==undefined?Math.max(st.dtv,0):dt,dt,ex);}};
 const pronti_ok=n=>nomi.includes(n);
 function fine(){st.fase='pronta';st.m=null;st.coda=null;cambia('pronta',st.vuoi?11:9);}
 /* ---------- da una posa all'altra: lo scarto si spegne come una molla smorzata ---------- */
 const tq={},dq={},pq={},ec={},vc={};for(const n of NODI){tq[n]=Q();dq[n]=Q();pq[n]=Q();ec[n]=V();vc[n]=V();}
 const posB=V(),dB=V(),pB=V(),eB=V(),vB=V(),offT={S:V(),D:V()},offD={S:V(),D:V()},eO={S:V(),D:V()};let fonte='mv',prossima=null,om=14,vivo=false,kIn=0;
 function cambia(n,rapido){prossima={n,rapido};}
 const logq=(q,o)=>{const s=q.w<0?-1:1,l=Math.hypot(q.x,q.y,q.z);if(l<1e-7)return o.set(0,0,0);const a=2*Math.atan2(l,Math.abs(q.w))*s/l;return o.set(q.x*a,q.y*a,q.z*a);},expq=(v,o)=>{const a=v.length();if(a<1e-7)return o.set(0,0,0,1);const s=Math.sin(a/2)/a;return o.set(v.x*s,v.y*s,v.z*s,Math.cos(a/2));};
 const spegni=(e,v,w,dt)=>{const k=Math.exp(-w*dt);v1.copy(v).addScaledVector(e,w);v2.copy(e).addScaledVector(v1,dt).multiplyScalar(k);v.addScaledVector(v1,-w*dt).multiplyScalar(k);e.copy(v2);};
 /* ---------- piedi piantati nel mondo ---------- */
 const PI_={S:{},D:{}};let W=null,Bs=0;const pz={S:{x:0,y:HA,z:0,q:Q(),App:true},D:{x:0,y:HA,z:0,q:Q(),App:true}},ultimi={S:{p:V(),q:Q(),y:0,t:0},D:{p:V(),q:Q(),y:0,t:0}};
 const terra=(x,z)=>{const h=W&&W.terra?W.terra(x,z):null;if(h===null||h===undefined)return 0;const d=h-Bs;/* oltre un gradino e mezzo non ci si appoggia: il piede resta sul bordo */return d<-.36||d>.25?0:d;};
 function avviaPiedi(m){for(const l of['S','D']){const p=PI_[l];p.L=(m.piedi&&m.piedi[l])||[];p.i=0;p.su=false;p.nuovo=true;}}
 const angolo=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a;};
 /* un piede: pianta (x,z) nel mondo, a = verso, t = quanto è alzato il tallone. Ne ricava la caviglia nello spazio del corpo */
 function caviglia(l,m,s,t,dr){const p=PI_[l],sa=Math.sin(W.a),ca=Math.cos(W.a),rx=W.x+sa*dr[1]+ca*dr[0],rz=W.z+ca*dr[1]-sa*dr[0];
  if(p.nuovo){/* si parte da dove il piede sta davvero */const u=ultimi[l];p.nuovo=false;p.x=W.x+sa*u.p.z+ca*u.p.x;p.z=W.z+ca*u.p.z-sa*u.p.x;p.a=W.a+u.y;p.t=u.t;p.y=Math.max(0,u.p.y-HA-Math.sin(Math.max(0,u.t))*.11);p.vola=p.y>.03;p.y0=p.y;}
  const E=p.L[p.i],op=pz[l];let presto=false;if(E&&!p.su&&t<E[0]&&t>E[0]-.20&&!e_(m,p,t)){/* la gamba non arriva piu': il passo parte prima, invece di tirare giu' il bacino */v1.copy(LG[l].a).applyQuaternion(s.qb).add(s.pb);const ex_=p.x-rx,ez_=p.z-rz,X_=ex_*ca-ez_*sa,Z_=ex_*sa+ez_*ca;presto=Math.hypot(X_-v1.x,Z_-v1.z,HA+.05-v1.y)>LG[l].L*1.0;}if(E&&!p.su&&(t>=E[0]||presto)){p.su=true;p.e0=Math.min(t,E[0]);p.x0=p.x;p.z0=p.z;p.a0=p.a;p.t0=p.t+(op.App?p.tr||0:0);p.tr=0;p.h0=p.y;}
  let y=p.y||0,xc,zc,ya,ta=p.t,vo=0;const f=m.volo?m.volo[l]:null;
  if(p.su){const e=p.L[p.i],w=lim((t-p.e0)/Math.max(.02,e[1]-p.e0),0,1),re=[0,0];if(m.c.r){m.c.r(e[1],r2);re[0]=(r2[0]-r1[0])*st.kr;re[1]=(r2[1]-r1[1])*st.kr;}const lx=e[2]+re[0],lz=e[3]+re[1],X1=rx+sa*lz+ca*lx,Z1=rz+ca*lz-sa*lx,A1=W.a+e[4]*g2r,k=w*w*(3-2*w),kk=mix(w,k,.7);
   p.x=mix(p.x0,X1,kk);p.z=mix(p.z0,Z1,kk);p.a=p.a0+angolo(A1-p.a0)*k;const h=e[5]===undefined?.07:e[5];y=mix(p.h0,0,k)+h*Math.sin(Math.PI*Math.pow(w,.85));const sp=(e[6]||0)*g2r;ta=mix(p.t0,sp,k)+(h>.02?.45*Math.sin(Math.PI*Math.min(1,w*1.3)):0)*(1-k*.6);if(e[7]&&f)vo=Math.min(dolce(e[0],e[0]+.10,t),1-dolce(e[1]-.13,e[1],t));
   if(w>=1){p.su=false;p.x=X1;p.z=Z1;p.a=A1;p.t=ta=sp;p.y=y=0;p.i++;}}
  else if(y>.0005){p.y=y=y*Math.exp(-(st.dtv||0)*16);}
  if(m.sempre&&f)vo=dolce(0,.11,st.volo);
  const o=pz[l];{const hx=p.x-rx-(sa*s.pb.z+ca*s.pb.x),hz=p.z-rz-(ca*s.pb.z-sa*s.pb.x),hd=Math.hypot(hx,hz),mx=LG[l].L*(p.su?1.02:.96);if(hd>mx){const k=1-mx/hd;p.x-=hx*k;p.z-=hz*k;if(p.su){p.x0-=hx*k;p.z0-=hz*k;}}}const dx=p.x-rx,dz=p.z-rz;xc=dx*ca-dz*sa;zc=dx*sa+dz*ca;ya=p.a-W.a;if(e_(m,p,t)){/* giravolta: i piedi girano col corpo */const G=(s.G-(p.G0||0))*g2r,c=Math.cos(G),n=Math.sin(G),xx=xc*c+zc*n;zc=zc*c-xc*n;xc=xx;ya+=G;y+=(m.gira[2]===undefined?.05:m.gira[2])*Math.sin(Math.PI*lim((t-m.gira[0])/(m.gira[1]-m.gira[0]),0,1));}
  o.xs=xc;o.zs=zc;o.ya=ya;o.ta=ta;o.y0=y+(p.su||y>.002?terraM(p):terra(p.x,p.z));o.App=!p.su&&y<.01;o.vo=vo;
  if(vo>0){f(t,x4);const b=m.telaio==='corpo'?s.qb:q4.setFromAxisAngle(su,s.G*g2r);v1.set(x4[0],x4[1],x4[2]).applyQuaternion(b).add(s.pb);o.vx=v1.x;o.vy=v1.y;o.vz=v1.z;o.vq=(o.vq||Q()).copy(b).multiply(q1.setFromAxisAngle(X,x4[3]*g2r));}
  tallone(o,ta);return o;}
 const terraM=p=>terra(p.x,p.z),e_=(m,p,t)=>m.gira&&t>=m.gira[0]&&t<=m.gira[1],r1=[0,0],r2=[0,0],r3=[0,0],x4=[0,0,0,0];
 /* il tallone si alza ruotando sulla punta */
 function tallone(o,ta){const c=Math.cos(o.ya),n=Math.sin(o.ya);o.q.setFromAxisAngle(su,o.ya).multiply(q1.setFromAxisAngle(X,ta));v1.set(0,HA,-.125).applyQuaternion(o.q);o.x=o.xs+n*.125+v1.x;o.z=o.zs+c*.125+v1.z;o.y=o.y0+v1.y;if(o.vo>0){o.x=mix(o.x,o.vx,o.vo);o.y=mix(o.y,o.vy,o.vo);o.z=mix(o.z,o.vz,o.vo);o.q.slerp(o.vq,o.vo);}}
 /* ---------- la posa di questo istante ---------- */
 const s=MO.nuovo(),sg=MO.nuovo(),sa_=MO.nuovo(),sb_=MO.nuovo(),B1={S:MO.arto(),D:MO.arto()},qh=Q(),qc=Q(),rel={S:Q(),D:Q()},E=V();
 const locali=()=>{tq.bacino.copy(s.qb);tq.vita.copy(s.qb).invert().multiply(s.qv);tq.petto.copy(s.qv).invert().multiply(s.qp);
  /* il collo non si svita: la testa gira al massimo di 75 gradi rispetto al petto */q1.copy(s.qp).invert().multiply(s.qt);if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);const a=2*Math.acos(lim(q1.w,-1,1)),m=1.30;if(a>m)q1.copy(q2.identity()).slerp(q3.copy(s.qp).invert().multiply(s.qt),m/a);qh.copy(s.qp).multiply(q1);qc.copy(s.qp).slerp(qh,.45);tq.collo.copy(s.qp).invert().multiply(qc);tq.testa.copy(qc).invert().multiply(qh);};
 const braccia=(l,o)=>{tq['spalla'+l].copy(s.qp).invert().multiply(o.q1);tq['gomito'+l].copy(o.q1).invert().multiply(o.q2);tq['polso'+l].copy(o.q2).invert().multiply(o.h);offT[l].copy(o.off);};
 const quale=(A_,filo,a,o)=>{const y=v1.copy(A_).multiplyScalar(C.verso),x=v2.copy(filo),z=v3.crossVectors(x,y);o.setFromRotationMatrix(m1.makeBasis(x,y,z));if(C.doppie&&a.v<0)o.multiply(giraY);return o;};
 /* dove corre il filo: lungo il movimento della punta */
 /* la mano che accompagna (non quella che porta l'arma) non cambia mai presa in un istante solo: ci mette tre o quattro fotogrammi */
 const LQ={t:-9};function frenaBraccio(l,dt){const vivo_=st.re-LQ.t<.09;LQ.t=st.re;for(const n of['spalla','gomito','polso']){const k=n+l,q=O[k].quaternion,p=LQ[k];if(p&&vivo_){const an=p.angleTo(q),mx=(34+420*dolce(.82,1,s.w))*dt+.010;/* a presa chiusa segue l'arma; aprendo e chiudendo no */if(an>mx){q4.copy(p).slerp(q,mx/an);q.copy(q4);}}(LQ[k]=LQ[k]||Q()).copy(q);}O['spalla'+l].updateWorldMatrix(false,true);}
 function corsa(m,t,l,o){const d=.007;MO.stato(m,Math.max(0,t-d),sa_,arma);MO.stato(m,t+d,sb_,arma);const S2=l==='S'&&C.doppie,L=(C.doppie?.45:Math.abs(C.filo[1]-C.des))*arma.L;v1.copy(S2?sb_.PS:sb_.PW).addScaledVector(S2?sb_.C:sb_.A,L);v2.copy(S2?sa_.PS:sa_.PW).addScaledVector(S2?sa_.C:sa_.A,L);v1.sub(v2).multiplyScalar(1/(2*d));const v=v1.length(),a=S2?s.C:s.A;o.copy(v1).addScaledVector(a,-v1.dot(a));if(o.lengthSq()<1e-6)return 0;o.normalize();return dolce(3.5,10,v);}
 function corpo(dt,dr_,ex){
  W=ex.mondo||{x:0,z:0,a:0};Bs=ex.base||0;const Z=mv.Z,inPosa=ex.posa&&ex.posa.w>0&&!ex.posa.sciolto,aria=!!ex.aria,sc=ex.schiva;
  /* che cosa comanda il corpo adesso */
  const lib=st.fase===null?nudo:S_,armi=st.fase!==null;let m=null,t=0,nome='mv',pieno=false;
  st.at=Math.max(0,(st.at||0)-dr_);if(aria)st.volo=(st.volo||0)+dr_;else if(st.volo){if(st.volo>.25&&st.v<1.2)st.at=ATTERRA.T;st.volo=0;}
  if(inPosa){nome='posa';}
  else if(sc){m=lib.capriola;t=sc.u*m.T;nome='capriola';pieno=true;}
  else if(aria&&(st.volo>.03)){m=lib.salto;/* il tempo del salto lo dà la velocità: 0 stacco, 1 colmo, 2 ricaduta */const vy=ex.vy||0;st.sv=mix(st.sv===undefined||st.volo<.06?0:st.sv,lim(1-vy/3.4,0,2.4),1-Math.exp(-dr_*30));t=st.sv;nome='salto';pieno=true;}
  else if(st.fase==='colpo'){m=st.m;t=st.t;nome='colpo';pieno=true;}
  else if(st.at>0&&st.v<.6){m=lib.atterra;t=m.T-st.at;nome='atterra';pieno=true;}
  if(nome!==fonte){if(!prossima)prossima={n:nome,rapido:{capriola:26,salto:20,atterra:24,mv:13,colpo:20,posa:14}[nome]||14};if(pieno&&(nome!=='colpo'||fonte==='capriola'||fonte==='salto'||fonte==='atterra')){avviaPiedi(m);}if(fonte==='capriola'||fonte==='salto'||fonte==='colpo'||fonte==='atterra')piediVia=1;fonte=nome;}
  if(nome==='posa'){/* seduti, sdraiati, ai fornelli: comanda solo la posa */for(const n of NODI){ec[n].set(0,0,0);vc[n].set(0,0,0);dq[n].copy(O[n].quaternion);pq[n].copy(dq[n]);}eB.set(0,0,0);vB.set(0,0,0);dB.copy(O.bacino.position);prossima=null;for(const l of['S','D']){const p=O['spalla'+l].position.copy(base['spalla'+l]);if(ex.posa&&ex.posa.spalle)p.y+=ex.posa.spalle[l==='S'?0:1]*ex.posa.w;}salvaPiedi(Z);return;}
  let wS=0,armeOK=armi;st.dr=null;
  if(pieno){MO.stato(m,t,s,arma);if(m.appoggio)appoggia(m,t);locali();
   if(nome==='colpo'&&m.c.r){m.c.r(st.tp||0,r3);m.c.r(t,r1);const d=[(r1[0]-r3[0])*st.kr,(r1[1]-r3[1])*st.kr];st.dr=d;}else{r1[0]=r1[1]=0;}
   const fin=m.c;wS=arma.doppie?0:armi?s.w:0;
   for(const l of['S','D']){const inP=armi&&(l==='D'?s.v>.5:arma.doppie),as=inP?(l==='D'?s.A:s.C):!arma.doppie&&armi&&l==='S'&&s.w>.02?s.A:null;let ew=0;if(as&&nome==='colpo')ew=corsa(m,t,l,E);MO.braccio(l,s,l==='D'?s.PD:s.PS,as&&(inP||s.w>.5)?as:null,ew>.01?E:null,ew,dt||1e-3,B1[l]);braccia(l,B1[l]);}
   for(const l of['S','D'])caviglia(l,m,s,t,st.dr||[0,0]);posB.copy(s.pb);}
  else{/* passo registrato, con l'arma in mano se c'è */for(const n of NODI)tq[n].copy(O[n].quaternion);posB.copy(O.bacino.position);offT.S.set(0,0,0);offT.D.set(0,0,0);for(const l of['S','D']){const o=pz[l],z=Z[l];o.x=z.x;o.y=z.y;o.z=z.z;o.q.copy(z.q);o.App=z.App;o.vo=0;o.ta=-1;}
   s.v=1;s.x[0]=s.x[1]=0;if(armi)porta(dt,ex);}
  /* cambio di posa: si misura lo scarto fra quello che si vedeva e quello che si vuole */
  if(prossima&&vivo){om=prossima.rapido;kIn=1;for(const n of NODI){logq(q1.copy(dq[n]).multiply(q2.copy(tq[n]).invert()),ec[n]);logq(q1.copy(dq[n]).multiply(q2.copy(pq[n]).invert()),vc[n]).multiplyScalar(lim(.55/Math.max(.004,dr_),0,140));if(vc[n].length()>14)vc[n].setLength(14);}
   eB.copy(dB).sub(posB);vB.copy(dB).sub(pB).multiplyScalar(lim(.5/Math.max(.004,dr_),0,120));if(vB.length()>3)vB.setLength(3);for(const l of['S','D'])eO[l].copy(offD[l]).sub(offT[l]);
   if(!pieno)for(const l of['S','D']){const u=ultimi[l],o=pz[l];o.e=(o.e||V()).copy(u.p).sub(v1.set(o.x,o.y,o.z));o.eq=(o.eq||V());logq(q1.copy(u.q).multiply(q2.copy(o.q).invert()),o.eq);o.ev=(o.ev||V()).set(0,0,0);o.ew=(o.ew||V()).set(0,0,0);}else for(const l of['S','D'])pz[l].e=null;}
  prossima=null;kIn*=Math.exp(-om*.8*dr_);
  for(const n of NODI){if(ec[n].lengthSq()>1e-9||vc[n].lengthSq()>1e-7)spegni(ec[n],vc[n],om,dr_);else{ec[n].set(0,0,0);vc[n].set(0,0,0);}pq[n].copy(dq[n]);dq[n].copy(expq(ec[n],q1)).multiply(tq[n]);O[n].quaternion.copy(dq[n]);}
  spegni(eB,vB,om,dr_);pB.copy(dB);dB.copy(posB).add(eB);for(const l of['S','D']){eO[l].multiplyScalar(Math.exp(-om*dr_));offD[l].copy(offT[l]).add(eO[l]);O['spalla'+l].position.copy(base['spalla'+l]).add(offD[l]);const o=pz[l];if(o.e&&!pieno){spegni(o.e,o.ev,Math.max(om,12),dr_);spegni(o.eq,o.ew,Math.max(om,12),dr_);o.x+=o.e.x;o.y=Math.max(HA*.9,o.y+o.e.y);o.z+=o.e.z;o.q.premultiply(expq(o.eq,q1));}}
  O.bacino.position.copy(dB);gambe(pieno);dB.copy(O.bacino.position);vivo=true;
  salvaPiedi(pz);if(pieno||piediVia){piediVia=pieno?1:0;/* quando riprende il passo, i piedi ripartono da dove sono */sincronizza();}
  /* armi e pugni */
  if(armi)impugna(dt,m,t,wS,ex);else{for(const a of A)if(!a.o.matrixAutoUpdate){a.o.matrixAutoUpdate=true;a.o.updateMatrix();}const p=fonte==='capriola'?.6:0;st.pu=(st.pu||0)+(p-(st.pu||0))*Math.min(1,dr_*14);pugna('S',st.pu);pugna('D',st.pu);if(veli[0].coda.length||veli[1].coda.length)velo(dr_,null,0);}}
 let piediVia=0;
 function salvaPiedi(z){for(const l of['S','D']){const u=ultimi[l],o=z[l];u.p.set(o.x,o.y,o.z);u.q.copy(o.q);v1.set(0,0,1).applyQuaternion(o.q);const h=Math.hypot(v1.x,v1.z);v2.set(1,0,0).applyQuaternion(o.q);u.y=Math.atan2(-v2.z,v2.x);u.t=Math.atan2(-v1.y,h);
   if(o.ta!==undefined&&o.ta>=0&&!(o.vo>0)){u.p.x=o.xs;u.p.z=o.zs;u.p.y=o.y0+HA;u.t=o.ta;u.pianta=true;}else{/* dalla caviglia alla pianta */v1.set(0,HA,-.125).applyQuaternion(o.q);const c=Math.cos(u.y),n=Math.sin(u.y);u.p.x=o.x-v1.x-n*.125;u.p.z=o.z-v1.z-c*.125;u.p.y=Math.max(HA,o.y-v1.y+HA);}
   u.p0=(u.p0||V());}for(const l of['S','D']){const u=ultimi[l],o=z[l];u.cav=(u.cav||V()).set(o.x,o.y,o.z);}}
 function sincronizza(){const F_=mv.F;if(!W||!F_)return;const sa=Math.sin(W.a),ca=Math.cos(W.a),d=st.dr||[0,0];for(const l of['S','D']){const p=F_[l].p,u=ultimi[l];if(!p)continue;const rx=W.x+sa*d[1]+ca*d[0],rz=W.z+ca*d[1]-sa*d[0];p.x=rx+sa*u.p.z+ca*u.p.x;p.z=rz+ca*u.p.z-sa*u.p.x;p.a=W.a+u.y;p.y=Bs+Math.max(0,u.p.y-HA);p.su=false;p.t=1;p.ok=false;p.pt=u.t;}}
 /* ---------- gambe: dal bacino al piede; se il piede è lontano si alza prima il tallone, poi scende il bacino ---------- */
 const LG={};for(const l of['S','D']){const a=J['anca'+l],q=J['ginocchio'+l],p=J['piede'+l];LG[l]={L1:a.distanceTo(q),L2:q.distanceTo(p),c:MO.base3(V().copy(q).sub(a),V(0,0,1),Q()).invert(),s:MO.base3(V().copy(p).sub(q),V(0,0,1),Q()).invert(),a:V().copy(a).sub(J.bacino)};LG[l].L=LG[l].L1+LG[l].L2;}
 const mA=new THREE.Matrix4(),baseA=(k,ax,o)=>{const y=V().copy(k).normalize().negate(),z=V().crossVectors(ax,y);return o.setFromRotationMatrix(mA.makeBasis(ax,y,z));};
 function gambe(pieno){const bp=O.bacino,y_=bp.position.y;let resta=.24;for(let i=0;i<2;i++){let giu=0;for(const l of['S','D']){const o=pz[l],r=LG[l];if(!o.App&&pieno)continue;v1.copy(r.a).applyQuaternion(bp.quaternion).add(bp.position);const mx=r.L*.992;let d=Math.hypot(o.x-v1.x,o.y-v1.y,o.z-v1.z);
     if(i===0&&pieno&&o.ta!==undefined&&o.ta>=0&&!(o.vo>0)){/* il tallone si alza solo se serve davvero (piede dietro), e mai di colpo */const p=PI_[l],t0=o.ta;let e=0;if(o.App&&d>mx){let dd=d;for(let j=0;j<16&&dd>mx&&t0+e<1.15;j++){const q=v2.copy(v1);tallone(o,t0+e+.05);v1.copy(q);const n=Math.hypot(o.x-v1.x,o.y-v1.y,o.z-v1.z);if(n>dd-.0012)break;dd=n;e+=.05;}}
      p.tr=o.App?(p.tr||0)+(e-(p.tr||0))*(1-Math.exp(-(st.dtv||0)*34)):0;{const q=v2.copy(v1);o.ta=t0+p.tr;tallone(o,o.ta);v1.copy(q);}d=Math.hypot(o.x-v1.x,o.y-v1.y,o.z-v1.z);}
     if(d>mx){const h=Math.hypot(o.x-v1.x,o.z-v1.z),c=Math.sqrt(Math.max(.02,mx*mx-h*h));giu=Math.max(giu,(v1.y-o.y)-c);}}
    giu=Math.min(giu,resta);if(giu>.0005){bp.position.y-=giu;resta-=giu;}else break;}
  /* scende in fretta e risale piano: mai uno scalino */{const v=y_-bp.position.y,d=st.dtv||0;st.giu=(st.giu||0)+(v-(st.giu||0))*(1-Math.exp(-d*(v>(st.giu||0)?38:15)));bp.position.y=y_-st.giu;}
  for(const l of['S','D']){const e=l==='S'?1:-1,o=pz[l],r=LG[l],an=v1.copy(r.a).applyQuaternion(bp.quaternion).add(bp.position),d=v2.set(o.x,o.y,o.z).sub(an);let D=d.length();const mx=r.L*.9985;if(D>mx){d.multiplyScalar(mx/D);D=mx;}else if(D<.16){d.multiplyScalar(.16/(D||1));D=.16;}const dn=d.clone().multiplyScalar(1/D);
   /* il ginocchio guarda fra il bacino e la punta del piede */const f=v3.set(1,0,0).applyQuaternion(o.q);f.set(-f.z,f.y*.0,f.x);if(o.vo>.5)f.set(0,0,1).applyQuaternion(o.q);f.normalize().multiplyScalar(.5);v4.set(0,0,1).applyQuaternion(bp.quaternion);f.add(v4.multiplyScalar(.5));v4.set(e,0,0).applyQuaternion(bp.quaternion);f.addScaledVector(v4,o.vo>.5?.16:.10);f.addScaledVector(dn,-f.dot(dn));if(f.lengthSq()<1e-4)f.set(0,0,1);f.normalize();
   const ca=lim((r.L1*r.L1+D*D-r.L2*r.L2)/(2*r.L1*D),-1,1),sa=Math.sqrt(1-ca*ca),k1=dn.clone().multiplyScalar(ca).addScaledVector(f,sa),k2=dn.clone().multiplyScalar(D).addScaledVector(k1,-r.L1).normalize();
   /* un solo asse del ginocchio per coscia e stinco: anche a gamba molto piegata non si gira su se stessa */const ax_=V().crossVectors(f,dn).normalize();baseA(k1,ax_,q1).multiply(r.c);baseA(k2,ax_,q2).multiply(r.s);q3.copy(bp.quaternion).invert();O['anca'+l].quaternion.copy(q3).multiply(q1);O['ginocchio'+l].quaternion.copy(q1).invert().multiply(q2);
   /* la caviglia ha un limite: oltre, il piede segue la gamba */q4.copy(q2).invert().multiply(o.q);if(q4.w<0)q4.set(-q4.x,-q4.y,-q4.z,-q4.w);const an_=2*Math.acos(lim(q4.w,-1,1));if(an_>1.15)q4.copy(q3.identity()).slerp(q2.clone().invert().multiply(o.q),1.15/an_);O['piede'+l].quaternion.copy(q4);
   v3.set(0,0,1).applyQuaternion(o.q);const gi=Math.asin(lim(-v3.y,-1,1));if(pieno)O['punta'+l].rotation.set(-(o.App?lim(gi*.95,0,1.0):lim(gi,0,1)*.25),0,0);}}
 /* capriola: il punto più basso del corpo tocca terra */
 const PT=[['testa',0,.10,.01,.125],['petto',0,.20,-.07,.075],['petto',.17,.16,-.03,.07],['petto',-.17,.16,-.03,.07],['petto',0,.02,-.09,.065],['bacino',0,.02,-.09,.075],['bacino',0,-.10,-.05,.09]];
 function appoggia(m,t){const a=m.appoggio,w=dolce(a[0],a[1],t)*(1-dolce(a[2],a[3],t));if(w<=0)return;let mn=9;for(const[o,x,y,z,r]of PT){v1.set(x,y,z);if(o==='bacino')v1.applyQuaternion(s.qb).add(s.pb);else if(o==='petto')v1.applyQuaternion(s.qp).add(s.pp);else v1.applyQuaternion(s.qt).add(v2.set(0,.375,.013).applyQuaternion(s.qp).add(s.pp));mn=Math.min(mn,v1.y-r);}const d=-mn*w;s.pb.y+=d;s.pp.y+=d;s.cen.y+=d;s.PD.y+=d;s.PS.y+=d;}
 /* ---------- arma in mano mentre si cammina, si corre o si sta fermi in guardia ---------- */
 const eu=new THREE.Euler(0,0,0,'YXZ'),a3=[0,0,0],P1=V(),P2=V(),D1=V(),D2=V();
 const dirv=(a,o)=>o.set(Math.sin(a[0]*g2r)*Math.cos(a[1]*g2r),Math.sin(a[1]*g2r),Math.cos(a[0]*g2r)*Math.cos(a[1]*g2r));
 function porta(dt,ex){const G=S_.guardia,Zp=S_.Z.porta,ms=mv.S,f=st.fase,a=lim(ms.a,0,1),corre=lim((ms.v-2.2)/2,0,1),scatta=lim((ms.v-5)/2.4,0,1),u=ms.u*2*Math.PI,ov=f==='estrai'||f==='riponi'?st.m:null;
  /* quanto comanda la guardia: tutta da fermi, niente camminando */const wg=(1-a)*(f==='pronta'?1:f==='estrai'?dolce(.45,1,st.t/st.m.T):1-dolce(.15,.7,st.t/st.m.T));
  MO.stato(G,0,sg,arma);/* respiro */const re=Math.sin(st.re*1.7),re2=Math.sin(st.re*.85+.6);
  s.qb.copy(tq.bacino);s.pb.copy(posB);s.qv.copy(s.qb).multiply(tq.vita);s.qp.copy(s.qv).multiply(tq.petto);s.qt.copy(s.qp).multiply(tq.collo).multiply(tq.testa);
  if(wg>0){s.qb.slerp(sg.qb,wg);s.pb.lerp(v1.set(sg.pb.x+.006*re2,sg.pb.y-.006-.006*re,sg.pb.z),wg);s.qp.slerp(q1.copy(sg.qp).multiply(q2.setFromAxisAngle(X,-.022*re)),wg);s.qt.slerp(q1.copy(sg.qt).premultiply(q2.setFromAxisAngle(su,.05*Math.sin(st.re*.41))),wg);}
  if(ov){/* estrarre e riporre: si aggiunge al busto che cammina */for(const[n,o]of[['P',s.qp],['T',s.qt]]){if(!ov.c[n])continue;ov.c[n](st.t,a3);o.premultiply(q1.setFromAxisAngle(su,a3[0]*g2r)).multiply(q2.setFromAxisAngle(X,a3[1]*g2r)).multiply(q3.setFromAxisAngle(v1.set(0,0,1),a3[2]*g2r));}}
  MO.schiena(s);eu.setFromQuaternion(s.qp,'YXZ');s.qy.setFromAxisAngle(su,eu.y);posB.copy(s.pb);locali();
  /* mani: fra il portamento di corsa e la guardia */
  const os=Math.sin(u),oc=Math.cos(u),sw=(b,o,k)=>{P1.set(b[0],b[1],b[2]);if(o)P1.add(v1.set(o[0]*os,o[1]*Math.abs(oc)+(o[3]||0)*os,o[2]*os).multiplyScalar(k));return P1;};
  const am=a*mix(.45,1,corre)*mix(1,1.25,scatta),cp=scatta>0&&Zp.scatto?scatta:0;
  const PO=(chi,di,v,o)=>{const b=Zp[chi];sw(b,Zp.osc&&Zp.osc[chi],am);if(cp){P1.lerp(v2.set(...Zp.scatto[chi]),cp);}v3.set(G_(chi)[0],G_(chi)[1]+(chi==='d'?.004:.005)*re,G_(chi)[2]);P1.lerp(v3,1-a);v.copy(P1);dirv(Zp[di],D1);if(Zp.osc&&Zp.osc[di])dirv([Zp[di][0]+Zp.osc[di][0]*os*am,Zp[di][1]+Zp.osc[di][1]*os*am],D1);if(cp&&Zp.scatto[di])D1.lerp(dirv(Zp.scatto[di],D2),cp).normalize();D1.lerp(dirv(G_(di),D2),1-a).normalize();o.copy(D1);},G_=n=>S_.Z.guardia[n];
  PO('d','a',s.PD,s.A);const lib=!arma.doppie&&(S_.Z.guardia.w||0)<.5;s.w=arma.doppie?0:mix(Zp.w===undefined?S_.Z.guardia.w||0:Zp.w,S_.Z.guardia.w||0,1-a);s.h=C.des;s.j=C.sin||0;if(arma.doppie)PO('s','c',s.PS,s.C);else s.PS.set(...G_('s'));if(G.c.h){s.h=S_.Z.guardia.h;s.j=S_.Z.guardia.j||s.j;}
  let w1=1,wl=arma.doppie?1:lib?1-a:1;st.presa=1;
  if(ov){const c=ov.c,k=f==='estrai'?1-dolce(ov.lascia||.8,ov.T,st.t):dolce(0,ov.prende||.2,st.t);/* k: quanto comanda il gesto */
   if(c.d){c.d(st.t,a3);s.PD.lerp(v1.set(a3[0],a3[1],a3[2]),k);}if(c.a){c.a(st.t,a3);s.A.lerp(v1.set(a3[0],a3[1],a3[2]),k).normalize();}if(c.s&&(arma.doppie||c.w)){c.s(st.t,a3);s.PS.lerp(v1.set(a3[0],a3[1],a3[2]),k);wl=Math.max(wl,k*(c.w||arma.doppie?1:0));}if(c.c&&arma.doppie){c.c(st.t,a3);s.C.lerp(v1.set(a3[0],a3[1],a3[2]),k).normalize();}if(c.w){c.w(st.t,a3);s.w=mix(s.w,a3[0],k);}
   if(c.x)c.x(st.t,s.x);}
  /* dal petto allo spazio del corpo */const wd=(ov?0:0);s.PD.applyQuaternion(s.qy).add(s.cen);s.PS.applyQuaternion(s.qy).add(s.cen);
  /* da fermi in guardia la direzione dell'arma è quella del mondo; camminando ondeggia col petto */const yy=eu.y*.35*a;if(Math.abs(yy)>.001){s.A.applyQuaternion(q1.setFromAxisAngle(su,yy));if(arma.doppie)s.C.applyQuaternion(q1);}
  /* prima di averla presa e dopo averla lasciata la mano va dove sta l'arma */
  if(ov){const tk=f==='estrai'?ov.presa:ov.posa,vicino=f==='estrai'?1-dolce(tk*.92,tk*1.45,st.t):dolce(tk*.52,tk*.99,st.t),torna=f==='estrai'?dolce(0,tk*.8,st.t):1-dolce(tk*1.12,ov.T*.94,st.t);
   for(const a_ of A){const l=a_.mano;if(!l)continue;aRiposo(a_);const P=l==='D'?s.PD:s.PS,D=l==='D'?s.A:s.C;if(vicino>0){v1.set(0,C.des*arma.L,0).applyQuaternion(a_.hq).add(a_.hp);P.lerp(v1,vicino);D.lerp(v2.set(0,C.verso,0).applyQuaternion(a_.hq),vicino).normalize();}
    if((f==='estrai'&&st.t>=tk)!==(f==='riponi'&&st.t<tk)&&!a_.inMano&&f==='estrai')prendi(a_);if(f==='riponi'&&st.t>=tk&&a_.inMano)lascia(a_);}
   w1=torna;if(f==='riponi'&&!lib&&!arma.doppie)wl=Math.min(wl,1-dolce(0,.18,st.t));if(f==='estrai'&&!lib&&!arma.doppie)wl=Math.min(wl,dolce(ov.lascia*.8,ov.T,st.t));if(arma.doppie)wl=w1;}
  MO.arriva(s,arma);
  const usa=(l,w,as)=>{if(w<=.001)return;{const o=B1[l];if(st.re-(o.re_===undefined?-9:o.re_)>.12)o.mem={fi:null};o.re_=st.re;}MO.braccio(l,s,l==='D'?s.PD:s.PS,as,null,0,dt||1e-3,B1[l]);for(const n of['spalla','gomito','polso'])q_[n+l]=(q_[n+l]||Q()).copy(tq[n+l]);const o=v4.copy(offT[l]);braccia(l,B1[l]);if(w<1){for(const n of['spalla','gomito','polso'])tq[n+l].copy(q_[n+l].slerp(tq[n+l],w));offT[l].lerpVectors(o,offT[l].clone(),w);}};
  usa('D',w1,s.A);usa('S',wl,arma.doppie?s.C:s.w>.5?s.A:null);st.wl=wl;st.w1=w1;}
 const q_={};
 /* ---------- l'arma ---------- */
 function aRiposo(a){a.o.parent.updateWorldMatrix(true,false);const au=a.o.matrixAutoUpdate;m3.compose(a.o.position,a.o.quaternion,a.o.scale);m2.multiplyMatrices(a.o.parent.matrixWorld,m3);m1.copy(g.matrixWorld).invert().multiply(m2);m1.decompose(a.hp,a.hq,a.hs);}
 const pr={p:V(),q:Q()};
 function dallaMano(a,h){/* dove starebbe l'arma nel pugno di adesso */F.presa(a.mano,pr);a.tq.copy(pr.q).multiply(rel[a.mano]);a.tp.copy(pr.p).sub(v3.set(0,h*arma.L,0).applyQuaternion(a.tq));}
 function prendi(a){a.inMano=true;a.nuova=true;}function lascia(a){a.inMano=false;a.nuova=true;}
 function impugna(dt,m,t,wS,ex){const f=st.fase;g.updateWorldMatrix(true,false);O.bacino.updateWorldMatrix(false,true);if(f==='pronta'||f==='colpo'||fonte==='capriola'||fonte==='salto')for(const a of A)if(!a.inMano&&f!=='estrai'&&f!=='riponi')prendi(a);
  const w1=st.fase==='estrai'||st.fase==='riponi'?st.w1:1;
  if(!C.doppie){const m_=s.v<.99&&s.w>.9?'S':'D';if(A[0].mano!==m_){A[0].mano=m_;A[0].nuova=true;A[0].h=m_==='S'?s.j:s.h;}}
  for(const a of A){const l=a.mano||'D',o=B1[l];
   /* l'arma rispetto al pugno: asse lungo il manico, filo dalla parte delle nocche */
   quale(l==='D'||!C.doppie?s.A:s.C,o.filo,a,q4);q4.premultiply(q1.copy(o.fr).invert());if(!a.r0||a.nuova){rel[l].copy(q4);a.r0=1;}else rel[l].slerp(q4,f==='colpo'?1:1-Math.exp(-dt*30));
   const h=C.doppie?C.des:l==='S'?s.j||C.sin:s.h||C.des;a.h+=(h-a.h)*(1-Math.exp(-dt*40));
   const pp=v4.copy(a.p),qq=q3.copy(a.q);if(a.inMano){dallaMano(a,a.h);a.x=s.x[l==='D'?0:1]*(st.kx===undefined?1:st.kx);if(a.x>.001)a.tp.addScaledVector(v3.set(0,C.verso,0).applyQuaternion(a.tq),a.x);}else{a.x=0;aRiposo(a);a.tp.copy(a.hp);a.tq.copy(a.hq);}aRiposo(a);
   if(a.nuova){/* appena presa o lasciata: dallo stesso punto, senza saltare */a.nuova=false;if(a.vista){a.ep.copy(pp).sub(a.tp);logq(q1.copy(qq).multiply(q2.copy(a.tq).invert()),a.eq);}else{a.ep.copy(a.hp).sub(a.tp);logq(q1.copy(a.hq).multiply(q2.copy(a.tq).invert()),a.eq);}}
   const kk=Math.exp(-dt*15);a.ep.multiplyScalar(kk);a.eq.multiplyScalar(kk);a.p.copy(a.tp).add(a.ep);a.q.copy(expq(a.eq,q1)).multiply(a.tq);a.vista=true;
   m1.compose(a.p,a.q,a.hs);a.o.parent.updateWorldMatrix(true,false);m2.copy(a.o.parent.matrixWorld).invert().multiply(g.matrixWorld);a.o.matrix.multiplyMatrices(m2,m1);a.o.matrixAutoUpdate=false;a.o.matrixWorldNeedsUpdate=true;a.o.updateWorldMatrix(false,true);}
  if(C.doppie)for(const a of A)anelli(a,dt);
  /* la sinistra resta sull'arma anche mentre le pose si mescolano */
  const pugS=C.doppie?1:Math.max(s.w,fonte==='capriola'?.7:0),w2=(C.doppie?0:lim(s.w,0,1))*(f==='colpo'||f==='pronta'?1:st.wl||0);
  if(w2>.02&&A[0].inMano&&A[0].mano==='D'){const a=A[0];braccioV('S',{p:v1.set(0,(s.j||C.sin)*arma.L,0).applyQuaternion(a.q).add(a.p).clone(),asse:V(0,C.verso,0).applyQuaternion(a.q),suv:(()=>{F.presa('S',pr);return V(0,1,0).applyQuaternion(pr.q);})(),pugno:1},w2*(1-kIn*.85));}if(!C.doppie)frenaBraccio('S',dt);
  const uD=f==='estrai'||f==='riponi'?(A[0].inMano?1:lim(w1*1.2,0,.55)):s.u[1],uS=C.doppie?(f==='estrai'||f==='riponi'?uD:1):Math.max(pugS,f==='colpo'?s.u[0]:.55);st.pd=(st.pd||0)+(uD-(st.pd||0))*Math.min(1,dt*22);st.ps=(st.ps||0)+(uS-(st.ps||0))*Math.min(1,dt*14);pugna('D',st.pd);pugna('S',st.ps);
  velo(dt,f==='colpo'&&fonte==='colpo'?m:null,t);}
 const pugna=(l,x)=>{if(pugni.dita){pugni.dita.vuoi(l,x);return;}const i=l==='S'?0:1;for(const o of pugni)if(o.morphTargetInfluences.length>1)o.morphTargetInfluences[i]=x;else if(l==='D')o.morphTargetInfluences[0]=x;};
 /* ---------- una mano portata dove serve (azioni, pistole, arco): p nel corpo, asse = verso il pollice, su = verso l'avambraccio ---------- */
 F.mano=(l,p,asse,suv,w,pugno=1)=>braccioV(l,{p,asse,suv,pugno},w);
 F.presa=(l,o)=>{const r=RV[l],po=O['polso'+l],kk=po.scale.x*O['spalla'+l].scale.x;po.updateWorldMatrix(true,false);const H=po.getWorldQuaternion(q3).premultiply(g.getWorldQuaternion(q4).invert());o.p.copy(r.presa).multiplyScalar(kk).applyQuaternion(H).add(g.worldToLocal(v1.setFromMatrixPosition(po.matrixWorld)));o.q.copy(H).multiply(q4.copy(r.mano).invert());return o;};
 F.pugno=x=>{if(st.fase===null){st.pu=x;pugna('S',x);pugna('D',x);}};
 const base3=(d,f,o=Q())=>{const y=v3.copy(d).normalize().negate().clone(),x=V().crossVectors(y,f).normalize(),z=V().crossVectors(x,y);return o.setFromRotationMatrix(m3.makeBasis(x,y,z));};
 const RV={};for(const l of['S','D']){const e=l==='S'?1:-1,go=base['gomito'+l],po=base['polso'+l],gy=V(-.10,1,-.16).normalize(),gz=V(-.18,0,1);gz.addScaledVector(gy,-gz.dot(gy)).normalize();const gx=V().crossVectors(gy,gz);for(const a of[gy,gz,gx])a.x*=e;
  RV[l]={s:e,L1:go.length(),L2:po.length(),q1:base3(go,V(0,0,-1)).invert(),q2:base3(po,V(0,0,-1)).invert(),ap:PE.presa?1.05:.55,presa:gy.clone().multiplyScalar(-(PE.presa?PE.presa[0]:.086)).addScaledVector(gx,-(PE.presa?PE.presa[1]:.026)),gx:gx.clone(),gz:gz.clone(),mano:Q().setFromRotationMatrix(m1.makeBasis(V().crossVectors(gy,gz),gy,gz)).invert()};}
 /* il braccio come quello vero: la mano arriva al suo posto con un arco che passa fuori dal corpo, il gomito gira attorno alla linea
    spalla-polso per tenere il polso dritto, il polso ha i suoi limiti (piegarsi, estendersi, inclinarsi di lato) e la rotazione della mano
    si divide fra polso e avambraccio */
 const morb=(x,m,k=.22)=>{const a=Math.abs(x);return a<=m?x:Math.sign(x)*(m+(1-Math.exp(-(a-m)*1.6))*k);},perp=(v,n)=>v.addScaledVector(n,-v.dot(n)),attorno=(a,b,n)=>{const c=lim(a.dot(b),-1,1);return Math.acos(c)*(V().crossVectors(a,b).dot(n)<0?-1:1);};
 function braccioV(l,a,w){if(w<=.002)return;const r=RV[l],s=r.s,sp=O['spalla'+l],go=O['gomito'+l],po=O['polso'+l],k1=sp.scale.x,kk=po.scale.x*k1,vivo_=st.re-(r.tf||-9)<.12;
  sp.updateWorldMatrix(false,true);const S=g.worldToLocal(V().setFromMatrixPosition(sp.matrixWorld)),P=a.p.clone(),asse=a.asse.clone(),su_=a.suv.clone();perp(su_,asse).normalize();let H=Q().setFromRotationMatrix(m1.makeBasis(V().crossVectors(su_,asse),su_,asse)).multiply(r.mano);if(vivo_&&r.Hq){const qt=Q().setFromUnitVectors(r.Hx,asse).multiply(r.Hq),an=qt.angleTo(H),mv=40*lim(st.re-r.tf||.016,.004,.05);if(an>mv)H=qt.slerp(H,mv/an);}r.Hq_=H.clone();r.Hx_=asse.clone();
  const Gq=g.getWorldQuaternion(q1).invert().clone(),Pp=O.petto.getWorldQuaternion(Q()).premultiply(Gq),L1=r.L1*k1,L2=r.L2*k1,mx=(L1+L2)*.995,mn=Math.abs(L1-L2)+.10,pr_=kk*(r.ap+(1-r.ap)*a.pugno),ax=v1.copy(base['polso'+l]).normalize().clone();
  /* com'è adesso il braccio, dal movimento registrato */const Ea=g.worldToLocal(V().setFromMatrixPosition(go.matrixWorld)).sub(S),Wa=g.worldToLocal(V().setFromMatrixPosition(po.matrixWorld)).sub(S),Q1a=Pp.clone().multiply(sp.quaternion),Q2a=Q1a.clone().multiply(go.quaternion),Ha=Q2a.clone().multiply(po.quaternion);
  let Q1,Q2,d,n,SW=Q();for(let giro=0;giro<2;giro++){d=V().copy(r.presa).multiplyScalar(pr_).applyQuaternion(H).negate().add(P).sub(S);
   if(w<.999){/* arco: fuori dal corpo, davanti se la mano va davanti, di lato se va dietro */const dt_=d.clone(),l_=dt_.distanceTo(Wa),b=4*w*(1-w)*l_*.20,die=dolce(.02,-.12,dt_.z+S.z);d.copy(Wa).lerp(dt_,w).add(V(s*mix(.45,1,die)*b,0,mix(.95,-.10,die)*b));}
   let D=d.length();if(D>mx){d.multiplyScalar(mx/D);D=mx;}if(D<mn){d.multiplyScalar(mn/D);D=mn;}n=d.clone().multiplyScalar(1/D);
   const f=V(s*.75,-.75,-.35);if(a.gomito)f.copy(a.gomito);else{/* mano dietro la testa: il gomito va in alto e in avanti */const k=dolce(.05,.60,n.y)*dolce(.25,-.30,n.z);f.x-=s*.28*k;f.y+=1.30*k;f.z+=1.10*k;}perp(f,n);
   {/* mano proprio sulla linea del gomito: la direzione è incerta, vale quella di prima */const m=f.length();if(vivo_&&r.f&&m<.50){v3.copy(r.f);perp(v3,n);if(v3.lengthSq()>1e-4)f.addScaledVector(v3.normalize(),(.50-m)*1.2);}}f.normalize();
   if(!a.gomito){/* dove vorrebbe il gomito la mano: dalla parte da cui arriva l'avambraccio */const fs=su_.clone();perp(fs,n);const m=fs.length();if(m>.10){fs.multiplyScalar(1/m);const an=attorno(f,fs,n),k=.60*dolce(.10,.55,m)*(1-dolce(2.2,3.0,Math.abs(an)));f.applyAxisAngle(n,lim(an,-2,2)*k);}}
   if(w<.999){/* dal gomito di adesso a quello voluto */const fa=Ea.clone();perp(fa,n);if(fa.lengthSq()>4e-4){fa.normalize();const an=attorno(fa,f,n);f.copy(fa).applyAxisAngle(n,an*w);}}
   if(vivo_&&r.f){/* il gomito non salta da una parte all'altra */v3.copy(r.f);perp(v3,n);if(v3.lengthSq()>1e-4){v3.normalize();const an=attorno(v3,f,n),mx_=9.5*lim(st.re-r.tf||.016,.004,.05);if(Math.abs(an)>mx_)f.copy(v3).applyAxisAngle(n,Math.sign(an)*mx_);}}
   const ca=lim((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1),sa=Math.sqrt(1-ca*ca),a1=n.clone().multiplyScalar(ca).addScaledVector(f,sa),a2=d.clone().addScaledVector(a1,-L1).normalize();
   Q1=base3(a1,f).multiply(r.q1);Q2=base3(a2,f).multiply(r.q2);
   const rl=q3.copy(Q2).invert().multiply(H),t=rl.x*ax.x+rl.y*ax.y+rl.z*ax.z,an=2*Math.atan2(t,rl.w);let tw=((an+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;/* oltre mezzo giro si resta dalla parte di prima, senza girare il polso di colpo */if(r.tw!==undefined&&vivo_&&Math.abs(tw-r.tw)>Math.PI&&Math.abs(tw)>1.4)tw+=tw<r.tw?2*Math.PI:-2*Math.PI;r.tw_=tw;r.f_=f;/* la rotazione del polso ha una sua velocità massima */const vm=9*lim(st.re-(r.tf||st.re)||.016,.004,.05);let ta=morb(tw,1.75,.35);if(vivo_&&r.ta!==undefined)ta=r.ta+lim(ta-r.ta,-vm,vm);r.ta_=ta;
   /* piegamento = quello che resta tolta la rotazione lungo l'avambraccio */const sw=rl.clone().multiply(q4.setFromAxisAngle(ax,tw).invert());if(sw.w<0)sw.set(-sw.x,-sw.y,-sw.z,-sw.w);const th=2*Math.acos(lim(sw.w,-1,1)),sn=Math.sin(th/2),B=sn>1e-5?V(sw.x,sw.y,sw.z).multiplyScalar(th/sn):V(),fl=B.dot(r.gz),de=B.dot(r.gx),q=Math.hypot(fl/1.25,de/.50),ok=q<=1&&Math.abs(tw-ta)<.002;
   if(q>1)B.multiplyScalar((1+(1-Math.exp(-(q-1)*1.4))*.14)/q);const la=B.length();SW=la>1e-5?Q().setFromAxisAngle(B.multiplyScalar(1/la),la):Q();if(ok)break;H=Q2.clone().multiply(SW).multiply(q4.setFromAxisAngle(ax,ta));}
  /* polso: dalla piega di adesso a quella voluta, sempre dentro i suoi limiti */{const re=SW.multiply(q4.setFromAxisAngle(ax,r.ta_));if(w<.999)re.copy(Q2a.clone().invert().multiply(Ha).slerp(re.clone(),w));H=Q2.clone().multiply(re);const t_=2*Math.atan2(re.x*ax.x+re.y*ax.y+re.z*ax.z,re.w);Q2.multiply(q4.setFromAxisAngle(ax,angolo(t_)*.58));}
  /* il rollio delle ossa (quanto girano su se stesse) continua da quello di un attimo prima e va verso quello giusto per la via più corta, senza strappi */
  {const kr=dolce(0,.45,w),vm=9*lim(st.re-(r.tf||st.re)||.016,.004,.05),tz=(A_,B_,u)=>{const e=A_.clone().invert().multiply(B_);return angolo(2*Math.atan2(e.x*u.x+e.y*u.y+e.z*u.z,e.w));},roll=(Qa,Qn,u,k)=>{const dn=V().copy(u).applyQuaternion(Qn).normalize(),da_=V().copy(u).applyQuaternion(Qa).normalize(),pr=vivo_&&r['Q'+k]?r['Q'+k]:Qa,Qs=Q().setFromUnitVectors(V().copy(u).applyQuaternion(pr).normalize(),dn).multiply(pr);let ro=tz(Qs,Qn,u);if(kr<1&&da_.dot(dn)>-.6){const ra=tz(Qs,Q().setFromUnitVectors(da_,dn).multiply(Qa),u);ro=ra+angolo(ro-ra)*kr;}ro=angolo(ro);if(vivo_)ro=lim(ro,-vm,vm);return r['Q_'+k]=Qs.multiply(q4.setFromAxisAngle(u,ro)).clone();};
   const u1=V().copy(base['gomito'+l]).normalize();Q1=roll(Q1a,Q1,u1,1);Q2=roll(Q2a,Q2,ax,2);}
  if(st.re!==r.tf){r.ta=r.ta_;for(const k of[1,2])r['Q'+k]=r['Q_'+k];r.Hq=r.Hq_;r.Hx=r.Hx_;r.f=(r.f||V()).copy(r.f_);r.tw=Math.abs(r.tw_)>4.4?undefined:r.tw_;r.tf=st.re;}
  sp.quaternion.copy(q2.copy(Pp).invert().multiply(Q1));go.quaternion.copy(q2.copy(Q1).invert().multiply(Q2));po.quaternion.copy(q2.copy(Q2).invert().multiply(H));sp.updateWorldMatrix(false,true);}
 /* ---------- il velo d'aria che la lama lascia dietro di sé ---------- */
 const N=90,VITA=.20,veli=[0,1].map(()=>{const geo=new THREE.BufferGeometry(),pos=new Float32Array(N*9),dat=new Float32Array(N*6),ix=[];for(let i=0;i<N-1;i++)for(const j of[0,1]){const a=i*3+j,b=a+3;ix.push(a,a+1,b,a+1,b+1,b);}geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('dat',new THREE.BufferAttribute(dat,2).setUsage(THREE.DynamicDrawUsage));geo.setIndex(ix);
  const o=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{tinta:{value:new THREE.Color(C.colore)},seme:{value:0},luce:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,toneMapped:false,
  vertexShader:'attribute vec2 dat;varying vec2 v;void main(){v=dat;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  /* x = età (0 appena passata, 1 svanita), y = dal manico (0) alla punta (1) */
  fragmentShader:'uniform vec3 tinta;uniform float seme,luce;varying vec2 v;float h(float x){return fract(sin(x*91.7+seme)*4375.5);}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float e=v.x;if(e>=1.)discard;float s=n(v.y*7.)*.6+n(v.y*19.+3.)*.4;float corpo=smoothstep(.0,.55,v.y)*(1.-smoothstep(.955,1.,v.y));float rode=smoothstep(e*1.15-.25,e*1.15+.12,s*.75+.35*v.y);float testa=1.-smoothstep(.0,.16,e);float a=corpo*rode*(1.-e)*(1.-e)*(.34+.50*v.y*v.y);a+=corpo*testa*.16;a*=smoothstep(-.02,.03,e);vec3 c=mix(tinta,vec3(1.),.45+.5*v.y);gl_FragColor=vec4(c*a*1.12*luce,min(1.,a*.92));}'}));
  o.frustumCulled=false;o.visible=false;o.userData.ombra=1;o.renderOrder=4;g.add(o);return{o,geo,pos,dat,coda:[],tv:-1};}),sv=MO.nuovo(),up_=V();F.veli=veli;
 function velo(dt,m,t){const T=m&&m.tagli;for(const v of veli)for(const c of v.coda)c.e+=dt;
  if(T)T.forEach((c,ic)=>{if(t<c.da||st.tp>c.a)return;const S2=C.doppie&&c.l==='S',v=veli[S2?1:0],chi=st.colpi*10+ic;/* campioni fitti anche se il computer è lento */const a=Math.max(c.da,st.tp),b=Math.min(c.a,t),n=Math.max(1,Math.ceil((b-a)/.0030));if(v.tv!==chi){v.tv=chi;v.coda=[];v.o.material.uniforms.seme.value=Math.random()*50;v.o.material.uniforms.luce.value=c.forza||1;v.punta=!!c.punta;}
    for(let i=1;i<=n;i++){const tt=a+(b-a)*i/n;MO.stato(m,tt,sv,arma);const P=S2?sv.PS:sv.PW,D=S2?sv.C:sv.A,h=C.doppie?C.des:sv.h,x=sv.x[S2?1:0]*(st.kx===undefined?1:st.kx),pt=y=>V().copy(P).addScaledVector(D,(C.verso*(y-h))*arma.L+x),q={e:Math.max(0,t-tt)*(st.blocco>0?.05:1)};
     if(c.punta){/* stoccata: una lingua d'aria lungo l'asta */const u=(tt-c.da)/(c.a-c.da),k=.085*Math.pow(Math.sin(Math.PI*lim(u*.94+.04,0,1)),.7);up_.set(.8,.6,0);up_.addScaledVector(D,-up_.dot(D)).normalize();const p=pt(C.filo[1]);q.a=p.clone().addScaledVector(up_,-k);q.b=p.addScaledVector(up_,k);}
     else{q.a=pt(C.filo[0]);q.b=pt(C.filo[1]);}v.coda.push(q);}});
  for(const v of veli){v.coda=v.coda.filter(c=>c.e<VITA).slice(-N);const L=v.coda.length;v.o.visible=L>2;if(!v.o.visible)continue;const fT=lim(v.coda[L-1].e/VITA*4.5,0,1),lT=Math.max(3,L*.34);for(let i=0;i<N;i++){const c=v.coda[Math.min(L-1,i)],e=c.e/VITA;c.a.toArray(v.pos,i*9);v1.lerpVectors(c.a,c.b,v.punta?.5:.6).toArray(v.pos,i*9+3);c.b.toArray(v.pos,i*9+6);const x=i>=L?1:Math.max(e,i<3?1-(i/3)*(1-e):0,/* finito il taglio anche la testa del velo si sfrangia, senza un bordo netto */fT*Math.max(0,1-(L-1-i)/lT));for(let j=0;j<3;j++){v.dat[i*6+j*2]=x;v.dat[i*6+j*2+1]=v.punta?(j===1?.88:0):j===0?0:j===1?.6:1;}}v.geo.attributes.position.needsUpdate=v.geo.attributes.dat.needsUpdate=true;}}
 /* ---------- la catena che si tende fra la mano e la lama lanciata ---------- */
 let CA=null;const NA=96;function anelli(a,dt){if(!CA){if(!(a.x>.03))return;}const i=a.i;if(!CA)return;const o=CA[i];if(!(a.x>.03)){o.visible=false;a.me=null;return;}
  F.presa(a.mano,pr);const P=v1.copy(pr.p).clone(),E_=V(0,-.30*arma.L,0).applyQuaternion(a.q).add(a.p),l=P.distanceTo(E_),me=V().addVectors(P,E_).multiplyScalar(.5);me.y-=.05*l;if(!a.me)a.me=me.clone();else a.me.lerp(me,1-Math.exp(-dt*20));const K=a.me.clone().multiplyScalar(2).addScaledVector(P,-.5).addScaledVector(E_,-.5),n=Math.min(NA,Math.max(2,Math.ceil(l/.0285)));
  const p=V(),d=V(),q=Q(),z=V(1,1,1);for(let j=0;j<n;j++){const u=(j+.5)/n,w=1-u;p.copy(P).multiplyScalar(w*w).addScaledVector(K,2*w*u).addScaledVector(E_,u*u);d.copy(P).multiplyScalar(-2*w).addScaledVector(K,2*(w-u)).addScaledVector(E_,2*u).normalize();q.setFromUnitVectors(su,d).multiply(q2.setFromAxisAngle(su,j%2?Math.PI/2:0));o.setMatrixAt(j,m1.compose(p,q,z));}o.count=n;o.instanceMatrix.needsUpdate=true;o.visible=true;}
 if(C.doppie&&Tm.userData.catene){const t=new THREE.TorusGeometry(.0105,.0034,5,9);t.scale(.74,1.5,1);CA=[0,1].map(()=>{const o=new THREE.InstancedMesh(t,Tm.userData.catene[0].material,NA);o.frustumCulled=false;o.visible=false;o.castShadow=true;g.add(o);return o;});}
 return F;}
