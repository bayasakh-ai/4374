import {readFileSync as read,writeFileSync as write,cpSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const src=file=>read('src/'+file,'utf8')
const js='config exercises annual records habits gear body outdoors fund life sleep brief english achievements device journal overview animation coach courses feedback sync bootstrap'.split(' ').map(n=>src(n+'.js')).join('\n;\n')
function build(hosted){
 return src('shell.html').replace('<!--DAILY-->',()=>src('daily.html')).replace('<!--ACCOUNT-->',()=>src('account.html')).replace('<!--PANELS-->',()=>src('panels.html')+src('growth.html')).replace('/*STYLE*/',()=>src('base.css')+'\n'+src('jim.css')+'\n'+src('daily.css')+'\n'+src('growth.css')).replace('<!--APP_HEAD-->',hosted?'<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon.svg">':'').replace('/*CODE*/',()=>js+(hosted?"\n;if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)":''))
}
write('JIM-v10.html',build(false))
cpSync('public','dist',{recursive:true})
const html=build(true)
write('dist/index.html',html)
const hash=createHash('sha256').update(html).update(read('public/manifest.webmanifest')).digest('hex').slice(0,16)
write('dist/sw.js',read('public/sw.js','utf8').replace('__HASH__',hash))
