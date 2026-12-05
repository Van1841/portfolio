/**
 * Splits text into letters that lift and tilt as the cursor passes over them.
 * `gradient` paints one continuous gradient across all the letters.
 */
const GRAD = 'linear-gradient(100deg,#ffb88c,#ff8fb1 35%,#b9a5ff 70%,#8ef0d0)'

export default function HoverText({ children, className = '', gradient = false }) {
  const text = String(children)
  const chars = [...text]
  const n = chars.length

  return (
    <span className={`hl ${gradient ? 'hl-grad' : ''} ${className}`} aria-label={text}>
      {chars.map((c, i) =>
        c === ' ' ? (
          <span key={i} aria-hidden className="!inline-block w-[0.28em]" />
        ) : (
          <span
            key={i}
            aria-hidden
            style={
              gradient
                ? {
                    backgroundImage: GRAD,
                    backgroundSize: `${n * 100}% 100%`,
                    backgroundPosition: `${(i / Math.max(1, n - 1)) * 100}% 0`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }
                : undefined
            }
          >
            {c}
          </span>
        )
      )}
    </span>
  )
}
