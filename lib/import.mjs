import {issue,duplicates,today} from './model.mjs'
export function reviewImport(input,existing){
 const rows=JSON.parse(input)
 if(!Array.isArray(rows)||!rows.length||rows.length>30)throw Error('Use a JSON array with 1–30 races.')
 const fresh=[]
 return rows.map((item,i)=>{
 if(!item||typeof item!=='object'||Object.values(item).some(x=>x!==null&&typeof x==='object'))throw Error('Invalid race fields')
 const row={...item,review:'Awaiting review',verified:today(),archived:false,hold:false}
 const error=issue('results',row)||(duplicates([...existing,...fresh,row])?'Duplicate race':'')
 if(!error)fresh.push(row)
 return {row,error,missing:['grid','rookie','points','classPoints','sourceDate'].filter(x=>row[x]==null||row[x]==='')}
 })
}