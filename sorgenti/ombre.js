/* Ombre del sole tenute in memoria, invece di ridisegnare tutta la nave a ogni fotogramma.
   - vicina: 9 metri attorno a chi cammina, nitida; lontana: tutta la nave, con forme semplificate. Si ridisegnano un pezzo per volta, su piu' fotogrammi, e solo quando ci si sposta, il sole si muove o qualcosa cambia posto
   - viva: chi cammina e gli oggetti che si muovono, a ogni fotogramma, con una sagoma semplice
   Il bordo e' lo stesso di prima (media di 3x3 punti), ma con 4 letture invece di 17. */
export const OMBRA_V='varying vec3 vOw;\n',OMBRA_F=`varying vec3 vOw;uniform highp sampler2DShadow uOa,uOb,uOv;uniform mat4 uOma,uOmb,uOmv;uniform vec3 uOn,uOz;
float pcfN(highp sampler2DShadow m,vec3 q,float n){vec2 u=q.xy*n-.5,b=floor(u),f=u-b,A=2.-f,B=1.+f,p=(b-.5+1./A)/n,r=(b+1.5+f/B)/n;return(A.x*A.y*texture(m,vec3(p,q.z))+B.x*A.y*texture(m,vec3(r.x,p.y,q.z))+A.x*B.y*texture(m,vec3(p.x,r.y,q.z))+B.x*B.y*texture(m,vec3(r,q.z)))/9.;}
float ombraNave(float kb){float s=1.,k=1.;
 if(uOn.x>0.){vec3 a=(uOma*vec4(vOw,1.)).xyz;k=smoothstep(.455,.49,max(abs(a.x-.5),abs(a.y-.5)));if(k<1.)s=pcfN(uOa,vec3(a.xy,a.z-uOz.x*kb),uOn.x);}
 if(k>0.){vec3 b=(uOmb*vec4(vOw+(vOw-vLw)*1.5,1.)).xyz;float t=max(abs(b.x-.5),abs(b.y-.5))<.498?pcfN(uOb,vec3(b.xy,b.z-uOz.y*kb),uOn.y):1.;s=k<1.?mix(s,t,k):t;}
 if(uOn.z>0.&&s>0.){vec3 v=(uOmv*vec4(vOw,1.)).xyz;if(max(abs(v.x-.5),abs(v.y-.5))<.495)s=min(s,pcfN(uOv,vec3(v.xy,v.z-uOz.z*kb),uOn.z));}
 return s;}
`;
export function ombre(THREE,ren,sc,S,U,qual){
 const M1=S*21.538,Q={alta:{f:2048,v:1536,k:70e3},media:{f:1536,v:1024,k:45e3},leggera:{f:1024,v:0,k:30e3}}[qual],v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),RV=9*M1,RP=7*M1;
 const carta=n=>{const t=new THREE.WebGLRenderTarget(n,n,{format:THREE.RedFormat,type:THREE.UnsignedByteType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false,depthBuffer:true}),d=new THREE.DepthTexture(n,n,THREE.UnsignedShortType);d.minFilter=d.magFilter=THREE.LinearFilter;d.compareFunction=THREE.LessEqualCompare;t.depthTexture=d;return t;};
 const OS=new THREE.Scene();OS.matrixAutoUpdate=OS.matrixWorldAutoUpdate=false;const GV=new THREE.Group(),GL=new THREE.Group(),GM=new THREE.Group(),GP=new THREE.Group();OS.add(GV,GL,GM,GP);
 const mat=(side,ex)=>{const m=new THREE.MeshDepthMaterial({side,...ex});m.colorWrite=false;return m;},LATO=[THREE.BackSide,THREE.FrontSide,THREE.DoubleSide],MAT=LATO.map(s=>mat(s)),DEP=new WeakMap();
 const latoDi=m=>m.shadowSide!==null&&m.shadowSide!==undefined?m.shadowSide:LATO[m.side],matDi=m=>{if(!(m.alphaTest>0))return MAT[LATO.indexOf(latoDi(m))];let q=DEP.get(m);if(!q)DEP.set(m,q=mat(latoDi(m),{map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest}));return q;};
 /* una inquadratura dal sole: assi a,b sul piano, d verso il sole */
 const inquadra=()=>{const c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;return{a:v3(),b:v3(),d:v3(0,1,0),ca:0,cb:0,c:v3(1e9,0,0),cam:c,m:new THREE.Matrix4(),lungo:1,t:-1e9};};
 const nave=new THREE.Box3(v3(-.2,-.2,-.8),v3(.2,.2,.8)),an=v3();
 const estremi=x=>{let a=1e9,b=-1e9;for(let i=0;i<8;i++){const q=(i&1?nave.max.x:nave.min.x)*x.x+(i&2?nave.max.y:nave.min.y)*x.y+(i&4?nave.max.z:nave.min.z)*x.z;if(q<a)a=q;if(q>b)b=q;}return[a,b];};
 function mira(q,ca,cb,ra,rb){const[z0,z1]=estremi(q.d),n=.02,L=z1-z0+2*n,a=q.a,b=q.b,d=q.d,c=q.cam;q.ca=ca;q.cb=cb;q.ra=ra;q.rb=rb;q.lungo=L;c.left=-ra;c.right=ra;c.top=rb;c.bottom=-rb;c.near=0;c.far=L;c.updateProjectionMatrix();c.matrixWorld.makeBasis(a,b,d).setPosition(a.x*ca+b.x*cb+d.x*(z1+n),a.y*ca+b.y*cb+d.y*(z1+n),a.z*ca+b.z*cb+d.z*(z1+n));c.matrixWorldInverse.copy(c.matrixWorld).invert();
  const x=.5/ra,y=.5/rb;q.m.set(a.x*x,a.y*x,a.z*x,.5-ca*x,b.x*y,b.y*y,b.z*y,.5-cb*y,-d.x/L,-d.y/L,-d.z/L,(z1+n)/L,0,0,0,1);}
 const Y=v3(0,1,0),Z=v3(0,0,1);
 /* attorno a un punto, spostandosi a scatti di un punto dell'immagine per non tremare */
 function attorno(q,d,p,r,n){q.d.copy(d);q.a.crossVectors(Y,d).normalize();q.b.crossVectors(d,q.a);q.c.copy(p);const k=2*r/n;mira(q,Math.round(p.dot(q.a)/k)*k,Math.round(p.dot(q.b)/k)*k,r,r);}
 /* tutta la nave, con la lunghezza della nave lungo il lato dell'immagine */
 function intera(q,d){q.d.copy(d);q.a.copy(Z).addScaledVector(d,-Z.dot(d));if(q.a.lengthSq()<1e-3)q.a.set(1,0,0).addScaledVector(d,-d.x);q.a.normalize();q.b.crossVectors(d,q.a);const[a0,a1]=estremi(q.a),[b0,b1]=estremi(q.b),m=.3*M1;mira(q,(a0+a1)/2,(b0+b1)/2,(a1-a0)/2+m,(b1-b0)/2+m);}
 let A={t:carta(Q.f),q:inquadra()},B={t:carta(Q.f),q:inquadra()},C={t:carta(Q.f),q:inquadra()};const V=Q.v?{t:carta(Q.v),q:inquadra()}:null;let passi=0,disegnati=0;for(const x of[A,B,C,V])if(x){const r=ren.getRenderTarget();ren.setRenderTarget(x.t);ren.clear(true,true,false);ren.setRenderTarget(r);}
 /* finche' una mappa non c'e' (o non serve, in qualita' bassa) al suo posto sta un foglio di un punto: senza, la scheda video rifiuta il disegno */{const t=carta(1),r=ren.getRenderTarget();ren.setRenderTarget(t);ren.clear(true,true,false);ren.setRenderTarget(r);U.uOa.value=U.uOb.value=U.uOv.value=t.depthTexture;}
 function stampa(t,cam,pulisci){const r=ren.getRenderTarget(),a=ren.autoClear;ren.autoClear=false;ren.setRenderTarget(t);if(pulisci)ren.clear(true,true,false);ren.render(OS,cam);ren.setRenderTarget(r);ren.autoClear=a;}
 /* ---- i pezzi fermi: solo la forma, divisi a cubetti di nave ---- */
 const CE=5.5*M1,CY=4*M1,GR=.034*M1,gia={};let fermi=new Set(),ora=null;
 function pezzo(F,n,lato){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const x=F[i*3+k];if(x<a[k])a[k]=x;if(x>b[k])b[k]=x;}const c=[0,1,2].map(k=>(a[k]+b[k])/2),h=[0,1,2].map(k=>Math.max(1e-6,(b[k]-a[k])/2)),I=new Int16Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)I[i*4+k]=Math.round((F[i*3+k]-c[k])/h[k]*32767);
  const g=new THREE.BufferGeometry(),at=new THREE.BufferAttribute(I,4,true);at.onUpload(function(){this.array=null;});g.setAttribute('position',at);g.boundingSphere=new THREE.Sphere(v3(),2);const o=new THREE.Mesh(g,MAT[lato]);o.frustumCulled=false;o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;o.matrixWorld.makeScale(...h).setPosition(...c);o.userData={c:v3(...c),r:Math.hypot(...h),n:n/3};return o;}
 function costruisci(chiave,lista){const F=new Set(lista),celle=new Map(),T=[],box=new THREE.Box3(),v=v3();
  for(const o of lista){o.updateWorldMatrix(true,false);const g=o.geometry,P=g.attributes.position,n=P.count,W=new Float32Array(n*3),m=o.matrixWorld,ix=g.index?g.index.array:null,da=g.drawRange.start,q=Math.min(g.index?g.index.count:n,da+g.drawRange.count);for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z;}
   const K=new Int32Array(Math.floor((q-da)/3)),lato=LATO.indexOf(latoDi(o.material));let j=0;for(let i=da;i+2<q;i+=3,j++){const a=(ix?ix[i]:i)*3,b=(ix?ix[i+1]:i+1)*3,c=(ix?ix[i+2]:i+2)*3,k=(((Math.floor((W[a]+W[b]+W[c])/3/CE)+32)<<8|(Math.floor((W[a+2]+W[b+2]+W[c+2])/3/CE)+64))<<4|(Math.floor((W[a+1]+W[b+1]+W[c+1])/3/CY)+7))<<2|lato;K[j]=k;let e=celle.get(k);if(!e)celle.set(k,e={n:0,k:0,lato});e.n++;}T.push([W,ix,da,q,K,m.determinant()<0]);}
  for(const e of celle.values())e.F=new Float32Array(e.n*9);
  for(const[W,ix,da,q,K,gira]of T){let j=0;for(let i=da;i+2<q;i+=3,j++){const e=celle.get(K[j]),F=e.F;let k=e.k*9;const x=[ix?ix[i]:i,ix?ix[i+(gira?2:1)]:i+(gira?2:1),ix?ix[i+(gira?1:2)]:i+(gira?1:2)];for(let h=0;h<3;h++){const a=x[h]*3;F[k++]=W[a];F[k++]=W[a+1];F[k++]=W[a+2];}e.k++;}}
  const vicini=[],GRO=[[],[],[]];for(const e of celle.values()){const o=pezzo(e.F,e.n*3,e.lato);box.expandByPoint(v.copy(o.userData.c).subScalar(0).add(v3().setFromMatrixScale(o.matrixWorld)));box.expandByPoint(v.copy(o.userData.c).sub(v3().setFromMatrixScale(o.matrixWorld)));vicini.push(o);
   /* da lontano basta la sagoma: i punti si raccolgono su una griglia fitta e i triangoli schiacciati spariscono */
   const G=e.F,l=GRO[e.lato],R=new Float32Array(e.n*9);let k=0;for(let i=0;i<e.n;i++){const w=i*9,q=[0,1,2,3,4,5,6,7,8].map(h=>Math.round(G[w+h]/GR));if(q[0]===q[3]&&q[1]===q[4]&&q[2]===q[5]||q[3]===q[6]&&q[4]===q[7]&&q[5]===q[8]||q[0]===q[6]&&q[1]===q[7]&&q[2]===q[8])continue;for(let h=0;h<9;h++)R[k++]=q[h]*GR;}if(k)l.push(R.subarray(0,k).slice());e.F=null;}
  const lontani=[];GRO.forEach((l,lato)=>{let b=[],n=0;const chiudi=()=>{if(!n)return;const F=new Float32Array(n);let k=0;for(const x of b){F.set(x,k);k+=x.length;}lontani.push(pezzo(F,n/3,lato));b=[];n=0;};for(const x of l){b.push(x);n+=x.length;if(n>25e3*9)chiudi();}chiudi();});
  gia[chiave]={fermi:F,vicini,lontani,box};}
 function scegli(chiave){const g=gia[chiave];if(ora===g)return;ora=g;fermi=g.fermi;nave.copy(g.box).expandByScalar(.5*M1);GV.clear();GL.clear();for(const o of g.vicini)GV.add(o);for(const o of g.lontani)GL.add(o);lavoro=null;A.q.t=B.q.t=-1e9;A.q.c.set(1e9,0,0);censita=0;}
 /* ---- quello che si muove: gemelli con la stessa forma, le stesse ossa e lo stesso posto ---- */
 const GEM=new WeakMap();let censita=0,corpi=[];
 function gemello(o){let p=GEM.get(o);if(p)return p;const m=matDi(o.material);if(o.isSkinnedMesh){p=new THREE.SkinnedMesh(o.geometry,m);p.skeleton=o.skeleton;p.bindMode=o.bindMode;p.bindMatrix=o.bindMatrix;p.bindMatrixInverse=o.bindMatrixInverse;p.boundingSphere=o.boundingSphere;}else if(o.isInstancedMesh){p=new THREE.InstancedMesh(o.geometry,m,0);p.instanceMatrix=o.instanceMatrix;p.boundingSphere=o.boundingSphere;}else p=new THREE.Mesh(o.geometry,m);
  if(o.morphTargetInfluences)p.morphTargetInfluences=o.morphTargetInfluences;p.matrixAutoUpdate=p.matrixWorldAutoUpdate=false;p.matrixWorld=o.matrixWorld;p.frustumCulled=o.frustumCulled;let q=o,n=false;while(q){if(q===radice)n=true;q=q.parent;}p.userData={o,nave:n,u:[0,0,0,0,0],lon:!!o.userData.lontano,t:-1e9,ossa:null};GEM.set(o,p);return p;}
 /* quando si e' mosso l'ultima volta: chi sta fermo da un po' resta solo nell'ombra in memoria */
 const mossoIl=p=>{const u=p.userData;if(!p.isSkinnedMesh)return u.t;if(!u.ossa||u.v!==versione){u.v=versione;const I=u.o.geometry.attributes.skinIndex,b=u.o.skeleton.bones,q=new Set();for(let i=0;i<I.count;i++)q.add(I.getX(i));u.ossa=[...q].map(i=>corpi.indexOf(b[i])).filter(i=>i>=0);}let t=-1e9;for(const i of u.ossa)if(tempi[i]>t)t=tempi[i];return t;};
 let radice=null;
 function censisci(){GM.clear();sc.traverse(o=>{if(o.isMesh&&o.castShadow&&!fermi.has(o)&&!(o.material.transparent))GM.add(gemello(o));});}
 const visto=(p,ferme)=>{const o=p.userData.o;if(!(o.visible||ferme&&p.userData.lon)||!o.castShadow)return false;for(let q=o.parent;q;q=q.parent)if(!q.visible)return false;return true;};
 function allinea(p){const o=p.userData.o;if(p.geometry!==o.geometry)p.geometry=o.geometry;if(o.isInstancedMesh){p.count=o.count;}if(p.skeleton&&p.skeleton!==o.skeleton)p.skeleton=o.skeleton;}
 /* qualcosa della nave ha cambiato posto (porte, casse, ponte levatoio)? */
 let mossa=0,posti=[],tempi=[],versione=0;function mosso(){let m=false;const v=.004*M1;for(const p of GM.children){if(!p.userData.nave||p.isSkinnedMesh)continue;const e=p.matrixWorld.elements,u=p.userData.u,vis=p.userData.o.visible?1:0;if(Math.abs(e[12]-u[0])+Math.abs(e[13]-u[1])+Math.abs(e[14]-u[2])>v||Math.abs(e[0]-u[3])>.01||vis!==u[4]){u[0]=e[12];u[1]=e[13];u[2]=e[14];u[3]=e[0];u[4]=vis;p.userData.t=passi;m=true;}}
  for(let i=0;i<corpi.length;i++){const e=corpi[i].matrixWorld.elements,u=posti[i]||(posti[i]=[0,0,0,0]);if(Math.abs(e[12]-u[0])+Math.abs(e[13]-u[1])+Math.abs(e[14]-u[2])>v||Math.abs(e[0]-u[3])>.02){u[0]=e[12];u[1]=e[13];u[2]=e[14];u[3]=e[0];tempi[i]=passi;m=true;}}return m;}
 /* ---- disegno a pezzi ---- */
 let lavoro=null;
 function comincia(tipo,d,p){const q=C.q;q.t=passi;let l;if(tipo==='A'){attorno(q,d,p,RV,Q.f);l=ora.vicini.filter(o=>{const u=o.userData;return Math.abs(u.c.dot(q.a)-q.ca)<RV+u.r&&Math.abs(u.c.dot(q.b)-q.cb)<RV+u.r;});}else{intera(q,d);q.c.set(0,0,0);l=ora.lontani.slice();}q.mossa=mossa;lavoro={tipo,l,k:0,primo:true};}
 function avanza(tutto){const w=lavoro,F=w.tipo==='A'?GV:GL;GV.visible=GL.visible=GM.visible=GP.visible=false;F.visible=true;for(const o of F.children)o.visible=false;let n=0;const b=tutto?1e12:Q.k;while(w.k<w.l.length&&(n===0||n+w.l[w.k].userData.n<b)){const o=w.l[w.k++];o.visible=true;n+=o.userData.n;}const fine=w.k>=w.l.length;if(fine){GM.visible=true;for(const p of GM.children){p.visible=p.userData.nave&&visto(p,true);if(p.visible)allinea(p);}}stampa(C.t,C.q.cam,w.primo);w.primo=false;disegnati+=n;
  if(fine){const x=w.tipo==='A'?A:B;if(w.tipo==='A')A=C;else B=C;C=x;lavoro=null;scrivi();}}
 function scrivi(){U.uOa.value=A.t.depthTexture;U.uOma.value=A.q.m;U.uOb.value=B.t.depthTexture;U.uOmb.value=B.q.m;const mm=20*M1/1000;U.uOz.value.set(mm/A.q.lungo,mm*2/B.q.lungo,V?mm/V.q.lungo:0);U.uOn.value.x=A.q.t>-1e8?Q.f:0;U.uOn.value.y=Q.f;}
 const ap=(a,b)=>a.distanceTo(b);/* per angoli piccoli: radianti */
 return{gia,costruisci,scegli,mat:MAT[2],get disegnati(){return disegnati;},set disegnati(v){disegnati=v;},radice:o=>{radice=o;},corpi:l=>{corpi=l;posti=[];tempi=l.map(()=>-1e9);versione++;},GP,
  censisci:()=>{censita=0;},
  /* da fuori: basta quella di tutta la nave */
  fuori(d){if(censita--<=0){censita=1;censisci();}lavoro=null;comincia('B',d);avanza(true);U.uOn.value.x=0;U.uOn.value.z=0;A.q.t=-1e9;A.q.c.set(1e9,0,0);},
  /* a piedi, ogni fotogramma. p = punto davanti a chi cammina, c = chi cammina */
  passo(d,p,c,viva,subito){passi++;if(censita--<=0){censita=24;censisci();}if((passi&3)===0||subito)if(mosso())mossa++;
   if(subito){lavoro=null;comincia('B',d);avanza(true);comincia('A',d,p);avanza(true);}
   else{if(!lavoro){const a=A.q,b=B.q,ea=ap(a.d,d),eb=ap(b.d,d),via=a.c.distanceTo(p);if(via>2*M1||ea>.0018&&passi-a.t>18||a.mossa!==mossa)comincia('A',d,p);else if(eb>.0055||b.mossa!==mossa&&passi-b.t>40)comincia('B',d);}if(lavoro)avanza(false);}
   if(V&&viva){attorno(V.q,d,c,RP,Q.v);GV.visible=GL.visible=false;GM.visible=GP.visible=true;for(const p of GM.children){p.visible=(!p.userData.nave||passi-mossoIl(p)<50)&&visto(p,false);if(p.visible)allinea(p);}for(const p of GP.children)p.visible=p.userData.vedi();stampa(V.t,V.q.cam,true);U.uOv.value=V.t.depthTexture;U.uOmv.value=V.q.m;U.uOz.value.z=20*M1/1000/V.q.lungo;U.uOn.value.z=Q.v;}else U.uOn.value.z=0;}};}
export const OMBRA_U=THREE=>({uOa:{value:null},uOb:{value:null},uOv:{value:null},uOma:{value:new THREE.Matrix4()},uOmb:{value:new THREE.Matrix4()},uOmv:{value:new THREE.Matrix4()},uOn:{value:new THREE.Vector3(0,0,0)},uOz:{value:new THREE.Vector3()}});
