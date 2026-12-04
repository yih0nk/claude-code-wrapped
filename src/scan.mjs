import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import readline from 'node:readline';

export function claudeDirs(override){
  const env=override||process.env.CLAUDE_CONFIG_DIR;
  const c=env?env.split(',').map(s=>s.trim()).filter(Boolean):[path.join(os.homedir(),'.claude'),path.join(process.env.XDG_CONFIG_HOME||path.join(os.homedir(),'.config'),'claude')];
  return [...new Set(c.map(d=>path.resolve(d)))].filter(d=>{try{return fs.statSync(path.join(d,'projects')).isDirectory()}catch{return false}});
}
function walk(d,out){let ents;try{ents=fs.readdirSync(d,{withFileTypes:true})}catch{return out}
  for(const e of ents){const p=path.join(d,e.name);if(e.isDirectory())walk(p,out);else if(e.name.endsWith('.jsonl'))out.push(p)}return out}
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
export const dayKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const base=p=>String(p).split(/[\\/]/).filter(Boolean).pop()||'?';
const lines=s=>typeof s==='string'&&s.length?s.split('\n').length:0;
const STOP=new Set("the a an and or to of in is it i you that this for on with be as at are can do so we if but not my me have was from by what all your will just up out about there no one them then also into its has had would like get make when which how they their more any some only use using need should want now here does did been than too very could where these those were am im dont it's i'm don't let's lets our us yes ok okay go see new still".split(' '));
const NOISE=/^\s*(<(command-name|command-message|local-command|system-reminder|task-notification|bash-input|bash-stdout|bash-stderr|user-prompt-submit-hook)|Caveat: The messages below|\[Request interrupted)/;
const KNOWN_CMDS=new Set('git npm npx pnpm yarn bun deno node python python3 pip pip3 uv uvx poetry cargo rustc go make cmake docker kubectl terraform gh curl wget ssh scp rsync rg jq pytest jest vitest tsc eslint prettier ruff mypy brew apt swift xcodebuild gradle mvn java dotnet php ruby bundle rails psql sqlite3 redis-cli aws gcloud vercel ffmpeg tar'.split(' '));

function newState(){return {sessions:0,subFiles:0,agentCalls:0,days:{},hours:Array(24).fill(0),dow:Array(7).fill(0),usage:new Map(),tools:{},mcp:new Set(),exts:{},files:new Set(),prompts:0,promptChars:0,longestPrompt:0,words:{},slash:{},skills:new Set(),prs:new Set(),ghPr:0,linesAdded:0,linesRemoved:0,images:0,thinkingMs:0,thinkingBlocks:0,interrupts:0,projects:{},entry:{},versions:new Set(),bytes:0,lines:0,files_n:0,apiErrors:0,please:0,thanks:0,swears:0,questions:0,caps:0,longest:{activeMs:0},totalActiveMs:0,webSearch:0,webFetch:0,cmds:{},commits:0,planModes:0,toolErrors:0,toolCalls:0,compactions:0,yolo:0,modePrompts:0,lateMin:-1,bang:0,first:null,last:null,earliest:null,historyPrompts:0}}

function promptStats(S,text,when,o){
  const clean=text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g,'').replace(/<pasted_content[\s\S]*?<\/pasted_content[^>]*>/g,'').replace(/```[\s\S]*?```/g,'').trim();
  if(!clean)return false;
  S.prompts++;S.promptChars+=clean.length;if(clean.length>S.longestPrompt)S.longestPrompt=clean.length;
  inc(S.days,dayKey(when));S.hours[when.getHours()]++;S.dow[when.getDay()]++;
  if(when.getHours()<6){const m=when.getHours()*60+when.getMinutes();if(m>S.lateMin)S.lateMin=m}
  const low=clean.toLowerCase();
  if(/\b(please|pls|plz)\b/.test(low))S.please++;if(/\b(thanks|thank you|thx|ty)\b/.test(low))S.thanks++;
  if(/\b(fuck|shit|damn|wtf|crap|bullshit)\w*/.test(low))S.swears++;if(clean.includes('?'))S.questions++;
  if(clean.length>12&&clean===clean.toUpperCase()&&/[A-Z]{4}/.test(clean))S.caps++;
  if(o.phrases){const seen=new Set();for(const w of low.slice(0,4000).match(/[a-z][a-z']{2,}/g)||[])if(!STOP.has(w)&&!seen.has(w)){seen.add(w);inc(S.words,w)}}
  return true;
}

export async function scan(o={}){
  const dirs=o.dirs||claudeDirs(o.dir);const S=newState();S.dirs=dirs.length;
  const from=o.from?+o.from:-Infinity,to=o.to?+o.to:Infinity;
  const all=[];for(const d of dirs)walk(path.join(d,'projects'),all);
  S.files_n=all.length;let done=0;
  for(const f of all){
    done++;if(o.onProgress&&done%25===0)o.onProgress(done,all.length);
    const rel=f.split(path.sep);const isSub=rel.includes('subagents')||/^agent-/.test(path.basename(f));
    try{S.bytes+=fs.statSync(f).size}catch{continue}
    const ts=[];let msgs=0,turn=false,proj=null;
    const rl=readline.createInterface({input:fs.createReadStream(f),crlfDelay:Infinity});
    try{for await(const line of rl){
      if(!line)continue;S.lines++;let d;try{d=JSON.parse(line)}catch{continue}
      if(!d||typeof d!=='object')continue;const t=d.type;
      const stamp=d.timestamp?new Date(d.timestamp):null;const ok=stamp&&!isNaN(stamp);
      if(ok&&(!S.earliest||stamp<S.earliest))S.earliest=stamp;
      const inRange=ok&&+stamp>=from&&+stamp<to;
      if(t==='pr-link'){if(d.prUrl&&(!ok||inRange))S.prs.add(d.prUrl);continue}
      if(t==='system'){if(inRange){if(d.subtype==='api_error')S.apiErrors++;if(d.subtype==='compact_boundary')S.compactions++}continue}
      if(t==='summary'){continue}
      if(t!=='user'&&t!=='assistant')continue;if(!inRange)continue;
      turn=true;ts.push(+stamp);if(d.version)S.versions.add(d.version);
      if(!S.first||stamp<S.first)S.first=stamp;if(!S.last||stamp>S.last)S.last=stamp;
      if(d.cwd&&!proj)proj=base(d.cwd);
      const m=d.message||{};
      if(t==='assistant'){
        const c=Array.isArray(m.content)?m.content:[];
        for(const b of c){if(!b)continue;
          if(b.type==='thinking')S.thinkingBlocks++;
          if(b.type!=='tool_use')continue;S.toolCalls++;const n=b.name||'?',i=b.input||{};
          if(n.startsWith('mcp__')){inc(S.tools,'MCP');S.mcp.add(n.split('__')[1])}else inc(S.tools,n);
          if((n==='Edit'||n==='Write'||n==='MultiEdit'||n==='NotebookEdit')&&typeof i.file_path==='string'){
            S.files.add(i.file_path);inc(S.exts,path.extname(i.file_path).toLowerCase()||'(none)');
            if(n==='Write')S.linesAdded+=lines(i.content);
            else if(n==='MultiEdit'&&Array.isArray(i.edits))for(const e of i.edits){S.linesAdded+=lines(e.new_string);S.linesRemoved+=lines(e.old_string)}
            else{S.linesAdded+=lines(i.new_string);S.linesRemoved+=lines(i.old_string)}}
          if(n==='Bash'&&typeof i.command==='string'){
            for(const seg of i.command.split(/&&|\|\||;|\n|\|/).slice(0,8)){const w=seg.trim().replace(/^(\w+=\S+\s+)+/,'').split(/\s+/)[0].split('/').pop();if(w&&w!=='cd'&&KNOWN_CMDS.has(w))inc(S.cmds,w)}
            if(/\bgit\s+commit\b/.test(i.command))S.commits++;if(/\bgh\s+pr\s+create\b/.test(i.command))S.ghPr++}
          if(n==='Agent'||n==='Task')S.agentCalls++;
          if(n==='Skill'&&i.skill)S.skills.add(i.skill);
          if(n==='WebSearch')S.webSearch++;if(n==='WebFetch')S.webFetch++;if(n==='ExitPlanMode'||n==='exit_plan_mode')S.planModes++;
        }
        if(d.thinkingDurationMs)S.thinkingMs+=d.thinkingDurationMs;
        const u=m.usage;if(m.model&&m.model!=='<synthetic>'&&u){const id=m.id||d.uuid||(f+S.lines);const cc=u.cache_creation||{};const cw=u.cache_creation_input_tokens||0;const c1=cc.ephemeral_1h_input_tokens||0;
          const prev=S.usage.get(id);if(!prev||(u.output_tokens||0)>=prev[2])S.usage.set(id,[m.model,u.input_tokens||0,u.output_tokens||0,u.cache_read_input_tokens||0,Math.max(0,cw-c1),c1])}
      }else{
        const c=m.content;let text=null;
        if(Array.isArray(c)){let tr=false;for(const b of c){if(!b)continue;if(b.type==='tool_result'){tr=true;if(b.is_error)S.toolErrors++}if(b.type==='image'&&!d.toolUseResult)S.images++}
          if(!tr&&!d.toolUseResult)text=c.filter(b=>b&&b.type==='text').map(b=>b.text).join('\n')}
        else if(typeof c==='string')text=c;
        if(text==null)continue;
        if(/^\s*\[Request interrupted/.test(text)){S.interrupts++;continue}
        const cm=text.match(/<command-name>\s*\/?([^<\s]+)\s*<\/command-name>/);if(cm){inc(S.slash,cm[1]);continue}
        if(/^\s*<bash-input>/.test(text)){S.bang++;continue}
        const kind=d.origin&&d.origin.kind;
        if(d.isMeta||d.isCompactSummary||d.isSidechain||isSub||(kind&&kind!=='human')||NOISE.test(text))continue;
        if(promptStats(S,text,stamp,o)){msgs++;inc(S.projects,d.cwd?base(d.cwd):proj||'?');inc(S.entry,d.entrypoint||'cli');
          if(d.permissionMode){S.modePrompts++;if(/bypass|dontAsk/i.test(d.permissionMode))S.yolo++}}
      }
    }}catch{}
    if(!turn)continue;
    if(isSub){S.subFiles++;continue}
    S.sessions++;ts.sort((a,b)=>a-b);let act=0;for(let i=1;i<ts.length;i++){const g=ts[i]-ts[i-1];if(g<5*60e3)act+=g}
    S.totalActiveMs+=act;if(act>S.longest.activeMs)S.longest={activeMs:act,day:dayKey(new Date(ts[0])),prompts:msgs};
  }
  // older prompts survive in history.jsonl after transcripts are pruned
  for(const d of dirs){let raw;try{raw=fs.readFileSync(path.join(d,'history.jsonl'),'utf8')}catch{continue}
    const cut=S.earliest?+S.earliest:Infinity;
    for(const line of raw.split('\n')){if(!line)continue;let h;try{h=JSON.parse(line)}catch{continue}
      const tsn=typeof h.timestamp==='number'?h.timestamp:Date.parse(h.timestamp);if(!tsn||tsn>=cut||tsn<from||tsn>=to||typeof h.display!=='string')continue;
      const when=new Date(tsn);const txt=h.display.trim();
      if(txt.startsWith('/')){inc(S.slash,txt.slice(1).split(/\s/)[0]);continue}if(txt.startsWith('!')){S.bang++;continue}
      if(promptStats(S,txt,when,o)){S.historyPrompts++;inc(S.projects,h.project?base(h.project):'?');if(!S.first||when<S.first)S.first=when;if(!S.last||when>S.last)S.last=when}
    }}
  return S;
}
