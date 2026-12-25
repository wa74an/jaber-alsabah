import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stats,issue,duplicates,published} from '../lib/model.mjs'
const races=JSON.parse(readFileSync('data/races.json','utf8'))
test('official end of season totals',()=>{
 assert.equal(races.length,30)
 for(const r of races)assert.equal(issue('results',r),'')
 assert.deepEqual(stats(races),{wins:2,podiums:5,points:115,classWins:6,classPodiums:15,classPoints:278})
 assert.equal(stats([{points:null}]).points,null)
})
test('input checks',()=>{
 assert.equal(duplicates(races),false)
 assert.ok(duplicates([...races,races[0]]))
 for(const bad of [{date:'2026-02-30'},{source:'javascript:void(0)'},{status:'DNF'},{finish:0}])assert.ok(issue('results',{...races[0],...bad}))
})
test('publication',()=>{
 const p=published({settings:{},news:[{hold:true}],partners:[{archived:true}],gallery:[],career:[],results:[races[2],{review:'Provisional'}]})
 assert.equal(p.results.length,1)
 assert.equal(p.results[0].notes,undefined)
 assert.equal(p.news.length+p.partners.length,0)
})
import {allowed} from '../lib/access.mjs'
import {reviewImport} from '../lib/import.mjs'
test('reject mismatched identity, missing MFA, expired age, revoked sessions and spoofed origins',()=>{
 const a={id:'fixture',sessionId:'s',origin:'https://example.test',mail:'editor@example.test',claims:{sid:'s',sub:'fixture',azp:'https://example.test',fva:[2,1]},session:{id:'s',status:'active',userId:'fixture'},user:{id:'fixture',totpEnabled:true,twoFactorEnabled:true,primaryEmailAddressId:'e',emailAddresses:[{id:'e',verification:{status:'verified'},emailAddress:'editor@example.test'}]}}
 assert.ok(allowed(a))
 for(const bad of [{mail:'other'},{id:'other'},{origin:'other'},{session:null},{session:{...a.session,status:'revoked'}},{user:{...a.user,totpEnabled:false}},...[null,[1,-1],[60,60],[1],[-1,1]].map(fva=>({claims:{...a.claims,fva}}))])assert.ok(!allowed({...a,...bad}))
})
test('imports never overwrite or self-approve',()=>{
 const [x,y]=reviewImport(JSON.stringify([races[0],races[0]]),[])
 assert.equal(x.row.review,'Awaiting review')
 assert.equal(x.error,'')
 assert.ok(y.error)
 assert.ok(reviewImport(JSON.stringify([races[0]]),races)[0].error)
})
test('thirty sourced entries include all grids and preserve classifications',()=>{
 assert.deepEqual(races.map(r=>r.round),Array.from({length:30},(_,i)=>i+1))
 assert.ok(races.every(r=>r.grid>0&&r.source.startsWith('https://')&&r.review==='Final'))
 assert.deepEqual(races.filter(r=>r.status!=='Classified').map(r=>[r.round,r.status]),[[20,'NC'],[21,'DNF'],[25,'NC'],[27,'NC']])
 assert.equal(races[2].finish,7)
 assert.equal(races[2].rookie,2)
})