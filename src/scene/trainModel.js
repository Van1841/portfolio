import * as THREE from 'three'

// Ported from the "Timberline Express" reference project — same geometry/build technique,
// recolored to the portfolio's own bright accent palette (peach / mint / lilac / rose / gold).
const PALETTE = {
  chassis: 0x9a72ff, // lilac
  boiler: 0xffb88c, // peach
  cab: 0x2fe6b0, // mint
  roof: 0x2a2140,
  chimney: 0x2a2140,
  brass: 0xffd27a,
  wagons: [0x2fe6b0, 0xffb88c, 0xff5a94, 0x9a72ff, 0x7ec8ff, 0xffd27a],
  band: 0xff5a94,
}

const _carPos = new THREE.Vector3()
const _carFwd = new THREE.Vector3()

function evalCurvePoint(locoPos, locoFwd, locoNorm, kappa, ds, outPos, outFwd) {
  const ang = ds * kappa
  let along
  let inward
  if (Math.abs(kappa) > 1e-4) {
    along = Math.sin(ang) / kappa
    inward = (1 - Math.cos(ang)) / kappa
  } else {
    along = ds
    inward = 0.5 * ds * ds * kappa
  }

  outPos.copy(locoPos).addScaledVector(locoFwd, along).addScaledVector(locoNorm, inward)

  const cosA = Math.cos(ang)
  const sinA = Math.sin(ang)
  outFwd.set(locoFwd.x * cosA + locoNorm.x * sinA, 0, locoFwd.z * cosA + locoNorm.z * sinA).normalize()
}

export function createToyTrain() {
  const geometries = []
  const materials = []

  const trackGeo = (g) => {
    geometries.push(g)
    return g
  }
  const trackMat = (m) => {
    materials.push(m)
    return m
  }

  const palette = PALETTE

  const chassisMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: palette.chassis, roughness: 0.36, metalness: 0.06, clearcoat: 0.42, clearcoatRoughness: 0.25 }),
  )
  const boilerMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: palette.boiler, roughness: 0.3, metalness: 0.14, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
  )
  const cabMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: palette.cab, roughness: 0.34, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0.25 }),
  )
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: palette.roof, roughness: 0.62, metalness: 0.15 }))
  const chimneyMat = trackMat(new THREE.MeshPhysicalMaterial({ color: palette.chimney, roughness: 0.35, metalness: 0.12, clearcoat: 0.35 }))
  const chimneyInnerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.92, metalness: 0.05 }))
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: palette.brass, roughness: 0.22, metalness: 0.88 }))
  const bandMat = trackMat(new THREE.MeshStandardMaterial({ color: palette.band, roughness: 0.3, metalness: 0.45 }))
  const darkTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1626, roughness: 0.55, metalness: 0.25 }))
  const steelRodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd0d4dc, roughness: 0.25, metalness: 0.85 }))
  const headlampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffcf60, emissiveIntensity: 0.9, roughness: 0.15 }))

  const wagonMats = palette.wagons.map((hex) =>
    trackMat(new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.38, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.28 })),
  )

  const root = new THREE.Group()
  const locomotive = new THREE.Group()
  root.add(locomotive)

  const wheels = []
  const sideRods = []

  const RAIL_TOP_Y = 0.24

  const buildWheel = (radius, isDriver) => {
    const wg = new THREE.Group()

    const tireGeo = trackGeo(new THREE.CylinderGeometry(radius, radius, 0.11, 28))
    tireGeo.rotateX(Math.PI / 2)
    const tire = new THREE.Mesh(tireGeo, darkTrimMat)
    tire.castShadow = true
    tire.receiveShadow = true
    wg.add(tire)

    const flangeGeo = trackGeo(new THREE.CylinderGeometry(radius + 0.045, radius + 0.045, 0.03, 28))
    flangeGeo.rotateX(Math.PI / 2)
    const flange = new THREE.Mesh(flangeGeo, darkTrimMat)
    flange.position.z = -0.05
    wg.add(flange)

    if (isDriver) {
      const rimGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.125, 24))
      rimGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(rimGeo, chassisMat))

      const centerCapGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, 0.145, 16))
      centerCapGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(centerCapGeo, brassMat))

      const pinGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12))
      pinGeo.rotateX(Math.PI / 2)
      const pin = new THREE.Mesh(pinGeo, steelRodMat)
      pin.position.set(radius * 0.48, 0, 0.04)
      wg.add(pin)
    } else {
      const capGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, 0.13, 16))
      capGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(capGeo, steelRodMat))
    }

    return wg
  }

  // --- 1. locomotive chassis & running boards ---
  const chassisShape = new THREE.Shape()
  chassisShape.moveTo(-2.35, 0)
  chassisShape.lineTo(1.68, 0)
  chassisShape.lineTo(1.68, 0.26)
  chassisShape.lineTo(-2.35, 0.26)
  chassisShape.closePath()

  const chassisGeo = trackGeo(new THREE.ExtrudeGeometry(chassisShape, { depth: 1.32, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }))
  chassisGeo.translate(0, 0, -0.66)
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat)
  chassisMesh.position.y = 0.56
  chassisMesh.castShadow = true
  chassisMesh.receiveShadow = true
  locomotive.add(chassisMesh)

  const boardGeo = trackGeo(new THREE.BoxGeometry(2.3, 0.08, 1.54))
  const boardMesh = new THREE.Mesh(boardGeo, darkTrimMat)
  boardMesh.position.set(-1.08, 0.85, 0)
  boardMesh.castShadow = true
  boardMesh.receiveShadow = true
  locomotive.add(boardMesh)

  const cowShape = new THREE.Shape()
  cowShape.moveTo(-2.32, 0.28)
  cowShape.lineTo(-2.96, 0.28)
  cowShape.lineTo(-2.32, 0.78)
  cowShape.closePath()

  const cowGeo = trackGeo(new THREE.ExtrudeGeometry(cowShape, { depth: 1.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }))
  cowGeo.translate(0, 0, -0.62)
  const cowMesh = new THREE.Mesh(cowGeo, chassisMat)
  cowMesh.castShadow = true
  locomotive.add(cowMesh)

  // --- 2. cylindrical boiler, smokebox & brass domes ---
  const boilerGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 2.28, 36))
  boilerGeo.rotateZ(Math.PI / 2)
  const boilerMesh = new THREE.Mesh(boilerGeo, boilerMat)
  boilerMesh.position.set(-1.05, 1.35, 0)
  boilerMesh.castShadow = true
  boilerMesh.receiveShadow = true
  locomotive.add(boilerMesh)

  const smokeboxGeo = trackGeo(new THREE.CylinderGeometry(0.585, 0.585, 0.44, 36))
  smokeboxGeo.rotateZ(Math.PI / 2)
  const smokeboxMesh = new THREE.Mesh(smokeboxGeo, darkTrimMat)
  smokeboxMesh.position.set(-2.02, 1.35, 0)
  smokeboxMesh.castShadow = true
  locomotive.add(smokeboxMesh)

  const frontDoorGeo = trackGeo(new THREE.SphereGeometry(0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42))
  frontDoorGeo.rotateZ(Math.PI / 2)
  const frontDoor = new THREE.Mesh(frontDoorGeo, darkTrimMat)
  frontDoor.position.set(-2.22, 1.35, 0)
  frontDoor.scale.set(0.26, 1, 1)
  locomotive.add(frontDoor)

  const bandGeo = trackGeo(new THREE.CylinderGeometry(0.578, 0.578, 0.055, 36))
  bandGeo.rotateZ(Math.PI / 2)
  ;[-1.68, -1.08, -0.48].forEach((bx) => {
    const band = new THREE.Mesh(bandGeo, bandMat)
    band.position.set(bx, 1.35, 0)
    locomotive.add(band)
  })

  const domePoints = [
    new THREE.Vector2(0.0, 0.3),
    new THREE.Vector2(0.11, 0.29),
    new THREE.Vector2(0.19, 0.23),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.22, 0.04),
    new THREE.Vector2(0.26, 0.02),
    new THREE.Vector2(0.26, 0.0),
  ]
  const domeGeo = trackGeo(new THREE.LatheGeometry(domePoints, 28))
  ;[-1.4, -0.58].forEach((dx, idx) => {
    const dome = new THREE.Mesh(domeGeo, brassMat)
    const scale = idx === 0 ? 1.0 : 0.9
    dome.scale.set(scale, scale, scale)
    dome.position.set(dx, 1.85, 0)
    dome.castShadow = true
    locomotive.add(dome)
  })

  // --- 3. flared hollow-bore smokestack / chimney ---
  const chimneyPoints = [
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.19, 0.16),
    new THREE.Vector2(0.18, 0.42),
    new THREE.Vector2(0.29, 0.62),
    new THREE.Vector2(0.32, 0.72),
    new THREE.Vector2(0.25, 0.72),
    new THREE.Vector2(0.21, 0.58),
    new THREE.Vector2(0.17, 0.32),
  ]
  const chimneyGeo = trackGeo(new THREE.LatheGeometry(chimneyPoints, 32))
  const chimneyMesh = new THREE.Mesh(chimneyGeo, chimneyMat)
  chimneyMesh.position.set(-2.02, 1.84, 0)
  chimneyMesh.castShadow = true
  locomotive.add(chimneyMesh)

  const boreGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.18, 0.28, 24))
  const boreMesh = new THREE.Mesh(boreGeo, chimneyInnerMat)
  boreMesh.position.set(-2.02, 2.38, 0)
  locomotive.add(boreMesh)

  const rimRingGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.048, 12, 32))
  rimRingGeo.rotateX(Math.PI / 2)
  const rimRing = new THREE.Mesh(rimRingGeo, darkTrimMat)
  rimRing.position.set(-2.02, 2.55, 0)
  locomotive.add(rimRing)

  const chimneyMouthLocal = new THREE.Vector3(-2.02, 2.6, 0)

  const lampBodyGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 16))
  lampBodyGeo.rotateZ(Math.PI / 2)
  const lampBody = new THREE.Mesh(lampBodyGeo, brassMat)
  lampBody.position.set(-2.34, 1.66, 0)
  locomotive.add(lampBody)

  const lampLensGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 16))
  lampLensGeo.rotateZ(Math.PI / 2)
  const lampLens = new THREE.Mesh(lampLensGeo, headlampMat)
  lampLens.position.set(-2.43, 1.66, 0)
  locomotive.add(lampLens)

  // --- 4. cab & ribbed overhang roof ---
  const cabWallShape = new THREE.Shape()
  cabWallShape.moveTo(0.04, 0)
  cabWallShape.lineTo(1.56, 0)
  cabWallShape.lineTo(1.56, 1.72)
  cabWallShape.lineTo(0.04, 1.72)
  cabWallShape.closePath()

  const winHole = new THREE.Path()
  winHole.moveTo(0.32, 0.88)
  winHole.lineTo(1.24, 0.88)
  winHole.lineTo(1.24, 1.48)
  winHole.lineTo(0.32, 1.48)
  winHole.closePath()
  cabWallShape.holes.push(winHole)

  const cabWallGeo = trackGeo(new THREE.ExtrudeGeometry(cabWallShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }))

  const leftCabWall = new THREE.Mesh(cabWallGeo, cabMat)
  leftCabWall.position.set(0, 0.82, 0.62)
  leftCabWall.castShadow = true
  leftCabWall.receiveShadow = true
  locomotive.add(leftCabWall)

  const rightCabWall = new THREE.Mesh(cabWallGeo, cabMat)
  rightCabWall.position.set(0, 0.82, -0.74)
  rightCabWall.castShadow = true
  rightCabWall.receiveShadow = true
  locomotive.add(rightCabWall)

  const frontBulkGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.7, 1.36))
  const frontBulk = new THREE.Mesh(frontBulkGeo, cabMat)
  frontBulk.position.set(0.11, 1.67, 0)
  frontBulk.castShadow = true
  locomotive.add(frontBulk)

  const backBulkGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.86, 1.36))
  const backBulk = new THREE.Mesh(backBulkGeo, cabMat)
  backBulk.position.set(1.5, 1.25, 0)
  locomotive.add(backBulk)

  const roofGeo = trackGeo(new THREE.BoxGeometry(1.74, 0.14, 1.66))
  const roofMesh = new THREE.Mesh(roofGeo, roofMat)
  roofMesh.position.set(0.8, 2.6, 0)
  roofMesh.castShadow = true
  roofMesh.receiveShadow = true
  locomotive.add(roofMesh)

  const ribGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.03, 1.64))
  for (let i = -5; i <= 5; i++) {
    const rib = new THREE.Mesh(ribGeo, roofMat)
    rib.position.set(0.8 + i * 0.145, 2.675, 0)
    locomotive.add(rib)
  }

  // --- 5. locomotive wheels & side rods ---
  const driverRadius = 0.41
  const driverXs = [-0.42, 0.64]
  driverXs.forEach((wx) => {
    ;[1, -1].forEach((side) => {
      const wheel = buildWheel(driverRadius, true)
      wheel.position.set(wx, RAIL_TOP_Y + driverRadius, side * 0.6)
      if (side === -1) wheel.rotation.y = Math.PI
      locomotive.add(wheel)
      wheels.push({ mesh: wheel, radius: driverRadius })
    })
  })

  const pilotRadius = 0.27
  ;[1, -1].forEach((side) => {
    const wheel = buildWheel(pilotRadius, false)
    wheel.position.set(-1.68, RAIL_TOP_Y + pilotRadius, side * 0.59)
    if (side === -1) wheel.rotation.y = Math.PI
    locomotive.add(wheel)
    wheels.push({ mesh: wheel, radius: pilotRadius })
  })

  const rodGeo = trackGeo(new THREE.BoxGeometry(1.24, 0.075, 0.045))
  ;[1, -1].forEach((side) => {
    const rod = new THREE.Mesh(rodGeo, steelRodMat)
    const baseX = 0.11
    const baseY = RAIL_TOP_Y + driverRadius
    rod.position.set(baseX, baseY, side * 0.72)
    locomotive.add(rod)
    sideRods.push({ mesh: rod, side, baseX, baseY })
  })

  // --- 6. six colorful cargo wagons around the circle ---
  const wagons = []
  const couplerGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.08, 0.16))

  const buildWagon = (matIndex) => {
    const wg = new THREE.Group()
    const bodyMat = wagonMats[matIndex]

    const baseGeo = trackGeo(new THREE.BoxGeometry(2.38, 0.14, 1.24))
    const base = new THREE.Mesh(baseGeo, darkTrimMat)
    base.position.y = 0.64
    base.castShadow = true
    wg.add(base)

    const coupler = new THREE.Mesh(couplerGeo, darkTrimMat)
    coupler.position.set(-1.42, 0.64, 0)
    wg.add(coupler)

    const floorGeo = trackGeo(new THREE.BoxGeometry(2.4, 0.1, 1.38))
    const floor = new THREE.Mesh(floorGeo, bodyMat)
    floor.position.y = 0.76
    floor.castShadow = true
    floor.receiveShadow = true
    wg.add(floor)

    const endWallGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.78, 1.4))
    ;[-1.15, 1.15].forEach((ex) => {
      const ew = new THREE.Mesh(endWallGeo, bodyMat)
      ew.position.set(ex, 1.15, 0)
      ew.castShadow = true
      ew.receiveShadow = true
      wg.add(ew)
    })

    const sideWallGeo = trackGeo(new THREE.BoxGeometry(2.4, 0.78, 0.11))
    ;[-0.645, 0.645].forEach((sz) => {
      const sw = new THREE.Mesh(sideWallGeo, bodyMat)
      sw.position.set(0, 1.15, sz)
      sw.castShadow = true
      sw.receiveShadow = true
      wg.add(sw)
    })

    const rimSideGeo = trackGeo(new THREE.BoxGeometry(2.44, 0.055, 0.15))
    ;[-0.645, 0.645].forEach((sz) => {
      const r = new THREE.Mesh(rimSideGeo, bodyMat)
      r.position.set(0, 1.54, sz)
      wg.add(r)
    })
    const rimEndGeo = trackGeo(new THREE.BoxGeometry(0.15, 0.055, 1.44))
    ;[-1.15, 1.15].forEach((ex) => {
      const r = new THREE.Mesh(rimEndGeo, bodyMat)
      r.position.set(ex, 1.54, 0)
      wg.add(r)
    })

    const wRadius = 0.28
    ;[-0.76, 0.76].forEach((wx) => {
      ;[1, -1].forEach((side) => {
        const w = buildWheel(wRadius, false)
        w.position.set(wx, RAIL_TOP_Y + wRadius, side * 0.59)
        if (side === -1) w.rotation.y = Math.PI
        wg.add(w)
        wheels.push({ mesh: w, radius: wRadius })
      })
    })

    return wg
  }

  const wagonArcOffsets = [-3.12, -5.98, -8.84, -11.7, -14.56, -17.42]
  for (let i = 0; i < 6; i++) {
    const w = buildWagon(i)
    root.add(w)
    wagons.push(w)
  }

  const updateAlongCurve = (locoPos, locoForward, locoNormal, kappa, distanceTraveled, elapsed, isMoving) => {
    locomotive.position.set(locoPos.x, isMoving ? Math.sin(elapsed * 13.5) * 0.012 : 0, locoPos.z)
    locomotive.rotation.set(0, Math.atan2(locoForward.z, -locoForward.x), isMoving ? Math.cos(elapsed * 6.75) * 0.004 : 0)

    for (let i = 0; i < wagons.length; i++) {
      evalCurvePoint(locoPos, locoForward, locoNormal, kappa, wagonArcOffsets[i], _carPos, _carFwd)
      const wg = wagons[i]
      wg.position.set(_carPos.x, isMoving ? Math.sin(elapsed * 13.5 - (i + 1) * 0.9) * 0.009 : 0, _carPos.z)
      wg.rotation.set(0, Math.atan2(_carFwd.z, -_carFwd.x), 0)
    }

    for (let i = 0; i < wheels.length; i++) {
      const { mesh, radius } = wheels[i]
      mesh.rotation.z = distanceTraveled / radius
    }

    const crankAngle = distanceTraveled / driverRadius
    const crankRadius = driverRadius * 0.48
    for (let i = 0; i < sideRods.length; i++) {
      const rod = sideRods[i]
      const dx = Math.cos(crankAngle) * crankRadius * (rod.side === 1 ? 1 : -1)
      const dy = Math.sin(crankAngle) * crankRadius
      rod.mesh.position.x = rod.baseX + dx
      rod.mesh.position.y = rod.baseY + dy
    }
  }

  return {
    root,
    locomotive,
    wagons,
    wheels,
    sideRods,
    chimneyMouthLocal,
    updateAlongCurve,
    dispose: () => {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
