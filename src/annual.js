const metricsJ={back:['Lower back',10],knee:['Left knee',10],sleep:['Sleep hours',24],energy:['Energy',10],stress:['Stress',10],quality:['Sleep quality',10],sore:['Soreness',10],effort:['Effort',10],weight:['Weight (kg)',600],waist:['Waist (cm)',400],pulse:['Resting bpm',300],vapes:['Vape sessions',9999],shoulders:['Shoulders',10],neck:['Neck',10],rightKnee:['Right knee',10],feet:['Feet',10],mood:['Morning mood',10],moodPM:['Evening mood',10],energyPM:['Evening energy',10]}
const extraJ=Object.keys(metricsJ).slice(3)
const jimDefaults=()=>({letters:{},cash:[],goal:0,month:'2028-07',packs:{}})
const shortStr=(v,n)=>typeof v==='string'&&v.length<=n
function validJim(j){
 if(j?.profile!=null&&(!shortStr(j.profile.name,48)||!Number.isInteger(j.profile.goal)||j.profile.goal<0||j.profile.goal>10080))throw Error('Invalid profile')
 if(!j||!validGrowth(j)||!validLife(j)||typeof j.letters!=="object"||Array.isArray(j.letters)||typeof j.packs!=="object"||Array.isArray(j.packs)||!Number.isSafeInteger(j.goal)||j.goal<0||!/^\d{4}-(0[1-9]|1[0-2])$/.test(j.month)||!Array.isArray(j.cash)||!j.cash.every(r=>r&&cleanDate(r.date)&&Number.isSafeInteger(r.value)&&Math.abs(r.value)<=99999999999&&shortStr(r.note,150))||!j.letters||!Object.entries(j.letters).every(([y,v])=>/^\d{4}$/.test(y)&&shortStr(v,4000))||!j.packs||!Object.entries(j.packs).every(([k,v])=>/^p\d+$/.test(k)&&shortStr(v.name,80)&&Array.isArray(v.items)&&v.items.every(x=>shortStr(x,80))))throw Error('Invalid JIM data')
 return j
}
function dayExtras(d){
 return validLifeDay(d)&&extraJ.concat('gain').every(k=>d[k]==null||d[k]===''||typeof d[k]==='string'&&/^\d+(\.\d+)?$/.test(d[k])&&Number(d[k])<=(metricsJ[k]?.[1]||20000))&&shortStr(d.place??'',120)&&shortStr(d.win??'',300)&&(!d.track||Array.isArray(d.track)&&d.track.length<=400&&d.track.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=180)))
}
function sumOf(rows,k){return rows.reduce((a,d)=>a+Number(d[k]||0),0)}
function numberJ(n){return n.toLocaleString('en-US',{maximumFractionDigits:2})}
function streakJ(dates){
 let best=0,run=0,last
 for(const x of [...new Set(dates)].sort()){run=last&&shiftDate(last,1)===x?run+1:1;last=x;best=Math.max(run,best)}
 return best
}
function activeDay(d){return +d.mins>0||+d.km>0||d.moves?.some(m=>+m.count>0)}
function yearData(data,y){
 const match=x=>x.slice(0,4)===String(y)
 let days=data.days.filter(x=>match(x.date)).sort((a,b)=>a.date.localeCompare(b.date))
 let hits=data.habits.map(h=>({name:h.name,dates:[...new Set(h.dates.filter(match))]}))
 let active=days.filter(activeDay)
 let trips=days.filter(d=>d.place||d.track?.length)
 let months=Array.from({length:12},(_,i)=>sumOf(days.filter(d=>Number(d.date.slice(5,7))===i+1),'mins'))
 let counts=new Map(days.map(d=>[d.date,1]))
 for(let h of hits)for(let d of h.dates)counts.set(d,(counts.get(d)||0)+1)
 for(const t of data.jim.tasks||[])for(const date of t.done.filter(match))counts.set(date,(counts.get(date)||0)+1)
 const study=Object.entries(data.jim.english?.days||{}).filter(([date])=>match(date))
 for(const [date] of study)counts.set(date,(counts.get(date)||0)+1)
 const cash=data.jim.cash.filter(x=>match(x.date))
 return {study,days,hits,active,trips,months,counts,mins:sumOf(days,'mins'),km:sumOf(days,'km'),gain:sumOf(days,'gain'),marks:hits.reduce((n,h)=>n+h.dates.length,0),net:sumOf(cash,'value')}
}
function statBox(parent,pairs){
 parent.replaceChildren()
 for(let [label,value] of pairs){let cell=el('div','');cell.append(el('b',value),el('small',label));parent.append(cell)}
}
function pairRow(root,label,value){let row=el('div','','line summaryRow');row.append(el('span',label),el('b',value));root.append(row)}
function barJ(root,label,n,peak,text){
 let r=el('div','','strip'),rail=el('div','','rail'),f=el('div','');f.style.width=(100*n/Math.max(peak,1))+'%';rail.append(f);r.append(el('span',label),rail,el('b',text));root.append(r)
}
function reviewDates(){
 let y=+day().slice(0,4)
 let ys=new Set(['2027',String(y),...state.days.map(x=>x.date.slice(0,4)),...state.habits.flatMap(h=>h.dates.map(x=>x.slice(0,4))),...state.jim.cash.map(x=>x.date.slice(0,4)),...(state.jim.tasks||[]).flatMap(t=>t.done.map(x=>x.slice(0,4))),...Object.keys(language9().days).map(d=>d.slice(0,4)),...Object.keys(state.jim.letters)])
 optionList($('reviewYear'),[...ys].sort().reverse().map(x=>[x,x]),ys.has($('reviewYear').value)?$('reviewYear').value:'2027')
 let opts=[['all','All check-ins'],['move','Active minutes'],...state.habits.map((h,i)=>['h'+i,h.name])]
 optionList($('heatKind'),opts,opts.some(x=>x[0]===$('heatKind').value)?$('heatKind').value:'all')
}
function heatmap(a,y){
 const mode=$('heatKind').value,root=$('yearHeat'),hit=a.hits[Number(mode.slice(1))]
 let map=mode==='all'?a.counts:mode==='move'?new Map(a.days.map(d=>[d.date,+d.mins])):new Map((hit?.dates||[]).map(x=>[x,1]))
 root.replaceChildren()
 let grid=el('div','','calendarJ'),labels=el('div','','monthNames')
 let first=y+'-01-01',pad=(new Date(first+'T12:00Z').getUTCDay()+6)%7
 let count=0
 for(let i=0;i<pad;i++)grid.append(el('span',''))
 for(let n=0;n<366;n++){
  let date=shiftDate(first,n)
  if(!date.startsWith(y))break
  if(date.endsWith('-01')){let m=el('span',fmt(date,{month:'short'}));m.style.gridColumn=String(1+Math.floor((pad+n)/7));labels.append(m)}
  let v=map.get(date)||0,future=date>day(),level=mode==='move'?Math.ceil(v/20):hit?v*4:v
  if(v)count++
  let cell=el('button','','tile t'+Math.min(4,level))
  cell.disabled=future
  cell.title=date+' · '+v+(mode==='move'?' min':mode==='all'?' check-ins':' completed')
  cell.setAttribute('aria-label',cell.title)
  cell.onclick=()=>{let d=state.days.find(x=>x.date===date);$('dayDetail').textContent=cell.title+' · '+(d?d.kind+' · '+d.mins+' min':'No journal entry')+' · '+(a.hits.filter(h=>h.dates.includes(date)).map(x=>x.name).join(', ')||'No habits marked')}
  grid.append(cell)
 }
 let scroll=el('div','','heatScroll');scroll.append(labels,grid)
 root.append(scroll,el('small',count+' days marked · '+(mode==='all'?'One point per journal day, completed priority, study day and habit checkmark.':mode==='move'?'Brighter cells mean more minutes.':'One checkmark per day.')+' Select a square for details.'))
 $('dayDetail').textContent=''
}
function paintReview(){
 reviewDates()
 let y=$('reviewYear').value,a=yearData(state,y),ended=day()>y+'-12-31'
 $('yearTitle').textContent='My '+y
 $('letterTitle').textContent='A note for January 1, '+(+y+1)
 $('letterText').textContent=state.jim.letters[y]||'What do you hope to remember about this year?'
 $('summaryText').replaceChildren(el('div',ended?'Full year · January to December':'Year to date · '+fmt(day()),'tag'),el('h2',a.counts.size?'You showed up on '+a.counts.size+(a.counts.size===1?' day.':' different days.'):'Your first entry starts the story.'))
 statBox($('yearStats'),[['Active days',a.active.length],['Activity time',Math.floor(a.mins/60)+'h '+a.mins%60+'m'],['Distance',numberJ(a.km)+' km'],['Ascent',numberJ(a.gain)+' m'],['Habit checkmarks',a.marks],['Adventure days',a.trips.length],['Journal days',a.days.length],['Fund change',money(a.net)],
 ['Priorities done',(state.jim.tasks||[]).reduce((n,t)=>n+t.done.filter(x=>x.startsWith(y+'-')).length,0)],
 ['Morning check-ins',a.days.filter(d=>d.am!==undefined).length],['Evening reflections',a.days.filter(d=>d.pm).length],
 ['Nights logged',a.days.filter(d=>minutes8(d)!==null).length],
 ['English study days',a.study.length],['Correct answers',sumOf(a.study.map(([,stats])=>stats),'correct')]])
 heatmap(a,y)
 for(let id of ['months','habitCounts','activityCounts','bodyReview','memories','badges'])$(id).replaceChildren()
 a.months.forEach((n,i)=>barJ($('months'),fmt(y+'-'+String(i+1).padStart(2,'0')+'-01',{month:'short'}),n,Math.max(...a.months),n+' min'))
 for(let h of a.hits)pairRow($('habitCounts'),h.name,h.dates.length+' days · best '+streakJ(h.dates))
 for(let k of kinds){let rows=a.days.filter(d=>d.kind===k);if(rows.length)pairRow($('activityCounts'),k,rows.length+' days · '+numberJ(sumOf(rows,'km'))+' km')}
 for(let [k,[name]] of Object.entries(metricsJ)){
  let log=a.days.filter(d=>d[k]!==''&&d[k]!=null)
  if(log.length)pairRow($('bodyReview'),name+' · '+log.length+' logs',log[0][k]+(log.length>1?' → '+log.at(-1)[k]:''))
 }
 for(let d of a.days.filter(d=>d.win||d.place))pairRow($('memories'),fmt(d.date),[d.place,d.win].filter(Boolean).join(' · '))
 for(let id of ['activityCounts','bodyReview','memories'])if(!$(id).children.length)$(id).append(el('p','No entries for this year yet.','small'))
 for(let [label,v,target] of [['First active day',a.active.length,1],['30 active days',a.active.length,30],['100 habit checkmarks',a.marks,100],['100 km hiking',sumOf(a.days.filter(d=>d.kind==='Hiking'),'km'),100],['500 km cycling',sumOf(a.days.filter(d=>d.kind==='Cycling'),'km'),500],['10 adventures',a.trips.length,10]]){
  pairRow($('badges'),label,v>=target?'✓ Earned':numberJ(v)+' / '+target)
 }
}
$('reviewYear').onchange=paintReview;$('heatKind').onchange=paintReview
$('printYear').onclick=()=>window.print()
$('writeLetter').onclick=()=>{$('letter').value=state.jim.letters[$('reviewYear').value]||'';$('letterBox').showModal()}
$('noLetter').onclick=()=>$('letterBox').close()
$('letterForm').onsubmit=e=>{e.preventDefault();state.jim.letters[$('reviewYear').value]=$('letter').value;$('letterBox').close();save('Note saved')}
