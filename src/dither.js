// Arte procedural em pontilhado orbital animado (stipple / point-cloud) para os painéis de observação
// e dithering ordenado (Bayer) para o retrato monocromático.

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

const BAYER8 = (() => {
  const m = []
  for (let y = 0; y < 8; y++) {
    m[y] = []
    for (let x = 0; x < 8; x++) {
      const b = BAYER4[y % 4][x % 4] * 4
      const q = [0, 2, 3, 1][((y >> 2) << 1) | (x >> 2)]
      m[y][x] = b + q
    }
  }
  return m
})()

const hexToRgb = (hex) => {
  const h = hex.trim().replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name)

// PRNG determinístico (Mulberry32) para evitar flicker ao redimensionar.
const createRng = (seed) => {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const gauss = (rng) => {
  const u = Math.max(1e-6, rng())
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

// Monta o painel orbital com base pré-renderizada + centenas de granulados vivos
// fluindo pelas trajetórias orbitais e girando sobre a esfera 3D.
export function mountOrbitStipple(canvas, { variant = 'hero' } = {}) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const isHero = variant === 'hero'

  const baseCanvas = document.createElement('canvas')
  const bctx = baseCanvas.getContext('2d')

  let w = 0
  let h = 0
  let dpr = 1
  let visible = true
  let rafId = 0
  let t = 0

  let ribbonSpecs = []
  let frontRibbonSpecs = []
  let sphereSpec = null
  let movingBack = []
  let movingFront = []
  let movingSphere = []
  let freeGrains = []

  const buildScene = () => {
    const rng = createRng(isHero ? 42197 : 88431)
    bctx.save()
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    bctx.fillStyle = '#070707'
    bctx.fillRect(0, 0, w, h)

    // 1. Poeira estelar estática de fundo
    const bgDots = isHero ? 2000 : 1400
    for (let i = 0; i < bgDots; i++) {
      const x = rng() * w
      const y = rng() * h
      const nx = x / w
      const ny = y / h
      const keepProb = isHero ? 0.1 + 0.9 * Math.pow(nx, 1.35) : 0.22 + 0.78 * (0.4 + 0.6 * (1 - ny * 0.4))
      if (rng() > keepProb) continue
      const a = 0.12 + rng() * 0.42
      const sz = rng() < 0.8 ? 1 : 1.5
      bctx.fillStyle = `rgba(244, 243, 238, ${a.toFixed(2)})`
      bctx.fillRect(x, y, sz, sz)
    }

    const drawStaticRibbon = (opts) => {
      const { cx, cy, rx, ry, rot, t0, t1, spread, count, brightness = 0.85, bands = 14 } = opts
      const cosR = Math.cos(rot)
      const sinR = Math.sin(rot)
      for (let i = 0; i < count; i++) {
        const u = rng()
        const ang = t0 + (t1 - t0) * u
        const bandIdx = Math.floor(rng() * bands)
        const bandOffset = (bandIdx / (bands - 1) - 0.5) * spread
        const rOff = bandOffset + gauss(rng) * (spread * 0.26)
        const taper = 0.55 + 0.75 * Math.sin(u * Math.PI)
        const lx = Math.cos(ang) * (rx + rOff * taper)
        const ly = Math.sin(ang) * (ry + rOff * taper * 0.62)
        const x = cx + lx * cosR - ly * sinR
        const y = cy + lx * sinR + ly * cosR
        if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue
        const centerFactor = Math.exp(-(rOff * rOff) / (2 * (spread * 0.38) ** 2))
        const alpha = Math.min(0.92, (0.14 + 0.72 * centerFactor * (0.4 + 0.6 * rng())) * brightness)
        const sz = centerFactor > 0.65 && rng() > 0.62 ? 1.5 : 1
        bctx.fillStyle = `rgba(245, 244, 239, ${alpha.toFixed(2)})`
        bctx.fillRect(x, y, sz, sz)
      }
    }

    ribbonSpecs = isHero
      ? [
          {
            cx: w * 0.78,
            cy: h * 0.22,
            rx: w * 0.44,
            ry: h * 0.54,
            rot: -0.48,
            t0: 0.4,
            t1: 4.1,
            spread: Math.min(w, h) * 0.34,
            count: 5200,
            brightness: 0.88,
            bands: 18,
            dir: 1,
          },
          {
            cx: w * 0.68,
            cy: h * 0.62,
            rx: w * 0.48,
            ry: h * 0.36,
            rot: -0.92,
            t0: -1.6,
            t1: 0.9,
            spread: Math.min(w, h) * 0.24,
            count: 3200,
            brightness: 0.82,
            bands: 14,
            dir: -1,
          },
        ]
      : [
          {
            cx: w * 0.24,
            cy: h * 0.38,
            rx: w * 0.66,
            ry: h * 0.52,
            rot: -0.58,
            t0: -1.1,
            t1: 1.5,
            spread: Math.min(w, h) * 0.36,
            count: 4800,
            brightness: 0.9,
            bands: 20,
            dir: 1,
          },
          {
            cx: w * 0.76,
            cy: h * 0.16,
            rx: w * 0.56,
            ry: h * 0.46,
            rot: 0.42,
            t0: 1.5,
            t1: 4.1,
            spread: Math.min(w, h) * 0.26,
            count: 2600,
            brightness: 0.76,
            bands: 12,
            dir: -1,
          },
        ]

    ribbonSpecs.forEach(drawStaticRibbon)

    // 3. Esfera principal em pontilhado 3D (silhueta + base estática)
    sphereSpec = isHero
      ? { cx: w * 0.56, cy: h * 1.12, r: Math.min(w * 0.36, h * 0.62), lx: -0.18, ly: -0.78, lz: 0.6 }
      : { cx: w * 0.44, cy: h * 0.96, r: Math.min(w, h) * 0.52, lx: 0.18, ly: -0.76, lz: 0.62 }

    const sp = sphereSpec
    const occGrad = bctx.createRadialGradient(
      sp.cx + sp.lx * sp.r * 0.45,
      sp.cy + sp.ly * sp.r * 0.45,
      sp.r * 0.08,
      sp.cx,
      sp.cy,
      sp.r,
    )
    occGrad.addColorStop(0, '#1d1d1c')
    occGrad.addColorStop(0.55, '#0b0b0a')
    occGrad.addColorStop(1, '#060606')
    bctx.beginPath()
    bctx.arc(sp.cx, sp.cy, sp.r, 0, Math.PI * 2)
    bctx.fillStyle = occGrad
    bctx.fill()

    const lLen = Math.hypot(sp.lx, sp.ly, sp.lz)
    sp.nlx = sp.lx / lLen
    sp.nly = sp.ly / lLen
    sp.nlz = sp.lz / lLen

    const sphereSamples = isHero ? 10500 : 7500
    for (let i = 0; i < sphereSamples; i++) {
      const rad = Math.sqrt(rng())
      const ang = rng() * Math.PI * 2
      const nx = rad * Math.cos(ang)
      const ny = rad * Math.sin(ang)
      const nz = Math.sqrt(Math.max(0, 1 - rad * rad))
      const diffuse = Math.max(0, nx * sp.nlx + ny * sp.nly + nz * sp.nlz)
      const rim = Math.pow(1 - nz, 2.2) * Math.max(0, ny * -0.85 + nx * sp.nlx * 0.5 + 0.25)
      const lum = Math.min(1, Math.pow(diffuse, 1.35) * 0.9 + rim * 0.85)
      if (rng() > Math.pow(lum, 1.15)) continue
      const x = sp.cx + nx * sp.r
      const y = sp.cy + ny * sp.r
      if (x < -1 || x > w + 1 || y < -1 || y > h + 1) continue
      const alpha = 0.2 + lum * 0.72
      const sz = lum > 0.72 && rng() > 0.48 ? 1.5 : 1
      bctx.fillStyle = `rgba(246, 245, 240, ${alpha.toFixed(2)})`
      bctx.fillRect(x, y, sz, sz)
    }

    // 4. Feixe frontal fino cruzando pela frente da esfera
    frontRibbonSpecs = isHero
      ? [
          {
            cx: w * 0.74,
            cy: h * 0.55,
            rx: w * 0.34,
            ry: h * 0.42,
            rot: -0.62,
            t0: 2.2,
            t1: 3.9,
            spread: Math.min(w, h) * 0.14,
            count: 2000,
            brightness: 0.92,
            bands: 10,
            dir: 1,
          },
        ]
      : [
          {
            cx: w * 0.54,
            cy: h * 0.52,
            rx: w * 0.44,
            ry: h * 0.32,
            rot: -0.78,
            t0: -0.9,
            t1: 0.85,
            spread: Math.min(w, h) * 0.15,
            count: 1700,
            brightness: 0.92,
            bands: 10,
            dir: 1,
          },
        ]

    frontRibbonSpecs.forEach(drawStaticRibbon)
    bctx.restore()

    // 5. Granulados vivos que deslizam ao longo dos próprios arcos orbitais e da esfera
    const makeRibbonGrains = (specs, perRibbon) => {
      const list = []
      for (const s of specs) {
        const cosR = Math.cos(s.rot)
        const sinR = Math.sin(s.rot)
        for (let i = 0; i < perRibbon; i++) {
          const bandIdx = Math.floor(rng() * s.bands)
          const bandOffset = (bandIdx / (s.bands - 1) - 0.5) * s.spread
          const rOff = bandOffset + gauss(rng) * (s.spread * 0.24)
          list.push({
            s,
            cosR,
            sinR,
            u: rng(),
            rOff,
            speed: (0.018 + rng() * 0.036) * s.dir,
            size: rng() < 0.55 ? 1.5 : 2.1,
            phase: rng() * Math.PI * 2,
            alpha: 0.45 + rng() * 0.52,
          })
        }
      }
      return list
    }

    movingBack = makeRibbonGrains(ribbonSpecs, isHero ? 180 : 120)
    movingFront = makeRibbonGrains(frontRibbonSpecs, isHero ? 110 : 90)

    // Granulados vivos girando na superfície iluminada da esfera 3D
    const sphereMovingCount = isHero ? 220 : 150
    movingSphere = Array.from({ length: sphereMovingCount }, () => ({
      // Concentra mais na calota superior visível da esfera
      phi: Math.acos(0.05 + rng() * 0.92) * (rng() < 0.78 ? -1 : 1),
      theta: rng() * Math.PI * 2,
      speed: 0.09 + rng() * 0.16,
      size: rng() < 0.55 ? 1.5 : 2.1,
      phase: rng() * Math.PI * 2,
    }))

    // Grãos livres em deriva suave pelo espaço escuro
    const freeCount = isHero ? 95 : 55
    freeGrains = Array.from({ length: freeCount }, () => ({
      x: rng() * w,
      y: rng() * h,
      vx: (0.14 + rng() * 0.28) * (rng() < 0.5 ? 1 : 0.4),
      vy: -(0.12 + rng() * 0.26),
      size: rng() < 0.6 ? 1.5 : 2.0,
      alpha: 0.28 + rng() * 0.55,
      phase: rng() * Math.PI * 2,
    }))
  }

  const drawRibbonParticles = (list, dt, occludeSphere) => {
    const sp = sphereSpec
    for (const p of list) {
      if (!reduceMotion) {
        p.u = (p.u + p.speed * dt + 1) % 1
      }
      const { s, cosR, sinR } = p
      const ang = s.t0 + (s.t1 - s.t0) * p.u
      const taper = 0.55 + 0.75 * Math.sin(p.u * Math.PI)
      const lx = Math.cos(ang) * (s.rx + p.rOff * taper)
      const ly = Math.sin(ang) * (s.ry + p.rOff * taper * 0.62)
      const x = s.cx + lx * cosR - ly * sinR
      const y = s.cy + lx * sinR + ly * cosR
      if (x < -3 || x > w + 3 || y < -3 || y > h + 3) continue
      if (occludeSphere && Math.hypot(x - sp.cx, y - sp.cy) < sp.r - 1) continue

      const edgeFade = Math.sin(p.u * Math.PI)
      const twinkle = 0.65 + 0.35 * Math.sin(t * 2.2 + p.phase)
      const a = Math.min(1, p.alpha * edgeFade * twinkle)
      if (a < 0.05) continue
      ctx.fillStyle = `rgba(250, 249, 244, ${a.toFixed(2)})`
      ctx.fillRect(x, y, p.size, p.size)
    }
  }

  const drawFrame = (dt) => {
    if (!w || !h) return
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Blit instantâneo da base estática pré-renderizada
    ctx.drawImage(baseCanvas, 0, 0, w, h)

    // 1. Grãos livres em deriva no fundo (ocultos atrás da esfera)
    const sp = sphereSpec
    for (const g of freeGrains) {
      if (!reduceMotion) {
        g.x = (g.x + g.vx * dt * 60 + w) % w
        g.y = (g.y + g.vy * dt * 60 + h) % h
      }
      if (Math.hypot(g.x - sp.cx, g.y - sp.cy) < sp.r) continue
      const nx = g.x / w
      const mask = isHero ? 0.15 + 0.85 * Math.pow(nx, 1.1) : 1
      const a = g.alpha * mask * (0.65 + 0.35 * Math.sin(t * 1.8 + g.phase))
      ctx.fillStyle = `rgba(248, 247, 242, ${a.toFixed(2)})`
      ctx.fillRect(g.x, g.y, g.size, g.size)
    }

    // 2. Fluxo vivo ao longo dos arcos orbitais traseiros
    drawRibbonParticles(movingBack, dt, true)

    // 3. Granulados vivos orbitando a superfície 3D da esfera
    for (const p of movingSphere) {
      if (!reduceMotion) p.theta += p.speed * dt
      const cosP = Math.cos(p.phi)
      const nx = Math.cos(p.theta) * cosP
      const nz = Math.sin(p.theta) * cosP
      const ny = -Math.abs(Math.sin(p.phi))
      if (nz <= 0) continue

      const diffuse = Math.max(0, nx * sp.nlx + ny * sp.nly + nz * sp.nlz)
      const rim = Math.pow(1 - nz, 2.0) * Math.max(0, ny * -0.85 + nx * sp.nlx * 0.5 + 0.3)
      const lum = Math.min(1, Math.pow(diffuse, 1.2) * 0.95 + rim * 0.9)
      if (lum < 0.12) continue

      const x = sp.cx + nx * sp.r
      const y = sp.cy + ny * sp.r
      if (x < -2 || x > w + 2 || y < -2 || y > h + 2) continue

      const twinkle = 0.72 + 0.28 * Math.sin(t * 2.5 + p.phase)
      const a = Math.min(1, (0.28 + lum * 0.72) * twinkle)
      ctx.fillStyle = `rgba(255, 254, 250, ${a.toFixed(2)})`
      ctx.fillRect(x, y, p.size, p.size)
    }

    // 4. Fluxo vivo no feixe frontal cruzando a esfera
    drawRibbonParticles(movingFront, dt, false)

    ctx.restore()
  }

  const resize = () => {
    const nw = canvas.clientWidth
    const nh = canvas.clientHeight
    if (!nw || !nh) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = nw
    h = nh
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    baseCanvas.width = canvas.width
    baseCanvas.height = canvas.height
    buildScene()
    drawFrame(0)
  }

  let lastTime = 0
  const tick = (now) => {
    rafId = 0
    if (!visible) return
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
    lastTime = now
    t += dt
    drawFrame(dt)
    if (!reduceMotion) rafId = requestAnimationFrame(tick)
  }

  const start = () => {
    if (reduceMotion) {
      drawFrame(0)
      return
    }
    lastTime = 0
    if (!rafId && visible) rafId = requestAnimationFrame(tick)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  let io = null
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) start()
        else if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { threshold: 0.02 },
    )
    io.observe(canvas)
  }

  resize()
  start()

  return {
    destroy() {
      visible = false
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      if (io) io.disconnect()
    },
  }
}

// Retrato: suavização 3x3 (box blur) para tirar o grão da foto antes de pontilhar.
const blur = (src, size) => {
  const out = new Float32Array(src.length)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sum = 0
      let n = 0
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy
        if (yy < 0 || yy >= size) continue
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx
          if (xx < 0 || xx >= size) continue
          sum += src[yy * size + xx]
          n++
        }
      }
      out[y * size + x] = sum / n
    }
  }
  return out
}

const mix = (a, b, t) => a.map((c, i) => Math.round(c + (b[i] - c) * t))

// Retrato monocromático com dithering sutil Bayer 8x8.
export function drawPortrait(canvas, image, { size = 200, levels = 6, strength = 0.26 } = {}) {
  if (!canvas) return
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  canvas.width = size
  canvas.height = size
  ctx.imageSmoothingQuality = 'high'
  const s = Math.min(image.naturalWidth, image.naturalHeight)
  const sx = (image.naturalWidth - s) / 2
  const sy = (image.naturalHeight - s) / 2
  ctx.drawImage(image, sx, sy, s, s, 0, 0, size, size)
  const img = ctx.getImageData(0, 0, size, size)
  const px = img.data
  let lum = new Float32Array(size * size)
  for (let i = 0; i < lum.length; i++) {
    lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255
  }
  lum = blur(blur(lum, size), size)

  const sorted = Float32Array.from(lum).sort()
  const lo = sorted[Math.floor(sorted.length * 0.02)]
  const hi = sorted[Math.floor(sorted.length * 0.98)]
  const span = hi - lo || 1

  const dark = hexToRgb(cssVar('--tone-0') || '#111110')
  const light = hexToRgb(cssVar('--tone-3') || '#f5f4f0')
  const tones = Array.from({ length: levels }, (_, k) => mix(dark, light, k / (levels - 1)))
  const top = levels - 1

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x
      const v = Math.max(0, Math.min(1, (lum[i] - lo) / span))
      const t = 0.5 + ((BAYER8[y % 8][x % 8] + 0.5) / 64 - 0.5) * strength
      const q = Math.max(0, Math.min(top, Math.floor(v * top + t)))
      const [r, g, b] = tones[q]
      px[i * 4] = r
      px[i * 4 + 1] = g
      px[i * 4 + 2] = b
      px[i * 4 + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
}
