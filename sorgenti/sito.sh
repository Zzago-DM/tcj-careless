#!/bin/bash
# monta il sito in file separati nella cartella del repository. uso: bash sito.sh /home/claude/tcj-careless
cd "$(dirname "$0")"; python3 - "$1" <<'P'
import re,subprocess,os,sys,json,gzip,shutil,hashlib
from PIL import Image
D=sys.argv[1];s=open('index.html').read();m=re.search(r'<script type="module">(.*?)</script>',s,re.S);j=m.group(1)
imp=re.search(r'/\*AVVIO\*/(.*?)/\*FINE\*/',j,re.S).group(1);j=re.sub(r'/\*AVVIO\*/.*?/\*FINE\*/','',j,flags=re.S)
open('sito.js','w').write(imp+"\n(async()=>{"+j+"})();")
T=os.environ.get('TRE','/tmp/pk/node_modules')
subprocess.run(f"NODE_PATH={T} {T}/.bin/esbuild sito.js --bundle --minify --format=iife --alias:three={T}/three/build/three.module.js --alias:@dimforge/rapier3d-compat={T}/@dimforge/rapier3d-compat/rapier.es.js --alias:three/addons={T}/three/examples/jsm --outfile=/tmp/gioco.js --log-level=warning",shell=True,check=True)
b=open('/tmp/gioco.js').read()
def metti(rel,dati):
    p=os.path.join(D,rel);os.makedirs(os.path.dirname(p) or '.',exist_ok=True)
    if not os.path.exists(p) or open(p,'rb').read()!=dati:open(p,'wb').write(dati)
leggi=lambda f:open(f,'rb').read()
for k in('asonnes','panlan','athena','quarto'):
    for u in('','_m','_s'):metti(f'personaggi/{k}{u}.glb',gzip.compress(leggi(f'pers/{k}{u}.glb'),9,mtime=0))
    metti(f'pers/{k}_o.bin',leggi(f'pers/{k}_o.bin'));metti(f'personaggi/{k}.webp',leggi(f'../personaggi/{k}.webp') if os.path.exists(f'../personaggi/{k}.webp') else leggi(os.path.join(D,f'personaggi/{k}.webp')))
for d in('modelli','trame','suoni'):
    for f in sorted(os.listdir(d)):
        metti(f'{d}/{f}',leggi(f'{d}/{f}'))
        if d!='suoni' and f.endswith('.webp'):   # copie piccole per la qualita' bassa
            q=f'{D}/{d}/p/{f}';os.makedirs(os.path.dirname(q),exist_ok=True)
            if not os.path.exists(q) or os.path.getmtime(q)<os.path.getmtime(f'{d}/{f}'):Image.open(f'{d}/{f}').resize((256,256) if d=='trame' else (128,128),Image.LANCZOS).save(q,quality=82,method=4)
for f in('schema.webp','cielo_giorno.webp','cielo_alba.webp','cielo_tramonto.webp','cielo_notte.webp','luce.webp','luced0.webp','luced1.webp'):metti(f,leggi(f))
VE={}
for r,_,fs in os.walk(D):
    q=os.path.relpath(r,D)
    if q.split(os.sep)[0] not in('.','modelli','trame','suoni','pers','personaggi'):continue
    for f in sorted(fs):
        if f.endswith(('.webp','.bin','.mp3','.json','.glb')):VE[(f if q=='.' else q.replace(os.sep,'/')+'/'+f)]=hashlib.sha1(leggi(os.path.join(r,f))).hexdigest()[:6]
VE=dict(sorted(VE.items()))
v=hashlib.sha1(b.encode()).hexdigest()[:8]   # numero di versione: dopo un aggiornamento il browser non usa il codice vecchio
metti('gioco.js',b.encode());h=re.sub(r'<script type="importmap">.*?</script>\n','',s[:m.start()])+'<script>window.VERSIONI='+json.dumps(VE,separators=(',',':'))+'</script>'+f'<script src="gioco.js?v={v}"></script>'+s[m.end():]
metti('index.html',h.encode());metti('.nojekyll',b'')
print('versione',v)
P
