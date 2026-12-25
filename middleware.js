import {clerkMiddleware} from '@clerk/nextjs/server'
import {NextResponse} from 'next/server'
export default function middleware(req,event){
 if(!process.env.CLERK_SECRET_KEY||!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)return NextResponse.next()
 return clerkMiddleware()(req,event)
}
export const config={matcher:['/admin/:path*','/login/:path*','/api/studio/:path*','/media/:path*']}