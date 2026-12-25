import Site from '../components/Site'
import {live} from '../lib/store'
export const dynamic='force-dynamic'
export async function generateMetadata(){
 const {settings:{title,description,share}}=await live()
 const url='https://jab3ralsabah.com/'
 return {metadataBase:new URL(url),title,description,alternates:{canonical:url},openGraph:{title,description,url,type:'website',images:[share]},twitter:{card:'summary_large_image',title,description,images:[share]},robots:{index:process.env.VERCEL_ENV==='production'}}
}
export default async function Page(){return <Site data={await live()}/>}