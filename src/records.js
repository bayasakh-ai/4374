function fresh(){return {v:6,jim:jimDefaults(),training:emptyTraining(),days:[],checks:[],gear:[],habits:['Take walking breaks','Keep a consistent bedtime','Refill water bottle','Vape-free day'].map(name=>({name,dates:[]}))}}
function cleanDate(x){return typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&x<=day()&&new Date(x+'T12:00Z').toISOString().slice(0,10)===x}
function safeURL(s){try{return !s||['http:','https:'].includes(new URL(s).protocol)}catch{return false}}
function validGear(g){return g&&(g.grams==null||g.grams===''||/^\d{1,7}$/.test(g.grams))&&(g.archive===undefined||Array.isArray(g.archive)&&g.archive.every(v=>typeof v==='string'))&&gearKeys.every(k=>typeof g[k]==='string')&&g.itemName.trim()&&g.itemName.length<=80&&Array.isArray(g.tags)&&g.tags.length>0&&g.tags.every(validTag)&&priorities.includes(g.priority)&&statuses.includes(g.status)&&[g.estimate,g.paid].every(v=>/^\d{0,10}$/.test(v))&&g.details.length<=1000&&g.url.length<=1500&&safeURL(g.url)}
function upgrade(a){
 if(a.v===1)return {...fresh(),days:a.days,checks:a.checks}
 if(a.v===2&&Array.isArray(a.gear))a.gear=a.gear.map(g=>({...g,tags:[g.category]}))
 if(!Array.isArray(a.gear)||!a.gear.every(validGear)||!Array.isArray(a.habits)||!a.habits.every(h=>h&&typeof h.name==='string'&&h.name.trim()&&h.name.length<=55&&Array.isArray(h.dates)&&h.dates.every(cleanDate)))throw Error()
 return {...a,v:6,jim:a.v===6?validJim(a.jim):jimDefaults(),training:a.v>=5?validateTraining(a.training):emptyTraining(),gear:consolidate(a.gear)}
}
