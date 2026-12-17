const $=id=>document.getElementById(id);
let questions=JSON.parse(localStorage.getItem('ooh_questions')||'[]'),files=[],answers={},review=new Set(),current=0,remaining=0,deadline=0,tick=null,submitted=false;
const sections=['setup','ready','examView','result'];
function show(id){sections.forEach(s=>$(s).classList.toggle('hidden',s!==id));if(id==='setup')$('home').classList.remove('hidden');else $('home').classList.add('hidden');}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('paper').addEventListener('change',e=>{files=[...e.target.files];for(const f of [...files])if(f.size>20*1024*1024){alert(`${f.name} is larger than 20 MB and was skipped.`);files=files.filter(x=>x!==f);} $('filelist').textContent=files.length?files.map(f=>`${f.name} (${(f.size/1048576).toFixed(1)} MB)`).join(' · '):'No files selected yet.';});
$('qtype').addEventListener('change',()=>{$('optionsWrap').classList.toggle('hidden',$('qtype').value==='NAT');});
$('addQuestion').onclick=()=>{
 const type=$('qtype').value,text=$('qtext').value.trim(),marks=Number($('marks').value),negative=Number($('negative').value);
 if(!text){alert('Enter the question text first.');return;}
 const opts=type==='NAT'?[]:$('options').value.split('\n').map(x=>x.trim()).filter(Boolean);
 if(type!=='NAT'&&opts.length<2){alert('Enter at least two options, one per line.');return;}
 questions.push({type,text,marks,negative:type==='MCQ'?negative:0,options:opts});persistQuestions();
 $('qtext').value='';$('options').value='';renderList();
};
function persistQuestions(){localStorage.setItem('ooh_questions',JSON.stringify(questions));}
function renderList(){
 $('qcount').textContent=`${questions.length} question${questions.length===1?'':'s'} added`;
 $('markcount').textContent=`${questions.reduce((a,q)=>a+q.marks,0)} marks configured`;
 $('prepare').disabled=!questions.length;
 $('questionList').innerHTML=questions.length?questions.map((q,i)=>`<div class="qitem"><span class="qnum">${i+1}</span><div><b>${q.type} · ${q.marks} mark${q.marks>1?'s':''}</b><p>${escapeHtml(q.text)}</p></div><button data-del="${i}" aria-label="Delete question">Remove</button></div>`).join(''):'<div class="empty">Your prepared questions will appear here.</div>';
 $('questionList').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{questions.splice(Number(b.dataset.del),1);persistQuestions();renderList();});
}
$('prepare').onclick=()=>{if(!questions.length)return;$('readySummary').textContent=`${$('exam').value} · ${questions.length} questions · ${$('duration').value} minutes · ${questions.reduce((a,q)=>a+q.marks,0)} configured marks`;show('ready');window.scrollTo(0,0);};
$('backEdit').onclick=()=>show('setup');
$('start').onclick=()=>{remaining=Math.max(60,Number($('duration').value)*60);deadline=Date.now()+remaining*1000;answers={};review.clear();current=0;submitted=false;$('examName').textContent=$('exam').value;show('examView');renderExam();tick=setInterval(updateTimer,500);updateTimer();window.scrollTo(0,0);};
function updateTimer(){if(submitted)return;remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));const h=String(Math.floor(remaining/3600)).padStart(2,'0'),m=String(Math.floor(remaining%3600/60)).padStart(2,'0'),s=String(remaining%60).padStart(2,'0');$('timer').textContent=`${h}:${m}:${s}`;if(remaining<=0)finish(true);}
function renderExam(){
 const q=questions[current],v=answers[current];$('questionPosition').textContent=`Question ${current+1} of ${questions.length}`;$('answeredCount').textContent=`${Object.keys(answers).filter(k=>answers[k]!==''&&answers[k]!=null&&(Array.isArray(answers[k])?answers[k].length>0:true)).length} answered`;$('progressBar').style.width=`${(Object.keys(answers).length/questions.length)*100}%`;
 let html=`<div class="question-card"><div class="qtype-tag">${q.type} · ${q.marks} MARK${q.marks>1?'S':''}</div><h3>${escapeHtml(q.text)}</h3>`;
 if(q.type==='NAT')html+=`<input class="nat-answer" id="nat" type="text" inputmode="decimal" placeholder="Enter numerical answer" value="${escapeHtml(v||'')}">`;
 else html+=q.options.map((o,i)=>{const checked=q.type==='MCQ'?v===String(i):(Array.isArray(v)&&v.includes(String(i)));return `<label class="option"><input type="${q.type==='MCQ'?'radio':'checkbox'}" name="answer" value="${i}" ${checked?'checked':''}><span>${escapeHtml(o)}</span></label>`;}).join('');
 html+='</div>';$('activeQuestion').innerHTML=html;
 if(q.type==='NAT')$('nat').oninput=e=>{answers[current]=e.target.value;updateCounts();};
 else $('activeQuestion').querySelectorAll('input').forEach(inp=>inp.onchange=()=>{if(q.type==='MCQ')answers[current]=inp.value;else{const set=new Set(answers[current]||[]);inp.checked?set.add(inp.value):set.delete(inp.value);answers[current]=[...set].sort((a,b)=>Number(a)-Number(b));}updateCounts();});
 $('prev').disabled=current===0;$('next').textContent=current===questions.length-1?'Finish review':'Next';
 $('markReview').textContent=review.has(current)?'★ Reviewed':'☆ Mark review';
 $('palette').innerHTML=questions.map((q,i)=>`<button class="pal ${hasAnswer(i)?'answered':''} ${review.has(i)?'review':''} ${i===current?'current':''}" data-q="${i}">${i+1}</button>`).join('');
 $('palette').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.q);renderExam();});
}
function hasAnswer(i){const v=answers[i];return v!==undefined&&v!==''&&!(Array.isArray(v)&&!v.length);}
function updateCounts(){try{localStorage.setItem('ooh_answers',JSON.stringify(answers));}catch(e){} $('answeredCount').textContent=`${questions.filter((q,i)=>hasAnswer(i)).length} answered`;const b=$('palette').querySelector(`[data-q="${current}"]`);if(b)b.classList.toggle('answered',hasAnswer(current));}
$('prev').onclick=()=>{if(current>0){current--;renderExam();}};
$('next').onclick=()=>{if(current<questions.length-1){current++;renderExam();}else alert('You are at the last question. Submit when you are ready.');};
$('markReview').onclick=()=>{review.has(current)?review.delete(current):review.add(current);renderExam();};
$('submit').onclick=()=>{const unanswered=questions.filter((q,i)=>!hasAnswer(i)).length;if(confirm(`Submit your exam now? ${unanswered} question(s) are unanswered.`))finish(false);};
function answerText(v,q){if(v===undefined||v===''||(Array.isArray(v)&&!v.length))return 'NOT ATTEMPTED';if(q.type==='NAT')return String(v);if(q.type==='MCQ')return String.fromCharCode(65+Number(v));return v.map(x=>String.fromCharCode(65+Number(x))).join(',');}
function finish(auto){
 if(submitted)return;submitted=true;if(tick)clearInterval(tick);
 const lines=questions.map((q,i)=>`${i+1}: ${answerText(answers[i],q)}`);
 const total=Number($('totalmarks').value)||questions.reduce((a,q)=>a+q.marks,0);
 const sheet=[`EXAMINATION: ${$('exam').value}`,`DURATION: ${$('duration').value} minutes`,`QUESTIONS: ${questions.length}`,`CONFIGURED QUESTION MARKS: ${questions.reduce((a,q)=>a+q.marks,0)}`,`MAXIMUM EXAM MARKS: ${total}`,`SUBMISSION: ${auto?'AUTOMATIC — TIME EXPIRED':'MANUAL'}`,'','MY ANSWERS:',...lines].join('\n');
 const prompt=`Act as a careful GATE examination evaluator. I will provide the original question paper and my answer sheet.\n\nIMPORTANT RULES:\n1. Read the original paper carefully; do not invent missing question text, options, answer keys, or marking rules.\n2. Identify the exact examination, year, paper, question type, and marks for each question.\n3. Determine the official marking scheme applicable to that exact paper/year. Do not assume a generic scheme if the paper specifies otherwise.\n4. For MCQ, apply the paper's stated negative marking. For MSQ and NAT, apply the stated rules; do not assume negative marking or partial credit unless the official instructions support it.\n5. Treat unanswered questions as zero. Distinguish an incorrect answer from an ambiguous or unreadable question.\n6. Show a question-wise table: question, type, marks, my answer, correct answer, result, marks awarded, and explanation.\n7. Calculate the final score, attempted count, correct count, incorrect count, unanswered count, and accuracy. Show the arithmetic and verify the total.\n8. If the answer key or marking rule cannot be established confidently, flag it and do not fabricate certainty. Clearly separate verified results from estimates.\n\nEXAM METADATA:\n${$('exam').value}\n${questions.length} questions; configured question marks ${questions.reduce((a,q)=>a+q.marks,0)}; declared maximum ${total}.\n\nMY ANSWER SHEET:\n${sheet}\n\nNow evaluate against the uploaded original question paper.`;
 $('answerSheet').value=sheet;$('evalPrompt').value=prompt;localStorage.removeItem('ooh_answers');$('resultSummary').textContent=auto?'Your exam was automatically submitted when the timer expired.':'Your exam was submitted successfully.';show('result');window.scrollTo(0,0);
}
async function copy(id,button){try{await navigator.clipboard.writeText($(id).value);const old=button.textContent;button.textContent='Copied ✓';setTimeout(()=>button.textContent=old,1600);}catch(e){$(id).select();document.execCommand('copy');}}
$('copyAnswers').onclick=e=>copy('answerSheet',e.target);$('copyPrompt').onclick=e=>copy('evalPrompt',e.target);
$('newExam').onclick=()=>{questions=[];persistQuestions();answers={};localStorage.removeItem('ooh_answers');review.clear();files=[];$('paper').value='';$('filelist').textContent='No files selected yet.';
async function extractUploadedFiles(){
 if(!files.length){alert('Choose at least one PDF or image first.');return;}
 const btn=$('extractPaper'),status=$('extractStatus');btn.disabled=true;let combined='';
 try{
  for(let fi=0;fi<files.length;fi++){
   const file=files[fi];status.textContent=`Reading ${file.name} (${fi+1}/${files.length})…`;
   if(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')){
    if(!window.pdfjsLib)throw new Error('PDF reader could not load. Check your internet connection and retry.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
    for(let n=1;n<=pdf.numPages;n++){
     status.textContent=`Reading ${file.name}: page ${n}/${pdf.numPages}…`;
     const page=await pdf.getPage(n),content=await page.getTextContent();
     const rows=new Map();for(const item of content.items){if(!item.str||!item.str.trim())continue;const y=Math.round(item.transform?.[5]||0);if(!rows.has(y))rows.set(y,[]);rows.get(y).push(item.str);}let pageText=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(row=>row[1].join(' ')).join('\n');
     if(pageText.trim().length<25&&window.Tesseract){
      const viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=viewport.width;canvas.height=viewport.height;
      await page.render({canvasContext:ctx,viewport}).promise;
      const worker=await Tesseract.createWorker('eng');const result=await worker.recognize(canvas);pageText=result.data.text;await worker.terminate();canvas.width=canvas.height=1;
     }
     combined+=`\n\n[PAGE ${n}]\n`+pageText+'\n';
    }
   }else if(window.Tesseract){
    status.textContent=`Scanning image ${file.name}…`;const worker=await Tesseract.createWorker('eng');const result=await worker.recognize(file);combined+='\n'+result.data.text+'\n';await worker.terminate();
   }else throw new Error('Image OCR could not load. Check your internet connection.');
  }
  const found=parseQuestions(combined);
  if(!found.length){status.textContent='Text was extracted, but question boundaries were unclear. You can copy the extracted text from the prompt below and add questions manually.'; $('qtext').value=combined.slice(0,12000);$('qtext').focus();return;}
  questions.push(...found);persistQuestions();renderList();status.textContent=`GATE extraction: ${found.length} possible question(s) detected. Check numbering gaps and review options, diagrams, types and marks.`;
  $('questionList').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){status.textContent=`Extraction error: ${err.message}`;}
 finally{btn.disabled=false;}
}
function parseQuestions(raw){
 // GATE-specific parser for labels such as Q.1, Q.2; ignore range headings Q.1–Q.5.
 const source=String(raw||'').replace(/\r/g,'\n').replace(/[\u00a0\t]+/g,' ');
 const marker=/\bQ\s*\.\s*(\d{1,3})\b/gi, starts=[];let m;
 while((m=marker.exec(source))!==null){
  const tail=source.slice(marker.lastIndex,marker.lastIndex+35),head=source.slice(Math.max(0,m.index-35),m.index);
  if(/^\s*[–—-]\s*Q\s*\.?\s*\d/i.test(tail)||/Q\s*\.?\s*\d+\s*[–—-]\s*$/i.test(head))continue;
  const n=Number(m[1]);if(n<1||n>300)continue;
  starts.push({index:m.index,end:marker.lastIndex,number:n});
 }
 const unique=[];for(const item of starts){if(!unique.length||item.number!==unique[unique.length-1].number||item.index-unique[unique.length-1].index>30)unique.push(item);}
 const out=[],seen=new Set();
 for(let i=0;i<unique.length;i++){
  const item=unique[i];if(seen.has(item.number))continue;seen.add(item.number);
  const next=unique.slice(i+1).find(x=>x.number!==item.number);
  let chunk=source.slice(item.end,next?next.index:source.length);
  chunk=chunk.replace(/Organising Institute:[^\n]*/gi,'').replace(/Page\s+\d+\s+of\s+\d+/gi,'').trim();
  chunk=chunk.replace(/^\s*[.)\-:]\s*/,'').trim();if(chunk.length<8)continue;
  const optRe=/(?:^|\n)\s*\(([A-E])\)\s*/g,optMatches=[...chunk.matchAll(optRe)];
  let questionText=chunk,options=[];
  if(optMatches.length>=2){questionText=chunk.slice(0,optMatches[0].index).trim();for(let k=0;k<optMatches.length;k++){const start=optMatches[k].index+optMatches[k][0].length,end=k+1<optMatches.length?optMatches[k+1].index:chunk.length,value=chunk.slice(start,end).trim();if(value)options.push(`(${optMatches[k][1]}) ${value}`);}}
  questionText=questionText.replace(/\n{3,}/g,'\n\n').trim();if(questionText.length<5)questionText=chunk.slice(0,12000);
  const isMsq=/option\(s\)|statement\(s\)|select all that apply/i.test(chunk);
  const type=options.length>=2?(isMsq?'MSQ':'MCQ'):'NAT';
  out.push({number:item.number,type,text:questionText,marks:1,negative:type==='MCQ'?0.33:0,options});
 }
 return out;
}
$('extractPaper').onclick=extractUploadedFiles;

if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderList();show('setup');window.scrollTo(0,0);};
window.addEventListener('beforeunload',e=>{if(!submitted&&tick){e.preventDefault();e.returnValue='Your exam is in progress.';}});

async function extractUploadedFiles(){
 if(!files.length){alert('Choose at least one PDF or image first.');return;}
 const btn=$('extractPaper'),status=$('extractStatus');btn.disabled=true;let combined='';
 try{
  for(let fi=0;fi<files.length;fi++){
   const file=files[fi];status.textContent=`Reading ${file.name} (${fi+1}/${files.length})…`;
   if(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')){
    if(!window.pdfjsLib)throw new Error('PDF reader could not load. Check your internet connection and retry.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
    for(let n=1;n<=pdf.numPages;n++){
     status.textContent=`Reading ${file.name}: page ${n}/${pdf.numPages}…`;
     const page=await pdf.getPage(n),content=await page.getTextContent();
     const rows=new Map();for(const item of content.items){if(!item.str||!item.str.trim())continue;const y=Math.round(item.transform?.[5]||0);if(!rows.has(y))rows.set(y,[]);rows.get(y).push(item.str);}let pageText=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(row=>row[1].join(' ')).join('\n');
     if(pageText.trim().length<25&&window.Tesseract){
      const viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=viewport.width;canvas.height=viewport.height;
      await page.render({canvasContext:ctx,viewport}).promise;
      const worker=await Tesseract.createWorker('eng');const result=await worker.recognize(canvas);pageText=result.data.text;await worker.terminate();canvas.width=canvas.height=1;
     }
     combined+=`\n\n[PAGE ${n}]\n`+pageText+'\n';
    }
   }else if(window.Tesseract){
    status.textContent=`Scanning image ${file.name}…`;const worker=await Tesseract.createWorker('eng');const result=await worker.recognize(file);combined+='\n'+result.data.text+'\n';await worker.terminate();
   }else throw new Error('Image OCR could not load. Check your internet connection.');
  }
  const found=parseQuestions(combined);
  if(!found.length){status.textContent='Text was extracted, but question boundaries were unclear. You can copy the extracted text from the prompt below and add questions manually.'; $('qtext').value=combined.slice(0,12000);$('qtext').focus();return;}
  questions.push(...found);persistQuestions();renderList();status.textContent=`GATE extraction: ${found.length} possible question(s) detected. Check numbering gaps and review options, diagrams, types and marks.`;
  $('questionList').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(err){status.textContent=`Extraction error: ${err.message}`;}
 finally{btn.disabled=false;}
}
function parseQuestions(raw){
 // GATE-specific parser for labels such as Q.1, Q.2; ignore range headings Q.1–Q.5.
 const source=String(raw||'').replace(/\r/g,'\n').replace(/[\u00a0\t]+/g,' ');
 const marker=/\bQ\s*\.\s*(\d{1,3})\b/gi, starts=[];let m;
 while((m=marker.exec(source))!==null){
  const tail=source.slice(marker.lastIndex,marker.lastIndex+35),head=source.slice(Math.max(0,m.index-35),m.index);
  if(/^\s*[–—-]\s*Q\s*\.?\s*\d/i.test(tail)||/Q\s*\.?\s*\d+\s*[–—-]\s*$/i.test(head))continue;
  const n=Number(m[1]);if(n<1||n>300)continue;
  starts.push({index:m.index,end:marker.lastIndex,number:n});
 }
 const unique=[];for(const item of starts){if(!unique.length||item.number!==unique[unique.length-1].number||item.index-unique[unique.length-1].index>30)unique.push(item);}
 const out=[],seen=new Set();
 for(let i=0;i<unique.length;i++){
  const item=unique[i];if(seen.has(item.number))continue;seen.add(item.number);
  const next=unique.slice(i+1).find(x=>x.number!==item.number);
  let chunk=source.slice(item.end,next?next.index:source.length);
  chunk=chunk.replace(/Organising Institute:[^\n]*/gi,'').replace(/Page\s+\d+\s+of\s+\d+/gi,'').trim();
  chunk=chunk.replace(/^\s*[.)\-:]\s*/,'').trim();if(chunk.length<8)continue;
  const optRe=/(?:^|\n)\s*\(([A-E])\)\s*/g,optMatches=[...chunk.matchAll(optRe)];
  let questionText=chunk,options=[];
  if(optMatches.length>=2){questionText=chunk.slice(0,optMatches[0].index).trim();for(let k=0;k<optMatches.length;k++){const start=optMatches[k].index+optMatches[k][0].length,end=k+1<optMatches.length?optMatches[k+1].index:chunk.length,value=chunk.slice(start,end).trim();if(value)options.push(`(${optMatches[k][1]}) ${value}`);}}
  questionText=questionText.replace(/\n{3,}/g,'\n\n').trim();if(questionText.length<5)questionText=chunk.slice(0,12000);
  const isMsq=/option\(s\)|statement\(s\)|select all that apply/i.test(chunk);
  const type=options.length>=2?(isMsq?'MSQ':'MCQ'):'NAT';
  out.push({number:item.number,type,text:questionText,marks:1,negative:type==='MCQ'?0.33:0,options});
 }
 return out;
}
$('extractPaper').onclick=extractUploadedFiles;

if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
renderList();show('setup');