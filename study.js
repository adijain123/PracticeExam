const courses=lessonText.split(/\r?\n/).map((l,id)=>{let [b,title,body,example,q,options,c,e]=l.split('|');return {id,b:+b,title,body,example,q,o:options.split(';'),c:+c,e}})
const refs=[
['OpenStax · Venn diagrams','openstax.org/books/contemporary-mathematics/pages/1-3-understanding-venn-diagrams'],
['OpenStax · Percentages and interest','openstax.org/books/elementary-algebra/pages/3-2-solve-percent-applications'],
['Purdue OWL · Agreement','owl.purdue.edu/owl/general_writing/grammar/subject_verb_agreement.html'],
['RBI · Functions','rbi.org.in/Scripts/AboutUsDisplay.aspx'],
['RBI · Monetary policy','www.rbi.org.in/scripts/FS_Overview.aspx?fn=2752'],
['DICGC · Insurance guide','www.dicgc.org.in/guide-to-deposit-insurance'],
['NPCI · UPI','www.npci.org.in/what-we-do/upi/faqs'],
['RBI · NEFT','rbi.org.in/commonman/Upload/English/FAQs/PDFs/FAQNEFT20112026.pdf'],
['MoSPI · CPI series','esankhyiki.mospi.gov.in/catalogue-main/catalogue?product=CPI'],
['PIB · Budget 2026–27','www.pib.gov.in/PressReleasePage.aspx?PRID=2221395&lang=1&reg=6'],
['SEBI · Mandate','www.sebi.gov.in/about-sebi.html'],
['PIB · Latest releases','www.pib.gov.in/AllReleasem.aspx?lang=1&reg=1'],
['Purdue OWL · Arguments','owl.purdue.edu/owl/general_writing/common_writing_assignments/argument_papers/'],
['Purdue OWL · Summarising','owl.purdue.edu/owl/research_and_citation/using_research/quoting_paraphrasing_and_summarizing/index.html']]
const topics=['Reasoning','Quantitative Aptitude','English','General Awareness','Descriptive English'],tracks=topics.map((_,j)=>courses.filter(l=>l.b===j)),studyState=read('meritStudy')||{pass:{},due:{},notes:{},drafts:{},drills:{}}
let subject=0,lessonId=0,drillSet=[],drillIndex=0,writingId=0,writingEnd=0
const book=studyState,keep=()=>localStorage.meritStudy=JSON.stringify(book),dueList=()=>courses.filter(l=>book.due[l.id]<=Date.now()),linkList=ids=>ids.map(i=>'<a href="https://'+refs[i][1]+'" target="_blank" rel="noopener">'+refs[i][0]+' ↗</a>').join(' &nbsp; · &nbsp; ')
function prepare(b=0,id){
if(read('active'))return popup('Your timed mock is still running. Submit it before opening study materials.','resume()')
let entering=!$('#studyBody'),changingSubject=subject!==b
leave();subject=b;let list=tracks[b];lessonId=id??(list.find(l=>!book.pass[l.id])||list[0]).id
if(entering)view('study')
overview();$('#subjects').innerHTML=topics.map((t,j)=>btn(t,'prepare('+j+')',j===b?'on':'')).join('')
if(entering)$('#studyBody').innerHTML='<div class="studyLayout"><article class="syllabus"><input placeholder="Search all lessons" aria-label="Search all lessons" oninput="menu(this.value)"><div id="topics"></div></article><article class="reading" id="reading"></article></div>'
if(changingSubject)$('#studyBody input').value=''
menu(changingSubject?'':$('#studyBody input').value);lesson()
}
function overview(){
let done=Object.keys(book.pass).length,due=dueList()
$('#overview').innerHTML='<div>'+done+' of '+courses.length+' lessons passed · '+due.length+' due for revision</div><progress value="'+done+'" max="'+courses.length+'"></progress><div class=row>'+btn('Study plan','planView()')+btn('Current affairs','briefs()')+btn('My notebook','notebook()')+(due.length?btn('Revise next','prepare('+due[0].b+','+due[0].id+')'):'')+btn(subject===4?'Writing desk':'Section practice',subject===4?'desk(0)':'drillStart()','push')+'</div>'
}
function menu(filter=''){$('#topics').innerHTML=(filter?courses.filter(l=>(l.title+' '+l.body).toLowerCase().includes(filter.toLowerCase())):tracks[subject]).map(l=>btn((book.pass[l.id]?'✓ ':'')+l.title,'prepare('+l.b+','+l.id+')',lessonId===l.id?'on':'')).join('')||'No matching topics'}
function renderStudy(html){$('#reading').innerHTML=html}
function lesson(){
let l=courses[lessonId],list=tracks[subject],pos=list.indexOf(l),next=courses[lessonId+1],sources=[[0],[1],[2],[3,4,5,6,7,8,9,10,11],[12,13]][subject]
renderStudy('<small>'+topics[subject]+' &nbsp; / &nbsp; Lesson '+(pos+1)+' of '+list.length+' &nbsp; · &nbsp; '+mins[subject]+' min in exam</small><h2>'+l.title+'</h2><p>'+l.body+'</p><div class=directions><b>Worked example</b><br>'+l.example+'</div><h3>Check your understanding</h3><div id=quiz></div><hr><b>My notes</b><textarea style="height:105px" aria-label="Lesson notes" placeholder="Write the rule in your own words. Notes save here automatically." oninput="book.notes[lessonId]=this.value;keep()"></textarea><details '+(subject===3?'open':'')+'><summary>Section sources and further reading</summary>'+linkList(sources)+(subject===3?'<p>Check fresh releases for changes. The dated brief is a snapshot. This site does not automatically update current affairs.</p>':'')+'</details><div class=row>'+btn(subject===4?'Writing desk':'Practice this section',subject===4?'desk(0)':'drillStart()')+(next?btn('Next lesson →','prepare('+next.b+','+next.id+')','go push'):btn('Study plan','planView()','go push'))+'</div>')
$('#reading textarea').value=book.notes[l.id]||'';quiz()
}
function quiz(pick){
let l=courses[lessonId],answered=pick!==undefined,ok=pick===l.c
if(answered){if(ok)book.pass[l.id]=(book.pass[l.id]||0)+1
book.due[l.id]=Date.now()+(ok?[1,3,7,14][Math.min(book.pass[l.id]-1,3)]*86400000:0);keep();overview();menu()}
$('#quiz').innerHTML='<p>'+l.q+'</p>'+l.o.map((o,j)=>'<button class="choice '+(answered?j===l.c?'on':pick===j?'bad':'':'')+'" '+(answered?'disabled':'onclick="quiz('+j+')"')+'>'+letters[j]+'. '+o+'</button>').join('')+(answered?'<div class=directions><b>'+(ok?'Correct · review '+new Date(book.due[l.id]).toLocaleDateString():'Review this rule')+'</b><br>'+l.e+'</div>'+(!ok?btn('Try again','quiz()'):''):'')
}
function planView(){
renderStudy('<h2>Your study plan</h2><p>Start each session with questions due for revision. A correct answer schedules another check after 1, 3, 7 and then 14 days. A missed question is due immediately.</p>'+tracks.map((ls,j)=>'<h3>'+topics[j]+' · '+ls.filter(l=>book.pass[l.id]).length+'/'+ls.length+'</h3><progress max="'+ls.length+'" value="'+ls.filter(l=>book.pass[l.id]).length+'"></progress>'+btn('Continue','prepare('+j+')')).join('')+'<h3>Four-week route</h3><p><b>Week 1</b> · Complete the first three lessons in each section. Begin a dated news log. Write one untimed essay.</p><p><b>Week 2</b> · Complete lessons 4–6. Practise one arrangement and one data set per day. Draft a précis every other day.</p><p><b>Week 3</b> · Cover the remaining topics. Alternate section practice with rewriting mistakes from memory. Complete a timed writing paper.</p><p><b>Week 4</b> · Sit a full mock early in the week. Review every error, repeat weak sections and attempt a second mock after revision.</p>'+btn('Return to lesson','lesson()'))
}
function notebook(){renderStudy('<h2>My notebook</h2><p>Saved on this browser. Record the date and source alongside news items.</p>'+(courses.filter(l=>book.notes[l.id]?.trim()).map(l=>'<hr>'+btn(l.title,'prepare('+l.b+','+l.id+')')+'<div class=stem>'+safe(book.notes[l.id])+'</div>').join('')||'Your lesson notes will appear here.')+'<hr>'+btn('Back to lesson','lesson()'))}
function drillStart(){drillSet=years.flatMap(y=>make(y)[subject].slice(0,subject===1?30:undefined));drillIndex=book.drills[subject]||0;drill()}
function drill(pick){
let q=drillSet[drillIndex],answered=pick!==undefined
book.drills[subject]=drillIndex;keep()
renderStudy('<small>'+topics[subject]+' · Untimed · '+(drillIndex+1)+' / '+drillSet.length+'</small><h2>Section practice</h2><small>Mock question bank · '+q.y+' source paper</small>'+(q.d?'<div class=directions>'+safe(q.d)+'</div>':'')+(q.fig||[]).map(f=>'<img class=figure src="'+f+'" alt="Question data">').join('')+'<div class=stem>'+safe(q.q)+'</div>'+q.o.map((o,j)=>'<button class="choice '+(answered?letters[j]===q.c?'on':pick===j?'bad':'':'')+'" '+(answered?'disabled':'onclick="drill('+j+')"')+'>'+letters[j]+'. '+safe(o)+'</button>').join('')+(answered?'<div class=directions><b>'+(letters[pick]===q.c?'Correct':'Correct answer · '+q.c)+'</b><br>'+safe(q.e||notes[q.y+'-'+q.n]||q.o[letters.indexOf(q.c)])+'</div>':'')+'<hr><div class=row>'+btn('Lesson','lesson()')+(drillIndex?btn('Previous','drillIndex--;drill()'):'')+btn('Next →','drillIndex=(drillIndex+1)%drillSet.length;drill()','go push')+'</div>')
}
const prompts=[
['Essay · Digital inclusion','Can digital banking alone deliver financial inclusion? Discuss the role of local assistance.',
'An account can be opened in minutes, yet a customer who cannot resolve a failed payment may still prefer cash. Digital access expands the reach of banking. Its lasting value depends on whether customers can use it confidently.\n\nFor households far from a branch, a phone can remove the cost of travelling to check a balance or transfer money. Small traders also gain a record of receipts that may help them plan purchases. These benefits are greatest when transactions are affordable and reliable.\n\nA digital channel can also move the burden of solving problems onto the customer. Someone who loses a phone or misreads a warning needs a trusted route to assistance. A local banking correspondent can demonstrate a transaction in the customer’s language and explain how to lodge a complaint without asking for private credentials.\n\nBanks should therefore measure successful use alongside account openings. Tracking complaint resolution and repeat use would reveal where assistance is needed. Digital reach and local support together can make access dependable.'],
['Essay · Automated decisions','Should banks rely on automated systems to assess loan applications?',
'An automated screening system can process applications quickly, but speed is only one measure of a fair lending decision. Banks should use such systems to assist judgement while keeping decisions open to review.\n\nA consistent set of checks can reduce omissions and give applicants an earlier response. A small business waiting to buy stock may benefit from a decision made before a seasonal opportunity disappears.\n\nThe difficulty arises when historical records give an incomplete picture. A first-time borrower may have little credit history despite steady income. Treating missing data as evidence of risk could repeatedly exclude such applicants. At the same time, requiring staff to recheck every routine case would sacrifice much of the time saved.\n\nA practical compromise is to review disputed decisions and unusual cases, explain the main reason for rejection and monitor patterns of errors. Responsibility for the result should remain with the lender.'],
['Précis · Customer service',make(0)[4][2].q,'Beyond proximity\n\nNearby branches alone cannot guarantee financial inclusion. Local demonstrations and clear information help people overcome uncertainty, while listening to customers allows banks to adapt services to their everyday needs.'],
['Précis · Measuring service','Write a title and reduce the passage to about one third of its length.\n\nA city introduced an online system for reporting damaged roads. In its first month, complaints doubled. Several officials interpreted this increase as proof that roads had deteriorated rapidly. Yet inspection teams found no unusual rise in damage. Residents explained that they had previously needed to travel to a municipal office and wait in line to file a report. Many had simply ignored minor defects. The new system allowed them to send photographs from home. To assess the condition of the roads more accurately, the city began comparing complaint numbers with inspection records and tracking how quickly reported defects were repaired.','Interpreting complaint data\n\nEasier reporting increased road complaints without a comparable rise in damage. To distinguish improved reporting from deterioration, the city combined complaint data with inspections and monitored repair times.']]
function desk(j){
writingId=j;writingEnd=0;let [name,prompt,model]=prompts[j]
renderStudy('<h2>Writing desk</h2><div class=row>'+prompts.map(([t],k)=>btn(t,'desk('+k+')',j===k?'on':'')).join('')+'</div><div class=stem>'+prompt+'</div><div class=row>'+btn('Start 14 min practice','writingEnd=Date.now()+840000;writingTick()')+'<b id=writingTime></b><span id=wordsNow class=push></span></div><textarea id=draft aria-label="Draft response" placeholder="Your draft saves in this browser"></textarea><details><summary>Compare with a model answer</summary><div style="white-space:pre-line">'+model+'</div></details><h3>Self-review · 10 marks</h3>'+[j<2?'Answered the exact question':'Preserved the main idea',j<2?'Developed a claim with evidence':'Kept qualifications and avoided opinions','Organised ideas logically','Used precise vocabulary','Checked grammar and punctuation'].map((t,k)=>'<label><input type=checkbox onchange="tally()"> '+t+' · '+[2,2,3,1,2][k]+'</label>').join('')+'<b id=tally></b><hr>'+btn('Back to lessons','lesson()'))
let el=$('#draft');el.value=book.drafts[j]||'';el.oninput=()=>{book.drafts[j]=el.value;keep();$('#wordsNow').textContent=(el.value.match(/\S+/g)||[]).length+' words'};el.oninput()
}
function tally(){$('#tally').textContent='Self-score '+[...$('#reading').querySelectorAll('input')].reduce((sum,x,j)=>sum+(x.checked?[2,2,3,1,2][j]:0),0)+' / 10'}
function writingTick(){if(!writingEnd||!$('#writingTime'))return;let t=Math.ceil((writingEnd-Date.now())/1000);$('#writingTime').textContent=t>0?Math.floor(t/60)+':'+String(t%60).padStart(2,'0'):'Time up · review your draft'}
setInterval(writingTick,1000)
function briefs(){
let cards=[
['Economic Survey 2025–26','What range did the Survey project for FY27 real GDP growth?','6.8% to 7.2%. Treat this as the Survey’s projection at publication, not a measured outcome. Distinguish real growth from nominal growth and avoid mixing forecasts from different institutions.','2219912&lang=2&reg=48'],
['Budget 2026–27 · Public finance','How did the budgeted fiscal deficit ratio compare with the preceding revised estimate?','4.3% of GDP versus 4.4% for 2025–26, a decline of 0.1 percentage points. Remember the order of the years and the estimate types.','2221395&lang=1&reg=6'],
['Budget 2026–27 · Enterprise','What size fund was announced to support growth in small and medium enterprises?','The SME Growth Fund was announced at ₹10,000 crore. Separate a fund’s announced size from disbursements already made. For an essay, explain why growth capital serves a different purpose from short-term working capital.','2221434&lang=1&reg=3'],
['Budget 2026–27 · Agriculture','What is Bharat-VISTAAR and what was its budget allocation?','A multilingual agricultural information tool using AI, with ₹150 crore allocated. Its voice-first design is a useful example in an essay on accessibility. The name expands to Virtually Integrated System to Access Agricultural Resources.','2239788&lang=1&reg=1']]
renderStudy('<small>GENERAL AWARENESS · 2026</small><h2>Current affairs notebook</h2><p>Selected 2026 releases. Answer each prompt aloud before opening the briefing. These are dated study cards, not a live feed.</p>'+cards.map(([name,q,a,id])=>'<hr><b>'+name+'</b><p>'+q+'</p><details><summary>Reveal briefing</summary><p>'+a+'</p><a target="_blank" rel="noopener" href="https://www.pib.gov.in/PressReleasePage.aspx?PRID='+id+'">Read the official release ↗</a></details>').join('')+'<hr><h3>Add today’s news</h3><p>'+linkList([11,4,8])+'</p><textarea id="dailyLog" placeholder="Date · issuer · reporting period · key figure · source · recall question" aria-label="Current affairs notes"></textarea><p>Saved in this browser. Return here to review your log.</p>'+btn('Study General Awareness','prepare(3)'))
$('#dailyLog').value=book.news||'';$('#dailyLog').oninput=e=>{book.news=e.target.value;keep()}
}
