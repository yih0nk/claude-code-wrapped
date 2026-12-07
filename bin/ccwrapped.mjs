#!/usr/bin/env node
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawn} from 'node:child_process'; import {pathToFileURL} from 'node:url';
import {scan,claudeDirs} from '../src/scan.mjs'; import {finalize} from '../src/stats.mjs'; import {renderPage} from '../src/render.mjs';

const VERSION=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const HELP=`wrapped-cc ${VERSION} — your Claude Code year in review. Runs locally, uploads nothing.

Usage: npx wrapped-cc [options]

  --year <yyyy>      year to wrap (default: this year)
  --all              everything on disk, ignoring the year
  --since <date>     start date, YYYY-MM-DD
  --until <date>     end date, YYYY-MM-DD (exclusive)
  --dir <path>       Claude Code config folder (default: ~/.claude, or $CLAUDE_CONFIG_DIR)
  --out <file>       where to write the page (default: a temp file)
  --no-open          write the page but do not open a browser
  --summary          print the text summary only, no page
  --json             print aggregate stats as JSON, no page
  --names            include project names (off by default)
  --phrases          include your most-used words (off by default)
  --hide-cost        leave the dollar figure off the page and cards
  --handle <@you>    put a handle on the cards
  -h, --help         this text
  -v, --version      version
`;
function args(argv){const o={};for(let i=0;i<argv.length;i++){const a=argv[i];const val=()=>{const v=argv[++i];if(v===undefined)die(`${a} needs a value`);return v};
  if(a==='--year')o.year=+val();else if(a==='--all')o.all=true;else if(a==='--since')o.since=val();else if(a==='--until')o.until=val();else if(a==='--dir')o.dir=val();else if(a==='--out')o.out=val();
  else if(a==='--no-open')o.noOpen=true;else if(a==='--summary')o.summary=true;else if(a==='--json')o.json=true;else if(a==='--names')o.names=true;else if(a==='--phrases')o.phrases=true;else if(a==='--hide-cost')o.hideCost=true;
  else if(a==='--handle')o.handle=val();else if(a==='--archetype')o.archetype=val();else if(a==='-h'||a==='--help'){process.stdout.write(HELP);process.exit(0)}else if(a==='-v'||a==='--version'){console.log(VERSION);process.exit(0)}else die(`unknown option ${a}\n\n${HELP}`)}
  return o}
function die(m){process.stderr.write(m+'\n');process.exit(2)}
const day=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(!m)die(`dates look like 2026-01-31, got ${s}`);return new Date(+m[1],+m[2]-1,+m[3])};
const tty=process.stderr.isTTY,color=process.stdout.isTTY&&!process.env.NO_COLOR;
const c=(n,s)=>color?`\x1b[${n}m${s}\x1b[0m`:s,or=s=>c('38;5;209',s),dim=s=>c('2',s),b=s=>c('1',s);
const N=x=>Math.round(x).toLocaleString('en-US');const K=x=>x>=1e9?(x/1e9).toFixed(1)+'B':x>=1e6?(x/1e6).toFixed(1)+'M':x>=1e4?(x/1e3).toFixed(1)+'K':N(x);

const o=args(process.argv.slice(2));
const dirs=claudeDirs(o.dir);
if(!dirs.length){console.log(`No Claude Code history found${o.dir?' in '+o.dir:' in ~/.claude'}.\nUse Claude Code for a while, or point at your config folder with --dir <path>.`);process.exit(0)}
const now=new Date();let from,to,year=null;
if(o.since||o.until){from=o.since?day(o.since):null;to=o.until?day(o.until):null}
else if(!o.all){year=Number.isInteger(o.year)?o.year:(now.getMonth()===0&&now.getDate()<=14?now.getFullYear()-1:now.getFullYear());from=new Date(year,0,1);to=new Date(year+1,0,1)}
const words=['Tokenmaxxing','Locking in','Touching no grass','Cooking'];let tick=0;
const S=await scan({dirs,from,to,names:o.names,phrases:o.phrases,onProgress:(d,t)=>{if(tty)process.stderr.write(`\r\x1b[K${words[(tick++>>3)%words.length]}… ${d}/${t} transcripts`)}});
if(tty)process.stderr.write('\r\x1b[K');
if(!S.prompts&&!S.sessions){console.log(`Nothing to wrap ${year?'for '+year:'in that range'} yet.${o.all?'':' Try --all to include every year on disk.'}`);process.exit(0)}
const W=finalize(S,{year,names:o.names,phrases:o.phrases,hideCost:o.hideCost,handle:o.handle,archetype:o.archetype});
if(o.json){process.stdout.write(JSON.stringify(W,null,1)+'\n');process.exit(0)}

const L=[['sessions',N(W.sessions)],['prompts',N(W.prompts)],['active days',`${W.activeDays} of ${W.range.spanDays}`],['longest streak',W.streak.len+' days'],['top tool',W.tools[0]?`${W.tools[0].name} ×${N(W.tools[0].n)}`:'none'],['subagents',N(W.subagents)],['files edited',N(W.filesEdited)],['lines written','+'+N(W.linesAdded)],['tokens out',K(W.tokensOut)]];
if(!o.hideCost)L.push(['at API prices','$'+N(W.cost)+(W.costPartial?' (some models unpriced)':'')]);
L.push(['after 11pm',Math.round(W.nightShare*100)+'%'],['esc presses',N(W.prompt.interrupts)]);
console.log(`\n${or('  ▚▘      ▝▞')}\n${or('  ▐▛██████▜▌')}   ${b('Claude Code Wrapped')} ${dim(W.range.first+' → '+W.range.last)}\n${or('  ▝▜██████▛▘')}\n`);
for(const [k,v] of L)console.log('  '+dim(k.padEnd(16))+v);
console.log(`\n  ${dim('archetype')}       ${b(or(W.archetype.name))} ${dim('· '+W.archetype.tag)}\n`);
if(o.summary)process.exit(0);

const out=path.resolve(o.out||path.join(os.tmpdir(),`claude-code-wrapped-${year||'all'}.html`));
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,renderPage(W));
console.log(`  ${dim('your wrapped')}    ${pathToFileURL(out).href}\n  ${dim('everything stayed on this machine. unofficial fan project.')}\n`);
if(!o.noOpen){const [cmd,a]=process.platform==='darwin'?['open',[out]]:process.platform==='win32'?['cmd',['/c','start','""',out]]:['xdg-open',[out]];
  try{const p=spawn(cmd,a,{stdio:'ignore',detached:true});p.on('error',()=>{});p.unref()}catch{}}
