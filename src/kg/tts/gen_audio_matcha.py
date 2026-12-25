"""Generate Kyrgyz audio with the Ulutsoft/Mamtil Matcha voice (via kyrgyz-tts-mini) + ASR check (kyrgyz-ai/Wav2vec-Kyrgyz).
usage: gen.py list.json cache_dir voice rate"""
import sys,os,json,re,hashlib
os.environ["KYRGYZ_TTS_MINI_MODELS"]="/tmp/w/models/kg2"
sys.path.insert(0,"/tmp/w/m/kyrgyz-tts-mini")
import numpy as np,torch,librosa,soundfile as sf
from kyrgyz_tts_mini.engine import get_tts
from kyrgyz_tts_mini.config import Settings
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
torch.set_num_threads(int(os.environ.get("THREADS","2")))
L=json.load(open(sys.argv[1])); cache=sys.argv[2]; voice=sys.argv[3]; rate=float(sys.argv[4])
os.makedirs(cache,exist_ok=True)
tts=get_tts("cpu")
P=Wav2Vec2Processor.from_pretrained("/tmp/w/models/asr"); A=Wav2Vec2ForCTC.from_pretrained("/tmp/w/models/asr").eval()
ONES=["","бир","эки","үч","төрт","беш","алты","жети","сегиз","тогуз"]
TENS=["","он","жыйырма","отуз","кырк","элүү","алтымыш","жетимиш","сексен","токсон"]
def num(n):
    n=int(n)
    if n==0:return "нөл"
    p=[]
    if n>=1000:p.append((ONES[n//1000]+" " if n//1000>1 else "")+"миң");n%=1000
    if n>=100:p.append((ONES[n//100]+" " if n//100>1 else "")+"жүз");n%=100
    if n>=10:p.append(TENS[n//10]);n%=10
    if n:p.append(ONES[n])
    return " ".join(p)
def speakable(t): return re.sub(r"\s+"," ",re.sub(r"\d+",lambda x:" "+num(x.group())+" ",t).replace("_"," ")).strip()
def norm(s): return re.sub(r'\s+',' ',re.sub(r'[^\w\s]',' ',s.lower())).strip()
def cer(a,b):
    D=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        Pp=D[:];D[0]=i
        for j,y in enumerate(b,1):D[j]=min(Pp[j]+1,D[j-1]+1,Pp[j-1]+(x!=y))
    return D[-1]/max(1,len(a))
def score(audio,ref):
    a=librosa.resample(audio.astype(np.float32),orig_sr=22050,target_sr=16000)
    with torch.no_grad(): lg=A(**P(a,sampling_rate=16000,return_tensors='pt')).logits
    return cer(norm(ref),norm(P.batch_decode(lg.argmax(-1))[0]))
log=open(os.path.join(cache,"log.tsv"),"a")
for kind in sys.argv[5]:
    for t in L[kind]:
        h=hashlib.md5((voice+str(rate)+t).encode()).hexdigest()[:16]; f=os.path.join(cache,h+".wav")
        if os.path.exists(f): continue
        s=speakable(t)
        if not norm(s): continue
        word=kind=="w" and " " not in s
        tries=int(os.environ.get('TRIES','4')) if word else 1; best=None   # 聞き取りにくい語だけ TRIES=16 で作り直す
        for k in range(tries+ (0 if word else 2)):
            sp=tts.synthesize(s+('.' if word and k%2 else ''),voice,Settings(temperature=(0.667 if k<4 else 0.4+0.1*(k%5)) if word else 0.5,rate=rate))
            c=score(sp.audio,s)
            if best is None or c<best[0]: best=(c,sp.audio)
            if (not word) and best[0]<=0.2: break
            if word and k>=tries-1: break
        pad=np.zeros(int(22050*0.12),dtype=np.float32)
        sf.write(f,np.concatenate([pad,best[1].astype(np.float32),pad]),22050)
        log.write(f"{kind}\t{h}\t{best[0]:.3f}\t{t}\n"); log.flush()
print("done",flush=True)
