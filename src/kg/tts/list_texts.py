# Build list of texts to synthesize: {"w":[...], "e":[...], "c":[...]} with original punctuation where found
import json,re,sys,glob
idx=json.load(open(sys.argv[1])); html=open(sys.argv[2],encoding='utf-8').read()
def norm(s):
    s=s.lower().replace('\u0301','')
    s=re.sub(r'[^\w\s\-]',' ',s); return re.sub(r'\s+',' ',s).strip()
lits=set(m[1] for m in re.findall(r'(?=("([^"\\]{1,300})"))',html))|set(re.findall(r"'([^'\\]{1,300})'",html))
cyr=re.compile(r'^[\u0400-\u04FF0-9\s\.,!?\-—–:;«»…]+$')
orig={}
for l in lits:
    l2=l.strip()
    if not l2 or not cyr.match(l2) or not re.search('[\u0400-\u04FF]',l2): continue
    n=norm(l2)
    if not n: continue
    # prefer the variant with sentence punctuation
    if n not in orig or (re.search(r'[.!?]$',l2) and not re.search(r'[.!?]$',orig[n])): orig[n]=l2
kywords=set(k for k,v in idx.items() if ' ' not in k)
out={"w":[],"e":[],"c":[]}; found=0
for k,v in idx.items():
    kind=v[0][0]
    t=orig.get(k)
    if t: found+=1
    else: t=k
    out[kind if kind in out else 'e'].append(t)
# new Kyrgyz sentences seen in the app but not recorded yet
new=[]
for n,t in orig.items():
    if n in idx or ' ' not in n: continue
    ws=n.split()
    if re.search('[өүң]',n) or all(w in kywords for w in ws):
        if re.search(r'[ёщъэю]',n) and not re.search('[өүң]',n): continue
        new.append(t)
out["e"]+=sorted(new)
print('index',len(idx),'orig found',found,'new',len(new),{k:len(v) for k,v in out.items()},file=sys.stderr)
for t in sorted(new)[:30]: print('  +',t,file=sys.stderr)
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False)
