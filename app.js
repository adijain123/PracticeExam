const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),range=n=>Array.from({length:n},(_,i)=>i),letters='ABCDE',names=['Reasoning','Quantitative Aptitude & DI','English Language','General Awareness','Descriptive English'],mins=[45,45,15,30,45],sizes=[50,50,20,50,3],years=[2026,2025,2024,2023,2022,2021]
let a,s,i,review=false,live=false,start,bank
const label=y=>'Grade A Mode Test '+(y?2027-y:7),read=k=>JSON.parse(localStorage.getItem(k)||'null'),historyList=()=>read('attempts')||[],btn=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>'
function view(id){main.replaceChildren($('#'+id).content.cloneNode(true));scrollTo(0,0)}
function popup(t,f){modal.innerHTML=t+'<hr><div class=row>'+btn('Close','modal.close()')+(f?btn('Confirm','modal.close();'+f,'go push'):'')+'</div>';modal.showModal()}
function leave(){if(live){tick();if(live)save()}live=false}
function home(){leave();view('library');$('#list').innerHTML=[...years.slice(1),0].map(y=>'<section><span class=badge>0'+(y?2027-y:7)+'</span><div><b>'+label(y)+'</b><br><small>173 questions · 180 min · 200 marks</small></div><span class=push>'+(historyList().some(t=>t.y===y)?'Attempted':'')+'</span>'+btn('Start test →','intro('+y+')')+'</section>').join('');let r=read('active');if(r)main.insertAdjacentHTML('afterbegin','<section>Timer running · '+label(r.y)+btn('Resume','resume()','go push')+'</section>')}
const info='<h2>Exam pattern</h2>'+names.map((n,j)=>'<p>'+n+' · '+sizes[j]+' Q · '+mins[j]+' min</p>').join('')+'Paper I scores +1 per correct answer, −⅓ per error and zero for blanks. Paper II has two essays and a précis worth 10 each, self-assessed. No assumed cutoffs or normalization.'
function rules(){popup(info)}
function intro(y){if(read('active'))return popup('Resume or submit your current test first. The timer continues while away.','resume()')
popup(info+'<p>'+(y?'150 adapted Grade B questions':'150 questions mixed across six papers')+' plus 20 original maths questions and three writing prompts. Scroll through source pages for shared directions. Answers save on selection, including flagged answers. Sections lock when time expires or you finish them. The clock keeps running if you leave.</p>Confirm to begin.','begin('+y+')')}
function extra(j,y){
let x=2+Math.floor(j/5)+(y||2020)%7,t=10*x,k=j%5
let [q,v,e]=[
['A deposit of ₹'+t*100+' earns 8% simple interest yearly. Find interest in 3 years.',t*24,'Simple interest uses the original principal each year. Multiply ₹'+t*100+' by 0.08 and then by 3. Do not compound.'],
['Daily account openings were '+[t,t+4,t+8,t+12,t+16].join(', ')+'. Find the mean.',t+8,'The five values are equally spaced. Pair first with last and second with fourth. Both pairs average the middle value, so the overall mean equals it.'],
['A train '+t*4+' m long crosses a pole in 8 seconds. Find its speed in km/h.',x*18,'Distance equals train length. Divide '+t*4+' by 8 for metres per second, then multiply by 18/5 to convert to km/h.'],
['Two teams divide '+t*7+' files in ratio 3 : 4. How many does the larger team get?',t*4,'There are seven equal parts. Each contains '+t+' files. The larger team gets four of those parts.'],
['An item sells for ₹'+t*12+' at 20% profit. Find its cost price.',t*10,'Selling price represents 120% of cost. Divide the sale value by 1.2. Subtracting 20% of selling price would use the wrong base.']
][k],c=(j*3+x)%5
return {q,o:range(5).map(h=>v+(h-c)*x),c:letters[c],e:e+' Result = '+v+'.'}}
function make(y){return sizes.map((size,b)=>range(size).map(j=>{
if(b===4)return {q:['Write a short essay on '+['consumer trust in digital payments','financial literacy in schools','credit access for small firms','women and financial inclusion','green banking','cash in a digital economy','rural banking'][y?y-2020:0]+'.','Discuss the benefits and risks of automation in public services.','Give a title and shorten this passage to about one third of its length.\n\nA bank may open a branch in every village and still find that many residents rely on informal lenders. A nearby building removes the cost of travel, but it does little to remove the uncertainty of a first visit. Customers may worry about unfamiliar forms, unexpected charges or the embarrassment of asking for help. Some branches have begun holding small meetings in local languages where staff demonstrate a transaction and explain how to report an error. These conversations also reveal practical problems, such as opening hours that conflict with the working day. When banks respond to this feedback, they turn physical access into a service people can use with confidence.'][j]}
if(b===1&&j>=30)return extra(j-30,y)
let z=y||years[(Math.floor(j/10)+b)%6],n=[z===2026?141:111,z===2026?111:81,z===2026?81:171,1][b]+j
if(z===2025&&n===125)n=161
return {...db[z][n],n,y:z}
}))}
function begin(y){a={y,end:Date.now()+2700000,s:0,i:0,ans:{},flags:{},time:{}};localStorage.active=JSON.stringify(a);resume()}
function resume(){a=read('active');bank=make(a.y);s=a.s;i=a.i;review=false;live=true;start=Date.now();view('exam');if(tick())draw()}
const key=(b=s,j=i)=>b+'-'+j
function save(){if(!live)return;let now=Date.now(),k=key();a.time[k]=(a.time[k]||0)+Math.max(0,Math.min(now,a.end)-start);start=now;a.s=s;a.i=i;localStorage.active=JSON.stringify(a)}
function tick(){if(!live)return false
if(Date.now()>=a.end){advance(true);return false}
let t=Math.ceil((a.end-Date.now())/1000);$('#clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');return true}
setInterval(tick,500);window.addEventListener('pagehide',save)
function advance(auto=false){modal.close();save();if(s===4)return finish();s++;i=0;a.end=(auto?a.end:Date.now())+mins[s]*60000;save();if(tick())draw()}
function finish(){save();live=false;a.date=new Date().toLocaleString();localStorage.attempts=JSON.stringify([a,...historyList()].slice(0,40));localStorage.removeItem('active');report(0)}
function jump(j){if(!review&&!tick())return;save();i=j;save();draw()}
function choose(v){if(review||!tick())return;a.ans[key()]=v;save();palette();document.querySelectorAll('.choice').forEach(b=>b.classList.toggle('on',b.dataset.letter===v))}
function palette(){let total=bank[s].filter((_,j)=>a.ans[key(s,j)]).length
$('#count').textContent=total+' of '+sizes[s]+' answered'
$('#nums').innerHTML=bank[s].map((q,j)=>{let k=key(s,j),v=a.ans[k];return btn((j+1)+(a.flags[k]?'•':''),'jump('+j+')',(review&&v&&q.c&&v!==q.c?'bad':!review&&a.flags[k]?'flag':v?'on':'')+(i===j?' current':''))}).join('')}
function safe(t){let el=document.createElement('span');el.textContent=t;return el.innerHTML}
function draw(){
scrollTo(0,0)
let q=bank[s][i],v=a.ans[key()]||'',k=key()
$('#title').textContent=label(a.y)+' / '+names[s]
$('#actions').innerHTML=review?btn('Back to results','report('+reviewIndex+')'):btn(s===4?'Submit test':'Finish section','confirmEnd()','go')+(s<4?'<hr>'+btn('Submit entire test','confirmEnd(true)'):'')
palette()
$('#question').innerHTML='<div class=row><b>Question '+(i+1)+' / '+sizes[s]+'</b><small class=push>'+(s===4?'10 marks':'+1 / −⅓ marks')+'</small></div>'+
(q.d?'<div class="directions"><b>Directions</b><div>'+safe(q.d)+'</div></div>':'')+
(q.fig||[]).map(f=>'<img class="figure" alt="Supporting data" src="'+f+'">').join('')+
'<div class="stem">'+safe(q.q)+'</div>'+
(q.o?q.o.map((o,j)=>{let l=letters[j];return '<button data-letter="'+l+'" class="choice '+(review&&l===q.c?'on':l===v?review?'bad':'on':'')+'" '+(review?'disabled':'onclick="choose(this.dataset.letter)"')+'><span>'+l+'</span>'+safe(o)+'</button>'}).join(''):'')+
(s===4?'<textarea placeholder="Type your response here"></textarea><small id=words></small>':(review?'':'<p>'+btn('Clear response',"choose('')")+'</p>'))+
'<div class=row>'+(i?btn('Previous','jump(i-1)'):'')+(review?'':btn(a.flags[k]?'Unflag':'Mark for review','flag()'))+(i<sizes[s]-1?btn(review?'Next':'Save & next','jump(i+1)','go push'):'')+'</div>'+
(review?'<hr><b>'+ (s===4?'Self-review':('Your answer '+(v||'—')+' · Correct answer '+q.c+' — '+safe(q.o[letters.indexOf(q.c)])))+'</b> · '+Math.round((a.time[k]||0)/1000)+'s<p id=reason></p>'+(q.p?btn('Explain with local AI','explain(this)'):''):'')
if(s===4){let t=$('textarea');t.value=v;t.readOnly=review;let count=()=>$('#words').textContent=(t.value.match(/\S+/g)||[]).length+' words';count();t.oninput=()=>{if(tick()){a.ans[k]=t.value.trim();count();save();palette()}}}
if(review)$('#reason').textContent=q.e|| (s===4?(i===2?'Model précis — Beyond proximity\nNearby branches alone cannot guarantee financial inclusion. Local demonstrations and clear information help people overcome uncertainty, while listening to customers allows banks to adapt services to their everyday needs.':'State your position, develop two arguments with concrete examples, address an objection and close with a practical recommendation.'):notes[q.y+'-'+q.n]||'The correct option is highlighted in green. Detailed generation requires a local vision model.')
}
function flag(){if(tick()){a.flags[key()]=!a.flags[key()];save();palette()}}
function confirmEnd(all){popup(all||s===4?'Submit the whole test now? All remaining questions will be blank.':'Lock this section and start '+names[s+1]+' now?',all||s===4?'finish()':'advance()')}
async function explain(b){let target=$('#reason');b.disabled=true;target.textContent='Reading source pages…'
try{if(location.protocol==='file:')throw Error()
target.textContent='AI explanation · verify against the source key\n'+await (await fetch('/explain',{method:'POST',headers:{'x-study':'1'},body:JSON.stringify(bank[s][i])})).text()}catch{target.textContent='Use the Node server and a local Ollama vision model for AI explanations.'}b.disabled=false}
function historyView(){leave();main.innerHTML='<h2>Attempts</h2>'+(historyList().map((r,j)=>'<section>'+label(r.y)+' · '+r.date+btn('View analysis','report('+j+')','push')+'</section>').join('')||'No submitted tests yet.')}
let reviewIndex
function inspect(j){s=j;i=0;review=true;view('exam');draw()}
function report(index){reviewIndex=index;a=historyList()[index];bank=make(a.y);view('report')
let right=0,wrong=0,weak=Infinity,focus
$('#breakdown').innerHTML=bank.map((items,j)=>{
let r=0,w=0,time=0,slow=0,long=0
items.forEach((q,h)=>{let k=key(j,h),v=a.ans[k],t=a.time[k]||0;time+=t;if(t>long){long=t;slow=h+1}if(v)j===4||v===q.c?r++:w++})
if(j<4){right+=r;wrong+=w;if((r-w/3)/items.length<weak){weak=(r-w/3)/items.length;focus=names[j]}}
return '<section><div><b>'+names[j]+'</b><br>'+(j===4?r+' written':r+' correct · '+w+' wrong · '+(items.length-r-w)+' blank · '+(r-w/3).toFixed(2)+' marks')+'<br><small>'+Math.round(time/1000)+'s tracked'+(slow?' · Longest Q'+slow+' ('+Math.round(long/1000)+'s)':'')+'</small></div>'+btn('Review answers','inspect('+j+')','push')+btn('Study section','prepare('+j+')')+'</section>'}).join('')
$('#summary').innerHTML=label(a.y)+' · '+a.date+'<h1>'+(right-wrong/3).toFixed(2)+' / 170</h1>Paper I · '+right+' correct · '+wrong+' wrong · '+(170-right-wrong)+' skipped · '+Math.round(100*right/(right+wrong||1))+'% accuracy<p>Penalty '+(wrong/3).toFixed(2)+' marks. '+(right===170?'Full marks.':right+wrong?'Review '+focus+' first. It has the lowest net percentage. Rework slow questions before checking the key.':'Attempt a section to identify areas for improvement.')+'</p>'
$('#writing').innerHTML='<b>Paper II · Self-assessment / 30</b><p>For each response allow 4 marks for relevant content and accuracy, 3 for organisation and 3 for grammar and clarity. For the précis, check the title, length and fidelity to the passage. Writing marks are separate.</p>'}
const notes={
'2025-1':'Gobind Behari Lal shared the 1937 reporting prize for coverage of science. The decisive clues are science journalism and the award year, rather than literary fame.',
'2021-28':'Cartography combines measurement with graphic design to represent geographic information on maps. Surveying collects measurements, while cartography converts them into readable maps.',
'2021-35':'White-label ATMs are owned and operated by non-bank entities. The ownership clue separates them from bank-branded terminals where a vendor only provides infrastructure.',
'2022-6':'The Louvre stands on the right bank of the Seine in Paris. The question asks for the country, so select France.',
'2023-14':'India participates in OECD initiatives as a key partner. Participation differs from full membership, which is what the negative wording asks about.',
'2024-1':'At the time of the paper Alcaraz had won the US Open, Wimbledon and Roland Garros. That leaves the Australian Open.',
'2026-50':'Chabahar lies on the Gulf of Oman in southeastern Iran. India participates in developing the port, but the location determines the answer.'}
home()

