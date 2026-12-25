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