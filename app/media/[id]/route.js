import {pool} from '../../../lib/store'
import {editor} from '../../../lib/auth'
import {mediaPattern} from '../../../lib/model.mjs'
export async function GET(req,{params}){
 const {id}=await params
 const deny=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}})
 if(!process.env.DATABASE_URL||!mediaPattern.test('/media/'+id))return deny()
 let result=await pool.query('select bytes from driver.images where visible and id=$1',[id])
 if(!result.rowCount&&await editor())result=await pool.query('select bytes from driver.images where id=$1',[id])
 if(!result.rowCount)return deny()
 return new Response(result.rows[0].bytes,{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}