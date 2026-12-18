import {ohm,network,led,divider,preferred,rc,SERIES} from './calculations.js';
const $=id=>document.getElementById(id);
const unitSets={res:[['Ω',1],['kΩ',1e3],['MΩ',1e6]],current:[['A',1],['mA',1e-3],['µA',1e-6]],cap:[['F',1],['µF',1e-6],['nF',1e-9],['pF',1e-12]],freq:[['Hz',1],['kHz',1e3],['MHz',1e6]]};
const input=(id,label,value,units,initial=0,optional=false)=>({id,label,value,units,initial,optional});
const select=(id,label,options,value)=>({id,label,options,value});
const e=()=>select('series','Preferred series',Object.keys(SERIES).map(s=>[s,s]),'E24');
const v=(id,label,value)=>input(id,label,value,'V');
const r=(id,label,value,initial=1,optional=false)=>input(id,label,value,unitSets.res,initial,optional);
const i=(id,label,value)=>input(id,label,value,unitSets.current,1);
const notes={
ohm:['V = I × R\nP = V × I = I²R','Steady DC and an ideal ohmic resistor at constant temperature. Values are positive magnitudes; this tool does not evaluate transient or AC impedance. Check resistor power rating and derating.',['Fluke — Ohm’s law','https://www.fluke.com/en-us/learn/blog/electrical/what-is-ohms-law']],
network:['Rseries = R₁ + R₂ + …\n1/Rparallel = 1/R₁ + 1/R₂ + …','Ideal resistors, no tolerance or parasitics. For power sharing, calculate branch currents and check individual component ratings.',['SparkFun — Resistors','https://learn.sparkfun.com/tutorials/resistors']],
led:['R = (Vs − n × Vf) / I\nIactual = (Vs − n × Vf) / Rselected\nPR = Iactual² × Rselected','Series LEDs only. The recommended value is the equal or next-higher nominal E-series value. Forward voltage is assumed constant; verify worst-case supply, Vf, resistor tolerance, junction temperature and resistor derating. Use a constant-current driver where necessary.',['SparkFun — LED current limiting','https://learn.sparkfun.com/tutorials/resistors'],['Vishay — E-series values','https://www.vishay.com/docs/28372/e-series.pdf']],
divider:['Rbottom = R₂ ∥ Rload (or R₂ if unloaded)\nVout = Vin × Rbottom / (R₁ + Rbottom)\nRth = R₁ ∥ R₂','Ideal DC source and linear load. Optional load is in parallel with R₂. ADC sampling transients, input leakage and tolerances are not modeled. A resistive divider is not a regulated power supply.',['Analog Devices — Voltage divider','https://www.analog.com/en/resources/glossary/voltage-divider.html']],
preferred:['Vstandard = mantissa × 10ᵏ\nError = 100 × (Vnearest / Vtarget − 1)','Absolute numerical distance selects the nearest value (lower on ties). The lists follow IEC 60063 nominal preferred values as tabulated by Vishay, including non-geometric rounding exceptions. Availability, tolerance and technology depend on the component.',['Vishay — E-series values, document 28372','https://www.vishay.com/docs/28372/e-series.pdf']],
rc:['τ = R × C\nfc = 1 / (2πRC)\n|HLP| = 1/√(1 + (f/fc)²)\n|HHP| = (f/fc)/√(1 + (f/fc)²)\nGain(dB) = 20 log₁₀ |H|','First-order passive RC with ideal zero-impedance source and infinite load impedance. Low-pass output is across C; high-pass output is across R. Component tolerances, ESR, ESL and loading are excluded. The response is a small-signal linear estimate.',['Analog Devices — Basic Linear Design, chapter 8','https://www.analog.com/media/en/training-seminars/design-handbooks/basic-linear-design/chapter8.pdf']]
};
function eng(x,u=''){
 if(!Number.isFinite(x)) return '—';
 if(!u) return Number(x.toPrecision(6)).toString();
 if(['%','°','dB'].includes(u)) return Number(x.toPrecision(6))+' '+u;
 if(x===0)return '0 '+u;
 let exp=Math.max(-12,Math.min(12,Math.floor(Math.log10(Math.abs(x))/3)*3));
 let scaled=Number((x/10**exp).toPrecision(6));
 if(Math.abs(scaled)>=1000&&exp<12){exp+=3;scaled/=1000;}
 return scaled+' '+({'-12':'p','-9':'n','-6':'µ','-3':'m',0:'',3:'k',6:'M',9:'G',12:'T'}[exp])+u;
}
const configs={
ohm:{title:'Ohm’s law & power',category:'Resistors',description:'Solve voltage, current, resistance and power from two known quantities.',fields(mode='vr'){
 return [select('mode','Known quantities',[['vr','Voltage and resistance'],['vi','Voltage and current'],['ir','Current and resistance']],mode),...(mode==='vr'?[v('a','Voltage',12),r('b','Resistance',1)]:mode==='vi'?[v('a','Voltage',12),i('b','Current',12)]:[i('a','Current',12),r('b','Resistance',1)])];
},solve:x=>{const z=ohm(x.mode,x.a,x.b);return [[{vr:'Current',vi:'Resistance',ir:'Voltage'}[x.mode],{vr:z.current,vi:z.resistance,ir:z.voltage}[x.mode],{vr:'A',vi:'Ω',ir:'V'}[x.mode]],['Voltage',z.voltage,'V'],['Current',z.current,'A'],['Resistance',z.resistance,'Ω'],['Dissipated power',z.power,'W']].filter((row,j,arr)=>j===0||row[0]!==arr[0][0]);}},
network:{title:'Series & parallel resistors',category:'Resistors',description:'Find the equivalent resistance of two or three resistors.',fields:()=>[r('r1','R₁',1),r('r2','R₂',2.2),r('r3','R₃ (optional)','',1,true)],solve:x=>{const z=network(x.r1,x.r2,x.r3);return [['Series equivalent',z.series,'Ω'],['Parallel equivalent',z.parallel,'Ω']]}},
led:{title:'LED current-limiting resistor',category:'Resistors',description:'Choose a nominal series resistor and estimate LED current and resistor dissipation.',fields:()=>[v('vs','Supply voltage',5),v('vf','Forward voltage per LED',2),input('count','LEDs in series',1,''),i('current','Target current',10),e()],solve:x=>{const z=led(x.vs,x.vf,x.count,x.current,x.series);return [['Selected resistor',z.actualResistance,'Ω'],['Ideal resistor',z.resistance,'Ω'],['Estimated LED current',z.actualCurrent,'A'],['Resistor dissipation',z.power,'W'],['Ideal dissipation',z.idealPower,'W']]}},
divider:{title:'Voltage divider',category:'Resistors',description:'Calculate unloaded and loaded output voltage, current and resistor power.',fields:()=>[v('vin','Input voltage',12),r('r1','Upper resistor R₁',10),r('r2','Lower resistor R₂',4.7),r('load','Load resistance (optional)','',1,true)],solve:x=>{const z=divider(x.vin,x.r1,x.r2,x.load);return [['Output voltage',z.output,'V'],['Unloaded output',z.unloaded,'V'],['Supply current',z.current,'A'],['Thevenin resistance (unloaded)',z.thevenin,'Ω'],['R₁ dissipation',z.p1,'W'],['R₂ dissipation',z.p2,'W']]}},
preferred:{title:'E-series preferred values',category:'Component selection',description:'Find the closest standard nominal value and its adjacent values across decades.',fields:()=>[input('target','Target nominal value',4.42,'k multiplier'),select('multiplier','Scale',[['1','× 1'],['1000','× 1,000 (k)'],['1000000','× 1,000,000 (M)']],'1000'),e()],solve:x=>{const z=preferred(x.target*Number(x.multiplier),x.series);return [['Nearest nominal value',z.nearest,''],['Equal or lower value',z.lower,''],['Equal or higher value',z.upper,''],['Relative error',z.error,'%']]}},
rc:{title:'RC filter',category:'Passive filters',description:'Evaluate a low-pass or high-pass RC filter with an interactive magnitude response.',fields:()=>[select('type','Filter topology',[['low','Low-pass'],['high','High-pass']],'low'),r('r','Resistance',1),input('c','Capacitance',100,unitSets.cap,2),input('frequency','Evaluation frequency',1,unitSets.freq,1)],solve:x=>{const z=rc(x.r,x.c,x.type,x.frequency);return [['Cutoff frequency',z.cutoff,'Hz'],['Time constant',z.tau,'s'],['Magnitude',z.gain,''],['Magnitude at evaluation frequency',z.db,'dB'],['Phase at evaluation frequency',z.phase,'°']]}}
};
configs.preferred.fields=()=>[input('target','Target value (before scale)',4.42,''),select('multiplier','Scale',[['1','× 1'],['1000','× 1,000 (k)'],['1000000','× 1,000,000 (M)']],'1000'),e()];
let active='ohm',fields=[],chartData=null,chartGeometry=null;
function element(tag,attrs={},str=''){const el=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));el.textContent=str;return el;}
function renderFields(mode){
 fields=configs[active].fields(mode);$('form').replaceChildren();
 for(const f of fields){
  const wrapper=element('div',{class:'field'});wrapper.append(element('label',{for:f.id},f.label));
  if(f.options){const sel=element('select',{id:f.id});for(const [val,label] of f.options)sel.append(element('option',{value:val},label));sel.value=f.value;wrapper.append(sel);}
  else {const row=element('div',{class:'field-row'});const field=element('input',{id:f.id,type:'number',step:'any',inputmode:'decimal',autocomplete:'off'});field.value=f.value;row.append(field);
   if(Array.isArray(f.units)){const sel=element('select',{id:f.id+'-unit','aria-label':f.label+' unit'});for(const [u,m] of f.units)sel.append(element('option',{value:m},u));sel.selectedIndex=f.initial;row.append(sel);}
   else if(f.units)row.append(element('span',{class:'unit'},f.units));wrapper.append(row);if(f.optional)wrapper.append(element('small',{},'Leave blank to omit.'));
  }
  $('form').append(wrapper);
 }
}
function activate(id){if(!Object.hasOwn(configs,id))id='ohm';active=id;
 for(const b of $('nav').children)b.setAttribute('aria-current',String(b.dataset.tool===id));
 const c=configs[id];$('category').textContent=c.category;$('title').textContent=c.title;$('description').textContent=c.description;
 renderFields();const [formula,note,...refs]=notes[id];$('theory').replaceChildren(element('h3',{},'Formulas'),element('div',{class:'formula'},formula),element('h3',{},'Assumptions & limitations'),element('p',{},note),element('h3',{},'References'));
 for(const [label,url] of refs)$('theory').append(element('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label));
 calculate();
}
function readFields(){return Object.fromEntries(fields.map(f=>{
 const raw=$(f.id).value; if(f.options)return [f.id,raw];
 if(raw.trim()===''){if(f.optional)return [f.id,null];throw new Error('Enter '+f.label+'.');}
 const n=Number(raw)*(Array.isArray(f.units)?Number($(f.id+'-unit').value):1);
 if(!Number.isFinite(n))throw new Error('Invalid '+f.label+'.');return [f.id,n];
}));}
function calculate(){
 $('error').textContent='';$('copy-status').textContent='';$('result').replaceChildren();$('chart-panel').hidden=true;chartData=null;
 try{const x=readFields();const rows=configs[active].solve(x);
 for(const [label,value,unit] of rows){const row=element('div',{class:'metric'});row.append(element('span',{},label),element('strong',{},eng(value,unit)));$('result').append(row);}
 $('copy').disabled=false;
 if(active==='rc'){chartData=x;$('chart-panel').hidden=false;drawChart();}
 }catch(err){$('error').textContent=err.message;$('result').append(element('p',{class:'muted'},'Enter valid parameters to calculate results.'));$('copy').disabled=true;}
}
function drawChart(marker=null){
 if(!chartData)return;
 const canvas=$('chart'),rect=canvas.getBoundingClientRect();if(rect.width<1)return;
 const dpr=window.devicePixelRatio||1;canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=rect.width,h=rect.height,p={l:48,r:16,t:14,b:32};
 const cw=w-p.l-p.r,ch=h-p.t-p.b;if(cw<=0)return;
 const {r,c,type,frequency}=chartData,fc=rc(r,c,type,frequency).cutoff;
 const css=getComputedStyle(document.documentElement);const color=k=>css.getPropertyValue(k).trim();
 const x=t=>p.l+(t+3)/6*cw,y=db=>p.t+(0-db)/60*ch;
 const gain=t=>{const ratio=10**t;return 20*Math.log10(type==='low'?1/Math.hypot(1,ratio):ratio/Math.hypot(1,ratio));};
 ctx.font='11px system-ui';ctx.fillStyle=color('--muted');ctx.strokeStyle=color('--line');ctx.lineWidth=1;
 for(let db=0;db>=-60;db-=15){ctx.beginPath();ctx.moveTo(p.l,y(db));ctx.lineTo(w-p.r,y(db));ctx.stroke();ctx.textAlign='right';ctx.fillText(db+' dB',p.l-5,y(db)+4);}
 for(let t=-3;t<=3;t++){ctx.beginPath();ctx.moveTo(x(t),p.t);ctx.lineTo(x(t),h-p.b);ctx.stroke();if(w>450||t%2===0||Math.abs(t)===3){ctx.textAlign='center';ctx.fillText(eng(fc*10**t,'Hz'),x(t),h-10);}}
 ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle=color('--muted');ctx.beginPath();ctx.moveTo(x(0),p.t);ctx.lineTo(x(0),h-p.b);ctx.stroke();ctx.restore();
 ctx.strokeStyle=color('--chart');ctx.lineWidth=2.4;ctx.beginPath();for(let j=0;j<=180;j++){const t=-3+j/30;const px=x(t),py=y(Math.max(-60,gain(t)));if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();
 const t=marker===null?Math.log10(frequency/fc):marker;
 if(t>=-3&&t<=3){ctx.fillStyle=color('--chart');ctx.beginPath();ctx.arc(x(t),y(Math.max(-60,gain(t))),4,0,Math.PI*2);ctx.fill();}
 $('chart-readout').textContent=marker===null?'fc = '+eng(fc,'Hz'):eng(fc*10**t,'Hz')+' · '+eng(gain(t),'dB');
 chartGeometry={p,cw};
}
for(const [id,c] of Object.entries(configs)){const b=element('button',{class:'nav-button',type:'button'},c.title);b.dataset.tool=id;b.onclick=()=>{location.hash=id;};$('nav').append(b);}
window.addEventListener('hashchange',()=>activate(location.hash.slice(1)));
$('form').addEventListener('submit',ev=>{ev.preventDefault();calculate();});
$('form').addEventListener('input',ev=>{if(ev.target.id==='mode')renderFields(ev.target.value);calculate();});
$('form').addEventListener('change',ev=>{if(ev.target.id==='mode'){if(fields[0].value!==ev.target.value)renderFields(ev.target.value);}calculate();});
$('reset').onclick=()=>{renderFields();calculate();};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(configs[active].title+'\n'+[...$('result').children].map(el=>el.children[0].textContent+': '+el.children[1].textContent).join('\n'));$('copy-status').textContent='Results copied.';}catch{$('copy-status').textContent='Clipboard unavailable. Select and copy the results manually.';}};
$('chart').addEventListener('pointermove',ev=>{if(chartGeometry){const t=(ev.clientX-$('chart').getBoundingClientRect().left-chartGeometry.p.l)/chartGeometry.cw*6-3;drawChart(Math.max(-3,Math.min(3,t)));}});
$('chart').addEventListener('pointerleave',()=>drawChart());window.addEventListener('resize',()=>drawChart());
function theme(mode){document.documentElement.dataset.theme=mode;$('theme').textContent=mode==='dark'?'Light mode':'Dark mode';try{localStorage.setItem('eet-theme',mode);}catch{}drawChart();}
let saved;try{saved=localStorage.getItem('eet-theme');}catch{}theme(['dark','light'].includes(saved)?saved:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
$('theme').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
activate(location.hash.slice(1));

