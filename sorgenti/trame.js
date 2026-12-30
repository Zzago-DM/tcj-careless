/* I diciotto materiali fotografati, in due pile di immagini: colore (diviso per la sua media) e rilievo con la ruvidita'.
   La misura dipende dalla qualita' scelta: 1024, 512 o 256 punti. */
export const TRAME={uTA:{value:null},uTN:{value:null}};
export async function trame(THREE,lato,fonte,passo){const n=18,crea=(k)=>{const t=new THREE.DataArrayTexture(new Uint8Array(lato*lato*4*n),lato,lato,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=lato>=1024?12:lato>=512?6:2;t.colorSpace=THREE.NoColorSpace;return t;};
 const A=crea(),N=crea(),c=document.createElement('canvas');c.width=c.height=lato;const x=c.getContext('2d',{willReadFrequently:true});let fatti=0;
 const apri=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('materiale'));i.src=u;});
 /* le immagini si aprono otto alla volta, in parallelo */const FILA=[];for(let i=0;i<n;i++)for(const t of['a','n'])FILA.push([t,i]);const PR=[],prendi=j=>{for(let q=j;q<Math.min(j+8,FILA.length);q++)if(!PR[q]){PR[q]=apri(fonte(...FILA[q]));PR[q].catch(()=>{});}return PR[j];};let j_=0;
 for(let i=0;i<n;i++)for(const[t,T]of[['a',A],['n',N]]){const im=await prendi(j_);PR[j_++]=1;x.drawImage(im,0,0,lato,lato);T.image.data.set(x.getImageData(0,0,lato,lato).data,i*lato*lato*4);if(passo)passo(++fatti/(2*n));}
 A.needsUpdate=N.needsUpdate=true;TRAME.uTA.value=A;TRAME.uTN.value=N;
 /* una volta sulla scheda video, la copia in memoria non serve piu' */for(const T of[A,N])T.onUpdate=()=>{T.image.data=null;};
 return TRAME;}
