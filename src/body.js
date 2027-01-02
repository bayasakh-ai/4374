function checkToday(){
 openEntry(state.days.find(d=>d.date===day()))
}
function selectBody(k){
 $('signal').value=k
 paintBody()
}
function initBody(){
 optionList($('signal'),Object.entries(metricsJ).map(([k,[s]])=>[k,s]),'back')
 $('signal').onchange=paintBody
 $('checkNow').onclick=()=>{checkToday();$('moreBody').open=true}
 $('add').onclick=checkToday
 $('quickLog').onclick=checkToday
}
function drawBodies(){
 let svg='<svg viewBox="0 0 360 246" width="100%" aria-label="Body regions. Select the metric in the menu or tap a point.">'
 for(let x of [91,266]){
  svg+='<g transform="translate('+x+' 4)" fill="#253c50" stroke="#649cbd" stroke-width="1.5"><ellipse cy="20" rx="14" ry="17"/><path d="M-8 35L-9 41 -30 48 -46 108 -50 135 -39 132 -30 103 -22 73 -17 99 -23 121 -18 170 -15 210 -20 219 -6 219 0 134 6 219 20 219 15 210 18 170 23 121 17 99 22 73 30 103 39 132 50 135 46 108 30 48 9 41 8 35Z"/></g>'
 }
 let selected=$('signal').value
 for(let [x,y,k] of [[91,45,'neck'],[65,58,'shoulders'],[106,167,'knee'],[76,167,'rightKnee'],[266,103,'back'],[254,218,'feet']]){
  svg+='<g data-location="'+k+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="14" fill="#92d6ff" opacity=".19"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(selected===k?'#bcff48':'#74cbff')+'"><title>'+metricsJ[k][0]+'</title></circle></g>'
 }
 $('bodyMap').innerHTML=svg+'<text x="91" y="243" text-anchor="middle" fill="#bcd2e5" font-size="12">Front</text><text x="266" y="243" text-anchor="middle" fill="#bcd2e5" font-size="12">Back</text></svg>'
 for(let g of document.querySelectorAll('[data-location]'))g.onclick=()=>selectBody(g.dataset.location)
}
function paintBody(){
 let k=$('signal').value||'back', [name,max]=metricsJ[k],data=state.days.filter(x=>x[k]!==''&&x[k]!=null)
 let recent=data.filter(x=>x.date>=day(-29)),top=max===10?10:Math.max(1,...recent.map(x=>+x[k]))
 let root=$('signals'),track=el('div','','spark')
 root.replaceChildren(el('h2',recent.length?recent[0][k]+(max===10?' / 10':'')+' · '+name:'No recent '+name.toLowerCase()+' entries'))
 for(let i=-29;i<=0;i++){
  let x=day(i),d=recent.find(d=>d.date===x),bar=el('div','','columnJ')
  if(d){let f=el('div','');f.style.height=Math.max(1.5,100*d[k]/top)+'%';bar.append(f)}
  bar.title=x+' · '+(d?d[k]:'No entry');track.append(bar)
 }
 root.append(track,el('small',fmt(day(-29))+' — '+fmt(day())+' · '+recent.length+' entries'),el('p',recent.length?'Average '+numberJ(sumOf(recent,k)/recent.length)+' across logged days.':'Add a check-in to start your trend.','small'))
 let history=$('reads');history.replaceChildren()
 if(!data.length)history.append(el('p','No entries for this measurement.','small'))
 for(let d of data){
  let b=el('button','','line rowJ');b.append(el('span',d.date+' · '+d.kind),el('b',d[k]+'  ↗'));b.onclick=()=>{openEntry(d);$('moreBody').open=true};history.append(b)
 }
 drawBodies()
}
function paintToday(){
 let last=''
 try{last=localStorage.getItem('jim-last-export')||''}catch{}
 $('backupTip').hidden=last>day(-30)||!(state.days.length||state.jim.english||state.jim.challenges?.length||state.jim.tasks?.length||state.habits.some(h=>h.dates.length)||state.gear.length||state.jim.cash.length||Object.keys(state.jim.letters).length)
 const d=day(),today=state.days.find(x=>x.date===d),yesterday=state.days.find(x=>x.date===day(-1)),t=yearData(state,'2027')
 $('dateNow').textContent=fmt(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'})
 $('quickLog').textContent=today?'Edit today':'Check in'
 let when=d>='2028-01-01'
 $('reviewLink').textContent=when?'Open your 2027 review →':'See your 2027 so far →'
 $('recapSmall').textContent=t.counts.size+' days logged  /  '+numberJ(t.km)+' km  /  '+t.marks+' habit checks'
 let habitBox=$('dayHabits');habitBox.replaceChildren()
 state.habits.forEach((h,i)=>{
  let b=tagButton((h.dates.includes(d)?'✓ ':'＋ ')+h.name,h.dates.includes(d),()=>toggleHabit(i,day()))
  habitBox.append(b)
 })
 let measure=today||yesterday
 let readings=measure?['sleep','back','knee','energy'].filter(k=>measure[k]!==''&&measure[k]!=null).map(k=>metricsJ[k][0]+' '+measure[k]+(k==='sleep'?' h':'/10')):[]
 $('lastReading').textContent=readings.length?(today?'Today · ':'Yesterday · ')+readings.join('   /   '):'Record how you feel, even on a rest day.'
 $('miniYear').textContent=when?'2027 in review':'January 1, 2028'
}
$('reviewLink').onclick=()=>{$('reviewYear').value='2027';page('review')}
