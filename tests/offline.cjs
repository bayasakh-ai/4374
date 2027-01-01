const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
process.chdir(__dirname+'/../dist')
const handlers={},files=[],removed=[]
const self={location:{href:'https://example.org/sw.js'},addEventListener:(name,cb)=>handlers[name]=cb}
const caches={open:async()=>({addAll:list=>files.push(...list),match:req=>'cached '+req.url}),keys:async()=>['jim4374-old','unrelated'],delete:k=>removed.push(k)}
const sw=fs.readFileSync('sw.js','utf8')
assert(!sw.includes('__HASH__'))
vm.runInNewContext(sw,{self,caches,URL})
async function run(){
 let done;const collect=p=>done=p
 handlers.install({waitUntil:collect});await done
 assert(files.length>=6)
 for(const f of files)assert(fs.existsSync(f))
 handlers.activate({waitUntil:collect});await done
 assert.deepEqual(removed,['jim4374-old'])
 handlers.fetch({request:{method:'GET',url:'https://example.org/'},respondWith:collect})
 assert.equal(await done,'cached https://example.org/')
 handlers.fetch({request:{method:'GET',url:'https://example.org/elsewhere'},respondWith:()=>assert.fail()})
 const html=fs.readFileSync('index.html','utf8')
 const ids=[...html.split('<script>')[0].matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(new Set(ids).size,ids.length)
 for(const [,id] of html.matchAll(/\$\(['"](\w+)['"]\)/g))assert(ids.includes(id),id)
 new vm.Script(html.split('<script>')[1].split('</script>')[0])
 console.log('passed offline asset list, cache isolation, IDs and script syntax')
}
run()
