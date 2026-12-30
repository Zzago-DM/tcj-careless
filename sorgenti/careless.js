import {vetroComandi} from './plancia.js';import {strumenti} from './macchine.js';
import {smussa} from './smussi.js';
import {esterno} from './esterno.js';
/* La Careless in 3D, costruita dal disegno di fianco della nave (sezione «La Nave» del sito).
   Coordinate: quelle dell'immagine della fiancata (3340x1760, prua a sinistra). Prua = +z, alto = +y.
   Le forme in rilievo (prua corazzata, zanne, ali di vela, spine) seguono l'immagine di riferimento della campagna.
   La fiancata approvata (careless.webp) è proiettata sui fianchi: di lato il modello è il disegno. */
/* leggera=true: la stessa nave con meno facce, per la qualità Bassa */
/* RB: altezza della ringhiera del Ponte Esterno (66 come nel disegno; 26 = 1,20 m nella nave da visitare) */
import {MODELLI} from './modelli.js';
export function careless(THREE,tex,luce=1,leggera=false,RB=66,veste=null){
 const giri=(n,min=3)=>leggera?Math.max(min,Math.round(n*.5)):n;
 const S=.065/120,XC=1440,YC=840,W=3340,H=1760;
 const D=(x,y)=>[x*1.8074,y*1.8074-60];
 /* Ponte Esterno: 0 = lungo come nel disegno, .25 = più lungo del 25% (nel disegno va da 422 a 1118): si distende solo il tratto scoperto, da 624 al vetro (1072) */
 const PIU=(1118-422)*0,lx=X=>X<624?X:X<1072?624+(X-624)*(1+PIU/448):X+PIU;
 const V=(X,Y,z)=>new THREE.Vector3(z*S,(YC-Y)*S,(XC+PIU/2-lx(X))*S);
 const tab=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return T[T.length-1][1];};
 const dt=L=>L.map(([x,y])=>D(x,y));
 if(tex){tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;}   /* con veste (js/tessiture.js) l'immagine della fiancata non serve */
 const NU=!!veste;
 const st=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},o));
 const pelle=NU?st({color:0xffffff,side:THREE.DoubleSide}):st({map:tex,alphaTest:.5,side:THREE.DoubleSide}),pezzi=NU?st({color:0x8d939a,side:THREE.DoubleSide}):st({map:tex,flatShading:true}),
  telo=NU?st({color:0x343b39,side:THREE.DoubleSide}):pelle,costa=NU?st({color:0xffffff,side:THREE.DoubleSide}):pezzi,
  legno=st({color:0x6c4c3c,flatShading:!NU}),ferro=st({color:0x767a7e,roughness:.5,metalness:.4,flatShading:true}),nero=st({color:0x33363a,roughness:.55,metalness:.35,flatShading:true,side:THREE.DoubleSide}),osso=st({color:0xb9b08f,flatShading:!NU,side:THREE.DoubleSide}),corda=st({color:0x8d8371}),bordoNero=st({color:0x34332f,flatShading:true,side:THREE.DoubleSide}),ottone=st({color:0xa9823c,roughness:.45,metalness:.45,flatShading:!NU}),
  vetro=st({color:0xb0cdda,transparent:true,opacity:.2,roughness:.12,metalness:.1,side:THREE.DoubleSide,depthWrite:false});
 const g=new THREE.Group();
 if(NU){veste(pelle,'scafo');veste(pezzi,'lamina',0x7d848c);veste(costa,'costola');veste(telo,'telo');veste(osso,'osso');veste(nero,'acciaio',0x4a4f56);veste(ferro,'acciaio',0x868c93);veste(legno,'legno',0x6e4836);veste(bordoNero,'legno',0x332f2b);veste(ottone,'ottone',0xa98a55);}
 const intaglio=NU?veste(st({color:0xffffff,side:THREE.DoubleSide}),'corazza',0x3a3d40):nero,pelleScura=NU?veste(st({color:0xffffff,side:THREE.DoubleSide}),'stoffa',0x2a2d2b):telo;
 /* misure sulla superficie (aS): lunghezza e larghezza in pixel */
 const segna=(m,A)=>{m.geometry.setAttribute('aS',new THREE.Float32BufferAttribute(A,2));return m;};

 /* linee del disegno */
 const CHIGLIA=[...dt([[345,527],[400,545],[443,564],[470,585],[513,616],[548,644],[590,681],[642,721],[703,753]]),[1360,1310],[1500,1318],[1790,1310],[1890,1281],[2007,1269],[2100,1281],[2289,1289],[2400,1222],[2508,1156],[2598,1063],[2653,979],[2691,842],[2716,735]];
 const BORDO=[...dt([[345,472],[590,472],[606,500],[640,513],[905,513]]),[1810,868],[1900,862],[1990,848],[2080,826],[2200,785],[2330,735],[2440,692],[2534,660],[2716,640]];
 const PONTE=868;
 const COLMO=dt([[590,514],[650,459],[740,383],[830,332],[890,309],[960,292],[1060,291],[1116,293],[1180,280],[1240,273],[1335,281],[1400,300],[1450,328],[1490,365],[1504,386]]);
 const LARGO=[[600,70],[720,125],[850,175],[1000,215],[1200,255],[1450,285],[1750,300],[2150,300],[2350,285],[2500,250],[2600,205],[2670,140],[2700,90],[2712,45],[2718,1]];
 /* poppa arrotondata nella nave da visitare: prima finiva con uno spigolo piatto */
 const w=x=>NU&&x>2350?Math.max(1,285*1.2*Math.sqrt(Math.max(0,1-((x-2350)/368)**2))):tab(LARGO,x)*1.2,yb=x=>tab(CHIGLIA,x),ys=x=>tab(BORDO,x),yc=x=>tab(COLMO,x);
 /* larghezza dello scafo a una certa altezza: sotto si stringe verso la chiglia */
 /* fondo dello scafo: nella nave da visitare a poppa è più largo e piatto, per far posto al portellone di carico */
 const fon=x=>{if(RB>=40)return .16;const u=Math.max(0,Math.min(1,(x-2230)/250));const f=Math.max(0,Math.min(1,(x-2648)/66));return (.16+.22*u*u*(3-2*u))*(1-.93*f*f*(3-2*f));};
 const giu=(x,Y)=>{const u=Math.min(1,Math.max(0,(yb(x)-Y)/(yb(x)-ys(x))));const b=fon(x);return w(x)*(b+(1-b)*Math.pow(Math.sin(u*Math.PI/2),.72));};
 const su=(x,Y)=>{const u=Math.min(1,Math.max(0,(ys(x)-Y)/Math.max(1,ys(x)-yc(x))));return w(x)*Math.pow(1-Math.pow(u,2.3),1/2.1);};
 const lat=(x,Y)=>Y>ys(x)?giu(x,Y):su(x,Y);
 const mesh=(P,U,I,mat)=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));b.setIndex(I);b.computeVertexNormals();const m=new THREE.Mesh(b,mat);m.castShadow=mat!==vetro;g.add(m);return m;};
 const uvd=(U,X,Y)=>U.push(X/W,1-Y/H);
 /* superficie a sezioni: f(x,t,lato) -> [Y,z] */
 /* misura attorno allo scafo a partire dall'altezza del ponte: i corsi di assi restano orizzontali fino a poppa.
    Da XR in poi conta solo l'altezza (giroY), così anche sotto, attorno al portellone, le assi sono in riga con i fianchi */
 const XR=2300,arco=(x,Y)=>{const n=24;let L=0,p=null;for(let k=0;k<=n;k++){const y=PONTE+(Y-PONTE)*k/n,z=lat(x,y);if(p)L+=Math.hypot(y-p[0],z-p[1]);p=[y,z];}return Y<PONTE?-L:L;};
 const giroY=(()=>{const A=ys(XR)>0?Math.max(yc(XR)+4,430):430,B=yb(XR)-1,T=[];for(let y=Math.ceil(A);y<=B;y++)T.push(arco(XR,y));const a=Math.ceil(A);return Y=>Y<=a?T[0]-(a-Y):Y>=a+T.length-1?T[T.length-1]+(Y-a-T.length+1):T[Math.round(Y-a)];})();
 const rif=x=>x<1810?ys(x)-PONTE:arco(x,ys(x)),corsa=(()=>{const T=[0];for(let x=601;x<=2720;x++){const d=w(x)-w(x-1);T.push(T[T.length-1]+Math.sqrt(1+d*d));}return x=>{const q=Math.max(0,Math.min(T.length-1.001,x-600)),i=Math.floor(q);return T[i]+(T[i+1]-T[i])*(q-i);};})();
 function guscio(x0,x1,n,k,f,mat,dentro=0,su=false){n=giri(n);k=giri(k,6);const P=[],U=[],I=[],A=[];
  for(const s of[1,-1]){const o=P.length/3;for(let i=0;i<=n;i++){const x=NU?x1-(x1-x0)*Math.pow(1-i/n,1.45):x0+(x1-x0)*i/n,q=[];for(let j=0;j<=k;j++){const[Y,z]=f(x,j/k),p=V(x,Y,s*(z-dentro));P.push(p.x,p.y,p.z);uvd(U,x,Y);q.push([Y,z]);}
     if(NU){const L=new Array(k+1),da=su?0:k,passo=su?1:-1;L[da]=rif(x);for(let c=1;c<=k;c++){const j=da+passo*c,a=q[j],b=q[j-passo];L[j]=L[j-passo]+(su?-1:1)*Math.hypot(a[0]-b[0],a[1]-b[1]);}for(let j=0;j<=k;j++){const m=Math.max(0,Math.min(1,(x-XR+60)/60));A.push(corsa(x),L[j]*(1-m)+giroY(q[j][0])*m);}}}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=o+i*(k+1)+j,b=a+k+1;s>0?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1);}}
  const M=mesh(P,U,I,mat);if(NU)segna(M,A);return M;}
 guscio(624,2718,NU?230:150,NU?30:12,(x,t)=>{const Y=yb(x)+(ys(x)-yb(x))*t;return[Y,giu(x,Y)];},pelle);
 const colmo=(x,t)=>{const u=Math.sin(t*Math.PI/2);if(NU&&x<2046){const Y=ys(x)+(Math.min(ys(x),Math.max(yc(x),tab(FI0,x)))-ys(x))*t;return[Y,su(x,Y)];}const Y=ys(x)+(yc(x)-ys(x))*u;return[Y,t===1?0:su(x,Y)];};
 const FI0=[[1575,868],[1640,866],[1700,862],[1743,853],[1794,830],[1871,792],[1930,769],[1972,747],[2004,718],[2022,686],[2036,640],[2044,590],[2046,566]];
 guscio(1575,2718,NU?300:150,24,colmo,pelle,0,true);   /* prima della costola si vede solo il fianco di assi nere: il resto della tessitura è trasparente */
 const FIANCO=[[1575,868],[1640,866],[1700,862],[1743,853],[1794,830],[1871,792],[1930,769],[1972,747],[2004,718],[2022,686],[2036,640],[2044,590],[2046,566]];
 /* il vetro della Sala Mappe: in pianta è quella della sezione «La Nave» (js/nave-esterno.js), un cono dalla punta tonda più stretto
    dello scafo, che lascia ai lati due corridoi */
 const PIANTA=(()=>{const T=[[1072,0]];for(const[u,v]of[[.25,.52],[.5,.78],[.8,.95]])T.push([1072+16*u,33*v]);for(let i=0;i<=24;i++){const u=i/24,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;T.push([1072+1.2*(a*650+b*891+c*1256-636),1.2*(a*28+b*225+c*244)]);}return T;})();
 const lv=x=>Math.min(tab(PIANTA,x),w(x)*.86);
 {const P=[],U=[],I=[],n=giri(110),k=giri(16),X1=2232;for(const s of[1,-1]){const o=P.length/3;for(let i=0;i<=n;i++){const x=1072+(X1-1072)*Math.pow(i/n,1.6);for(let j=0;j<=k;j++){const u=Math.sin(j/k*Math.PI/2),Y=PONTE+(Math.min(PONTE-2,yc(x)+5)-PONTE)*u,p=V(x,Y,s*lv(x)*(j===k?0:Math.pow(1-Math.pow(u,2.3),1/2.1)));P.push(p.x,p.y,p.z);U.push(0,0);}}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=o+i*(k+1)+j,b=a+k+1;s>0?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1);}}mesh(P,U,I,vetro);}
 /* fondo della chiglia */
 {const P=[],U=[],I=[];const NC=NU?giri(230):80,xc=i=>NU?2718-(2718-624)*Math.pow(1-i/NC,1.45):624+(2718-624)*i/80;for(let i=0;i<=NC;i++){const x=xc(i);for(const s of[1,-1]){const p=V(x,yb(x),s*w(x)*fon(x));P.push(p.x,p.y,p.z);uvd(U,x,yb(x)-12);}if(i<NC){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}const M=mesh(P,U,I,pelle);if(NU){const A=[];let cor=corsa(624),xp=624;for(let i=0;i<=NC;i++){const x=xc(i);cor+=Math.hypot(x-xp,yb(x)-yb(xp));xp=x;let L=rif(x),q=null;for(let k=0;k<=16;k++){const Y=ys(x)+(yb(x)-ys(x))*k/16,z=giu(x,Y);if(q)L+=Math.hypot(Y-q[0],z-q[1]);q=[Y,z];}if(x>XR)A.push(corsa(x),giroY(yb(x)),corsa(x)+2*w(x)*fon(x),giroY(yb(x)));else A.push(cor,L,cor,L+2*w(x)*fon(x));}segna(M,A);}}
 /* interno della murata, ponte di legno marrone (si vede anche sotto il vetro) e parete dietro la cupola */
 const tavole=(()=>{const n=256,d=new Uint8Array(n*n*4);let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647,T=[];for(let i=0;i<16;i++)T.push([.88+r()*.24,r()*n,n*(.45+r()*.1)]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=y>>4,t=T[f],k=(y&15)<1||Math.abs(((x-t[1])%128+128)%128)<1.2?.42:t[0]*(((x-t[1]+n)%n)<128?1:.93),o=(y*n+x)*4;d[o]=122*k;d[o+1]=77*k;d[o+2]=58*k;d[o+3]=255;}
  const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;})();
 const marrone=st({map:NU?null:tavole,color:0xffffff,side:THREE.DoubleSide});if(NU)veste(marrone,'assi',0x8c5d47);
 /* assi con il verso deciso pezzo per pezzo: uv = (lungo la fibra, di traverso) in pixel. Per le superfici curve o inclinate */
 const corsi=NU?veste(st({color:0xffffff,side:THREE.DoubleSide}),'corsi',0x8c5d47):marrone;
 /* finestroni rettangolari nella murata del Ponte Esterno: si aprono nel fasciame e nelle piastre di ferro che lo coprono */
 const FORI={a:672,p:76,l:60,n:5,y0:804,y1:854};
 /* finestre degli Alloggi, tre stanze per lato: [da, a] lungo la nave */
 const FINA={x:[[2188,2217],[2236,2265],[2284,2313],[2437,2466],[2489,2518]],y0:634,y1:679};
 /* oblo': [X, Y, raggio, lato (1 babordo, -1 tribordo, 0 tutti e due)] - Mensa e cucina, Stiva Modulare (uno per stanza, tre nella serra che occupa due spazi), Stiva Primaria (uno per magazzino). Punti dove fuori lo scafo e' libero */
 const OBLO=[[2097,766,11,0],[2130,766,11,0],[2267,766,11,0],[2307,766,11,0],[2350,766,11,0],[2448,749,10,0],[2478,749,10,0],
  [2038,932,12,1],[2133,932,12,1],[2152,932,12,-1],[2303,932,12,1],[2303,902,11,-1],[2454,932,12,0],[2005,932,12,-1],[2078,932,12,-1],
  [1970,1018,9,0],...[2038,2133,2228,2323,2418].map(X=>[X,1066,10,0])];
 if(NU)for(const m of[pelle,nero]){const prima=m.onBeforeCompile,k=m.customProgramCacheKey(),f=x=>x.toFixed(1);m.userData.fori=1;m.customProgramCacheKey=()=>k+'-fori';m.onBeforeCompile=s=>{prima(s);s.vertexShader='varying vec3 vFo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFo=position/'+S.toExponential(8)+';');s.fragmentShader='varying vec3 vFo;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{float fx=1440.-vFo.z-'+f(FORI.a)+',fy=840.-vFo.y;if(abs(vFo.x)>62.&&fy>'+f(FORI.y0)+'&&fy<'+f(FORI.y1)+'&&fx>0.&&fx<'+f(FORI.p*FORI.n)+'&&mod(fx,'+f(FORI.p)+')<'+f(FORI.l)+')discard;}\n{float fx=1440.-vFo.z,fy=840.-vFo.y;if(fy>'+f(FINA.y0)+'&&fy<'+f(FINA.y1)+'&&abs(vFo.x)>200.&&('+FINA.x.map(q=>'(fx>'+f(q[0])+'&&fx<'+f(q[1])+')').join('||')+'))discard;}\n{vec2 fo=vec2(1440.-vFo.z,840.-vFo.y);if(abs(vFo.x)>120.&&fo.x>1955.&&fo.x<2495.&&('+[...new Set(OBLO.map(q=>q[1]))].map(y=>'(abs(fo.y-'+f(y)+')<13.&&('+OBLO.filter(q=>q[1]===y).map(q=>(q[3]?'vFo.x'+(q[3]>0?'>':'<')+'0.&&':'')+'distance(fo,vec2('+f(q[0])+','+f(y)+'))<'+f(q[2])).join('||')+'))').join('||')+'))discard;}');};}
 const SX=NU?1934:1866,LSC=100,XB=1790;   /* mezza larghezza della scala che scende al centro della Sala Mappe; XB: muro sotto la balconata della Mensa */
 {const striscia=(xa,xb,n,zi,tappo)=>{for(const s of zi?[-1,1]:[0]){const P=[],U=[],I=[];for(let i=0;i<=n;i++){const x=xa+(xb-xa)*i/n,z=Math.min(giu(x,PONTE),w(x))*.985;for(const q of s?(s>0?[zi,z]:[-z,-zi]):[-z,z]){const p=V(x,PONTE,q);P.push(p.x,p.y,p.z);U.push(x/420,q/420);}if(i<n){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}}Object.assign(mesh(P,U,I,marrone).userData,{dentro:1,tappo});}};
  striscia(624,1622,36,0);striscia(1622,XB+2,8,LSC);striscia(XB+2,2250,18,0,1);}
 /* muro di fondo: segue il profilo della costola d'osso, da un fianco all'altro */
 const COST=[[492,1101],[511,1110],[539,1950],[571,2030],[616,2076],[680,2126],[738,2160],[794,2195],[868,2224]].map(([y,x],i)=>[y,i<2?[1860,1905][i]:x]),muro=Y=>tab(COST,Y);
 /* parete piatta in fondo al Ponte di Comando (XW) e porta a due ante per gli Alloggi: mezza larghezza PW, altezza PH */
 const XW=2084,PW=36,PH=60,ORLO=[...FIANCO,...[560,550,540,530,520,511,502,492].map(y=>[muro(y),y])];
 {const P=[],U=[],I=[],n=26,m=8;for(let j=0;j<=n;j++){const Y=868+((NU?700:478)-868)*j/n,X=muro(Y),h=Math.max(4,lat(X,Math.max(Y,yc(X)+4))*.985);for(let i=0;i<=m;i++){const z=h*(i/m*2-1),p=V(X,Math.max(Y,yc(X)+4),z);P.push(p.x,p.y,p.z);U.push(z/420,Y/420);}
   if(j<n)for(let i=0;i<m;i++){const a=j*(m+1)+i,b=a+m+1;I.push(a,a+1,b,a+1,b+1,b);}}Object.assign(mesh(P,U,I,marrone).userData,{dentro:1,tappo:1});}
 /* corrimano: spessore della murata del ponte esterno */
 {const P=[],U=[],I=[],n=30;for(const s of[1,-1]){const o=P.length/3;for(let i=0;i<=n;i++){const x=624+(1100-624)*i/n,Y=ys(x),z=w(x);for(const[z1,Y1]of[[z,Y],[z-14,Y],[z-14,PONTE]]){const p=V(x,Y1,s*z1);P.push(p.x,p.y,p.z);uvd(U,x,Y1+10);}
   if(i<n)for(const j of[0,1]){const a=o+i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4);}}}const M=mesh(P,U,I,pelle);if(NU){const A=[];for(let q=0;q<P.length/3;q++){const i=Math.floor((q%((n+1)*3))/3),j=q%3,x=624+(1100-624)*i/n;A.push(corsa(x),rif(x)-(j?14:0)-(j===2?PONTE-ys(x):0));}segna(M,A);}}
 {const s=14,X=626,P=[],U=[],I=[0,1,2,1,3,2];for(const[Y,z]of[[yb(X),-w(X)],[yb(X),w(X)],[ys(X),-w(X)],[ys(X),w(X)]]){const p=V(X,Y,z);P.push(p.x,p.y,p.z);uvd(U,X+30,Y);}const M=mesh(P,U,I,pelle);if(NU)segna(M,[-w(X),yb(X)-868,w(X),yb(X)-868,-w(X),ys(X)-868,w(X),ys(X)-868]);}

 /* sagome piene del disegno, con lo spessore (polena, osso) */
 function sagoma(L,mezzo,smusso,z=0,mat=pezzi){const P=dt(L),sh=new THREE.Shape(P.map(([x,y])=>new THREE.Vector2(x,-y))),e=new THREE.ExtrudeGeometry(sh,{depth:2*(mezzo-smusso),bevelEnabled:smusso>0,bevelSize:smusso*.5,bevelOffset:-smusso*.5,bevelThickness:smusso,bevelSegments:1});
  const p=e.attributes.position,u=e.attributes.uv;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=-p.getY(i),q=V(X,Y,p.getZ(i)-(mezzo-smusso)+z);u.setXY(i,X/W,1-Y/H);p.setXYZ(i,q.x,q.y,q.z);}
  e.computeVertexNormals();const m=new THREE.Mesh(e,mat);mat.side=THREE.DoubleSide;m.castShadow=true;g.add(m);}
 /* corno curvo: base, punto di mezzo e punta */
 function corno(a,b,c,r,mat,n=7,k=6){if(leggera){n=4;k=4;}else if(NU){n=16;k=12;}const cu=new THREE.QuadraticBezierCurve3(a,b,c),Q=[],U=[],I=[],fr=cu.computeFrenetFrames(n);
  for(let i=0;i<=n;i++){const p=cu.getPoint(i/n),q=r*S*Math.pow(1-i/n,.75)+.0002;for(let j=0;j<k;j++){const t=j/k*Math.PI*2,v=p.clone().addScaledVector(fr.normals[i],Math.cos(t)*q).addScaledVector(fr.binormals[i],Math.sin(t)*q);Q.push(v.x,v.y,v.z);U.push(0,0);}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const A=i*k+j,B=i*k+(j+1)%k;I.push(A,B,A+k,B,B+k,A+k);}return mesh(Q,U,I,mat);}
 /* corazza a sezioni sfaccettate: alto, basso e mezza larghezza lungo la nave (x nel disegno) */
 function corazza(xs,alto,basso,largo,mat,forma=[[0,.1],[.16,.62],[.45,1],[.74,.72],[1,.1]]){const Q=[],U=[],I=[],k=forma.length;for(const s of[1,-1]){const o=Q.length/3;xs.forEach(x=>{const a=tab(alto,x),b=tab(basso,x),l=tab(largo,x);forma.forEach(([t,z])=>{const p=P(x,a+(b-a)*t,s*l*z);Q.push(p.x,p.y,p.z);U.push(0,0);});});
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<k-1;j++){const a=o+i*k+j,b=a+k;I.push(a,b,a+1,a+1,b,b+1);}}
  const n=Q.length/6;for(let i=0;i<xs.length-1;i++)for(const j of[0,k-1]){const a=i*k+j,b=a+n,c=a+k,d=b+k;I.push(a,b,c,b,d,c);}return mesh(Q,U,I,mat);}
 const P=(x,y,z)=>V(...D(x,y),z);
 if(!NU){
 /* testa di ferro: lama verticale davanti, che si allarga nel collo e abbraccia la prua */
 corazza([108,128,150,162,178,195,212,221,232,250,270,300,330,352],[[108,468],[128,458],[150,450],[165,436],[195,410],[212,392],[221,428],[232,462],[250,470],[352,466]],[[108,474],[128,482],[150,502],[160,596],[178,584],[212,566],[232,555],[250,546],[270,540],[352,540]],[[108,6],[150,26],[178,44],[212,60],[250,74],[300,92],[352,122]],nero);
 /* zigomi: due creste che partono dalla lama */
 for(const s of[1,-1]){corno(P(160,474,s*30),P(230,486,s*105),P(330,478,s*150),15,nero);corno(P(166,560,s*26),P(215,540,s*84),P(300,520,s*128),13,nero);
  corno(P(176,440,s*22),P(205,420,s*60),P(240,404,s*70),12,nero);}
 /* gorgiera: piastre di ferro sovrapposte sui fianchi della prua, con le creste che salgono all'indietro */
 {const x0=[330,372,416,462],x1=[388,436,488,556];x0.forEach((a,k)=>{const n=8,Q=[],U=[],I=[],h=22-k*4;for(const s of[1,-1]){const o=Q.length/3;for(let i=0;i<=n;i++){const u=i/n,x=a+(x1[k]-a)*u,X=x*1.8074,Yb=Math.min(yb(X)-4,(560+k*10-46*Math.pow(u,2))*1.8074-60),Ya=ys(X)-8-20*Math.sin(u*Math.PI);
    for(let j=0;j<=4;j++){const Y=Ya+(Yb-Ya)*j/4,z=(Y<ys(X)?w(X):giu(X,Y))+h*(.55+.45*Math.sin(j/4*Math.PI));const p=V(X,Y,s*z);Q.push(p.x,p.y,p.z);U.push(0,0);}}
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){const A=o+i*5+j,B=A+5;I.push(A,B,A+1,A+1,B,B+1);}}mesh(Q,U,I,nero);});
  /* creste */
  for(const s of[1,-1])for(const[a,b,h]of[[340,452,46],[410,548,60]]){const n=10,Q=[],U=[],I=[];for(let i=0;i<=n;i++){const u=i/n,X=(a+(b-a)*u)*1.8074,Y=ys(X)-6,z=w(X)+8,q=h*1.8*Math.pow(u,1.5)*(i===n?1:.92);for(const[dy,dz]of[[14,12],[-q,16+q*.25],[14,-8]]){const p=V(X+(dy<0?q*.55:0),Y+dy,s*(z+dz));Q.push(p.x,p.y,p.z);U.push(0,0);}
     if(i<n){const A=i*3;for(const j of[0,1])I.push(A+j,A+j+3,A+j+1,A+j+1,A+j+3,A+j+4);}}const A=n*3;I.push(A,A+1,A+2);mesh(Q,U,I,nero);}}
 }
 /* vertebre d'osso sotto la prua */
 {const VE=[[352,541],[392,552],[430,572],[466,597],[500,626],[532,655],[562,686],[592,716],[618,742]];VE.forEach(([x,y],k)=>{const a=k<VE.length-1?VE[k+1]:[x+26,y+24],an=Math.atan2(a[1]-y,a[0]-x),L=48,q=(x,y,z)=>{const c=Math.cos(an),d=Math.sin(an);return[x*c-y*d,x*d+y*c,z];};
   const F=[[-26,-15,30+k*5],[26,-17,34+k*5],[20,16,24+k*3],[4,26+k,9],[-20,14,22+k*3]],Q=[],U=[],I=[];const[X,Y]=D(x,y);for(const s of[1,-1])F.forEach(([a,b,z])=>{const[i,j]=q(a*1.9,b*1.9,z);const p=V(X+i,Y+j,s*z);Q.push(p.x,p.y,p.z);U.push(0,0);});
   for(let j=0;j<5;j++){const n=(j+1)%5;I.push(j,n,j+5,n,n+5,j+5);}I.push(0,1,2,0,2,3,0,3,4,5,7,6,5,8,7,5,9,8);mesh(Q,U,I,osso);});
  /* zanne che abbracciano lo scafo */
  for(const s of[1,-1])for(const[x,y,l,r]of[[420,560,54,10],[456,586,70,12],[494,614,120,16],[532,648,88,14],[566,684,138,18]]){const[X,Y]=D(x,y),z=giu(X+40,Y-60);corno(V(X,Y,s*34),V(X+10,Y-10,s*(z+70)),V(X+l*1.15,Y-l*1.35,s*(giu(Math.min(2000,X+l),Y-l)+62)),r*1.5,osso);}}
 /* mascella: due lastre d'osso a V attorno alla chiglia, con le punte all'indietro */
 function mascella(xs,alto,basso,sp){const Q=[],U=[],I=[],k=4;for(const s of[1,-1]){const o=Q.length/3;xs.forEach(x=>{const a=tab(alto,x),b=tab(basso,x),X=x*1.8074,Y0=a*1.8074-60,zz=giu(X,Math.min(Y0,yb(X)-6))+sp;for(let j=0;j<=k;j++){const t=j/k,p=P(x,a+(b-a)*t,s*(zz*(1-t)+8*t)*(1+.12*Math.sin(t*Math.PI)));Q.push(p.x,p.y,p.z);U.push(0,0);}});
   for(let i=0;i<xs.length-1;i++)for(let j=0;j<k;j++){const a=o+i*(k+1)+j,b=a+k+1;I.push(a,b,a+1,a+1,b,b+1);}}
  const n=Q.length/6;for(let i=0;i<xs.length-1;i++)for(const j of[0,k]){const a=i*(k+1)+j;I.push(a,a+n,a+k+1,a+n,a+n+k+1,a+k+1);}for(let j=0;j<k;j++)for(const a of[j,(xs.length-1)*(k+1)+j])I.push(a,a+n,a+1,a+n,a+n+1,a+1);mesh(Q,U,I,osso);}
 mascella([600,612,630,652,676,700,722,740,752],[[600,768],[612,748],[640,712],[676,724],[700,722],[722,734],[752,742]],[[600,772],[612,846],[676,810],[722,786],[740,768],[752,744]],30);
 mascella([688,700,725,755,785,812,832],[[688,760],[725,746],[785,736],[812,730],[832,742]],[[688,806],[700,830],[755,806],[812,782],[832,746]],20);
 /* tubo che segue dei punti nello spazio, più sottile in cima */
 function tubo(A,B,r0,r1,mat,lati=8){if(NU&&mat===legno&&Math.max(r0,r1)>5)lati=16;if(leggera)lati=lati>7?5:lati>4?4:3;const d=B.clone().sub(A),c=new THREE.CylinderGeometry(r1*S,r0*S,d.length(),lati),m=new THREE.Mesh(c,mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;g.add(m);}
 tubo(P(175,470,0),P(-10,465.5,0),11,4,legno,6);

 /* misura un reticolo di righe x colonne (due lati) lungo la sua superficie, dal colmo in giù */
 const stendi=(M,R,C)=>{const q=M.geometry.attributes.position,A=new Float32Array(q.count*2),d=(a,b)=>Math.hypot(q.getX(a)-q.getX(b),q.getY(a)-q.getY(b),q.getZ(a)-q.getZ(b))/S;for(let o=0;o<q.count;o+=R*C)for(let i=0;i<R;i++){let l=0;for(let j=C-1;j>=0;j--){const a=o+i*C+j;if(j<C-1)l+=d(a,a+1);A[a*2]=1440-q.getZ(a)/S;A[a*2+1]=l;}}segna(M,A);};
 if(!NU){
 /* tettuccio a pinna: colmo e bordo del disegno, più largo verso poppa */
 {const SU=dt([[776,303],[850,267],[935,247],[1010,236],[1090,233.5],[1160,239],[1233,254]]),GI=dt([[776,304],[820,307],[880,300],[930,291],[1000,292],[1060,293],[1116,309],[1180,281],[1233,255]]),LP=dt([[776,0]]).length&&[[1402,0],[1470,110],[1600,215],[1750,330],[1900,388],[2017,405],[2100,330],[2170,180],[2229,0]];
  const Q=[],U=[],I=[],n=60,k=8;for(const s of[1,-1]){const o=Q.length/3;for(let i=0;i<=n;i++){const x=1403+(2227-1403)*i/n,a=tab(SU,x),b=tab(GI,x),l=tab(LP,x);for(let j=0;j<=k;j++){const t=j/k,z=l*Math.sin(t*Math.PI/2),Y=b+(a-b)*Math.cos(t*Math.PI/2);const p=V(x,Y+34*Math.pow(t,3)*Math.abs(Math.sin((x-1403)/824*Math.PI*6)),s*z);Q.push(p.x,p.y,p.z);uvd(U,x,a+(b-a)*(.3+.62*(1-Math.cos(t*Math.PI/2))));}}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=o+i*(k+1)+j,b=a+k+1;s>0?I.push(a,b,a+1,a+1,b,b+1):I.push(a,a+1,b,a+1,b+1,b);}}
  {const M=mesh(Q,U,I,telo);if(NU)stendi(M,n+1,k+1);}
  const Q2=[],U2=[],I2=[];for(let i=0;i<=n;i++){const x=1403+(2227-1403)*i/n;for(const s of[1,-1]){const p=V(x,tab(GI,x),s*tab(LP,x));Q2.push(p.x,p.y,p.z);uvd(U2,x,tab(SU,x)+20);}if(i<n){const a=i*2;I2.push(a,a+1,a+2,a+1,a+3,a+2);}}{const M=mesh(Q2,U2,I2,telo);if(NU){const A=[];for(let i=0;i<Q2.length/3;i++)A.push(-Q2[i*3+2]/S,Q2[i*3]/S);segna(M,A);}}}

 /* tetto di poppa: un guscio staccato dalla parete, che sporge ai fianchi (LATO) e dietro (DIETRO) */
 {const LATO=48,DIETRO=95,GR=dt([[1150,389],[1260,389],[1330,391],[1375,397],[1406,404],[1504,387]]),n=leggera?30:70,k=leggera?6:10,Q=[],U=[],I=[];
  for(const s of[1,-1]){const o=Q.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=k+2;j++){const t=Math.max(0,j-2)/k,x0=2096-120*Math.sin(t*Math.PI/2),x=x0+(2717-x0)*Math.sin(i/n*Math.PI/2),d=(w(Math.min(2717.5,x+3))-w(x-3))/6,l=Math.hypot(d,1),nx=-d/l,nz=1/l,sp=LATO*nz+DIETRO*Math.max(0,nx);
    const g0=Math.min(tab(GR,x),ys(x)-1),Yg=g0+(yc(x)-g0)*Math.sin(t*Math.PI/2),z=t===1?0:su(x,Yg),q=w(x)>1?z/w(x):0,ond=t<.35?10*Math.abs(Math.sin(i*.55))*(1-t/.35):0;
    /* j=0 sotto la gronda contro la parete, j=1 bordo basso, poi la falda fino al colmo */
    const fuori=j===0?0:1,X=x+Math.max(0,nx)*sp*fuori,Z=i===n?0:Math.max(0,z+nz*sp*Math.min(1,q*1.15)*fuori),Yy=j===0?Yg+4:j===1?Yg+22+ond:Yg-8+ond;const p=V(X,Yy,s*(t===1?0:Z));Q.push(p.x,p.y,p.z);uvd(U,Math.min(x,2690),Math.min(Yg-14,g0-14)+(t===1?12:0));}
   const m=k+3;for(let i=0;i<n;i++)for(let j=0;j<k+2;j++){const a=o+i*m+j,b=a+m;s>0?I.push(a,a+1,b,a+1,b+1,b):I.push(a,b,a+1,a+1,b,b+1);}}
  const M=mesh(Q,U,I,telo);if(NU)stendi(M,n+1,k+3);}

 }else esterno({THREE,S,V,D,tab,w,ys,yb,yc,su,giu,lat,mesh,tubo,corda,ferro,nero,intaglio,telo,legno,cuoio:pelleScura,g});
 /* lastra in rilievo appoggiata allo scafo, dai quattro angoli visti di lato */
 function lastra(q,alto,s){const n=leggera?1:5,Q=[],U=[],I=[];
  const pt=(u,v,h)=>{const x=(q[0][0]*(1-u)+q[1][0]*u)*(1-v)+(q[3][0]*(1-u)+q[2][0]*u)*v,Y=(q[0][1]*(1-u)+q[1][1]*u)*(1-v)+(q[3][1]*(1-u)+q[2][1]*u)*v,p=V(x,Y,s*(lat(x,Y)+h));Q.push(p.x,p.y,p.z);uvd(U,x,Y);};
  for(let i=0;i<=n;i++){const u=i/n;pt(u,0,-14);pt(u,0,alto);pt(u,.5,alto+3);pt(u,1,alto);pt(u,1,-14);}
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j,b=a+5;I.push(a,b,a+1,a+1,b,b+1);}
  for(const o of[0,n*5])I.push(o,o+1,o+3,o,o+3,o+4,o+1,o+2,o+3);
  let b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(NU){const lu=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),A=[],B=[];for(let i=0;i<=n;i++)for(const t of[0,.12,.5,.88,1]){A.push(i/n*lu,t);B.push(lu);}b.setAttribute('aS',new THREE.Float32BufferAttribute(A,2));b.setAttribute('aM',new THREE.Float32BufferAttribute(B,1));}b.setIndex(I);if(NU){b=b.toNonIndexed();b.computeVertexNormals();}const m=new THREE.Mesh(b,pezzi);m.castShadow=true;pezzi.side=THREE.DoubleSide;g.add(m);}
 function piastre(L,h){const Pp=dt(L),o=[];for(let i=0;i<Pp.length-1;i++){let a=Pp[i],b=Pp[i+1];const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],w0=h[i]*1.8,w1=w0*(i%2?1:1.22);
   if(i)a=[a[0]-t[0]*7,a[1]-t[1]*7];b=[b[0]+t[0]*7,b[1]+t[1]*7];o.push([[a[0]+n[0]*w0,a[1]+n[1]*w0],[b[0]+n[0]*w1,b[1]+n[1]*w1],[b[0]-n[0]*w0,b[1]-n[1]*w0],[a[0]-n[0]*w1,a[1]-n[1]*w1]]);}return o;}
 const VS=[[600,588],[682,594],[757,594],[842,603],[913,602],[987,609],[1046,604],[1084,622],[1103,649],[1108,684]],VG=[[604,591],[672,607],[748,621],[812,638],[868,646],[880,667],[917,674],[938,706]];
 const fasce=[[[917,679],[945,707],[968,707],[942,673]],[[945,707],[980,757],[1003,752],[968,707]],[[1092,675],[1128,712],[1146,710],[1118,677]],[[1128,712],[1150,747],[1168,745],[1146,710]]].map(q=>q.map(([x,y])=>D(x,y)));
 for(const s of[1,-1]){piastre(VS,[5,8,8,11,11,14,14,13,14]).forEach((q,i)=>lastra(q,i%2?20:27,s));piastre(VG,[5,7,8,8,9,11,11]).forEach((q,i)=>lastra(q,i%2?18:25,s));fasce.forEach(q=>lastra(q,20,s));}

 /* costola d'osso: segue la curva dietro il vetro e poi il bordo della cupola, sui due fianchi */
 {const dia=[[1231,494],[1228,462],[1224,430]];
  const A=[[856,494],[850,455],[840,425],[822,397],[805,370],[780,337],[757,311]].map(([x,y])=>[593+(x-253)*1.0575,514+(y-466)*1.0575]).concat([[1112,331],[1090,316],[1062,303],[1020,299],[960,299],[920,304],[892,311]]);
  const cr=new THREE.CatmullRomCurve3(A.map(([x,y])=>new THREE.Vector3(x,y,0)),false,'centripetal'),N=64;
  for(const s of[1,-1]){const Q=[],U=[],I=[];let pre=null;const C=[];for(let i=0;i<=N;i++){const c=cr.getPoint(i/N),[X,Y]=D(c.x,c.y);C.push([X,Y,Math.max(8,lat(X,Math.max(Y,yc(X)+6)))]);}
   C.forEach(([X,Y,z],i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(N,i+1)],t=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...t)||1,n=[-t[1]/l,t[0]/l],r=(i>42?15:26)*(1+.16*Math.sin(i*1.5));
    for(const[k,h]of[[-1,-10],[-1,16],[0,30],[1,16],[1,-10]]){const p=V(X+n[0]*r*k,Y+n[1]*r*k,s*(z+h));Q.push(p.x,p.y,p.z);uvd(U,X+n[0]*r*k*.42,Y+n[1]*r*k*.42);}
    if(i<N)for(let j=0;j<4;j++){const a=i*5+j,b=a+5;I.push(a,b,a+1,a+1,b,b+1);}});
   I.push(0,1,3,0,3,4,1,2,3);const M=mesh(Q,U,I,costa);if(NU){const A=[];let l=0;C.forEach(([X,Y,z],i)=>{if(i)l+=Math.hypot(X-C[i-1][0],Y-C[i-1][1]);for(const v of[0,22,50,78,100])A.push(l,v);});segna(M,A);}}}

 /* spine e testa della fascia di metallo */
 for(const s of[1,-1]){for(const[x,y,l,r]of NU?[[934,588,50,13],[1006,588,74,16],[1066,584,108,20]]:[[846,592,30,13],[916,590,44,15],[988,592,58,17],[1050,586,84,20],[1094,618,70,17]]){const[X,Y]=D(x,y),z=lat(X,Y);corno(V(X-14,Y+12,s*(z+6)),V(X+6,Y-l*.5,s*(z+26)),V(X+l*.9,Y-l*1.15,s*(z+34)),r*1.5,ferro);}
  const[X,Y]=D(606,590);lastra([[X-34,Y-34],[X+34,Y-30],[X+34,Y+30],[X-34,Y+28]],30,s);}
 /* tela nera strappata */
 const tela=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');let q=11;const r=()=>(q=(q*16807)%2147483647)/2147483647;x.fillStyle='#363c3b';x.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){const a=r();x.strokeStyle=a<.5?'rgba(18,21,21,.16)':'rgba(120,130,126,.10)';x.lineWidth=.6+r()*2;const u=r()*512,v=r()*512,l=40+r()*160;x.beginPath();x.moveTo(256+(u-256)*(v/512),v);x.lineTo(256+(u-256)*Math.min(1,(v+l)/512),v+l);x.stroke();}
  for(const v of[150,290,410]){x.strokeStyle='rgba(12,14,14,.55)';x.lineWidth=2.5;x.beginPath();x.moveTo(0,v);x.quadraticCurveTo(256,v-26,512,v);x.stroke();}
  x.globalCompositeOperation='destination-out';for(let i=0;i<17;i++){const u=r()*512,l=8+r()*(i%5?20:78),b=5+r()*15;x.beginPath();x.moveTo(u-b,513);x.lineTo(u-b*.3,512-l*.5);x.lineTo(u+r()*8-4,512-l);x.lineTo(u+b*.5,512-l*.4);x.lineTo(u+b,513);x.fill();}
  for(let i=0;i<4;i++){const u=60+r()*390,v=300+r()*170,b=4+r()*11;x.beginPath();x.moveTo(u-b,v);x.lineTo(u,v-b*1.8);x.lineTo(u+b*.8,v-b*.2);x.lineTo(u+b*.2,v+b*1.3);x.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;})();
 const vela=st({map:tela,alphaTest:.5,side:THREE.DoubleSide});if(NU)veste(vela,'vela');
 /* ala di vela: aste che si aprono a ventaglio dalla radice, tela tesa in mezzo con l'orlo ad arco */
 function ala(R,T,arco,gonfia,r0){const n=leggera?6:10,k=leggera?5:9,D3=T.map(t=>t.clone().sub(R));
  const pt=(a,u,v)=>{const A=D3[a],B=D3[a+1],N=A.clone().cross(B).normalize(),d=A.clone().lerp(B,u).normalize(),l=A.length()*(1-u)+B.length()*u;return R.clone().addScaledVector(d,v*l*(.96-arco*Math.sin(Math.PI*u))).addScaledVector(N,Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,v*.9))*gonfia*l);};
  for(let a=0;a<T.length-1;a++){const Q=[],U=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const p=pt(a,i/n,j/k);Q.push(p.x,p.y,p.z);U.push(i/n,1-j/k);}
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){const o=i*(k+1)+j,b=o+k+1;I.push(o,b,o+1,o+1,b,b+1);}mesh(Q,U,I,vela);}
  T.forEach((t,i)=>{const da=i>0&&i<T.length-1?.9:0;tubo(D3[i].clone().multiplyScalar(da).add(R),D3[i].clone().multiplyScalar(1.05).add(R),r0[i]*(1-.62*da/1.05),r0[i]*.38,legno,7);});
  /* sopra le aste interne la tela continua, sui due lati, e le nasconde: dal legno spunta solo la punta */
  for(let a=1;a<T.length-1;a++){const L=D3[a].length(),dir=D3[a].clone().normalize(),m=leggera?5:12,q=leggera?5:9;for(const s of[1,-1]){const Q=[],U=[],I=[];
    for(let i=0;i<=m;i++){const v=.02+.975*i/m,rr=(r0[a]*(1-.62*v*.96/1.05)+5)*S,e=Math.min(.46,4*rr/(v*L*.62)),A=pt(a-1,1-e,v),B=pt(a,e,v),C=R.clone().addScaledVector(dir,v*L*.96),N=B.clone().sub(A).cross(dir).normalize();
     for(let j=0;j<=q;j++){const f=j/q*2-1,h=(1-f*f)*1.75,p=f<0?C.clone().lerp(A,-f):C.clone().lerp(B,f);p.addScaledVector(N,s*rr*(h+.03));Q.push(p.x,p.y,p.z);U.push(.5+f*e,.98-v*.72);}}
    for(let i=0;i<m;i++)for(let j=0;j<q;j++){const o=i*(q+1)+j,b=o+q+1;I.push(o,b,o+1,o+1,b,b+1);}mesh(Q,U,I,vela);}}}
 const funi=[],fune=(a,b)=>funi.push([a,b]);
 /* albero maestro, inclinato all'indietro, con il pennone d'appoggio */
 const base=P(1218,284,0),cima=V(3130,-150,0);tubo(base,cima,42,15,legno,9);
 for(const t of[.3,.62,.93]){const p=base.clone().lerp(cima,t),q=base.clone().lerp(cima,t+.022);tubo(p,q,(42-27*t)*1.14,(42-27*t)*1.1,corda,9);}
 tubo(V(1900,470,0),V(2560,-120,0),17,9,legno,7);tubo(V(2550,-110,0),base.clone().lerp(cima,.5),9,9,legno,6);
 const pr=NU?P(211,371,0):P(212,392,0);
 for(const s of[1,-1]){
  /* ala alta: dalla murata di poppa, in fuori e verso l'alto */
  const Xr=2380,Yr=700,R=V(Xr,Yr,s*(lat(Xr,Yr)+78)),T=[V(2330,-330,s*760),V(2790,-250,s*1020),V(3240,240,s*1250),V(3190,760,s*1180)];
  ala(R,T,.2,.08,[26,24,24,28]);
  const perno=(X,Y,d)=>{const z=lat(X,Y);for(const[r,h,o]of[[62,20,4],[44,44,22],[28,60,46],[24,50,78]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r*S,r*1.12*S,h*S,10),ferro);m.rotation.z=-s*Math.PI/2;m.position.copy(V(X,Y,s*(z+o)));m.castShadow=true;g.add(m);}};
  perno(Xr,Yr);perno(2098,1204);
  /* ala bassa: l'asta del disegno, più lunga, con la tela che le sta dietro */
  const z=lat(2098,1204),R2=V(2098,1204,s*(z+50)),T2=[V(2640,1900,s*(z+560)),V(3010,1640,s*(z+560)),V(3000,1280,s*(z+330))];
  ala(R2,T2,.2,.05,[36,17,13]);
  T.forEach((t,i)=>{fune(t,i?T[i-1]:cima);});fune(T[1],cima);fune(T2[0],T2[1]);fune(T2[0],V(1500,1290,s*60));fune(T[0],V(1500,497,s*105));fune(T[3],T2[2]);
  if(RB>=40)tubo(P(1385,660,s*46),P(1500,747,s*70),12,5,legno,5);
  /* parapetto di corda a poppa e a prua */
  let pre=null;const NP=RB<40?34:19;for(let i=0;i<=NP;i++){const Xa=NU?642:700,X=Xa+((NU?1784:1846)-Xa)*i/NP,p0=V(X,ys(X)+3,s*(w(X)-9)),p1=V(X,Math.min(ys(X)-(RB-2),PONTE-RB),s*(w(X)-7));tubo(p0,p1,RB<40?2.8:5,RB<40?2.5:4.5,legno,5);if(pre)tubo(pre,p1,RB<40?3.2:5.5,RB<40?3.2:5.5,legno,5);pre=p1;}
  /* bordo di legno nero lungo la curva del fianco rialzato */
  {const cv=new THREE.CatmullRomCurve3(FIANCO.map(([x,y])=>new THREE.Vector3(x,y,0)),false,'centripetal'),Q=[],U=[],I=[],n=48;for(let i=0;i<=n;i++){const a=cv.getPoint(i/n),t=cv.getTangent(i/n),nx=t.y,ny=-t.x,z=lat(a.x,a.y);for(const[o,h]of[[-9,7],[7,7],[7,-14],[-9,-14]]){const p=V(a.x+nx*o,a.y+ny*o,s*(z+h));Q.push(p.x,p.y,p.z);U.push(0,0);}if(i<n)for(let j=0;j<4;j++){const c=i*4+j,e=i*4+(j+1)%4;I.push(c,e,c+4,e,e+4,c+4);}}mesh(Q,U,I,bordoNero);}
  /* zoccolo d'ottone del vetro, e la porta in fondo al corridoio */
  let q=null;const nz=giri(44);const LX=[1554,1606];for(let i=0;i<=nz;i++){const X=1072+(2230-1072)*Math.pow(i/nz,1.8);if((X<1542||X>1618)&&!(NU&&X>1880))LX.push(X);}LX.sort((a,b)=>a-b);for(const X of LX){const p=V(X,PONTE-4,s*lv(X));if(q&&X!==1606)tubo(q,p,6,6,ottone,5);q=p;}   /* interrotto davanti alla porta */
  const hp=52,zp=(X,Y)=>{const u=(PONTE-Y)/(PONTE-yc(X)-5);return lv(X)*Math.pow(1-Math.pow(Math.max(0,u),2.3),1/2.1);},ap=[1554,1606];
  /* telaio della porta: sta nel vetro, ne segue la curva, ed e' un pezzo solo con zoccolo e architrave */
  {const pz=(X,Y,l,al,sp,mt)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sp*S,al*S,l*S),mt);o.position.copy(V(X,Y,s*zp(X,Math.min(PONTE,Y))));const d=6,i=Math.atan2(zp(X,Math.min(PONTE,Y+d))-zp(X,Math.max(PONTE-hp-14,Y-d)),2*d);o.rotation.x=0;o.rotation.z=s*i;o.castShadow=true;g.add(o);};
   for(const X of ap){let q=null;for(let i=0;i<=8;i++){const Y=PONTE-hp*i/8,p=V(X,Y,s*zp(X,Y));if(q)tubo(q,p,4.6,4.6,ottone,10);q=p;}pz(X,PONTE-5,13,13,15,ottone);pz(X,PONTE-hp,11.5,11.5,11.5,ottone);}
   let q=null;for(let i=0;i<=5;i++){const X=ap[0]+(ap[1]-ap[0])*i/5,p=V(X,PONTE-hp,s*zp(X,PONTE-hp));if(q)tubo(q,p,4.6,4.6,ottone,10);q=p;}
   /* guarnizione: un listello sottile che prosegue nel vetro, all'altezza dell'architrave, da una porta fino all'altra passando per la punta */
   q=null;const L=[];for(let i=0;i<=46;i++){const X=1097+(1554-1097)*i/46;L.push(X);}for(const X of[...L]){const Y=Math.max(PONTE-hp,yc(X)+9),p=V(X,Y,s*zp(X,Y));if(q)tubo(q,p,1.7,1.7,ottone,6);q=p;}
   q=null;for(let i=0;i<=26;i++){const X=1606+(1880-1606)*i/26,Y=PONTE-hp,p=V(X,Y,s*zp(X,Y));if(q)tubo(q,p,1.7,1.7,ottone,6);q=p;}}
  const Qp=[],Up=[],Ip=[],np=7;for(let k=0;k<=np;k++){const Y=PONTE-hp*k/np;for(let c=0;c<=4;c++){const X=ap[0]+(ap[1]-ap[0])*c/4,p=V(X,Y,s*(zp(X,Y)-2));Qp.push(p.x,p.y,p.z);Up.push(Y/420,X/420);if(k<np&&c<4){const a=k*5+c;Ip.push(a,a+1,a+5,a+1,a+6,a+5);}}}mesh(Qp,Up,Ip,marrone).userData.tappo=1;
  {const X=ap[1]-9,Y=PONTE-24,m=new THREE.Mesh(new THREE.SphereGeometry(2.6*S,6,5),ottone);m.position.copy(V(X,Y,s*(zp(X,Y)+2)));m.userData.tappo=1;g.add(m);}}
 /* un solo arco di legno appoggiato al vetro: ne segue la curva da un fianco all'altro e regge la punta del tettuccio */
 {const A=[],n=14;for(let i=-n;i<=n;i++){const t=1-Math.abs(i)/n,u=Math.sin(t*Math.PI/2),X=1470+290*u,Y=PONTE-(PONTE-yc(X)-5)*u,z=i===0?0:lv(X)*Math.pow(1-Math.pow(u,2.3),1/2.1);A.push(V(X,Y-9*u,Math.sign(i)*(z+9*(1-u*.6)*(i?1:0))));}
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A),giri(64),10*S,leggera?5:7,false),legno);m.castShadow=true;g.add(m);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.BoxGeometry(26*S,14*S,34*S),ottone);m.position.copy(V(1470,PONTE-7,s*(lv(1470)+9)));g.add(m);}}
 /* deriva sotto la chiglia */
 ala(V(2060,1262,0),[V(2075,1800,0),V(2400,1610,0),V(2560,1330,0)],.22,.02,[17,9,9]);
 fune(cima,pr);
 funi.forEach(([a,b])=>tubo(a,b,2.2,2.2,corda,4));
 g.children.forEach(m=>{if(!m.userData.dentro)m.userData.fuori=1;});
 /* sotto il vetro: Sala Mappe, Ponte di Comando e inizio della Mensa. Piante da js/nave-mappe.js e js/nave-ponte.js del sito,
    altezze e posizioni dalla sezione di fianco della nave */
 {const scuro=st({color:0x4f3320,flatShading:true,side:THREE.DoubleSide}),cuoio=st({color:0x6a4526,flatShading:true}),buio=st({color:0x0e0b09}),rosso=st({color:0x7a2a22,flatShading:true,side:THREE.DoubleSide}),plancia=st({color:0x2a2f36,flatShading:true,roughness:.6}),
   luceM=(c,e=.9)=>st({color:c,emissive:c,emissiveIntensity:e}),blu=luceM(0x3fa9d6),verde=luceM(0x5fd0a0),ambra=luceM(0xffb24d,1);
  const box=(X0,X1,Y0,Y1,z0,z1,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(z1-z0)*S,Math.abs(Y1-Y0)*S,(lx(X1)-lx(X0))*S),mat);m.position.copy(V((X0+X1)/2,(Y0+Y1)/2,(z0+z1)/2));m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const cil=(X,Y0,Y1,z,r0,r1,mat,n=10)=>tubo(V(X,Y1,z),V(X,Y0,z),r1,r0,mat,n);
  /* larghezza libera dentro il vetro a una certa altezza */
  const dentro=(X,Y)=>{const u=Math.max(0,Math.min(1,(PONTE-Y)/(PONTE-yc(X)-5)));return lv(X)*Math.pow(1-Math.pow(u,2.3),1/2.1);};
  g.userData.dentro=dentro;if(NU){veste(scuro,'mobile',0x5a3d28);veste(cuoio,'mobile',0x7a5234);veste(rosso,'damasco',0x5c1b1a);}
  /* pavimento o tappeto: mezza larghezza m(X) da X0 a X1, spessore sotto */
  const piano=(X0,X1,Y,sp,m,mat,n=18)=>{const Q=[],U=[],I=[];for(let i=0;i<=n;i++){const X=X0+(X1-X0)*i/n,h=m(X);for(const[z,y]of[[-h,Y],[h,Y],[h,Y+sp],[-h,Y+sp]]){const p=V(X,y,z);Q.push(p.x,p.y,p.z);U.push(X/420,(z+y)/420);}
     if(i<n)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;I.push(a,b,a+4,b,b+4,a+4);}}I.push(0,2,1,0,3,2);const e=n*4;I.push(e,e+1,e+2,e,e+2,e+3);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setIndex(I);const G=geo.toNonIndexed();G.computeVertexNormals();G.setIndex([...Array(G.attributes.position.count).keys()]);const M=new THREE.Mesh(G,mat);M.castShadow=M.receiveShadow=true;g.add(M);};
  /* anello piatto (tavolo, bordi d'oro) */
  const anello=(X,Y,r0,r1,h,mat,n=36)=>{n=Math.max(48,Math.round(r1*.8));const L=[[r0,0],[r1,0],[r1,h],[r0,h],[r0,0]].map(([r,y])=>new THREE.Vector2(r*S,-y*S)),m=new THREE.Mesh(new THREE.LatheGeometry(L,n),mat);mat.side=THREE.DoubleSide;m.position.copy(V(X,Y,0));m.castShadow=true;g.add(m);};
  /* seduta con schienale; verso = direzione in cui guarda chi è seduto (nel piano X,z) */
  /* lanterna: vetro acceso con cappello, base e gabbia d'ottone */
  const lanterna=(X,Y,z,r)=>{if(MODELLI.pronti){const gl=new THREE.Mesh(new THREE.SphereGeometry(r*.44*S,12,10),ambra);gl.scale.y=1.15;gl.position.copy(V(X,Y+r*.05,z));g.add(gl);const m=new THREE.Mesh(MODELLI.geo('Lantern_01'),MODELLI.mat);m.scale.setScalar(r*3.3/MODELLI.mis('Lantern_01')[1]*S);m.position.copy(V(X,Y+r*1.25,z));m.castShadow=true;g.add(m);return;}const L=(P,mt)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(P.map(([a,b])=>new THREE.Vector2(Math.max(.001,a)*r*S,b*r*S)),12),mt);m.position.copy(V(X,Y,z));g.add(m);};L([[0,-.9],[.46,-.9],[.62,-.45],[.62,.25],[.43,.8],[0,.82]],ambra);L([[0,-1.25],[.78,-1.25],[.78,-1.05],[.5,-.87],[0,-.87]],ottone);L([[.8,.72],[.6,1.0],[.2,1.35],[.2,1.5],[0,1.5]],ottone);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;tubo(V(X+Math.cos(a)*.7*r,Y+.95*r,z+Math.sin(a)*.7*r),V(X+Math.cos(a)*.7*r,Y-.72*r,z+Math.sin(a)*.7*r),.07*r,.07*r,ottone,5);}};
  let nSedia=0;const seduta=(X,Y,z,dx,dz,mat,k=1)=>{const i=g.children.length;seduta_(X,Y,z,dx,dz,mat,k);if(X>1650)return;/* le tre poltroncine del Ponte di Comando sono avvitate al pavimento */nSedia++;for(const o of g.children.slice(i)){o.userData.corpo=nSedia;o.userData.an=Math.atan2(dz,-dx);}},seduta_=(X,Y,z,dx,dz,mat,k=1)=>{const G=new THREE.Group(),a=(w,h,d,x,y,q)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S*k,h*S*k,d*S*k),mat);m.position.set(x*S*k,y*S*k,q*S*k);m.castShadow=true;m.position.applyAxisAngle(new THREE.Vector3(0,1,0),an);m.rotation.y=an;m.position.add(V(X,Y,z));g.add(m);},an=Math.atan2(dz,-dx);
   if(MODELLI.pronti&&NU&&X<1650){const q=12.2/.47/.92,m=new THREE.Mesh(MODELLI.geo('gallinera_chair'),MODELLI.mat);m.scale.setScalar(q*S);m.rotation.y=an;m.position.copy(V(X,Y,z));m.castShadow=m.receiveShadow=true;g.add(m);return;}
   if(NU){/* sedia con schienale a stecche e cuscino */
    const M=(ge,x,y,q,mt)=>{const m=new THREE.Mesh(ge,mt);m.position.set(x*S*k,y*S*k,q*S*k).applyAxisAngle(new THREE.Vector3(0,1,0),an);m.rotation.y=an;m.position.add(V(X,Y,z));m.castShadow=true;g.add(m);},P=(x,y0,y1,q,r0,r1)=>M(new THREE.CylinderGeometry(r1*S*k,r0*S*k,(y1-y0)*S*k,8),x,(y0+y1)/2,q,scuro);
    for(const x of[-10.5,10.5]){P(x,0,15,9,1.4,2.1);P(x,0,45,-9.5,1.4,1.7);const m=new THREE.SphereGeometry(2.2*S*k,8,6);M(m,x,45.6,-9.5,ottone);P(x,15,26,9,1.3,1.3);M(new THREE.BoxGeometry(3.4*S*k,1.8*S*k,21*S*k),x,27,0,scuro);M(new THREE.BoxGeometry(1.6*S*k,1.6*S*k,17*S*k),x,6,0,scuro);}
    a(25,3,22.5,0,16,0);M(new THREE.CylinderGeometry(.96,1,1,20),0,18.7,0,rosso);g.children[g.children.length-1].scale.set(11.4*S*k,2.8*S*k,10.4*S*k);
    a(20,4.5,2,0,41.5,-9.6);a(20,2.6,1.8,0,22.5,-9.6);for(const x of[-6.4,-2.2,2.2,6.4])M(new THREE.BoxGeometry(2.2*S*k,17*S*k,1.2*S*k),x,31.5,-9.6,scuro);return;}
   a(24,5,22,0,17,0);a(24,24,5,0,30,-10);if(leggera){a(20,16,16,0,8,0);return;}a(5,16,5,-9,8,-8);a(5,16,5,9,8,-8);a(5,16,5,-9,8,8);a(5,16,5,9,8,8);};

  /* --- Sala Mappe: tavolo rotondo da dodici posti, bucato al centro, con il globo --- */
  let i0=g.children.length;
  /* rimpicciolisce i pezzi aggiunti da i0 in poi attorno a un punto */
  const riduci=(i0,X,Y,z,k)=>{const A=V(X,Y,z);for(const m of g.children.slice(i0)){m.position.sub(A).multiplyScalar(k).add(A);m.scale.multiplyScalar(k);}};
  const TX=1440;anello(TX,850,66,98,4,scuro,48);anello(TX,849.4,92,95,1,ottone,48);anello(TX,849.4,69,71.5,1,ottone,48);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;cil(TX+Math.cos(a)*82,853,868,Math.sin(a)*82,3.5,3.5,scuro,6);}
  for(let i=0;i<12;i++){const a=i*Math.PI/6+Math.PI/12,c=Math.cos(a),d=Math.sin(a);seduta(TX+c*117,868,d*117,-c,-d,cuoio,.66);}
  for(const gr of[150,318]){const a=gr*Math.PI/180,q=V(TX+Math.cos(a)*82,848.6,Math.sin(a)*82),m=new THREE.Mesh(new THREE.TorusGeometry(4*S,.7*S,5,14),ottone);m.rotation.x=Math.PI/2;m.position.copy(q);g.add(m);}
  riduci(i0,TX,868,0,.92);
  {const P0=V(TX,781,0);g.userData.globo={P0,R:35*S,yb:V(TX,865,0).y};
   anello(TX,864.6,0,30,1.2,ottone,40);anello(TX,863.6,14,17,1,scuro,40);
   for(const[rx,ry]of[[0,0],[Math.PI/2,0],[0,Math.PI/2]]){const o=new THREE.Mesh(new THREE.TorusGeometry((41.5+(rx?0:ry?1.8:-1.6))*S,1.35*S,8,72),ottone);o.rotation.set(rx,ry,.35);o.position.copy(P0);g.add(o);}}
  /* tappeto sotto il tavolo */
  {const m=new THREE.Mesh(new THREE.CylinderGeometry(126*S,126*S,1.2*S,96),rosso);m.position.copy(V(TX,866.6,0));m.receiveShadow=true;g.add(m);anello(TX,865.4,116,120,1.2,ottone,40);}

  /* --- le due scale lungo le pareti: a giorno, con un pianerottolo a metà. Reggono il Ponte di Comando insieme al muro di fondo --- */
  /* SX: dove finisce la seconda rampa. Nella nave da visitare è più lunga: 35 gradi e gradini veri (21 cm di alzata, 30 di pedata) invece di 51 */
  const YM=815,YC2=705,ZI=LSC+5;   /* ZI: fianco interno delle prime rampe, a contatto con la scalinata che scende */
  for(const s of[1,-1]){const za=(X,Y)=>dentro(X,Y)-15,LS=54;
   const rampa=(X0,Y0,X1,Y1,n,zi)=>{const est=(X,Y)=>za(X,Math.min(Y,800)),int=(X,Y)=>zi||est(X,Y)-LS;
    for(let i=0;i<n;i++){const t=(i+.5)/n,X=X0+(X1-X0)*t,Y=Y0+(Y1-Y0)*(i+1)/n,w2=(X1-X0)/n*.62;box(X-w2,X+w2,Y,Y+4.5,s*int(X,Y),s*est(X,Y),scuro);box(X-w2-1,X-w2+2,Y-1.2,Y+1,s*int(X,Y),s*est(X,Y),ottone);}
    for(const f of[(X,Y)=>est(X,Y)-3,(X,Y)=>int(X,Y)+3])tubo(V(X0,Y0+4,s*f(X0,Y0)),V(X1,Y1+9,s*f(X1,Y1)),5,5,scuro,4);
    for(const lato of[int,(X,Y)=>est(X,Y)-2]){let q=null;for(let i=0;i<=4;i++){const t=i/4,X=X0+(X1-X0)*t,Y=Y0+(Y1-Y0)*t,z=s*(lato(X0,Y0)*(1-t)+lato(X1,Y1)*t),p=V(X,Y-22,z);tubo(V(X,Y+4,z),p,1.8,1.8,ottone,5);if(q)tubo(q,p,2.6,2.6,ottone,6);q=p;}}};
   rampa(1620,868,1735,YM,10,ZI);box(1735,1778,YM,YM+7,s*(za(1756,YM)-LS),s*za(1756,YM),scuro);rampa(1778,YM,SX,YC2,NU?24:20);
   box(SX,SX+59,YC2+1.2,YC2+9,s*140,s*(dentro(1895,YC2)-8),scuro);
   {const a=V(1735,YM-22,s*(za(1735,800)-2)),b=V(1778,YM-22,s*(za(1778,800)-2));tubo(a,b,2.6,2.6,ottone,6);}}
  /* --- muro della Mensa, in assi marroni: chiude la zona sotto il Ponte di Comando, un po' più indietro del suo bordo; sui lati
      segue le scale, chiuse sotto con lo stesso legno --- */
  {const XM=1872,YS=YC2+11,SOPRA=[[1622,866],[1735,YM+8],[1778,YM+8],[SX,YS],[2230,YS]];
   const fianco=(X0,X1,z,n,min=0)=>{for(const s of[1,-1]){const Q=[],U=[],I=[],m=6;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=X0+(X1-X0)*i/n,t=Math.max(min,tab(SOPRA,x)),Y=t+(868-t)*j/m,X=Math.min(x,muro(Y)+4),p=V(X,Y,s*z(X,Y));Q.push(p.x,p.y,p.z);U.push(X/300,Y/300);}
     for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,a+1,b,b+1);}const M=mesh(Q,U,I,marrone);M.userData.tappo=s>0||(NU&&(X0===1778||X0===1872));M.userData.muro=NU&&X1===1872&&!min;}};
   fianco(1622,1872,(X,Y)=>dentro(X,Math.min(Y,800))-10,14);fianco(1872,2226,(X,Y)=>dentro(X,Math.min(Y,800))-10,14);          /* verso il vetro */
   fianco(1622,XB,(X,Y)=>LSC+1.5,8,YM+8);fianco(1778,XM,(X,Y)=>dentro(X,Math.min(tab(SOPRA,X),800))-72,8);  /* sotto le scale, verso la sala */
   for(const[XW,Ya,Yb]of[[XM,YS,YM+2],[XB,YM+4,868]]){const Q=[],U=[],I=[],n=10,m=4;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const Y=Ya+(Yb-Ya)*j/m,z=(dentro(XW,Math.min(Y,800))-12)*(i/n*2-1),p=V(XW,Y,z);Q.push(p.x,p.y,p.z);U.push(z/300,Y/300);}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b);}mesh(Q,U,I,marrone).userData.tappo=XW===XM;}
   /* la porta della Mensa, a due ante, e due lanterne */

   /* balconata unica davanti alla Mensa: unisce i pianerottoli delle due scale; l'ingresso è al centro */
   {const zb=dentro(1756,800)-15-54;box(1735,XM,YM,YM+7,-zb-1,zb+1,scuro);box(1733,1737,YM-1.4,YM+8,-ZI,ZI,ottone);
    let q=null;const nb=8;for(let i=0;i<=nb;i++){const z=-ZI+2*ZI*i/nb,p=V(1738,YM-22,z);tubo(V(1738,YM,z),p,1.8,1.8,ottone,5);if(q)tubo(q,p,2.8,2.8,ottone,6);q=p;}
    /* parapetto sotto le scale che salgono al Ponte di Comando */
    if(NU)for(const s of[1,-1]){let q=null,b=null;for(let i=0;i<=5;i++){const X=1808+(XM-2-1808)*i/5,p=V(X,YM-22,s*(zb-2)),o=V(X,YM-11,s*(zb-2));tubo(V(X,YM,s*(zb-2)),p,1.6,1.6,ottone,5);if(q){tubo(q,p,2.3,2.3,ottone,6);tubo(b,o,1.2,1.2,ottone,5);}q=p;b=o;}}
    const L=46,A=YM-62;for(const s of[1,-1]){box(XM-3,XM,A+3,YM,s*1,s*L,scuro).userData.tappo=1;box(XM-5,XM-3,A+9,YM-7,s*7,s*(L-6),marrone).userData.tappo=1;cil(XM-4,A-1,YM,s*(L+3),3.2,3.2,ottone,6);
     const m=new THREE.Mesh(new THREE.SphereGeometry(2.4*S,6,5),ottone);m.position.copy(V(XM-7,YM-29,s*4.5));m.userData.tappo=1;g.add(m);
     for(const[X,Y,z]of[[XM-9,YM-46,L+28]]){if(NU){lanterna(XM-9,YM-78,s*(L+25),6);tubo(V(XM,YM-88,s*(L+25)),V(XM-9,YM-87,s*(L+25)),1,1,ottone,5);continue;}const l=new THREE.Mesh(new THREE.SphereGeometry(5.5*S,8,6),ambra);l.position.copy(V(X,Y,s*z));g.add(l);}}
    tubo(V(XM-4,A,-L-5),V(XM-4,A,L+5),3.2,3.2,ottone,6);}
   /* al centro, sotto il muro, la scala che scende di sotto: nella sezione va da 1622,868 al pianerottolo a 955, poi verso la Stiva */
   {const L=LSC,X0=1622,X1=1757,Y1=955,N=17;for(let i=0;i<N;i++){const X=X0+(X1-X0)*i/N,Y=868+(Y1-868)*(i+1)/N;box(X,X+(X1-X0)/N+1,Y,Y+9,-L,L,scuro);box(X+(X1-X0)/N-2,X+(X1-X0)/N+1.6,Y-1,Y+1.4,-L,L,ottone);}
    box(X0-2.5,X0+1.5,866.6,870,-L,L,ottone);box(X1,1868,Y1,Y1+8,-L,L,scuro).userData.tappo=1;for(let i=0;i<7;i++){box(1868+i*8,1877+i*8,Y1+5*(i+1),Y1+5*(i+1)+9,-L,L,scuro);box(1867+i*8,1869.4+i*8,Y1+5*i-1,Y1+5*i+.8,-L,L,ottone);}
    for(const s of[1,-1]){const Q=[],U=[],I=[],n=12;for(let i=0;i<=n;i++){const X=X0+(1926-X0)*i/n;for(const Y of[868,930,1000]){const p=V(X,Y,s*(L+.5));Q.push(p.x,p.y,p.z);U.push(X/300,Y/300);}if(i<n)for(const j of[0,1]){const a=i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4);}}mesh(Q,U,I,marrone);
     /* corrimano dentro la scala; ai lati si appoggiano le prime rampe */
     tubo(V(X0+4,845,s*(L-4)),V(X1,Y1-23,s*(L-4)),2.2,2.2,ottone,6);tubo(V(X1,Y1-23,s*(L-4)),V(1862,Y1-23,s*(L-4)),2.6,2.6,ottone,6);
     if(NU){lanterna(1826,Y1-52,s*(L-6),6);continue;}const m=new THREE.Mesh(new THREE.SphereGeometry(5*S,8,6),ambra);m.position.copy(V(1822,Y1-52,s*(L-6)));g.add(m);}
    box(1924,1928,868,1002,-L,L,buio).userData.tappo=1;box(XB-2,XB+4,866,873,-L-4,L+4,ottone);}
}

  /* --- Ponte di Comando: davanti stretto, fianchi curvi, sopra la sala --- */
  const C0=1650,C1=muro(YC2),PL=(()=>{const T=[];for(let i=0;i<=20;i++){const u=i/20,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;T.push([C0+(C1-C0)*(b*120+c*270)/270,.8*(a*140+b*268+c*250)]);}return T;})(),pm=X=>Math.min(tab(PL,X),dentro(X,YC2)-10);
  piano(C0,C1,YC2,12,pm,marrone,24);
  piano(1668,1812,YC2-1.2,1,X=>78+(X-1668)*.12,rosso,2);
  if(NU){/* ===== Ponte di Comando da nave vera: davanti la plancia ad arco con il timone, a mezza nave telegrafo di macchina e arpioni,
      dietro, rialzata, la poltrona del capitano che vede tutti; in fondo panche, carte e campana ===== */
   const YF=YC2,A=g.userData.azioni=[];
   /* pezzi in un riferimento locale: av = verso prua (px), la = verso babordo, h = altezza; a = rotazione attorno alla verticale */
   const rif=(X0,z0,a,su=0)=>{const c=Math.cos(a),d=Math.sin(a),P=(av,h,la)=>V(X0-(av*c-la*d),YF-h-su,z0+av*d+la*c),qy=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a);
     return{P,B:(av,h,la,l,al,w,mt,inc=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w*S,al*S,l*S),mt);m.position.copy(P(av,h,la));m.quaternion.copy(qy);if(inc)m.rotateX(inc);m.castShadow=m.receiveShadow=true;g.add(m);return m;},
      C:(av,h,la,r0,r1,al,mt,n=16)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1*S,r0*S,al*S,n),mt);m.position.copy(P(av,h,la));m.castShadow=true;g.add(m);return m;},
      S:(av,h,la,r,mt,sy=1)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r*S,18,12),mt);m.scale.y=sy;m.position.copy(P(av,h,la));m.castShadow=true;g.add(m);return m;},
      T:(p,q,r,mt,n=8)=>tubo(P(...p),P(...q),r,r,mt,n),mondo:(av,la)=>({X:X0-(av*c-la*d),z:z0+av*d+la*c})};};
   /* vetri di lettura con gli stessi strumenti animati della Sala Macchine */
   const QS=strumenti(THREE,S),lettura=(R,a,av,h,la,l,al,inc,cella)=>{const ge=new THREE.PlaneGeometry(l*S,al*S),u=ge.attributes.uv,[a0,b0,a1,b1]=QS.uv(cella);for(let i=0;i<4;i++)u.setXY(i,u.getX(i)?a1:a0,u.getY(i)?b1:b0);ge.rotateY(Math.PI);const m=new THREE.Mesh(ge,QS.schermo);m.position.copy(R.P(av,h,la));m.rotation.y=a;m.rotateX(inc);m.userData.porta=1;m.userData.minuto=1;g.add(m);};
   /* cuscino con gli spigoli tondi */
   const cusc=(R,av,h,la,l,al,w,mt,r=1.6,inc=0)=>{const n=5,ge=new THREE.BoxGeometry(w,al,l,n,n,n),p=ge.attributes.position,q=ge.attributes.normal,H=[w/2,al/2,l/2],v=new THREE.Vector3(),k=new THREE.Vector3();r=Math.min(r,...H);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);k.set(Math.max(-H[0]+r,Math.min(H[0]-r,v.x)),Math.max(-H[1]+r,Math.min(H[1]-r,v.y)),Math.max(-H[2]+r,Math.min(H[2]-r,v.z)));const d=v.clone().sub(k);if(d.lengthSq()>1e-9){d.normalize();v.copy(k).addScaledVector(d,r);}v.y+=v.y>0?(1-(v.x/H[0])**2)*(1-(v.z/H[2])**2)*al*.12:0;p.setXYZ(i,v.x*S,v.y*S,v.z*S);if(d.lengthSq()>.1)q.setXYZ(i,d.x,d.y,d.z);}ge.computeVertexNormals();const m=new THREE.Mesh(ge,mt);m.position.copy(R.P(av,h,la));m.rotation.y=R.a||0;m.rotateX(-inc);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
   const poltrona=(X,z,a,k=1,gira=true,nome='Siediti',su=0)=>{const R=rif(X,z,a,su);R.a=a;/* base tornita, seduta e schienale imbottiti con borchie, braccioli */
     if(gira){R.C(0,.7,0,7.4*k,6.6*k,1.4,ottone,24);R.C(0,4.6*k,0,1.7*k,1.4*k,7*k,scuro,14);R.C(0,8*k,0,2.8*k,4.4*k,1.2,ottone,18);}else for(const u of[-5.4,5.4])for(const v of[-5.4,5.4])R.T([u*k,0,v*k],[u*.88*k,8*k,v*.88*k],.95*k,scuro);
     R.B(0,8.9*k,0,13.4*k,1.6*k,13.8*k,scuro);cusc(R,.3*k,11*k,0,12.4*k,3.4*k,12.6*k,rosso,1.5*k);cusc(R,-6.1*k,20.5*k,0,3.2*k,18*k,12.4*k,rosso,1.5*k,.16);R.B(-7.9*k,20.8*k,0,1.5*k,20.6*k,14.2*k,scuro,-.16);R.T([-9.8*k,31.2*k,-6.6*k],[-9.8*k,31.2*k,6.6*k],1.15*k,ottone);for(const v of[-6.9,6.9]){R.S(-9.8*k,31.2*k,v*k,1.7*k,ottone);R.B(.2*k,17.2*k,v*1.06*k,11.4*k,1.7*k,2.5*k,scuro);cusc(R,.2*k,18.3*k,v*1.06*k,10.4*k,1.3*k,2.2*k,rosso,.6*k);R.T([5*k,9.4*k,v*1.06*k],[5*k,16.4*k,v*1.06*k],.8*k,ottone);}
     A.push({tipo:'siedi',nome,X,Y:YF-su,z,verso:a,h:12.8*k,brac:18.9*k,larg:7.3*k,k});return R;};
   /* --- rosa dei venti intarsiata al centro del ponte --- */
   {const X=1862;for(const[a,b]of[[33,35],[24.6,25.6],[7,8]])anello(X,YF-1.0,a,b,.6,ottone);const Q=[],I=[];for(let k=0;k<8;k++){const a=k*Math.PI/4,L=k%2?20:32.5,l=k%2?3.4:5.6,pn=(r,t)=>{const p=V(X-Math.cos(a+t)*r,YF-1.35,Math.sin(a+t)*r);Q.push(p.x,p.y,p.z);};const o=Q.length/3;pn(0,0);pn(l,Math.PI/8*1.6);pn(L,0);pn(l,-Math.PI/8*1.6);I.push(o,o+1,o+2,o,o+2,o+3);}mesh(Q,Q.map(()=>0).slice(0,Q.length/3*2),I,ottone);}
   /* --- plancia: un solo banco curvo da un fianco all'altro della prua. Vetro dei comandi inclinato, schermi bassi in piedi, corpo di legno e ottone --- */
   const PZ=Math.min(pm(1700)-6,122),PX=z=>1669+z*z*.0029,Pa=z=>Math.atan(z*.0058),PR=z=>rif(PX(z),z,Pa(z));
   {const NN=56,ZZ=[...Array(NN+1)].map((_,i)=>PZ-2*PZ*i/NN),PP=ZZ.map(PR),fascia=(pr,mt,uv)=>{/* pr: contorno [avanti, alto]; ogni tratto ha i suoi vertici, cosi' gli spigoli restano vivi */const Q=[],U=[],I=[];for(let k=0;k<pr.length-1;k++)for(let i=0;i<NN;i++){const o=Q.length/3;for(const[ii,p]of[[i,pr[k]],[i+1,pr[k]],[i+1,pr[k+1]],[i,pr[k+1]]]){const v=PP[ii].P(p[0],p[1],0);Q.push(v.x,v.y,v.z);U.push(uv?ii/NN:ZZ[ii]/60,uv?(p===pr[k]?0:1):(p[0]+p[1])/60);}I.push(o,o+1,o+2,o,o+2,o+3);}const m=mesh(Q,U,I,mt);m.receiveShadow=true;return m;};
    const DS=(m,k)=>{const c=m.clone();c.side=THREE.DoubleSide;c.userData={...m.userData};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;return c;},leg=DS(scuro),ott=DS(ottone);
    fascia([[-6.4,2.3],[-6.4,0]],ott);fascia([[-7.0,2.4],[-6.4,2.3]],ott);
    fascia([[-9.6,14.6],[-8.6,12.6],[-7.2,9.4],[-6.4,6],[-6.2,2.3]],leg);
    fascia([[-9.4,16.7],[-10.2,16.4],[-10.2,15.0],[-9.6,14.6]],ott);
    fascia([[-9.4,16.7],[4.2,20.6]],vetroComandi(THREE,leggera?2048:4096),true);
    fascia([[4.2,20.6],[4.7,20.6],[6.3,28.6]],DS(plancia));fascia([[6.3,28.6],[6.2,29.3],[7.4,29.3],[7.6,28.4]],ott);fascia([[7.6,28.4],[7.2,2.3]],leg);fascia([[7.2,2.3],[7.8,2.2],[7.8,0]],ott);
    /* fianchi */for(const s of[1,-1]){const R=PR(s*PZ),L=[[-6.4,0],[-6.2,2.3],[-6.4,6],[-7.2,9.4],[-8.6,12.6],[-9.6,14.6],[-10.2,15],[-10.2,16.4],[-9.4,16.7],[4.2,20.6],[4.7,20.6],[6.3,28.6],[6.2,29.3],[7.4,29.3],[7.8,0]],Q=[],I=[];for(const[a,h]of L){const v=R.P(a,h,0);Q.push(v.x,v.y,v.z);}const v2=THREE.ShapeUtils.triangulateShape(L.map(([a,b])=>new THREE.Vector2(a,b)),[]);for(const t of v2)I.push(...t);mesh(Q,L.flatMap(([a,b])=>[a/60,b/60]),I,leg);}
    /* montanti d'ottone fra una postazione e l'altra, sportelli, schermi con gli strumenti che si muovono */
    for(let k=0;k<=5;k++){const z=PZ-2*PZ*k/5,R=PR(z);if(k%5){R.B(-7.3,9,0,1.2,12.6,2.2,ottone,-.16);R.T([4.6,21,0],[6.2,28.8,0],.8,ottone);}}
    const ce=[[10,8],[3,1],[5,6],[7,4],[9,2]];for(let k=0;k<5;k++)for(const q of[0,1]){const z=PZ-2*PZ*(k+.27+q*.46)/5,R=PR(z);lettura(R,Pa(z),5.0,24.9,0,18.6,6.7,-.2,ce[k][q]);R.B(-7.1,8.0,0,.9,6.6,13.6,cuoio,-.20);R.S(-8.3,10.0,5,.6,ottone);}
    /* bussola del timoniere sopra il gruppo del volo */{const R=PR(0);R.C(12,14,0,4.4,4.4,28,scuro,24);R.C(12,29.2,0,4.8,4.6,2.4,ottone,28);R.C(12,30.5,0,3.8,3.8,.4,plancia,28);R.S(12,30.5,0,3.8,vetro,.72).castShadow=false;R.T([12,31,-2.5],[12,31.1,2.5],.24,rosso);}
    /* sopra il banco non si sale: muro invisibile */{const Q=[],I=[];PP.forEach((R,i)=>{for(const h of[14,130]){const v=R.P(-9.4,h,0);Q.push(v.x,v.y,v.z);}if(i<NN){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}});for(const R of[PP[0],PP[NN]]){const o=Q.length/3;for(const av of[-9.4,10])for(const h of[14,130]){const v=R.P(av,h,0);Q.push(v.x,v.y,v.z);}I.push(o,o+1,o+2,o+1,o+3,o+2);}g.userData.sbarra=()=>{const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Q,3)).setIndex(I),vetro);return m;};}
    /* ringhiera di prua: chiude il vuoto dietro il banco, da un fianco all'altro */{const X=1654.5,zr=pm(1655)-3,T=(a,b,r)=>tubo(V(X,YF-a[1],a[0]),V(X,YF-b[1],b[0]),r,r,ottone,8);T([-zr,24],[zr,24],1.9);T([-zr,13],[zr,13],1.1);T([-zr,3.2],[zr,3.2],1.1);const n=14;for(let i=0;i<=n;i++){const z=-zr+2*zr*i/n;T([z,0],[z,24],i%2?.8:1.6);if(!(i%2)){const o=new THREE.Mesh(new THREE.SphereGeometry(2.5*S,12,8),ottone);o.position.copy(V(X,YF-25.6,z));o.castShadow=true;g.add(o);}}}}
   for(const[z,n]of[[84,'Controlla la rotta'],[-84,'Controlla le comunicazioni'],[42,'Leggi i sensori'],[-42,'Regola i motori']]){const p=PR(z);A.push({tipo:'plancia',nome:n,...p.mondo(-22,0),Y:YF,verso:Pa(z),ogg:p.P(-3.4,17.7,0).toArray()});}
   /* --- timone: ruota di 1,25 m sul piedistallo, gira davvero --- */
   {const X=1713,h=25,T=new THREE.Group(),rr=13.2,M=(ge,mt)=>{const m=new THREE.Mesh(ge,mt);m.castShadow=true;T.add(m);return m;};const R=rif(X,0,0);R.B(4.2,9.5,0,6.5,19,9,scuro);R.B(4.2,1.2,0,9.5,2.4,12.5,scuro);R.B(4.2,19.6,0,8,1.4,10.4,ottone);R.C(4.2,h,0,4.6,4.6,0,ottone);R.T([7,h,0],[.8,h,0],2.6,ottone,16);R.B(4.2,22.4,0,4.4,5.6,5,scuro);
    M(new THREE.TorusGeometry(rr*S,1.25*S,12,52),cuoio);M(new THREE.TorusGeometry((rr-1.6)*S,.42*S,8,48),ottone);M(new THREE.TorusGeometry((rr+1.3)*S,.34*S,8,48),ottone);M(new THREE.TorusGeometry(4.2*S,.6*S,8,28),ottone);const mo=M(new THREE.CylinderGeometry(3*S,3*S,3.4*S,20),cuoio);mo.rotation.x=Math.PI/2;const bo=M(new THREE.SphereGeometry(1.9*S,14,10),ottone);bo.position.z=-1.9*S;
    for(let k=0;k<8;k++){const a=k*Math.PI/4,P=[[.62,3],[.95,5],[.55,7],[.9,10],[.75,rr],[.62,rr+1.6],[1.05,rr+3],[1.2,rr+4.6],[.75,rr+6.2],[.3,rr+6.6]].map(([r,y])=>new THREE.Vector2(r*S,y*S)),m=M(new THREE.LatheGeometry(P,10),k?cuoio:rosso);m.rotation.z=a;}
    T.scale.setScalar(.8);T.position.copy(R.P(-1.4,h,0));T.name='timone';T.traverse(o=>{o.userData.porta=1;});g.add(T);g.userData.timone={gruppo:T,raggio:rr*.8/21.538,X:X+1.4,h};A.push({tipo:'timone',nome:'Prendi il timone',X:X+13.5,Y:YF,z:0,verso:0});
    /* pedana di legno a listelli del timoniere */for(let k=0;k<7;k++)R.B(-9.5-k*2.7+8,.7,0,2.1,1.0,22,scuro);}
   /* sedile del pilota: scorre su due guide fino ai comandi */
   {const z=36,X0=1762,X1=PX(z)+21.5,k=1.0,i0=g.children.length;poltrona(X0,z,0,k,true,'Siediti al sedile del pilota');const a=A[A.length-1],G=new THREE.Group(),R=rif(X0,z,0);R.B(0,1.6,0,15,1.6,13,scuro);for(const v of[-4.6,4.6])R.B(0,.9,v,13,1.0,2.6,ottone);
    for(const o of g.children.slice(i0)){G.attach?0:0;g.remove(o);G.add(o);}G.traverse(o=>{o.userData.porta=1;o.userData.minuto=1;});g.add(G);
    /* le guide restano a terra */for(const v of[-4.6,4.6]){const L=X0-X1+16,m=new THREE.Mesh(new THREE.BoxGeometry(1.1*S,.7*S,L*S),ottone);m.position.copy(V((X0+X1)/2,YF-1.0,z+v));m.receiveShadow=true;g.add(m);}for(const X of[X0+8.5,X1-8.5]){const m=new THREE.Mesh(new THREE.BoxGeometry(12*S,1.6*S,1.4*S),ottone);m.position.copy(V(X,YF-1.2,z));g.add(m);}
    a.scorre={G,u:0,v:0,corsa:X0-X1,S,X0,comandi:PR(z).P(-4.0,17.35,0).toArray().map(v=>v/S),muovi(u){this.u=u;G.position.z=u*(X0-X1)*S;a.X=X0-u*(X0-X1);},ostacolo(nome){const m=new THREE.Mesh(new THREE.BoxGeometry(15*S,31*S,15*S),scuro);m.position.copy(V(nome==='sedia0'?X0:X1,YF-15.5,z));m.userData.gruppo=nome;return m;}};g.userData.scorre=a.scorre;}
   /* cannocchiali agli angoli di prua */
   for(const s of[1,-1]){const X=1742,z=s*(pm(1742)-15),a=s*.35,R=rif(X,z,a);for(let k=0;k<3;k++){const b=k*2.094+.5;R.T([Math.cos(b)*7,0,Math.sin(b)*7],[0,25,0],.6,scuro);}R.S(0,26,0,1.7,ottone);R.T([-5,29.6,0],[3.5,31,0],1.25,ottone,14);R.T([3.5,31,0],[13,32.6,0],1.75,cuoio,14);for(const v of[-5,3.5,13]){const t=(v+5)/18;R.T([v,29.6+t*3,0],[v+1.1,29.75+t*3,0],v>5?2.15:1.75,ottone,14);}R.T([0,26,0],[0,30,0],.8,ottone);const p=R.mondo(-12.5,0);A.push({tipo:'cannocchiale',nome:'Guarda dal cannocchiale',X:p.X,Y:YF,z:p.z,verso:a,ogg:R.P(-5.4,29.5,0).toArray(),ogg2:R.P(1,30.4,0).toArray()});}
   /* telegrafo di macchina (tribordo) e comando degli arpioni (babordo), a portata del capitano */
   for(const s of[1,-1]){const X=1812,z=s*(pm(X)-19),R=rif(X,z,0);if(s<0){R.C(0,1,0,7,6.4,2,ottone,24);R.C(0,11,0,2.6,2,18,ottone,18);{const m=new THREE.Mesh(new THREE.CylinderGeometry(7.4*S,7.4*S,4.4*S,34),ottone);m.rotation.z=Math.PI/2;m.position.copy(R.P(0,26,0));m.castShadow=true;g.add(m);const f=new THREE.Mesh(new THREE.CylinderGeometry(6.4*S,6.4*S,4.7*S,34),plancia);f.rotation.z=Math.PI/2;f.position.copy(m.position);g.add(f);}for(let k=0;k<7;k++){const a=-1.35+k*.45;for(const v of[-2.5,2.5])R.T([Math.sin(a)*4.4,26+Math.cos(a)*4.4,v],[Math.sin(a)*6,26+Math.cos(a)*6,v],.3,k===3?rosso:ambra,6);}
       const L=new THREE.Group(),m=(ge,mt,y,x=0)=>{const o=new THREE.Mesh(ge,mt);o.position.set(x*S,y*S,0);o.castShadow=true;L.add(o);return o;};for(const v of[-3.1,3.1])m(new THREE.BoxGeometry(.6*S,11*S,1.4*S),ottone,4.6,v);{const o=m(new THREE.CylinderGeometry(.85*S,.85*S,8.6*S,12),cuoio,10.6);o.rotation.z=Math.PI/2;}L.position.copy(R.P(0,26,0));L.rotation.x=.5;L.traverse(o=>{o.userData.porta=1;});g.add(L);g.userData.telegrafo=L;A.push({tipo:'leva',nome:'Comanda le macchine',X:X+12,Y:YF,z,verso:0,perno:R.P(0,26,0).toArray(),braccio:10.6});}
      else{R.B(0,9,0,10,18,20,scuro);R.B(0,1.2,0,11.4,2.4,21.4,ottone);R.B(-.6,18.8,0,12.6,1.5,21.6,scuro,.16);R.B(3.6,24.5,0,1.1,8,17,plancia,-.2);lettura(R,0,2.92,24.4,0,14.6,6.9,-.2,8);for(const v of[-7,-2.4,2.4,7]){R.T([-2,19.4,v],[-3.4,25,v],.5,ottone);R.S(-3.5,25.6,v,1.15,rosso);}A.push({tipo:'plancia',nome:'Prova gli arpioni',X:X+17,Y:YF,z,verso:0,ogg:R.P(-3.2,24.4,0).toArray(),leve:1});}}
   /* --- posto del capitano: pedana tonda con la bordura d'ottone, poltrona grande, tavolino con le carte --- */
   {const X=1984,piastra=(r,l,h0,sp,mt,foro)=>{const F=(r,C)=>{const s=new C();s.moveTo(-l*S,-r*S);s.lineTo(l*S,-r*S);s.absarc(l*S,0,r*S,-Math.PI/2,Math.PI/2,false);s.lineTo(-l*S,r*S);s.absarc(-l*S,0,r*S,Math.PI/2,Math.PI*1.5,false);return s;},s=F(r,THREE.Shape);if(foro)s.holes.push(F(foro,THREE.Path));const ge=new THREE.ExtrudeGeometry(s,{depth:sp*S,bevelEnabled:false,curveSegments:26});ge.rotateX(-Math.PI/2);const m=new THREE.Mesh(ge,mt);m.position.copy(V(X,YF-h0,0));m.castShadow=m.receiveShadow=true;g.add(m);};
    piastra(29,25,0,4.4,scuro);piastra(29.4,25,3.9,.9,ottone,27);piastra(22,25,4.4,.4,rosso);piastra(21,25,4.7,.3,ottone,20.2);
    for(const z of[24,0,-24])poltrona(X+4,z,0,1.0,false,z?'Siediti accanto al capitano':'Siediti al posto del capitano',4.6);}
   /* --- in fondo, ai lati della porta: panche imbottite, armadio delle carte, campana --- */
   for(const s of[1,-1]){const X=XW-11,R=rif(X,s*92,0);R.B(0,4.4,0,15,8.8,78,scuro);R.B(0,1,0,15.8,2,78.8,ottone);cusc(R,.4,10.3,0,14,3,76,rosso,1.3);cusc(R,-6.6,19.5,0,2.6,13,76,rosso,1.2,.08);R.B(-8.4,20,0,1.4,16.4,78,scuro);R.T([-7.4,28.8,-39],[-7.4,28.8,39],.9,ottone);for(const v of[-24,0,24])A.push({tipo:'siedi',nome:'Siediti sulla panca',X:X,Y:YF,z:s*92+v,verso:0,h:12,k:1});
     /* armadio delle carte nautiche: caselle con i rotoli */const Q=rif(XW-9,s*163,0);Q.B(0,17,0,13,34,46,scuro);Q.B(0,1,0,14,2,47,ottone);Q.B(0,34.6,0,14.6,1.4,48,scuro);for(let r=0;r<4;r++)for(let k=0;k<5;k++){Q.B(6.2,7+r*7.4,-18+k*9,.9,6.2,7.6,cuoio);if((r*5+k)%4)Q.T([1,6.2+r*7.4,-19+k*9+((r+k)%3)],[7.6,6.2+r*7.4,-19+k*9+((r+k)%3)],1.35,osso,10);if((r+k)%3===0)Q.T([2,8.8+r*7.4,-16.4+k*9],[7.2,8.8+r*7.4,-16.4+k*9],1.1,osso,10);}
     if(s>0)A.push({tipo:'leggi',nome:'Consulta le carte nautiche',X:XW-27,Y:YF,z:s*163,verso:Math.PI,ogg:Q.P(8,23,0).toArray()});}
   {/* campana di bordo accanto alla porta */const X=XW-3,z=PW+13;tubo(V(X+2,YF-51,z),V(X-8,YF-51,z),.9,.9,ottone,8);const c=new THREE.Mesh(new THREE.LatheGeometry([[0,4.8],[1.2,4.7],[2,4],[2.5,2.4],[2.9,.8],[3.9,0],[3.6,-.2],[2.6,.6]].map(([r,y])=>new THREE.Vector2(r*S,y*S)),24),ottone);c.position.copy(V(X-7,YF-45.6,z));c.castShadow=true;c.userData.porta=1;g.add(c);g.userData.campana=c;tubo(V(X-7,YF-45,z),V(X-7,YF-38,z),.35,.35,corda,6);A.push({tipo:'campana',nome:'Suona la campana',X:X-20,Y:YF,z,verso:Math.PI,ogg:V(X-7,YF-38.6,z).toArray()});}
  }
  else{
  /* rosa dei venti in ottone */
  {const X=1985;anello(X,YC2-1.5,31,33,1,ottone);anello(X,YC2-1.5,23,24,1,ottone);const Q=[],U=[],I=[];const pn=(a,b)=>{const p=V(X+a,YC2-1.8,b);Q.push(p.x,p.y,p.z);U.push(0,0);};for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),d=Math.sin(a),o=Q.length/3;pn(0,0);pn(c*6-d*5,d*6+c*5);pn(c*36,d*36);pn(c*6+d*5,d*6-c*5);I.push(o,o+1,o+2,o,o+2,o+3);}const o=st({color:0xa9823c,roughness:.45,metalness:.45,side:THREE.DoubleSide});mesh(Q,U,I,o);}
  i0=g.children.length;
  /* console unica e curva davanti, con gli schermi */
  for(let i=0;i<7;i++){const z=(i-3)*29,X=C0+12+Math.abs(i-3)*Math.abs(i-3)*2.6;box(X,X+24,YC2-34,YC2,z-15.5,z+15.5,plancia);if(i%3!==5){const m=box(X+16,X+19,YC2-52,YC2-34,z-12,z+12,[blu,verde,ambra][i%3]);m.castShadow=false;box(X+12,X+16,YC2-54,YC2-32,z-13.5,z+13.5,plancia);}for(let k=0;k<3;k++)box(X+17,X+20,YC2-36,YC2-34,z-9+k*7,z-6+k*7,k===1?ambra:blu);}
  riduci(i0,C0+10,YC2,0,.76);i0=g.children.length;
  /* timone in piedi sul suo piedistallo, e le tre sedute */
  {const X=1735,Y=YC2-40;cil(X-8,Y,YC2,0,6,9,scuro,8);const o=new THREE.Mesh(new THREE.TorusGeometry(24*S,2.6*S,leggera?4:7,leggera?14:24),cuoio);o.position.copy(V(X,Y,0));o.castShadow=true;g.add(o);for(let k=0;k<8;k++){const a=k*Math.PI/4;tubo(V(X,Y,0),V(X,Y-Math.sin(a)*34,Math.cos(a)*34),2,1.8,cuoio,5);}const m=new THREE.Mesh(new THREE.SphereGeometry(5*S,8,6),ottone);m.position.copy(V(X,Y,0));g.add(m);tubo(V(X,Y,0),V(X-10,Y,0),3,3,ottone,6);}
  riduci(i0,1722,YC2,0,.62);
  seduta(1758,YC2,0,-1,0,rosso,.7);for(const s of[1,-1])seduta(1703,YC2,s*50,-1,-s*.3,rosso,.68);
  for(const s of[1,-1]){tubo(V(C0+5,YC2-22,s*67),V(C0+5,YC2-22,s*(pm(C0+5)-3)),2.2,2.2,ottone,6);tubo(V(C0+5,YC2,s*67),V(C0+5,YC2-22,s*67),1.6,1.6,ottone,5);}
  }
  /* ringhiera d'ottone sui fianchi, aperta dove arrivano le scale */
  for(const s of[1,-1])for(const[a,b]of[[1655,SX-4],[SX+63,NU?XW-3:2128]]){let q=null;for(let i=0;i<=6;i++){const X=a+(b-a)*i/6,z=s*(pm(X)-3),p=V(X,YC2-22,z);tubo(V(X,YC2,z),p,1.8,1.8,ottone,5);if(q)tubo(q,p,2.6,2.6,ottone,6);q=p;}}
  /* arrivo delle scale: ringhiera sul lato esterno e verso poppa */
  for(const s of[1,-1]){const z0=dentro(1895,YC2)-10,L=[[SX,dentro(SX,YC2)-17],[SX+4,z0],[SX+31,z0],[SX+57,z0],[SX+58,(z0+pm(SX+63))/2],[SX+63,pm(SX+63)-3]];let q=null;for(const[X,z]of L){const p=V(X,YC2-22,s*z);tubo(V(X,YC2+2,s*z),p,1.8,1.8,ottone,5);if(q)tubo(q,p,2.6,2.6,ottone,6);q=p;}}
  /* --- in fondo ai due corridoi esterni: una paratia di assi e una copertura che segue il bordo rialzato dello scafo, così non si vede dentro la nave --- */
  if(NU)for(const s of[1,-1]){const X0=1786,cima=X=>{const q=Math.max(0,Math.min(1,(X-1865)/75));return yc(X)+5.05+28*q*q*(3-2*q);},zi=(X,Y)=>{const u=Math.max(0,Math.min(1,(PONTE-Y)/(PONTE-cima(X))));return Math.max(0,lv(X)*Math.pow(1-Math.pow(u,2.3),1/2.1)-1);},E=[],xf=Y=>{for(let i=1;i<ORLO.length;i++)if(ORLO[i][1]<=Y){const a=ORLO[i-1],b=ORLO[i];return a[0]+(b[0]-a[0])*(a[1]-Y)/(a[1]-b[1]);}return ORLO[ORLO.length-1][0];};const T=[...FIANCO.filter(q=>q[0]>X0),...ORLO.slice(FIANCO.length).filter(([x,y])=>y>yc(x)+7)],k0=FIANCO.findIndex(q=>q[0]>X0),a=FIANCO[k0-1],b=FIANCO[k0],YB=a[1]+(b[1]-a[1])*(X0-a[0])/(b[0]-a[0]);
   let p=[X0,YB];E.push(p);for(const q of T){for(let i=1;i<=4;i++)E.push([p[0]+(q[0]-p[0])*i/4,p[1]+(q[1]-p[1])*i/4]);p=q;}
   const Q=[],U=[],I=[],m=4,sup=(R,f)=>{const o=Q.length/3;R.forEach((e,i)=>{e.forEach(([X,Y,z,u,v])=>{const q=V(X,Y,s*z);Q.push(q.x,q.y,q.z);U.push(u,v);});if(i<R.length-1)for(let j=0;j<e.length-1;j++){const c=o+i*e.length+j,d=c+e.length;I.push(c,d,c+1,c+1,d,d+1);}});};
   /* paratia: assi orizzontali; copertura: assi per il lungo, che salgono verso poppa; fianco: assi orizzontali come le pareti */
   sup([871,YB+(871-YB)/2,YB].map(Y=>{const z0=zi(X0,Y),z1=lat(X0,Y)-1;return[...Array(m+1)].map((_,j)=>{const z=z0+(z1-z0)*j/m;return[X0,Y,z,z,Y];});}));
   let L=0;sup(E.map(([X,Y],i)=>{if(i)L+=Math.hypot(X-E[i-1][0],Y-E[i-1][1]);const z0=zi(X,Y),z1=Math.max(z0+2,lat(X,Y)-1);return[...Array(m+1)].map((_,j)=>{const z=z0+(z1-z0)*j/m;return[X,Y,z,L,z];});}));
   sup([...Array(13)].map((_,i)=>{const Y=868+(705-868)*i/12,a=Y>YB?X0:xf(Y);return[...Array(9)].map((_,j)=>{const X=a+(2016-a)*j/8;return[X,Y,zi(X,Y),X,Y];});}));
   /* Ponte di Comando: la cupola continua in legno dal bordo del vetro fino alla parete di fondo, che è piatta */
   {const N=26,yt=(X,k)=>705+(cima(X)-705)*(1-Math.pow(1-k/N,1.9)),zd=zi,A=[0];for(let k=1;k<=N;k++)A.push(A[k-1]+Math.hypot(yt(XW,k)-yt(XW,k-1),zd(XW,yt(XW,k))-zd(XW,yt(XW,k-1))));
    sup(A.map((v,k)=>{let a=1840;while(a<XW-1&&a<xf(yt(a,k)))a+=1;return[...Array(11)].map((_,j)=>{const X=a+(XW-a)*j/10,Y=yt(X,k);return[X,Y,zd(X,Y),X,705-v];});}));
    if(s<0){/* un pannello solo da murata a murata, con il vano della porta */
     const alte=[705-PH,...A.map((_,k)=>yt(XW,k)).filter(y=>y<705-PH-2)],fascia=(ys,z0,z1)=>sup(ys.map(Y=>[0,.125,.25,.375,.5,.625,.75,.875,1].map(q=>{const a=z0===null?-zd(XW,Y)-.8:z0,b=z1===null?zd(XW,Y)+.8:z1,z=a+(b-a)*q;return[XW,Y,s*z,z,Y];})));
     fascia(alte,null,null);fascia([705,705-PH/2,705-PH],null,-PW);fascia([705,705-PH/2,705-PH],PW,null);}}
   const M=mesh(Q,U,I,corsi);M.userData.tappo=s>0;M.userData.muro=1;
   for(const h of[1,12])box(X0-2.4,X0,868-h-3,868-h,s*(zi(X0,868)+6),s*(lat(X0,868)-4),scuro);}
  g.userData.finestre=FINA;g.userData.oblo=OBLO;
  /* fuori: cornice di ferro con i bulloni, ghiera d'ottone, vetro */
  if(NU)for(const[X,Y,ra,la]of OBLO)for(const s of la?[la]:[1,-1]){const P=(a,q,d)=>V(X+Math.cos(a)*q,Y+Math.sin(a)*q,s*(lat(X+Math.cos(a)*q,Y+Math.sin(a)*q)+d)),n=leggera?14:28,anello=(q,d,g0,mt)=>{let p=null;for(let i=0;i<=n;i++){const v=P(i/n*Math.PI*2,q,d);if(p)tubo(p,v,g0,g0,mt,6);p=v;}};anello(ra+1.6,1,2.2,bordoNero);anello(ra-.4,1.6,.9,ottone);
   if(!leggera)for(let i=0;i<8;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.75*S,6,5),ottone);o.position.copy(P(i*Math.PI/4+.39,ra+1.8,3.0));g.add(o);}
   {const Q=[],I=[],c=V(X,Y,s*(lat(X,Y)-3));Q.push(c.x,c.y,c.z);for(let i=0;i<=n;i++){const v=P(i/n*Math.PI*2,ra,-3);Q.push(v.x,v.y,v.z);if(i<n)I.push(0,i+1,i+2);}const o=mesh(Q,Q.map(()=>0).slice(0,Q.length/3*2),I,vetro);o.castShadow=false;}}
  if(NU)for(const s of[1,-1])for(let k=0;k<FORI.n+FINA.x.length;k++){const AF=k>=FORI.n,fq=AF?FINA.x[k-FORI.n]:null,xa=AF?fq[0]:FORI.a+k*FORI.p,xb=AF?fq[1]:xa+FORI.l,y0=AF?FINA.y0:FORI.y0,y1=AF?FINA.y1:FORI.y1,zi=AF?(x,y)=>lat(x,y)-9:(x,y)=>Math.min(giu(x,y),w(x)-14)-2.5,ze=AF?(x,y)=>lat(x,y)+3:(x,y)=>Math.max(giu(x,y),w(x)-14)+(x<1004?23:4);
   const Q=[],U=[],I=[],st1=(P,n)=>{const o=Q.length/3;P.forEach(([x,y])=>{for(const z of[zi(x,y),ze(x,y)]){const v=V(x,y,s*z);Q.push(v.x,v.y,v.z);U.push(0,0);}});for(let i=0;i<n;i++){const a=o+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}},pt=(a,b,n)=>[...Array(n+1)].map((_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
   for(const[a,b]of[[[xa,y0],[xb,y0]],[[xb,y0],[xb,y1]],[[xb,y1],[xa,y1]],[[xa,y1],[xa,y0]]])st1(pt(a,b,5),5);mesh(Q,U,I,bordoNero);
   for(const f of[zi,ze]){let q=null,p0=null;for(const[x,y]of[...pt([xa,y0],[xb,y0],3),...pt([xb,y0],[xb,y1],4).slice(1),...pt([xb,y1],[xa,y1],3).slice(1),...pt([xa,y1],[xa,y0],4).slice(1)]){const v=V(x,y,s*f(x,y));if(q)tubo(q,v,AF?1.9:2.6,AF?1.9:2.6,AF&&f===zi?ottone:bordoNero,5);q=v;}}
   /* negli Alloggi: vetro vero e croce d'ottone */if(AF){const xm=(xa+xb)/2,ym=y0+(y1-y0)*.36,zv=(x,y)=>lat(x,y)-4,Q=[],I=[];for(let i=0;i<=3;i++)for(let j=0;j<=4;j++){const x=xa+(xb-xa)*i/3,y=y0+(y1-y0)*j/4,v=V(x,y,s*zv(x,y));Q.push(v.x,v.y,v.z);if(i<3&&j<4){const a=i*5+j;I.push(a,a+1,a+5,a+1,a+6,a+5);}}const o=mesh(Q,Q.map(()=>0).slice(0,Q.length/3*2),I,vetro);o.castShadow=false;for(const[a,b]of[[[xm,y0],[xm,ym]],[[xm,ym],[xm,y1]],[[xa,ym],[xm,ym]],[[xm,ym],[xb,ym]]])tubo(V(a[0],a[1],s*zv(...a)),V(b[0],b[1],s*zv(...b)),.9,.9,ottone,6);}}
  /* --- la scala di prua: dal Ponte Esterno sale quanto basta per arrivare sul collo di ferro nero, dove si cammina fino alla testa.
      Niente impalcato: il passaggio è la schiena del collo, appena spianata. Ringhiere solo di legno --- */
  if(NU){const XS=746,XC=640,XP=434,L=25,HW=30,n=17,YN=[[434,788],[450,787.5],[480,786.5],[540,784.5],[600,782.5],[630,781],[650,780.4]],yn=X=>tab(YN,X),YP=yn(XC),d=(XS-XC)/n;
   for(let i=1;i<=n;i++){const X=XS-d*i,Y=868+(YP-868)*i/n;if(i<n)box(X-1.4,X+d,Y,Y+3,-L,L,cuoio);box(X+d-1,X+d+.4,Y+3,Y+6,-L+1,L-1,scuro);}
   for(const s of[1,-1]){const Q=[],U=[];for(const[x,y]of[[XS,868],[XC,868],[XC,YP+4]]){const v=V(x,y,s*(L-1));Q.push(v.x,v.y,v.z);U.push(x,y);}mesh(Q,U,[0,1,2],corsi);tubo(V(XS+3,868,s*L),V(XC,YP+5,s*L),2.6,2.6,scuro,4);}
   {const Q=[],U=[],I=[],m=12;for(let i=0;i<=m;i++){const X=XP+(XC+7-XP)*i/m,y=yn(X);for(const[z,q]of[[-39,16],[-HW,0],[HW,0],[39,16]]){const v=V(X,y+q,z);Q.push(v.x,v.y,v.z);U.push(0,0);}if(i<m)for(let k=0;k<3;k++){const a=i*4+k;I.push(a,a+1,a+4,a+1,a+5,a+4);}}mesh(Q,U,I,nero);}
   const rail=P=>{let q=null,b=null;for(const[X,Y,z]of P){const a=V(X,Y-24,z),c=V(X,Y-12,z);tubo(V(X,Y+4,z),a,2,1.8,legno,6);if(q){tubo(q,a,2.6,2.6,legno,6);tubo(b,c,1.3,1.3,legno,5);}q=a;b=c;}};
   for(const s of[1,-1]){const zz=HW-1;rail([[XS,868,s*(L-1)],[XS-35,868-29,s*(L-1)],[XS-70,868-58,s*(L-1)],[XC-3,YP,s*(L-1)]]);
    rail([[XC-3,YP,s*(L-1)],...[0,1,2,3,4,5,6].map(i=>{const X=XC-8-(XC-8-XP-3)*i/6;return[X,yn(X),s*zz];}),[XP+3,yn(XP),s*10],[XP+3,yn(XP),0]]);
    rail([[XC-8,YP,s*zz],[634,794,s*52],[634,794,s*76],[642,ys(642)+2,s*(w(642)-7)]]);}}
  /* porta verso gli Alloggi, nel muro di fondo */
  {const X=XW,W=PW+2;box(X,muro(YC2)+4,YC2-PH,YC2,-W,W,scuro).userData.tappo=1;for(const s of[1,-1])box(X-2,X,YC2-PH+3,YC2-1,s*1,s*(W-3),scuro).userData.tappo=1;for(const z of[-W,W])cil(X-2,YC2-PH-2,YC2,z,3,3,ottone,8);tubo(V(X-2,YC2-PH-1,-W-2),V(X-2,YC2-PH-1,W+2),3.5,3.5,ottone,8);
   for(const z of[-75,75]){if(NU){{const Y=YC2-84,q=z*.76;lanterna(X-9,Y,q,6.5);tubo(V(X+1,Y-10,q),V(X-9,Y-9.5,q),1,1,ottone,5);}continue;}const m=new THREE.Mesh(new THREE.SphereGeometry(7*S,8,6),ambra);m.position.copy(V(muro(YC2-46)-10,YC2-46,z));g.add(m);}}}
  /* --- ponte levatoio di poppa: un pezzo solo incernierato in basso. Chiuso (u=0) completa lo scafo e ne segue la curva; aperto (u=1) è la rampa di carico, tenuta da due funi --- */
  if(RB<40){const i0=g.children.length,X0=2525,X1=2637,n=14,lar=X=>88-28*(X-2522)/118,G=[],C=[2524,1139];
   for(let i=0;i<=n;i++){const X=X0+(X1-X0)*i/n,a=yb(X-3),b=yb(X+3),l=Math.hypot(6,b-a),N=[(a-b)/l,6/l];G.push({X,Y:yb(X),N,z:lar(X)});}   /* N: verso fuori */
   const q=(i,o,z)=>{const k=Math.min(n-1,Math.floor(i)),t=i-k,a=G[k],b=G[k+1],m=(p,r)=>p+(r-p)*t;return V(m(a.X,b.X)+m(a.N[0],b.N[0])*o,m(a.Y,b.Y)+m(a.N[1],b.N[1])*o,z);},Z=i=>{const k=Math.min(n-1,Math.floor(i));return G[k].z+(G[k+1].z-G[k].z)*(i-k);};
   const foglio=(o,d,mat,verso,sk)=>{const Q=[],U=[],I=[],A=[];for(let i=0;i<=n;i++){for(const s of[1,-1]){const p=q(i,o,s*(Z(i)-d));Q.push(p.x,p.y,p.z);U.push(s*(Z(i)-d)/300,i*12/300);A.push(corsa(G[i].X)+Z(i)-s*Z(i),giroY(G[i].Y));}if(i<n){const a=i*2;verso?I.push(a,a+1,a+2,a+1,a+3,a+2):I.push(a,a+2,a+1,a+1,a+2,a+3);}}const m=mesh(Q,U,I,mat);if(sk&&NU)segna(m,A);return m;};
   foglio(7.5,0,pelle,true,1);foglio(1.5,2.5,marrone,false);
   for(const s of[1,-1]){for(let i=0;i<n;i++)tubo(q(i,4.4,s*(Z(i)-1.6)),q(i+1,4.4,s*(Z(i+1)-1.6)),3.6,3.6,legno,7);   /* bordi */
    let p=null;for(let i=.9;i<=n*.80;i+=1.85){const a=q(i,1.5,s*(Z(i)-5)),b=q(i,-20,s*(Z(i)-5));tubo(a,b,1.3,1.3,ottone,6);if(p)tubo(p,b,1.7,1.7,ottone,6);{const m=new THREE.Mesh(new THREE.SphereGeometry(2.1*S,8,6),ottone);m.position.copy(b);g.add(m);}p=b;}
    for(let i=0;i<n;i++)tubo(q(i,.7,s*46),q(i+1,.7,s*46),1.5,1.5,ferro,5);   /* bandelle dei cardini */
    tubo(V(C[0],C[1]+1.6,s*30),V(C[0],C[1]+1.6,s*62),3.2,3.2,ferro,9);}
   tubo(q(n,4.4,-Z(n)),q(n,4.4,Z(n)),3.8,3.8,legno,7);tubo(q(0,4.6,-Z(0)),q(0,4.6,Z(0)),3.6,3.6,legno,7);tubo(q(n*.5,8.6,-Z(n*.5)),q(n*.5,8.6,Z(n*.5)),2.6,2.6,legno,6);
   for(let i=1;i<n;i+=.75)tubo(q(i,.7,-Z(i)+7),q(i,.7,Z(i)-7),1.25,1.25,legno,5);   /* listelli contro le scivolate */
   const ponte=new THREE.Group(),B=g.children.splice(i0),c=V(...C,0);for(const o of B){o.position.sub(c);o.userData.porta=1;o.userData.ponte=1;ponte.add(o);}ponte.position.copy(c);ponte.name='ponte';g.add(ponte);
   /* funi: dalla carrucola in cima al vano al bordo del ponte */
   const funi=[1,-1].map(s=>{const A=V(2622,1004,s*(lar(2622)-7)),
     /* carrucola a razze in cima al vano: gira con la fune */
     ru=new THREE.Group(),rz=9;{const t=new THREE.TorusGeometry(rz*S,1.7*S,8,28);t.rotateY(Math.PI/2);const a=new THREE.Mesh(t,ferro);a.castShadow=true;ru.add(a);for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.5*S,2*rz*S,1.9*S),ferro);b.rotation.x=k*Math.PI/3;ru.add(b);}const h=new THREE.Mesh(new THREE.CylinderGeometry(2.6*S,2.6*S,8*S,12),ottone);h.rotation.z=Math.PI/2;ru.add(h);}
     ru.position.copy(V(2622,1004-rz,s*(lar(2622)-7)));ru.traverse(o=>{o.userData.minuto=1;o.userData.porta=1;});g.add(ru);
     const ge=new THREE.CylinderGeometry(1.35*S,1.35*S,1,7,18),m=new THREE.Mesh(ge,corda);m.castShadow=true;m.frustumCulled=false;m.userData.minuto=1;g.add(m);return{m,A,ru,s,rz,r0:ge.attributes.position.array.slice(),P:q(n*.76,0,s*(Z(n*.76)-3.2)).sub(c)};});
   const ANG=(46+35)*Math.PI/180,X_=new THREE.Vector3(1,0,0),t=new THREE.Vector3(),su=new THREE.Vector3(0,1,0);
   const lungo=fi=>t.copy(funi[0].P).applyAxisAngle(X_,-fi).add(c).sub(funi[0].A).length(),LU=lungo(0);
   g.userData.ponte={gruppo:ponte,X:X0,ang:ANG,cardine:c.clone(),lungo,incl:46*Math.PI/180,Lp:q(n,0,0).sub(c).length(),set(u){this.posa(ANG*u,0,0);},
    /* fi: angolo dal chiuso; vib: quanto vibrano le funi */
    posa(fi,vib,T){this.fi=fi;ponte.rotation.x=-fi;for(const f of funi){t.copy(f.P).applyAxisAngle(X_,-fi).add(c).sub(f.A);const l=t.length();f.ru.rotation.x=(l-LU)/(f.rz*S);f.m.scale.set(1,l,1);f.m.position.copy(f.A).addScaledVector(t,.5);f.m.quaternion.setFromUnitVectors(su,t.multiplyScalar(1/l));
      if(vib>.004||f.mossa){f.mossa=vib>.004;const p=f.m.geometry.attributes.position,a=vib*5*S*Math.sin(T*41+f.s),b=vib*2.2*S*Math.sin(T*83+f.s*2);for(let i=0;i<p.count;i++){const y=f.r0[i*3+1]+.5;p.array[i*3]=f.r0[i*3]+a*Math.sin(Math.PI*y)*.5;p.array[i*3+2]=f.r0[i*3+2]+a*Math.sin(Math.PI*y)+b*Math.sin(2*Math.PI*y);}p.needsUpdate=true;}}},
    /* copia ferma del ponte, per le collisioni */copia(u,nome){const k=ponte.clone(true);k.rotation.x=-ANG*u;k.traverse(o=>{o.userData={...o.userData,gruppo:nome,parete:u<1?1:0,minuto:undefined};});return k;}};g.userData.ponte.set(0);}
 /* placche, spine e costole sono piantate nello scafo: la parte interna si ferma nel suo spessore, così non spunta nelle stanze */
 if(NU){const T=new THREE.Vector3();g.children.forEach(m=>{if(!m.isMesh||!m.userData.fuori||m.userData.tappo||m.material===pelle||m.material===vetro)return;m.updateMatrix();const inv=m.matrix.clone().invert(),p=m.geometry.attributes.position;let c=0;for(let i=0;i<p.count;i++){T.fromBufferAttribute(p,i).applyMatrix4(m.matrix);const X=1440-T.z/S,Y=840-T.y/S,z=Math.abs(T.x/S);if((m.material===costa)&&X>1862&&X<2084&&Y>470&&Y<600&&Y>yc(X)+4&&z>40){const L=g.userData.dentro(X,Y)+3;if(z<L){T.x=Math.sign(T.x)*L*S;T.applyMatrix4(inv);p.setXYZ(i,T.x,T.y,T.z);c=1;}continue;}if(X<1120||X>2540||Y>1142||Y<(X<1872?880:X<2146?712:600)||z<120)continue;const L=lat(X,Y)-5;if(z<L){T.x=Math.sign(T.x)*L*S;T.applyMatrix4(inv);p.setXYZ(i,T.x,T.y,T.z);c=1;}}if(c)p.needsUpdate=true;});}
 if(luce!==1)new Set(g.children.map(m=>m.material)).forEach(m=>{if(m!==vetro)m.color.multiplyScalar(luce);});   /* schiarisce dove la scena è più buia */
 if(NU){smussa(THREE,g,S);g.updateMatrixWorld(true);g.userData.lumi=[];g.traverse(o=>{if(o.isMesh&&o.material.emissive&&o.material.emissive.getHex()===0xffb24d&&o.geometry.type==='LatheGeometry')g.userData.lumi.push(o.position.clone());});}
 g.userData.aiuti={SX,rampaY:x=>815-110*(x-1778)/(SX-1778),veste,THREE,S,V,dentro:g.userData.dentro,lv,PONTE,lx,giu,lat,w,yb,ys,yc,muro,tubo,mesh,st,marrone,corsi,ORLO,XW,PW,PH,legno,ottone,ferro,vetro,luce};   /* servono a interni.js */
 return g;}
