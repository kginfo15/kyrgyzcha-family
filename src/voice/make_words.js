/* ロシア語アプリの単語帳から、声の会話ページ用の小さな表（words.json）を作る。
   使い方：リポジトリを http://localhost:8099 で開けるようにしてから  node src/voice/make_words.js <playwrightの場所> */
const {chromium}=require(process.argv[2]||"playwright"),fs=require("fs"),path=require("path");
(async()=>{const b=await chromium.launch({channel:"chrome"}),p=await b.newPage();await p.goto("http://localhost:8099/russian/index.html");await p.waitForTimeout(4000);
const r=await p.evaluate(()=>{const F={};Object.keys(p72Index()).forEach(k=>{const L=p72Look(k);if(L&&L.id&&!L.guess&&WMAP[L.id])(F[L.id]=F[L.id]||[]).push(k);});
  return VOCAB.map(w=>({w:w.word,a:w.accent||w.word,ja:String(w.meaning||"").split(/[、,;／]/)[0],c:w.category||"",lv:/B1/.test(w.id)?"B1":/A2/.test(w.id)?"A2":"A1",f:F[w.id]||[]}));});
await b.close();
const norm=s=>s.replace(/\u0301/g,"").toLowerCase().replace(/ё/g,"е").replace(/[^a-zа-я\s-]/gi," ").replace(/\s+/g," ").trim();
const cats=[...new Set(r.map(x=>x.c))],seen={},L=[];
r.forEach(x=>{if(seen[x.w])return;seen[x.w]=1;const w=x.w,pos=[];let i=0,ok=true;for(const ch of x.a){if(ch==="\u0301")pos.push(i-1);else{if(ch!==w[i])ok=false;i++;}}
  const n=norm(w),fs2=x.f.map(norm).filter(f=>f!==n&&!/\s/.test(f)).map(f=>{let k=0;while(k<35&&k<f.length&&k<n.length&&f[k]===n[k])k++;return k.toString(36)+f.slice(k);});
  L.push([w,ok?pos.join(","):"",x.ja.replace(/\|/g,"・"),cats.indexOf(x.c),x.lv,[...new Set(fs2)].join(" ")].join("|"));});
fs.writeFileSync(path.join(__dirname,"words.json"),JSON.stringify({cats,raw:L.join("\n")}));console.log(L.length,"語");})();
