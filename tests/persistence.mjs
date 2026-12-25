// Isolated in-memory PostgreSQL. No network or hosted credentials.
import {PGlite} from '@electric-sql/pglite'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import sharp from 'sharp'
if(process.env.VERCEL_ENV&&process.env.VERCEL_ENV!=='preview')process.exit(0)
const db=new PGlite()
try{
 await db.exec(readFileSync('database.sql','utf8'))
 await db.exec('set role driver_web')
 const query=async(sql,args=[])=>{
 const result=await db.query(sql,args)
 return {...result,rowCount:result.rows.length}
 }
 const {outputFiles}=await build({stdin:{contents:"export * from './lib/store';export {POST} from './app/api/studio/route';export {GET} from './app/media/[id]/route'",resolveDir:process.cwd()},platform:'node',bundle:true,packages:'external',write:false,format:'cjs',plugins:[{name:'fixture',setup(b){
 b.onLoad({filter:/lib\/auth\.js$/},()=>({contents:'export const editor=async()=>globalThis.fixtureEditor'}))
 }}]})
 const mod={exports:{}},require=createRequire(import.meta.url)
 new Function('module','exports','require',outputFiles[0].text)(mod,mod.exports,name=>name==="react"?{cache:fn=>fn}:require(name))
 const {pool,state,POST,GET}=mod.exports
 Object.assign(pool,{query,connect:async()=>({query,release(){}})})
 process.env.STUDIO_ORIGIN='https://fixture.invalid'
 process.env.DATABASE_URL='fixture'
 process.env.EDITOR_EMAIL='fixture@example.invalid'
 globalThis.fixtureEditor=true
 const post=(body,type='application/json',origin=process.env.STUDIO_ORIGIN)=>POST(new Request(origin+'/api/studio',{method:'POST',headers:{origin,'x-driver':'studio','Content-Type':type},body:type==='application/json'?JSON.stringify(body):body}))
 const live=async()=>(await query('select live from driver.site')).rows[0].live
 const s=await state(),data=s.draft
 assert.equal((await post({},'application/json','https://wrong.invalid')).status,403)
 const img=await sharp({create:{width:10,height:10,channels:3,background:'red'}}).webp().toBuffer()
 const {path}=await (await post(img,'image/webp')).json()
 assert.ok(path)
 const image=()=>GET(null,{params:{id:path.split('/')[2]}})
 assert.equal((await image()).status,200)
 globalThis.fixtureEditor=false
 assert.equal((await image()).status,404)
 assert.equal((await post({action:'publish',version:1})).status,403)
 globalThis.fixtureEditor=true
 data.contact.email='press@example.invalid'
 data.gallery.push({src:path,alt:'Fixture',span:'normal'})
 data.news.push({title:'unreleased',body:'private',hold:true,date:'2026-07-22'})
 const save=async(version)=>{const res=await post({action:'save',version,data});assert.equal(res.status,200)}
 await save(1)
 assert.equal((await state()).draft.contact.email,data.contact.email)
 assert.notEqual((await live()).contact.email,data.contact.email)
 assert.equal((await post({action:'publish',version:1})).status,409)
 assert.equal((await post({action:'publish',version:2})).status,200)
 assert.equal((await live()).contact.email,data.contact.email)
 assert.ok(!(await live()).news.some(x=>x.hold||x.title==='unreleased'))
 globalThis.fixtureEditor=false
 assert.equal((await image()).status,200)
 globalThis.fixtureEditor=true
 data.gallery.at(-1).archived=true
 await save(3)
 assert.equal((await post({action:'publish',version:4})).status,200)
 globalThis.fixtureEditor=false
 assert.equal((await image()).status,404)
 globalThis.fixtureEditor=true
 assert.equal((await post({action:'restore',version:5,restore:3})).status,200)
 assert.ok(!(await state()).draft.gallery.at(-1).archived)
 console.log('PostgreSQL fixture passed: media isolation, contact, private news, CSRF, stale edit, publish, archive, restore')
}finally{await db.close()}