"""録音の中の「単語の切れ目」を調べる（穴埋め問題で、答えの単語だけを無音にするため）。
使い方: python3 align.py audio/k 出力.json 分担番号 分担数  （音声認識モデル /tmp/w/models/asr）
出力: {文: [切れ目(10ミリ秒単位), …]}（単語の数−1 個）。切れ目がすでに付いている文は飛ばす。"""
import sys,os,json,re,subprocess
import numpy as np,torch
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
torch.set_num_threads(1)
D,out,I,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
P=Wav2Vec2Processor.from_pretrained('/tmp/w/models/asr');M=Wav2Vec2ForCTC.from_pretrained('/tmp/w/models/asr').eval()
M=torch.ao.quantization.quantize_dynamic(M,{torch.nn.Linear},torch.qint8)   # 速くするため
V=P.tokenizer.get_vocab();blank=P.tokenizer.pad_token_id
idx=json.load(open(os.path.join(D,'index.json')));K=[k for k in idx if ' ' in k and len(idx[k])==3][I::N];buf={};res={}
for n,k in enumerate(K):
    f,o,l=idx[k][:3]
    if f not in buf:buf[f]=open(os.path.join(D,f'{f}.mp3'),'rb').read()
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','mp3','-i','pipe:0','-ac','1','-ar','16000','-f','f32le','pipe:1'],input=buf[f][o:o+l],capture_output=True).stdout,np.float32)
    with torch.inference_mode():lp=M(**P(a,sampling_rate=16000,return_tensors='pt')).logits[0].log_softmax(-1).numpy()
    W=k.split(' ');seq=[];own=[]
    for wi,w in enumerate(W):
        for c in w:
            if c in V:seq.append(V[c]);own.append(wi)
    if len(set(own))<len(W):continue   # 数字などで読みと文字が合わない文は、切れ目を出さない
    T=len(lp);S=2*len(seq)+1;st=[blank]*S
    for i,c in enumerate(seq):st[2*i+1]=c
    if T<len(seq):continue
    E=lp[:,st];d=np.full((T,S),-1e9);bp=np.zeros((T,S),int);d[0,0]=E[0,0];d[0,1]=E[0,1]
    for t in range(1,T):
        c0=d[t-1];c1=np.r_[-1e9,c0[:-1]];c2=np.r_[-1e9,-1e9,c0[:-2]]
        ok=np.array([s%2==1 and s>=3 and st[s]!=st[s-2] for s in range(S)]);c2=np.where(ok,c2,-1e9)
        m=np.stack([c0,c1,c2]);b=m.argmax(0);bp[t]=b;d[t]=m.max(0)+E[t]
    s=S-1 if d[-1,-1]>d[-1,-2] else S-2;path=[0]*T
    for t in range(T-1,-1,-1):path[t]=s;s-=bp[t,s]
    fs={};
    for t,s in enumerate(path):
        if s%2:w=own[s//2];fs.setdefault(w,[t,t])[1]=t
    dt=len(a)/16000/T;res[k]=[round(100*dt*(fs[w][1]+0.5+0.4*(fs[w+1][0]-fs[w][1]))) for w in range(len(W)-1)]
    if n%50==0:print(n,len(K),flush=True)
json.dump(res,open(out,'w'),ensure_ascii=False);print('done',len(res),len(K))
