import {dayKey} from './scan.mjs';
// USD per million tokens: input, 5m cache write, cache read, output. Longest id prefix wins.
const PRICES={'claude-fable-5-2':[8,10,.2,40],'claude-mythos-5-2':[8,10,.2,40],'claude-fable-5-1':[10,12.5,.25,50],'claude-mythos-5-1':[10,12.5,.25,50],'claude-fable-5':[10,12.5,1,50],'claude-mythos-5':[10,12.5,1,50],
'claude-opus-5-5':[4,5,.2,20],'claude-opus-5':[5,6.25,.5,25],'claude-opus-4-5':[5,6.25,.5,25],'claude-opus-4-6':[5,6.25,.5,25],'claude-opus-4-7':[5,6.25,.5,25],'claude-opus-4-8':[5,6.25,.5,25],'claude-opus-4':[15,18.75,1.5,75],'claude-3-opus':[15,18.75,1.5,75],
'claude-sonnet-5-5':[2,2.5,.1,10],'claude-sonnet-5':[2,2.5,.2,10],'claude-sonnet-4':[3,3.75,.3,15],'claude-3-7-sonnet':[3,3.75,.3,15],'claude-3-5-sonnet':[3,3.75,.3,15],
'claude-haiku-5-5':[.1,.125,.01,.5],'claude-haiku-4-5':[1,1.25,.1,5],'claude-3-5-haiku':[.8,1,.08,4],'claude-3-haiku':[.25,.3,.03,1.25]};
const price=m=>{let best=null;for(const k in PRICES)if(m.startsWith(k)&&(!best||k.length>best.length))best=k;return best&&PRICES[best]};
export const prettyModel=m=>{const x=m.replace(/^claude-/,'').replace(/-\d{8}$/,'').replace(/\[.*\]$/,'');let r=x.match(/^(\d)-(\d)-([a-z]+)$/);if(r)return cap(r[3])+' '+r[1]+'.'+r[2];r=x.match(/^(\d)-([a-z]+)$/);if(r)return cap(r[2])+' '+r[1];r=x.match(/^([a-z]+)-(\d+)(?:-(\d+))?$/);if(r)return cap(r[1])+' '+r[2]+(r[3]?'.'+r[3]:'');return x};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const LANG={'.md':'Markdown','.mdx':'Markdown','.py':'Python','.ts':'TypeScript','.tsx':'TypeScript','.js':'JavaScript','.jsx':'JavaScript','.mjs':'JavaScript','.cjs':'JavaScript','.html':'HTML','.css':'CSS','.scss':'CSS','.rs':'Rust','.go':'Go','.c':'C','.h':'C','.cpp':'C++','.cc':'C++','.hpp':'C++','.java':'Java','.kt':'Kotlin','.swift':'Swift','.rb':'Ruby','.php':'PHP','.cs':'C#','.sh':'Shell','.bash':'Shell','.zsh':'Shell','.json':'JSON','.yaml':'YAML','.yml':'YAML','.toml':'TOML','.sql':'SQL','.tex':'LaTeX','.vue':'Vue','.svelte':'Svelte','.ipynb':'Notebook','.txt':'Text','.lua':'Lua','.dart':'Dart','.ex':'Elixir','.exs':'Elixir','.zig':'Zig','.r':'R','.scala':'Scala','.tf':'Terraform','.sv':'Verilog','.v':'Verilog','.vhd':'VHDL'};
// only built-in command names are reported; custom command names can be private
const BUILTIN=new Set('model clear compact exit quit resume init review help config cost usage stats memory plan mcp agents permissions context fast rewind login logout doctor status vim theme hooks plugin skills export add-dir bug release-notes terminal-setup ide install-github-app pr-comments security-review output-style statusline tasks todos insights loop schedule effort'.split(' '));
const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n);
const lv=(x,steps)=>{let k=0;for(const s of steps)if(x>=s)k++;return k};

export const ARCHETYPES={
 agent:{name:'AGENT MAXXER',cls:'10X ORCHESTRATOR',tag:"Doesn't write code. Manages it.",quip:"doesn't write code. manages it."},
 bash:{name:'BASH GOBLIN',cls:'TERMINAL DWELLER',tag:'Lives in the shell. Pays no rent.',quip:'the shell is home now.'},
 night:{name:'NIGHT SHIFT',cls:'3AM ENGINEER',tag:'Ships when the standup is asleep.',quip:'sleep is a skill issue.'},
 novelist:{name:'PROMPT NOVELIST',cls:'CONTEXT MAXIMALIST',tag:'Every prompt is a design doc.',quip:'tl;dr? never heard of it.'},
 esc:{name:'ESC SPAMMER',cls:'BACKSEAT DRIVER',tag:'Trusts the process for about 4 seconds.',quip:'let it cook. just once.'},
 polite:{name:'POLITE KING',cls:'SAFE WHEN THE ROBOTS RISE',tag:'Says please to a language model.',quip:'manners maxxing. respect.'},
 yolo:{name:'YOLO SHIPPER',cls:'MAIN BRANCH ENJOYER',tag:'Permissions skipped. Prod is the test env.',quip:'lgtm, ship it.'},
 architect:{name:'VIBE ARCHITECT',cls:'PLAN MODE PHILOSOPHER',tag:'Reads ten files to change one line.',quip:'measure twice, vibe once.'},
 grinder:{name:'LOCKED-IN GRINDER',cls:'STREAK DEFENDER',tag:'Has not missed a day. Has not seen the sun.',quip:'no days off. no grass either.'},
 tourist:{name:'CASUAL ENJOYER',cls:'TOUCHES GRASS',tag:'Opens the terminal, asks one thing, leaves.',quip:'healthy. suspicious, but healthy.'}};

export function finalize(S,o={}){
  const dayKeys=Object.keys(S.days).sort();const P=Math.max(1,S.prompts);
  // streak
  let best={len:0},cur=0,prev=null,startK=null;for(const k of dayKeys){const x=new Date(k+'T12:00');if(prev&&Math.round((x-prev)/864e5)===1)cur++;else{cur=1;startK=k}if(cur>best.len)best={len:cur,start:startK,end:k};prev=x}
  const busiest=top(S.days,1)[0]||[null,0];
  const night=S.hours.slice(0,5).reduce((a,b)=>a+b,0)+S.hours[23];
  // tokens and cost
  const models={};for(const [m,i,out,cr,cw5,cw1] of S.usage.values()){const M=models[m]??={id:m,name:prettyModel(m),n:0,in:0,out:0,cr:0,cw:0,cost:0,priced:true};M.n++;M.in+=i;M.out+=out;M.cr+=cr;M.cw+=cw5+cw1;const p=price(m);if(p)M.cost+=(i*p[0]+cw5*p[1]+cw1*p[0]*2+cr*p[2]+out*p[3])/1e6;else M.priced=false}
  const ml=Object.values(models).sort((a,b)=>b.n-a.n);const sum=k=>ml.reduce((a,m)=>a+m[k],0);const nMsg=Math.max(1,sum('n'));
  const tokOut=sum('out'),tokAll=sum('in')+sum('out')+sum('cr')+sum('cw');const cacheDen=sum('cr')+sum('cw')+sum('in');
  const toolsAll=Object.values(S.tools).reduce((a,b)=>a+b,0);const subagents=Math.max(S.subFiles,S.agentCalls);
  const langs={};for(const [e,n] of Object.entries(S.exts))langs[LANG[e]||(e==='(none)'?'Other':e)]=(langs[LANG[e]||(e==='(none)'?'Other':e)]||0)+n;
  const projTop=top(S.projects,5);const prs=Math.max(S.prs.size,S.ghPr);
  const first=S.first,last=S.last;const spanDays=first&&last?Math.max(1,Math.round((new Date(dayKey(last)+'T12:00')-new Date(dayKey(first)+'T12:00'))/864e5)+1):0;
  const W={v:1,year:o.year||null,generated:new Date().toISOString(),
    range:{first:first?dayKey(first):null,last:last?dayKey(last):null,spanDays,historyPrompts:S.historyPrompts},
    scanned:{files:S.files_n,lines:S.lines,bytes:S.bytes},
    sessions:S.sessions,prompts:S.prompts,activeDays:dayKeys.length,streak:best,busiest:{day:busiest[0],prompts:busiest[1]},
    days:S.days,hours:S.hours,dow:S.dow,nightShare:night/P,lateNight:S.lateMin>=0?`${Math.floor(S.lateMin/60)}:${String(S.lateMin%60).padStart(2,'0')} am`.replace(/^0:/,'12:'):null,
    activeHours:S.totalActiveMs/36e5,longestSession:{hours:S.longest.activeMs/36e5,day:S.longest.day||null,prompts:S.longest.prompts||0},
    tools:top(S.tools,8).map(([name,n])=>({name,n})),toolCalls:S.toolCalls,toolErrors:S.toolErrors,bashShare:toolsAll?(S.tools.Bash||0)/toolsAll:0,
    cmds:top(S.cmds,6).map(([name,n])=>({name,n})),mcpServers:S.mcp.size,skills:S.skills.size,webSearches:S.webSearch,webFetches:S.webFetch,slashCommands:top(Object.fromEntries(Object.entries(S.slash).filter(([k])=>BUILTIN.has(k))),5).map(([name,n])=>({name,n})),customCommands:Object.entries(S.slash).filter(([k])=>!BUILTIN.has(k)).reduce((a,[,n])=>a+n,0),bangCommands:S.bang,
    subagents,agentCalls:S.agentCalls,
    filesEdited:S.files.size,linesAdded:S.linesAdded,linesRemoved:S.linesRemoved,commits:S.commits,prs,languages:top(langs,6).map(([name,n])=>({name,n})),
    prompt:{avgChars:S.promptChars/P,longest:S.longestPrompt,questionShare:S.questions/P,please:S.please,thanks:S.thanks,swears:S.swears,caps:S.caps,images:S.images,interrupts:S.interrupts,words:o.phrases?top(S.words,5).map(([w,n])=>({w,n})):null},
    models:ml.slice(0,6).map(m=>({name:m.name,share:m.n/nMsg,out:m.out,cost:m.cost,priced:m.priced})),tokensOut:tokOut,tokensAll:tokAll,cacheHit:cacheDen?sum('cr')/cacheDen:0,
    cost:sum('cost'),costPartial:ml.some(m=>!m.priced),thinkingHours:S.thinkingMs/36e5,thinkingBlocks:S.thinkingBlocks,apiErrors:S.apiErrors,compactions:S.compactions,versions:S.versions.size,planModes:S.planModes,
    yoloShare:S.modePrompts?S.yolo/S.modePrompts:0,
    focus:{projects:Object.keys(S.projects).length,topShare:projTop[0]?projTop[0][1]/P:0,names:o.names?projTop.map(([name,n])=>({name,share:n/P})):null},
    hideCost:!!o.hideCost,handle:o.handle||null};
  // archetype: each score is "how far past the bar", highest wins
  const perSess=x=>x/Math.max(1,S.sessions);const T=S.tools;
  const sc={agent:perSess(subagents)/0.5,bash:W.bashShare/0.6,night:W.nightShare/0.3,novelist:W.prompt.avgChars/650,esc:(S.interrupts/P)/0.08,polite:((S.please+S.thanks)/P)/0.12,
    yolo:Math.max(W.yoloShare/0.6,(S.commits/Math.max(1,W.activeDays))/12),architect:Math.max(perSess(S.planModes)/0.3,((T.Read||0)+(T.Grep||0)+(T.Glob||0))/Math.max(1,3*((T.Edit||0)+(T.Write||0)))),grinder:spanDays>=14?(best.len/spanDays)/0.6:0};
  let key=top(sc,1)[0];key=S.prompts<20||!key||key[1]<0.75?'tourist':key[0];if(o.archetype&&ARCHETYPES[o.archetype])key=o.archetype;
  W.archetype={key,...ARCHETYPES[key]};
  W.bars=[['GRIND',lv(best.len,[2,4,7,10,14,21,30,45,60,90]),best.len+'-day streak'],['SHIP',lv(S.linesAdded,[100,500,2e3,5e3,1e4,3e4,6e4,1e5,3e5,1e6]),'+'+S.linesAdded.toLocaleString('en-US')+' lines'],['YAP',lv(S.prompts,[20,60,150,300,600,1200,2500,5e3,1e4,2e4]),S.prompts.toLocaleString('en-US')+' prompts'],
    ['DELEGATE',lv(subagents,[1,3,8,20,40,80,150,300,500,800]),subagents.toLocaleString('en-US')+' subagents'],['NIGHT OWL',Math.min(10,Math.round(W.nightShare*25)),Math.round(W.nightShare*100)+'% after 11pm'],['MANNERS',Math.min(10,Math.round((S.please+S.thanks)/P*60)),S.please+' pleases']];
  const A=[];const add=(c,w,t,d)=>{if(c)A.push({w,t,d})};
  add(best.len>=7,best.len,'NO GRASS TOUCHED',best.len+' days straight');add(subagents>=20,subagents/4,'MIDDLE MANAGEMENT',subagents.toLocaleString('en-US')+' subagents deployed');
  add(S.interrupts>=10,S.interrupts/3,'RAGE QUIT','hit esc '+S.interrupts+' times');add(prs>=5,prs,'LGTM SPEEDRUN',prs+' PRs opened');
  add(W.nightShare>=.2,W.nightShare*200,'NOCTURNAL',Math.round(W.nightShare*100)+'% after 11pm');add(S.please>=20,S.please/3,'POLITE TO THE MACHINE',S.please+' pleases');
  add(S.images>=30,S.images/20,'JUST LOOK AT IT',S.images.toLocaleString('en-US')+' screenshots');add(S.commits>=50,S.commits/20,'COMMIT GOBLIN',S.commits.toLocaleString('en-US')+' commits');
  add(S.swears>=10,S.swears,'HR VIOLATION',S.swears+' swears');add(W.cacheHit>=.9,20,'CACHE MONEY',Math.round(W.cacheHit*100)+'% cache hits');add(S.compactions>=5,S.compactions,'CONTEXT HOARDER','compacted '+S.compactions+' times');
  add(S.sessions>=1,1,'HELLO WORLD',S.sessions.toLocaleString('en-US')+' sessions');add(S.prompts>=1,.9,'FIRST PROMPT','it begins');add(S.files.size>=1,.8,'IT COMPILES',S.files.size.toLocaleString('en-US')+' files edited');add(true,.1,'SHOWED UP','that counts');
  W.achievements=A.sort((a,b)=>b.w-a.w).slice(0,4).map(({t,d})=>({t,d}));
  return W;
}
