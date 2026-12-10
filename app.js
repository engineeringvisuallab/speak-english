const $=s=>document.querySelector(s),app=$('#app');
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let scores=store.get('scores',{}),cs=store.get('course',{}),gs=store.get('gs',{}),hide=store.get('hide',false),rate=store.get('rate',0.9),flt=store.get('flt',{level:'All',cat:'All'});
let run=0,rec=null,voice=null;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS='speechSynthesis' in window;
function pickVoice(){const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));voice=v.find(x=>/en-(US|GB)/i.test(x.lang))||v[0]||null}
if(TTS){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
const say=t=>new Promise(r=>{if(!TTS)return r();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(voice)u.voice=voice;u.rate=rate;u.onend=u.onerror=()=>r();speechSynthesis.speak(u)});
function stop(){run++;if(TTS)speechSynthesis.cancel();if(rec){try{rec.abort()}catch(e){}rec=null}}
const words=t=>t.toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean);
const uniq=a=>[...new Set(a)];
const plain=t=>t.replace(/\{([^}]*)\}/g,(m,b)=>b.split('~')[0].split('|')[0]);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

function route(){stop();app.classList.remove('in');void app.offsetWidth;app.classList.add('in');const h=location.hash||'#/';
 document.body.classList.toggle('home',h==='#/'||h==='');$('#n1').className=/^#\/(meet|drill|course)/.test(h)?'':'on';$('#n4').className=h.startsWith('#/course')?'on':'';$('#n2').className=h.startsWith('#/meet')?'on':'';$('#n3').className=h.startsWith('#/drill')?'on':'';
 if(h.startsWith('#/d/')){const p=h.slice(4).split('/');return dialogue(p[0],p[1]==='g')}
 if(h.startsWith('#/course'))return course(h.slice(9));
 if(h.startsWith('#/drill'))return drill();
 if(h.startsWith('#/meet'))return meet();
 list()}
addEventListener('hashchange',route);

const ICON={'Daily life':'\u{1F4AC}','Food':'\u{1F35C}','Travel':'\u2708\uFE0F','Shopping':'\u{1F6CD}\uFE0F','Health':'\u{1FA7A}','Work':'\u{1F4BC}','Site visit':'\u{1F3D7}\uFE0F','Client meeting':'\u{1F91D}','Presentation':'\u{1F4CA}'};
const ring=(p,l)=>`<span class="ring" style="--p:${p}" title="${l||''}"><b>${p}</b></span>`;
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const w=document.createElement('div');w.className='cf';
 for(let i=0;i<48;i++){const e=document.createElement('i');e.style.cssText=`--x:${Math.random()*100}vw;--r:${Math.random()*720-360}deg;--d:${1.6+Math.random()*1.4}s;--w:${6+Math.random()*6}px;--c:${['#8b6bff','#22d3ee','#ff6fae','#ffd166','#4ade80'][i%5]}`;w.appendChild(e)}
 document.body.appendChild(w);setTimeout(()=>w.remove(),3600)}
function list(){
 const lv=['All','Beginner','Intermediate','Advanced'],topics=uniq(DIALOGUES.map(d=>d.cat)),cats=['All',...topics];
 const opt=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('');
 const sp=DIALOGUES.filter(d=>scores[d.id]!=null).length,gd=DIALOGUES.filter(d=>gs[d.id]!=null).length;
 const mq=[...topics.map(t=>(ICON[t]||'')+' '+t),'Beginner','Intermediate','Advanced'];
 const F=[['\u{1F399}\uFE0F','Speak out loud','Play a role in a real conversation. Your voice is checked line by line.','#/d/'+DIALOGUES[0].id],['\u{1F393}','Engineering grammar course','Step-by-step lessons built on site visits, client meetings and presentations.','#/course'],['\u26A1','Ten-question drill','Fast mixed questions from every dialogue. Beat your best score.','#/drill']];
 app.innerHTML=`<section class="hero2"><div class="hl"><span class="pill"><i></i>Speaking and grammar, in one place</span>
 <h2>Speak English<br>with <em id="rw">confidence</em>.</h2>
 <p>Practice real conversations out loud, fix your grammar with instant explanations, and watch your scores climb.</p>
 <div class="cta"><a class="btn" href="#/d/${DIALOGUES[0].id}">Start speaking</a><a class="btn g" href="#/course">Start the course</a></div>
 <div class="stats"><div><b data-n="${DIALOGUES.length}">0</b><small>dialogues</small></div><div><b data-n="${sp}">0</b><small>spoken</small></div><div><b data-n="${gd}">0</b><small>grammar done</small></div></div></div>
 <div class="mockw"><div class="mock gb"><div class="mh"><span class="wave"><i></i><i></i><i></i><i></i><i></i></span><b>Live practice</b></div><div id="mk"></div></div></div></section>
 <div class="mq rv"><div>${[...mq,...mq].map(x=>`<span>${x}</span>`).join('')}</div></div>
 <section class="feats">${F.map((f,k)=>`<a class="feat gb sp rv" style="--i:${k}" href="${f[3]}"><span class="fi">${f[0]}</span><b>${f[1]}</b><p>${f[2]}</p></a>`).join('')}</section>
 <h3 class="sh rv">All dialogues</h3>
 <div class="row"><select id="fl" aria-label="Level">${opt(lv,flt.level)}</select><select id="fc" aria-label="Topic">${opt(cats,flt.cat)}</select></div><div id="cards"></div>`;
 const cards=()=>{const rows=DIALOGUES.filter(d=>(flt.level==='All'||d.level===flt.level)&&(flt.cat==='All'||d.cat===flt.cat));
  $('#cards').innerHTML=rows.length?rows.map((d,k)=>`<a class="item sp" style="--i:${k}" href="#/d/${d.id}"><span class="ic">${ICON[d.cat]||'\u{1F4AC}'}</span><span class="tx"><b>${d.title}</b><span class="chip">${d.level}</span><small>${d.cat}</small></span><span class="rg">${scores[d.id]!=null?ring(scores[d.id],'Speaking score'):''}${gs[d.id]!=null?ring(gs[d.id],'Grammar score'):''}</span></a>`).join(''):'<p class="note">No dialogue matches. Choose another level or topic.</p>'};
 cards();
 $('#fl').onchange=e=>{flt.level=e.target.value;store.set('flt',flt);cards()};
 $('#fc').onchange=e=>{flt.cat=e.target.value;store.set('flt',flt);cards()};
 startMock();countUp();reveal()}

function startMock(){
 const S=[['Where are you from?',0],["I'm from Bangladesh. And you?",1],['Canada! Your English sounds great.',0],['Thank you. I practise every day.',1]],mk=$('#mk');let i=0;
 const step=()=>{if($('#mk')!==mk)return;
  if(i>=S.length){setTimeout(()=>{if($('#mk')===mk){mk.innerHTML='';i=0;step()}},2600);return}
  const [t,s]=S[i++];mk.insertAdjacentHTML('beforeend',`<div class="ln ${s?'b':''}"><div class="bub"><span class="typing"><i></i><i></i><i></i></span></div></div>`);
  const el=mk.lastElementChild;setTimeout(()=>{if($('#mk')!==mk)return;el.querySelector('.bub').textContent=t;setTimeout(step,900)},900)};
 step();
 const W=['confidence','fluency','clarity','courage'],rw=$('#rw');let w=0;
 const rot=()=>{if($('#rw')!==rw)return;rw.style.opacity=0;setTimeout(()=>{if($('#rw')!==rw)return;w=(w+1)%W.length;rw.textContent=W[w];rw.style.opacity=1;setTimeout(rot,2200)},350)};
 setTimeout(rot,2200)}
function countUp(){document.querySelectorAll('[data-n]').forEach(e=>{const n=+e.dataset.n,t0=performance.now();
 const f=t=>{if(!e.isConnected)return;const p=Math.min(1,(t-t0)/900);e.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
function reveal(){const els=document.querySelectorAll('.rv');
 if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('vis'));return}
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vis');io.unobserve(x.target)}}),{threshold:.15});els.forEach(e=>io.observe(e))}

function dialogue(id,g){
 const d=DIALOGUES.find(x=>x.id===id);if(!d){location.hash='#/';return}
 const head=`<p><a href="#/">&larr; All dialogues</a></p><h2 style="margin:4px 0">${d.title}</h2><p class="note">${d.level}, ${d.cat}</p>
 <nav class="tabs"><a href="#/d/${id}" class="${g?'':'on'}">Speak</a><a href="#/d/${id}/g" class="${g?'on':''}">Grammar</a></nav>`;
 if(g)return grammar(d,head);
 app.innerHTML=head+`<p class="note">${scores[id]!=null?`Best speaking score: ${scores[id]}%. `:''}Listen first, then play one role and speak your lines.</p>
 <div id="lines">${d.lines.map((t,i)=>`<div class="ln ${i%2?'b':''}" id="l${i}" style="--i:${i}"><small>${d.roles[i%2]}</small><div class="bub">${plain(t)}</div><div class="fb" id="fb${i}"></div></div>`).join('')}</div>
 <div class="row"><button id="ls">Listen to all</button><button id="p0">Practice as ${d.roles[0]}</button><button id="p1">Practice as ${d.roles[1]}</button><button class="g" id="st">Stop</button></div>
 <label class="note"><input type="checkbox" id="hd"${hide?' checked':''}> Hide my lines while I practice (tap a hidden line to peek)</label><br>
 <label class="note">Speed: <input type="range" id="sp" min="0.5" max="1.2" step="0.1" value="${rate}"></label>
 <p class="note">${SR?'The microphone checks your speech. Allow microphone access when asked.':'Voice check needs Chrome or Edge. In this browser you can still listen and read aloud.'}</p>`;
 $('#sp').oninput=e=>{rate=+e.target.value;store.set('rate',rate)};
 $('#hd').onchange=e=>{hide=e.target.checked;store.set('hide',hide)};
 $('#lines').onclick=e=>{const b=e.target.closest('.bub');if(b)b.classList.toggle('hid')};
 $('#st').onclick=()=>{stop();mark(-1)};
 $('#ls').onclick=()=>listen(d);$('#p0').onclick=()=>practice(d,0);$('#p1').onclick=()=>practice(d,1)}

function grammar(d,head){
 let n=0,first=0,ans=0;
 const html=d.lines.map((t,i)=>`<div class="ln ${i%2?'b':''}" id="l${i}" style="--i:${i}"><small>${d.roles[i%2]}</small><div class="bub">${t.replace(/\{([^}]*)\}/g,(m,b)=>{const p=b.split('~'),op=p[0].split('|'),k=n++;
  return `<span class="gq" id="g${k}" data-l="${i}" data-c="${esc(op[0])}" data-w="${esc(p[1])}">${shuffle(op).map(x=>`<button class="opt" data-k="${k}" data-v="${esc(x)}">${x}</button>`).join('')}</span>`})}</div><div class="fb"><div id="gm${i}"></div><div id="gw${i}"></div></div></div>`).join('');
 const total=n;
 app.innerHTML=head+`<p class="note">Choose the correct word for each blank. When you choose the right word, you see why it is right and why the other choices are not.</p><div id="lines">${html}</div><div id="end"></div>`;
 $('#lines').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;
  const q=$('#g'+b.dataset.k),l=q.dataset.l,c=q.dataset.c,w=q.dataset.w;
  if(b.dataset.v!==c){b.disabled=true;b.classList.add('bad');q.classList.remove('shake');void q.offsetWidth;q.classList.add('shake');q.dataset.miss=1;$('#gm'+l).innerHTML='<span class="bad">Not quite. Try another word.</span>';return}
  if(!q.dataset.miss)first++;ans++;
  q.outerHTML=`<b class="ok pop">${c}</b>`;$('#gm'+l).innerHTML='';
  $('#gw'+l).insertAdjacentHTML('beforeend',`<div class="why"><b class="ok">Correct.</b> ${w}</div>`);
  if(ans===total){const pct=Math.round(100*first/total);if(pct>=70)confetti();if(pct>(gs[d.id]||0)){gs[d.id]=pct;store.set('gs',gs)}
   $('#end').innerHTML=`<div class="done">${ring(pct)}<div><b>Done!</b><br>${first} of ${total} correct on the first try.</div></div><div class="row"><button id="ag">Play again</button><button class="g" id="ln">Listen to the dialogue</button></div>`;
   $('#ag').onclick=()=>grammar(d,head);$('#ln').onclick=()=>listen(d)}}}

function mark(i){document.querySelectorAll('.ln').forEach((e,k)=>e.classList.toggle('now',k===i));const e=$('#l'+i);if(e)e.scrollIntoView({block:'center',behavior:'smooth'})}
async function listen(d){stop();const t=run;for(let i=0;i<d.lines.length;i++){if(t!==run)return;mark(i);await say(plain(d.lines[i]))}mark(-1)}
async function practice(d,me){stop();const t=run,got=[];
 document.querySelectorAll('.bub').forEach((e,i)=>e.classList.toggle('hid',hide&&i%2===me));
 document.querySelectorAll('.fb').forEach(e=>e.innerHTML='');
 for(let i=0;i<d.lines.length;i++){if(t!==run)return;mark(i);
  if(i%2!==me){await say(plain(d.lines[i]));continue}
  const s=await hear(plain(d.lines[i]),i,t);if(t!==run)return;got.push(s)}
 mark(-1);document.querySelectorAll('.bub').forEach(e=>e.classList.remove('hid'));const avg=got.length?Math.round(got.reduce((a,b)=>a+b,0)/got.length):0;
 if(avg>=70)confetti();if(avg>(scores[d.id]||0)){scores[d.id]=avg;store.set('scores',scores)}
 $('#lines').insertAdjacentHTML('beforeend',`<div class="done">${ring(avg)}<div><b>Finished!</b><br>Try the other role, or choose a new dialogue.</div></div>`)}

function hear(text,i,t){return new Promise(res=>{const box=$('#fb'+i),tw=words(text);
 const done=s=>{const b=$('#l'+i+' .bub');if(b)b.classList.remove('hid');res(s)};
 const showRes=said=>{const hs=new Set(words(said)),hit=tw.filter(w=>hs.has(w)).length,pct=Math.round(100*hit/tw.length);
  const html=text.split(' ').map(w=>{const n=words(w)[0];return !n||hs.has(n)?`<span class="ok">${w}</span>`:`<span class="bad">${w}</span>`}).join(' ');
  box.innerHTML=`${pct}% &nbsp;${html}<br><button class="g" id="rt">Try again</button><button id="nx">Next</button>`;
  $('#rt').onclick=go;$('#nx').onclick=()=>done(pct)};
 const go=()=>{
  if(!SR){box.innerHTML='Read this line aloud, then <button id="nx">Next</button>';$('#nx').onclick=()=>done(0);return}
  box.innerHTML='<span class="wave"><i></i><i></i><i></i><i></i><i></i></span> <b>Listening... speak now</b>';
  let ok=false;rec=new SR();rec.lang='en-US';
  rec.onresult=e=>{ok=true;showRes(e.results[0][0].transcript)};
  const fail=()=>{if(ok||t!==run)return;ok=true;box.innerHTML='I did not hear you. Check the microphone. <button id="rt">Try again</button><button class="g" id="nx">Skip</button>';$('#rt').onclick=go;$('#nx').onclick=()=>done(0)};
  rec.onerror=fail;rec.onend=fail;try{rec.start()}catch(e){fail()}};
 go()})}

function meet(){
 const topics=uniq(DIALOGUES.map(d=>d.cat)).concat(['Free conversation','IELTS speaking','Interview practice','Debate']);
 app.innerHTML=`<p class="note">Fill in the details. Copy the message, or send it on WhatsApp. Paste your Google Meet or Zoom link.</p>
 <div class="row"><select id="mt" aria-label="Topic">${topics.map(x=>`<option>${x}</option>`).join('')}</select><select id="ml" aria-label="Level"><option>All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
 <div class="row"><input type="date" id="md" aria-label="Date"><input type="time" id="mh" aria-label="Time"></div>
 <input id="mk" placeholder="Meeting link (Google Meet, Zoom...)" aria-label="Meeting link">
 <textarea id="mo" readonly aria-label="Message"></textarea>
 <div class="row"><button id="mc">Copy message</button><button class="g" id="mw">Send on WhatsApp</button></div>`;
 const out=()=>{const g=id=>$(id).value||'(to be decided)';
  $('#mo').value=`English Speaking Session\nTopic: ${g('#mt')}\nLevel: ${g('#ml')}\nDate: ${g('#md')}\nTime: ${g('#mh')}\nJoin: ${g('#mk')}\nPlease come ready to speak!`};
 app.querySelectorAll('select,input').forEach(e=>e.oninput=out);out();
 $('#mc').onclick=async()=>{try{await navigator.clipboard.writeText($('#mo').value);$('#mc').textContent='Copied'}catch(e){$('#mo').select();$('#mc').textContent='Select and copy'}};
 $('#mw').onclick=()=>open('https://wa.me/?text='+encodeURIComponent($('#mo').value),'_blank')}

function drill(src,unit){
 const all=[];(src||DIALOGUES.flatMap(d=>d.lines.map(t=>({t,l:d.level})))).forEach(x=>(x.t.match(/\{[^}]*\}/g)||[]).forEach(m=>{const p=m.slice(1,-1).split('~');all.push({t:x.t,m,o:p[0].split('|'),w:p[1],l:x.l})}));
 const qs=src?shuffle(all):shuffle(all).slice(0,10);let i=0,ok=0,best=unit?(cs[unit.id]||0):store.get('drill',0);
 const show=()=>{
  if(i>=qs.length){const pct=Math.round(100*ok/qs.length),nb=pct>best;if(pct>=70)confetti();if(nb){best=pct;if(unit){cs[unit.id]=pct;store.set('course',cs)}else store.set('drill',pct)}
   app.innerHTML=`<div class="done">${ring(pct)}<div><b>${nb?'New best!':'Drill complete!'}</b><br>${ok} of ${qs.length} correct on the first try. Best: ${best}%.</div></div><div class="row"><button id="dg">Play again</button><a class="btn g" href="${unit?'#/course/'+unit.id:'#/'}">${unit?'Back to lesson':'Home'}</a></div>`;
   $('#dg').onclick=()=>drill(src,unit);return}
  const q=qs[i];let miss=0;
  const sent=q.t.replace(/\{[^}]*\}/g,m=>m===q.m?'<span class="gap">_____</span>':plain(m));
  app.innerHTML=`<p><a href="${unit?'#/course/'+unit.id:'#/'}">&larr; ${unit?'Back to lesson':'Home'}</a></p><div class="bar"><i style="width:${100*i/qs.length}%"></i></div><p class="note">Question ${i+1} of ${qs.length}. ${q.l}</p>
  <div class="q">${sent}</div><div class="opts">${shuffle(q.o).map(x=>`<button class="opt big" data-v="${esc(x)}">${x}</button>`).join('')}</div><div id="qm"></div><div id="qw"></div>`;
  $('.opts').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;
   if(b.dataset.v!==q.o[0]){b.disabled=true;b.classList.add('bad');miss=1;$('#qm').innerHTML='<span class="bad">Not quite. Try another word.</span>';const qq=$('.q');qq.classList.remove('shake');void qq.offsetWidth;qq.classList.add('shake');return}
   if(!miss)ok++;document.querySelectorAll('.opt').forEach(x=>x.disabled=true);$('.gap').outerHTML=`<b class="ok pop">${q.o[0]}</b>`;$('#qm').innerHTML='';
   $('#qw').innerHTML=`<div class="why"><b class="ok">Correct.</b> ${q.w}</div><div class="row"><button id="nx">${i+1<qs.length?'Next':'See results'}</button></div>`;
   $('#nx').onclick=()=>{i++;show()}}};
 show()}
function course(id){
 const u=COURSE.find(x=>x.id===id);
 if(!id){const built=COURSE.filter(x=>x.learn).length;
  app.innerHTML=`<p><a href="#/">&larr; Home</a></p><h2 style="margin:4px 0">Engineering English course</h2>
  <p class="note">The grammar you really need on site, with clients and in presentations. ${built} of ${COURSE.length} steps are ready. Work through them in order.</p>
  <div class="how"><div><b>1. Learn</b><small>A short rule with site examples</small></div><div><b>2. Practise</b><small>Questions with instant explanations</small></div><div><b>3. Speak</b><small>Use it in a role-play dialogue</small></div></div>`+
  COURSE.map((c,k)=>{const inner=`<span class="ic">${c.learn?c.icon:'\u{1F512}'}</span><span class="tx"><b>Step ${k+1}: ${c.title}</b><small>${c.sub}</small></span><span class="rg">${cs[c.id]!=null?ring(cs[c.id],'Best score'):(c.learn?'':'<span class="chip">Soon</span>')}</span>`;
   return c.learn?`<a class="item sp" style="--i:${k}" href="#/course/${c.id}">${inner}</a>`:`<div class="soon" style="--i:${k}">${inner}</div>`}).join('');return}
 if(!u||!u.learn){location.hash='#/course';return}
 const k=COURSE.indexOf(u),nx=COURSE[k+1];
 const sec=s=>`<div class="lc gb"><h3>${s.h}</h3>${s.p?`<p>${s.p}</p>`:''}${s.ex?`<ul class="exl">${s.ex.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${s.table?`<table class="tb">${s.table.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`:''}${s.fix?s.fix.map(f=>`<div class="fx"><span class="bad">${f[0]}</span><br><b class="ok">${f[1]}</b></div>`).join(''):''}</div>`;
 app.innerHTML=`<p><a href="#/course">&larr; All steps</a></p><p class="note">Step ${k+1} of ${COURSE.length}${cs[u.id]!=null?'. Best practice score: '+cs[u.id]+'%':''}</p><h2 style="margin:4px 0">${u.title}</h2><p class="note">${u.sub}. Tap an example sentence to hear it.</p>${u.learn.map(sec).join('')}
  <div class="row"><button id="pr">Start practice (${u.ex.length} questions)</button></div><h3 class="sh">Now speak it</h3>
  ${u.dialogues.map(i=>{const d=DIALOGUES.find(x=>x.id===i);return d?`<a class="item sp" href="#/d/${d.id}"><span class="ic">${ICON[d.cat]||''}</span><span class="tx"><b>${d.title}</b><span class="chip">${d.level}</span><small>${d.cat}</small></span></a>`:''}).join('')}
  ${nx&&nx.learn?`<div class="row"><a class="btn" href="#/course/${nx.id}">Next step: ${nx.title}</a></div>`:''}`;
 $('#pr').onclick=()=>drill(u.ex.map(t=>({t,l:u.title})),u)}
app.addEventListener('click',e=>{const li=e.target.closest('.exl li');if(li)say(li.textContent)});
app.addEventListener('pointermove',e=>{const t=e.target.closest('.sp');if(!t)return;const r=t.getBoundingClientRect();t.style.setProperty('--mx',e.clientX-r.left+'px');t.style.setProperty('--my',e.clientY-r.top+'px')});
route();
