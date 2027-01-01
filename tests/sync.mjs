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
