/* Tiene fluido il gioco: guarda quanto dura ogni fotogramma e sceglie da solo la definizione interna, un gradino alla volta.
   Se scendere non serve (computer lento per altri motivi, o telefono in risparmio energetico) torna com'era. */
export function fluido(ren,gradini,applica){
 const gl=ren.getContext();let e=null;try{e=gl.getExtension('EXT_disjoint_timer_query_webgl2');}catch(x){}
 const coda=[];let att=null,n=0,G=[],M=[],t=0,g=0,svelti=0,prova=null,inutili=0,fermo=0,blocco=120,salita=-1e9,buio=1200,lunghi=0;/* gradini piu' alti gia' provati senza successo: si ritentano di rado */const tetti=gradini.map(()=>0),pene=gradini.map(()=>1);
 const med=l=>{if(!l.length)return null;const s=l.slice().sort((a,b)=>a-b);return s[s.length>>1];},costo=i=>gradini[i].c,vai=(i)=>{i=Math.max(0,Math.min(gradini.length-1,i));if(i===g)return false;g=i;applica(gradini[g]);buio=250;M=[];G=[];t=0;return true;};
 return{get grado(){return g;},get stato(){return{g,med:med(M),gpu:med(G),inutili,fermo,tetti};},gradini,
  /* dopo una pausa, un caricamento o un cambio di stanza i primi istanti non contano */
  riparti(ms=900){buio=Math.max(buio,ms);M=[];G=[];t=0;prova=null;},
    inizia(){if(!e||att||coda.length>5||(n++&3))return;att=gl.createQuery();gl.beginQuery(e.TIME_ELAPSED_EXT,att);},
  finisci(){if(!att)return;gl.endQuery(e.TIME_ELAPSED_EXT);coda.push(att);att=null;},
  quadro(ms){if(e&&coda.length&&gl.getQueryParameter(coda[0],gl.QUERY_RESULT_AVAILABLE)){const q=coda.shift(),v=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(!gl.getParameter(e.GPU_DISJOINT_EXT)&&v>0&&v<500)G.push(v);}
   if(ms>400){if(++lunghi<4)return;ms=400;}else lunghi=0;if(buio>0){buio-=ms;return;}M.push(ms);t+=ms;if(t<480||M.length<12)return;
   const m=med(M),so=M.slice().sort((a,b)=>a-b),q=so[Math.floor(so.length*.78)],p=G.length>1?med(G):null,ora=performance.now();M=[];G=[];t=0;/* q: un fotogramma su cinque in ritardo si vede come scatti */
   if(prova){/* e' servito a qualcosa? */if(m>prova.m*.94&&m>20.5){if(++inutili>=2){vai(prova.da);fermo=ora+blocco*1000;blocco=Math.min(1200,blocco*3);inutili=0;prova=null;return;}}else{inutili=0;prova=null;}}
   const lento=m>20.5||q>20.5||p!==null&&p>15.5&&m>17.6,veloce=q<17.6&&(p===null||p<11);
   if(lento){svelti=0;if(ora-salita<6000){tetti[g]=ora+45e3*pene[g];pene[g]=Math.min(16,pene[g]*3);salita=-1e9;vai(g+1);return;}if(ora<fermo||g===gradini.length-1)return;const usa=p!==null&&p>10?Math.max(p,m*.75):Math.max(m*.9,m>20.5?0:16.5),vuole=costo(g)*15/Math.max(15.5,usa);let i=g+1;while(i<gradini.length-1&&i<g+3&&costo(i)>vuole)i++;const da=prova?prova.da:g;prova={m:prova?prova.m:m,da};vai(i);}
   else if(veloce&&g>0&&ora>tetti[g-1]){if(++svelti>=8){svelti=0;salita=ora;vai(g-1);}}else svelti=0;}};}
/* c = quanto lavoro resta, rispetto al primo gradino */
const c=(k,x=1)=>.14+.86*k*k*x;
export const GRADINI={alta:[{k:1,ms:4,oc:1},{k:.89,ms:4,oc:1},{k:.79,ms:4,oc:1},{k:.74,ms:2,oc:1},{k:.66,ms:2,oc:1},{k:.60,ms:2,oc:0},{k:.52,ms:2,oc:0}].map(g=>({...g,c:c(g.k,(g.ms===4?1:.92)*(g.oc?1:.94))})),
 media:[1,.89,.79,.70,.62,.55,.48].map(k=>({k,ms:2,oc:0,c:c(k)})),leggera:[1,.88,.77,.68,.60,.52].map(k=>({k,ms:0,oc:0,c:c(k)}))};
