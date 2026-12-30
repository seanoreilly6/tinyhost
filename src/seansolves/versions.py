# Puts a short fingerprint on shared files so browsers fetch a new one when it changes.
# Run it after changing one: python3 src/seansolves/versions.py
import re,glob,hashlib,os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sites/seansolves.com'); v={f:hashlib.sha1(open(f'{W}/{f}','rb').read()).hexdigest()[:8] for f in ['style.css','theme.css','site.js','home.js','home.css','shows.js','shows.css','contact.js','calculator.js','season.js','edit/edit.js','edit/edit.css']}
n=0
for p in glob.glob(W+'/**/index.html',recursive=True):
    if '/demos/' in p: continue
    s=open(p).read(); t=re.sub(r'(?<=")/(style\.css|theme\.css|site\.js|home\.js|home\.css|shows\.js|shows\.css|contact\.js|calculator\.js|season\.js)(\?v=\w+)?(?=")',lambda m:f'/{m[1]}?v={v[m[1]]}',s)
    if t!=s: open(p,'w').write(t); n+=1
p=W+'/edit/index.html'; s=open(p).read(); t=re.sub(r'"(edit\.(?:js|css))(\?v=\w+)?"',lambda m:f'"{m[1]}?v={v["edit/"+m[1]]}"',s); open(p,'w').write(t)
print(n,'pages',v)
