import {editor} from '../../../lib/auth'
import {pool,change} from '../../../lib/store'
import {validate} from '../../../lib/model.mjs'
import sharp from 'sharp'
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
export async function POST(req){
 if(!process.env.STUDIO_ORIGIN||req.headers.get('origin')!==process.env.STUDIO_ORIGIN||req.headers.get('x-driver')!=='studio'||!await editor())return reply({error:'Please sign in again.'},403)
 try{
 const {rows:[{hits}]}=await pool.query("insert into driver.limits as t values(1,date_trunc('minute',now()),1) on conflict(id) do update set minute=excluded.minute,hits=case when t.minute=excluded.minute then t.hits+1 else 1 end returning hits")
 if(hits>40)return reply({error:'Wait one minute and try again.'},429)
 const type=req.headers.get('content-type')
 const raw=Buffer.from(await req.arrayBuffer())
 if(type==='image/webp'){
 if(raw.length>4000000)return reply({error:'Choose a smaller image.'},413)
 const img=sharp(raw,{limitInputPixels:18000000})
 const meta=await img.metadata()
 if(meta.format!=='webp'||meta.pages>1)return reply({error:'Choose a still image.'},400)
 const bytes=await img.rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:86}).toBuffer()
 const {rows:[{id}]}=await pool.query('insert into driver.images(bytes) values($1) returning id',[bytes])
 return reply({path:'/media/'+id})
 }
 if(type!=='application/json'||raw.length>900000)return reply({error:'Invalid request size or format.'},400)
 const input=JSON.parse(raw.toString())
 if(!Number.isInteger(input.version)||!['save','restore','publish'].includes(input.action)||input.action==='restore'&&!Number.isInteger(input.restore))return reply({error:'Invalid action.'},400)
 if(input.action==='save'){
 const error=validate(input.data)
 if(error)return reply({error},400)
 if(input.data.contact.email.toLowerCase()===process.env.EDITOR_EMAIL.toLowerCase())return reply({error:'Use a separate business address.'},400)
 }
 return reply(await change(input))
 }catch(e){return reply({error:e.message==='conflict'?'A newer edit exists. Reload before editing.':'Could not save. Check your entry and try again.'},409)}
}