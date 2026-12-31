# joins page, code and assets into one file: pack.py bundle.js out.html [shell.html]
import json,sys,os,base64,glob
d=os.path.dirname(os.path.abspath(__file__))+'/'
used=None
t={os.path.basename(f)[:-5]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(d+'tx/*.webp'))}
g=json.load(open(d+'geo.json'));js=open(sys.argv[1]).read().replace('</script','<\\/script')
drop=set(open(d+'unused.txt').read().split()) if os.path.exists(d+'unused.txt') else set()
t={k:v for k,v in t.items() if k not in drop}
a=json.dumps({'t':t,'g':g,'rat':json.load(open(d+'rat.json')),'b':base64.b64encode(open(d+'geo.bin.gz','rb').read()).decode()},separators=(',',':'))
sh=open(sys.argv[3]).read() if len(sys.argv)>3 else '<!DOCTYPE html><meta charset=utf-8><style>body{margin:0;background:#000;overflow:hidden}canvas{width:100vw;height:100vh;display:block}</style><body><!--A--><!--J-->'
open(sys.argv[2],'w').write(sh.replace('<!--A-->','<script id="assets" type="application/json">'+a+'</script>').replace('<!--J-->','<script>'+js+'</script>'))
print(os.path.getsize(sys.argv[2]))
