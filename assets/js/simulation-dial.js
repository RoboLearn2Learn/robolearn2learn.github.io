(()=>{
const base=new URL('.',document.currentScript.src)
const chapters=[
[0,'Overview','Learn to Learn','M8 7h12v12H8zM28 7h12v12H28zM8 28h12v12H8zM28 28h12v12H28z'],
[7,'Pack','Soup can','M16 19v19c0 5 16 5 16 0V19M16 19a8 3 0 1 0 16 0a8 3 0 1 0-16 0M24 4v5M11 26H8V15l8-6h16l8 6v11h-3M16 30h16'],
[51,'Pack','Two cans','M4 21h40l-5 19H9ZM10 21V11a6 3 0 1 1 12 0v10M10 11a6 3 0 0 0 12 0M26 21V11a6 3 0 1 1 12 0v10M26 11a6 3 0 0 0 12 0M16 27v7m8-7v7m8-7v7'],
[71,'Pack','BBQ sauce','M19 5h10v12q6 4 6 9v15H13V26q0-5 6-9ZM19 11h10M13 26h22M13 35h22'],
[85,'Open','Middle drawer','M8 37V7h32v30M8 17h32l5 9v14H3V26l5-9M3 26h42M20 32h8M21 12h6'],
[132,'Pass','Microphone','M20 14a10 10 0 1 0 20 0a10 10 0 1 0-20 0M20 16 5 38l4 4 20-18M24 7l13 13M32 35h11l-4-4m4 4-4 4'],
[149,'Place','Bowl on stove','M6 20h36c-5 20-31 20-36 0ZM11 40h26M16 14c4-3-4-5 0-9M24 14c4-3-4-5 0-9M32 14c4-3-4-5 0-9'],
[162,'Place','Bowl to plate','M4 17h25Q25 36 8 26ZM7 37c0 6 37 6 37 0 0-4-14-5-20-4M32 8q10 2 9 14l-5-5m5 5 4-6'],
[178,'Place','Cup on coaster','M9 10h25v16a10 9 0 0 1-10 9h-5A10 9 0 0 1 9 26ZM34 14c13-3 13 12 0 12M4 40h40'],
[192,'Place','Stapler','M5 24h38l-3 16H8ZM10 24l3-6h22l3 6M17 29h14v6H17ZM11 14h26L12 6Z'],
[206,'Place','Burger & fries','M4 25h24c0-14-24-14-24 0ZM4 30h24M5 35h22q-1 6-5 6H10q-4 0-5-6ZM32 21h13l-3 19h-9ZM34 21l-2-10m6 10V6m4 15 2-12'],
[223,'Rotate','QR code','M12 12h8v8h-8zM28 12h8v8h-8zM12 28h8v8h-8zM28 28h4v4h4v4M6 22A18 18 0 0 1 34 6H27m7 0-1-5M42 26A18 18 0 0 1 14 42h7m-7 0 1 5']
]
const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':')
const point=(i,r=108)=>[166+Math.sin(i*Math.PI/6)*r,166-Math.cos(i*Math.PI/6)*r]
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`
customElements.define('l2-dial',class extends HTMLElement{
constructor(){
 super()
 const root=this.attachShadow({mode:'open'}),q=s=>root.querySelector(s)
 root.innerHTML=`<style>:host{display:block;color:var(--ink,#0a0a0a);--g:var(--gold,#bfa173);--muted:var(--ink-2,#57575c);--motion:var(--ease,cubic-bezier(.2,.7,.2,1));font:400 14px Inter,"Segoe UI",Arial,sans-serif}
*{box-sizing:border-box}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 332px;gap:32px;align-items:center}
.film{min-width:0}
video{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#050506;border-radius:var(--r-media,18px)}
button{padding:0;cursor:pointer;background:none;color:inherit;border:none;font:inherit;touch-action:manipulation}
button:focus-visible,input:focus-visible{outline:2px solid var(--g);outline-offset:3px}
.bar{display:flex;align-items:center;gap:9px;margin-top:12px}
.bar button{display:grid;place-items:center;width:32px;height:34px;border-radius:50%;transition:background .2s}
.bar button:hover{background:#f1f1f2}
.bar .play{background:#0a0a0a;color:white;width:36px;height:36px;flex:none}
.bar .play:hover{background:#454545}
.bar svg{width:18px;height:18px}
time,.num,.hint{font:400 12px JBM,Consolas,monospace;color:var(--muted);font-variant-numeric:tabular-nums}
time{white-space:nowrap}
.track{position:relative;flex:1;height:32px;margin:0 6px}
.track div{position:absolute;top:14px;height:4px;left:0;right:0;background:linear-gradient(to right,var(--g) var(--pct),#e6e6e8 var(--pct));border-radius:5px}
.track i{position:absolute;top:0;background:white;width:2px;height:100%}
.track b{position:absolute;top:50%;left:var(--pct);transform:translate(-50%,-50%);height:10px;width:10px;background:#141414;border-radius:50%}
input{opacity:0;cursor:pointer;position:absolute;inset:0;margin:0;width:100%;height:100%}
.track:focus-within{outline:2px solid var(--g)}
nav{width:100%;max-width:346px;justify-self:center;text-align:center;container-type:inline-size}
.dial{position:relative;width:100%;aspect-ratio:1;isolation:isolate}
.face{position:absolute;inset:0;width:100%;pointer-events:none}
.tick{stroke:#d7d7d9;stroke-width:1.1}
.node{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%}

.node{width:44px;height:44px;display:grid;place-items:center;color:#333338}
.node svg{width:clamp(29px,10cqw,35px);height:clamp(29px,10cqw,35px);border-radius:50%;background:#f5f5f7;padding:4px;transition:transform .36s var(--motion),background .25s,color .25s,box-shadow .25s}
.node:is(:hover,:focus-visible) svg{background:#f7ebd9;transform:scale(1.13);color:#7b5421}
.node[aria-current=true] svg{color:#f2d5a7;background:#131313;box-shadow:0 0 0 2px white,0 0 0 3px var(--g);transform:scale(1.04)}
.node:active svg{transform:scale(.91)}
.node span{position:absolute;top:50%;transform:translateY(-50%);white-space:nowrap;font-size:clamp(11px,4cqw,13px);letter-spacing:-.02em;color:var(--muted);padding:10px 0;transition:color .24s,translate .24s}
.e span{left:44px}.w span{right:44px}
.n span,.s span{left:50%;transform:translate(-50%,-50%)}.n span{top:-10px}.s span{top:54px}
.node[aria-current=true] span,.node:hover span{color:#805b25;font-weight:600}
.center{position:absolute;inset:26%;pointer-events:none;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;border-radius:50%;background:radial-gradient(circle,#f6f5f2,rgba(255,255,255,0) 72%)}
.center svg{width:13cqw;height:13cqw}
.center strong{font-size:clamp(15px,5.25cqw,20px);font-weight:600;letter-spacing:-.035em}
.num{font-size:11px;letter-spacing:.08em}
.hint{font:400 13px Inter,"Segoe UI",sans-serif;margin:11px 0 0}
.note{margin:24px 0 0;font-size:13px;color:var(--muted);line-height:1.6}
@media(max-width:1030px){.layout{grid-template-columns:minmax(0,1fr) 300px;gap:18px}}
.layout.wide{grid-template-columns:1fr}
.layout.wide nav{display:none}
.bar .expand[aria-pressed=true]{background:#f2ebdf;color:#78562c}
@media(max-width:1000px){.bar .expand{display:none}.layout.wide nav{display:block}}
@media(max-width:1000px){.layout{grid-template-columns:1fr;gap:12px}nav{max-width:324px}.note{text-align:center;margin-top:20px}video{border-radius:12px}}
@media(max-width:520px){.bar{gap:4px;margin-top:6px}.bar button{width:27px}.bar .play{width:32px;height:32px}time{font-size:10px}.track{margin:0 3px}.hint{margin-top:2px}.layout{gap:6px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important}}
@container(max-width:310px){.node span{font-size:11px}.e span{left:42px}.w span{right:42px}}
@container(max-width:278px){.e span,.w span{display:none}}
</style>
 <div class="layout"><div class="film"><video playsinline muted loop preload="metadata" aria-label="Simulation comparisons with and without Meta"></video>
 <div class="bar">
 <button class="play" aria-label="Play"></button>
 <button class="prev" aria-label="Previous task">${svg('M5 5v14M19 5 9 12l10 7Z')}</button>
 <button class="next" aria-label="Next task">${svg('M19 5v14M5 5l10 7-10 7Z')}</button>
 <div class="track"><div>${chapters.slice(1).map(([t])=>`<i style="left:${t/247*100}%"></i>`).join('')}<b></b></div><input type="range" aria-label="Seek video" min="0" max="247" step=".1" value="0"></div>
 <time></time><button class="expand" aria-label="Wide view" title="Wide view" aria-pressed="false">${svg('M2 5h20v14H2Z')}</button><button class="full" aria-label="Fullscreen">${svg('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}</button>
 </div></div>
 <nav aria-label="Jump to a task"><div class="dial">
 <svg class="face" aria-hidden="true" viewBox="0 0 332 332" fill="none">
 <circle cx="166" cy="166" r="83" stroke="#dedee1" stroke-width="1.5"/>
 ${Array.from({length:60},(_,i)=>i%5?`<path class="tick" transform="rotate(${i*6} 166 166)" d="M166 88v3"/>`:'').join('')}
 <circle class="arc" cx="166" cy="166" r="83" pathLength="12" stroke="var(--g)" stroke-width="2" transform="rotate(-90 166 166)"/>
 <path class="hand" d="M166 84V92" stroke="#aa864d" stroke-width="2" stroke-linecap="round"/><circle class="cursor" r="4.5" fill="#a98650" stroke="white" stroke-width="1.5"/></svg>
 <div class="center"></div>
 ${chapters.map(([t,label,name,path],i)=>{const [x,y]=point(i);return `<button class="node ${i===0?'n':i===6?'s':i<6?'e':'w'}" aria-label="${label} · ${name} · ${fmt(t)}" style="--x:${x/3.32}%;--y:${y/3.32}%"><svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.15" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${label}</span></button>`}).join('')}
 </div><p class="hint">Select an icon to jump to a task</p></nav></div>
 <p class="note">Tasks are grouped by action. Playback speeds vary.</p>`
 const v=q('video'),buttons=[...root.querySelectorAll('.node')],center=q('.center'),play=q('.play'),range=q('input'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let current=-1,wanted=!reduce.matches,visible=false,raf,preview=-1
 const render=i=>{
 const [sec,label,name,path]=chapters[i]
 center.innerHTML=`<svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><strong>${name}</strong><div class="num">${i?fmt(sec):'11 TASKS'}</div>`
 if(!reduce.matches)center.animate([{opacity:.2,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 }
 function sync(){
 const t=v.currentTime,idx=chapters.findLastIndex(c=>c[0]<=t),end=chapters[idx+1]?.[0]??247
 const pos=t>=238?12:idx+(t-chapters[idx][0])/((idx===11?238:end)-chapters[idx][0])
 const [x,y]=point(pos,83)
 q('.hand').setAttribute('transform',`rotate(${pos*30} 166 166)`)
 q('.arc').setAttribute('stroke-dasharray',pos+' 12')
 q('.cursor').setAttribute('cx',x);q('.cursor').setAttribute('cy',y)
 q('.track').style.setProperty('--pct',t/247*100+'%');range.value=t
 q('time').textContent=fmt(t)+' / 04:07'
 const active=t>=238?0:idx
 if(active!==current){current=active;buttons.forEach((b,i)=>b.setAttribute('aria-current',i===active));if(preview<0)render(active)}
 }
 function frame(){sync();if(!v.paused)raf=requestAnimationFrame(frame)}
 function update(){
 const paused=v.paused
 play.innerHTML=svg(paused?'M7 4l12 8-12 8Z':'M8 5v14M16 5v14')
 play.setAttribute('aria-label',paused?'Play':'Pause')
 cancelAnimationFrame(raf);frame()
 }
 function start(){wanted=true;v.play().catch(update)}
 function toggle(){if(v.paused)start();else{wanted=false;v.pause()}}
 function jump(i){
 i=(i+12)%12
 preview=-1;current=-1;v.currentTime=chapters[i][0];sync();start()
 if(v.getBoundingClientRect().top<0)v.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
 if(!reduce.matches)v.animate([{opacity:.62},{opacity:1}],{duration:340})
 }
 buttons.forEach((b,i)=>{
 b.onclick=()=>jump(i)
 b.onpointerenter=e=>{if(e.pointerType==='mouse'){preview=i;render(i)}}
 b.onpointerleave=()=>{if(preview>=0){preview=-1;render(current)}}
 b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();buttons[(i+(['ArrowLeft','ArrowUp'].includes(e.key)?11:1))%12].focus()}}
 })
 v.onplay=v.onpause=update;v.onseeked=v.ontimeupdate=sync
 play.onclick=toggle;v.onclick=()=>{if(!v.controls)toggle()};q('.prev').onclick=()=>jump(current-1);q('.next').onclick=()=>jump(current+1)
 range.oninput=()=>{v.currentTime=+range.value;sync()}
 const expand=q('.expand')
 expand.onclick=()=>{
  const wide=q('.layout').classList.toggle('wide')
  expand.setAttribute('aria-pressed',String(wide))
  expand.title=wide?'Show task dial':'Wide view'
  expand.innerHTML=svg(wide?'M2 5h20v14H2ZM15 5v14':'M2 5h20v14H2Z')
  v.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
 }
 q('.full').onclick=()=>{if(v.requestFullscreen)v.requestFullscreen();else v.webkitEnterFullscreen?.()}
 v.onfullscreenchange=()=>{v.controls=!!document.fullscreenElement}
 v.muted=true;v.poster=new URL('../img/s04-sim.jpg?v=2',base);v.src=new URL('../video/s04-sim.mp4?v=3',base)
 const resume=()=>{if(document.hidden||!visible){if(!document.fullscreenElement)v.pause()}else if(wanted)start()}
 this.io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()},{threshold:0})
 this.resume=resume;this.video=v;update()
}
connectedCallback(){this.io.observe(this.video);document.addEventListener('visibilitychange',this.resume)}
disconnectedCallback(){this.io.disconnect();this.video.pause();document.removeEventListener('visibilitychange',this.resume)}
})
})()