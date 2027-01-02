const assert=require('node:assert'),html=require('fs').readFileSync(__dirname+'/../JIM-v10.html','utf8')
class Mock{constructor(){this.value='';this.hidden=true;this.style={};this.children=[]}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}setAttribute(){}add(){}showModal(){}close(){}}
const elements=Object.fromEntries([...html.matchAll(/id="(\w+)"/g)].map(m=>[m[1],new Mock()]))
let events=[],navigator={vibrate:s=>events.push(s)},SpeechSynthesisUtterance=class{constructor(m){this.text=m}},now=1000;const performance={now:()=>now},cancelAnimationFrame=()=>{},requestAnimationFrame=()=>7;const document={body:{classList:{toggle(){}}},addEventListener:(n,f)=>document.onhidden=f,createElement:()=>new Mock(),querySelectorAll:()=>[],getElementById:id=>elements[id]},Option=Mock,window={speechSynthesis:{cancel(){},speak(l){events.push(l.text)},getVoices(){return [{localService:true,lang:"en-US"}]}},addEventListener(){}},scrollTo=()=>{},confirm=()=>true,localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
eval(html.split('<script>')[1].split('</script>')[0]+
`
page('coach')
function runFor(n){for(let i=0;i<n;i++){now+=1000;tick(now)}}
assert.equal(program[0].id,'pumps')
assert.equal(program.length,5)
$('voice').checked=$('buzz').checked=true
for(let id of Object.keys(presets)){
 $('routine').value=id;resetPlayer()
 let length=program.reduce((s,m)=>s+m.length,0)
 $('play').onclick();runFor(length+5)
 assert(!running);assert.equal(doneMoves.length,presets[id].length-1)
 assert(doneMoves.every(m=>m.count==='1'||m.count==='5'))
}
assert(events.includes('Get ready')&&events.includes('Session complete')&&events.includes(75))
$('routine').value='full';$('level5').value='steady';$('level5').onchange()
assert.equal(program[0].length,10);$('play').onclick();runFor(10);page('home');assert(!running);page('coach');$('play').onclick();runFor(5)
assert.equal(doneMoves[0].count,'10');assert.equal(doneMoves[0].unit,'seconds')
$('record').onclick();$('entry').onsubmit({preventDefault(){}});$('modal').onclose()
$('routine').value='pelvic';resetPlayer();$('play').onclick();runFor(7);document.hidden=true;document.onhidden();assert(!running);assert.equal(position,0);document.hidden=false
$('play').onclick();runFor(27);assert.equal(doneMoves[0].count,'3');$('record').onclick();$('entry').onsubmit({preventDefault(){}});$('modal').onclose()
assert.equal(state.days[0].moves.length,2);assert.deepEqual(parse(JSON.stringify(state)),state)
let example={name:'Test',id:'back',steps:[{key:'manual',n:12,rest:10,note:'Test cue',title:'Test 1'},{key:'bridge',n:2,rest:5,note:'Test cue',title:''}]}
updateCourse(example);state.training.week[0]='back'
$('routine').value='back';resetPlayer();assert.equal(program[1].length,10);$('play').onclick();runFor(17);assert(program[index].rest);$('skip').onclick();runFor(17)
assert.deepEqual(doneMoves.map(m=>m.count),['12','2'])
assert.deepEqual(parse(JSON.stringify(state)),state)
assert.throws(()=>validateTraining({...state.training,week:['bad']}))
draft='back';updateCourse(null);assert.equal(state.training.week[0],'')
let bef={...state,v:3};delete bef.training;assert.deepEqual(parse(JSON.stringify(bef)).training,emptyTraining())
for(let k of [...Object.keys(moves5),'rest','done','kegel'])for(let x=0;x<50;x++)assert(!/NaN|Infinity/.test(pose(k,x/50,1)))
console.log('passed courses, timed holds, pause, voice, vibration, journal, builder data, week, backup, migration, SVG frames')
state=fresh();loadTraining();page('home')
{
 const previous=state,clock=day
 day=(n=0)=>shiftDate('2028-01-01',n)
 state=fresh()
 let fixture={date:'2027-01-01',mins:'60',km:'5',notes:'',kind:'Hiking',knee:'0',sleep:'7',back:''}
 let oldData={...fresh(),v:5,days:[fixture]};delete oldData.jim
 state=parse(JSON.stringify(oldData))
 assert.equal(state.days[0].km,'5')
 Object.assign(state.days[0],{place:'Trail',gain:'120',track:[[47,106],[47.1,106.2]],win:'First walk'})
 state.days.push({...fixture,date:'2027-12-31',mins:'0',kind:kinds[0],km:''},{...fixture,date:'2028-01-01'})
 state.habits[0].dates=['2027-01-01','2027-01-02','2028-01-01']
 state.habits[1].dates=['2027-01-01']
 state.jim.cash=[{date:'2027-05-01',value:900,note:'Deposit'},{date:'2028-01-01',value:-100,note:'Cost'}]
 state.jim.goal=1000;state.jim.month='2028-02'
 assert.equal(fundSummary(state.jim,day()).monthly,100)
 assert.equal(routeDistance([[0,0],[1,0]]),111.19)
 assert.deepEqual(packStats([{grams:'1200'},{}]),{weight:1.2,missing:1,count:2})
 let a=yearData(state,2027)
 assert.deepEqual([a.counts.size,a.days.length,a.active.length,a.marks,a.mins,a.km,a.gain,a.net,a.trips.length],[3,2,1,3,60,5,120,900,1])
 assert.equal(streakJ(a.hits[0].dates),2)
 for(let p of ['home','bodylog','fund','trips','gear','review'])page(p)
 assert.equal($('yearTitle').textContent,'My 2027')
 assert.equal($('yearHeat').children[0].children[1].children.length,369)
 $('writeLetter').onclick();$('letter').value='Look back';$('letterForm').onsubmit({preventDefault(){}})
 assert.equal($('letterText').textContent,'Look back')
 assert.deepEqual(parse(JSON.stringify(state)),state)
 assert.throws(()=>parse(JSON.stringify({...state,jim:{...state.jim,goal:-1}})))
 day=clock; state=previous;page('home');save()
 console.log('passed v5 import, year boundaries, habits, passport, packs, fund, body, letter and v6 restore')
}
let clean=state
let base={itemName:'  Headlamp',category:'Camping',priority:'First',status:'Owned',estimate:'140000',paid:'120000',details:'lamp',url:''}
state=parse(JSON.stringify({v:2,days:[],habits:[],checks:[],gear:[base,{...base,itemName:'headLAMP',category:'Climbing',paid:'99000'},{...base,itemName:'Rod',category:'Fishing',paid:'93000'}]}))
assert.equal(state.gear.length,2)
assert.deepEqual(state.gear[0].tags,['Camping','Climbing'])
assert.equal(totals().paid,213000)
assert.ok(state.gear[0].archive[0].includes('99000'))
assert.deepEqual(parse(JSON.stringify(state)),state)
activeTag='Climbing';assert.equal(visibleGear().length,1);activeTag='Camping';assert.equal(visibleGear().length,1)
activeTag='Fishing';assert.equal(visibleGear()[0].g.itemName,'Rod')
gearEdit(-1,{tags:['Cycling'],itemName:'Headlamp'});$('gearForm').onsubmit({preventDefault(){}})
assert.equal(state.gear.length,2);assert.equal(totals().paid,213000);assert.equal(state.gear[0].tags.length,3)
gearEdit(0);$('customTag').value='Night walks';addCustom();$('gearForm').onsubmit({preventDefault(){}})
assert.equal(state.gear[0].tags.length,4)
$('sortBy').value='paid';assert.equal(visibleGear()[0].g.paid,'120000')
$('sortBy').value='activity';assert.equal(visibleGear()[1].g.itemName,'Rod')
$('search').value='night';assert.equal(visibleGear().length,1);$('search').value=''
openEntry();$('kind').value='Kegels';$('kind').onchange();$('entry').onsubmit({preventDefault(){}})
assert.equal(state.days[0].moves[0].name,'Kegels')
assert.deepEqual(parse(JSON.stringify(state)),state)
console.log('passed v2 duplicate migration, preserving details, budget, new tags, filters, sorting, Kegels, v3 roundtrip')
state=clean

let old=parse(JSON.stringify({v:1,days:[],checks:[0,3]}));assert.equal(old.v,6);assert.deepEqual(old.checks,[0,3])
toggleHabit(0,day());assert.equal(state.habits[0].dates.length,1);toggleHabit(0,day());assert.equal(state.habits[0].dates.length,0)
habitEdit(-1);$('habitName').value='My habit';$('habitForm').onsubmit({preventDefault(){}});toggleHabit(4,day());assert.equal(state.habits[4].dates.length,1)
gearEdit(-1,{itemName:'Tent',estimate:'500000',paid:'100000',url:'https://example.org'});$('gearForm').onsubmit({preventDefault(){}})
assert.deepEqual(totals(),{owned:0,paid:100000,planned:400000,unknown:0})
gearEdit(0);$('status').value='Owned';$('paid').value='450000';$('gearForm').onsubmit({preventDefault(){}});assert.equal(totals().owned,1);assert.equal(totals().planned,0)
assert.throws(()=>parse(JSON.stringify(state).replace('https://example.org','javascript:alert(1)')))
console.log('passed migration habit tracking gear budget URL validation')
openEntry();moveRow({name:'Test movement',sets:'2',count:'20',unit:'seconds'}); $('mins').value='20';$('kind').value='Walking pad';$('back').value='4';$('knee').value='0';$('km').value='2.35';$('sleep').value='7.5'
$('entry').onsubmit({preventDefault(){}})
assert.equal($('total').textContent,20)
openEntry(state.days[0]); $('mins').value='25';$('entry').onsubmit({preventDefault(){}})
assert.equal($('total').textContent,25)
assert.equal(state.days[0].moves[0].count,'20');let json=JSON.stringify(JSON.parse(localStorage[deviceKey]).data);assert.deepEqual(parse(json),state)
assert.throws(()=>parse(json.replace('"back":"4"','"back":"11"')))
openEntry(state.days[0]);$('remove').onclick();assert.equal(state.days.length,0)
$('file').onchange({target:{files:[{text:async()=>json}]}}).then(()=>{assert.equal($('total').textContent,25);assert.equal(state.gear[0].paid,'450000');assert.equal(state.habits[4].dates.length,1);console.log('passed add edit total storage validation delete restore');clearTimeout(timer)})
`)
