function optionList(node,list,value){
 node.replaceChildren()
 for(let [id,label] of list)node.add(new Option(label,id))
 node.value=value
}
function todayCode(){return state.training.week[(new Date().getDay()+6)%7]}
function displayToday(){
 let name=choices().find(pair=>pair[0]===todayCode())?.[1]
 $('todayCourse').textContent='Today · '+(name||'Rest day')
 $('loadToday').hidden=!name
 $('homeToday').textContent=name?'Today · '+name:'Plan your week'
}
function refreshList(id){
 optionList($('routine'),choices(),id||todayCode()||'ease')
 displayToday()
}
function loadTraining(){
 refreshList()
 $('level5').value=state.training.prefs.level
 applyLevel()
 for(let name of ['sound','voice','buzz'])$(name).checked=state.training.prefs[name]
}
function applyLevel(){
 let [r,h,b]=levels[$('level5').value]
 $('reps').value=String(r);$('hold').value=String(h);$('breakTime').value=String(b)
}
$('level5').onchange=()=>{applyLevel();state.training.prefs.level=$('level5').value;save();resetPlayer()}
$('hold').onchange=resetPlayer
$('loadToday').onclick=()=>{if(todayCode()){refreshList(todayCode());resetPlayer()}}
$('weekBtn').onclick=()=>{
 let wrap=$('weekFields');wrap.replaceChildren()
 weekNames.forEach((d,i)=>{
  let l=el('label',d),s=el('select','')
  optionList(s,[['','Rest'],...choices()],state.training.week[i]);l.append(s);l.field=s;wrap.append(l)
 })
 $('weekDialog').showModal()
}
$('weekClose').onclick=()=>$('weekDialog').close()
$('weekForm').onsubmit=e=>{
 e.preventDefault()
 state.training.week=Array.from($('weekFields').children,l=>l.field.value)
 $('weekDialog').close();displayToday();save('Weekly plan saved')
}
let draft=''
function buildRow(step={}){
 const box=$('steps5')
 if(box.children.length>=40)return alert('Up to 40 movements per course.')
 let row=el('div','','block5')
 row.innerHTML='<div class="line"><b class="tag">Movement</b><button type="button" data-up aria-label="Move up">↑</button><button type="button" data-down aria-label="Move down">↓</button><button class="danger" type="button" data-remove>Remove</button></div><select data-key aria-label="Movement"></select><label data-other>Movement name<input maxlength="65" data-title></label><div class="pair"><label><span data-unit></span><input type="number" min="1" required data-n></label><label>Rest after · sec<input type="number" min="1" max="300" required data-rest></label></div><label>Instructions<textarea rows="2" maxlength="350" data-note></textarea></label>'
 const grab=k=>row.querySelector('[data-'+k+']'),rehab=draft==='back'||draft==='knee'
 let sel=grab('key'),num=grab('n'),note=grab('note'),title=grab('title')
 optionList(sel,Object.entries(moves5).map(([k,m])=>[k,k==='manual'?'My timed movement':m[0]]),step.key||(rehab?'manual':'pumps'))
 function units(){
  let key=sel.value,manual=key==='manual',reps=moves5[key][1]
  grab('other').hidden=!manual;title.required=manual
  grab('unit').textContent=reps?'Reps':'Duration · sec';num.max=reps?30:600
  num.value=rehab||manual?'':reps?'3':'5'
  note.required=manual||rehab;note.placeholder=manual||rehab?'Enter your clinician’s instructions':moves5[key][2]
 }
 units();num.value=step.n??num.value;grab('rest').value=step.rest??'30';note.value=step.note||'';title.value=step.title||''
 sel.onchange=()=>{units();note.value='';title.value=''}
 grab('remove').onclick=()=>row.remove()
 grab('up').onclick=()=>{if(row.previousElementSibling)box.insertBefore(row,row.previousElementSibling)}
 grab('down').onclick=()=>{if(row.nextElementSibling)box.insertBefore(row.nextElementSibling,row)}
 row.read=()=>({key:sel.value,n:Number(num.value),rest:Number(grab('rest').value),title:sel.value==='manual'?title.value.trim():'',note:note.value.trim()})
 box.append(row)
}
function designer(id=''){
 draft=id
 let c=getCourse(id),rehab=id==='back'||id==='knee'
 $('builderTitle').textContent=rehab?(id==='back'?'Back rehab':'Knee rehab'):c?'Edit course':'Build course'
 $('customName').value=c?.name||(rehab?$('builderTitle').textContent:'')
 $('help5').textContent=rehab?'Only enter exercises and timings agreed with your physiotherapist. Use My timed movement for a timer without a demonstration. Final rest is ignored.':'Add moves in order. Repeat a move to create another set. Rest after the last move is ignored. The custom timer has no movement demo.'
 $('trash5').hidden=!c;$('steps5').replaceChildren()
 if(c)c.steps.forEach(buildRow);else buildRow()
 $('designer').showModal()
}
$('more5').onclick=()=>buildRow()
$('builderClose').onclick=()=>$('designer').close()
$('buildBtn').onclick=()=>designer()
$('editCourse').onclick=()=>designer($('routine').value)
$('backBtn').onclick=()=>designer('back')
$('kneeBtn').onclick=()=>designer('knee')
function updateCourse(c){
 let t=state.training,id=c?.id||draft
 let courses=t.courses.filter(x=>x.id!==id)
 if(c)courses.push(c)
 state.training=validateTraining({...t,courses,week:t.week.map(x=>!c&&x===id?'':x)})
}
$('buildForm').onsubmit=e=>{
 e.preventDefault()
 let steps=Array.from($('steps5').children,x=>x.read()),name=$('customName').value.trim()
 if(!steps.length)return alert('Add at least one movement.')
 if(!name||choices().some(([id,label])=>id!==draft&&norm(label)===norm(name)))return alert('Use a unique course name.')
 if((draft==='back'||draft==='knee')&&steps.some(x=>!x.note))return alert('Enter instructions for each movement.')
 let c={id:draft||'c'+Date.now(),steps,name}
 try{updateCourse(c)}catch{return alert('Check each movement, instruction and duration.')}
 $('designer').close();refreshList(c.id);resetPlayer();save('Course loaded')
}
$('trash5').onclick=()=>{
 if(!confirm('Delete this course and change its scheduled days to rest?'))return
 updateCourse(null);$('designer').close();refreshList();resetPlayer();save('Deleted')
}
