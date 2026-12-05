import { AnimatePresence, motion } from 'motion/react'
import { useVoice } from '../lib/VoiceContext'

/** Live captions that appear only while a voice clip is actually playing. */
export default function Captions() {
  const { caption, playingId, stop, setEnabled } = useVoice()

  return (
    <AnimatePresence>
      {playingId && caption && (
        <motion.div
          key={playingId}
          initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="glass fixed bottom-6 left-1/2 z-[80] flex w-[min(92vw,720px)] -translate-x-1/2 items-center gap-4 rounded-2xl px-5 py-4"
        >
          <div className="flex h-6 shrink-0 items-end gap-[3px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="w-[3px] rounded-full bg-peach"
                animate={{ height: [4, 22, 8, 18, 4] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
              />
            ))}
          </div>
          <p className="flex-1 text-[13px] leading-snug text-white/90 md:text-sm">{caption}</p>
          <button
            onClick={() => stop()}
            data-cursor="Skip"
            className="shrink-0 rounded-full border border-white/20 px-3 py-1 font-mono text-[10px] tracking-widest text-white/70 hover:border-peach hover:text-peach"
          >
            Skip
          </button>
          <button
            onClick={() => setEnabled(false)}
            data-cursor="Mute"
            className="shrink-0 rounded-full border border-rose/50 px-3 py-1 font-mono text-[10px] tracking-widest text-rose hover:bg-rose hover:text-ink"
          >
            Mute all
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
