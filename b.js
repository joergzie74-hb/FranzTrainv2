/* ---------- Zustand ---------- */
let T,frItems=[],deItems=[],FR=[],DE=[];
let view="practice",readLang="fr",mode="speak",filter="all",list=[],pos=0,hideText=false,gapSeed=0;

function stOf(i){return(store.stats[store.cur]||{})[FR[i]]}
function stObj(i){const id=store.cur;store.stats[id]=store.stats[id]||{};return store.stats[id][FR[i]]||(store.stats[id][FR[i]]={n:0,last:0,best:0,star:false})}
function record(i,score,m){const s=stObj(i);s.n++;s.last=score;s.best=Math.max(s.best,score);s.t=Date.now();s.m=m;const d=today();store.days[d]=(store.days[d]||0)+1;save()}
const isHard=i=>{const s=stOf(i);return!!s&&(s.star||(s.n>0&&s.last<80))};
const isNew=i=>{const s=stOf(i);return!s||!s.n};
function buildList(){list=FR.map((_,i)=>i).filter(i=>filter==="all"||(filter==="hard"?isHard(i):isNew(i)));if(pos>=list.length)pos=0}

function selectText(id){
 const all=allTexts();if(!all[id])id="weekend";
 store.cur=id;save();T=all[id];
 frItems=parse(T.fr);deItems=parse(T.de);
 FR=frItems.filter(x=>x.s).map(x=>x.s);DE=deItems.filter(x=>x.s).map(x=>x.s);
 pos=0;buildList();fillSelect();render();
}
function fillSelect(){const all=allTexts();$("textSel").innerHTML=Object.keys(all).map(k=>`<option value="${esc(k)}"${k===store.cur?" selected":""}>${esc(all[k].name)}</option>`).join("")}

/* ---------- Ansichten ---------- */
function render(){
 readToken++;if(rec)rec.abort();
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===view));
 ({read:renderRead,practice:renderPractice,stats:renderStats,import:renderImport})[view]();
 window.scrollTo(0,0);
}

function renderRead(){
 const its=readLang==="fr"?frItems:deItems;let si=0,h="";
 its.forEach(x=>{if(x.h)h+=`<h3>${esc(x.h)}</h3>`;else{const i=si++;
  h+=readLang==="fr"?`<span class="s${isHard(i)?" h1":""}" data-i="${i}">${esc(x.s)}</span> `:esc(x.s)+" "}});
 $("main").innerHTML=`<div class="card">
  <div class="seg"><button data-l="fr" class="${readLang==="fr"?"on":""}">🇫🇷 Französisch</button><button data-l="de" class="${readLang==="de"?"on":""}">🇩🇪 Deutsch</button></div>
  ${readLang==="fr"?`<div class="row"><button class="btn" id="readAll">▶ Ganzen Text vorlesen</button><button class="btn ghost" id="readStop">⏹ Stopp</button></div><p class="muted">Satz antippen = anhören · rot unterstrichen = schwieriger Satz</p>`:""}
  <div class="read">${h||'<p class="muted">Keine Übersetzung vorhanden.</p>'}</div></div>`;
 document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{readLang=b.dataset.l;render()});
 document.querySelectorAll(".read .s").forEach(s=>s.onclick=()=>{readToken++;hl(+s.dataset.i);speak(FR[+s.dataset.i],.85,()=>hl(-1))});
 if($("readAll")){
  $("readAll").onclick=()=>{const tok=++readToken;const go=i=>{if(tok!==readToken||i>=FR.length)return hl(-1);hl(i);speak(FR[i],.9,()=>go(i+1))};go(0)};
  $("readStop").onclick=()=>{readToken++;speechSynthesis.cancel();hl(-1)};
 }
}
function hl(i){document.querySelectorAll(".read .s").forEach(s=>s.classList.toggle("hl",+s.dataset.i===i))}

const MODES={speak:"🎙 Sprechen",dict:"✍️ Diktat",gap:"🧩 Lücken",trans:"🔁 Übersetzen"};
function renderPractice(){
 const cnt={all:FR.length,hard:FR.filter((_,i)=>isHard(i)).length,new:FR.filter((_,i)=>isNew(i)).length};
 let h=`<div class="card"><div class="seg">${Object.entries(MODES).map(([k,v])=>`<button data-m="${k}" class="${mode===k?"on":""}">${v}</button>`).join("")}</div>
 <div class="seg" style="margin:0">${[["all","Alle"],["hard","Schwierige"],["new","Neue"]].map(([k,v])=>`<button data-f="${k}" class="${filter===k?"on":""}">${v} (${cnt[k]})</button>`).join("")}</div></div>`;
 if(!FR.length)h+=`<div class="card">Dieser Text hat keinen französischen Teil.</div>`;
 else if(!list.length)h+=`<div class="card">${filter==="hard"?"Keine schwierigen Sätze – super! 🎉":"Alle Sätze wurden schon geübt. 👍"}</div>`;
 else{
  const i=list[pos],s=stOf(i);
  h+=`<div class="card"><div class="head"><strong>Satz ${pos+1} von ${list.length}</strong>
   <span><span class="muted">${s&&s.n?`zuletzt ${s.last} % · ${s.n}×`:"neu"}</span><button class="star" id="star" title="Als schwierig markieren">${s&&s.star?"★":"☆"}</button></span></div>
   <div class="progress"><div class="bar" style="width:${(pos+1)/list.length*100}%"></div></div>
   <div id="body"></div>
   <div class="row" style="margin-top:14px"><button class="btn ghost" id="prev" ${pos?"":"disabled"}>← Zurück</button><button class="btn" id="next">${pos<list.length-1?"Weiter →":"Fertig ✓"}</button></div></div>`;
 }
 $("main").innerHTML=h;
 document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;render()});
 document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{filter=b.dataset.f;pos=0;buildList();render()});
 if(!list.length||!FR.length)return;
 const i=list[pos];
 $("star").onclick=()=>{const o=stObj(i);o.star=!o.star;save();$("star").textContent=o.star?"★":"☆"};
 $("prev").onclick=()=>{pos--;render()};
 $("next").onclick=()=>{if(pos<list.length-1){pos++;render()}else{toast("🎉 Runde geschafft!");view="stats";render()}};
 ({speak:bodySpeak,dict:bodyDict,gap:bodyGap,trans:bodyTrans})[mode](i);
}
const listenBtns=`<div class="row"><button class="btn ghost" id="play">🔊 Anhören</button><button class="btn ghost" id="slow">🐢 Langsam</button></div>`;
function bindPlay(i){$("play").onclick=()=>speak(FR[i],.9);$("slow").onclick=()=>speak(FR[i],.6)}

function bodySpeak(i){
 $("body").innerHTML=`<div class="sentence" id="sent">${hideText?'<span class="muted">Text ausgeblendet – erst anhören, dann nachsprechen.</span>':esc(FR[i])}</div>
  <div class="row" style="margin:0"><button class="btn ghost" id="hide" style="flex:none;padding:6px 10px;font-size:13px">${hideText?"👁 Text zeigen":"🙈 Text ausblenden"}</button></div>
  ${DE[i]?`<details><summary>🇩🇪 Übersetzung</summary>${esc(DE[i])}</details>`:""}
  ${listenBtns}
  <button class="btn green wide" id="mic" data-label="🎙 Jetzt sprechen">🎙 Jetzt sprechen</button>
  <div id="live"></div><div id="out"></div>`;
 bindPlay(i);
 $("hide").onclick=()=>{hideText=!hideText;bodySpeak(i)};
 $("mic").onclick=()=>listen(t=>$("live").textContent=t,t=>{
  if(!t||t.startsWith("🎙")){$("live").textContent="Nichts erkannt – bitte nochmal.";return}
  $("live").textContent="";const c=compare(FR[i],t,false);record(i,c.score,"speak");
  $("out").innerHTML=resultHTML(c,t,false)+(hideText?`<p class="sentence" style="font-size:17px">${esc(FR[i])}</p>`:"");refreshHead(i)});
}
function bodyDict(i){
 $("body").innerHTML=`<p class="muted">Hör den Satz an und schreib ihn auf. Akzente zählen.</p>${listenBtns}
  <textarea id="ans" lang="fr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Hier schreiben …"></textarea>
  <div class="row"><button class="btn green" id="check">Prüfen</button><button class="btn ghost" id="sol">Lösung</button></div><div id="out"></div>`;
 bindPlay(i);
 $("check").onclick=()=>{const t=$("ans").value.trim();if(!t)return toast("Bitte erst etwas schreiben.");
  const c=compare(FR[i],t,true);record(i,c.score,"dict");$("out").innerHTML=resultHTML(c,null,true)+`<p><b>Lösung:</b> ${esc(FR[i])}</p>`;refreshHead(i)};
 $("sol").onclick=()=>{$("out").innerHTML=`<p><b>Lösung:</b> ${esc(FR[i])}</p>`};
}
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function bodyGap(i){
 const toks=FR[i].split(/\s+/);
 const parts=toks.map(t=>{const m=t.match(/^([«"(]*)(.*?)([.,!?;:»")]*)$/);return{pre:m[1],core:m[2],post:m[3]}});
 const cands=parts.map((p,k)=>k).filter(k=>key(parts[k].core).replace(/'/g,"").length>=3&&!/^\d+$/.test(parts[k].core));
 const nGap=Math.max(1,Math.round(cands.length*.4));
 const gaps=new Set(cands.sort((a,b)=>hash(gapSeed+FR[i]+a)-hash(gapSeed+FR[i]+b)).slice(0,nGap));
 let g="";
 parts.forEach((p,k)=>{g+=gaps.has(k)?`${esc(p.pre)}<input data-a="${esc(p.core)}" size="${Math.max(3,p.core.length+1)}" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(p.post)} `:esc(toks[k])+" "});
 $("body").innerHTML=`<p class="muted">Fülle die Lücken. Tipp: erst anhören.</p><div class="gaps">${g}</div>
  ${DE[i]?`<details><summary>🇩🇪 Übersetzung</summary>${esc(DE[i])}</details>`:""}${listenBtns}
  <div class="row"><button class="btn green" id="check">Prüfen</button><button class="btn ghost" id="new">🔀 Neue Lücken</button><button class="btn ghost" id="sol">Lösung</button></div><div id="out"></div>`;
 bindPlay(i);
 const ins=[...document.querySelectorAll(".gaps input")];
 ins.forEach((el,k)=>el.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();(ins[k+1]||$("check")).focus()}});
 $("check").onclick=()=>{let pts=0;ins.forEach(el=>{const a=el.dataset.a,v=el.value.trim();el.className="";
   if(key(v,true)===key(a,true)){pts+=1;el.className="ok"}else if(key(v)===key(a)){pts+=.8;el.className="acc"}else el.className="miss"});
  const sc=Math.round(pts/ins.length*100);record(i,sc,"gap");
  $("out").innerHTML=`<div class="score">${sc} % <span class="muted" style="font-size:15px;font-weight:400">${scoreMsg(sc)}</span></div>
   <div class="legend"><span class="ok">richtig</span><span class="acc">Akzent</span><span class="miss">falsch</span></div>${sc<100?`<p><b>Lösung:</b> ${esc(FR[i])}</p>`:""}`;refreshHead(i)};
 $("new").onclick=()=>{gapSeed++;bodyGap(i)};
 $("sol").onclick=()=>ins.forEach(el=>{el.value=el.dataset.a});
}
function bodyTrans(i){
 if(!DE[i]){$("body").innerHTML=`<p>Für diesen Satz gibt es keine deutsche Übersetzung. Unter „Texte“ kannst du eine ergänzen.</p>`;return}
 $("body").innerHTML=`<p class="muted">Übersetze ins Französische – schreiben oder sprechen.</p><div class="de">🇩🇪 ${esc(DE[i])}</div>
  <textarea id="ans" lang="fr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Auf Französisch …"></textarea>
  <button class="btn ghost wide" id="mic" data-label="🎙 Antwort sprechen" style="margin-top:8px">🎙 Antwort sprechen</button>
  <div class="row"><button class="btn green" id="check">Prüfen</button><button class="btn ghost" id="sol">Lösung</button></div><div id="out"></div>`;
 $("mic").onclick=()=>listen(t=>{$("ans").value=t},t=>{if(t.startsWith("🎙"))$("ans").value=""});
 $("check").onclick=()=>{const t=$("ans").value.trim();if(!t)return toast("Bitte erst eine Antwort eingeben.");
  const c=compare(FR[i],t,false);record(i,c.score,"trans");
  $("out").innerHTML=resultHTML(c,null,false)+`<p><b>Lösung:</b> ${esc(FR[i])} <button class="btn ghost" id="pl" style="padding:4px 8px">🔊</button></p>`;
  $("pl").onclick=()=>speak(FR[i],.9);refreshHead(i)};
 $("sol").onclick=()=>{$("out").innerHTML=`<p><b>Lösung:</b> ${esc(FR[i])}</p>`;speak(FR[i],.9)};
}
function refreshHead(i){const s=stOf(i),m=document.querySelector(".head .muted");if(m&&s)m.textContent=`zuletzt ${s.last} % · ${s.n}×`}

function renderStats(){
 const S=store.stats[store.cur]||{},rows=FR.map((f,i)=>({i,f,s:S[f]}));
 const done=rows.filter(r=>r.s&&r.s.n),total=done.reduce((a,r)=>a+r.s.n,0);
 const avg=done.length?Math.round(done.reduce((a,r)=>a+r.s.last,0)/done.length):0;
 let streak=0;const d=new Date();if(!store.days[today()])d.setDate(d.getDate()-1);
 while(store.days[d.toLocaleDateString("sv")]){streak++;d.setDate(d.getDate()-1)}
 const hard=FR.filter((_,i)=>isHard(i)).length;
 const col=s=>!s||!s.n?"#cbd5e1":s.last>=80?"var(--ok)":s.last>=60?"#d97706":"var(--bad)";
 const mName={speak:"Sprechen",dict:"Diktat",gap:"Lücken",trans:"Übersetzen"};
 const sorted=[...rows].sort((a,b)=>(a.s&&a.s.n?a.s.last:101)-(b.s&&b.s.n?b.s.last:101)||a.i-b.i);
 $("main").innerHTML=`<div class="card"><div class="tiles">
  <div class="tile"><b>${done.length}/${FR.length}</b><span>Sätze geübt</span></div>
  <div class="tile"><b>${avg} %</b><span>Ø zuletzt</span></div>
  <div class="tile"><b>${hard}</b><span>schwierig</span></div>
  <div class="tile"><b>${total}</b><span>Übungen (Text)</span></div>
  <div class="tile"><b>${store.days[today()]||0}</b><span>heute (alle)</span></div>
  <div class="tile"><b>${streak}</b><span>Tage in Folge</span></div></div>
  <div class="row"><button class="btn" id="goHard" ${hard?"":"disabled"}>Schwierige Sätze üben</button><button class="btn ghost" id="goNew">Neue Sätze üben</button></div></div>
  <div class="card"><div class="head"><strong>Sätze</strong><span class="muted">schwächste zuerst · antippen = üben</span></div>
  ${sorted.map(r=>`<div class="srow" data-i="${r.i}"><span class="dot" style="background:${col(r.s)}"></span><div class="t">${esc(r.f)}
   <div class="m">${r.s&&r.s.n?`zuletzt ${r.s.last} % · best ${r.s.best} % · ${r.s.n}× · ${mName[r.s.m]||""}`:"noch nicht geübt"}${r.s&&r.s.star?" · ★":""}</div></div></div>`).join("")}
  <div class="row"><button class="btn ghost" id="reset">Statistik dieses Textes zurücksetzen</button></div></div>`;
 $("goHard").onclick=()=>{filter="hard";pos=0;buildList();view="practice";render()};
 $("goNew").onclick=()=>{filter="new";pos=0;buildList();view="practice";render()};
 document.querySelectorAll(".srow").forEach(r=>r.onclick=()=>{filter="all";buildList();pos=+r.dataset.i;view="practice";render()});
 $("reset").onclick=()=>{if(confirm("Statistik für diesen Text wirklich löschen?")){delete store.stats[store.cur];save();buildList();render()}};
}

function renderImport(){
 const own=Object.entries(store.texts);
 $("main").innerHTML=`<div class="card"><strong>Neuen Text hinzufügen</strong>
  <label>Titel</label><input type="text" id="iName" placeholder="z. B. Ma famille">
  <label>🇫🇷 Französischer Text</label><textarea id="iFr" placeholder="Text einfügen …"></textarea>
  <input type="file" id="fFr" accept=".txt,.md,text/plain" style="margin-top:6px">
  <label>🇩🇪 Deutsche Übersetzung (optional, für Übersetzen-Modus)</label><textarea id="iDe" placeholder="Gleiche Satzreihenfolge wie im Französischen …"></textarea>
  <input type="file" id="fDe" accept=".txt,.md,text/plain" style="margin-top:6px">
  <p class="muted">Überschriften in eigener Zeile (ohne Punkt) werden erkannt. Sätze werden der Reihe nach zugeordnet.</p>
  <button class="btn wide" id="add">Text speichern</button></div>
  <div class="card"><strong>Eigene Texte</strong>${own.length?own.map(([k,t])=>`<div class="srow" style="cursor:default"><div class="t">${esc(t.name)}
   <div class="m">${parse(t.fr).filter(x=>x.s).length} Sätze FR · ${parse(t.de).filter(x=>x.s).length} Sätze DE</div></div>
   <button class="btn ghost" data-del="${esc(k)}" style="padding:6px 10px">🗑</button></div>`).join(""):'<p class="muted">Noch keine eigenen Texte.</p>'}</div>`;
 const rd=(f,t)=>$(f).onchange=async e=>{const x=e.target.files[0];if(x)$(t).value=await x.text()};
 rd("fFr","iFr");rd("fDe","iDe");
 $("add").onclick=()=>{const fr=$("iFr").value.trim(),de=$("iDe").value.trim();
  if(!fr)return toast("Bitte einen französischen Text einfügen.");
  const id="t"+Date.now(),name=$("iName").value.trim()||"Eigener Text "+(own.length+1);
  store.texts[id]={name,fr,de};save();
  const a=parse(fr).filter(x=>x.s).length,b=parse(de).filter(x=>x.s).length;
  toast(de&&a!==b?`Gespeichert – Achtung: ${a} FR- vs. ${b} DE-Sätze, Übersetzungen evtl. verschoben.`:"Text gespeichert ✓");
  view="read";selectText(id)};
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const k=b.dataset.del;
  if(!confirm(`„${store.texts[k].name}“ löschen?`))return;delete store.texts[k];delete store.stats[k];save();
  if(store.cur===k)store.cur="weekend";fillSelect();selectText(store.cur);view="import";render()});
}

/* ---------- Start ---------- */
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>{view=b.dataset.v;if(view==="practice")buildList();render()});
$("textSel").onchange=e=>selectText(e.target.value);
selectText(store.cur);
