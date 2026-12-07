import fs from 'node:fs'; import {n,compact,usd,esc,P,crab2,crabURI,fontCSS,heatHTML,fmtDay,rangeLabel} from './ui.mjs'; import {receipt,terminal,player} from './cards.mjs'; import {ARCHETYPES} from './stats.mjs';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const A=(i,extra='')=>`class="a ${extra}" style="--i:${i}"`;
const C=(v,f,i,d)=>`<b data-c="${v}" data-f="${f}" data-i="${i}"${d?` data-d="${d}"`:''}></b>`;
const X=(v,f,i,px,d,sh)=>`<span class="pxc" data-c="${v}" data-f="${f}" data-i="${i}" data-px="${px}"${d?` data-d="${d}"`:''}${sh?' data-sh="1"':''}></span>`;
const box=(i,v,f,label,cls='')=>`<div ${A(i,'box '+cls)}>${X(v,f,i,cls?5:6)}<span>${label}</span></div>`;
const h12=h=>(h%12||12)+(h<12?'am':'pm');
const DAYS=['sundays','mondays','tuesdays','wednesdays','thursdays','fridays','saturdays'];

export function scenes(W){
  const S=[];const pct=x=>Math.round(x*100);const t0=W.tools[0]?.name||'Bash';
  const mb=(W.scanned.bytes/1e9)>=1?(W.scanned.bytes/1e9).toFixed(1)+' GB':Math.max(1,Math.round(W.scanned.bytes/1e6))+' MB';
  S.push({cmd:['claude',''],dur:9500,qd:6200,quip:"nothing left your machine. let's see what you did.",fx:'spin',html:`
<div ${A(1,'wel')} style="--i:1;margin-top:8px">${crab2(8,'bob')}<div><em>✻ Welcome to Claude Code Wrapped!</em><br><span class="dim">${rangeLabel(W).toLowerCase().replace('—','→')}</span><br><span class="dim">cwd: /no/grass/touched</span></div></div>
<div ${A(4,'inp')}><span class="dim">&gt;</span> <span data-t="/wrapped" data-i="9" data-s="110"></span><span class="cur"></span></div>
<div ${A(18)}><em>✻ <span id="spw">Tokenmaxxing…</span></em> <span class="dim">(esc to interrupt)</span></div>
<div ${A(20,'o')}>⎿ reading ${C(W.scanned.files,'int',20,2600)} transcripts · ${C(W.scanned.lines,'int',20,2600)} lines · ${mb}</div>
<div ${A(38,'o')}>⎿ <span class="cr">done.</span> zero bytes uploaded.</div>`});
  const h=heatHTML(W,640,24,true);
  S.push({cmd:['Read','(.claude/projects)'],dur:10500,qd:4600,quip:W.streak.len>=7?`${W.streak.len} days straight. grass remains untouched.`:`${W.activeDays} active days. a healthy relationship with grass.`,html:`
<div class="row" style="margin-top:8px">${box(0,W.sessions,'int','sessions locked in')}${box(2,W.prompts,'int','prompts yapped')}${box(4,W.activeDays,'int',`of ${W.range.spanDays} days active`)}</div>
<div style="display:flex;gap:40px;margin-top:18px;align-items:center"><div ${A(5)}><div class="mon">${(h.months||[]).map(([c,m])=>`<span style="left:${c*(h.c+h.gap)}px">${m}</span>`).join('')}</div>${h.html||''}</div>
<div><div ${A(20,'huge')}>${X(W.streak.len,'int',20,16,900,1)}</div><div ${A(22)} style="--i:22;font-size:38px;color:#FAF9F5;margin-top:12px">day streak</div>${W.busiest.day?`<div ${A(24,'dim')}>busiest day: ${fmtDay(W.busiest.day)} · ${n(W.busiest.prompts)} prompts</div>`:''}${W.range.historyPrompts?`<div ${A(26,'note')}>older months come from prompt history only</div>`:''}</div></div>`});
  const hmax=Math.max(1,...W.hours),peak=W.hours.indexOf(hmax),dmax=Math.max(1,...W.dow),dpk=W.dow.indexOf(dmax);
  S.push({cmd:['Bash','(date +%H)'],dur:9500,qd:4000,quip:W.nightShare>=.15?`${pct(W.nightShare)}% after 11pm. sleep is a skill issue.`:'a daytime coder. suspiciously well adjusted.',html:`
<div style="margin-top:12px" ${A(0)}><div class="hrs">${W.hours.map((v,i)=>`<i class="${i===peak?'pk':i>=23||i<5?'n':''}" style="height:${v/hmax*100}%;--n:${i}"></i>`).join('')}</div><div class="hl"><span>12am</span><span>6am</span><span>noon</span><span>6pm</span><span>11pm</span></div></div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px"><div><div ${A(10)}>peak hour: <em>${h12(peak)}</em> <span class="dim">· ${n(hmax)} prompts</span></div><div ${A(12)}><span style="color:#8f7bd6">■</span> after 11pm: <em>${C(W.nightShare*100,'pct',12)}</em> of everything${W.lateNight?` <span class="dim">· latest: ${W.lateNight}</span>`:''}</div><div ${A(14)}>${DAYS[dpk]} hit different: <em>${n(dmax)}</em> prompts</div></div>
<div ${A(12,'wk')}>${W.dow.map((v,i)=>`<div class="${i===dpk?'pk':''}"><i style="height:${v/dmax*48}px;--n:${i}"></i>${DAYS[i][0].toUpperCase()}</div>`).join('')}</div></div>`});
  if(W.toolCalls>0){const tl=W.tools.slice(0,6),tm=tl[0].n;S.push({cmd:['Grep','("tool_use")'],dur:9500,qd:3800,quip:`it was mostly ${t0}. it's always mostly ${t0}.`,html:`
<div style="margin-top:10px">${tl.map((t,i)=>`<div ${A(i,'br'+(i?'':' top'))}><span>${esc(t.name)}</span><u style="width:${Math.max(1.2,t.n/tm*100)}%;--i:${i}"></u>${C(t.n,'int',i,1400)}</div>`).join('')}</div>
<div class="chips" style="margin-top:16px">${[[W.webSearches,'web searches'],[W.mcpServers,'tool servers wired up'],[W.skills,'skills'],[W.toolErrors,`tool calls faceplanted (${pct(W.toolErrors/Math.max(1,W.toolCalls))}%)`],[W.commits&&W.cmds[0]?W.cmds[0].n:0,`runs of ${W.cmds[0]?.name}`]].filter(x=>x[0]>0).slice(0,4).map((x,i)=>`<span ${A(9+i,'chip')}><em>${n(x[0])}</em> ${x[1]}</span>`).join('')}</div>`})}
  if(W.subagents>=5){const cap=817,per=Math.ceil(W.subagents/cap),k=Math.ceil(W.subagents/per);S.push({cmd:['Agent','(delegate everything)'],dur:9500,qd:4600,quip:W.subagents>=50?'you are middle management now.':'a small team. you still know their names.',html:`
<div style="display:flex;align-items:center;gap:22px;margin:6px 0 12px"><span ${A(0,'big')}>${X(W.subagents,'int',0,10,3200,1)}</span><span ${A(1)} style="--i:1;font-size:40px;color:#FAF9F5">subagents deployed</span></div>
<div class="sw" style="--crab:${crabURI()}">${Array.from({length:k},(_,i)=>`<i style="--n:${i}"></i>`).join('')}</div>
<div ${A(26,'dim')} style="--i:26;margin-top:10px;text-align:center">each crab is ${per>1?per+' subagents':'one subagent'}. you spawned them. they have families.</div>`})}
  if(W.filesEdited>0){const L=W.languages,lt=Math.max(1,L.reduce((a,l)=>a+l.n,0)),lc=['#D97757','#FFD9B8','#8f7bd6','#8FB573','#E8C36A','#EDEBE3'];const l0=L[0]?.name||'code';
   const foc=W.focus.names?`<div ${A(16,'dim')} style="--i:16;margin-top:8px">top projects: ${W.focus.names.slice(0,3).map(p=>`<em>${esc(p.name)}</em> ${pct(p.share)}%`).join(' · ')}</div>`:`<div ${A(16,'dim')} style="--i:16;margin-top:8px"><em>${n(W.focus.projects)}</em> projects · <em>${pct(W.focus.topShare)}%</em> of prompts went to your main one</div>`;
   S.push({cmd:['Update','('+n(W.filesEdited)+' files)'],dur:9500,qd:4200,quip:`top language: ${l0.toLowerCase()}. ${l0==='Markdown'?'documentation maxxing.':'respect.'}`,html:`
<div style="display:flex;align-items:center;gap:22px;margin:6px 0 14px"><span ${A(0,'big')}>${X(W.linesAdded,'plus',0,W.linesAdded>=1e7?7:9,2000,1)}</span><span ${A(1)} style="--i:1;font-size:40px;color:#FAF9F5">lines shipped</span></div>
<div class="row">${box(4,W.filesEdited,'int','files cooked','s')}${box(5,W.commits,'int','commits','s')}${box(6,W.prs,'int','PRs · LGTM','s')}${box(7,W.linesRemoved,'int','lines deleted','s')}</div>
<div ${A(10)} style="--i:10;margin-top:16px"><span class="dim">what you edited</span><div class="lang">${L.map((l,i)=>`<i style="width:${l.n/lt*100}%;background:${lc[i]};--n:${i}"></i>`).join('')}</div><div class="lg">${L.map((l,i)=>`<span style="--c:${lc[i]}">${esc(l.name)} ${n(l.n)}</span>`).join('')}</div></div>${foc}`})}
  const pr=W.prompt;const tile=(i,v,f,l,s)=>`<div ${A(i,'tile')}>${X(v,f,i,5)}<span>${l}</span><small>${s}</small></div>`;
  S.push({cmd:['Read','(your prompts)'],dur:10500,qd:5200,quip:pr.interrupts>=20?`${n(pr.interrupts)} interrupts. skill issue (mine).`:'you let me cook. appreciated.',html:`
<div class="tiles" style="margin-top:10px">${tile(0,pr.avgChars,'int','characters per prompt',pr.avgChars>=400?'you write essays.':pr.avgChars<80?'a person of few words.':'concise. mostly.')}${tile(2,pr.questionShare*100,'pct','were questions','the rest were orders.')}${tile(4,pr.images,'int','screenshots pasted','"just look at it"')}${tile(6,pr.please,'int',`pleases · ${pr.thanks} thanks`,pr.please+pr.thanks>=20?'safe when the robots rise.':'the robots will remember this.')}${tile(8,pr.swears,'int','swears',pr.swears<20?'remarkable restraint.':'HR has been notified.')}${tile(10,pr.interrupts,'int','times you hit esc',`and ${pr.caps} PROMPTS IN ALL CAPS.`)}</div>
${pr.words?`<div ${A(14,'dim')} style="--i:14;margin-top:10px">your most-used words: ${pr.words.map(w=>`<em>${esc(w.w)}</em>`).join(' · ')}</div>`:''}`});
  if(W.models.length){const M=W.models.slice(0,5),m0=M[0];S.push({cmd:['Bash','(ls models/)'],dur:9500,qd:4200,quip:`${m0.name} on repeat. certified main.`,html:`
<div class="dim" style="margin-top:6px">your top models</div>${M.map((m,i)=>`<div ${A(i,'rank'+(i?'':' top'))}><s>#${i+1}</s><span>${esc(m.name)}</span><u style="width:${Math.max(1.5,m.share/m0.share*100)}%;--i:${i}"></u>${C(m.share*100,'pct',i)}</div>`).join('')}
<div class="row" style="margin-top:16px">${W.thinkingHours>=1?box(8,W.thinkingHours,'int','hours of thinking','s'):box(8,W.thinkingBlocks,'cmp','thinking blocks','s')}${box(9,W.cacheHit*100,'pct','cache hit rate','s')}${box(10,W.apiErrors,'int','API errors survived','s')}${box(11,W.compactions||W.versions,'int',W.compactions?'context compactions':'CLI versions','s')}</div>`})}
  if(W.tokensOut>0){const novels=Math.round(W.tokensOut*0.75/90000);S.push({cmd:['Bash','(cat the-bill.txt)'],dur:10500,qd:6400,quip:W.hideCost?'tokens were harmed in the making of this year.':'worth every token. probably.',html:`
<div style="display:flex;gap:50px;margin-top:14px"><div style="flex:1"><div ${A(0,'dim')}>tokens out</div><div ${A(0,'big')} style="--i:0;margin-top:8px">${X(W.tokensOut,'cmp',0,10,2200,1)}</div><div ${A(10,'o')} style="--i:10;padding:14px 0 0">⎿ about <em>${n(novels)}</em> novel${novels===1?'':'s'} of output<br>⎿ <em>${compact(W.tokensAll)}</em> tokens counting cache<br>⎿ <em>${n(W.activeHours)}</em> active hours = <em>${(W.activeHours/24).toFixed(W.activeHours<48?1:0)}</em> full days</div></div>
${W.hideCost?'':`<div style="flex:1.15;text-align:right"><div ${A(22,'dim')}>if you paid API prices</div><div ${A(22,'big')} style="--i:22;margin-top:8px">${X(W.cost,'usd',22,W.cost>=1e5?8:10,2400,1)}</div><div ${A(40)} style="--i:40;font-size:34px;color:#FAF9F5;margin-top:14px">total damage.</div>${W.costPartial?`<div ${A(42,'note')}>some models have no public price and are left out</div>`:''}</div>`}</div>`})}
  const bars=W.bars.slice(0,5);const seg=(k,b)=>`<span class="sg">${Array.from({length:10},(_,i)=>`<i class="${i<k?'on':''}" style="--n:${i};--b:${b}ms"></i>`).join('')}</span>`;
  S.push({cmd:['Think','(who even are you)'],dur:11000,qd:5200,quip:W.archetype.quip,fx:'arch',html:`<div id="cf"></div>
<div style="display:flex;gap:44px;align-items:center;margin-top:16px">${crab2(15,'bob')}<div><div class="dim">your archetype:</div><div class="arch" id="arch"></div><div id="after" style="visibility:hidden"><div class="or" style="margin:16px 0 14px">${P('CLASS: '+W.archetype.cls,3)}</div>
${bars.map((x,i)=>`<div class="st"><b>${P(x[0],3)}</b>${seg(x[1],3600+i*250)}<span>${esc(x[2])}</span></div>`).join('')}</div></div></div>`});
  S.push({cmd:['Write','(your-wrapped.png)'],dur:600000,qd:2600,quip:'click a card to zoom and save it. then post it.',fx:'cards',html:`
<div class="cards"><div ${A(1,'cd')} data-k="r"><iframe></iframe></div><div ${A(4,'cd')} data-k="t"><iframe></iframe></div><div ${A(7,'cd')} data-k="p"><iframe></iframe></div></div>
<div class="btns"><span ${A(12,'btn')} data-act="saveall">${P('SAVE ALL 3',3)}</span><span ${A(13,'btn')} data-act="post">${P('POST ON X',3)}</span><span ${A(14,'btn g')} data-act="replay">${P('REPLAY',3)}</span></div>`});
  return S;
}

export function renderPage(W){
  const J=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/[\u2028\u2029]/g,'');
  const names=Object.values(ARCHETYPES).map(a=>a.name).filter(x=>x!==W.archetype.name);const longest=Math.max(...W.archetype.name.split(' ').map(x=>x.length));
  const share=`My Claude Code Wrapped: ${W.archetype.name}. ${n(W.prompts)} prompts, ${W.streak.len}-day streak, ${compact(W.tokensOut)} tokens out.\n\nGet yours: npx wrapped-cc`;
  const pixelSrc=read('./pixel.mjs').replace(/^export /gm,'');
  const yr=String(W.range.last||W.year||'').slice(0,4);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Claude Code Wrapped ${yr}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${fontCSS()}${read('./web/style.css')}</style></head><body>
<div id="stage"><div class="w"><div class="tb"><u></u><u></u><u></u><span>claude — wrapped — 80×24</span></div><div id="pg"></div><div id="sc"></div>
<div id="crab">${crab2(5)}<div id="say"></div></div>
<div class="sl"><span><b>⏵⏵ founder mode on</b> · click or → next · ← back · p pause · r replay</span><span id="cnt"></span></div></div></div>
<div id="zoom"><div class="zw"><iframe></iframe><div class="zb"><span class="btn" data-act="save">${P('SAVE PNG',3)}</span><span class="btn" data-act="copy">${P('COPY',3)}</span><span class="btn g" data-act="close">${P('CLOSE',3)}</span></div></div></div><div id="toast"></div>
<script>${pixelSrc}
const SCENES=${J(scenes(W))},ARCH=${J({names,final:W.archetype.name,px:longest>8?7:9})},CARDS=${J({r:receipt(W),t:terminal(W),p:player(W)})},SHARE=${J(share)};
${read('./web/client.js')}</script></body></html>`;
}
