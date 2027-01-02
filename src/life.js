const ranks8=['Essential','Important','Personal'], repeats8=['Once','Daily','Weekdays','Weekly']
const date8=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const stamp8=s=>typeof s==='string'&&date8(s.slice(0,10))&&/^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(s)
const minute8=n=>Number.isInteger(n)&&n>=0&&n<=1440
function validLife(j){
 return (!Object.hasOwn(j,'bed')||stamp8(j.bed))&&
 (!Object.hasOwn(j,'sleepGoal')||minute8(j.sleepGoal))&&
 (!Object.hasOwn(j,'tasks')||Array.isArray(j.tasks)&&j.tasks.every(t=>t&&shortStr(t.name,100)&&t.name.trim()&&date8(t.start)&&ranks8.includes(t.rank)&&repeats8.includes(t.repeat)&&typeof t.carry==='boolean'&&shortStr(t.time,5)&&(!t.time||stamp8(t.start+'T'+t.time))&&Array.isArray(t.done)&&t.done.every(cleanDate)))
}
function validLifeDay(d){
 const n=d.night
 return (d.am===undefined||shortStr(d.am,500))&&
 (d.pm===undefined||d.pm&&['learn','improve','thanks'].every(k=>shortStr(d.pm[k],500)))&&
 (n===undefined||n&&stamp8(n.start)&&stamp8(n.end)&&n.end.slice(0,10)===d.date&&minute8(n.awake)&&minute8(n.wakes)&&nightMinutes(n)>n.awake&&nightMinutes(n)<=1440)
}
const nightMinutes=n=>Math.round((Date.parse(n.end)-Date.parse(n.start))/60000)
const record8=date=>state.days.find(d=>d.date===date)
function patch8(date,patch){
 let old=record8(date)
 const d={date,kind:kinds[0],mins:'0',km:'',back:'',knee:'',sleep:'',notes:'',...old,...patch}
 if(!valid(d))throw Error('Invalid day')
 if(old)Object.assign(old,patch);else state.days.push(d)
}
function due8(t,date){
 if(date<t.start)return false
 const dow=x=>new Date(x+'T12:00Z').getUTCDay()
 if(t.repeat==='Daily')return true
 if(t.repeat==='Weekly')return dow(t.start)===dow(date)
 if(t.repeat==='Weekdays')return dow(date)>0&&dow(date)<6
 if(t.done.length)return t.done.includes(date)
 return t.start===date||t.carry&&t.start<date&&date===day()
}
function plan8(date){
 return (state.jim.tasks||[]).filter(t=>due8(t,date)).sort((a,b)=>ranks8.indexOf(a.rank)-ranks8.indexOf(b.rank)||(a.time||'99').localeCompare(b.time||'99'))
}
function add8(name,start){
 name=name.trim()
 if(name&&!plan8(start).some(t=>t.name.toLowerCase()===name.toLowerCase()))
  (state.jim.tasks??=[]).push({name,start,rank:'Essential',repeat:'Once',time:'',carry:false,done:[]})
}
let editing8=null,chosenDate=''
function showTask(t){
 editing8=t
 $('taskTitle').textContent=t?'Edit priority':'New priority'
 $('taskName').value=t?.name||'';$('taskTime').value=t?.time||''
 $('taskDay').value=t?.start||chosenDate||day()
 $('taskRepeat').value=t?.repeat||'Once';$('taskRank').value=t?.rank||'Important'
 $('taskCarry').checked=t?.carry||false;$('taskRepeat').onchange()
 $('removeTask').hidden=!t;$('taskBox').showModal()
}
$('taskRepeat').onchange=()=>{$('taskCarry').disabled=$('taskRepeat').value!=='Once'}
$('newTodo').onclick=()=>showTask(null)
$('cancelTask').onclick=()=>$('taskBox').close()
$('removeTask').onclick=()=>{
 if(confirm('Remove this priority and all of its checkmarks?')){
  state.jim.tasks=state.jim.tasks.filter(t=>t!==editing8);$('taskBox').close();save('Priority removed')
 }
}
$('taskForm').onsubmit=e=>{
 e.preventDefault()
 const task={name:$('taskName').value.trim(),start:$('taskDay').value,rank:$('taskRank').value,time:$('taskTime').value,repeat:$('taskRepeat').value,carry:!$('taskCarry').disabled&&$('taskCarry').checked,done:editing8?.done||[]}
 if(!task.name)return alert('Enter a priority.')
 if(editing8&&(editing8.start!==task.start||editing8.repeat!==task.repeat)&&task.done.length){
  if(!confirm('Changing the schedule will clear this task’s past checkmarks. Continue?'))return
  task.done=[]
 }
 if(editing8)Object.assign(editing8,task);else (state.jim.tasks??=[]).push(task)
 if(!editing8||!due8(task,chosenDate||day())){
  let first=task.start
  if(task.repeat==='Weekdays')while(!due8(task,first))first=shiftDate(first,1)
  chosenDate=first===day()?'':first
 }
 $('taskBox').close();save('Priority saved')
}
function selectDate8(date){
 chosenDate=date===day()?'':date;paintTasks()
}
$('today8').onclick=()=>selectDate8(day())
$('prev8').onclick=()=>selectDate8(shiftDate(chosenDate||day(),-1))
$('next8').onclick=()=>selectDate8(shiftDate(chosenDate||day(),1))
$('planDate').onchange=()=>selectDate8($('planDate').value||day())
function paintTasks(){
 const date=chosenDate||day(),tasks=plan8(date),root=$('list8')
 $('planDate').value=date;$('todoHeading').textContent=date===day()?'Today’s priorities':'Priorities · '+fmt(date)
 root.replaceChildren()
 let completed=0
 for(const task of tasks){
  const row=el('div','','item8'),box=el('input',''),edit=el('button',task.name)
  box.type='checkbox';box.disabled=date>day();box.checked=task.done.includes(date)
  box.setAttribute('aria-label',task.name)
  if(box.checked)completed++
  box.onchange=()=>{
   task.done=box.checked?[...task.done,date]:task.done.filter(d=>d!==date);save()
  }
  edit.append(el('small',[task.rank,task.time,task.repeat==='Once'?(date!==task.start?'From '+fmt(task.start):''):task.repeat].filter(Boolean).join(' · ')))
  edit.onclick=()=>showTask(task)
  row.append(box,edit);root.append(row)
 }
 const bar=el('div','');bar.style.width=completed/Math.max(1,tasks.length)*100+'%'
 $('progress8').replaceChildren(bar)
 $('count8').textContent=tasks.length?completed+' of '+tasks.length+' complete · Select a title to edit':'Choose one small thing to get done. Add a priority above.'
}
const amMap={amMood:'mood',amEnergy:'energy',amSleep:'sleep',amQuality:'quality',amBack:'back',amKnee:'knee',amSore:'sore',intention8:'am'}
const pmMap={pmMood:'moodPM',pmEnergy:'energyPM',pmWin:'win'}
let checkDate='',evening=false
function reflect8(date,pm){
 checkDate=date;evening=pm
 const d=record8(date)||{}
 $('reflectDate').textContent=fmt(date);$('reflectTitle').textContent=pm?'Evening reflection':'Morning check-in'
 $('amFields').hidden=pm;$('pmFields').hidden=!pm
 for(const [id,key] of Object.entries({...amMap,...pmMap}))$(id).value=d[key]||''
 for(const k of ['learn','thanks','improve'])$(k+'8').value=d.pm?.[k]||''
 for(const id of ['first8','second8','third8','tomorrow8'])$(id).value=''
 $('reflectBox').showModal()
}
$('morning8').onclick=()=>reflect8(day(),false)
$('evening8').onclick=()=>reflect8(day(),true)
$('cancelReflect').onclick=()=>$('reflectBox').close()
$('reflectForm').onsubmit=e=>{
 e.preventDefault()
 const patch=Object.fromEntries(Object.entries(evening?pmMap:amMap).map(([id,k])=>[k,$(id).value.trim()]))
 if(evening)patch.pm=Object.fromEntries(['learn','improve','thanks'].map(k=>[k,$(k+'8').value.trim()]))
 if(!evening&&!keepNight(record8(checkDate),patch.sleep,checkDate))return
 if(!evening&&record8(checkDate)?.night&&record8(checkDate).sleep!==patch.sleep)delete record8(checkDate).night
 patch8(checkDate,patch)
 if(evening)add8($('tomorrow8').value,shiftDate(checkDate,1))
 else for(const id of ['first8','second8','third8'])add8($(id).value,checkDate)
 chosenDate='';$('reflectBox').close();save('Check-in saved')
}
function recap8(parent,d){
 const summary=[['Intention',d.am],['Learned',d.pm?.learn],['Improve',d.pm?.improve],['Grateful for',d.pm?.thanks]].filter(([,v])=>v).map(([label,v])=>label+' · '+v)
 if(summary.length)parent.append(el('p',summary.join(' · '),'note'))
 const row=el('div','','row8')
 for(const pm of [false,true]){
  const b=el('button',pm?'Evening':'Morning')
  b.onclick=()=>reflect8(d.date,pm);row.append(b)
 }
 parent.append(row)
}
