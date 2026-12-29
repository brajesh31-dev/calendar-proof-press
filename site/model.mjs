export const policies=Object.freeze(Object.fromEntries(Object.entries({
 leap2040:{title:'Leap seam',min:'2040-02-24',max:'2040-03-08',step:3,start:'2040-02-27'},
 common2100:{title:'Century common',min:'2100-02-25',max:'2100-03-08',step:2,start:'2100-02-27'},
 year2041:{title:'Year seam',min:'2041-12-27',max:'2042-01-08',step:4,start:'2041-12-31'},
 leap2000:{title:'Century leap',min:'2000-02-27',max:'2000-03-04',step:2,start:'2000-02-29'}
}).map(([k,v])=>[k,Object.freeze(v)])));
export const initial=Object.freeze({policy:'leap2040',date:'2040-02-27'});
export function leap(y){return y%4===0&&(y%100!==0||y%400===0)}
export function daysInMonth(y,m){return [31,leap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]}
export function parse(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;let [y,m,d]=s.split('-').map(Number);if(y<1||m<1||m>12||d<1||d>daysInMonth(y,m))return null;return {y,m,d}}
export function index(s){let p=parse(s);if(!p)return null;let a=p.y-1,n=365*a+Math.floor(a/4)-Math.floor(a/100)+Math.floor(a/400);for(let m=1;m<p.m;m++)n+=daysInMonth(p.y,m);return n+p.d-1-719162}
const mod=(v,d)=>((v%d)+d)%d;
const iso=(y,m,d)=>String(y).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
export function verify(policy,date){if(!Object.hasOwn(policies,policy))throw Error('Unknown policy');let p=policies[policy],day=index(date),base=index(p.min),max=index(p.max),missing=date==='',invalid=!missing&&day===null,underflow=day!==null&&day<base,overflow=day!==null&&day>max,stepMismatch=day!==null&&mod(day-base,p.step)!==0;return {valid:!(missing||invalid||underflow||overflow||stepMismatch),missing,invalid,underflow,overflow,stepMismatch,day,offset:day===null?null:day-base}}
export function months(policy,date){let p=policies[policy];if(!p)throw Error('Unknown policy');let min=parse(p.min),max=parse(p.max);return [min,max].map(({y,m})=>{let start=mod(index(iso(y,m,1))+4,7),days=Array.from({length:daysInMonth(y,m)},(_,i)=>{let d=i+1,s=iso(y,m,d),slot=start+i,v=verify(policy,s);return {date:s,d,slot,x:14+44*(slot%7),y:38+35*Math.floor(slot/7),eligible:v.valid,min:s===p.min,max:s===p.max,selected:s===date}});return {label:iso(y,m,1).slice(0,7),days}})}
export class Editor{constructor(){this.reset()}reset(){this.current=initial;this.history=[]}apply(policy,date){if(!verify(policy,date).valid)return false;if(this.current.policy===policy&&this.current.date===date)return false;this.history.push(this.current);if(this.history.length>32)this.history.shift();this.current=Object.freeze({policy,date});return true}undo(){if(!this.history.length)return false;this.current=this.history.pop();return true}}
