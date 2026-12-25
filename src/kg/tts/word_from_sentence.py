"""単語だけを読ませると聞き取りにくい語を、文の中で言わせて間（ま）で切り出す（2026-12-25）。
なぜ：この声は短い1語だけだと、前や後ろに余計な音が付きやすい（例：буюм、ислам）。文の中なら自然に言える。
使い方: python3 word_from_sentence.py 分担番号(0-3) 出力先 済みの一覧.tsv 録音のlog.tsv [log.tsv ...]
  聞き取りの誤り（音声認識で測る）が 2割以上の語だけを対象にし、前より良くなったときだけ保存する。"""
import sys,os,glob
ARG=sys.argv[1:];sys.argv=['gen','','','woman','1.0','']
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'gen_audio_matcha.py'),encoding='utf-8').read()
src=src[:src.index('for kind in sys.argv[5]')].replace('L=json.load(open(sys.argv[1])); cache=sys.argv[2]',"L={}; cache=ARG[1]");exec(src)
b={}
for f in ARG[3:]:
    for l in open(f):
        k,h,c,t=l.rstrip('\n').split('\t')
        if k=='w':b[t]=min(float(c),b.get(t,9))
done={l.rstrip('\n').split('\t')[3] for l in open(ARG[2])}
W=sorted([t for t,c in b.items() if c>=.2 and t not in done and ' ' not in t]);I=int(ARG[0]);W=W[I::4]
def last(a):
    a=a.astype(np.float32);n=220;e=np.array([np.sqrt((a[i:i+n]**2).mean()) for i in range(0,len(a)-n,n)]);q=e<0.03*e.max()
    # 語の前の、いちばん長い静かな所
    voiced=np.where(~q)[0]
    if not len(voiced):return None
    s0,e0=voiced[0],voiced[-1];g=(0,0);i=s0
    while i<e0:
        if q[i]:
            j=i
            while q[j]:j+=1
            if j-i>=g[1]-g[0]:g=(i,j)
            i=j
        else:i+=1
    if g[1]-g[0]<4:return None
    return a[max(0,(g[1]-2)*n):(e0+6)*n]
for t in W:
    best=(b[t],None)
    for k in range(6):
        c=['Бул сөз: %s.','Мына, %s.','%s, %s.'][k%3];s=c.replace('%s',t)
        x=last(tts.synthesize(s,voice,Settings(temperature=.5,rate=rate)).audio)
        if x is None or len(x)<0.25*22050:continue
        v=score(np.concatenate([np.zeros(2600,np.float32),x,np.zeros(2600,np.float32)]),t)
        if v<best[0]:best=(v,x)
        if v<=0.1:break
    print(t,b[t],'→',best[0],flush=True)
    if best[1] is not None:
        h=hashlib.md5(('carrier'+t).encode()).hexdigest()[:16];p=np.zeros(int(22050*.12),np.float32)
        sf.write(f'{cache}/{h}.wav',np.concatenate([p,best[1],p]),22050);log.write(f"w\t{h}\t{best[0]:.3f}\t{t}\n");log.flush()
