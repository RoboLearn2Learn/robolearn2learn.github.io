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
function openDemo(d,preview){
 box.querySelector('span').textContent=d.name+' · '+d.robot
 slot.innerHTML='<video autoplay muted controls playsinline src="assets/hardware/'+d.id+'.mp4"></video>'
 box.showModal()
 if(preview){
  const full=slot.querySelector('video')
  full.loop=true
  full.onloadedmetadata=()=>{
   if(!box.open||!full.isConnected)return
   full.currentTime=preview.currentTime%full.duration
   full.play().catch(()=>{})
  }
 }
}
box.querySelector('button').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
box.onclose=()=>{const v=slot.querySelector('video');if(v)v.pause();slot.replaceChildren()}
function draw(){
 grid.replaceChildren()

 for(let i of [6,10,2,3,4,11,9,1,7,5,8,0]){
 let d=demos[i];
 let b=document.createElement('button')
 b.innerHTML='<span class="pic"><img alt="" src="assets/hardware/posters/'+d.id+'.jpg" style="object-position:50% '+([0,0,0,49,32,0,46,0,0,53,0,0][i]||50)+'%"><em class="play"></em></span><span class="caption">'+d.name+'<span class="info">'+d.robot+(d.src?' · '+d.retry+' retr'+(d.retry===1?'y':'ies'):'')+'</span></span>'
 let preview=null
 if(grid.childElementCount===0||grid.lastChild.childElementCount===4)grid.append(document.createElement('article'))
 grid.lastChild.append(b)
 b.className=d.portrait?'tall':'wide'
 if(d.src){
  preview=document.createElement('video')
  preview.muted=true;preview.defaultMuted=true;preview.autoplay=true;preview.loop=true;preview.playsInline=true
  preview.setAttribute('aria-hidden','true')
  preview.poster='assets/hardware/posters/'+d.id+'.jpg'
  preview.src='assets/hardware/loops/'+d.id+'.mp4'
  const badge=b.querySelector('em')
  badge.before(preview)
  preview.onplaying=()=>badge.classList.remove('blocked')
  preview.play().catch(()=>badge.classList.add('blocked'))
 }
 b.onclick=()=>openDemo(d,preview)
 }}

document.addEventListener('visibilitychange',()=>{if(!document.hidden)grid.querySelectorAll('video').forEach(v=>v.play().catch(()=>{}))})
draw()

})();
