const timeText=s=>[Math.floor(Math.ceil(s)/60),Math.ceil(s)%60].map(n=>String(n).padStart(2,'0')).join(':')
let program=[],index=0,position=0,running=false,started=false,anchor=0,doneMoves=[],recorded=false,frameId=0,prevFrame=-1,previewStart=0,previewOn=false
let animateCoach=typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches
function resetPlayer(){
 stopFrame();program=buildPlan();index=0;position=0;started=false;running=false;recorded=false;doneMoves=[]
 silence();guidance()
 drawPlayer();preview()
}
function stopFrame(){cancelAnimationFrame(frameId);previewOn=false;prevFrame=-1}
function preview(){
 if($('coach').hidden||started||!animateCoach||!program[index])return
 stopFrame();previewOn=true;previewStart=performance.now()
 function loop(now){
  if(!previewOn)return
  if(now-prevFrame>=40){prevFrame=now;let m=program[index],t=(now-previewStart)/1000;drawPose(m,t)}
  frameId=requestAnimationFrame(loop)
 }
 frameId=requestAnimationFrame(loop)
}
function portion(m){return Math.min(m.cycles,Math.floor((position+.000001)/m.period))}
function controls(){
 let m=program[index],finished=!m,locked=started&&(!finished||!recorded&&doneMoves.length>0)
 $('routine').disabled=locked
 let custom=!!getCourse($('routine').value)
 for(let id of ['buildBtn','editCourse','kneeBtn','backBtn','loadToday','weekBtn'])$(id).disabled=locked
 $('level5').disabled=locked||custom
 $('reps').disabled=locked||custom||!program.some(x=>!x.hold&&!x.rest)
 $('hold').disabled=locked||custom||!program.some(x=>x.hold)
 $('breakTime').disabled=locked||custom||program.length===1
 $('play').textContent=finished?'Again':running?'Ⅱ Pause':started?'▶ Resume':'▶ Start'
 $('skip').disabled=finished;$('skip').textContent=m?.rest?'End rest':'Skip ↠'
 $('record').hidden=!finished||!doneMoves.length||recorded
 $('motion').textContent=animateCoach?'Animation on':'Animation off'
 $('motion').setAttribute('aria-pressed',String(animateCoach))
}
function drawPlayer(){
 const m=program[index],finished=!m,total=program.slice(finished?0:index).reduce((a,x)=>a+x.length,0)
 $('studio').className='studio'+(m?.rest?' rest':'')
 $('moveTitle').textContent=m?.title||'Session ended'
 $('instruction').textContent=finished?(recorded?'Saved to your journal.':doneMoves.length?'Review your reps and hold times before saving.':'No completed reps or timed work. Start again when ready.'):m.tip
 $('courseTime').textContent=timeText(total+5)+' incl. prep'
 $('playlist').replaceChildren()
 program.forEach((item,i)=>{
  if(item.rest)return
  let b=el('button','', 'exerciseStep'+(i===index?' active':''))
  b.disabled=started;b.append(el('b',String(i/2+1)),el('span',item.title),el('small',timeText(item.length)))
  b.onclick=()=>{stopFrame();index=i;position=0;drawPlayer();preview()}
  $('playlist').append(b)
 })
 $('stepLabel').textContent=finished?'Summary':m.rest?'Recovery':'Move '+(index/2+1)+' / '+Math.ceil(program.length/2)
 $('coming').textContent=finished?'':program[index+1]?'Next · '+program[index+1].title:'Final move'
 $('figure').innerHTML=''
 controls();displayTime()
}
function displayTime(){
 let m=program[index],prep=position<0
 let active=doneMoves.reduce((a,x)=>a+x.seconds,0)
 $('elapsed').textContent='Work · '+timeText(active+(m&&!m.rest&&position>0?timed(m):0))
 $('phase').textContent=!m?'Timed work':!started?'Preview':!running?'Paused':prep?'Get ready':m.rest?'Rest':'In progress'
 $('clock').textContent=timeText(!m?active:prep?-position:m.length-position)
 $('level').style.width=(!m?100:prep?(5+position)*20:100*position/m.length)+'%'
 $('repNo').textContent=!m?doneMoves.length+' moves':m.rest?'':m.hold?'Timed · '+m.length+'s':(started&&position>=0?'Rep '+Math.min(m.cycles,portion(m)+1)+' / ':'')+m.cycles+' reps'
 if(!m){$('figure').innerHTML=pose('done');$('cue').textContent=recorded?'Saved':'Take a moment';return}
 speakTick(m);drawPose(m,Math.max(0,position))
 if(!started)$('cue').textContent='Preview · '+(m.hold?'Timed hold':m.title)
 if(started&&!running)$('cue').textContent='Paused · relax'
 if(running&&prep)$('cue').textContent='Get into position'
}
function advance(skip=false){
 let m=program[index];mark()
 index+=skip&&!m.rest&&program[index+1]?.rest?2:1
 position=0
 if(!program[index]){stopFrame();running=false}
 drawPlayer()
}
function tick(now){
 if(!running)return
 if(now-prevFrame>=35){
  let delta=(now-anchor)/1000;anchor=now;prevFrame=now
  if(delta>2){pausePlayer();return}
  position+=Math.max(0,delta)
  if(position>=program[index].length){advance();feedback(!program[index]);if(!program[index])utter('Session complete')}
  else displayTime()
 }
 if(running)frameId=requestAnimationFrame(tick)
}
function pausePlayer(){
 silence();stopFrame()
 if(running){
  running=false
  let m=program[index]
  if(isPelvic(m)&&position>=0)position=portion(m)*m.period
  drawPlayer()
 }
}
$('play').onclick=()=>{
 if(!program[index]){if(recorded||!doneMoves.length||confirm('Clear the unsaved session and prepare another?'))resetPlayer();return}
 if(running){pausePlayer();return}
 stopFrame()
 if(!started){position=-5;started=true}
 initAudio();spoken='';running=true;anchor=performance.now();drawPlayer();frameId=requestAnimationFrame(tick)
}
$('skip').onclick=()=>{
 if(!program[index])return
 stopFrame()
 if(!started){index+=2;if(!program[index])index=0;drawPlayer();preview();return}
 silence();let wasRunning=running;running=false;advance(true)
 if(program[index]){position=-5;running=wasRunning;anchor=performance.now();drawPlayer();if(running)frameId=requestAnimationFrame(tick)}
}
$('motion').onclick=()=>{animateCoach=!animateCoach;if(!running)stopFrame();$('figure').innerHTML='';controls();displayTime();preview()}
$('reset').onclick=()=>{if(started&&!recorded){pausePlayer();if(!confirm('Clear this session and start over?'))return}resetPlayer()}
for(let name of ['routine','reps','breakTime'])$(name).onchange=resetPlayer
