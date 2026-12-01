// Partículas leves e visíveis em Canvas 2D para setores selecionados do background.
// Pausa automaticamente fora da viewport (IntersectionObserver) e respeita prefers-reduced-motion.

const cssVar = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback

const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.replace(/./g, '$&$&') : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const mouse = { x: -9999, y: -9999, active: false }
let mouseBound = false
const bindMouse = () => {
  if (mouseBound) return
  mouseBound = true
  window.addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      mouse.active = true
    },
    { passive: true },
  )
  window.addEventListener(
    'pointerleave',
    () => {
      mouse.active = false
    },
    { passive: true },
  )
}

export function mountParticles(canvas, { tone = 'paper', count = 48, speed = 0.36 } = {}) {
  if (!canvas) return { refreshTheme() {} }
  bindMouse()

  const ctx = canvas.getContext('2d')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  let width = 0
  let height = 0
  let dpr = 1
  let visible = false
  let rafId = 0
  let items = []
  let rgb = [17, 17, 16]

  const readTone = () => {
    if (tone === 'dark') {
      rgb = [246, 245, 240]
    } else {
      rgb = hexToRgb(cssVar('--text', '#111110'))
    }
  }
  readTone()

  const seedItems = () => {
    const target = width < 640 ? Math.max(22, Math.round(count * 0.6)) : count
    items = Array.from({ length: target }, () => {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7)
      const sp = speed * (0.5 + Math.random() * 1.0)
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        ox: 0,
        oy: 0,
        size: Math.random() < 0.6 ? 2.2 : 3.2,
        baseAlpha: tone === 'dark' ? 0.28 + Math.random() * 0.48 : 0.22 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.6 + Math.random() * 1.1,
        cross: Math.random() < 0.18,
      }
    })
  }

  const drawFrame = (now) => {
    if (!width || !height) return
    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const [r, g, b] = rgb
    const rect = mouse.active ? canvas.getBoundingClientRect() : null
    const mx = rect ? mouse.x - rect.left : -9999
    const my = rect ? mouse.y - rect.top : -9999
    const inside = rect && mx >= -100 && mx <= width + 100 && my >= -100 && my <= height + 100

    for (const p of items) {
      if (!reduceMotion) {
        p.x += p.vx
        p.y += p.vy

        if (p.x < -10) p.x = width + 10
        else if (p.x > width + 10) p.x = -10
        if (p.y < -10) p.y = height + 10
        else if (p.y > height + 10) p.y = -10

        let tx = 0
        let ty = 0
        if (inside) {
          const dx = p.x - mx
          const dy = p.y - my
          const dist = Math.hypot(dx, dy)
          const radius = 145
          if (dist > 0.1 && dist < radius) {
            const push = (1 - dist / radius) * 20
            tx = (dx / dist) * push
            ty = (dy / dist) * push
          }
        }
        p.ox += (tx - p.ox) * 0.09
        p.oy += (ty - p.oy) * 0.09
      }

      p.rx = p.x + p.ox
      p.ry = p.y + p.oy
    }

    // Linhas sutis conectando apenas partículas muito próximas
    const linkDist = 96
    ctx.lineWidth = 0.7
    for (let i = 0; i < items.length; i++) {
      const a = items[i]
      for (let j = i + 1; j < items.length; j++) {
        const c = items[j]
        const dx = a.rx - c.rx
        const dy = a.ry - c.ry
        const d2 = dx * dx + dy * dy
        if (d2 < linkDist * linkDist) {
          const dist = Math.sqrt(d2)
          const alpha = (1 - dist / linkDist) * (tone === 'dark' ? 0.16 : 0.12)
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(a.rx, a.ry)
          ctx.lineTo(c.rx, c.ry)
          ctx.stroke()
        }
      }
    }

    // Pontos e micro-cruzes técnicas
    for (const p of items) {
      const twinkle = 0.72 + 0.28 * Math.sin(now * 0.001 * p.pulseSpeed + p.phase)
      const alpha = p.baseAlpha * twinkle
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`

      if (p.cross) {
        const arm = 4
        ctx.fillRect(p.rx - arm, p.ry - 0.5, arm * 2 + 1, 1)
        ctx.fillRect(p.rx - 0.5, p.ry - arm, 1, arm * 2 + 1)
      } else {
        ctx.fillRect(p.rx - p.size * 0.5, p.ry - p.size * 0.5, p.size, p.size)
      }
    }

    ctx.restore()
  }

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    const needSeed = !items.length || Math.abs(w - width) > 120 || Math.abs(h - height) > 120
    width = w
    height = h
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    if (needSeed) seedItems()
    drawFrame(performance.now())
  }

  const tick = (now) => {
    rafId = 0
    if (!visible) return
    drawFrame(now)
    if (!reduceMotion) rafId = requestAnimationFrame(tick)
  }

  const start = () => {
    if (reduceMotion) {
      drawFrame(performance.now())
      return
    }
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
  } else {
    visible = true
  }

  resize()
  start()

  return {
    refreshTheme() {
      readTone()
      drawFrame(performance.now())
    },
    destroy() {
      visible = false
      if (rafId) cancelAnimationFrame(rafId)
      ro.disconnect()
      if (io) io.disconnect()
    },
  }
}
