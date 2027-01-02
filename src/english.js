// Stable identifiers keep progress intact when the lesson order changes.
const lessons9=[
 ['e01','Ease into it','Аажмаар эхлэх','I’ll ease into it with a short walk.'],
 ['v01','Pace','Хэмнэл, хурд','We kept a steady pace on the way up.'],
 ['e02','Call it a day','Өнөөдрийн ажлаа дуусгах','The tests passed. Let’s call it a day.'],
 ['v02','Summit','Уулын оргил','Clouds covered the summit by noon.'],
 ['e03','My mind is racing','Толгойд олон бодол эргэлдэж байна','My mind is racing with ideas for the app.'],
 ['v03','Trailhead','Жимийн эхлэл','We left our bikes at the trailhead.'],
 ['e04','Get the hang of it','Аргыг нь олох','I’m getting the hang of this new camera.'],
 ['v04','Consistent','Тогтмол, тууштай','Small, consistent efforts add up.'],
 ['e05','On the same page','Ижил ойлголттой байх','Let’s make sure we’re on the same page before we merge.'],
 ['v05','Detour','Тойруу зам','We took a detour around the frozen lake.'],
 ['e06','Keep an eye on','Ажиглаж, анхаарч байх','Keep an eye on the weather this afternoon.'],
 ['v06','Milestone','Чухал үе шат','My first ten walks marked a milestone.'],
 ['e07','Take it easy','Өөрийгөө хэт ачаалахгүй байх','I’ll take it easy this weekend.'],
 ['v07','Endurance','Тэсвэр хатуужил','A long ride tests your endurance.'],
 ['e08','Pick up where we left off','Зогссон газраасаа үргэлжлүүлэх','Let’s pick up where we left off on Monday.'],
 ['v08','Reliable','Найдвартай','I need a reliable headlamp for camp.'],
 ['e09','Stick with it','Шантралгүй үргэлжлүүлэх','The first week was hard, but I stuck with it.'],
 ['v09','Descent','Уруудалт','The descent took us two hours.'],
 ['e10','Out of the blue','Гэнэт, санаандгүй','An old friend called out of the blue.'],
 ['v10','Shelter','Хоргодох газар','We found shelter from the wind.'],
 ['e11','Figure it out','Учрыг нь олох','Give me a minute. I’ll figure it out.'],
 ['v11','Durable','Бат бөх, эдэлгээ сайтай','These gloves are light and durable.'],
 ['e12','Look forward to','Догдлон хүлээх','I’m looking forward to riding again.'],
 ['v12','Elevation gain','Нийт өгссөн өндөр','The route has 400 metres of elevation gain.'],
 ['e13','Run out of steam','Эрч хүч нь барагдах','I ran out of steam halfway through the meeting.'],
 ['v13','Reflect','Эргэцүүлэн бодох','I like to reflect on my day before bed.'],
 ['e14','Back on track','Хэвийн хэмнэлдээ эргэн орох','After a busy week, I’m back on track.'],
 ['v14','Prioritize','Ач холбогдлоор нь эрэмбэлэх','I prioritize the tasks that matter most.'],
 ['e15','Go the extra mile','Шаардлагатайгаас илүү хичээх','Our guide went the extra mile to help us.'],
 ['v15','Progress','Ахиц дэвшил','I can see my progress in the journal.']
].map(([id,term,meaning,example])=>({id,term,meaning,example}))
const custom9=x=>x.id.startsWith('u')
const empty9=()=>({words:[],stars:[],learned:{},days:{}})
const language9=()=>state.jim.english||empty9()
const editEnglish=()=>state.jim.english??=empty9()
const entries9=()=>[...lessons9,...language9().words]
function validEnglish(l){
 if(l===undefined)return true
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 if(!obj(l)||!Array.isArray(l.words)||!Array.isArray(l.stars)||!obj(l.days)||!obj(l.learned))return false
 const ids=new Set(lessons9.map(x=>x.id))
 for(const w of l.words){
  if(!w||typeof w.id!=='string'||!/^u[0-9]{1,17}$/.test(w.id)||ids.has(w.id)||!shortStr(w.term,80)||!w.term.trim()||!shortStr(w.meaning,150)||!w.meaning.trim()||!shortStr(w.example,350))return false
  ids.add(w.id)
 }
 return l.stars.every(id=>ids.has(id))&&Object.entries(l.learned).every(([id,date])=>ids.has(id)&&cleanDate(date))&&
 Object.entries(l.days).every(([date,d])=>cleanDate(date)&&d&&Number.isSafeInteger(d.total)&&Number.isSafeInteger(d.correct)&&d.correct>=0&&d.total>=d.correct)
}
function daily9(date=day()){
 const n=(Date.parse(date)-Date.parse('2027-01-01'))/86400000
 return lessons9[(n%lessons9.length+lessons9.length)%lessons9.length]
}
let selected9='',editing9='',quizState=null
const active9=()=>entries9().find(x=>x.id===selected9)||daily9()
function choose9(id){
 selected9=id;paintEnglish();$('term9').scrollIntoView?.({block:'center'})
}
function shift9(n){
 const deck=entries9()
 choose9(deck[(deck.findIndex(x=>x.id===active9().id)+n+deck.length)%deck.length].id)
}
$('prev9').onclick=()=>shift9(-1)
$('next9').onclick=()=>shift9(1)
$('today9').onclick=()=>choose9('')
$('star9').onclick=()=>{
 const l=editEnglish(),id=active9().id
 l.stars=l.stars.includes(id)?l.stars.filter(k=>k!==id):[...l.stars,id];save()
}
$('learn9').onclick=()=>{
 const l=editEnglish(),id=active9().id
 if(l.learned[id])delete l.learned[id]
 else{l.learned[id]=day();markStudy(l)}
 save()
}
function markStudy(l){return l.days[day()]??={total:0,correct:0}}
function openWord9(w){
 editing9=w?.id||''
 $('word9').value=w?.term||'';$('definition9').value=w?.meaning||'';$('sentence9').value=w?.example||''
 $('delete9').hidden=!w;$('wordBox').showModal()
}
$('addWord').onclick=()=>openWord9()
$('cancel9').onclick=()=>$('wordBox').close()
$('delete9').onclick=()=>{
 if(!confirm('Remove this dictionary entry and its learned status?'))return
 const l=editEnglish()
 l.words=l.words.filter(w=>w.id!==editing9);l.stars=l.stars.filter(id=>id!==editing9);delete l.learned[editing9]
 selected9='';quizState=null;$('wordBox').close();save()
}
$('wordForm').onsubmit=e=>{
 e.preventDefault()
 const term=$('word9').value.trim(),meaning=$('definition9').value.trim()
 if(!term||!meaning||entries9().some(w=>w.id!==editing9&&norm(w.term)===norm(term)))return alert('Enter a unique term and a meaning.')
 const l=editEnglish(),id=editing9||'u'+Date.now()
 l.words=l.words.filter(w=>w.id!==id).concat({id,term,meaning,example:$('sentence9').value.trim()})
 selected9=id;quizState=null;$('wordBox').close();save('Dictionary saved')
}
function dictionary9(){
 const l=language9(),search=norm($('lookup9').value),filter=$('filter9').value,root=$('dictionary9')
 root.replaceChildren()
 for(const w of entries9()){
  const star=l.stars.includes(w.id),learned=l.learned[w.id]
  if(!norm(w.term+' '+w.meaning).includes(search))continue
  if(filter&&filter!=='All'&&!({'Saved':star,'My words':custom9(w),'Learned':learned,'Expressions':w.id.startsWith('e'),'Vocabulary':w.id.startsWith('v')})[filter])continue
  const row=el('div','','dictRow9'),b=el('button',(star?'★ ':'')+w.term+(learned?' ✓':''))
  b.append(el('small',w.meaning));b.onclick=()=>choose9(w.id);row.append(b)
  if(custom9(w)){const edit=el('button','Edit','muted');edit.onclick=()=>openWord9(w);row.append(edit)}
  root.append(row)
 }
 if(!root.children.length)root.append(el('p','No matching entries.'))
}
$('lookup9').oninput=dictionary9;$('filter9').onchange=dictionary9
function mix9(a){
 const list=[...a]
 for(let i=list.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[list[i],list[k]]=[list[k],list[i]]}
 return list
}
function nextQuestion9(){
 const q=quizState,w=q.deck[q.index]
 const options=[...new Set(mix9(entries9()).map(x=>x.meaning).filter(x=>x!==w.meaning))].slice(0,2)
 q.options=mix9([...options,w.meaning]);q.answer=null
}
$('quiz9').onclick=()=>{
 const q=quizState
 if(!q||q.index===4){
  const first=active9(),others=entries9().filter(w=>w.id!==first.id),saved=w=>language9().stars.includes(w.id)||custom9(w)
  quizState={deck:[first,...mix9(others.filter(saved)),...mix9(others.filter(w=>!saved(w)))].slice(0,5),index:0,points:0}
 }else if(q.answer!==null)q.index++
 else return
 nextQuestion9();drawQuiz9()
}
function answer9(value){
 const q=quizState
 if(!q||q.answer!==null||!q.options.includes(value))return
 const d=markStudy(editEnglish());d.total++;q.answer=value
 if(value===q.deck[q.index].meaning){q.points++;d.correct++}
 save()
}
function drawQuiz9(){
 const q=quizState,root=$('answers9')
 root.replaceChildren()
 $('quizTitle').textContent=q?'Question '+(q.index+1)+' / 5':'Five quick questions'
 $('question9').textContent=q?q.deck[q.index].term:'Start with the open lesson, then practise your saved words and other entries.'
 $('result9').textContent='';$('quiz9').hidden=!!q&&q.answer===null
 $('quiz9').textContent=!q?'Start quiz':q.index===4?'Play again':'Next question'
 if(!q)return
 const w=q.deck[q.index]
 for(const v of q.options){
  const b=el('button',v,'muted')
  b.disabled=q.answer!==null;b.onclick=()=>answer9(v);root.append(b)
 }
 if(q.answer!==null)$('result9').textContent=(q.answer===w.meaning?'Correct! ':'Answer · '+w.meaning+'. ')+w.example+'  '+q.points+'/'+(q.index+1)
}
function paintEnglish(){
 const w=active9(),l=language9(),stats=Object.values(l.days)
 $('lessonTag').textContent=(w.id===daily9().id?'Today · ':'')+(custom9(w)?'My words':w.id.startsWith('e')?'Expression':'Vocabulary')
 $('term9').textContent=w.term;$('meaning9').textContent=w.meaning;$('example9').textContent=w.example
 $('prompt9').textContent='Try using “'+w.term+'” in a sentence about your day.'
 $('star9').textContent=l.stars.includes(w.id)?'★ Saved':'☆ Save'
 $('learn9').textContent=l.learned[w.id]?'✓ Learned · undo':'Mark learned'
 $('score9').textContent=Object.keys(l.learned).length+' learned · '+stats.length+' study days · '+sumOf(stats,'correct')+'/'+sumOf(stats,'total')+' correct'
 dictionary9();drawQuiz9()
}
