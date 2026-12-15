/* ---------- Daten ---------- */
const BUILTIN={weekend:{name:"Mon week-end (Beispiel)",
fr:`Vendredi

Vendredi, après l'école, je suis rentré chez moi. D'abord, j'ai joué deux heures aux jeux vidéo. Je me suis senti fatigué. Ensuite, je me suis reposé. J'ai passé une soirée tranquille à la maison. J'ai été content et je suis bien détendu.

Samedi

Samedi, j'ai passé une journée très intéressante. Le matin, j'ai joué un match de football. Nous avons gagné 3 à 2. J'ai été très heureux de cette victoire. J'ai beaucoup aimé le match. Après le match, j'ai mangé une pizza. J'ai adoré la pizza.

Dimanche

Dimanche, j'ai passé du temps à la maison. D'abord, j'ai fait du basket. Ensuite, j'ai écouté de la musique. J'ai aussi passé une journée très agréable et je me suis bien amusé.

Conclusion

Pour conclure, j'ai passé un excellent week-end parce que j'ai fait beaucoup de choses amusantes. J'ai joué au football, j'ai gagné un match et j'ai écouté de la musique. En plus, j'ai pu me reposer. J'ai adoré mon week-end !`,
de:`Freitag

Am Freitag bin ich nach der Schule nach Hause gegangen. Zuerst habe ich zwei Stunden Videospiele gespielt. Ich habe mich müde gefühlt. Danach habe ich mich ausgeruht. Ich habe einen ruhigen Abend zu Hause verbracht. Ich war zufrieden und habe mich gut entspannt.

Samstag

Am Samstag habe ich einen sehr interessanten Tag verbracht. Am Morgen habe ich ein Fußballspiel gespielt. Wir haben 3:2 gewonnen. Ich habe mich sehr über diesen Sieg gefreut. Das Spiel hat mir sehr gut gefallen. Nach dem Spiel habe ich eine Pizza gegessen. Die Pizza hat mir sehr gut geschmeckt.

Sonntag

Am Sonntag habe ich Zeit zu Hause verbracht. Zuerst habe ich Basketball gespielt. Danach habe ich Musik gehört. Ich hatte außerdem einen sehr schönen Tag und habe mich gut amüsiert.

Fazit

Zusammenfassend hatte ich ein tolles Wochenende, weil ich viele schöne Dinge gemacht habe. Ich habe Fußball gespielt, ein Spiel gewonnen und Musik gehört. Außerdem konnte ich mich ausruhen. Mein Wochenende hat mir sehr gut gefallen!`}};

const LS="franztrain_v2";
let store={texts:{},stats:{},days:{},cur:"weekend"};
try{const s=JSON.parse(localStorage.getItem(LS));if(s)store=Object.assign(store,s)}catch(e){}
function save(){try{localStorage.setItem(LS,JSON.stringify(store))}catch(e){}}
const allTexts=()=>Object.assign({},BUILTIN,store.texts);

/* ---------- Hilfen ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Date().toLocaleDateString("sv");
let toastT;
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600)}

function parse(text){
 const items=[];
 (text||"").replace(/\r/g,"").split("\n").forEach(line=>{
  line=line.trim();if(!line)return;
  if(!/[.!?…:;]["»”)\s]*$/.test(line)&&line.split(/\s+/).length<=5){items.push({h:line});return}
  (line.match(/[^.!?…]+(?:[.!?…]+["»”)]*)|[^.!?…]+$/g)||[line]).forEach(p=>{p=p.trim();if(p&&/[\p{L}\p{N}]/u.test(p))items.push({s:p})});
 });
 return items;
}

/* ---------- Vergleich ---------- */
const NUM={deux:"2",trois:"3",quatre:"4",cinq:"5",six:"6",sept:"7",huit:"8",neuf:"9",dix:"10",onze:"11",douze:"12",treize:"13",quatorze:"14",quinze:"15",seize:"16",vingt:"20",trente:"30",quarante:"40",cinquante:"50",cent:"100",mille:"1000"};
function key(w,strict){
 let k=w.toLowerCase().replace(/[’`´]/g,"'");
 if(!strict)k=k.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 k=k.replace(/[^\p{L}\p{N}']/gu,"").replace(/^'+|'+$/g,"");
 return NUM[k.normalize("NFD").replace(/[\u0300-\u036f]/g,"")]||k;
}
function words(s){
 const out=[];
 String(s).split(/\s+/).filter(Boolean).forEach(t=>{const k=key(t);if(!k){if(out.length)out[out.length-1].d+=" "+t;return}out.push({d:t,k})});
 return out;
}
function lev(a,b){const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=[...Array(n+1).keys()];
 for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const W=(a,b)=>a===b?3:(a.length>=3&&b.length>=3&&1-lev(a,b)/Math.max(a.length,b.length)>=.7?1:0);
function align(A,B){
 const m=A.length,n=B.length,dp=Array.from({length:m+1},()=>Array(n+1).fill(0));
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const w=W(A[i-1],B[j-1]);dp[i][j]=Math.max(dp[i-1][j],dp[i][j-1],w?dp[i-1][j-1]+w:-1)}
 const pairs=Array(m).fill(-1);let i=m,j=n;
 while(i>0&&j>0){const w=W(A[i-1],B[j-1]);
  if(w&&dp[i][j]===dp[i-1][j-1]+w){pairs[i-1]=j-1;i--;j--}else if(dp[i][j]===dp[i-1][j])i--;else j--}
 return pairs;
}
function compare(ref,input,strict){
 const R=words(ref),I=words(input),pairs=align(R.map(w=>w.k),I.map(w=>w.k)),used=new Set();let pts=0;
 const res=R.map((w,i)=>{const j=pairs[i];if(j<0)return{...w,s:"miss"};used.add(j);const h=I[j];
  if(w.k===h.k){if(strict&&key(w.d,true)!==key(h.d,true)){pts+=.8;return{...w,s:"acc",h:h.d}}pts+=1;return{...w,s:"ok"}}
  pts+=.5;return{...w,s:"near",h:h.d}});
 return{res,extra:I.filter((_,j)=>!used.has(j)).map(w=>w.d),score:R.length?Math.round(pts/R.length*100):0};
}
function scoreMsg(s){return s>=95?"Perfekt! 🎉":s>=80?"Sehr gut!":s>=60?"Gut – noch etwas üben.":"Noch einmal versuchen."}
function resultHTML(c,heard,strict){
 let h="";
 if(heard!=null)h+=`<p class="muted">Erkannt / eingegeben:</p><p>${esc(heard)}</p>`;
 h+=`<div class="score">${c.score} % <span class="muted" style="font-size:15px;font-weight:400">${scoreMsg(c.score)}</span></div><div>`;
 c.res.forEach(w=>{h+=`<span class="w ${w.s}">${esc(w.d)}${w.h?`<small>${esc(w.h)}</small>`:""}</span>`});
 h+="</div>";
 if(c.extra.length)h+=`<p class="muted">Zusätzlich: ${c.extra.map(esc).join(", ")}</p>`;
 h+=`<div class="legend"><span class="ok">richtig</span><span class="near">ähnlich</span>${strict?'<span class="acc">Akzent</span>':""}<span class="miss">fehlt</span></div>`;
 return h;
}

/* ---------- Sprache ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,frVoice=null,readToken=0;
function pickVoice(){const v=speechSynthesis.getVoices();frVoice=v.find(x=>/^fr[-_]FR/i.test(x.lang))||v.find(x=>/^fr/i.test(x.lang))||null}
if("speechSynthesis"in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(text,rate,onend){
 if(!("speechSynthesis"in window))return toast("Sprachausgabe nicht verfügbar.");
 if(rec)rec.abort();speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);u.lang="fr-FR";if(frVoice)u.voice=frVoice;u.rate=rate||.9;
 if(onend)u.onend=onend;speechSynthesis.speak(u);
}
function setMic(on){const b=$("mic");if(!b)return;b.classList.toggle("rec",on);b.textContent=on?"⏹ Aufnahme beenden":b.dataset.label}
function listen(onText,onDone){
 if(!SR)return toast("Spracherkennung nicht verfügbar – bitte Chrome nutzen.");
 if(rec){rec.stop();return}
 readToken++;speechSynthesis.cancel();
 rec=new SR();rec.lang="fr-FR";rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
 let txt="";
 rec.onresult=e=>{txt=Array.from(e.results).map(r=>r[0].transcript).join(" ").replace(/\s+/g," ").trim();onText(txt)};
 rec.onerror=e=>toast({"not-allowed":"Mikrofon nicht erlaubt.","no-speech":"Nichts gehört.","network":"Spracherkennung braucht Internet."}[e.error]||"Fehler: "+e.error);
 rec.onend=()=>{rec=null;setMic(false);onDone(txt)};
 try{rec.start();setMic(true);onText("🎙 Ich höre zu …")}catch(e){rec=null;toast("Mikrofon konnte nicht gestartet werden.")}
}
