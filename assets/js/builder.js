const sizes=[['Бенто',400,10,'2–3'],['Мини',1000,14,'5–7'],['Классика',1500,16,'8–10'],['Семейный',2000,18,'10–13'],['Праздничный',3000,22,'15–20'],['Большой',4000,26,'20–27']]
const colors=[['Ваниль','ffeac7'],['Фисташка','bdcc81'],['Пудровый','f1acb6'],['Лаванда','c1acd9'],['Небесный','a1cdee'],['Шоколад','75412e'],['Малина','c6405a'],['Белый','fffdf7']]
const decorations=['Малина','Кремовые розетки','Фисташки','Шоколад','Цветы из крема','Золотые бусины','Мята']
const shapes=['Круг','Квадрат','По референсу']
const stages=['Размер','Форма','Цвет','Начинка','Декор','Фото','Итог']
const headings=['Размер <em>торта</em>','Выберите <em>форму</em>','Оттенок <em>крема</em>','Что <em>внутри?</em>','Последний <em>штрих</em>','Ваши <em>идеи</em>','Ваш <em>торт</em>']
const descriptions=['Тонкие молочные коржи и нежный крем','Слоёные коржи на сметане и сливочном масле','Сгущёнка и заварной крем','Сметанный крем с сыром креметте','Воздушное суфле с клубникой','Творожная начинка с кусочками ананаса','Сметанный крем и клубника','Творожная начинка с малиной и персиком','На выбор с малиной или вишней','Клубника, вишня, малина, голубика, черника или персик-маракуйя','Сырный крем и ягодная начинка','Мягкая карамель','С фундуком, пьяной вишней или шоколадно-сметанный','Шоколадный бисквит и крем','Меренга с грецким орехом','Хрустящие ореховые коржи и крем','Тонкие ореховые коржи с кремом','Миндаль, фундук, кокос и крем из маскарпоне','Сливочный и шоколадный крем, по желанию орехи']
const design={size:2,shape:0,color:1,fill:7,decor:[0,1,2],note:'',refs:[]}
let stage=0,openCake=false,returnTo=4,loading=false
const choices=$('#choices')
const formatWeight=()=>sizes[design.size][1]===400?'400 г':(sizes[design.size][1]/1000).toLocaleString('ru')+' кг'
const estimate=()=>Math.round(sizes[design.size][1]*5900/120000)*100
function summary(){
 return [formatWeight(),shapes[design.shape],colors[design.color][0],short[design.fill],design.decor.map(i=>decorations[i]).join(', ')||'Без декора',design.refs.length+' фото']
}
function opt(key,i,text){
 const active=key==='decor'?design.decor.includes(i):design[key]===i
 return `<button class="opt" data-key="${key}" data-i="${i}" aria-pressed="${active}">${text}</button>`
}
function grid(html,extra=''){return '<div class="opts '+extra+'">'+html.join('')+'</div>'}
function displayStage(next){
 if(loading)return
 if(next===5&&stage!==5)returnTo=stage===6?4:stage
 stage=next;openCake=stage===3
 $('#steps').innerHTML=stages.map((name,i)=>`<button data-stage="${i}" class="${i<stage?'past':''}" aria-current="${stage===i}">${name}</button>`).join('')
 $('#eyebrow').textContent='КОНСТРУКТОР　 /　 0'+(stage+1)+' ИЗ 07'
 $('#heading').innerHTML=headings[stage]
 $('#prevStep').disabled=stage===0
 $('#prevStep').textContent=stage===5?'← '+stages[returnTo]:'← Назад'
 $('#forward').textContent=stage===6?'В корзину　＋':stage===5?'Посмотреть итог →':'Далее　→'
 $('#custom').hidden=stage===5
 $('#feedback').textContent=''
 refresh()
 window.scrollTo({top:0,behavior:'instant'})
}
function refresh(){
 const d=design
 if(stage===0)choices.innerHTML=grid(sizes.map(([name,w,cm,people],i)=>opt('size',i,`<b>${name}</b>${w===400?'400 г':(w/1000).toLocaleString('ru')+' кг'} · ${d.shape===1?Math.round(cm*.89)+' × '+Math.round(cm*.89):'Ø '+cm} см<small>${people} порций</small>`)))+'<p>Размеры примерные. На одну порцию закладываем 150–200 г. Высота и вес зависят от начинки.</p>'
 if(stage===1)choices.innerHTML=grid(shapes.slice(0,2).map((name,i)=>opt('shape',i,'<span class="shape" style="border-radius:'+(i?'8%':'50%')+'"></span>'+name)))+`<label><input id="unusual" type="checkbox" ${d.shape===2?'checked':''}>Нестандартная форма</label>`+(d.shape===2?'<p>Сердце, цифра или фигурный торт? Прикрепите пример или опишите силуэт. В эскизе пока останется круг.</p><button class="textLink" data-stage="5">Перейти к референсам →</button>':'')
 if(stage===2)choices.innerHTML=grid(colors.map(([name,color],i)=>opt('color',i,`<span class="swatch" style="background:#${color}"></span>${name}`)))
 if(stage===3){
  choices.innerHTML='<button id="enlarge" class="textLink">Увеличить разрез ＋</button><p><strong>'+short[d.fill]+'</strong> · '+descriptions[d.fill]+'</p>'+grid(short.map((name,i)=>opt('fill',i,`<img class="cut" src="${cutURL(i)}" alt="">${name}`)),'cuts')
  $('#enlarge').onclick=()=>modal('<img style="display:block;width:100%;max-height:60svh;object-fit:contain;border-radius:14px" alt="'+short[d.fill]+'" src="'+cutURL(d.fill)+'"><h3>'+short[d.fill]+'</h3><p>'+descriptions[d.fill]+'</p>')
  const box=$('.cuts')
  box.scrollTop=box.querySelector('[aria-pressed=true]').getBoundingClientRect().top-box.getBoundingClientRect().top-4
 }
 if(stage===4)choices.innerHTML='<p>Выберите одно или несколько украшений.</p>'+grid(decorations.map((name,i)=>opt('decor',i,'<span class="topper t'+i+'"></span>'+name)).concat('<button class="opt" data-clear aria-pressed="'+(!d.decor.length)+'">Без декора</button>'))
 if(stage===5){
  choices.innerHTML='<p>До 4 фото в формате JPEG, PNG или WebP, до 10 МБ каждое. Фото помогут кондитеру понять идею и не изменят эскиз автоматически.</p><div id="photos"></div><label class="upload">＋　Добавить фотографии<input id="files" aria-label="Добавить фотографии" type="file" multiple accept="image/jpeg,image/png,image/webp"></label><label for="wishes">Пожелания кондитеру</label><textarea id="wishes" maxlength="600" rows="4" placeholder="Например, форма сердца, надпись «С днём рождения!» и цветы, как на втором фото"></textarea>'
  $('#wishes').value=d.note
  $('#wishes').oninput=e=>{d.note=e.target.value}
  $('#files').onchange=loadPhotos
  photos()
 }
 if(stage===6){
  choices.innerHTML=summary().map((value,i)=>`<div class="bill"><button data-stage="${i}">${stages[i]} →</button><span>${value}</span></div>`).join('')+'<div id="photos"></div><p id="message"></p><div class="price">≈ '+estimate().toLocaleString('ru')+' ₽</div><p>Предварительная цена по весу. Кондитер уточнит стоимость с учётом формы и декора.</p>'
  $('#message').textContent=d.note
  photos(false)
 }
 updatePreview()
}
function updatePreview(bounce=false){
 $('#layersBtn').textContent=openCake?'Собрать торт':'Посмотреть слои'
 $('#cakeView').setAttribute('aria-label',summary().slice(0,5).join(', '))
 transitionCake(bounce)
}
$('#layersBtn').onclick=()=>{openCake=!openCake;updatePreview()}
$('#refJump').onclick=()=>displayStage(5)
$('#prevStep').onclick=()=>displayStage(stage===5?returnTo:stage-1)
$('#editor').addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||loading)return
 if(b.hasAttribute('data-stage'))return displayStage(+b.dataset.stage)
 if(b.hasAttribute('data-clear')){design.decor=[];refresh();return}
 const {key,i}=b.dataset
 if(!key)return
 if(key==='decor'){
  const pos=design.decor.indexOf(+i)
  if(pos<0)design.decor.push(+i);else design.decor.splice(pos,1)
 }else design[key]=+i
 if(key==='fill'){
  openCake=true
  choices.querySelector('p').innerHTML='<strong>'+short[i]+'</strong> · '+descriptions[i]
  choices.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===b))
  asset(cutURL(+i))
  if(!quietMotion.matches)spread=Math.min(spread,.57)
 }else refresh()
 updatePreview(key==='decor')
})
choices.onchange=e=>{if(e.target.id==='unusual'){design.shape=e.target.checked?2:0;refresh()}}
function photos(edit=true){
 $('#photos').replaceChildren()
 design.refs.forEach((src,i)=>{
  const b=document.createElement('button')
  b.innerHTML='<img alt="Референс '+(i+1)+'">'+(edit?'<span>×</span>':'')
  b.querySelector('img').src=src
  b.setAttribute('aria-label',(edit?'Удалить':'Открыть')+' фото '+(i+1))
  b.onclick=()=>{
   if(loading)return
   if(!edit){modal('<img style="width:100%" alt="Референс">');$('#body img').src=src;return}
   design.refs.splice(i,1);photos()
  }
  $('#photos').append(b)
 })
}
async function loadPhotos(e){
 const input=e.target,files=[...input.files]
 input.value=''
 loading=true
 $('#feedback').textContent='Подготавливаем фотографии…'
 try{
  if(files.length+design.refs.length>4)throw Error('Можно добавить до четырёх фотографий.')
  for(const file of files){
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10485760)throw Error('Выберите JPEG, PNG или WebP до 10 МБ.')
   const img=await createImageBitmap(file)
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
   const ratio=Math.min(1,1000/Math.max(img.width,img.height))
   canvas.width=Math.max(1,img.width*ratio);canvas.height=Math.max(1,img.height*ratio)
   c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height);img.close()
   let quality=.87,src
   do{src=canvas.toDataURL('image/jpeg',quality);quality-=.1}while(src.length>235000&&quality>.1)
   if(src.length>235000)throw Error('Не удалось сжать фото. Выберите изображение меньшего размера.')
   design.refs.push(src);photos()
  }
  $('#feedback').textContent=''
 }catch(err){$('#feedback').textContent=err instanceof DOMException?'Не удалось открыть фото. Попробуйте другой файл.':err.message}
 finally{loading=false}
}
$('#forward').onclick=async()=>{
 if(loading)return
 if(stage<6)return displayStage(stage+1)
 if(design.shape===2&&!design.refs.length&&!design.note.trim()){
  displayStage(5);$('#feedback').textContent='Для нестандартной формы добавьте фото или описание.';return
 }
 loading=true
 try{
  openCake=false;spread=0;pop=1;zoom=[.68,.84][design.size]??.95;corner=Number(design.shape===1);coat=colors[design.color][1];cancelAnimationFrame(frame);paint()
  const thumb=document.createElement('canvas');thumb.width=thumb.height=320;thumb.getContext('2d').drawImage(view,0,0,320,320)
  const uid=crypto.randomUUID()
  const name=['Свой торт',...summary().slice(0,5)].join(' · ')
  const x={name,uid,price:estimate(),size:design.size,note:design.note,count:design.refs.length}
  await cakeData(uid,{refs:design.refs,thumb:thumb.toDataURL('image/webp',.86)})
  cart=JSON.parse(localStorage.krem||'[]')
  cart.push(x);save();sessionStorage.cakeArrival='1';openBag()
 }catch{ $('#feedback').textContent='Не удалось сохранить торт. Проверьте свободное место в браузере.' }
 finally{loading=false}
}
displayStage(0)
