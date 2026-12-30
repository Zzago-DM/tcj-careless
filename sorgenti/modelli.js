/* Oggetti modellati (raccolte libere CC0, alleggeriti): una geometria per nome e un solo materiale per tutti,
   con i colori e i rilievi impilati in due serie di immagini. Lo strato sta nella parte intera della coordinata u. */
export const MODELLI={pronti:false,mat:null,geo:null,mis:null};
export async function modelli(THREE,lato,fonte,passo){
 const lg=lato<512||fonte.forme===''?'_s':'',J=fonte['indice'+lg]||await(await fetch(globalThis.VF(`./modelli/indice${lg}.json`))).json();
 const B=fonte['forme'+lg]?Uint8Array.from(atob(fonte['forme'+lg]),c=>c.charCodeAt(0)).buffer:await(await fetch(globalThis.VF(`./modelli/forme${lg}.bin`))).arrayBuffer();
 const n=J.n,crea=()=>{const t=new THREE.DataArrayTexture(new Uint8Array(lato*lato*4*n),lato,lato,n);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=lato>=512?6:2;t.colorSpace=THREE.NoColorSpace;return t;},A=crea(),N=crea();
 const c=document.createElement('canvas');c.width=c.height=lato;const x=c.getContext('2d',{willReadFrequently:true});let k=0;
 const apri=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('modelli'));i.src=u;});
 const FILA=[];for(let i=0;i<n;i++)for(const t of['a','n'])FILA.push([t,i]);const via=(t,i)=>fonte.im?fonte.im(t,i):globalThis.VF(`./modelli/${lato<=128?'p/':''}${t}${String(i).padStart(2,'0')}.webp`),PR=[],prendi=j=>{for(let q=j;q<Math.min(j+8,FILA.length);q++)if(!PR[q]){PR[q]=apri(via(...FILA[q]));PR[q].catch(()=>{});}return PR[j];};let j_=0;
 for(let i=0;i<n;i++)for(const[t,T]of[['a',A],['n',N]]){const im=await prendi(j_);PR[j_++]=1;x.drawImage(im,0,0,lato,lato);T.image.data.set(x.getImageData(0,0,lato,lato).data,i*lato*lato*4);if(passo)passo(++k/(2*n));}
 A.needsUpdate=N.needsUpdate=true;for(const T of[A,N])T.onUpdate=()=>{T.image.data=null;};
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,side:THREE.DoubleSide});m.userData.tipo='foto';m.envMapIntensity=.9;
 m.onBeforeCompile=s=>{s.uniforms.mA={value:A};s.uniforms.mN={value:N};
  s.vertexShader='attribute vec2 uv1_;varying vec3 vM;\n'.replace('attribute vec2 uv1_;','')+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvM=vec3(fract(uv.x)*1.0101-.00505,uv.y,floor(uv.x));');
  s.fragmentShader='uniform mediump sampler2DArray mA,mN;varying vec3 vM;vec4 mnr;\n'+s.fragmentShader
   .replace('#include <map_fragment>','{vec3 c=texture(mA,vec3(vM.xy,floor(vM.z+.5))).rgb;diffuseColor.rgb=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));mnr=texture(mN,vec3(vM.xy,floor(vM.z+.5)));}')
   .replace('#include <roughnessmap_fragment>','float me_=smoothstep(.495,.51,mnr.b);float roughnessFactor=clamp(me_>.5?(mnr.b*255.-129.)/126.:mnr.b*255./126.,.10,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=me_;')
   .replace('#include <normal_fragment_maps>','{vec2 s0=dFdx(vM.xy),s1=dFdy(vM.xy);vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition);vec3 p1=cross(e1,normal),p0=cross(normal,e0);vec3 T=p1*s0.x+p0*s1.x,Bb=p1*s0.y+p0*s1.y;float d=max(dot(T,T),dot(Bb,Bb)),iv=d==0.?0.:inversesqrt(d);vec3 q=mnr.xyz*2.-1.;q.z=sqrt(max(0.,1.-dot(q.xy,q.xy)));q.y=-q.y;normal=normalize(T*iv*q.x+Bb*iv*q.y+normal*q.z);}');};
 m.customProgramCacheKey=()=>'foto';
 /* foglie e fiori: stesse immagini, ma il ritaglio sta nel terzo colore del rilievo */
 const mf=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:0,side:THREE.DoubleSide});mf.userData.tipo='foglia';mf.userData.nopre=1;mf.envMapIntensity=.25;mf.onBeforeCompile=s=>{s.uniforms.mA={value:A};s.uniforms.mN={value:N};s.vertexShader='varying vec3 vM;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvM=vec3(fract(uv.x)*1.0101-.00505,uv.y,floor(uv.x));');
  s.fragmentShader='uniform mediump sampler2DArray mA,mN;varying vec3 vM;\n'+s.fragmentShader.replace('#include <map_fragment>','{vec3 q=vec3(vM.xy,floor(vM.z+.5));vec4 f=texture(mN,q);if(f.b<.42)discard;vec3 c=texture(mA,q).rgb;diffuseColor.rgb=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c))*1.25;}').replace('#include <opaque_fragment>','outgoingLight*=1.12;\n#include <opaque_fragment>');};mf.customProgramCacheKey=()=>'foglia';MODELLI.foglia=mf;
 const fatte={};MODELLI.mat=m;MODELLI.mis=q=>{const g=J.m[q];return[0,1,2].map(i=>g.mx[i]-g.mn[i]);};
 /* geometria in metri, centrata in pianta e appoggiata a terra */
 MODELLI.geo=q=>{if(fatte[q])return fatte[q];const g=J.m[q],P=new Uint16Array(B,g.p,g.v*3),Q=new Int8Array(B,g.n,g.v*3),U=new Uint16Array(B,g.u,g.v*2),L=new Uint8Array(B,g.l,g.v),I=new Uint16Array(B,g.i,g.t*3),p=new Float32Array(g.v*3),nn=new Float32Array(g.v*3),u=new Float32Array(g.v*2);
  const w=[0,1,2].map(i=>g.mx[i]-g.mn[i]),o=[-w[0]/2,0,-w[2]/2];for(let i=0;i<g.v;i++){for(let k=0;k<3;k++){p[i*3+k]=P[i*3+k]/65535*w[k]+o[k];nn[i*3+k]=Q[i*3+k]/127;}u[i*2]=L[i]+(U[i*2]/65535+.005)/1.0101;u[i*2+1]=U[i*2+1]/65535;}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(p,3));b.setAttribute('normal',new THREE.BufferAttribute(nn,3));b.setAttribute('uv',new THREE.BufferAttribute(u,2));b.setIndex(new THREE.BufferAttribute(new Uint16Array(I),1));return fatte[q]=b;};
 MODELLI.pronti=true;return MODELLI;}
