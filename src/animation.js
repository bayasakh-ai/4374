function pose(id,u=0,rep=0){
 const blue='#50ceff',lime='#bef861',ink='#0a1422',skin='#e7b18c',shadow='#865d52',cloth='#427591'
 const line=(p,q,c,w)=>'<path d="M'+p+' L'+q+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>'
 const circle=(p,r,c)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+c+'"/>'
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 const tr=(p,a,s)=>'<g transform="translate('+p.join(' ')+') rotate('+a+')">'+s+'</g>'
 const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260" width="320" height="260">'+s+'</svg>'
 const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
 const v=ease(1-Math.abs(2*u-1))
 if(id==='rest'||id==='kegel'||id==='done'){
  const r=id==='kegel'?75-31*ease(Math.min(u*3,1-(u*3-1)/1.4)):69+5*v
  let rings=''
  for(let i=0;i<40;i++)rings+=tr([160,130],i*9,line([0,-100],[0,i%5?-104:-111],i%5?'#335978':blue,2))
  const tone=id==='done'||id==='kegel'&&u<1/3?lime:blue
  return wrap(rings+circle([160,130],r+10,tone+'18')+circle([160,130],r,tone)+circle([160,130],r-3,'#112535')+(id==='done'?line([134,131],[153,150],tone,8)+line([153,150],[189,112],tone,8):id==='rest'?line([147,112],[147,148],tone,8)+line([173,112],[173,148],tone,8):tr([160,130],0,line([-15,0],[15,0],tone,4)+line([0,-15],[0,15],tone,4))))
 }
 if(id==='manual')return wrap(circle([160,130],91,'#17344a')+circle([160,130],76,ink)+line([160,130],[160,78],blue,6)+tr([160,130],u*360,line([0,0],[0,-65],lime,4)))
 const mat=path('M12 194H308L318 207H2Z','#2a6684')+line([6,207],[314,207],blue,2)
 const body=(a,b)=>line(a,b,'#216691',28)+line(a,b,blue,20)+circle(b,14,'#36648a')
 const joint=(a,b,c,far=false)=>line(a,b,far?cloth:'#558fc3',17)+line(b,c,far?cloth:'#72afe2',13)+circle(b,7,far?cloth:'#85bbe5')
 const arm=(a,b,c,far=false)=>line(a,b,far?shadow:skin,11)+line(b,c,far?shadow:skin,9)+line(a,[(a[0]+b[0])/2,(a[1]+b[1])/2],far?cloth:'#1375a2',14)+circle(c,5,far?shadow:skin)
 const face=(a,b,rot)=>line(a,b,skin,13)+tr(b,rot,circle([0,0],15,skin)+path('M-13 8Q-23 -9 -9 -15Q1 -21 14 -10L5 -7 -5 -6 -7 6Z',ink)+circle([7,-2],1.7,ink)+path('M12 -3 18 3 10 5Z',skin))
 const foot=(a,b)=>line(a,b,lime,10)
 const arrow=(x,y,rot)=>tr([x,y],rot,line([0,10],[0,-10],lime,2.5)+line([0,-10],[-6,-4],lime,2.5)+line([0,-10],[6,-4],lime,2.5))
 const sup=['slideL','slideR','bridge','pumps'].includes(id)
 if(sup){
  let lift=id==='bridge'?26*v:0,S=[71,179],H=[71+Math.sqrt(76*76-lift*lift),179-lift]
  function lower(far){
   let slide=id.startsWith('slide')&&!far?56*v:0
   let A=[(id==='bridge'?221:262-slide)+(far?5:0),186],dx=A[0]-H[0],dy=A[1]-H[1],d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,58*58-d*d/4))
   let K=[H[0]+dx/2+h*dy/d,H[1]+dy/2-h*dx/d]
   let ang=id==='bridge'?0:id==='pumps'?-1.3+.9*v:-1.2+slide/57
   return joint(H,K,A,far)+line(A,[A[0]+22*Math.cos(ang),A[1]+22*Math.sin(ang)],far?cloth:lime,10)
  }
  return wrap(mat+lower(true)+face(S,[40,178],-90)+body(S,H)+lower(false)+arm(S,[108,187],[146,190])+ (id==='bridge'?arrow(141,95,u>.5?180:0):id==='pumps'?arrow(269,127,u>.5?-90:90):arrow(222,89,u>.5?90:-90)))
 }
 if(id.startsWith('reach')){
  let S=[126,117],H=[204,117],a=v*1.51,W=[126-74*Math.sin(a),117+74*Math.cos(a)]
  return wrap(mat+joint(H,[206,185],[262,188])+foot([262,188],[282,191])+arm(S,[125,154],[125,191],true)+body(S,H)+arm(S,[(S[0]+W[0])/2,(S[1]+W[1])/2],W)+face(S,[95,114],150)+arrow(55,90,u>.5?90:-90))
 }
 let full=id==='plank',push=id==='push',S=[full?85:99,push?118+40*v:151],K=[224,185],A=[full?272:278,full?172:186]
 if(push)S[0]=K[0]-Math.sqrt(143**2-(185-S[1])**2)
 let E=full?A:K,H=[S[0]+(E[0]-S[0])*(full?.41:.54),S[1]+(E[1]-S[1])*(full?.41:.54)]
 if(full)K=[(H[0]+A[0])/2,(H[1]+A[1])/2]
 let W=push?[98,190]:[S[0]-37,190],dx=W[0]-S[0],dy=W[1]-S[1],d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,37**2-d*d/4)),elbow=push?[S[0]+dx/2+h*dy/d,S[1]+dy/2-h*dx/d]:[S[0],189]
 let guide=push?arrow(150,92,u>.5?0:180):line([S[0],S[1]-24],[E[0],E[1]-24],lime,2)+circle([S[0]+(E[0]-S[0])*u,S[1]-24+(E[1]-S[1])*u],4,lime)
 return wrap(mat+guide+joint(H,K,A)+foot(A,full?[278,190]:[298,189])+body(S,H)+face(S,[S[0]-31,S[1]-(full?4:9)],148)+arm(S,elbow,W)+line(W,[W[0]-11,191],skin,7))
}

