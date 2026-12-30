/* Corsa e scatto, disegnati posa per posa e trasformati in tabelle come i passi registrati (moto.js).
   u = fase del ciclo: 0 il piede sinistro tocca terra, .5 tocca il destro. Metri per una gamba di 81 cm; angoli in gradi (vedi posa.js). */
import {TROTTO_Q} from './trotto.js';
const g2r=Math.PI/180,lim=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
/* curva chiusa su se stessa per le chiavi [u,valore...] */
const giro=K=>{const n=K.length,c=K[0].length-1,T=i=>K[((i%n)+n)%n][0]+Math.floor(i/n),V=(i,j)=>K[((i%n)+n)%n][j+1];return u=>{u-=Math.floor(u);let i=n-1;for(let k=0;k<n;k++)if(K[k][0]<=u)i=k;if(u<K[0][0]){i=-1;}const a=T(i),b=T(i+1),h=b-a,x=(u-a)/h,x2=x*x,x3=x2*x,o=[];
  for(let j=0;j<c;j++){const m0=(V(i+1,j)-V(i-1,j))/(T(i+1)-T(i-1))*h,m1=(V(i+2,j)-V(i,j))/(T(i+2)-T(i))*h;o.push((2*x3-3*x2+1)*V(i,j)+(x3-2*x2+x)*m0+(3*x2-2*x3)*V(i+1,j)+(x3-x2)*m1);}return o;};};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qi=a=>[-a[0],-a[1],-a[2],a[3]],as=(x,y,z,g)=>{const s=Math.sin(g*g2r/2);return[x*s,y*s,z*s,Math.cos(g*g2r/2)];},qy=g=>as(0,1,0,g),qx=g=>as(1,0,0,g),qz=g=>as(0,0,1,g),e=(g,c,p)=>qm(qm(qy(g),qx(c)),qz(p));
const sl=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1;}const o=[0,1,2,3].map(i=>a[i]*(1-t)+b[i]*s*t),l=Math.hypot(...o);return o.map(x=>x/l);};
const HA=.095,PU=.125,C=x=>Math.cos(2*Math.PI*x),S=x=>Math.sin(2*Math.PI*x);
/* D: f quota d'appoggio, L falcata, av dove tocca la pianta, giu inclinazione del piede, sw volo della caviglia [u,z,y] */
function ciclo(D,M=48){const pit=giro(D.piede),sta=u=>{const zb=D.av-u*D.L,p=pit(u)[0]*g2r;return[zb+HA*Math.sin(p)-PU*Math.cos(p),p>=0?HA*Math.cos(p)+PU*Math.sin(p):HA*Math.cos(p)-.062*Math.sin(p)];};
 const K=[];for(const k of[0,.25,.5,.75,.97])K.push([k*D.f,...sta(k*D.f)]);for(const s of D.volo)K.push(s);const vo=giro(K),caviglia=u=>u<=D.f?sta(u):vo(u);
 const T={q:[...Array(11)].map(()=>[]),b:[],S:[],D:[],L:D.L,av:D.av,f:D.f,cad:D.v/D.L,v:D.v,med:D.med};const by=giro(D.alto);
 for(let i=0;i<M;i++){const u=i/M;
  T.b.push([D.lato*S(u+.10),by((u*2)%1)[0],D.dz||0]);
  const B=e(-D.bg*C(u-.02),D.bc+D.bn*C(2*(u-.12)),D.bp*S(u+.11)),P=e(D.pg*C(u+.01),D.pc+D.pn*C(2*(u-.16)),-D.pp*S(u+.11)),H=e(-2*C(u),D.tc+1.6*C(2*(u-.20)),0),W=sl(B,P,.5),N=sl(P,H,.45);
  const o=[B,qm(qi(B),W),qm(qi(W),P),qm(qi(P),N),qm(qi(N),H)];
  for(const s of[1,-1]){const w=u+(s>0?0:.5),k=-C(w-.02),av=(k+1)/2;/* -1 braccio dietro, +1 davanti; il gomito si chiude davanti e si allarga dietro */
   const fl=D.bm+D.ba*k,ab=mix(D.la,D.lb,av),tw=mix(D.ta,D.tb,av),go=D.go+D.gn*(av*2-1)+D.gm*(1-Math.abs(k));
   o.push(qm(qm(qz(s*ab),qy(-s*tw)),qx(-fl)),qm(qy(-s*D.gi*av),qx(-go)),qm(qx(-8),qz(-s*4)));}
  o.forEach((q,j)=>{const p=T.q[j][i-1];if(p&&p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3]<0)q=q.map(x=>-x);T.q[j].push(q);});
  for(const[l,s]of[['S',1],['D',-1]]){const w=(u+(s>0?0:.5))%1,[z,y]=caviglia(w),in_=w<D.f;T[l].push([s*mix(D.x,D.x+.018,in_?0:Math.sin(Math.PI*(w-D.f)/(1-D.f))),y-HA+.055,z,...qm(qy(s*5),qx(pit(w)[0]))]);}}
 return T;}
/* corsa: 4 metri al secondo, 3 passi al secondo, busto avanti, gomiti larghi, il bacino scende a ogni appoggio */
export const CORSA=ciclo({v:4,L:2.72,f:.325,av:.415,x:.082,med:.852,lato:.014,dz:-.02,
 piede:[[0,-6],[.05,0],[.13,3],[.22,22],[.325,60],[.42,80],[.52,86],[.64,58],[.78,18],[.90,-8]],
 volo:[[.375,-.565,.265],[.44,-.60,.400],[.52,-.45,.495],[.61,-.16,.475],[.70,.13,.385],[.79,.375,.275],[.87,.465,.190],[.945,.400,.120]],
 alto:[[0,.860],[.14,.826],[.28,.808],[.44,.832],[.62,.868],[.80,.890],[.92,.880]],
 bg:10,bc:10,bn:1.5,bp:4,pg:17,pc:21,pn:2.5,pp:3,tc:-1,bm:3,ba:50,la:34,lb:17,ta:-4,tb:22,go:84,gn:7,gm:4,gi:10});
/* andatura normale: 4 metri al secondo, una corsa leggera qualunque. Busto, testa e braccia sono registrati da persone vere; bacino e piedi seguono le stesse misure (contatto quasi sotto il corpo, ginocchio appena piegato, niente affondi) */
export const TROTTO=Object.assign(ciclo({v:4,L:2.80,f:.245,av:.315,x:.078,med:.878,lato:.010,dz:-.02,
 piede:[[0,-6],[.04,-1],[.09,0],[.14,5],[.19,21],[.245,47],[.29,60],[.36,69],[.45,80],[.53,88],[.60,85],[.67,64],[.74,40],[.81,17],[.88,0],[.945,-8]],
 volo:[[.285,-.430,.198],[.325,-.466,.244],[.37,-.492,.295],[.42,-.495,.343],[.47,-.470,.384],[.52,-.425,.409],[.57,-.360,.414],[.62,-.280,.396],[.67,-.196,.358],[.72,-.104,.305],[.77,.002,.247],[.82,.104,.198],[.87,.186,.162],[.915,.233,.141],[.955,.227,.124]],
 alto:[[0,.884],[.14,.856],[.28,.838],[.42,.850],[.58,.886],[.77,.912],[.90,.903]],
 bg:5,bc:4,bn:1,bp:3,pg:9,pc:8,pn:2,pp:2,tc:0,bm:0,ba:20,la:12,lb:10,ta:0,tb:10,go:92,gn:6,gm:2,gi:10}),{q:TROTTO_Q});
/* scatto: 8,4 metri al secondo, busto basso, gamba dietro tesa che resta indietro, ginocchio alto davanti, gomito alto dietro */
export const SCATTO=ciclo({v:8.4,L:4.62,f:.205,av:.385,x:.062,med:.835,lato:.010,dz:-.06,
 piede:[[0,10],[.05,8],[.11,24],[.205,64],[.30,82],[.42,98],[.56,74],[.70,34],[.84,8],[.94,6]],
 volo:[[.255,-.640,.290],[.32,-.665,.400],[.40,-.575,.530],[.49,-.340,.610],[.58,-.030,.590],[.67,.260,.510],[.76,.500,.415],[.85,.605,.290],[.93,.500,.170]],
 alto:[[0,.838],[.10,.812],[.22,.800],[.38,.832],[.58,.868],[.78,.880],[.92,.858]],
 bg:13,bc:24,bn:2,bp:4,pg:21,pc:45,pn:3,pp:4,tc:4,bm:8,ba:64,la:38,lb:16,ta:-8,tb:26,go:86,gn:8,gm:6,gi:12});
