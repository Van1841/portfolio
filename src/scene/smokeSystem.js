import * as THREE from 'three'

const POOL_SIZE = 150

/**
 * Volumetric chimney smoke + eruption plumes trailing behind a train moving left -> right (+X).
 * Dynamically tints smoke tones for Winter Dusk (cool silver-lavender) vs Spring Morning (airy pearl-cream).
 */
export function createSmokeSystem(textures) {
  const group = new THREE.Group()
  const particles = []
  let tintColor = new THREE.Color(0xdcd6e6)

  for (let i = 0; i < POOL_SIZE; i++) {
    const material = new THREE.SpriteMaterial({
      map: textures.smokePuff,
      color: tintColor.clone(),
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
      startScale: 0.5,
      endScale: 2.5,
      baseOpacity: 0.65,
      rotationSpeed: 0,
      isEruption: false,
    })
  }

  let ambientTimer = 0
  let eruptionTimer = 0
  let cursor = 0

  const spawn = (origin, mode, eruptionFactor) => {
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
    slot.material.color.copy(tintColor)

    const jx = (Math.random() - 0.5) * 0.2
    const jz = (Math.random() - 0.5) * 0.2
    slot.sprite.position.set(origin.x + jx, origin.y + 0.08, origin.z + jz)
    slot.sprite.visible = true
    slot.material.rotation = Math.random() * Math.PI * 2
    slot.rotationSpeed = (Math.random() - 0.5) * 0.65

    if (mode === 'ambient') {
      slot.maxAge = 2.4 + Math.random() * 1.1
      // Trailing realistically backward (-X) and rising gently with wind drift
      slot.vx = -(2.4 + Math.random() * 1.6)
      slot.vy = 1.4 + Math.random() * 0.8
      slot.vz = (Math.random() - 0.5) * 0.65
      slot.startScale = 0.48
      slot.endScale = 2.9 + Math.random() * 1.4
      slot.baseOpacity = 0.46 + Math.random() * 0.14
    } else {
      const angle = Math.random() * Math.PI * 2
      const radial = (1.6 + Math.random() * 4.8) * (0.45 + eruptionFactor)
      slot.maxAge = 2.0 + Math.random() * 0.9
      slot.vx = Math.cos(angle) * radial - 1.2
      slot.vy = 2.4 + Math.random() * 3.8 * (0.4 + eruptionFactor)
      slot.vz = Math.sin(angle) * radial * 0.7 + 1.8 * eruptionFactor
      slot.startScale = 0.85
      slot.endScale = 6.2 + eruptionFactor * 5.2 + Math.random() * 2.0
      slot.baseOpacity = Math.min(0.92, 0.55 + eruptionFactor * 0.38)
    }
  }

  const applyTheme = (isDark) => {
    tintColor.setHex(isDark ? 0xd9d2e4 : 0xfbf4f2)
  }

  const update = (dt, chimneyWorld, isMoving, eruptionFactor, reducedMotion) => {
    if (!reducedMotion) {
      if (isMoving && eruptionFactor < 0.72) {
        ambientTimer += dt
        const interval = 0.12
        while (ambientTimer >= interval) {
          ambientTimer -= interval
          spawn(chimneyWorld, 'ambient', eruptionFactor)
        }
      }

      if (eruptionFactor > 0.04) {
        eruptionTimer += dt
        const rate = THREE.MathUtils.lerp(0.11, 0.018, Math.min(1, eruptionFactor))
        while (eruptionTimer >= rate) {
          eruptionTimer -= rate
          spawn(chimneyWorld, 'eruption', eruptionFactor)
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
      const drag = 1 - t * 0.42

      p.sprite.position.x += p.vx * drag * dt
      p.sprite.position.y += p.vy * (p.isEruption ? 1 : drag) * dt
      p.sprite.position.z += p.vz * drag * dt

      const scale = THREE.MathUtils.lerp(p.startScale, p.endScale, easeOut)
      p.sprite.scale.set(scale, scale, 1)
      p.material.rotation += p.rotationSpeed * dt

      const fadeIn = Math.min(1, t * 5.0)
      const fadeOut = p.isEruption ? 1 - Math.pow(Math.max(0, (t - 0.56) / 0.44), 1.5) : 1 - Math.pow(t, 1.4)
      p.material.opacity = Math.max(0, p.baseOpacity * fadeIn * fadeOut)
    }
  }

  return {
    group,
    applyTheme,
    update,
    dispose: () => {
      particles.forEach((p) => p.material.dispose())
    },
  }
}
