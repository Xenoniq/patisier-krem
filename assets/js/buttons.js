(()=>{
 const selector='.btn,.bag,#panel .action,.orderContacts a,.memberLink,#prevStep,#refJump,#layersBtn,.chatTop summary,.filters button,.errorLinks a,.controls button,.cakeRow button:not(.refStrip button),.tasteCard>button,.close'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active,down,frame,x,y
 let started=0
 function clear(){
  cancelAnimationFrame(frame);frame=0
  active?.classList.remove('lit','held')
  active=null;down=null
 }
 function paint(){
  frame=0
  if(!active)return
  const r=active.getBoundingClientRect()
  active.style.setProperty('--shineX',Math.max(0,Math.min(x-r.left,r.width))+'px')
  active.style.setProperty('--shineY',Math.max(0,Math.min(y-r.top,r.height))+'px')
 }
 function track(e){
  if(!e.isPrimary||reduced.matches)return
  if(down==null){
   if(e.pointerType==='touch'&&e.type!=='pointerdown')return
   const target=e.target.closest?.(selector)
   if(target!==active)clear()
   if(!target||target.disabled)return
   active=target;active.classList.add('lit')
  }
  x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(paint)
 }
 document.addEventListener('pointermove',track,{passive:true})
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  track(e)
  if(!active)return
  down=e.pointerId
  started=performance.now()
  active.classList.add('held')
 },{passive:true})
 document.addEventListener('pointerup',e=>{
  if(e.pointerId!==down)return
  const el=active
  clear()
  if(el.isConnected&&!reduced.matches)el.animate([{filter:'brightness(1.16)'},{filter:'brightness(1)'}],{duration:380,easing:'ease-out'})
 })
 document.addEventListener('touchmove',e=>{
  if(down!=null&&e.touches.length===1&&performance.now()-started>280&&e.cancelable)e.preventDefault()
 },{passive:false})
 document.addEventListener('pointercancel',clear)
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&down==null)clear()})
 window.addEventListener('blur',clear)
 window.addEventListener('pagehide',clear)
})()
