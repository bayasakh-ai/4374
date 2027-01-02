function localMinute(now=new Date()){
 return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function minutes8(d){
 if(d?.night)return nightMinutes(d.night)-d.night.awake
 return d?.sleep!==''&&d?.sleep!=null?Math.round(Number(d.sleep)*60):null
}
function duration8(n){
 return n===null?'—':Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')+'m'
}
function keepNight(old,hours,date){
 return !old?.night||old.sleep===hours&&date===old.date||confirm('Changing sleep hours or moving this day removes its detailed sleep times. Continue?')
}
function avg8(days){
 const values=days.map(minutes8).filter(n=>n!==null)
 return values.length?duration8(Math.round(values.reduce((a,b)=>a+b,0)/values.length))+' · '+values.length+' logged':'No nights logged'
}
function nightFromForm(){
 return {start:$('bedStart').value,end:$('bedEnd').value,awake:Number($('awake8').value),wakes:Number($('wakes8').value)}
}
function estimate8(){
 const n=nightFromForm(),bed=nightMinutes(n),slept=bed-n.awake
 const ok=stamp8(n.start)&&stamp8(n.end)&&bed<=1440&&slept>0&&n.end<=localMinute()&&minute8(n.awake)
 $('estimate8').textContent=ok?duration8(bed)+' in bed · '+duration8(slept)+' estimated sleep':'Enter a completed night of up to 24 hours, with less awake time than time in bed.'
 return ok
}
let finishing8=false,nightDate=''
function openNight(date,finish=false){
 finishing8=finish;nightDate=date
 const d=record8(date),n=d?.night
 $('bedStart').value=finish?state.jim.bed:n?.start||''
 $('bedEnd').value=finish?localMinute():n?.end||(date===day()?localMinute():date+'T08:00')
 $('awake8').value=finish?'':n?.awake??''
 $('wakes8').value=finish?'':n?.wakes??''
 $('nightQuality').value=d?.quality||''
 $('discard8').hidden=!finish
 $('bedEnd').max=day()+'T23:59'
 $('bedEnd').min=finish?'':date+'T00:00'
 if(!finish)$('bedEnd').max=date+'T23:59'
 estimate8();$('nightBox').showModal()
}
$('nightForm').oninput=estimate8
$('bed8').onclick=()=>{
 if(state.jim.bed)return openNight(day(),true)
 state.jim.bed=localMinute();save('Bedtime saved · tap I’m awake when you wake up')
}
$('editNight').onclick=()=>openNight(day())
$('cancelNight').onclick=()=>$('nightBox').close()
$('discard8').onclick=()=>{
 if(confirm('Discard the running sleep timer?')){
  delete state.jim.bed;$('nightBox').close();save('Timer discarded')
 }
}
$('nightForm').onsubmit=e=>{
 e.preventDefault()
 if(!estimate8())return
 const night=nightFromForm(),date=night.end.slice(0,10)
 if(!finishing8&&date!==nightDate)return alert('Choose the wake date in the sleep calendar first.')
 if(minutes8(record8(date))!==null&&!confirm('Replace sleep details for '+date+'? Other journal information stays.'))return
 patch8(date,{night,sleep:String(Number(((nightMinutes(night)-night.awake)/60).toFixed(1))),quality:$('nightQuality').value})
 if(finishing8)delete state.jim.bed
 $('nightBox').close();save('Sleep logged for '+date)
}
function sleepBar8(date){
 const b=el('button',''),n=minutes8(record8(date)),bar=el('i','')
 bar.style.height=(n===null?0:Math.max(2,Math.min(45,n/16)))+'px'
 b.append(el('span',n===null?'–':Math.floor(n/60)+':'+String(n%60).padStart(2,'0')),bar,el('span',fmt(date,{weekday:'short'})))
 b.title=date+' · '+duration8(n);b.onclick=()=>openNight(date)
 return b
}
function paintSleep(){
 const j=state.jim,d=record8(day()),n=minutes8(d)
 $('slept8').textContent=j.bed?'Sleep in progress':n===null?'Log last night':duration8(n)
 $('sleepInfo').textContent=j.bed?'Started '+j.bed.replace('T',' '):[
  d?.night?d.night.start.slice(-5)+' – '+d.night.end.slice(-5)+' · '+duration8(nightMinutes(d.night))+' in bed':'',
  d?.quality?'Quality '+d.quality+'/10':'',j.sleepGoal?'Goal '+duration8(j.sleepGoal):''
 ].filter(Boolean).join(' · ')||'Enter your times or start a timer tonight.'
 $('bed8').textContent=j.bed?'I’m awake':'Going to sleep'
 const dates=Array.from({length:7},(_,i)=>day(i-6))
 $('weekSleep').replaceChildren(...dates.map(sleepBar8))
 $('sleepAverage').textContent='7-day average · '+avg8(dates.map(record8))
}
let month8=''
function drawMonth(){
 const start=month8+'-01',root=$('calendar8'),goal=state.jim.sleepGoal
 $('month8').textContent=fmt(start,{month:'long',year:'numeric'})
 $('nextMonth8').disabled=month8>=day().slice(0,7)
 root.replaceChildren()
 for(const name of ['M','T','W','T','F','S','S'])root.append(el('small',name))
 for(let i=0;i<(new Date(start).getUTCDay()+6)%7;i++)root.append(el('span',''))
 const rows=[]
 for(let i=0;i<31;i++){
  const date=shiftDate(start,i)
  if(date.slice(0,7)!==month8)break
  const d=record8(date),m=minutes8(d),b=el('button',i+1,m===null?'':goal&&m>=goal?'met8':'logged8')
  b.disabled=date>day()
  b.append(el('small',m===null?'–':(m/60).toFixed(1)))
  b.title=date+' · '+duration8(m)
  b.onclick=()=>{$('trendsBox').close();openNight(date)}
  root.append(b);rows.push(d)
 }
 $('averages8').replaceChildren()
 pairRow($('averages8'),'Last 7 days',avg8(Array.from({length:7},(_,i)=>record8(day(-i)))))
 pairRow($('averages8'),'Last 30 days',avg8(Array.from({length:30},(_,i)=>record8(day(-i)))))
 pairRow($('averages8'),'Selected month',avg8(rows))
 $('calendarHint').textContent='Hours per night · '+(goal?rows.filter(r=>minutes8(r)>=goal).length+' nights met your '+duration8(goal)+' goal (green).':'Set a goal to highlight nights that meet it.')
}
$('trends8').onclick=()=>{
 month8=day().slice(0,7);$('goalHours').value=state.jim.sleepGoal?String(state.jim.sleepGoal/60):''
 drawMonth();$('trendsBox').showModal()
}
$('goal8').onsubmit=e=>{
 e.preventDefault();state.jim.sleepGoal=Math.round(Number($('goalHours').value)*60);save('Sleep goal saved');drawMonth()
}
$('closeTrends').onclick=()=>$('trendsBox').close()
$('lastMonth8').onclick=()=>{month8=shiftDate(month8+'-01',-1).slice(0,7);drawMonth()}
$('nextMonth8').onclick=()=>{month8=shiftDate(month8+'-01',31).slice(0,7);drawMonth()}
