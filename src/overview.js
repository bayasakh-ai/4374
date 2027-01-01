function dashboard(week){
 const recent=state.days.filter(d=>week.includes(d.date)),dist=recent.reduce((n,d)=>n+Number(d.km),0),sleep=recent.filter(d=>d.sleep!=='')
 let root=$('metrics');root.replaceChildren()
 let stats=[
 ['Distance',recent.some(d=>d.km!=='')?+dist.toFixed(2):'—','km','7 days','#4bc8ff','M2 18 9 6l6 12H2Zm10-6 4-7 7 13h-8'],
 ['Active days',recent.filter(activeDay).length,'/ 7','7 days','#b3f651','M1 12h5l4-9 4 18 4-9h5'],
 ['Avg sleep',sleep.length?(sleep.reduce((n,d)=>n+Number(d.sleep),0)/sleep.length).toFixed(1):'—','h','7 days','#b79afe','M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z'],
 ['Check-ins',state.days.length,'days','All time','#ffa66c','M3 6h18v15H3ZM7 3v6m10-6v6M3 11h18m-13 5 3 2 5-5']]
 for(let [label,value,unit,period,color,path] of stats){
 let a=el('article','','metric'),top=el('div','','line'),num=el('div',''),icon=el('span','')
 icon.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="'+color+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="'+path+'"/></svg>'
 top.append(icon,el('small',period));num.append(el('b',value),el('small',' '+unit));a.append(top,num,el('div',label,'metricLabel'));root.append(a)
 }
 let pct=Math.round(state.checks.length/12*100)
 $('pct').textContent=pct+'%';$('ring').style.background='conic-gradient(#b3f651 '+pct+'%,#293340 0)'
 $('stageNo').textContent=state.checks.length+' of 12'
 $('nextTask').textContent=stages.flatMap(x=>x.slice(2)).find((x,i)=>!state.checks.includes(i))||'All milestones logged.'
}

