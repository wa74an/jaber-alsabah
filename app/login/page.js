import {ClerkProvider,SignIn,SignOutButton} from '@clerk/nextjs'
import {configured} from '../../lib/auth'
export const dynamic='force-dynamic'
export const metadata={robots:{index:false,follow:false}}
export default function Login(){
 return <main className="studio"><h1>Driver sign in</h1>{!configured()?<p>Private access hasn’t been activated.</p>:<ClerkProvider afterSignOutUrl="/login">
 <p>Use your invited email and authenticator. If your hour has expired, sign out before signing in again.</p>
 <SignOutButton><button>Sign out</button></SignOutButton>
 <SignIn routing="hash" forceRedirectUrl="/admin" withSignUp={false}/>
 </ClerkProvider>}</main>
}