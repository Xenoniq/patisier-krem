const vk='https://vk.ru/sladkoezka2020',maps='https://yandex.ru/maps/-/CXxAr48e'
const tastes=[
['Классические','Молочная девочка','Наполеон на сметане и сливочном масле','Медовик со сгущёнкой на заварном креме','Медовик на сметане с сыром креметте','Бисквитный со сливочным и шоколадным кремом, по желанию с орехами'],
['Ягодные и фруктовые','Птичка-клубничка','Творожный с ананасом','Сметанный с клубникой','Творожный с малиной и персиком','Красный бархат с малиной или вишней','Йогуртовый — клубника, вишня, малина, голубика, черника или персик-маракуйя','Десерт «Павлова» с сырным кремом и ягодной начинкой'],
['Шоколад и карамель','Сникерс с мягкой карамелью','Шоколадный с фундуком, с пьяной вишней или шоколадно-сметанный','Прага'],
['Ореховые','Меренга с грецким орехом','Киевский','Эстерхази','Воздушно-ореховый с миндалём, фундуком, кокосом и кремом из маскарпоне']]
const flavorsList=tastes.flatMap(g=>g.slice(1))
const studioIntro='В «Патисьер Крем» мы делаем торты на заказ в Липецке. Для небольшого праздника можно выбрать бенто, для гостей — капкейки или порционные трайфлы. Любую начинку из нашего списка можно попробовать и в трайфле.'
const contactLinks='<a class="btn" target="_blank" rel="noopener" href="'+vk+'">Мы во ВКонтакте ↗</a> <a class="btn light" target="_blank" rel="noopener" href="'+maps+'">Яндекс Карты ↗</a>'
const pickup=['<a class="addressMap" href="https://yandex.ru/maps/-/CXxojO9N" target="_blank" rel="noopener">ул. Свиридова, 10</a>','<a class="addressMap" href="https://yandex.ru/maps/-/CXxojS4P" target="_blank" rel="noopener">ул. Артемова, 5</a>']

const page=document.body.dataset.page,root=$('#content')
const titles={gallery:['Галерея','работ','115 работ кондитерской · Подберите идею для своего праздника'],catalog:['Каталог','тортов','Демонстрационная коллекция · 12 тортов · цены для примера'],fillings:['Начинки','в разрезе','19 вкусов · Разрезы на иллюстрациях могут отличаться от готового торта'],studio:['О','студии','Авторская кондитерская в Липецке']}
const [title,accent,lead]=titles[page]
root.innerHTML=`<div class="welcome"><small>Патисьер Крем　 /　 Липецк</small><h1>${title} <em>${accent}</em></h1><div>${lead}</div></div><div class="filters"></div><div class="collection"></div>`
const grid=$('.collection')
const works=page==='gallery'?portfolio:[]
const notes=['Тонкие молочные коржи и нежный крем','Слоёные коржи на сметане и сливочном масле','Сгущёнка и заварной крем','Сметанный крем с сыром креметте','Воздушное суфле с клубникой','Творожная начинка с кусочками ананаса','Сметанный крем и клубника','Творожная начинка с малиной и персиком','На выбор с малиной или вишней','Клубника, вишня, малина, голубика, черника или персик-маракуйя','Сырный крем и ягодная начинка','Мягкая карамель','С фундуком, пьяной вишней или шоколадно-сметанный','Шоколадный бисквит и крем','Меренга с грецким орехом','Хрустящие ореховые коржи и крем','Тонкие ореховые коржи с кремом','Миндаль, фундук, кокос и крем из маскарпоне','Сливочный и шоколадный крем, по желанию орехи']
const cuts=short.map((name,i)=>({name,note:notes[i],img:'assets/images/fillings/fill'+Math.floor(i/4)+'-'+i%4+'.webp',group:tastes[i<4||i===18?0:i<11?1:i<14?2:3][0]}))
const data={gallery:works,fillings:cuts,catalog}[page]
let shown=[],at=0,selected='Все'
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}))
function display(group){
 selected=group
 const flavor=$('#flavor')?.value
 if(page==='catalog'){
  const url=new URL(location.href)
  if(flavor)url.searchParams.set('filling',flavor)
  else url.searchParams.delete('filling')
  history.replaceState(null,'',url)
 }
 observer.disconnect()
 shown=page==='gallery'?filterPortfolio():data.map((_,i)=>i).filter(i=>group==='Все'||data[i].group===group)
 if(flavor)shown=shown.filter(i=>optionsByCake[i].includes(+flavor))
 if(page==='catalog'){
  $('#matches').textContent=flavor?'Начинка «'+short[+flavor]+'» · Найдено тортов: '+shown.length+' · Сочетания для примера':''
  $('#clearFlavor').hidden=!flavor
  $('.tastePicker').classList.toggle('picked',!!flavor)
 }
 if($('#sort')?.value==='asc')shown.sort((a,b)=>prices[a]-prices[b])
 if($('#sort')?.value==='desc')shown.sort((a,b)=>prices[b]-prices[a])
 if(page!=='gallery')document.querySelectorAll('.filters button').forEach(el=>el.setAttribute('aria-pressed',el.textContent===group))
 grid.innerHTML=shown.map((i,j)=>{
 const x=data[i]
 if(page==='fillings')return `<div class="item tasteCard"><a class="look" href="catalog.html?filling=${i}"><div class="crop"><img loading="lazy" src="${x.img}" alt=""></div><div class="caption"><small>${x.group}</small><h3>${x.name}</h3>${x.note}<div class="tasteLink">Торты с этой начинкой →</div></div></a><button aria-label="Увеличить фото" onclick="zoomIn(${j})">＋</button></div>`
 return page==='catalog'?productCard(i):`<button class="item look" onclick="zoomIn(${j})"><div class="crop"><img loading="lazy" width="450" height="540" decoding="async" src="${x.thumb}" alt="${x.name}"><span>＋</span></div><div class="caption"><small>${page==='gallery'?'№ '+String(i+1).padStart(2,'0'):x.group}</small><h3>${x.name}</h3>${x.tags?'<div class=tags>'+x.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>':x.note}</div></button>`
 }).join('')
 if(!shown.length&&page==='gallery')grid.innerHTML='<div class="noCakes">Таких работ не нашлось. Выберите другую категорию или сбросьте поиск.</div>'
 else if(!shown.length)grid.innerHTML='<div class="noCakes">В этой категории нет тортов с выбранной начинкой.<br><br><button class="btn" onclick="display(&quot;Все&quot;)">Все категории</button></div>'
 ;[...grid.children].forEach((el,i)=>{el.style.setProperty('--delay',(i%3)*65+'ms');observer.observe(el)})
}
function zoomIn(j){
 at=(j+shown.length)%shown.length
 const x=data[shown[at]]
 modal(`${x.thumb?'<a class="fullPhoto" target="_blank" rel="noopener" aria-label="Открыть фотографию в полном размере" href="'+x.img+'">':''}<img class="large" src="${x.img}" alt="${x.name}">${x.thumb?'</a>':''}<div class="controls"><button aria-label="Назад" onclick="zoomIn(at-1)">←</button><div><small>${at+1}　/　${shown.length}</small><h3>${x.name}</h3>${x.tags?'<div class=tags>'+x.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>':x.note}</div><button aria-label="Далее" onclick="zoomIn(at+1)">→</button></div>`)
 $('dialog').classList.add('viewer')
}
document.addEventListener('keydown',e=>{if($('dialog[open].viewer')&&['ArrowLeft','ArrowRight'].includes(e.key))zoomIn(at+(e.key==='ArrowLeft'?-1:1))})
if(data){
 const filters=$('.filters')
 if(page==='gallery')setupPortfolio(filters)
 else for(const group of new Set(['Все',...data.map(x=>x.group)])){
 const el=document.createElement('button');el.textContent=group;el.onclick=()=>display(group);filters.append(el)
 }
 if(page==='catalog')filters.insertAdjacentHTML('beforeend','<select aria-label="Сортировка" id="sort" onchange="display(selected)"><option>По умолчанию</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option></select>')
 if(page==='catalog'){
  $('#sort').insertAdjacentHTML('beforebegin','<label class="tastePicker"><span>Начинка</span><select id="flavor" aria-label="Начинка"><option value="">Все начинки</option></select></label>')
  const field=$('#flavor')
  for(const [group] of tastes){
   const opt=document.createElement('optgroup')
   opt.label=group
   cuts.forEach((x,i)=>{if(x.group===group)opt.append(new Option(x.name,i))})
   field.append(opt)
  }
  const key=new URLSearchParams(location.search).get('filling')
  field.value=short.some((_,i)=>String(i)===key)?key:''
  field.onchange=()=>display('Все')
  filters.insertAdjacentHTML('afterend','<div class="matchLine"><span id="matches" role="status"></span> <button id="clearFlavor" hidden>Сбросить фильтр ×</button></div>')
  $('#clearFlavor').onclick=()=>{field.value='';display('Все')}
 }
 display('Все')
}
else {
 grid.innerHTML=`
 <div class="story dessertStory">
   <figure class="dessertFrame">
     <div><img src="assets/images/studio-desserts.webp" fetchpriority="high" width="1254" height="1254" alt="Бенто-торт с малиной и макаронами и два капкейка в коробке"></div>
     <svg viewBox="0 0 500 500" aria-hidden="true" fill="none" stroke="currentColor">
       <path class="arc" pathLength="1" d="M10 464V250a240 240 0 0 1 480 0V464"/>
       <g class="spark" fill="currentColor" stroke="none"><path d="M72 45Q74 70 91 73Q74 75 72 101Q70 75 53 73Q70 70 72 45"/><path d="M99 36Q100 49 109 50Q100 51 99 65Q98 51 89 50Q98 49 99 36"/></g>
     </svg>
   </figure>
   <div><small>Авторские десерты</small><h2>Патисьер <em>Крем</em></h2><p>${studioIntro}</p><a class="btn" href="fillings.html">Все начинки ⟶</a></div>
 </div>
 <div class="story">
   <div><h2>Две <em>кондитерские</em></h2><p>Выберите, где вам удобнее забрать торт в Липецке.</p><p>${pickup.join('<br>')}</p>${contactLinks}</div>
   <img class="interior" loading="lazy" src="assets/images/studio-day.webp" alt="Витрины кондитерской и цветы под потолком">
 </div>`
}
if(page==='fillings')grid.insertAdjacentHTML('afterend','<p class="endnote">Для трайфлов можно выбрать любую из этих начинок. Состав и аллергены уточняйте в кондитерской.</p>')
addEventListener('scroll',()=>$('header').classList.toggle('solid',scrollY>45),{passive:true})
$('.welcome h1').insertAdjacentHTML('afterend','<div class="ornament" aria-hidden="true">'+ink('leaf')+'</div>')
