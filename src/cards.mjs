import {n,compact,usd,esc,P,crab,fontCSS,MONO,heatHTML,rangeLabel,yy} from './ui.mjs';
const head=(t,css)=>`<!doctype html><html><head><meta charset="utf-8"><title>${t}</title><style>${fontCSS()}*{box-sizing:border-box;margin:0;padding:0;font-variant-ligatures:none}html,body{background:#0d0d0c}body{display:flex;justify-content:center}.card{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:${MONO}}.pxt{display:inline-block;vertical-align:middle}.hm{display:grid;grid-template-rows:repeat(7,var(--c));grid-auto-flow:column;grid-auto-columns:var(--c);gap:var(--g)}.hm .lx{visibility:hidden}${css}</style></head><body>`;
const credit=W=>(W.handle?esc(W.handle)+' · ':'')+'npx wrapped-cc';
const DOTS=`content:'';position:absolute;inset:0;background:radial-gradient(#141413 1.6px,#0000 1.7px) 0 0/14px 14px;opacity:.13`;

export function receipt(W){
  const tools=W.tools.slice(0,4),tmax=tools[0]?.n||1;const h=heatHTML(W,660,13);
  const items=[['SESSIONS LOCKED IN',n(W.sessions)],['PROMPTS YAPPED',n(W.prompts)],['DAYS SHIPPED',W.activeDays+'/'+W.range.spanDays],['STREAK (NO GRASS TOUCHED)',W.streak.len+' DAYS'],['SUBAGENTS DEPLOYED',n(W.subagents)],['FILES COOKED',n(W.filesEdited)],['LINES SHIPPED','+'+n(W.linesAdded)],W.prs?['PRS OPENED (LGTM)',n(W.prs)]:['COMMITS',n(W.commits)],['ESC RAGE-QUITS',n(W.prompt.interrupts)]];
  return head('Receipt',`
.card{background:#D97757;display:flex;justify-content:center;align-items:center}.card:before{${DOTS}}
.card:after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,#0000 40%,#7a3520aa 100%)}
.r{width:760px;background:#FAF9F5;color:#141413;font-size:34px;line-height:1.12;padding:44px 50px 36px;position:relative;z-index:2;box-shadow:18px 22px 0 #14141355;background-image:repeating-linear-gradient(0deg,#0000 0 4px,#1414130a 4px 5px)}
.r:before,.r:after{content:'';position:absolute;left:0;right:0;height:16px;background:linear-gradient(135deg,#FAF9F5 8px,#0000 0) 0 0/16px 16px,linear-gradient(-135deg,#FAF9F5 8px,#0000 0) 0 0/16px 16px}
.r:before{top:-15px;transform:scaleY(-1)}.r:after{bottom:-15px}
.top{display:flex;align-items:center;justify-content:center;gap:26px}.ti{display:flex;flex-direction:column;gap:10px}.or{color:#D97757}
.c{text-align:center}.sm{font-size:27px;letter-spacing:1px;color:#141413cc}
hr{border:0;border-top:3px dashed #141413;margin:12px 0}
.row{display:flex;align-items:baseline;gap:8px}.row i{flex:1;border-bottom:3px dotted #14141366;transform:translateY(-6px)}
.bar{display:flex;gap:12px;align-items:center;font-size:29px;line-height:1.08}.bar span:first-child{width:118px;overflow:hidden;white-space:nowrap}.bar em{display:block;height:17px;background:#141413}.bar:first-of-type em{background:#D97757}
.two{display:flex;gap:30px;align-items:flex-start}.two>div:first-child{flex:1}
.hm i{background:#141413;opacity:.1}.hm .l1{opacity:.3}.hm .l2{opacity:.55}.hm .l3{opacity:.8}.hm .l4{opacity:1;background:#D97757}
.tot{display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px}
.bc{height:54px;width:420px;margin:10px auto 2px;background:repeating-linear-gradient(90deg,#141413 0 4px,#0000 4px 7px,#141413 7px 9px,#0000 9px 14px,#141413 14px 20px,#0000 20px 23px,#141413 23px 25px,#0000 25px 27px)}
.st{position:absolute;right:-74px;bottom:118px;border:5px solid #D97757;color:#D97757;padding:12px 12px 10px;transform:rotate(-11deg);text-align:center;background:#FAF9F5;box-shadow:5px 6px 0 #14141355;z-index:3;display:flex;flex-direction:column;gap:6px;align-items:center}`)+
`<div class="card"><div class="r" id="r"><div class="top">${crab(9)}<div class="ti">${P('CLAUDE CODE',5)}<span><span class="or">${P('WRAPPED',5)}</span> ${P(yy(W),5)}</span></div></div>
<div class="c sm" style="margin-top:12px">${rangeLabel(W)} · OPEN 24/7 · CASHIER: ${esc((W.tools[0]?.name||'BASH').toUpperCase())}</div><hr>
${items.map(r=>`<div class="row"><span>${r[0]}</span><i></i><span>${r[1]}</span></div>`).join('')}<hr>
<div class="sm">TOP TOOLS</div>${tools.map(t=>`<div class="bar"><span>${esc(t.name.toUpperCase())}</span><em style="width:${Math.max(6,t.n/tmax*400)}px"></em><span>${n(t.n)}</span></div>`).join('')}<div class="sm" style="margin-top:8px">THE GRIND, DAILY</div><div style="margin:8px 0 2px;display:flex;justify-content:center">${h.html||''}</div><hr>
<div class="row"><span>TOKENS OUT</span><i></i><span>${compact(W.tokensOut)}</span></div><div class="row"><span>ACTIVE HOURS</span><i></i><span>${n(W.activeHours)}</span></div>
${W.hideCost?`<div class="tot"><span>TOTAL TOKENS</span>${P(compact(W.tokensAll),5)}</div>`:`<div class="tot"><span>TOTAL (AT API PRICES)</span>${P(usd(W.cost),5)}</div>`}
<div class="row sm"><span>TIP: ${W.prompt.please} PLEASES, ${W.prompt.thanks} THANKS</span><i></i><span>${Math.round(W.nightShare*100)}% AFTER 11PM</span></div><hr>
<div class="c sm">CUSTOMER TYPE</div><div class="c" style="margin:6px 0">${P(W.archetype.name,W.archetype.name.length>14?4:5)}</div><div class="c sm">${esc(W.archetype.tag.toUpperCase())}</div>
<div class="bc"></div><div class="c sm" style="font-size:23px">${credit(W)} · ran locally · unofficial fan project</div>
<div class="st">${P('CERTIFIED',3)}${P('CRACKED',3)}</div></div></div>
<script>(function(){var r=document.getElementById('r');r.style.transform='rotate(-2deg) scale('+Math.min(1,1230/r.offsetHeight)+')'})()</script></body></html>`;
}

export function terminal(W){
  const h=heatHTML(W,520,15);const t0=W.tools[0]?.name||'Bash';const a=W.archetype.name.split(' ');
  return head('Terminal',`
.card{background:#D97757;padding:44px}.card:before{${DOTS}}
.w{position:relative;height:100%;background:#1F1E1D;border:4px solid #141413;border-radius:18px;box-shadow:14px 16px 0 #14141366;overflow:hidden;color:#EDEBE3;font-size:35px;line-height:1.14;display:flex;flex-direction:column}
.w:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,#0000 0 3px,#00000022 3px 4px);pointer-events:none}
.tb{height:54px;background:#2B2A27;border-bottom:3px solid #141413;display:flex;align-items:center;gap:10px;padding:0 20px;font-size:27px;color:#9a978c}.tb u{width:16px;height:16px;border-radius:50%;background:#D97757;display:block}.tb u+u{background:#E8C36A}.tb u+u+u{background:#8FB573}.tb span{flex:1;text-align:center;margin-right:68px}
.bd{padding:22px 30px 0;flex:1;display:flex;flex-direction:column}
.wel{border:3px solid #D97757;border-radius:12px;padding:18px 22px;display:flex;gap:26px;align-items:center}.or,.wel b,em{color:#D97757;font-weight:400;font-style:normal}.dim{color:#9a978c}
.in{border:3px solid #55534c;border-radius:12px;padding:8px 18px;margin:14px 0 12px}
.t{margin-top:7px;color:#fff}.t .d{color:#8FB573}.o{color:#b9b6ab;padding-left:28px}
.hero{display:flex;gap:18px;margin:16px 0 4px}.hero div{flex:1;border:3px solid #55534c;border-radius:12px;padding:18px 8px 10px;text-align:center;color:#D97757}.hero span{display:block;font-size:27px;color:#b9b6ab;margin-top:6px}
.act{display:flex;gap:22px;align-items:center;margin-top:12px}.hm i{background:#EDEBE3;opacity:.09}.hm .l1{background:#D97757;opacity:.35}.hm .l2{background:#D97757;opacity:.6}.hm .l3{background:#D97757;opacity:.85}.hm .l4{background:#FFD9B8;opacity:1}
.sp{color:#D97757;margin-top:12px}.ver{margin-top:auto;border-top:3px dashed #55534c;padding:14px 0 10px;display:flex;align-items:center;gap:22px}.ver .nm{display:flex;gap:18px;flex-wrap:wrap;margin:6px 0;color:#FAF9F5}
.sl{background:#2B2A27;border-top:3px solid #141413;padding:8px 30px;font-size:26px;color:#9a978c;display:flex;justify-content:space-between}`)+
`<div class="card"><div class="w"><div class="tb"><u></u><u></u><u></u><span>claude — wrapped — 80×24</span></div><div class="bd">
<div class="wel">${crab(8)}<div><b>✻ Welcome to Claude Code Wrapped!</b><br><span class="dim">${rangeLabel(W).toLowerCase().replace('—','→')}</span><br><span class="dim">cwd: /no/grass/touched</span></div></div>
<div class="in"><span class="dim">&gt;</span> /wrapped</div>
<div class="t"><span class="d">●</span> Read<span class="dim">(.claude/projects)</span></div><div class="o">⎿ <em>${n(W.sessions)}</em> sessions · <em>${n(W.prompts)}</em> prompts · <em>${W.activeDays}</em> days locked in</div>
<div class="t"><span class="d">●</span> Agent<span class="dim">(delegate everything)</span></div><div class="o">⎿ <em>${n(W.subagents)}</em> subagents deployed. ${W.subagents>=50?'you are middle management now.':'still doing it yourself. respect.'}</div>
<div class="t"><span class="d">●</span> Update<span class="dim">(${n(W.filesEdited)} files)</span></div><div class="o">⎿ <em>+${n(W.linesAdded)}</em> lines shipped · <em>${n(W.prs||W.commits)}</em> ${W.prs?'PRs':'commits'} · LGTM</div>
<div class="t"><span class="d">●</span> ${esc(t0)}<span class="dim">(×${n(W.tools[0]?.n||0)})</span></div><div class="o">⎿ it was mostly ${esc(t0)}. it's always mostly ${esc(t0)}.</div>
<div class="hero"><div>${P(compact(W.tokensOut),6)}<span>tokens out</span></div>${W.hideCost?`<div>${P(n(W.activeHours),6)}<span>active hours</span></div>`:`<div>${P(usd(W.cost),usd(W.cost).length>7?5:6)}<span>if you paid API prices</span></div>`}<div>${P(W.streak.len+'D',6)}<span>streak, no days off</span></div></div>
<div class="act">${h.html||''}<div class="o" style="padding:0">⎿ <em>${Math.round(W.nightShare*100)}%</em> of it after 11pm.<br>&nbsp;&nbsp;said please <em>${W.prompt.please}×</em>.<br>&nbsp;&nbsp;aura: immaculate.</div></div>
<div class="sp">✻ Tokenmaxxing… <span class="dim">(${n(W.activeHours)}h active · esc to interrupt)</span></div><div class="o">⎿ you interrupted <em>${n(W.prompt.interrupts)}</em> times. skill issue.</div>
<div class="ver">${crab(6)}<div><span class="dim">archetype:</span><div class="nm">${P(a[0],5)}<span class="or">${P(a.slice(1).join(' '),5)}</span></div><span class="dim">${esc(W.archetype.tag.toLowerCase())}</span></div></div></div>
<div class="sl"><span><span class="or">⏵⏵ founder mode on</span> (shift+tab to cycle)</span><span>${credit(W)} · unofficial</span></div></div></div></body></html>`;
}

export function player(W){
  const h=heatHTML(W,300,12);const tools=W.tools.slice(0,5);const a=W.archetype.name.split(' ');const big=Math.max(...a.map(x=>x.length))>8?4:5;
  const seg=k=>`<span class="sg">${Array.from({length:10},(_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')}</span>`;
  return head('Player card',`
.card{background:#1F1E1D;padding:40px 44px;color:#141413;font-size:30px;line-height:1.1}
.card:before{content:'';position:absolute;inset:0;background:linear-gradient(#ffffff0a 2px,#0000 2px) 0 0/100% 30px,linear-gradient(90deg,#ffffff0a 2px,#0000 2px) 0 0/30px 100%}
.card>*{position:relative}.or{color:#D97757}.dk{color:#C2562F}
.hd{display:flex;justify-content:space-between;align-items:center;color:#FAF9F5;margin-bottom:22px}
.p{background:#F0EEE6;border:6px solid #141413;box-shadow:10px 10px 0 #D97757;padding:20px 22px}
.lb{background:#141413;color:#F0EEE6;display:inline-block;padding:9px 12px 5px;margin:-20px 0 14px -22px}
.topp{display:flex;gap:26px;align-items:stretch}
.por{width:330px;min-height:236px;background:#D97757;border:6px solid #141413;display:flex;align-items:center;justify-content:center;position:relative;background-image:radial-gradient(#141413 1.6px,#0000 1.7px);background-size:12px 12px;flex:none}
.por .lv{position:absolute;left:-6px;bottom:-6px;background:#141413;color:#FAF9F5;padding:10px 11px 6px}
.nm{display:flex;flex-direction:column;gap:8px;margin:12px 0 10px}
.xp{height:26px;border:5px solid #141413;margin-top:10px;background:#fff}.xp i{display:block;height:100%;width:87%;background:repeating-linear-gradient(90deg,#D97757 0 14px,#C2562F 14px 16px)}
.mid{display:grid;grid-template-columns:1.25fr 1fr;gap:28px;margin-top:26px}
.srow{display:grid;grid-template-columns:190px 1fr;align-items:center}.srow small{grid-column:2;font-size:24px;line-height:.95;color:#141413aa;margin-top:-3px}
.sg{display:flex;gap:4px}.sg i{flex:1;height:20px;border:3px solid #141413;background:#fff}.sg .on{background:#D97757}
.inv{display:flex;justify-content:space-between;border-bottom:3px dotted #14141355;padding:4px 0 3px;font-size:31px}.inv b{font-weight:400;color:#C2562F}
.ach{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px}.a{display:flex;gap:12px;align-items:center;border:4px solid #141413;background:#fff;padding:9px 12px}.a u{width:38px;height:38px;background:#D97757;border:4px solid #141413;flex:none;display:flex;align-items:center;justify-content:center;text-decoration:none}.a span{font-size:26px;color:#141413aa;display:block;margin-top:3px}
.ft{display:flex;justify-content:space-between;align-items:flex-end;color:#FAF9F5;margin-top:22px}.ft small{font-size:27px;color:#b9b6ab;display:block;margin-top:8px}.hm i{background:#FAF9F5;opacity:.1}.hm .l1{background:#D97757;opacity:.4}.hm .l2{background:#D97757;opacity:.65}.hm .l3{background:#D97757;opacity:.9}.hm .l4{background:#FFD9B8;opacity:1}`)+
`<div class="card"><div class="hd"><span>${P('CLAUDE CODE',3)} <span class="or">${P('WRAPPED',3)}</span></span><span>${P('PLAYER CARD '+String(W.range.last||'').slice(0,4),3)}</span></div>
<div class="p topp"><div class="por">${crab(17,'#FAF9F5')}<span class="lv">${P('LVL '+W.streak.len,3)}</span></div><div style="flex:1"><div class="dk">${P('CLASS: '+W.archetype.cls,W.archetype.cls.length>18?2:3)}</div><div class="nm">${P(a[0],big)}<span class="dk">${P(a.slice(1).join(' '),big)}</span></div><div style="font-size:31px">${esc(W.archetype.tag)}<br>${n(W.sessions)} sessions · ${W.activeDays} days locked in.</div><div class="xp"><i></i></div><div style="display:flex;justify-content:space-between;font-size:26px"><span>XP</span><span>${compact(W.tokensOut)} tokens out</span></div></div></div>
<div class="mid"><div class="p"><div class="lb">${P('STATS',3)}</div>${W.bars.map(x=>`<div class="srow"><span>${P(x[0],3)}</span>${seg(x[1])}<small>${esc(x[2])}</small></div>`).join('')}</div>
<div class="p"><div class="lb">${P('INVENTORY',3)}</div>${tools.map(t=>`<div class="inv"><span>${esc(t.name)}</span><b>×${n(t.n)}</b></div>`).join('')}<div class="inv" style="border:0"><span>Active</span><b>${n(W.activeHours)} hrs</b></div></div></div>
<div class="p" style="margin-top:26px"><div class="lb">${P('ACHIEVEMENTS UNLOCKED',3)}</div><div class="ach">${W.achievements.map(x=>`<div class="a"><u>${P('*',3)}</u><div>${P(x.t,x.t.length>19?2:3)}<span>${esc(x.d)}</span></div></div>`).join('')}</div></div>
<div class="ft"><div><span class="or">${P(W.hideCost?compact(W.tokensAll):usd(W.cost),6)}</span><small>${W.hideCost?'tokens moved, cache included':'damage dealt, at API prices'}</small></div><div style="text-align:right">${h.html||''}<small>${credit(W)} · unofficial</small></div></div></div></body></html>`;
}
