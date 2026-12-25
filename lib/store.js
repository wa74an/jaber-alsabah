import {cache} from 'react'
import pg from 'pg'
import {seed} from '../data/content'
import {published,validate,photos,lists,mediaPattern} from './model.mjs'
export const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:3,connectionTimeoutMillis:5000,idleTimeoutMillis:10000})
export const live=cache(async()=>{
 if(!process.env.DATABASE_URL)return published(seed)
 const {rows}=await pool.query('select live from driver.site where id=1')
 return rows[0]?.live??published(seed)
})
export function media(data){
 const paths=new Set()
 for(const [k,obj] of Object.entries(data))for(const item of lists.includes(k)?obj:[obj]){
 for(const key of photos)if(mediaPattern.test(item[key]))paths.add(item[key].slice(7))
 }
 return [...paths]
}
export async function state(){
 await pool.query('insert into driver.site(id,draft,live) values(1,$1,$2) on conflict do nothing',[seed,published(seed)])
 const {rows:[site]}=await pool.query('select draft,version,published_at,dirty from driver.site where id=1')
 const {rows:history}=await pool.query('select version,saved from driver.history order by version desc limit 15')
 return {...site,history}
}
export async function change({action,version,data,restore}){
 const c=await pool.connect()
 try{
 await c.query('begin')
 const {rows:[s]}=await c.query('select * from driver.site where id=1 for update')
 if(s.version!==version)throw Error('conflict')
 const draft=action==='save'?data:action==='restore'?(await c.query('select draft from driver.history where version=$1',[restore])).rows[0]?.draft:s.draft
 if(!draft||validate(draft)||draft.contact.email.toLowerCase()===process.env.EDITOR_EMAIL?.toLowerCase())throw Error('missing')
 const ids=media(draft)
 if(ids.length!==(await c.query('select id from driver.images where id=any($1::uuid[])',[ids])).rowCount)throw Error('missing')
 await c.query('insert into driver.history(version,draft) values($1,$2)',[version,s.draft])
 await c.query('delete from driver.history where version <= $1',[version-15])
 if(action==='publish'){
 const data=published(draft)
 await c.query('update driver.site set live=$1,version=version+1,published_at=now(),dirty=false where id=1',[data])
 await c.query('update driver.images set visible=(id=any($1::uuid[]))',[media(data)])
 }else await c.query('update driver.site set draft=$1,version=version+1,dirty=true where id=1',[draft])
 await c.query('commit')
 }catch(e){await c.query('rollback');throw e}finally{c.release()}
 return state()
}