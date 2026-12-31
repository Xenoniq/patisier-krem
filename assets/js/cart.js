const form=$('#send'),money=n=>n.toLocaleString('ru-RU')+' ₽'
const today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
form.elements.day.min=today()
form.elements.phone.defaultValue=sessionStorage.demoPhone||'+7 900 000-00-00'
function stageOrder(items,last,origin){
 if(!cart.length){
  items.innerHTML=`<div class="pastryScene"><div class="stillLife" aria-hidden="true"><i></i><i></i><i></i><i></i><div class="porcelain"></div></div>
  <div><small>${last?'Спасибо за заказ':'Корзина пока пуста'}</small><h2>Какой торт<br><em>подать?</em></h2><a class="btn" href="catalog.html">Выбрать торт　→</a></div></div>
  <h2>Попробуйте эти вкусы</h2><div class="picks"></div>`
  for(const i of [0,1,3]){
   const item=catalog[i],b=document.createElement('button')
   b.innerHTML=`<img src="${item.img}" alt=""><span>${item.name}<small>${money(item.price)}　＋</small></span>`
   b.onclick=()=>product(i)
   $('.picks').append(b)
  }
  return
 }
 const arrival=sessionStorage.cakeArrival
 delete sessionStorage.cakeArrival
 const visible=cart.slice(-5)
 const stack=$('.treats')
 stack.replaceChildren()
 visible.forEach((entry,k)=>{
  const src=catalog.find(c=>entry.name.split(' · ')[0]===c.name)?.img||'assets/images/cake.webp'
  const img=miniature(src)
  if(entry.uid){
   img.style.clipPath='none'
   cakeData(entry.uid).then(data=>{if(data)img.src=data.thumb})
  }
  const n=visible.length
  img.style.left=(50+(k-(n-1)/2)*Math.min(33,65/Math.max(1,n-1)))+'%'
  img.style.bottom=(n>=3 && k%2===1?16:0)+'%'
  img.style.width=(n===1?51:n===2?43:n===3?37:31)+'%'
  img.style.zIndex=k%2===1?1:2
  stack.append(img)
  if(quietMotion.matches)return
  const newest=k===n-1
  if(origin&&!newest)return
  const settle=()=>{
   if(!img.isConnected)return
   img.style.visibility=''
   img.animate([{translate:'0 0'},{translate:'0 6%'},{translate:'0 -5%'},{translate:'0 0'}],310)

  }
  if(origin){
   img.style.visibility='hidden'
   const fly=url=>flyCake(url,origin,img.getBoundingClientRect(),true).then(settle)
   if(entry.uid)cakeData(entry.uid).then(data=>fly(data?.thumb||src))
   else fly(src)
  }else if(arrival&&newest){
   img.animate([{translate:arrival?'100% -180%':'0 -170%',rotate:'16deg',opacity:0},{opacity:1,offset:.25},{translate:'0 0',rotate:'0deg'}],{duration:600,delay:arrival?60:k*110,fill:'backwards',easing:'cubic-bezier(.4,0,.78,.42)'}).finished.then(settle)
  }
 })
}
function renderBag(origin){
 const last=JSON.parse(localStorage.lastKrem||'null')
 if(last){
  $('#receipt').innerHTML='<h3>Ждёт подтверждения</h3><span></span>'
  $('#receipt span').textContent='Заказ № '+last.id+' · '+last.total+' · '
  const pickupNode=document.createElement('span')
  pickupInfo(pickupNode,last)
  $('#receipt span').append(pickupNode)
  $('#receipt').insertAdjacentHTML('beforeend',contactButtons(last.id))
  demoOrder($('#receipt'),last)
 }
 $('.orderSide').hidden=!cart.length
 $('.columns').style.display=cart.length?'':'block'
 const items=$('#items')
 items.innerHTML=''
 stageOrder(items,last,origin)
 for(const key of new Set(cart.map(x=>x.uid||x.name))){
  const group=cart.filter(x=>(x.uid||x.name)===key),name=group[0].name,item=catalog.find(x=>x.name===name.split(' · ')[0])
  const line=document.createElement('div')
  line.className='cakeRow'
  line.innerHTML='<img alt=""><div><h3></h3><p></p><strong></strong><button aria-label="Убрать один">−</button>　'+group.length+'　<button aria-label="Добавить один">+</button></div>'
  line.querySelector('img').src=item?.img||'assets/images/cake.webp'
  line.querySelector('h3').textContent=name.split(' · ')[0]
  line.querySelector('p').textContent=name.split(' · ').slice(1).join(' · ')||'1,2 кг'
  line.querySelector('strong').textContent=money(group.length*group[0].price)
  line.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   if(form.dataset.busy)return
   if(i)cart.push(group[0]);else cart.splice(cart.indexOf(group[0]),1)
   if(!i&&group.length===1&&group[0].uid)cakeData(group[0].uid,null)
   save();renderBag(i?b.getBoundingClientRect():null)
  })
  if(group[0].uid){
   const x=group[0],text=line.querySelector('p')
   text.textContent+=' · Предварительно'+(x.note?'\n'+x.note:'')
   text.style.cssText='white-space:pre-line;overflow-wrap:anywhere'
   const pic=line.querySelector('img')
   pic.style.cssText='border-radius:0;object-fit:contain;aspect-ratio:1'
   pic.removeAttribute('src')
   cakeData(x.uid).then(data=>{
    if(!data){text.textContent+=' · Эскиз недоступен в этом браузере';return}
    pic.src=data.thumb
    if(data.refs.length){
     const strip=document.createElement('div')
     strip.className='refStrip'
     for(const src of data.refs){
      const link=document.createElement('button')
      link.innerHTML='<img alt="Открыть фото">'
      link.querySelector('img').src=src
      link.onclick=()=>{modal('<img alt="Фото для заказа" style="width:100%">');$('#body img').src=src}
      strip.append(link)
     }
     text.after(strip)
    }
   })
  }
  items.append(line)
 }
 $('#sum').textContent=money(cart.reduce((s,x)=>s+x.price,0))
}
renderBag()
addEventListener('pageshow',e=>{if(!e.persisted)return;cart=JSON.parse(localStorage.krem||'[]');save();renderBag()})
form.onsubmit=async e=>{
 e.preventDefault()
 if(form.dataset.busy||!cart.length)return
 const fields=Object.fromEntries(new FormData(form)),error=form.querySelector('[role=alert]')
 if(!/^[78]\d{10}$/.test(fields.phone.replace(/\D/g,'')))return error.textContent='Укажите номер с кодом +7 или 8 и ещё 10 цифрами.'
 if(Date.parse(fields.day+'T'+fields.time+':00+03:00')<=Date.now())return error.textContent='Выберите будущее время по Москве.'
 const btn=form.querySelector('button')
 error.textContent='';form.dataset.busy='1';btn.disabled=true;btn.textContent='Сохраняем…'
 const id=sessionStorage.orderKey||crypto.randomUUID()
 sessionStorage.orderKey=id
 try{
  const attachments={}
  for(const x of cart){
   if(!x.uid||attachments[x.uid])continue
   const data=await cakeData(x.uid)
   if(!data||data.refs.length!==x.count){error.textContent='Не удалось найти фотографии. Соберите торт заново в этом браузере.';return}
   attachments[x.uid]=data.refs
  }
  const result={
   id:id.slice(0,8).toUpperCase(),
   pickup:fields.day.split('-').reverse().join('.')+' в '+fields.time+' · '+fields.place,
   total:money(cart.reduce((sum,x)=>sum+x.price,0)),
   lines:cart.map(x=>x.name+' · '+money(x.price)),note:fields.note.trim(),state:0
  }
  result.owner=sessionStorage.demoPhone||fields.phone.replace(/[^0-9]/g,"").replace(/^8/,"7")
  const previous=orderHistory().filter(x=>x.id!==result.id)
  localStorage.lastKrem=JSON.stringify(result)
  try{localStorage.kremHistory=JSON.stringify([result,...previous].slice(0,30))}catch{}
  delete sessionStorage.orderKey
  for(const uid of Object.keys(attachments))cakeData(uid,null)
  cart=[];save();form.reset();renderBag();window.scrollTo(0,0)
 }catch{error.textContent='Не удалось сохранить заказ в браузере. Проверьте данные и повторите попытку.'}
 finally{delete form.dataset.busy;btn.disabled=false;btn.textContent='Заказать'}
}

{
 const place=document.querySelector('#send select[name="place"]')
 const map=document.getElementById('pickupMap')
 function syncPickupMap(){
  map.href=place.selectedOptions[0].dataset.map
  map.textContent='На карте · '+place.value+' ↗'
 }
 place.addEventListener('change',syncPickupMap)
 place.form.addEventListener('reset',()=>setTimeout(syncPickupMap,0))
 window.addEventListener('pageshow',syncPickupMap)
 syncPickupMap()
}
