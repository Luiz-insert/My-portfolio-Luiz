// Cubo mágico 3x3x3 monocromático semi-transparente em pontilhado 3D (Canvas 2D).
// Fundo transparente sobre a grade de papel, movimentos reais de camada e profundidade por translucidez.

const cssVar = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

const rotAxis = ([x, y, z], axis, angle) => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  if (axis === 0) return [x, y * c - z * s, y * s + z * c]
  if (axis === 1) return [x * c + z * s, y, -x * s + z * c]
  return [x * c - y * s, x * s + y * c, z]
}

const rot90 = ([x, y, z], axis, dir) => {
  if (axis === 0) return [x, Math.round(-dir * z), Math.round(dir * y)]
  if (axis === 1) return [Math.round(dir * z), y, Math.round(-dir * x)]
  return [Math.round(-dir * y), Math.round(dir * x), z]
}

const rot90Float = ([x, y, z], axis, dir) => {
  if (axis === 0) return [x, -dir * z, dir * y]
  if (axis === 1) return [dir * z, y, -dir * x]
  return [-dir * y, dir * x, z]
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.replace(/./g, '$&$&') : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// 6 faces externas de um cubinho unitário com base tangente (u, w) para gerar a grade de pontilhado
const LOCAL_FACES = [
  { id: 0, n: [0, 0, 1], u: [1, 0, 0], w: [0, 1, 0], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { id: 1, n: [0, 0, -1], u: [-1, 0, 0], w: [0, 1, 0], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
  { id: 2, n: [1, 0, 0], u: [0, 0, -1], w: [0, 1, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
  { id: 3, n: [-1, 0, 0], u: [0, 0, 1], w: [0, 1, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { id: 4, n: [0, 1, 0], u: [1, 0, 0], w: [0, 0, -1], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
  { id: 5, n: [0, -1, 0], u: [1, 0, 0], w: [0, 0, 1], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
]

// 6 níveis sutis de translucidez e densidade de pontos para distinguir as 6 faces do cubo
const FACE_STYLES = [
  { fill: 0.03, grid: 3, dot: 0.55 },
  { fill: 0.07, grid: 4, dot: 0.65 },
  { fill: 0.12, grid: 4, dot: 0.8 },
  { fill: 0.18, grid: 5, dot: 0.9 },
  { fill: 0.05, grid: 3, dot: 0.72 },
  { fill: 0.15, grid: 5, dot: 0.78 },
]

export function mountAbstractPanel(canvas) {
  if (!canvas) return { refreshTheme() {} }

  const ctx = canvas.getContext('2d')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  let width = 0
  let height = 0
  let dpr = 1
  let visible = true
  let rafId = 0
  let t = 0

  const pointer = { tx: 0, ty: 0, x: 0, y: 0 }

  let inkRgb = [17, 17, 16]
  const readPalette = () => {
    inkRgb = hexToRgb(cssVar('--text', '#111110'))
  }
  readPalette()

  // Cria os 26 cubinhos visíveis (exclui o núcleo [0,0,0]) com suas faces externas
  const cubies = []
  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      for (let gz = -1; gz <= 1; gz++) {
        if (gx === 0 && gy === 0 && gz === 0) continue
        const outerFaces = []
        for (const f of LOCAL_FACES) {
          const isOuter =
            (f.n[0] !== 0 && f.n[0] === gx) ||
            (f.n[1] !== 0 && f.n[1] === gy) ||
            (f.n[2] !== 0 && f.n[2] === gz)
          if (!isOuter) continue

          // Pontos em pontilhado pré-calculados no plano local da face
          const st = FACE_STYLES[f.id]
          const dots = []
          const g = st.grid
          for (let a = 0; a < g; a++) {
            for (let b = 0; b < g; b++) {
              const su = g === 1 ? 0 : ((a / (g - 1)) * 2 - 1) * 0.68
              const sw = g === 1 ? 0 : ((b / (g - 1)) * 2 - 1) * 0.68
              dots.push([
                f.n[0] + f.u[0] * su + f.w[0] * sw,
                f.n[1] + f.u[1] * su + f.w[1] * sw,
                f.n[2] + f.u[2] * su + f.w[2] * sw,
              ])
            }
          }

          outerFaces.push({
            id: f.id,
            n: [...f.n],
            v: f.v.map((pt) => [...pt]),
            dots,
          })
        }
        cubies.push({ pos: [gx, gy, gz], faces: outerFaces })
      }
    }
  }

  // Fila de movimentos: embaralha 6 passos e resolve de volta em ciclo
  const queue = []
  const refillQueue = () => {
    const seq = []
    let lastAxis = -1
    for (let i = 0; i < 6; i++) {
      let axis = Math.floor(Math.random() * 3)
      if (axis === lastAxis) axis = (axis + 1) % 3
      lastAxis = axis
      const layer = Math.random() < 0.5 ? -1 : 1
      const dir = Math.random() < 0.5 ? -1 : 1
      seq.push({ axis, layer, dir })
    }
    seq.forEach((m) => queue.push(m))
    for (let i = seq.length - 1; i >= 0; i--) {
      const m = seq[i]
      queue.push({ axis: m.axis, layer: m.layer, dir: -m.dir, pauseBefore: i === seq.length - 1 ? 0.55 : 0 })
    }
  }
  refillQueue()

  let move = null
  let waitTimer = 0.6
  const moveDuration = 0.78
  const moveGap = 0.42

  const commitMove = (m) => {
    for (const c of cubies) {
      if (c.pos[m.axis] !== m.layer) continue
      c.pos = rot90(c.pos, m.axis, m.dir)
      for (const f of c.faces) {
        f.n = rot90(f.n, m.axis, m.dir)
        f.v = f.v.map((pt) => rot90(pt, m.axis, m.dir))
        f.dots = f.dots.map((pt) => rot90Float(pt, m.axis, m.dir))
      }
    }
  }

  const draw = () => {
    if (!width || !height) return
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const cx = width * 0.5
    const cy = height * 0.5
    const unit = Math.min(width, height) * 0.148
    const half = 0.455
    const [ir, ig, ib] = inkRgb

    const globY = 0.65 + t * 0.3 + pointer.x * 0.65
    const globX = 0.46 + Math.sin(t * 0.22) * 0.12 - pointer.y * 0.55
    const camDist = 11.5

    const project = (pt) => {
      const p1 = rotAxis(pt, 1, globY)
      const p2 = rotAxis(p1, 0, globX)
      const persp = camDist / (camDist - p2[2])
      return {
        x: cx + p2[0] * unit * persp,
        y: cy + p2[1] * unit * persp,
        z: p2[2],
      }
    }

    const activeAngle = move ? easeInOutCubic(move.p) * (Math.PI / 2) * move.dir : 0
    const quads = []

    for (const c of cubies) {
      const inSlice = move && c.pos[move.axis] === move.layer
      const cPos = inSlice ? rotAxis(c.pos, move.axis, activeAngle) : c.pos

      for (const f of c.faces) {
        const fn = inSlice ? rotAxis(f.n, move.axis, activeAngle) : f.n
        const nWorld = rotAxis(rotAxis(fn, 1, globY), 0, globX)
        const facingFront = nWorld[2] > 0

        const pts = f.v.map((lv) => {
          const local = [lv[0] * half, lv[1] * half, lv[2] * half]
          const rLocal = inSlice ? rotAxis(local, move.axis, activeAngle) : local
          return project([cPos[0] + rLocal[0], cPos[1] + rLocal[1], cPos[2] + rLocal[2]])
        })

        const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25

        const dots = f.dots.map((dp) => {
          const local = [dp[0] * half, dp[1] * half, dp[2] * half]
          const rLocal = inSlice ? rotAxis(local, move.axis, activeAngle) : local
          return project([cPos[0] + rLocal[0], cPos[1] + rLocal[1], cPos[2] + rLocal[2]])
        })

        quads.push({
          id: f.id,
          pts,
          dots,
          avgZ,
          facingFront,
          nz: nWorld[2],
        })
      }
    }

    // Ordenação de profundidade (fundo -> frente) para translucidez fiel
    quads.sort((a, b) => a.avgZ - b.avgZ)

    ctx.lineJoin = 'miter'
    for (const q of quads) {
      const depth = Math.max(0.05, Math.min(1, (q.avgZ + 2.6) / 5.2))
      const st = FACE_STYLES[q.id]

      // 1. Véu semi-transparente da face
      ctx.beginPath()
      ctx.moveTo(q.pts[0].x, q.pts[0].y)
      ctx.lineTo(q.pts[1].x, q.pts[1].y)
      ctx.lineTo(q.pts[2].x, q.pts[2].y)
      ctx.lineTo(q.pts[3].x, q.pts[3].y)
      ctx.closePath()

      const fillAlpha = q.facingFront
        ? st.fill * (0.55 + depth * 0.65)
        : st.fill * 0.22 * depth
      ctx.fillStyle = `rgba(${ir}, ${ig}, ${ib}, ${fillAlpha.toFixed(3)})`
      ctx.fill()

      // 2. Contorno fino com atenuação por profundidade
      const strokeAlpha = q.facingFront
        ? 0.16 + Math.pow(depth, 1.35) * 0.56
        : 0.05 + depth * 0.12
      ctx.strokeStyle = `rgba(${ir}, ${ig}, ${ib}, ${strokeAlpha.toFixed(3)})`
      ctx.lineWidth = q.facingFront ? 0.95 : 0.6
      ctx.stroke()

      // 3. Pontilhado da superfície (mesma linguagem visual da rosquinha)
      for (const dp of q.dots) {
        const dd = Math.max(0.06, Math.min(1, (dp.z + 2.6) / 5.2))
        const dotAlpha = q.facingFront
          ? (0.14 + Math.pow(dd, 1.4) * 0.74) * st.dot
          : (0.04 + dd * 0.16) * st.dot
        const sz = dd > 0.62 ? 1.9 : dd > 0.35 ? 1.45 : 1.05
        ctx.fillStyle = `rgba(${ir}, ${ig}, ${ib}, ${dotAlpha.toFixed(3)})`
        ctx.fillRect(dp.x - sz * 0.5, dp.y - sz * 0.5, sz, sz)
      }
    }

    ctx.restore()
  }

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = w
    height = h
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    draw()
  }

  let lastTime = 0
  const tick = (now) => {
    rafId = 0
    if (!visible) return
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
    lastTime = now
    t += dt

    pointer.x += (pointer.tx - pointer.x) * 0.08
    pointer.y += (pointer.ty - pointer.y) * 0.08

    if (move) {
      move.p += dt / moveDuration
      if (move.p >= 1) {
        commitMove(move)
        move = null
        waitTimer = moveGap
      }
    } else {
      waitTimer -= dt
      if (waitTimer <= 0) {
        if (!queue.length) refillQueue()
        const next = queue.shift()
        if (next.pauseBefore) {
          waitTimer = next.pauseBefore
          next.pauseBefore = 0
          queue.unshift(next)
        } else {
          move = { ...next, p: 0 }
        }
      }
    }

    draw()
    if (!reduceMotion) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const start = () => {
    if (reduceMotion) {
      draw()
      return
    }
    lastTime = 0
    if (!rafId && visible) rafId = requestAnimationFrame(tick)
  }

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect()
    pointer.tx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
    pointer.ty = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
    if (reduceMotion) {
      pointer.x = pointer.tx
      pointer.y = pointer.ty
      draw()
    }
  })

  canvas.addEventListener('pointerleave', () => {
    pointer.tx = 0
    pointer.ty = 0
  })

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
      { threshold: 0.05 },
    )
    io.observe(canvas)
  }

  resize()
  start()

  return {
    refreshTheme() {
      readPalette()
      draw()
    },
    destroy() {
      visible = false
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      if (io) io.disconnect()
    },
  }
}
