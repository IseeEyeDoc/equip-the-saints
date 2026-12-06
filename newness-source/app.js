{
const D=__DATA__;
const ART="__ART__";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const $=s=>document.querySelector(s),main=$("#main"),foot=$("#foot"),head=$("#head"),backBtn=$("#back");

/* ---------- course and progress ---------- */
const ALL=[];D.stages.forEach(st=>st.sessions.forEach(([num,title],k)=>ALL.push({num,title,stage:st,pos:k+1,of:st.sessions.length})));
const info=n=>ALL.find(x=>x.num===n);
const built=n=>!!D.sessions[n];
const doneMap=()=>store.get("nol.done",{});
const isDone=n=>!!doneMap()[n];
const review=()=>store.get("nol.review",D.review);
const firstDone=()=>D.stages[0].sessions.every(x=>isDone(x[0]));
function available(n){if(!built(n))return false;if(review())return true;const it=info(n);
 if(it.stage.n===1)return it.pos===1||isDone(it.stage.sessions[it.pos-2][0]);return firstDone()}
const stageDone=st=>st.sessions.filter(x=>isDone(x[0])).length;
function nextUp(){const last=store.get("nol.last",null);if(last&&available(last)&&!isDone(last))return last;
 const it=ALL.find(x=>available(x.num)&&!isDone(x.num));return it?it.num:null}
function litScenes(){const s=new Set();Object.keys(doneMap()).forEach(n=>{const x=D.sessions[n];if(x&&x.meta.scene)s.add(x.meta.scene)});return s}
function hereScene(){const n=store.get("nol.last",null);return n&&D.sessions[n]?D.sessions[n].meta.scene:12}

/* ---------- Scripture helpers ---------- */
let CUR=null,CURN=null;
function refVerses(r){if(CUR&&CUR.meta.refs[r])return CUR.bsb[CUR.meta.refs[r]];if(D.g.refs[r])return D.g.bsb[D.g.refs[r]];return null}
const sref=r=>refVerses(r)?`<span class="sref" role="button" tabindex="0" data-ref="${esc(r)}">${esc(r)}</span>`:esc(r);
const rich=h=>String(h||"").replace(/\[\[([^\]]+)\]\]/g,(_,r)=>sref(r));
const marked=(t,ph)=>{let h=esc(t);for(const p of ph||[]){const e=esc(p),k=h.indexOf(e);if(k>=0)h=h.slice(0,k)+"<mark>"+e+"</mark>"+h.slice(k+e.length)}return h};
const versesHTML=(rows,ph)=>rows.map(([c,v,t],n,a)=>`${n>0&&(a[n-1][0]!==c||a[n-1][1]+1!==v)?' <span class="gap">…</span> ':""}<sup>${v}</sup>${marked(t,ph)}`).join(" ");
const hl=()=>store.get("nol.hl",true);
const card=(label,key,ph,cls="")=>`<div class="verse${hl()?" hl":""} ${cls}"><div class="vref">${label}</div><div>${versesHTML(CUR.bsb[key],ph)}</div><div class="vtr">Berean Standard Bible</div></div>`;
const tools=ctx=>`<div class="tools">${ctx?`<button class="btn small" data-act="ctx" data-ctx="${ctx}">Read in context</button>`:""}<button class="btn small${hl()?" on":""}" data-act="hl" aria-pressed="${hl()}">Highlighting: ${hl()?"on":"off"}</button></div>`;

/* ---------- small pieces ---------- */
function ring(done,total,size=110){return `<svg class="ring" style="width:${size}px;height:${size}px" viewBox="0 0 110 110" aria-label="${done} of ${total} sessions complete">${Array.from({length:total},(_,k)=>{const a0=(k/total)*2*Math.PI-Math.PI/2+.04,a1=((k+1)/total)*2*Math.PI-Math.PI/2-.04,r=48,c=55;return `<path d="M${(c+r*Math.cos(a0)).toFixed(2)} ${(c+r*Math.sin(a0)).toFixed(2)} A${r} ${r} 0 0 1 ${(c+r*Math.cos(a1)).toFixed(2)} ${(c+r*Math.sin(a1)).toFixed(2)}" fill="none" stroke="${k<done?"#e5c47c":"rgba(255,255,255,.18)"}" stroke-width="9"/>`}).join("")}<text x="55" y="62" text-anchor="middle" fill="#fff" font-size="22" font-family="Georgia">${done}/${total}</text></svg>`}
function sceneBtn(no,sub){const sc=D.scenes[no-1];return `<button class="scenebtn" data-act="map" aria-label="Scene ${no}, ${esc(sc[0])}. Where are we? Show the timeline"><span class="sn">${no}</span><span class="st"><b>Scene ${no} · ${sc[0]}</b><small>${sub||"Where are we? Tap to see the timeline"}</small></span><span class="chev">›</span></button>`}
function setBack(href,label){if(!href){backBtn.hidden=true;return}backBtn.hidden=false;backBtn.dataset.href=href;backBtn.innerHTML=`‹ <span>${label}</span>`;backBtn.setAttribute("aria-label","Back to "+label)}
function page(h,f){CUR=null;CURN=null;head.innerHTML="";main.innerHTML=h;foot.innerHTML=f||"";window.scrollTo(0,0)}

/* ---------- home ---------- */
function showHome(){setBack(null);const nx=nextUp(),any=Object.keys(doneMap()).length>0;
 const prev=store.get("nol.seen0",0);const wb=any&&prev&&Date.now()-prev>7*864e5;
 const cont=nx?`<button class="btn primary big" data-go="#/s/${nx}">${any?"Continue":"Begin"}: Session ${nx}<small>${esc(info(nx).title)}</small></button>`:`<p class="lead">Every session that is ready is complete. New sessions arrive as the course grows.</p>`;
 const stages=D.stages.map(st=>{const d=stageDone(st),ready=st.sessions.filter(x=>built(x[0])).length,open=st.n===1||review()||firstDone();
  return `<button class="stagecard${open?"":" locked"}" data-go="#/stage/${st.n}">${ring(d,st.sessions.length,64)}<span class="sc"><b>Stage ${st.n} · ${st.name}</b><small>${st.blurb}</small><em>${d} of ${st.sessions.length} done${ready===0?" · coming soon":ready<st.sessions.length?` · ${ready} ready now`:""}${open?"":" · opens after First Steps"}</em></span><span class="chev">›</span></button>`}).join("");
 page(`<img class="art" src="${ART}" alt="An open Bible with an upright sword"><h1>Newness of Life</h1><p class="lead">Now what? Where do I go from here?</p>
 ${wb?`<div class="panel gold"><p><b style="color:var(--gold)">Welcome back.</b> There is no catching up to do. Pick up right where you left off.</p></div>`:""}
 ${review()?`<p class="note badge">Review copy · every finished session is open</p>`:""}
 <div class="tools">${cont}</div>
 ${sceneBtn(hereScene(),"Where are we? See the whole story")}
 <h2 class="sect">The seven stages</h2><div class="stagelist">${stages}</div>
 <div class="tools"><button class="btn" data-go="#/ref">Quick reference</button><button class="btn" data-go="#/settings">Settings</button></div>
 <p class="note">Every verse is from the Berean Standard Bible. Nothing you do here leaves your phone.</p>
 <p class="note">Equipping the Saints, Volume 2 · <a href="../">Volume 1: Let the Bible Speak</a></p>`)}

/* ---------- stage ---------- */
function showStage(n){const st=D.stages[n-1];setBack("#/","Home");const d=stageDone(st),rec=st.sessions.find(x=>available(x[0])&&!isDone(x[0]));
 const rows=st.sessions.map(([num,title])=>{const dn=isDone(num),av=available(num),b=built(num);
  const stat=dn?"Done ✓":av?(rec&&rec[0]===num?"Up next":"Ready"):b?(n===1?"Opens after the session before it":"Opens after First Steps"):"Coming in a later version";
  return `<button class="srow${dn?" done":""}${av?"":" off"}${rec&&rec[0]===num?" next":""}" ${av?`data-go="#/s/${num}"`:"disabled"}><span class="no">${num}</span><span class="sc"><b>${esc(title)}</b><em>${stat}</em></span>${av?'<span class="chev">›</span>':""}</button>`}).join("");
 page(`<p class="kick">Stage ${n}</p><h1>${st.name}</h1><p class="lead">${st.blurb}</p>${ring(d,st.sessions.length)}<p class="note">${n===1?"Take these in order. Each one builds on the one before.":"Recommended in order, but every session is open to you."}</p><div class="slist">${rows}</div>`)}

/* ---------- quick reference ---------- */
function pageOpen(p){return !p.coming&&(!p.unlock||isDone(p.unlock)||review())}
function showRefs(){setBack("#/","Home");
 page(`<p class="kick">Quick reference</p><h1>Keep these close</h1><div class="slist">${D.pages.map(p=>{const o=pageOpen(p);return `<button class="srow${o?"":" off"}" ${o?`data-go="#/ref/${p.id}"`:"disabled"}><span class="sc"><b>${p.title}</b><small>${p.blurb}</small><em>${o?"":p.coming?"Coming in a later version":`Unlocks after session ${p.unlock}`}</em></span>${o?'<span class="chev">›</span>':""}</button>`}).join("")}</div>`)}
function showPage(id){const p=D.pages.find(x=>x.id===id);if(!p||!pageOpen(p)){location.hash="#/ref";return}setBack("#/ref","Quick reference");
 page(`<p class="kick">Quick reference</p><h1>${p.title}</h1>${p.kind==="promise"?`<div class="mapbox inpage">${promiseHTML()}</div>`:`<div class="panel refpage">${rich(p.html)}</div>`}`)}

/* ---------- the two lines ---------- */
function node([n,r,l],cls){return `<div class="pn ${cls}"><i></i><div><b>${n}</b>${sref(r)}<em>${l}</em></div></div>`}
function promiseHTML(){return `<p class="pintro">Two lines run through the whole Bible: the people God’s promise passed through, and the places God dwelt among His people. Both meet in Christ, and come together in the church.</p><div class="pcols ph"><span>People of the promise</span><span>Where God dwelt</span></div>`+
 D.promise.map(e=>e.join?`<div class="pjoin${e.here?" here":""}"><b>${e.join[0]}</b>${sref(e.join[1])}<em>${e.join[2]}</em>${e.here?'<span class="you">You are here</span>':""}</div>`
 :e.ahead?`<div class="pahead"><b>${e.ahead[0]}</b>${sref(e.ahead[1])}<em>${e.ahead[2]}</em></div>`
 :`<p class="pera">${e.era}${e.eref?` · ${sref(e.eref)}`:""}</p><div class="pcols"><div>${e.people.map(x=>node(x,"pp")).join("")}</div><div>${e.dwell.map(x=>node(x,"pd")).join("")}</div></div>`).join("")}

/* ---------- map overlay ---------- */
let mapTab="scenes";
function storyMap(tab){if(tab)mapTab=tab;closeMap();const here=CUR?CUR.meta.scene:hereScene(),lit=litScenes();
 const rows=D.scenes.map(([n,r,d],k)=>{const no=k+1,h=no===here,l=lit.has(no);const stat=h?"You are here":no===13?"Where we are going":l?"Studied":"Coming later";
  return `<li class="${h?"here":l?"lit":"dim"}"><span class="sn">${no===13?"→":no}</span><div><b>${n}${D.gold.includes(no)?' <span class="gem" title="Golden thread"></span>':""}</b><span class="mr">${r}</span><span class="md">${d}</span></div><em>${stat}</em></li>`}).join("");
 const body=mapTab==="scenes"?`<ol class="story">${rows}</ol><p class="mk"><span class="gem"></span>Gold marker: a scene where the promise of redemption appears</p>`:promiseHTML();
 const d=document.createElement("div");d.className="ov";d.id="map";
 d.innerHTML=`<div class="mapbox" role="dialog" aria-label="Where are we?"><div class="bh"><div class="tabs" role="tablist"><button role="tab" aria-selected="${mapTab==="scenes"}" data-tab="scenes">Scenes</button><button role="tab" aria-selected="${mapTab==="promise"}" data-tab="promise">The promise</button></div><button class="x" aria-label="Close">×</button></div>${body}</div>`;
 document.body.append(d);const h=d.querySelector("li.here,.pjoin.here");if(h&&mapTab==="scenes")h.scrollIntoView({block:"center"})}
function closeMap(){const m=$("#map");if(m)m.remove()}
function overlay(title,body){closeOv();const d=document.createElement("div");d.className="ov";d.id="ov";d.innerHTML=`<div class="box" role="dialog" aria-label="${esc(title)}"><div class="bh"><span>${esc(title)}</span><button class="x" aria-label="Close">×</button></div>${body}<div class="cf">Berean Standard Bible · tap outside to close</div></div>`;document.body.append(d)}
function closeOv(){const o=$("#ov");if(o)o.remove()}

/* ---------- settings ---------- */
const DAYS=[["SU","Sun"],["MO","Mon"],["TU","Tue"],["WE","Wed"],["TH","Thu"],["FR","Fri"],["SA","Sat"]];
const TS=[["Standard",1],["Large",1.15],["Extra large",1.3]];
let resetArm=false;
function showSettings(){setBack("#/","Home");const pace=store.get("nol.pace",3),days=store.get("nol.days",["MO","WE","FR"]),tm=store.get("nol.time","19:00"),ts=store.get("nol.ts",1);
 const wk=Math.ceil(13/pace),all=Math.ceil(70/pace);
 page(`<p class="kick">Settings</p><h1>Make it yours</h1>
 <div class="panel"><h2>Text size</h2><div class="chips">${TS.map(([n,v])=>`<button class="chip${v===ts?" on":""}" data-ts="${v}" style="font-size:${Math.round(17*v)}px">Aa ${n}</button>`).join("")}</div>
 <h2>Highlighting</h2><div class="chips"><button class="chip${hl()?" on":""}" data-act="hl2">${hl()?"On: key words are highlighted":"Off"}</button></div></div>
 <div class="panel"><h2>Your pace</h2><p>How many sessions a week suit you? Most take 10 to 15 minutes.</p><div class="chips">${[1,2,3,4,5].map(p=>`<button class="chip${p===pace?" on":""}" data-pace="${p}">${p} a week</button>`).join("")}</div>
 <p class="mini">At ${pace} a week, First Steps takes about ${wk} week${wk>1?"s":""}, and the whole course about ${all} weeks (${Math.round(all/4.3)} months). Go faster or slower whenever you like.</p></div>
 <div class="panel"><h2>A reminder on your calendar</h2><p>Your own calendar can remind you. Pick the days and a time, then add it.</p><div class="chips">${DAYS.map(([c,n])=>`<button class="chip${days.includes(c)?" on":""}" data-day="${c}" aria-pressed="${days.includes(c)}">${n}</button>`).join("")}</div>
 <p><label>Time <input type="time" id="rtime" value="${tm}"></label></p><div class="tools"><button class="btn primary" data-act="ics" ${days.length?"":"disabled"}>Add to my calendar</button></div>
 <p class="mini">This creates a repeating event in your phone’s calendar. The app sends no notifications and keeps no record of you.</p></div>
 <div class="panel"><h2>Review copy</h2><div class="chips"><button class="chip${review()?" on":""}" data-act="review">${review()?"On: every finished session is open":"Off: sessions open in course order"}</button></div><p class="mini">For elders and reviewers while the course is being written.</p></div>
 <div class="panel"><h2>Start over</h2><p class="mini">Clears your progress on this phone. Your settings stay.</p><div class="tools"><button class="btn${resetArm?" danger":""}" data-act="reset">${resetArm?"Tap again to clear my progress":"Clear my progress"}</button></div></div>
 <p class="note">Newness of Life v${D.version} · Equipping the Saints, Volume 2<br>Scripture quotations are from the Berean Standard Bible.</p>`)}
function makeICS(){const days=store.get("nol.days",["MO","WE","FR"]),tm=store.get("nol.time","19:00");const [hh,mm]=tm.split(":").map(Number);
 const now=new Date(),codes=DAYS.map(x=>x[0]);let s=new Date(now.getFullYear(),now.getMonth(),now.getDate(),hh,mm);
 for(let k=0;k<8;k++){if(days.includes(codes[s.getDay()])&&s>now)break;s=new Date(s.getFullYear(),s.getMonth(),s.getDate()+1,hh,mm)}
 const p=n=>String(n).padStart(2,"0"),loc=d=>`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`,utc=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
 const url=location.href.split("#")[0];
 const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Equipping the Saints//Newness of Life//EN","BEGIN:VEVENT",`UID:nol-${Date.now()}@equip-the-saints`,`DTSTAMP:${utc}`,`DTSTART:${loc(s)}`,"DURATION:PT15M",`RRULE:FREQ=WEEKLY;BYDAY=${days.join(",")}`,"SUMMARY:Newness of Life: next session",`DESCRIPTION:About 15 minutes with your Bible. ${url}`,`URL:${url}`,"BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:Newness of Life: next session","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/calendar"}));a.download="newness-of-life-reminder.ics";document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}

/* ---------- a session ---------- */
let S=[],META={},IT=null,i=0,picked={},solved={},againShown={},revealed={},hidden=[],seq={},seqMiss={};
function openSession(n){CUR=D.sessions[n];CURN=n;S=CUR.screens;META=CUR.meta;IT=info(n);picked={};solved={};againShown={};revealed={};hidden=[];seq={};seqMiss={};
 const pos=store.get("nol.pos",{});i=isDone(n)?0:Math.min(pos[n]||0,S.length-1);if(S[i].t==="done")i=0;store.set("nol.last",n);
 setBack("#/stage/"+IT.stage.n,IT.stage.name);render()}
function strip(){const t=S.map((_,k)=>`<span class="${k<i?"done":k===i?"now":""}"></span>`).join("");
 return sceneBtn(META.scene)+`<div class="prow"><div class="ticks" aria-label="Screen ${i+1} of ${S.length}">${t}</div><span class="pl">${IT.stage.name} · session ${IT.pos} of ${IT.of}</span></div>`}
function shuffled(a,seed){const r=a.map((x,k)=>[x,k]);let s=seed;for(let k=r.length-1;k>0;k--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(k+1));[r[k],r[j]]=[r[j],r[k]]}if(r.every((x,k)=>x[1]===k))r.push(r.shift());return r}
function nextSession(){const k=ALL.findIndex(x=>x.num===CURN);return ALL[k+1]||null}
function view(s){
 switch(s.t){
 case "intro":return {h:`<p class="kick">Stage ${IT.stage.n} · Session ${CURN}</p><h1>${s.title}</h1><img class="art" src="${ART}" alt="An open Bible with an upright sword"><p class="lead">${s.lead}</p><p class="note">Every verse is taken from the Berean Standard Bible.</p>`,next:"Begin"};
 case "panel":return {h:`<p class="kick">${s.kick}</p>${s.html?`<div class="panel${s.gold?" gold":""}">${s.h2?`<h2>${s.gold?'<span class="gem"></span>':""}${s.h2}</h2>`:""}${rich(s.html)}</div>`:""}${(s.cards||[]).map(c=>card(c[0],c[1],c[2])).join("")}${s.after?`<p class="lead">${rich(s.after)}</p>`:""}`};
 case "reflect":{const p=picked[i];return {h:`<p class="kick">${s.kick||"Before we read"}</p><p class="q">${s.q}</p><div class="opts">${s.opts.map((o,k)=>`<button class="opt${p===k?" right":""}" data-pick="${k}">${o}</button>`).join("")}</div>${p!=null?`<p class="fb">${rich(s.after)}</p>`:'<p class="note">Choose the answer closest to what you think. Nothing is recorded.</p>'}`,lock:p==null}}
 case "read":return {h:`<p class="kick">${s.kick||"Read it"}</p>${s.intro?`<p class="lead">${rich(s.intro)}</p>`:""}${card(s.label,s.key,s.ph)}${s.prompt!==false?`<p class="prompt">${s.prompt||"What does this passage say to you?"}</p>`:""}${tools(s.ctx)}`};
 case "q":{const p=picked[i],ok=solved[i];return {h:`<p class="kick">What does it say?</p><p class="q">${s.q}</p><div class="opts">${s.opts.map((o,k)=>`<button class="opt${ok&&k===s.ans?" right":p&&p.includes(k)&&k!==s.ans?" wrong":""}" data-pick="${k}" ${ok?"disabled":""}>${o}</button>`).join("")}</div>${ok?`<p class="fb"><b>${sref(s.again[0])}.</b> ${rich(s.ok)}</p>`:againShown[i]?`<p class="fb"><b>Not quite.</b> Read it again, then choose.</p>${card(s.again[0],s.again[1],s.again[2],"small")}`:""}`,lock:!ok}}
 case "order":{const got=seq[i]||[],sh=shuffled(s.items,7+i),dn=got.length===s.items.length;return {h:`<p class="kick">${s.kick||"Put it in order"}</p><p class="q">${s.q}</p><ol class="seqline">${got.map(k=>`<li>${s.items[k]}</li>`).join("")}</ol><div class="opts">${sh.filter(([,k])=>!got.includes(k)).map(([x,k])=>`<button class="opt" data-seq="${k}">${x}</button>`).join("")}</div>${dn?`<p class="fb">${rich(s.ok)}</p>`:seqMiss[i]?`<p class="fb"><b>Not that one yet.</b> What happened next?</p>`:'<p class="note">Tap the events in the order they happened.</p>'}${got.length&&!dn?'<div class="tools"><button class="btn small" data-act="sequndo">Undo</button></div>':""}`,lock:!dn}}
 case "reveal":return {h:`<p class="kick">${s.kick||"Suppose someone asks you…"}</p><div class="panel"><p class="q" style="text-align:left">${s.ask}</p></div>${revealed[i]?`<div class="panel">${rich(s.ans)}</div>`:'<div class="tools"><button class="btn" data-act="reveal">What would I say?</button></div><p class="note">Think of your own answer first.</p>'}`};
 case "deeper":return {h:`<p class="kick">Go deeper (optional)</p>${s.items.map(([t,b])=>`<details class="panel"><summary>${t}</summary>${rich(b)}</details>`).join("")}<p class="note">Tap a heading to open it, or continue.</p>`};
 case "memory":{const w=s.text.split(" ");const h=w.map((x,k)=>hidden.includes(k)?`<span class="h">${esc(x)}</span>`:esc(x)).join(" ");return {h:`<p class="kick">Remember it</p><p class="lead">Say the verse, hide a word, and say it again.</p><div class="mem">${h}<div class="note" style="color:#7b8592;margin-top:.4em">${s.label} · Berean Standard Bible</div></div><div class="tools"><button class="btn" data-act="hide" ${hidden.length>=w.length?"disabled":""}>Hide a word</button><button class="btn" data-act="showall">Show all</button></div><p class="note">${hidden.length} of ${w.length} words hidden</p>`}}
 case "week":{const on=store.get(s.id,false);return {h:`<p class="kick">This week</p><div class="panel"><h2>${s.title}</h2>${rich(s.html)}</div><div class="tools"><button class="btn${on?" on":""}" data-act="week" data-id="${s.id}" aria-pressed="${on}">${on?"I’ll try this ✓":"I’ll try this"}</button></div><p class="note">This step is never graded. It stays on your phone.</p>`}}
 case "done":{const d=doneMap();if(!d[CURN]){d[CURN]=Date.now();store.set("nol.done",d)}const nx=nextSession(),ok=nx&&available(nx.num),sd=stageDone(IT.stage);
  return {h:`<p class="kick">Session complete</p>${ring(sd,IT.of)}<h1>Session ${CURN} complete</h1>${s.lit?`<p class="note" style="color:var(--gold)">${s.lit}</p>`:""}<p class="lead">${rich(s.lead)}</p><div class="panel"><p><b style="color:var(--gold)">Next:</b> ${nx?`Session ${nx.num}, ${esc(nx.title)}${built(nx.num)?"":" (coming in a later version)"}`:"You have reached the end of the course."}</p></div>`,
   nextHTML:ok?`<button class="btn primary" data-go="#/s/${nx.num}">Next session ›</button>`:`<button class="btn primary" data-go="#/stage/${IT.stage.n}">Back to ${esc(IT.stage.name)}</button>`}}
 }
}
function render(){head.innerHTML=strip();const s=S[i],v=view(s);main.innerHTML=v.h;
 const pos=store.get("nol.pos",{});pos[CURN]=i;store.set("nol.pos",pos);
 foot.innerHTML=`<div class="foot">${i>0?'<button class="btn" data-act="back">‹ Back</button>':""}${v.nextHTML||`<button class="btn primary" data-act="next" ${v.lock?"disabled":""}>${v.next||"Continue ›"}</button>`}</div>`;window.scrollTo(0,0)}
function pick(k){const s=S[i];if(s.t==="reflect"){picked[i]=k;render();return}
 if(s.t==="q"&&!solved[i]){if(k===s.ans)solved[i]=true;else{(picked[i]=picked[i]||[]).push(k);againShown[i]=true}render()}}
function ctx(name){const c=META.ctx[name];const rows=CUR.bsb[c.key].map(([ch,v,t])=>{const inb=c.bold.some(([a,b,x,y])=>(ch>a||ch===a&&v>=b)&&(ch<x||ch===x&&v<=y));return `<sup>${v}</sup>${inb?"<b>"+esc(t)+"</b>":esc(t)}`}).join(" ");overlay(c.title,`<div>${rows}</div>`)}

/* ---------- routing ---------- */
function route(){closeOv();closeMap();resetArm=false;const p=location.hash.replace(/^#\/?/,"").split("/");
 if(p[0]==="s"&&p[1]){if(available(p[1]))return openSession(p[1]);location.replace("#/");return}
 if(p[0]==="stage"&&D.stages[+p[1]-1])return showStage(+p[1]);
 if(p[0]==="ref"&&p[1])return showPage(p[1]);
 if(p[0]==="ref")return showRefs();
 if(p[0]==="settings")return showSettings();
 showHome()}
function rerender(){if(CUR)render();else route()}
window.addEventListener("hashchange",route);
const go=h=>{if(location.hash===h)route();else location.hash=h};

/* ---------- events ---------- */
document.addEventListener("click",e=>{
 const r=e.target.closest(".sref");if(r){const v=refVerses(r.dataset.ref);if(v)overlay(r.dataset.ref,versesHTML(v));return}
 const x=e.target.closest(".x");if(x){x.closest("#ov")?closeOv():closeMap();return}
 if(e.target.id==="ov"){closeOv();return}if(e.target.id==="map"){closeMap();return}
 const tb=e.target.closest("[data-tab]");if(tb){storyMap(tb.dataset.tab);return}
 const g=e.target.closest("[data-go]");if(g){go(g.dataset.go);return}
 if(e.target.closest("#back")){go(backBtn.dataset.href);return}
 const o=e.target.closest("[data-pick]");if(o){pick(+o.dataset.pick);return}
 const q=e.target.closest("[data-seq]");if(q){const k=+q.dataset.seq,got=seq[i]=seq[i]||[];if(k===got.length){got.push(k);seqMiss[i]=false}else seqMiss[i]=true;render();return}
 const tsb=e.target.closest("[data-ts]");if(tsb&&!tsb.closest("#tsm")){store.set("nol.ts",+tsb.dataset.ts);tsApply();showSettings();return}
 const pc=e.target.closest("[data-pace]");if(pc){store.set("nol.pace",+pc.dataset.pace);showSettings();return}
 const dy=e.target.closest("[data-day]");if(dy){let d=store.get("nol.days",["MO","WE","FR"]);const c=dy.dataset.day;d=d.includes(c)?d.filter(z=>z!==c):[...d,c];store.set("nol.days",d);showSettings();return}
 const a=e.target.closest("[data-act]");if(!a)return;const act=a.dataset.act;
 if(act==="next"){if(i<S.length-1){i++;hidden=[];render()}}
 else if(act==="back"){i=Math.max(0,i-1);hidden=[];render()}
 else if(act==="ctx")ctx(a.dataset.ctx);
 else if(act==="map")storyMap();
 else if(act==="hl"){store.set("nol.hl",!hl());render()}
 else if(act==="hl2"){store.set("nol.hl",!hl());showSettings()}
 else if(act==="reveal"){revealed[i]=true;render()}
 else if(act==="sequndo"){(seq[i]||[]).pop();seqMiss[i]=false;render()}
 else if(act==="hide"){const w=S[i].text.split(" ");const left=w.map((_,k)=>k).filter(k=>!hidden.includes(k));if(left.length){hidden.push(left[Math.floor(Math.random()*left.length)]);render()}}
 else if(act==="showall"){hidden=[];render()}
 else if(act==="week"){const id=a.dataset.id;store.set(id,!store.get(id,false));render()}
 else if(act==="ics")makeICS();
 else if(act==="review"){store.set("nol.review",!review());showSettings()}
 else if(act==="reset"){if(!resetArm){resetArm=true;showSettings();return}["nol.done","nol.pos","nol.last"].forEach(store.del);resetArm=false;go("#/")}
});
document.addEventListener("change",e=>{if(e.target.id==="rtime")store.set("nol.time",e.target.value)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("#ov"))closeOv();else closeMap();return}
 if(e.target.classList&&e.target.classList.contains("sref")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.target.click();return}
 if($("#ov")||$("#map")||!CUR||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.key==="ArrowRight"){const b=foot.querySelector('[data-act="next"]');if(b&&!b.disabled)b.click()}
 if(e.key==="ArrowLeft"){const b=foot.querySelector('[data-act="back"]');if(b)b.click()}});
const tsApply=()=>document.documentElement.style.setProperty("--ts",store.get("nol.ts",1));
$("#aa").addEventListener("click",e=>{e.stopPropagation();if($("#tsm")){$("#tsm").remove();return}const m=document.createElement("div");m.className="ov tsm";m.id="tsm";const cur=store.get("nol.ts",1);m.innerHTML=`<div class="panel2" role="dialog" aria-label="Text size">${TS.map(([n,v])=>`<button data-ts="${v}" class="${v===cur?"sel":""}" style="font-size:${Math.round(18*v)}px">Aa ${n}</button>`).join("")}</div>`;m.addEventListener("click",ev=>{ev.stopPropagation();const b=ev.target.closest("[data-ts]");if(b){store.set("nol.ts",+b.dataset.ts);tsApply();rerender()}m.remove()});document.body.append(m)});
$("#ver").textContent="v"+D.version;
store.set("nol.seen0",store.get("nol.seen",0));store.set("nol.seen",Date.now());
tsApply();route();
if("serviceWorker" in navigator&&location.protocol==="https:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(()=>{}));
}
