import fs from 'node:fs'; import {pixelText} from './pixel.mjs';
export const n=x=>Math.round(x).toLocaleString('en-US');
export const compact=x=>x>=1e9?(x/1e9).toFixed(1)+'B':x>=1e6?(x/1e6).toFixed(1)+'M':x>=1e4?(x/1e3).toFixed(1)+'K':n(x);
export const usd=x=>'$'+(x>=1e5?compact(x):n(x));
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const P=(t,px,o)=>pixelText(t,px,o);
const MA=['XX.X........X.XX','XXX..........XXX','.XX..........XX.','..XXXXXXXXXXXX..','.XXXXXXXXXXXXXX.','.XXXOOXXXXOOXXX.','.XXXOOXXXXOOXXX.','.XXXXXXXXXXXXXX.','..XXXXXXXXXXXX..','.X.X.X....X.X.X.','X..X.X....X.X..X'];
const MB=['.XXX........XXX.','XXX..........XXX','.XX..........XX.',...MA.slice(3,9),'X..X.X....X.X..X','.X.X.X....X.X.X.'];
const svg=(map,px,body,eye)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${16*px}" height="${11*px}" viewBox="0 0 16 11" shape-rendering="crispEdges">${map.map((r,y)=>[...r].map((c,x)=>c==='.'?'':`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c==='O'?eye:body}"/>`).join('')).join('')}</svg>`;
// the mascot is an original pixel crab, drawn here from a character map
export const crab=(px,body='#D97757',eye='#141413')=>svg(MA,px,body,eye);
export const crab2=(px,cls='')=>`<span class="crabw ${cls}">${svg(MA,px,'#D97757','#141413')}${svg(MB,px,'#D97757','#141413')}</span>`;
export const crabURI=()=>"url('data:image/svg+xml,"+encodeURIComponent(svg(MA,1,'#D97757','#141413'))+"')";
let fontCache;
export function fontCSS(){
  if(fontCache===undefined){try{fontCache=fs.readFileSync(new URL('../assets/fonts/vt323.woff2',import.meta.url)).toString('base64')}catch{fontCache=null}}
  return fontCache?`@font-face{font-family:'VT323';src:url(data:font/woff2;base64,${fontCache}) format('woff2');font-display:block}`:'';
}
export const MONO="'VT323',Menlo,Consolas,'DejaVu Sans Mono','Courier New',monospace";
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export const fmtDay=k=>{if(!k)return '';const [y,m,d]=k.split('-');return MON[+m-1]+' '+d};
export const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// week grid from the first to the last active day, Monday on top
export function heatGrid(W){
  if(!W.range.first)return {cells:[],weeks:0,months:[]};
  const a=new Date(W.range.first+'T12:00'),b=new Date(W.range.last+'T12:00');const s=new Date(a);s.setDate(s.getDate()-((s.getDay()+6)%7));const e=new Date(b);e.setDate(e.getDate()+(6-((e.getDay()+6)%7)));
  const vals=Object.values(W.days).sort((x,y)=>x-y);const q=p=>vals[Math.min(vals.length-1,Math.floor(vals.length*p))]||1;const t=[q(.25),q(.5),q(.8)];
  const cells=[],months=[];let i=0,lastM=-1;
  for(const d=new Date(s);d<=e;d.setDate(d.getDate()+1),i++){const k=key(d),v=W.days[k]||0;const out=d<a||d>b;
    if(i%7===0&&d.getMonth()!==lastM&&!out){months.push([Math.floor(i/7),MON[d.getMonth()]]);lastM=d.getMonth()}
    cells.push({l:out?'x':v===0?0:v<=t[0]?1:v<=t[1]?2:v<=t[2]?3:4,sk:W.streak.len>=3&&k>=W.streak.start&&k<=W.streak.end})}
  return {cells,weeks:Math.ceil(cells.length/7),months};
}
export function heatHTML(W,maxW,maxCell=15,anim=false){
  const g=heatGrid(W);if(!g.weeks)return '';const gap=g.weeks>30?2:3;const c=Math.max(3,Math.min(maxCell,Math.floor((maxW-(g.weeks-1)*gap)/g.weeks)));
  return {html:`<div class="hm" style="--c:${c}px;--g:${gap}px">${g.cells.map((x,i)=>`<i class="l${x.l}${x.sk&&anim?' sk':''}"${anim?` style="--n:${Math.floor(i/7)}"`:''}></i>`).join('')}</div>`,c,gap,weeks:g.weeks,months:g.months};
}
export const rangeLabel=W=>W.range.first?`${fmtDay(W.range.first)} — ${fmtDay(W.range.last)} ${W.range.last.slice(0,4)}`.toUpperCase():'';
export const yy=W=>"'"+String(W.range.last||W.year||'').slice(2,4);
