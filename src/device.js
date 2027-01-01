// Keep v6 intact. Store sync metadata and the record in one atomic device write.
let disk=null,revision=0,dirty=false,storedAt=0,blocked=false
const deviceKey='jim-v7-device'
function readDevice(){
 try {
  disk=localStorage.getItem(deviceKey)??null
  if(disk){
   const entry=JSON.parse(disk)
   if(!Number.isSafeInteger(entry.rev)||entry.rev<0)throw Error()
   state=parse(JSON.stringify(entry.data))
   revision=entry.rev;dirty=entry.dirty;storedAt=entry.time
  }else{
   for(const name of [key,'khuiten-v5','khuiten-v3','khuiten-v1']){
    const data=localStorage.getItem(name)
    if(data){state=parse(data);break}
   }
   persist(state,0,JSON.stringify(state)!==JSON.stringify(fresh()),0)
  }
 }catch{blocked=true;$('warning').hidden=false}
}
function persist(data,rev,pending,time){
 if(blocked||disk!==(localStorage.getItem(deviceKey)??null))throw Error('Device copy changed')
 const next=JSON.stringify({data,rev,dirty:pending,time})
 localStorage.setItem(deviceKey,next)
 disk=next;revision=rev;dirty=pending;storedAt=time
}
function save(msg){
 try{
  persist(state,revision,true,storedAt)
  $('warning').hidden=true
  queueSync()
 }catch{
  blocked=true;$('warning').hidden=false
  syncLabel('Save failed · export a backup before reloading')
 }
 render()
 if(msg)say($('warning').hidden?msg:'In memory only. Export a backup.')
}
