"""Pack cached wavs into ky-<bundle>.mp3 + ky-index.json  usage: pack.py list.json cache_dir out_dir old_index.json"""
import sys,os,json,re,subprocess,hashlib,tempfile
L=json.load(open(sys.argv[1])); cache=sys.argv[2]; out=sys.argv[3]; old=json.load(open(sys.argv[4]))
voice,rate=sys.argv[5],sys.argv[6]
def p61norm(t):
    s=t.lower().replace('\u0301',''); s=re.sub(r'[^\w\s\-]',' ',s); return re.sub(r'\s+',' ',s).strip()
os.makedirs(out,exist_ok=True); idx={}; LIM=8_000_000
tmp=tempfile.mkdtemp()
for kind in ["w","e","c"]:
    n=0; buf=bytearray()
    def flush():
        global n
        if buf: open(os.path.join(out,f"ky-{kind}{n}.mp3"),"wb").write(bytes(buf)); print(kind,n,len(buf)); n+=1; buf.clear()
    for t in L[kind]:
        k=p61norm(t)
        if not k or k in idx: continue
        h=hashlib.md5((voice+str(float(rate))+t).encode()).hexdigest()[:16]; f=os.path.join(cache,h+".wav")
        if not os.path.exists(f): print("missing",t); continue
        mp=os.path.join(tmp,"a.mp3")
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f,"-ac","1","-ar","22050","-b:a","48k",mp],check=True)
        b=open(mp,"rb").read()
        if len(buf)+len(b)>LIM: flush()
        idx[k]=[f"{kind}{n}",len(buf),len(b)]; buf+=b
    flush()
json.dump(idx,open(os.path.join(out,"ky-index.json"),"w"),ensure_ascii=False,separators=(",",":"))
lost=[k for k in old if k not in idx]
print("entries",len(idx),"old",len(old),"lost",len(lost),lost[:10])
