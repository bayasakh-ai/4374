import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {timingSafeEqual, randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import worker from '../worker.mjs'
crypto.subtle.timingSafeEqual=timingSafeEqual
const db=new DatabaseSync(':memory:')
const secret=randomBytes(32).toString('hex')
const env={JIM_SYNC_KEY:secret,DB:{prepare(sql){
 const query=db.prepare(sql)
 let values=[]
 return {
  bind(...args){values=args;return this},
  run(){return {meta:query.run(...values)}},
  first(){return query.get(...values)}
 }
}}}
const url='https://example.org/api/journal'
const call=(options={},bindings=env)=>worker.fetch(new Request(url,options),bindings)
const headers={'Authorization':'Bearer '+secret,'Content-Type':'application/json'}
const send=body=>call({method:'PUT',body:JSON.stringify(body),headers})
assert.equal((await call({},{})).status,503)
assert.equal((await call()).status,401)
assert.equal((await call({headers:{Authorization:'Bearer '+'0'.repeat(64)}})).status,401)
assert.equal((await call({headers:{...headers,Origin:'https://foreign.test'}})).status,403)
assert.equal((await call({headers})).headers.get('cache-control'),'private, no-store')
assert.equal((await send({rev:0,data:{}})).status,400)
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
const html=read('../dist/index.html')
const setup=read('run.cjs').split('class Mock')[1].split('eval(html')[0]
function device(v6){
 const ctx=vm.createContext({html,console,AbortSignal,crypto,location:{protocol:'https:'},
  setTimeout:()=>1,clearTimeout(){},setInterval(){},fetch:(path,options)=>{
   assert.equal(path,'/api/journal')
   return call(options)
  }})
 const run=source=>vm.runInContext(source,ctx)
 run('class Mock'+setup+';document.querySelector=()=>null;localStorage.removeItem=k=>delete localStorage[k]')
 if(v6)run('localStorage["jim-v6"]='+JSON.stringify(v6))
 run(html.split('<script>')[1].split('</script>')[0])
 return run
}
const original=device()('JSON.stringify({...fresh(),checks:[1]})')
const a=device(original), b=device()
const link=d=>d('credential="'+secret+'";remember=true;syncJournal()')
assert.equal(a('localStorage["jim-v6"]'),original)
assert.equal(a('dirty'),true)
await link(a)
assert.equal(a('revision'),1,a('$("syncLabel").textContent'))
assert(!a('JSON.stringify(state)').includes(secret))
await link(b)
assert.equal(b('state.checks[0]'),1,b('$("syncLabel").textContent'))
assert.equal((await send({rev:0,data:JSON.parse(original)})).status,409)
assert.equal((await send({rev:1,data:{...JSON.parse(original),huge:'x'.repeat(1800001)}})).status,413)
b('state.checks.push(2);save()')
a('state.checks.push(3);save()')
await a('syncJournal()')
await b('syncJournal()')
assert.equal(b('conflict.rev'),2)
assert.equal(b('state.checks.join()'),'1,2')
await b('syncJournal("pull")')
assert.equal(b('state.checks.join()'),'1,3')
assert.equal(b('dirty'),false)
await b('syncJournal()')
assert.equal(b('$("syncLabel").textContent'),'Synced')
a('state.checks.push(4);save()')
b('state.checks.push(5);save()')
await Promise.all([a('syncJournal()'),b('syncJournal()')])
assert.equal((await (await call({headers})).json()).rev,3)
const loser=a('dirty')?a:b
await loser('syncJournal()')
assert.equal(loser('conflict.rev'),3)
await loser('syncJournal("push")')
assert.equal(loser('revision'),4)
loser('forget();state.checks.push(6);save()')
assert.equal(loser('localStorage.getItem(tokenKey)'),undefined)
assert.equal(loser('dirty'),true)
await link(loser)
assert.equal(loser('revision'),5)
console.log('Passed API auth, v6 migration, two-device refresh, stale writes, conflict choices, offline changes and reconnect')

// Use two fresh browser profiles and the existing Worker adapter.
db.exec('DELETE FROM journal')
const phone=device(),laptop=device()
await link(phone);await link(laptop)
const submit=id=>"$('"+id+"').onsubmit({preventDefault(){}})"
phone(`
 const realClock=day
 day=(n=0)=>shiftDate('2026-01-03',n)
 let localNow='2026-01-02T23:30'
 localMinute=()=>localNow
 $('bed8').onclick()
`)
await phone('syncJournal()')
await laptop('syncJournal()')
assert.equal(laptop('state.jim.bed'),'2026-01-02T23:30')
phone(`
 localNow='2026-01-03T08:00'
 $('bed8').onclick()
 $('awake8').value='25';$('wakes8').value='2';$('nightQuality').value='6'
 ${submit('nightForm')}
`)
assert.equal(phone('minutes8(record8(day()))'),485)
assert.equal(phone('record8(day()).sleep'),'8.1')
assert.equal(phone('state.jim.bed'),undefined)
phone(`
 $('morning8').onclick()
 $('amEnergy').value='8';$('amMood').value='7';$('amBack').value='1';$('amKnee').value='0'
 $('first8').value='Morning walk'
 $('intention8').value='A quiet morning'
 ${submit('reflectForm')}
`)
assert.equal(phone('$("briefTitle").textContent'),'Keep today flexible')
phone(`
 $('newTodo').onclick()
 $('taskName').value='Stretch break';$('taskRepeat').value='Daily';$('taskTime').value='15:00'
 ${submit('taskForm')}
 const daily=plan8(day())[1]
 daily.done.push(day());save()
 $('evening8').onclick()
 $('pmMood').value='9';$('pmEnergy').value='6';$('learn8').value='Rest matters';$('pmWin').value='A walk'
 $('tomorrow8').value='Prepare breakfast'
 ${submit('reflectForm')}
 openEntry(record8(day()));$('mins').value='20';$('kind').value='Outdoor walk'
 ${submit('entry')}
 $('trends8').onclick();$('goalHours').value='8'
 ${submit('goal8')}
`)
assert.equal(phone('state.days.length'),1)
assert.equal(phone('plan8(day(1)).length'),2)
assert.equal(phone('due8({...daily,repeat:"Weekdays"},day())'),false)
assert.equal(phone('due8({...daily,repeat:"Weekly"},day(7))'),true)
assert.equal(phone('due8({...daily,repeat:"Once",start:day(-1),done:[],carry:true},day())'),true)
assert.equal(phone('daily.done.includes(day(1))'),false)
assert.equal(phone('minutes8(record8(day()))'),485)
assert.equal(phone('record8(day()).am'),'A quiet morning')
assert.equal(phone('record8(day()).pm.learn'),'Rest matters')
assert.equal(phone('record8(day()).moodPM'),'9')
assert.equal(phone('record8(day()).mood'),'7')
assert.equal(phone('state.jim.sleepGoal'),480)
assert.equal(phone('JSON.stringify(parse(JSON.stringify(state)))===JSON.stringify(state)'),true)
assert.throws(()=>phone('parse(JSON.stringify({...state,jim:{...state.jim,tasks:[{}]}}))'))
assert.throws(()=>phone('parse(JSON.stringify({...state,days:[{...state.days[0],night:{}}]}))'))
await phone('syncJournal()')
await laptop('syncJournal()')
assert.equal(laptop('state.days[0].night.awake'),25)
assert.equal(laptop('state.days[0].pm.learn'),'Rest matters')
assert.equal(laptop('state.jim.tasks.length'),3)
assert.equal(laptop('state.jim.sleepGoal'),480)
assert.equal(laptop('state.days[0].mins'),'20')
console.log('Passed overnight timer, two check-ins, recurrence, goal, activity edit, briefing, import and v8 sync')

// English, dashboard layout, December visibility and challenges share the v7 envelope.
assert.equal(phone("recapSeason('2027-11-30')"),false)
assert.equal(phone("recapSeason('2027-12-01')"),true)
assert.equal(phone("recapSeason('2028-01-01')"),true)
assert.equal(phone("recapSeason('2028-01-02')"),false)
assert.equal(phone("new Set(Array.from({length:30},(_,i)=>daily9(day(i)).id)).size"),30)
assert.equal(phone("record10('km','Outdoor walk')"),undefined)
assert.equal(phone("record10('mins').mins"),'20')
assert.equal(phone("badgesData10()[0].value"),1)
phone(`
 $('accountOpen').onclick()
 $('layout10').value='end'
 ${submit('profileForm')}
 page('english')
 $('addWord').onclick()
 $('word9').value='example phrase'
 $('definition9').value='test meaning'
 $('sentence9').value='Today I learned an example phrase.'
 ${submit('wordForm')}
 $('learn9').onclick()
 $('star9').onclick()
 $('quiz9').onclick()
`)
assert.equal(phone("active9().term"),'example phrase')
assert.equal(phone("quizState.deck[0].term"),'example phrase')
assert.equal(phone("new Set(quizState.deck.map(w=>w.id)).size"),5)
for(let i=0;i<5;i++){
 if(i)phone("$('quiz9').onclick()")
 assert.equal(phone('new Set(quizState.options).size'),3)
 phone(i===0?'answer9(quizState.options.find(x=>x!==quizState.deck[0].meaning))':'answer9(quizState.deck[quizState.index].meaning)')
 phone('answer9(quizState.options[0])')
}
assert.equal(phone('quizState.points'),4)
assert.equal(phone('language9().days[day()].total'),5)
assert.equal(phone('yearData(state,2026).study.length'),1)
phone(`
 page('achieve')
 $('add10').onclick()
 $('title10').value='Practice'
 $('target10').value='4'
 $('measure10').value='Correct answers'
 $('span10').value='1'
 ${submit('challengeForm')}
 page('home')
`)
assert.equal(phone("challenge10(state.jim.challenges[0]).status"),'Completed')
assert.equal(phone("challenge10({...state.jim.challenges[0],start:day(-1)}).status"),'Ended')
assert.equal(phone("challenge10({...state.jim.challenges[0],start:day(1)}).status"),'Upcoming')
assert.equal(phone("challenge10({...state.jim.challenges[0],target:5}).status"),'Active')
assert.throws(()=>phone("parse(JSON.stringify({...state,jim:{...state.jim,english:{stars:'bad'}}}))"))
assert.throws(()=>phone("parse(JSON.stringify({...state,jim:{...state.jim,challenges:[{}]}}))"))
await phone('syncJournal()')
await laptop('syncJournal()')
assert.equal(laptop('state.jim.layout'),'end')
assert.equal(laptop('language9().words.length'),1)
assert.equal(laptop('language9().stars.length'),1)
assert.equal(laptop('counts10()["Correct answers"]'),4)
assert.equal(laptop('challenge10(state.jim.challenges[0]).status'),'Completed')
assert.equal(laptop('state.days[0].mins'),'20')
console.log('Passed v9 lessons, dictionary, quiz scoring, v10 records, challenge boundaries, December banner and cross-device sync')
const restored=laptop('parse(JSON.stringify(state))')
assert.equal(restored.jim.layout,'end')
assert.equal(restored.jim.challenges[0].title,'Practice')
assert.equal(restored.jim.english.words[0].meaning,'test meaning')
phone(`
 const beforeGrowth=state
 const beforeDate=day
 for(const [date,hidden] of [['2027-11-30',true],['2027-12-01',false],['2028-01-02',true]]){
  day=(n=0)=>shiftDate(date,n)
  paintGrowth()
  if($('yearBanner10').hidden!==hidden)throw Error('Seasonal banner')
 }
 day=beforeDate
 for(const [mode,host] of [['side','summitSide'],['roadmap','summitPlan'],['end','summitEnd']]){
  state.jim.layout=mode;paintGrowth()
  if($(host).hidden||!$(host).children.includes($('mountain10')))throw Error('Mountain position')
 }
`)
console.log('Passed backup restore, poster placements and seasonal dashboard visibility')
