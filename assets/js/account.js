let orders=[],user={},profileKey
const panel=$('#panel'),isChat=document.body.dataset.page==='chat'
function showOrders(){

 panel.innerHTML='<h2>Мои заказы</h2><p>Здесь видны заказы, оформленные в этом браузере. В деморежиме можно самостоятельно подтвердить заказ и проверить оплату.</p>'
 if(!orders.length)panel.insertAdjacentHTML('beforeend','<div class="memberCard emptyOrders"><div><h2>Пока нет заказов</h2><p>Выберите готовый торт или соберите свой.</p><div class="emptyActions"><a class="btn" href="catalog.html">В каталог</a><a class="btn light" href="builder.html">Собрать торт</a></div></div><span class="noteArt bird" aria-hidden="true"></span></div>')
 for(const order of orders){
  const card=document.createElement('div')
  card.className='orderSlip'
  card.innerHTML=`<div class="slipHead"><h3></h3><span>Ждёт подтверждения</span></div>
   <div class="slipInfo">
    <div><div class="slipLabel"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/></svg>Дата и время</div><time></time></div>
    <div><div class="slipLabel"><svg viewBox="0 0 24 24"><path d="M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Z"/><circle cx="12" cy="10" r="3"/></svg>Самовывоз</div><div class="slipAddress"></div></div>
   </div>
   <div class="slipFoot"><span>Сумма <strong></strong></span>${contactButtons(order.id)}</div>`
  card.querySelector('h3').textContent='Заказ № '+order.id
  const [when,place]=order.pickup.split(' · ')
  const time=card.querySelector('time')
  time.textContent=when
  const parts=when.match(/^(\d{2})\.(\d{2})\.(\d{4}) в (\d{2}:\d{2})$/)
  if(parts){
   const [,day,month,year,hour]=parts
   time.dateTime=year+'-'+month+'-'+day+'T'+hour+':00+03:00'
   time.textContent=day+'.'+month+'.'+year+' · '+hour
  }
  pickupInfo(card.querySelector('.slipAddress'),{pickup:place||order.pickup})
  card.querySelector('strong').textContent=order.total
  demoOrder(card,order)
  panel.append(card)
 }
}
function showChat(){
 const id=new URLSearchParams(location.search).get('order')
 const order=orders.find(o=>o.id===id)||orders[0]
 panel.innerHTML='<div class="memberCard conversation"><div class="chatTop"><div><h2></h2><div class="pickup"></div></div><details><summary>Связаться ⌄</summary>'+contactButtons(null,false)+'</details></div><div class="greeting"><div class="chef">'+avatar(10)+'</div><div class="bubble">Здравствуйте! Хотите уточнить начинку или время самовывоза? Это демонстрационный чат. Сообщения остаются в этой вкладке.</div></div><label for="draft">Сообщение</label><div class="compose"><textarea id="draft" maxlength="800" rows="2" placeholder="Напишите сообщение…"></textarea><button aria-label="Отправить в демочат">↑</button></div></div>'
 $('#panel h2').textContent=order?'Заказ № '+order.id:'Патисьер Крем'
 if(order)pickupInfo($('.pickup'),order)
 const key='demoChat:'+sessionStorage.demoPhone+':'+(order?.id||'general')
 const messages=JSON.parse(sessionStorage[key]||'[]')
 const draft=$('#draft')
 function message(text){
  const el=document.createElement('div');el.className='bubble';el.textContent=text;el.style.overflowWrap='anywhere'
  draft.closest('.conversation').querySelector('label').before(el)
 }
 messages.forEach(message)
 $('.compose button').onclick=()=>{
  if(!draft.value.trim())return
  const reply='Демо · Сообщение сохранено. Оператор его не получит.'
  messages.push(draft.value.trim(),reply);sessionStorage[key]=JSON.stringify(messages.slice(-40))
  message(draft.value.trim());message(reply);draft.value='';draft.focus()
 }
}

const tabIcons=['<circle cx="12" cy="8" r="4"/><path d="M4 21q0-12 16 0"/>','<path d="M3 9h18v12H3zM3 14q3 4 6 0q3 4 6 0q3 4 6 0M8 5v4m8-4v4"/>','<path d="M3 3h10l9 9-10 10-9-9z"/><circle cx="8" cy="8" r="1.5"/>','<path d="M4 4h16v13H9l-5 4zM8 9h8m-8 4h5"/>']
document.querySelectorAll('.tabs a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true">'+tabIcons[i]+'</svg>'))
const characters=['Весёлая вишенка','Дама в шляпке','Застенчивая фисташка','Капкейк в очках','Удивлённая ромовая баба','Сонный Наполеон','Клубничная тарталетка','Малиновая бунтарка','Рулет-балерина','Торт-невеста','Шеф-шоколатье','Эклер-детектив','Красный бархат за пультом','Профессор Тирамису','Капитан Меренга','Король десертов','Фисташковый садовник','Круассан-художник','Фокусник','Вишнёвый чемпион']
const avatar=i=>'<span class="cakeIcon cakeIcon'+i+'" style="background-position:'+i%5*25+'% '+Math.floor(i/5)*100/3+'%"></span>'
function identity(i){
 $('.portrait').innerHTML=avatar(i)
 $('#nickname').textContent=user.name||'Гость'
}
function profile(){
 let active=user.icon||0
 panel.innerHTML=`<h2>Мой профиль</h2><div class="number">${pretty(sessionStorage.demoPhone)}</div><p>Изменения сохраняются только в этом браузере.</p>
 <form id="details"><div class="fields"><label>Имя<input name="first" maxlength="40" placeholder="Как к вам обращаться?"></label>
 <label>Дата рождения<input type="date" name="birth" min="1900-01-01" max="${new Date().toISOString().slice(0,10)}"></label>
 <label>Пол<select name="gender"><option>Не указывать</option><option>Женский</option><option>Мужской</option></select></label></div>
 <div class="pickTitle"><h3>Выберите свой тортик</h3><span aria-live="polite">${characters[active]}</span></div><div class="icons">${Array.from({length:20},(_,i)=>'<button type="button" title="'+characters[i]+'" aria-label="'+characters[i]+'" aria-pressed="'+(active===i)+'">'+avatar(i)+'</button>').join('')}</div>
 <button class="action">Сохранить профиль</button> <output></output></form>`
 const form=$('#details'),f=form.elements
 f.first.value=user.name||'';f.birth.value=user.birth||'';f.gender.value=user.gender||'Не указывать'
 form.oninput=()=>$('output').textContent=''
 document.querySelectorAll('.icons button').forEach((b,i)=>b.onclick=()=>{
  $('.icons [aria-pressed=true]').setAttribute('aria-pressed','false')
  b.setAttribute('aria-pressed','true');identity(active=i);$('.pickTitle span').textContent=characters[i];form.oninput()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.portrait').animate([{transform:'scale(.83) rotate(-8deg)'},{transform:'scale(1.05) rotate(3deg)'},{transform:'none'}],{duration:380})
 })
 form.onsubmit=e=>{
  e.preventDefault()
  Object.assign(user,{icon:active,name:f.first.value.trim(),birth:f.birth.value,gender:f.gender.value})
  localStorage[profileKey]=JSON.stringify(user);identity(active);$('output').textContent='Сохранено ✓'
 }
}
function offers(){
 panel.innerHTML='<h2>Мои скидки</h2><p>Примеры будущих предложений. Скидки пока не действуют.</p>'+[['День рождения','Личный промокод','ПРАЗДНИК'],['Первый заказ','Знакомство с кондитерской','ПРИВЕТ'],['Торт недели','Акция на выбранную начинку','Скоро']].map(([name,desc,code],i)=>`<div class="ticket"><span class="noteArt art${i}"></span><div><h3>${name}</h3>${desc}</div><strong>${code}</strong></div>`).join('')
}
function renderMember(){
 const phone=sessionStorage.demoPhone
 const logged=/^79[0-9]{9}$/.test(phone)
 $('.cabinet').hidden=!logged
 $('#entry').hidden=logged
 if(!logged){panel.replaceChildren();login();return}
 profileKey='kremProfile:'+phone
 user=JSON.parse(localStorage[profileKey]||'{}')
 orders=orderHistory().filter(o=>(o.owner||localStorage.demoOwner)===phone)

 const pages={profile,orders:showOrders,offers,chat:showChat}
 const key=isChat?'chat':Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'profile'
 identity(user.icon||0)
 document.querySelectorAll('.tabs a').forEach(a=>a.setAttribute('aria-current',(a.hash.slice(1)||'chat')===key?'page':'false'))
 panel.dataset.view=key
 pages[key]()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches) panel.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
}
function pretty(n){
 return '+7 ('+n.slice(1,4)+') '+n.slice(4,7)+'-'+n.slice(7,9)+'-'+n.slice(9)
}
function login(phone='',verify=false){
 const entry=$('#entry')
 if(!entry.querySelector('.still')){
  entry.innerHTML=`<div class="still"><div class="cakeWindow"><img draggable="false" src="assets/images/raspberry-entry.webp" alt="Фисташковый торт с малиной на подставке из керамики" fetchpriority="high"></div>
   <div class="seal" role="button" tabindex="0" aria-label="Подцепить край наклейки Патисьер Крем"><canvas aria-hidden="true"></canvas><img draggable="false" src="assets/images/seal-gold.svg" alt="Патисьер Крем"></div></div><div class="entryContent"></div>`
  initPeel(entry)
 }
 $('.entryContent').innerHTML=`<form id="gate" novalidate>
 <div class="kicker">${verify?'Подтверждение номера':'Вход и регистрация'}</div>
 <h2>${verify?'Введите <em>код</em>':'Добро<br><em>пожаловать!</em>'}</h2>
 <p>${verify?'Для номера '+pretty(phone):'Для первого входа и регистрации используйте тестовый номер. Профиль сохранится в этом браузере.'}</p>
 <label for="credential">${verify?'Четыре цифры':'Номер телефона'}</label>
 <input id="credential" aria-describedby="hint problem" ${verify?'type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="••••"':'type="tel" autocomplete="tel" placeholder="+7 (9__) ___-__-__"'} required>
 <div id="problem" role="alert"></div>
 <button class="btn">${verify?'Войти в профиль':'Получить код'} →</button>
 ${verify?'<button type="button" class="editPhone">Изменить номер</button>':''}
 <p id="hint">Деморежим без СМС<br>${verify?'Код для входа <strong>1234</strong>':'<button type="button" class="sample">Подставить тестовый номер</button>'}</p></form>`
 const input=$('#credential')
 if(!verify) $('.sample').onclick=()=>{input.value=pretty('79000000000');input.oninput();input.focus()}
 if(!verify&&phone)input.value=pretty(phone)
 if(verify){$('.editPhone').onclick=()=>login(phone);input.focus()}
 input.oninput=()=>{$('#problem').textContent='';input.removeAttribute('aria-invalid')}
 const fail=msg=>{$('#problem').textContent=msg;input.setAttribute('aria-invalid','true');input.focus()}
 $('#gate').onsubmit=e=>{
  e.preventDefault()
  const v=input.value.trim()
  if(!verify){
   const n=v.replace(/[()\s-]/g,'')
   if(!/^(?:\+?7|8)?9\d{9}$/.test(n)||!/^(?:\+?[78][ -]?)?(?:\(9\d{2}\)|9\d{2})[ -]?\d{3}[ -]?\d{2}[ -]?\d{2}$/.test(v))return fail('Введите мобильный номер РФ, например +7 900 123-45-67.')
   return login('7'+n.slice(-10),true)
  }
  if(!/^\d{4}$/.test(v))return fail('Введите ровно четыре цифры.')
  if(v!=='1234')return fail('Неверный код. Для демонстрации введите 1234.')
  sessionStorage.demoPhone=phone
  if(!localStorage.demoOwner){
   localStorage.demoOwner=phone
   if(localStorage.kremProfile)localStorage['kremProfile:'+phone]=localStorage.kremProfile
  }
  if(!isChat&&!location.hash)history.replaceState(null,'','account.html#profile')
  renderMember()
 }
}
$('#leave').onclick=()=>{delete sessionStorage.demoPhone;location.replace('account.html');renderMember()}
window.addEventListener('hashchange',renderMember)
window.addEventListener('pageshow',e=>{if(e.persisted)renderMember()})
renderMember()

function initPeel(entry){
 const photo=entry.querySelector('.cakeWindow'),seal=entry.querySelector('.seal')
 const logo=seal.querySelector('img'),canvas=seal.querySelector('canvas'),ctx=canvas.getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 photo.onpointermove=e=>{
  const r=photo.getBoundingClientRect()
  photo.style.setProperty('--dx',(0.5-(e.clientX-r.left)/r.width)*3+'%')
  photo.style.setProperty('--dy',(0.5-(e.clientY-r.top)/r.height)*3+'%')
  photo.classList.add('tracking')
 }
 photo.onpointerleave=photo.onpointercancel=()=>photo.classList.remove('tracking')
 if(!ctx)return
 // Coordinates are measured in sticker radii. The local x axis points toward the lifted edge.
 let angle=0,depth=0,goal=0,heading=0,drag=null,frame=0,last=0,timer
 function circle(x=0,r=1){ctx.beginPath();ctx.arc(x,0,r,0,Math.PI*2)}
 function draw(){
  if(!logo.naturalWidth)return
  const unit=canvas.width/6,fold=1-depth
  ctx.setTransform(unit,0,0,unit,unit*3,unit*3)
  ctx.clearRect(-3,-3,6,6)
  ctx.rotate(angle)
  ctx.save()
  ctx.beginPath();ctx.rect(-1.1,-1.1,fold+1.1,2.2);ctx.clip()
  circle();ctx.fillStyle='#79243a';ctx.fill()
  circle(0,.945);ctx.strokeStyle='#ffdc85';ctx.lineWidth=.014;ctx.stroke()
  ctx.save();ctx.rotate(-angle);ctx.drawImage(logo,-1,-1,2,2);ctx.restore()
  if(depth>.002){
   ctx.clip()
   const shade=ctx.createLinearGradient(fold-.38,0,fold,0)
   shade.addColorStop(0,'#2d061000');shade.addColorStop(1,'#2d061089')
   ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2)
  }
  ctx.restore()
  if(depth<=.002)return
  // Reflect the removed cap about its chord and light the paper along the bend.
  ctx.save()
  ctx.beginPath();ctx.rect(-3,-1.3,fold+3,2.6);ctx.clip()
  circle(2*fold)
  const paper=ctx.createLinearGradient(fold-depth,0,fold,0)
  ;['#edcf99','#fff4d7','#fcf0d7','#dec197','#fff6db'].forEach((c,i)=>paper.addColorStop([0,.26,.68,.94,1][i],c))
  ctx.shadowColor='#25071380';ctx.shadowBlur=unit*.12;ctx.shadowOffsetX=-unit*.045
  ctx.fillStyle=paper;ctx.fill();ctx.shadowColor='transparent'
  ctx.strokeStyle='#ffefbe';ctx.lineWidth=.012;ctx.stroke()
  ctx.clip()
  ctx.translate(2*fold,0);ctx.scale(-1,1);ctx.rotate(-angle)
  ctx.globalAlpha=.22;ctx.drawImage(logo,-1,-1,2,2)
  ctx.restore()
 }
 function animate(now){
  frame=0
  const dt=Math.min(48,now-last||16);last=now
  const ease=reduce.matches?1:1-Math.exp(-dt/(drag?40:76))
  depth+=(goal-depth)*ease
  const diff=Math.atan2(Math.sin(heading-angle),Math.cos(heading-angle))
  angle+=diff*ease
  if(Math.abs(depth-goal)<.002)depth=goal
  draw()
  if(depth!==goal||(depth&&Math.abs(diff)>.002))frame=requestAnimationFrame(animate)
 }
 function lift(amount,a=heading){
  goal=amount;heading=a
  if(depth<.01)angle=a
  if(!frame)frame=requestAnimationFrame(animate)
 }
 function point(e){
  const r=seal.getBoundingClientRect()
  return {x:2*(e.clientX-r.left)/r.width-1,y:2*(e.clientY-r.top)/r.height-1}
 }
 seal.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  clearTimeout(timer)
  const {x,y}=point(e)
  drag={x,y,id:e.pointerId,a:Math.hypot(x,y)<.2?-.75:Math.atan2(y,x)}
  seal.setPointerCapture(e.pointerId)
  lift(.26,drag.a)
 }
 seal.onpointermove=e=>{
  if(!e.isPrimary)return
  const {x,y}=point(e)
  if(!drag){
   if(e.pointerType==='mouse'&&!reduce.matches)lift(Math.max(0,Math.hypot(x,y)-.5)*.32,Math.atan2(y,x))
   return
  }
  const dx=drag.x-x,dy=drag.y-y,d=Math.hypot(dx,dy)
  // Keep the grabbed rim anchored even when the pointer passes outside the circle.
  const along=dx*Math.cos(drag.a)+dy*Math.sin(drag.a)
  const across=dy*Math.cos(drag.a)-dx*Math.sin(drag.a)
  const a=Math.hypot(drag.x,drag.y)<.3
   ? d<.08?heading:Math.atan2(dy,dx)
   : drag.a+Math.atan2(across,.6+Math.abs(along))
  lift(Math.min(1.55,.24+d*.52),a)
 }
 function release(){drag=null;lift(0)}
 seal.onpointerup=seal.onpointercancel=seal.onlostpointercapture=release
 seal.onpointerleave=()=>{if(!drag)lift(0)}
 seal.onkeydown=e=>{
  if(!['Enter',' '].includes(e.key)||e.repeat)return
  e.preventDefault();clearTimeout(timer);lift(.78,-.75);timer=setTimeout(release,620)
 }
 function resize(){
  if(!seal.offsetWidth||!logo.naturalWidth)return
  canvas.width=canvas.height=Math.min(1536,Math.ceil(seal.offsetWidth*3*Math.max(2,devicePixelRatio)))
  draw();seal.classList.add('ready')
 }
 logo.onload=resize
 new ResizeObserver(resize).observe(seal)
 resize()
}
