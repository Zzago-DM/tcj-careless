/* Mantello, cappotto, sciarpa e capelli: catene di punti con peso, aria e inerzia vere. Metri del personaggio, coordinate del mondo.
   Nelle giravolte si aprono, nei balzi restano indietro, chinandosi si appoggiano alla schiena. */
const lim=(x,a,b)=>x<a?a:x>b?b:x;
export function stoffa(THREE,G,O,base,k){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),q1=Q(),q2=Q(),q3=Q(),a=V(),b=V(),c=V(),d=V(),e=V(),ve=V(),ce=V(),cp=V();
 /* rig = quanto la stoffa tiene la sua forma, aria = quanto la prende il vento, max = apertura massima in gradi */
 const D={panlan:{rig:26,aria:1.5,max:70},athena:{rig:13,aria:1.9,max:98},asonnes:{rig:15,aria:1.35,max:92},quarto:{rig:8.5,aria:1.8,max:84}}[k],CH={panlan:{rig:150,aria:.5,max:16},athena:{rig:52,aria:1.3,max:64},asonnes:{rig:95,aria:.9,max:38},quarto:{rig:17,aria:1.5,max:80,mantello:1}}[k];
 const catena=(ossa,fine,o)=>{const L=ossa.map((n,i)=>i+1<ossa.length?base[ossa[i+1]].clone():fine.clone());return{ossa,L,l:L.map(v=>v.length()),n:L.map(v=>v.clone().normalize()),p:ossa.map(()=>V()),v:ossa.map(()=>V()),q:ossa.map(()=>Q()),o,vivo:false};};
 const C=[catena(['telo1','telo2','telo3'],base.telo3.clone().multiplyScalar(.92),{...D,mantello:1}),catena(['chioma'],k==='quarto'?V(0,-.62,-.11):V(0,-.24,-.05),CH)];let T=Math.random()*20,vento=V();
 const F={tieni:0,passo(dt,x={}){if(dt<=0)return;dt=Math.min(dt,.05);T+=dt;G.updateWorldMatrix(true,true);const K=G.getWorldScale(a).x;G.getWorldPosition(cp).divideScalar(K);const ter=cp.y;
   if(F.p0===undefined||cp.distanceTo(F.p0)>1.2)for(const h of C)h.vivo=false;F.p0=(F.p0||V()).copy(cp);
   O.bacino.getWorldQuaternion(q3);O.bacino.getWorldPosition(ce).divideScalar(K);const gz=V(0,0,-1).applyQuaternion(q3);gz.y=0;gz.normalize();
   /* la gamba più indietro spinge la stoffa */let ind=.0;for(const l of['S','D'])for(const n of['ginocchio','piede']){O[n+l].getWorldPosition(b).divideScalar(K).sub(ce);const z=b.dot(gz)*1;if(z>ind)ind=z;}
   for(const h of C){const pa=O[h.ossa[0]].parent;pa.getWorldQuaternion(q1);O[h.ossa[0]].getWorldPosition(a).divideScalar(K);const N=h.ossa.length;
    /* posa di riposo portata dal corpo */const R=[],W=q2.copy(q1);c.copy(a);for(let i=0;i<N;i++){c.add(d.copy(h.L[i]).applyQuaternion(q1));R.push(c.clone());}
    if(!h.vivo){h.vivo=true;for(let i=0;i<N;i++){h.p[i].copy(R[i]);h.v[i].set(0,0,0);h.q[i].identity();}h.a=a.clone();}
    const sub=Math.max(1,Math.ceil(dt/.009)),hh=dt/sub,da=h.a.clone(),o=h.o;const mx=(o.mantello?Math.min(o.max,F.tieni>0?o.max+(15-o.max)*F.tieni:o.max):o.max)*Math.PI/180;
    for(let s=1;s<=sub;s++){b.lerpVectors(da,a,s/sub);let su=b;
     for(let i=0;i<N;i++){const p=h.p[i],v=h.v[i],u=(i+1)/N;/* aria: frena ciò che si muove e lo fa ondeggiare */const vv=v.length(),on=Math.sin(T*(5.2+vv*.55)-i*1.1)*.5+Math.sin(T*(8.7+vv*.8)-i*1.9+2)*.35;
      e.copy(v).multiplyScalar(-o.aria*(1+.10*vv));e.y-=9.81;e.addScaledVector(gz,o.aria*(.10*Math.sin(T*1.3)+.14*vv*on*.35));e.x+=o.aria*vv*on*.10;e.z+=o.aria*vv*on*.08;
      if(x.vento){/* brezza e raffiche: spingono e fanno sbattere */const r=1+.45*Math.sin(T*7.1-i*1.4)+.3*Math.sin(T*11.3-i*2.3);e.x+=x.vento.x*o.aria*.62*r;e.z+=x.vento.z*o.aria*.62*r;e.y+=Math.hypot(x.vento.x,x.vento.z)*o.aria*.10*Math.sin(T*6.3-i);}/* forma: torna verso la posa cucita, più in alto che in fondo */e.addScaledVector(d.copy(R[i]).sub(p),o.rig*(1.25-.55*u));v.addScaledVector(e,hh).multiplyScalar(Math.exp(-hh*(o.mantello?2.6:3.0)));p.addScaledVector(v,hh);}
     /* lunghezze e ostacoli */for(let g=0;g<3;g++){su=b;for(let i=0;i<N;i++){const p=h.p[i];ve.copy(p);
       if(o.mantello){/* dietro la schiena e dietro le gambe */const z0=V(0,0,-1).applyQuaternion(q1),lp=d.copy(R[i]).sub(b).dot(z0),z=c.copy(p).sub(b).dot(z0),mi=lp*(i===0?.80:.62);if(z<mi)p.addScaledVector(z0,mi-z);
        c.copy(p).sub(ce);if(c.y<.05){const z=c.dot(gz),q=lim(-c.y/.85,0,1),m=.10+Math.max(0,ind)*q*.86;if(z<m)p.addScaledVector(gz,m-z);}}
       else{const z0=V(0,0,-1).applyQuaternion(q1),z=c.copy(p).sub(b).dot(z0);if(z<.03)p.addScaledVector(z0,.03-z);}
       if(p.y<ter+.05)p.y=ter+.05;
       d.copy(p).sub(su);const l=d.length()||1e-6;p.copy(su).addScaledVector(d,h.l[i]/l);/* apertura massima rispetto alla posa cucita */
       {d.copy(p).sub(su).normalize();e.copy(i?h.n[i]:h.n[0]).applyQuaternion(q1);const co=lim(d.dot(e),-1,1),an=Math.acos(co);if(an>mx){c.copy(d).addScaledVector(e,-co).normalize();p.copy(su).addScaledVector(e,Math.cos(mx)*h.l[i]).addScaledVector(c,Math.sin(mx)*h.l[i]);}}
       v_(h,i,ve,p,hh);su=p;}}}
    h.a.copy(a);
    /* dalle posizioni alle ossa */const pq=q1.clone();let da_=a;for(let i=0;i<N;i++){const w=pq.clone();d.copy(h.n[i]).applyQuaternion(w);e.copy(h.p[i]).sub(da_).normalize();const r=Q().setFromUnitVectors(d,e).multiply(w),os=O[h.ossa[i]];os.quaternion.copy(pq.invert()).multiply(r);pq.copy(r);da_=h.p[i];}}}};
 const v_=(h,i,prima,dopo,hh)=>{h.v[i].addScaledVector(d.copy(dopo).sub(prima),.74/hh);if(h.v[i].length()>12)h.v[i].setLength(12);};
 return F;}
