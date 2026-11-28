/* Shared chart helper so every graph in the course looks and behaves the same.
   R2V.plot(svg, {
     xLabels:['Jan',...],                       // one per data point
     series:[{name:'Load',data:[...],color:'load',type:'bar'|'line'|'area'}],
     yMax, yTicks=4, yUnit:'kW', xEvery=1, stacked=false, w=720, h=300,
     refs:[{v:100,label:'Contract demand',color:'grid'}],   // horizontal reference lines
     table: element                              // optional <table> to fill as the accessible data view
   }) -> {x(i), y(v), max}
   Call it again to redraw. Colours: sun | ac | grid | load | ok | muted. */
R2V.plot=(svg,o)=>{
 const {svgEl,fmt,clamp}=R2V,small=!o.w&&innerWidth<640,W=o.w||(small?440:720),H=o.h||300,p=Object.assign({l:48,r:16,t:22,b:30},o.pad),n=o.xLabels.length;
 const bars=o.series.filter(s=>s.type==='bar'),band=bars.length>0||o.band;
 const tops=o.stacked?o.xLabels.map((_,i)=>bars.reduce((a,s)=>a+(s.data[i]||0),0)):[];
 const raw=Math.max(0,...o.series.flatMap(s=>s.data).filter(Number.isFinite),...tops,...(o.refs||[]).map(r=>r.v))||1;
 const NICE=[[1,4],[2,4],[2.5,5],[4,4],[5,5],[6,3],[8,4],[10,5]];
 const nice=v=>{const e=Math.pow(10,Math.floor(Math.log10(v))),m=v/e,c=NICE.find(c=>m<=c[0]+1e-9)||NICE[7];return [c[0]*e,c[1]];};
 const [nmax,nt]=nice(raw),max=o.yMax>=raw?o.yMax:nmax,iw=W-p.l-p.r,ih=H-p.t-p.b,ticks=o.yTicks||(max===o.yMax?4:nt),dec=Number.isInteger(max/ticks)?0:max/ticks<1?2:1;
 const x=i=>band?p.l+(i+.5)*iw/n:p.l+(n>1?i*iw/(n-1):iw/2),y=v=>p.t+ih-clamp(v/max,0,1.05)*ih;
 svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.replaceChildren();
 for(let k=0;k<=ticks;k++){const v=max*k/ticks,yy=y(v);
  svgEl('path',{d:'M'+p.l+' '+yy+'H'+(W-p.r),class:k?'d-gridline':'d-axis'},svg);
  svgEl('text',{x:p.l-8,y:yy+4,'text-anchor':'end',class:'d-tick'},svg).textContent=max>=1e5?new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(v):fmt(v,dec);}
 if(o.yUnit)svgEl('text',{x:Math.max(2,p.l-8-o.yUnit.length*6.2),y:p.t-9,class:'d-tick'},svg).textContent=o.yUnit;
 const every=(o.xEvery||1)*(small&&n>7?2:1);o.xLabels.forEach((l,i)=>{if(i%every===0)svgEl('text',{x:x(i),y:H-p.b+18,'text-anchor':'middle',class:'d-tick'},svg).textContent=l;});
 const hl=svgEl('rect',{x:0,y:p.t,width:band?iw/n:0,height:ih,class:'plot-band',opacity:0},svg);
 /* bars */
 const slot=iw/n,gw=Math.min(slot-6,o.stacked?44:bars.length*30),bw=o.stacked?gw:(gw-(bars.length-1)*2)/Math.max(1,bars.length);
 const rr=(bx,by,w,h,r)=>{r=Math.min(r,w/2,h);return 'M'+bx+' '+(by+h)+'V'+(by+r)+'Q'+bx+' '+by+' '+(bx+r)+' '+by+'H'+(bx+w-r)+'Q'+(bx+w)+' '+by+' '+(bx+w)+' '+(by+r)+'V'+(by+h)+'Z';};
 o.xLabels.forEach((_,i)=>{let base=0;bars.forEach((s,k)=>{const v=s.data[i]||0;if(v<=0)return;
  if(o.stacked){const y1=y(base+v),h=Math.max(0,y(base)-y1-(base?2:0));svgEl('path',{d:rr(x(i)-bw/2,y1,bw,h,k===bars.length-1||!bars.slice(k+1).some(t=>t.data[i]>0)?4:0),class:'s-'+s.color},svg);base+=v;}
  else svgEl('path',{d:rr(x(i)-gw/2+k*(bw+2),y(v),bw,y(0)-y(v),4),class:'s-'+s.color},svg);});});
 /* lines and areas */
 o.series.filter(s=>s.type!=='bar').forEach(s=>{
  const pts=s.data.map((v,i)=>x(i)+' '+y(v));
  if(s.type==='area')svgEl('path',{d:'M'+x(0)+' '+y(0)+'L'+pts.join('L')+'L'+x(n-1)+' '+y(0)+'Z',class:'s-'+s.color,opacity:.2},svg);
  svgEl('path',{d:'M'+pts.join('L'),class:'plot-line st-s-'+s.color+(s.dash?' dash':'')},svg);if(n===1)svgEl('circle',{cx:x(0),cy:y(s.data[0]||0),r:4,class:'s-'+s.color},svg);});
 (o.refs||[]).forEach(r=>{svgEl('path',{d:'M'+p.l+' '+y(r.v)+'H'+(W-p.r),class:'plot-ref st-s-'+(r.color||'muted')},svg);
  svgEl('text',{x:W-p.r-4,y:y(r.v)-6,'text-anchor':'end',class:'d-tick plot-reflabel'},svg).textContent=r.label;});
 /* hover / keyboard read-out */
 const hair=svgEl('path',{class:'plot-hair',opacity:0},svg);
 let tip=document.getElementById('plotTip');if(!tip){tip=document.createElement('div');tip.id='plotTip';tip.className='plot-tip';document.body.append(tip);}
 const show=(i,cx,cy)=>{i=clamp(i,0,n-1);svg._i=i;
  if(band){hl.setAttribute('x',p.l+i*slot);hl.setAttribute('opacity',1);}else{hair.setAttribute('d','M'+x(i)+' '+p.t+'V'+(p.t+ih));hair.setAttribute('opacity',1);}
  tip.replaceChildren();const h=document.createElement('b');h.textContent=(o.xTitle?o.xTitle+' ':'')+o.xLabels[i];tip.append(h);
  o.series.forEach(s=>{const row=document.createElement('span'),key=document.createElement('i'),val=document.createElement('strong');key.className='bg-s-'+s.color;
   val.textContent=fmt(s.data[i]||0,o.dec??1)+(o.yUnit?' '+o.yUnit:'');row.append(key,val,document.createTextNode(' '+s.name));tip.append(row);});
  const r=svg.getBoundingClientRect();if(cx==null){cx=r.left+x(i)/W*r.width;cy=r.top+r.height*.3;}
  tip.style.left=clamp(cx+14,8,innerWidth-tip.offsetWidth-8)+'px';tip.style.top=Math.max(8,cy-tip.offsetHeight-12)+'px';tip.classList.add('on');};
 const hide=()=>{tip.classList.remove('on');hair.setAttribute('opacity',0);hl.setAttribute('opacity',0);};
 const idx=e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W;return band?Math.floor((px-p.l)/slot):Math.round((px-p.l)/(iw/(n-1||1)));};
 if(svg._off){svg._off();tip.classList.remove('on');}
 const mv=e=>show(idx(e),e.clientX,e.clientY),kd=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show((svg._i??-1)+(e.key==='ArrowRight'?1:-1));}};
 const fo=()=>show(svg._i??0);
 svg.addEventListener('pointermove',mv);svg.addEventListener('pointerdown',mv);svg.addEventListener('pointerleave',hide);svg.addEventListener('keydown',kd);svg.addEventListener('focus',fo);svg.addEventListener('blur',hide);
 svg._off=()=>{svg.removeEventListener('pointermove',mv);svg.removeEventListener('pointerdown',mv);svg.removeEventListener('pointerleave',hide);svg.removeEventListener('keydown',kd);svg.removeEventListener('focus',fo);svg.removeEventListener('blur',hide);};
 svg.setAttribute('tabindex','0');svg.classList.add('plot');
 if(o.table){const t=o.table;t.replaceChildren();const hr=t.createTHead().insertRow();[o.xTitle||'',...o.series.map(s=>s.name+(o.yUnit?' ('+o.yUnit+')':''))].forEach(c=>{const th=document.createElement('th');th.textContent=c;hr.append(th);});
  const tb=t.createTBody();o.xLabels.forEach((l,i)=>{const r=tb.insertRow(),th=document.createElement('th');th.textContent=l;r.append(th);o.series.forEach(s=>{const c=r.insertCell();c.className='r';c.textContent=fmt(s.data[i]||0,o.dec??1);});});}
 return {x,y,max};
};
addEventListener('hashchange',()=>{const t=document.getElementById('plotTip');if(t)t.classList.remove('on');});
