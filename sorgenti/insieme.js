/* La nave condivisa: ognuno manda dieci volte al secondo la posa del suo personaggio (ossa, dita, armi in pugno) e vede quella degli altri.
   Si manda la posa e non i comandi, cosi' gli altri fanno proprio quello che fa chi li guida e il computer non deve ricalcolare i movimenti.
   Gli altri si vedono con 160 millesimi di ritardo: serve a passare liscio da una posa alla successiva. */
const CHI=['asonnes','panlan','athena','quarto'],OGNI=100,RITARDO=160,VERSO=1;
const AIUTO=/^(clavicola|omero|deltoide|avan|mezz|occhio)/,POS=['bacino','spallaS','spallaD'];
const nomiOssa=G=>G.userData.ossaRete||(G.userData.ossaRete=Object.keys(G.userData.ossa).filter(n=>!AIUTO.test(n)).sort());
const lim=(x,a,b)=>x<a?a:x>b?b:x;
/* ---------- la posa in pochi byte ---------- */
export function scriviPosa(THREE,G,S,t){const u=G.userData,O=u.ossa,N=nomiOssa(G),at=u.attacco,ti=u.tiro,b=new ArrayBuffer(1024),d=new DataView(b);let o=0;const f=x=>{d.setFloat32(o,x,true);o+=4;},c=x=>{d.setUint8(o,x);o++;};
 G.updateMatrixWorld(true);const P=at?at.pezzi:[],m=new THREE.Matrix4(),W=[];let fl=0;const rif=(l,q)=>{m.copy(O['polso'+l].matrixWorld).invert().multiply(q.matrixWorld);W.push(m.clone());};
 P.forEach((a,i)=>{if(a.o.matrixAutoUpdate)return;fl|=1<<i;const l=a.mano||'D';if(l==='S')fl|=32<<i;rif(l,a.o);});
 if(ti&&ti.st.inMano){fl|=4;rif(ti.D.tipo==='arco'?'S':'D',ti.T);const fr=ti.T.userData.freccia;if(fr&&fr.visible)fl|=8;}if(u.steso)fl|=16;
 c(VERSO);c(fl);c(u.arma?u.arma.i:0);c(lim(Math.round((ti&&ti.st.d||.15)*200),0,255));d.setUint32(o,t>>>0,true);o+=4;f(G.position.x/S);f(G.position.y/S);f(G.position.z/S);f(G.rotation.y);
 for(const n of POS){const q=O[n].position;f(q.x);f(q.y);f(q.z);}c(N.length);for(const n of N){const q=O[n].quaternion;for(const x of[q.x,q.y,q.z,q.w]){d.setInt16(o,Math.round(lim(x,-1,1)*32767),true);o+=2;}}
 const L=u.dita&&u.dita.LATI;for(const l of['S','D'])for(let k=0;k<8;k++){const a=L&&L[l];d.setInt8(o,a?Math.round(lim(k<5?a.c[k]:a.e[k-5],-1.2,1.2)*100):0);o++;}
 const v=u.volto;c(v?lim(Math.round(v.apri*255),0,255):0);c(u.occhiChiusi?lim(Math.round(u.occhiChiusi*255),0,255):0);
 for(const w of W){const e=w.elements;for(const i of[0,1,2,4,5,6,8,9,10,12,13,14])f(e[i]);}return b.slice(0,o);}
export function leggiPosa(b){try{const d=new DataView(b.buffer,b.byteOffset,b.byteLength);let o=0;const f=()=>{const x=d.getFloat32(o,true);o+=4;if(!isFinite(x))throw 0;return x;},c=()=>d.getUint8(o++);if(c()!==VERSO)return null;const q={fl:c(),posto:c(),corda:c()/200};q.t=d.getUint32(o,true);o+=4;q.p=[f(),f(),f()];q.a=f();q.pos=[];for(let i=0;i<9;i++)q.pos.push(f());const n=c();q.q=new Float32Array(n*4);for(let i=0;i<n*4;i++){q.q[i]=d.getInt16(o,true)/32767;o+=2;}q.dita=[];for(let i=0;i<16;i++)q.dita.push(d.getInt8(o++)/100);q.apri=c()/255;q.occhi=c()/255;q.w=[];let k=0;for(const x of[1,2,4])if(q.fl&x)k++;for(let i=0;i<k;i++){const e=[];for(let j=0;j<12;j++)e.push(f());q.w.push(e);}return q;}catch(e){return null;}}
/* ---------- la posa addosso al personaggio ---------- */
function applicatore(THREE,G,S){const u=G.userData,O=u.ossa,N=nomiOssa(G),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),m=new THREE.Matrix4(),w=new THREE.Matrix4(),inv=new THREE.Matrix4();const mx=(a,b,t)=>a+(b-a)*t;let posto=-1;
 const luogo=(a,b,t)=>{G.position.set(mx(a.p[0],b.p[0],t)*S,mx(a.p[1],b.p[1],t)*S,mx(a.p[2],b.p[2],t)*S);let d=(b.a-a.a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;G.rotation.y=a.a+d*t;};
 const arma=(o,l,x,y,t)=>{const e=m.elements;[0,1,2,4,5,6,8,9,10,12,13,14].forEach((i,j)=>e[i]=y?mx(x[j],y[j],t):x[j]);e[3]=e[7]=e[11]=0;e[15]=1;w.multiplyMatrices(O['polso'+l].matrixWorld,m);o.matrix.multiplyMatrices(inv.copy(o.parent.matrixWorld).invert(),w);o.matrixAutoUpdate=false;o.matrixWorldNeedsUpdate=true;o.updateMatrixWorld(true);};
 return{luogo,tutto(a,b,t,dt){if(a.q.length!==N.length*4||b.q.length!==N.length*4)return;luogo(a,b,t);const z=t<.5?a:b;
  if(u.arma&&z.posto!==posto&&z.posto<u.arma.posti.length){posto=z.posto;u.arma.metti(posto);}
  POS.forEach((n,i)=>O[n].position.set(mx(a.pos[i*3],b.pos[i*3],t),mx(a.pos[i*3+1],b.pos[i*3+1],t),mx(a.pos[i*3+2],b.pos[i*3+2],t)));
  N.forEach((n,i)=>{qa.fromArray(a.q,i*4);qb.fromArray(b.q,i*4);O[n].quaternion.copy(qa.slerp(qb,t)).normalize();});
  if(u.ausili)u.ausili.passo();if(u.dita&&u.dita.metti)['S','D'].forEach((l,j)=>{const v=[];for(let k=0;k<8;k++)v.push(mx(a.dita[j*8+k],b.dita[j*8+k],t));u.dita.metti(l,v);});
  if(u.volto&&u.volto.ok)u.volto.passo(dt,{viso:{apri:mx(a.apri,b.apri,t)},occhi:mx(a.occhi,b.occhi,t)});
  /* armi: in pugno seguono la mano, altrimenti tornano al loro posto sul corpo */const via=!!(z.fl&16);if(u.arma_)u.arma_.visible=!via;const P=u.attacco?u.attacco.pezzi:[],ti=u.tiro;
  if(ti){const in_=!!(z.fl&4);if(in_&&ti.T.parent!==G.children[0])G.children[0].add(ti.T);if(!in_&&ti.T.parent===G.children[0]){ti.T.matrixAutoUpdate=true;ti.via();}if(ti.T.parent!==G.children[0])ti.T.parent.visible=!via;}
  G.updateMatrixWorld(true);const pari=(a.fl&103)===(b.fl&103)&&a.w.length===b.w.length;let k=0;const A=pari?a:z,B=pari?b:null;
  P.forEach((q,i)=>{if(z.fl&(1<<i)){arma(q.o,z.fl&(32<<i)?'S':'D',A.w[k],B&&B.w[k],t);k++;}else if(!q.o.matrixAutoUpdate){q.o.matrixAutoUpdate=true;q.o.updateMatrix();q.o.matrixWorldNeedsUpdate=true;}});
  if(ti&&z.fl&4){const T=ti.T;arma(T,ti.D.tipo==='arco'?'S':'D',A.w[k],B&&B.w[k],t);if(T.userData.corda){T.userData.corda(z.corda);const fr=T.userData.freccia;fr.visible=!!(z.fl&8);fr.position.set(-.012,0,-z.corda);}}
  if(u.arma)u.arma.pendi(dt);}};}
/* ---------- il nome sopra la testa ---------- */
function cartello(THREE,testo){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='58px Georgia, serif';const l=Math.min(480,x.measureText(testo).width+56);x.fillStyle='rgba(8,26,33,.72)';x.beginPath();x.roundRect(256-l/2,18,l,92,16);x.fill();x.fillStyle='#ffd592';x.textAlign='center';x.textBaseline='middle';x.fillText(testo,256,66,470);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));s.renderOrder=20;s.visible=false;return s;}
/* ---------- la linea ---------- */
export function insieme(THREE,{S,METRO,sc,cam,base,carica,nome,cambiato,avviso}){
 const A={},fru=new THREE.Frustum(),pm=new THREE.Matrix4(),sf=new THREE.Sphere(),v=new THREE.Vector3();let w=null,parola='',vuole=false,ok=false,mio=null,bordo=[],prova=0,batte=0,ultima=null,manda=0,attesa=null,risposta=null,riprova=0;
 let chiave='';try{chiave=sessionStorage.getItem('careless-linea')||'';if(!chiave)sessionStorage.setItem('careless-linea',chiave=crypto.randomUUID());}catch(e){chiave=String(Math.random()).slice(2);}
 const M={get dentro(){return ok;},get mio(){return mio;},get bordo(){return bordo;},altri:A,occupato:k=>ok&&k!==mio&&bordo.includes(k),
  /* c'e' un centralino a questo indirizzo? */
  async cerca(){if(!base)return false;try{const r=await fetch(base+'/nave',{cache:'no-store'});return r.ok&&(await r.json()).centralino===1;}catch(e){return false;}},
  entra(p){parola=p;vuole=true;prova=0;return new Promise(r=>{if(risposta)risposta('rete');risposta=r;apri();});},
  esci(){vuole=false;ok=false;mio=null;bordo=[];clearTimeout(riprova);clearInterval(batte);if(w){const x=w;w=null;x.onclose=null;x.close(1000);}if(attesa){attesa.r(false);attesa=null;}pulisci();cambiato();},
  /* chiede un personaggio: vero se era libero */
  prendi(k){if(!ok||!w)return Promise.resolve(false);if(attesa)attesa.r(false);return new Promise(r=>{const q=attesa={k,r:x=>{clearTimeout(q.t);r(x);}};q.t=setTimeout(()=>{if(attesa===q)attesa=null;r(false);},5000);w.send(JSON.stringify({t:'chi',chi:k}));});},
  lascia(){if(mio){mio=null;ultima=null;if(ok&&w)w.send(JSON.stringify({t:'chi',chi:null}));}for(const k in A)nascondi(A[k]);},
  passo(dt,io){const ora=performance.now();if(ok&&mio&&io&&io.userData.chi===mio&&io.userData.ossa&&w&&w.readyState===1&&ora-manda>=OGNI&&w.bufferedAmount<4000){manda=ora-manda>OGNI*2?ora:manda+OGNI;ultima=scriviPosa(THREE,io,S,ora);w.send(ultima);}
   pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fru.setFromProjectionMatrix(pm);for(const k in A){const a=A[k];if(!a.G||!a.L.length||!bordo.includes(k)||k===mio){nascondi(a);continue;}mostra(a,dt,ora);}}};
 function nascondi(a){if(a.G)a.G.visible=false;if(a.c)a.c.visible=false;}
 function pulisci(){for(const k in A){A[k].L.length=0;nascondi(A[k]);}}
 function mostra(a,dt,ora){const L=a.L,t=ora-a.off-RITARDO;while(L.length>2&&L[1].t<=t)L.shift();let x=L[0],y=L[1]||x,u=y.t>x.t?lim((t-x.t)/(y.t-x.t),0,1):1;/* raggiunta una stanza dal menu: si compare la', senza volare attraverso la nave */if(Math.hypot(x.p[0]-y.p[0],x.p[1]-y.p[1],x.p[2]-y.p[2])>4*METRO){if(u<1)y=x;else x=y;u=0;}
  const G=a.G;a.ap.luogo(x,y,u);sf.center.copy(G.position);sf.center.y+=METRO*S;sf.radius=2*METRO*S;const d=v.copy(sf.center).sub(cam.position).length()/S/METRO,ve=d<8||d<45&&fru.intersectsSphere(sf);G.visible=ve;a.c.visible=ve&&d<30;if(!ve)return;a.ap.tutto(x,y,u,dt);
  G.userData.ossa.testa.getWorldPosition(v);const h=lim(d*.055,.16,.7)*METRO*S;a.c.position.set(v.x,v.y+.34*METRO*S+h*.3,v.z);a.c.scale.set(h*4,h,1);}
 async function arriva(k){let a=A[k];if(a)return a;a=A[k]={L:[],off:null,G:null,ap:null,c:null};try{const G=await carica(k);a.ap=applicatore(THREE,G,S);a.c=cartello(THREE,nome(k));sc.add(a.c);G.visible=false;a.G=G;}catch(e){console.error('insieme',k,e);delete A[k];}return a;}
 function posa(b){const k=CHI[b[0]];if(!k||k===mio)return;const a=A[k];if(!a)return;const q=leggiPosa(b.subarray(1));if(!q)return;const ora=performance.now(),s=ora-q.t,z=a.L[a.L.length-1];/* i due orologi: vale il ritardo piu' piccolo visto, che poi cede piano */if(a.off===null||Math.abs(s-a.off)>4000){a.off=s;a.L.length=0;}else{a.off=Math.min(a.off+.4,s);if(z&&q.t<=z.t)return;}
  /* chi era in pausa riparte da adesso, non al rallentatore */if(z&&q.t-z.t>500){a.L.length=0;a.L.push({...z,t:q.t-100});}a.L.push(q);if(a.L.length>30)a.L.shift();}
 function apri(){clearTimeout(riprova);if(w){w.onclose=null;w.close();}let x;try{x=w=new WebSocket(base.replace(/^http/,'ws')+'/nave');}catch(e){caduta();return;}x.binaryType='arraybuffer';x.onopen=()=>x.send(JSON.stringify({t:'entra',parola,chiave}));
  x.onmessage=e=>{if(x!==w)return;if(typeof e.data!=='string'){posa(new Uint8Array(e.data));return;}if(e.data==='o')return;let o;try{o=JSON.parse(e.data);}catch(_){return;}
   if(o.t==='dentro'){ok=true;const di_nuovo=prova>0;prova=0;clearInterval(batte);batte=setInterval(()=>{if(w&&w.readyState===1)w.send('p');},20000);if(risposta){risposta('si');risposta=null;}if(mio){const k=mio;M.prendi(k).then(si=>{if(!si&&ok){mio=null;avviso(nome(k)+' ora è di un altro player: scegli un altro personaggio per farti vedere');}else if(di_nuovo)avviso('Di nuovo sulla nave condivisa');cambiato();});}cambiato();}
   else if(o.t==='no'){vuole=false;ok=false;if(risposta){risposta(o.perche);risposta=null;}cambiato();}
   else if(o.t==='preso'){if(attesa&&attesa.k===o.chi){const q=attesa;attesa=null;if(o.si)mio=o.chi;q.r(o.si);cambiato();}}
   else if(o.t==='bordo'){const prima=bordo;bordo=o.chi.filter(k=>CHI.includes(k));for(const k of prima)if(!bordo.includes(k)&&A[k]){A[k].L.length=0;A[k].off=null;nascondi(A[k]);}for(const k of bordo)if(k!==mio)arriva(k);/* chi e' appena salito vede subito anche chi sta fermo in pausa */if(ultima&&mio&&w.readyState===1&&bordo.some(k=>!prima.includes(k)&&k!==mio))setTimeout(()=>{if(ok&&ultima&&w&&w.readyState===1)w.send(ultima);},900);cambiato();}};
  x.onclose=()=>{if(x===w)caduta();};}
 function caduta(){const era=ok;ok=false;w=null;clearInterval(batte);bordo=[];pulisci();if(attesa){attesa.r(false);attesa=null;}if(!vuole){cambiato();return;}if(risposta){risposta('rete');risposta=null;vuole=false;cambiato();return;}
  if(era)avviso('Collegamento caduto: continui da solo mentre riprovo');prova++;riprova=setTimeout(apri,Math.min(15000,1000*2**Math.min(prova-1,4)));cambiato();}
 return M;}
