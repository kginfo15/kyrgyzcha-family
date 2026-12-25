"""今の audio/k/ に、新しい録音だけを後ろに足す（2026-12-25）。すでにあるファイルは変えない。
なぜ：全部を詰め直すと 200 以上のファイルが変わり、公開のたびに全部送り直しになるため。
使い方: python3 -I pack_append.py 順番.json kyrgyz/audio/k --wav キャッシュ [--wav ...]
  順番.json … 新しい文の一覧（近くで使う言葉が同じファイルに入る順）。終わったら align.py（切れ目のない文だけを調べる）と --cuts で単語の切れ目を足す。"""
import sys,os,json,re,subprocess,argparse
ap=argparse.ArgumentParser();ap.add_argument('order');ap.add_argument('out');ap.add_argument('--wav',action='append',default=[]);ap.add_argument('--cuts',nargs='*',default=[])
A=ap.parse_args();LIM=215_000;IX=os.path.join(A.out,'index.json');idx=json.load(open(IX,encoding='utf-8'))
def norm(t):  # phase61.js の p61Norm と同じ
    s=re.sub(r'[^\w\s\-]',' ',t.lower().replace('\u0301',''));return re.sub(r'\s+',' ',s).strip()
wav={};best={}
for d in A.wav:
    for ln in open(os.path.join(d,'log.tsv'),encoding='utf-8'):
        kind,h,cer,t=ln.rstrip('\n').split('\t')
        if float(cer)<best.get(norm(t),9):best[norm(t)]=float(cer);wav[norm(t)]=os.path.join(d,h+'.wav')   # 作り直した語は、聞き取りやすいほうを使う
n=max(v[0] for v in idx.values())+1;first=n;buf=bytearray();add=0;miss=[]
def flush():
    global n,buf
    if buf:
        with open(os.path.join(A.out,f'{n}.mp3'),'xb') as f:f.write(bytes(buf))
        n+=1;buf=bytearray()
for t in json.load(open(A.order,encoding='utf-8')):
    k=norm(t)
    if not k or k in idx:continue
    f=wav.get(k)
    if not f:miss.append(t);continue
    m=f[:-4]+'.mp3'
    if not os.path.exists(m):subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-ac','1','-ar','22050','-b:a','48k',m],check=True)
    b=open(m,'rb').read()
    if len(buf)+len(b)>LIM:flush()
    idx[k]=[n,len(buf),len(b)];buf+=b;add+=1
flush()
for f in A.cuts:
    for k,c in json.load(open(f,encoding='utf-8')).items():
        if k in idx and len(idx[k])==3 and len(c)==len(k.split(' '))-1:idx[k].append(c)
json.dump(idx,open(IX,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('files',first,'..',n-1,'added',add,'missing',len(miss),miss[:20])
