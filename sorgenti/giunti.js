/* Polsi morbidi: quando la mano non è impegnata segue l'avambraccio con un filo di ritardo, come un peso attaccato a un giunto,
   e nelle frenate continua per un attimo da sola. Restituisce anche quanto «tira», così le dita si aprono un poco. */
const lim=(x,a,b)=>x<a?a:x>b?b:x;
export function polsi(THREE,O){const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),S={},t=V(),d=V(),q=Q(),pq=Q(),r=Q(),id=Q();
 for(const l of['S','D']){const y=V(.10*(l==='S'?1:-1),-1,.16).normalize();S[l]={asse:y,h:null,v:V(),lib:1,tira:0};}
 return{S,passo(dt,libero){if(dt<=0)return;for(const l of['S','D']){const s=S[l],po=O['polso'+l];s.lib+=(libero[l]-s.lib)*Math.min(1,dt*9);po.updateWorldMatrix(true,false);po.getWorldQuaternion(q);t.copy(s.asse).applyQuaternion(q);
   if(!s.h){s.h=t.clone();s.v.set(0,0,0);continue;}const n=Math.max(1,Math.ceil(dt/.009)),k=dt/n,w=20,z=.40;for(let i=0;i<n;i++){s.v.addScaledVector(d.copy(t).sub(s.h).multiplyScalar(w*w).addScaledVector(s.v,-2*z*w),k);s.h.addScaledVector(s.v,k);}s.h.normalize();s.v.addScaledVector(s.h,-s.v.dot(s.h));
   const an=s.h.angleTo(t);if(an>.40){s.h.lerpVectors(t,s.h,.40/an).normalize();s.v.multiplyScalar(.8);}s.tira=lim(an/.40,0,1)*s.lib;if(an<.002||s.lib<.02)continue;r.setFromUnitVectors(t,s.h);if(s.lib<.999)r.slerp(id,1-s.lib);q.premultiply(r);po.parent.getWorldQuaternion(pq);po.quaternion.copy(pq.invert().multiply(q));}}};}
