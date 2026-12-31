// grana fine dei materiali (cuoio, stoffa, metallo, pelle, capelli) calcolata nel disegno: non pesa nel file
const TIPI={pelle:[900,.00005,.03,0],viso:[1900,.00003,.015,0],mani:[1500,.00007,.05,0],stoffa:[420,.00055,.16,1],cuoio:[230,.0008,.20,2],placca:[150,.0010,.30,2],scuro:[160,.0007,.22,2],metallo:[190,.00045,.22,2],chioma:[60,0,.10,0],chiomav:[60,0,.05,0],ciglia:[60,0,.0,0],pelliccia:[60,0,.12,0],benda:[230,.0008,.20,2],capelli:[900,.00004,.14,0],pelo:[200,.0,.12,0],sopra:[60,0,.06,0],occhi:[60,0,.0,0],denti:[60,0,.0,0],bocca:[60,0,.0,0],cappuccio:[420,.00055,.16,1],maschera:[190,.00045,.22,2]};
import {TRAME} from './trame.js';
/* materiale fotografato di ogni parte: [strato, ripetizioni al metro, quanto colore, rilievo, ruvidita', quanto varia, metallo] */
const FOTO={stoffa:[9,5.5,.85,.75,.78,.45,0],cuoio:[8,4.2,.95,1.0,.52,.75,0],scuro:[8,5.2,.9,1.1,.50,.75,0],placca:[8,3.4,.95,1.2,.46,.8,0],metallo:[7,3.2,.8,.8,.30,.7,1],benda:[11,7,.9,1.1,.86,.3,0]};
const PIU={asonnes:{stoffa:[13,4.6,.95,.9,.84,.3,0],placca:[8,3.0,1.,1.3,.42,.9,.0]},athena:{stoffa:[14,4.4,.7,.7,.88,.25,0],placca:[15,2.6,.8,.7,.30,.8,.85],scuro:[8,4.6,.95,1.1,.48,.8,0]},panlan:{stoffa:[9,6.0,.8,.8,.70,.5,0]},quarto:{metallo:[7,3.2,.55,.28,.34,.5,1],scuro:[15,3.0,.5,.45,.44,.6,.30],placca:[15,3.0,.5,.45,.44,.6,.30],stoffa:[14,5.0,.7,.7,.86,.25,0],cappuccio:[14,5.0,.7,.7,.86,.25,0],maschera:[15,3.0,.45,.35,.36,.5,.45]}};
/* fiamme viola che respirano sul vestito di Pan Lan */
export const FIAMMA={value:0};
export function dettaglio(T,m,chi){const t=TIPI[m.name];if(!t||m.userData.d)return;const fo=TRAME.uTA.value&&((PIU[chi]||{})[m.name]||FOTO[m.name]);if(m.alphaTest>0){m.alphaToCoverage=true;}m.userData.d=1;
m.customProgramCacheKey=()=>'pers-'+m.name+(chi||'');m.onBeforeCompile=s=>{s.uniforms.dt={value:new T.Vector4(...t)};if(fo){s.uniforms.uTA=TRAME.uTA;s.uniforms.uTN=TRAME.uTN;}s.uniforms.uFi=FIAMMA;s.uniforms.uRip={value:m.userData.rip||new T.Matrix4()};
s.vertexShader='uniform mat4 uRip;varying vec3 vPo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=(uRip*vec4(position,1.)).xyz;');
s.fragmentShader=`${fo?'uniform mediump sampler2DArray uTA,uTN;vec3 fN;':''}varying vec3 vPo;uniform vec4 dt;uniform float uFi;float gA,gK;
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
${fo?`{vec3 gn=normalize(cross(dFdx(vPo),dFdy(vPo)));vec3 w=pow(abs(gn),vec3(6.));w/=w.x+w.y+w.z;vec3 q=vPo*float(${fo[1]});vec3 dx=dFdx(q),dy=dFdy(q);
 vec3 c=vec3(0.),nn=vec3(0.);vec3 fa_=vec3(0.);
 if(w.x>.05){vec3 a=textureGrad(uTA,vec3(q.zy,${fo[0]}.),dx.zy,dy.zy).rgb,b=textureGrad(uTN,vec3(q.zy,${fo[0]}.),dx.zy,dy.zy).rgb;c+=a*w.x;vec2 t=b.rg*2.-1.;nn+=vec3(0.,t.y,t.x)*w.x;fa_.z+=b.b*w.x;}
 if(w.y>.05){vec3 a=textureGrad(uTA,vec3(q.xz,${fo[0]}.),dx.xz,dy.xz).rgb,b=textureGrad(uTN,vec3(q.xz,${fo[0]}.),dx.xz,dy.xz).rgb;c+=a*w.y;vec2 t=b.rg*2.-1.;nn+=vec3(t.x,0.,t.y)*w.y;fa_.z+=b.b*w.y;}
 if(w.z>.05){vec3 a=textureGrad(uTA,vec3(q.xy,${fo[0]}.),dx.xy,dy.xy).rgb,b=textureGrad(uTN,vec3(q.xy,${fo[0]}.),dx.xy,dy.xy).rgb;c+=a*w.z;vec2 t=b.rg*2.-1.;nn+=vec3(t.x,t.y,0.)*w.z;fa_.z+=b.b*w.z;}
 c=c*c*(.35+.65*c)*4.27;float b=nz(vPo*vec3(26.,15.,26.)+3.)*.62+nz(vPo*vec3(60.,34.,60.))*.38;
 diffuseColor.rgb*=mix(vec3(1.),c,${fo[2].toFixed(2)})*(.86+.28*b);gA=fa_.z;gK=b;fN=nn*${fo[3].toFixed(2)};}`:`{float w=length(fwidth(vPo))*dt.x;float fa=1.-smoothstep(.35,1.3,w);float a=nz(vPo*dt.x);
if(dt.w>.5&&dt.w<1.5){a=mix(a,.5+.25*(sin(vPo.y*2600.)+sin((vPo.x+vPo.z)*2600.)),.45*(1.-smoothstep(.2,.7,length(fwidth(vPo))*830.)));}
if(dt.w>1.5){a=a*.55+.45*abs(2.*nz(vPo*dt.x*.42+7.)-1.);}
float b=nz(vPo*vec3(26.,15.,26.)+3.)*.62+nz(vPo*vec3(60.,34.,60.))*.38;b=mix(b,(floor(b*5.)+smoothstep(.25,.75,fract(b*5.)))/5.,.7);gA=mix(.5,a,fa*.85);gK=fa;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.86,1.12),vec3(1.22,1.12,1.0),b),step(.04,dt.z)*.38);diffuseColor.rgb*=1.+dt.z*(gA-.5)*1.1;}`}`)
.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(fo?`roughnessFactor=clamp(mix(roughnessFactor,${fo[4].toFixed(2)},.7)+(gA-.55)*${fo[5].toFixed(2)}+(gK-.5)*.16,.12,1.);`:'roughnessFactor=clamp(roughnessFactor+(.5-gA)*dt.z*1.6,.06,1.);'))
.replace('#include <normal_fragment_maps>',fo?`#include <normal_fragment_maps>
{/* rilievo della fotografia, riportato dal corpo a riposo alla posa */vec3 a=dFdx(vPo),b=dFdy(vPo),p=dFdx(-vViewPosition),q=dFdy(-vViewPosition);float aa=dot(a,a),bb=dot(b,b),ab=dot(a,b),d=aa*bb-ab*ab;float k1=dot(fN,a),k2=dot(fN,b);vec3 g=((k1*bb-k2*ab)*p+(k2*aa-k1*ab)*q)/max(d,1e-20)*(length(a)/max(length(p),1e-12));normal=normalize(normal+g);}`:`#include <normal_fragment_maps>
{float hh=gA*dt.y*gK*.0098;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(de)*normal-gr);}`);
if(fo&&fo[6]>0)s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',`float metalnessFactor=max(metalness,${fo[6].toFixed(2)});`);
if(chi==='panlan'&&m.name==='stoffa')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 c=diffuseColor.rgb;float f=smoothstep(.045,.30,c.b-c.r*.75)*(1.-smoothstep(.93,.95,vPo.y)+smoothstep(1.10,1.13,vPo.y)*(1.-smoothstep(1.40,1.44,vPo.y)));float o=nz(vec3(vPo.x*14.,vPo.y*9.-uFi*1.3,vPo.z*14.))*.65+nz(vec3(vPo.x*31.,vPo.y*18.-uFi*2.4,vPo.z*31.))*.35;totalEmissiveRadiance+=vec3(.42,.20,1.35)*f*(.20+1.8*o*o)*.16*(1.-smoothstep(.055,.075,vPo.z)*smoothstep(.60,.64,vPo.y)*(1.-smoothstep(.10,.13,abs(vPo.x-.06)))*(1.-smoothstep(.95,1.,vPo.y)));}');
if(m.name==='pelliccia'&&chi==='asonnes')s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(1.36,1.0,.86),.66)*1.42;}');
if(m.name==='viso'){/* a occhi chiusi la palpebra ha il colore della pelle, a occhi aperti il viso resta la fotografia */
s.uniforms.uCh=m.userData.uCh||(m.userData.uCh={value:0});
s.vertexShader='attribute vec2 _palp;attribute vec3 _palc;varying vec2 vPalp;varying vec3 vPalc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPalp=_palp;vPalc=_palc;');
s.fragmentShader='varying vec2 vPalp;varying vec3 vPalc;uniform float uCh;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{float c=smoothstep(.12,.62,uCh);diffuseColor.rgb=mix(diffuseColor.rgb,vPalc,clamp(vPalp.x,0.,1.)*c);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.018,.015),clamp(vPalp.y,0.,1.)*c*.86);}`);}
if(m.name==='viso')s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));
if(m.name==='viso'||m.name==='pelle')/* dalla bocca socchiusa si vede solo buio: il rovescio della pelle del viso e del collo e' scuro (non attorno agli occhi) */
s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`if(!gl_FrontFacing&&vPo.y>1.42&&(vPo.y<${chi==='asonnes'?'1.655':'1.595'}||vPo.z<.05))outgoingLight*=vec3(.05,.015,.015);
#include <opaque_fragment>`);
if(m.name==='viso'||m.name==='mani'||m.name==='pelle')/* pelle: la luce entra e sfuma in rosso ai bordi dell'ombra */
s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Pelle(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial mt,inout ReflectedLight r){float d=dot(gn,L.direction);vec3 w=vec3(.34,.13,.08),n3=clamp((vec3(d)+w)/((1.+w)*(1.+w*.6)),0.,1.);r.directSpecular+=clamp(d,0.,1.)*L.color*BRDF_GGX(L.direction,gv,gn,mt)*.9;r.directDiffuse+=n3*smoothstep(-.12,.42,d)*L.color*BRDF_Lambert(mt.diffuseColor);}
#undef RE_Direct
#define RE_Direct RE_Pelle`);
if(m.name==='chioma'||m.name==='sopra')s.vertexShader='attribute vec3 _dir;varying vec3 vDir;\n'+s.vertexShader.replace('#include <skinnormal_vertex>','#include <skinnormal_vertex>\nvDir=_dir;\n#ifdef USE_SKINNING\nvDir=(skinMatrix*vec4(vDir,0.)).xyz;\n#endif\nvDir=normalMatrix*vDir;');
if(m.name==='chioma'||m.name==='sopra')/* capello: riflesso allungato lungo la ciocca, uno chiaro e uno del suo colore */
s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
vec3 gT;varying vec3 vDir;
void RE_Capello(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial mt,inout ReflectedLight r){float d=dot(gn,L.direction),v=clamp((d+.35)/1.35,0.,1.);vec3 H=normalize(L.direction+gv);vec3 t1=normalize(gT+gn*.10),t2=normalize(gT-gn*.12);float a=dot(t1,H),b=dot(t2,H),s1=pow(max(1.-a*a,0.),70.),s2=pow(max(1.-b*b,0.),16.);r.directDiffuse+=v*L.color*BRDF_Lambert(mt.diffuseColor);r.directSpecular+=v*mix(L.color,vec3(dot(L.color,vec3(.3,.5,.2))),.75)*(s1*.030*mix(vec3(1.),mt.diffuseColor/(.02+max(mt.diffuseColor.r,max(mt.diffuseColor.g,mt.diffuseColor.b))),.75)+s2*.040*mt.diffuseColor/(.05+max(mt.diffuseColor.r,max(mt.diffuseColor.g,mt.diffuseColor.b))));}
#undef RE_Direct
#define RE_Direct RE_Capello`).replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
gT=normalize(vDir+1e-5);material.specularColor*=.22;material.specularF90=.25;`);
if(m.name==='ciglia')s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.0;material.specularF90=.0;');
if(m.name==='chiomav')s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.12;material.specularF90=.10;');
if(m.name==='pelle_')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);outgoingLight+=diffuseColor.rgb*vec3(.11,.045,.035)*(.35+fr);}\n#include <opaque_fragment>');};}
