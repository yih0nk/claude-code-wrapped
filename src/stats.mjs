import {dayKey} from './scan.mjs';
// USD per million tokens: input, 5m cache write, cache read, output. Longest id prefix wins.
const PRICES={'claude-fable-5-2':[8,10,.2,40],'claude-mythos-5-2':[8,10,.2,40],'claude-fable-5-1':[10,12.5,.25,50],'claude-mythos-5-1':[10,12.5,.25,50],'claude-fable-5':[10,12.5,1,50],'claude-mythos-5':[10,12.5,1,50],
'claude-opus-5-5':[4,5,.2,20],'claude-opus-5':[5,6.25,.5,25],'claude-opus-4-5':[5,6.25,.5,25],'claude-opus-4-6':[5,6.25,.5,25],'claude-opus-4-7':[5,6.25,.5,25],'claude-opus-4-8':[5,6.25,.5,25],'claude-opus-4':[15,18.75,1.5,75],'claude-3-opus':[15,18.75,1.5,75],
'claude-sonnet-5-5':[2,2.5,.1,10],'claude-sonnet-5':[2,2.5,.2,10],'claude-sonnet-4':[3,3.75,.3,15],'claude-3-7-sonnet':[3,3.75,.3,15],'claude-3-5-sonnet':[3,3.75,.3,15],
'claude-haiku-5-5':[.1,.125,.01,.5],'claude-haiku-4-5':[1,1.25,.1,5],'claude-3-5-haiku':[.8,1,.08,4],'claude-3-haiku':[.25,.3,.03,1.25]};
const price=m=>{let best=null;for(const k in PRICES)if(m.startsWith(k)&&(!best||k.length>best.length))best=k;return best&&PRICES[best]};
export const prettyModel=m=>{const x=m.replace(/^claude-/,'').replace(/-\d{8}$/,'').replace(/\[.*\]$/,'');let r=x.match(/^(\d)-(\d)-([a-z]+)$/);if(r)return cap(r[3])+' '+r[1]+'.'+r[2];r=x.match(/^(\d)-([a-z]+)$/);if(r)return cap(r[2])+' '+r[1];r=x.match(/^([a-z]+)-(\d+)(?:-(\d+))?$/);if(r)return cap(r[1])+' '+r[2]+(r[3]?'.'+r[3]:'');return x};
const cap=s=>s[0].toUpperCase()+s.slice(1);
