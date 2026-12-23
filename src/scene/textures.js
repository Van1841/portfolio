import * as THREE from 'three'

/**
 * Procedural PBR canvas textures for the realistic express locomotive,
 * corrugated steel carriage roofs, timber railway sleepers, ballast gravel,
 * warm passenger windows, soft volumetric smoke puffs, and contact shadows.
 */
export function createProceduralTextures(maxAnisotropy) {
  const mkCanvas = (w, h) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    return [c, c.getContext('2d')]
  }

  // 1. Brushed gunmetal steel (boiler & locomotive plating)
  const [steelC, sCtx] = mkCanvas(256, 256)
  sCtx.fillStyle = '#2d2d34'
  sCtx.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 2) {
    const v = 38 + ((y * 19) % 16)
    sCtx.fillStyle = `rgb(${v},${v},${v + 5})`
    sCtx.fillRect(0, y, 256, 1)
  }
  // Subtle panel seam & rivets
  sCtx.fillStyle = 'rgba(0,0,0,0.35)'
  sCtx.fillRect(0, 126, 256, 2)
  sCtx.fillStyle = 'rgba(255,255,255,0.08)'
  sCtx.fillRect(0, 128, 256, 1)
  for (let x = 12; x < 256; x += 24) {
    sCtx.fillStyle = 'rgba(255,255,255,0.12)'
    sCtx.beginPath()
    sCtx.arc(x, 120, 1.8, 0, Math.PI * 2)
    sCtx.arc(x, 136, 1.8, 0, Math.PI * 2)
    sCtx.fill()
  }
  const brushedSteel = new THREE.CanvasTexture(steelC)
  brushedSteel.colorSpace = THREE.SRGBColorSpace
  brushedSteel.anisotropy = maxAnisotropy
  brushedSteel.wrapS = THREE.RepeatWrapping
  brushedSteel.wrapT = THREE.RepeatWrapping

  // 2. Refined standing-seam dark steel carriage roof + subtle bump
  const [roofC, rcCtx] = mkCanvas(256, 256)
  const [roofB, rbCtx] = mkCanvas(256, 256)
  const ribs = 12
  const step = 256 / ribs
  for (let i = 0; i < ribs; i++) {
    const x = i * step
    const gc = rcCtx.createLinearGradient(x, 0, x + step, 0)
    gc.addColorStop(0, '#2a2634')
    gc.addColorStop(0.22, '#3d384c')
    gc.addColorStop(0.5, '#464156')
    gc.addColorStop(0.84, '#332e40')
    gc.addColorStop(1, '#231f2c')
    rcCtx.fillStyle = gc
    rcCtx.fillRect(x, 0, step, 256)

    const gb = rbCtx.createLinearGradient(x, 0, x + step, 0)
    gb.addColorStop(0, '#383838')
    gb.addColorStop(0.18, '#b8b8b8')
    gb.addColorStop(0.5, '#d6d6d6')
    gb.addColorStop(0.86, '#7a7a7a')
    gb.addColorStop(1, '#2a2a2a')
    rbCtx.fillStyle = gb
    rbCtx.fillRect(x, 0, step, 256)
  }
  const ribbedRoofColor = new THREE.CanvasTexture(roofC)
  ribbedRoofColor.colorSpace = THREE.SRGBColorSpace
  ribbedRoofColor.anisotropy = maxAnisotropy
  ribbedRoofColor.wrapS = THREE.RepeatWrapping
  ribbedRoofColor.wrapT = THREE.RepeatWrapping

  const ribbedRoofBump = new THREE.CanvasTexture(roofB)
  ribbedRoofBump.anisotropy = maxAnisotropy
  ribbedRoofBump.wrapS = THREE.RepeatWrapping
  ribbedRoofBump.wrapT = THREE.RepeatWrapping

  // 3. Weathered timber railway tie texture
  const [woodC, wCtx] = mkCanvas(128, 128)
  wCtx.fillStyle = '#3b2e2a'
  wCtx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 64; i++) {
    const y = (i * 7) % 128
    const shade = 42 + ((i * 13) % 24)
    wCtx.fillStyle = `rgb(${shade + 10}, ${shade}, ${shade - 4})`
    wCtx.fillRect(0, y, 128, 2 + (i % 2))
  }
  const sleeperWood = new THREE.CanvasTexture(woodC)
  sleeperWood.colorSpace = THREE.SRGBColorSpace
  sleeperWood.anisotropy = maxAnisotropy

  // 4. Crushed granite ballast gravel
  const [gravC, gCtx] = mkCanvas(128, 128)
  gCtx.fillStyle = '#35323d'
  gCtx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 900; i++) {
    const x = (i * 47 + 13) % 128
    const y = (i * 73 + 29) % 128
    const r = 1 + (i % 2)
    const c = 44 + ((i * 31) % 34)
    gCtx.fillStyle = `rgb(${c}, ${c - 2}, ${c + 4})`
    gCtx.fillRect(x, y, r, r)
  }
  const ballastTex = new THREE.CanvasTexture(gravC)
  ballastTex.colorSpace = THREE.SRGBColorSpace
  ballastTex.anisotropy = maxAnisotropy
  ballastTex.wrapS = THREE.RepeatWrapping
  ballastTex.wrapT = THREE.RepeatWrapping
  ballastTex.repeat.set(14, 1)

  // 5. Warm illuminated luxury passenger compartment interior (4 bays w/ table lamps & velvet drapes)
  const [winC, wiCtx] = mkCanvas(512, 128)
  const wg = wiCtx.createLinearGradient(0, 0, 0, 128)
  wg.addColorStop(0, '#ffe8c4')
  wg.addColorStop(0.45, '#f6c896')
  wg.addColorStop(0.85, '#c98258')
  wg.addColorStop(1, '#8c5340')
  wiCtx.fillStyle = wg
  wiCtx.fillRect(0, 0, 512, 128)
  for (let b = 0; b < 4; b++) {
    const bx = b * 128
    // Warm pendant/table lamp glow
    const lg = wiCtx.createRadialGradient(bx + 64, 48, 4, bx + 64, 48, 52)
    lg.addColorStop(0, 'rgba(255, 252, 232, 0.85)')
    lg.addColorStop(0.5, 'rgba(255, 214, 148, 0.25)')
    lg.addColorStop(1, 'rgba(255, 214, 148, 0)')
    wiCtx.fillStyle = lg
    wiCtx.fillRect(bx, 0, 128, 128)
    // Subtle velvet drapes
    wiCtx.fillStyle = 'rgba(46, 24, 42, 0.34)'
    wiCtx.fillRect(bx, 0, 14, 128)
    wiCtx.fillRect(bx + 114, 0, 14, 128)
    // Booth seating silhouettes
    wiCtx.fillStyle = 'rgba(54, 28, 44, 0.42)'
    wiCtx.fillRect(bx + 18, 82, 26, 46)
    wiCtx.fillRect(bx + 84, 82, 26, 46)
    // Tiny glowing table lamp shade
    wiCtx.fillStyle = '#fff3d6'
    wiCtx.beginPath()
    wiCtx.moveTo(bx + 56, 76)
    wiCtx.lineTo(bx + 72, 76)
    wiCtx.lineTo(bx + 68, 66)
    wiCtx.lineTo(bx + 60, 66)
    wiCtx.closePath()
    wiCtx.fill()
    wiCtx.fillStyle = 'rgba(70, 38, 46, 0.55)'
    wiCtx.fillRect(bx + 63, 76, 2, 16)
    wiCtx.fillRect(bx + 46, 92, 36, 4)
  }
  const windowGlowTex = new THREE.CanvasTexture(winC)
  windowGlowTex.colorSpace = THREE.SRGBColorSpace
  windowGlowTex.anisotropy = maxAnisotropy

  // 6. Soft multi-lobed volumetric smoke puff
  const [smokeC, smCtx] = mkCanvas(256, 256)
  smCtx.clearRect(0, 0, 256, 256)
  const lobes = [
    { x: 128, y: 128, r: 94, a: 0.72 },
    { x: 92, y: 112, r: 70, a: 0.5 },
    { x: 162, y: 116, r: 66, a: 0.48 },
    { x: 114, y: 158, r: 68, a: 0.46 },
    { x: 154, y: 150, r: 64, a: 0.44 },
    { x: 128, y: 90, r: 60, a: 0.42 },
  ]
  for (const l of lobes) {
    const g = smCtx.createRadialGradient(l.x, l.y, l.r * 0.08, l.x, l.y, l.r)
    g.addColorStop(0, `rgba(255, 252, 248, ${l.a})`)
    g.addColorStop(0.45, `rgba(240, 234, 238, ${l.a * 0.62})`)
    g.addColorStop(0.8, `rgba(214, 206, 220, ${l.a * 0.22})`)
    g.addColorStop(1, 'rgba(214, 206, 220, 0)')
    smCtx.fillStyle = g
    smCtx.beginPath()
    smCtx.arc(l.x, l.y, l.r, 0, Math.PI * 2)
    smCtx.fill()
  }
  const smokePuff = new THREE.CanvasTexture(smokeC)
  smokePuff.colorSpace = THREE.SRGBColorSpace

  // 7. Ground contact shadow ellipse
  const [shadowC, shCtx] = mkCanvas(256, 128)
  const shg = shCtx.createRadialGradient(128, 64, 14, 128, 64, 120)
  shg.addColorStop(0, 'rgba(8, 5, 16, 0.68)')
  shg.addColorStop(0.55, 'rgba(8, 5, 16, 0.28)')
  shg.addColorStop(1, 'rgba(8, 5, 16, 0)')
  shCtx.fillStyle = shg
  shCtx.save()
  shCtx.scale(1, 0.5)
  shCtx.fillRect(0, 0, 256, 256)
  shCtx.restore()
  const contactShadow = new THREE.CanvasTexture(shadowC)

  // 8. Soft glowing headlight cone texture
  const [beamC, bCtx] = mkCanvas(256, 128)
  const bg = bCtx.createLinearGradient(0, 64, 256, 64)
  bg.addColorStop(0, 'rgba(255, 238, 198, 0.55)')
  bg.addColorStop(0.45, 'rgba(255, 224, 178, 0.16)')
  bg.addColorStop(1, 'rgba(255, 224, 178, 0)')
  bCtx.fillStyle = bg
  bCtx.beginPath()
  bCtx.moveTo(0, 56)
  bCtx.lineTo(256, 4)
  bCtx.lineTo(256, 124)
  bCtx.lineTo(0, 72)
  bCtx.closePath()
  bCtx.fill()
  const beamTex = new THREE.CanvasTexture(beamC)
  beamTex.colorSpace = THREE.SRGBColorSpace

  return {
    brushedSteel,
    ribbedRoofColor,
    ribbedRoofBump,
    sleeperWood,
    ballastTex,
    windowGlowTex,
    smokePuff,
    contactShadow,
    beamTex,
    dispose: () => {
      brushedSteel.dispose()
      ribbedRoofColor.dispose()
      ribbedRoofBump.dispose()
      sleeperWood.dispose()
      ballastTex.dispose()
      windowGlowTex.dispose()
      smokePuff.dispose()
      contactShadow.dispose()
      beamTex.dispose()
    },
  }
}
