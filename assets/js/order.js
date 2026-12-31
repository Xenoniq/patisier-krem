addEventListener('scroll',()=>$('header').classList.toggle('solid',scrollY>45),{passive:true})
document.querySelectorAll('.marker').forEach(el=>el.innerHTML=ink(el.dataset.icon))
const appear=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
  item.target.classList.add('inView')
  appear.unobserve(item.target)
 }
},{threshold:.2})
document.querySelectorAll('.journey li,.findUs').forEach(item=>appear.observe(item))
