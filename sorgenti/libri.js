/* Libri veri: dorso curvo con nervi e fregi dorati, coperte, blocco delle pagine piu' basso. Una sola tavola disegnata per tutti. */
let mat=null;
function tavola(THREE){if(mat)return mat;const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');let q=31;const r=()=>(q=(q*16807)%2147483647)/2147483647;
 const P=['#5a1a16','#1d3324','#1b2742','#6b4524','#2a1c14','#3e1a33','#7a5a26','#1d3b40','#6e2a1c','#2e2f34','#47361c','#4a1420','#243a1c','#80643c','#15202f','#583018'],oro=['#c9a24e','#b98f3c','#d8bd78'];
 for(let i=0;i<16;i++){const X=i*64,g=x.createLinearGradient(X,0,X+64,0);x.fillStyle=P[i];x.fillRect(X,0,64,640);
  /* pelle consumata */for(let k=0;k<900;k++){x.fillStyle=r()<.5?'rgba(255,225,180,.05)':'rgba(0,0,0,.09)';const a=1+r()*5;x.fillRect(X+r()*64,r()*640,a,a*(.4+r()));}
  g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.3,'rgba(255,235,205,.10)');g.addColorStop(.55,'rgba(255,235,205,.05)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(X,0,64,512);
  const o=oro[i%3],n=3+Math.floor(r()*3),nervi=r()<.7;for(let k=0;k<=n;k++){const y=34+k*(444/n);if(nervi){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X,y+6,64,4);x.fillStyle='rgba(255,230,190,.20)';x.fillRect(X,y-6,64,4);x.fillStyle=P[i];x.fillRect(X,y-3,64,8);}x.fillStyle=o;x.globalAlpha=.75;x.fillRect(X+3,y-11,58,1.6);x.fillRect(X+3,y+13,58,1.6);x.globalAlpha=1;}
  /* etichetta col titolo */const h=444/n,y0=34+h*(n>3?1:0)+20,al=h-40;if(r()<.75){x.fillStyle=['#7a1f18','#20160f','#1a2b1c','#c8b78f'][Math.floor(r()*4)];const chiara=x.fillStyle==='#c8b78f';x.fillRect(X+6,y0,52,al);x.strokeStyle=o;x.lineWidth=1.4;x.strokeRect(X+8,y0+2,48,al-4);x.fillStyle=chiara?'#3a2a18':o;for(let k=0;k<3+r()*2;k++){const w=14+r()*24;x.fillRect(X+32-w/2,y0+12+k*13,w,3.6);}}
  /* fregio */if(n>2){const yf=34+h*(n-1)+h/2;x.strokeStyle=o;x.globalAlpha=.8;x.lineWidth=1.8;x.beginPath();for(let k=0;k<=40;k++){const a=k/40*6.283,R=10+4*Math.cos(a*(4+i%3));x.lineTo(X+32+Math.cos(a)*R,yf+Math.sin(a)*R);}x.stroke();x.globalAlpha=1;}
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X,0,64,5);x.fillRect(X,507,64,5);}
 /* pagine */x.fillStyle='#cdbb94';x.fillRect(0,700,1024,324);for(let k=0;k<340;k++){x.fillStyle=r()<.6?'rgba(80,55,25,.28)':'rgba(255,245,215,.35)';x.fillRect(r()*1024,700,1+r()*1.6,324);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;mat=new THREE.MeshStandardMaterial({map:t,roughness:.62,metalness:0});mat.name='libri';return mat;}
/* L: libri {X,Y,z centro della base; w spessore, h altezza, p profondita', a verso del dorso, i pelle, t inclinazione} */
export function volumi(THREE,V,S,L){const P=[],N=[],U=[],I=[],m4=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),v=new THREE.Vector3(),n=new THREE.Vector3(),uno=new THREE.Vector3(1,1,1);
 for(const b of L){e.set(0,b.a,b.t||0,'YXZ');q.setFromEuler(e);m4.compose(V(b.X,b.Y,b.z),q,uno);const W=b.w/2,D=b.p/2,H=b.h,X=(b.i%16)/16;
  const pu=(x,y,z,nx,ny,nz,a,c)=>{v.set(x*S,y*S,z*S).applyMatrix4(m4);n.set(nx,ny,nz).applyQuaternion(q).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);U.push(a,1-c);return P.length/3-1;},qd=(a,c,d,f)=>I.push(a,c,d,a,d,f);
  const K=6,gb=Math.min(.55,b.w*.22);let pr=null;for(let k=0;k<=K;k++){const s=k/K*2-1,z=D-gb+gb*Math.sqrt(Math.max(0,1-s*s*.92)),A=pu(s*W,0,z,s*.95,0,1,X+.003+(k/K)*.0565,.5),B=pu(s*W,H,z,s*.95,0,1,X+.003+(k/K)*.0565,.0);if(pr)qd(pr[0],A,B,pr[1]);pr=[A,B];}
  const uC=X+.02,z0=D-gb+gb*.28;for(const s of[1,-1]){const a=pu(s*W,0,z0,s,0,0,uC,.60),c=pu(s*W,0,-D,s,0,0,uC+.02,.60),d=pu(s*W,H,-D,s,0,0,uC+.02,.52),f=pu(s*W,H,z0,s,0,0,uC,.52);s>0?qd(a,c,d,f):qd(a,f,d,c);
   const w=s*(W-.16),i=pu(s*W,H,z0,0,1,0,uC,.53),j=pu(s*W,H,-D,0,1,0,uC+.01,.53),k=pu(w,H,-D,0,1,0,uC+.01,.54),l=pu(w,H,z0,0,1,0,uC,.54);s>0?qd(i,j,k,l):qd(i,l,k,j);}
  const u0=(b.i*.137)%.8,a=pu(-W,H-.3,D-gb*.6,0,1,0,u0,.72),c=pu(W,H-.3,D-gb*.6,0,1,0,u0+.1,.72),d=pu(W,H-.3,-D+.2,0,1,0,u0+.1,.98),f=pu(-W,H-.3,-D+.2,0,1,0,u0,.98);qd(a,c,d,f);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const o=new THREE.Mesh(g,tavola(THREE));o.castShadow=false;o.receiveShadow=true;o.userData.minuto=1;return o;}
