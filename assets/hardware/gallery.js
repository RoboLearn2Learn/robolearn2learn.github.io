(() => {
const root = document.getElementById('hardware-demos').attachShadow({mode:'open'});
root.innerHTML = `<link rel="stylesheet" href="assets/hardware/gallery.css">
<section aria-label="Hardware demonstrations"></section>
<dialog aria-label="Hardware video"><footer><span></span><button aria-label="Close">×</button></footer><div></div></dialog>`;
const demos=[
  {
    "id": "shirt",
    "name": "Garment Folding",
    "portrait": false,
    "robot": "ARX",
    "retry": 2,
    "src": "shirt.mp4"
  },
  {
    "id": "dual-stack",
    "name": "Block Stacking",
    "portrait": false,
    "robot": "ARX",
    "retry": 2,
    "src": "dual-stack.mp4"
  },
  {
    "id": "bulb",
    "name": "Light Bulb Screwing",
    "portrait": false,
    "robot": "Franka",
    "retry": 0,
    "src": "bulb.mp4"
  },
  {
    "id": "tube",
    "name": "Test Tube Insertion",
    "portrait": true,
    "robot": "Franka",
    "retry": 0,
    "src": "tube.mp4"
  },
  {
    "id": "drawer",
    "name": "Drawer Opening",
    "portrait": true,
    "robot": "Franka",
    "retry": 3,
    "src": "drawer.mp4"
  },
  {
    "id": "pass",
    "name": "Basket Handover",
    "portrait": false,
    "robot": "ARX",
    "retry": 1,
    "src": "pass.mp4"
  },
  {
    "id": "lemon",
    "name": "Lemon Grasping",
    "portrait": true,
    "robot": "Franka",
    "retry": 1,
    "src": "lemon.mp4"
  },
  {
    "id": "lift",
    "name": "Cooperative Lifting",
    "portrait": false,
    "robot": "ARX",
    "retry": 2,
    "src": "lift.mp4"
  },
  {
    "id": "lemon-basket",
    "name": "Lemon Pick-and-Place",
    "portrait": false,
    "robot": "ARX",
    "retry": 2,
    "src": "lemon-basket.mp4"
  },
  {
    "id": "single-stack",
    "name": "Block Stacking",
    "portrait": true,
    "robot": "Franka",
    "retry": 1,
    "src": "single-stack.mp4"
  },
  {
    "id": "shape",
    "name": "Shape Sorting",
    "portrait": false,
    "robot": "Franka",
    "retry": 1,
    "src": "shape.mp4"
  },
  {
    "id": "pen",
    "name": "Pen Drawing",
    "portrait": false,
    "robot": "Franka",
    "retry": 0,
    "src": "pen.mp4"
  }
];

const grid=root.querySelector('section'),box=root.querySelector('dialog'),slot=box.querySelector('div')
const play=v=>v.play().catch(()=>{})
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
let active=null
// Same rule as the rest of the page (site.js): a loop is fetched only when its
// tile nears the screen, plays while the tile is in view and pauses when it is not.
const seen=new WeakSet()
const start=v=>{
 if(!v.getAttribute('src'))v.src=v.dataset.src
 const badge=v.parentNode.querySelector('em')
 v.play().catch(()=>badge&&badge.classList.add('blocked'))
}
const watch='IntersectionObserver' in window&&!calm?new IntersectionObserver(es=>es.forEach(e=>{
 const v=e.target.video
 if(e.isIntersecting){seen.add(v);if(!box.open&&!document.hidden)start(v)}
 else{seen.delete(v);if(v!==active&&v.parentNode!==slot)v.pause()}
}),{threshold:.05}):null
// fetch a loop a little before its tile arrives, so it starts on a ready frame
const warm=watch?new IntersectionObserver((es,o)=>es.forEach(e=>{
 if(!e.isIntersecting)return
 const v=e.target.video
 if(!v.getAttribute('src')){v.preload='auto';v.src=v.dataset.src}
 o.unobserve(e.target)
}),{rootMargin:'60% 0px'}):null
function resumeGrid(){
 if(document.hidden){grid.querySelectorAll('video').forEach(v=>v.pause());return}
 if(!box.open)grid.querySelectorAll('video').forEach(v=>{if(seen.has(v))start(v)})
}
function openDemo(d,preview){
 if(active||box.open)return
 const home=preview.parentNode, next=preview.nextSibling
 const hd=document.createElement('video')
 const current=()=>active===hd&&box.open
 active=hd
 box.classList.toggle('portrait',d.portrait)
 box.querySelector('span').textContent=d.name+' · '+d.robot
 grid.querySelectorAll('video').forEach(v=>{if(v!==preview)v.pause()})
 if(!preview.getAttribute('src'))preview.src=preview.dataset.src
 preview.removeAttribute('aria-hidden')
 preview.controls=true
 hd.muted=true
 hd.loop=true
 hd.playsInline=true
 hd.preload='auto'
 hd.className='standby'
 hd.setAttribute('aria-hidden','true')
 slot.append(preview,hd)
 box.showModal()
 play(preview)
 let switched=false, failed=false, lastSeek=-Infinity
 function sync(){
  if(!current()||failed||switched||!hd.duration||hd.seeking||preview.seeking)return
  const t=preview.currentTime%hd.duration
  const delta=hd.currentTime-t
  if(!preview.paused && delta>.08 && delta<1.6 && hd.paused)return
  if(Math.abs(delta)>(preview.paused ? .045 : .22)){
   if(performance.now()-lastSeek<800)return
   lastSeek=performance.now()
   hd.pause()
   started=false
   hd.currentTime=Math.min(hd.duration-.04,t+(preview.paused?0:.65))
   return
  }
  if(hd.readyState<3||document.fullscreenElement||document.hidden)return
  hd.playbackRate=preview.playbackRate
  if(!preview.paused&&hd.paused){play(hd);return}
  if(preview.paused)hd.pause()
  if(!preview.paused&&!started)return
  switched=true
  preview.pause()
  preview.controls=false
  preview.setAttribute('aria-hidden','true')
  preview.className='standby'
  hd.removeAttribute('aria-hidden')
  hd.controls=true
  hd.className=''
  clearInterval(timer)
 }
 let started=false
 hd.onplaying=()=>{started=true;sync()}
 hd.onloadedmetadata=hd.oncanplay=hd.onseeked=sync
 const timer=setInterval(sync,60)
 hd.onerror=()=>{
  if(!current())return
  failed=true
  clearInterval(timer)
  if(switched){
   preview.className=''
   preview.controls=true
   preview.removeAttribute('aria-hidden')
   hd.className='standby'
   hd.controls=false
   play(preview)
  }
 }
 box.onclose=()=>{
  clearInterval(timer)
  if(switched&&!failed&&preview.duration)preview.currentTime=hd.currentTime%preview.duration
  hd.pause()
  hd.removeAttribute('src')
  hd.load()
  hd.remove()
  preview.className=''
  preview.controls=false
  preview.playbackRate=1
  preview.setAttribute('aria-hidden','true')
  home.insertBefore(preview,next)
  active=null
  resumeGrid()
 }
 hd.src='assets/hardware/'+d.id+'.mp4'
}
box.querySelector('button').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
function draw(){
 grid.replaceChildren()

 for(let i of [10,2,6,3,4,9,11,1,7,5,8,0]){
 let d=demos[i];
 let b=document.createElement('button')
 b.innerHTML='<span class="pic"><img alt="" loading="lazy" decoding="async" src="assets/hardware/posters/'+d.id+'.jpg" style="object-position:50% '+([0,0,0,49,32,0,46,0,0,53,0,0][i]||50)+'%"><em class="play"></em></span><span class="caption">'+d.name+'<span class="info">'+d.robot+(d.src?' · '+d.retry+' retr'+(d.retry===1?'y':'ies'):'')+'</span></span>'
 let preview=null
 grid.append(b)
 b.className=d.portrait?'tall':'wide'
 if(d.src){
  preview=document.createElement('video')
  preview.muted=true;preview.defaultMuted=true;preview.loop=true;preview.playsInline=true;preview.preload='none'
  preview.setAttribute('aria-hidden','true')
  preview.poster='assets/hardware/posters/'+d.id+'.jpg'
  preview.dataset.src='assets/hardware/loops/'+d.id+'.mp4'
  const badge=b.querySelector('em')
  badge.before(preview)
  preview.onplaying=()=>badge.classList.remove('blocked')
  b.video=preview
  if(watch){watch.observe(b);warm.observe(b)}
  else badge.classList.add('blocked')   // no autoplay: show the play mark
 }
 b.onclick=()=>openDemo(d,preview)
 }}

document.addEventListener('visibilitychange',resumeGrid)
draw()
})();
