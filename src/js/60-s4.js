/* ============ SECTION 4 labs: bills and preliminary sizing ============ */
(()=>{
const {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$,plot}=R2V;
const sum=a=>a.reduce((x,y)=>x+y,0);
const hours=[...Array(24).keys()].map(h=>String(h).padStart(2,'0'));

/* ---------- teaching model (unchanged logic): hourly overlap, a 30-day month, fictional flat bill ---------- */
const profiles=Object.freeze({
 day:Object.freeze([1,1,1,1,1,1,2,4,8,10,10,10,10,10,10,8,6,3,2,1,1,1,1,1]),
 night:Object.freeze([8,8,8,8,8,6,3,2,1,1,1,1,1,1,1,2,3,5,8,10,10,10,10,9]),
 continuous:Object.freeze(Array(24).fill(1))
});
const solarWeights=Object.freeze([0,0,0,0,0,0,1,3,6,9,12,14,15,14,11,8,5,2,0,0,0,0,0,0]);
const constants=Object.freeze({days:30,closedRatio:0.15,importRate:8,otherCharges:12000,exportRate:0});
function calculate({capacity,monthlyKwh,pattern,openDays,yieldPerDay}){
 if(![capacity,monthlyKwh,openDays,yieldPerDay].every(Number.isFinite)||capacity<0||capacity>950||monthlyKwh<0||monthlyKwh>1000000||!Number.isInteger(openDays)||openDays<1||openDays>30||yieldPerDay<1||yieldPerDay>6||!Object.hasOwn(profiles,pattern))throw new RangeError('Enter a valid capacity, monthly consumption, profile, operating days and yield.');
 const closedDays=30-openDays,dailyLoad=monthlyKwh/(openDays+closedDays*constants.closedRatio);
 const weights=profiles[pattern],weightTotal=sum(weights),solarTotal=sum(solarWeights);
 const operatingDay=weights.map((w,h)=>({hour:h,load:dailyLoad*w/weightTotal,solar:capacity*yieldPerDay*solarWeights[h]/solarTotal}));
 const closedDay=operatingDay.map(row=>({...row,load:dailyLoad*constants.closedRatio/24}));
 for(const day of [operatingDay,closedDay])for(const row of day){row.onsite=Math.min(row.load,row.solar);row.surplus=row.solar-row.onsite;row.imports=row.load-row.onsite;}
 const total=key=>sum(operatingDay.map(x=>x[key]))*openDays+sum(closedDay.map(x=>x[key]))*closedDays;
 const generation=total('solar'),onsite=total('onsite'),surplus=total('surplus'),imports=total('imports');
 const before=monthlyKwh*constants.importRate+constants.otherCharges,after=imports*constants.importRate+constants.otherCharges;
 return {load:monthlyKwh,generation,onsite,surplus,imports,before,after,reduction:before-after,dailyLoad,openDays,closedDays,operatingDay,closedDay};
}
window.Section4Model=Object.freeze({calculate,profiles,solarWeights,constants});

/* one day as a chart: load split into "solar used on site" + "grid import", with the solar curve on top */
function drawDay(svg,rows,yMax){
 return plot(svg,{xLabels:hours,xEvery:3,xTitle:'Hour',yUnit:'kWh',stacked:true,yMax,h:280,series:[
  {name:'Solar used on site',data:rows.map(r=>r.onsite),color:'ac',type:'bar'},
  {name:'Bought from grid',data:rows.map(r=>r.imports),color:'grid',type:'bar'},
  {name:'Solar generation',data:rows.map(r=>r.solar),color:'sun',type:'line'}]});
}
/* round for display so the shown parts always add up to the shown whole: a = b + (a - b) */
const r1=v=>Math.round(v*10)/10;
const niceMax=v=>{const e=Math.pow(10,Math.floor(Math.log10(Math.max(v,1e-9)))),m=v/e;return [1,1.2,1.6,2,2.4,3.2,4,6,8,10].find(c=>m<=c+1e-9)*e;};
function tween(from,to,ms,cb){
 if(R2V.reduce.matches||ms<=0){cb(to);return;}
 const t0=performance.now();(function step(now){const k=clamp((now-t0)/ms,0,1),e=1-Math.pow(1-k,3);cb(from+(to-from)*e);if(k<1)requestAnimationFrame(step);})(t0);
}

/* ---------- the four fictional teaching bills ---------- */
const BILLS={
 A:{tag:'LT bill A',acct:'TRAIN-LT-01',cat:'LT business',period:'1–30 April',days:30,due:'15 May',site:'26 operating days',
  caps:[['load','Sanctioned load','25 kW']],
  regs:[{k:'kwh',name:'Energy meter reading · kWh',prev:12500,pres:15500,mf:1,units:'3,000 kWh'}],
  lines:[['energy','Energy charge','3,000 kWh × ₹8',24000],['fixed','Fixed charge','25 kW × ₹40',1000],['duty','Duty (illustrative)','3,000 kWh × ₹0.06',180],['adj','Period adjustment','3,000 kWh × ₹0.05',150]],
  current:25330,arrears:1200,credit:200,payable:26330},
 B:{tag:'LT bill B',acct:'TRAIN-LT-01',cat:'LT business',period:'Next period',days:30,site:'20 operating days',
  caps:[['load','Sanctioned load','25 kW']],
  regs:[{k:'kwh',name:'Energy meter reading · kWh',prev:15500,pres:17900,mf:1,units:'2,400 kWh'}],
  lines:[['energy','Energy charge','2,400 kWh × ₹8',19200],['fixed','Fixed charge','25 kW × ₹40',1000],['duty','Duty (illustrative)','2,400 kWh × ₹0.06',144],['adj','Period adjustment','2,400 kWh × ₹0.05',120]],
  current:20464,arrears:0,credit:0,payable:20464},
 C:{tag:'HT bill C',acct:'TRAIN-HT-01',cat:'HT business',period:'1–30 April',days:30,due:'15 May',site:'Daytime production',
  caps:[['cd','Contract demand','300 kVA'],['rmd','Recorded max. demand','240 kVA'],['bd','Billing demand','270 kVA']],
  regs:[{k:'kwh',name:'Active energy reading · kWh',prev:50000,pres:50375,mf:80,units:'30,000 kWh'},{k:'kvah',name:'Apparent energy reading · kVAh',prev:8000,pres:8400,mf:80,units:'32,000 kVAh'}],
  lines:[['energy','Energy charge','32,000 kVAh × ₹7.50',240000],['dem','Demand charge','270 kVA × ₹400',108000],['tod','Time-of-day adjustment','Supplied teaching figure',3000],['duty','Duty (illustrative)','30,000 kWh × ₹0.06',1800],['adj','Period adjustment','Supplied teaching figure',1200]],
  current:354000,arrears:10000,credit:4000,payable:360000},
 D:{tag:'HT bill D',acct:'TRAIN-HT-02',cat:'HT business',period:'Same month',days:30,site:'Night-heavy operation',
  caps:[['cd','Contract demand','300 kVA'],['bd','Billing demand','270 kVA']],
  regs:[{k:'kwh',name:'Active energy · kWh',units:'30,000 kWh'},{k:'kvah',name:'Apparent energy · kVAh',units:'37,500 kVAh'}],
  lines:[['energy','Energy charge','37,500 kVAh × ₹7.50',281250],['dem','Demand charge','270 kVA × ₹400',108000],['tod','Time-of-day adjustment','Supplied teaching figure',6000],['duty','Duty (illustrative)','30,000 kWh × ₹0.06',1800],['adj','Period adjustment','Supplied teaching figure',1200]],
  current:398250,arrears:0,credit:0,payable:398250}
};
const kv=(k,v)=>'<span class="s4-kv"><i>'+k+'</i><b>'+v+'</b></span>';
const zone=(id,inner,cls)=>'<button type="button" class="s4-zone'+(cls?' '+cls:'')+'" data-z="'+id+'">'+inner+'</button>';
const line=(id,label,work,amt,cls)=>zone(id,'<span class="s4-ln"><b>'+label+'</b>'+(work?'<i>'+work+'</i>':'')+'</span><span class="s4-amt">'+amt+'</span>','s4-line'+(cls?' '+cls:''));
function paper(b){
 let h='<div class="s4-paper-top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2.5 5 13.5h6l-1 8 8.5-11h-6z"/></svg><span><b>Electricity bill</b><i>Fictional teaching bill · all rates are invented</i></span><em>'+b.tag+'</em></div>';
 h+='<div class="s4-cols">'+zone('id',kv('Service no.',b.acct)+kv('Category',b.cat))+zone('period',kv('Billing period',b.period)+kv('Days billed',b.days)+(b.due?kv('Pay by',b.due):''))+'</div>';
 h+=b.caps.length>1?'<div class="s4-cols s4-c3">'+b.caps.map(c=>zone(c[0],kv(c[1],c[2]))).join('')+'</div>':zone(b.caps[0][0],kv(b.caps[0][1],b.caps[0][2]));
 h+=b.regs.map(r=>zone('reg-'+r.k,'<span class="s4-regname">'+r.name+'</span><span class="s4-reg">'+(r.prev!=null?kv('Previous',fmt(r.prev))+kv('Present',fmt(r.pres))+kv('MF','× '+r.mf):'')+kv('Units',r.units)+'</span>','s4-regz')).join('');
 h+='<div class="s4-lines">'+b.lines.map(l=>line(l[0],l[1],l[2],(l[0]==='tod'?'+ ':'')+inr(l[3]))).join('')+
  line('current','Current-period charges','',inr(b.current),'s4-sub')+
  line('arrears','Previous balance',b.arrears?'Unpaid amount brought forward':'Nothing brought forward',(b.arrears?'+ ':'')+inr(b.arrears))+
  line('credit','Credit already recorded',b.credit?'An account credit, not solar export':'None this period',(b.credit?'− ':'')+inr(b.credit))+
  line('payable','Amount payable','',inr(b.payable),'s4-pay')+'</div>';
 if(b.site)h+=zone('site','<i>Reported by the site</i><b>'+b.site+'</b><i>not printed on the bill</i>','s4-sticky');
 return h;
}

/* odometer-style meter: rolls from the previous reading to the present one */
function buildMeter(a,b,unit){
 const n=Math.max(String(b).length,5),el=document.createElement('div');el.className='s4-meter';
 el.innerHTML='<div class="s4-meter-face"><span class="s4-meter-unit">'+unit+'</span><div class="s4-odo">'+Array(n).fill('<span class="s4-wheel"><span>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>').join('')+'</div></div><div class="s4-meter-cap"></div>';
 const wheels=$$('.s4-wheel>span',el),cap=$('.s4-meter-cap',el);let timer;
 const set=(v,label)=>{String(v).padStart(n,'0').split('').forEach((d,i)=>{wheels[i].style.transform='translateY(-'+d*10+'%)';});cap.textContent=label+': '+fmt(v);};
 el.roll=()=>{clearTimeout(timer);
  if(R2V.reduce.matches){set(b,'Present reading');return;}
  el.classList.add('jump');set(a,'Previous reading');void el.offsetWidth;el.classList.remove('jump');
  timer=setTimeout(()=>set(b,'Present reading'),700);};
 return el;
}

/* tappable / step-through bill. Items in the lesson: <div class="s4-item" data-zones="energy fixed" [data-solar=yes|part|no] [data-odo="a,b,unit"]> */
const SOLAR={yes:['s4-chip yes','Reduced by solar used on site'],part:['s4-chip part','Depends on the tariff and timing'],no:['s4-chip no','Not changed by solar']};
lab('s4-bill',root=>{
 const b=BILLS[root.dataset.bill],pap=$('[data-paper]',root),panel=$('[data-panel]',root),side=panel.parentNode,items=$$('.s4-item',root);
 pap.innerHTML=paper(b);
 const narrow=matchMedia('(max-width:860px)'),steps=root.dataset.steps!=null;
 items.forEach(it=>{
  if(it.dataset.solar&&SOLAR[it.dataset.solar]){const c=document.createElement('span');c.className=SOLAR[it.dataset.solar][0];c.textContent=SOLAR[it.dataset.solar][1];it.append(c);}
  if(it.dataset.odo){const [a,z,u]=it.dataset.odo.split(',');it._meter=buildMeter(Number(a),Number(z),u||'kWh');const h=$('h4',it);(h||it.firstChild).after(it._meter);}
 });
 const used=new Set(items.flatMap(it=>it.dataset.zones.split(' ')));
 $$('.s4-zone',pap).forEach(z=>{if(!used.has(z.dataset.z)){z.disabled=true;z.classList.add('s4-quiet');}});
 const nav=document.createElement('div');nav.className='s4-nav';
 nav.innerHTML='<button type="button" class="btn sm" data-go="-1">'+R2V.icon('i-back')+'Back</button><span class="s4-count"></span><button type="button" class="btn sm primary" data-go="1">Next'+R2V.icon('i-arrow')+'</button>';
 panel.append(nav);
 let cur=0;
 function place(){
  const hot=$$('.s4-zone.hot',pap);
  if(narrow.matches){let a=hot[hot.length-1];if(a&&a.parentNode.classList.contains('s4-cols'))a=a.parentNode;if(a&&panel.previousElementSibling!==a)a.after(panel);panel.style.transform='';}
  else{if(panel.parentNode!==side)side.append(panel);
   const top=hot.length?hot[0].offsetTop:0,max=Math.max(0,pap.offsetHeight-panel.offsetHeight);panel.style.transform='translateY('+clamp(top-8,0,max)+'px)';}
 }
 function show(i,user){
  cur=clamp(i,0,items.length-1);const it=items[cur],zs=it.dataset.zones.split(' ');
  items.forEach(x=>x.classList.toggle('on',x===it));
  $$('.s4-zone',pap).forEach(z=>z.classList.toggle('hot',zs.includes(z.dataset.z)));
  $('.s4-count',nav).textContent=(steps?'Step ':'')+(cur+1)+' of '+items.length;
  $('[data-go="-1"]',nav).disabled=cur===0;$('[data-go="1"]',nav).disabled=cur===items.length-1;
  place();if(it._meter)it._meter.roll();
  if(user&&narrow.matches)panel.scrollIntoView({block:'nearest',behavior:R2V.reduce.matches?'auto':'smooth'});
 }
 pap.addEventListener('click',e=>{const z=e.target.closest('.s4-zone');if(!z||z.disabled)return;const i=items.findIndex(it=>it.dataset.zones.split(' ').includes(z.dataset.z));if(i>=0)show(i,true);});
 nav.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)show(cur+Number(g.dataset.go),true);});
 if('ResizeObserver' in window)new ResizeObserver(place).observe(pap);
 show(0);
});

/* 4.1 meter reading demo */
lab('s4-odo',root=>{
 const EX={a:[12500,15500,1,'kWh','3,000 kWh','LT bill A. The meter is connected directly to the supply, so the multiplying factor is 1 and the difference of readings is the energy.'],
  c:[50000,50375,80,'kWh','30,000 kWh','HT bill C. The meter is supplied through instrument transformers and registers a fixed fraction of the energy, so each registered kWh represents 80 kWh supplied.'],
  v:[8000,8400,80,'kVAh','32,000 kVAh','HT bill C, apparent-energy register. The same method applied to the kVAh register gives a different quantity, measured in kVAh.']};
 const slot=$('[data-meter]',root);
 function paint(k){const e=EX[k]||EX.a,m=buildMeter(e[0],e[1],e[3]);slot.replaceChildren(m);m.roll();
  out(root,'prev',fmt(e[0]));out(root,'pres',fmt(e[1]));out(root,'diff',fmt(e[1]-e[0]));out(root,'mf',e[2]);out(root,'units',e[4]);out(root,'note',e[5]);}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.ex);
});

/* 4.2 the meter remembers the highest demand of the month */
lab('s4-demand',root=>{
 const data=[60,60,58,58,60,70,110,160,200,225,235,240,228,236,230,215,190,150,110,90,75,68,62,60],svg=$('svg[data-plot]',root);
 const g=plot(svg,{xLabels:hours,xEvery:3,xTitle:'Hour',yUnit:'kVA',yMax:320,yTicks:4,dec:0,series:[{name:'Demand',data,color:'load',type:'area'}],
  refs:[{v:300,label:'Contract demand 300 kVA',color:'grid'},{v:270,label:'Billing demand 270 kVA',color:'load'}]});
 const hw=svgEl('path',{class:'s4-hw'},svg),tag=svgEl('text',{class:'d-tick s4-hwtag','text-anchor':'start'},svg),dot=svgEl('circle',{r:6,class:'s4-dot'},svg);
 const at=h=>{const i=Math.floor(h),f=h-i;return data[i]+(data[Math.min(23,i+1)]-data[i])*f;};
 raf(root,t=>{
  const span=10,k=R2V.reduce.matches?1:Math.min(1,(t%span)/(span-2)),h=k*23;let peak=0;
  for(let i=0;i<=Math.floor(h);i++)peak=Math.max(peak,data[i]);peak=Math.max(peak,at(h));
  dot.setAttribute('cx',g.x(0)+(g.x(23)-g.x(0))*k);dot.setAttribute('cy',g.y(at(h)));
  hw.setAttribute('d','M'+g.x(0)+' '+g.y(peak)+'H'+g.x(23));tag.setAttribute('x',g.x(0)+6);tag.setAttribute('y',g.y(peak)-6);tag.textContent='Maximum so far: '+Math.round(peak)+' kVA';
  out(root,'now',Math.round(at(h)));out(root,'peak',Math.round(peak));
 });
});

/* 4.2 power factor: same useful power, different load on the supply */
lab('s4-pf',root=>{
 const paint=()=>{const pf=vals(root).pf,kva=100/pf;out(root,'pf',pf.toFixed(2));out(root,'kva',fmt(kva,1));out(root,'extra',fmt(kva-100,1));
  $('[data-bar=kw]',root).style.width=(100/150*100)+'%';$('[data-bar=kva]',root).style.width=(kva/150*100)+'%';};
 root.addEventListener('input',paint);paint();
});

/* 4.3 build the amount payable one line at a time */
lab('s4-build',root=>{
 const rows=$$('.s4-led',root),total=$('[data-out=total]',root),bar=$('.s4-prop',root),all=sum(rows.map(r=>Math.abs(Number(r.dataset.amt))));
 rows.forEach(r=>{const i=document.createElement('i');i.className='k-'+r.dataset.kind;i.style.flexGrow=Math.max(Math.abs(Number(r.dataset.amt))/all,.012);r._seg=i;bar.append(i);});
 let n=0,shown=0;
 function paint(){rows.forEach((r,i)=>{r.classList.toggle('on',i<n);r._seg.classList.toggle('on',i<n);});
  const to=sum(rows.slice(0,n).map(r=>Number(r.dataset.amt)));tween(shown,to,500,v=>{total.textContent=inr(v);});shown=to;
  out(root,'stage',n===0?'No lines added':n<=4?'Current-period charges, running total':n<rows.length?'Current-period charges with account movements':'Amount payable');
  $('[data-act=next]',root).disabled=n>=rows.length;root.dataset.full=String(n>=rows.length);}
 root.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;if(a.dataset.act==='next')n=Math.min(rows.length,n+1);else if(a.dataset.act==='all')n=rows.length;else n=0;paint();});
 n=rows.length;paint();
});

/* 4.3 time-of-day: same 1,000 kWh, different split */
lab('s4-tod',root=>{
 const paint=()=>{const hi=vals(root).hi,lo=1000-hi,c=hi*10+lo*7;out(root,'hi',fmt(hi));out(root,'lo',fmt(lo));out(root,'hic',inr(hi*10));out(root,'loc',inr(lo*7));out(root,'cost',inr(c));out(root,'avg','₹'+(c/1000).toFixed(2));
  $('[data-bar=hi]',root).style.flexGrow=hi||.0001;$('[data-bar=lo]',root).style.flexGrow=lo||.0001;};
 root.addEventListener('input',paint);paint();
});

/* generic comparison bars: rows carry data-vals="a,b,c"; the seg picks which column to show */
lab('s4-bars',root=>{
 const rows=$$('.s4-hrow',root),kinds=(root.dataset.fmt||'').split(','),units=(root.dataset.units||'').split('|');
 function paint(k){k=Number(k)||0;const vs=rows.map(r=>Number(r.dataset.vals.split(',')[k])),max=Math.max(...vs);
  rows.forEach((r,i)=>{$('.s4-htrack i',r).style.width=(vs[i]/max*100)+'%';$('.s4-hval',r).textContent=kinds[k]==='inr'?inr(vs[i]):fmt(vs[i],1)+(units[k]?' '+units[k]:'');});}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.view);
});

/* 4.6 twelve months */
lab('s4-year',root=>{
 const M=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'],D=[30,31,30,31,31,30,31,30,31,31,28,31],K=[30000,34100,31500,27900,29450,30000,26350,24000,27900,29450,26600,32750];
 const full={Apr:'April',May:'May',Jun:'June',Jul:'July',Aug:'August',Sep:'September',Oct:'October',Nov:'November',Dec:'December',Jan:'January',Feb:'February',Mar:'March'};
 const NOTE={May:'Highest month. The site attributes it to a production peak, so the cause is confirmed rather than inferred.',Nov:'Lowest month. The site attributes it to a production slowdown. The month remains in the history, labelled with its cause.',
  Feb:'A low total, but the period has only 28 days. The energy per day is 950 kWh, the same as August.',Aug:'A higher total than February but the same 950 kWh per day. The difference in totals is the consumption of three additional days.'};
 const avgDay=sum(K)/sum(D),svg=$('svg[data-plot]',root),chips=$('[data-months]',root);let sel=10,view=root.dataset.view||'total',mark;
 chips.innerHTML=M.map((m,i)=>'<button type="button" class="tog" data-m="'+i+'" aria-pressed="false">'+m+'</button>').join('');
 function draw(){
  const per=view==='day',data=per?K.map((k,i)=>k/D[i]):K;
  const g=plot(svg,{xLabels:M,xTitle:'Month',yUnit:'kWh',dec:per?1:0,yMax:per?1200:40000,yTicks:4,pad:{t:30},series:[{name:per?'per calendar day':'in the billing period',data,color:'load',type:'bar'}],
   refs:[{v:per?avgDay:sum(K)/12,label:'',color:'muted'}]});
  out(root,'avg',per?'Dashed line: weighted annual average, '+fmt(avgDay,1)+' kWh per day':'Dashed line: mean monthly energy, '+fmt(sum(K)/12,0)+' kWh');
  mark=svgEl('path',{class:'s4-pick'},svg);const x=g.x(sel),y=g.y(data[sel]);mark.setAttribute('d','M'+(x-7)+' '+(y-14)+'h14l-7 9z');
  $$('[data-m]',chips).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sel)));
  const d=K[sel]/D[sel],diff=(d/avgDay-1)*100;
  out(root,'month',full[M[sel]]);out(root,'days',D[sel]);out(root,'kwh',fmt(K[sel]));out(root,'perday',fmt(d,1));
  out(root,'note',NOTE[M[sel]]||(Math.abs(diff)<1.5?'Within 1.5% of the annual average of '+fmt(avgDay,1)+' kWh per day.':fmt(Math.abs(diff),0)+'% '+(diff>0?'above':'below')+' the annual average of '+fmt(avgDay,1)+' kWh per day.'));
 }
 chips.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){sel=Number(b.dataset.m);draw();}});
 svg.addEventListener('click',()=>{if(svg._i!=null){sel=clamp(svg._i,0,11);draw();}});
 root.addEventListener('seg',e=>{view=e.detail.value;draw();});draw();
});

/* 4.7 same energy, different timing */
lab('s4-shape',root=>{
 const svg=$('svg[data-plot]',root);
 function draw(){
  const r=calculate({capacity:200,monthlyKwh:30000,pattern:root.dataset.pattern||'day',openDays:26,yieldPerDay:4}),closed=root.dataset.dayview==='closed',rows=closed?r.closedDay:r.operatingDay;
  drawDay(svg,rows,120);
  const on=sum(rows.map(x=>x.onsite)),sol=sum(rows.map(x=>x.solar)),ld=sum(rows.map(x=>x.load)),[L0,O0,S0]=[ld,on,sol].map(Math.round);
  out(root,'load',fmt(L0));out(root,'onsite',fmt(O0));out(root,'surplus',fmt(S0-O0));out(root,'import',fmt(L0-O0));
  out(root,'share',fmt(on/sol*100,0));out(root,'mshare',fmt(r.onsite/r.generation*100,0));out(root,'monsite',fmt(r.onsite,0));
  $('[data-bar=share]',root).style.width=(on/sol*100)+'%';
 }
 root.addEventListener('seg',draw);draw();
});

/* 4.7 one hour at a time: on-site use is the smaller of solar and load */
lab('s4-match',root=>{
 function paint(){const {solar,load}=vals(root),on=Math.min(solar,load);
  out(root,'on',fmt(on));out(root,'sur',fmt(solar-on));out(root,'imp',fmt(load-on));
  const w=v=>(v/160*100)+'%';
  $('[data-bar=s-on]',root).style.width=w(on);$('[data-bar=s-sur]',root).style.width=w(solar-on);
  $('[data-bar=l-on]',root).style.width=w(on);$('[data-bar=l-imp]',root).style.width=w(load-on);
  out(root,'say',!solar&&!load?'No generation and no load in this hour, so there is no energy flow.':solar>load?'Generation exceeds load. The whole load is supplied by solar and the excess is surplus.':solar<load?'Load exceeds generation. All the generation is used on site and the grid supplies the remainder.':'Generation equals load. There is neither surplus nor import.');}
 root.addEventListener('input',paint);
 root.addEventListener('click',e=>{const p=e.target.closest('[data-set]');if(!p)return;const [s,l]=p.dataset.set.split(',');
  [['solar',s],['load',l]].forEach(([k,v])=>{const i=$('[data-in='+k+']',root);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));});});
 paint();
});

/* 4.8 from an energy target to a starting capacity */
lab('s4-start',root=>{
 const arr=$('[data-array]',root);arr.innerHTML=Array(32).fill('<i></i>').join('');const cells=$$('i',arr);
 function paint(){const {target,yield:y}=vals(root),kwp=target/y;
  out(root,'kwp',fmt(kwp,1));out(root,'pct',fmt(target/350000*100,0));out(root,'perday',(y/365).toFixed(1));out(root,'calc',fmt(target)+' ÷ '+fmt(y)+' = '+fmt(kwp,1)+' kWp');
  $('[data-bar=target]',root).style.width=(target/350000*100)+'%';
  cells.forEach((c,i)=>{const f=clamp(kwp/10-i,0,1);c.style.opacity=f>0?1:.18;c.style.setProperty('--f',(f*100)+'%');});}
 root.addEventListener('input',paint);paint();
});

/* 4.9 the sizing lab */
lab('s4-lab',root=>{
 const svg=$('svg[data-plot]',root),DEF={capacity:200,monthly:30000,pattern:'day',open:26,yield:4};
 const PRE={workshop:{capacity:30,monthly:3000,pattern:'day',open:26,yield:4},night:{capacity:200,monthly:30000,pattern:'night',open:26,yield:4},seven:{capacity:750,monthly:150000,pattern:'continuous',open:30,yield:4}};
 let busy=false;
 function apply(p){busy=true;
  [['capacity',p.capacity],['monthly',p.monthly],['open',p.open],['yield',p.yield]].forEach(([k,v])=>{const i=$('[data-in='+k+']',root);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));});
  const b=$('.seg[data-seg=pattern] [data-v='+p.pattern+']',root);if(b)b.click();busy=false;update();}
 function update(){
  if(busy)return;const v=vals(root),raw=$('[data-in=monthly]',root).value.trim();let r;
  const input={capacity:v.capacity,monthlyKwh:Number(raw),pattern:root.dataset.pattern||'day',openDays:v.open,yieldPerDay:v.yield};
  try{if(raw==='')throw new RangeError('empty');r=calculate(input);}
  catch(err){$('[data-err]',root).textContent='Enter a monthly consumption between 0 and 10,00,000 kWh to calculate the results.';$('[data-results]',root).hidden=true;return;}
  $('[data-err]',root).textContent='';$('[data-results]',root).hidden=false;
  const k=n=>fmt(n,1);
  /* display values: surplus and import are taken from the rounded figures, so both balances add up on screen */
  const bal=x=>{const g=r1(x.generation!=null?x.generation:x.solar),l=r1(x.load),o=r1(x.onsite);return {g,l,o,s:r1(g-o),i:r1(l-o)};},d=bal(r);
  out(root,'gen',k(d.g));out(root,'on',k(d.o));out(root,'sur',k(d.s));out(root,'imp',k(d.i));out(root,'dem',k(d.l));
  out(root,'selfuse',r.generation?fmt(r.onsite/r.generation*100,0)+'% of generation used on site':'No generation');
  out(root,'cover',r.load?fmt(r.onsite/r.load*100,0)+'% of consumption supplied by solar':'No consumption');
  const fg=(a,b)=>{const t=a+b||1;return [(a/t*100)+'%',(b/t*100)+'%'];};
  const [g1,g2]=fg(r.onsite,r.surplus),[d1,d2]=fg(r.onsite,r.imports);
  $('[data-bar=g-on]',root).style.width=g1;$('[data-bar=g-sur]',root).style.width=g2;$('[data-bar=d-on]',root).style.width=d1;$('[data-bar=d-imp]',root).style.width=d2;
  out(root,'before',inr(r.before));out(root,'after',inr(r.after));out(root,'cut',inr(r.reduction));
  $('[data-bar=b-after]',root).style.width=(r.before?r.after/r.before*100:100)+'%';
  const closed=root.dataset.dayview==='closed',rows=closed?r.closedDay:r.operatingDay;
  drawDay(svg,rows,niceMax(Math.max(1,...r.operatingDay.map(x=>Math.max(x.load,x.solar)))));
  out(root,'daycap',closed?(r.closedDays?'Closed day: '+k(r.dailyLoad*constants.closedRatio)+' kWh of standby load, spread evenly over 24 hours, against '+k(input.capacity*input.yieldPerDay)+' kWh of generation. The month contains '+r.closedDays+' closed days.':'With these inputs there are no closed days; every day is an operating day.'):'Operating day: '+k(r.dailyLoad)+' kWh of load against '+k(input.capacity*input.yieldPerDay)+' kWh of generation. The month contains '+r.openDays+' operating days.');
  $('[data-hourly]',root).innerHTML=r.operatingDay.map((x,h)=>{const e=bal(x);return '<tr><th scope="row">'+hours[h]+':00</th><td class="r">'+k(e.l)+'</td><td class="r">'+k(e.g)+'</td><td class="r">'+k(e.o)+'</td><td class="r">'+k(e.s)+'</td><td class="r">'+k(e.i)+'</td><td class="r">'+k(r.closedDay[h].load)+'</td><td class="r">'+k(r.closedDay[h].onsite)+'</td></tr>';}).join('');
  $('[data-work]',root).innerHTML=
   '<li><h4>Generation</h4><p>'+input.capacity+' kWp × '+input.yieldPerDay+' kWh/kWp/day × 30 days = <b>'+k(d.g)+' kWh</b>.</p></li>'+
   '<li><h4>Load on one operating day</h4><p>Monthly consumption ÷ (operating days + closed days × 0.15): '+k(d.l)+' ÷ ('+r.openDays+' + '+r.closedDays+' × 0.15) = <b>'+k(r.dailyLoad)+' kWh/day</b>. A closed day is assumed to use 15% of this, spread evenly over 24 hours.</p></li>'+
   '<li><h4>Hourly matching</h4><p>The day’s load is distributed over the hours by the selected profile and the generation by the fixed solar profile. In each hour, on-site use is the smaller of load and generation.</p></li>'+
   '<li><h4>Monthly on-site use</h4><p>On-site use of an operating day × '+r.openDays+' + on-site use of a closed day × '+r.closedDays+' = <b>'+k(d.o)+' kWh</b> used on site.</p></li>'+
   '<li><h4>Surplus and import</h4><p>Surplus = '+k(d.g)+' − '+k(d.o)+' = <b>'+k(d.s)+' kWh</b>. Import = '+k(d.l)+' − '+k(d.o)+' = <b>'+k(d.i)+' kWh</b>.</p></li>'+
   '<li><h4>Teaching bill</h4><p>Before = '+k(d.l)+' × ₹8 + ₹12,000 = '+inr(r.before)+'. After = '+k(d.i)+' × ₹8 + ₹12,000 = '+inr(r.after)+'. Export credit = ₹0.</p></li>';
  $('[data-compare]',root).innerHTML=[30,200,750].map(c=>{const x=calculate({...input,capacity:c}),e=bal(x);return '<tr'+(c===input.capacity?' class="total"':'')+'><th scope="row">'+c+' kWp</th><td class="r">'+k(e.g)+'</td><td class="r">'+k(e.o)+'</td><td class="r">'+k(e.s)+'</td><td class="r">'+k(e.i)+'</td><td class="r">'+(x.generation?fmt(x.onsite/x.generation*100,0)+'%':'–')+'</td></tr>';}).join('');
 }
 root.addEventListener('input',update);root.addEventListener('seg',update);
 root.addEventListener('click',e=>{const p=e.target.closest('[data-preset]');if(p)apply(p.dataset.preset==='reset'?DEF:PRE[p.dataset.preset]);});
 root._load=name=>{if(PRE[name])apply(PRE[name]);};
 update();
});
/* buttons elsewhere in lesson 4.9 that load a case into the lab and scroll back to it */
lab('s4-presetlinks',root=>{
 root.addEventListener('click',e=>{const b=e.target.closest('[data-load]'),target=document.querySelector('#lessonContent [data-lab=s4-lab]');if(!b||!target||!target._load)return;
  target._load(b.dataset.load);target.scrollIntoView({block:'start',behavior:R2V.reduce.matches?'auto':'smooth'});R2V.toast(R2V.icon('i-check')+'Case loaded into the model');});
});

/* 4.10 the roof boundary */
lab('s4-roof',root=>{
 const cells=$$('[data-cell]',root);
 function paint(){const area=vals(root).area,blocks=Math.round(area/60),kwp=area/6;
  cells.forEach((c,i)=>c.classList.toggle('on',i<blocks));
  out(root,'area',fmt(area));out(root,'kwp',fmt(kwp,0));out(root,'calc',fmt(area)+' m² ÷ 6 m²/kWp = '+fmt(kwp,0)+' kWp');
  $('[data-bar=space]',root).style.width=clamp(kwp/240*100,0,100)+'%';
  const v=$('[data-out=verdict]',root);
  v.innerHTML=kwp>=200?'<b>The roof is not the binding constraint at this area.</b> The energy-based candidate of 200 kWp fits within the area allowance. A layout, a shading study and a structural check are still required.':'<b>The roof is now the binding constraint.</b> The energy calculation gives 200 kWp, but the area allowance gives '+fmt(kwp,0)+' kWp. The conflict is recorded and referred to engineering; the larger figure is not retained by default.';
  root.dataset.tight=String(kwp<200);}
 root.addEventListener('input',paint);paint();
});

})();
