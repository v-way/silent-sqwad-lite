window.SQ.delivery={"rev":"0865cfd8d57368def9011969930bd59a05f1f11c","worker":"unpack-a64960d9790313ab.js","keep":["87e9c02e9748d410583b3b921f34a68cafe88026ed370e2315e671ae20aff9cb","b197c84978383d0c841d29d4a39d8bdeb64844f183979df794b75ca84a49fd41","0e48a47269877b14c782b70cb6ef4d4e3eed02964c70ab8b1fbf68a62b3afcd4","557e97c03d8e116b405888a241133939091807efa603c330de6eb20a4d2171d6","162f6262dc17c2b4f5463a2a9d415d51f35808e033fc8b858201cbcc80dd6dea","f429beaad5a979fa57cf14e1f7cb3ef96f4253eeaf7bec66328818d6d3db7d16","679a747b484adf009dc424f0a805e55779fb1e7175ce5cc9394b3cbd63c849a9","414107fbb70b78131a2bd3ebdbb7d25d3898e77dea05999123de05353190908b","60bc78a53cc3eab715d938f2d6e5edf62c3da985dca4385a518b46aad6011818","b0aa23ba33d1c92530989e89daf64d9391f196c36c1f01b6140c03bd0ec8b74b","ee0806bb257b1917665b36b65590eae3cfbcc5bcdad60490f5354fa036547ef6","828ddd313ea6c175a8dcd8180eede19b4e8d016969006d4dde23698a8bebbfc1","f7b0bd53870572e013586a2c60ea2c18432dcb3e371bcb64cb02534b8852566f","e503fe54a25d127ee893a5e63ca231eb41b46797ab94a3ff48c9cecf23c14d9d","2abcc802e0fea5b7eb31487213585e7ff526759813cbd560e9bf5c67e54986f1","f71d0d20934cc3923f967806604e6ae6e23e03f9d5b699f25c4085f97dd44513","212ff863726d4aaf54c5afe94878e707eec9f2ab861b0ef1f33608f292e432cc"],"prefix":"","decoder":"","edition":"lite","repo":"silent-sqwad-lite","field":{"size":4173959,"parts":[["part-e503fe54a25d127e.bin",1048576,"e503fe54a25d127ee893a5e63ca231eb41b46797ab94a3ff48c9cecf23c14d9d"],["part-2abcc802e0fea5b7.bin",1048576,"2abcc802e0fea5b7eb31487213585e7ff526759813cbd560e9bf5c67e54986f1"],["part-f71d0d20934cc392.bin",1048576,"f71d0d20934cc3923f967806604e6ae6e23e03f9d5b699f25c4085f97dd44513"],["part-212ff863726d4aaf.bin",1028231,"212ff863726d4aaf54c5afe94878e707eec9f2ab861b0ef1f33608f292e432cc"]],"raw":4202428},"chunks":{"game.wasm":{"size":5764616,"parts":[["part-87e9c02e9748d410.bin",1048576,"87e9c02e9748d410583b3b921f34a68cafe88026ed370e2315e671ae20aff9cb"],["part-b197c84978383d0c.bin",1048576,"b197c84978383d0c841d29d4a39d8bdeb64844f183979df794b75ca84a49fd41"],["part-0e48a47269877b14.bin",1048576,"0e48a47269877b14c782b70cb6ef4d4e3eed02964c70ab8b1fbf68a62b3afcd4"],["part-557e97c03d8e116b.bin",1048576,"557e97c03d8e116b405888a241133939091807efa603c330de6eb20a4d2171d6"],["part-162f6262dc17c2b4.bin",1048576,"162f6262dc17c2b4f5463a2a9d415d51f35808e033fc8b858201cbcc80dd6dea"],["part-f429beaad5a979fa.bin",521736,"f429beaad5a979fa57cf14e1f7cb3ef96f4253eeaf7bec66328818d6d3db7d16"]]},"game.pck":{"size":7331503,"parts":[["part-679a747b484adf00.bin",1048576,"679a747b484adf009dc424f0a805e55779fb1e7175ce5cc9394b3cbd63c849a9"],["part-414107fbb70b7813.bin",1048576,"414107fbb70b78131a2bd3ebdbb7d25d3898e77dea05999123de05353190908b"],["part-60bc78a53cc3eab7.bin",1048576,"60bc78a53cc3eab715d938f2d6e5edf62c3da985dca4385a518b46aad6011818"],["part-b0aa23ba33d1c925.bin",1048576,"b0aa23ba33d1c92530989e89daf64d9391f196c36c1f01b6140c03bd0ec8b74b"],["part-ee0806bb257b1917.bin",1048576,"ee0806bb257b1917665b36b65590eae3cfbcc5bcdad60490f5354fa036547ef6"],["part-828ddd313ea6c175.bin",1048576,"828ddd313ea6c175a8dcd8180eede19b4e8d016969006d4dde23698a8bebbfc1"],["part-f7b0bd53870572e0.bin",1040047,"f7b0bd53870572e013586a2c60ea2c18432dcb3e371bcb64cb02534b8852566f"]]}},"runtime":"webkit-2d"};
// Public builds have a verified manifest for both editions. Only public binary
// chunks can use another route. Never send a cookie, referrer or save data.
(()=>{
 const cfg=SQ.delivery, pending=new Map(), active=new Map()
 const total=Object.values(cfg.chunks).reduce((t,s)=>t+s.size,0)
 // Check mandatory browser features before downloading the engine.
 if(window.Engine){
  const missing=window.squadMissing=Engine.getMissingFeatures({threads:false})
  if(missing.length){launchLobby.unsupported(missing);return}
 }
 const routes=['']
 if(location.hostname==='v-way.github.io' && crypto.subtle && !location.search.includes('direct=1')){
  const repo=cfg.repo
  routes.push('https://cdn.jsdelivr.net/gh/v-way/'+repo+'@'+cfg.rev+'/',
              'https://raw.githubusercontent.com/v-way/'+repo+'/'+cfg.rev+'/')
 }
 const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 const db=(async()=>{
  try{
   const r=indexedDB.open(cfg.edition==='lite'?'sqwad-lite-startup-v1':'sqwad-startup-v1',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('blocks')
   const store=await request(r)
   const valid=new Set(cfg.keep)
   const keys=await request(store.transaction('blocks').objectStore('blocks').getAllKeys())
   const old=keys.filter(k=>!valid.has(k))
   if(old.length){
    const table=store.transaction('blocks','readwrite').objectStore('blocks')
    for(const k of old)table.delete(k)
   }
   return store
  }catch{return null}
 })()
 const timeout=(ms,value)=>new Promise(ok=>setTimeout(()=>ok(value),ms))
 const cache=Promise.race([db,timeout(700,null)])
 const verified=async(bytes,size,key)=>{
  if(!bytes||bytes.byteLength!==size)return false
  if(!crypto.subtle)return true
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
  return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')===key
 }
 let done=0,local=0,probe=0,backups=0,complete=false,failed=false
 const scores=routes.map(()=>0)
 const label=document.getElementById('bytes'),tip=document.getElementById('tip')
 const started=performance.now(),samples=[[started,0]],requests=new Set(),lanes=new Map()
 let lastChange=started,lastUseful=0
 const stages=window.squadStartup={start:started,blocks:0,switches:0,runtime:cfg.runtime}
 const partCount=Object.values(cfg.chunks).reduce((n,s)=>n+s.parts.length,0)
 const remaining=()=>partCount-stages.blocks
 function interval(seconds){
  const [now,value]=samples[samples.length-1]
  const [then,previous]=samples.find(([t])=>t>=now-seconds*1000)
  return (value-previous)*1000/Math.max(1,now-then)
 }
 function estimate(seconds){
  const low=Math.max(1,Math.floor(seconds*.85)),high=Math.ceil(seconds*1.3)
  if(high<5)return '正在接收最后的资源…'
  if(high<10&&remaining()>3)return '正在下载，还剩 '+remaining()+' 块'
  if(high<90)return '下载约剩 '+low+'–'+high+' 秒'
  return '下载约剩 '+Math.max(1,Math.floor(low/60))+'–'+Math.ceil(high/60)+' 分钟'
 }
 function progress(){
  if(complete||failed||launchLobby.stopped)return
  const now=performance.now()
  // Only count the leading copy of each block. Cached bytes and retries
  // never inflate the measured download rate.
  const n=done+Array.from(active.values()).reduce((a,b)=>a+b,0)
  const useful=n-local
  if(useful>lastUseful){lastChange=now;lastUseful=useful}
  samples.push([now,useful])
  while(samples.length>2&&samples[0][0]<now-6500)samples.shift()
  launchLobby.progress(Math.min(n,total-1),total)
  const fast=interval(2),recent=interval(6),rate=Math.min(fast,recent)
  const idle=now-lastChange,tail=remaining()<=3
  // Total traffic can stay high while the single slowest block falls behind.
  let longest=0
  for(const [key,lane] of lanes){
   const pos=active.get(key)||0
   lane.samples.push([now,pos])
   while(lane.samples.length>2&&lane.samples[0][0]<now-3000)lane.samples.shift()
   const [then,before]=lane.samples[0]
   if(now-then>1500&&pos>before)longest=Math.max(longest,(lane.size-pos)*(now-then)/1000/(pos-before))
  }
  if(local)label.textContent+=' · 本机 '+(local/1048576).toFixed(1)+' MB'
  if(now-started>1500&&useful)label.textContent+=' · '+Math.round(fast/1024)+' KB/s'
  if(idle>1800)tip.textContent=backups?'正在切换下载线路…':'正在等待网络响应…'
  else if(backups&&tail)tip.textContent='正在尝试更快的线路…'
  else if(now-started>3500&&rate>0&&fast/recent>.58&&fast/recent<1.85)
   tip.textContent=estimate(Math.max(longest,(total-n)/rate))
  else if(tail)tip.textContent='正在下载最后 '+remaining()+' 块资源'
  else if(now-started>3500)tip.textContent='网速波动，正在重新估算…'
 }
 let beginField
 const lobbyDownloaded=new Promise(resolve=>{beginField=resolve})
 const ticker=setInterval(progress,250)
 function saved(size){
  done+=size;stages.blocks++
  if(done!==total)return
  complete=true;clearInterval(ticker);beginField()
  stages.downloaded=performance.now()
  launchLobby.progress(total,total)
  if(!launchLobby.stopped)tip.textContent='下载完成，正在解压资源…'
 }
 async function block([path,size,key],field=false){
  const store=await cache
  if(store && crypto.subtle){
   try{
    const bytes=await Promise.race([request(store.transaction('blocks').objectStore('blocks').get(key)),timeout(1200,null)])
    if(await verified(bytes,size,key)){if(!field){local+=size;saved(size)}return bytes}
   }catch{}
  }
  const positions=field?fieldActive:active
  if(!field)lanes.set(key,{size,samples:[]})
  const index=probe++
  const order=routes.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a])
  if(index<routes.length)order.unshift(...order.splice(order.indexOf(index),1))
  const running=new Map()
  let settled=false
  async function get(id,attempt,state){
   const {ctrl,start}=state
   requests.add(ctrl)
   let timer
   const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),attempt?11000:8500)}
   try{
    reset()
    const url=routes[id]?routes[id]+cfg.prefix+path:path
    const prefix=state.prefix
    const headers=prefix?{Range:'bytes='+prefix.length+'-'}:{}
    const r=await fetch(url,{headers,cache:attempt?'reload':'force-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
    if(!r.ok)throw Error(String(r.status))
    const bytes=state.data=new Uint8Array(size)
    // A server may ignore Range and send the complete file. Never splice
    // in a prefix unless it explicitly returned a partial response.
    const base=r.status===206&&prefix?prefix.length:0
    if(base){bytes.set(prefix);state.pos=state.previous=base}
    if(r.body&&r.body.getReader){
     const reader=r.body.getReader()
     while(true){
      const next=await reader.read()
      if(next.done)break
      if(settled||ctrl.signal.aborted)throw Error('cancelled')
      reset();bytes.set(next.value,state.pos);state.pos+=next.value.length
      state.last=performance.now()
      if(state.pos>(positions.get(key)||0))positions.set(key,state.pos)
     }
    }else{
     const data=await r.arrayBuffer();bytes.set(new Uint8Array(data),base);state.pos=base+data.byteLength
    }
    if(state.pos!==size||!await verified(bytes,size,key))throw Error('资源校验失败')
    const speed=(size-base)*1000/Math.max(1,performance.now()-start)
    scores[id]=scores[id]>0?scores[id]*.35+speed*.65:speed
    return bytes
   }finally{clearTimeout(timer);requests.delete(ctrl)}
  }
  // Check repeatedly: a connection can slow down long after its first bytes.
  // Retain the original until a verified alternative actually finishes.
  const attempts=[...order,0,...(routes.length===1?[0]:[])]
  let monitor,bytes,attempt=0
  try{
   bytes=await new Promise((resolve,reject)=>{
    function launch(secondary,prefix=null){
     if(failed||settled)return reject(Error('下载已停止'))
     if(!attempts.length){if(!running.size)reject(Error('下载中断'));return}
     const id=attempts.shift(),start=performance.now()
     const state={ctrl:new AbortController(),pos:0,previous:0,start,last:start,checked:start,rate:null,secondary,prefix}
     if(secondary){backups++;stages.switches++}
     running.set(state,id)
     get(id,attempt++,state).then(data=>{
      if(settled)return
      settled=true
      resolve(data)
     },()=>{
      if(settled)return
      running.delete(state)
      if(secondary)backups--
      scores[id]=-1
      if(!running.size)launch(false)
     })
    }
    launch(false)
    if(routes.length>1)monitor=setInterval(()=>{
     if(settled||failed||running.size!==1||backups>=2||!attempts.length)return
     const [s,id]=running.entries().next().value
     const now=performance.now(),elapsed=now-s.checked
     if(elapsed<900)return
     const current=(s.pos-s.previous)*1000/elapsed
     s.rate=s.rate===null?current:s.rate*.3+current*.7
     s.previous=s.pos;s.checked=now
     const tail=remaining()<=3
     const stalled=now-s.last>(tail?1900:3100)
     const slow=tail&&now-s.start>3200&&s.rate>0&&
       (size-s.pos)/s.rate>5&&s.rate<Math.max(96000,Math.max(...scores)*.32)
     if(!stalled&&!slow)return
     const resume=s.pos>=65536&&s.pos<size
     let alt=resume?attempts.findIndex(i=>i!==id&&i!==1):-1
     if(alt<0)alt=attempts.findIndex(i=>i!==id)
     if(alt<0)return
     attempts.unshift(...attempts.splice(alt,1))
     scores[id]=0
     launch(true,resume?s.data.subarray(0,s.pos):null)
    },500)
   })
  }finally{
   settled=true
   clearInterval(monitor)
   for(const s of running.keys()){
    s.ctrl.abort()
    if(s.secondary)backups--
   }
   lanes.delete(key);positions.delete(key)
  }
  if(!field)saved(size)
  if(store&&crypto.subtle){
   try{store.transaction('blocks','readwrite').objectStore('blocks').put(bytes,key)}catch{}
  }
  return bytes
 }
 // Share six slots across the engine and pack. Whichever finishes first
 // frees its slots for the other, including when the engine is cached.
 // Release the large Brotli WASM heap before instantiating Godot on tablets.
 const serial=launchLobby.safe||launchLobby.tablet
 const packGate=serial?new Promise(ok=>{window.squadAllowPack=ok}):null
 let allowField
 const fieldGate=serial?new Promise(ok=>{allowField=ok}):null
 const queues=[]
 async function core(file,spec,field=false){
  const queue=[]
  if(field)later=queue;else queues.push(queue)
  const pieces=await Promise.all(spec.parts.map(part=>new Promise((resolve,reject)=>{
   queue.push(()=>block(part,field).then(bytes=>{
    if(field)fieldBytes+=bytes.length
    resolve(bytes)
   },reject))
  })))
  if(serial&&file.endsWith('.pck'))await (field?fieldGate:packGate)
  if(failed)throw Error('启动已停止')
  const packed=new Uint8Array(spec.size)
  let offset=0
  for(const part of pieces){packed.set(part,offset);offset+=part.byteLength}
  pieces.length=0
  let raw
  try{raw=await decode(file,packed)}
  catch(e){throw Object.assign(Error('解压失败'),{stage:'decode',cause:e})}
  if(field){
   if(raw.byteLength!==spec.raw)throw Error('地图资源长度异常')
   return raw
  }
  if(serial)disableWorker()
  if(raw.byteLength!==SQ.files[file])throw Error('解压长度异常')
  if(window.installGround&&file.endsWith('.pck')){
   if(complete&&!failed&&!launchLobby.stopped)tip.textContent='正在准备地图…'
   await installGround(raw)
  }
  return raw.byteLength===raw.buffer.byteLength?raw.buffer:raw.slice().buffer
 }
 let worker
 const waiting=new Map()
 function disableWorker(){
  if(worker)worker.terminate()
  worker=null
  for(const job of waiting.values())job.reject(Error('解压组件加载失败'))
 }
 function openWorker(){
 try{
  worker=new Worker(cfg.decoder+(cfg.worker||'unpack.js'),{type:'module'})
  worker.onmessage=({data})=>{
   const job=waiting.get(data.file)
   if(!job)return
   if(data.error)job.reject(Error(data.error));else job.resolve(data.raw)
  }
  worker.onerror=event=>{event.preventDefault();disableWorker()}
 }catch{disableWorker()}
 }
 openWorker()
 async function decode(file,packed){
  if(serial&&!worker)openWorker()
  if(worker){
   let timer
   try{
    return await new Promise((resolve,reject)=>{
     waiting.set(file,{resolve,reject})
     timer=setTimeout(disableWorker,20000)
     worker.postMessage({file,packed})
    })
   }catch{}finally{clearTimeout(timer);waiting.delete(file)}
  }
  if(cfg.worker){
   try{
    const bundled=await import('./'+cfg.decoder+cfg.worker)
    return (await bundled.decoder).decompress(packed)
   }catch{}
  }
  const mod=await import('./'+cfg.decoder+'decoder/index.js')
  return (await mod.default).decompress(packed)
 }
 window.takeCore=file=>{
  const entry=pending.get(file)
  // Keep a rejected promise for engine retries so a failed chunk never
  // silently turns into a full uncompressed download.
  if(!entry)return Promise.reject(Error('资源不可用'))
  return entry.then(bytes=>{pending.delete(file);return bytes})
 }
 window.readCore=file=>window.takeCore(file).then(bytes=>new Response(bytes,{headers:{
  'Content-Type':file.endsWith('.wasm')?'application/wasm':'application/octet-stream'
 }}))
 progress()
 for(const [file,spec] of Object.entries(cfg.chunks))pending.set(file,core(file,spec))
 const fieldActive=new Map()
 let later=[],fieldBytes=0
 const primary=Promise.all(Array.from(pending.values(),job=>job.then(()=>{})))
 if(cfg.field){
  let connect,broken=false
  const engine=new Promise(resolve=>{connect=resolve})
  const notice=document.createElement('button')
  notice.id='fieldNotice'
  const tools=document.querySelector('#tools'),stage=document.querySelector('#stage')
  let timer,waitingForMatch=false
  function update(){
   const n=fieldBytes+Array.from(fieldActive.values()).reduce((a,b)=>a+b,0)
   const pct=Math.min(99,Math.floor(n*100/cfg.field.size))+'%'
   notice.disabled=!broken
   notice.textContent=broken?(waitingForMatch?'地图准备失败，点此重新加载':'对局资源重试'):
    fieldBytes===cfg.field.size?'准备地图…':(waitingForMatch?'正在下载对局资源 ':'对局 ')+pct
  }
  function display(){
   update()
   if(waitingForMatch)stage.append(notice)
   else tools.prepend(notice)
   if(!broken&&!timer)timer=setInterval(update,300)
  }
  notice.onclick=()=>{if(broken)location.reload()}
  const status=window.squadField={connect(runtime){connect(runtime);allowField?.()},ready:false,
   show(){if(!status.ready){waitingForMatch=true;display()}},
   finish(ok){
    clearInterval(timer)
    if(ok)notice.remove()
    else{broken=true;waitingForMatch=true;display()}
   }
  }
  primary.then(()=>{if(!status.ready&&tools&&!waitingForMatch)display()},()=>{})
  Promise.all([primary,core('field.pck',cfg.field,true),engine]).then(([,raw,runtime])=>{
   runtime.copyToFS('/field.pck',raw.buffer)
   status.ready=true;clearInterval(timer);notice.remove()
   stages.field=performance.now()
  }).catch(e=>{broken=true;clearInterval(timer);update();console.error(e)}).finally(()=>worker?.terminate())
 }
 let turn=0
 async function run(){
  while(!failed&&queues.some(q=>q.length)){
   const queue=queues[turn++%queues.length]
   if(queue.length)await queue.shift()()
  }
  // Reserve bandwidth for the last lobby blocks, then overlap match data with startup.
  await lobbyDownloaded
  while(!failed&&later.length)await later.shift()()
 }
 primary.then(()=>{
  if(!cfg.field)worker?.terminate()
  stages.decoded=performance.now()
  if(!launchLobby.stopped)tip.textContent='资源已就绪，正在启动游戏…'
 },e=>{
  failed=true;beginField()
  clearInterval(ticker)
  for(const ctrl of requests)ctrl.abort()
  disableWorker()
  console.error(e)
  if(e.stage==='decode')launchLobby.fail('解压组件启动失败，请重试启动','重试启动')
  else if(complete)launchLobby.fail('资源准备失败，请重试启动','重试启动')
  else launchLobby.fail('资源下载中断，已保存的部分可继续使用','继续下载')
 })
 for(let i=0;i<6;i++)run()
})()
