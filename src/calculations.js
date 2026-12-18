// Pure calculations. Inputs and outputs are SI units; UI handles prefixes.
export const MIN = 1e-12, MAX = 1e12;
function positive(x, name) {
  if (!Number.isFinite(x) || x < MIN || x > MAX) throw new RangeError(name + ' must be between 1e-12 and 1e12 (SI).');
  return x;
}
function nonnegative(x, name) {
  if (!Number.isFinite(x) || x < 0 || x > MAX) throw new RangeError(name + ' must be between 0 and 1e12 (SI).');
  return x;
}
export function ohm(mode, a, b) {
  positive(a, 'First input'); positive(b, 'Second input');
  let voltage, current, resistance;
  switch(mode) {
    case 'vi': voltage=a; current=b; resistance=a/b; break;
    case 'vr': voltage=a; resistance=b; current=a/b; break;
    case 'ir': current=a; resistance=b; voltage=a*b; break;
    default: throw new RangeError('Unknown input pair.');
  }
  return {voltage,current,resistance,power:voltage*current};
}
const e24 = [10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
const e192 = [
100,101,102,104,105,106,107,109,110,111,113,114,115,117,118,120,121,123,124,126,127,129,130,132,133,135,137,138,140,142,143,145,147,149,150,152,154,156,158,160,162,164,165,167,169,172,174,176,
178,180,182,184,187,189,191,193,196,198,200,203,205,208,210,213,215,218,221,223,226,229,232,234,237,240,243,246,249,252,255,258,261,264,267,271,274,277,280,284,287,291,294,298,301,305,309,312,
316,320,324,328,332,336,340,344,348,352,357,361,365,370,374,379,383,388,392,397,402,407,412,417,422,427,432,437,442,448,453,459,464,470,475,481,487,493,499,505,511,517,523,530,536,542,549,556,
562,569,576,583,590,597,604,612,619,626,634,642,649,657,665,673,681,690,698,706,715,723,732,741,750,759,768,777,787,796,806,816,825,835,845,856,866,876,887,898,909,920,931,942,953,965,976,988];
export const SERIES = Object.freeze(Object.fromEntries([[12,e24,2,10],[24,e24,1,10],[48,e192,4,100],[96,e192,2,100],[192,e192,1,100]].map(([n,arr,step,div])=>['E'+n,Object.freeze(arr.filter((_,i)=>!(i%step)).map(x=>x/div))])));
export function preferred(target, series) {
  positive(target,'Target');
  if (!Object.hasOwn(SERIES,series)) throw new RangeError('Unknown E-series.');
  const decade=Math.floor(Math.log10(target));
  const candidates=[decade-1,decade,decade+1].flatMap(d=>SERIES[series].map(x=>Number((x*10**d).toPrecision(12))));
  const epsilon=target*1e-12;
  const lower=candidates.filter(x=>x<=target+epsilon).at(-1);
  const upper=candidates.find(x=>x>=target-epsilon);
  const nearest=target-lower<=upper-target?lower:upper;
  return {lower,upper,nearest,error:(nearest/target-1)*100};
}
export function led(vs,vf,count,current,series) {
  positive(vs,'Supply voltage'); nonnegative(vf,'Forward voltage'); positive(current,'Current');
  if (!Number.isInteger(count)||count<1||count>1000) throw new RangeError('LED count must be an integer from 1 to 1000.');
  const drop=vs-vf*count;
  if (drop<=0) throw new RangeError('Supply voltage must exceed total LED forward voltage.');
  const resistance=positive(drop/current,'Ideal resistance');
  const actualResistance=preferred(resistance,series).upper;
  const actualCurrent=drop/actualResistance;
  return {resistance,actualResistance,actualCurrent,power:drop*actualCurrent,idealPower:drop*current};
}
export function divider(vin,r1,r2,load=null) {
  nonnegative(vin,'Input voltage'); positive(r1,'R1'); positive(r2,'R2');
  const equivalent=load===null?r2:1/(1/r2+1/positive(load,'Load resistance'));
  const current=vin/(r1+equivalent);
  const output=current*equivalent;
  return {output,current,unloaded:vin*r2/(r1+r2),thevenin:1/(1/r1+1/r2),p1:current**2*r1,p2:output**2/r2};
}
export function network(r1,r2,r3=null) {
  const values=[positive(r1,'R1'),positive(r2,'R2')];
  if(r3!==null) values.push(positive(r3,'R3'));
  return {series:values.reduce((a,b)=>a+b,0),parallel:1/values.reduce((a,b)=>a+1/b,0)};
}
export function rc(r,c,type,frequency) {
  positive(r,'Resistance'); positive(c,'Capacitance'); positive(frequency,'Frequency');
  if (!['low','high'].includes(type)) throw new RangeError('Unknown filter.');
  const tau=r*c, cutoff=1/(2*Math.PI*tau), ratio=frequency/cutoff;
  const gain=type==='low'?1/Math.hypot(1,ratio):ratio/Math.hypot(1,ratio);
  const phase=(type==='low'?-Math.atan(ratio):Math.atan(1/ratio))*180/Math.PI;
  return {tau,cutoff,gain,db:20*Math.log10(gain),phase};
}

