/* Polena, corazza della prua e tettuccio della Careless: superfici fitte costruite a sezioni.
   Le forme seguono il disegno della nave intera; gli intagli (vortici, come il Maelstrom) sono della campagna. */
export function esterno(a){const{THREE,S,V,D,tab,w,ys,yb,yc,su,giu,lat,mesh,tubo,corda,ferro,nero,intaglio,telo,legno,cuoio,g}=a;
 const liscio=(x,p,q)=>{const t=Math.max(0,Math.min(1,(x-p)/(q-p)));return t*t*(3-2*t);};
 /* tabella ammorbidita: passa per i punti senza spigoli */
 const curva=T=>{const n=T.length,m=[];for(let i=0;i<n;i++){const s=k=>(T[k+1][1]-T[k][1])/(T[k+1][0]-T[k][0]);if(!i)m.push(s(0));else if(i===n-1)m.push(s(n-2));else{const p=s(i-1),q=s(i);m.push(p*q<=0?0:2*p*q/(p+q));}}
  return x=>{if(x<=T[0][0])return T[0][1];if(x>=T[n-1][0])return T[n-1][1];let i=1;while(x>T[i][0])i++;const h=T[i][0]-T[i-1][0],t=(x-T[i-1][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*T[i-1][1]+(t3-2*t2+t)*h*m[i-1]+(-2*t3+3*t2)*T[i][1]+(t3-t2)*h*m[i];};};
 /* reticolo righe x colonne; aS = (lungo, di traverso con segno dal centro), aM = mezza larghezza */
 const reticolo=(R,mat,{chiuso=false,capo=false}={})=>{const n=R.length,k=R[0].length,Q=[],U=[],I=[],A=[],B=[];
  for(const r of R){let l=0;const L=[0];for(let j=1;j<k;j++){l+=r[j].p.distanceTo(r[j-1].p)/S;L.push(l);}for(let j=0;j<k;j++){const q=r[j];Q.push(q.p.x,q.p.y,q.p.z);U.push(0,0);A.push(q.u,q.v===undefined?L[j]-l/2:q.v);B.push(q.m===undefined?l/2:q.m);}}
  for(let i=0;i<n-1;i++)for(let j=0;j<(chiuso?k:k-1);j++){const j1=(j+1)%k,a=i*k+j,b=i*k+j1,c=a+k,d=b+k;I.push(a,c,b,b,c,d);}
  if(capo)for(const i of[0,n-1])for(let j=1;j<k-1;j++)I.push(i*k,i*k+(i?j+1:j),i*k+(i?j:j+1));
  const M=mesh(Q,U,I,mat);M.geometry.setAttribute('aS',new THREE.Float32BufferAttribute(A,2));M.geometry.setAttribute('aM',new THREE.Float32BufferAttribute(B,1));return M;};
 const dis=T=>curva(T.map(([x,y])=>[x*1.8074,y*1.8074-60]));

 /* ---------- testa e collo: una lama alta davanti, che si allarga nel collo ---------- */
 {const alto=dis([[104,470],[108,458],[116,444],[130,428],[148,410],[168,393],[186,379],[200,371],[211,369],[218,375],[222,389],[226,408],[232,428],[242,447],[257,461],[278,468],[352,467]]),
   basso=dis([[104,476],[107,494],[112,522],[118,550],[124,572],[131,585],[141,587],[153,578],[167,567],[180,561],[190,558],[200,551],[222,547],[262,545],[352,543]]),
   largo=dis([[104,36],[109,41],[122,48],[144,54.5],[172,59.5],[204,63.5],[240,68],[280,76],[320,87],[356,100.8]]),centro=dis([[104,472],[130,476],[176,482],[232,494],[300,502],[356,504]]);
  const X0=104*1.8074,X1=642,R=[];const n=130,k=34;
  const xs=[];for(let i=0;i<=n;i++){const t=i/n;xs.push(X0+(X1-X0)*(t<.62?t*.62:.3844+(t-.62)/.38*.6156));}
  for(const X of xs){const a=alto(X),b=basso(X),l=Math.max(1.6,largo(X)),c=centro(X),m=liscio(X,395,520),r=[];
   for(let j=0;j<=2*k;j++){const q=j/k-1,Y=q<0?c+(a-c)*-q:c+(b-c)*q,aq=Math.abs(q);const lama=Math.pow(1-aq,2.05)*.80+.20*Math.pow(1-aq,.8),collo=Math.pow(Math.max(0,1-Math.pow(aq,2.7)),1/2.05);
    /* due scanalature lungo il collo e il filo della lama */
    const sc=m*(-3.2*Math.exp(-(((q+.30)/.045)**2))-3.2*Math.exp(-(((q-.34)/.045)**2)))-(1-m)*3*(Math.exp(-(((aq-.16)/.035)**2))+.8*Math.exp(-(((aq-.26)/.03)**2)))*liscio(X,215,270)-9*Math.exp(-(((q-.20)/.055)**2))*liscio(X,198,226)*(1-liscio(X,400,432))+3.5*(Math.exp(-(((q-.31)/.05)**2))+Math.exp(-(((q-.09)/.05)**2)))*liscio(X,198,226)*(1-liscio(X,400,432));
    r.push({Y,z:Math.max(0,l*(lama*(1-m)+collo*m)+(aq>.98?0:sc)),u:X});}
   R.push(r);}
  for(const s of[1,-1])reticolo(R.map(r=>{const P=r.map(q=>V(q.u,q.Y,s*q.z)),L=[0];for(let j=1;j<P.length;j++)L.push(L[j-1]+P[j].distanceTo(P[j-1])/S);const T=L[L.length-1],av=q=>Math.min(15,(q.u-X0)*.9+1);
   const o=r.map((q,j)=>{const d=Math.min(L[j],T-L[j],av(q));return{p:P[j],u:q.u,v:(j*2<r.length?-1:1)*Math.max(0,15-d),m:15};});return s>0?o:o.reverse();}),intaglio);
  /* fasce rialzate attorno al collo */
  const fascia=(xa,xb,h,mat)=>{const N=5,F=[];for(let i=0;i<=N;i++){const X=xa+(xb-xa)*i/N,a=alto(X),b=basso(X),l=largo(X),c=centro(X),m=liscio(X,395,520),e=i===0||i===N?-2:h*(i===1||i===N-1?.9:1),r=[],K=44;for(let j=0;j<=K;j++){const q=j/K*2-1,aq=Math.abs(q),Y=q<0?c+(a-c)*-q:c+(b-c)*q,co=Math.pow(Math.max(0,1-Math.pow(aq,2.7)),1/2.05),la=Math.pow(1-aq,1.22);const z=l*(la*(1-m)+co*m);r.push([X,Y+e*Math.sign(q)*Math.pow(aq,3)*(q<0?.15:1),z+e*(1-Math.pow(aq,6)*.6)]);}F.push(r);}
   for(const s of[1,-1])reticolo(F.map(r=>(s>0?r:[...r].reverse()).map(([X,Y,z])=>({p:V(X,Y,s*z),u:X}))),mat);
   for(const s of[1,-1])for(let k=0;k<7;k++){const r=F[2][5+k*5+2],o=new THREE.Mesh(new THREE.SphereGeometry(2.7*S,10,7),ferro);o.scale.set(.6,1,1);o.position.copy(V((xa+xb)/2,r[1],s*(r[2]+.6)));o.castShadow=true;g.add(o);}};
  fascia(414,436,6,nero);fascia(604,632,7,nero);
  /* legature di corda a zigzag sotto il collo, fra due file di borchie */
  for(const s of[1,-1]){const at=(X,q)=>{const c=centro(X),b=basso(X),l=largo(X),m=liscio(X,395,520),Y=c+(b-c)*q,z=l*(Math.pow(1-q,1.22)*(1-m)+Math.pow(Math.max(0,1-Math.pow(q,2.7)),1/2.05)*m);const m1=1-m;const zz=l*((Math.pow(1-q,2.05)*.80+.20*Math.pow(1-q,.8))*m1+Math.pow(Math.max(0,1-Math.pow(q,2.7)),1/2.05)*m);return V(X,Y,s*(zz+3.4));};let p=null;for(let i=0;i<=12;i++){const X=222+i*14.6,q=at(X,(i%2?.40:.02)+(i<2?.03:0));if(p)tubo(p,q,2.1,2.1,corda,7);const o=new THREE.Mesh(new THREE.SphereGeometry(2.6*S,8,6),ferro);o.position.copy(q);g.add(o);p=q;}}
 }
 /* ---------- piastre: foglie d'acciaio che partono dalla testa, seguono la murata e finiscono con una punta all'insù ---------- */
 const foglia=(xa,xb,T,B,h,stacco,s,mat=intaglio)=>{const t=curva(T),b=curva(B),n=64,k=13,R=[];
  const fondo=(X,Y)=>{const y=ys(X);const z=X<636?0:Y<y?w(X)+(y-Y)*.10:Math.max(giu(X,Y),Y<y+75?w(X)-14:0);return z;};
  const collo=X=>w(642)*(.80+.20*liscio(X,330,642));
  for(let i=0;i<=n;i++){const u=i/n,X=xa+(xb-xa)*u,a=t(X),c=b(X),fine=Math.pow(Math.max(0,1-Math.pow(u,5)),.6),inizio=liscio(u,0,.05),r=[],mz=Math.max(1,(c-a)/2);
   const z0=Y=>{const f=liscio(X,620,690);return(X<690?collo(X)*(1-f):0)+(f>0?fondo(Math.max(X,640),Y)*f:0);};
   r.push({p:V(X,a+1,s*(z0(a)+stacco-7)),u:X-xa,v:-mz,m:mz});
   for(let j=0;j<=k;j++){const q=j/k,Y=a+(c-a)*q,go=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,q*.94+.03))),.55),cr=5*Math.exp(-(((q-.30)/.10)**2));r.push({p:V(X,Y,s*(z0(Y)+stacco+(h*go+cr)*fine*(.45+.55*inizio))),u:X-xa,v:(q*2-1)*mz,m:mz});}
   r.push({p:V(X,c-1,s*(z0(c)+stacco-7)),u:X-xa,v:mz,m:mz});if(s<0)r.reverse();R.push(r);}
  reticolo(R,mat,{chiuso:true,capo:true});
  /* borchie lungo il bordo basso */
  for(let i=2;i<9;i++){const X=xa+(xb-xa)*i/11,Y=b(X)-5,o=new THREE.Mesh(new THREE.SphereGeometry(2.3*S,8,6),ferro);const f=liscio(X,620,690);o.position.copy(V(X,Y,s*((X<690?collo(X)*(1-f):0)+(f>0?fondo(Math.max(X,640),Y)*f:0)+stacco+h*.62)));g.add(o);}};
 for(const s of[1,-1]){
  foglia(440,1052,[[440,868],[640,862],[760,862],[900,864],[990,868],[1052,880]],[[440,898],[560,896],[640,888],[720,912],[820,926],[910,922],[990,902],[1052,884]],8,4,s);
  foglia(560,1016,[[560,790],[680,788],[790,784],[860,772],[915,750],[958,722],[988,700],[1016,683]],[[560,806],[640,803],[672,799],[880,799],[930,794],[962,776],[986,748],[1003,715],[1016,689]],10,6,s);
  foglia(404,772,[[404,800],[470,786],[540,766],[600,748],[650,731],[695,712],[732,692],[772,670]],[[404,872],[520,872],[590,858],[630,832],[662,803],[700,796],[730,776],[750,742],[762,708],[772,676]],16,13,s);}

 /* ---------- tettuccio: una sola copertura, dalla punta davanti al parabrezza fino a chiudere la poppa ---------- */
 {const XA=1403,XB=2717,colmo=curva([[1403,487],[1470,456],[1537,424],[1690,387],[1826,367],[1970,361],[2100,370],[2229,392],[2330,411],[2430,431],[2530,462],[2620,512],[2690,574],[2717,612]]),
   orlo=curva([[1403,490],[1500,493],[1640,484],[1800,474],[1910,478],[1990,498],[2060,532],[2130,578],[2200,614],[2280,634],[2400,640],[2500,650],[2600,664],[2717,640]]),
   tav=curva([[1403,0],[1428,46],[1470,112],[1600,222],[1750,330],[1900,392],[2030,411],[2150,406]]);
  const n=128,k=20,riga=i=>{const u=i/n;return u<.86?XA+(2430-XA)*u/.86:2430+(XB-2430)*Math.sin((u-.86)/.14*Math.PI/2);};
  const punto=(x,t,al=0)=>{const xp=Math.min(2716,Math.max(1404,x)),f=liscio(x,2040,2210),d=x>2300?(w(Math.min(2717.5,x+3))-w(x-3))/6:0,l=Math.hypot(d,1),nx=-d/l,nz=1/l,sp=48*nz+92*Math.max(0,nx);
   const a=colmo(x),b=Math.min(orlo(x),x>2120?ys(xp)-1:1e9),c=Math.cos(t*Math.PI/2),e=Math.sin(t*Math.PI/2);          /* t: 0 colmo, 1 orlo */
   const Y=b+(a-b)*Math.pow(c,1-.12*f),L=tav(x)*(1-f)+(w(xp)+sp)*f;let z=L*Math.pow(e,1-.22*f);
   if(f>0&&t>0&&x<2700){const q=Y>yc(xp)?su(xp,Math.min(Y,ys(xp)-1))+10+sp*.75*Math.pow(e,3):0;z=Math.max(z*(1-f)+Math.max(z,q)*f,0);}
   /* nervature: il cuoio si tende fra una centina e l'altra */
   const te=Math.abs(Math.sin((x-1403)/104.5*Math.PI)),av=Math.pow(e,2)*(1-e*.2);const giuY=(1-te)*-0+te*5.5*Math.sin(Math.min(1,t*1.15)*Math.PI*.5)*(1-.55*f);
   return[x+Math.max(0,nx)*sp*f*(t===0?1:1),Y+giuY-al*(.35+.65*c),x>=XB-.5?0:z+al*e*.6];};
  const faccia=(da,a_,al,mat,seg=k,xda=0,xa=n)=>{for(const s of[1,-1]){const R=[];for(let i=xda;i<=xa;i++){const x=riga(i),r=[],t1=typeof a_==='function'?a_(x):a_;for(let j=0;j<=seg;j++){const t=da+(t1-da)*j/seg,p=punto(x,t,al);r.push({p:V(p[0],p[1],s*p[2]),u:p[0],v:undefined,y:0});}
     let l=0;r[0].v=0;for(let j=1;j<=seg;j++){l+=r[j].p.distanceTo(r[j-1].p)/S;r[j].v=l;}if(s<0)r.reverse();R.push(r);}reticolo(R,mat);}};
  faccia(0,1,0,telo);
  faccia(.985,0,-9,cuoio||telo);                       /* sotto: la fodera */
  /* secondo strato di cuoio sul colmo, a scaglie larghe che si accavallano verso poppa */
  const denti=x=>{const p=((x-1403)/88)%1;return(.50-.05*Math.sin((x-1403)/260))*(.80+.26*Math.pow(p,1.6));};
  faccia(0,denti,7,telo,12,4,n-6);
  const denti2=x=>{const p=((x-1440)/61+10)%1;return .205*(.72+.42*Math.pow(p,1.5));};faccia(0,denti2,13,telo,7,8,n-12);
  /* orlo arrotolato e cucito, continuo dalla punta alla poppa */
  for(const s of[1,-1]){const A=[];for(let i=0;i<=n;i+=1){const p=punto(riga(i),1,0);A.push(V(p[0],p[1]-3,s*p[2]));}const c=new THREE.CatmullRomCurve3(A.filter((p,i)=>!i||p.distanceTo(A[i-1])>2*S)),m=new THREE.Mesh(new THREE.TubeGeometry(c,260,6.2*S,9,false),cuoio||telo);m.castShadow=true;g.add(m);
   const L=c.getLength()/S,N=Math.round(L/27);for(let i=2;i<N;i++){const u=i/N,p=c.getPointAt(u),t=c.getTangentAt(u),o=new THREE.Mesh(new THREE.TorusGeometry(6.9*S,1.15*S,5,12),corda);o.position.copy(p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),t);g.add(o);}}
  /* centine di legno sotto la copertura, dal bordo al bordo, e il trave di colmo che entra nella poppa */
  for(let q=0;q<7;q++){const x=1455.5+q*104.5,A=[];for(let i=-14;i<=14;i++){const p=punto(x,Math.min(.97,Math.abs(i)/14),-15);A.push(V(p[0],p[1],Math.sign(i)*p[2]));}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A),40,(q?6.4:4.6)*S,8,false),legno);m.castShadow=true;g.add(m);}
  {const A=[];for(let x=1409;x<=2200;x+=50){const p=punto(x,0,-19);A.push(V(p[0],p[1]+(x<1440?0:3),0));}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A),60,8.5*S,9,false),legno);m.castShadow=true;g.add(m);}
  /* staffe di ferro: tengono l'orlo alla murata, dove la copertura scende sulla poppa */
  for(const s of[1,-1])for(const x of[2215,2330,2440,2545]){const p=punto(x,1,0),z=lat(Math.min(2700,x),700),A=V(p[0],p[1]+2,s*(p[2]-3)),B=V(x,p[1]+44,s*(z+5));tubo(A,B,4,4.6,ferro,8);for(const q of[A,B]){const o=new THREE.Mesh(new THREE.SphereGeometry(6*S,10,7),ferro);o.position.copy(q);o.castShadow=true;g.add(o);}}
  g.userData.tetto=punto;}
}
