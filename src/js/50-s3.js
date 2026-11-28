/* ============ SECTION 3 labs ============ */
(()=>{
const {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$,plot,icon,esc,reduce}=R2V;

/* The eight stages of the EPC journey. `les` = the lesson (topic number) that teaches the stage. */
const ST=[
 {t:'Assess the site',sh:'Assess',ic:'i-search',les:2,sum:'Collect facts about the roof, shade, space, access and supply. Engineers then decide whether the project is feasible.',
  who:'Sales and survey team collect. Engineers decide.',inp:'Electricity bill, roof details, photos taken with permission, site contacts.',out:'Dated site notes, a list of open questions and an engineering feasibility decision.',hold:'An unanswered question about the roof or the electrical supply.',
  kase:'The customer mentions a roof leak and hands over an old roof drawing. Feasibility stays open until engineering has reviewed both.'},
 {t:'Define the solution',sh:'Define',ic:'i-ruler',les:3,sum:'Engineering turns the site facts into a design, and the design into an exact list of equipment and materials.',
  who:'Engineering.',inp:'The feasibility decision, the customer’s needs and the agreed scope.',out:'The current equipment and material list, and a written scope.',hold:'Items still waiting for technical confirmation, or a list nobody has authorised.',
  kase:'The list shows 400 modules × 500 Wp = 200 kWp DC, plus everything else the design needs.'},
 {t:'Confirm readiness',sh:'Readiness',ic:'i-stamp',les:4,sum:'Track the permissions, documents and conditions that have to be in place before each activity may start.',
  who:'Project team, with the customer and the approving parties.',inp:'Bill and account details, authorised signatory, ownership or consent information.',out:'A clear status for every approval that applies, with its conditions.',hold:'A missing input, or a decision that has not arrived yet.',
  kase:'A permission needed for operation is still under review.'},
 {t:'Procure and receive',sh:'Procure',ic:'i-truck',les:5,sum:'Order exactly what the authorised list says, then check that exactly that arrived.',
  who:'Procurement, with the receiving and technical teams.',inp:'The authorised list at its current revision, and a site ready to receive.',out:'Order, receipt and discrepancy records. Accepted material ready to install.',hold:'Wrong, short or damaged items. An unapproved substitute.',
  kase:'All 400 modules arrive. Two have visible damage and are held for review.'},
 {t:'Install the plant',sh:'Install',ic:'i-wrench',les:6,sum:'Build the plant on a working site, coordinating access, deliveries and any planned shutdown with the customer.',
  who:'Installation team, with the customer’s site contact.',inp:'Accepted material, the approved design, agreed access and work zones.',out:'Completed installation work and a clear list of what is still pending.',hold:'Weather, roof repairs, restricted access, missing material or no agreed shutdown window.',
  kase:'The factory cannot stop its main process in the proposed connection window, so a different slot has to be agreed.'},
 {t:'Commission',sh:'Commission',ic:'i-gauge',les:7,sum:'Qualified people test the installed plant and confirm it may operate as permitted.',
  who:'The qualified technical team.',inp:'A finished installation and the permissions that apply to operation.',out:'Test and commissioning records. A plant that is allowed to run.',hold:'A blocking technical issue, or a permission that is still pending.',
  kase:'Installation is complete, but operation waits for the pending permission.'},
 {t:'Hand over',sh:'Hand over',ic:'i-key',les:8,sum:'Give the customer the records, the monitoring login and the guidance they need, and list anything still open.',
  who:'Project and service contacts, with the customer.',inp:'Commissioning records, equipment and warranty details, a working monitoring account.',out:'A handover pack, a customer who can log in, and an open-item list.',hold:'A missing record or a login that does not work yet.',
  kase:'The plant is running, but the customer’s monitoring invitation has not worked. It goes on the open-item list.'},
 {t:'Maintain and support',sh:'Maintain',ic:'i-eye',les:9,sum:'Keep watching the plant, keep it clean and inspected, and fix problems through an agreed service route.',
  who:'Service team and the customer, as the agreement says.',inp:'The handover pack, monitoring data and a service agreement.',out:'Service records and a plant that keeps earning.',hold:'Nobody is sure who is responsible, or whom to call.',
  kase:'The dashboard shows zero, last updated yesterday. The service team investigates before anyone assumes the plant has stopped.'}
];

/* show/hide scene pieces marked data-st="3" or data-st="5-8" */
function showStage(root,n){$$('[data-st]',root).forEach(el=>{const [a,b]=el.dataset.st.split('-').map(Number);el.style.display=n>=a&&n<=(b||a)?'':'none';});}
const press=(list,cur)=>list.forEach(b=>b.setAttribute('aria-pressed',String(b===cur)));

/* compact "you are here" strip: <div data-lab="s3-strip" data-stage="3"></div> */
lab('s3-strip',root=>{
 const n=Number(root.dataset.stage)||1;
 root.classList.add('s3-strip');
 root.innerHTML='<span class="s3-strip-cap">The EPC journey · stage '+n+' of '+ST.length+'</span><nav class="s3-strip-row" aria-label="EPC journey stages">'+
  ST.map((s,i)=>{const k=i+1,cls=k<n?' is-past':k===n?' is-now':'';
   return (i?'<i class="s3-ln'+(k<=n?' is-past':'')+'"></i>':'')+'<a class="s3-st'+cls+'" href="#s3-t'+s.les+'" title="Stage '+k+': '+esc(s.t)+'" aria-label="Stage '+k+': '+esc(s.t)+(k===n?' (this lesson)':' (lesson 3.'+s.les+')')+'"'+(k===n?' aria-current="step"':'')+'>'+(k===n?icon(s.ic)+'<span class="l">'+k+' · '+esc(s.t)+'</span><span class="s">'+k+' · '+esc(s.sh)+'</span>':'<span>'+k+'</span>')+'</a>';}).join('')+'</nav>';
});

/* 3.1 journey map */
lab('s3-journey',root=>{
 const stops=$('.s3-stops',root),detail=$('.s3-detail',root);
 stops.innerHTML=ST.map((s,i)=>'<button type="button" class="s3-stop" aria-pressed="false" data-i="'+i+'"><span class="s3-stop-n">'+icon(s.ic)+'Stage '+(i+1)+'</span><b>'+esc(s.t)+'</b></button>').join('');
 const btns=$$('.s3-stop',stops);let cur=0,timer=null;
 function go(i,user=true){cur=i;const s=ST[i];press(btns,btns[i]);btns.forEach((b,k)=>b.classList.toggle('is-lit',k<i));showStage(root,i+1);
  out(root,'t',(i+1)+'. '+s.t);out(root,'sum',s.sum);out(root,'who',s.who);out(root,'inp',s.inp);out(root,'out',s.out);out(root,'hold',s.hold);out(root,'kase',s.kase);
  const a=$('[data-link]',root);a.href='#s3-t'+s.les;a.firstChild.textContent='Open lesson 3.'+s.les+' ';
  out(root,'count','Stage '+(i+1)+' of '+ST.length);$('.fig-stage svg',root).classList.toggle('s3-off',i===4);
  detail.classList.remove('s3-pop');void detail.offsetWidth;detail.classList.add('s3-pop');
  const sc=$('.scroll-x',root);if(user&&sc&&sc.scrollWidth>sc.clientWidth+4)sc.scrollTo({left:sc.scrollWidth,behavior:reduce.matches?'auto':'smooth'});}
 function stop(){clearInterval(timer);timer=null;const p=$('[data-play]',root);p.setAttribute('aria-pressed','false');p.lastChild.textContent='Play the journey';}
 function play(){go(0);const p=$('[data-play]',root);p.setAttribute('aria-pressed','true');p.lastChild.textContent='Stop';
  timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return;}if(cur>=ST.length-1){stop();return;}go(cur+1);},2600);}
 stops.addEventListener('click',e=>{const b=e.target.closest('.s3-stop');if(!b)return;stop();go(Number(b.dataset.i));});
 $('[data-play]',root).addEventListener('click',()=>timer?stop():play());
 $('[data-prev]',root).addEventListener('click',()=>{stop();go((cur+ST.length-1)%ST.length);});
 $('[data-next]',root).addEventListener('click',()=>{stop();go((cur+1)%ST.length);});
 go(0,false);
});


/* 3.2 roof survey: plan view with hotspots and a moving shadow */
lab('s3-site',root=>{
 const svg=$('svg',root),slots=$('[data-slots]',root),COLS=12,ROWS=5,X0=128,Y0=76,SW=34,SH=38,GX=38,GY=42;
 const blocked=new Set(['0,0','3,1','8,1','3,3','8,3','10,4','11,4']);
 const cells=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const b=blocked.has(c+','+r);
  const el=svgEl('rect',{x:X0+c*GX,y:Y0+r*GY,width:SW,height:SH,rx:3,class:'s3-slot'+(b?' block':'')},slots);
  cells.push({el,b,cx:X0+c*GX+SW/2,cy:Y0+r*GY+SH/2});}
 const OBS=[{x:145,y:95,r:26,k:26,el:$('[data-shadow=tank]',root)},{x:652,y:206,r:40,k:32,el:$('[data-shadow=tree]',root)}];
 const dist=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy);};
 const clock=h=>{const hh=Math.floor(h),m=h%1?'30':'00';return (hh>12?hh-12:hh)+':'+m+(hh>=12?' pm':' am');};
 function paint(){
  const h=vals(root).hour;let shade=0;
  OBS.forEach(o=>{o.tx=o.x+(h-12)*o.k;o.ty=o.y-10;o.el.setAttribute('d','M'+o.x+' '+o.y+'L'+o.tx+' '+o.ty);});
  cells.forEach(c=>{if(c.b)return;const s=OBS.some(o=>dist(c.cx,c.cy,o.x,o.y,o.tx,o.ty)<o.r+6);c.el.classList.toggle('shade',s);if(s)shade++;});
  const free=cells.filter(c=>!c.b).length;
  out(root,'time',clock(h));out(root,'shade',shade);out(root,'clear',free-shade);
  const sun=$('[data-sun]',root),f=(h-7)/10;sun.setAttribute('transform','translate('+(660-f*560)+' '+(34-Math.sin(f*Math.PI)*14)+')');
  out(root,'shadeNote',shade===0?'No shade on the roof right now':h<12?'The tree shades the east side':'The tank shades the west side');
 }
 const H=[
  {t:'Roof condition',ic:'i-home',rec:'Roof type, rough age if known, reported leaks, visible damage, rust and any planned repairs. Ask for roof or structural drawings if they exist.',cant:'A look from the ground or a clean photo does not certify that the roof is strong enough.',who:'A roof specialist and the engineering team.'},
  {t:'Shading',ic:'i-sun',rec:'Trees, neighbouring buildings, water tanks, parapets, towers. Write down where you stood and what time it was.',cant:'One photo is one moment. It cannot tell you about shade across the day or the year. Drag the time slider and watch.',who:'The solar design team.'},
  {t:'Available space',ic:'i-ruler',rec:'Approximate usable area, and what already lives on the roof: skylights, AC units, vents, walkways. Ask about planned expansion.',cant:'Gross roof area is not usable solar area. Look at the dashed slots: those are lost before any shade is counted.',who:'The solar design team.'},
  {t:'Access and logistics',ic:'i-truck',rec:'Who authorises entry, the site contact, entry restrictions, where a truck can approach, where material can be unloaded and stored, and working hours.',cant:'Do not plan roof access or lifting yourself. Specialist teams decide how people and material reach the roof safely.',who:'The installation team with the customer’s site contact.'},
  {t:'Electrical supply',ic:'i-plug',rec:'A recent electricity bill and service details: connection type, sanctioned load or contract demand, phase and voltage, and any existing generator or solar plant.',cant:'Do not open a board or take a live measurement. Those are technical tasks for qualified people.',who:'The technical team, with customer and utility records where needed.'}
 ];
 const tabs=$$('[data-h]',$('.s3-tabs',root)),hots=$$('.s3-hot',root);
 function pick(i,user=true){const d=H[i];press(tabs,tabs[i]);hots.forEach((g,k)=>{g.classList.toggle('is-on',k===i);g.setAttribute('aria-pressed',String(k===i));});
  out(root,'ht',(i+1)+'. '+d.t);out(root,'hrec',d.rec);out(root,'hcant',d.cant);out(root,'hwho',d.who);$('[data-hic] use',root).setAttribute('href','#'+d.ic);
  const p=$('.s3-hotpanel',root);p.classList.remove('s3-pop');void p.offsetWidth;p.classList.add('s3-pop');
  const sc=$('.scroll-x',root);if(user&&sc.scrollWidth>sc.clientWidth+4)sc.scrollTo({left:[412,180,294,176,726][i]/760*sc.scrollWidth-sc.clientWidth/2,behavior:reduce.matches?'auto':'smooth'});}
 root.addEventListener('click',e=>{const t=e.target.closest('[data-h]');if(t)pick(Number(t.dataset.h));});
 root.addEventListener('keydown',e=>{const t=e.target.closest('.s3-hot');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(Number(t.dataset.h));}});
 root.addEventListener('input',paint);paint();pick(0,false);
});

/* 3.3 equipment list: click a line, see the part */
lab('s3-bom',root=>{
 const B=[
  {k:'modules',n:'PV modules',d:'500 Wp each · model per approved list',u:'pcs',q:'400',tell:'400 pieces, each rated 500 Wp. Together that is 200 kWp DC.',open:'The exact model. The approved list must name it. A similar-looking module is not automatically equivalent.'},
  {k:'inverter',n:'Inverter(s)',d:'Model and rating per design',u:'nos',q:'design',tell:'Which inverter model the design calls for, and how many.',open:'You cannot work this out from “200 kWp”. Inverter capacity and quantity come from the design.'},
  {k:'structure',n:'Mounting structure',d:'Members and fixings for this roof',u:'set',q:'design',tell:'The members and fixings that hold the array on this particular roof.',open:'“One set” needs a defined scope. A different roof type changes what is inside it.'},
  {k:'dcdb',n:'DC protection (DCDB)',d:'As designed',u:'nos',q:'design',tell:'Connection, isolation and protection on the panel side of the inverter.',open:'Ratings come from the electrical design, not from the plant size alone.'},
  {k:'acdb',n:'AC protection (ACDB)',d:'As designed',u:'nos',q:'design',tell:'Protection and isolation between the inverter and the building’s electrical system.',open:'Ratings come from the electrical design, not from the plant size alone.'},
  {k:'cables',n:'Cables and supports',d:'DC and AC · type and size per design',u:'m',q:'design',tell:'The type, size and length of each cable run, plus the trays or conduits that carry them.',open:'“Cables, one lot” does not mean unlimited. Lengths depend on the routes on this site.'},
  {k:'earth',n:'Earthing and bonding',d:'Materials per design',u:'set',q:'design',tell:'The conductors and connections that help keep the installation safe.',open:'The arrangement is an engineering decision for this site.'},
  {k:'monitor',n:'Monitoring, labels, connectors',d:'Per agreed scope',u:'set',q:'design',tell:'The monitoring equipment and the small items that finish the job properly.',open:'Metering items depend on the agreed arrangement. Check whether they are on this list or handled separately.'}
 ];
 const list=$('.s3-bom-list',root);
 list.insertAdjacentHTML('beforeend',B.map((b,i)=>'<button type="button" class="s3-bom-row" aria-pressed="false" data-i="'+i+'"><span class="no">'+(i+1)+'</span><span><b>'+esc(b.n)+'</b><small>'+esc(b.d)+'</small></span><span>'+b.u+'</span><span class="q">'+(b.q==='design'?'per design':b.q)+'</span></button>').join(''));
 const rows=$$('.s3-bom-row',list),parts=$$('.s3-part',root);
 function pick(i){const b=B[i];press(rows,rows[i]);parts.forEach(p=>p.classList.toggle('is-on',p.dataset.part===b.k));out(root,'bn',b.n);out(root,'btell',b.tell);out(root,'bopen',b.open);}
 /* on a phone the part and its notes sit below the whole list, so bring them into view after a tap */
 const side=$('.s3-bom-side',root),stacked=matchMedia('(max-width:700px)');
 list.addEventListener('click',e=>{const r=e.target.closest('.s3-bom-row');if(!r)return;pick(Number(r.dataset.i));
  if(stacked.matches){const b=side.getBoundingClientRect();if(b.top>innerHeight-80||b.bottom<80)scrollBy({top:b.top-76,behavior:reduce.matches?'auto':'smooth'});}});
 pick(0);
});
lab('s3-swap',root=>{
 const box=$('.s3-dots',root);
 function paint(v){const n=v==='b'?500:400;box.innerHTML=Array.from({length:n},(_,i)=>'<i'+(i>=400?' class="extra"':'')+' style="animation-delay:'+(i>=400?(i-400)*4:0)+'ms"></i>').join('');
  out(root,'n',fmt(n));out(root,'wp',v==='b'?'400':'500');out(root,'extra',v==='b'?'+100':'0');
  out(root,'note',v==='b'?'Same 200 kWp on paper. But 100 more modules, of a different product, can change the roof space, the structure, the connections, the string layout, the warranty and the cost. Engineering has to review all of that before anyone says yes.':'This is the approved line: 400 pieces at 500 Wp each.');}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.opt||'a');
});

/* 3.4 approvals: a request moving between three parties */
lab('s3-approve',root=>{
 const N=[[210,70],[310,150],[410,230],[500,150],[590,230],[680,150]];
 const S=[
  {t:'1. Inputs collected',d:'The customer shares what the project team asks for: bill and account details, who is authorised to sign, and proof of the right to use the roof.',st:'Inputs collected',cls:'wait',on:'No. No request has gone to the approving party yet.',act:'Check the inputs are complete and current.'},
  {t:'2. Request prepared',d:'The project team works out which approvals apply to this site and connection, and prepares the request from the inputs.',st:'Inputs collected',cls:'wait',on:'No. A complete file is still only a file.',act:'Confirm which activity each approval controls.'},
  {t:'3. Submitted, in review',d:'The request is now with the approving party. Nothing has been decided. This is the status people most often mistake for “done”.',st:'Submitted · in review',cls:'wait',on:'No. A submitted application is not permission to energise.',act:'Record the date and who is following up.'},
  {t:'4. Query raised and answered',d:'The reviewer may ask for a correction or a missing document. Progress waits until someone answers, so a slow reply here delays everything after it.',st:'In review · query open',cls:'hold',on:'No. The review waits until we reply.',act:'Answer quickly and keep a copy of what was sent.'},
  {t:'5. Decision and conditions',d:'A decision arrives. Read what it actually permits, which part of the project it covers, and what conditions come with it.',st:'Decision received',cls:'info',on:'Only if this decision covers operation and its conditions are met.',act:'Read the scope and the conditions line by line.'},
  {t:'6. Activity released',d:'The project team confirms which activity can now start, and files the evidence that proves it.',st:'Permission in place',cls:'go',on:'Yes, for the activity this permission covers.',act:'Tell the teams exactly what is released and what is not.'}
 ];
 const nodes=$$('.s3-nodeg',root),links=$$('.s3-link',root),tok=$('.s3-token',root),badge=$('[data-out=st]',root);let cur=0,timer=null;
 function go(i,user=true){cur=clamp(i,0,S.length-1);const s=S[cur];
  nodes.forEach((n,k)=>{n.classList.toggle('is-done',k<cur);n.classList.toggle('is-now',k===cur);n.setAttribute('aria-pressed',String(k===cur));});links.forEach((l,k)=>l.classList.toggle('is-done',k<cur));
  tok.style.transform='translate('+N[cur][0]+'px,'+(N[cur][1]-34)+'px)';
  out(root,'t',s.t);out(root,'d',s.d);badge.textContent=s.st;badge.className='s3-badge '+s.cls;out(root,'on',s.on);out(root,'act',s.act);
  const sc=$('.scroll-x',root);if(user&&sc.scrollWidth>sc.clientWidth+4)sc.scrollTo({left:N[cur][0]/760*sc.scrollWidth-sc.clientWidth/2,behavior:reduce.matches?'auto':'smooth'});}
 function stop(){clearInterval(timer);timer=null;const p=$('[data-play]',root);p.setAttribute('aria-pressed','false');p.lastChild.textContent='Play';}
 $('[data-play]',root).addEventListener('click',()=>{if(timer)return stop();go(0);const p=$('[data-play]',root);p.setAttribute('aria-pressed','true');p.lastChild.textContent='Stop';
  timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return;}if(cur>=S.length-1)return stop();go(cur+1);},2400);});
 $('[data-prev]',root).addEventListener('click',()=>{stop();go(cur-1);});$('[data-next]',root).addEventListener('click',()=>{stop();go(cur+1);});
 nodes.forEach((n,k)=>{n.addEventListener('click',()=>{stop();go(k);});n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stop();go(k);}});});
 go(0,false);
});

/* 3.5 delivery: ordered, dispatched, received and checked are four different facts */
lab('s3-delivery',root=>{
 const box=$('.s3-tally',root);box.innerHTML=Array.from({length:400},(_,i)=>'<i'+(i===137||i===262?' class="dmg"':'')+'></i>').join('');
 const S={
  ordered:{x:0,o:400,d:0,r:0,ok:'0',h:0,story:'<b>Ordered.</b> The purchase order matches the authorised list. Nothing has moved yet. Every square is still an empty promise.'},
  dispatched:{x:210,o:400,d:400,r:0,ok:'0',h:0,story:'<b>Dispatched.</b> The supplier says the truck has left. That message is not evidence that anything reached the site.'},
  received:{x:410,o:400,d:400,r:400,ok:'0',h:0,story:'<b>Received.</b> The truck is at the gate and the count is 400. The material is on site, but nobody has checked what is inside the count.'},
  checked:{x:410,o:400,d:400,r:400,ok:'398',h:2,story:'<b>Checked.</b> 398 modules have no visible damage noted. Two are damaged and held for review. Those two stay out of the installation stock until the responsible team decides what happens to them.'}
 };
 const truck=$('[data-truck]',root);
 function paint(v){const s=S[v]||S.ordered;truck.style.transform='translateX('+s.x+'px)';const sc=$('.scroll-x',root);if(sc&&sc.scrollWidth>sc.clientWidth+4)sc.scrollTo({left:(170+s.x)/760*sc.scrollWidth-sc.clientWidth/2,behavior:reduce.matches?'auto':'smooth'});out(root,'o',s.o);out(root,'d',s.d);out(root,'r',s.r);out(root,'ok',s.ok);out(root,'h',s.h);$('[data-out=story]',root).innerHTML=s.story;}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.step);
});

/* 3.6 installation: build scrubber, task board, shutdown picker */
lab('s3-install',root=>{
 const input=$('input[type=range]',root),bits=$$('[data-at]',root),ph=$$('.s3-phase>div',root),lim=[0,15,60,88,101];let playing=false,lastSide=0;
 const names=['Prepare the work area','Supports and modules','Electrical equipment','Complete and inspect'];
 function paint(){const p=Number(input.value);bits.forEach(b=>b.classList.toggle('is-in',p>=Number(b.dataset.at)));
  let k=0;ph.forEach((el,i)=>{const on=p<100&&p>=lim[i]&&p<lim[i+1];el.classList.toggle('is-on',on);el.classList.toggle('is-done',p>=100||p>=lim[i+1]);if(on)k=i;});
  out(root,'phase',p>=100?'Installation complete':names[k]);out(root,'pct',p+'%');
  const sc=$('.scroll-x',root),side=p>=60?1:0;if(sc&&side!==lastSide&&sc.scrollWidth>sc.clientWidth+4){sc.scrollTo({left:side?sc.scrollWidth:0,behavior:reduce.matches?'auto':'smooth'});}lastSide=side;
  out(root,'note',p>=100?'Finished and inspected. Still not running: commissioning comes next.':['Agree access and work zones. Bring material in without blocking the business.','The mounting system goes up first, then the modules are fixed to it.','Inverter, protection and cables go in. The final connection may need a planned shutdown.','Connections finished, everything labelled, installation checks done.'][k]);}
 input.addEventListener('input',()=>{playing=false;sync();paint();});
 const btn=$('[data-build]',root),sync=()=>{btn.setAttribute('aria-pressed',String(playing));btn.lastChild.textContent=playing?'Pause':'Build it';};
 btn.addEventListener('click',()=>{if(reduce.matches){input.value=100;input.dispatchEvent(new Event('input',{bubbles:true}));return;}if(!playing&&Number(input.value)>=100)input.value=0;playing=!playing;sync();});
 let acc=0;raf(root,(t,dt)=>{if(!playing)return;acc+=dt*14;if(acc>=1){const v=Math.min(100,Number(input.value)+Math.floor(acc));acc=0;input.value=v;input.style.setProperty('--p',v+'%');paint();if(v>=100){playing=false;sync();}}});
 paint();
});
lab('s3-hold',root=>{
 const T=[
  {n:'Prepare the work area',s:'Access, work zones, storage',blk:['access']},
  {n:'Fix the mounting structure',s:'On the roof',blk:['rain','roof'],after:[0]},
  {n:'Fix the modules',s:'On the roof',blk:['rain'],after:[1]},
  {n:'Mount inverter and protection',s:'Electrical equipment',blk:['material'],after:[0]},
  {n:'Run the cables',s:'Roof to equipment',blk:['rain'],after:[1,3]},
  {n:'Make the final connection',s:'Needs a planned shutdown',blk:['shutdown'],after:[4]}
 ];
 const WHY={rain:'Heavy rain',roof:'Roof repair not finished',access:'Access not authorised',material:'Inverter not delivered',shutdown:'No agreed shutdown window'};
 const box=$('.s3-tasks',root);
 function paint(){const on=new Set($$('.s3-chips [aria-pressed=true]',root).map(b=>b.dataset.b)),state=[];
  T.forEach((t,i)=>{const b=t.blk.find(x=>on.has(x));state[i]=b?['hold',WHY[b]]:(t.after||[]).some(a=>state[a][0]!=='go')?['wait','Waiting for an earlier task']:['go','Can proceed'];});
  box.innerHTML=T.map((t,i)=>'<div class="s3-task '+state[i][0]+'"><span class="tn">'+(i+1)+'</span><span><b>'+esc(t.n)+'</b><small>'+esc(t.s)+'</small></span><span class="s3-badge '+state[i][0]+'">'+icon(state[i][0]==='go'?'i-check':state[i][0]==='hold'?'i-x':'i-clock')+esc(state[i][1])+'</span></div>').join('');
  const g=state.filter(s=>s[0]==='go').length;out(root,'go',g);out(root,'stop',T.length-g);
  out(root,'msg',on.size===0?'Nothing is in the way. Every task can proceed in its turn.':g===0?'Everything is stopped. Notice it took a problem at the very start to do that.':'Some tasks are stopped, others carry on. A blocker holds its own task and whatever depends on it, and nothing else.');}
 root.addEventListener('click',e=>{const b=e.target.closest('.s3-chips button');if(!b)return;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));paint();});
 paint();
});
function pickLab(name,V){lab(name,root=>{
 const btns=$$('.s3-pick',root),box=$('.s3-verdict',root);
 function pick(i){press(btns,btns[i]);const v=V[i];box.className='s3-verdict '+v.c;box.innerHTML=icon(v.c==='go'?'i-check':v.c==='hold'?'i-x':'i-alert')+'<p>'+v.h+'</p>';box.classList.remove('s3-pop');void box.offsetWidth;box.classList.add('s3-pop');}
 btns.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
});}
pickLab('s3-shutdown',[
 {c:'hold',h:'<b>This clashes with production.</b> The main process cannot stop in that window, so the customer will say no. Pushing ahead anyway damages the relationship before the plant is even running.'},
 {c:'go',h:'<b>This is the right move.</b> The execution team and the site’s operations contact agree a slot that works technically and for the business. The work plan changes. The safety rules do not.'},
 {c:'hold',h:'<b>Never.</b> A production constraint does not justify a live connection as a shortcut. If no window can be found, the connection waits and the issue is escalated.'}
]);

/* 3.7 commissioning: four ticks before the plant may run */
lab('s3-commission',root=>{
 const checks=$$('.s3-check',root),status=$('.s3-status',root),scene=$('.fig-stage svg',root);
 function paint(){const on=checks.map(c=>c.getAttribute('aria-pressed')==='true'),n=on.filter(Boolean).length,all=n===checks.length,left=checks.length-n,open=left+(left===1?' item':' items')+' still open.';
  scene.classList.toggle('s3-off',!all);status.className='s3-status '+(all?'go':n?'wait':'');
  out(root,'s',all?'Commissioned: operating as permitted':on[0]&&!on[1]?'Installation complete. Operation awaiting permission.':'Installed. Not yet operating.');
  out(root,'sn',all?'Every piece of evidence is on record. Now the plant may run, and the flow lines switch on.':n===0?'Panels on the roof prove nothing yet. Tick the evidence as it comes in.':n===3&&!on[1]?'Everything else is in place, but the permission is still pending. This is the 200 kWp case: the plant waits.':on[1]&&!on[0]?'A permission on paper does not replace the technical checks. '+open:open+' The plant stays off until all four are in.');
  out(root,'n',n+' of 4');}
 checks.forEach(c=>c.addEventListener('click',()=>{c.setAttribute('aria-pressed',String(c.getAttribute('aria-pressed')!=='true'));paint();}));
 paint();
});

/* 3.8 handover pack */
lab('s3-pack',root=>{
 const D=[
  {n:'Equipment and warranty records',ic:'i-shield',what:'Details of what was installed, model and serial records, product documents and the warranty terms that apply.',why:'Without these the customer cannot identify their own equipment or start a warranty claim.',proof:'Records match the installed equipment and the customer has received them.'},
  {n:'Commissioning and project records',ic:'i-clip',what:'The agreed test and commissioning records, the permissions that apply, completion documents and the final project records the contract lists.',why:'They prove the plant was checked and is allowed to run.',proof:'The customer has the set that the contract specifies.'},
  {n:'Monitoring access and demo',ic:'i-eye',what:'A login on the customer’s own authorised account, opening the correct plant, with someone showing them how to read it.',why:'A demo on the installer’s phone proves nothing about the customer’s access.',proof:'The customer logs in themselves and sees their own plant.',open:true},
  {n:'Maintenance and service contacts',ic:'i-chat',what:'Who is responsible for what, how to raise a service request, urgent contacts and the real scope and terms of support.',why:'On the day something looks wrong, the customer must know exactly whom to call.',proof:'The customer can find the service route without asking.'},
  {n:'Open items and acknowledgement',ic:'i-flag',what:'Every unfinished item with an owner, a next action and a follow-up date, plus a record of what was received and demonstrated.',why:'Signing the handover note does not close unfinished work. Listing it keeps it alive.',proof:'Both sides have the same list.'}
 ];
 const box=$('.s3-pack',root);
 box.innerHTML=D.map((d,i)=>'<button type="button" class="s3-doc" aria-pressed="false" data-i="'+i+'">'+icon(d.ic)+'<b>'+esc(d.n)+'</b><span class="st"></span></button>').join('');
 const docs=$$('.s3-doc',box),given=D.map(()=>false),btn=$('[data-give]',root);let cur=0;
 function paint(){docs.forEach((el,i)=>{const d=D[i];el.classList.toggle('given',given[i]);el.classList.toggle('open',!given[i]&&!!d.open);$('.st',el).textContent=given[i]?'Handed over':d.open?'Open item':'To hand over';});
  const d=D[cur],n=given.filter(Boolean).length;press(docs,docs[cur]);out(root,'dn',d.n);out(root,'dwhat',d.what);out(root,'dwhy',d.why);out(root,'dproof',d.proof);
  btn.lastChild.textContent=given[cur]?'Undo':d.open?'Customer has logged in on their own account':'Mark as handed over';
  out(root,'count',n+' of 5');const st=$('.s3-status',root);st.className='s3-status '+(n===5?'go':n?'wait':'');
  out(root,'s',n===5?'Handover complete':n===4&&!given[2]?'Handed over, with one open item':'Handover in progress');
  out(root,'sn',n===5?'Records, access and understanding are all with the customer. Nothing was closed silently.':n===4&&!given[2]?'This is the 200 kWp case. The login stays on the open-item list with an owner and a follow-up date until the customer gets in.':'Click each item, read what it must contain, then hand it over.');}
 box.addEventListener('click',e=>{const b=e.target.closest('.s3-doc');if(!b)return;cur=Number(b.dataset.i);paint();});
 btn.addEventListener('click',()=>{given[cur]=!given[cur];paint();});
 paint();
});

/* 3.9 O&M: the support cycle, dust, and what to do when something looks wrong */
lab('s3-cycle',root=>{
 const C=[
  {t:'Observe',d:'Look at the monitoring data regularly. Note trends, alarms and gaps in the data. Monitoring tells you something changed. It does not replace a physical inspection.'},
  {t:'Care',d:'Arrange the cleaning and inspections the agreement specifies. Trained people look for damage, loose parts and wear that no dashboard can see.'},
  {t:'Resolve',d:'Raise a service request through the agreed route, track what was done, and confirm the problem is actually gone before closing it.'}
 ];
 const nodes=$$('.s3-cycn',root);let cur=0,auto=true,clock=0;
 function go(i){cur=i;nodes.forEach((n,k)=>{n.classList.toggle('is-on',k===i);n.setAttribute('aria-pressed',String(k===i));});out(root,'ct',C[i].t);out(root,'cd',C[i].d);}
 nodes.forEach((n,k)=>{n.addEventListener('click',()=>{auto=false;go(k);});n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();auto=false;go(k);}});});
 go(0);raf(root,(t,dt)=>{if(!auto)return;clock+=dt;if(clock>3.2){clock=0;go((cur+1)%3);}});
});
lab('s3-dust',root=>{
 function paint(){const d=vals(root).dust;$$('.s3-dirt',root).forEach(e=>e.setAttribute('opacity',(d/100*.8).toFixed(2)));
  $('.s3-meter i',root).style.width=(100-d*.3)+'%';$$('[data-ray]',root).forEach(e=>e.setAttribute('opacity',(1-d/100*.75).toFixed(2)));
  out(root,'dl',d<15?'Clean':d<45?'Light dust':d<75?'Dusty':'Heavy dirt');out(root,'ll',d<15?'Nearly all of it':d<45?'A little less':d<75?'Noticeably less':'Much less');
  out(root,'dn',d<15?'Light reaches the cells freely.':d<75?'Some light is blocked before it reaches the cells. Output drifts down so slowly that nobody notices day to day.':'A lot of light never reaches the cells. Bird droppings and thick dust can also shade single cells unevenly.');}
 root.addEventListener('input',paint);paint();
});
pickLab('s3-triage',[
 {c:'wait',h:'<b>Do not assume the plant has stopped.</b> An old timestamp means the reading is incomplete evidence. The problem may be the data link, not the generation. Send the service team the site name, when it started, the reading with its units, the last update time and a screenshot.'},
 {c:'wait',h:'<b>Report it to the service team through the agreed route.</b> Persistent unexplained underperformance, recurring alarms, visible damage and water ingress all need trained people. Record the next update and confirm when it is resolved.'},
 {c:'hold',h:'<b>This is an emergency, not a service ticket.</b> Keep people away and use the site’s emergency response route. Do not wait for a routine review and do not attempt a repair.'}
]);

})();
