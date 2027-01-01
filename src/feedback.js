let ac=null,spoken='',expanded=false
function initAudio(){
 if(!$('sound').checked)return
 try{
  const Engine=window.AudioContext||window.webkitAudioContext
  ac=ac||new Engine();if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{$('sound').checked=false;say('Audio unavailable')}
}
function utter(words){
 if(!$('voice').checked||!window.speechSynthesis)return
 try{
  let synth=window.speechSynthesis
  let voice=synth.getVoices().find(v=>v.localService&&/^en/i.test(v.lang))
  if(!voice){$('cueHint').textContent='No local English voice detected. Check device speech settings, then try again.';return}
  let line=new SpeechSynthesisUtterance(words);line.voice=voice;line.rate=1.07
  $('cueHint').textContent='Local English voice · '+voice.name;synth.cancel();synth.speak(line)
 }catch{$('cueHint').textContent='Speech unavailable in this browser.'}
}
function feedback(end=false){
 if($('sound').checked&&ac){
  try{
   let tone=ac.createOscillator(),g=ac.createGain(),time=ac.currentTime
   tone.frequency.value=end?1080:740;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(.12,time+.012);g.gain.exponentialRampToValueAtTime(.0001,time+.19)
   tone.connect(g);g.connect(ac.destination);tone.start(time);tone.stop(time+.2)
  }catch{}
 }
 if($('buzz').checked&&navigator.vibrate)try{navigator.vibrate(end?[90,80,90]:75)}catch{}
}
function speakTick(m){
 if(!running||!m)return
 let t=Math.max(0,position),sec=Math.ceil(-position)
 let msg=position<0?(sec>3?'Get ready':String(sec)):m.rest?'Rest':isPelvic(m)?(t%m.period<(m.id==='quick'?1:3)?'Lift':'Relax'):m.id==='manual'?'Begin':m.title
 if(position>=0&&m.rest&&Math.ceil(m.length-position)<=3)msg=String(Math.ceil(m.length-position))
 if(position>=0&&!m.rest&&!m.hold&&!isPelvic(m)){
  const step=Math.floor(t/m.period)
  if(t%m.period>=m.period/2)msg=moves5[m.id][4]
  else if(step>0)msg=moves5[m.id][3]
 }
 if(position>=0&&m.hold&&t>3&&m.length-t>2)msg='Keep breathing'
 let sig=index+' '+msg
 if(sig!==spoken){spoken=sig;utter(msg)}
}
function silence(){spoken='';try{window.speechSynthesis?.cancel()}catch{}}
for(let k of ['voice','sound','buzz']){
 let b=$(k)
 b.disabled=k==='voice'?!window.speechSynthesis:k==='buzz'?!navigator.vibrate:!(window.AudioContext||window.webkitAudioContext)
 b.onchange=()=>{state.training.prefs[k]=b.checked;save();if(k==='voice'&&!b.checked)silence();if(b.checked){initAudio();if(k==='voice')utter('Voice on');else feedback()}}
}
$('testCue').onclick=()=>{initAudio();feedback();utter('Get ready. Three, two, one.')}
function expandMode(value){
 expanded=value
 document.body.classList.toggle('immersive',value)
 $('expand').textContent=value?'Exit full screen':'Full screen'
}
function collapse(){
 expandMode(false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
$('expand').onclick=async()=>{
 if(expanded){collapse();return}
 expandMode(true)
 try{await $('studio').requestFullscreen()}catch{}
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)expandMode(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)collapse()})

let reviewing=false
$('record').onclick=()=>{
 if(recorded||!doneMoves.length)return
 let today=state.days.find(d=>d.date===day()),secs=doneMoves.reduce((a,x)=>a+x.seconds,0)
 if(expanded)collapse();openEntry(today);reviewing=true
 $('title').textContent='Review exercise log'
 $('remove').hidden=true
 if(!today||today.kind===kinds[0])$('kind').value=program.every(m=>m.rest||isPelvic(m))?'Kegels':program.some(m=>['bridge','push','knees','plank','reachL','reachR'].includes(m.id))?'Strength':'Other'
 $('mins').value=String(Number(today?.mins||0)+Math.round(secs/60))
 $('exerciseBox').open=true;doneMoves.forEach(moveRow)
 $('reviewHint').hidden=false
}
$('modal').onclose=()=>{reviewing=false;$('reviewHint').hidden=true}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePlayer();else preview()})

