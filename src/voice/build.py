# 声の会話ページを作る： python3 -I src/voice/build.py  →  voice-ru/index.html
import json,os,re,shutil,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,"..","..")
s=open(os.path.join(H,"voice.src.html"),encoding="utf-8").read();w=json.load(open(os.path.join(H,"words.json"),encoding="utf-8"))
j=lambda x:json.dumps(x,ensure_ascii=False).replace("<","\\u003c")
s=s.replace('/*WORDS*/""',j(w["raw"])).replace("/*CATS*/[]",j(w["cats"]))
if re.search(r"AIza[0-9A-Za-z_-]{20}|AQ\.[0-9A-Za-z_-]{20}",s):sys.exit("APIキーのような文字が入っています。中止しました")
os.makedirs(os.path.join(R,"voice-ru"),exist_ok=True);open(os.path.join(R,"voice-ru","index.html"),"w",encoding="utf-8").write(s)
shutil.copy(os.path.join(R,"icons","russian-icon.png"),os.path.join(R,"voice-ru","icon.png"));print(len(s.encode())//1024,"KB")
