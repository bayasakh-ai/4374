let draftTrack=[],trackLoad=0
function setTrack(t=[]){
 draftTrack=t
 $('routeNote').textContent=t.length?t.length+' route points saved locally.':'Optional · only a simplified line is saved.'
 $('clearTrack').hidden=!t.length
}
function routeDistance(points){
 let meters=0,r=Math.PI/180
 for(let i=1;i<points.length;i++){
  let [a,b]=points[i-1],[c,d]=points[i]
  let h=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2
  meters+=12742*Math.asin(Math.sqrt(Math.min(1,h)))
 }
 return Number(meters.toFixed(2))
}
$('gpx').onchange=async e=>{
 const f=e.target.files[0],token=++trackLoad
 if(!f)return
 try{
  if(f.size>8000000)throw Error()
  let raw=await f.text();if(token!==trackLoad)return
  if(/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error()
  let doc=new DOMParser().parseFromString(raw,'application/xml')
  if(doc.querySelector('parsererror'))throw Error()
  let tracks=[...doc.getElementsByTagNameNS('*','trkseg')]
  if(tracks.length>1)throw Error()
  let nodes=doc.getElementsByTagNameNS('*','trkpt')
  if(!nodes.length)nodes=doc.getElementsByTagNameNS('*','rtept')
  let pts=Array.from(nodes,x=>['lat','lon'].map(k=>parseFloat(x.getAttribute(k))))
  if(pts.length<2||pts.some(([a,b])=>!Number.isFinite(a+b)||Math.abs(a)>90||Math.abs(b)>180))throw Error()
  let n=Math.min(400,pts.length),km=routeDistance(pts)
  let place=$('place').value.trim()||f.name.replace(/\.gpx$/i,'').slice(0,120)
  if(!place||km>1500)throw Error()
  setTrack(Array.from({length:n},(_,i)=>pts[Math.round(i*(pts.length-1)/(n-1))]))
  if(!$('km').value||confirm('Use the route distance of '+km+' km for this day?'))$('km').value=String(km)
  $('place').value=place
  $('routeNote').textContent='Route ready · '+km+' km estimated. Save the day to keep it.'
 }catch{alert('Choose a valid single-segment GPX file under 8 MB with at least two points.')}
 e.target.value=''
}
$('clearTrack').onclick=()=>{trackLoad++;setTrack()}
$('addTrip').onclick=()=>{
 checkToday();$('adventureBox').open=true
 if($('kind').value===kinds[0])$('kind').value='Hiking'
 $('place').focus()
}
function routeShape(pts){
 let cos=Math.cos(pts[0][0]*Math.PI/180),xs=pts.map(p=>p[1]*cos),ys=pts.map(p=>-p[0])
 let x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y,s=Math.min(268/(w||1e-9),132/(h||1e-9))
 let scaled=xs.map((a,i)=>[150+(a-x-w/2)*s,80+(ys[i]-y-h/2)*s])
 return '<svg viewBox="0 0 300 160" role="img" aria-label="Route outline, north up"><polyline points="'+scaled.join(' ')+'" fill="none" stroke="#70c7fd" stroke-width="3" stroke-linejoin="round"/>'+[scaled[0],scaled.at(-1)].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+(i?'#b3f651':'white')+'"/>').join('')+'</svg>'
}
function paintTrips(){
 let root=$('tripList');root.replaceChildren()
 for(let d of state.days.filter(x=>x.place||x.track?.length)){
  let row=el('div','','row wrap'),info=el('div',''),b=el('button','Edit','muted')
  info.append(el('small',d.date+'  /  '+d.kind),el('h2',d.place||'Outdoor route'),el('p',[d.km?d.km+' km':'',d.gain?d.gain+' m ascent':'',d.mins+' min'].filter(Boolean).join(' · ')),el('div',d.win||d.notes,'note'))
  row.append(info)
  if(d.track?.length){let map=el('div','','trace');map.innerHTML=routeShape(d.track);row.append(map)}
  b.onclick=()=>{openEntry(d);$('adventureBox').open=true};row.append(b);root.append(row)
 }
 if(!root.children.length)root.append(el('p','Your first named outing will appear here.','empty'))
}
function packStats(items){
 return {count:items.length,weight:sumOf(items,'grams')/1000,missing:items.filter(x=>!x.grams).length}
}
function paintPack(){
 let j=state.jim,keys=Object.keys(j.packs),sel=$('packPick'),id=sel.value
 optionList(sel,keys.map(k=>[k,j.packs[k].name]),keys.includes(id)?id:keys[0]||'')
 let pack=j.packs[sel.value],list=$('packChoices')
 list.replaceChildren();$('dropPack').disabled=!pack;sel.hidden=!pack
 if(!pack){$('weightResult').textContent='Create a list for a hike, ride or camping trip.';return}
 const chosen=state.gear.filter(g=>pack.items.includes(g.itemName)),t=packStats(chosen)
 $('weightResult').textContent=t.count+' items · '+numberJ(t.weight)+' kg known weight · '+t.missing+' unweighed'
 for(let g of state.gear){
  let b=tagButton((chosen.includes(g)?'✓ ':'＋ ')+g.itemName+' · '+(g.grams?g.grams+' g':'? g'),chosen.includes(g),()=>{
   pack.items=chosen.includes(g)?pack.items.filter(s=>s!==g.itemName):[...pack.items,g.itemName];save()
  });list.append(b)
 }
 if(!state.gear.length)list.append(el('p','Add equipment below to start packing.'))
}
$('packPick').onchange=paintPack
$('packForm').onsubmit=e=>{
 e.preventDefault();let name=$('packName').value.trim();if(!name)return
 let k='p'+Date.now();state.jim.packs[k]={name,items:[]};$('packName').value='';paintPack();$('packPick').value=k;save('Packing list created')
}
$('dropPack').onclick=()=>{if(confirm('Delete this packing list? Your equipment stays.')){delete state.jim.packs[$('packPick').value];save()}}
