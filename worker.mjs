// One private journal per Worker. No registration endpoint or default credential.
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
const reply = (status, data={}) => Response.json(data,{status,headers})
const limit = 1800000
const enc = new TextEncoder()
const schema = 'CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER NOT NULL, payload TEXT NOT NULL)'
export default {
 async fetch(request, env) {
  const url = new URL(request.url)
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
  if (url.pathname !== '/api/journal') return reply(404)
  const origin=request.headers.get('Origin')
  if (origin && origin!==url.origin) return reply(403)
  if (!env.DB || !/^[a-f0-9]{64}$/.test(env.JIM_SYNC_KEY || '')) return reply(503)
  const auth=request.headers.get('Authorization')||''
  if (!/^Bearer [a-f0-9]{64}$/.test(auth) ||
      !crypto.subtle.timingSafeEqual(enc.encode(auth.slice(7)),enc.encode(env.JIM_SYNC_KEY))) return reply(401)
  if (!['GET','PUT'].includes(request.method)) return reply(405)
  try {
   const db=env.DB
   await db.prepare(schema).run()
   if (request.method==='GET') {
    const known=request.headers.get('X-Journal-Revision')
    if(known){
     const current=await db.prepare('SELECT rev FROM journal WHERE id=1').first()
     if(current && String(current.rev)===known)return reply(200,{rev:current.rev,unchanged:true})
    }
    const row=await db.prepare('SELECT rev,payload FROM journal WHERE id=1').first()
    return reply(200,row?{rev:row.rev,data:JSON.parse(row.payload)}:{rev:0,data:null})
   }
   if (request.headers.get('Content-Type')?.split(';')[0]!=='application/json') return reply(415)
   if (+request.headers.get('Content-Length')>limit+128) return reply(413)
   let body
   try { body=await request.json() } catch { return reply(400) }
   const {rev,data}=body||{}
   if (!Number.isSafeInteger(rev)||rev<0||data?.v!==6||!data.jim||!data.training||
       !['days','checks','gear','habits'].every(k=>Array.isArray(data[k]))) return reply(400)
   const payload=JSON.stringify(data)
   if(enc.encode(payload).length>limit) return reply(413)
   // Conditional writes prevent a second device from overwriting a newer version.
   const result=rev===0
    ? await db.prepare('INSERT OR IGNORE INTO journal(id,rev,payload) VALUES(1,1,?)').bind(payload).run()
    : await db.prepare('UPDATE journal SET rev=rev+1,payload=? WHERE id=1 AND rev=?').bind(payload,rev).run()
   return result.meta.changes===1 ? reply(200,{rev:rev+1}) : reply(409)
  } catch { return reply(500) }
 }
}
