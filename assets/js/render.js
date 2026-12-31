const view=$('#cakeView'),ctx=view.getContext('2d')
const artCache={}
function asset(url){
 if(!artCache[url]){
  const image=new Image()
  image.onload=()=>{if(typeof design!=='undefined')paint()}
  image.src=url
  artCache[url]=image
 }
 return artCache[url]
}
const cutURL=i=>'assets/images/builder/cut-'+String(i).padStart(2,'0')+'.webp'
const sprites={}
for(const file of ['decor']){
 const sheet=new Image()
 sheet.onload=()=>{
  for(let i=0;i<4;i++){
   const tile=document.createElement('canvas')
   tile.width=tile.height=sheet.width/2
   const t=tile.getContext('2d')
   t.drawImage(sheet,-tile.width*(i%2),-tile.width*Math.floor(i/2))
   const px=t.getImageData(0,0,tile.width,tile.height)
   for(let j=3;j<px.data.length;j+=4)px.data[j]=(px.data[j]-39)*255/216
   t.putImageData(px,0,0)
   sprites[file+i]=tile
  }
  if(typeof design!=='undefined')paint()
 }
 sheet.src='assets/images/'+file+'.webp'
}
function sprite(key,x,y,w,angle=0,h=w){
 const tile=sprites[key]
 if(!tile)return
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(tile,-w/2,-h/2,w,h);ctx.restore()
}
const grain=document.createElement('canvas')
grain.width=grain.height=200
const g=grain.getContext('2d'),pixels=g.createImageData(200,200)
for(let j=0;j<pixels.data.length;j+=4){
 const v=Math.random()>.5?255:0
 pixels.data.set([v,v,v,Math.random()*24],j)
}
g.putImageData(pixels,0,0)
const texture=ctx.createPattern(grain,'repeat')
function ellipse(x,y,w,h,fill){
 ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
}
function grad(x,y,u,v,stops){
 const value=ctx.createLinearGradient(x,y,u,v)
 stops.forEach(([at,c])=>value.addColorStop(at,c))
 return value
}
function tint(hex,f){
 return 'rgb('+hex.match(/../g).map(n=>Math.round(f>1?255-(255-parseInt(n,16))*(2-f):parseInt(n,16)*f)).join(',')+')'
}
let spread=0,zoom=1,corner=0,coat='f7dfb4',pop=1,frame
function transitionCake(bounce=false){
 cancelAnimationFrame(frame)
 const from=[spread,zoom,corner,pop],to=[openCake?1:0,[.68,.84,.94,1,1.09,1.16][design.size],design.shape===1?1:0,1]
 if(bounce)from[3]=0
 const start=performance.now(),old=coat.match(/../g).map(n=>parseInt(n,16)),next=colors[design.color][1].match(/../g).map(n=>parseInt(n,16))
 function step(now){
  const t=quietMotion.matches?1:Math.min(1,(now-start)/690),a=t*t*(3-2*t)
  ;[spread,zoom,corner,pop]=from.map((n,i)=>n+(to[i]-n)*a)
  coat=old.map((n,i)=>Math.round(n+(next[i]-n)*a).toString(16).padStart(2,'0')).join('')
  paint()
  if(t<1)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function cakePart(y,height,color,layer){
 const r=310-23*corner,ry=(129-4*corner)*(1-.65*spread)
 const wobble=x=>Math.sin(11*x+y*.006)*1.5+Math.sin(35*x)*.66+Math.sin(73*x)*.44
 const edge=x=>wobble(x)+ry*((1-corner)*Math.sqrt(Math.max(0,1-x*x))+corner*(x<.48?.48+(x+1)*.52/1.48:1-(x-.48)*1.48/.52))
 const side=new Path2D(),top=new Path2D()
 for(let j=0;j<=140;j++){
  const x=j/70-1
  side.lineTo(x*r,y+edge(x));top.lineTo(x*r,y+edge(x))
 }
 for(let j=140;j>=0;j--){
  const x=j/70-1
  side.lineTo(x*(r+2.2),y+height+edge(x)+Math.sin(20*x)*1.3);top.lineTo(x*r,y-edge(-x))
 }
 side.closePath();top.closePath()
 const shade=grad(-r,0,r,0,[[0,tint(color,.74)],[.14,tint(color,1.05)],[.45,tint(color,1.12)],[.735,tint(color,.98)],[.745,tint(color,.98-.24*corner)],[.9,tint(color,.76)],[1,tint(color,.6)]])
 ctx.fillStyle=shade;ctx.fill(side)
 if(layer===undefined){
  const cream=asset(cutURL(20))
  if(cream.naturalWidth){
   ctx.save();ctx.clip(side);ctx.globalCompositeOperation='multiply';ctx.globalAlpha*=.71
   const width=Math.ceil(r)+4
   const wrap=document.createElement('canvas')
   wrap.width=width*2;wrap.height=560
   const brush=wrap.getContext('2d',{alpha:false})
   brush.fillStyle='#fff';brush.fillRect(0,0,wrap.width,wrap.height)
   for(let j=0;j<wrap.width;j++){
    const x=Math.min(1,Math.max(-1,(j-width+.5)/r))
    const u=(1-corner)*Math.asin(x)/Math.PI+corner*x*.5
    brush.drawImage(cream,309+u*600,6,1.5,605,j,Math.round(140+edge(x))-5,1,height+12)
   }
   ctx.drawImage(wrap,-width,y-140)
   ctx.restore()
  }
  ctx.save();ctx.clip(side)
  ctx.strokeStyle='#fffae76b';ctx.lineWidth=7;ctx.stroke(top)
  ctx.restore()
 }
 if(layer!==undefined){
  const img=asset(cutURL(design.fill))
  if(img.naturalWidth){
   ctx.save();ctx.clip(side)
   const sw=img.width,sh=img.height
   for(let j=0;j<150;j++){
    const x=j/75-1
    ctx.drawImage(img,sw*(.085+.75*j/150),sh*(.225+layer*.126),sw*.75/150,sh*.126,x*r-1,y+edge(x)-4,2*r/150+2,height+10)
   }
   ctx.fillStyle=grad(-r,0,r,0,[[0,'#39160377'],[.22,'#fff5cc12'],[.62,'#421b0004'],[1,'#39160399']]);ctx.fill(side);ctx.restore()
  }
 }
 ctx.fillStyle=texture;ctx.fill(side)
 ctx.fillStyle=grad(-r,y-ry,r,y+ry,[[0,tint(color,1.48)],[.56,tint(color,1.15)],[1,tint(color,.89)]])
 ctx.fill(top)
 const jam=(layer===1||layer===3)&&[4,6,7,8,10,12].includes(design.fill)
 const surface=asset(cutURL(layer===undefined?21:jam?23:layer%2?21:22))
 if(surface.naturalWidth){
  ctx.save();ctx.clip(top)
  ctx.globalAlpha*=layer===undefined?.84:jam?.7:.64
  ctx.globalCompositeOperation=jam?'source-over':'multiply'
  ctx.drawImage(surface,-r-3,y-ry-3,2*r+6,2*ry+6)
  ctx.restore()
 }
 ctx.fillStyle=texture;ctx.fill(top)
 ctx.lineWidth=2;ctx.strokeStyle='#fff8dc65';ctx.stroke(top)
}
function decorate(y){
 const parts=design.decor
 if(!parts.length)return
 const list=[]
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9+.045*Math.sin(j*4),depth=Math.sin(a),s=1+corner*(1/Math.max(Math.abs(depth),Math.abs(Math.cos(a)))-1)
  const step=(j+.11*Math.sin(j*4))*4/18,idx=Math.floor(step),f=step-idx
  const points=[[1,-.48],[.48,1],[-1,.48],[-.48,-1],[1,-.48]]
  const coord=k=>points[idx][k]*(1-f)+points[idx+1][k]*f
  const x=Math.cos(a)*229*(1-corner)+coord(0)*217*corner
  const py=y+(depth*92*(1-corner)+coord(1)*91*corner)*(1-.65*spread)
  const kind=parts[j%parts.length]
  const lift=(1-pop)*(170+(j%4)*52)
  list.push({x:x+Math.sin(j*7.7)*10,py:py+6*Math.cos(j*2.7),kind,j,lift})
 }
 list.sort((a,b)=>a.py-b.py)
 for(const {x,py,kind,j,lift} of list){
  ctx.save();ctx.globalAlpha=pop
  ctx.save();ctx.translate(x+10,py+5);ctx.scale(1,.38)
  const contact=ctx.createRadialGradient(0,0,0,0,0,63)
  contact.addColorStop(0,'#49200c8a');contact.addColorStop(1,'#58220500')
  ellipse(0,0,63,63,contact);ctx.restore()
  ctx.translate(x,py-lift)
  const scale=1+.1*Math.sin(j*11)+.09*(py-y)/100
  ctx.scale(scale,scale)
  ctx.shadowColor='#43200a45';ctx.shadowBlur=8;ctx.shadowOffsetX=5;ctx.shadowOffsetY=6
  if(kind===0)sprite('decor0',0,-32,88,Math.sin(j*6.9)*.6)
  if(kind===1)sprite('decor1',0,-42,110,Math.sin(j)*.15)
  if(kind===2)for(let k=0;k<4;k++)sprite('decor2',Math.sin(k*7+j)*29,-10-k*5,45,k*2+j)
  if(kind===3){
   ctx.rotate(Math.sin(j*7)*.45)
   ctx.fillStyle=grad(-30,0,30,0,[[0,'#2e160c'],[.3,'#925235'],[.45,'#522314'],[1,'#321609']])
   ctx.fillRect(-22,-88,45,89);ctx.strokeStyle='#ae7754';ctx.lineWidth=2;ctx.strokeRect(-18,-84,36,36);ctx.strokeRect(-18,-44,36,36)
  }
  if(kind===4){
   ctx.rotate(j*3)
   for(let k=0;k<7;k++){
    ctx.rotate(.898)
    ellipse(0,19,14,24,grad(0,0,12,44,[[0,'#b14659'],[.65,'#fba9aa'],[1,'#ffddcd']]))
   }
   ellipse(0,0,10,10,'#da9130')
  }
  if(kind===5)for(let k=0;k<3;k++){
   const x=k*22-20,r=11+k*4
   const pearl=ctx.createRadialGradient(x-6,-r-7,1,x,-r,r)
   pearl.addColorStop(0,'#fff');pearl.addColorStop(.4,'#ffda7e');pearl.addColorStop(1,'#875021')
   ellipse(x,-r,r,r,pearl)
  }
  if(kind===6)sprite('decor3',0,-22,85,j*.8)
  ctx.restore()
 }
 if(parts.includes(2)){
  ctx.save();ctx.globalAlpha=pop
  for(let n=0;n<47;n++){
   const a=2.4*n,d=146+Math.sin(n*7.2)*45
   sprite('decor2',d*Math.cos(a),y+d*.39*Math.sin(a)*(1-.65*spread),9+n%8,a)
  }
  ctx.restore()
 }
}
function paint(){
 ctx.clearRect(0,0,1200,1180)
 ctx.save();ctx.translate(600,600);ctx.scale(zoom*(1-.21*spread),zoom*(1-.21*spread))
 const base=130+spread*223
 const shadow=ctx.createRadialGradient(0,0,0,0,0,425)
 shadow.addColorStop(0,'#46200e70');shadow.addColorStop(1,'#66290500')
 ctx.save();ctx.translate(0,base+112);ctx.scale(1,.31);ellipse(0,0,425,425,shadow);ctx.restore()
 ellipse(0,base+18,409,169,'#a77334');ellipse(0,base+11,412,170,'#e6d6b8')
 ellipse(0,base,412,170,grad(-350,0,360,0,[[0,'#f9edd8'],[.45,'#fffef4'],[1,'#d9c5aa']]))
 ctx.strokeStyle='#bc914c';ctx.lineWidth=3;ctx.stroke()
 ellipse(0,base,388,153,'#fff8e9')
 const portion=zoom<.84 ? .61+.29*(zoom-.68)/.16 : 1-.10*Math.max(0,(.94-zoom)/.10)
 ctx.translate(0,base*(1-portion))
 ctx.scale(portion,portion)
 if(corner<.5)ellipse(0,base+11,328,128,'#5a331b29')
 ctx.save();ctx.globalAlpha=1-spread
 ctx.shadowColor='#51251170';ctx.shadowBlur=30;ctx.shadowOffsetX=16;ctx.shadowOffsetY=9
 const bottom=310-23*corner
 ctx.beginPath()
 if(corner>.5){
  ctx.moveTo(-bottom,base+60);ctx.lineTo(bottom*.48,base+125);ctx.lineTo(bottom,base-60);ctx.lineTo(-bottom*.48,base-125);ctx.closePath()
 }else ctx.ellipse(0,base,bottom,126,0,0,Math.PI*2)
 ctx.fillStyle='#95663d';ctx.fill();ctx.restore()
 if(spread<.998){
  ctx.save();ctx.globalAlpha=Math.min(1,(1-spread)*4);cakePart(base-265,265,coat);ctx.restore()
 }
 if(spread>.001){
  ctx.save();ctx.globalAlpha=Math.min(1,spread*4)
  const palette=['ebc288','c98b46','b76a2e','ca8643','ffe0aa','f7d180','efa3a4','ffd48c','992039','dda3b4','f7e7cf','72391f','542818','592518','d4aa74','cf9757','c99252','efd6ab','dcb278']
  for(let i=4;i>=0;i--)cakePart(base-53-(4-i)*(53+spread*112),53,i%2?['fff2cf','fff0ce','e2aa73','fff4d6','dd354a','fff4bd','f48581','e98a69','ffe6df','95487b','e84e59','c88634','8d2033','9c5f44','f1ddbf','f2c489','f5d199','fff2df','704027'][design.fill]:palette[design.fill],i)
  ctx.restore()
 }
 decorate(base-265-spread*448)
 ctx.restore()
}
