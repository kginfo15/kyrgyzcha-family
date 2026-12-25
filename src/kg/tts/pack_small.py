"""録音を小さなファイル（約210KBずつ）に分けて audio/k/ に書き出す（2026-12-25）。
なぜ：1語を鳴らすのに 8MB のファイルを丸ごと読むことがあり、問題が出てから数秒〜数十秒、無音になっていた。
使い方: python3 -I pack_small.py 順番.json 出力先 --old 古いindex.json 古いmp3のフォルダ --wav wavのキャッシュ [--wav ...]
  そのあと align.py で単語の切れ目を調べ、--cuts al0.json … を足してもう一度実行する（穴埋めの読み上げに使う）。
  順番.json … 文の一覧（前から順にまとめる。近くで使う言葉が同じファイルに入るように、単語帳→作文→文法書の順）
  古い録音はバイトのまま切り出す（音質は変わらない）。wav のほうがあれば wav を優先。"""
import sys,os,json,re,hashlib,subprocess,argparse
ap=argparse.ArgumentParser();ap.add_argument('order');ap.add_argument('out');ap.add_argument('--old',nargs=2);ap.add_argument('--wav',action='append',default=[])
ap.add_argument('--cuts',nargs='*',default=[]);A=ap.parse_args();LIM=215_000
def norm(t):  # phase61.js の p61Norm と同じ
    s=re.sub(r'[^\w\s\-]',' ',t.lower().replace('\u0301',''));return re.sub(r'\s+',' ',s).strip()
old=json.load(open(A.old[0])) if A.old else {};oldb={}
def oldclip(k):
    r=old.get(k)
    if not r:return None
    f=os.path.join(A.old[1],f'ky-{r[0]}.mp3')
    if r[0] not in oldb:oldb[r[0]]=open(f,'rb').read() if os.path.exists(f) else None
    b=oldb[r[0]];return b[r[1]:r[1]+r[2]] if b else None
wav={}
for d in A.wav:
    for ln in open(os.path.join(d,'log.tsv'),encoding='utf-8'):
        kind,h,cer,t=ln.rstrip('\n').split('\t');wav[norm(t)]=os.path.join(d,h+'.wav')
def wavclip(k):
    f=wav.get(k)
    if not f:return None
    m=f[:-4]+'.mp3'
    if not os.path.exists(m):subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-ac','1','-ar','22050','-b:a','48k',m],check=True)
    return open(m,'rb').read()
os.makedirs(A.out,exist_ok=True);idx={};buf=bytearray();n=0;miss=[]
def flush():
    global n,buf
    if buf:open(os.path.join(A.out,f'{n}.mp3'),'wb').write(bytes(buf));n+=1;buf=bytearray()
for t in json.load(open(A.order)):
    k=norm(t)
    if not k or k in idx:continue
    b=wavclip(k) or oldclip(k)
    if not b:miss.append(t);continue
    if len(buf)+len(b)>LIM:flush()
    idx[k]=[n,len(buf),len(b)];buf+=b
flush()
for f in A.cuts:   # align.py の結果（単語の切れ目）を付ける
    for k,c in json.load(open(f)).items():
        if k in idx and len(c)==len(k.split(' '))-1:idx[k].append(c)
json.dump(idx,open(os.path.join(A.out,'index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print('files',n,'entries',len(idx),'missing',len(miss),miss[:20],'lost-from-old',len([k for k in old if k not in idx]))
