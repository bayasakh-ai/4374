const layouts10=['side','end','roadmap']
const measures10=['Active days','Activity minutes','Distance (km)','Ascent (m)','Hiking (km)','Cycling (km)','Habit checks','Priorities done','Study days','Correct answers','Nights logged','Reflections']
function validGrowth(j){
 return (j.layout===undefined||layouts10.includes(j.layout))&&validEnglish(j.english)&&
 (j.challenges===undefined||Array.isArray(j.challenges)&&j.challenges.every(c=>c&&shortStr(c.title,75)&&c.title.trim()&&date8(c.start)&&Number.isInteger(c.span)&&c.span>=1&&c.span<=365&&Number.isInteger(c.target)&&c.target>=1&&c.target<=1000000&&measures10.includes(c.measure)))
}
function counts10(start='',end=day()){
 const within=date=>date>=start&&date<=end,days=state.days.filter(d=>within(d.date))
 const study=Object.entries(language9().days).filter(([date])=>within(date))
 const set=new Set(days.map(d=>d.date))
 function total(rows,field){
  let n=0
  for(const item of rows)for(const date of new Set(item[field]))if(within(date)){n++;set.add(date)}
  return n
 }
 const habits=total(state.habits,'dates'),tasks=total(state.jim.tasks||[],'done')
 for(const [date] of study)set.add(date)
 return {'Active days':days.filter(activeDay).length,'Activity minutes':sumOf(days,'mins'),
  'Distance (km)':sumOf(days,'km'),'Ascent (m)':sumOf(days,'gain'),
  'Hiking (km)':sumOf(days.filter(d=>d.kind==='Hiking'),'km'),'Cycling (km)':sumOf(days.filter(d=>d.kind==='Cycling'),'km'),
  'Habit checks':habits,'Priorities done':tasks,'Study days':study.length,'Correct answers':sumOf(study.map(([,d])=>d),'correct'),
  'Nights logged':days.filter(d=>minutes8(d)!==null).length,'Reflections':days.filter(d=>d.pm).length,
  'Adventures':days.filter(d=>d.place||d.track?.length).length,'Streak':streakJ([...set])}
}
function badgesData10(){
 const n=counts10()
 n.Learned=Object.keys(language9().learned).length
 n.Milestones=new Set(state.checks).size
 return [
 ['First steps','Active days',1],['Finding a rhythm','Active days',10],['Century club','Active days',100],
 ['One week together','Streak',7],['Trail explorer','Hiking (km)',25],['Open road','Cycling (km)',100],
 ['Cumulative climb','Ascent (m)',4374],['Camp stories','Adventures',5],['Habit builder','Habit checks',50],
 ['Follow through','Priorities done',25],['Sleep diary','Nights logged',7],['Looking back','Reflections',10],
 ['First lesson','Study days',1],['Word collector','Learned',20],['Quick recall','Correct answers',50],
 ['Project 4374','Milestones',12]
 ].map(([title,unit,target])=>({title,unit,target,value:n[unit]}))
}
function record10(key,kind){
 return state.days.filter(d=>+d[key]>0&&(!kind||d.kind===kind)).sort((a,b)=>+b[key]-a[key]||a.date.localeCompare(b.date))[0]
}
function challenge10(c){
 const end=shiftDate(c.start,c.span-1)
 const value=Number(counts10(c.start,end)[c.measure].toFixed(2))
 const status=value>=c.target?'Completed':c.start>day()?'Upcoming':end<day()?'Ended':'Active'
 return {value,status,end}
}
$('add10').onclick=()=>{
 optionList($('measure10'),measures10.map(m=>[m,m]),measures10[0])
 $('title10').value='';$('start10').value=day();$('span10').value='30';$('target10').value='10'
 $('challengeBox').showModal()
}
$('cancel10').onclick=()=>$('challengeBox').close()
$('challengeForm').onsubmit=e=>{
 e.preventDefault()
 const c={title:$('title10').value.trim(),start:$('start10').value,span:Number($('span10').value),measure:$('measure10').value,target:Number($('target10').value)}
 if(!validGrowth({challenges:[c]}))return alert('Check the challenge name, dates and goal.')
 if(['Active days','Nights logged','Reflections','Study days'].includes(c.measure)&&c.target>c.span)return alert('Choose a goal within the number of days.')
 ;(state.jim.challenges??=[]).push(c)
 $('challengeBox').close();save('Challenge started')
}
function progress10(value,target){
 const p=el('progress','');p.max=target;p.value=Math.min(value,target);p.setAttribute('aria-label',value+' of '+target);return p
}
function drawChallenges10(){
 const root=$('challenges10')
 root.replaceChildren()
 for(const c of state.jim.challenges||[]){
  const {value,status,end}=challenge10(c),box=el('div','','challenge10'),line=el('div','','line wrap'),del=el('button','Remove')
  line.append(el('strong',c.title),el('span',status,'tag'),del)
  del.onclick=()=>{if(confirm('Remove this challenge? Logged entries will stay.')){state.jim.challenges=state.jim.challenges.filter(t=>t!==c);save()}}
  box.append(line,el('small',c.start+' → '+end+' · '+c.measure+' · '+numberJ(value)+' / '+numberJ(c.target)),progress10(value,c.target))
  root.append(box)
 }
 if(!root.children.length)root.append(el('p','Choose a goal for a week, a month or up to a year. Try five English study days in seven days.'))
}
function paintAwards(){
 const records=$('records10'),badges=$('badges10'),list=badgesData10()
 records.replaceChildren();badges.replaceChildren()
 for(const [name,key,unit,kind] of [['Most distance','km','km'],['Most active minutes','mins','min'],['Most ascent','gain','m'],['Longest outdoor walk','km','km','Outdoor walk'],['Longest hike','km','km','Hiking'],['Longest ride','km','km','Cycling']]){
  const d=record10(key,kind),r=el('div','')
  r.append(el('small',name),el('b',d?numberJ(+d[key])+' '+unit:'—'),el('small',d?.date||'No record yet'));records.append(r)
 }
 $('earned10').textContent=list.filter(b=>b.value>=b.target).length+' / '+list.length+' earned'
 for(const b of list){
  const earned=b.value>=b.target,box=el('div','',earned?'earned10':'')
  box.append(el('strong',(earned?'✓ ':'◇ ')+b.title),el('small',b.unit+' · '+numberJ(b.value)+' / '+numberJ(b.target)),progress10(b.value,b.target))
  badges.append(box)
 }
 drawChallenges10()
}
function recapSeason(date){return date>='2027-12-01'&&date<='2028-01-01'}
function paintGrowth(){
 const mode=state.jim.layout||'side',hero=$('mountain10')
 const host=$(mode==='side'?'summitSide':mode==='end'?'summitEnd':'summitPlan')
 if(hero.parentElement!==host)host.append(hero)
 $('summitRow').setAttribute('data-layout',mode)
 $('summitSide').hidden=mode!=='side';$('summitEnd').hidden=mode!=='end';$('summitPlan').hidden=mode!=='roadmap'
 $('yearBanner10').hidden=!recapSeason(day())
 $('englishPreview').textContent=daily9().term
 $('englishNote').textContent=language9().learned[daily9().id]?'✓ Learned · Practise again':daily9().meaning
 const badges=badgesData10(),earned=badges.filter(b=>b.value>=b.target)
 $('awardPreview').textContent=earned.length+' of '+badges.length+' badges'
 const active=(state.jim.challenges||[]).find(c=>challenge10(c).status==='Active')
 $('awardNote').textContent=active?active.title+' · '+numberJ(challenge10(active).value)+' / '+active.target:earned.length?earned.at(-1).title:'View personal records'
}
$('openEnglish').onclick=()=>{selected9='';page('english')}
$('archive10').onclick=()=>page('review')
