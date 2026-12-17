import * as THREE from 'three'

// Ported from the "Timberline Express" reference project, unchanged in technique — procedural
// canvas textures for the ribbed roof, smoke puff sprite, ground contact shadow and plastic bump.
export function createProceduralTextures(maxAnisotropy) {
  const roofSize = 256
  const roofColorCanvas = document.createElement('canvas')
  roofColorCanvas.width = roofSize
  roofColorCanvas.height = roofSize
  const rcCtx = roofColorCanvas.getContext('2d')

  const roofBumpCanvas = document.createElement('canvas')
  roofBumpCanvas.width = roofSize
  roofBumpCanvas.height = roofSize
  const rbCtx = roofBumpCanvas.getContext('2d')

  rcCtx.fillStyle = '#3b3d42'
  rcCtx.fillRect(0, 0, roofSize, roofSize)
  rbCtx.fillStyle = '#555555'
  rbCtx.fillRect(0, 0, roofSize, roofSize)

  const ribCount = 12
  const ribStep = roofSize / ribCount
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribStep
    const gradC = rcCtx.createLinearGradient(x, 0, x + ribStep, 0)
    gradC.addColorStop(0, '#27292d')
    gradC.addColorStop(0.25, '#46494f')
    gradC.addColorStop(0.55, '#52565e')
    gradC.addColorStop(0.85, '#34373c')
    gradC.addColorStop(1, '#25272b')
    rcCtx.fillStyle = gradC
    rcCtx.fillRect(x, 0, ribStep, roofSize)

    const gradB = rbCtx.createLinearGradient(x, 0, x + ribStep, 0)
    gradB.addColorStop(0, '#202020')
    gradB.addColorStop(0.3, '#c8c8c8')
    gradB.addColorStop(0.6, '#ffffff')
    gradB.addColorStop(0.9, '#666666')
    gradB.addColorStop(1, '#202020')
    rbCtx.fillStyle = gradB
    rbCtx.fillRect(x, 0, ribStep, roofSize)
  }

  const ribbedRoofColor = new THREE.CanvasTexture(roofColorCanvas)
  ribbedRoofColor.colorSpace = THREE.SRGBColorSpace
  ribbedRoofColor.anisotropy = maxAnisotropy
  ribbedRoofColor.wrapS = THREE.RepeatWrapping
  ribbedRoofColor.wrapT = THREE.RepeatWrapping

  const ribbedRoofBump = new THREE.CanvasTexture(roofBumpCanvas)
  ribbedRoofBump.anisotropy = maxAnisotropy
  ribbedRoofBump.wrapS = THREE.RepeatWrapping
  ribbedRoofBump.wrapT = THREE.RepeatWrapping

  // soft multi-lobed volumetric smoke puff, lightly warm-tinted to sit nicely on a dark page
  const smokeSize = 256
  const smokeCanvas = document.createElement('canvas')
  smokeCanvas.width = smokeSize
  smokeCanvas.height = smokeSize
  const sCtx = smokeCanvas.getContext('2d')
  sCtx.clearRect(0, 0, smokeSize, smokeSize)

  const lobes = [
    { x: 128, y: 128, r: 96, a: 0.72 },
    { x: 96, y: 112, r: 72, a: 0.52 },
    { x: 158, y: 114, r: 68, a: 0.5 },
    { x: 114, y: 156, r: 70, a: 0.48 },
    { x: 150, y: 152, r: 66, a: 0.45 },
    { x: 128, y: 92, r: 62, a: 0.45 },
  ]

  for (const lobe of lobes) {
    const g = sCtx.createRadialGradient(lobe.x, lobe.y, lobe.r * 0.08, lobe.x, lobe.y, lobe.r)
    g.addColorStop(0, `rgba(255, 250, 244, ${lobe.a})`)
    g.addColorStop(0.45, `rgba(248, 240, 232, ${lobe.a * 0.65})`)
    g.addColorStop(0.8, `rgba(236, 226, 220, ${lobe.a * 0.22})`)
    g.addColorStop(1, 'rgba(236, 226, 220, 0)')
    sCtx.fillStyle = g
    sCtx.beginPath()
    sCtx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2)
    sCtx.fill()
  }

  const smokePuff = new THREE.CanvasTexture(smokeCanvas)
  smokePuff.colorSpace = THREE.SRGBColorSpace

  const shadowSize = 256
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowSize
  shadowCanvas.height = shadowSize
  const shCtx = shadowCanvas.getContext('2d')
  const shGrad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 124)
  shGrad.addColorStop(0, 'rgba(5, 2, 12, 0.6)')
  shGrad.addColorStop(0.55, 'rgba(5, 2, 12, 0.24)')
  shGrad.addColorStop(1, 'rgba(5, 2, 12, 0)')
  shCtx.fillStyle = shGrad
  shCtx.fillRect(0, 0, shadowSize, shadowSize)

  const contactShadow = new THREE.CanvasTexture(shadowCanvas)

  const bumpSize = 128
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = bumpSize
  bumpCanvas.height = bumpSize
  const bCtx = bumpCanvas.getContext('2d')
  const imgData = bCtx.createImageData(bumpSize, bumpSize)
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = 122 + ((i * 37) % 13)
    imgData.data[i] = v
    imgData.data[i + 1] = v
    imgData.data[i + 2] = v
    imgData.data[i + 3] = 255
  }
  bCtx.putImageData(imgData, 0, 0)

  const plasticBump = new THREE.CanvasTexture(bumpCanvas)
  plasticBump.wrapS = THREE.RepeatWrapping
  plasticBump.wrapT = THREE.RepeatWrapping

  return {
    ribbedRoofColor,
    ribbedRoofBump,
    smokePuff,
    contactShadow,
    plasticBump,
    dispose: () => {
      ribbedRoofColor.dispose()
      ribbedRoofBump.dispose()
      smokePuff.dispose()
      contactShadow.dispose()
      plasticBump.dispose()
    },
  }
}
