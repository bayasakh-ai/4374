const moves5={
 pumps:['Ankle pumps',4,'Lie comfortably on your back. Keep your heels on the mat and move both feet gently at the ankles.','Point toes','Draw toes back'],
 slideL:['Left heel slide',6,'Lie on your back. Slowly slide your left heel toward you within a comfortable range. Return it along the mat.','Slide left heel in','Slide back'],
 slideR:['Right heel slide',6,'Lie on your back. Slowly slide your right heel toward you within a comfortable range. Return it along the mat.','Slide right heel in','Slide back'],
 bridge:['Glute bridge',6,'Feet flat, knees bent. Lift the hips only as far as comfortable without arching your back. Lower smoothly.','Lift hips','Lower slowly'],
 reachL:['Left arm reach',6,'On hands and knees, keep your trunk still. Reach your left arm forward to shoulder level, then bring it back.','Reach left','Hand down'],
 reachR:['Right arm reach',6,'On hands and knees, keep your trunk still. Reach your right arm forward to shoulder level, then bring it back.','Reach right','Hand down'],
 push:['Knee push-up',6,'Hands just outside shoulder width. Keep knees, hips and shoulders in line. Bend elbows a little and press up. Skip if kneeling hurts.','Bend elbows','Press up'],
 knees:['Kneeling plank',0,'Forearms on the mat, elbows below shoulders. Keep shoulders, hips and knees aligned. Breathe normally. Lower if alignment slips.'],
 plank:['Forearm plank',0,'Support yourself on forearms and toes. Keep elbows below shoulders and your body straight. Breathe and stop before sagging.'],
 pelvic:['Kegels',9,'Gently lift the pelvic floor for 3 seconds, then relax fully for 6. Keep breathing with your legs, belly and buttocks relaxed.'],
 quick:['Quick Kegels',5,'Briefly lift the pelvic floor, then release fully. Breathe normally. Skip if you feel pain or cannot relax completely.'],
 manual:['Physio timer',0,'Follow your clinician’s instructions.']
}
const presets={
 ease:['Mat mobility','pumps','slideL','slideR'],
 hips:['Glute strength','slideL','slideR','bridge'],
 balance:['Core control','reachL','reachR'],
 upper:['Upper body','push','knees'],
 short:['Kneeling plank','knees'],
 full:['Full plank','plank'],
 body:['Mat strength','bridge','reachL','reachR','push'],
 pelvic:['Kegels · slow','pelvic'],
 quick:['Kegels · quick','quick']
}
const levels={gentle:[1,5,30],steady:[3,10,20],challenge:[5,20,20]}
const weekNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
function emptyTraining(){return {courses:[],week:Array(7).fill(''),prefs:{level:'gentle',voice:false,sound:false,buzz:false}}}
function validateTraining(t){
 const ok=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max
 if(!t||!Array.isArray(t.courses)||!Array.isArray(t.week)||t.week.length!==7||!t.prefs||!Object.hasOwn(levels,t.prefs.level)||!['voice','sound','buzz'].every(k=>typeof t.prefs[k]==='boolean'))throw Error()
 let ids=new Set(Object.keys(presets))
 for(let c of t.courses){
  if(!c||typeof c.id!=='string'||! /^(back|knee|c[0-9]+)$/.test(c.id)||ids.has(c.id)||typeof c.name!=='string'||!c.name.trim()||c.name.length>70||!Array.isArray(c.steps)||!ok(c.steps.length,40))throw Error()
  ids.add(c.id)
  for(let s of c.steps)if(!s||typeof s.key!=='string'||!Object.hasOwn(moves5,s.key)||!ok(s.n,moves5[s.key][1]?30:600)||!ok(s.rest,300)||typeof s.note!=='string'||s.note.length>350||typeof s.title!=='string'||s.title.length>65||s.key==='manual'&&(!s.title.trim()||!s.note.trim()))throw Error()
 }
 if(t.week.some(x=>x!==''&&!ids.has(x)))throw Error()
 return t
}
function getCourse(id){return state.training.courses.find(c=>c.id===id)}
function choices(){return [...Object.entries(presets).map(([id,[name]])=>[id,name]),...state.training.courses.map(c=>[c.id,c.name])]}
function buildPlan(){
 let id=$('routine').value,c=getCourse(id),items=[]
 let list=c?c.steps:presets[id].slice(1).map(key=>({key,n:Number($(moves5[key][1]?'reps':'hold').value),rest:Number($('breakTime').value)}))
 list.forEach(({key,n,note,title},i)=>{
  let [name,period,tip]=moves5[key],hold=!period
  let label=title||name
  if(i)items.push({rest:true,key:'rest',id:'rest',title:'Rest',period:4,cycles:1,tip:'Breathe normally. Get ready for '+label+'. Pause if you need more time.',length:list[i-1].rest})
  items.push({key,id:key,title:label,period:period||n,tip:note||tip,cycles:hold?1:n,length:hold?n:n*period,hold})
 });return items
}
function isPelvic(m){return m&&(m.id==='quick'||m.id==='pelvic')}
function guidance(){
 const custom=getCourse($('routine').value)
 const risk=program.some(m=>['plank','knees','bridge','push','reachL','reachR'].includes(m.key))
 $('guard').textContent=custom&&['back','knee'].includes(custom.id)?'Use only the plan your physiotherapist gave you. Stop if pain increases.':risk?'With ongoing back or knee pain, have your physiotherapist check these movements before trying them. Skip painful positions.':program.some(isPelvic)?'Use only if comfortable. Breathe normally and release fully. Stop if painful.':'Work within a comfortable range. Stop if symptoms worsen. Check with a clinician before new exercises if pain persists.'
 $('configNote').textContent=custom?'Your course uses the reps, hold times and rests saved in the builder.':'Difficulty changes repetitions, hold duration and rest. You can adjust each separately. These are timer presets, not strength targets.'
 $('editCourse').hidden=!custom
}
function drawPose(m,t){
 let cycle=Math.floor(t/m.period),u=(t/m.period)%1
 let cue=m.rest?'Recover':m.hold?(m.id==='manual'?'Follow your instructions':'Hold and breathe'):moves5[m.id][u<.5?3:4]
 let art=m.id,progress=u
 if(isPelvic(m)){
  let elapsed=t%m.period,limit=m.id==='quick'?1:3
  cue=(elapsed<limit?'Lift gently':'Relax fully')+' · '+Math.ceil((elapsed<limit?limit:m.period)-elapsed)+'s'
  progress=elapsed<limit?elapsed/limit/3:1/3+2/3*(elapsed-limit)/(m.period-limit)
  art='kegel'
 }
 if(animateCoach||!$('figure').innerHTML)$('figure').innerHTML=pose(art,animateCoach?progress:0,cycle)
 $('cue').textContent=cue
}
function timed(m){return m.hold?Math.max(0,Math.min(m.length,Math.floor(position))):portion(m)*m.period}
function mark(){
 let m=program[index];if(!m||m.rest||position<=0)return
 let seconds=timed(m)
 if(seconds)doneMoves.push({name:m.title,count:String(m.hold?seconds:portion(m)),sets:'1',unit:m.hold?'seconds':'reps',seconds})
}

