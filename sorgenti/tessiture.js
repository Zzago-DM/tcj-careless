/* I materiali della Careless, calcolati direttamente sulla superficie: nessuna immagine, quindi nitidi a qualsiasi distanza e
   senza stiramenti. Unità: i pixel del disegno di profilo (21,5 = 1 metro nella nave da visitare).
   Tipi: scafo (assi che seguono la curva della nave, pittura rossa, toppa di legno marrone) · assi (ponti e pareti) · legno (aste, travi) ·
   acciaio (corazza) · lamina (piastre imbullonate) · osso · costola (osso a segmenti) · telo (copertura cucita) · vela.
   scafo, lamina, costola e telo leggono l'attributo aS = (lunghezza, larghezza) misurato sulla superficie. */
import {TRAME} from './trame.js';
export const TEMPO={value:0};
export function tessiture(THREE,S,qual='alta'){const LEG=qual==='leggera';
 /* un solo riquadro di rumore ripetibile: R venatura del legno, G grana fine, B macchie larghe, A crepe */
 const N=512,dati=(()=>{const d=new Uint8Array(N*N*4);let q=1234567;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
  const reticolo=(gx,gy)=>{const g=new Float32Array(gx*gy);for(let i=0;i<g.length;i++)g[i]=rnd();return(x,y)=>{const u=x/N*gx,v=y/N*gy,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j,a=f*f*(3-2*f),b=h*h*(3-2*h),i1=(i+1)%gx,j1=(j+1)%gy,I=i%gx,J=j%gy;return(g[J*gx+I]*(1-a)+g[J*gx+i1]*a)*(1-b)+(g[j1*gx+I]*(1-a)+g[j1*gx+i1]*a)*b;};};
  const v=[[4,64,.32],[8,128,.3],[16,256,.24],[64,512,.14]].map(([a,b,p])=>[reticolo(a,b),p]),f=[[64,64,.4],[128,128,.35],[256,256,.25]].map(([a,b,p])=>[reticolo(a,b),p]),m=[[4,4,.5],[8,8,.27],[16,16,.15],[32,32,.08]].map(([a,b,p])=>[reticolo(a,b),p]),c1=reticolo(8,8),c2=reticolo(18,18),som=(L,x,y)=>{let s=0;for(const[g,p]of L)s+=g(x,y)*p;return s;};
  const st=(x,k)=>Math.max(0,Math.min(1,(x-.5)*k+.5));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,cr=Math.min(1,Math.min(Math.abs(c1(x,y)-.5)*9,Math.abs(c2(x,y)-.5)*7+.25));d[o]=255*st(som(v,x,y),2.1);d[o+1]=255*st(som(f,x,y),1.8);d[o+2]=255*st(som(m,x,y),2);d[o+3]=255*cr;}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=LEG?1:qual==='media'?2:4;t.needsUpdate=true;return t;})();
 /* zone di colore dello scafo, viste di profilo: rosso sotto la linea spezzata, marrone nella toppa fra le due fasce di metallo */
 const zone=(()=>{const c=document.createElement('canvas');c.width=1113;c.height=586;const x=c.getContext('2d'),p=(L,col)=>{x.fillStyle=col;x.beginPath();L.forEach(([a,b],i)=>i?x.lineTo(a/3,b/3):x.moveTo(a/3,b/3));x.fill();};x.fillStyle='#000';x.fillRect(0,0,1113,586);
  p([[1180,1330],[1230,1262],[1330,1206],[1385,1236],[1480,1180],[1525,1222],[1640,1172],[1700,1206],[1790,1168],[1900,1200],[2040,1230],[2100,1196],[2175,1112],[2225,1146],[2330,1066],[2400,1092],[2500,1006],[2560,1030],[2650,950],[2800,900],[2800,1760],[1180,1760]],'#f00');
  p([[1180,1018],[1370,1024],[1500,1045],[1640,1046],[1760,1058],[1880,1054],[1950,1090],[1972,1180],[2012,1192],[2084,1285],[2090,1760],[1800,1760],[1812,1290],[1740,1212],[1712,1210],[1680,1145],[1605,1128],[1585,1095],[1470,1078],[1300,1040]],'#0f0');
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;})();
 const comune=`
uniform sampler2D uN,uZ;uniform mediump sampler2DArray uTA,uTN;varying vec2 vS;varying vec3 vP;varying vec3 vNo;float gH,gR,gM;vec2 gUV;vec2 gNt;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 nz(vec2 p){return texture2D(uN,p);}
/* sporco minuto: in qualita' bassa resta il suo valore medio */vec4 nf(vec2 p){return ${qual!=='alta'?'vec4(.5)':'texture2D(uN,p)'};}
/* corso di assi: p in pixel (x lungo la fibra). Restituisce x: tono dell'asse, y: distanza dal bordo, z: chiodo, w: quanto è leggibile */
vec4 corso(vec2 p,float W,float L,out vec2 id,out vec2 q){float r=floor(p.y/W);float o=h1(vec2(r,7.));float u=p.x/L+o*3.+r*.37;float c=floor(u);id=vec2(r,c);q=vec2(fract(u)*L,fract(p.y/W)*W);
 float d=min(min(q.y,W-q.y),min(q.x,L-q.x)*1.2);float fw=length(fwidth(p));float leg=clamp(1.30-fw/(W*.34),0.,1.);
 vec2 k=vec2(min(q.x,L-q.x)-3.4,abs(q.y-W*.5)-W*.24);float ch=1.-smoothstep(.62,.80+fw*.6,length(k));return vec4(h1(id+3.7),d,ch*clamp(1.4-fw*1.2,0.,1.),leg);}
/* un materiale fotografato: strato L, coordinate p (in ripetizioni), derivate prese dalle coordinate continue */
vec3 fotoC;vec3 fotoN;
void foto(float L,vec2 p,vec2 dx,vec2 dy){vec3 c=textureGrad(uTA,vec3(p,L),dx,dy).rgb;fotoC=c*c*(.35+.65*c)*4.27;fotoN=textureGrad(uTN,vec3(p,L),dx,dy).rgb;fotoN.xy=fotoN.xy*2.-1.;}
/* assi vere: ognuna e' un pezzo diverso della stessa fotografia, con bordo smussato, fuga, chiodi e segni d'uso.
   LV strato del legno, V 1 = venatura in verticale nella foto; lu quanto e' verniciato */
vec3 legnoAssi(vec2 p,float W,float L,vec3 base,float LV,float mis,float lucido){vec2 id,q;vec4 a=corso(p,W,L,id,q);float fw=length(fwidth(p));
 vec2 g=p/mis;vec2 dx=dFdx(g),dy=dFdy(g);vec2 o=vec2(h1(id+1.3),h1(id+5.9));float v=h1(id+8.2)<.5?-1.:1.;
 foto(LV,vec2(g.x*v+o.x*7.,g.y+o.y*5.),dx,dy);fotoN.x*=v;
 float t=a.x,d=a.y,k=h1(id+9.1);vec4 m=nz(p/310.),m2=nf(p/71.);
 vec3 c=base*mix(vec3(1.),fotoC,.94)*(.70+.60*t);c*=mix(vec3(.94,.98,1.06),vec3(1.07,1.,.90),k);
 /* passaggio: dove si cammina la vernice e' piu' opaca e chiara, negli angoli resta lo sporco */
 float us=smoothstep(.35,.75,m.b*.65+m2.b*.35);c*=mix(.90,1.08,us);
 float bo=min(q.y,W-q.y);float an=clamp(1.5-fw*2.2,0.,1.);
 c*=mix(1.,.72+.28*smoothstep(0.,.50,d),a.w);                       /* sporco lungo le fughe */
 float fes=smoothstep(.045,.12+fw*.9,d);c*=mix(1.,mix(.06,1.,fes),min(1.,.26/(fw+.18)));
 float co=(1.-smoothstep(.12,.34,d))*fes*an;c*=1.+co*.22*fotoN.z;   /* spigolo consumato */
 vec2 kq=vec2(min(q.x,L-q.x)-1.1,abs(q.y-W*.5)-W*.27);float lk=length(kq),ch=(1.-smoothstep(.17,.21+fw*.5,lk))*an,cb=(1.-smoothstep(.20,.42,lk))*an;c=mix(c*(1.-.45*cb),vec3(.10,.095,.09),ch*.9);
 gUV=p;gNt=fotoN.xy*mix(.9,.35,lucido)*(1.-ch);gH=(smoothstep(.02,.30,d)*.17+(t-.5)*.05)*a.w-ch*.05;
 gR=mix(clamp(.52+.40*fotoN.z+.10*(1.-us),.3,.97),clamp(.16+.30*fotoN.z+.20*us+.14*m2.g*us,.16,.8),lucido);gR=mix(gR,.42,ch);gM=ch*.75;return c;}
vec2 pianoP(vec3 p,vec3 n){n=abs(n)*vec3(1.,1.06,1.12);if(n.y>n.x&&n.y>n.z)return vec2(p.z,p.x);if(n.x>n.z)return vec2(p.z,p.y);return vec2(p.x,p.y);}
vec4 tri(vec3 p,vec3 n,float s){${qual!=='alta'?'return nz(pianoP(p,n)*s);':''}vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z+1e-5;return nz(p.zy*s)*w.x+nz(p.zx*s+.31)*w.y+nz(p.xy*s+.67)*w.z;}
`;
 const corpi={
 scafo:`vec2 X=vec2(1440.-vP.z,840.-vP.y);vec4 bz=nz(vS/170.),bf=nf(vS/46.);vec2 so=(vec2(bz.b,bz.g)-.5)*26.+(bf.gb-.5)*9.;vec4 zo=texture2D(uZ,vec2((X.x+so.x)/3339.,1.-(X.y+so.y)/1758.));
  vec3 nero=legnoAssi(vS,5.2,104.,vec3(.082,.074,.066),3.,34.,0.);float hN=gH,rN=gR,mN=gM;
  vec2 id,q;vec4 as=corso(vS,5.2,104.,id,q);vec3 fN=fotoN;vec2 nN=gNt;
  /* pittura rossa: segue le stesse assi, è scrostata sui bordi e dove la fibra è più viva */
  float st=nz(vS/vec2(210.,38.)+.13).r,gr=nf(vS/95.+.4).b;float tiene=smoothstep(.10,.55,as.y+gr*.9-.25)*smoothstep(.20,.36,st*.55+gr*.62+as.x*.10);
  float ro=smoothstep(.42,.56,zo.r)*tiene;vec3 rosso=vec3(.31,.030,.021)*(.70+.5*as.x)*(.72+.5*nf(vS/500.).b)*(.86+.28*nf(vS/vec2(150.,30.)).r);rosso*=mix(1.,smoothstep(.05,.2+length(fwidth(vS))*.7,as.y)*.85+.15,mix(.3,1.,as.w))*(.80+.25*fotoC.g);
  vec3 col=mix(nero,rosso,ro);gH=hN+ro*.22;gR=mix(rN,.52+.2*gr,ro);gM=mN;
  /* toppa di riparazione: assi marroni più larghe, messe di traverso */
  float br=smoothstep(.45,.55,zo.g);if(br>0.){vec2 r=mat2(.985,.172,-.172,.985)*vS;vec3 c=legnoAssi(r,7.,70.,vec3(.150,.085,.052),3.,30.,0.);col=mix(col,c,br);gNt=mix(nN,gNt,br);gUV=vS;gH=mix(hN,gH+.5,br);gR=mix(gR,gR,br);}
  /* colature scure dall'alto e sporco verso la chiglia */
  float cola=nz(vec2(vS.x/60.,vS.y/900.)).g*nz(vec2(vS.x/210.,vS.y/700.)+.5).b;col*=.80+.62*cola;col*=1.-.30*smoothstep(1160.,1330.,X.y);`,
 corsi:`vec3 col=legnoAssi(vS,3.4,62.,uB,2.,24.,.55);`,
 assi:`vec3 no=vB>.5?normalize(vNo):normalize(cross(dFdx(vP),dFdy(vP)));vec2 pp=pianoP(vP,no);vec3 col=legnoAssi(pp,3.4,62.,uB,2.,24.,.55);`,
 pannelli:`vec3 no=vB>.5?normalize(vNo):normalize(cross(dFdx(vP),dFdy(vP)));vec2 pp=pianoP(vP,no);if(abs(no.y)<.6)pp=pp.yx;vec3 col=legnoAssi(pp,4.3,150.,uB,1.,30.,.35);`,
 mobile:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);vec2 g=pp/17.;vec3 c0=floor(vP/31.);float se=h1(c0.xz+c0.y);foto(4.,g+se*3.7,dFdx(g),dFdy(g));vec4 k=nz(pp/160.),k2=nf(pp/33.);vec3 col=uB*mix(vec3(1.),fotoC,.80)*(.86+.28*k.b)*(.92+.16*se);gUV=pp;gNt=fotoN.xy*.55;gH=0.;gR=clamp(.20+.28*fotoN.z+.18*k2.b*k.g,.2,.75);gM=0.;`,
 stoffa:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);vec2 g=pp/7.5;foto(10.,g,dFdx(g),dFdy(g));vec4 a=nz(pp/90.),b=nf(pp/21.);float l=dot(fotoC,vec3(.33));vec3 col=uB*(.62+.42*l)*(.82+.30*a.b)*(.90+.20*b.b);float fr=pow(1.-abs(dot(normalize(cameraPosition/${S.toExponential(8)}-vP),no)),3.);col+=uB*fr*.55;gUV=pp;gNt=fotoN.xy*.85;gH=b.b*.10;gR=.93;gM=0.;`,
 piastrelle:`vec3 no=vB>.5?normalize(vNo):normalize(cross(dFdx(vP),dFdy(vP)));vec2 pp=pianoP(vP,no)/4.3;vec2 f=fract(pp),id=floor(pp);float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*4.3;float fw=length(fwidth(pp))*4.3;float fu=1.-(1.-smoothstep(.06,.13+fw,d))*min(1.,.4/(fw+.2));vec4 a=nz(pp/9.),b=nf(pp/2.3);vec3 col=uB*(.90+.14*h1(id))*(.90+.16*a.b)*mix(.42,1.,fu);col*=1.-.20*smoothstep(.55,.9,a.b*.5+b.g*.5)*(1.-smoothstep(.1,.9,d));gUV=pp;gNt=vec2(0.);gH=smoothstep(0.,.30,d)*.16+a.b*.03;gR=mix(.85,.10+.14*b.b,fu);gM=0.;`,
 ottone:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);vec2 g=pp/13.;foto(15.,g,dFdx(g),dFdy(g));vec4 a=tri(vP,no,1./60.),b=tri(vP,no,1./14.);float pa=smoothstep(.56,.80,a.b*.6+b.b*.4);vec3 col=mix(uB*(.86+.22*fotoC.g),uB*vec3(.42,.30,.24),pa*.75);gUV=pp;gNt=fotoN.xy*.35;gH=0.;gR=clamp(.17+.24*fotoN.z+pa*.34+.10*b.g,.15,.9);gM=1.-pa*.40;`,
 /* damasco: disegno lucido su fondo opaco, piu' grande sui tappeti */
 damasco:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);bool pi=no.y>.6;vec2 g=pp/(pi?26.:19.);foto(pi?17.:16.,g,dFdx(g),dFdy(g));vec3 fc=fotoC,fn=fotoN;vec2 g2=pp/6.;foto(10.,g2,dFdx(g2),dFdy(g2));vec4 a=nz(pp/110.),b=nf(pp/24.);float l=clamp(dot(fc,vec3(.33)),.2,2.2),fr=pow(1.-abs(dot(normalize(cameraPosition/${S.toExponential(8)}-vP),no)),3.);vec3 col=uB*mix(1.,l,.85)*(.70+.35*a.b)*(.86+.24*b.b)*(.75+.3*fotoC.g);if(pi)col*=1.-.30*smoothstep(.5,.8,a.b*.6+b.g*.4);col+=uB*fr*.40;gUV=pp;gNt=fn.xy*.8+fotoN.xy*.35;gH=0.;gR=mix(.95,.62,smoothstep(.9,1.5,l));gM=0.;`,
 iuta:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);vec2 g=pp/9.;foto(12.,g,dFdx(g),dFdy(g));vec4 a=nz(pp/60.);vec3 col=uB*mix(vec3(1.),fotoC,.9)*(.74+.46*a.b);gUV=pp;gNt=fotoN.xy*1.1;gH=a.b*.2;gR=.92;gM=0.;`,
 smalto:`vec3 no=normalize(vNo);vec2 pp=pianoP(vP,no);vec4 a=nz(pp/70.),b=nf(pp/13.);vec3 col=uB*(.86+.16*a.b);col*=1.-.10*smoothstep(.62,.9,a.b*.5+b.b*.5);gUV=pp;gNt=vec2(0.);gH=b.b*.02;gR=.16+.14*b.b;gM=0.;`,
 lamiera:`vec3 no=vB>.5?normalize(vNo):normalize(cross(dFdx(vP),dFdy(vP)));vec2 pp=pianoP(vP,no);vec2 c=pp/vec2(58.,40.);vec2 f=fract(c),id=floor(c);vec2 q=min(f,1.-f)*vec2(58.,40.);float d=min(q.x,q.y);float fw=length(fwidth(pp));vec4 a=nz(pp/120.),b=nf(pp/30.),s=nz(vec2(pp.x/70.,pp.y/9.));float ch=(1.-smoothstep(.75,.95+fw*.6,length(q-3.6)))*clamp(1.5-fw*.9,0.,1.);float fu=1.-(1.-smoothstep(.1,.35+fw,d))*min(1.,1./(fw+.5));vec2 g=pp/27.;foto(5.,g,dFdx(g),dFdy(g));gUV=pp;gNt=fotoN.xy*.8;vec3 col=uB*(.82+.18*h1(id))*mix(vec3(1.),mix(vec3(dot(fotoC,vec3(.33))),fotoC,.45),.6)*(.80+.30*a.b)*mix(.25,1.,fu);col=mix(col,uB*1.5+.02,ch*.7);col=mix(col,vec3(.07,.035,.02)*(.6+b.g),smoothstep(.74,.98,a.b*.7+b.g*.4)*.22);gH=smoothstep(0.,.6,d)*.35+ch*.35;gR=clamp(.22+.55*fotoN.z+.16*b.g,.2,.85);gM=.80;`,
 legno:`vec2 pp=vS;vec4 m=nz(pp/210.);vec2 g=pp/26.;foto(2.,g,dFdx(g),dFdy(g));vec3 col=uB*fotoC*(.76+.48*m.b);gUV=pp;gNt=fotoN.xy;gH=0.;gR=clamp(.34+.40*fotoN.z,.3,.9);gM=0.;`,
 acciaio:`vec3 no=normalize(vNo);vec4 a=tri(vP,no,1./230.),b=tri(vP,no,1./72.);float v=a.b*.6+b.b*.4;float q=v*4.;v=mix(v,(floor(q)+smoothstep(.3,.7,fract(q)))/4.,.7);vec3 col=uB*(.62+.75*v)*mix(vec3(.86,.96,1.16),vec3(1.08,1.,.92),a.r);vec2 pp=pianoP(vP,no),g=pp/24.;foto(15.,g,dFdx(g),dFdy(g));col=uB*(.80+.30*a.b)*mix(vec3(1.),fotoC,.8);vec3 nn=fotoN;foto(6.,pp/38.,dFdx(pp/38.),dFdy(pp/38.));float ru=smoothstep(.52,.80,b.b*.6+a.r*.4);col=mix(col,vec3(.12,.062,.038)*fotoC,ru*.55);gUV=pp;gNt=mix(nn.xy*.6,fotoN.xy,ru);gH=v*.10;gR=clamp(.22+.40*nn.z+ru*.45,.2,1.);gM=.95-ru*.8;`,
 lamina:`vec2 L=vS;float e=min(L.x,vMis-L.x),t=abs(L.y-.5)*2.;vec4 a=nz(vP.zy/140.),b=nf(vP.zy/36.),c=nz(vec2(vP.z/90.,vP.y/13.));float ru=smoothstep(.68,.98,a.b*.7+b.g*.4);vec3 col=uB*(.70+.42*a.b+.16*(c.r-.5));col=mix(col,vec3(.075,.038,.021)*(.6+b.g),ru*.5);
  float bor=smoothstep(0.,2.6,e);col*=.35+.65*bor;col+=uB*.55*(1.-smoothstep(1.6,4.2,e))*bor;vec2 k=vec2(min(e-7.,20.),(t-.52)*17.);float fw=fwidth(L.x);float ch=1.-smoothstep(1.7,2.0+fw,length(k));float om=1.-smoothstep(1.9,3.4,length(k));col*=1.-.45*om*(1.-ch);col=mix(col,uB*1.25,ch);
  {vec2 pp=vP.zy,g=pp/26.;foto(15.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.7);gUV=pp;gNt=fotoN.xy*.7;}gH=bor*.8+ch*(1.0-length(k)*.3);gR=clamp(.20+.42*fotoN.z+ru*.4,.18,1.);gM=.95-ru*.7;`,
 corazza:`/* acciaio brunito con vortici a rilievo e bordo alto */
  vec3 no=normalize(vNo);vec2 L=vS;float bo=vMis-abs(L.y);vec4 a=tri(vP,no,1./230.),b=tri(vP,no,1./64.);float v=a.b*.6+b.b*.4;{float q=v*4.;v=mix(v,(floor(q)+smoothstep(.3,.7,fract(q)))/4.,.3);}float fw=length(fwidth(L));float leg=clamp(1.35-fw*.42,0.,1.);
  float P=54.;float ce=floor(L.x/P);vec2 q=vec2((fract(L.x/P)-.5)*P,L.y*(mod(ce,2.)<.5?1.:-1.)+3.);float r=length(q),an=atan(q.y,q.x)/6.2831853;float sp=fract(r/8.6-an);float li=smoothstep(.13,.27+fw*.08,abs(sp-.5));float dentro=step(16.,vMis)*(1.-smoothstep(21.,25.,r))*smoothstep(7.,13.,bo);
  float on=abs(L.y-(vMis-15.)*.80*sin(L.x/P*3.1415927+1.5708));float rig=1.-smoothstep(1.0,2.4+fw,on);rig*=smoothstep(7.,11.,bo)*(1.-dentro)*step(16.,vMis);
  float solco=max((1.-li)*dentro,rig)*leg;float cor=smoothstep(4.6,6.2+fw*.5,bo);float fes=(1.-smoothstep(.0,1.7+fw,abs(bo-6.6)))*leg;
  vec3 col=uB*(.50+.95*v)*mix(vec3(.92,.98,1.08),vec3(1.10,1.,.90),a.r);col=mix(col*1.55+.006,col,cor);col*=1.-.42*solco;col*=1.-.55*fes;col+=uB*.55*max(0.,smoothstep(.27,.36,abs(sp-.5))-smoothstep(.36,.46,abs(sp-.5)))*dentro*leg;
  float gra=nz(vec2(vP.z/210.,vP.y/19.)).r*.5+nz(vec2(vP.z/60.,vP.y/70.)+.3).g*.5;col*=.80+.42*gra;float ru=smoothstep(.70,.90,b.b*.6+a.r*.4);col=mix(col,vec3(.085,.050,.036),ru*.14);{vec2 pp=pianoP(vP,no),g=pp/30.;foto(15.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.75);gUV=pp;gNt=fotoN.xy*.8;}gH=v*.2-solco*1.3+(1.-cor)*1.2-fes*.8;gR=clamp(.24+.40*fotoN.z+ru*.3+solco*.25,.2,1.);gM=.92-ru*.6;`,
 osso:`vec3 no=normalize(vNo);vec4 a=tri(vP,no,1./170.),b=tri(vP,no,1./38.),c=tri(vP*vec3(1.,1.,.30),no,1./70.);float cr=smoothstep(.0,.10,a.a);vec3 col=mix(vec3(.50,.43,.29),vec3(.70,.65,.51),smoothstep(.25,.75,a.b));col*=.78+.34*c.r;col=mix(col,vec3(.24,.17,.095),smoothstep(.60,.92,1.-a.b*.55-b.b*.45)*.55);col*=mix(.42,1.,cr);col*=.90+.18*b.g;{vec2 pp=pianoP(vP,no).yx,g=pp/40.;foto(3.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.45);gUV=pp;gNt=fotoN.xy*.55;}gH=c.r*.25+b.b*.25+cr*.3;gR=.44+.24*b.g;gM=0.;`,
 costola:`vec3 no=normalize(vNo);vec4 a=tri(vP,no,1./170.),b=tri(vP,no,1./38.),c=nz(vec2(vS.x/120.,vS.y/26.));float sg=vS.x/46.;float id=floor(sg);float e=min(fract(sg),1.-fract(sg))*46.;float cr=smoothstep(.0,.10,a.a);vec3 col=mix(vec3(.50,.43,.29),vec3(.71,.66,.52),smoothstep(.2,.75,a.b+.25*(h1(vec2(id,3.))-.5)));col*=.80+.30*c.r;float gi=smoothstep(.4,5.5,e);col=mix(vec3(.052,.038,.026),col,gi);col*=mix(.5,1.,cr);{vec2 pp=vS.yx,g=pp/40.;foto(3.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.45);gUV=pp;gNt=fotoN.xy*.55;}gH=smoothstep(0.,7.,e)*3.0+c.r*.2+b.b*.2+cr*.3;gR=.46+.25*b.g;gM=0.;`,
 telo:`vec2 L=vS;float px=mod(L.x+18.*sin(L.y/150.),104.)-52.,py=mod(L.y,132.)-66.;float e=min(52.-abs(px),66.-abs(py));vec2 id=floor(vec2((L.x+18.*sin(L.y/150.))/104.,L.y/132.));vec4 a=nz(L/520.),b=nf(L/vec2(150.,64.)),f=nf(L/22.),w=nz(vec2(L.x/330.,L.y/120.)+.2);float fw=length(fwidth(L));
  vec3 col=uB*(.80+.30*h1(id))*(.68+.55*a.b)*(.88+.22*f.g);col=mix(col,col*vec3(1.25,1.18,1.05)+.012,smoothstep(.62,.9,b.b)*.6);float cu=smoothstep(.2,1.6+fw*.6,e);col*=.42+.58*cu;
  bool ver=52.-abs(px)<66.-abs(py);float lung=ver?L.y:L.x;float pu=smoothstep(.55,.35-fw*.2,abs(e-4.2)-.35)*step(.42,fract(lung/7.));pu*=clamp(1.3-fw,0.,1.);col=mix(col,vec3(.34,.31,.25),pu*.8);
  float tr=sin(L.x*1.9)*sin(L.y*1.9)*clamp(1.-fw*1.3,0.,1.);gH=smoothstep(0.,5.,e)*1.5+w.b*5.5+b.b*1.6+pu*.35;{vec2 g=L/13.;foto(12.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.8);gUV=L;gNt=fotoN.xy;}gR=.90-.10*b.b;gM=0.;`,
 vela:`vec4 a=nz(vMapUv*vec2(.9,1.4)),b=nf(vMapUv*vec2(7.,2.2)),f=nf(vMapUv*18.);float px=vMapUv.x*6.;float e=min(fract(px),1.-fract(px));float fw=fwidth(px);vec3 col=diffuseColor.rgb*(.62+.62*a.b)*(.80+.36*b.g)*(.9+.2*f.g);col*=.55+.45*smoothstep(.006,.03+fw,e);col*=mix(.72,1.,smoothstep(0.,.10,a.a));{vec2 L=vMapUv*vec2(260.,180.),g=L/12.;foto(11.,g,dFdx(g),dFdy(g));col*=mix(vec3(1.),fotoC,.8);gUV=L;gNt=fotoN.xy;}gH=b.b*2.+a.b*3.+smoothstep(0.,.05,e)*1.;gR=.92;gM=0.;`};
 let cieloEnv=null;const riflette=x=>{x.envMap=LEG?null:cieloEnv;x.envMapIntensity={corsi:.6,assi:.6,pannelli:.6,mobile:.5,ottone:1.0,acciaio:.9,corazza:1.05,lamina:.9,lamiera:.8,piastrelle:.8,osso:.4,costola:.4,scafo:.5,telo:.2,foto:.9,smalto:.8}[x.userData.tipo]||.15;};
 function veste(mat,tipo,base){if(mat.userData.tipo)return mat;mat.userData.tipo=tipo;const bs=base!==undefined?new THREE.Color(base):mat.color.clone();if(base===undefined||tipo!=='vela')mat.color.set(0xffffff);mat.roughness=1;mat.metalness=1;const lam=tipo==='lamina'||tipo==='corazza';
  mat.onBeforeCompile=s=>{s.uniforms.uN={value:dati};s.uniforms.uTA=TRAME.uTA;s.uniforms.uTN=TRAME.uTN;s.uniforms.uTv=TEMPO;s.uniforms.uZ={value:zone};s.uniforms.uB={value:bs};
   s.vertexShader='attribute vec2 aS;attribute float aB;varying float vB;varying vec3 vOn;varying vec2 vS;varying vec3 vP,vNo;'+(lam?'attribute float aM;varying float vMis;':'')+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvNo=normalize(mat3(modelMatrix)*normal);vB=aB;vOn=normal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz/'+S.toExponential(8)+';'+(tipo==='corsi'?'vS=uv;':tipo==='legno'?'vS=vec2(position.y/'+S.toExponential(8)+',atan(position.x,position.z)*9.);':'vS=aS;')+(lam?'vMis=aM;':''));
   if(tipo==='vela')/* la tela si gonfia e sbatte, di più verso l'orlo libero */s.vertexShader='uniform float uTv;\n'+s.vertexShader.replace('#include <project_vertex>',`{float e=(1.-uv.y);float a=sin(3.1416*uv.x);float f=uTv*1.9+position.z*2.2+position.y*1.7;transformed+=normal*${(S).toExponential(6)}*(a*e*(13.*sin(f+uv.y*3.6)+5.*sin(f*2.3+uv.x*7.+uv.y*6.))+e*e*e*3.5*sin(f*5.1+uv.x*19.));}\n#include <project_vertex>`);
   s.fragmentShader='uniform vec3 uB;varying float vB;varying vec3 vOn;'+(lam?'varying float vMis;':'')+comune+s.fragmentShader
    .replace('#include <map_fragment>','#include <map_fragment>\ngH=0.;gR=.8;gM=0.;gUV=vS;gNt=vec2(0.);{'+corpi[tipo]+'float sm=vB>.5?1.-smoothstep(.80,.985,max(abs(vOn.x),max(abs(vOn.y),abs(vOn.z)))/length(vOn)):0.;'+(tipo==='ottone'?'gR=mix(gR,.24,sm*.5);col*=1.+sm*.25;':'col=mix(col,col*1.35+uB*.05,sm*(.15+.55*nf(vP.zx/60.+vP.y/90.).b));')+'diffuseColor.rgb=col;}')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(vViewPosition)*-1.,sy=dFdy(vViewPosition)*-1.;vec2 dh=vec2(dFdx(gH),dFdy(gH))*${(S*1.0).toExponential(8)};dh*=clamp(1.12-length(fwidth(vP))*4.2,0.,1.);dh*=smoothstep(.06,.42,abs(dot(normal,normalize(vViewPosition))));vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec3 gg=sign(dt)*(dh.x*r1+dh.y*r2);vec3 nn=abs(dt)*normal-gg;if(dot(nn,nn)>0.)normal=normalize(nn);
 /* rilievo della fotografia, appoggiato alle coordinate della superficie */
 vec2 s0=dFdx(gUV),s1=dFdy(gUV);vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition);vec3 p1=cross(e1,normal),p0=cross(normal,e0);vec3 Tt=p1*s0.x+p0*s1.x,Bb=p1*s0.y+p0*s1.y;float dq=max(dot(Tt,Tt),dot(Bb,Bb));float iv=dq==0.?0.:inversesqrt(dq);vec3 nt=normalize(vec3(gNt,1.));normal=normalize(Tt*iv*nt.x+Bb*iv*nt.y+normal*nt.z);}`);};
  mat.customProgramCacheKey=()=>'careless-'+tipo;if(cieloEnv)riflette(mat);return mat;}
 /* riflesso del cielo per metalli e superfici lisce */
 function riflessi(ren,scena,pronti){if(pronti){cieloEnv=pronti;scena.traverse(m=>{if(m.isMesh)for(const x of[m.material,m.userData.intero])if(x&&x.userData.tipo)riflette(x);});return pronti;}const c=new THREE.Scene(),g=new THREE.SphereGeometry(5,32,24),n=g.attributes.position.count,C=new Float32Array(n*3),a=new THREE.Color(0xd9e6f0),o=new THREE.Color(0xfff4e0),b=new THREE.Color(0x4a443d),k=new THREE.Color();for(let i=0;i<n;i++){const y=g.attributes.position.getY(i)/5;y>0?k.copy(o).lerp(a,Math.min(1,y*2.2)):k.copy(o).lerp(b,Math.min(1,-y*5));C.set([k.r,k.g,k.b],i*3);}g.setAttribute('color',new THREE.BufferAttribute(C,3));c.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const sole=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8,6.4)}));sole.position.set(2,3.2,1.8);c.add(sole);const p=new THREE.PMREMGenerator(ren),t=p.fromScene(c,.02).texture;p.dispose();cieloEnv=t;scena.traverse(m=>{if(m.isMesh)for(const x of[m.material,m.userData.intero])if(x&&x.userData.tipo)riflette(x);});return t;}
 return {veste,riflessi};}
