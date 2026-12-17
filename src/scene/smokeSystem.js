import * as THREE from 'three'

// Ported from the "Timberline Express" reference project, unchanged — the chimney smoke
// particle pool (ambient puffs while moving, a big radial "eruption" in top view).
const POOL_SIZE = 140

export function createSmokeSystem(textures) {
  const group = new THREE.Group()
  const particles = []

  for (let i = 0; i < POOL_SIZE; i++) {
    const material = new THREE.SpriteMaterial({
      map: textures.smokePuff,
      color: 0xfefcf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: true,
    })
    const sprite = new THREE.Sprite(material)
    sprite.visible = false
    sprite.renderOrder = 10 + (i % 5)
    group.add(sprite)

    particles.push({
      sprite,
      material,
      active: false,
      age: 0,
      maxAge: 1,
      vx: 0,
      vy: 0,
      vz: 0,
      startScale: 0.4,
      endScale: 2.0,
      baseOpacity: 0.8,
      rotationSpeed: 0,
      isEruption: false,
    })
  }

  let ambientTimer = 0
  let eruptionTimer = 0
  let cursor = 0

  const spawnParticle = (origin, locoForward, mode, eruptionFactor) => {
    let slot = particles[cursor]
    for (let i = 0; i < POOL_SIZE; i++) {
      const idx = (cursor + i) % POOL_SIZE
      if (!particles[idx].active) {
        slot = particles[idx]
        cursor = (idx + 1) % POOL_SIZE
        break
      }
    }

    slot.active = true
    slot.age = 0
    slot.isEruption = mode === 'eruption'

    const jitterX = (Math.random() - 0.5) * 0.16
    const jitterZ = (Math.random() - 0.5) * 0.16
    slot.sprite.position.set(origin.x + jitterX, origin.y + 0.05, origin.z + jitterZ)
    slot.sprite.visible = true
    slot.material.rotation = Math.random() * Math.PI * 2
    slot.rotationSpeed = (Math.random() - 0.5) * 0.7

    const backX = -locoForward.x
    const backZ = -locoForward.z
    const sideX = -locoForward.z
    const sideZ = locoForward.x

    if (mode === 'ambient') {
      const backSpeed = 1.35 + Math.random() * 0.7
      const sideDrift = (Math.random() - 0.5) * 0.45
      slot.maxAge = 2.0 + Math.random() * 0.7
      slot.vx = backX * backSpeed + sideX * sideDrift
      slot.vy = 1.2 + Math.random() * 0.5
      slot.vz = backZ * backSpeed + sideZ * sideDrift
      slot.startScale = 0.4
      slot.endScale = 1.9 + Math.random() * 0.6
      slot.baseOpacity = 0.6
    } else if (mode === 'burst') {
      const backSpeed = 0.9 + Math.random() * 1.1
      const sideDrift = (Math.random() - 0.5) * 0.85
      slot.maxAge = 2.4 + Math.random() * 0.8
      slot.vx = backX * backSpeed + sideX * sideDrift
      slot.vy = 1.8 + Math.random() * 0.9
      slot.vz = backZ * backSpeed + sideZ * sideDrift
      slot.startScale = 0.55
      slot.endScale = 3.0 + Math.random() * 0.8
      slot.baseOpacity = 0.78
    } else {
      const angle = Math.random() * Math.PI * 2
      const radialSpeed = (1.4 + Math.random() * 4.2) * (0.5 + eruptionFactor * 0.95)
      slot.maxAge = 1.95 + Math.random() * 0.85
      slot.vx = Math.cos(angle) * radialSpeed + backX * 0.7
      slot.vy = 3.2 + Math.random() * 4.0 * (0.4 + eruptionFactor)
      slot.vz = Math.sin(angle) * radialSpeed + backZ * 0.7
      slot.startScale = 0.7
      slot.endScale = 5.2 + eruptionFactor * 4.8 + Math.random() * 2.2
      slot.baseOpacity = Math.min(0.94, 0.58 + eruptionFactor * 0.42)
    }
  }

  const burst = (chimneyWorldPos, locoForward, count = 14) => {
    for (let i = 0; i < count; i++) spawnParticle(chimneyWorldPos, locoForward, 'burst', 0)
  }

  const update = (dt, chimneyWorldPos, locoForward, isMoving, eruptionFactor, reducedMotion) => {
    if (!reducedMotion) {
      if (isMoving && eruptionFactor < 0.75) {
        ambientTimer += dt
        const interval = 0.16
        while (ambientTimer >= interval) {
          ambientTimer -= interval
          spawnParticle(chimneyWorldPos, locoForward, 'ambient', eruptionFactor)
        }
      }

      if (eruptionFactor > 0.04) {
        eruptionTimer += dt
        const rate = THREE.MathUtils.lerp(0.13, 0.02, Math.min(1, eruptionFactor))
        while (eruptionTimer >= rate) {
          eruptionTimer -= rate
          spawnParticle(chimneyWorldPos, locoForward, 'eruption', eruptionFactor)
        }
      }
    }

    for (let i = 0; i < POOL_SIZE; i++) {
      const p = particles[i]
      if (!p.active) continue

      p.age += dt
      if (p.age >= p.maxAge) {
        p.active = false
        p.sprite.visible = false
        continue
      }

      const t = p.age / p.maxAge
      const easeOut = 1 - Math.pow(1 - t, 2.2)
      const drag = 1 - t * 0.45

      p.sprite.position.x += p.vx * drag * dt
      p.sprite.position.y += p.vy * (p.isEruption ? 1 : drag) * dt
      p.sprite.position.z += p.vz * drag * dt

      const scale = THREE.MathUtils.lerp(p.startScale, p.endScale, easeOut)
      p.sprite.scale.set(scale, scale, 1)
      p.material.rotation += p.rotationSpeed * dt

      const fadeIn = Math.min(1, t * 5.5)
      const fadeOut = p.isEruption ? 1 - Math.pow(Math.max(0, (t - 0.55) / 0.45), 1.6) : 1 - Math.pow(t, 1.45)
      p.material.opacity = Math.max(0, p.baseOpacity * fadeIn * fadeOut)
    }
  }

  return {
    group,
    update,
    burst,
    dispose: () => {
      particles.forEach((p) => p.material.dispose())
    },
  }
}
