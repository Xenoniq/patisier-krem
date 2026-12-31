const short=['Молочная девочка','Наполеон','Медовик со сгущёнкой','Медовик на сметане','Птичка-клубничка','Творожный с ананасом','Сметанный с клубникой','Малина и персик','Красный бархат','Йогуртовый','Павлова','Сникерс','Шоколадный','Прага','Меренга с орехом','Киевский','Эстерхази','Воздушно-ореховый','Бисквитный']
const optionsByCake=[[7,9,14,17],[12,13,18],[0,1,3,18],[4,6,7,10],[2,11,14,15,16],[4,9,10],[8],[0,5,17],[5,7,9],[8,12,13],[1,3,10,14],[11,12,16,18]]

function chosenFilling(i){
 const n=Number(document.querySelector('#flavor')?.value||-1)
 return optionsByCake[i].includes(n)?' · Начинка: '+short[n]:''
}
const $=s=>document.querySelector(s)
const names=['Фисташка и малина','Шоколадный трюфель','Ваниль и инжир','Малина и роза'],prices=[5900,5700,5900,5800],details=['Фисташковый бисквит, малиновое конфи и сливочный крем','Шоколадный бисквит, ганаш и хрустящее пралине','Ванильный бисквит, маскарпоне и свежий инжир','Крем с ароматом розы, малина и миндальный бисквит']
let cart=JSON.parse(localStorage.krem||'[]')
function save(){localStorage.krem=JSON.stringify(cart);$('#count').textContent=cart.length}save()
function modal(html){$('dialog').classList.remove('viewer');$('#body').innerHTML=html;$('dialog').showModal()}
function photo(i){return '<div class="photo" style="background-position:'+pos(i)+'"></div>'}
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)')
function miniature(src){
 const img=new Image()
 img.alt=''
 img.src=src
 img.className='petitCake'
 return img
}
async function flyCake(src,from,to,drop=false){
 if(quietMotion.matches||!from||!to)return
 const x=from.left+from.width/2,y=Math.max(95,Math.min(innerHeight-40,from.top+from.height/2))
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y
 const img=miniature(src)
 img.style.cssText=`position:fixed;z-index:2147483646;left:${x-50}px;top:${y-50}px;width:100px;height:100px;pointer-events:none`
 document.body.append(img)
 const end=drop?to.width/100:.24
 const frame=(u,v,s,r)=>({transform:`translate(${u}px,${v}px) scale(${s}) rotate(${r}deg)`})
 try{
  await img.animate([
   {...frame(0,0,.35,-12),opacity:0},
   {...frame(dx*.13,dy*.16-35,1,6),opacity:1,offset:.21},
   {...frame(dx*.86,dy-(drop?86:18),.84,-7),offset:.72},
   frame(dx,dy,end,0)
  ],{duration:drop?680:780,easing:'cubic-bezier(.36,.03,.53,1)'}).finished
 }finally{img.remove()}
}
let addingCake=false
addEventListener('pageshow',e=>{
 addingCake=false
 if(e.persisted){cart=JSON.parse(localStorage.krem||'[]');save()}
})
async function add(i,extra='',factor=1,button=document.activeElement){
 if(addingCake)return
 addingCake=true
 const source=button.closest('.item,dialog')?.querySelector('img')||button
 const start=source.getBoundingClientRect()
 $('dialog[open]')?.close()
 cart.push({name:names[i]+extra,price:prices[i]*factor})
 localStorage.krem=JSON.stringify(cart)
 if(!quietMotion.matches){
  await flyCake(catalog[i].img,start,($('.bag svg')||$('.bag')).getBoundingClientRect())
  save()
  await $('.bag').animate([{scale:1},{scale:1.16},{scale:1}],220).finished
 }
 save()
 sessionStorage.cakeArrival='1'
 openBag()
}
function select(label,id,list){return '<label>'+label+'<select id="'+id+'">'+list.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'}
function builder(){location.href='builder.html'}
function openBag(){location.href="cart.html"}
names.push('Карамель и пекан','Черничный мусс','Красный бархат','Кокосовое облако','Персик и абрикос','Вишня и шоколад','Лимон и меренга','Мята и шоколад')
prices.push(5400,5800,5600,6200,5300,5900,5500,5700)
const catalog=names.map((name,i)=>({name,img:'assets/images/catalog/'+(i<4?'original':i<8?'cat0':'cat1')+'-'+i%4+'.webp',price:prices[i],group:['Ягодные','Шоколадные','Фруктовые','Ягодные','Ореховые','Ягодные','Ягодные','Ореховые','Фруктовые','Шоколадные','Фруктовые','Шоколадные'][i]}))
function product(i){
 const item=catalog[i]
 modal(`<img class="sample" src="${item.img}" alt="${item.name}"><h3>${item.name}</h3><p>${chosenFilling(i).slice(3)}${chosenFilling(i)?"<br>":""}<span class="mass">1,2 кг</span><span class="cost">${item.price.toLocaleString("ru-RU")} ₽</span></p><button class="btn" onclick="add(${i},chosenFilling(${i}),1,this)">В корзину　＋</button><br><br>Демонстрационная позиция`)
}
function productCard(i){
 const item=catalog[i]
 return `<div class="item"><button class="look" onclick="product(${i})"><div class="crop"><img src="${item.img}" alt="" loading="lazy"></div><h3>${item.name}</h3></button><div>${chosenFilling(i).slice(3)}${chosenFilling(i)?"<br>":""}<span class="mass">1,2 кг</span><span class="cost">${item.price.toLocaleString("ru-RU")} ₽</span></div><br><button class="btn light" onclick="add(${i},chosenFilling(${i}),1,this)">В корзину　＋</button></div>`
}
if($('#cards')){
 $('#cards').innerHTML=[0,1,2,3].map(productCard).join('')
 $('#cards').insertAdjacentHTML('beforebegin','<div>Демонстрационные торты и цены</div>')
}
const drawings={
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 note:'M3 5h18v13H9l-5 4v-4H3zM7 10h10M7 14h6',
 up:'M12 21V3m-7 7 7-7 7 7',
 cake:'M3 20h18M4 20V10h16v10M4 14q2 3 4 0t4 0 4 0 4 0M12 10V6m0-2q-2-1 0-3 2 2 0 3',
 check:'M4 4h16v17H4zM8 2v5m8-5v5M4 9h16M8 15l3 3 5-6',
 card:'M2 5h20v14H2zM2 10h20M6 15h5',
 leaf:'M3 21Q11 13 18 8M6 18Q2 5 22 3Q21 21 6 18Z'
}
function ink(name){return '<svg class="ink" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawings[name]+'"/></svg>'}
$('#about').innerHTML=`<div class="footgrid">
<a class="signature" href="index.html"><img src="assets/images/logo.svg" alt="Патисьер Крем"></a>
<div><h3>Кондитерская</h3><a href="studio.html">О студии</a><a href="catalog.html">Каталог</a><a href="fillings.html">Начинки</a><a href="gallery.html">Галерея</a></div>
<div><h3>Самовывоз</h3><span>Липецк</span><a class="addressMap" href="https://yandex.ru/maps/-/CXxojO9N" target="_blank" rel="noopener">ул. Свиридова, 10</a><a class="addressMap" href="https://yandex.ru/maps/-/CXxojS4P" target="_blank" rel="noopener">ул. Артемова, 5</a><a href="https://yandex.ru/maps/-/CXxAr48e">${ink('pin')}Яндекс Карты ↗</a></div>
<div><h3>Связаться</h3><a href="account.html">Личный кабинет</a><a href="https://vk.ru/sladkoezka2020">${ink('note')}ВКонтакте</a><a href="order.html">${ink('cake')}Как заказать</a></div></div>
<div class="footbase"><span>© Патисьер Крем　·　Липецк</span><a href="#">Наверх ${ink('up')}</a></div>`
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('arrived');reveal.unobserve(target)}
}),{threshold:.05})
function embellish(){
 document.querySelectorAll('.footgrid>*,.inner .story>*,.order .collection>div,.inner .filters button').forEach((el,i)=>{
 el.style.setProperty('--pause',(i%4)*65+'ms');el.classList.add('unfold');reveal.observe(el)
 })
}
document.addEventListener('DOMContentLoaded',embellish)
function cakeData(uid,data){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('atelierKrem',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('cake')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('cake',data===undefined?'readonly':'readwrite'),table=tx.objectStore('cake')
   const op=data===undefined?table.get(uid):data===null?table.delete(uid):table.put(data,uid)
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}

document.querySelector('header .bag')?.insertAdjacentHTML('afterend','<a class="memberLink" href="account.html" aria-label="Личный кабинет" title="Личный кабинет"><svg width="23" height="25" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4.6"/><path d="M3 23c0-11 18-11 18 0" stroke-linecap="round"/></svg></a>')
function orderHistory(){
 const last=JSON.parse(localStorage.lastKrem||'null')
 let past=[]
 try{past=JSON.parse(localStorage.kremHistory||'[]')}catch{}
 return last?[last,...past.filter(x=>x.id!==last.id)]:past
}
function contactButtons(id,chat=true){
 return '<div class="orderContacts">'+(chat?'<a href="chat.html?order='+encodeURIComponent(id)+'">Чат по заказу →</a>':'')+'<a href="https://vk.ru/sladkoezka2020" target="_blank" rel="noopener">ВКонтакте</a><a href="tel:+79042922552">Позвонить</a></div>'
}

function pickupInfo(el,order){
 const addr=order.pickup.split(' · ').pop()
 el.textContent=order.pickup.slice(0,-addr.length)
 const link=document.createElement('a')
 link.className='addressMap'
 link.href='https://yandex.ru/maps/-/'+(addr.includes('Свиридова')?'CXxojO9N':'CXxojS4P')
 link.target='_blank'
 link.rel='noopener'
 link.textContent=addr
 el.append(link)
}
const bagButton=document.querySelector('header .bag')
if(bagButton){
 const toolsGroup=document.createElement('div')
 toolsGroup.className='personalTools'
 bagButton.before(toolsGroup)
 toolsGroup.append(bagButton,document.querySelector('header .memberLink'))
}

// Local demonstration only. No payment or order data is transmitted.
function demoOrder(container,order){
 const status=container.querySelector('.slipHead span')||container.querySelector('h3')
 const box=document.createElement('div')
 box.className='demoFlow'
 container.append(box)
 function setState(state){
  const history=orderHistory(),record=history.find(x=>x.id===order.id)
  if(!record)return
  record.state=state
  if(history[0].id===order.id)localStorage.lastKrem=JSON.stringify(record)
  localStorage.kremHistory=JSON.stringify(history.slice(0,30))
  order.state=state
  redraw()
 }
 function redraw(){
  const stage=order.state||0
  status.textContent=['Ждёт подтверждения','Ожидает оплаты','Оплачен · В работе'][stage]
  box.replaceChildren()
  function line(text,cls=''){
   const el=document.createElement('div');el.textContent=text;el.className=cls;box.append(el)
  }
  if(order.lines)for(const item of order.lines)line(item)
  if(order.note)line('Требует внимания · '+order.note,'flag')
  line(['Демо · Пример проверки заказа оператором.','Демо · Оператор подтвердил заказ.','Демо · Оплата прошла успешно. Деньги не списывались.'][stage])
  if(stage===2)return
  const action=document.createElement('button')
  action.className='btn'
  action.textContent=stage?'Оплатить · '+order.total:'Подтвердить за оператора'
  action.onclick=()=>{
   if(!stage)return setState(1)
   modal('<small>Демонстрационная оплата</small><h3>Заказ № <span id="demoId"></span></h3><div class="mockCard">Патисьер Крем<br>••••　••••　••••　1234</div><p>Тестовая карта. Списания не будет.</p><button class="btn" id="demoPay"></button>')
   $('#demoId').textContent=order.id
   $('#demoPay').textContent='Оплатить '+order.total
   $('#demoPay').onclick=()=>{$('dialog').close();setState(2)}
  }
  box.append(action)
 }
 redraw()
}
