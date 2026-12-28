# Puts a short fingerprint on shared files so browsers fetch a new one when it changes.
import re,glob,hashlib,sys
W=sys.argv[1]; v={f:hashlib.sha1(open(f'{W}/{f}','rb').read()).hexdigest()[:8] for f in ['style.css','theme.css','site.js','contact.js','calculator.js']}
n=0
for p in glob.glob(W+'/**/index.html',recursive=True):
    if '/demos/' in p: continue
    s=open(p).read(); t=re.sub(r'(?<=")/(style\.css|theme\.css|site\.js|contact\.js|calculator\.js)(\?v=\w+)?(?=")',lambda m:f'/{m[1]}?v={v[m[1]]}',s)
    if t!=s: open(p,'w').write(t); n+=1
print(n,'pages',v)
