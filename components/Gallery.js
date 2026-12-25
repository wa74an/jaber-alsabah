'use client';
import Image from 'next/image'
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';


export default function Gallery({gallery}) {
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section
      id="gallery"
      
      className="relative py-20 md:py-44 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-4 mb-10"
        >
          <span className="block w-10 h-px" style={{ background: 'var(--pink)' }} />
          <span className="font-mono-label" style={{ color: 'var(--pink)' }}>
            03 — Gallery
          </span>
        </motion.div>

        <h2
          className="font-display leading-[0.9] mb-16 md:mb-24"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 9rem)' }}
        >
          ON / <span style={{ color: 'var(--pink)' }}>TRACK</span>
        </h2>

        <div className="photo-grid">
          {gallery.map((g,i)=>(
            <button key={i} onClick={()=>setOpen(g)} className="relative overflow-hidden" data-shape={g.src.startsWith("/media/")?g.span:"original"} aria-label={'View '+g.alt}>
              <Image fill unoptimized={g.src.startsWith('/media/')} sizes="(max-width: 760px) 85vw, (max-width: 1023px) 90vw, 20vw"
                src={g.src} alt={g.alt} className="object-cover"
                style={{objectPosition:g.src.endsWith('cockpit.jpg')?'80% 40%':g.src.endsWith('racing.jpg')?'50% 60%':'center'}}/>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-[9998] flex items-center justify-center p-6 md:p-12"
            style={{ background: 'rgba(6,13,31,0.95)', backdropFilter: 'blur(8px)' }}
          >
            <button autoFocus aria-label="Close photo" className="absolute top-4 right-4 p-4 text-2xl">×</button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              src={open.src}
              alt={open.alt}
              className="max-w-full max-h-[76svh] object-contain"
            />
            <p className="absolute bottom-5 px-6 text-center">{open.alt} {open.date}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
