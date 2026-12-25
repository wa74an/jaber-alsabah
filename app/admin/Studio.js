'use client'
import {useState,useEffect} from 'react'
import Site from '../../components/Site'
import {fields,lists,options,numbers,dates,photos,label,published,validate,today,stats} from '../../lib/model.mjs'
import {reviewImport} from '../../lib/import.mjs'
const titles={profile:'Edit profile',career:'Career',results:'Results',news:'News',gallery:'Gallery',partners:'Partners',contact:'Contact details',settings:'Site settings'}
const endpoint='/api/studio'
async function upload(file,progress){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16000000)throw Error('Choose a JPG, PNG or WebP under 16 MB.')
 const src=await createImageBitmap(file)
 const scale=Math.min(1,2000/Math.max(src.width,src.height)),canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(src.width*scale))
 canvas.height=Math.max(1,Math.round(src.height*scale))
 canvas.getContext('2d').drawImage(src,0,0,canvas.width,canvas.height)
 src.close()
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.9))
 if(!blob||blob.type!=='image/webp'||blob.size>4000000)throw Error('Try a smaller photo in Safari or Chrome.')
 return new Promise((resolve,reject)=>{
 const x=new XMLHttpRequest()
 x.open('POST',endpoint)
 x.setRequestHeader('x-driver','studio')
 x.responseType='json'
 x.upload.onprogress=e=>progress('Uploading '+Math.round(e.loaded/e.total*100)+'%')
 x.timeout=60000
 x.onerror=x.ontimeout=()=>reject(Error('Upload interrupted. Try again.'))
 x.onload=()=>x.status===200&&x.response?.path?resolve(x.response.path):reject(Error(x.response?.error||'Upload failed.'))
 x.send(blob)
 })
}
function startRace(p){return {season:new Date().getFullYear(),series:p.series||'British F4',number:p.number,team:p.team||'',country:'United Kingdom',status:'Classified',verified:today(),review:'Awaiting review'}}
export default function Studio({initial}){
 const [site,setSite]=useState(initial),[data,set]=useState(initial.draft),[tab,open]=useState(''),[index,choose]=useState(-1),[busy,wait]=useState(false),[message,say]=useState(''),[preview,show]=useState(false),[query,filter]=useState(''),[reverse,sort]=useState(false),[batch,review]=useState([])
 const multi=lists.includes(tab),rows=multi?data[tab]:[],item=multi?rows[index]:data[tab],dirty=JSON.stringify(data)!==JSON.stringify(site.draft)
 useEffect(()=>{
 if(!dirty)return
 const warn=e=>{e.preventDefault();e.returnValue=true}
 window.addEventListener('beforeunload',warn)
 return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
 const error=validate(data)
 const summary=stats(published(data).results)
 function navigate(k,i=-1){open(k);choose(i);filter('');review([]);say('');window.scrollTo(0,0)}
 function update(obj){set({...data,[tab]:obj});say('')}
 function edit(key,value){const next={...item,[key]:value};if(tab==='results'&&item.review==='Final'&&!['review','notes','hold','archived'].includes(key))next.review='Awaiting review';update(multi?rows.map((r,i)=>i===index?next:r):next)}
 function move(by){const copy=[...rows],to=index+by;copy.splice(to,0,...copy.splice(index,1));update(copy);choose(to)}
 async function send(action,restore){
 if(action==='publish'&&!confirm('Publish all saved, visible changes now? Everyone can see '+data.contact.email+(data.contact.phone?' and '+data.contact.phone:'')+'.'))return
 if(action==='restore'&&!confirm('Replace your draft with this version? Your live site stays the same.'))return
 wait(true);say('Working…')
 try{
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-driver':'studio'},body:JSON.stringify({action,version:site.version,restore,data:action==='save'?data:undefined})})
 const value=await res.json()
 if(!res.ok)throw Error(value.error)
 setSite(value);set(value.draft);review([])
 if(action==='restore')navigate('')
 say(action==='publish'?'Published.':action==='save'?'Draft saved. Your website is unchanged.':'Restored as a draft.')
 }catch(e){say(e.message||'Check your connection and sign in again.')}finally{wait(false)}
 }
 async function put(k,file){
 if(!file)return
 wait(true);say('Preparing photo…')
 try{edit(k,await upload(file,say));say('Photo ready. Save your draft.')}catch(e){say(e.message)}finally{wait(false)}
 }
 if(preview)return <><div className="studio back"><button onClick={()=>{show(false);window.scrollTo(0,0)}}>← Back to editing</button></div><Site data={published(data)}/></>
 return <main className="studio">
 <fieldset disabled={busy}>
 {tab?<button onClick={()=>navigate(multi&&item?tab:'')}>← {multi&&item?titles[tab]:'Home'}</button>:<span className="font-mono-label">JAS · Private</span>}
 <h1>{titles[tab]||'Welcome, Jaber'}</h1>
 {!tab&&<>
 <p>Live · {site.published_at?new Date(site.published_at).toISOString().slice(0,10):'Original publication'}</p>
 <p>{summary.wins} wins · {summary.podiums} overall podiums in preview</p>
 <button className="primary" disabled={!!error} onClick={()=>{show(true);window.scrollTo(0,0)}}>Preview website ↗</button>
 <div className="shortcuts">{Object.entries(titles).map(([k,t])=><button key={k} onClick={()=>navigate(k)}>{t}</button>)}</div>
 <details><summary>Recent versions</summary>{site.history.map(h=><button key={h.version} disabled={dirty} onClick={()=>send('restore',h.version)}>Restore #{h.version} · {new Date(h.saved).toISOString().slice(0,16)} UTC</button>)}</details>
 <button className="publish" disabled={dirty||!site.dirty||!!error} onClick={()=>send('publish')}>Publish changes</button>
 </>}
 {multi&&!item&&<>
 <button className="primary" onClick={()=>{
 const row=tab==='results'?startRace(data.profile):tab==='gallery'?{span:'normal'}:tab==='news'?{date:today(),hold:true}:{hold:true}
 update([...rows,row]);navigate(tab,rows.length)
 }}>+ Add {({results:'race',news:'update',gallery:'photo',career:'milestone',partners:'partner'})[tab]}</button>
 {tab==='results'&&<details><summary>Import results</summary>
 <p>Choose an approved JSON file. For a timing PDF, use Add race and paste the official link. Review each race before setting it to Final.</p>
 <input aria-label="Import JSON" type="file" accept=".json" onChange={async e=>{
 const file=e.target.files[0];if(!file)return
 review([])
 try{if(file.size>250000)throw Error('File too large.');review(reviewImport(await file.text(),rows))}catch{say('Check your results JSON file.')}
 }}/>
 {batch.map(({row,missing,error},i)=><article key={i}><b>{typeof row.circuit==="string"?row.circuit:""} · Race {typeof row.race==="number"?row.race:""}</b>
 <p>{error||('Unknown fields · '+(missing.join(', ')||'None'))}</p>
 <pre>{JSON.stringify(row,null,2)}</pre></article>)}
 {!!batch.length&&<button disabled={batch.some(x=>x.error)} onClick={()=>{if(confirm('Add these reviewed entries to the draft only?')){update([...rows,...batch.map(x=>x.row)]);review([])}}}>Approve import to draft</button>}
 </details>}
 <input type="search" aria-label="Filter entries" placeholder="Search entries or archived" value={query} onChange={e=>filter(e.target.value)}/>
 <button onClick={()=>sort(!reverse)}>Reverse order ↕</button>
 {rows.map((x,i)=>({x,i})).sort((a,b)=>reverse?b.i-a.i:a.i-b.i).filter(({x})=>[x.season,x.series,x.circuit,x.name,x.date,x.title,x.alt,x.archived?'archived':'',x.status,x.review].join(' ').toLowerCase().includes(query.toLowerCase())).map(({x,i})=>
 <button className="entry" key={i} onClick={()=>navigate(tab,i)}>{x.src&&<img src={x.src} alt=""/>}
 {tab==='results'?<>{x.circuit||'New race'} · R{x.round} · {x.finish?'P'+x.finish:x.status}<small>{x.series} {x.season} · {x.review}</small></>:x.title||x.alt||x.name||'New entry'}
 {x.archived?' · Archived':x.hold?' · Private':''}</button>)}
 </>}
 {item&&<>
 {tab==='contact'&&<p>These details will be public. Use a business address separate from your login. Leave personal numbers blank.</p>}
 {tab==='results'&&<p>Leave unknown positions and points blank. Only final results appear on the site. Notes stay private.</p>}
 {fields[tab].split(' ').concat(multi?['hold']:[]).map(k=>{
 const v=item[k]??''
 return <div key={k} className="field"><label htmlFor={k}>{label(k)}</label>
 {photos.includes(k)?<>{v&&<img src={v} alt="Selected"/>}<input id={k} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>put(k,e.target.files[0])}/>
 {v&&<button onClick={()=>edit(k,'')}>Clear photo</button>}</>:options[k]?<select id={k} value={v} onChange={e=>edit(k,e.target.value)}>{options[k].map(t=><option key={t}>{t}</option>)}</select>:
 k==='hold'||k.startsWith('hide')?<input id={k} type="checkbox" checked={!!v} onChange={e=>edit(k,e.target.checked)}/>:
 ['bio','body','description','notes'].includes(k)?<textarea id={k} rows={5} value={v} onChange={e=>edit(k,e.target.value)}/>:
 <input id={k} type={numbers.includes(k)?'number':dates.includes(k)?'date':k==='email'?'email':'text'} value={v} onChange={e=>edit(k,numbers.includes(k)?e.target.value===''?null:Number(e.target.value):e.target.value)}/>}</div>})}
 {multi&&<><button disabled={!index} onClick={()=>move(-1)}>Move up</button><button disabled={index===rows.length-1} onClick={()=>move(1)}>Move down</button>
 <button onClick={()=>{if(item.archived||confirm('Archive this entry? You can restore it later.'))edit('archived',!item.archived)}}>{item.archived?'Restore entry':'Archive'}</button>
 {rows.length>site.draft[tab].length&&<button onClick={()=>{if(confirm('Discard this unsaved entry?')){update(rows.filter((_,i)=>i!==index));navigate(tab)}}}>Discard entry</button>}</>}
 </>}
 <div className="save"><p role="status">{message||error||(dirty?'Unsaved changes':site.dirty?'Draft waiting for publication':'Up to date')}</p>
 {dirty&&<><button disabled={!!error} className="primary" onClick={()=>send('save')}>Save draft</button><button onClick={()=>{if(confirm('Discard all unsaved changes?')){set(site.draft);navigate('')}}}>Discard changes</button></>}</div>
 </fieldset></main>
}