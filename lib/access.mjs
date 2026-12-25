export function allowed({id,mail,sessionId,claims,user,session,origin}){
 const ages=claims?.fva
 return Boolean(id&&mail&&origin&&claims?.sub===id&&claims.sid===sessionId&&sessionId&&session?.id===sessionId&&
 session.status==='active'&&session.userId===id&&user?.id===id&&!user.banned&&!user.locked&&user.totpEnabled&&user.twoFactorEnabled&&
 user.emailAddresses?.some(e=>e.id===user.primaryEmailAddressId&&e.verification?.status==='verified'&&e.emailAddress.toLowerCase()===mail.toLowerCase())&&
 !claims.act&&claims.azp===origin&&Array.isArray(ages)&&ages.length===2&&ages.every(v=>Number.isInteger(v)&&v>=0&&v<60))
}