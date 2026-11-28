/* Core: navigation, progress, and the small engine that powers every lesson (labs, controls, quizzes, reveals). */
const R2V=(()=>{
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],byId=id=>document.getElementById(id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const icon=n=>'<svg class="ic" aria-hidden="true"><use href="#'+n+'"/></svg>';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const narrow=matchMedia('(max-width:1000px)');
 const flat=sections.flatMap((s,si)=>s.topics.map((t,ti)=>({si,ti,id:'s'+(si+1)+'-t'+(ti+1),title:t[0]})));
 const hasLesson=id=>!!byId('lesson-'+id);
 const live=flat.filter(t=>hasLesson(t.id));

 /* ---------- helpers for labs ---------- */
 const fmt=(n,d=0)=>Number(n).toLocaleString('en-IN',{maximumFractionDigits:d,minimumFractionDigits:0});
 const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const labs={};
 function lab(name,fn){labs[name]=fn;}
 /* values of every [data-in] control inside root, as numbers where possible */
 function vals(root){const o={};$$('[data-in]',root).forEach(e=>{const v=e.type==='checkbox'?e.checked:e.value;o[e.dataset.in]=typeof v==='string'&&v.trim()!==''&&!isNaN(v)?Number(v):v;});return o;}
 /* set text of [data-out=key] */
 function out(root,key,text){$$('[data-out="'+key+'"]',root).forEach(e=>{e.textContent=text;});}
 /* animation loop that stops by itself when the lesson changes; fn(seconds, deltaSeconds) */
 function raf(root,fn){
  if(reduce.matches){const still=()=>fn(0,0);still();['input','seg','tog'].forEach(t=>root.addEventListener(t,still));return;}
  let last=0,t=0,visible=true,io;
  if('IntersectionObserver' in window){io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;});io.observe(root);}
  function tick(now){
   if(!root.isConnected){io&&io.disconnect();return;}
   const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
   if(visible&&root.dataset.paused!=='true'&&!document.hidden){t+=dt;fn(t,dt);}
   requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 }
 const svgEl=(tag,attrs={},parent)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.append(e);return e;};

 /* ---------- theme ---------- */
 function setTheme(t,save){document.documentElement.dataset.theme=t;byId('themeToggle').setAttribute('aria-pressed',String(t==='dark'));
  const m=$('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0B0B0B':'#FFFFFF';if(save)try{localStorage.setItem('r2v-theme',t);}catch(e){}}
 byId('themeToggle').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true));
 setTheme(document.documentElement.dataset.theme||'light');

 /* ---------- progress ---------- */
 let done=new Set();
 try{done=new Set(JSON.parse(localStorage.getItem('r2v-done')||'[]'));}catch(e){}
 const save=()=>{try{localStorage.setItem('r2v-done',JSON.stringify([...done]));}catch(e){}};
 function markDone(id,quiet){
  if(!id||done.has(id)||!hasLesson(id))return;done.add(id);save();paintProgress();
  if(!quiet)toast(icon('i-check')+'Lesson complete');
 }
 let toastTimer;
 function toast(html){const t=byId('toast');t.innerHTML=html;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);}
 function sectionDone(si){return sections[si].topics.filter((_,ti)=>done.has('s'+(si+1)+'-t'+(ti+1))).length;}
 function paintProgress(){
  const n=live.filter(t=>done.has(t.id)).length,total=live.length;
  byId('topProgressText').textContent=n+' / '+total;byId('topProgress').setAttribute('aria-label','Your progress: '+n+' of '+total+' lessons complete');byId('topRing').setAttribute('stroke-dasharray',(total?n/total*100:0)+' 100');
  byId('homeProgressText').textContent=n?n+' of '+total+' lessons complete':total+' lessons';
  const next=live.find(t=>!done.has(t.id))||live[0];
  if(next){byId('heroCta').href='#'+next.id;byId('heroCtaText').textContent=n?(n===total?'Review the course':'Continue: '+next.title):'Begin the course';}
  $$('.pcard').forEach(c=>{const si=Number(c.dataset.si),d=sectionDone(si),tot=sections[si].topics.length;
   $('.bar i',c).style.width=(d/tot*100)+'%';$('.pcard-count',c).textContent=d+' / '+tot;
   const nx=sections[si].topics.findIndex((_,ti)=>!done.has('s'+(si+1)+'-t'+(ti+1)));
   c.href='#s'+(si+1)+'-t'+((nx<0?0:nx)+1);$('.pcard-go span',c).textContent=d===0?'Start':d===tot?'Review':'Continue';});
  $$('.topic-link').forEach(a=>a.classList.toggle('is-done',done.has(a.dataset.id)));
  if(current){const d=sectionDone(current.si),tot=sections[current.si].topics.length;byId('sideBar').style.width=(d/tot*100)+'%';byId('sideProgressText').textContent=d+' / '+tot+' done';byId('topicDone').hidden=!done.has(current.id);}
 }

 /* ---------- home ---------- */
 sections.forEach((s,i)=>{
  const n=i+1,available=s.topics.every((_,ti)=>hasLesson('s'+n+'-t'+(ti+1)));
  const o=document.createElement('option');o.value=String(i);o.textContent=n+' · '+(s.short||s.title);byId('sectionSelect').append(o);
  if(available){
   const a=document.createElement('a');a.className='pcard rv '+(s.color||'');a.dataset.si=i;a.href='#s'+n+'-t1';a.style.setProperty('--d',(i*.07)+'s');
   const mins=s.topics.reduce((m,t)=>m+(t[2]||5),0);
   a.innerHTML='<div class="pcard-top"><div><span class="pcard-num">Section '+n+'</span><h3>'+esc(s.title)+'</h3></div><span class="pcard-ic">'+icon(s.icon||'i-bolt')+'</span></div><p>'+esc(s.description)+'</p>'+
    '<div class="pcard-topics">'+s.topics.slice(0,-1).map(t=>'<span>'+esc(t[0].split(':')[0])+'</span>').join('')+'</div>'+
    '<div class="pcard-foot"><div class="bar"><i></i></div><span class="pcard-count"></span><span class="pcard-go"><span>Start</span>'+icon('i-arrow')+'</span></div>'+
    '<span class="pcard-count" style="margin-top:-6px">'+s.topics.length+' lessons · about '+mins+' min</span>';
   byId('sectionCards').append(a);
  }else{
   const a=document.createElement('a');a.className='scard rv';a.href='#s'+n+'-t1';
   a.innerHTML='<b>SECTION '+n+'</b><strong>'+esc(s.title)+'</strong><span>'+esc(s.description)+'</span>';
   byId('soonCards').append(a);
  }
 });

 /* ---------- glossary ---------- */
 function paintGlossary(){
  const q=byId('glossarySearch').value.trim().toLowerCase(),list=byId('glossaryList');list.replaceChildren();
  const hits=glossary.filter(g=>!q||(g[0]+' '+g[1]).toLowerCase().includes(q)).sort((a,b)=>a[0].localeCompare(b[0]));
  hits.forEach(g=>{const t=flat.find(f=>f.id===g[2]),a=document.createElement(t&&hasLesson(t.id)?'a':'div');a.className='gitem';if(a.tagName==='A')a.href='#'+g[2];
   const b=document.createElement('b'),p=document.createElement('p');b.textContent=g[0];p.textContent=g[1];a.append(b,p);
   if(t&&hasLesson(t.id)){const s=document.createElement('span');s.innerHTML='Lesson '+(t.si+1)+'.'+(t.ti+1)+' · '+esc(t.title)+icon('i-arrow');a.append(s);}
   list.append(a);});
  byId('glossaryCount').textContent=hits.length?hits.length+(hits.length===1?' term':' terms'):'No term matches “'+q+'”. Try a shorter word.';
 }
 byId('glossarySearch').addEventListener('input',paintGlossary);

 /* ---------- side drawer (small screens) ---------- */
 function setSide(open){
  const side=byId('side');side.classList.toggle('open',open);byId('sideBackdrop').hidden=!open||!narrow.matches;
  byId('menuBtn').setAttribute('aria-expanded',String(open));document.body.style.overflow=open&&narrow.matches?'hidden':'';
  [byId('lesson'),$('.top'),$('.site-foot'),$('.skip')].forEach(el=>el.inert=open&&narrow.matches);
  if(open&&narrow.matches)byId('sideClose').focus();
 }
 byId('menuBtn').addEventListener('click',()=>setSide(!byId('side').classList.contains('open')));
 byId('sideClose').addEventListener('click',()=>{setSide(false);byId('menuBtn').focus();});
 byId('sideBackdrop').addEventListener('click',()=>{setSide(false);byId('menuBtn').focus();});
 narrow.addEventListener('change',()=>setSide(false));
 byId('sectionSelect').addEventListener('change',e=>{location.hash='s'+(Number(e.target.value)+1)+'-t1';});

 /* ---------- reader ---------- */
 let current=null,revealIO=null;
 function render(){
  const id=location.hash.slice(1),item=flat.find(t=>t.id===id);
  const gloss=id==='glossary';
  byId('overview').hidden=!!item||gloss;byId('glossaryPage').hidden=!gloss;byId('reader').hidden=!item;byId('menuBtn').hidden=!item;setSide(false);
  current=item||null;byId('readBar').style.width='0';
  if(gloss){byId('lessonContent').replaceChildren();document.title='Glossary · Ray2Volt Learn';paintProgress();paintGlossary();window.scrollTo(0,0);return;}
  if(!item){byId('lessonContent').replaceChildren();document.title='Ray2Volt Learn';paintProgress();observeReveals(byId('overview'));window.scrollTo(0,0);return;}
  const s=sections[item.si],t=s.topics[item.ti],template=byId('lesson-'+id),n=item.si+1;
  byId('sectionSelect').value=String(item.si);byId('crumbSection').textContent='Section '+n+' · '+s.title;
  byId('topicIndex').textContent='Lesson '+n+'.'+(item.ti+1);byId('topicTime').innerHTML=template?icon('i-clock')+(t[2]||5)+' min':'Outline only';
  byId('topicTitle').textContent=t[0];byId('lessonContent').style.setProperty('--ln','"'+n+'.'+(item.ti+1)+'."');byId('outlineDescription').textContent=t[1];
  const body=byId('lessonContent');body.hidden=!template;byId('outlineLesson').hidden=!!template;body.replaceChildren();
  byId('topicList').innerHTML=s.topics.map((topic,i)=>{const tid='s'+n+'-t'+(i+1);return '<a class="topic-link" data-id="'+tid+'" href="#'+tid+'"'+(i===item.ti?' aria-current="page"':'')+'><span class="tdot"><span>'+(i+1)+'</span>'+icon('i-check')+'</span><span>'+esc(topic[0])+(hasLesson(tid)?'':'<small>Outline only</small>')+'</span></a>';}).join('');
  const index=flat.indexOf(item),prev=flat[index-1],next=flat[index+1];
  byId('previousTopic').href=prev?'#'+prev.id:'#overview';byId('previousTopic').innerHTML='<span class="foot-dir">'+icon('i-back')+(prev?'Previous':'Back to')+'</span><span class="foot-title">'+(prev?esc(prev.title):'All sections')+'</span>';
  byId('nextTopic').href=next?'#'+next.id:'#overview';byId('nextTopic').innerHTML='<span class="foot-dir">'+(next?(template?'Mark complete and continue':'Next'):'Finish')+icon('i-arrow')+'</span><span class="foot-title">'+(next?esc(next.title):'Back to all sections')+'</span>';
  document.title=t[0]+' · Ray2Volt Learn';
  if(template){body.append(template.content.cloneNode(true));initLesson(body);}
  paintProgress();window.scrollTo(0,0);
  const cur=$('.topic-link[aria-current]');if(cur&&cur.scrollIntoView&&!narrow.matches)cur.scrollIntoView({block:'nearest'});
 }
 byId('nextTopic').addEventListener('click',()=>{if(current)markDone(current.id,true);});

 function initLesson(root){
  $$('input[type=range]',root).forEach(r=>{const l=r.closest('.slider')&&$('.slider-top>span',r.closest('.slider'));if(l&&!r.hasAttribute('aria-label'))r.setAttribute('aria-label',l.textContent.trim());paintRange(r);});
  $$('.seg',root).forEach(seg=>{const b=$('button[aria-pressed=true]',seg)||$('button',seg);if(b)applySeg(seg,b,false);});
  $$('[data-tog]',root).forEach(t=>{hostOf(t).dataset[t.dataset.tog]=String(t.getAttribute('aria-pressed')==='true');});
  $$('svg.ic',root).forEach(s=>s.setAttribute('aria-hidden','true'));
  /* wide diagrams stay readable on phones: let them scroll sideways instead of shrinking */
  $$('.fig-stage svg[viewBox]:not(.ic)',root).forEach(svg=>{const w=svg.viewBox.baseVal.width,box=svg.parentElement;
   if(w<600||svg.closest('.chain,button')||svg.hasAttribute('data-fit'))return;box.classList.add('scroll-x');
   if(!box.nextElementSibling||!box.nextElementSibling.classList.contains('swipe-hint')){const h=document.createElement('p');h.className='swipe-hint';h.textContent='↔ Swipe sideways to see the whole picture';box.after(h);}});
  $$('[data-quiz]',root).forEach(q=>{try{buildQuiz(q);}catch(err){console.error('quiz',err);}});
  $$('[data-lab]',root).forEach(el=>{const fn=labs[el.dataset.lab];if(fn){try{fn(el);}catch(err){console.error('lab '+el.dataset.lab,err);}}else console.warn('No lab named '+el.dataset.lab);});
  observeReveals(root);
 }

 /* ---------- reveal on scroll ---------- */
 function observeReveals(root){
  if(revealIO)revealIO.disconnect();
  const items=$$('.lesson-body>*,.blk>*:not(h2),.rv',root).filter(e=>!e.matches('.sources'));
  $$('.tiles,.steps,.chain,.yesno',root).forEach(g=>[...g.children].forEach((c,i)=>{c.classList.add('rv');c.style.setProperty('--d',(i*.08)+'s');items.push(c);}));
  items.forEach(e=>e.classList.add('rv'));
  if(!('IntersectionObserver' in window)||reduce.matches){items.forEach(e=>e.classList.add('in'));return;}
  revealIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');revealIO.unobserve(e.target);}}),{rootMargin:'0px 0px -6% 0px',threshold:.04});
  items.forEach(e=>revealIO.observe(e));
 }

 /* ---------- controls (delegated, so lessons need no wiring) ---------- */
 function paintRange(r){const p=(r.value-r.min)/(r.max-r.min)*100;r.style.setProperty('--p',p+'%');
  const o=r.closest('.slider')&&$('output',r.closest('.slider'));if(o&&!o.dataset.out){const v=Number(r.value);o.textContent=(r.dataset.pre||'')+fmt(v,2)+(r.dataset.unit||'');}}
 function hostOf(el){return el.closest('[data-lab],.fig,.quiz,.lesson-body')||document.body;}
 function applySeg(seg,btn,fire=true){
  $$('button',seg).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  const name=seg.dataset.seg||'mode',value=btn.dataset.v,host=hostOf(seg);host.dataset[name]=value;
  $$('[data-when]',host).forEach(el=>{const [k,v]=el.dataset.when.split(':');if(k!==name)return;el.style.display=v.split('|').includes(value)?'':'none';});
  if(fire)seg.dispatchEvent(new CustomEvent('seg',{bubbles:true,detail:{name,value}}));
 }
 document.addEventListener('input',e=>{if(e.target.matches('input[type=range]'))paintRange(e.target);});
 document.addEventListener('click',e=>{
  const sb=e.target.closest('.seg button');if(sb){applySeg(sb.closest('.seg'),sb);return;}
  const tg=e.target.closest('[data-tog]');
  if(tg){const on=tg.getAttribute('aria-pressed')!=='true';tg.setAttribute('aria-pressed',String(on));hostOf(tg).dataset[tg.dataset.tog]=String(on);
   if(tg.dataset.on)tg.lastChild.textContent=on?tg.dataset.on:tg.dataset.off;
   tg.dispatchEvent(new CustomEvent('tog',{bubbles:true,detail:{name:tg.dataset.tog,value:on}}));return;}
  const op=e.target.closest('.opt');if(op&&!op.disabled)answer(op);
  const qn=e.target.closest('.q-next');if(qn)nextQuestion(qn);
  const rs=e.target.closest('[data-quiz-reset]');if(rs)resetQuiz(rs.closest('.quiz'));
  if(e.target.closest('.topic-link')&&narrow.matches)setSide(false);
 });

 /* ---------- quiz ---------- */
 function buildQuiz(quiz){
  const qs=$$('.q',quiz),title=quiz.dataset.title||'Review questions';
  const head=document.createElement('div');head.className='quiz-head';
  head.innerHTML='<h3>'+icon('i-question')+esc(title)+'</h3><div class="quiz-score"><span class="quiz-dots">'+qs.map(()=>'<i></i>').join('')+'</span></div>';
  quiz.prepend(head);
  qs.forEach((q,qi)=>{
   const opts=$$('.opt',q),wrap=document.createElement('div');wrap.className='opts';if(!opts.length){console.warn('quiz question has no .opt',q);return;}opts[0].before(wrap);
   opts.forEach((o,i)=>{o.type='button';const label=o.innerHTML;o.innerHTML='<span class="opt-k">'+'ABCDEF'[i]+'</span><span>'+label+'</span>';wrap.append(o);});
   const n=document.createElement('span');n.className='q-n';n.textContent=qs.length>1?'Question '+(qi+1)+' of '+qs.length:'Question';q.prepend(n);
   const why=$('.q-why',q);if(why){why.dataset.html=why.innerHTML;}
  });
  const end=document.createElement('div');end.className='quiz-end';end.innerHTML='<strong></strong><p></p><button class="btn sm" type="button" data-quiz-reset>Try again</button>';quiz.append(end);
  /* long quizzes show one question at a time */
  if(qs.length>5){quiz.classList.add('stepper');qs[0].classList.add('active');
   qs.forEach((q,qi)=>{const b=document.createElement('button');b.type='button';b.className='btn primary sm q-next';b.hidden=true;b.innerHTML=(qi===qs.length-1?'See my score':'Next question')+icon('i-arrow');q.append(b);});}
 }
 function nextQuestion(btn){
  const q=btn.closest('.q'),quiz=q.closest('.quiz'),qs=$$('.q',quiz),i=qs.indexOf(q);q.classList.remove('active');
  if(qs[i+1]){qs[i+1].classList.add('active');const f=$('.opt',qs[i+1]);if(f)f.focus({preventScroll:true});quiz.scrollIntoView({block:'nearest'});}
  else{quiz.classList.add('review');const end=$('.quiz-end',quiz);end.tabIndex=-1;end.focus({preventScroll:true});end.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});}
 }
 function answer(op){
  const q=op.closest('.q'),quiz=q.closest('.quiz'),right=op.hasAttribute('data-correct');
  $$('.opt',q).forEach(o=>{o.disabled=true;if(o.hasAttribute('data-correct')){o.classList.add('right');$('.opt-k',o).innerHTML=icon('i-check');}});
  if(!right){op.classList.add('wrong');$('.opt-k',op).innerHTML=icon('i-x');q.classList.add('missed');}
  q.classList.add('done');const why=$('.q-why',q);if(why)why.innerHTML='<b>'+(right?'Correct. ':'Incorrect. ')+'</b>'+why.dataset.html;
  const qs=$$('.q',quiz),dots=$$('.quiz-dots i',quiz);dots[qs.indexOf(q)].className=right?'r':'w';
  const nx=$('.q-next',q);if(nx)nx.hidden=false;
  if(why){why.tabIndex=-1;why.focus({preventScroll:true});}else if(nx)nx.focus({preventScroll:true});
  if(qs.every(x=>x.classList.contains('done'))){
   const score=qs.filter(x=>!x.classList.contains('missed')).length,all=score===qs.length;
   $('.quiz-end strong',quiz).textContent=score+' of '+qs.length+' correct';
   $('.quiz-end p',quiz).textContent=all?'All answers correct.':score>=qs.length*.6?'Review the explanations for the questions answered incorrectly before continuing.':'Re-read the lesson and attempt the questions again before continuing.';
   quiz.classList.add('finished');if(current)markDone(current.id);
  }
 }
 function resetQuiz(quiz){
  quiz.classList.remove('finished','review');$$('.quiz-dots i',quiz).forEach(d=>d.className='');
  $$('.q',quiz).forEach((q,qi)=>{q.classList.remove('done','missed');q.classList.toggle('active',qi===0&&quiz.classList.contains('stepper'));const nx=$('.q-next',q);if(nx)nx.hidden=true;$$('.opt',q).forEach((o,i)=>{o.disabled=false;o.classList.remove('right','wrong');$('.opt-k',o).textContent='ABCDEF'[i];});});
  const f=$('.opt',quiz);if(f)f.focus({preventScroll:true});quiz.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'});
 }

 /* ---------- misc ---------- */
 addEventListener('scroll',()=>{if(!current)return;const h=document.documentElement,max=h.scrollHeight-innerHeight;byId('readBar').style.width=(max>0?clamp(h.scrollTop/max,0,1)*100:0)+'%';},{passive:true});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&byId('side').classList.contains('open')){setSide(false);byId('menuBtn').focus();}
  if(!current||e.defaultPrevented||e.target.closest('input,select,textarea,button,summary,a,[tabindex="0"],[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowRight')location.hash=byId('nextTopic').getAttribute('href');if(e.key==='ArrowLeft')location.hash=byId('previousTopic').getAttribute('href');
 });
 $('.skip').addEventListener('click',e=>{e.preventDefault();(current?byId('topicTitle'):byId('main')).focus();});
 let printOpen=[];
 addEventListener('beforeprint',()=>{printOpen=$$('#lessonContent details').map(d=>[d,d.open]);printOpen.forEach(([d])=>d.open=true);});
 addEventListener('afterprint',()=>printOpen.forEach(([d,o])=>d.open=o));
 addEventListener('hashchange',()=>{const keep=document.activeElement===byId('sectionSelect');render();if(!keep)(current?byId('topicTitle'):byId('main')).focus({preventScroll:true});});
 const start=()=>{$$('svg.ic').forEach(s=>s.setAttribute('aria-hidden','true'));render();};
 return {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$,byId,icon,esc,markDone,toast,reduce,start};
})();
