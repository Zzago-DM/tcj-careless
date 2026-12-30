/* Il controller: legge levette e tasti dal browser. I tasti sono per posizione (basso, destra, sinistra, alto), così valgono per PlayStation, Xbox e Nintendo. */
const NOMI=['basso','destra','sinistra','alto','L1','R1','L2','R2','select','start','L3','R3','su','giu','sin','des'];
const SEGNI={ps:{basso:'✕',destra:'○',sinistra:'□',alto:'△',select:'Share',R3:'R3',L3:'L3',start:'Options'},xbox:{basso:'A',destra:'B',sinistra:'X',alto:'Y',select:'View',R3:'RS',L3:'LS',start:'Menu'},nintendo:{basso:'B',destra:'A',sinistra:'Y',alto:'X',select:'−',R3:'R3',L3:'L3',start:'+'}};
const leva=(x=0,y=0,d=.16)=>{const l=Math.hypot(x,y);if(l<d)return{x:0,y:0,l:0};const k=Math.min(1,(l-d)/(.95-d));return{x:x/l*k,y:y/l*k,l:k};};
/* alcuni browser non riordinano i tasti: si rimettono a posto quelli PlayStation, con la croce letta come asse */
const croce=v=>{const r={};if(v===undefined||v>1.05||v<-1.05)return r;const k=Math.round((v+1)*3.5);if(k===7||k<=1)r.su=1;if(k>=1&&k<=3)r.des=1;if(k>=3&&k<=5)r.giu=1;if(k>=5&&k<=7)r.sin=1;return r;};
function leggiPad(p){const std=p.mapping==='standard',so=/sony|054c|dualsense|dualshock|wireless controller/i.test(p.id),pr=i=>{const b=p.buttons[i];return!!b&&(b.pressed||b.value>.5);},ora={};
 if(std||!so){NOMI.forEach((n,i)=>{if(pr(i))ora[n]=true;});return{ora,ax:[p.axes[0],p.axes[1],p.axes[2],p.axes[3]]};}
 [1,2,0,3,4,5,6,7,8,9,10,11].forEach((b,i)=>{if(pr(b))ora[NOMI[i]]=true;});if(p.axes.length>9)Object.keys(croce(p.axes[9])).forEach(n=>ora[n]=true);return{ora,ax:[p.axes[0],p.axes[1],p.axes[2],p.axes.length>5?p.axes[5]:p.axes[3]]};}
export function controller(premuto,arrivato){let giu={},ultimo=null,frec=null;const C={attivo:false,stato:'nessuno',nome:'',segni:SEGNI.xbox,a:leva(),b:leva(),tiene:n=>!!giu[n],premuti:()=>Object.keys(giu).map(n=>C.segni[n]||{su:'freccia su',giu:'freccia giù',sin:'freccia sinistra',des:'freccia destra'}[n]||n).join(', '),
 leggi(){let L=[];try{L=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>3):[];}catch(e){C.stato='bloccato';return;}
  if(!L.length){C.attivo=false;C.stato=navigator.getGamepads?'nessuno':'assente';C.a=leva();C.b=leva();giu={};ultimo=null;return;}
  const vivo=p=>p.buttons.some(b=>b.pressed)||p.axes.slice(0,4).some(a=>Math.abs(a)>.35);let p=L.find(q=>q.index===ultimo);const v=L.find(vivo);if(!p||(v&&!vivo(p)))p=v||p||L[0];
  if(ultimo!==p.index||!C.attivo){ultimo=p.index;const id=p.id.toLowerCase();C.segni=/sony|054c|dualsense|dualshock|playstation|wireless controller/.test(id)?SEGNI.ps:/nintendo|057e|joy-con|pro controller/.test(id)?SEGNI.nintendo:SEGNI.xbox;C.attivo=true;arrivato(C.segni);}
  const{ora,ax}=leggiPad(p);C.stato='visto';C.nome=p.id;C.a=leva(ax[0],ax[1]);C.b=leva(ax[2],ax[3]);
  const f=C.a.l>.7?(Math.abs(C.a.x)>Math.abs(C.a.y)?(C.a.x>0?'des':'sin'):(C.a.y>0?'giu':'su')):null,nuovi=Object.keys(ora).filter(n=>!giu[n]);giu=ora;for(const n of nuovi)premuto(n,false);if(f&&f!==frec)premuto(f,true);frec=f;}};return C;}
