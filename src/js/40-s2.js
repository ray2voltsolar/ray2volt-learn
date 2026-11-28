/* ============ SECTION 2 labs ============ */
(()=>{
const {lab,vals,out,raf,fmt,inr,clamp,svgEl,$,$$,plot}=R2V;
/* chart size: R2V.plot picks a narrower drawing on phones and thins the x labels by itself */
const P=(h,every)=>({h,xEvery:every});
const chip=(cls,t)=>'<span class="f '+cls+'">'+t+'</span>';
/* the read-out cell's colour key follows what crosses the net meter: grid import (indigo), solar export (teal) or nothing */
const keyCell=(root,key)=>{const c=$('[data-out=grid]',root).closest('.fig-read>div');c.classList.toggle('grid',key==='grid');c.classList.toggle('ac',key==='ac');};

/* "You are here" strip: <div class="s2-here" data-lab="s2-here" data-on="inverter"></div> */
const CHAIN=[['modules','eq-panel','Modules','dc'],['dcdb','eq-dcdb','DCDB','dc'],['inverter','eq-inverter','Inverter','ac'],['acdb','eq-acdb','ACDB','ac'],['board','eq-board','Main board','two'],['meter','eq-meter','Net meter','two'],['grid','eq-tower','Grid','']];
lab('s2-here',root=>{
 const on=(root.dataset.on||'').split(',');
 root.innerHTML='<span class="s2-here-tag">'+(root.dataset.label||'You are here')+'</span><div class="chain">'+CHAIN.map(([k,eq,name,link],i)=>
  '<div class="chain-node'+(on.includes(k)?' is-on':'')+'"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="#'+eq+'"/></svg><b>'+name+'</b></div>'+(i<CHAIN.length-1?'<i class="chain-link '+link+'"></i>':'')).join('')+'</div>';
 const cur=$('.is-on',root),box=$('.chain',root);
 if(cur)requestAnimationFrame(()=>{box.scrollLeft=Math.max(0,cur.offsetLeft-box.clientWidth/2+cur.offsetWidth/2);});
});

/* 2.1 the full plant in four situations */
lab('s2-plant',root=>{
 const S={
  cloudy:{solar:50,load:80,grid:30,gl:'Import at the net meter',status:'DAYTIME · GRID AVAILABLE',sn:'Inverter AC output',ln:'Demand of the factory',gn:'Grid supplies the shortfall',lt:'80 kW supplied',gt:'← 30 kW import',
   story:'<b>Solar output below demand.</b> The inverter delivers 50 kW to the distribution board and the grid supplies the remaining 30 kW through the net meter. The loads receive 80 kW, and all of the solar output is consumed on site.',
   bal:chip('ac','50 kW solar')+'+'+chip('grid','30 kW import')+'='+chip('load','80 kW load')},
  sunny:{solar:120,load:80,grid:40,gl:'Export at the net meter',status:'DAYTIME · GRID AVAILABLE',sn:'Inverter AC output',ln:'Supplied entirely by solar',gn:'Surplus exported to the grid',lt:'80 kW supplied',gt:'',
   story:'<b>Solar output above demand.</b> The inverter delivers 120 kW to the distribution board. The loads take 80 kW and the remaining 40 kW flows out through the net meter to the grid. This assumes that export is permitted and is not limited at this moment.',
   bal:chip('ac','120 kW solar')+'='+chip('load','80 kW load')+'+'+chip('ac','40 kW export')},
  night:{solar:0,load:60,grid:60,gl:'Import at the net meter',status:'NIGHT · GRID AVAILABLE',sn:'No sunlight on the modules',ln:'Night-time demand',gn:'Grid supplies the whole load',lt:'60 kW supplied',gt:'← 60 kW import',
   story:'<b>Night.</b> Solar output is zero. Grid power enters through the net meter and passes through the distribution board to the loads. It does not pass through the inverter.',
   bal:chip('ac','0 kW solar')+'+'+chip('grid','60 kW import')+'='+chip('load','60 kW load')},
  outage:{solar:0,load:0,grid:0,gl:'At the net meter',status:'DAYTIME · GRID OUTAGE',sn:'Inverter has stopped its AC output',ln:'Demand of 80 kW; nothing supplied',gn:'No exchange with the grid',lt:'0 kW supplied',gt:'',
   story:'<b>Grid outage.</b> The inverter detects the loss of the grid and stops its AC output (anti-islanding). The factory requires 80 kW and receives none, although the sun is shining. The sunlit modules and the DC cables remain live even though no power is flowing.',
   bal:chip('ac','0 kW solar')+'+'+chip('grid','0 kW grid')+'='+chip('load','0 kW supplied')}
 };
 function paint(m){const s=S[m]||S.cloudy;
  out(root,'solar',s.solar);out(root,'load',s.load);out(root,'grid',s.grid);out(root,'gridLabel',s.gl);out(root,'status',s.status);
  out(root,'solarNote',s.sn);out(root,'loadNote',s.ln);out(root,'gridNote',s.gn);out(root,'solarT',s.solar+' kW solar AC');out(root,'loadT',s.lt);if(s.gt)out(root,'gridT',s.gt);
  $('[data-out=story]',root).innerHTML=s.story;$('[data-out=balance]',root).innerHTML=s.bal;keyCell(root,m==='sunny'?'ac':m==='outage'?'':'grid');}
 root.addEventListener('seg',e=>paint(e.detail.value));paint(root.dataset.mode);
});

/* 2.2 series / parallel builder */
lab('s2-strings',root=>{
 const svg=$('[data-svg]',root),MV=40,MA=10;
 function draw(){
  /* the drawing grows with the number of strings, so one string does not float in empty space */
  const {n,s}=vals(root),W=740,rowH=66,H=Math.max(130,s*rowH+50),mw=62,mh=40,gap=22,x0=36,y0=H/2-(s*rowH)/2+rowH/2,busX=x0+6*(mw+gap)+6;
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.replaceChildren();
  for(let r=0;r<s;r++){const y=y0+r*rowH,end=x0+n*(mw+gap)-gap;
   svgEl('path',{class:'wire',d:'M'+(x0-16)+' '+y+'H'+busX,style:'stroke-width:4'},svg);svgEl('path',{class:'flow dc',d:'M'+(x0-16)+' '+y+'H'+busX},svg);
   for(let i=0;i<n;i++){const x=x0+i*(mw+gap),g=svgEl('g',{transform:'translate('+x+' '+(y-mh/2)+')'},svg);
    svgEl('rect',{width:mw,height:mh,rx:4,class:'eq-pv'},g);svgEl('path',{d:'M'+mw/3+' 0v'+mh+'M'+mw*2/3+' 0v'+mh+'M0 '+mh/2+'h'+mw,class:'eq-pvline'},g);
    svgEl('text',{x:x+mw/2,y:y+mh/2+15,'text-anchor':'middle',class:'d-tick'},svg).textContent=(i+1)*MV+' V';}
   svgEl('text',{x:busX-10,y:y-9,'text-anchor':'end',class:'d-tick',style:'font-weight:700'},svg).textContent=MA+' A';}
  if(s>1)svgEl('path',{class:'wire',d:'M'+busX+' '+y0+'V'+(y0+(s-1)*rowH),style:'stroke-width:6'},svg);
  const my=y0+(s-1)*rowH/2;
  svgEl('path',{class:'wire',d:'M'+busX+' '+my+'H'+(busX+50),style:'stroke-width:6'},svg);svgEl('path',{class:'flow dc',d:'M'+busX+' '+my+'H'+(busX+50)},svg);
  svgEl('rect',{x:busX+50,y:my-34,width:132,height:68,rx:14,class:'d-card'},svg);
  svgEl('text',{x:busX+116,y:my-10,'text-anchor':'middle',class:'d-sub'},svg).textContent='To the inverter';
  svgEl('text',{x:busX+116,y:my+14,'text-anchor':'middle',class:'d-val'},svg).textContent=n*MV+' V · '+s*MA+' A';
  const v=n*MV,a=s*MA;
  out(root,'nT',n);out(root,'sT',s);out(root,'v',v);out(root,'a',a);out(root,'p',fmt(v*a));
  out(root,'vNote',n+' module'+(n>1?'s':'')+' × 40 V');out(root,'aNote',s+' string'+(s>1?'s':'')+' × 10 A');out(root,'pNote',n*s+' module'+(n*s>1?'s':'')+' × 400 W each');
  $('[data-out=story]',root).innerHTML=s===1?(n===1?'<b>A single module.</b> P = V × I = 40 V × 10 A = 400 W.':'<b>Series connection.</b> The same 10 A flows through every module in the string, and the module voltages add: '+n+' × 40 V = '+v+' V.')
   :'<b>Parallel connection.</b> Every string operates at the same '+v+' V, and the string currents add: '+s+' × 10 A = '+a+' A.';
 }
 root.addEventListener('input',draw);draw();
});

/* 2.4 DC in, grid-shaped AC out */
lab('s2-convert',root=>{
 const dots=$('[data-dots]',root),wave=$('[data-wave]',root),gw=$('[data-gridwave]',root),N=7;
 for(let i=0;i<N;i++)svgEl('circle',{r:6,cy:100},dots);
 let amp=1,dx=0;
 const path=(a,ph)=>{let d='';for(let x=0;x<=290;x+=5)d+=(x?'L':'M')+(470+x)+' '+(125-a*Math.sin(x/290*Math.PI*4-ph)).toFixed(1);return d;};
 function draw(t,dt){
  const on=root.dataset.gridon!=='no';amp+=((on?1:0)-amp)*Math.min(1,dt*6||1);if(!dt)amp=on?1:0;
  dx+=dt*90*amp;[...dots.children].forEach((c,i)=>{c.setAttribute('cx',24+((i*270/N+dx)%270));c.setAttribute('opacity',.35+.65*amp);});
  wave.setAttribute('d',path(50*amp,t*5));gw.setAttribute('d',path(58,t*5));
 }
 raf(root,draw);root.addEventListener('seg',()=>{if(R2V.reduce.matches)draw(0,0);});
});

/* 2.4 MPPT: climb the power curve */
lab('s2-mppt',root=>{
 const svg=$('[data-plot]',root),slider=$('[data-in=v]',root),btn=$('[data-tog=auto]',root),xs=[...Array(37).keys()].map(i=>i*10);
 const sky=()=>root.dataset.sky==='cloud'?{isc:4.2,voc:345}:{isc:10.4,voc:360};
 const amps=v=>{const k=sky();return Math.max(0,k.isc*(1-Math.exp((v-k.voc)/18)));},watts=v=>v*amps(v);
 const best=()=>{let b=0;for(let v=0;v<=360;v+=5)if(watts(v)>watts(b))b=v;return b;};
 let pl,dot,drop;
 function replot(){
  pl=plot(svg,{...P(290,4),xLabels:xs.map(v=>v+' V'),yUnit:'W',yMax:3200,dec:0,series:[{name:'Power',data:xs.map(watts),color:'sun',type:'area'}]});
  drop=svgEl('path',{class:'plot-ref st-ink'},svg);dot=svgEl('circle',{r:8,class:'s2-dot'},svg);mark();
 }
 function mark(){
  /* the read-out shows current to 2 decimals and power as exactly V x that current, so learners can check it */
  const v=Number(slider.value),a=Math.round(amps(v)*100)/100,p=watts(v),bp=watts(best()),x=pl.x(v/10),y=pl.y(p);
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);drop.setAttribute('d','M'+x+' '+y+'V'+pl.y(0));
  out(root,'vT',v+' V');out(root,'v',v);out(root,'a',a.toFixed(2));out(root,'p',fmt(v*a));
  const top=best(),pct=v===top?100:Math.min(99,Math.round(p/bp*100));out(root,'pct',pct+'% of the maximum available');
  $('[data-out=story]',root).innerHTML=v===top?'<b>Maximum power point.</b> A change of voltage in either direction reduces the power. If the irradiance changes, the curve changes shape and the tracker moves to the new maximum.':pct>=97?'<b>Close to the maximum.</b> The curve is nearly flat here; a small step to '+(v<top?'a higher':'a lower')+' voltage increases the power slightly.':v<top?'<b>Below the maximum power point.</b> The current is close to its maximum but the voltage is low, so the product V × I is below the maximum. A higher voltage gives more power.':'<b>Above the maximum power point.</b> The voltage is high but the current is falling steeply, so the product V × I is below the maximum. A lower voltage gives more power.';
 }
 const setV=v=>{slider.value=v;slider.dispatchEvent(new Event('input',{bubbles:true}));};
 root.addEventListener('input',e=>{if(e.isTrusted&&root.dataset.auto==='true')btn.click();mark();});
 /* with reduced motion the tracker jumps straight to the peak instead of climbing */
 const jump=()=>{if(R2V.reduce.matches&&root.dataset.auto==='true')setV(best());};
 root.addEventListener('seg',()=>{replot();jump();});
 root.addEventListener('tog',jump);
 let acc=0,dir=1;
 replot();
 raf(root,(t,dt)=>{if(root.dataset.auto!=='true'||!dt)return;acc+=dt;if(acc<.07)return;acc=0;
  const v=Number(slider.value),nv=clamp(v+dir*5,0,360);if(watts(nv)<watts(v)||nv===v)dir=-dir;setV(nv);});
});

/* 2.4 clipping at the inverter's AC rating */
lab('s2-clip',root=>{
 const svg=$('[data-plot]',root),hs=[...Array(29).keys()].map(i=>5+i*.5);
 const avail=hs.map(h=>h<6||h>18?0:118*Math.pow(Math.sin(Math.PI*(h-6)/12),1.2));
 function draw(){
  const cap=vals(root).cap,del=avail.map(v=>Math.min(v,cap)),e=del.reduce((a,b)=>a+b,0)*.5,all=avail.reduce((a,b)=>a+b,0)*.5,lost=all-e;
  plot(svg,{...P(290,4),xLabels:hs.map(h=>Math.floor(h)+(h%1?':30':':00')),yUnit:'kW',yMax:150,yTicks:5,dec:0,
   series:[{name:'Available from the array',data:avail,color:'sun',type:'line',dash:true},{name:'Inverter AC output',data:del,color:'ac',type:'area'}],refs:[{v:cap,label:'AC rating '+cap+' kW',color:'ac'}]});
  out(root,'capT',cap+' kW');out(root,'del',fmt(e));out(root,'clip',fmt(lost));
  out(root,'clipNote',lost<1?'No clipping: the available power never exceeds the rating':fmt(lost/all*100,1)+'% of the energy available from the array');
 }
 root.addEventListener('input',draw);draw();
});

/* 2.6 balance at the busbar */
lab('s2-board',root=>{
 const f=k=>$('[data-f='+k+']',root),w=kw=>(2.5+kw/22).toFixed(1);
 function draw(){
  const {solar,load}=vals(root),net=load-solar,imp=Math.max(0,net),exp=Math.max(0,-net);
  f('solar').style.strokeWidth=w(solar);f('solar').classList.toggle('is-off',solar===0);
  ['l1','l2','l3'].forEach((k,i)=>{f(k).style.strokeWidth=w(load*[.5,.2,.3][i]*2);});
  const g=f('grid');g.style.strokeWidth=w(imp+exp);g.classList.toggle('is-off',net===0);g.classList.toggle('rev',net>0);g.classList.toggle('grid',net>=0);g.classList.toggle('ac',net<0);
  const pill=$('[data-gridpill]',root);pill.setAttribute('class',net>0?'fill-grid-soft':net<0?'fill-ac-soft':'fill-soft');
  const gp=$('[data-out=gridP]',root);gp.setAttribute('class','d-val '+(net>0?'tx-grid':net<0?'tx-ac':'tx-muted'));
  out(root,'solarT',solar+' kW');out(root,'loadT',load+' kW');out(root,'solar',solar);out(root,'load',load);out(root,'grid',imp+exp);
  out(root,'solarP',solar+' kW →');out(root,'loadP',load+' kW load');out(root,'gridP',net>0?'← '+imp+' kW import':net<0?exp+' kW export →':'0 kW · balanced');
  out(root,'gridLabel','At the net meter: '+(net>0?'import':net<0?'export':'no exchange'));keyCell(root,net>0?'grid':net<0?'ac':'');
  out(root,'gridNote',net>0?'The grid supplies the shortfall':net<0?'The surplus is exported':'Solar output equals the load');
  $('[data-out=story]',root).innerHTML=solar===0?'<b>No solar output.</b> The grid supplies the whole load of '+load+' kW through the net meter, as it did before the plant was installed.'
   :net>0?'<b>Solar output below the load.</b> All '+solar+' kW of solar output is consumed in the building, and the grid supplies the remaining '+imp+' kW through the net meter: import = '+load+' − '+solar+' = '+imp+' kW.'
   :net<0?'<b>Solar output above the load.</b> The loads consume '+load+' kW of the solar output, and the surplus flows out through the net meter: export = '+solar+' − '+load+' = '+exp+' kW.'
   :'<b>Solar output equal to the load.</b> No power crosses the net meter in either direction.';
  $('[data-out=balance]',root).innerHTML=net>=0?chip('ac',solar+' kW solar')+'+'+chip('grid',imp+' kW import')+'='+chip('load',load+' kW load'):chip('ac',solar+' kW solar')+'='+chip('load',load+' kW load')+'+'+chip('ac',exp+' kW export');
 }
 root.addEventListener('input',draw);draw();
});

/* 2.7 a day at the net meter */
const DAY_SOLAR=[0,0,0,0,0,0,10,30,60,90,120,140,150,140,110,80,50,20,0,0,0,0,0,0,0];
const DAY_LOAD=[10,10,10,10,10,10,20,40,80,100,100,100,100,100,100,80,60,30,20,10,10,10,10,10,10];
const at=(arr,t)=>{const i=Math.min(23,Math.floor(t)),f=t-i;return arr[i]+(arr[i+1]-arr[i])*f;};
lab('s2-meter',root=>{
 const svg=$('[data-plot]',root),slider=$('[data-in=t]',root),btn=$('[data-tog=play]',root),hs=[...Array(25).keys()];
 const pl=plot(svg,{...P(280,3),xLabels:hs.map(h=>String(h).padStart(2,'0')+':00'),yUnit:'kW',yMax:160,dec:0,
  series:[{name:'Solar output',data:DAY_SOLAR,color:'ac',type:'area'},{name:'Factory load',data:DAY_LOAD,color:'load',type:'line'}]});
 const cur=svgEl('path',{class:'s2-cursor'},svg),knob=svgEl('circle',{r:6,class:'s2-dot'},svg);
 /* cumulative import/export at quarter-hour steps */
 const cum=[[0,0]];for(let k=1;k<=96;k++){const t=(k-.5)/4,n=at(DAY_LOAD,t)-at(DAY_SOLAR,t);cum.push([cum[k-1][0]+Math.max(0,n)/4,cum[k-1][1]+Math.max(0,-n)/4]);}
 function draw(){
  const t=Number(slider.value),n=at(DAY_LOAD,Math.min(t,23.999))-at(DAY_SOLAR,Math.min(t,23.999)),[ci,ce]=cum[Math.round(t*4)],x=pl.x(t);
  cur.setAttribute('d','M'+x+' '+pl.y(160)+'V'+pl.y(0));knob.setAttribute('cx',x);knob.setAttribute('cy',pl.y(at(DAY_LOAD,Math.min(t,23.999))));
  const hh=Math.floor(t)%24,mm=Math.round((t%1)*60);out(root,'tT',String(t===24?24:hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'));
  const now=$('[data-now]',root),r=Math.round(Math.abs(n));now.dataset.dir=r===0?'none':n>0?'in':'out';
  out(root,'arrow',r===0?'•':n>0?'←':'→');out(root,'nowT',r===0?'Balanced: 0 kW':n>0?'Importing '+r+' kW':'Exporting '+r+' kW');
  const s=at(DAY_SOLAR,Math.min(t,23.999));out(root,'nowNote',s<1?'No solar: the grid supplies the whole load':n>0?'Solar supplies part of the load; the grid supplies the rest':r===0?'Solar output equals the load':'Solar output exceeds the load; the surplus is exported');
  out(root,'imp',(12400+ci).toLocaleString('en-IN',{minimumFractionDigits:1,maximumFractionDigits:1}));out(root,'exp',(3000+ce).toLocaleString('en-IN',{minimumFractionDigits:1,maximumFractionDigits:1}));
  out(root,'impD','+'+fmt(ci)+' kWh today');out(root,'expD','+'+fmt(ce)+' kWh today');
 }
 root.addEventListener('input',e=>{if(e.isTrusted&&root.dataset.play==='true')btn.click();draw();});
 root.addEventListener('tog',()=>{if(root.dataset.play==='true'){if(Number(slider.value)>=24)slider.value=0;if(R2V.reduce.matches){slider.value=24;btn.click();}slider.dispatchEvent(new Event('input',{bubbles:true}));}});
 draw();
 /* keep the clock in a float: the range input snaps to quarter hours, so adding small steps to its value would never move it */
 let clock=null;
 raf(root,(t,dt)=>{if(root.dataset.play!=='true'||!dt){clock=null;return;}
  if(clock===null)clock=Number(slider.value);
  clock=Math.min(24,clock+dt*2.4);const q=Math.floor(clock*4)/4;
  if(q!==Number(slider.value)){slider.value=q;draw();}
  if(clock>=24){clock=null;btn.click();}});
});

/* 2.9 why output changes */
const HS=[...Array(29).keys()].map(i=>5+i*.5),HL=HS.map(h=>Math.floor(h)+(h%1?':30':':00'));
const CLEAR=HS.map(h=>h<=6||h>=18?0:150*Math.pow(Math.sin(Math.PI*(h-6)/12),1.25));
const sumE=a=>a.reduce((x,y)=>x+y,0)*.5;
lab('s2-day',root=>{
 const svg=$('[data-plot]',root),CL=[1,.95,.5,.9,.4,.85,1,.45,.7,1,.5,.95,.6,1,.4,.9,.55,1,.8,.45,1,.6,.9,.5,1,.7,1,1,1];
 const words=(v,a)=>a[v===0?0:v<=3?1:v<=7?2:3];
 function draw(){
  const {heat,dust}=vals(root),sky=root.dataset.sky||'clear',shade=root.dataset.shade==='true';
  const today=CLEAR.map((v,i)=>{let f={clear:1,haze:.82,clouds:CL[i],overcast:.25}[sky];f*=1-heat*.012;f*=1-dust*.012;if(shade&&HS[i]<10)f*=HS[i]<8.5?.35:.35+(HS[i]-8.5)/1.5*.65;return v*f;});
  plot(svg,{...P(290,4),xLabels:HL,yUnit:'kW',yMax:160,dec:0,series:[{name:'Reference day',data:CLEAR,color:'muted',type:'line',dash:true},{name:'Selected conditions',data:today,color:'ac',type:'area'}]});
  const e=sumE(today),e0=sumE(CLEAR),pct=Math.round(e/e0*100);
  out(root,'heatT',words(heat,['Cool','Warm','Hot','Very hot']));out(root,'dustT',words(dust,['Clean','Light dust','Dusty','Very dusty']));
  out(root,'peak',fmt(Math.max(...today)));out(root,'kwh',fmt(e));out(root,'pct',pct);
  const why=[];if(sky!=='clear')why.push({haze:'haze',clouds:'passing clouds',overcast:'overcast sky'}[sky]);if(heat)why.push('cell temperature');if(dust)why.push('soiling');if(shade)why.push('morning shade');
  out(root,'pctNote',why.length?'Reduced by '+why.join(', '):'Reference conditions');
  $('[data-out=story]',root).innerHTML=!why.length?'<b>Reference day.</b> Clear sky, cool modules, clean glass and no shading. Output rises with the sun, peaks around midday and falls in the afternoon.'
   :'<b>Daily energy '+(100-pct)+'% below the reference day.</b> The plant is operating normally; the reduction is caused by the selected conditions. '+(sky==='haze'?'Haze scatters part of the light and lowers the whole curve. ':sky==='clouds'?'Each passing cloud reduces the irradiance briefly and cuts a notch in the curve. ':sky==='overcast'?'Under overcast sky the plant still produces from scattered light, at a much lower level. ':'')+(shade?'The parapet shade removes most of the early-morning output. ':'')+(heat&&dust?'Higher cell temperature and soiling each reduce the output by a fraction in every hour.':heat?'Higher cell temperature reduces the output by a fraction in every hour.':dust?'Soiling reduces the output by a fraction in every hour.':'');
 }
 root.addEventListener('input',draw);root.addEventListener('seg',draw);root.addEventListener('tog',draw);draw();
});
lab('s2-terms',root=>{
 const svg=$('[data-plot]',root);
 function draw(){
  const t=root.dataset.term||'loss';
  const del=CLEAR.map((v,i)=>{const h=HS[i];return t==='loss'?v*.9:t==='clip'?Math.min(v,115):t==='curtail'?(h>=12&&h<=13.5?Math.min(v,70):v):(h>=10.5&&h<=12.5?0:v);});
  plot(svg,{...P(270,4),xLabels:HL,yUnit:'kW',yMax:160,dec:0,series:[{name:'Power available',data:CLEAR,color:'sun',type:'line',dash:true},{name:'Power delivered',data:del,color:'ac',type:'area'}]});
 }
 root.addEventListener('seg',draw);draw();
});
lab('s2-loss',root=>{
 function draw(){
  const {a,b}=vals(root),x=100*(1-a/100),y=x*(1-b/100),b1=$('[data-bar="1"]',root),b2=$('[data-bar="2"]',root);
  out(root,'aT',a+'%');out(root,'bT',b+'%');b1.style.width=x+'%';b1.textContent=fmt(x,1)+' kWh';b2.style.width=y+'%';b2.textContent=fmt(y,1)+' kWh';
  $('[data-out=story]',root).innerHTML='<b>100 → '+fmt(x,1)+' → '+fmt(y,1)+' kWh.</b> '+(a&&b?'The second loss is '+b+'% of '+fmt(x,1)+' kWh, which is '+fmt(x*b/100,2)+' kWh, not '+b+' kWh. Adding the percentages would give '+fmt(100-a-b,1)+' kWh.':'Set both losses above zero to see how they combine.');
 }
 root.addEventListener('input',draw);draw();
});

/* 2.10 one day's energy balance */
lab('s2-energy',root=>{
 const bar=k=>$('[data-bar='+k+']',root),E=$('[data-in=exp]',root);
 function draw(){
  let {gen,exp,imp}=vals(root);if(exp>gen){exp=gen;E.value=exp;E.dispatchEvent(new Event('input',{bubbles:true}));return;}
  const self=gen-exp,use=self+imp,tot=Math.max(1,gen+imp),w=(k,v,t)=>{const b=bar(k);b.style.width=(v/tot*100)+'%';b.style.display=v>0?'':'none';if(t!=null)b.textContent=t+' '+fmt(v);};
  w('gen',gen,'Solar');w('imp',imp,'Grid');w('use',use,'Business');w('exp',exp,'Export');w('self',self,'Solar');w('imp2',imp,'Grid');w('pad',exp);
  out(root,'genT',fmt(gen)+' kWh');out(root,'expT',fmt(exp)+' kWh');out(root,'impT',fmt(imp)+' kWh');
  out(root,'self',fmt(self));out(root,'use',fmt(use));out(root,'share',gen?Math.round(self/gen*100):0);out(root,'selfNote',fmt(gen)+' − '+fmt(exp));out(root,'useNote',fmt(self)+' + '+fmt(imp));
  $('[data-out=story]',root).innerHTML='<b>Energy balance:</b> generation + import = '+fmt(gen)+' + '+fmt(imp)+' = '+fmt(gen+imp)+' kWh; consumption + export = '+fmt(use)+' + '+fmt(exp)+' = '+fmt(use+exp)+' kWh.';
 }
 root.addEventListener('input',draw);draw();
});

})();
