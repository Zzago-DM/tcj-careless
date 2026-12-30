/* Ossa d'aiuto: seguono da sole quelle vere e tengono pieno il corpo dove si piega.
   clavicola segue la spalla che sale o avanza · deltoide a metà strada fra busto e braccio · omero gira col braccio ma non si attorciglia
   mezzogomito, mezzoginocchio, mezzanca: metà della piega · avan = avambraccio vicino al gomito, senza la rotazione del polso */
export function ausili(THREE,O,B){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),q1=Q(),q2=Q(),q3=Q(),v1=V(),v2=V(),L=[];
 for(const l of['S','D']){if(!O['clavicola'+l])continue;const s=l==='S'?1:-1,ax=B['gomito'+l].clone().normalize(),lato=V(s,0,0),T=Q().setFromUnitVectors(ax,lato),R=T.clone().invert(),av=B['polso'+l].clone().normalize(),c0=B['spalla'+l].clone().sub(B['clavicola'+l]);
  L.push({l,ax,lato,T,R,av,c0,c1:c0.clone().normalize(),lc:c0.length()});}
 /* rotazione q senza la parte che gira attorno a u */
 const dritta=(q,u,o)=>{const t=q.x*u.x+q.y*u.y+q.z*u.z,n=Math.hypot(t,q.w);if(n<1e-6)return o.copy(q);const s=q.w<0?-1:1;q3.set(u.x*t/n*s,u.y*t/n*s,u.z*t/n*s,q.w/n*s);return o.copy(q).multiply(q3.invert());};
 return{ok:L.length>0,passo(){for(const a of L){const l=a.l,sp=O['spalla'+l],go=O['gomito'+l];
   /* clavicola: dal petto alla spalla di adesso */v1.copy(sp.position).sub(O['clavicola'+l].position);O['clavicola'+l].quaternion.setFromUnitVectors(a.c1,v1.normalize());
   /* braccio: direzione vera, misurata dal braccio aperto di lato, così anche con le mani sopra la testa non scatta */
   v2.copy(a.ax).applyQuaternion(sp.quaternion);q1.setFromUnitVectors(a.lato,v2);const om=O['omero'+l],de=O['deltoide'+l];om.position.copy(sp.position);de.position.copy(sp.position);
   q2.set(q1.x+a.R.x,q1.y+a.R.y,q1.z+a.R.z,q1.w+a.R.w).normalize();de.quaternion.copy(q2).multiply(a.T);om.quaternion.copy(q1).multiply(a.T);
   if(sp.scale.x!==1){om.scale.copy(sp.scale);de.scale.copy(sp.scale);}
   const an=O['avan'+l],mg=O['mezzogomito'+l];an.position.copy(go.position);mg.position.copy(go.position);dritta(go.quaternion,a.av,an.quaternion);mg.quaternion.identity().slerp(an.quaternion,.5);
   for(const[m,p]of[['mezzanca','anca'],['mezzoginocchio','ginocchio']]){const b=O[m+l],r=O[p+l];b.position.copy(r.position);b.quaternion.identity().slerp(r.quaternion,.5);}}}};}
