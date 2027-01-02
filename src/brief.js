function brief8(){
 const d=record8(day()),minutes=minutes8(d),goal=state.jim.sleepGoal
 const energy=d?.energy,previous=state.days.filter(x=>x.date>=day(-7)&&x.date<day()&&activeDay(x))
 const tasks=plan8(day()),next=tasks.find(t=>!t.done.includes(day()))
 const facts=[minutes===null?'':duration8(minutes)+' sleep',energy?'Energy '+energy+'/10':'',d?.mood?'Mood '+d.mood+'/10':'',
 previous.length+' active days in the previous week']
 let title='Start with a check-in',plan='Log your energy and how your body feels. Pick one priority for today.'
 if(state.jim.bed){
  title='Your sleep timer is running';plan='When you wake up, confirm your times and add any minutes spent awake.'
 }else if(d?.pm){
  title='Day wrapped up';plan='Review tomorrow’s priorities and save your bedtime when you’re ready.'
 }else if(d&&[d.back,d.knee,d.sore,d.feet,d.rightKnee].some(n=>Number(n)>0)){
  title='Keep today flexible';plan='You logged discomfort. Rest or choose familiar, comfortable movement. Stop if pain increases. For recurring symptoms, check with your physiotherapist.'
 }else if(d&&activeDay(d)){
  title='Activity logged';plan='Take a moment to record how you felt afterward. A second session is optional.'
 }else if((energy&&+energy<=4)||(d?.quality&&+d.quality<=4)||(goal&&minutes!==null&&minutes<goal)){
  title='Make room for rest';plan='Consider a lighter day. Choose rest or a short, easy walk if comfortable.'
 }else if(d?.am!==undefined&&(!energy||!d.back||!d.knee)){
  title='Morning check-in saved';plan='Add any missing energy, back and knee ratings if you want a movement suggestion.'
 }else if(energy&&d.back&&d.knee){
  title=previous.length?'Keep a familiar pace':'Start small'
  plan=previous.length?'Choose an easy activity you already enjoy. Keep it conversational and check in afterward.':'Try a short, easy walk on level ground if comfortable. Record how it feels.'
 }
 $('briefDate').textContent=fmt(day(),{weekday:'long',month:'short',day:'numeric'})
 $('briefTitle').textContent=title
 $('briefPlan').textContent=plan+(next?' Up next · '+next.name:d?.am?' Today’s intention · '+d.am:'')
 $('briefWhy').textContent=facts.filter(Boolean).join('  /  ')+'  ·  Based on your logs'
 $('morning8').textContent=d?.am!==undefined?'✓ Morning check-in':'Morning check-in'
 $('evening8').textContent=d?.pm?'✓ Evening reflection':'Evening reflection'
}
let rendered8=''
function paintLife(){
 rendered8=day();paintSleep();paintTasks();brief8()
}
if(typeof location!=='undefined')setInterval(()=>{
 if(rendered8!==day()&&!document.querySelector('dialog[open]')){displayToday();render()}
},30000)
