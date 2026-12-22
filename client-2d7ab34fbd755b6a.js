'use strict';
const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('#canvas'),body=document.body;
// Leave normal wheel events, taps and independent stick pointers to the game.
const captureGesture={capture:true,passive:false}
function blockPageZoom(event){
 if(event.cancelable)event.preventDefault()
}
for(const type of ['gesturestart','gesturechange','gestureend','dblclick']){
 window.addEventListener(type,blockPageZoom,captureGesture)
}
window.addEventListener('touchmove',e=>{
 if(e.touches.length>1)blockPageZoom(e)
},captureGesture)
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey){blockPageZoom(e);e.stopImmediatePropagation()}
},captureGesture)
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&(['+','=','-','_','0'].includes(e.key)||
    ['Equal','Minus','Digit0','NumpadAdd','NumpadSubtract','Numpad0'].includes(e.code))){
  blockPageZoom(e);e.stopImmediatePropagation()
 }
},captureGesture)
let turned=false,vertical=false,active=false;
let touch=matchMedia('(pointer:coarse)').matches;
const queue=[],points=new Map();
function send(...e){
 const last=queue[queue.length-1];
 if(last&&last[0]===e[0]&&e[0]==='move'){queue[queue.length-1]=e;return}
 if(last&&last[0]==='aim'&&e[0]==='aim'&&last[3]===e[3]){queue[queue.length-1]=e;return}
 queue.push(e)
}
function reset(){
 endDirect();movingKey=null;
 points.clear();queue.length=0;send('reset');send('touchMode',touch);
 if(pendingEdit)send('layout',pendingEdit.mode,pendingEdit.page)
 releaseControls()
}
function inputMode(value){
 touch=value;updateRenderMode();body.classList.toggle('touch',touch);$('#mode').textContent=touch?'切至键鼠':'切至触控';reset()
}
let magnification=1
// Measure actual engine frames, not the browser's display refresh rate.
// Start at the requested density. A reduction lasts only for this match.
let renderMode=0,limited=false,since=0,samples=0,lastFrame=0,grace=0
function sampleBattle(){
 if(renderMode!==0||limited||!touch||!battle()||document.hidden)return
 const now=performance.now()
 if(!lastFrame||now-lastFrame>800){since=0;samples=0;grace=now+1800}
 lastFrame=now
 if(now<grace)return
 if(!since){since=now;samples=0;return}
 samples++
 const span=now-since
 if(span<2500)return
 if(samples*1000<span*28&&canvas.width>1024){
  limited=true
  backing()
 }
 since=0
}
function backing(){
 const menu=['start','hub','depot'].includes(body.dataset.screen);
 const width=parseFloat(canvas.style.width);
 const density=window.devicePixelRatio||1;
 const limit=window.launchLobby.safe?1280:window.launchLobby.tablet?1920:menu?2880:1920;
 const fast=!menu&&(renderMode===2||limited)
 const unit=Math.round(Math.min(fast?1024:limit,Math.max(1024,width*density))/8);
 if(canvas.width!==unit*8){canvas.width=unit*8;canvas.height=unit*5}
}
function layout(){
 const upright=innerHeight>innerWidth;
 turned=upright&&!vertical;
 const w=turned?innerHeight:innerWidth,h=turned?innerWidth:innerHeight;
 body.classList.toggle('portrait',upright);stage.classList.toggle('turned',turned);
 stage.classList.toggle('narrow',w<560);
 stage.classList.toggle('short',h<390);
 const key=Math.max(44,Math.min(56,h*.113));
 const span=Math.min(w*.32,h*.272,144);
 stage.style.setProperty('--u',key+'px');
 stage.style.setProperty('--stick',Math.round(span)+'px');
 stage.style.setProperty('--fire-stick',Math.round(span*1.1)+'px');
 stage.style.width=w+'px';stage.style.height=h+'px';
 const menu=['start','hub','depot'].includes(body.dataset.screen);
 const factor=Math.floor(Math.min(w/8,(h-(menu?34:0))/5))/160;
 magnification=vertical&&upright?2.15:h<=500?1.72:h<=820&&touch?1.38:touch?1.24:1.12;
 const gutter=(w-factor*1280)/2;
 stage.style.setProperty('--screen-h',h+'px')
 stage.style.setProperty('--above-nav',Math.ceil((h-factor*800)/2+factor*123)+'px');
 stage.classList.toggle('wings',gutter>=key+20 && h>300);
 stage.style.setProperty('--rail',Math.max(12,Math.min(w*.06,(gutter-key)/2))+'px');
 stage.style.setProperty('--inset',Math.max(14,Math.min(w*.035,(gutter-span)/2))+'px');
 stage.style.setProperty('--mapInset', Math.round((w-factor*1280)/2+factor*1280*.185+10)+'px');
 stage.classList.toggle('sidePause',(w-factor*1280)/2>parseFloat(stage.style.getPropertyValue('--u'))*1.1+w*.022);
 canvas.style.width=Math.round(factor*1280)+'px';canvas.style.height=Math.round(factor*800)+'px';
 canvas.style.left=Math.round((w-factor*1280)/2)+'px';
 canvas.style.top=Math.round((h-factor*800)/2)+'px';
 const hud=$('#touchHud');
 for(const k of ['top','left','width','height'])hud.style[k]=canvas.style[k];
 backing();reset();paintControls()
 if(!editor.hidden)resetDock()
}
async function landscape(){
 try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch{}
 try{if(screen.orientation?.lock)await screen.orientation.lock('landscape')}catch{}
 layout()
}
// These files are requested only after Godot has initialized, independently
// of the 495 full-resolution map tiles and the gameplay collision data.
const previews=new Map();
const terrainWait=document.createElement('div')
terrainWait.id='terrainWait'
terrainWait.innerHTML='<strong>正在准备出生点</strong><span>正在绘制高清地形，请稍候</span><button hidden>返回大厅</button>'
stage.appendChild(terrainWait)
terrainWait.querySelector('button').onclick=()=>location.reload()
let terrainTimeout
let musicData=null;
async function extra(path){
 for(let n=0;n<3;n++){
  const control=new AbortController(),timeout=setTimeout(()=>control.abort(),16000);
  try{
   const res=await fetch(path,{cache:n?'reload':'force-cache',signal:control.signal});
   if(res.ok)return await res.arrayBuffer()
  }catch{}finally{clearTimeout(timeout)}
 }
 return null
}
window.squad={
 preview(){},sheet(){return null},
 music(){
  if(window.launchLobby.safe)return;
  const load=()=>extra('theme.mp3?v=736').then(bytes=>{musicData=bytes})
  // Keep music decoding out of the first frame on tablets.
  if(window.launchLobby.tablet)document.addEventListener('pointerdown',load,{once:true,capture:true})
  else load()
 },
 takeMusic(){const bytes=musicData;musicData=null;return bytes},
 configure,editControls,
 actions(mask){
  for(const [i,key] of ['med','reload','fire','slot1','slot2'].entries()){
   $('#controls [data-op='+key+']').classList.toggle('unavailable',!(mask&(1<<i)))
  }
 },
 scope(mask){
  const enabled=!!(mask&1),optic=!!(mask&2),grenade=!!(mask&4)
  const panel=$('#controls')
  panel.classList.toggle('scoped',enabled)
  panel.classList.toggle('grenadier',grenade)
  panel.classList.toggle('optic',optic)
  const button=$('[data-op=scope]')
  button.setAttribute('aria-label',enabled?'收镜':'开镜')
  button.setAttribute('aria-pressed',String(enabled))
  aimStick.classList.remove('firing')
  if(enabled)endDirect()
 },
 ...window.terrain,...window.launchLobby,landscape,
 zoom(){return magnification},
 context(name){
  body.dataset.context=name;
  const words={stopAid:'取消救援',aid:'救援',stopSearch:'取消搜索',list:'物资',case:'搜索',take:'拾取'};
  $('[data-op=use]').textContent=words[name]||'拾取';
 },
 screen(name,training=false){
   if(name!=='hub')showTools(false)
   clearTimeout(terrainTimeout)
   const back=terrainWait.querySelector('button')
   back.hidden=true
   if(name==='terrain'){
    terrainWait.querySelector('span').textContent='正在绘制高清地形，请稍候'
    terrainTimeout=setTimeout(()=>{
     terrainWait.querySelector('span').textContent='高清地形仍在准备，已保存的地图会保留'
     back.hidden=false
    },18000)
   }
   body.classList.toggle('practice',training)
   if(name!==body.dataset.screen&&!['field','loot'].includes(name))reset();
   const old=body.dataset.screen;body.dataset.screen=name;
   if(name==='hub'||name==='depot')limited=false
   if(!['field','loot'].includes(old))lastFrame=0
   if(['hub','depot'].includes(old)||['hub','depot'].includes(name))layout();
   if(!active){active=true;layout();canvas.focus()}
   paintControls()
   if(!battle())$('#controls').classList.remove('scoped','grenadier','optic')
 },
 poll(){
  sampleBattle()
  if(!queue.length)return ''
  // A fast tap can arrive entirely between two game frames. Keep the
  // release for the next poll so physics can observe a pressed trigger.
  let pressed=false
  for(let i=0;i<queue.length;i++){
   if(queue[i][0]!=='fire')continue
   if(pressed&&!queue[i][1])return JSON.stringify(queue.splice(0,i))
   pressed=queue[i][1]
  }
  return JSON.stringify(queue.splice(0))
 }
};
function local(el,ev){
 const r=el.getBoundingClientRect();
 return turned?[(ev.clientY-r.top)/r.height,1-(ev.clientX-r.left)/r.width]:[(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height]
}
// Use the same hit targets in the editor and the match. Saved coordinates
// refer to the oriented stage, so rotating a phone never swaps the axes twice.
let prefs={touch_mode:0,sensitivity:100,button_alpha:85,layout:{}}
let draft=null,selection='move',movingKey=null,direct=null
const labels={hp:'血条',move:'左摇杆',aim:'右摇杆',fire:'开火',scope:'开镜',special:'榴弹',med:'治疗',reload:'换弹',use:'拾取',hold:'按住互动',bag:'背包',pause:'暂停',map:'地图',slot1:'主武器',slot2:'副武器'}
const hp=document.createElement('button')
hp.dataset.op='hp'
hp.ariaLabel='血条'
$('#touchHud').appendChild(hp)
const pauseLayout=document.createElement('button')
pauseLayout.id='pauseLayout'
pauseLayout.textContent='调整按键布局'
pauseLayout.onclick=()=>{inputMode(true);editControls()}
stage.appendChild(pauseLayout)
let layouts=[],activeSlot=0,undos=[],snap=true,liveEdit=false
const clonePage=v=>JSON.parse(JSON.stringify(v))
const hudKeys=['slot1','slot2','map','hp']
function saveUndo(){
 undos.push(clonePage(draft))
 if(undos.length>50)undos.shift()
}
function switchLayout(index){
 layouts[activeSlot]=draft
 activeSlot=index
 draft=layouts[index]||{}
 undos=[]
 paintControls()
}
function preset(fingers){
 saveUndo()
 const buttons={
  move:[.145,.765,1],aim:[.856,.765,1],med:[.285,.86,.92],bag:[.285,.695,.92],
  reload:[.715,.86,.92],scope:[.921,.50,1.05],special:[.827,.50,.9],fire:[.086,.48,1.16],
  use:[.685,.68,.9],hold:[.685,.55,.9],pause:[.751,.087,.84],
  slot1:[.425,.91,.85],slot2:[.563,.91,.85],map:[.9,.145,.95],hp:[.49,.795,.9]
 }
 if(fingers>=3){buttons.fire=[.19,.205,1.3];buttons.bag=[.064,.467,.94]}
 if(fingers===4){buttons.scope=[.954,.208,1.14];buttons.map=[.853,.145,.77];buttons.pause=[.334,.08,.85]}
 draft=Object.fromEntries(Object.entries(buttons).map(([id,[x,y,s]])=>[id,{x,y,s}]))
 paintControls()
}
function nudge(x,y){
 saveUndo()
 const v=selectedSize()
 v.x=clamp(v.x+x/stage.clientWidth,0,1);v.y=clamp(v.y+y/stage.clientHeight,0,1)
 paintControls()
}
function guideMove(x,y){
 for(const [key,value,axis] of [['x',x,stage.clientWidth],['y',y,stage.clientHeight]]){
  let nearest=.5,diff=Math.abs(.5-value)
  if(snap)for(const other of targets()){
   if(targetId(other)===selection||!other.offsetWidth)continue
   const candidate=bounds(other)[key]
   if(Math.abs(candidate-value)<diff){diff=Math.abs(candidate-value);nearest=candidate}
  }
  const align=snap&&diff*axis<6
  selectedSize()[key]=clamp(align?nearest:value,0,1)
  $('#controls').style.setProperty('--line-'+key,align?nearest*100+'%':'-50px')
 }
}
function sendHud(page){
 const out={}
 for(const id of hudKeys){
  if(!page[id])continue
  const el=targetFor(id)
  const x=parseFloat(el.style.getPropertyValue('--px')),y=parseFloat(el.style.getPropertyValue('--py'))
  out[id]={x:(x-canvas.offsetLeft)/canvas.clientWidth,y:(y-canvas.offsetTop)/canvas.clientHeight,
   w:parseFloat(el.style.getPropertyValue('--pw'))/canvas.clientWidth,h:parseFloat(el.style.getPropertyValue('--ph'))/canvas.clientHeight,a:page[id].a??100}
 }
 if(queue.at(-1)?.[0]==='hudLayout')queue.pop()
 send('hudLayout',out)
}

const editor=document.createElement('div')
editor.id='layoutEditor'
editor.hidden=true
editor.innerHTML=`
<div class="editHead"><b id="selectedKey" title="拖动工具栏"></b><button id="fold" aria-label="收起工具栏">−</button><button id="dock" aria-label="移到另一侧">⇅</button><button id="layoutReset">重置全部</button><button id="discardLayout">取消</button><button id="saveLayout" class="main">保存</button></div>
<div class="editRow"><button data-slot="0">方案 1</button><button data-slot="1">方案 2</button><button data-slot="2">方案 3</button><button data-preset="2">二指</button><button data-preset="3">三指</button><button data-preset="4">四指</button></div>
<div class="editRow">大小<button id="shrink">−</button><input type="range" min="60" max="190" step="5" id="scaleKey" aria-label="按键大小"><button id="grow">＋</button><strong id="keySize"></strong></div>
<div class="editRow">不透明度<input type="range" min="20" max="100" step="5" id="fadeKey" aria-label="按键不透明度"><strong id="keyAlpha"></strong><button id="clearKey">单键复位</button></div>
<div class="editRow"><button id="undoEdit">撤销</button><button id="snapEdit">对齐 ✓</button><span>微调</span><button data-step="-1,0">←</button><button data-step="0,-1">↑</button><button data-step="0,1">↓</button><button data-step="1,0">→</button></div>`
const arrange=document.createElement('button')
arrange.id='arrange'
arrange.textContent='按键布局'
arrange.onclick=()=>{inputMode(true);editControls()}
const tools=$('#tools'),more=document.createElement('button'),quick=document.createElement('div')
more.id='more'
more.setAttribute('aria-controls','quickTools')
quick.id='quickTools'
quick.append(arrange,...tools.querySelectorAll('button:not(#fieldNotice)'))
tools.append(more,quick)
function showTools(open){
 quick.hidden=!open
 more.setAttribute('aria-expanded',String(open))
 more.textContent=open?'收起  ⌄':'•••  更多'
}
showTools(false)
more.onclick=()=>showTools(quick.hidden)
quick.addEventListener('click',e=>{if(e.target.closest('button'))showTools(false)})
document.addEventListener('pointerdown',e=>{
 if(!quick.hidden&&!tools.contains(e.target))showTools(false)
},true)
document.addEventListener('keydown',e=>{
 if(!quick.hidden&&e.key==='Escape'){
  showTools(false);more.focus();e.preventDefault();e.stopImmediatePropagation()
 }
},true)
stage.appendChild(editor)
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const targets=()=>Array.from(document.querySelectorAll('#controls button,#controls .stick'))
const targetId=el=>el.dataset.op||el.id
const targetFor=id=>targets().find(el=>targetId(el)===id)
function bounds(el){
 const r=el.getBoundingClientRect()
 const [x,y]=local(stage,{clientX:r.x+r.width/2,clientY:r.y+r.height/2})
 return {x,y,s:1}
}
function selectedSize(){
 const el=targetFor(selection)
 return draft[selection]||(draft[selection]=bounds(el))
}
function place(el,v){
 const id=targetId(el),stick=el.classList.contains('stick')
 const unit=parseFloat(stage.style.getPropertyValue(stick?(id==='aim'?'--fire-stick':'--stick'):'--u'))
 const base=Math.max(stick?64:36,Math.round(unit*v.s))
 let w=Math.min(stage.clientWidth,Math.round(base*(['hold','use','slot1','slot2'].includes(id)?1.62:1)))
 let h=Math.min(stage.clientHeight,base)
 let left=0,top=0
 if(hudKeys.includes(id)){
  left=canvas.offsetLeft;top=canvas.offsetTop
  w=Math.round(canvas.clientWidth*(id==='hp'?.276:id==='map'?.17:.137)*v.s)
  h=Math.round(canvas.clientHeight*(id==='hp'?.032:id==='map'?.215:.124)*v.s)
 }
 const x=clamp(v.x*stage.clientWidth,left+w/2,stage.clientWidth-left-w/2)
 let y=clamp(v.y*stage.clientHeight,top+h/2,stage.clientHeight-top-h/2)
 el.classList.add('placed')
 el.style.setProperty('--px',x+'px');el.style.setProperty('--py',y+'px')
 el.style.setProperty('--pw',w+'px');el.style.setProperty('--ph',h+'px')
 el.style.setProperty('--fs',clamp(h*.30,11,20)+'px')
}
function paintControls(){
 const controls=$('#controls'),mode=prefs.touch_mode
 controls.dataset.scheme=mode
 controls.style.setProperty('--alpha',prefs.button_alpha/100)
 const page=draft||prefs.layout[mode]||{}
 controls.classList.toggle("hasFire",!!page.fire)
 for(const el of targets()){
  const id=targetId(el)
  el.dataset.label=labels[id]
  el.classList.toggle('chosenKey',!!draft&&id===selection)
  el.style.setProperty('--key-alpha',(page[id]?.a??prefs.button_alpha)/100)
  if(page[id])place(el,page[id]);else el.classList.remove('placed')
 }
 if(draft){
  for(const btn of editor.querySelectorAll('[data-slot]'))btn.classList.toggle('current',Number(btn.dataset.slot)===activeSlot)
  $('#undoEdit').disabled=!undos.length
  $('#selectedKey').textContent=labels[selection]
  const size=Math.round((page[selection]?.s||1)*100),alpha=page[selection]?.a??prefs.button_alpha
  $('#keySize').textContent=size+'%'
  $('#keyAlpha').textContent=alpha+'%'
  $('#scaleKey').value=size
  $('#fadeKey').value=alpha
 }
 if(canvas.clientWidth&&(battle()||liveEdit||body.dataset.screen==='pause'))sendHud(page)
}
// Keep a pending edit until the engine has written it to this edition's
// filesystem. Reloading immediately after Save must not discard the change.
const editKey='sqwad.pendingLayout.'+(window.SQ?.delivery?.edition||location.pathname)
let configured=false,pendingEdit=null
try{
 const saved=JSON.parse(localStorage.getItem(editKey))
 if(saved&&[0,1,2].includes(saved.mode)&&saved.page&&typeof saved.page==='object'&&
    Object.entries(saved.page).every(([id,v])=>id==='_sets'||id==='_slot'||Object.hasOwn(labels,id)&&v&&
     [v.x,v.y,v.s].every(Number.isFinite)&&v.s>=.6&&v.s<=1.9))pendingEdit=saved
}catch{}
function saveEdit(mode,page){
 pendingEdit={mode,page}
 try{localStorage.setItem(editKey,JSON.stringify(pendingEdit))}catch{}
 send('layout',mode,page)
}
function updateRenderMode(){
 const nextMode=touch?(prefs.render_mode||0):(prefs.desktop_render??1)
 if(renderMode!==nextMode){
  renderMode=nextMode
  limited=false
  lastFrame=0
  if(active)backing()
 }
}
function configure(options){
 prefs=options
 updateRenderMode()
 if(!configured&&pendingEdit){
  const {mode,page}=pendingEdit
  options.layout[mode]=page
  send('layout',mode,page)
 }else if(configured){
  const edit=pendingEdit
  window.squadSaveSettings?.(()=>{
   if(!edit||edit!==pendingEdit)return
   pendingEdit=null
   try{if(localStorage.getItem(editKey)===JSON.stringify(edit))localStorage.removeItem(editKey)}catch{}
  })
 }
 configured=true
 paintControls()
}
function editControls(){
 reset()
 selection='move'
 const saved=clonePage(prefs.layout[prefs.touch_mode]||{})
 activeSlot=saved._slot||0
 layouts=saved._sets||[{}, {}, {}]
 delete saved._sets;delete saved._slot
 layouts[activeSlot]=saved
 draft=saved;undos=[]
 liveEdit=body.dataset.screen==='pause'
 if(liveEdit)send('editPause',true)
 stage.classList.toggle('liveEdit',liveEdit)
 stage.classList.add('editing')
 editor.hidden=false
 resetDock()
 paintControls()
}
function finishEdit(save){
 if(!draft)return
 if(save){
  layouts[activeSlot]=draft
  const page={...draft,_slot:activeSlot,_sets:layouts}
  prefs.layout[prefs.touch_mode]=page
  saveEdit(prefs.touch_mode,page)
 }
 draft=null;movingKey=null;editor.hidden=true
 if(liveEdit)send('editPause',false)
 liveEdit=false
 stage.classList.remove('editing','liveEdit')
 paintControls()
 canvas.focus()
}
for(const el of editor.querySelectorAll('[data-preset]'))el.onclick=()=>preset(Number(el.dataset.preset))
for(const el of editor.querySelectorAll('[data-slot]'))el.onclick=()=>switchLayout(Number(el.dataset.slot))
for(const el of editor.querySelectorAll('[data-step]'))el.onclick=()=>nudge(...el.dataset.step.split(',').map(Number))
$('#undoEdit').onclick=()=>{if(undos.length){draft=undos.pop();paintControls()}}
$('#snapEdit').onclick=e=>{snap=!snap;e.target.textContent=snap?'对齐 ✓':'对齐 ×'}
for(const slider of editor.querySelectorAll('input'))slider.onpointerdown=saveUndo
function resizeKey(step){
 saveUndo()
 const v=selectedSize()
 v.s=clamp(Math.round((v.s+step)*100)/100,.6,1.9)
 paintControls()
}
$('#shrink').onclick=()=>resizeKey(-.1)
$('#grow').onclick=()=>resizeKey(.1)
$('#scaleKey').oninput=e=>{selectedSize().s=Number(e.target.value)/100;paintControls()}
$('#fadeKey').oninput=e=>{selectedSize().a=Number(e.target.value);paintControls()}
$('#clearKey').onclick=()=>{saveUndo();delete draft[selection];paintControls()}
let dragBar=null
function positionBar(x,y){
 const w=stage.clientWidth,h=stage.clientHeight
 editor.style.transform='none'
 editor.style.bottom='auto'
 editor.style.left=clamp(x,0,Math.max(0,w-editor.offsetWidth))+'px'
 editor.style.top=clamp(y,0,Math.max(0,h-editor.offsetHeight))+'px'
}
function foldBar(fold){
 editor.classList.toggle('folded',fold)
 $('#fold').textContent=fold?'+':'−'
 $('#fold').setAttribute('aria-label',fold?'展开工具栏':'收起工具栏')
}
function resetDock(){
 dragBar=null
 foldBar(false)
 editor.style.cssText=''
 editor.classList.remove('lower')
}
$('#fold').onclick=()=>{
 const x=editor.offsetLeft-(editor.style.transform==="none"?0:editor.offsetWidth/2),y=editor.offsetTop
 foldBar(!editor.classList.contains('folded'))
 positionBar(x,y)
}
$('#dock').onclick=()=>{
 const lower=editor.offsetTop+editor.offsetHeight/2<stage.clientHeight/2
 editor.style.cssText=''
 editor.classList.toggle('lower',lower)
}
const handle=$('#selectedKey')
handle.onpointerdown=e=>{
 if(dragBar)return
 const [x,y]=local(stage,e)
 dragBar={id:e.pointerId,x:x*stage.clientWidth-editor.offsetLeft+(editor.style.transform==="none"?0:editor.offsetWidth/2),y:y*stage.clientHeight-editor.offsetTop}
 handle.setPointerCapture(e.pointerId)
 e.preventDefault()
}
handle.onpointermove=e=>{
 if(dragBar?.id!==e.pointerId)return
 const [x,y]=local(stage,e)
 positionBar(x*stage.clientWidth-dragBar.x,y*stage.clientHeight-dragBar.y)
}
handle.onlostpointercapture=handle.onpointerup=handle.onpointercancel=e=>{
 if(dragBar?.id===e.pointerId)dragBar=null
}
$('#layoutReset').onclick=()=>{saveUndo();draft={};paintControls()}
$('#discardLayout').onclick=()=>finishEdit(false)
$('#saveLayout').onclick=()=>finishEdit(true)
window.addEventListener('keydown',e=>{
 if(!draft)return
 e.stopImmediatePropagation();e.preventDefault()
 if(e.key==='Escape')finishEdit(false)
},true)
function editPointer(e,el){
 if(!draft)return false
 e.preventDefault();e.stopImmediatePropagation()
 if(e.type==='pointerdown'&&!movingKey){
  selection=targetId(el)
  const [x,y]=local(stage,e),v=bounds(el)
  movingKey={pointer:e.pointerId,moved:false,dx:v.x-x,dy:v.y-y}
  el.setPointerCapture(e.pointerId)
  paintControls()
 }else if(movingKey?.pointer===e.pointerId){
  if(e.type==='pointermove'){
   if(!movingKey.moved){saveUndo();movingKey.moved=true}
   const [x,y]=local(stage,e)
   guideMove(x+movingKey.dx,y+movingKey.dy)
   paintControls()
  }else {
   movingKey=null
   for(const axis of ['x','y'])$('#controls').style.removeProperty('--line-'+axis)
  }
 }
 return true
}
function aimAt(pos,fire){
 const x=(pos[0]-.5)*canvas.clientWidth,y=(pos[1]-.5)*canvas.clientHeight
 if(Math.hypot(x,y)<5){send('aim',0,0,false);return}
 send('aim',x,y,fire)
}
function endDirect(){
 if(!direct)return
 clearTimeout(direct.timer)
 points.delete(direct.id);owners.delete('direct')
 direct=null;send('aim',0,0,false)
}

const moveStick=$('#move'),aimStick=$('#aim');
const owners=new Map();
function beginControl(e,el,role){
 if(owners.has(role)){e.preventDefault();e.stopPropagation();return false}
 owners.set(role,e.pointerId);claim(el,e);return true
}
function resting(el){
 el._bearing=null;el.classList.remove('pressed','firing','directed');
 el.querySelector('i').style.transform='';

}
function releaseControls(){
 owners.clear();
 for(const stick of [moveStick,aimStick])resting(stick);
 for(const el of document.querySelectorAll('[data-op].pressed'))el.classList.remove('pressed')
}
function vector(el,x,y){
 const mag=Math.hypot(x,y),isMove=el===moveStick;
 const dead=isMove ? .09 : .035;
 const limit=isMove ? .69 : 1;
 const power=Math.min(1,Math.max(0,(mag-dead)/(limit-dead)));
 const unit=mag>0?power/mag:0;
 x*=unit;y*=unit;
 el.querySelector('i').style.transform='translate('+x*61+'%,'+y*61+'%)';
 if(!isMove){
  el.classList.toggle('directed',power>0);
  if(power>0)el.style.setProperty('--bearing',Math.atan2(y,x)+'rad')
 }
 const fire=!isMove&&mag>1&&!$('#controls').classList.contains('scoped');
 el.classList.toggle('firing',fire);
 send(el.id,x,y,fire)
}
function stick(el,e){
 const [x,y]=local(el,e);
 const dx=x*2-1,dy=y*2-1
 if(el===aimStick&&!$('#controls').classList.contains('scoped')){
  const d=Math.hypot(dx,dy),theta=Math.atan2(dy,dx)
  if(el._bearing==null||d<.08)el._bearing=theta
  const delta=Math.atan2(Math.sin(theta-el._bearing),Math.cos(theta-el._bearing))
  el._bearing+=delta*Math.min(1,prefs.sensitivity/175)
  vector(el,d*Math.cos(el._bearing),d*Math.sin(el._bearing))
 }else vector(el,dx,dy)
}
function claim(el,e){
 if(e.cancelable)e.preventDefault();e.stopPropagation();points.set(e.pointerId,el);
 try{el.setPointerCapture(e.pointerId)}catch{}
}
for(const el of document.querySelectorAll('.stick,[data-op]')){
 const role=el.dataset.op||el.id;
 el.addEventListener('pointerdown',e=>{
   if(editPointer(e,el))return;
   if(!el.dataset.op){
    const [x,y]=local(el,e);
    if(Math.hypot(x-.5,y-.5)>.5)return
   }
   if(!beginControl(e,el,role))return;
   el.classList.add('pressed');
   if(el.dataset.op)send(el.dataset.op,true);else stick(el,e)
 });
 el.addEventListener('pointermove',e=>{
  if(editPointer(e,el))return;
  if(points.get(e.pointerId)!==el||el.dataset.op)return;
  stick(el,e)
 });
 function end(e){
   if(editPointer(e,el))return;
   if(points.get(e.pointerId)!==el)return;
   points.delete(e.pointerId);owners.delete(role);
   if(el.dataset.op){el.classList.remove('pressed');send(el.dataset.op,false)}
   else{
    resting(el);send(role,0,0,false)
   }
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,end)
}
// Battle input must start inside a stick. UI taps remain available for
// looting and dragging inventory entries.
let dragStart=null;
function battle(){return ['field','loot'].includes(body.dataset.screen)}
canvas.addEventListener('pointerdown',e=>{
 if(draft){e.preventDefault();e.stopImmediatePropagation();return}
 if(e.pointerType==='mouse'&&!turned&&!touch)return;
 if(e.pointerType!=='mouse'&&!touch)inputMode(true);
 const pos=local(canvas,e);
 if(battle()&&body.classList.contains('practice')&&pos[1]>.087&&pos[1]<.142&&Math.abs(pos[0]-.5)<.10){
  send('practice',pos[0]<.5?'reset':'exit');e.preventDefault();e.stopImmediatePropagation();return
 }
 if(battle()&&!(body.dataset.screen==='loot'&&pos[0]>=.24&&pos[0]<=.48&&pos[1]>=.21&&pos[1]<=.56)){
  if(prefs.touch_mode===2&&touch&&!$('#controls').classList.contains('scoped')&&beginControl(e,canvas,'direct')){
   const state=direct={id:e.pointerId,pos,fire:false}
   aimAt(pos,false)
   state.timer=setTimeout(()=>{
    if(direct!==state||!battle())return
    state.fire=true;aimAt(state.pos,true)
   },155)
  }
  e.preventDefault();e.stopImmediatePropagation();return
 }
 if(!beginControl(e,canvas,'cursor'))return;
 dragStart={x:e.clientX,y:e.clientY,pos};canvas.focus();send('mouse','down',...pos)
},true);
for(const evt of ['pointermove','pointerup','pointercancel','lostpointercapture']){
 canvas.addEventListener(evt,e=>{
  if(direct?.id===e.pointerId){
   if(evt==='pointermove'){
    direct.pos=local(canvas,e)
    aimAt(direct.pos,direct.fire)
   }else endDirect()
   if(e.cancelable)e.preventDefault()
   e.stopImmediatePropagation();return
  }
  if(points.get(e.pointerId)!==canvas){
   if(touch&&battle()){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
   return
  }
  const moving=evt==='pointermove';
  if(!moving){points.delete(e.pointerId);owners.delete('cursor')}
  if(evt==='pointercancel'||evt==='lostpointercapture'){
   dragStart=null;send('mouse','cancel',0,0);return
  }
  let pos=local(canvas,e);
  if(dragStart&&Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)<4){
   if(moving)return;
   pos=dragStart.pos
  }
  dragStart=null;
  send('mouse',moving?'move':'up',...pos)
 },true)
}
for(const evt of ['mousedown','mousemove','mouseup','click','contextmenu']){
 canvas.addEventListener(evt,e=>{
  if(touch&&battle()){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
for(const name of ['touchstart','touchend','touchmove','touchcancel'])canvas.addEventListener(name,e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()},{capture:true,passive:false});

document.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',()=>{if(points.size)reset();layout()});addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
$('#rotate').onclick=()=>{reset();vertical=!vertical;layout()};
$('#mode').onclick=()=>inputMode(!touch);
$('#wide').onclick=()=>document.fullscreenElement?document.exitFullscreen().catch(()=>{}):landscape();
window.openMapPanel=(id='')=>{
 $('#drawer').hidden=false;canvas.blur();reset();
 document.querySelectorAll('.row').forEach(row=>row.classList.toggle('chosen',row.id==='map-'+id));
 const chosen=$('.chosen');
 if(chosen)chosen.scrollIntoView({block:'nearest'});
 if(id)window.terrain.download?.(id)
};
for(const btn of document.querySelectorAll('.maps'))btn.onclick=()=>openMapPanel();
window.addEventListener('keydown',e=>{
 if(!$('#drawer').hidden){
   if(e.key==='Escape')$('#done').click();
   e.stopImmediatePropagation()
 }
},true);
$('#drawer').onclick=e=>{if(e.target===$('#drawer'))$('#done').click()};
$('#done').onclick=()=>{window.terrain.cancelMatch?.();$('#drawer').hidden=true;if(active)canvas.focus()};
layout();inputMode(touch);
// Confirm both sound modules on the actual context before selecting the driver.
// A rejected audio permission or a blocked worklet must not abort the game.
window.squadPrepareAudio=async()=>{
 const Audio=window.AudioContext||window.webkitAudioContext
 let ctx,timer
 try{
  if(!Audio||typeof AudioWorkletNode!=='function'||launchLobby.safe)return
  ctx=new Audio()
  if(!ctx.audioWorklet)return
  const load=Promise.all(['game.audio.worklet.js','game.audio.position.worklet.js'].map(file=>ctx.audioWorklet.addModule(file)))
  await Promise.race([load,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('音频加载超时')),6000)})])
  window.squadAudioContext=ctx
 }catch(e){console.warn('本次使用无声模式',e)}
 finally{
  clearTimeout(timer)
  if(!window.squadAudioContext){
   try{ctx?.close()?.catch(()=>{})}catch{}
   const sound=document.createElement('button')
   sound.id='soundRetry';sound.textContent='无声 · 重新启动'
   sound.onclick=()=>{
    const url=new URL(location.href)
    for(const key of ['safe','runtime'])url.searchParams.delete(key)
    location.replace(url.href)
   }
   quick.appendChild(sound)
  }
 }
}

async function boot(){
 const tip=$('#tip');
 try{
   if(!window.Engine && document.readyState==='loading'){
     await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
   }
   if(!window.Engine){launchLobby.fail('游戏引擎未加载，请重新连接','重新加载');return}
   const missing=window.squadMissing||Engine.getMissingFeatures({threads:false});
   if(missing.length){launchLobby.unsupported(missing);return}


   if(typeof BigInt64Array==='undefined'||typeof BigUint64Array==='undefined'){
    launchLobby.unsupported(['64 位整数']);return
   }
   const engine=new Engine({canvas,canvasResizePolicy:0,executable:'game',mainPack:SQ.pack||'game.pck',fileSizes:SQ.files,focusCanvas:false,ensureCrossOriginIsolationHeaders:false});
   await engine.startGame({onProgress:(n,total)=>{
     if(window.readCore)return;
     if(total>0)window.launchLobby.progress(n,total);
   },onExit:()=>{body.dataset.screen='start';launchLobby.fail('已退出游戏')}});
   window.squadField?.connect(engine)
   layout()
 }catch(err){
   console.error(err)
   if(typeof WebAssembly!=='undefined'&&err instanceof WebAssembly.CompileError)
    launchLobby.fail('浏览器无法运行当前引擎，请更新系统或换浏览器打开','重新检测')
   else launchLobby.engineFailure(err)
 }
}
boot();
