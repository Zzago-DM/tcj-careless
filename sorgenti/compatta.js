/* Unisce i pezzi fermi della nave che hanno lo stesso materiale, a tratti di lunghezza: stesso disegno, molte meno chiamate alla scheda video.
   I pezzi originali restano (spenti) finché servono per costruire gli interni. */
/* oggetti nominati altrove: hanno un movimento loro e non vanno uniti */
export function protetti(nave){const no=new Set(),vedi=(v,n)=>{if(!v||typeof v!=='object'||n>3||no.has(v))return;if(v.isObject3D){v.traverse(o=>no.add(o));return;}if(v.isMaterial||v.isTexture||v.isBufferGeometry||ArrayBuffer.isView(v))return;for(const k in v)try{vedi(v[k],n+1);}catch(e){}};vedi(nave.userData,0);return no;}
export function compatta(THREE,nave,S,definitivo=false){
 const no=protetti(nave);
 const gr=new Map(),b=new THREE.Box3();
 for(const o of nave.children){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||no.has(o)||!o.visible||Array.isArray(o.material)||o.material.transparent||o.morphTargetInfluences)continue;const u=o.userData;if(u.porta||u.corpo||u.vivo||u.gruppo||u.unito||u.cielo)continue;const g=o.geometry,A=g.attributes;if(!A.position)continue;
  const s=[];let bene=true;for(const k in u){const v=u[k];if(v&&v.isMaterial)s.push(k+v.uuid);else if(typeof v==='object'&&v!==null){bene=false;break;}else s.push(k+v);}if(!bene)continue;
  o.updateMatrix();b.setFromBufferAttribute(A.position).applyMatrix4(o.matrix);const z=Math.floor((b.min.z+b.max.z)/2/(420*S));
  const k=[o.material.uuid,s.sort().join(),o.castShadow,o.receiveShadow,o.renderOrder,z,Object.keys(A).sort().map(n=>n+A[n].itemSize).join()].join('|');let l=gr.get(k);if(!l)gr.set(k,l=[]);l.push(o);}
 const fatti=[],spenti=[],n3=new THREE.Matrix3(),v=new THREE.Vector3();
 for(const l of gr.values()){if(l.length<2)continue;let nv=0,ni=0;for(const o of l){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const G=new THREE.BufferGeometry(),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),nomi=Object.keys(l[0].geometry.attributes),D={};for(const n of nomi)D[n]=new Float32Array(nv*l[0].geometry.attributes[n].itemSize);let bv=0,bi=0;
  for(const o of l){const g=o.geometry,A=g.attributes,c=A.position.count,gira=o.matrix.determinant()<0;n3.getNormalMatrix(o.matrix);
   for(const n of nomi){const a=A[n],q=a.itemSize,d=D[n];for(let i=0;i<c;i++){if(q===3&&n==='position'){v.fromBufferAttribute(a,i).applyMatrix4(o.matrix);d[(bv+i)*3]=v.x;d[(bv+i)*3+1]=v.y;d[(bv+i)*3+2]=v.z;}else if(q===3&&n==='normal'){v.fromBufferAttribute(a,i).applyMatrix3(n3).normalize();d[(bv+i)*3]=v.x;d[(bv+i)*3+1]=v.y;d[(bv+i)*3+2]=v.z;}else for(let j=0;j<q;j++)d[(bv+i)*q+j]=a.getComponent(i,j);}}
   const ix=g.index,m=ix?ix.count:c;for(let i=0;i<m;i+=3){const x=ix?ix.getX(i):i,y=ix?ix.getX(i+1):i+1,z=ix?ix.getX(i+2):i+2;I[bi++]=bv+x;I[bi++]=bv+(gira?z:y);I[bi++]=bv+(gira?y:z);}bv+=c;}
  for(const n of nomi)G.setAttribute(n,new THREE.BufferAttribute(D[n],l[0].geometry.attributes[n].itemSize));G.setIndex(new THREE.BufferAttribute(I,1));
  const o=l[0],M=new THREE.Mesh(G,o.material);M.castShadow=o.castShadow;M.receiveShadow=o.receiveShadow;M.renderOrder=o.renderOrder;Object.assign(M.userData,o.userData,{unito:1});fatti.push(M);spenti.push(...l);}
 for(const o of spenti)if(definitivo){nave.remove(o);o.geometry.dispose();}else o.visible=false;nave.add(...fatti);
 return{fatti,spenti,torna(){for(const o of fatti){nave.remove(o);o.geometry.dispose();}for(const o of spenti)o.visible=true;}};}
