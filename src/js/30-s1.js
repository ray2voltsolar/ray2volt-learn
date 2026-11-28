/* ============ SECTION 1 labs ============ */
(()=>{
const {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$}=R2V;

/* 1.1 plant scene: four situations */
lab('s1-plant',root=>{
 const S={
  sunny:{solar:120,load:80,grid:40,gl:'Exported to the grid',sn:'Full sun on the array',ln:'Supplied entirely by solar',gn:'Surplus over the load',gt:'',story:'<b>Solar output exceeds the load.</b> The array supplies 120 kW and the building uses 80 kW, so the surplus of 40 kW is exported through the net meter to the grid.'},
  cloudy:{solar:50,load:80,grid:30,gl:'Imported from the grid',sn:'Output reduced by cloud',ln:'50 kW solar + 30 kW grid',gn:'Shortfall supplied by the grid',gt:'← 30 kW from grid',story:'<b>Solar output is below the load.</b> The array supplies 50 kW and the grid supplies the remaining 30 kW, without any switching. The supply to the building is unaffected.'},
  night:{solar:0,load:60,grid:60,gl:'Imported from the grid',sn:'No sunlight, no output',ln:'Night-shift load',gn:'Whole load supplied by the grid',gt:'← 60 kW from grid',story:'<b>No solar output.</b> After sunset the array produces nothing, and the grid supplies the whole 60 kW load through the net meter, as it did before the plant was installed. This plant has no battery.'},
  outage:{solar:0,load:0,grid:0,gl:'Grid exchange',sn:'Inverter disconnected',ln:'No supply to the loads',gn:'Grid unavailable',gt:'',story:'<b>Grid outage: the plant stops.</b> Although the sun is shining, the inverter disconnects as soon as the grid fails, so that it cannot energise lines that workers believe to be dead. The modules and DC cables remain live in daylight.'}
 };
 function paint(mode){const s=S[mode]||S.sunny;
  out(root,'solar',s.solar);out(root,'load',s.load);out(root,'grid',s.grid);out(root,'gridLabel',s.gl);
  out(root,'solarNote',s.sn);out(root,'loadNote',s.ln);out(root,'gridNote',s.gn);
  out(root,'solarT',s.solar+' kW');out(root,'loadT',s.load+' kW');if(s.gt)out(root,'gridT',s.gt);
  $('[data-out=story]',root).innerHTML=s.story;}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.mode);
});

/* 1.2 water analogy: tank level = voltage, moving water = current */
lab('s1-vi',root=>{
 const g=$('[data-el=dots]',root),N=24,span=470,dots=[];
 for(let i=0;i<N;i++)dots.push({el:svgEl('circle',{r:4.500,class:'s1-drop'},g),x:i*span/N,dy:(i%3-1)*5});
 const water=$('[data-el=water]',root),surf=$('[data-el=surface]',root),wheel=$('[data-el=wheel]',root),moving=['gate','stem','handle'].map(k=>$('[data-el='+k+']',root));
 let v=12,o=60,amps=1.2,ang=0;
 function place(){dots.forEach(d=>{const x=170+d.x,down=x>340;d.el.setAttribute('cx',x);d.el.setAttribute('cy',224+d.dy);
  d.el.style.opacity=v===0?0:down?(o===0?0:.35+.65*o/100):1;});}
 function upd(){const s=vals(root);v=s.v;o=s.o;amps=v*o/100/6;
  const h=4+v/24*190,y=238-h;water.setAttribute('y',y);water.setAttribute('height',h);surf.setAttribute('d','M44 '+y+'h122');
  moving.forEach(e=>e.style.transform='translateY('+(-o/100*28)+'px)');
  out(root,'v',v+' V');out(root,'o',o+'%');out(root,'vT',v+' V');const ad=amps>0&&amps<1?2:1;out(root,'aT',fmt(amps,ad)+' A');out(root,'vN',v);out(root,'aN',fmt(amps,ad));
  $('[data-out=msg]',root).innerHTML=v===0?'<b>No voltage, no current.</b> With the tank empty there is no pressure to drive a flow, whatever the tap opening.'
   :o===0?'<b>Voltage without current.</b> The tank is full, so the pressure is present, but the closed tap breaks the path and nothing flows. This corresponds to a live conductor with the switch open.'
   :'<b>Voltage and current together.</b> A higher level or a wider opening increases the flow. The current depends on both the voltage and what is connected.';
  place();}
 root.addEventListener('input',upd);upd();
 raf(root,(t,dt)=>{if(!dt||!amps)return;dots.forEach(d=>{d.x=(d.x+amps*55*dt)%span;});ang=(ang+amps*70*dt)%360;wheel.setAttribute('transform','rotate('+ang+' 600 196)');place();});
});

/* 1.3 workshop power: switch equipment on and off */
lab('s1-power',root=>{
 const devs=$$('.s1-dev',root),total=devs.reduce((a,d)=>a+Number(d.dataset.kw),0),arc=$('[data-el=arc]',root),needle=$('[data-el=needle]',root);
 function upd(){
  const on=devs.filter(d=>d.getAttribute('aria-pressed')==='true'),kw=on.reduce((a,d)=>a+Number(d.dataset.kw),0),pct=Math.round(kw/total*100);
  out(root,'kw',fmt(kw,1));out(root,'kwT',fmt(kw,1));out(root,'w','= '+fmt(kw*1000)+' W');out(root,'pct',pct);
  out(root,'pctNote',pct===0?'No equipment running':pct<35?'Small share of connected load':pct<80?'Typical part-load operation':pct<100?'Close to the connected load':'All equipment running');
  arc.setAttribute('stroke-dasharray',(kw/30*100)+' 100');needle.style.transform='rotate('+(-90+kw/30*180)+'deg)';
  $('[data-out=msg]',root).innerHTML=!on.length?'<b>All equipment off: 0 kW.</b> The equipment remains connected but draws no power.'
   :on.length===devs.length?'<b>All equipment on: '+fmt(total,1)+' kW.</b> This equals the connected load, the most the workshop could draw. In normal operation all loads rarely run together.'
   :'<b>Running: '+on.map(d=>$('b',d).textContent).join(' + ')+' = '+fmt(kw,1)+' kW.</b> The gauge shows the total power drawn at this instant.';
 }
 root.addEventListener('click',e=>{const d=e.target.closest('.s1-dev'),a=e.target.closest('[data-act]');
  if(d)d.setAttribute('aria-pressed',String(d.getAttribute('aria-pressed')!=='true'));
  if(a)devs.forEach(x=>x.setAttribute('aria-pressed',String(a.dataset.act==='all')));
  if(d||a)upd();});
 upd();
});

/* 1.4 energy = power x time, drawn as an area of countable 1 kWh squares */
lab('s1-energy',root=>{
 const svg=$('[data-el=chart]',root),X0=70,Y0=290,SX=60,SY=26;
 svgEl('path',{d:'M'+X0+' 22V'+Y0+'H690',class:'d-axis'},svg);
 for(let i=1;i<=10;i++){svgEl('text',{x:X0+i*SX,y:Y0+20,'text-anchor':'middle',class:'d-tick'},svg).textContent=i+(i===10?' h':'');
  if(i%2===0)svgEl('text',{x:X0-10,y:Y0-i*SY+4,'text-anchor':'end',class:'d-tick'},svg).textContent=i+(i===10?' kW':'');}
 const blk=svgEl('rect',{x:X0,rx:4,class:'s1-blk a'},svg),cells=svgEl('path',{class:'s1-cell'},svg);
 const lbl=svgEl('text',{'text-anchor':'middle',class:'d-val',style:'font-size:24px'},svg);
 const hLine=svgEl('path',{class:'st-load nofill','stroke-width':3,'stroke-linecap':'round'},svg);
 function upd(){const {p,h}=vals(root),e=p*h,w=h*SX,ht=p*SY;
  blk.setAttribute('y',Y0-ht);blk.setAttribute('width',w);blk.setAttribute('height',ht);
  let d='';for(let i=1;i<h;i++)d+='M'+(X0+i*SX)+' '+(Y0-ht)+'V'+Y0;for(let j=1;j<p;j++)d+='M'+X0+' '+(Y0-j*SY)+'H'+(X0+w);cells.setAttribute('d',d);
  hLine.setAttribute('d','M'+X0+' '+(Y0-ht)+'H'+(X0+w));
  const inside=w>150&&ht>44,wide=w>150;lbl.setAttribute('x',inside||wide?X0+w/2:Math.min(X0+w+70,640));lbl.setAttribute('y',inside?Y0-ht/2+8:wide?Y0-ht-12:Y0-ht/2+8);lbl.textContent=e+' kWh';
  out(root,'p',p+' kW');out(root,'h',h+(h===1?' hour':' hours'));out(root,'e',e);out(root,'u',e);out(root,'eq',p+' kW × '+h+(h===1?' hour':' hours'));out(root,'rs',inr(e*8));
  $('[data-out=msg]',root).innerHTML='<b>'+p+' kW for '+h+(h===1?' hour':' hours')+' gives '+e+' kWh.</b> The block is '+p+(p===1?' square':' squares')+' high and '+h+(h===1?' square':' squares')+' wide, and each square is 1 kWh.';}
 root.addEventListener('input',upd);upd();
});

/* 1.5 array builder: modules x Wp = kWp */
lab('s1-kwp',root=>{
 const roof=$('[data-el=roof]',root),cells=[];for(let i=0;i<500;i++){const c=document.createElement('i');roof.append(c);cells.push(c);}
 function upd(){const n=vals(root).n,wp=Number(root.dataset.wp||600),total=n*wp;
  cells.forEach((c,i)=>c.classList.toggle('on',i<n));
  out(root,'n',n);out(root,'kwp',fmt(total/1000,1));out(root,'eq',n+' × '+wp+' Wp');out(root,'wp','= '+fmt(total)+' Wp ÷ 1,000');}
 root.addEventListener('input',upd);root.addEventListener('seg',upd);upd();
});

/* 1.5 one clear day for a 30 kWp plant: rating vs power vs energy */
lab('s1-day',root=>{
 const W=[0,1,3,6,9,12,14,15,14,11,8,5,2,0,0],hours=W.map((_,i)=>i+5),kw=W.map(w=>w*1.2);
 const name=h=>h===12?'12 noon':h<12?h+' am':(h-12)+' pm',svg=$('[data-el=chart]',root);
 const sc=R2V.plot(svg,{xLabels:hours.map(name),xEvery:2,yUnit:'kW',yMax:30,yTicks:3,h:280,series:[{name:'AC output',data:kw,color:'ac',type:'area'}],refs:[{v:30,label:'Rating: 30 kWp',color:'muted'}],table:$('[data-el=table]',root),xTitle:'Time'});
 const line=svgEl('path',{class:'plot-hair'},svg),dot=svgEl('circle',{r:8,class:'s1-mark',style:'stroke:var(--s-ac)'},svg);
 function upd(){const t=vals(root).t,i=t-5,v=kw[i];let e=0;for(let k=1;k<=i;k++)e+=(kw[k]+kw[k-1])/2;
  line.setAttribute('d','M'+sc.x(i)+' '+sc.y(0)+'V'+sc.y(30));dot.setAttribute('cx',sc.x(i));dot.setAttribute('cy',sc.y(v));
  out(root,'t',name(t));out(root,'kw',fmt(v,1));out(root,'kwh',fmt(e));
  out(root,'kwNote',v===0?'No sunlight, no output':t===12?'Highest output of the day':v<6?'Low sun, low output':t<12?'Rising with the sun':'Falling with the sun');}
 root.addEventListener('input',upd);upd();
});

/* 1.6 DC flows one way, AC swings back and forth */
lab('s1-acdc',root=>{
 const N=10,sp=30,TAU=Math.PI*2,mk=(sel,cy)=>Array.from({length:N},()=>svgEl('circle',{r:6,cy},$(sel,root)));
 const dc=mk('[data-el=dc]',96),ac=mk('[data-el=ac]',258),dcm=$('[data-el=dcm]',root),acm=$('[data-el=acm]',root),arrow=$('[data-el=arrow]',root);
 let d='';for(let x=0;x<=306;x+=3)d+=(x?'L':'M')+(390+x)+' '+(258-44*Math.sin(TAU*2*x/306)).toFixed(1);$('[data-el=wave]',root).setAttribute('d',d);
 raf(root,t=>{const ph=t*.4,cur=Math.sin(TAU*ph),frac=(ph%2)/2,mx=390+frac*306;
  dc.forEach((c,i)=>c.setAttribute('cx',30+((i*sp+t*48)%300)));
  ac.forEach((c,i)=>c.setAttribute('cx',45+i*sp-14*Math.cos(TAU*ph)));
  dcm.setAttribute('cx',mx);acm.setAttribute('cx',mx);acm.setAttribute('cy',258-44*cur);
  arrow.setAttribute('transform',cur<0?'translate(360 0) scale(-1 1)':'');arrow.setAttribute('opacity',.2+.8*Math.abs(cur));});
});

/* 1.7 one wave or three: three-phase power never dips. Time runs left to right, so the right-hand end of each wave is "now" (marked with a dot) and the traces scroll left. */
lab('s1-phase',root=>{
 const TAU=Math.PI*2,w=[0,1,2].map(k=>$('[data-el=w'+k+']',root)),l=[0,1,2].map(k=>$('[data-el=l'+k+']',root)),bar=$('[data-el=bar]',root),rotor=$('[data-el=rotor]',root);
 const dots=w.map((e,k)=>svgEl('circle',{r:6,cx:470,class:'s1-pht '+'ryb'[k]},e.parentNode));l.forEach(e=>e.setAttribute('x',484));
 let ang=0;
 raf(root,(t,dt)=>{const n=Number(root.dataset.ph||3),ph=t*1.5,ends=[];let P=0;
  for(let k=0;k<3;k++){const on=k<n;w[k].style.display=l[k].style.display=dots[k].style.display=on?'':'none';if(!on)continue;
   let d='',y=0;for(let x=0;x<=420;x+=6){y=150-92*Math.sin(x/420*TAU*2+ph-k*TAU/3);d+=(x?'L':'M')+(50+x)+' '+y.toFixed(1);}
   w[k].setAttribute('d',d);dots[k].setAttribute('cy',y);ends.push({k,y});const v=(150-y)/92;P+=v*v;}
  ends.sort((a,b)=>a.y-b.y).forEach((e,i)=>{if(i&&e.y<ends[i-1].y+20)e.y=ends[i-1].y+20;l[e.k].setAttribute('y',e.y+5);});
  const frac=n===1?P:1,h=180*frac;bar.setAttribute('height',h);bar.setAttribute('y',228-h);
  ang=(ang+(n===1?P*2:1)*150*dt)%360;rotor.setAttribute('transform','rotate('+ang+' 610 262)');});
});

/* 1.7 voltmeter between any two of R, Y, B, N */
lab('s1-volt2',root=>{
 const Y={R:40,Y:90,B:140,N:190},name={R:'R phase',Y:'Y phase',B:'B phase',N:'neutral'};
 function upd(){const a=root.dataset.a||'R',b=root.dataset.b||'N',ya=Y[a],yb=Y[b];
  $('[data-el=pa]',root).setAttribute('d','M220 '+ya+'C330 '+ya+' 350 95 420 95');$('[data-el=pb]',root).setAttribute('d','M290 '+yb+'C370 '+yb+' 370 135 420 135');
  $('[data-el=ca]',root).setAttribute('cx',220);$('[data-el=ca]',root).setAttribute('cy',ya);$('[data-el=cb]',root).setAttribute('cx',290);$('[data-el=cb]',root).setAttribute('cy',yb);
  const v=a===b?0:(a==='N'||b==='N')?230:415;out(root,'volt',v+' V');
  $('[data-out=msg]',root).innerHTML=v===0?'<b>Both probes on the same conductor: 0 V.</b> Voltage is a difference between two points, and a conductor has no potential difference with itself.'
   :v===230?'<b>Phase to neutral: about 230 V.</b> This is the voltage at an ordinary socket outlet, and single-phase equipment is connected in this way.'
   :'<b>Phase to phase: about 415 V.</b> Measured between '+name[a]+' and '+name[b]+'. Three-phase motors and inverters are connected across the three phases.';}
 root.addEventListener('seg',upd);upd();
});

/* 1.8 power triangle and cable current */
lab('s1-pf',root=>{
 const el=k=>$('[data-el='+k+']',root),X=60,Y=250;
 function upd(){const {kw,pf}=vals(root),kva=kw/pf,kvar=Math.sqrt(Math.max(0,kva*kva-kw*kw));
  const f=Math.min(270/kw,kvar>.5?190/kvar:Infinity),bx=X+kw*f,uy=Y-kvar*f;
  el('tri').setAttribute('d','M'+X+' '+Y+'H'+bx+'V'+uy+'Z');el('base').setAttribute('d','M'+X+' '+Y+'H'+bx);el('up').setAttribute('d','M'+bx+' '+Y+'V'+uy);el('hyp').setAttribute('d','M'+X+' '+Y+'L'+bx+' '+uy);
  const tb=el('tb'),tu=el('tu'),th=el('th');tb.setAttribute('x',(X+bx)/2);tb.setAttribute('y',Y+26);tb.textContent=fmt(kw)+' kW';
  tu.setAttribute('x',bx+10);tu.setAttribute('y',(Y+uy)/2+5);tu.textContent=kvar<.5?'':fmt(kvar)+' kVAr';
  th.setAttribute('x',(X+bx)/2-8);th.setAttribute('y',(Y+uy)/2-12);th.textContent=kvar<.5?'':fmt(kva,1)+' kVA';
  el('c2bg').setAttribute('stroke-width',14/pf);el('c2').setAttribute('stroke-width',4/pf);
  const extra=Math.round((1/pf-1)*100);
  out(root,'kwS',kw+' kW');out(root,'pfS',pf.toFixed(2));out(root,'kw',kw);out(root,'kva',fmt(kva,1));out(root,'kvar',fmt(kvar));out(root,'eq',kw+' ÷ '+pf.toFixed(2));
  out(root,'c2label','At power factor '+pf.toFixed(2));out(root,'extra',extra?extra+'% more current':'No additional current');out(root,'extraN',extra);
  $('[data-out=msg]',root).innerHTML=pf>=.995?'<b>At power factor 1.00, kVA equals kW.</b> There is no reactive power, and the triangle collapses to a line.'
   :'<b>'+kw+' kW at power factor '+pf.toFixed(2)+' requires '+fmt(kva,1)+' kVA.</b> '+(pf<.75?'At this low power factor the supply carries much more current than the real power alone would require.':'Moving the power factor towards 1.00 reduces the kVA while the kW stays the same.');}
 root.addEventListener('input',upd);upd();
});

/* 1.9 where the demand peak comes from. Demand is in kVA. With solar, assume PF 0.90 before solar and unchanged kVAr: solar removes kW only. */
lab('s1-demand',root=>{
 const PF=.9,QF=Math.sqrt(1-PF*PF),withSolar=(v,s)=>Math.round(Math.hypot(Math.max(0,v*PF-s),v*QF));
 const days={normal:[20,20,20,20,20,22,35,55,70,78,80,82,76,80,82,80,78,86,84,60,40,30,24,20],
  rush:[20,20,20,20,20,22,28,36,56,108,90,82,76,80,82,80,78,86,84,60,40,30,24,20],
  stagger:[20,20,20,20,20,22,42,62,76,78,78,78,78,78,78,78,78,78,78,66,40,30,24,20]};
 const sun=[0,0,0,0,0,0,1,3,6,9,12,14,15,14,11,8,5,2,0,0,0,0,0,0].map(w=>w/15*50);
 const name=h=>h===0?'12 am':h===12?'12 noon':h<12?h+' am':(h-12)+' pm',svg=$('[data-el=chart]',root);
 function upd(){const key=root.dataset.day||'normal',solar=root.dataset.solar==='true',base=days[key],data=solar?base.map((v,i)=>withSolar(v,sun[i])):base,baseMax=Math.max(...base);
  const series=[{name:'Demand from grid',data,color:'load',type:'area'}];if(solar)series.push({name:'Before solar',data:base,color:'muted',type:'line',dash:true});
  const sc=R2V.plot(svg,{xLabels:base.map((_,h)=>name(h)),xEvery:3,xTitle:'Hour',yUnit:'kVA',yMax:120,yTicks:4,h:290,dec:0,series,refs:[{v:100,label:'Contract demand 100 kVA',color:'grid'}],table:$('[data-el=table]',root)});
  const md=Math.max(...data),h=data.indexOf(md);
  svgEl('circle',{cx:sc.x(h),cy:sc.y(md),r:8,class:'s1-mark',style:'stroke:var(--s-load)'},svg);
  svgEl('text',{x:sc.x(h),y:sc.y(md)-14,'text-anchor':'middle',class:'d-val'},svg).textContent=md;
  $('[data-el=legBefore]',root).style.display=solar?'':'none';
  out(root,'md',md);out(root,'when','Peak hour: '+name(h));out(root,'status',md>100?'Above the contract':'Within the contract');out(root,'room',md>100?(md-100)+' kVA above the contract':(100-md)+' kVA below the contract');
  const head={normal:'A normal day',rush:'All machines started at 9 am',stagger:'Machines started one after another'}[key];
  $('[data-out=msg]',root).innerHTML='<b>'+head+(solar?', with solar':'')+': the peak is '+md+' kVA at '+name(h)+'.</b> '+
   (md>100?'This exceeds the contract demand of 100 kVA. Many tariffs charge extra when the contract demand is exceeded.'
    :solar?(baseMax>100?'Without solar this day exceeded the contract demand. Solar was generating during the 9 am surge and reduced it, so the highest interval now occurs in the evening, when solar output has fallen. The reduction depends on the surge occurring in sunshine.'
     :h>=17?'Solar reduced the midday demand, but the evening peak remains, so the recorded maximum demand has changed very little.':'Solar reduced the daytime demand. Whether the bill falls with it depends on the tariff.')
    :key==='stagger'?'The machines and the energy used are the same as on a normal day, but starting them in sequence gives a lower peak.'
    :'This single interval sets the recorded maximum demand for the day.');}
 root.addEventListener('seg',upd);root.addEventListener('tog',upd);upd();
});

})();
