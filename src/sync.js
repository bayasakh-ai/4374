const tokenKey='jim-private-key'
let credential='',busy=false,conflict=null,syncTimer,remember=false
const onWeb=typeof location!=='undefined' && location.protocol==='https:'
function syncLabel(msg){
 $('syncLabel').textContent=msg
 $('syncMessage').textContent=msg+(storedAt?' · Last synced '+new Date(storedAt).toLocaleString():'')
 $('pairArea').hidden=!!credential||!onWeb
 $('linkedArea').hidden=!credential
 $('chooseCopy').hidden=!conflict
 for(const id of ['linkKey','syncNow','disconnect','takeRemote','sendLocal'])$(id).disabled=busy
}
function displayProfile(){
 const profile=state.jim.profile
 let name=profile?.name||'My profile'
 if(profile?.goal)name+=' · '+$('total').textContent+'/'+profile.goal+' min in 7 days'
 $('profileName').textContent=name
}
$('accountOpen').onclick=()=>{
 $('nickname').value=state.jim.profile?.name||''
 $('weekGoal').value=state.jim.profile?.goal||''
 $('layout10').value=state.jim.layout||'side'
 $('account').showModal()
}
$('accountClose').onclick=()=>$('account').close()
$('profileForm').onsubmit=e=>{
 e.preventDefault()
 state.jim.layout=$('layout10').value
 state.jim.profile={name:$('nickname').value.trim(),goal:Number($('weekGoal').value)}
 save('Profile saved');$('account').close()
}
$('makeKey').onclick=()=>{
 $('pairKey').value=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
 syncLabel('Key generated · copy it to your password manager')
}
$('copyKey').onclick=async()=>{
 if(!$('pairKey').value)return
 try{await navigator.clipboard.writeText($('pairKey').value);syncLabel('Copied · keep this key private')}
 catch{syncLabel('Clipboard blocked · select the key and copy it manually')}
}
$('pairForm').onsubmit=e=>{
 e.preventDefault()
 if(busy||blocked||!onWeb)return
 credential=$('pairKey').value
 remember=$('rememberKey').checked
 $('pairKey').value=''
 syncJournal()
}
function forget(){
 credential='';remember=false;conflict=null
 try{localStorage.removeItem(tokenKey)}catch{}
}
$('disconnect').onclick=()=>{
 if(busy)return
 forget()
 syncLabel('Disconnected · copies remain here and in D1')
}
function queueSync(){
 if(!credential||blocked)return
 if(conflict){conflict=null}
 syncLabel('Changes saved here · sync pending')
 clearTimeout(syncTimer)
 syncTimer=setTimeout(()=>syncJournal(),900)
}
async function requestJournal(payload){
 const options={method:payload?'PUT':'GET',headers:{Authorization:'Bearer '+credential},
  cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(15000)}
 if(!payload&&revision&&!dirty&&!conflict)options.headers['X-Journal-Revision']=String(revision)
 if(payload){
  options.headers['Content-Type']='application/json'
  options.body=JSON.stringify(payload)
 }
 const response=await fetch('/api/journal',options)
 if(!response.ok)throw response.status
 if(!response.headers.get('content-type')?.includes('application/json'))throw 503
 const result=await response.json()
 if(!Number.isSafeInteger(result.rev)||result.rev<0)throw 422
 return result
}
function editingNow(){
 return running||started&&!recorded||document.querySelector('dialog[open]:not(#account)')||
  (currentPage!=='home'&&currentPage!=='review')||
  ($('account').open&&($('nickname').value!==(state.jim.profile?.name||'')||
   $('layout10').value!==(state.jim.layout||'side')||$('weekGoal').value!==String(state.jim.profile?.goal||'')))
}
function acceptCopy(data,rev){
 persist(data,rev,false,Date.now())
 state=data;conflict=null;quizState=null;selected9=''
 $('layout10').value=state.jim.layout||'side'
 $('nickname').value=state.jim.profile?.name||''
 $('weekGoal').value=state.jim.profile?.goal||''
 activeTag='';loadTraining();program=[];render()
}
function summaryOf(data){
 return data.days.length+' days, '+data.gear.length+' gear items, '+data.habits.reduce((n,h)=>n+h.dates.length,0)+' habit checks'
}
async function syncJournal(choice=''){
 if(!credential||busy||blocked||!onWeb)return
 if(conflict&&!choice){syncLabel('Choose a copy · sync paused');return}
 busy=true
 syncLabel('Syncing…')
 const before=disk
 let label='Synced'
 try{
  if(before!==localStorage.getItem(deviceKey))throw 412
  const remote=await requestJournal()
  if(!credential||blocked||before!==disk||before!==localStorage.getItem(deviceKey))throw 412
  if(remember&&localStorage.getItem(tokenKey)!==credential)localStorage.setItem(tokenKey,credential)
  if(remote.unchanged&&remote.rev===revision&&!dirty)return
  let incoming=null
  if(remote.rev){
   try{incoming=parse(JSON.stringify(remote.data))}catch{throw 422}
  }
  const equal=JSON.stringify(incoming)===JSON.stringify(state)
  if(choice&&conflict?.rev!==remote.rev)choice=''
  if(equal){
   if(dirty||revision!==remote.rev||!storedAt)persist(state,remote.rev,false,Date.now())
   conflict=null
  }else if(!choice && (remote.rev<revision||remote.rev!==revision&&dirty||remote.rev===revision&&remote.rev&&!dirty)){
   conflict=remote
   $('difference').textContent='Device · '+summaryOf(state)+' / Cloud · '+(incoming?summaryOf(incoming):'Empty')
   $('takeRemote').hidden=$('remoteCopy').hidden=!incoming
   label='Choose a copy · sync paused'
  }else if(choice==='pull'||(!choice&&incoming&&!dirty)){
   if(editingNow())label='Cloud update waiting · return to Today and sync'
   else acceptCopy(incoming,remote.rev)
  }else{
   const result=await requestJournal({rev:remote.rev,data:state})
   if(result.rev!==remote.rev+1)throw 422
   if(blocked||before!==disk||before!==localStorage.getItem(deviceKey))throw 412
   persist(state,result.rev,false,Date.now())
   conflict=null
  }
 }catch(code){
  if(code===401||code===503)forget()
  label=({401:'Key declined · reconnect',403:'Origin declined',409:'Cloud changed · retry sync',
   412:'Device changed · close other tabs and retry',413:'Too large for sync · export a backup',
   422:'Cloud copy unreadable · check dates and app version',503:'Setup needed · check Worker secret and D1 binding',
   500:'Database unavailable · retry later'})[code]||'Sync unavailable · check connection and device storage'
 }finally{
  busy=false
  syncLabel(blocked?'Save failed · export before reloading':label)
 }
}
$('syncNow').onclick=()=>syncJournal()
$('localCopy').onclick=()=>$('backup').click()
$('remoteCopy').onclick=()=>{
 const a=el('a','')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(conflict.data)],{type:'application/json'}))
 a.download='JIM-cloud-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('takeRemote').onclick=()=>{if(confirm('Replace this device’s journal with the cloud copy?'))syncJournal('pull')}
$('sendLocal').onclick=()=>{if(confirm('Replace the cloud journal with this device’s copy?'))syncJournal('push')}
function startSync(){
 if(blocked)return syncLabel('Cannot read device storage · sync paused')
 if(!onWeb)return syncLabel('Device only · sync requires HTTPS')
 try{credential=localStorage.getItem(tokenKey)||''}catch{}
 syncLabel(credential?'Checking for changes':'Device only · set up sync')
 window.addEventListener('online',()=>syncJournal())
 window.addEventListener('focus',()=>syncJournal())
 window.addEventListener('storage',e=>{
  if(e.key===tokenKey||e.key===null){credential='';remember=false;conflict=null;syncLabel('Key changed · reload')}
  if(e.key===deviceKey||e.key===null){blocked=true;syncLabel('Another tab changed data · reload before editing')}
 })
 setInterval(()=>{if(!document.hidden&&credential&&!conflict)syncJournal()},90000)
 syncJournal()
}
