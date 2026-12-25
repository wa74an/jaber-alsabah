'use client';
import { motion } from 'framer-motion';


export default function Video({driver}) {
  return (
    <section
      id="video"
      className="relative py-20 md:py-44 overflow-hidden"
      style={{ background: 'var(--blue-mid)' }}
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-4 mb-10"
        >
          <span className="block w-10 h-px" style={{ background: 'var(--pink)' }} />
          <span className="font-mono-label" style={{ color: 'var(--pink)' }}>
            04 — Latest
          </span>
        </motion.div>

        <h2
          className="font-display leading-[0.9] mb-16 md:mb-20 text-center"
          style={{ fontSize: 'clamp(3.5rem, 10vw, 9rem)' }}
        >
          ON / <span style={{ color: 'var(--pink)' }}>CAM</span>
        </h2>

        <motion.a
          href={driver.highlightVideo}
          target="_blank"
          rel="noreferrer"
          data-hover
          initial={{ opacity: 0, y: 30, clipPath: 'inset(0 0 100% 0)' }}
          whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="block relative max-w-3xl mx-auto group"
        >
          <div
            className="relative aspect-[3/2] overflow-hidden border"
            style={{
              borderColor: 'var(--pink)',
              background: 'var(--blue-deep)',
            }}
          >
            <img
              src="/images/racing.jpg"
              alt="Highlight reel"
              className="absolute inset-0 w-full h-full object-cover object-[50%_60%] opacity-90 group-hover:opacity-100 transition-all duration-700"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 p-4 bg-gradient-to-t from-[#060d1f] to-transparent">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                style={{ background: 'var(--pink)' }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <div className="text-left">
                <div className="font-display tracking-wide text-lg md:text-2xl">
                  Watch on Instagram
                </div>
                <div className="font-mono-label mt-2" style={{ color: 'var(--grey-light)' }}>
                  {driver.instagramHandle}
                </div>
              </div>
            </div>
          </div>
          <p
            className="font-mono-label text-center mt-6"
            style={{ color: 'var(--grey-steel)' }}
          >
            {driver.name} · Instagram
          </p>
        </motion.a>
      </div>
    </section>
  );
}
