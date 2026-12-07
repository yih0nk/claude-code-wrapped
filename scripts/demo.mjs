// builds a made-up Claude Code history and renders the page and cards from it, for README screenshots
import fs from 'node:fs'; import path from 'node:path';
import {user,asst,tool,result,write,tmp} from '../test/fixtures.mjs';
import {scan} from '../src/scan.mjs'; import {finalize} from '../src/stats.mjs';
import {renderPage} from '../src/render.mjs'; import {receipt,terminal,player} from '../src/cards.mjs';

let seed=42;const rnd=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;
const pick=a=>a[Math.floor(rnd()*a.length)];const int=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const PROJ=['moonbase','pixel-farm','tiny-db','noodle-api','sideproject-9'];
const EXT=['ts','ts','tsx','py','py','rs','go','css','md','sql'];
const HOURS=[9,10,11,13,14,15,16,17,19,20,21,21,22,22,23,23,0,1];
const MODELS=['claude-fable-5-2','claude-fable-5-2','claude-opus-5-5','claude-opus-5-5','claude-sonnet-5-5','claude-haiku-5-5'];
const ASK=['fix the failing test','why is this slow?','add a retry here please','refactor this module','write tests for the parser','ship it','thanks, now do the next one','can you explain this error?','make the button bigger','rename this everywhere','add a dark mode toggle','the build is red again','split this file in two','bump the deps','cache this call','add logging around the retry'];
const CMD=['npm test','git status','git commit -m wip','cargo build','pytest -q','docker compose up -d','git diff','npm run lint','ls src','go test ./...'];
const body=n=>Array.from({length:n},(_,i)=>'line '+i).join('\n');

export function demoDir(){
  const root=tmp();let sid=0,pr=0;
  for(let day=0;day<338;day++){
    const inStreak=day>=180&&day<262;if(!inStreak&&rnd()<0.34)continue;
    for(let s=int(1,inStreak?4:3);s>0;s--){
      const proj=pick(PROJ),cwd='/home/dev/'+proj,model=pick(MODELS),L=[];let t=+new Date(2026,0,1+day,pick(HOURS),int(0,50));
      const stamp=()=>new Date(t+=int(20,160)*1e3).toISOString();const name='s'+(++sid);const x={cwd,model};
      const usage=()=>({input_tokens:int(200,3e3),output_tokens:int(800,6e3),cache_read_input_tokens:int(4e4,4e5),cache_creation_input_tokens:int(2e3,2e4)});
      const say=blocks=>{L.push(asst(blocks,stamp(),{...x,usage:usage()}),result(stamp(),rnd()<0.04))};
      for(let turn=int(4,16);turn>0;turn--){
        L.push(user(pick(ASK),stamp(),x));
        for(let k=int(1,5);k>0;k--){const r=rnd(),f=`${cwd}/src/f${int(1,60)}.${pick(EXT)}`;
          if(r<0.45)say([tool('Bash',{command:pick(CMD)})]);
          else if(r<0.62)say([tool('Read',{file_path:f})]);
          else if(r<0.78)say([tool('Edit',{file_path:f,old_string:body(int(1,8)),new_string:body(int(4,40))})]);
          else if(r<0.84)say([tool('Write',{file_path:f,content:body(int(30,160))})]);
          else if(r<0.90)say([tool('Grep',{pattern:'todo'})]);
          else if(r<0.94)say([tool('WebSearch',{query:'docs'})]);
          else if(r<0.97)say([tool('mcp__'+pick(['tracker','browser','database'])+'__run',{})]);
          else{say([tool('Agent',{subagent_type:'Explore',prompt:'look around'})]);
            write(root,'-home-dev-'+proj,`${name}/subagents/agent-${k}.jsonl`,[asst([{type:'text',text:'done'}],stamp(),{model:'claude-haiku-5-5',usage:usage()})])}}
        if(rnd()<0.05)L.push(JSON.stringify({type:'user',uuid:'i'+t,timestamp:stamp(),message:{role:'user',content:'[Request interrupted by user]'}}));
        if(rnd()<0.02)L.push(JSON.stringify({type:'pr-link',sessionId:'s',prUrl:'https://example.test/pr/'+(++pr),timestamp:stamp()}))}
      write(root,'-home-dev-'+proj,name+'.jsonl',L)}}
  return root}

if(import.meta.url===`file://${process.argv[1]}`){
  const out=process.argv[2]||'demo-out';fs.mkdirSync(out,{recursive:true});
  const S=await scan({dirs:[demoDir()],from:new Date(2026,0,1),to:new Date(2027,0,1)});
  const W=finalize(S,{year:2026,handle:'@demo'});
  fs.writeFileSync(path.join(out,'page.html'),renderPage(W));
  for(const [k,f] of [['receipt',receipt],['terminal',terminal],['player',player]])fs.writeFileSync(path.join(out,k+'.html'),f(W));
  console.log(out,W.archetype.name,W.sessions,W.prompts,W.streak.len)}
