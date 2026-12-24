const fs = require('node:fs')
const base = 'https://exam-practice.signalatlas.workers.dev/'
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const subjects = [
 ['reasoning','Reasoning','Practise seating arrangements, floor puzzles, syllogisms and inequalities. Learn to draw constraints and test conclusions with solved examples.'],
 ['quantitative-aptitude','Quantitative Aptitude & DI','Review percentages, ratios, interest, speed, probability and data interpretation with worked calculations and practice questions.'],
 ['english-language','English Language','Improve sentence correction, cloze tests, reading comprehension and para jumbles with examples and short grammar exercises.'],
 ['general-awareness','General Awareness','Study RBI functions, monetary policy, deposit insurance, payments and the Union Budget with banking awareness questions and explanations.'],
 ['descriptive-english','Descriptive English','Plan two essays and a précis in 45 minutes. Learn to structure an argument, compress a passage and proofread under exam conditions.']
]
const guides = subjects.map(([slug,name,description],i)=>({path:'rbi-grade-a-'+slug+'/',title:'RBI Grade A '+name+' Preparation | Merit',name,description,i}))
guides.unshift({path:'rbi-grade-a-exam-pattern/',title:'RBI Grade A Exam Pattern, Timing & Marking | Merit',name:'Exam pattern and marking',description:'See the section timers, marks and question counts used in Merit’s RBI Grade A mocks, including negative marking and a sample score calculation.'})
const home={path:'',title:'RBI Grade A Mock Tests & Preparation | Merit',description:'Take seven free RBI Grade A mock tests with section timers, negative marking and score analysis. Study 52 lessons across all five sections.'}
const menu=skip=>'<div class="guideLinks">'+guides.filter(g=>g!==skip).map(g=>'<a href="/'+g.path+'">'+escape(g.name)+' →</a>').join('')+'</div>'
const style=`<style>
.guideLinks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin:20px 0}.guideLinks a,.startStudy{background:#e5f3ec;color:#075746;border-radius:9px;padding:14px;font-weight:600;text-decoration:none}.guideLinks a:hover,.startStudy:hover{text-decoration:underline}.guide{max-width:850px;line-height:1.75;overflow-wrap:anywhere}.guide a{color:#076353}.guide details{padding:15px;background:#edf6f2;border-radius:8px}.guide summary{cursor:pointer;font-weight:600}.guide li{padding:4px}.guide table{width:100%;border-collapse:collapse;font-size:clamp(12px,2vw,16px)}.guide td,.guide th{text-align:left;padding:8px 3px;border-bottom:1px solid #ddd}.guide h1{font-size:clamp(30px,5vw,44px)}.startStudy{display:inline-block}.guide h2{scroll-margin-top:18px}.guide article{padding:clamp(15px,4vw,38px)}
</style>`
function meta(page){
 const url=base+page.path
 const graph=[{'@type':'WebSite','@id':base+'#website',name:'Merit',url:base,inLanguage:'en-IN'},
 {'@type':page===home?'WebPage':'LearningResource',name:page.title,description:page.description,url,inLanguage:'en-IN',isAccessibleForFree:true,isPartOf:{'@id':base+'#website'}}]
 if(page!==home)graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'RBI Grade A',item:base},{'@type':'ListItem',position:2,name:page.name,item:url}]})
 return `<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#073f37">
<meta property="og:site_name" content="Merit">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>${style}`
}
const about=`<article><h2>RBI Grade A mock tests and study guides</h2><p>Choose from seven free full-length tests. Each uses 150 questions from recollected Grade B papers, 20 additional maths questions and three writing tasks adapted to the Grade A format. These are independent practice tests, not official Grade A past papers.</p><p>Review your score, accuracy and time per question after submission. For targeted practice, explore 52 lessons with worked examples and answer explanations.</p>${menu()}</article>`
const pattern=`<p>Merit uses the Grade A General CSG practice format. Allow three hours for both papers. Each section closes separately, so time saved in one section cannot extend the next.</p>
<table><thead><tr><th scope="col">Section</th><th>Questions</th><th>Marks</th><th>Minutes</th></tr></thead><tbody>
${[...subjects.map((s,i)=>[s[1],[50,50,20,50,3][i],[50,50,20,50,30][i],[45,45,15,30,45][i]]),['Total',173,200,180]].map(r=>'<tr>'+r.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')}</tbody></table>
<h2>How to calculate your Paper I score</h2><p>The first four sections carry 170 marks. Add one for each correct response and subtract one third for each wrong response. A blank earns zero. For example, 120 correct, 30 incorrect and 20 skipped give 120 − 30/3 = 110 marks out of 170.</p>
<h2>How to budget your time</h2><p>Reasoning and maths each allow an average of 54 seconds per question. English allows 45 seconds and general awareness 36 seconds. A shared puzzle may need more time upfront because the diagram helps answer several questions.</p>
<h2>What happens in Paper II?</h2><p>Type two short essays and one précis, worth 10 marks each. Try 14 minutes per response and use the final three minutes to check grammar and meaning. Self-assess these separately from the objective score.</p>
<p>Practice scores do not predict official cutoffs or qualification. Check the recruitment notice for your exam cycle on the <a href="https://www.rbi.org.in/">Reserve Bank of India website</a>.</p>`
function content(g){
 if(g.i===undefined)return pattern
 const lines=fs.readFileSync('lessons.txt','utf8').trim().split(/\r?\n/).map(s=>s.split('|')).filter(r=>Number(r[0])===g.i)
 return '<p>'+escape(g.description)+'</p><ol>'+lines.map((r,j)=>'<li><a href="#topic-'+j+'">'+escape(r[1])+'</a></li>').join('')+'</ol>'+
 lines.map(([,title,body,example,q,opts,c,e],j)=>{
 const answers=opts.split(';')
 return `<hr><h2 id="topic-${j}">${escape(title)}</h2><p>${escape(body)}</p><div class="directions"><b>Worked example</b><br>${escape(example)}</div><h3>${escape(q)}</h3><ol type="A">${answers.map(o=>'<li>'+escape(o)+'</li>').join('')}</ol><details><summary>Check your answer</summary><p><b>${escape(answers[c])}</b> · ${escape(e)}</p></details>`
 }).join('')+(g.i===3?'<p>Budget figures are dated estimates. Check the <a href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2221395">2026–27 Budget release</a> and <a href="https://www.rbi.org.in/">RBI</a> for updates.</p>':'')
}
function optimize(html){
 const doc=html.replace('<html lang=en>','<html lang="en-IN"><head>').replace(/<title>.*?<\/title>/,()=>meta(home)).replace('</style><header>','</style></head><body><header>').replace('</html>','</body></html>')
 const library=doc.match(/<template id="library">([\s\S]+?)<\/template>/)[1].replace('<footer>',about+'<footer>')
 return doc.replace(/<template id="library">[\s\S]+?<\/template>/,()=>'<template id="library">'+library+'</template>').replace('<main></main>',()=>'<main>'+library+'</main>').replace('</script></body>',`</script><script>if(/^#study-[0-4]$/.test(location.hash)&&!read('active'))prepare(Number(location.hash.slice(-1)))</script></body>`)
}
function publish(dir){
 const css=fs.readFileSync('layout.html','utf8').match(/<style>[\s\S]*?<\/style>/)[0]
 const write=(path,text)=>fs.writeFileSync(dir+'/'+path,text)
 for(const g of guides){
 fs.mkdirSync(dir+'/'+g.path,{recursive:true})
 write(g.path+'index.html',`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${css}${meta(g)}</head><body><header><nav><strong><i>M</i> Merit</strong><a class="push startStudy" href="/">Mock tests →</a></nav></header>
 <main class="guide"><article><a href="/">RBI Grade A</a> / ${escape(g.name)}<h1>RBI Grade A · ${escape(g.name)}</h1>
 <a class="startStudy" href="/${g.i===undefined?'':'#study-'+g.i}">${g.i===undefined?'Start a mock test':'Open interactive lessons'} →</a>
 ${content(g)}<hr><h2>More RBI Grade A guides</h2>${menu(g)}</article><footer>Merit · Independent study resource. Not affiliated with the Reserve Bank of India.</footer></main></body></html>`)
 }
 write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
 write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[home,...guides].map(g=>'<url><loc>'+base+g.path+'</loc></url>').join('\n')+'\n</urlset>')
}
module.exports={optimize,publish}

