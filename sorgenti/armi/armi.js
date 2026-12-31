/* Le armi dei tre Slayer: gli stessi modelli della scheda (armi3d/), alleggeriti e montati sul corpo.
   Ogni arma ha l'origine alla guardia, l'impugnatura verso +y e la punta verso -y. Misure in metri. */
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* ---------- rumore per gli intagli ---------- */
function hash(x,y,z){let h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h);}
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,
  u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz),l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(hash(X,Y,Z),hash(X+1,Y,Z),u),l(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),
           l(l(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),l(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w);}
function fbm(x,y,z){return noise(x,y,z)*.55+noise(x*2.1,y*2.1,z*2.1)*.3+noise(x*4.3,y*4.3,z*4.3)*.15;}
function rnd(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}

function unisci(THREE,g,specchio){const M=new Map();g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.clone():o.geometry;if(o.material.vertexColors&&!q.attributes.color)q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(.2),3));q.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!M.has(o.material))M.set(o.material,[]);M.get(o.material).push(q);});
 const G=new THREE.Group();for(const [m,l] of M){if(l.some(q=>!q.index)&&l.some(q=>q.index))l.forEach((q,i)=>{if(q.index)l[i]=q.toNonIndexed();});const k=Object.keys(l[0].attributes).filter(a=>l.every(q=>q.attributes[a]));if(l.length===1)k.length=0;else for(const q of l)q.morphAttributes={};const u=l.length>1?mergeGeometries(l.map(q=>{for(const a of Object.keys(q.attributes))if(!k.includes(a))q.deleteAttribute(a);return q;})):l[0];if(specchio){if(!u.index)u.setIndex([...Array(u.attributes.position.count).keys()]);const x=u.index.array;for(let i=0;i<x.length;i+=3){const c=x[i+1];x[i+1]=x[i+2];x[i+2]=c;}}G.add(new THREE.Mesh(u,m));}return G;}
function spadaPanlan(THREE){
/* ---------- la lama ---------- */
const L=0.95;
function bladeTextures(){
  const W=128,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const m=document.createElement('canvas');m.width=W;m.height=H;const gm=m.getContext('2d');   /* G = ruvidezza, B = metallo */
  const R=rnd(7);
  g.fillStyle='#c9ced4';g.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){const y=R()*H,a=.03+R()*.05;g.strokeStyle=`rgba(${R()<.5?255:90},${R()<.5?255:95},${R()<.5?255:105},${a})`;g.lineWidth=1+R()*2;
    g.beginPath();g.moveTo(0,y);for(let x=0;x<=W;x+=8)g.lineTo(x,y+Math.sin(x*.08+y)*6+R()*3);g.stroke();}   /* venature dell'acciaio */
  gm.fillStyle='rgb(0,70,255)';gm.fillRect(0,0,W,H);
  /* riga rossa lungo il centro */
  const y0=H*.12,y1=H*.93;g.fillStyle='#8e1820';g.fillRect(W*.47,y0,W*.06,y1-y0);
  gm.fillStyle='rgb(0,120,60)';gm.fillRect(W*.47,y0,W*.06,y1-y0);
  /* base della lama annerita e martellata, con segni rossi */
  const yb=H*.15;
  for(let y=0;y<yb;y+=2)for(let x=0;x<W;x+=2){const fade=y<yb*.8?1:1-(y-yb*.8)/(yb*.2)*(.4+.6*hash(x,y,3));
    if(hash(x*.31,y*.27,1)<fade){const v=20+hash(x,y,2)*40;g.fillStyle=`rgb(${v},${v*.95},${v})`;g.fillRect(x,y,2,2);gm.fillStyle=`rgb(0,${190+hash(x,y,5)*60},${70+hash(x,y,6)*60})`;gm.fillRect(x,y,2,2);}}
  for(let i=0;i<34;i++){const y=R()*yb*.95,x=W*.3+R()*W*.4;g.fillStyle=`rgba(${150+R()*70},20,28,.95)`;g.fillRect(x,y,4+R()*14,2+R()*4);}   /* segni rossi */
  for(let i=0;i<10;i++){const y=yb*(.1+i*.085);g.fillStyle='#a21c26';g.fillRect(W*.38,y,W*.24,3);g.fillRect(W*.48,y-6,3,12);}   /* incisioni */
  const map=new THREE.CanvasTexture(c),mr=new THREE.CanvasTexture(m);map.colorSpace=THREE.SRGBColorSpace;map.flipY=mr.flipY=false;map.anisotropy=8;
  return {map,mr};
}
function blade(){
  const S=160,C=10,pos=[],uv=[],idx=[];
  const wAt=t=>{let w=t<.88?0.0215-0.004*t/.88:0.0175;if(t>.88)w*=Math.pow(Math.max(0,1-(t-.88)/.12),.85);return w;};
  const thAt=t=>(0.0062-0.0026*t)*(t>.88?Math.max(.15,wAt(t)/0.0175):1);
  for(const side of [1,-1]){const base=pos.length/3;
    for(let i=0;i<=S;i++){const t=i/S,w=wAt(t),th=thAt(t);
      for(let j=0;j<=C;j++){const u=j/C,a=Math.abs(u*2-1);let z=th*(1-Math.pow(a,1.15));
        if(t<.15)z+=(fbm(u*20,t*120,side)-.5)*0.0016*(1-a*.6);   /* superficie martellata della base */
        pos.push((u*2-1)*w,t*L,z*side);uv.push(u,t);}}
    for(let i=0;i<S;i++)for(let j=0;j<C;j++){const a=base+i*(C+1)+j,b=a+1,c=a+C+1,d=c+1;
      if(side>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const tx=bladeTextures();
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx.map,roughnessMap:tx.mr,metalnessMap:tx.mr,roughness:1,metalness:1,side:THREE.DoubleSide}));
}

/* ---------- elsa nera intagliata ---------- */
function hilt(){
  const H0=0.0,H1=-0.46,segY=150,segR=36;
  const g=new THREE.CylinderGeometry(1,1,1,segR,segY,false);g.translate(0,-0.5,0);
  const p=g.attributes.position,col=[];
  const prof=y=>{ /* y da 0 a -0.46 */
    if(y>-0.012)return 0.010+ (0.024-0.010)*(-y/0.012);           /* attacco con la lama */
    if(y>-0.085){const k=(-y-0.012)/0.073;return 0.024+0.006*Math.sin(k*Math.PI)-0.006*k;} /* collare nodoso */
    if(y>-0.39){const k=(-y-0.085)/0.305;return 0.0165+0.0022*Math.sin(k*Math.PI);}          /* impugnatura */
    if(y>-0.425){const k=(-y-0.39)/0.035;return 0.0165+0.0075*Math.sin(k*Math.PI/2);}   /* pomolo */
    {const k=Math.min(1,(-y-0.425)/0.035);return Math.max(0.0015,0.024*Math.sqrt(1-k*k));}};   /* cima arrotondata */
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),yy=p.getY(i),y=yy*(H0-H1)*-1*-1;
    const Y=yy*(H0-H1),th=Math.atan2(z,x),r0=prof(Y);
    let k=1;
    if(Y>-0.085){k+=0.32*(fbm(Math.cos(th)*3,Y*90,Math.sin(th)*3)-.5)+0.12*Math.pow(Math.max(0,Math.sin(th*5+Y*60)),3);}          /* nodi del collare */
    else if(Y>-0.39){const sp=Math.pow(Math.max(0,Math.sin(th*3-Y*55)),2.5),sp2=Math.pow(Math.max(0,Math.sin(th*2+Y*38+1.3)),4);
      k+=0.16*sp+0.1*sp2+0.12*(fbm(Math.cos(th)*2.5,Y*70,Math.sin(th)*2.5)-.5);}                                                      /* radici attorcigliate */
    else{k+=0.28*(fbm(Math.cos(th)*2.5,Y*80,Math.sin(th)*2.5)-.5)+0.1*Math.pow(Math.max(0,Math.sin(th*4-Y*50)),3);}                   /* pomolo scolpito */
    const r=r0*k;p.setXYZ(i,Math.cos(th)*r,Y,Math.sin(th)*r*0.82);
    const d=Math.min(1,Math.max(0,(k-0.88)/0.3));col.push(0.012+0.022*(1-d),0.011,0.013);   /* incavi rosso scuro, rilievi neri */
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.25,envMapIntensity:.7}));
}

/* ---------- fodero ---------- */
function woodTexture(){
  const W=256,H=2048,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=rnd(11);
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#5a2016');gr.addColorStop(.5,'#8a3624');gr.addColorStop(1,'#5a2016');g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<180;i++){const x=R()*W,a=.05+R()*.12;g.strokeStyle=R()<.5?`rgba(40,8,4,${a})`:`rgba(190,80,50,${a*.7})`;g.lineWidth=.6+R()*2.2;
    g.beginPath();g.moveTo(x,0);for(let y=0;y<=H;y+=40)g.lineTo(x+Math.sin(y*.004+i)*6+R()*1.5,y);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
function scabbard(){
  const grp=new THREE.Group(),Ls=1.0;
  const aAt=y=>0.031-0.004*(-y/Ls),bAt=y=>0.0185-0.002*(-y/Ls);
  const g=new THREE.CylinderGeometry(1,1,Ls,40,60,false);g.translate(0,-Ls/2,0);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),th=Math.atan2(p.getZ(i),p.getX(i));let a=aAt(y),b=bAt(y);
    const e=-y>Ls-0.03?Math.sqrt(Math.max(0,1-Math.pow((-y-(Ls-0.03))/0.03,2))):1;   /* punta arrotondata */
    p.setXYZ(i,Math.cos(th)*a*e,y,Math.sin(th)*b*e);}
  g.computeVertexNormals();
  grp.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:woodTexture(),roughness:.38,metalness:0,clearcoat:1})));
  const nero=new THREE.MeshStandardMaterial({color:0x0e0c0e,roughness:.32,metalness:.35,envMapIntensity:.8});
  /* puntale e imboccatura neri, con superficie irregolare */
  function fascia(y0,y1,s,seed){const fg=new THREE.CylinderGeometry(1,1,y0-y1,40,20,false);fg.translate(0,(y0+y1)/2,0);const q=fg.attributes.position;
    for(let i=0;i<q.count;i++){const y=q.getY(i),th=Math.atan2(q.getZ(i),q.getX(i)),k=s+0.06*(fbm(Math.cos(th)*3,y*60,seed)-.5);
      let e=1;if(-y>Ls-0.03)e=Math.sqrt(Math.max(0.02,1-Math.pow((-y-(Ls-0.03))/0.03,2)));
      q.setXYZ(i,Math.cos(th)*aAt(y)*k*e,y,Math.sin(th)*bAt(y)*k*e);}
    fg.computeVertexNormals();return new THREE.Mesh(fg,nero);}
  grp.add(fascia(0.004,-0.03,1.07,1));grp.add(fascia(-0.93,-1.0005,1.06,2));
  const bocca=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:0x050405}));bocca.scale.set(0.022,0.0075,1);bocca.rotation.x=-Math.PI/2;bocca.position.y=0.0045;grp.add(bocca);
  /* radici nere che scendono dall'imboccatura e salgono dal puntale */
  const R=rnd(23);
  function radice(y0,dir,len,th0,r,rami){const pts=[];let th=th0,y=y0;const n=Math.max(4,Math.round(len/0.012));
    for(let i=0;i<=n;i++){const s=1.0;pts.push(new THREE.Vector3(Math.cos(th)*aAt(y)*s,y,Math.sin(th)*bAt(y)*s));th+=(R()-.5)*0.38;y+=dir*len/n;}
    const curve=new THREE.CatmullRomCurve3(pts),tg=new THREE.TubeGeometry(curve,n*3,r,8,false);
    const q=tg.attributes.position;   /* la radice si assottiglia verso la fine */
    for(let i=0;i<q.count;i++){const seg=Math.floor(i/9)/(n*3),c=curve.getPoint(Math.min(1,seg)),v=new THREE.Vector3(q.getX(i),q.getY(i),q.getZ(i)).sub(c).multiplyScalar(1-0.75*seg);q.setXYZ(i,c.x+v.x,c.y+v.y,c.z+v.z);}
    tg.computeVertexNormals();grp.add(new THREE.Mesh(tg,nero));
    if(rami>0)for(let k=0;k<rami;k++){const f=.25+R()*.5,pt=pts[Math.floor(f*n)];radice(pt.y,dir,len*(1-f)*(.5+R()*.5),Math.atan2(pt.z/bAt(pt.y),pt.x/aAt(pt.y))+(R()<.5?-1:1)*.3,r*.7,rami-1);}
  }
  for(let i=0;i<6;i++)radice(-0.02,-1,0.12+R()*0.22,i/6*Math.PI*2+R()*.4,0.0048,2);
  for(let i=0;i<5;i++)radice(-0.94,1,0.07+R()*0.12,i/5*Math.PI*2+R()*.4,0.0044,1);
  return grp;
}


 const S=new THREE.Group();S.add(blade());S.add(hilt());const w=new THREE.Group();S.rotation.z=Math.PI;w.add(S);
 return {arma:unisci(THREE,w),fodero:unisci(THREE,scabbard())};
}
function lameAsonnes(THREE){
/* ---------- materiali ---------- */
const MANICO=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.5});
const FERRO=new THREE.MeshStandardMaterial({color:0x3a4450,metalness:.75,roughness:.38});
const LAMA=new THREE.MeshStandardMaterial({color:0x46505e,metalness:.8,roughness:.3,envMapIntensity:1.3});
const RAME=new THREE.MeshStandardMaterial({color:0xb8642c,metalness:.9,roughness:.32,emissive:0x3a1404,emissiveIntensity:.5});
const GEMMA=new THREE.MeshStandardMaterial({color:0x6fe6dc,metalness:.1,roughness:.08,emissive:0x1fa59b,emissiveIntensity:.8});
const CATENA=new THREE.MeshStandardMaterial({color:0x5a646e,metalness:.9,roughness:.3});

/* tubo con spessore variabile e intagli: rFn(s,θ) dà il raggio, cFn(s,θ) il colore */
function tuboDef(pts,seg,rad,rFn,mat,g,cFn){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]||0)));
  const fr=c.computeFrenetFrames(seg,false),pos=[],col=[],idx=[];
  for(let i=0;i<=seg;i++){const s=i/seg,P=c.getPointAt(s),N=fr.normals[i],B=fr.binormals[i];
    for(let j=0;j<=rad;j++){const th=j/rad*Math.PI*2,r=rFn(s,th),cx=Math.cos(th),sy=Math.sin(th);
      pos.push(P.x+r*(cx*N.x+sy*B.x),P.y+r*(cx*N.y+sy*B.y),P.z+r*(cx*N.z+sy*B.z));if(cFn)col.push(...cFn(s,th,r));}}
  for(let i=0;i<seg;i++)for(let j=0;j<rad;j++){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,a+1,b,b,a+1,b+1);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(cFn)geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  /* tappi alle due estremità */
  for(const s of [1]){const r=rFn(s,0);if(r<0.002)continue;const P=c.getPointAt(s),sp=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat);sp.position.copy(P);g.add(sp);}
  const m=new THREE.Mesh(geo,mat);g.add(m);return c;}
function tubo(pts,r0,r1,mat,g,seg=36,rad=8){return tuboDef(pts,seg,rad,(s)=>r0+(r1-r0)*s,mat,g);}
function spirale(cx,cy,r,giri,a0,verso,stringe=.82){const pts=[];const n=Math.round(giri*28);for(let i=0;i<=n;i++){const t=i/n,a=a0+verso*t*giri*Math.PI*2,rr=r*(1-t*stringe);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]);}return pts;}
/* sagoma piatta con spessore (lama, corno) */
function sagoma(contorno,sp,mat,g,bev=0.003){const sh=new THREE.Shape();contorno.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));sh.closePath();
  const eg=new THREE.ExtrudeGeometry(sh,{depth:sp,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:8});eg.translate(0,0,-sp/2);const m=new THREE.Mesh(eg,mat);g.add(m);return m;}
function bordo(contorno,r,mat,g,z=0){return tubo(contorno.map(p=>[p[0],p[1],z]),r,r,mat,g,Math.max(24,Math.round(contorno.length*1.4)),5);}
const bez=(p0,p1,p2,p3,n=24)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]);}return o;};

function accetta(){
  const g=new THREE.Group();
  /* ---------- manico: un ramo nodoso, curvo, con le fibre intagliate che scorrono ---------- */
  const ramo=[[0.0,0.04],[0.022,0.12],[0.04,0.21],[0.046,0.3],[0.038,0.39],[0.022,0.46],[0.012,0.52],[0.014,0.56]];
  const vena=(s,th)=>{const f=fbm(Math.cos(th)*0.9+s*3.2,Math.sin(th)*0.9+s*1.5,s*5);return Math.exp(-Math.pow((f-0.5)/0.035,2))+Math.exp(-Math.pow((f-0.36)/0.03,2))+Math.exp(-Math.pow((f-0.64)/0.03,2));};   /* linee intagliate che scorrono come venature */
  tuboDef(ramo,180,42,(s,th)=>{const r=0.0185-0.003*s+0.004*Math.exp(-Math.pow((s-0.55)/0.08,2))+0.003*Math.exp(-Math.pow((s-0.2)/0.06,2));
      return r*(1-0.13*Math.min(1,vena(s,th))+0.05*(fbm(Math.cos(th)*3,Math.sin(th)*3,s*30)-.5));},
    MANICO,g,(s,th)=>{const v=0.36-0.24*Math.min(1,vena(s,th));return [v*.8,v*.9,v*1.05];});

  /* ---------- pomolo: il ramo finisce in un ricciolo, con le pinne bordate di rame e la gemma ---------- */
  {const sp=[[0.0,0.045],[-0.016,0.008],...spirale(0.014,-0.016,0.038,1.3,Math.PI*0.95,1,.85)];
   tuboDef(sp,70,12,(s)=>0.021*(1-s*.7),FERRO,g);
   bordo(spirale(0.014,-0.016,0.038,1.15,Math.PI*0.95,1,.85),0.0035,RAME,g,0.017);
   bordo(spirale(0.014,-0.016,0.038,1.15,Math.PI*0.95,1,.85),0.0035,RAME,g,-0.017);
   /* due collari a foglia, bordati di rame, che avvolgono il ramo sopra il ricciolo */
   for(const [y,t,r] of [[0.075,0.5,0.024],[0.1,0.42,0.022]]){const c=new THREE.Mesh(new THREE.TorusGeometry(r,0.0055,12,40),FERRO);c.position.set(0.004+y*0.25,y,0);c.rotation.set(Math.PI/2,t,0);c.scale.set(1,1,1.6);g.add(c);
     const cc=new THREE.Mesh(new THREE.TorusGeometry(r+0.004,0.0022,8,40),RAME);cc.position.copy(c.position);cc.position.y+=0.004;cc.rotation.copy(c.rotation);g.add(cc);}
   for(const z of [0.0185,-0.0185]){const gm=new THREE.Mesh(new THREE.SphereGeometry(0.0062,20,14),GEMMA);gm.position.set(0.0,0.05,z);gm.scale.z=.6;g.add(gm);
     const cr=new THREE.Mesh(new THREE.TorusGeometry(0.0078,0.0022,8,24),RAME);cr.position.set(0.0,0.05,z);g.add(cr);}
   /* anello e catena: dieci anelli, un po' più grossi, che pendono dal ricciolo */
   const an=new THREE.Mesh(new THREE.TorusGeometry(0.0088,0.0032,12,28),CATENA);an.position.set(0.014,-0.063,0);g.add(an);
   }

  /* ---------- testa ---------- */
  const testa=new THREE.Group();
  ((g)=>{/* corno posteriore: prosegue il ramo, sale e si piega all'indietro fino a una punta a becco */
   const corno=[[0.012,0.535],[0.008,0.6],[-0.02,0.665],[-0.065,0.705],[-0.105,0.715],[-0.128,0.7]];
   tuboDef(corno,46,12,(s,th)=>Math.max(0.0015,0.021*Math.pow(1-s,0.8))*(1+0.08*Math.pow(Math.max(0,Math.cos(th)),4)),FERRO,g);
   for(const dz of [0.009,-0.009])tubo(corno.slice(0,5).map((p,i)=>[p[0]+0.004*i/4,p[1]+0.013-0.008*i/4,dz]),0.0034,0.0018,RAME,g,36,5);
   /* ricciolo dietro la base del corno */
   tubo([[0.0,0.6],...spirale(-0.035,0.6,0.02,1.15,0,-1)],0.006,0.003,FERRO,g,44,6);
   /* collo: dal ramo piega verso la lama come la testa di un serpente; l'occhio è la gemma */
   const collo=[[0.012,0.5],[0.03,0.575],[0.07,0.6],[0.11,0.59],[0.13,0.565]];
   tuboDef(collo,36,12,(s,th)=>0.019*(1-s*.45)*(1+0.06*Math.pow(Math.max(0,Math.sin(th*4)),3)),FERRO,g);
   for(const dz of [0.012,-0.012]){bordo(bez([0.0,0.52],[0.02,0.6],[0.07,0.625],[0.12,0.592]),0.0028,RAME,g,dz);
     bordo(bez([0.03,0.53],[0.045,0.575],[0.08,0.585],[0.105,0.57]),0.0022,RAME,g,dz*1.1);}
   for(const z of [0.0165,-0.0165]){const gm=new THREE.Mesh(new THREE.SphereGeometry(0.0085,20,14),GEMMA);gm.position.set(0.07,0.585,z);gm.scale.z=.55;g.add(gm);
     const cr=new THREE.Mesh(new THREE.TorusGeometry(0.0105,0.0026,8,28),RAME);cr.position.set(0.07,0.585,z);g.add(cr);}
   /* braccio che porta alla lama */
   tubo([[0.12,0.57],[0.16,0.56],[0.2,0.548],[0.235,0.55]],0.008,0.006,FERRO,g,24,8);
   /* volute che pendono dal collo e dal braccio e si attaccano alla lama */
   for(const [pts,r] of [
     [[[0.02,0.52],[0.035,0.48],[0.03,0.44],...spirale(0.045,0.45,0.017,1.15,Math.PI,-1)],0.0055],
     [[[0.09,0.57],[0.095,0.53],[0.11,0.49],[0.13,0.45],[0.15,0.42]],0.006],
     [[[0.105,0.5],...spirale(0.085,0.49,0.016,1.15,0,1)],0.0045],
     [[[0.16,0.555],[0.165,0.52],...spirale(0.17,0.505,0.014,1.1,Math.PI*0.6,-1)],0.0042],
     [[[0.2,0.548],[0.205,0.52],...spirale(0.212,0.505,0.012,1.0,Math.PI*0.6,1)],0.004],
     [[[0.13,0.45],[0.155,0.47],...spirale(0.162,0.452,0.011,1.0,Math.PI*0.5,-1)],0.004]]){
     tubo(pts,r,r*0.55,FERRO,g,48,6);tubo(pts.map(p=>[p[0],p[1],r*0.75]),r*0.42,r*0.28,RAME,g,48,5);}
   /* lama a mezzaluna: punta alta corta in fuori, corno basso lungo che torna verso il manico */
   const fuori=bez([0.236,0.625],[0.285,0.56],[0.275,0.43],[0.2,0.385],30).concat(bez([0.2,0.385],[0.16,0.36],[0.1,0.365],[0.055,0.385],20).slice(1));
   const dentro=bez([0.055,0.385],[0.1,0.395],[0.16,0.415],[0.205,0.45],20).concat(bez([0.205,0.45],[0.245,0.49],[0.255,0.56],[0.236,0.625],24).slice(1));
   sagoma([...fuori,...dentro.slice(1)],0.006,LAMA,g,0.003);
   bordo(fuori,0.0042,RAME,g,0);})(testa);
  /* tutta la testa ruota di circa 12° attorno all'attacco col ramo: la lama si alza, l'uncino dietro si abbassa */
  const perno=new THREE.Group();perno.position.set(0.012,0.52,0);testa.position.set(-0.012,-0.52,0);perno.add(testa);perno.rotation.z=0.21;g.add(perno);
  return g;
}


 /* dieci anelli che pendono dal ricciolo del pomolo: girano su un perno loro, così cadono sempre verso il basso */
 function catena(){const g=new THREE.Group(),t=new THREE.TorusGeometry(.0086,.0028,7,14);for(let k=0;k<10;k++){const l=new THREE.Mesh(t.clone(),CATENA);l.scale.set(.74,1.38,1);l.position.set(.0018*Math.sin(k*1.3),-.012-k*.0188,0);l.rotation.y=k%2?Math.PI/2:0;g.add(l);}return unisci(THREE,g);}
 const X=new THREE.Group(),pezzi=[],catene=[];
 for(const v of[1,-1]){const a=accetta();a.scale.x=v;const w=new THREE.Group();w.add(a);const M=unisci(THREE,w,v<0),E=new THREE.Group(),S=new THREE.Group(),c=catena();
  M.position.set(-.043*v,-.24,0);c.position.set((.014-.043)*v,-.066-.24,0);S.add(M,c);E.add(S);E.position.z=-.019*v;E.userData.v=v;X.add(E);pezzi.push(E);catene.push(c);}
 return {arma:X,pezzi,catene};}
/* posti sul corpo: osso a cui è legata; x = lato (+ sinistra del personaggio), y = altezza da terra, z = avanti (+) o dietro (-), in metri;
   incl, pend, giro in gradi; asse = scorrimento lungo l'arma stessa (- verso la punta); perno = punto dell'arma che resta fermo quando la si allunga (0 guardia, 1 punta) */
function lanciaAthena(THREE){
/* ---------- materiali ---------- */
function steelTex(seed,base,spots=26,alpha=.55){
  const W=512,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=rnd(seed);
  g.fillStyle=base;g.fillRect(0,0,W,H);
  for(let i=0;i<500;i++){const x=R()*W,y=R()*H,l=10+R()*60,a=R()*Math.PI;g.strokeStyle=`rgba(${R()<.5?255:60},${R()<.5?250:55},${R()<.5?240:50},${.04+R()*.08})`;g.lineWidth=.5+R();
    g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}   /* graffi */
  for(let i=0;i<spots;i++){const x=R()*W,y=R()*H,r=6+R()*26,gr=g.createRadialGradient(x,y,0,x,y,r);
    const c2=R()<.65?'110,190,200':'150,85,45';gr.addColorStop(0,`rgba(${c2},${alpha})`);gr.addColorStop(1,`rgba(${c2},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}   /* patina azzurra e ruggine */
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
const stTex=steelTex(5,'#cdc5ba');
const ACC=new THREE.MeshStandardMaterial({map:stTex,metalness:.85,roughness:.28,envMapIntensity:1.3});
const ACC_LAMA=new THREE.MeshStandardMaterial({map:stTex,metalness:.8,roughness:.24,envMapIntensity:1.4});ACC_LAMA.map=steelTex(9,'#d8d4cd',7,.4);ACC_LAMA.map.repeat.set(9,9);
const SCURO=new THREE.MeshStandardMaterial({color:0x2b2420,metalness:.75,roughness:.42});
const NERO=new THREE.MeshStandardMaterial({color:0x0b0908,roughness:.6});
const CORDA=new THREE.MeshStandardMaterial({color:0xa06a2c,metalness:0,roughness:.85});
const TELA=new THREE.MeshStandardMaterial({color:0x62b4c2,metalness:0,roughness:.75});
const OTTONE=new THREE.MeshStandardMaterial({color:0xd0a640,metalness:1,roughness:.3});
const ARANCIO=new THREE.MeshStandardMaterial({color:0xd98a2a,metalness:.8,roughness:.35});

const lancia=new THREE.Group();
const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);lancia.add(m);return m;};

/* corda avvolta a spirale attorno all'asta (con un paio di giri più larghi) */
function corda(y0,y1,r,giri,spess=0.0042,seed=1){
  const R=rnd(seed),pts=[],n=giri*24;
  for(let i=0;i<=n;i++){const t=i/n,a=t*giri*Math.PI*2;const rr=r+spess*.9+(fbm(t*30,seed,0)-.5)*0.003;pts.push(new THREE.Vector3(Math.cos(a)*rr,y0+(y1-y0)*t,Math.sin(a)*rr));}
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,spess,6,false),CORDA);
  /* due capi che scendono in diagonale */
  for(let k=0;k<2;k++){const a0=R()*6.28,p2=[];for(let i=0;i<=8;i++){const t=i/8,a=a0+t*1.3;const rr=r+spess*2.6;p2.push(new THREE.Vector3(Math.cos(a)*rr,y1-(y1-y0)*t*.9,Math.sin(a)*rr));}
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p2),16,spess*.9,6,false),CORDA);}
}

/* ---------- 1. calcio scuro (y 0 → 0.17) ---------- */
{const g=new THREE.CylinderGeometry(0.036,0.034,0.15,40,1);add(g,SCURO,0,0.095,0);
 const s=new THREE.SphereGeometry(0.034,40,16,0,Math.PI*2,Math.PI/2,Math.PI/2);add(s,SCURO,0,0.02,0);   /* fondo arrotondato */
 for(const y of [0.045,0.15]){const t=new THREE.TorusGeometry(0.0365,0.004,8,48);const m=add(t,ACC,0,y,0);m.rotation.x=Math.PI/2;}   /* fasce d'acciaio */
 /* fessure e piastrine */
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2,b=new THREE.BoxGeometry(0.012,0.04,0.004);const m=add(b,i%2?ACC:NERO,Math.cos(a)*0.035,0.095,Math.sin(a)*0.035);m.rotation.y=-a+Math.PI/2;}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;add(new THREE.SphereGeometry(0.003,8,6),ACC,Math.cos(a)*0.037,0.03,Math.sin(a)*0.037);}
 corda(0.115,0.14,0.0365,3,0.0035,4);
 add(new THREE.CylinderGeometry(0.03,0.036,0.012,40),SCURO,0,0.176,0);}

/* ---------- 2. gabbia di quattro bracci (y 0.17 → 0.33) ---------- */
{for(let k=0;k<4;k++){const a=k/4*Math.PI*2+Math.PI/4,pts=[];
  for(let i=0;i<=16;i++){const t=i/16,y=0.18+t*0.15,r=0.028+0.02*Math.sin(t*Math.PI)-0.016*t;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
  const m=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,0.0055,6,false),ACC);m.scale.set(1,1,1);}
 add(new THREE.CylinderGeometry(0.008,0.008,0.16,16),SCURO,0,0.26,0);   /* anima interna */
 add(new THREE.CylinderGeometry(0.015,0.02,0.02,24),ACC,0,0.335,0);}

/* ---------- 3. corda bassa e fascia azzurra (y 0.33 → 0.43) ---------- */
add(new THREE.CylinderGeometry(0.0175,0.0175,0.1,24),SCURO,0,0.385,0);
add(new THREE.CylinderGeometry(0.0195,0.0195,0.026,24),TELA,0,0.418,0);
corda(0.335,0.405,0.0175,9,0.0042,2);

/* ---------- 4. asta: una barra d'acciaio a sezione quadrata, ritorta su se stessa e un po' storta (y 0.43 → 1.0) ---------- */
const piega=y=>{const t=Math.min(1,Math.max(0,(y-0.43)/0.57));return [0.03*Math.sin(t*Math.PI)+0.008*Math.sin(t*Math.PI*2),0.012*Math.sin(t*Math.PI*1.4)];};   /* la barra si incurva in mezzo */
function torci(geo,y0,giri){const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=(y-y0)*giri,[bx,bz]=piega(y);
    p.setXYZ(i,x*Math.cos(a)-z*Math.sin(a)+bx,y,x*Math.sin(a)+z*Math.cos(a)+bz);}
  geo.computeVertexNormals();return geo;}
{const y0=0.43,y1=1.0,h=y1-y0,giri=Math.PI*5.5/h,L2=0.0135;
 /* sezione quadrata con gli spigoli smussati */
 const q=new THREE.Shape(),c=0.003;q.moveTo(-L2+c,-L2);q.lineTo(L2-c,-L2);q.lineTo(L2,-L2+c);q.lineTo(L2,L2-c);q.lineTo(L2-c,L2);q.lineTo(-L2+c,L2);q.lineTo(-L2,L2-c);q.lineTo(-L2,-L2+c);q.closePath();
 const bar=new THREE.ExtrudeGeometry(q,{depth:h,steps:150,bevelEnabled:false});bar.rotateX(-Math.PI/2);bar.translate(0,y0,0);
 add(torci(bar,y0,giri),ACC);
 /* raccordi alle due fasciature */
 for(const y of [y0,y1]){const [bx,bz]=piega(y);add(new THREE.CylinderGeometry(0.02,0.02,0.012,24),SCURO,bx,y,bz);}}

/* ---------- 5. corda alta (y 1.0 → 1.09) ---------- */
add(new THREE.CylinderGeometry(0.019,0.019,0.1,24),SCURO,0,1.045,0);
corda(1.0,1.085,0.019,10,0.0046,7);

/* ---------- 6. attacco della punta con la cartuccia laterale ---------- */
{add(new THREE.BoxGeometry(0.05,0.05,0.03),SCURO,0,1.11,0);
 add(new THREE.BoxGeometry(0.056,0.012,0.034),ACC,0,1.09,0);
 for(let i=0;i<6;i++){const c=new THREE.CylinderGeometry(0.0125,0.0125,0.009,24);c.rotateZ(Math.PI/2);add(c,i%2?ACC:SCURO,-0.03-i*0.0095,1.115,0);}   /* cartuccia a dischi */
 const tap=new THREE.CylinderGeometry(0.009,0.011,0.008,24);tap.rotateZ(Math.PI/2);add(tap,ARANCIO,-0.031-6*0.0095,1.115,0);
 /* brache d'acciaio angolate verso la lama */
 for(const sx of [-1,1]){const b=new THREE.BoxGeometry(0.008,0.045,0.026);const m=add(b,ACC,sx*0.026,1.15,0);m.rotation.z=sx*0.25;}}

/* ---------- 7. lama: corpo dritto con piastra scura e filo d'ottone, punta ricurva (y 1.12 → 1.9) ---------- */
{const yA=1.12,yB=1.5,yT=1.84,N=60,L=[],Rr=[];
 const cx=y=>y<yB?0:0.08*Math.pow((y-yB)/(yT-yB),2.1);
 const hw=y=>{if(y<yB)return 0.021-0.003*(y-yA)/(yB-yA);const s=(y-yB)/(yT-yB);return Math.max(0.0035,(0.018+0.006*Math.sin(Math.min(1,s*1.6)*Math.PI*.6))*Math.pow(1-s,0.45));};   /* corpo stretto: la piastra scura con due bordi d'acciaio; punta ricurva meno affilata */
 for(let i=0;i<=N;i++){const y=yA+(yT-yA)*i/N,d=0.0015,sl=(cx(y+d)-cx(y-d))/(2*d),nl=Math.hypot(1,sl),nx=1/nl,ny=-sl/nl;
   L.push([cx(y)-nx*hw(y),y-ny*hw(y)]);Rr.push([cx(y)+nx*hw(y),y+ny*hw(y)]);}
 const sh=new THREE.Shape();sh.moveTo(L[0][0],L[0][1]);L.forEach(p=>sh.lineTo(p[0],p[1]));for(let i=Rr.length-1;i>=0;i--)sh.lineTo(Rr[i][0],Rr[i][1]);sh.closePath();
 const eg=new THREE.ExtrudeGeometry(sh,{depth:0.006,bevelEnabled:true,bevelThickness:0.0035,bevelSize:0.005,bevelSegments:3,curveSegments:4});eg.translate(0,0,-0.003);
 {const p=eg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<yB-0.05)continue;const s2=Math.min(1,(y-(yB-0.05))/(yT-yB+0.05)),a=0.55*s2*s2,x0=cx(y),x=p.getX(i)-x0,z=p.getZ(i);
   p.setXYZ(i,x0+x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)+0.03*s2*s2);}eg.computeVertexNormals();}   /* la punta si torce e si piega */
 add(eg,ACC_LAMA);
 /* piastra scura centrale */
 const ps=new THREE.Shape(),pw=y=>0.016-0.003*(y-yA)/(yB-yA);ps.moveTo(-pw(yA),yA+0.01);ps.lineTo(-pw(yB),yB-0.01);ps.lineTo(0,yB+0.03);ps.lineTo(pw(yB),yB-0.01);ps.lineTo(pw(yA),yA+0.01);ps.closePath();
 const pg=new THREE.ExtrudeGeometry(ps,{depth:0.012,bevelEnabled:true,bevelThickness:0.0015,bevelSize:0.0015,bevelSegments:1});pg.translate(0,0,-0.006);add(pg,SCURO);
 /* filo d'ottone a onda su tutte e due le facce */
 for(const sz of [1,-1]){const pts=[];for(let i=0;i<=60;i++){const t=i/60,y=yA+0.02+t*(yB-yA-0.01);pts.push(new THREE.Vector3(Math.sin(t*Math.PI*7)*0.008,y,sz*0.0078));}
   add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,0.0022,5,false),OTTONE);}
 /* alette meccaniche sui bordi: blocchetto + dito piegato */
 const aletta=(y,sx,ang,sc)=>{const g=new THREE.Group();
   const b1=new THREE.Mesh(new THREE.BoxGeometry(0.022*sc,0.012*sc,0.012*sc),ACC);b1.position.x=sx*0.011*sc;g.add(b1);
   const b2=new THREE.Mesh(new THREE.BoxGeometry(0.008*sc,0.03*sc,0.009*sc),ACC);b2.position.set(sx*0.022*sc,0.013*sc,0);b2.rotation.z=-sx*0.5;g.add(b2);
   const b3=new THREE.Mesh(new THREE.BoxGeometry(0.014*sc,0.006*sc,0.007*sc),SCURO);b3.position.set(sx*0.006*sc,-0.007*sc,0);g.add(b3);
   g.position.set(sx*(hw(y)-0.004),y,0);g.rotation.z=sx*ang;lancia.add(g);};
 [[1.13,.45,1.9],[1.19,.5,1.8],[1.25,.55,1.65],[1.31,.6,1.45]].forEach(a=>aletta(a[0],-1,a[1],a[2]));   /* lato della cartuccia: alette rivolte in su */
 [[1.12,-.35,1.7],[1.18,-.3,1.6],[1.255,-.25,1.45],[1.4,-.2,1.1]].forEach(a=>aletta(a[0],1,a[1],a[2]));   /* lato opposto */}


 return {arma:unisci(THREE,lancia)};}
/* due spade gemelle a un filo: lama di madreperla venata d'oro, dorso d'oro intrecciato con gocce nere, guardia a traforo. Disegnate da zero.
   Ogni spada: origine alla guardia, lama verso +y, filo verso +x, dorso verso -x */
const PERNO_G=.33;
function lameGemelle(THREE){
 const R=rnd(23),v2=(x,y,z=0)=>new THREE.Vector3(x,y,z);
 const ORO=new THREE.MeshStandardMaterial({color:0xc79a48,metalness:.95,roughness:.30,envMapIntensity:1.25}),OROS=new THREE.MeshStandardMaterial({color:0x7d5a24,metalness:.9,roughness:.45}),NERO=new THREE.MeshStandardMaterial({color:0x08080b,metalness:.25,roughness:.10,envMapIntensity:1.6}),FER=new THREE.MeshStandardMaterial({color:0x2b231b,metalness:.8,roughness:.45});
 /* trama della lama: bianco perla, nubi grigie, venature d'oro piu' fitte verso la guardia, punta d'acciaio */
 const tela=(()=>{const W=160,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),m=g.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H,n=fbm(x*.028+3,y*.016,1),n2=fbm(x*.05+n*4,y*.020+n*3,5),ve=Math.exp(-Math.pow((fbm(x*.030+n*2,y*.014,9)-.5)/.012,2))*(t<.80?1:0)*Math.max(0,1.15-t*1.1);let r=236-46*n2-20*n,q=231-46*n2-20*n,b=226-40*n2-18*n;r+=(196-r)*ve;q+=(146-q)*ve;b+=(58-b)*ve;const pu=Math.max(0,Math.min(1,(t-.90)/.10));r+=(120-r)*pu;q+=(118-q)*pu;b+=(118-b)*pu;const f=Math.max(0,1-(W-x)/14);r+=(250-r)*f*.6;q+=(250-q)*f*.6;b+=(252-b)*f*.6;const i=(y*W+x)*4;m.data[i]=r;m.data[i+1]=q;m.data[i+2]=b;m.data[i+3]=255;}
  g.putImageData(m,0,0);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.flipY=false;x.anisotropy=8;return x;})();
 const PERLA=new THREE.MeshStandardMaterial({map:tela,metalness:.22,roughness:.20,envMapIntensity:1.35,side:THREE.DoubleSide});
 const L=.70,asse=t=>-.004+.020*Math.sin(Math.PI*Math.min(1,t*.9))-.118*Math.pow(t,2.5),fil=t=>(.034+.004*Math.sin(t*5))*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(t-.70)/.30),1.9)),.9),dor=t=>.021*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(t-.70)/.30),2.2)),1);
 function spada(){const G=new THREE.Group(),add=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);G.add(o);return o;},tubo=(p,r,m,n=p.length*3,k=6)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),n,r,k,false),m);
  /* lama */{const S=90,C=9,pos=[],uv=[],ix=[];for(const s of[1,-1]){const b0=pos.length/3;for(let i=0;i<=S;i++){const t=i/S,x0=asse(t)-dor(t),x1=asse(t)+fil(t),sp=.0052*(1-.45*t);for(let j=0;j<=C;j++){const u=j/C,z=sp*(u<.28?.72+.28*u/.28:Math.pow(1-(u-.28)/.72,.85));pos.push(x0+(x1-x0)*u,t*L,z*s);uv.push(u,t);}}for(let i=0;i<S;i++)for(let j=0;j<C;j++){const a=b0+i*(C+1)+j,b=a+1,c=a+C+1,d=c+1;s>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d);}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,PERLA);}
  /* dorso d'oro: costola esterna, dentini, fondo nero, nastri intrecciati e gocce */
  const T1=.66,P=(t,u,z=0)=>v2(asse(t)-dor(t)+u,t*L,z),riga=(t0,t1,f,n=30)=>Array.from({length:n+1},(_,i)=>f(t0+(t1-t0)*i/n));
  {const N=60,pos=[],ix=[],la=t=>.0375*Math.min(1,(T1+.035-t)/.10);for(const s of[1,-1]){const b0=pos.length/3;for(let i=0;i<=N;i++){const t=T1*i/N,w=la(t);for(const[u,z]of[[-.0045,.0035],[.004,.0064],[w*.55,.0068],[w,.0052]]){const p=P(t,u,z*s);pos.push(p.x,p.y,p.z);}}for(let i=0;i<N;i++)for(let j=0;j<3;j++){const a=b0+i*4+j,b=a+1,c=a+4,d=c+1;s>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,NERO);}
  tubo(riga(0,T1+.03,t=>P(t,-.0035)),.0062,ORO,70,8);tubo(riga(.30,T1+.05,t=>P(t,-.0085)),.0036,OROS,40,6);
  for(let i=0;i<26;i++){const t=.06+i*.0235,p=P(t,-.0105);const o=add(new THREE.ConeGeometry(.0032,.0075,5),ORO,p.x,p.y,0);o.rotation.z=1.25;}
  {const p=P(.335,-.010),s=new THREE.Shape();s.moveTo(0,-.030);s.lineTo(-.014,.012);s.lineTo(-.004,.010);s.lineTo(.004,.030);s.lineTo(.006,-.02);const g=new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2});add(g,ORO,p.x,p.y,-.0035);}
  const NG=5,f0=.035,f1=.545,mez=t=>.0175,amp=.0115;for(const s of[1,-1]){const z=.0078*s;
   for(const q of[1,-1]){const br=t=>P(t,mez(t)+q*amp*Math.sin((t-f0)/(f1-f0)*NG*Math.PI),z+s*.0016*q*Math.cos((t-f0)/(f1-f0)*NG*Math.PI));tubo(riga(f0,f1,br,70),.0030,ORO,140,6);tubo(riga(f0,f1,t=>{const p=br(t);p.z+=s*.0024;return p;},70),.0011,OROS,140,4);}
   for(let i=0;i<NG;i++){const t=f0+(f1-f0)*(i+.5)/NG,p=P(t,mez(t),z*.86),o=add(new THREE.SphereGeometry(1,18,12),NERO,p.x,p.y,p.z);o.scale.set(.0072,.0245,.0046);const a=P(t-.02,0),b=P(t+.02,0);o.rotation.z=Math.atan2(a.x-b.x,b.y-a.y);}
   /* ricciolo che chiude il dorso */tubo([P(f1,mez(f1),z),P(.585,.030,z),P(.625,.028,z),P(.655,.014,z),P(T1+.03,.0,z*.6)],.0032,ORO,30,6);tubo([P(.56,.020,z),P(.60,.012,z),P(.635,.010,z)],.0022,ORO,18,5);
   tubo(riga(0,.56,t=>P(t,.0365*Math.min(1,(T1+.035-t)/.10),z*.82),40),.0024,ORO,70,5);}
  /* dente alla base del filo */{const s=new THREE.Shape();s.moveTo(.010,.050);s.lineTo(.036,.030);s.lineTo(.030,.012);s.lineTo(.044,-.004);s.lineTo(.016,-.012);s.lineTo(.004,.010);const g=new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:2});add(g,PERLA,0,0,-.0035);}
  /* guardia: cornice a spigoli, fondo scuro e nodi */
  const cor=[[-.026,.020],[-.052,-.030],[-.050,-.066],[-.018,-.108],[.016,-.098],[.020,-.060],[.044,-.030],[.030,-.006],[.004,.010]];{const s=new THREE.Shape();cor.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new THREE.ExtrudeGeometry(s,{depth:.010,bevelEnabled:false});add(g,FER,0,0,-.005);
   for(const z of[.009,-.009])for(let i=0;i<cor.length;i++){const a=cor[i],b=cor[(i+1)%cor.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),o=add(new THREE.BoxGeometry(.0075,d+.005,.0072),ORO,(a[0]+b[0])/2,(a[1]+b[1])/2,z);o.rotation.z=Math.atan2(a[0]-b[0],b[1]-a[1]);}
   for(const z of[.0090,-.0090])for(let k=0;k<3;k++){const p=[],cx=[-.016,-.024,-.004][k],cy=[-.022,-.060,-.066][k],r=[.020,.021,.018][k];for(let i=0;i<=40;i++){const a=i/40*6.283,q=r*(.62+.38*Math.cos(3*a+k));p.push(v2(cx+Math.cos(a+k)*q,cy+Math.sin(a+k)*q*1.05,z+.0018*Math.sin(a*5)));}tubo(p,.0024,ORO,90,5);}}
  /* ala scura sul lato del filo */for(let i=0;i<5;i++){const s=new THREE.Shape(),l=.060-.007*i;s.moveTo(0,0);s.quadraticCurveTo(l*.5,.010,l,-.006);s.quadraticCurveTo(l*.5,-.012,0,-.010);const o=add(new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelSize:.001,bevelThickness:.001,bevelSegments:1}),i%2?OROS:FER,.012,-.044-.010*i,-.002+(i%2?.003:-.003));o.rotation.z=.42-.20*i;}
  /* impugnatura e pomolo */{const y0=-.104,pr=[[.0165,0],[.0185,-.006],[.0150,-.012],[.0120,-.020],[.0105,-.055],[.0112,-.085],[.0135,-.120],[.0150,-.140],[.0195,-.146],[.0205,-.152],[.0165,-.158],[.0190,-.168],[.0195,-.178],[.0150,-.196],[.0070,-.210],[.0005,-.215]].map(p=>new THREE.Vector2(p[0],y0+p[1]));const g=new THREE.LatheGeometry(pr.reverse(),28);g.scale(1,1,.86);add(g,ORO);for(let i=0;i<3;i++){const o=add(new THREE.TorusGeometry(.0122,.0016,5,24),OROS,0,y0-.030-.022*i,0);o.rotation.x=Math.PI/2;o.scale.y=.86;}}
  /* catenella dalla guardia al pomolo */{const c=new THREE.CatmullRomCurve3([v2(.036,-.082),v2(.052,-.130),v2(.054,-.190),v2(.040,-.238),v2(.018,-.258)]),n=24,t=new THREE.TorusGeometry(.0046,.0015,5,10);for(let i=0;i<=n;i++){const p=c.getPoint(i/n),d=c.getTangent(i/n),o=add(t.clone(),FER,p.x,p.y,p.z);o.scale.set(.8,1.45,1);o.rotation.set(0,i%2?Math.PI/2:0,Math.atan2(-d.x,d.y),'ZYX');}}
  return G;}
 const X=new THREE.Group(),pezzi=[];
 for(const v of[1,-1]){const a=spada();a.scale.set(v,1,1);const w=new THREE.Group();w.add(a);const M=unisci(THREE,w,v<0),E=new THREE.Group(),S=new THREE.Group();M.position.y=-PERNO_G;S.add(M);E.add(S);E.position.z=-.019*v;E.userData.v=v;X.add(E);pezzi.push(E);}
 return{arma:X,pezzi};}
export const ARMI={panlan:{n:'Spada',crea:spadaPanlan,lungo:1.41,punta:1.0,misura:{lung:1.495,largo:1.15},posti:{
 schiena:{n:'Schiena',osso:'petto',x:0,y:1.13,z:-.180,incl:36,pend:0,giro:0,perno:.40,asse:-.12,costume:true},
 fianco:{n:'Fianco sinistro',osso:'bacino',x:.210,y:.965,z:.03,incl:6,pend:62,giro:90,perno:.12,asse:0,costume:false}}},
 /* la lancia ha l'origine al calcio e la punta verso +y */
 athena:{n:'Lancia',crea:lanciaAthena,lungo:1.84,punta:-1.84,misura:{lung:1.84,largo:1.15},posti:{
 alta:{n:'Lama in alto',osso:'petto',x:.02,y:1.10,z:-.300,incl:26,pend:-2,giro:0,perno:.5,asse:0},
 bassa:{n:'Lama in basso',osso:'petto',x:.02,y:1.10,z:-.300,incl:-154,pend:2,giro:180,perno:.5,asse:0}}},
 /* due accette incrociate a X: apre = quanto si allarga la X (gradi dalla verticale) */
 asonnes:{n:'Lame',crea:lameAsonnes,lungo:.78,punta:0,misura:{lung:.86,largo:1.1},posti:{
 alte:{n:'In alto',osso:'petto',x:0,y:1.22,z:-.25,incl:0,pend:0,giro:0,apre:40,asse:0},
 basse:{n:'In basso',osso:'petto',x:0,y:1.29,z:-.25,incl:180,pend:0,giro:0,apre:40,asse:0}}},
 /* due spade incrociate dietro la schiena, sopra il mantello */
 quarto:{n:'Spade',crea:lameGemelle,lungo:1.0,punta:0,misura:{lung:1.0,largo:1.05},posti:{
 alte:{n:'Impugnature in alto',osso:'petto',x:0,y:1.13,z:-.275,incl:180,pend:0,giro:0,apre:36,asse:0},
 basse:{n:'Impugnature in basso',osso:'petto',x:0,y:1.20,z:-.275,incl:0,pend:0,giro:0,apre:36,asse:0}}}};
/* le catene pendono: ogni fotogramma tornano verso il basso con un po' di ritardo */
export function pendi(THREE,T,radice,dt){const C=T.userData.catene;if(!C||!T.parent)return;const q=pendi.q||(pendi.q=[0,1,2].map(()=>new THREE.Quaternion())),[pa,ra,w]=q;radice.getWorldQuaternion(ra);
 for(const c of C){c.parent.updateWorldMatrix(true,false);c.parent.getWorldQuaternion(pa);const u=c.userData;if(!u.q)u.q=ra.clone();u.q.slerp(ra,Math.min(1,dt*7));w.copy(pa).invert().multiply(u.q);c.quaternion.copy(w);}}
const g2r=Math.PI/180;
export function monta(THREE,k){const A=ARMI[k],q=A.crea(THREE),T=new THREE.Group(),P=new THREE.Group();T.add(P);P.add(q.arma);if(q.fodero)P.add(q.fodero);
 T.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});T.userData={arma:q.arma,fodero:q.fodero,P,pezzi:q.pezzi,catene:q.catene};T.name='arma-'+k;return T;}
/* mette l'arma al suo posto. ossa: per nome; m = misura {lung,largo}, p = posto */
export function appendi(THREE,T,ossa,k,m,p){const A=ARMI[k],o=ossa[p.osso],q=new THREE.Vector3();for(let x=o;x&&x.isBone;x=x.parent)q.add(x.userData.base||x.position);
 if(T.parent!==o)o.add(T);const s=m.lung/A.lungo;T.position.set(p.x,p.y,p.z).sub(q);T.rotation.set(p.pend*g2r,p.giro*g2r,p.incl*g2r,'ZXY');const Z=T.userData.pezzi;if(Z){for(const e of Z){e.rotation.z=-e.userData.v*p.apre*g2r;e.children[0].scale.set(m.largo,s,m.largo);e.position.z=-.019*e.userData.v*m.largo;}T.userData.P.position.y=(p.asse||0);return;}
 T.scale.set(m.largo,s,m.largo);T.userData.P.position.y=p.perno*A.punta+(p.asse||0)/s;}
