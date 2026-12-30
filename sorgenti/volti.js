/* I volti: calmi. Le palpebre sbattono ogni tanto, la bocca si muove appena per mangiare, bere e sbadigliare, gli occhi seguono di poco quello che si guarda. Niente altro. */
const lim=(x,a,b)=>x<a?a:x>b?b:x,dolce=(a,b,x)=>{x=lim((x-a)/(b-a),0,1);return x*x*(3-2*x);},R=Math.random;
const fin=(a,b,c,d,t)=>dolce(a,b,t)*(1-dolce(c,d,t));
/* durante i gesti: solo lo sbadiglio */
export function visoGesto(n,t,T,w=1){return n==='sbadiglio'?{apri:.30*fin(.45,1.30,T-1.35,T-.45,t)*w,occhi:.62*fin(.60,1.35,T-1.25,T-.35,t)*w}:null;}
/* durante i lavori: solo quello che chiede chi mangia o beve (P.viso) */
export function visoLavoro(n,t,w=1,extra=null){if(!extra)return null;const v={};for(const k in extra)v[k]=extra[k]*w;return v;}
export function volti(THREE,G,O,palp){
 const V=()=>new THREE.Vector3(),pezzi=palp.filter(o=>o.morphTargetDictionary&&'apri' in o.morphTargetDictionary),occ=['S','D'].map(l=>O['occhio'+l]).filter(Boolean),q=new THREE.Quaternion(),d=V();
 const st={ok:pezzi.length>0,apri:0,va:0,ch:0,bat:1.5+R()*4,bt:9,mast:R()*6,ox:0,oy:0};
 st.passo=(dt,x)=>{if(dt<=0||!st.ok)return;
  /* bocca: al massimo un terzo dell'apertura vera; masticando sale e scende appena, a labbra quasi chiuse */
  let ap=lim((x.viso&&x.viso.apri)||0,0,.32);if(x.mastica){st.mast+=dt*7.2;ap=Math.max(ap,x.mastica*(.030+.045*Math.max(0,Math.sin(st.mast))));}
  {const w=11,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){st.va+=(w*w*(ap-st.apri)-2*w*st.va)*h;st.apri+=st.va*h;}if(!isFinite(st.apri)){st.apri=ap;st.va=0;}}
  /* palpebre: un battito ogni tanto; chiuse quando si dorme */
  st.bat-=dt;if(st.bat<0){st.bat=3.2+R()*4.6;st.bt=0;}st.bt+=dt;const b=st.bt<.24?(st.bt<.085?dolce(0,.085,st.bt):1-dolce(.10,.24,st.bt)):0,ch=Math.max(b,x.occhi||0,x.viso&&x.viso.occhi||0);
  /* occhi: pochi gradi verso quello che si guarda, piano */
  let gx=0,gy=0;const te=O.testa;if(x.punto){te.updateWorldMatrix(true,false);te.worldToLocal(d.copy(x.punto));d.y-=.053;d.z-=.088;gx=Math.atan2(d.x,Math.max(.05,d.z));gy=-Math.atan2(d.y,Math.hypot(d.x,d.z));}
  else if(x.sguardo){te.updateWorldMatrix(true,false);te.getWorldQuaternion(q).invert();const a=(x.verso||0)+x.sguardo[0],e=x.sguardo[1];d.set(Math.sin(a)*Math.cos(e),-Math.sin(e),Math.cos(a)*Math.cos(e)).applyQuaternion(q);gx=Math.atan2(d.x,Math.max(.05,d.z));gy=-Math.atan2(d.y,Math.hypot(d.x,d.z));}
  gx=.085*Math.tanh(gx*.55);gy=.045*Math.tanh(gy*.50);const k=1-Math.exp(-dt*7);st.ox+=(gx-st.ox)*k;st.oy+=(gy-st.oy)*k;for(const o of occ)o.rotation.set(st.oy,st.ox,0,'YXZ');
  for(const o of pezzi){const I=o.morphTargetInfluences,D=o.morphTargetDictionary;I.fill(0);I[D.chiudi]=lim(ch,0,1);I[D.apri]=lim(st.apri,0,.32);const u=o.material&&o.material.userData&&o.material.userData.uCh;if(u)u.value=ch;}};
 return st;}
