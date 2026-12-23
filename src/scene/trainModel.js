import * as THREE from 'three'

/**
 * Realistic heritage-modern express steam locomotive + coal tender + 3 articulated
 * observation passenger carriages running LEFT -> RIGHT (+X forward).
 * Each carriage is linked to one role in `experience` so the floating compartment
 * cards track smoothly right over its illuminated windows.
 */
export function createExpressTrain(textures, carriageCount = 3) {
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

  const RAIL_TOP_Y = 0.40

  // Physically calibrated materials — gunmetal iron, brushed copper, dark steel, warm cab glow
  const boilerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.brushedSteel,
      color: 0x3b3d49,
      roughness: 0.38,
      metalness: 0.72,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    }),
  )
  const smokeboxMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e1f26, roughness: 0.56, metalness: 0.65 }),
  )
  const underframeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1c1b22, roughness: 0.78, metalness: 0.42 }),
  )
  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.24, metalness: 0.9 }),
  )
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe8c488, roughness: 0.22, metalness: 0.92 }),
  )
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd2d6e0, roughness: 0.22, metalness: 0.92 }),
  )
  const cabBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x262835,
      roughness: 0.36,
      metalness: 0.58,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
    }),
  )
  const carriageBodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x282534,
      roughness: 0.34,
      metalness: 0.42,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    }),
  )
  const carriageAccentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd59782, roughness: 0.28, metalness: 0.82 }),
  )
  const roofMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.ribbedRoofColor,
      bumpMap: textures.ribbedRoofBump,
      bumpScale: 0.015,
      color: 0x3b3548,
      roughness: 0.42,
      metalness: 0.56,
      clearcoat: 0.2,
    }),
  )
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.windowGlowTex,
      color: 0xfff4df,
      emissive: 0xffba75,
      emissiveMap: textures.windowGlowTex,
      emissiveIntensity: 0.95,
      roughness: 0.14,
      metalness: 0.08,
    }),
  )
  const glassPaneMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x201a2e,
      roughness: 0.08,
      metalness: 0.22,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  )
  const headlampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff5d8,
      emissive: 0xffd185,
      emissiveIntensity: 2.2,
      roughness: 0.12,
    }),
  )
  const coalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x151418, roughness: 0.96, metalness: 0.08 }),
  )
  const bellowsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x191522, roughness: 0.88, metalness: 0.14 }),
  )

  /** Helper: builds a true arched coach roof oriented along X with flat underside at y = 0. */
  const createArchedRoofGeo = (length, width, archHeight) => {
    const hw = width * 0.5
    const s = new THREE.Shape()
    s.moveTo(-hw, 0)
    s.quadraticCurveTo(-hw, archHeight * 0.92, 0, archHeight)
    s.quadraticCurveTo(hw, archHeight * 0.92, hw, 0)
    s.closePath()
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: length,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 22,
    })
    // ExtrudeGeometry extrudes along +Z, profile in XY -> rotateY(PI/2) puts profile in YZ and length along +X
    geo.translate(0, 0, -length * 0.5)
    geo.rotateY(Math.PI / 2)
    return trackGeo(geo)
  }

  const root = new THREE.Group()
  const wheels = []
  const sideRods = []

  // Realistic flanged steel wheel with spokes
  const buildWheel = (radius, isDriver = false) => {
    const wg = new THREE.Group()

    const tireGeo = trackGeo(new THREE.CylinderGeometry(radius, radius, 0.12, 28))
    tireGeo.rotateX(Math.PI / 2)
    const tire = new THREE.Mesh(tireGeo, steelMat)
    tire.castShadow = true
    wg.add(tire)

    const innerGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, 0.126, 24))
    innerGeo.rotateX(Math.PI / 2)
    wg.add(new THREE.Mesh(innerGeo, underframeMat))

    const flangeGeo = trackGeo(new THREE.CylinderGeometry(radius + 0.05, radius + 0.05, 0.032, 28))
    flangeGeo.rotateX(Math.PI / 2)
    const flange = new THREE.Mesh(flangeGeo, steelMat)
    flange.position.z = -0.055
    wg.add(flange)

    if (isDriver) {
      const spokeGeo = trackGeo(new THREE.BoxGeometry(radius * 1.62, 0.045, 0.132))
      for (let s = 0; s < 4; s++) {
        const spoke = new THREE.Mesh(spokeGeo, smokeboxMat)
        spoke.rotation.z = (s * Math.PI) / 4
        wg.add(spoke)
      }
      // Subtle copper counterweight crescent
      const cwGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, 0.135, 16, 1, false, -0.5, 1.0))
      cwGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(cwGeo, copperMat))

      const hubGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, 0.15, 16))
      hubGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(hubGeo, brassMat))

      const crankPinGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 12))
      crankPinGeo.rotateX(Math.PI / 2)
      const pin = new THREE.Mesh(crankPinGeo, steelMat)
      pin.position.set(radius * 0.44, 0, 0.04)
      wg.add(pin)
    } else {
      const hubGeo = trackGeo(new THREE.CylinderGeometry(radius * 0.28, radius * 0.28, 0.145, 12))
      hubGeo.rotateX(Math.PI / 2)
      wg.add(new THREE.Mesh(hubGeo, brassMat))
    }

    return wg
  }

  // ══════════════════════════════════════════════════════════
  // 1. REALISTIC EXPRESS STEAM LOCOMOTIVE (faces +X = RIGHT)
  // ══════════════════════════════════════════════════════════
  const loco = new THREE.Group()
  root.add(loco)

  // Heavy steel main chassis & running boards
  const mainFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.34, 1.38)), underframeMat)
  mainFrame.position.set(0.2, RAIL_TOP_Y + 0.66, 0)
  mainFrame.castShadow = true
  mainFrame.receiveShadow = true
  loco.add(mainFrame)

  // Twin side running boards with copper pinstripe trim
  ;[-0.86, 0.86].forEach((z) => {
    const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.08, 0.28)), smokeboxMat)
    board.position.set(1.05, RAIL_TOP_Y + 1.04, z)
    board.castShadow = true
    loco.add(board)

    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.12, 0.032, 0.025)), copperMat)
    trim.position.set(1.05, RAIL_TOP_Y + 1.05, z + (z > 0 ? 0.145 : -0.145))
    loco.add(trim)
  })

  // Front buffer beam & angled steel cowcatcher/pilot (+X nose)
  const bufferBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.38, 1.92)), smokeboxMat)
  bufferBeam.position.set(3.66, RAIL_TOP_Y + 0.56, 0)
  bufferBeam.castShadow = true
  loco.add(bufferBeam)

  const cowShape = new THREE.Shape()
  cowShape.moveTo(3.68, RAIL_TOP_Y + 0.06)
  cowShape.lineTo(4.42, RAIL_TOP_Y + 0.06)
  cowShape.lineTo(3.68, RAIL_TOP_Y + 0.72)
  cowShape.closePath()
  const cowGeo = trackGeo(
    new THREE.ExtrudeGeometry(cowShape, { depth: 1.56, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }),
  )
  cowGeo.translate(0, 0, -0.78)
  const cow = new THREE.Mesh(cowGeo, underframeMat)
  cow.castShadow = true
  loco.add(cow)

  // Pilot slats
  for (let i = -3; i <= 3; i++) {
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.04, 0.045)), steelMat)
    bar.position.set(4.02, RAIL_TOP_Y + 0.36, i * 0.2)
    bar.rotation.z = -0.68
    loco.add(bar)
  }

  // Front steam cylinders (left & right)
  ;[-0.84, 0.84].forEach((z) => {
    const cylGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 1.12, 24))
    cylGeo.rotateZ(Math.PI / 2)
    const cyl = new THREE.Mesh(cylGeo, smokeboxMat)
    cyl.position.set(2.86, RAIL_TOP_Y + 0.58, z)
    cyl.castShadow = true
    loco.add(cyl)

    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.33, 0.33, 0.08, 24)).rotateZ(Math.PI / 2), brassMat)
    cap.position.set(3.42, RAIL_TOP_Y + 0.58, z)
    loco.add(cap)
  })

  // Long cylindrical iron boiler
  const boilerGeo = trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 3.65, 36))
  boilerGeo.rotateZ(Math.PI / 2)
  const boiler = new THREE.Mesh(boilerGeo, boilerMat)
  boiler.position.set(1.05, RAIL_TOP_Y + 1.62, 0)
  boiler.castShadow = true
  boiler.receiveShadow = true
  loco.add(boiler)

  // Smokebox nose (+X)
  const smokeboxGeo = trackGeo(new THREE.CylinderGeometry(0.71, 0.71, 1.05, 36))
  smokeboxGeo.rotateZ(Math.PI / 2)
  const smokebox = new THREE.Mesh(smokeboxGeo, smokeboxMat)
  smokebox.position.set(3.05, RAIL_TOP_Y + 1.62, 0)
  smokebox.castShadow = true
  loco.add(smokebox)

  // Beveled smokebox door with brass center dart wheel
  const doorGeo = trackGeo(new THREE.SphereGeometry(0.66, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42))
  doorGeo.rotateZ(-Math.PI / 2)
  const door = new THREE.Mesh(doorGeo, smokeboxMat)
  door.position.set(3.48, RAIL_TOP_Y + 1.62, 0)
  door.scale.set(0.32, 1, 1)
  loco.add(door)

  const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.02, 8, 18)).rotateY(Math.PI / 2), brassMat)
  handle.position.set(3.72, RAIL_TOP_Y + 1.62, 0)
  loco.add(handle)

  // Brushed copper boiler bands
  const bandGeo = trackGeo(new THREE.CylinderGeometry(0.725, 0.725, 0.055, 36))
  bandGeo.rotateZ(Math.PI / 2)
  ;[0.0, 0.9, 1.75, 2.52].forEach((bx) => {
    const band = new THREE.Mesh(bandGeo, copperMat)
    band.position.set(bx, RAIL_TOP_Y + 1.62, 0)
    loco.add(band)
  })

  // Brass steam domes & sand box
  const domePts = [
    new THREE.Vector2(0.0, 0.36),
    new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.26, 0.25),
    new THREE.Vector2(0.28, 0.12),
    new THREE.Vector2(0.31, 0.02),
    new THREE.Vector2(0.31, 0.0),
  ]
  const domeGeo = trackGeo(new THREE.LatheGeometry(domePts, 28))
  ;[0.55, 1.85].forEach((dx, idx) => {
    const dome = new THREE.Mesh(domeGeo, idx === 0 ? boilerMat : brassMat)
    dome.position.set(dx, RAIL_TOP_Y + 2.24, 0)
    dome.scale.setScalar(idx === 0 ? 1.0 : 0.86)
    dome.castShadow = true
    loco.add(dome)
  })

  // Tapered flared steel smokestack with copper lip
  const stackPts = [
    new THREE.Vector2(0.27, 0.0),
    new THREE.Vector2(0.22, 0.2),
    new THREE.Vector2(0.21, 0.56),
    new THREE.Vector2(0.29, 0.84),
    new THREE.Vector2(0.32, 0.92),
    new THREE.Vector2(0.24, 0.92),
    new THREE.Vector2(0.19, 0.54),
  ]
  const stackGeo = trackGeo(new THREE.LatheGeometry(stackPts, 32))
  const stack = new THREE.Mesh(stackGeo, smokeboxMat)
  stack.position.set(3.02, RAIL_TOP_Y + 2.24, 0)
  stack.castShadow = true
  loco.add(stack)

  const stackRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.036, 12, 32)).rotateX(Math.PI / 2), copperMat)
  stackRim.position.set(3.02, RAIL_TOP_Y + 3.16, 0)
  loco.add(stackRim)

  const chimneyMouthLocal = new THREE.Vector3(3.02, RAIL_TOP_Y + 3.22, 0)

  // Warm front headlamp + soft volumetric beam
  const lampHousing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.17, 0.26, 20)).rotateZ(Math.PI / 2), brassMat)
  lampHousing.position.set(3.54, RAIL_TOP_Y + 2.38, 0)
  loco.add(lampHousing)

  const lampLens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 20)).rotateZ(Math.PI / 2), headlampMat)
  lampLens.position.set(3.67, RAIL_TOP_Y + 2.38, 0)
  loco.add(lampLens)

  const beamMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.beamTex,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  const beamPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.2, 2.5)), beamMat)
  beamPlane.position.set(7.22, RAIL_TOP_Y + 1.88, 0)
  beamPlane.rotation.z = -0.14
  loco.add(beamPlane)

  // Side smoke deflectors (sleek German/European express look)
  ;[-0.88, 0.88].forEach((z) => {
    const defl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.96, 0.045)), smokeboxMat)
    defl.position.set(3.02, RAIL_TOP_Y + 1.82, z)
    defl.castShadow = true
    loco.add(defl)
  })

  // Detailed Locomotive Engineer Cab with warm glowing window
  const cabWallShape = new THREE.Shape()
  cabWallShape.moveTo(-2.75, 0)
  cabWallShape.lineTo(-0.7, 0)
  cabWallShape.lineTo(-0.7, 2.02)
  cabWallShape.lineTo(-2.75, 2.02)
  cabWallShape.closePath()
  const winHole = new THREE.Path()
  winHole.moveTo(-2.4, 1.04)
  winHole.lineTo(-1.05, 1.04)
  winHole.lineTo(-1.05, 1.72)
  winHole.lineTo(-2.4, 1.72)
  winHole.closePath()
  cabWallShape.holes.push(winHole)
  const cabWallGeo = trackGeo(new THREE.ExtrudeGeometry(cabWallShape, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }))
  ;[-0.88, 0.77].forEach((z) => {
    const cw = new THREE.Mesh(cabWallGeo, cabBodyMat)
    cw.position.set(0, RAIL_TOP_Y + 0.95, z)
    cw.castShadow = true
    loco.add(cw)
  })
  // Warm interior firebox glow inside cab
  const cabGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.72, 1.56)), windowGlowMat)
  cabGlow.position.set(-1.72, RAIL_TOP_Y + 2.34, 0)
  loco.add(cabGlow)
  // Front & back cab bulkheads
  const cabFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 1.98, 1.78)), cabBodyMat)
  cabFront.position.set(-0.76, RAIL_TOP_Y + 1.94, 0)
  loco.add(cabFront)
  const cabBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 1.05, 1.76)), cabBodyMat)
  cabBack.position.set(-2.68, RAIL_TOP_Y + 1.48, 0)
  loco.add(cabBack)

  // Properly seated arched overhanging cab roof (flat base at cab top)
  const cabRoofGeo = createArchedRoofGeo(2.54, 2.04, 0.34)
  const cabRoof = new THREE.Mesh(cabRoofGeo, roofMat)
  cabRoof.position.set(-1.78, RAIL_TOP_Y + 2.94, 0)
  cabRoof.castShadow = true
  loco.add(cabRoof)

  // Subtle handrail along boiler side
  ;[-0.78, 0.78].forEach((z) => {
    const hr = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 3.8, 8)).rotateZ(Math.PI / 2), brassMat)
    hr.position.set(1.38, RAIL_TOP_Y + 1.92, z)
    loco.add(hr)
  })

  // Wheels: 3 large spoked drivers + 2 pilot wheels + 1 trailing wheel
  const driverR = 0.56
  const driverXs = [-0.15, 1.05, 2.22]
  driverXs.forEach((wx) => {
    ;[1, -1].forEach((side) => {
      const w = buildWheel(driverR, true)
      w.position.set(wx, RAIL_TOP_Y + driverR, side * 0.58)
      if (side === -1) w.rotation.y = Math.PI
      loco.add(w)
      wheels.push({ mesh: w, radius: driverR })
    })
  })
  ;[3.12, 3.74].forEach((wx) => {
    ;[1, -1].forEach((side) => {
      const w = buildWheel(0.32, false)
      w.position.set(wx, RAIL_TOP_Y + 0.32, side * 0.58)
      if (side === -1) w.rotation.y = Math.PI
      loco.add(w)
      wheels.push({ mesh: w, radius: 0.32 })
    })
  })
  ;[-1.72].forEach((wx) => {
    ;[1, -1].forEach((side) => {
      const w = buildWheel(0.38, false)
      w.position.set(wx, RAIL_TOP_Y + 0.38, side * 0.58)
      if (side === -1) w.rotation.y = Math.PI
      loco.add(w)
      wheels.push({ mesh: w, radius: 0.38 })
    })
  })

  // Machined steel coupling rods & main piston rod
  const rodGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.085, 0.05))
  ;[1, -1].forEach((side) => {
    const rod = new THREE.Mesh(rodGeo, steelMat)
    rod.position.set(1.04, RAIL_TOP_Y + driverR, side * 0.74)
    loco.add(rod)
    sideRods.push({ mesh: rod, side, baseX: 1.04, baseY: RAIL_TOP_Y + driverR })
  })

  // ══════════════════════════════════════════════════════════
  // 2. COAL & WATER TENDER (immediately behind cab)
  // ══════════════════════════════════════════════════════════
  const tender = new THREE.Group()
  tender.position.set(-5.25, 0, 0)
  root.add(tender)

  const tFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.1, 0.24, 1.54)), underframeMat)
  tFrame.position.set(0, RAIL_TOP_Y + 0.52, 0)
  tFrame.castShadow = true
  tender.add(tFrame)
  const tBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.96, 1.48, 1.72)), cabBodyMat)
  tBody.position.set(0, RAIL_TOP_Y + 1.38, 0)
  tBody.castShadow = true
  tBody.receiveShadow = true
  tender.add(tBody)

  // Copper trim stripe along tender
  ;[-0.87, 0.87].forEach((z) => {
    const s = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.98, 0.045, 0.025)), copperMat)
    s.position.set(0, RAIL_TOP_Y + 1.15, z)
    tender.add(s)
  })
  // Sculpted coal mound
  const coalGeo = trackGeo(new THREE.SphereGeometry(0.95, 16, 10))
  coalGeo.scale(1.65, 0.42, 0.76)
  const coal = new THREE.Mesh(coalGeo, coalMat)
  coal.position.set(0.15, RAIL_TOP_Y + 2.1, 0)
  tender.add(coal)

  // Coupler to locomotive
  const couplerGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.14, 0.24))
  const c0 = new THREE.Mesh(couplerGeo, underframeMat)
  c0.position.set(2.26, RAIL_TOP_Y + 0.55, 0)
  tender.add(c0)

  ;[-1.25, -0.45, 0.45, 1.25].forEach((wx) => {
    ;[1, -1].forEach((side) => {
      const w = buildWheel(0.3, false)
      w.position.set(wx, RAIL_TOP_Y + 0.3, side * 0.58)
      if (side === -1) w.rotation.y = Math.PI
      tender.add(w)
      wheels.push({ mesh: w, radius: 0.3 })
    })
  })

  // ══════════════════════════════════════════════════════════
  // 3. SLEEK REALISTIC OBSERVATION PASSENGER CARRIAGES
  //    Each represents one "Where I've shipped" role
  // ══════════════════════════════════════════════════════════
  const CAR_LEN = 6.7
  const CAR_GAP = 0.56
  const START_X = -11.0 // right behind the tender

  const carriages = []
  const carriageRoofGeo = createArchedRoofGeo(CAR_LEN + 0.12, 1.98, 0.42)

  const buildCarriage = (index) => {
    const cg = new THREE.Group()
    const centerX = START_X - index * (CAR_LEN + CAR_GAP)
    cg.position.set(centerX, 0, 0)

    // Underframe chassis & equipment boxes
    const uFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN, 0.2, 1.54)), underframeMat)
    uFrame.position.set(0, RAIL_TOP_Y + 0.54, 0)
    uFrame.castShadow = true
    cg.add(uFrame)

    const batt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.26, 1.12)), smokeboxMat)
    batt.position.set(0, RAIL_TOP_Y + 0.37, 0)
    cg.add(batt)

    // Accordion gangway bellows connecting ahead
    const bel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_GAP + 0.14, 1.92, 1.28)), bellowsMat)
    bel.position.set(CAR_LEN / 2 + CAR_GAP / 2, RAIL_TOP_Y + 1.58, 0)
    cg.add(bel)

    // Lower painted skirt hull
    const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN, 0.72, 1.84)), carriageBodyMat)
    lower.position.set(0, RAIL_TOP_Y + 0.98, 0)
    lower.castShadow = true
    lower.receiveShadow = true
    cg.add(lower)

    // Upper fascia band right above panoramic windows
    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN, 0.26, 1.84)), carriageBodyMat)
    upper.position.set(0, RAIL_TOP_Y + 2.48, 0)
    upper.castShadow = true
    cg.add(upper)

    // Rounded cornice drip rail under roof
    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN + 0.12, 0.06, 1.96)), copperMat)
    cornice.position.set(0, RAIL_TOP_Y + 2.61, 0)
    cg.add(cornice)

    // End vestibule bulkheads with small entry doors
    ;[-CAR_LEN / 2 + 0.26, CAR_LEN / 2 - 0.26].forEach((ex) => {
      const end = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 1.1, 1.84)), carriageBodyMat)
      end.position.set(ex, RAIL_TOP_Y + 1.86, 0)
      end.castShadow = true
      cg.add(end)
      ;[-0.93, 0.93].forEach((z) => {
        const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.88, 0.02)), brassMat)
        doorFrame.position.set(ex, RAIL_TOP_Y + 1.48, z)
        cg.add(doorFrame)
      })
    })

    // Sleek rose-gold & champagne livery pinstripes
    ;[-0.93, 0.93].forEach((z) => {
      const s1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN + 0.02, 0.045, 0.02)), carriageAccentMat)
      s1.position.set(0, RAIL_TOP_Y + 1.24, z)
      cg.add(s1)
      const s2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN + 0.02, 0.028, 0.02)), brassMat)
      s2.position.set(0, RAIL_TOP_Y + 0.72, z)
      cg.add(s2)
      const s3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN + 0.02, 0.03, 0.02)), brassMat)
      s3.position.set(0, RAIL_TOP_Y + 2.38, z)
      cg.add(s3)
    })

    // Full-height illuminated panoramic compartment windows (now 100% unobstructed!)
    const glowCore = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(CAR_LEN - 1.06, 1.02, 1.7)), windowGlowMat)
    glowCore.position.set(0, RAIL_TOP_Y + 1.85, 0)
    cg.add(glowCore)

    // Sleek window mullions framing 4 wide bays with fine brass sills
    const mullionGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.08, 1.86))
    ;[-1.4, 0, 1.4].forEach((mx) => {
      const m = new THREE.Mesh(mullionGeo, carriageBodyMat)
      m.position.set(mx, RAIL_TOP_Y + 1.85, 0)
      cg.add(m)
      ;[-0.93, 0.93].forEach((z) => {
        const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 1.04, 0.02)), brassMat)
        trim.position.set(mx, RAIL_TOP_Y + 1.85, z)
        cg.add(trim)
      })
    })

    // Window outer glass sheen
    ;[-0.9, 0.9].forEach((z) => {
      const pane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(CAR_LEN - 1.0, 0.98)), glassPaneMat)
      pane.position.set(0, RAIL_TOP_Y + 1.85, z)
      if (z < 0) pane.rotation.y = Math.PI
      cg.add(pane)
    })

    // Properly oriented arched coach roof seated cleanly flush on top!
    const roof = new THREE.Mesh(carriageRoofGeo, roofMat)
    roof.position.set(0, RAIL_TOP_Y + 2.63, 0)
    roof.castShadow = true
    cg.add(roof)

    // Low-profile flush roof HVAC / clerestory vents
    ;[-1.65, 1.65].forEach((vx) => {
      const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.14, 0.78)), smokeboxMat)
      vent.position.set(vx, RAIL_TOP_Y + 3.04, 0)
      cg.add(vent)
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.14, 0.03, 0.82)), steelMat)
      cap.position.set(vx, RAIL_TOP_Y + 3.12, 0)
      cg.add(cap)
    })

    // Dual 2-axle bogies with spring coils
    ;[-2.1, 2.1].forEach((bx) => {
      const bogie = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 0.2, 1.44)), underframeMat)
      bogie.position.set(bx, RAIL_TOP_Y + 0.34, 0)
      cg.add(bogie)
      ;[-0.72, 0.72].forEach((z) => {
        const spring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 8)), steelMat)
        spring.position.set(bx, RAIL_TOP_Y + 0.42, z)
        cg.add(spring)
      })
      ;[-0.44, 0.44].forEach((dx) => {
        ;[1, -1].forEach((side) => {
          const w = buildWheel(0.29, false)
          w.position.set(bx + dx, RAIL_TOP_Y + 0.29, side * 0.58)
          if (side === -1) w.rotation.y = Math.PI
          cg.add(w)
          wheels.push({ mesh: w, radius: 0.29 })
        })
      })
    })

    // Compact anchor centered on lower side hull for subtle brass carriage index tag
    cg.userData.anchorLocal = new THREE.Vector3(0, RAIL_TOP_Y + 0.96, 0.96)
    cg.userData.centerOffsetX = centerX

    root.add(cg)
    carriages.push(cg)
  }

  for (let i = 0; i < carriageCount; i++) {
    buildCarriage(i)
  }

  const applyTheme = (isDark) => {
    if (isDark) {
      boilerMat.color.setHex(0x3a3748)
      carriageBodyMat.color.setHex(0x281e3b)
      roofMat.color.setHex(0x38324a)
      windowGlowMat.emissiveIntensity = 1.05
      beamMat.opacity = 0.52
    } else {
      boilerMat.color.setHex(0x46404c)
      carriageBodyMat.color.setHex(0x4e3044)
      roofMat.color.setHex(0x4a4252)
      windowGlowMat.emissiveIntensity = 0.55
      beamMat.opacity = 0.12
    }
  }

  const updateMotion = (trainX, elapsed, isMoving) => {
    root.position.x = trainX
    root.position.y = isMoving ? Math.sin(elapsed * 12) * 0.008 : 0

    // Rotate wheels accurately against distance traveled along X
    for (let i = 0; i < wheels.length; i++) {
      const { mesh, radius } = wheels[i]
      mesh.rotation.z = -trainX / radius
    }

    // Reciprocate side coupling rods
    const crankAngle = -trainX / driverR
    const crankR = driverR * 0.44
    for (let i = 0; i < sideRods.length; i++) {
      const rod = sideRods[i]
      const sign = rod.side === 1 ? 1 : -1
      rod.mesh.position.x = rod.baseX + Math.cos(crankAngle) * crankR * sign
      rod.mesh.position.y = rod.baseY + Math.sin(crankAngle) * crankR
    }
  }

  return {
    root,
    loco,
    carriages,
    chimneyMouthLocal,
    applyTheme,
    updateMotion,
    dispose: () => {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
