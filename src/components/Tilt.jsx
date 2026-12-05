import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

/** 3D tilt that follows the cursor. Wrap any card. */
export default function Tilt({ children, max = 6, className = '' }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 180, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 180, damping: 18 })
  const lift = useSpring(0, { stiffness: 200, damping: 20 })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
    lift.set(-6)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
    lift.set(0)
  }

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry, y: lift, transformStyle: 'preserve-3d' }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  )
}
