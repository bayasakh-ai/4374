function fundSummary(j,asOf){
 let balance=sumOf(j.cash,'value'),difference=Math.max(0,j.goal-balance)
 let months=(Number(j.month.slice(0,4))-Number(asOf.slice(0,4)))*12+Number(j.month.slice(5))-Number(asOf.slice(5,7))+1
 return {balance,difference,monthly:months>0?Math.ceil(difference/months):null}
}
function paintFund(){
 let j=state.jim,root=$('balance'),{balance,difference,monthly}=fundSummary(j,day())
 $('goalMoney').value=j.goal||'';$('goalMonth').value=j.month
 root.replaceChildren();let totalsBox=el('div','','stats')
 statBox(totalsBox,[['Balance',money(balance)],['Remaining',j.goal?money(difference):'—'],['Gear paid separately',money(totals().paid)]])
 let msg=!j.goal?'Set a target balance to see a monthly amount.':!difference?'Target reached.':monthly===null?'Target month has passed.':money(monthly)+' per month including this month through '+j.month+'.'
 root.append(totalsBox,el('p',msg))
 let ledger=$('ledger');ledger.replaceChildren()
 for(let c of [...j.cash].sort((a,b)=>b.date.localeCompare(a.date))){
  let r=el('div','','row wrap'),btn=el('button','Remove','danger'),info=el('div','')
  info.append(el('small',c.date+' · '+(c.value>0?'Deposit':'Expense')),el('h3',money(c.value)),el('div',c.note,'note'))
  btn.onclick=()=>{if(confirm('Remove this transaction?')){j.cash=j.cash.filter(x=>x!==c);save('Transaction removed')}}
  r.append(info,btn);ledger.append(r)
 }
}
$('goalForm').onsubmit=e=>{e.preventDefault();if(!/^\d{4}-(0[1-9]|1[0-2])$/.test($('goalMonth').value))return alert('Use YYYY-MM.');state.jim.goal=Number($('goalMoney').value);state.jim.month=$('goalMonth').value;save('Target saved')}
$('addCash').onclick=()=>{$('cashForm').reset();$('cashDate').value=$('cashDate').max=day();$('cashBox').showModal()}
$('noCash').onclick=()=>$('cashBox').close()
$('cashForm').onsubmit=e=>{
 e.preventDefault();let value=Number($('cashValue').value)*($('cashType').value==='Deposit'?1:-1)
 state.jim.cash.push({value,note:$('cashNote').value,date:$('cashDate').value});$('cashBox').close();save('Transaction saved')
}
