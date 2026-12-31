const scenes=[...document.querySelectorAll('section')],links=['home','build','taste','decor','finish','catalog']
$('#home').insertAdjacentHTML('beforeend','<div id="finish" style="position:absolute;top:80%"></div>')
$('nav').onclick=()=>$('nav').classList.remove('show')
const pos=i=>(i%2*100)+'% '+(i>1?100:0)+'%'
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),step=(t,a,b)=>ease((t-a)/(b-a))
const stage=$('.stage'),art=$('#art'),next=$('#next'),head=$('header')
const fields=['','Pistache','Framboise','Décor',''].map((name,i)=>{
 const b=document.createElement('div')
 b.className='backdrop'
 b.innerHTML=name?`<span class="script">${name}</span><svg viewBox="0 0 1400 900" preserveAspectRatio="none"><path d="${i===2?'M1500 -80 C1370 290 460 180 910 502 S1510 735 970 980':'M30 -70 C-160 240 1020 230 520 520 S-20 830 510 990'}" fill="none" stroke="${i===2?'#a58043':'#f5cb89'}" stroke-width="1.25" opacity=".58" pathLength="1" stroke-dasharray="1"/></svg>`:''
 stage.insertBefore(b,art)
 $('aside').insertAdjacentHTML('beforeend','<a aria-label="Раздел '+(i+1)+'" href="#'+links[i]+'"></a>')
 return b
})
const dots=[...document.querySelectorAll('aside a')]
function sprite(kind,index,z,w=1){
 const el=document.createElement('div')
 el.className=kind
 Object.assign(el.style,{backgroundPosition:pos(index),zIndex:z,width:w*100+'%',height:w*100+'%',left:(1-w)*50+'%',top:(1-w)*50+'%'})
 art.append(el)
 return (x,y,s,r=0,a=1,h=s)=>{
  if(a<.002){el.style.opacity=0;return}
  el.style.opacity=clamp(a)
  el.style.transform='translate3d('+x*100/w+'%,'+y*100/w+'%,0) rotate('+r+'deg) scale('+s/w+','+h/w+')'
 }
}
const shade=sprite('shade',0,1),stand=sprite('foundation',1,2,1.45),shell=sprite('foundation',0,15),topShadow=sprite('shade',0,16)
const disks=[0,2,1,2,0].map((n,i)=>sprite('slice',n,5+i))
const bits=Array.from({length:24},(_,i)=>sprite(i%4===0?'glint':'fruit',i%6===1?0:i%7===0?3:2,i%3?34:3,.16))
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-aspect-ratio:1/1),(max-width:700px)')
const crown=[]
function topping(kind,id,x,y,w,r,z,delay){
 crown.push({draw:sprite(kind,id,z,w),x,y,w,r,delay})
}
for(let j=0;j<16;j++){
 const theta=j*Math.PI/8,depth=Math.sin(theta),x=.34*Math.cos(theta),y=-.172+.166*depth
 const berry=j%2===0,z=50+Math.round(depth*15)
 topping('shade',0,x,y,.185,0,z-2,.39+j*.01)
 topping('fruit',berry?0:1,x,y-(berry?.064:.078),berry?.163:.205,berry?Math.sin(j*4)*24:0,z,.24+(berry?.32:0)+depth*.07+.035*Math.cos(j))
 if(j%4===0)topping('fruit',3,x*.88+.045,y-.058,.16,j*22-50,z-1,.69)
}
topping('foundation',3,-.08,-.405,.39,-22,27,.56)
topping('foundation',3,.14,-.38,.32,20,28,.62)
topping('medallion',0,.01,-.244,.26,-6,49,.78)
for(let j=0;j<16;j++){
 const a=j*2.4
 topping('fruit',2,.244*Math.cos(a),-.19+.112*Math.sin(a),.04+j%3*.011,j*72,31,.46+j*.016)
}
function render(t){
 const mobile=narrow.matches
 const i=Math.round(t)
 head.classList.toggle('solid',scrollY>45)
 stage.classList.toggle('dark',i%2===1)
 next.href='#'+links[i+1]
 fields.forEach((b,j)=>{
  let d=j-t
  b.style.transform='translate3d(0,'+d*99.94+'%,0)'
  if(b.firstChild&&Math.abs(d)<1){
    b.firstChild.style.transform='translateX('+d*15+'%)'
    b.lastChild.firstChild.style.strokeDashoffset=1-step(t,j-.74,j+.21)
  }
  dots[j].classList.toggle('active',i===j)
  let s=scenes[j]
  s.style.opacity=1-step(Math.abs(d),.14,mobile?.39:.35)
  s.style.transform='translate3d(0,calc(-50% + '+d*(mobile?44:78)+'svh),0)'
  s.inert=i!==j;s.style.pointerEvents=i===j?'auto':'none'
 })
 const a=step(t,.12,.87),b=step(t,1.14,1.86),c=step(t,2.14,2.86),d=step(t,3.14,3.93)
 const open=step(t,.24,.89)*(1-step(t,1.12,1.92))
 const cross=Math.sin(Math.PI*t)**2
 const land=step(t,3.58,3.9)
 const bounce=Math.sin(Math.PI*clamp((t-3.90)*10))
 const x=mobile?50:71-43*a+43*b-43*c+42*d
 const y=(mobile?67:48)+cross*(mobile?3:8)-open*2+3*b-4*c-(mobile?4:8)*d+(mobile?6:11)*land-.65*bounce
 const zoom=1-.23*open+.08*b-.04*c-.14*d-.075*cross
 art.style.transform='translate3d('+x+'vw,'+y+'svh,0) translate(-50%,-50%) scale('+zoom+') rotate('+((a*(1-a)-b*(1-b)+c*(1-c))*19)+'deg)'
 const leave=step(t,0,.32),arrive=step(t,3.21,3.82)
 const table=1-leave+arrive
 const baseY=.425+.9*leave*(1-arrive)+.28*arrive*(1-land)+bounce*.018
 stand(0,baseY,1.43,0,table)
 shade(0,baseY+.49,1.22,0,.56*table,.15)
 const cover=1-step(t,.13,.34)+step(t,2.18,2.47)
 shell(0,0,1.05,0,cover)
 topShadow(0,-.135,.83,0,.22*cover,.39)
 disks.forEach((draw,j)=>{
  const k=j-2,spread=step(t,.19+(4-j)*.048,.82+j*.03)*(1-step(t,1.09+j*.06,1.62+j*.074))
  const yy=-k*(.105+spread*.236)+(j%2?.052:0)
  draw(.067*Math.sin(j*4+t*2)*spread,yy,1,spread*Math.sin(j*5+1)*6,1-cover,.82+.12*spread)
 })
 crown.forEach(({draw,x,y,w,r,delay})=>{
  const lift=step(t,.015+(1-delay)*.17,.41+(1-delay)*.23)
  const fall=step(t,2.06+delay*.66,2.36+delay*.79)
  const flight=lift*(1-fall)
  draw(x+flight*(x*1.6+.12*Math.cos(r)),y-flight*(.94+delay*.64),w*(1+.18*flight),r+flight*(x*160+20),1-step(flight,.34,.92),w===.185?w*.36:w)
 })
 bits.forEach((draw,j)=>{
  const u=j/24*Math.PI*2+t*.62,rad=.58+(j%5)*.069
  const spread=step(t,.18,.7)*(1-step(t,3.06,3.72))
  const v=rad*(.58+.42*spread)
  const size=j%4===0?.016:j%6===1?.155:.047+j%3*.028
  draw(Math.cos(u)*v,Math.sin(u)*v*(.8+.48*open)-.17*(1-spread),size,t*94+j*28,spread)
 })
}
let current=0,frame=0,height=0
function animate(){
 const target=clamp(scrollY/height/4)*4
 const diff=target-current
 current=reduced.matches||Math.abs(diff)<.00025?target:current+diff*.165
 render(reduced.matches?Math.round(current):current)
 frame=current===target?0:requestAnimationFrame(animate)
}
function wake(){if(!frame)frame=requestAnimationFrame(animate)}
function resize(){height=$('#home').offsetHeight/5;wake()}
addEventListener('scroll',wake,{passive:true});addEventListener('resize',resize);resize()

// Remove residual low-alpha matte from the sprite sheets before scaling.
for(const [kind,file] of [['foundation','base'],['fruit','decor'],['slice','layers']]){
 const img=new Image()
 img.onload=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=img.width;canvas.height=img.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(img,0,0)
  const pixels=ctx.getImageData(0,0,img.width,img.height)
  for(let i=3;i<pixels.data.length;i+=4)
   pixels.data[i]=(pixels.data[i]-38)*255/217
  ctx.putImageData(pixels,0,0)
  canvas.toBlob(blob=>{
   if(!blob)return
   const url=URL.createObjectURL(blob)
   document.querySelectorAll('#art .'+kind).forEach(el=>el.style.backgroundImage='url('+url+')')
  })
 }
 img.src='assets/images/'+file+'.webp'
}
