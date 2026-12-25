'use client'
import Nav from './Nav'
import Hero from './Hero'
import About from './About'
import Gallery from './Gallery'
import Results from './Results'
import Partner from './Partner'
import Video from './Video'
import Footer from './Footer'
import {stats} from '../lib/model.mjs'
function Stories({items,id}){
 if(!items.length)return null
 return <section className="stories" id={id}><h2 className="font-display">{id}</h2>
 {items.map((x,i)=><article key={i}><div className="font-mono-label">{x.date||x.year||'Karting'}<br/>{[x.series,x.team].filter(Boolean).join(' · ')}</div>
 <div>{x.photo&&<img loading="lazy" src={x.photo} alt={x.title}/>}<h3>{x.title}</h3><p>{x.body}</p>{x.link&&<a href={x.link} target="_blank" rel="noreferrer">{id==='career'?'Source':'Read more'} ↗</a>}</div></article>)}</section>
}
export default function Site({data}){
 const {profile:p,contact,career,gallery,partners,results,settings,news}=data
 const [firstName,...rest]=p.name.toUpperCase().split(' ')
 const driver={...p,firstName,lastName:rest.join(' '),monogram:'JAS',carNumber:p.number,instagram:contact.instagram,instagramHandle:'@'+new URL(contact.instagram).pathname.split('/')[1],highlightVideo:p.video}
 const season=results.filter(r=>r.season===2026&&r.series==='British F4')
 const totals=stats(season)
 const values=season.length?[[totals.wins,'Overall wins'],[totals.podiums,'Overall podiums'],[totals.points??'—','Overall points'],[totals.classWins,'Rookie wins']]:[]
 return <main>
 <Nav driver={driver} links={['about','career','results','gallery','news','partner'].filter(k=>!Array.isArray(data[k])||data[k].length).map(k=>({href:'#'+k,label:({about:'Profile',partner:'Contact'})[k]||k}))}/>
 <Hero driver={driver} tagline={p.headline}/>
 <About driver={driver} bio={p.bio} tags={[p.team,p.series,'#'+p.number,p.nationality].filter(Boolean)} stats={values.map(([value,label])=>({value,label:'2026 F4 · '+label}))}/>
 <Stories id="career" items={[...career].sort((a,b)=>(a.year||0)-(b.year||0))}/>
 {!!results.length&&<Results results={results}/>}
 {!!gallery.length&&<Gallery gallery={gallery}/>}
 {p.video&&<Video driver={driver}/>}
 <Stories id="news" items={[...news].sort((a,b)=>b.date.localeCompare(a.date))}/>
 <Partner partners={partners} contact={contact} settings={settings}/>
 <Footer driver={driver}/>
 </main>
}