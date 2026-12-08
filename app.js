const $=s=>document.querySelector(s),app=$('#app');
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let scores=store.get('scores',{}),rate=store.get('rate',0.9),flt=store.get('flt',{level:'All',cat:'All'});
let run=0,rec=null,voice=null;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS='speechSynthesis' in window;
function pickVoice(){const v=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));voice=v.find(x=>/en-(US|GB)/i.test(x.lang))||v[0]||null}
if(TTS){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
const say=t=>new Promise(r=>{if(!TTS)return r();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';if(voice)u.voice=voice;u.rate=rate;u.onend=u.onerror=()=>r();speechSynthesis.speak(u)});
function stop(){run++;if(TTS)speechSynthesis.cancel();if(rec){try{rec.abort()}catch(e){}rec=null}}
const words=t=>t.toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean);
const uniq=a=>[...new Set(a)];

function route(){stop();const h=location.hash||'#/';
 $('#n1').className=h.startsWith('#/meet')?'':'on';$('#n2').className=h.startsWith('#/meet')?'on':'';
 if(h.startsWith('#/d/'))return dialogue(h.slice(4));
 if(h.startsWith('#/meet'))return meet();
 list()}
addEventListener('hashchange',route);

function list(){
 const lv=['All','Beginner','Intermediate','Advanced'],cats=['All',...uniq(DIALOGUES.map(d=>d.cat))];
 const opt=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${x}</option>`).join('');
 const rows=DIALOGUES.filter(d=>(flt.level==='All'||d.level===flt.level)&&(flt.cat==='All'||d.cat===flt.cat));
 app.innerHTML=`<p class="note">Pick a dialogue. Listen first, then play one role and speak the lines.</p>
 <div class="row"><select id="fl" aria-label="Level">${opt(lv,flt.level)}</select><select id="fc" aria-label="Topic">${opt(cats,flt.cat)}</select></div>`+
 (rows.length?rows.map(d=>`<a class="item" href="#/d/${d.id}">${scores[d.id]!=null?`<span class="sc">${scores[d.id]}%</span>`:''}<b>${d.title}</b><small>${d.level}, ${d.cat}</small></a>`).join(''):'<p class="note">No dialogue matches. Choose another level or topic.</p>');
 $('#fl').onchange=e=>{flt.level=e.target.value;store.set('flt',flt);list()};
 $('#fc').onchange=e=>{flt.cat=e.target.value;store.set('flt',flt);list()}}

function dialogue(id){
 const d=DIALOGUES.find(x=>x.id===id);if(!d){location.hash='#/';return}
 app.innerHTML=`<p><a href="#/">&larr; All dialogues</a></p><h2 style="margin:4px 0">${d.title}</h2><p class="note">${d.level}, ${d.cat}${scores[id]!=null?`. Best score: ${scores[id]}%`:''}</p>
 <div id="lines">${d.lines.map((t,i)=>`<div class="ln ${i%2?'b':''}" id="l${i}"><small>${d.roles[i%2]}</small><div class="bub">${t}</div><div class="fb" id="fb${i}"></div></div>`).join('')}</div>
 <div class="row"><button id="ls">Listen to all</button><button id="p0">Practice as ${d.roles[0]}</button><button id="p1">Practice as ${d.roles[1]}</button><button class="g" id="st">Stop</button></div>
 <label class="note">Speed: <input type="range" id="sp" min="0.5" max="1.2" step="0.1" value="${rate}"></label>
 <p class="note">${SR?'The microphone checks your speech. Allow microphone access when asked.':'Voice check needs Chrome or Edge. In this browser you can still listen and read aloud.'}</p>`;
 $('#sp').oninput=e=>{rate=+e.target.value;store.set('rate',rate)};
 $('#st').onclick=()=>{stop();mark(-1)};
 $('#ls').onclick=()=>listen(d);$('#p0').onclick=()=>practice(d,0);$('#p1').onclick=()=>practice(d,1)}

function mark(i){document.querySelectorAll('.ln').forEach((e,k)=>e.classList.toggle('now',k===i));const e=$('#l'+i);if(e)e.scrollIntoView({block:'center',behavior:'smooth'})}
async function listen(d){stop();const t=run;for(let i=0;i<d.lines.length;i++){if(t!==run)return;mark(i);await say(d.lines[i])}mark(-1)}
async function practice(d,me){stop();const t=run,got=[];
 document.querySelectorAll('.fb').forEach(e=>e.innerHTML='');
 for(let i=0;i<d.lines.length;i++){if(t!==run)return;mark(i);
  if(i%2!==me){await say(d.lines[i]);continue}
  const s=await hear(d.lines[i],i,t);if(t!==run)return;got.push(s)}
 mark(-1);const avg=got.length?Math.round(got.reduce((a,b)=>a+b,0)/got.length):0;
 if(avg>(scores[d.id]||0)){scores[d.id]=avg;store.set('scores',scores)}
 $('#lines').insertAdjacentHTML('beforeend',`<p class="note"><b>Finished. Your score: ${avg}%.</b> Try the other role, or choose a new dialogue.</p>`)}

function hear(text,i,t){return new Promise(res=>{const box=$('#fb'+i),tw=words(text);
 const done=s=>res(s);
 const showRes=said=>{const hs=new Set(words(said)),hit=tw.filter(w=>hs.has(w)).length,pct=Math.round(100*hit/tw.length);
  const html=text.split(' ').map(w=>{const n=words(w)[0];return !n||hs.has(n)?`<span class="ok">${w}</span>`:`<span class="bad">${w}</span>`}).join(' ');
  box.innerHTML=`${pct}% &nbsp;${html}<br><button class="g" id="rt">Try again</button><button id="nx">Next</button>`;
  $('#rt').onclick=go;$('#nx').onclick=()=>done(pct)};
 const go=()=>{
  if(!SR){box.innerHTML='Read this line aloud, then <button id="nx">Next</button>';$('#nx').onclick=()=>done(0);return}
  box.innerHTML='<b>Speak now...</b>';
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
route();
