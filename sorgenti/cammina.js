/* Camminare sulla Careless: pavimenti, scale, muri, ringhiere e mobili sono solidi.
   Le collisioni usano le stesse facce che si vedono: ogni faccia è in una griglia vista dall'alto. Unità: 1 = 1/21,5 di metro.
   Regole: il corpo è un cilindro (la parte sotto PASSO è libera, così si salgono i gradini); si può stare solo dove c'è un pavimento
   a non più di un gradino di differenza: quindi non si cade mai, nemmeno dove manca la ringhiera. */
/* la nave è stata ingrandita di 1,43 volte rispetto alle persone: un metro vale 30,8 / 1,43 */
export const METRO=30.8/1.43;
const RAGGIO=4.7,PASSO=8.1,ALTO=37.4,LATO=24;
/* passaggi: dove il vetro è aperto (porte). strette: scale a chiocciola, dove i gradini vicini al palo non devono bloccare i piedi */
export function mondo(THREE,nave,S,passaggi,strette=[],aperto=()=>false){
 /* triangoli in tabelle compatte: numeri in fila, non un oggetto per triangolo (un decimo della memoria) */
 let CAP=1<<18,nT=0,GE=new Float32Array(CAP*11),FL=new Uint8Array(CAP),MA=new Uint16Array(CAP),GR=new Uint16Array(CAP);const nomiM=[],nomiG=[0],idM=new Map(),idG=new Map([[0,0]]),di=(m,l,k)=>{let i=m.get(k);if(i===undefined){m.set(k,i=l.length);l.push(k);}return i;};
 const cresci=()=>{CAP*=2;const c=(o,A,k)=>{const n=new A(CAP*k);n.set(o);return n;};GE=c(GE,Float32Array,11);FL=c(FL,Uint8Array,1);MA=c(MA,Uint16Array,1);GR=c(GR,Uint16Array,1);};
 const leggi=(id,t)=>{const o=id*11,f=FL[id];for(let i=0;i<9;i++)t[i]=GE[o+i];t[9]=f&1;t[10]=f>>1&1;t[11]=GE[o+9];t[12]=GE[o+10];t[13]=f>>2&1;t[14]=MA[id];t[15]=nomiG[GR[id]];return t;};
 const griglia=new Map(),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];nave.updateMatrixWorld(true);
 const inv=nave.matrixWorld.clone().invert(),mt=new THREE.Matrix4();
 nave.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.sporge||o.userData.minuto)return;const g=o.geometry,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,vetro=o.material.transparent?1:0;mt.multiplyMatrices(inv,o.matrixWorld);
  for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(mt).multiplyScalar(1/S);
   const[a,b,c]=v,nx=(b.y-a.y)*(c.z-a.z)-(b.z-a.z)*(c.y-a.y),ny=(b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z),nz=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),l=Math.hypot(nx,ny,nz);if(l<1e-6)continue;
   if(nT>=CAP)cresci();const id=nT++,o9=id*11;GE[o9]=a.x;GE[o9+1]=a.y;GE[o9+2]=a.z;GE[o9+3]=b.x;GE[o9+4]=b.y;GE[o9+5]=b.z;GE[o9+6]=c.x;GE[o9+7]=c.y;GE[o9+8]=c.z;GE[o9+9]=Math.min(a.y,b.y,c.y);GE[o9+10]=Math.max(a.y,b.y,c.y);FL[id]=(!o.userData.parete&&Math.abs(ny)/l>.5?1:0)|vetro<<1|(o.userData.fuori?4:0);MA[id]=di(idM,nomiM,o.material.uuid);GR[id]=di(idG,nomiG,o.userData.mobile?'scala':o.userData.gruppo||0);
   const x0=Math.floor(Math.min(a.x,b.x,c.x)/LATO),x1=Math.floor(Math.max(a.x,b.x,c.x)/LATO),z0=Math.floor(Math.min(a.z,b.z,c.z)/LATO),z1=Math.floor(Math.max(a.z,b.z,c.z)/LATO);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*10007+z;let L=griglia.get(k);if(!L)griglia.set(k,L=[]);L.push(id);}}});
 for(const[k,L]of griglia)griglia.set(k,Int32Array.from(L));GE=GE.slice(0,nT*11);FL=FL.slice(0,nT);MA=MA.slice(0,nT);GR=GR.slice(0,nT);idM.clear();
 const tasca=[...Array(6)].map(()=>new Array(16).fill(0));let fondo=0;
 const segno=new Int32Array(nT),stato={scala:false,spenti:new Set(),piatt:null},vivo=g=>g==='scala'?stato.scala:!stato.spenti.has(g);let giro=0;   /* stato.scala: la scala a scomparsa è abbassata */
 /* griglia fine (8 unità): si riempie da sola la prima volta che si passa in una zona. Nelle stanze piene di oggetti una zona ha migliaia di facce: così se ne guardano poche decine */
 const FINE=LATO/3,fini=new Map(),VUOTA=new Int32Array(0),fitta=(i,j)=>{const I=Math.floor(i/3),J=Math.floor(j/3),k=I*10007+J;let F=fini.get(k);if(!F){const L=griglia.get(k),B=Array.from({length:9},()=>[]);if(L)for(const id of L){const o=id*11,a=GE[o],b=GE[o+3],c=GE[o+6],d=GE[o+2],e=GE[o+5],f=GE[o+8],x0=Math.max(0,Math.floor((Math.min(a,b,c)-.02)/FINE)-I*3),x1=Math.min(2,Math.floor((Math.max(a,b,c)+.02)/FINE)-I*3),z0=Math.max(0,Math.floor((Math.min(d,e,f)-.02)/FINE)-J*3),z1=Math.min(2,Math.floor((Math.max(d,e,f)+.02)/FINE)-J*3);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)B[x*3+z].push(id);}fini.set(k,F=B.map(l=>l.length?Int32Array.from(l):VUOTA));}return F[(i-I*3)*3+j-J*3];};
 const vicine=(x,z,r,f,ya=-1e9,yb=1e9)=>{giro++;const mio=giro,t=tasca[fondo++%6],xa=x-r,xb=x+r,za=z-r,zb=z+r;for(let i=Math.floor(xa/FINE);i<=Math.floor(xb/FINE);i++)for(let j=Math.floor(za/FINE);j<=Math.floor(zb/FINE);j++){const L=fitta(i,j);for(let n=0;n<L.length;n++){const id=L[n];if(segno[id]===mio)continue;segno[id]=mio;const o=id*11;if(GE[o+10]<=ya||GE[o+9]>=yb)continue;const a=GE[o],b=GE[o+3],c=GE[o+6];if(a>xb&&b>xb&&c>xb||a<xa&&b<xa&&c<xa)continue;const d=GE[o+2],e=GE[o+5],h=GE[o+8];if(d>zb&&e>zb&&h>zb||d<za&&e<za&&h<za)continue;const g=GR[id];if(g&&!vivo(nomiG[g]))continue;f(leggi(id,t));}}fondo--;};
 /* il pavimento più alto sotto (x,z) fra y-giu e y+su */
 const suolo=(x,z,y,su=PASSO,giu=PASSO)=>{let m=-Infinity;const ap=aperto(x,y,z),L=fitta(Math.floor(x/FINE),Math.floor(z/FINE)),ya=y-giu,yb=y+su;for(let n=0;n<L.length;n++){const id=L[n],fl=FL[id];if(!(fl&1)||(ap&&fl&4))continue;const o=id*11;if(GE[o+9]>yb||GE[o+10]<ya)continue;
   const x0=GE[o],z0=GE[o+2],x1=GE[o+3],z1=GE[o+5],x2=GE[o+6],z2=GE[o+8],d=(z1-z2)*(x0-x2)+(x2-x1)*(z0-z2);if(Math.abs(d)<1e-9)continue;const a=((z1-z2)*(x-x2)+(x2-x1)*(z-z2))/d;if(a<-.001)continue;const b=((z2-z0)*(x-x2)+(x0-x2)*(z-z2))/d;if(b<-.001)continue;const c=1-a-b;if(c<-.001)continue;const h=a*GE[o+1]+b*GE[o+4]+c*GE[o+7];if(h<=yb&&h>=ya&&h>m){const g=GR[id];if(g&&!vivo(nomiG[g]))continue;m=h;}}if(stato.corpi){const h=stato.corpi.suolo(x,z,y,su,giu);if(h>m&&h<=y+su&&h>=y-giu)m=h;}const q=stato.piatt;if(q&&x>q.x0-4&&x<q.x1+4&&z>q.z0-4&&z<q.z1+4&&q.y<=y+su&&q.y>=y-giu&&q.y>m)m=q.y;return m;};
 const P=new Float64Array(18),Q=new Float64Array(18);
 const taglia=(A,n,B,y,verso)=>{let m=0;for(let i=0;i<n;i++){const a=i*2,q=((i+1)%n)*2,ya=A.y[i],yb=A.y[(i+1)%n],da=(ya-y)*verso,db=(yb-y)*verso;if(da>=0){B.xz[m*2]=A.xz[a];B.xz[m*2+1]=A.xz[a+1];B.y[m++]=ya;}if((da>=0)!==(db>=0)){const t=da/(da-db);B.xz[m*2]=A.xz[a]+(A.xz[q]-A.xz[a])*t;B.xz[m*2+1]=A.xz[a+1]+(A.xz[q+1]-A.xz[a+1])*t;B.y[m++]=y;}}return m;};
 const A={xz:P,y:new Float64Array(9)},B={xz:Q,y:new Float64Array(9)},C={xz:new Float64Array(18),y:new Float64Array(9)};
 const nelPassaggio=(x,y,z)=>passaggi.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]&&y>q[4]&&y<q[5]);
 /* spinge il corpo fuori da quello che tocca; restituisce quanto resta dentro */
 function spingi(p){let peggio=0;const y0=p.y+(strette.some(q=>p.x>q[0]&&p.x<q[1]&&p.z>q[2]&&p.z<q[3])?18:PASSO),y1=p.y+ALTO,libero=nelPassaggio(p.x,p.y,p.z),ap=aperto(p.x,p.y,p.z);
  for(let giri=0;giri<5;giri++){let mx=0,mz=0,md=0;vicine(p.x,p.z,RAGGIO,t=>{if(t[12]<=y0||t[11]>=y1||(t[10]&&libero)||(ap&&t[13]))return;for(let k=0;k<3;k++){A.xz[k*2]=t[k*3];A.xz[k*2+1]=t[k*3+2];A.y[k]=t[k*3+1];}
    let n=taglia(A,3,B,y0,1);if(n<2)return;n=taglia(B,n,C,y1,-1);if(n<2)return;let bd=1e9,bx=0,bz=0,s=0,in_=true;
    for(let i=0;i<n;i++){const ax=C.xz[i*2],az=C.xz[i*2+1],j=(i+1)%n,ex=C.xz[j*2]-ax,ez=C.xz[j*2+1]-az,l=ex*ex+ez*ez,u=l<1e-9?0:Math.max(0,Math.min(1,((p.x-ax)*ex+(p.z-az)*ez)/l)),dx=p.x-ax-ex*u,dz=p.z-az-ez*u,d=dx*dx+dz*dz;if(d<bd){bd=d;bx=dx;bz=dz;}const cr=ex*(p.z-az)-ez*(p.x-ax);if(Math.abs(cr)<1e-6)in_=false;else if(s===0)s=Math.sign(cr);else if(Math.sign(cr)!==s)in_=false;}
    bd=Math.sqrt(bd);const f=in_&&n>2?RAGGIO+bd:RAGGIO-bd;if(f>md){md=f;const l=bd||1,v=in_?-1:1;mx=v*bx/l*f;mz=v*bz/l*f;}},y0,y1);
   {const q=stato.piatt;if(q&&q.y>y0&&q.y-5<y1){const cx=Math.max(q.x0,Math.min(q.x1,p.x)),cz=Math.max(q.z0,Math.min(q.z1,p.z)),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<RAGGIO&&RAGGIO-d>md){md=RAGGIO-d;if(d>.01){mx=dx/d*md;mz=dz/d*md;}else{const e=[[q.x0-p.x,0],[q.x1-p.x,0],[0,q.z0-p.z],[0,q.z1-p.z]].sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0];mx=e[0];mz=e[1];md=Math.hypot(...e)+RAGGIO;}}}}
   if(stato.corpi){const c=stato.corpi.spingi(p,y0,y1);if(c&&c.d>md){md=c.d;mx=c.x;mz=c.z;}}
   peggio=md;if(md<.02)break;p.x+=mx*1.001;p.z+=mz*1.001;}return peggio;}
 /* un passetto; vero se ci si è mossi */
 function prova(p,dx,dz){const q={x:p.x+dx,y:p.y,z:p.z+dz};if(spingi(q)>.6)return false;const h=suolo(q.x,q.z,p.y);if(h===-Infinity)return false;q.y=h;if(spingi(q)>.6)return false;const h2=suolo(q.x,q.z,q.y);if(h2===-Infinity)return false;
  if((q.x-p.x)**2+(q.z-p.z)**2>40)return false;p.x=q.x;p.z=q.z;p.y=h2;return true;}
 function muovi(p,dx,dz){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/2.5));dx/=n;dz/=n;for(let i=0;i<n;i++)if(!prova(p,dx,dz)){const g=Math.abs(dx)>Math.abs(dz);if(!(g?prova(p,dx,0):prova(p,0,dz))&&!(g?prova(p,0,dz):prova(p,dx,0)))break;}}
 /* in aria: ci si sposta alla quota y; serve un pavimento sotto, non piu' di CADE piu' in basso. Restituisce la quota del pavimento */
 const CADE=44;function volo(p,dx,dz,y,cade=CADE){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/2.5));dx/=n;dz/=n;for(let i=0;i<n;i++){let ok=false;for(const[a,b]of[[dx,dz],[dx,0],[0,dz]]){if(!a&&!b)continue;const q={x:p.x+a,y,z:p.z+b};if(spingi(q)>.6)continue;if((q.x-p.x)**2+(q.z-p.z)**2>40)continue;if(suolo(q.x,q.z,y,PASSO,cade)===-Infinity)continue;p.x=q.x;p.z=q.z;ok=true;break;}if(!ok)break;}return suolo(p.x,p.z,y,PASSO*.35,cade+30);}
 /* quanto spazio si raggiunge a piedi da un punto (riquadri da mezzo metro): serve a non lasciare nessuno in un'intercapedine */
 function spazio(p,basta=60){const vi=new Set(),L=[{x:p.x,y:p.y,z:p.z}],k=q=>Math.round((q.x-p.x)/11)+','+Math.round((q.z-p.z)/11);vi.add(k(p));let n=0;while(L.length&&n<basta){const q=L.shift();n++;for(const[a,b]of[[11,0],[-11,0],[0,11],[0,-11]]){const o={...q};muovi(o,a,b);if(Math.hypot(o.x-q.x,o.z-q.z)<7)continue;const c=k(o);if(vi.has(c))continue;vi.add(c);L.push(o);}}return n;}
 /* distanza libera da un punto in una direzione (per la visuale da dietro) */
 function raggio(o,d,max,preso){let m=max;const visti=++giro,ya=Math.min(o.y,o.y+d.y*max)-.01,yb=Math.max(o.y,o.y+d.y*max)+.01;let ck=NaN;for(let s=0;s<=max+LATO/3;s+=LATO/3){const k_=Math.floor((o.x+d.x*s)/LATO)*10007+Math.floor((o.z+d.z*s)/LATO);if(k_===ck)continue;ck=k_;const L=griglia.get(k_);if(!L)continue;for(let n=0;n<L.length;n++){const id=L[n],i=id*11;if(GE[i+9]>yb||GE[i+10]<ya||FL[id]&2||segno[id]===visti)continue;segno[id]=visti;if(GR[id]&&!vivo(nomiG[GR[id]]))continue;
   const t0=GE[i],t1=GE[i+1],t2=GE[i+2],e1x=GE[i+3]-t0,e1y=GE[i+4]-t1,e1z=GE[i+5]-t2,e2x=GE[i+6]-t0,e2y=GE[i+7]-t1,e2z=GE[i+8]-t2,px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-9)continue;const sx=o.x-t0,sy=o.y-t1,sz=o.z-t2,u=(sx*px+sy*py+sz*pz)/det;if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,w=(d.x*qx+d.y*qy+d.z*qz)/det;if(w<0||u+w>1)continue;const k=(e2x*qx+e2y*qy+e2z*qz)/det;if(k>0&&k<m&&!(FL[id]&4&&aperto(o.x+d.x*k,o.y+d.y*k,o.z+d.z*k))){m=k;if(preso)preso.t=leggi(id,new Array(16));}}}return m;}
 /* pavimenti di materiali diversi alla stessa altezza: a schermo sfarfallano */
 const doppi=(x,z,y)=>{const H=[];vicine(x,z,.01,t=>{if(!t[9]||t[13]||t[11]>y+1||t[12]<y-1)return;const d=(t[5]-t[8])*(t[0]-t[6])+(t[6]-t[3])*(t[2]-t[8]);if(Math.abs(d)<1e-9)return;const a=((t[5]-t[8])*(x-t[6])+(t[6]-t[3])*(z-t[8]))/d,b=((t[8]-t[2])*(x-t[6])+(t[0]-t[6])*(z-t[8]))/d,c=1-a-b;if(a<0||b<0||c<0)return;H.push([a*t[1]+b*t[4]+c*t[7],t[14]]);});return H.some(p=>H.some(q=>p[1]!==q[1]&&Math.abs(p[0]-q[0])<.25&&Math.abs(p[0]-y)<.5));};
 return {triangoli:()=>Array.from({length:nT},(_,i)=>leggi(i,new Array(16))),stato,doppi,suolo,muovi,volo,spazio,spingi,raggio,facce:nT};}

/* figura alta 1,75 m, per vedere le proporzioni */
export function persona(THREE,S){const G=new THREE.Group(),k=1,M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true}),pelle=M(0xc99a78),giacca=M(0x2f5c6e),panni=M(0x3a332d),cuoio=M(0x5b3b24);
 const p=(geo,mat,x,y,z,dove=G)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;dove.add(m);return m;};
 p(new THREE.SphereGeometry(3.6,12,10),pelle,0,49.8,0).scale.y=1.15;p(new THREE.SphereGeometry(3.9,12,8,0,7,0,1.5),cuoio,0,50.4,.4);p(new THREE.CylinderGeometry(1.7,1.9,3,8),pelle,0,45.3,0);
 p(new THREE.CylinderGeometry(6.2,4.9,17,10),giacca,0,36,0).scale.z=.62;p(new THREE.CylinderGeometry(5,5.3,5,10),cuoio,0,26.5,0).scale.z=.66;
 const arto=(x,y,l,r,mat,fine)=>{const g=new THREE.Group();g.position.set(x,y,0);G.add(g);p(new THREE.CylinderGeometry(r,r*.8,l,8),mat,0,-l/2,0,g);if(fine)fine(g,l);return g;};
 const mano=(g,l)=>p(new THREE.SphereGeometry(1.5,7,6),pelle,0,-l-.8,0,g),piede=(g,l)=>p(new THREE.BoxGeometry(3.4,2.4,7.4),cuoio,0,-l+1.2,-1.4,g);
 const bd=arto(7,43,17,1.8,giacca,mano),bs=arto(-7,43,17,1.8,giacca,mano),gd=arto(2.6,25,25,2.6,panni,piede),gs=arto(-2.6,25,25,2.6,panni,piede);
 G.scale.setScalar(S/1.43);G.userData.passo=(f,a)=>{const s=Math.sin(f)*a;gd.rotation.x=s;gs.rotation.x=-s;bd.rotation.x=-s*.8;bs.rotation.x=s*.8;};return G;}
