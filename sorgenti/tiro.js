/* Le armi secondarie: pistola per Asonnes e Athena, arco per Pan Lan. Modelli provvisori, disegnati qui.
   Spazio dell'arma: +z dove punta, +y in alto, origine nell'impugnatura. Lo sparo parte da chi chiama (suSparo). */
const lim=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,dolce=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export const SECONDE={
 athena:{n:'Pistola',tipo:'pistola',colore:[.45,1.6,3.0],luce:0x8fdcff,cad:.24,osso:'ancaD',p:[-.262,.90,.005],corpo:0x8d98a2,scuro:0x23303a,fregio:0xc9b27a,impu:0x3a4a4c},
 asonnes:{n:'Pistola',tipo:'pistola',colore:[3.2,1.25,.35],luce:0xffa25a,cad:.24,osso:'ancaD',p:[-.285,.88,.02],corpo:0x3a3640,scuro:0x17151c,fregio:0x9a7440,impu:0x4a3a6c},
 panlan:{n:'Arco',tipo:'arco',colore:[1.5,.75,3.2],luce:0xa478ff,cad:1.05,osso:'petto',p:[.02,1.20,-.255],corpo:0x2a2230,scuro:0x15121a,fregio:0x7a5cff,impu:0x5a1f26},
 quarto:{n:'Pistola',tipo:'pistola',colore:[.5,1.5,3.2],luce:0x7ec8ff,cad:.24,osso:'ancaD',p:[-.300,.88,.02],corpo:0x23242c,scuro:0x101116,fregio:0xc08d42,impu:0x2b2830}};
export function pistola(THREE,D){
 const G=new THREE.Group(),m=(c,r,me,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:me,...(e?{emissive:c,emissiveIntensity:e}:{})}),A=m(D.corpo,.34,.85),B=m(D.scuro,.5,.6),F=m(D.fregio,.32,.9),I=m(D.impu,.8,.0),L=m(D.luce,.4,0,1.5);
 const su=(g,k,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,k);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);G.add(o);return o;},P=Math.PI/2;
 const taglia=(pts,sp,sm=.004)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:sp-2*sm,bevelEnabled:true,bevelThickness:sm,bevelSize:sm,bevelSegments:2,curveSegments:8});g.translate(0,0,-sp/2+sm);g.rotateY(-P);return g;};   /* profilo (z,y) con spessore in x */
 su(taglia([[-.062,.026],[-.058,.074],[-.02,.088],[.075,.088],[.092,.070],[.092,.034],[.040,.020],[-.02,.018]],.038,.006),A);                       /* cassa */
 su(taglia([[-.030,.026],[.012,.026],[.004,-.030],[-.014,-.088],[-.052,-.098],[-.062,-.082],[-.044,-.030]],.030,.007),I);                        /* impugnatura */
 su(taglia([[-.014,-.090],[-.052,-.100],[-.062,-.084],[-.066,-.104],[-.050,-.116],[-.012,-.106]],.034,.004),F);
 for(let i=0;i<4;i++)su(new THREE.TorusGeometry(.0205,.0022,6,14),B,0,-.008-.019*i,-.016-.0072*i,P-.32,0,0).scale.set(.82,1.05,1);
 su(new THREE.CylinderGeometry(.0155,.0185,.185,8),A,0,.062,.178,P);su(new THREE.CylinderGeometry(.0205,.0205,.020,8),F,0,.062,.096,P);su(new THREE.CylinderGeometry(.0215,.0170,.030,8),F,0,.062,.268,P);su(new THREE.CylinderGeometry(.0105,.0105,.004,12),B,0,.062,.284,P);   /* canna ottagonale */
 su(taglia([[.09,.030],[.235,.040],[.235,.048],[.09,.050]],.016,.003),B);su(taglia([[.09,.076],[.255,.078],[.255,.083],[.09,.088]],.010,.002),B);
 su(new THREE.CylinderGeometry(.0235,.0235,.052,16),B,0,.056,.030,P);for(let i=0;i<6;i++){const a=i/6*6.283;su(new THREE.CapsuleGeometry(.0052,.034,3,6),L,Math.cos(a)*.0215,.056+Math.sin(a)*.0215,.030,P);}                                        /* tamburo con le celle di aether */
 su(new THREE.TorusGeometry(.0245,.0028,6,20),F,0,.056,.003);su(new THREE.TorusGeometry(.0245,.0028,6,20),F,0,.056,.057);
 su(new THREE.TorusGeometry(.021,.0030,6,16,3.5),F,0,.004,.030,0,P,2.9);su(taglia([[.016,.024],[.023,.024],[.026,.002],[.020,-.008]],.006,.0015),B);                                                                                    /* guardia e grilletto */
 su(taglia([[-.050,.074],[-.036,.080],[-.046,.108],[-.066,.116],[-.070,.108],[-.056,.098]],.011,.002),F);su(taglia([[.246,.082],[.262,.082],[.260,.094]],.004,.001),F);
 G.userData.bocca=new THREE.Vector3(0,.062,.292);return G;}
export function arco(THREE,D){
 const G=new THREE.Group(),m=(c,r,me,e)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:me,side:THREE.DoubleSide,...(e?{emissive:c,emissiveIntensity:e}:{})}),A=m(D.corpo,.42,.35),I=m(D.impu,.85,0),F=m(D.fregio,.45,.1,.55),B=m(D.scuro,.5,.5);
 /* un solo flettente ricurvo, poi lo specchio: spina (y,z), larghezza in x, spessore in z */
 const spina=t=>{const y=.05+.60*t-.05*t*t,z=.018+.055*Math.sin(t*2.6)-.225*Math.pow(t,2.2)+.115*dolce(.72,1,t);return[y,z];},N=30,K=8;
 const nastro=(la,sp,off,t0=0,t1=1)=>{const v=[],ix=[];for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),[y,z]=spina(t),[y2,z2]=spina(t+.01),dy=y2-y,dz=z2-z,l=Math.hypot(dy,dz),ny=-dz/l,nz=dy/l;for(let j=0;j<K;j++){const a=j/K*6.283,c=Math.cos(a),s=Math.sin(a),w=la(t)*Math.sign(c)*Math.pow(Math.abs(c),.7),h=sp(t)*Math.sign(s)*Math.pow(Math.abs(s),.7)+off;v.push(w,y+ny*h,z+nz*h);}}for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*K+j,b=i*K+(j+1)%K;ix.push(a,b,a+K,b,b+K,a+K);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;};
 for(const s of[1,-1])for(const[g,k]of[[nastro(t=>mix(.021,.0075,t),t=>mix(.0115,.0045,t),0),A],[nastro(t=>.0032*(1-t*.6),t=>.0022,.0125,.10,.80),F],[nastro(t=>mix(.024,.015,t),t=>.014,0,.02,.09),B],[nastro(()=>.0125,()=>.0085,0,.955,1),B]]){const o=new THREE.Mesh(g,k);o.scale.y=s;G.add(o);}
 {const o=new THREE.Mesh(new THREE.CapsuleGeometry(.0165,.085,5,12),I);o.position.set(0,0,.016);o.scale.set(.9,1,1.15);G.add(o);for(const y of[-.052,.052]){const q=new THREE.Mesh(new THREE.TorusGeometry(.018,.0035,6,16),B);q.position.set(0,y,.017);q.rotation.x=Math.PI/2;G.add(q);}}
 const c=spina(1),cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6*3),3));cg.setIndex([0,1,2,2,1,3,2,3,4,4,3,5]);const co=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:0xcfc4ff,side:THREE.DoubleSide}));co.frustumCulled=false;co.userData.ombra=1;G.add(co);
 G.userData.corda=d=>{const p=cg.attributes.position,w=.0007;[[c[0],c[1]],[0,-d],[-c[0],c[1]]].forEach(([y,z],i)=>{p.setXYZ(i*2,-w,y,z);p.setXYZ(i*2+1,w,y,z);});p.needsUpdate=true;};G.userData.corda(.15);
 const f=freccia(THREE,D);f.visible=false;G.add(f);G.userData.freccia=f;G.userData.bocca=new THREE.Vector3(0,.0,.12);return G;}
/* la freccia: cocca in zero, punta a +z */
export function freccia(THREE,D){const G=new THREE.Group(),L=.74,l=new THREE.MeshStandardMaterial({color:0x4a3428,roughness:.7}),me=new THREE.MeshStandardMaterial({color:0xb8bcc6,roughness:.3,metalness:.9}),e=new THREE.MeshStandardMaterial({color:D.fregio,emissive:D.fregio,emissiveIntensity:.7,roughness:.6,side:THREE.DoubleSide});
 const a=new THREE.Mesh(new THREE.CylinderGeometry(.0038,.0038,L,7),l);a.rotation.x=Math.PI/2;a.position.z=L/2;const p=new THREE.Mesh(new THREE.ConeGeometry(.0105,.055,4),me);p.rotation.x=Math.PI/2;p.position.z=L+.022;G.add(a,p);
 for(let i=0;i<3;i++){const s=new THREE.Shape();s.moveTo(.012,0);s.lineTo(.055,.017);s.lineTo(.115,.013);s.lineTo(.135,0);const q=new THREE.Mesh(new THREE.ShapeGeometry(s),e);q.rotation.set(0,-Math.PI/2,0);const g=new THREE.Group();g.add(q);g.rotation.z=i*2.094;G.add(g);}G.userData.lungo=L;return G;}
export function tiro(THREE,g,O,base,k,at_,alto){
 const D=SECONDE[k],V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),M=()=>new THREE.Matrix4(),arcoSi=D.tipo==='arco',T=arcoSi?arco(THREE,D):pistola(THREE,D),lato=arcoSi?'S':'D';
 const X=V(1,0,0),Y=V(0,1,0),q1=Q(),q2=Q(),v1=V(),v2=V(),m1=M(),m2=M(),up=V(),mira=V(),pre={p:V(),q:Q()};
 /* posto a riposo, attaccato all'osso */
 const o=O[D.osso],orig=V();for(let b=o;b&&b.isBone;b=b.parent)orig.add(base[b.name]);const avR=arcoSi?V(0,0,-1):V(0,-1,.10).normalize(),suR=arcoSi?V(-Math.sin(.62),Math.cos(.62),0):V(0,0,1);
 const terna=(av,su,q)=>{const y=v1.copy(su).addScaledVector(av,-su.dot(av)).normalize().clone(),x=V().crossVectors(y,av);return q.setFromRotationMatrix(m1.makeBasis(x,y,av));};
 const casa=V(...D.p).sub(orig),casaQ=terna(avR,suR,Q());
 const st={armata:false,e:0,m:0,mira:false,t:9,vuole:0,rin:0,tende:0,dopo:0,tieni:false,suSparo:null,inMano:false};
 const metti=()=>{o.add(T);T.position.copy(casa);T.quaternion.copy(casaQ);T.scale.setScalar(arcoSi?1:.86);st.inMano=false;if(arcoSi){T.userData.corda(.15);T.userData.freccia.visible=false;}};metti();
 if(!arcoSi){/* fondina */const f=new THREE.Mesh(new THREE.CapsuleGeometry(.036,.15,5,12),new THREE.MeshStandardMaterial({color:0x2a211d,roughness:.75}));f.scale.set(.72,1,1.15);f.position.copy(casa).add(V(0,-.155,.055));o.add(f);const b=new THREE.Mesh(new THREE.TorusGeometry(.041,.005,6,20),new THREE.MeshStandardMaterial({color:D.fregio,roughness:.4,metalness:.8}));b.rotation.x=Math.PI/2;b.scale.set(.74,1.16,1);b.position.copy(casa).add(V(0,-.075,.055));o.add(b);}
 /* quanto arriva il braccio teso, dalla spalla al palmo */const LB=(V(...base.gomitoD.toArray?base.gomitoD.toArray():base.gomitoD).length()+V(...base.polsoD.toArray?base.polsoD.toArray():base.polsoD).length())*.985+.095;
 const F={n:D.n,D,st,T,get attivo(){return st.armata||st.e>0;},get armata(){return st.armata;},
  sfodera(){st.armata=!st.armata;if(!st.armata){st.vuole=0;st.dopo=0;}return st.armata;},
  via(){st.armata=false;st.e=0;st.m=0;st.vuole=0;st.dopo=0;st.rin=0;metti();at_.pugno(0);},
  premi(){st.vuole=.45;st.dopo=1.1;},
  bocca(v){T.updateWorldMatrix(true,false);return T.localToWorld(v.copy(T.userData.bocca));},
  /* dopo il movimento del corpo. ex: {el: quanto si guarda in alto, az: scarto fra corpo e mira} */
  applica(dt,ex){if(!st.armata&&st.e<=0)return;const e0=st.e;st.e=lim(st.e+(st.armata?dt/.34:-dt/.38)*(st.m>.25&&!st.armata?0:1),0,1);if(st.e<=0&&!st.armata){F.via();return;}
   st.t+=dt;st.vuole=Math.max(0,st.vuole-dt);st.dopo=Math.max(0,st.dopo-dt);if(st.tieni){st.vuole=Math.max(st.vuole,.1);st.dopo=1.1;}const alza=st.armata&&st.e>=1&&(st.mira||st.dopo>0||ex.sempre);st.m+=((alza?1:0)-st.m)*(1-Math.exp(-dt*(alza?13:7)));if(!alza&&st.m<.004)st.m=0;st.rin*=Math.exp(-dt*(arcoSi?9:13));
   if(arcoSi){st.tende=alza&&st.m>.6?lim((st.t-.38)/.55,0,1):Math.max(0,st.tende-dt*4);if(!alza)st.t=Math.max(st.t,.30);}
   const m=dolce(0,1,st.m),el=lim(ex.el||0,-1.1,1.1)*m,az=lim(ex.az||0,-.7,.7)*m,psi=(arcoSi?-.92:ex.sempre?.38:.62)*m+az*.6;
   if(m>.001){O.vita.quaternion.premultiply(q1.setFromAxisAngle(Y,psi*.42)).premultiply(q2.setFromAxisAngle(X,-el*.24));O.petto.quaternion.premultiply(q1.setFromAxisAngle(Y,psi*.58)).premultiply(q2.setFromAxisAngle(X,-el*.30));O.collo.quaternion.premultiply(q1.setFromAxisAngle(Y,-psi*.45+az*.3)).premultiply(q2.setFromAxisAngle(X,-el*.14));O.testa.quaternion.premultiply(q1.setFromAxisAngle(Y,-psi*.45+az*.3)).premultiply(q2.setFromAxisAngle(X,-el*.20));}
   g.updateWorldMatrix(true,false);O.bacino.updateWorldMatrix(false,true);const cen=g.worldToLocal(V().setFromMatrixPosition(O.petto.matrixWorld));cen.y+=.10;
   const r=st.rin,el2=el+r*(arcoSi?.02:.10);mira.set(Math.sin(az)*Math.cos(el2),Math.sin(el2),Math.cos(az)*Math.cos(el2));up.set(-Math.sin(az)*Math.sin(el2),Math.cos(el2),-Math.cos(az)*Math.sin(el2));const sx=V().crossVectors(up,mira),ind=mira.clone().negate();
   /* mano che va al posto dell'arma e la prende */
   const pr=st.e<1?Math.pow(Math.sin(Math.PI*st.e),.7):0;
   if(pr>.01){o.updateWorldMatrix(true,false);const c=g.worldToLocal(o.localToWorld(casa.clone())),B=g.getWorldQuaternion(Q()).invert().multiply(o.getWorldQuaternion(Q())),av=avR.clone().applyQuaternion(B),su=suR.clone().applyQuaternion(B);if(arcoSi){c.x+=.10;c.y+=.12;}at_.mano(lato,c,arcoSi?V(.3,1,.2).normalize():su,arcoSi?V(1,.1,.8).normalize():av.clone().negate(),pr,1);}
   if(e0<.5&&st.e>=.5||e0>=.5&&st.e<.5&&st.armata===false&&st.inMano){}
   const mano=st.e>=.5;if(mano!==st.inMano){if(mano){g.add(T);st.inMano=true;}else metti();}
   if(m>.001){if(!arcoSi){const P=g.worldToLocal(V().setFromMatrixPosition(O.spallaD.matrixWorld)).addScaledVector(sx,ex.sempre?.075:.045).addScaledVector(up,ex.sempre?.085:.045).addScaledVector(mira,LB-.05*r);at_.mano('D',P,up,ind,m,1);}
    else{const P=cen.clone().add(v1.set(-.025,.175,.085)).addScaledVector(mira,.61);at_.mano('S',P,up,ind,m,1);const d=mix(.16,.56,dolce(0,1,st.tende)),pesca=1-dolce(.16,.38,st.t),N=P.clone().addScaledVector(mira,-d).addScaledVector(up,-.012);N.addScaledVector(sx,-.20*pesca).addScaledVector(up,-.30*pesca).addScaledVector(mira,-.10*pesca);at_.mano('D',N,up,ind.clone().addScaledVector(sx,-.35).normalize(),m,.8);st.d=d;}}
   at_.pugno(Math.max(mano?1:0,pr));
   if(st.inMano){at_.presa(lato,pre);const su=V(0,0,1).applyQuaternion(pre.q),av=V(0,-1,0).applyQuaternion(pre.q);terna(av,su,T.quaternion);/* in mira l'arma guarda esattamente dove si spara */if(m>.02)T.quaternion.slerp(terna(mira.clone(),up,q2),m);T.position.copy(pre.p);
    if(arcoSi){const f=T.userData.freccia,su_=m>.5&&st.t>.36;T.userData.corda(su_?st.d:.15+.05*r*Math.sin(st.t*90));f.visible=su_;f.position.set(-.012,.0,-st.d||-.15);f.rotation.set(0,.012,0);}T.updateMatrix();}
   if(st.vuole>0&&alza&&st.m>.93&&st.t>=D.cad&&(!arcoSi||st.tende>=1)){st.t=0;st.vuole=0;st.tende=0;st.rin=1;if(arcoSi)T.userData.freccia.visible=false;if(st.suSparo)st.suSparo();}}};
 return F;}
/* quello che vola: scie di aether e frecce che restano piantate */
export function proiettili(THREE,sc,S,METRO,FX){const L=[],piante=[],geoS=new THREE.CylinderGeometry(.012,.002,1,6,1,true);geoS.rotateX(Math.PI/2);geoS.translate(0,0,-.5);const v=new THREE.Vector3(),scala=METRO*S;
 const lancia=(D,da,a,su)=>{const d=a.clone().sub(da),l=d.length();d.divideScalar(l||1);const arc=D.tipo==='arco',G=new THREE.Group();G.scale.setScalar(scala);
   const s=new THREE.Mesh(geoS,new THREE.MeshBasicMaterial({color:new THREE.Color(...D.colore),transparent:true,opacity:arc?.55:.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));s.scale.set(arc?1:1.3,arc?1:1.3,arc?1.1:.9);s.userData.ombra=1;s.frustumCulled=false;G.add(s);let f=null;if(arc){f=freccia(THREE,D);G.add(f);}
   G.position.copy(da);G.lookAt(a);sc.add(G);const q={G,s,f,d,l,x:0,v:(arc?46:85)*scala,su,D,t:0,n0:da.clone()};L.push(q);return q;};
 return{lancia,piante,get vivi(){return L.length;},passo(dt){for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;q.x+=q.v*dt;const fin=q.l-(q.f?.70*scala:0);q.s.scale.z=Math.min(q.f?1.1:.9,q.x/scala+.05);
    if(q.f&&dt>0)FX.scia((q.n0.x+q.d.x*q.x)/S,(q.n0.y+q.d.y*q.x)/S,(q.n0.z+q.d.z*q.x)/S,q.D.colore);
    if(q.x<fin){q.G.position.copy(q.n0).addScaledVector(q.d,q.x);continue;}
    L.splice(i,1);q.G.position.copy(q.n0).addScaledVector(q.d,Math.max(0,fin));q.G.remove(q.s);q.s.material.dispose();const os=q.su?q.su(q):null;
    if(q.f&&os!==false){if(os&&os.attach){q.G.updateMatrixWorld(true);os.updateWorldMatrix(true,false);os.attach(q.G);}q.G.userData.nasce=0;piante.push(q.G);if(piante.length>12){const x=piante.shift();x.removeFromParent();}}else sc.remove(q.G);}
   for(let i=piante.length-1;i>=0;i--){const p=piante[i];p.userData.nasce+=dt;const f=p.children[0];if(f)f.rotation.x=.05*Math.exp(-p.userData.nasce*7)*Math.sin(p.userData.nasce*95);if(p.userData.nasce>25){p.removeFromParent();piante.splice(i,1);}}},
  tutto(){for(const q of L)sc.remove(q.G);L.length=0;for(const p of piante)p.removeFromParent();piante.length=0;}};}
