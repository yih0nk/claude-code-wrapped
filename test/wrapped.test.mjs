import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
import {scan,claudeDirs} from '../src/scan.mjs'; import {finalize,ARCHETYPES,prettyModel} from '../src/stats.mjs'; import {renderPage} from '../src/render.mjs'; import {pixelText} from '../src/pixel.mjs';
import * as F from './fixtures.mjs';
const BIN=fileURLToPath(new URL('../bin/ccwrapped.mjs',import.meta.url));
const cli=(args,env={})=>execFileSync(process.execPath,[BIN,...args],{encoding:'utf8',env:{...process.env,NO_COLOR:'1',...env}});
const Y={from:new Date(2026,0,1),to:new Date(2027,0,1)};
const wrap=async(dir,o={})=>finalize(await scan({dirs:[dir],...Y,...o}),{year:2026,...o});

test('empty history exits cleanly',()=>{const d=F.empty();assert.match(cli(['--dir',d,'--no-open']),/Nothing to wrap/)});
test('missing folder exits cleanly',()=>{assert.match(cli(['--dir','/definitely/not/here']),/No Claude Code history/)});

test('one session: counts, dedupe, cost',async()=>{const W=await wrap(F.oneSession());
  assert.equal(W.sessions,1);assert.equal(W.prompts,2);assert.equal(W.activeDays,1);assert.equal(W.streak.len,1);
  assert.equal(W.prompt.interrupts,1);assert.equal(W.prompt.please,1);assert.equal(W.prompt.thanks,1);
  assert.equal(W.tools.find(t=>t.name==='Bash').n,1);assert.equal(W.commits,1);assert.equal(W.prs,1);assert.equal(W.filesEdited,1);
  assert.equal(W.linesAdded,3);assert.equal(W.linesRemoved,1);assert.equal(W.toolErrors,1);assert.equal(W.subagents,1);
  // m1 appears on two lines but is one API response: 3 responses total, 1000 output tokens each
  assert.equal(W.tokensOut,3000);
  const sonnet=2*(100*3+1000*3.75+10000*.3+1000*15)/1e6,haiku=(100*1+1000*1.25+10000*.1+1000*5)/1e6;
  assert.ok(Math.abs(W.cost-(sonnet+haiku))<1e-9);assert.equal(W.languages[0].name,'Python')});

test('old format, windows paths, junk lines',async()=>{const W=await wrap(F.oldFormat(),{names:true});
  assert.equal(W.prompts,1);assert.equal(W.prompt.caps,1);assert.equal(W.nightShare>0||W.hours.reduce((a,b)=>a+b)===1,true);
  assert.deepEqual(W.slashCommands,[{name:'compact',n:1}]);assert.equal(W.customCommands,1);
  assert.equal(W.focus.names[0].name,'winproj');assert.equal(W.models[0].name,'Sonnet 3.5');assert.equal(W.subagents,1);
  assert.equal(W.tools.some(t=>/secret/.test(t.name)),false)});

test('history.jsonl fills in months before the oldest transcript',async()=>{const W=await wrap(F.withHistory());
  assert.equal(W.prompts,3);assert.equal(W.range.historyPrompts,1);assert.equal(W.range.first,'2026-01-05');assert.deepEqual(W.slashCommands,[{name:'model',n:1}])});

test('year filter',async()=>{const d=F.oneSession();const S=await scan({dirs:[d],from:new Date(2025,0,1),to:new Date(2026,0,1)});assert.equal(S.prompts,0);assert.equal(S.sessions,0)});

test('privacy: no project names or prompt words unless asked',async()=>{const d=F.withHistory();
  const W=await wrap(d);const page=renderPage(W),json=JSON.stringify(W);
  for(const s of [page,json]){assert.equal(/SECRET_PROJECT_X|SECRET-PROJECT-X/.test(s),false);assert.equal(/zebracorn/i.test(s),false);assert.equal(/main\.py/.test(s),false)}
  const W2=await wrap(d,{names:true,phrases:true});const page2=renderPage(W2);assert.match(page2,/SECRET_PROJECT_X/);assert.match(page2,/zebracorn/)});

test('page is self-contained',async()=>{const page=renderPage(await wrap(F.oneSession()));
  assert.equal(/<link|<script[^>]+src=|@import|url\(\s*['"]?https?:/i.test(page),false);
  const urls=[...page.matchAll(/https?:\/\/[^\s"'\\<)]+/g)].map(m=>m[0]).filter(u=>!u.startsWith('http://www.w3.org/'));
  assert.deepEqual([...new Set(urls)],['https://x.com/intent/post?text=']);assert.match(page,/font\/woff2;base64/)});

test('every archetype and option renders',async()=>{const d=F.oneSession();
  for(const k of Object.keys(ARCHETYPES)){const W=await wrap(d,{archetype:k,hideCost:k==='bash',handle:'@someone'});assert.equal(W.archetype.key,k);const p=renderPage(W);assert.ok(p.length>1e5);assert.match(p,/@someone/);if(k==='bash')assert.equal(/API prices/.test(p),false)}});

test('tiny history gets the casual archetype',async()=>{assert.equal((await wrap(F.oneSession())).archetype.key,'tourist')});

test('large history stays fast and picks sane values',async()=>{const d=F.huge();const t=Date.now();const W=await wrap(d);const ms=Date.now()-t;
  assert.equal(W.sessions,300);assert.equal(W.prompts,36000);assert.ok(W.streak.len>=300);assert.ok(ms<20000,'took '+ms+'ms');assert.equal(W.focus.projects,7);
  assert.ok(renderPage(W).length>1e5);assert.equal(W.cmds[0].name,'npm')});

test('config folder discovery',()=>{const d=F.empty();assert.deepEqual(claudeDirs(d),[path.resolve(d)]);assert.deepEqual(claudeDirs('/nope/nope'),[]);
  const out=cli(['--summary'],{CLAUDE_CONFIG_DIR:F.oneSession()});assert.match(out,/prompts\s+2/)});

test('cli: json, summary, out file',()=>{const d=F.oneSession();const j=JSON.parse(cli(['--dir',d,'--json','--year','2026']));assert.equal(j.prompts,2);
  const out=path.join(F.tmp(),'w.html');const s=cli(['--dir',d,'--year','2026','--no-open','--out',out]);assert.match(s,/archetype/);assert.ok(fs.statSync(out).size>1e5);
  assert.match(cli(['--help']),/--hide-cost/)});

test('model names and pixel font',()=>{assert.equal(prettyModel('claude-opus-4-5-20251101'),'Opus 4.5');assert.equal(prettyModel('claude-3-5-haiku-20241022'),'Haiku 3.5');assert.equal(prettyModel('claude-fable-5-2'),'Fable 5.2');
  assert.match(pixelText('$1,234 ok?',4),/^<svg/)});
