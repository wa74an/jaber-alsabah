export const fields={
 profile:'name headline bio hero portrait team series number nationality video',
 results:'season series round circuit country date race number team grid finish rookie status points classPoints source gridSource sourceDate verified review notes',
 career:'year series team title body photo link',
 news:'title body date photo link',
 gallery:'src alt date span',
 partners:'name logo link',
 contact:'email phone instagram social',
 settings:'title description share button hideGallery hideNews hideCareer hideResults hidePartners'
}
export const lists=['results','news','career','partners','gallery']
export const options={status:['Classified','NC','DNF','DNS','DSQ','DNQ','Withdrawn','Excluded'],review:['Awaiting review','Provisional','Final'],span:['normal','wide','tall']}
export const numbers='season year round race number grid finish rookie points classPoints'.split(' ')
export const dates=['date','verified','sourceDate']
export const photos=['photo','src','hero','portrait','logo','share']
export const labels={round:'Championship round',race:'Race in weekend',rookie:'Rookie / class position',finish:'Overall position',points:'Overall points',classPoints:'Class points',verified:'Verified on',review:'Verification status',gridSource:'Separate grid URL (optional)',source:'Official result URL',notes:'Private notes',hero:'Hero photo (clear for original video)',portrait:'Profile photo',video:'Instagram highlight URL',share:'Sharing image',src:'Photo',alt:'Caption',span:'Photo shape',phone:'Public phone',email:'Public business email',social:'Additional social URL',hold:'Keep private',button:'Contact button label',link:'Website or video URL'}
export const label=k=>labels[k]||k[0].toUpperCase()+k.slice(1).replace(/[A-Z]/g,m=>' '+m.toLowerCase())
export const today=()=>new Date().toISOString().slice(0,10)
export const mediaPattern=/^\/media\/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/
const optional='gridSource phone social photo hero video sourceDate notes grid finish rookie points classPoints year'.split(' ')
export function issue(k,r){
 if(!r||typeof r!=='object'||Array.isArray(r))return 'Invalid entry'
 const names=fields[k].split(' ')
 if(lists.includes(k))names.push('archived','hold')
 if(Object.keys(r).some(x=>!names.includes(x)))return 'Unrecognised field'
 for(const x of names){
 const v=r[x],bad='Check '+label(x)
 if(x==='hold'||x==='archived'||x.startsWith('hide')){if(v!==undefined&&typeof v!=='boolean')return bad;continue}
 if(v==null||v===''){
 if(optional.includes(x)||(['profile','career'].includes(k)&&x==='team')||(k==='profile'&&x==='series')||(k==='gallery'&&x==='date')||(['news','career'].includes(k)&&x==='link'))continue
 return bad
 }
 if(numbers.includes(x)){
 if(typeof v!=='number'||!Number.isFinite(v)||v>9999||(['points','classPoints'].includes(x)?v<0:!Number.isInteger(v)||v<1))return bad
 continue}
 if(typeof v!=='string'||!v.trim()||v.length>(['body','bio','notes'].includes(x)?4000:['link','video','gridSource','source','social','instagram'].includes(x)?900:180))return bad
 if(options[x]&&!options[x].includes(v))return bad
 if(dates.includes(x)&&(!/^\d{4}-\d\d-\d\d$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))return bad
 if(photos.includes(x)&&!mediaPattern.test(v)&&!/^\/images\/(garage|podium|ontrack|cockpit|racing)\.jpg$/.test(v))return bad
 if(['link','gridSource','source','instagram','social','video'].includes(x)){
 if(!/^https:\/\/[^\s\\]+$/i.test(v))return bad
 try{const u=new URL(v);if(u.username||u.password||!u.hostname.includes('.')||(['instagram','video'].includes(x)&&!['instagram.com','www.instagram.com'].includes(u.hostname)))return bad}catch{return bad}}
 if(x==='phone'&&!/^\+?[0-9 ()-]{7,25}$/.test(v))return bad
 if(x==='email'&&!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(v))return bad
 if(k==='profile'&&x==='name'&&(v.length>32||v.trim()!==v))return bad
 }
 if(k==='results'){
 if(!r.date.startsWith(r.season+'-')||r.verified<r.date||r.verified>today()||r.sourceDate>r.verified)return 'Check the season and verification dates'
 if(r.status==='Classified'?(!r.finish||r.rookie>r.finish):!!(r.finish||r.rookie))return 'Check finishing positions and classification'
 }
 return ''
}
export function duplicates(rows){
 const seen=new Set()
 for(const r of rows){
 const prefix=r.season+'/'+String(r.series).toLowerCase().replace(/\s+/g,'')+'/'
 for(const key of [prefix+r.round,prefix+r.date+'/'+String(r.circuit).trim().toLowerCase()+'/'+r.race]){
 if(seen.has(key))return true
 seen.add(key)
 }}
 return false
}
export function validate(data){
 if(!data||Object.keys(data).some(k=>!Object.hasOwn(fields,k)))return 'Invalid site'
 for(const k of Object.keys(fields)){
 const rows=lists.includes(k)?data[k]:[data[k]]
 if(!Array.isArray(rows)||rows.length>1000)return 'Check '+k
 for(const r of rows){const error=issue(k,r);if(error)return label(k)+' · '+error}
 }
 return duplicates(data.results)?'Duplicate round or race. Check archived results too.':''
}
export function published(data){
 const out=JSON.parse(JSON.stringify(data))
 for(const k of lists){
 out[k]=out[k].filter(x=>!x.hold&&!x.archived&&(k!=='results'||x.review==='Final')).map(({hold,archived,notes,...rest})=>rest)
 if(out.settings['hide'+k[0].toUpperCase()+k.slice(1)])out[k]=[]
 }
 return out
}
export function stats(rows){
 const count=(key,n)=>rows.filter(r=>r[key]>0&&r[key]<=n).length
 const total=key=>rows.length&&rows.every(r=>typeof r[key]==='number')?rows.reduce((a,r)=>a+r[key],0):null
 return {wins:count('finish',1),podiums:count('finish',3),points:total('points'),classWins:count('rookie',1),classPodiums:count('rookie',3),classPoints:total('classPoints')}
}