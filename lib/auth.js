import {auth,clerkClient} from '@clerk/nextjs/server'
import {allowed} from './access.mjs'
import {headers} from 'next/headers'
export function configured(){
 return !!(process.env.CLERK_SECRET_KEY&&process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY&&process.env.EDITOR_ID&&process.env.EDITOR_EMAIL&&process.env.STUDIO_ORIGIN&&process.env.DATABASE_URL)
}
export async function editor(){
 if(!configured())return false
 try{
 const origin=process.env.STUDIO_ORIGIN
 if('https://'+(await headers()).get('host')!==origin)return false
 const {sessionId,userId,sessionClaims:claims}=await auth()
 if(!sessionId||userId!==process.env.EDITOR_ID)return false
 const clerk=await clerkClient()
 const [user,session]=await Promise.all([clerk.users.getUser(userId),clerk.sessions.getSession(sessionId)])
 return allowed({user,session,sessionId,claims,origin,id:process.env.EDITOR_ID,mail:process.env.EDITOR_EMAIL})
 }catch{return false}
}