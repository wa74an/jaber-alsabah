'use client';
import { motion } from 'framer-motion';


export default function Partner({contact,settings,partners}) {
  return (
    <section
      id="partner"
      className="relative py-20 md:py-44 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-center gap-4 mb-10"
        >
          <span className="block w-10 h-px" style={{ background: 'var(--pink)' }} />
          <span className="font-mono-label" style={{ color: 'var(--pink)' }}>
            05 — Partnership
          </span>
          <span className="block w-10 h-px" style={{ background: 'var(--pink)' }} />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="font-display leading-[0.9] mb-8"
          style={{ fontSize: 'clamp(3rem, 9vw, 8rem)' }}
        >
          PARTNER /{' '}
          <span style={{ color: 'var(--pink)' }}>WITH ME</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="max-w-xl mx-auto text-base md:text-lg mb-12"
          style={{ color: 'var(--grey-light)' }}
        >
          For partnership and media enquiries, contact the team.
        </motion.p>

        <motion.a href={"mailto:"+contact.email}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="inline-block font-mono-label px-8 py-4 border"
          style={{ borderColor: 'var(--pink)', color: 'var(--pink)' }}
        >
          {settings.button}
        </motion.a>

        {contact.phone&&<a className="block p-4" href={'tel:'+contact.phone}>{contact.phone}</a>}
 {contact.social&&<a className="block p-4" href={contact.social}>More links ↗</a>}
 <div className="flex flex-wrap justify-center gap-8 mt-8">{partners.map((p,i)=><a href={p.link} key={i}><img className="h-16 max-w-44 object-contain" src={p.logo} alt={p.name}/></a>)}</div></div></section>)}