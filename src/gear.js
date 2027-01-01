const shared={'Headlamp':['Camping','Climbing','Cycling','Fishing','Hiking'],'Tent':['Camping','Fishing'],'Rain shell':['Hiking','Fishing','Camping'],'Daypack':['Hiking','Cycling'],'Sleeping bag':['Camping','Climbing']}
const norm=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
const validTag=t=>typeof t==='string'&&t.trim().length>0&&t.length<=24
function uniqueTags(values){
 let tags=new Map()
 for(let t of values){let n=norm(t);if(!tags.has(n))tags.set(n,categories.find(c=>norm(c)===n)||t.trim())}
 return [...tags.values()].sort((a,b)=>a.localeCompare(b))
}
function consolidate(records){
 let map=new Map()
 for(let r of records){
  let k=norm(r.itemName),g=map.get(k),row={...r,tags:uniqueTags(r.tags)}
  delete row.category
  if(!g){map.set(k,row);continue}
  let [keep,extra]=Number(row.paid)>Number(g.paid)||row.status==='Owned'&&!+g.paid&&g.status!=='Owned'?[row,g]:[g,row]
  keep.tags=uniqueTags([...keep.tags,...extra.tags])
  if(!keep.estimate)keep.estimate=extra.estimate
  keep.archive=[...(keep.archive||[]),...extra.archive||[],JSON.stringify(Object.fromEntries(gearKeys.map(x=>[x,extra[x]])))]
  map.set(k,keep)
 }
 return [...map.values()]
}
let activeTag='',chosen=[]
function allTags(){return uniqueTags([...categories,...state.gear.flatMap(g=>g.tags)])}
function tagButton(name,pressed,fn){
 let b=el('button',name);b.type='button';b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b
}
function paintTags(){
 let root=$('tagBar'),tags=allTags()
 if(!tags.includes(activeTag))activeTag=''
 root.replaceChildren()
 for(let tag of ['',...tags]){
  let count=state.gear.filter(g=>!tag||g.tags.some(t=>norm(t)===norm(tag))).length
  let b=tagButton(tag||'All gear',activeTag===tag,()=>{activeTag=tag;paintGear()})
  b.append(el('span',count));root.append(b)
 }
}
function picker(){
 let root=$('tagPicker');root.replaceChildren()
 for(let tag of uniqueTags([...allTags(),...chosen])){
  let has=chosen.some(t=>norm(t)===norm(tag))
  root.append(tagButton(tag,has,()=>{chosen=has?chosen.filter(t=>norm(t)!==norm(tag)):uniqueTags([...chosen,tag]);picker()}))
 }
}
function addCustom(){let t=$('customTag').value.trim();if(validTag(t))chosen=uniqueTags([...chosen,t]);$('customTag').value='';picker()}
$('addTag').onclick=addCustom
$('customTag').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addCustom()}}
for(let id of ['status','statusFilter'])for(let s of statuses)$(id).add(new Option(s,s))
function gearEdit(i,seed={}){
 gi=i;let g=state.gear[i]||{tags:[activeTag||'Hiking'],status:statuses[0],priority:priorities[0],...seed}
 $('gt').textContent=i<0?'Add equipment':'Edit equipment';$('delGear').hidden=i<0
 for(let k of [...gearKeys,'grams'])$(k).value=g[k]||''
 $('customTag').value='';chosen=g.tags.slice();picker();$('gearDialog').showModal()
}
$('addGear').onclick=()=>gearEdit(-1)
$('gc').onclick=()=>$('gearDialog').close()
$('gearForm').onsubmit=e=>{
 e.preventDefault()
 if($('customTag').value.trim())addCustom()
 if(!chosen.length)return alert('Choose at least one activity tag.')
 let item={...state.gear[gi],grams:$('grams').value,...Object.fromEntries(gearKeys.map(k=>[k,$(k).value.trim()])),tags:uniqueTags(chosen)}
 if(!validGear(item))return alert('Check the item name, whole tugrik prices and link starting with https:// or http://.')
 let existing=state.gear.findIndex((g,i)=>i!==gi&&norm(g.itemName)===norm(item.itemName))
 if(existing>=0){
  if(!confirm('This name already exists. Combine tags into one item and count its cost once? The higher paid amount takes priority. You can review the other details in Gear. Cancel and give different models distinct names to keep both.'))return
 }
 let updated=state.gear.slice()
 if(gi<0)updated.push(item);else updated[gi]=item
 let prev=state.gear[gi]?.itemName
 state.gear=consolidate(updated)
 let current=state.gear.find(g=>norm(g.itemName)===norm(item.itemName))
 for(let p of Object.values(state.jim.packs))p.items=[...new Set(p.items.map(x=>x===prev||norm(x)===norm(item.itemName)?current.itemName:x))]
 $('gearDialog').close();$('search').value=$('statusFilter').value=''
 if(!item.tags.includes(activeTag))activeTag=''
 save(existing>=0?'Tags combined':'Equipment saved')
}
function visibleGear(){
 let query=norm($('search').value),status=$('statusFilter').value,sort=$('sortBy').value
 let compare=(a,b)=>{
  let x=a.g,y=b.g,abc=x.itemName.localeCompare(y.itemName,undefined,{sensitivity:'base',numeric:true})
  if(sort==='latest')return b.i-a.i
  if(sort==='name')return abc
  if(sort==='activity')return x.tags[0].localeCompare(y.tags[0])||abc
  if(sort==='paid')return y.paid-x.paid||abc
  if(sort==='high'||sort==='low')return Number(!x.estimate)-Number(!y.estimate)||(sort==='high'?-1:1)*(x.estimate-y.estimate)||abc
  return priorities.indexOf(x.priority)-priorities.indexOf(y.priority)||abc
 }
 return state.gear.map((g,i)=>({g,i})).filter(({g})=>(!activeTag||g.tags.some(t=>norm(t)===norm(activeTag)))&&(!status||g.status===status)&&norm([g.itemName,...g.tags,g.details,g.priority].join(' ')).includes(query)).sort(compare)
}
$('delGear').onclick=()=>{if(confirm('Delete this equipment record?')){for(let p of Object.values(state.jim.packs))p.items=p.items.filter(x=>x!==state.gear[gi].itemName);state.gear.splice(gi,1);$('gearDialog').close();save('Item deleted')}}
const money=n=>'₮'+Number(n).toLocaleString('en-US')
function totals(){let pending=state.gear.filter(g=>['Wishlist','To rent','Ordered'].includes(g.status));return {owned:state.gear.filter(g=>g.status==='Owned').length,paid:state.gear.reduce((n,g)=>n+Number(g.paid),0),planned:pending.reduce((n,g)=>n+Math.max(0,Number(g.estimate)-Number(g.paid)),0),unknown:pending.filter(g=>!g.estimate).length}}
function paintGear(){paintTags()
 let t=totals();$('gQuick').textContent=t.owned+' owned · '+state.gear.filter(g=>g.status==='Wishlist').length+' wanted'
 $('stats').replaceChildren();for(let [label,value] of [['Owned',t.owned+' / '+state.gear.length],['Paid',money(t.paid)],['Still planned',money(t.planned)]]){let card=el('div','');card.append(el('small',label),el('b',value));$('stats').append(card)}
 $('ideas').replaceChildren()
 for(let [category,itemName] of suggestions){let item=el('div','','row'),info=el('div',''),exists=state.gear.some(g=>g.itemName&&norm(g.itemName)===norm(itemName)),button=el('button',exists?'Added':'＋ Add','muted');button.disabled=exists;button.onclick=()=>gearEdit(-1,{tags:shared[itemName]||[category],itemName,priority:category==='Climbing'?'Ask guide':category==='Camping'?'Later':'First'});info.append(el('small',(shared[itemName]||[category]).join(' · ')),el('h3',itemName));item.append(info,button);$('ideas').append(item)}
 let root=$('gearList');root.replaceChildren();let count=0
 visibleGear().forEach(({g,i})=>{
 count++;let row=el('div','','row gearitem'),info=el('div',''),edit=el('button','Edit','muted'),price=el('div',g.estimate?money(g.estimate)+' est.':'No estimate','gprice')
 info.append(el('h3',g.itemName),el('span',g.status,'chip'+(g.status==='Owned'?' owned':'')),el('small','Priority · '+g.priority+(g.grams?' · '+g.grams+' g':'')));let badges=el('div','','badges');for(let tag of g.tags)badges.append(el('span',tag,'badge'));info.append(badges);if(g.details)info.append(el('div',g.details,'note'))
 if(g.archive?.length){let arch=el('details','');arch.append(el('summary','Review merged details ('+g.archive.length+')'));for(let txt of g.archive){let desc=txt;try{let obj=JSON.parse(txt);desc=gearKeys.filter(k=>obj[k]).map(k=>k+' · '+obj[k]).join('\n')}catch{}arch.append(el('p',desc,'note'))}info.append(arch)}
 if(g.url){let a=el('a','Product link ↗');a.href=g.url;a.target='_blank';a.rel='noopener noreferrer';info.append(a)}
 if(g.paid)price.append(el('small',money(g.paid)+' paid'));edit.onclick=()=>gearEdit(i);row.append(info,price,edit);root.append(row)})
 $('matches').textContent=count+' displayed · Totals cover all items'+(t.unknown?' · '+t.unknown+' without estimates excluded from plan':'')
 if(!count)root.append(el('p',state.gear.length?'No matches. Try a different filter.':'No equipment yet. Add an item or browse starter ideas.','empty'))
}
$('search').oninput=paintGear;$('sortBy').onchange=paintGear;$('statusFilter').onchange=paintGear

