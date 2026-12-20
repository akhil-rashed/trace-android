const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const D={th:140,ct:0,br:0,bl:0,wt:0,sp:6,ds:0,sm:1,inv:0,ed:0,gr:0,ink:'#000000'};
const PR={clean:{th:150,ct:10,bl:.5,sp:8,ds:6,sm:1,inv:0,ed:0},sketch:{th:150,ct:0,bl:1,sp:6,ds:12,sm:1,ed:1,inv:0},bold:{th:185,ct:20,bl:1.5,sp:14,ds:8,sm:1,inv:0,ed:0}};
const DA={sm:1,inv:0,ed:0,gr:0,ink:'#000000'};
const C=[['th','Threshold',20,235,1],['ct','Contrast',-60,60,1],['br','Brightness',-60,60,1],['bl','Blur',0,4,.5],['wt','Line weight',-3,3,1],['sp','Simplify',0,30,1],['ds','Despeckle',0,80,1]];
const T=[['sm','Smooth curves'],['inv','Invert'],['ed','Edge detect'],['gr','Gradient ink']];
const HINT={asis:'Faithful trace — auto threshold, nothing altered.',mix:'Shape the result: tone, detail and style, live.'};
let paper='auto',lastLum=0,P={...D},PA={...DA},mode='asis',img=null,svg='',fname='image',tm,pos=100;
const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
const drop=$('#drop'),file=$('#file'),cmp=$('#cmp');
const S=()=>mode=='asis'?PA:P;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
$('#ctl').innerHTML=C.map(([k,l])=>`<div class="row"><label>${l}<output id="o_${k}"></output></label><input type="range" id="r_${k}"></div>`).join('');
$('#tg').innerHTML=T.map(([k,l])=>`<div class="row sr"><label>${l}</label><button class="sw" id="s_${k}" role="switch" aria-label="${l}"><i></i></button></div>`).join('');
C.forEach(([k,,a,b,s])=>{const r=$('#r_'+k);r.min=a;r.max=b;r.step=s;r.oninput=()=>{P[k]=+r.value;sync();sched()}});
T.forEach(([k])=>$('#s_'+k).onclick=()=>{const s=S();s[k]=s[k]?0:1;sync();sched()});
$('#sws').innerHTML=['#000000','#2b3a67','#12806a','#E86A4A','#ffffff'].map(c=>`<button data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')+'<input type="color" id="ci" value="#000000">';
$$('#sws button').forEach(b=>b.onclick=()=>{S().ink=b.dataset.c;sync();sched()});$('#ci').oninput=e=>{S().ink=e.target.value;sync();sched()};
function sync(){C.forEach(([k,,a,b])=>{$('#r_'+k).value=P[k];$('#r_'+k).style.setProperty('--p',(P[k]-a)/(b-a)*100+'%');$('#o_'+k).textContent=P[k]});T.forEach(([k])=>$('#s_'+k).setAttribute('aria-checked',!!S()[k]));$$('#sws button').forEach(b=>b.classList.toggle('sel',b.dataset.c==S().ink));$('#ci').value=S().ink;$$('#pps button').forEach(b=>b.classList.toggle('sel',b.dataset.p==paper))}
function setMode(m){mode=m;$('#seg').dataset.m=m;$('#mix').classList.toggle('shut',m=='asis');$('#hint').textContent=HINT[m];sync();sched()}
$$('#seg button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$$('.presets .chip').forEach(b=>b.onclick=()=>{P={...P,...PR[b.dataset.p]};sync();setMode('mix')});
$('#rs').onclick=()=>{if(mode=='asis')PA={...DA};else P={...D};sync();sched();toast('Reset')};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}
/* loading */
async function load(f){
  if(!f||!f.type.startsWith('image/'))return toast('That doesn’t look like an image');
  drop.classList.add('busy');
  const url=URL.createObjectURL(f),im=new Image();im.src=url;
  try{await im.decode()}catch(e){drop.classList.remove('busy');return toast('Couldn’t read that image')}
  await wait(700);
  img=im;fname=(f.name||'image').replace(/\.[^.]+$/,'');
  $('#th').src=$('#oimg').src=url;$('#fn').textContent=f.name||'Pasted image';$('#fs').textContent=im.naturalWidth+' × '+im.naturalHeight+' px';
  const r=im.naturalWidth/im.naturalHeight;cmp.style.aspectRatio=r;cmp.style.maxWidth=`calc(68vh*${r})`;
  drop.classList.remove('busy');$('#big').classList.add('shut');$('#small').classList.remove('shut');
  setPos(100);$('#studioW').classList.remove('shut');run();
  await wait(450);$('#studio').scrollIntoView({behavior:'smooth',block:'start'});await wait(500);tween(100,50,1500);
}
function setPos(v){pos=v;cmp.style.setProperty('--p',v+'%')}
function tween(a,b,ms){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/ms);setPos(a+(b-a)*(1-Math.pow(1-k,4)));k<1&&requestAnimationFrame(f)})(t0)}
let dr=0;const mv=e=>{const q=cmp.getBoundingClientRect();setPos(Math.max(0,Math.min(100,(e.clientX-q.left)/q.width*100)))};
cmp.onpointerdown=e=>{dr=1;cmp.setPointerCapture(e.pointerId);mv(e)};cmp.onpointermove=e=>dr&&mv(e);cmp.onpointerup=()=>dr=0;
$('#cb').onclick=e=>{e.stopPropagation();file.click()};$('#rp').onclick=e=>{e.stopPropagation();file.click()};
drop.onclick=()=>$('#big').classList.contains('shut')||file.click();
drop.onkeydown=e=>e.key=='Enter'&&file.click();
file.onchange=()=>{load(file.files[0]);file.value=''};
$('#pb').onclick=async e=>{e.stopPropagation();if(window.TraceNative)return window.TraceNative.pasteImage();try{for(const it of await navigator.clipboard.read()){const ty=it.types.find(t=>t.startsWith('image/'));if(ty)return load(new File([await it.getType(ty)],'Pasted image',{type:ty}))}toast('No image on the clipboard')}catch(_){toast('Press Ctrl / ⌘ + V to paste')}};
addEventListener('paste',e=>{for(const it of e.clipboardData.items)if(it.type.startsWith('image/'))return load(it.getAsFile())});
addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('on')});
addEventListener('dragleave',e=>{if(!e.relatedTarget)drop.classList.remove('on')});
addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('on');load(e.dataTransfer.files[0])});
/* processing */
function sched(){if(!img)return;clearTimeout(tm);$('#bar').classList.add('on');tm=setTimeout(()=>{run();$('#bar').classList.remove('on')},50)}
function run(){
  if(!img)return;const t0=performance.now();
  const w=img.naturalWidth,h=img.naturalHeight,m=Math.max(w,h),s=m<1400?Math.min(3,1400/m):m>2200?2200/m:1;
  const W=Math.max(1,Math.round(w*s)),H=Math.max(1,Math.round(h*s)),n=W*H;
  cv.width=W;cv.height=H;cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.imageSmoothingQuality='high';cx.drawImage(img,0,0,W,H);
  const d=cx.getImageData(0,0,W,H).data;let g=new Float32Array(n);
  for(let i=0,p=0;i<n;i++,p+=4)g[i]=.299*d[p]+.587*d[p+1]+.114*d[p+2];
  const A=mode=='asis'?{...D,sp:3,...PA}:P;
  if(A.bl)g=blur(g,W,H,Math.round(A.bl*s*1.5));
  if(A.ct||A.br){const c=A.ct*2.55,f=259*(c+255)/(255*(259-c)),b=A.br*2.55;for(let i=0;i<n;i++)g[i]=Math.max(0,Math.min(255,f*(g[i]-128)+128+b))}
  if(A.ed){const e=new Float32Array(n);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,gx=g[i-W+1]+2*g[i+1]+g[i+W+1]-g[i-W-1]-2*g[i-1]-g[i+W-1],gy=g[i+W-1]+2*g[i+W]+g[i+W+1]-g[i-W-1]-2*g[i-W]-g[i-W+1];e[i]=255-Math.min(255,Math.hypot(gx,gy)*1.5)}g=e}
  const th=mode=='asis'?Math.max(60,Math.min(215,otsu(g))):A.th;let bin=new Uint8Array(n);
  for(let i=0;i<n;i++)bin[i]=(g[i]<th)!=!!A.inv?1:0;
  if(A.wt)bin=morph(bin,W,H,Math.max(1,Math.round(Math.abs(A.wt)*s)),A.wt>0);
  const loops=trace(bin,W,H),eps=A.sp/10*s,min=A.ds*s*s,k=1/s,f=v=>+(v*k).toFixed(2);let path='',cnt=0;
  for(let pts of loops){
    if(min&&Math.abs(area(pts))<min)continue;
    pts=rdp(pts,eps);if(pts.length<3)continue;cnt++;
    if(A.sm&&pts.length>3){const q=pts.length,md=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],m0=md(pts[q-1],pts[0]);path+=`M${f(m0[0])} ${f(m0[1])}`;for(let i=0;i<q;i++){const p=pts[i],e=md(p,pts[(i+1)%q]);path+=`Q${f(p[0])} ${f(p[1])} ${f(e[0])} ${f(e[1])}`}path+='Z'}
    else path+='M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';
  }
  const ink=A.ink,lum=parseInt(ink.slice(1,3),16)*.3+parseInt(ink.slice(3,5),16)*.59+parseInt(ink.slice(5,7),16)*.11;
  svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${A.gr?GD:''}<path fill="${A.gr?'url(#tg)':ink}" fill-rule="evenodd" d="${path}"/></svg>`;
  $('#sv').innerHTML=svg;lastLum=A.gr?0:lum;paintPaper();
  $('#stats').innerHTML=[`${w}×${h}`,`${cnt} shapes`,(svg.length/1024).toFixed(1)+' KB',Math.round(performance.now()-t0)+' ms'].map(t=>`<span>${t}</span>`).join('');
}
const GD='<defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#9FD8CB"/><stop offset="1" stop-color="#E86A4A"/></linearGradient></defs>';
const CHK='conic-gradient(#d9dedc 25%,#fff 0 50%,#d9dedc 0 75%,#fff 0) 0 0/16px 16px';
const PAP=[['auto','linear-gradient(135deg,#fff 50%,#101414 50%)'],['white','#fff'],['dark','#101414'],['clear',CHK]];
$('#pps').innerHTML=PAP.map(([k,b])=>`<button data-p="${k}" style="background:${b}" aria-label="${k} paper"></button>`).join('');
$$('#pps button').forEach(b=>b.onclick=()=>{paper=b.dataset.p;sync();paintPaper()});
function bgc(){return paper=='white'?'#fff':paper=='dark'?'#101414':paper=='clear'?null:lastLum>170?'#101414':'#fff'}
function paintPaper(){$('#sv').style.background=bgc()||CHK}
function morph(b,W,H,it,dil){for(let k=0;k<it;k++){const o=new Uint8Array(b.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let v=b[i];const nb=(x>0&&b[i-1])||(x<W-1&&b[i+1])||(y>0&&b[i-W])||(y<H-1&&b[i+W]);if(dil){if(!v)v=nb?1:0}else if(v){const e=(x>0&&!b[i-1])||(x<W-1&&!b[i+1])||(y>0&&!b[i-W])||(y<H-1&&!b[i+W]);v=e?0:1}o[i]=v}b=o}return b}
function blur(g,W,H,r){if(r<1)return g;const t=new Float32Array(g.length),o=new Float32Array(g.length),q=2*r+1;
  const pass=(a,b,len,cnt,st,ls)=>{for(let k=0;k<cnt;k++){const B=k*ls;let sum=0;for(let i=-r;i<=r;i++)sum+=a[B+Math.min(len-1,Math.max(0,i))*st];for(let i=0;i<len;i++){b[B+i*st]=sum/q;sum+=a[B+Math.min(len-1,i+r+1)*st]-a[B+Math.max(0,i-r)*st]}}};
  pass(g,t,W,H,1,W);pass(t,o,H,W,W,1);return o}
function otsu(g){const h=new Float64Array(256);for(let i=0;i<g.length;i++)h[Math.max(0,Math.min(255,g[i]|0))]++;const N=g.length;let sm=0;for(let i=0;i<256;i++)sm+=i*h[i];let wb=0,sb=0,mx=0,t=128;for(let i=0;i<256;i++){wb+=h[i];if(!wb)continue;const wf=N-wb;if(!wf)break;sb+=i*h[i];const mb=sb/wb,mf=(sm-sb)/wf,v=wb*wf*(mb-mf)**2;if(v>mx){mx=v;t=i}}return t}
function area(p){let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j][0]+p[i][0])*(p[j][1]-p[i][1]);return a/2}
function trace(bin,W,H){const V=W+1,nx=new Map(),add=(a,b)=>{const l=nx.get(a);l?l.push(b):nx.set(a,[b])};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!bin[y*W+x])continue;const a=y*V+x,b=a+1,c=a+V+1,e=a+V;
    if(!y||!bin[(y-1)*W+x])add(a,b);if(x==W-1||!bin[y*W+x+1])add(b,c);if(y==H-1||!bin[(y+1)*W+x])add(c,e);if(!x||!bin[y*W+x-1])add(e,a)}
  const out=[];for(const [st,l] of nx)while(l.length){const pts=[];let cur=st,pd=-1,gd=0;
    while(gd++<6e6){const q=nx.get(cur);if(!q||!q.length)break;const nn=q.pop(),dx=nn%V-cur%V,dy=((nn/V)|0)-((cur/V)|0),dir=dx*2+dy;if(dir!==pd)pts.push([cur%V,(cur/V)|0]);pd=dir;cur=nn;if(cur===st)break}
    if(pts.length>=4)out.push(pts)}return out}
function rdp(p,e){if(e<=.01)return p;let far=0,fd=-1;for(let i=1;i<p.length;i++){const d=(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2;if(d>fd){fd=d;far=i}}
  return rdo(p.slice(0,far+1),e).slice(0,-1).concat(rdo(p.slice(far).concat([p[0]]),e).slice(0,-1))}
function rdo(p,e){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
  while(st.length){const [s,t]=st.pop(),[x1,y1]=p[s],[x2,y2]=p[t],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;let md=0,mi=-1;
    for(let i=s+1;i<t;i++){const v=Math.abs(dy*p[i][0]-dx*p[i][1]+x2*y1-y2*x1)/L;if(v>md){md=v;mi=i}}
    if(md>e&&mi>0){keep[mi]=1;st.push([s,mi],[mi,t])}}return p.filter((_,i)=>keep[i])}
/* export */
$('#dl').onclick=()=>save(new Blob([svg],{type:'image/svg+xml'}),fname+'.svg');
$('#cp').onclick=async()=>{const b=$('#cp'),o=b.innerHTML;try{await navigator.clipboard.writeText(svg);b.innerHTML='<svg class="i"><use href="#i-ck"/></svg>Copied'}catch(e){b.textContent='Copy failed'}setTimeout(()=>b.innerHTML=o,1600)};
$('#pg').onclick=()=>{const w=img.naturalWidth,h=img.naturalHeight,k=Math.min(2,4096/Math.max(w,h)),im=new Image();
  im.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d'),bg=bgc();if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);
    c.toBlob(b=>save(b,fname+'.png'))};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)};
$('#du').onclick=async()=>{try{await navigator.clipboard.writeText('url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');toast('CSS data URI copied')}catch(e){toast('Copy failed')}};
cmp.ondblclick=()=>tween(pos,50,700);
async function save(blob,name){
  if(window.TraceNative){const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(blob)});window.TraceNative.saveFile(name,blob.type||'application/octet-stream',b64);return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();toast(name.endsWith('.png')?'PNG saved':'SVG downloaded')}
window.__pasted=(b64,mime)=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);load(new File([u],'Pasted image',{type:mime}))};
window.__noimg=()=>toast('No image on the clipboard');
/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&(e.target.classList.add('in'),io.unobserve(e.target))),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));
sync();$('#hint').textContent=HINT.asis;
