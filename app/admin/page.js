import {ClerkProvider,SignOutButton} from '@clerk/nextjs'
import {redirect} from 'next/navigation'
import {editor} from '../../lib/auth'
import {state} from '../../lib/store'
import Studio from './Studio'
export const dynamic='force-dynamic'
export const metadata={robots:{index:false,follow:false}}
export default async function Admin(){
 if(!await editor())redirect('/login')
 return <ClerkProvider afterSignOutUrl="/login"><Studio initial={JSON.parse(JSON.stringify(await state()))}/><div className="studio"><SignOutButton><button>Sign out</button></SignOutButton></div></ClerkProvider>
}