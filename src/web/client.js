const sc=document.getElementById('sc'),pg=document.getElementById('pg'),say=document.getElementById('say');
let cur=-1,tok=0;const T=[];const later=(f,ms)=>T.push(setTimeout(f,ms));
const cmp=v=>v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e4?(v/1e3).toFixed(1)+'K':Math.round(v).toLocaleString('en-US');
const fmt={int:v=>Math.round(v).toLocaleString('en-US'),plus:v=>'+'+Math.round(v).toLocaleString('en-US'),cmp,usd:v=>'$'+(v>=1e5?cmp(v):Math.round(v).toLocaleString('en-US')),pct:v=>Math.round(v)+'%'};
function put(el,v){const s=fmt[el.dataset.f||'int'](v);if(el.dataset.px)el.innerHTML=pixelText(s,+el.dataset.px,el.dataset.sh?{shadow:'#141413'}:{});else el.textContent=s}
function count(el,my){const to=+el.dataset.c,d=+(el.dataset.d||1200),t0=performance.now();(function step(t){if(my!==tok)return;const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);put(el,p<1?to*e:to);if(p<1)requestAnimationFrame(step)})(t0)}
function type(el,text,sp,my,done){let i=0;el.textContent='';(function s(){if(my!==tok)return;el.textContent=text.slice(0,++i);if(i<text.length)later(s,sp);else done&&done()})()}
function fit(){const k=Math.min(innerWidth/1280,innerHeight/800);document.getElementById('stage').style.transform='scale('+k+')'}addEventListener('resize',fit);fit();
pg.innerHTML=SCENES.map(()=>'<i></i>').join('');
function go(n){if(n<0||n>=SCENES.length)return;cur=n;tok++;const my=tok;T.splice(0).forEach(clearTimeout);const S=SCENES[n];
  [...pg.children].forEach((e,i)=>{e.className=i<n?'done':'';e.style.removeProperty('--dur')});const seg=pg.children[n];void seg.offsetWidth;seg.style.setProperty('--dur',S.dur+'ms');seg.className='cur';
  document.getElementById('cnt').textContent=(n+1)+'/'+SCENES.length;say.textContent='';
  sc.innerHTML='<div class="cmd"><span class="d">●</span> <b id="cmdn"></b><span class="dim" id="cmda"></span><span class="cur"></span></div>'+S.html;
  type(document.getElementById('cmdn'),S.cmd[0],28,my,()=>type(document.getElementById('cmda'),S.cmd[1],16,my));
  sc.querySelectorAll('[data-c]').forEach(el=>{put(el,0);later(()=>count(el,my),(+(el.dataset.i||0))*150+600)});
  sc.querySelectorAll('[data-t]').forEach(el=>{const t=el.dataset.t;el.textContent='';later(()=>type(el,t,+(el.dataset.s||40),my),(+(el.dataset.i||0))*150+600)});
  later(()=>type(say,S.quip,22,my),S.qd||2600);
  if(S.fx)FX[S.fx](my);
  if(n<SCENES.length-1)later(()=>{if(!document.body.classList.contains('paused'))go(n+1)},S.dur);
}
const FX={
 spin(my){const el=document.getElementById('spw'),w=['Tokenmaxxing','Locking in','Touching no grass','Grinding','Cooking','Shipping'];let i=0;(function s(){if(my!==tok)return;el.textContent=w[i++%w.length]+'…';later(s,620)})()},
 arch(my){const el=document.getElementById('arch');let i=0;const t0=Date.now();(function s(){if(my!==tok)return;if(Date.now()-t0>3000){const a=ARCH.final.split(' ');el.innerHTML=pixelText(a[0],ARCH.px,{shadow:'#141413'})+'<span class="or">'+pixelText(a.slice(1).join(' '),ARCH.px,{shadow:'#141413'})+'</span>';el.classList.add('lock');const cf=document.getElementById('cf');cf.innerHTML=Array.from({length:70},(_,k)=>{const a=Math.random()*6.28,r=180+Math.random()*420;return '<i style="--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px;background:'+['#D97757','#FAF9F5','#E8C36A','#8f7bd6'][k%4]+'"></i>'}).join('');document.getElementById('after').style.visibility='visible';return}el.innerHTML=pixelText(ARCH.names[i++%ARCH.names.length],ARCH.px,{shadow:'#141413'});later(s,90+i*4)})()},
 cards(){document.querySelectorAll('.cd').forEach(c=>{c.querySelector('iframe').srcdoc=CARDS[c.dataset.k]})}
};
// card export: the card's own markup is drawn through an SVG foreignObject onto a canvas, all in this page
function cardBlob(k){return new Promise((res,rej)=>{
  const d=document.querySelector('.cd[data-k="'+k+'"] iframe').contentDocument;
  const css=[...d.querySelectorAll('style')].map(s=>s.textContent).join('\n').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const body=new XMLSerializer().serializeToString(d.querySelector('.card'));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml"><style>'+css+'</style>'+body+'</div></foreignObject></svg>';
  const img=new Image();const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);let tries=0;
  img.onload=()=>{const c=document.createElement('canvas');c.width=2160;c.height=2700;const x=c.getContext('2d');x.drawImage(img,0,0,2160,2700);
    if(++tries<2){setTimeout(()=>{img.src=url+'#'+tries},120);return} // second pass lets embedded fonts settle
    c.toBlob(b=>b?res(b):rej(new Error('export failed')),'image/png')};
  img.onerror=()=>rej(new Error('export failed'));img.src=url})}
const toast=m=>{const t=document.getElementById('toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',2600)};
async function save(k){try{const b=await cardBlob(k);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='claude-code-wrapped-'+NAMES[k]+'.png';document.body.appendChild(a);a.click();a.remove();toast('saved '+a.download)}catch(e){toast('could not export here. try Chrome or Firefox.')}}
async function copy(k){try{const b=await cardBlob(k);await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('image copied')}catch(e){save(k)}}
const NAMES={r:'receipt',t:'terminal',p:'player-card'};window.__export=cardBlob;
const zoom=document.getElementById('zoom');let zk='r';
addEventListener('click',e=>{const b=e.target.closest('[data-act]');
  if(b){const a=b.dataset.act;if(a==='replay')go(0);else if(a==='save')save(zk);else if(a==='copy')copy(zk);else if(a==='saveall'){save('r');setTimeout(()=>save('t'),500);setTimeout(()=>save('p'),1000)}else if(a==='post')window.open('https://x.com/intent/post?text='+encodeURIComponent(SHARE),'_blank','noopener');else if(a==='close')zoom.classList.remove('on');return}
  if(zoom.classList.contains('on')){if(!e.target.closest('.zw'))zoom.classList.remove('on');return}
  const c=e.target.closest('.cd');if(c){zk=c.dataset.k;zoom.querySelector('iframe').srcdoc=CARDS[zk];zoom.classList.add('on');return}
  go(cur+1)});
addEventListener('keydown',e=>{if(e.key==='Escape')zoom.classList.remove('on');else if(e.key==='ArrowRight'||e.key===' ')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);else if(e.key==='r')go(0);else if(e.key==='p')document.body.classList.toggle('paused')});
const q=new URLSearchParams(location.search);if(q.has('hold'))document.body.classList.add('paused');
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>go(Math.max(0,Math.min(SCENES.length-1,+(q.get('s')||0)||0))));
