/* ============ SECTION 3 labs ============ */
(()=>{
const {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$,plot,icon,esc,reduce}=R2V;

/* The eight stages of the EPC journey. `les` = the lesson (topic number) that teaches the stage. */
const ST=[
 {t:'Assess the site',sh:'Assess',ic:'i-search',les:2,sum:'Information about the roof, shading, usable space, access and electrical supply is collected and recorded. Engineering then decides whether the project is feasible and at what capacity.',
  who:'The sales and survey team collects the information; engineering makes the feasibility decision.',inp:'Electricity bill, roof details and any drawings, photographs taken with permission, site contacts.',out:'Dated site notes, a list of open questions and the engineering feasibility decision.',hold:'An unanswered question about the roof structure or the electrical supply.',
  kase:'The customer reports a roof leak and provides an old roof drawing. Feasibility remains open until engineering has reviewed both.'},
 {t:'Define the solution',sh:'Define',ic:'i-ruler',les:3,sum:'Engineering converts the confirmed site information into a design, and the design into a list of the equipment and materials required.',
  who:'Engineering.',inp:'The feasibility decision, the customer’s requirements and the agreed scope.',out:'The current authorised revision of the equipment and material list, and a written scope.',hold:'Entries awaiting technical confirmation, or a list that has not been authorised.',
  kase:'The module entry reads 400 modules × 500 Wp = 200 kWp DC. The remaining entries follow from the design.'},
 {t:'Confirm readiness',sh:'Readiness',ic:'i-stamp',les:4,sum:'The permissions, documents and conditions that each activity requires are identified, and their status is tracked until they are in place.',
  who:'The project team, with the customer and the approving parties.',inp:'Bill and account details, the authorised signatory, and ownership or consent information.',out:'A recorded status for each applicable approval, with its scope and conditions.',hold:'A missing input, an unanswered query or a decision not yet received.',
  kase:'A permission required for operation is under review.'},
 {t:'Procure and receive',sh:'Procure',ic:'i-truck',les:5,sum:'Items are ordered as the authorised list specifies, and each delivery is checked against the order before the material is accepted for installation.',
  who:'Procurement, with the receiving and technical teams.',inp:'The authorised list at its current revision, and a site prepared to receive deliveries.',out:'Order, receipt and discrepancy records, and accepted material.',hold:'Incorrect, short or damaged items, or a substitute that has not been approved.',
  kase:'All 400 modules are delivered. Two have visible damage and are held for review.'},
 {t:'Install the plant',sh:'Install',ic:'i-wrench',les:6,sum:'The plant is built to the approved design, with access, deliveries and any planned shutdown coordinated with the operation of the customer’s site.',
  who:'The installation team, with the customer’s site contact.',inp:'Accepted material, the approved design, and agreed access and work zones.',out:'Completed installation work and a list of the items still pending.',hold:'Weather, unfinished roof repairs, restricted access, missing material or no agreed shutdown window.',
  kase:'The factory cannot stop its main process during the proposed connection window, so another window must be agreed.'},
 {t:'Commission',sh:'Commission',ic:'i-gauge',les:7,sum:'The qualified technical team inspects and tests the installed plant and confirms, together with the applicable permission, that it may be put into operation.',
  who:'The qualified technical team.',inp:'A completed installation and the permissions that apply to operation.',out:'Test and commissioning records, and a plant that is permitted to operate.',hold:'A technical issue that blocks operation, or a permission that is still pending.',
  kase:'Installation is complete. Operation awaits the pending permission.'},
 {t:'Hand over',sh:'Hand over',ic:'i-key',les:8,sum:'The customer receives the records, monitoring access and guidance needed to operate the plant, and any unfinished items are listed with an owner for each.',
  who:'The project and service contacts, with the customer.',inp:'Commissioning records, equipment and warranty details, and a working monitoring account.',out:'A handover pack, monitoring access confirmed by the customer, and an open-item list.',hold:'A missing record, or monitoring access that does not yet work.',
  kase:'The plant is operating, but the customer’s monitoring invitation has failed. It is recorded as an open item.'},
 {t:'Maintain and support',sh:'Maintain',ic:'i-eye',les:9,sum:'The plant’s performance is monitored, routine cleaning and inspection are carried out as agreed, and faults are resolved through an agreed service route.',
  who:'The service team and the customer, as the service agreement specifies.',inp:'The handover pack, monitoring data and the service agreement.',out:'Service records and continued performance of the plant.',hold:'Uncertainty about who is responsible, or about how to raise a service request.',
  kase:'The dashboard shows zero output with a timestamp from the previous day. The service team investigates before concluding that the plant has stopped.'}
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
 function stop(){clearInterval(timer);timer=null;const p=$('[data-play]',root);p.setAttribute('aria-pressed','false');p.lastChild.textContent='Play all stages';}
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
  out(root,'shadeNote',shade===0?'No position shaded at this time':h<12?'Tree shades the east side':'Tank shades the west side');
 }
 const H=[
  {t:'Roof condition',ic:'i-home',rec:'Roof type, approximate age if known, reported leaks, visible damage, corrosion and any planned repairs. Roof or structural drawings are requested where they exist.',cant:'An inspection from the ground or a clear photograph does not establish that the structure can carry the plant.',who:'A roof specialist and the engineering team.'},
  {t:'Shading',ic:'i-sun',rec:'Trees, neighbouring buildings, water tanks, parapets and towers, with the position from which, and the time at which, each observation was made.',cant:'An observation records the shading at one moment. It does not establish the shading across the day or the year, as the time slider shows.',who:'The solar design team.'},
  {t:'Available space',ic:'i-ruler',rec:'Approximate usable area and the existing uses of the roof, such as skylights, air-conditioning units, vents and walkways, together with any planned expansion.',cant:'Gross roof area is not usable area. The dashed positions are lost to roof equipment before any shading is considered.',who:'The solar design team.'},
  {t:'Access and logistics',ic:'i-truck',rec:'Who authorises entry, the site contact, entry restrictions, the approach for delivery vehicles, the areas for unloading and storage, and working hours.',cant:'Roof access and lifting are planned by specialist teams, who decide how people and material reach the roof safely. They are not decided during screening.',who:'The installation team, with the customer’s site contact.'},
  {t:'Electrical supply',ic:'i-plug',rec:'A recent electricity bill and the service details: connection type, sanctioned load or contract demand, phase and voltage, and any existing generator or solar plant.',cant:'Electrical boards are not opened and live measurements are not taken during screening. These are tasks for qualified personnel.',who:'The technical team, with customer and DISCOM records where needed.'}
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
  {k:'modules',n:'PV modules',d:'500 Wp each · model per approved list',u:'pcs',q:'400',tell:'400 pieces, each rated 500 Wp, giving a total of 200 kWp DC.',open:'The exact model, which the approved list must name. A module of similar appearance or rating is not automatically equivalent.'},
  {k:'inverter',n:'Inverter(s)',d:'Model and rating per design',u:'nos',q:'design',tell:'The inverter model that the design requires, and the number of units.',open:'Neither the inverter capacity nor the number of units can be derived from the 200 kWp figure. Both are set by the design.'},
  {k:'structure',n:'Mounting structure',d:'Members and fixings for this roof',u:'set',q:'design',tell:'The members and fixings that support the array on this particular roof.',open:'A quantity of “one set” requires a defined scope. A different roof type changes what the set contains.'},
  {k:'dcdb',n:'DC protection (DCDB)',d:'As designed',u:'nos',q:'design',tell:'Connection, isolation and protection on the DC side of the inverter.',open:'The ratings are set by the electrical design, not by the plant capacity alone.'},
  {k:'acdb',n:'AC protection (ACDB)',d:'As designed',u:'nos',q:'design',tell:'Protection and isolation between the inverter and the building’s electrical system.',open:'The ratings are set by the electrical design, not by the plant capacity alone.'},
  {k:'cables',n:'Cables and supports',d:'DC and AC · type and size per design',u:'m',q:'design',tell:'The type, size and length of each cable run, and the trays or conduits that carry them.',open:'A quantity of “one lot” is not unlimited. The lengths depend on the cable routes on this site.'},
  {k:'earth',n:'Earthing and bonding',d:'Materials per design',u:'set',q:'design',tell:'The conductors and connections of the earthing and bonding system, which form part of the protection of people and equipment.',open:'The arrangement is an engineering decision for this site.'},
  {k:'monitor',n:'Monitoring, labels, connectors',d:'Per agreed scope',u:'set',q:'design',tell:'The monitoring equipment and the minor items, such as labels and connectors, that complete the installation.',open:'Metering items depend on the agreed metering arrangement. They may appear on this list or be supplied separately.'}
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
  out(root,'note',v==='b'?'The total remains 200 kWp, but the proposal adds 100 modules of a different product. The roof area, mounting structure, connections, string layout, warranty and cost may all change, and engineering must review each of them before the substitution can be accepted.':'The approved entry: 400 modules rated 500 Wp each, 200 kWp in total.');}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.opt||'a');
});

/* 3.4 approvals: a request moving between three parties */
lab('s3-approve',root=>{
 const N=[[210,70],[310,150],[410,230],[500,150],[590,230],[680,150]];
 const S=[
  {t:'1. Inputs collected',d:'The customer provides the information the project team has requested: bill and account details, the name of the authorised signatory, and evidence of the right to use the roof.',st:'Inputs collected',cls:'wait',on:'No. No request has yet been made to the approving party.',act:'Check that the inputs are complete and current.'},
  {t:'2. Request prepared',d:'The project team identifies which approvals apply to this site and connection, and prepares the request from the inputs.',st:'Inputs collected',cls:'wait',on:'No. A complete file has not yet been submitted.',act:'Confirm which activity each approval controls.'},
  {t:'3. Submitted, in review',d:'The request is with the approving party and no decision has been made. This is the status most often mistaken for completion.',st:'Submitted · in review',cls:'wait',on:'No. A submitted application is not permission to energise.',act:'Record the submission date and the person responsible for follow-up.'},
  {t:'4. Query raised and answered',d:'The reviewer may request a correction or a missing document. The review does not proceed until the query is answered, so a slow reply delays every later step.',st:'In review · query open',cls:'hold',on:'No. The review is suspended until the query is answered.',act:'Answer promptly and keep a copy of the reply.'},
  {t:'5. Decision and conditions',d:'A decision is received. Before anything is released, its scope, the part of the project it covers and the conditions attached to it must be read.',st:'Decision received',cls:'info',on:'Only if the decision covers operation and its conditions are met.',act:'Read the scope and each condition.'},
  {t:'6. Activity released',d:'The project team confirms which activity may now start and files the evidence of the permission.',st:'Permission in place',cls:'go',on:'Yes, for the activity that this permission covers.',act:'Inform each team which activities are released and which are not.'}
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
  ordered:{x:0,o:400,d:0,r:0,ok:'0',h:0,story:'<b>Ordered.</b> The purchase order matches the authorised list. No material has moved, so none is yet available to the site.'},
  dispatched:{x:210,o:400,d:400,r:0,ok:'0',h:0,story:'<b>Dispatched.</b> The supplier reports that the consignment has left. This is the supplier’s statement; it is not evidence that anything has reached the site.'},
  received:{x:410,o:400,d:400,r:400,ok:'0',h:0,story:'<b>Received.</b> The consignment is on site and the count is 400. The material has arrived, but its identity and condition have not yet been checked.'},
  checked:{x:410,o:400,d:400,r:400,ok:'398',h:2,story:'<b>Checked.</b> No visible damage is noted on 398 modules. Two are damaged and held for review; they are excluded from installation stock until the responsible team decides how they are to be dealt with.'}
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
  out(root,'note',p>=100?'Installation complete and inspected. The plant is not yet operating: commissioning follows.':['Access and work zones are agreed, and material is brought in without obstructing the business.','The mounting structure is erected first, and the modules are then fixed to it.','The inverter, protection equipment and cables are installed. The final connection may require a planned shutdown.','Connections are completed, equipment is labelled and the installation is inspected.'][k]);}
 input.addEventListener('input',()=>{playing=false;sync();paint();});
 const btn=$('[data-build]',root),sync=()=>{btn.setAttribute('aria-pressed',String(playing));btn.lastChild.textContent=playing?'Pause':'Play';};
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
  out(root,'msg',on.size===0?'No constraint is active. Each task can proceed in its turn.':g===0?'Every task is held. This occurs only when the first task, on which all the others depend, is blocked.':'Some tasks are held and others can proceed. A constraint holds its own task and the tasks that depend on it, and no others.');}
 root.addEventListener('click',e=>{const b=e.target.closest('.s3-chips button');if(!b)return;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));paint();});
 paint();
});
function pickLab(name,V){lab(name,root=>{
 const btns=$$('.s3-pick',root),box=$('.s3-verdict',root);
 function pick(i){press(btns,btns[i]);const v=V[i];box.className='s3-verdict '+v.c;box.innerHTML=icon(v.c==='go'?'i-check':v.c==='hold'?'i-x':'i-alert')+'<p>'+v.h+'</p>';box.classList.remove('s3-pop');void box.offsetWidth;box.classList.add('s3-pop');}
 btns.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
});}
pickLab('s3-shutdown',[
 {c:'hold',h:'<b>The window conflicts with production.</b> The customer’s main process cannot stop at that time, so the window is not acceptable to the site. Proceeding without agreement would disrupt the business and damage the working relationship before the plant is in operation.'},
 {c:'go',h:'<b>This is the correct course.</b> The execution team and the site’s operations contact agree a window that is technically workable and acceptable to the business. The work plan changes; the safety requirements do not.'},
 {c:'hold',h:'<b>This is not permitted.</b> A production constraint never justifies making a connection on live equipment. If no window can be agreed, the connection waits and the matter is escalated.'}
]);

/* 3.7 commissioning: four ticks before the plant may run */
lab('s3-commission',root=>{
 const checks=$$('.s3-check',root),status=$('.s3-status',root),scene=$('.fig-stage svg',root);
 function paint(){const on=checks.map(c=>c.getAttribute('aria-pressed')==='true'),n=on.filter(Boolean).length,all=n===checks.length,left=checks.length-n,open=left+(left===1?' item':' items')+' still open.';
  scene.classList.toggle('s3-off',!all);status.className='s3-status '+(all?'go':n?'wait':'');
  out(root,'s',all?'Commissioned: operating as permitted':on[0]&&!on[1]?'Installation complete. Operation awaiting permission.':'Installed. Not yet operating.');
  out(root,'sn',all?'All four kinds of evidence are recorded. The plant may now operate, and the power flow is shown.':n===0?'No evidence has been recorded. Modules on the roof establish nothing about operating readiness.':n===3&&!on[1]?'All other evidence is in place, but the permission is pending. This is the case-study situation: the plant may not operate.':on[1]&&!on[0]?'A permission does not replace the technical checks. '+open:open+' The plant remains off until all four are recorded.');
  out(root,'n',n+' of 4');}
 checks.forEach(c=>c.addEventListener('click',()=>{c.setAttribute('aria-pressed',String(c.getAttribute('aria-pressed')!=='true'));paint();}));
 paint();
});

/* 3.8 handover pack */
lab('s3-pack',root=>{
 const D=[
  {n:'Equipment and warranty records',ic:'i-shield',what:'Details of the installed equipment, model and serial records, product documents and the applicable warranty terms.',why:'They allow the customer to identify the installed equipment and to make a warranty claim through the correct route.',proof:'The records match the installed equipment, and the customer has received them.'},
  {n:'Commissioning and project records',ic:'i-clip',what:'The agreed test and commissioning records, the applicable permissions, completion documents and the final project records specified in the contract.',why:'They show that the plant was tested and is permitted to operate, and they are the reference for later investigation of faults.',proof:'The customer has received the set of records that the contract specifies.'},
  {n:'Monitoring access and demonstration',ic:'i-eye',what:'A login to the customer’s own authorised account that opens the correct plant, with a demonstration of how to read the display.',why:'A demonstration on the installer’s device shows that the plant is reporting. It does not show that the customer has access.',proof:'The customer logs in unaided and opens their own plant.',open:true},
  {n:'Maintenance and service contacts',ic:'i-chat',what:'The allocation of responsibilities, the procedure for raising a service request, urgent contacts, and the actual scope and terms of support.',why:'When a problem appears, the customer must know whom to contact and by what route.',proof:'The customer can find the service route without assistance.'},
  {n:'Open items and acknowledgement',ic:'i-flag',what:'Each unfinished item with an owner, a next action and a follow-up date, and a record of what was received and demonstrated.',why:'Signing the handover note does not close unfinished work. Listing each item keeps the obligation visible until it is closed.',proof:'Both parties hold the same list.'}
 ];
 const box=$('.s3-pack',root);
 box.innerHTML=D.map((d,i)=>'<button type="button" class="s3-doc" aria-pressed="false" data-i="'+i+'">'+icon(d.ic)+'<b>'+esc(d.n)+'</b><span class="st"></span></button>').join('');
 const docs=$$('.s3-doc',box),given=D.map(()=>false),btn=$('[data-give]',root);let cur=0;
 function paint(){docs.forEach((el,i)=>{const d=D[i];el.classList.toggle('given',given[i]);el.classList.toggle('open',!given[i]&&!!d.open);$('.st',el).textContent=given[i]?'Handed over':d.open?'Open item':'To hand over';});
  const d=D[cur],n=given.filter(Boolean).length;press(docs,docs[cur]);out(root,'dn',d.n);out(root,'dwhat',d.what);out(root,'dwhy',d.why);out(root,'dproof',d.proof);
  btn.lastChild.textContent=given[cur]?'Undo':d.open?'Customer has logged in on their own account':'Mark as handed over';
  out(root,'count',n+' of 5');const st=$('.s3-status',root);st.className='s3-status '+(n===5?'go':n?'wait':'');
  out(root,'s',n===5?'Handover complete':n===4&&!given[2]?'Handed over, with one open item':'Handover in progress');
  out(root,'sn',n===5?'Records, access and guidance are with the customer, and no item was closed without evidence.':n===4&&!given[2]?'This is the case-study situation. Monitoring access remains on the open-item list, with an owner and a follow-up date, until the customer can log in.':'Select each item to see what it must contain, then mark it as handed over.');}
 box.addEventListener('click',e=>{const b=e.target.closest('.s3-doc');if(!b)return;cur=Number(b.dataset.i);paint();});
 btn.addEventListener('click',()=>{given[cur]=!given[cur];paint();});
 paint();
});

/* 3.9 O&M: the support cycle, dust, and what to do when something looks wrong */
lab('s3-cycle',root=>{
 const C=[
  {t:'Observe',d:'Monitoring data is reviewed regularly for trends, alarms and gaps in the data. Monitoring shows that something has changed; it does not replace physical inspection.'},
  {t:'Care',d:'The cleaning and inspections specified in the service agreement are arranged. Trained personnel look for damage, loose components and wear that monitoring cannot detect.'},
  {t:'Resolve',d:'A service request is raised through the agreed route, the action taken is recorded, and the request is closed only when the problem is confirmed as resolved.'}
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
  out(root,'dn',d<15?'Light reaches the cells without obstruction.':d<75?'Part of the light is blocked before it reaches the cells. Output falls gradually, so the loss is not apparent from one day to the next.':'Much of the light does not reach the cells. Bird droppings and thick deposits can also shade individual cells unevenly.');}
 root.addEventListener('input',paint);paint();
});
pickLab('s3-triage',[
 {c:'wait',h:'<b>Do not conclude that the plant has stopped.</b> An old timestamp makes the reading incomplete evidence: the fault may lie in the data connection rather than in generation. The service team needs the site name, when the concern began, the reading with its units, the time of the last update and a screenshot.'},
 {c:'wait',h:'<b>Report the concern to the service team through the agreed route.</b> Persistent unexplained underperformance, recurring alarms, visible damage and water ingress all require trained personnel. Record when the next update is due and confirm when the problem is resolved.'},
 {c:'hold',h:'<b>This is an emergency, not a service request.</b> Keep people away and use the site’s emergency response route immediately. Do not wait for a routine review and do not attempt a repair.'}
]);

})();
