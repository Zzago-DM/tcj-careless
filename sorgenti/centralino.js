/* Il centralino della nave condivisa (Cloudflare). Mette in contatto chi e' a bordo: riceve la posa di ognuno e la passa agli altri.
   Non conserva niente. La parola d'ordine del gruppo sta nel segreto PAROLA di Cloudflare, mai in questi file. */
import {DurableObject} from 'cloudflare:workers';
const CHI=['asonnes','panlan','athena','quarto'],MAX_POSA=1200,MAX_AL_SECONDO=30,ERRORI=8,BLOCCO=10*60e3,FERMO=90e3;
const casa=(o,h)=>{if(!o)return false;try{const u=new URL(o);return u.host===h||u.hostname==='zzago-dm.github.io'||/^(localhost|127\.0\.0\.1)$/.test(u.hostname);}catch(e){return false;}};
export default{async fetch(q,env){const u=new URL(q.url);if(u.pathname!=='/nave')return env.ASSETS.fetch(q);
 if(q.headers.get('Upgrade')!=='websocket')return Response.json({centralino:1,aperto:!!env.PAROLA},{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(!casa(q.headers.get('Origin'),u.host))return new Response('no',{status:403});
 return env.NAVE.get(env.NAVE.idFromName('careless')).fetch(q);}};
const impronta=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
export class Nave extends DurableObject{
 constructor(c,env){super(c,env);this.errori=new Map();this.conta=new WeakMap();this.visti=new WeakMap();c.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','o'));}
 di(w){return w.deserializeAttachment()||{};}
 tutti(){return this.ctx.getWebSockets().filter(w=>w.readyState===1);}
 dentro(){return this.tutti().filter(w=>this.di(w).ok);}
 manda(w,o){try{w.send(typeof o==='string'?o:JSON.stringify(o));}catch(e){}}
 ultimo(w){const a=this.ctx.getWebSocketAutoResponseTimestamp(w);return Math.max(this.di(w).nato||0,a?a.getTime():0,this.visti.get(w)||0);}
 elenco(senza){const chi=this.dentro().filter(w=>w!==senza).map(w=>this.di(w).chi).filter(Boolean),t=JSON.stringify({t:'bordo',chi});for(const w of this.dentro())if(w!==senza)this.manda(w,t);}
 fuori(w,codice,perche){const a=this.di(w);w.serializeAttachment({...a,ok:false,chi:null});try{w.close(codice,perche);}catch(e){}}
 async fetch(q){const ora=Date.now();for(const w of this.tutti()){const a=this.di(w);if(!a.ok&&ora-a.nato>10e3)this.fuori(w,4000,'tempo');}
  if(this.tutti().length>=16)return new Response('pieno',{status:503});
  const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({nato:ora,ip:q.headers.get('CF-Connecting-IP')||'?',ok:false,chi:null});return new Response(null,{status:101,webSocket:a});}
 async webSocketMessage(w,m){const a=this.di(w),ora=Date.now();
  if(typeof m!=='string'){/* una posa: si passa agli altri con davanti il numero di chi l'ha mandata */if(!a.ok||!a.chi||m.byteLength>MAX_POSA)return;let c=this.conta.get(w);if(!c||ora-c.t>1000)this.conta.set(w,c={t:ora,n:0});if(++c.n>MAX_AL_SECONDO)return;this.visti.set(w,ora);
   const r=new Uint8Array(m.byteLength+1);r[0]=CHI.indexOf(a.chi);r.set(new Uint8Array(m),1);for(const x of this.dentro())if(x!==w)try{x.send(r);}catch(e){}return;}
  if(m.length>400)return this.fuori(w,4000,'lungo');let o;try{o=JSON.parse(m);}catch(e){return this.fuori(w,4000,'forma');}if(!o||typeof o!=='object')return;
  if(!a.ok){if(o.t!=='entra')return this.fuori(w,4000,'ordine');if(!this.env.PAROLA){this.manda(w,{t:'no',perche:'chiuso'});return this.fuori(w,4003,'chiuso');}
   const e=this.errori.get(a.ip);if(e&&e.n>=ERRORI&&ora-e.t<BLOCCO){this.manda(w,{t:'no',perche:'troppi'});return this.fuori(w,4003,'troppi');}if(e&&ora-e.t>=BLOCCO)this.errori.delete(a.ip);
   const[x,y]=await Promise.all([impronta(String(o.parola||'').trim().toLowerCase()),impronta(this.env.PAROLA.trim().toLowerCase())]);let d=0;for(let i=0;i<32;i++)d|=x[i]^y[i];
   if(d){const n=(this.errori.get(a.ip)||{n:0}).n+1;if(this.errori.size>500)this.errori.clear();this.errori.set(a.ip,{n,t:ora});this.manda(w,{t:'no',perche:'parola'});return this.fuori(w,4003,'parola');}
   this.errori.delete(a.ip);const chiave=String(o.chiave||'').slice(0,40);/* chi si ricollega prende il posto della sua vecchia linea */for(const v of this.dentro())if(v!==w&&chiave&&this.di(v).chiave===chiave)this.fuori(v,4001,'ricollegato');
   w.serializeAttachment({...a,ok:true,chiave});this.manda(w,{t:'dentro'});this.elenco();return;}
  if(o.t==='chi'){const k=CHI.includes(o.chi)?o.chi:null;if(k)for(const v of this.dentro())if(v!==w&&this.di(v).chi===k){if(ora-this.ultimo(v)<FERMO){this.manda(w,{t:'preso',chi:k,si:false});return;}this.fuori(v,4001,'fermo');}
   w.serializeAttachment({...a,chi:k});this.manda(w,{t:'preso',chi:k,si:true});this.elenco();}}
 async webSocketClose(w,codice){const c=this.di(w).ok;try{w.close(codice===1005||codice===1006?1000:codice);}catch(e){}if(c)this.elenco(w);else this.elenco();}
 async webSocketError(w){this.elenco(w);}
}
