import { AnimatePresence, motion } from 'motion/react'
import { useVoice } from '../lib/VoiceContext'

export default function Captions() {
  const { caption, playingId, stop, setEnabled } = useVoice()

  return (
    <AnimatePresence>
      {playingId && caption && (
        <motion.div
          key={playingId}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="glass fixed bottom-6 left-1/2 z-[80] flex w-[min(92vw,700px)] -translate-x-1/2 items-center gap-4 rounded-2xl px-5 py-3.5"
        >
          <div className="flex h-5 shrink-0 items-end gap-[3px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="w-[2.5px] rounded-full bg-[var(--accent-warm)]"
                animate={{ height: [4, 18, 7, 15, 4] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
              />
            ))}
          </div>
          <p className="flex-1 text-[13px] leading-snug text-[var(--fg)] md:text-sm">{caption}</p>
          <button
            onClick={() => stop()}
            data-cursor="Skip"
            className="shrink-0 rounded-full border border-[var(--line-strong)] px-3 py-1 font-mono text-[10px] tracking-wider text-[var(--fg-muted)] hover:border-[var(--accent-warm)] hover:text-[var(--fg)]"
          >
            Skip
          </button>
          <button
            onClick={() => setEnabled(false)}
            data-cursor="Mute"
            className="shrink-0 rounded-full border border-[var(--accent-primary)] px-3 py-1 font-mono text-[10px] tracking-wider text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--bg)]"
          >
            Mute
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
