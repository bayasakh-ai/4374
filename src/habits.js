let hi=-1,gi=-1,ending=day()
function shiftDate(date,n){let d=new Date(date+'T12:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function switchWeek(value){ending=value&&value<day()?value:day();paintHabits()}
$('prev').onclick=()=>switchWeek(shiftDate(ending,-7));$('next').onclick=()=>switchWeek(shiftDate(ending,7));$('today').onclick=()=>switchWeek(day());$('until').onchange=e=>switchWeek(e.target.value)
function habitEdit(i){hi=i;$('ht').textContent=i<0?'New habit':'Edit habit';$('habitName').value=state.habits[i]?.name||'';$('delHabit').hidden=i<0;$('habitDialog').showModal()}
$('addHabit').onclick=()=>habitEdit(-1);$('hc').onclick=()=>$('habitDialog').close()
$('habitForm').onsubmit=e=>{e.preventDefault();let name=$('habitName').value.trim();if(!name||state.habits.some((h,i)=>i!==hi&&h.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique habit name.');if(hi<0)state.habits.push({name,dates:[]});else state.habits[hi].name=name;$('habitDialog').close();save('Habit saved')}
$('delHabit').onclick=()=>{if(confirm('Delete this habit and its entire history?')){state.habits.splice(hi,1);$('habitDialog').close();save('Habit deleted')}}
function toggleHabit(i,x){let h=state.habits[i];h.dates=h.dates.includes(x)?h.dates.filter(z=>z!==x):[...h.dates,x];save()}
function paintHabits(){
 $('until').max=day();$('until').value=ending;$('next').disabled=ending>=day()
 let week=Array.from({length:7},(_,i)=>shiftDate(ending,i-6)),root=$('habitList')
 $('hQuick').textContent=state.habits.filter(h=>h.dates.includes(day())).length+' of '+state.habits.length+' today'
 root.replaceChildren();if(!state.habits.length)root.append(el('p','Create your first habit above.'))
 state.habits.forEach((h,i)=>{let row=el('div','','habit'),line=el('div','','line'),info=el('div',''),edit=el('button','Edit','muted'),group=el('div','','days7'),dates=new Set(h.dates)
 edit.onclick=()=>habitEdit(i);info.append(el('h3',h.name),el('small',week.filter(x=>dates.has(x)).length+' of 7 days · '+dates.size+' total · '+streakJ([...dates])+' day best'));line.append(info,edit)
 for(let x of week){let done=dates.has(x),btn=el('button','',x===day()?'now':'');btn.setAttribute('aria-label',h.name+' '+x);btn.setAttribute('aria-pressed',String(done));btn.append(el('small',fmt(x,{weekday:'short'})),el('span',done?'✓':Number(x.slice(-2))));btn.onclick=()=>{toggleHabit(i,x);root.querySelectorAll('.days7')[i].children[week.indexOf(x)].focus({preventScroll:true})};group.append(btn)}
 row.append(line,group);root.append(row)})
}
