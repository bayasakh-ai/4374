let currentPage='home'
function paintExtra(){
 if(currentPage==='english')paintEnglish()
 if(currentPage==='achieve')paintAwards()
 if(currentPage==='bodylog')paintBody()
 if(currentPage==='review')paintReview()
 if(currentPage==='trips')paintTrips()
 if(currentPage==='gear')paintPack()
 if(currentPage==='fund')paintFund()
}
initBody();loadTraining();page(day()==='2028-01-01'?'review':'home');render();window.addEventListener('focus',()=>{if(!document.querySelector('dialog[open]')){displayToday();render()}})

startSync()
