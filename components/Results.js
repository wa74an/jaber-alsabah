'use client';
import {useState} from 'react'

import { motion } from 'framer-motion';




export default function Results({results}) {
 const seasons=[...new Set(results.map(x=>x.season))].sort((a,b)=>b-a)
 const [year,setYear]=useState(seasons[0])
 const series=[...new Set(results.filter(x=>x.season===year).map(x=>x.series))]
 const [choice,setChoice]=useState('')
 const selected=series.includes(choice)?choice:series[0]
 const rows=results.filter(r=>r.season===year&&r.series===selected).sort((a,b)=>a.round-b.round)
 const podiums=rows.filter(r=>r.finish>0&&r.finish<=3).sort((a,b)=>a.finish-b.finish||a.round-b.round)
 return (
    <section
      id="results"
      className="relative py-12 md:py-20 overflow-hidden"
      style={{ background: 'var(--blue-mid)' }}
    >
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 font-display pointer-events-none select-none whitespace-nowrap"
        style={{
          fontSize: 'clamp(12rem, 28vw, 32rem)',
          color: 'var(--pink)',
          opacity: 0.04,
          lineHeight: 1,
        }}
      >
        RESULTS
      </div>

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-4 mb-10"
        >
          <span className="block w-10 h-px" style={{ background: 'var(--pink)' }} />
          <span className="font-mono-label" style={{ color: 'var(--pink)' }}>
            02 — Race highlights
          </span>
        </motion.div>
 <div className="filters">
 {seasons.length>1&&<select aria-label="Season" value={year} onChange={e=>setYear(Number(e.target.value))}>{seasons.map(y=><option key={y}>{y}</option>)}</select>}
 {series.length>1&&<select aria-label="Championship" value={selected} onChange={e=>setChoice(e.target.value)}>{series.map(y=><option key={y}>{y}</option>)}</select>}
 </div>
 <h2 className="font-display text-5xl md:text-7xl mb-6 uppercase">{year} / {selected}</h2>
 <div className="podiums">
 {podiums.map(r=><a key={r.round} href={r.source} className="podium" data-place={r.finish}>
 <strong className="font-display">P{r.finish}</strong><span>{r.circuit}</span><small>Race {r.race}</small>
 </a>)}
 </div>
 <details key={year+selected} className="archive">
 <summary>Full season results ({rows.length})</summary>
 <table className="timing"><thead><tr>{['Round','Circuit','Grid','Overall','Class','Points','Source'].map(s=><th key={s}>{s}</th>)}</tr></thead>
 <tbody>{rows.map(r=><tr key={r.round}><td>R{r.round}</td><td>{r.circuit} · Race {r.race}<small>{r.date} · {r.team} #{r.number}</small></td>
 <td data-label="Grid">{r.gridSource?<a href={r.gridSource}>{r.grid}</a>:r.grid??'—'}</td><td data-label="Overall" className={r.finish===1?'winner':''}>{r.finish?'P'+r.finish:r.status}</td>
 <td data-label="Class">{r.rookie?'P'+r.rookie:'—'}</td><td data-label="Points">{r.points??'—'}</td>
 <td><a href={r.source}>Result</a><small>Verified {r.verified}</small></td></tr>)}</tbody></table>
 <p className="mt-5 text-sm">NC = not classified · DNF = did not finish · — = unavailable or not applicable</p>
 {year===2026&&selected==='British F4'&&<a className="inline-block py-4 underline" href="https://www.tsl-timing.com/file/?f=TOCA%2F2026%2F264103ptsbf4.pdf">Season points sheet</a>}
 </details></div></section>)}