import './style.css'
import { mountAbstractPanel } from './abstract.js'
import { mountParticles } from './particles.js'
import { mountOrbitStipple, drawPortrait } from './dither.js'
import { FLAGS, LOCALES, getContent, getSavedLang, saveLang } from './i18n.js'
import sunIcon from 'heroicons/24/outline/sun.svg?raw'
import moonIcon from 'heroicons/24/outline/moon.svg?raw'

const pad = (n) => String(n + 1).padStart(2, '0')
const arrow = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`
const chevron = `<svg class="lang-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`

const proofIcons = [
  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M9 9v11"/></svg>`,
  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`,
  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`,
]

const sectionHead = (i, title, sub = '') => `
  <header class="sec-head">
    <span class="sec-idx">${pad(i)}</span>
    <h2>${title}</h2>
    ${sub ? `<p>${sub}</p>` : ''}
  </header>`

let teardown = null

function renderApp(langCode) {
  if (teardown) {
    teardown()
    teardown = null
  }

  const data = getContent(langCode)
  const { code, locale, ui, profile, nav, proofCards, stats, about, languages, contacts, skills, showcase, experience, education } = data

  document.documentElement.lang = locale.htmlLang
  document.title = data.title
  const metaDesc = document.querySelector('meta[name="description"]')
  if (metaDesc) metaDesc.setAttribute('content', data.metaDesc)

  const [firstName, ...rest] = profile.name.split(' ')
  const lastName = rest.join(' ')
  const cut = profile.bio.indexOf('. ')
  const bioLead = cut > -1 ? profile.bio.slice(0, cut + 1) : profile.bio
  const bioStrong = cut > -1 ? profile.bio.slice(cut + 2) : ''

  document.querySelector('#app').innerHTML = `
    <nav class="nav">
      <a class="logo" href="#topo">${profile.name}</a>
      <ul>${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}</ul>
      <div class="nav-actions">
        <div class="lang-menu" id="lang-menu">
          <button
            id="lang-toggle"
            class="lang-btn"
            type="button"
            aria-haspopup="listbox"
            aria-expanded="false"
            aria-label="${ui.langToggle}"
          >
            ${FLAGS[code]}
            <span>${locale.short}</span>
            ${chevron}
          </button>
          <ul class="lang-list" role="listbox" aria-label="${ui.langToggle}" hidden>
            ${LOCALES.map(
              (l) => `
              <li>
                <button
                  type="button"
                  role="option"
                  class="lang-opt${l.code === code ? ' is-on' : ''}"
                  aria-selected="${l.code === code}"
                  data-lang="${l.code}"
                >
                  ${FLAGS[l.code]}
                  <span class="lang-name">${l.label}</span>
                  <span class="lang-code">${l.short}</span>
                </button>
              </li>`,
            ).join('')}
          </ul>
        </div>
        <button id="theme-toggle" type="button" aria-label="${ui.themeToggle}"></button>
        <a class="btn btn-accent btn-sm" href="mailto:${profile.email}">${ui.talkToMe}</a>
      </div>
    </nav>

    <div class="intro" id="topo">
      <section class="obs-hero" aria-label="${ui.heroLabel}">
        <canvas class="obs-canvas" data-orbit="hero" aria-hidden="true"></canvas>
        <header class="hero">
          <div class="hero-copy">
            <p class="eyebrow">${profile.role} · ${profile.location}</p>
            <h1><span>${firstName}</span><span>${lastName}.</span></h1>
            <p class="bio">${bioLead} ${bioStrong ? `<strong>${bioStrong}</strong>` : ''}</p>
            <div class="actions">
              <a class="btn btn-paper" href="#vitrine">${ui.viewProjects} ${arrow}</a>
              <a class="btn btn-obs-ghost" href="#sobre">${ui.aboutMe}</a>
            </div>
          </div>
          <div class="hero-proof" aria-label="${ui.pillarsLabel}">
            ${proofCards
              .map(
                (c, idx) => `
              <article class="proof-card proof-card-${idx + 1}">
                <div class="proof-card-head">${proofIcons[idx]}<strong>${c.title}</strong></div>
                <p>${c.text}</p>
              </article>`,
              )
              .join('')}
          </div>
        </header>

        <ul class="stats">
          ${stats.map((s) => `<li><strong>${s.value}</strong><span>${s.label}</span></li>`).join('')}
        </ul>
      </section>

      <ul class="stack-strip" aria-label="${ui.domainsLabel}">
        ${skills.map((g) => `<li>${g.group}</li>`).join('')}
      </ul>
    </div>

    <main>
      <section id="sobre">
        <div class="about-wrap">
          <div class="about">
            ${sectionHead(0, ui.aboutTitle)}
            <p class="lead">${about}</p>

            <div class="about-cards">
              <article class="mini-card identity-card">
                <figure class="portrait">
                  <img src="${profile.photo}" alt="${ui.photoAlt}" />
                  <canvas role="img" aria-label="${ui.portraitAria}"></canvas>
                </figure>
                <div class="identity-meta">
                  <strong>${profile.name}</strong>
                  <span>${profile.location}</span>
                  <a href="mailto:${profile.email}">${profile.email}</a>
                </div>
              </article>

              <article class="mini-card">
                <div class="mini-card-head">
                  <span class="mini-dot" aria-hidden="true"></span>
                  <strong>${ui.languagesTitle}</strong>
                </div>
                <ul class="mini-list">
                  ${languages.map((l) => `<li>${l}</li>`).join('')}
                </ul>
              </article>
            </div>

            <ul class="contacts">
              ${contacts
                .map(
                  (c) => `
                <li><a href="${c.url}" target="_blank" rel="noopener noreferrer">
                  <img src="${c.icon}" alt="" width="16" height="16" />${c.label}
                </a></li>`,
                )
                .join('')}
            </ul>
          </div>

          <div class="about-art">
            <canvas id="abstract-canvas" class="specimen-canvas" aria-hidden="true"></canvas>
          </div>
        </div>
      </section>

      <section id="vitrine" class="has-particles">
        <canvas class="bg-particles" data-particles="paper" data-count="52" aria-hidden="true"></canvas>
        ${sectionHead(1, ui.showcaseTitle, ui.showcaseSub)}
        <form class="filters panel" id="filters" autocomplete="off">
          <label class="field search">
            <span>${ui.searchLabel}</span>
            <input type="search" name="q" placeholder="${ui.searchPlaceholder}" />
          </label>
          ${skills
            .map(
              (g) => `
            <label class="field">
              <span>${g.group}</span>
              <select name="skill-${g.id}">
                <option value="">${ui.allOption}</option>
                ${g.items
                  .map((i) => {
                    const n = showcase.filter((p) => p.skills.includes(i)).length
                    return `<option value="${i}" ${n ? '' : 'disabled'}>${i} (${n})</option>`
                  })
                  .join('')}
              </select>
            </label>`,
            )
            .join('')}
          <button type="reset" class="btn btn-ghost btn-sm clear">${ui.clearFilters}</button>
        </form>
        <div class="showroom" aria-roledescription="${ui.carouselRole}" aria-label="${ui.carouselLabel}">
          <div class="sr-track" id="showcase" tabindex="0">
            ${showcase
              .map(
                (p, i) => `
              <article class="sr-slide" data-skills="${p.skills.join('|')}" aria-roledescription="slide" aria-label="${p.name}">
                <div class="project">
                  <span class="idx">${pad(i)}</span>
                  <h3>${p.name}</h3>
                  <p>${p.description}</p>
                  <ul class="tags">${p.skills.map((t) => `<li>${t}</li>`).join('')}</ul>
                  <a class="btn btn-accent btn-sm" href="${p.url}" target="_blank" rel="noopener noreferrer">${ui.openProject} ${arrow}</a>
                </div>
                <div class="sr-preview">
                  <a class="sr-frame" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="${ui.openLabel(p.name)}" tabindex="-1">
                    <span class="sr-bar" aria-hidden="true"><i></i><i></i><i></i><span>${p.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span></span>
                    <span class="sr-view">
                      ${(p.images || [])
                        .map(
                          (img, k) =>
                            `<img class="sr-img ${img.kind}${k === 0 ? ' is-on' : ''}" src="${img.src}" alt="${ui.shotAlt(k + 1, p.name)}" loading="lazy" />`,
                        )
                        .join('')}
                    </span>
                  </a>
                  ${
                    (p.images || []).length > 1
                      ? `<div class="sr-dots">${p.images
                          .map(
                            (_, k) =>
                              `<button type="button" class="${k === 0 ? 'is-on' : ''}" aria-label="${ui.imageOf(k + 1, p.images.length)}"></button>`,
                          )
                          .join('')}</div>`
                      : ''
                  }
                </div>
              </article>`,
              )
              .join('')}
          </div>
          <div class="sr-controls">
            <button type="button" class="sr-nav" id="sr-prev" aria-label="${ui.prevProject}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
            </button>
            <span class="sr-count" id="sr-count" aria-live="polite">01 / ${pad(showcase.length - 1)}</span>
            <div class="sr-progress" id="sr-progress"></div>
            <button type="button" class="sr-nav" id="sr-next" aria-label="${ui.nextProject}">${arrow}</button>
          </div>
        </div>
        <p class="empty" id="empty" hidden>${ui.emptyShowcase}</p>
      </section>

      <section id="experiencia">
        ${sectionHead(2, ui.experienceTitle)}
        <ol class="timeline panel">
          ${experience
            .map(
              (e, idx) => `
            <li>
              <span class="period${idx === 0 ? ' is-current' : ''}">${e.period}</span>
              <div>
                <h3>${e.role}</h3>
                <p class="company">${e.company}</p>
                <ul class="points">${e.points.map((p) => `<li>${p}</li>`).join('')}</ul>
              </div>
            </li>`,
            )
            .join('')}
        </ol>
      </section>

      <section id="formacao" class="has-particles">
        <canvas class="bg-particles" data-particles="paper" data-count="40" aria-hidden="true"></canvas>
        ${sectionHead(3, ui.educationTitle)}
        <ul class="edu panel">
          ${education
            .map(
              (e, idx) => `
            <li>
              <span class="note${idx === 0 ? ' is-current' : ''}">${e.note}</span>
              <h3>${e.title}</h3>
              <p>${e.place}</p>
            </li>`,
            )
            .join('')}
        </ul>
      </section>
    </main>

    <section class="obs-cta has-particles" aria-label="${ui.ctaLabel}">
      <canvas class="bg-particles" data-particles="dark" data-count="46" aria-hidden="true"></canvas>
      <div class="obs-cta-inner">
        <div class="obs-cta-copy">
          <h2>${ui.ctaHeading}</h2>
          <p>${ui.ctaSub}</p>
          <div class="actions">
            <a class="btn btn-paper" href="mailto:${profile.email}">${ui.sendEmail} ${arrow}</a>
            <a class="btn btn-obs-ghost" href="${contacts[0].url}" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
        <div class="obs-proof-frame">
          <canvas class="obs-canvas" data-orbit="panel" aria-hidden="true"></canvas>
          <dl class="obs-metrics">
            <div>
              <dt>stack.architecture</dt>
              <dd>Full-Stack</dd>
            </div>
            <div>
              <dt>automation.surface</dt>
              <dd>RPA · Cloud</dd>
            </div>
            <div>
              <dt>availability.status</dt>
              <dd class="is-earth">${ui.statusValue}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <footer>
      <a class="logo" href="#topo">${profile.fullName}</a>
      <div class="footer-right">
        <span>© ${new Date().getFullYear()}</span>
        <a href="#topo">${ui.backToTop}</a>
      </div>
    </footer>
  `

  /* ---------- Showroom (vitrine) ---------- */
  const track = document.querySelector('#showcase')
  const slides = [...track.querySelectorAll('.sr-slide')]
  const showroom = document.querySelector('.showroom')
  const counter = document.querySelector('#sr-count')
  const progress = document.querySelector('#sr-progress')
  const prevBtn = document.querySelector('#sr-prev')
  const nextBtn = document.querySelector('#sr-next')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

  const visibleSlides = () => slides.filter((s) => !s.hidden)
  const currentIndex = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth))

  const goTo = (i) => {
    const list = visibleSlides()
    if (!list.length) return
    const n = (i + list.length) % list.length
    track.scrollTo({ left: n * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const renderProgress = () => {
    const list = visibleSlides()
    progress.innerHTML = list
      .map((s, i) => `<button type="button" aria-label="${ui.goToProject(s.getAttribute('aria-label'))}" data-i="${i}"></button>`)
      .join('')
  }

  const updateUi = () => {
    const list = visibleSlides()
    const i = Math.min(currentIndex(), list.length - 1)
    counter.textContent = list.length ? `${pad(i)} / ${pad(list.length - 1)}` : '00 / 00'
    ;[...progress.children].forEach((b, k) => b.classList.toggle('is-on', k === i))
    list.forEach((s, k) => s.classList.toggle('is-active', k === i))
    const single = list.length < 2
    prevBtn.disabled = single
    nextBtn.disabled = single
  }

  let scrollTimer
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(updateUi, 60)
  })
  prevBtn.addEventListener('click', () => goTo(currentIndex() - 1))
  nextBtn.addEventListener('click', () => goTo(currentIndex() + 1))
  progress.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b) goTo(Number(b.dataset.i))
  })
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(currentIndex() + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      goTo(currentIndex() - 1)
    }
  })
  const trackRo = new ResizeObserver(() => {
    track.scrollLeft = currentIndex() * track.clientWidth
  })
  trackRo.observe(track)

  const showImage = (slide, k) => {
    const imgs = [...slide.querySelectorAll('.sr-img')]
    const dots = [...slide.querySelectorAll('.sr-dots button')]
    if (!imgs.length) return
    const n = (k + imgs.length) % imgs.length
    imgs.forEach((im, j) => im.classList.toggle('is-on', j === n))
    dots.forEach((d, j) => d.classList.toggle('is-on', j === n))
    slide.dataset.img = n
  }

  slides.forEach((slide) => {
    slide.querySelectorAll('.sr-dots button').forEach((d, k) => d.addEventListener('click', () => showImage(slide, k)))
  })

  let paused = false
  showroom.addEventListener('mouseenter', () => (paused = true))
  showroom.addEventListener('mouseleave', () => (paused = false))
  showroom.addEventListener('focusin', () => (paused = true))
  showroom.addEventListener('focusout', () => (paused = false))

  const carouselTimer = reduceMotion
    ? null
    : setInterval(() => {
        if (paused || document.hidden) return
        const active = track.querySelector('.sr-slide.is-active')
        if (active) showImage(active, Number(active.dataset.img || 0) + 1)
      }, 3500)

  /* ---------- Filtros da vitrine ---------- */
  const filters = document.querySelector('#filters')
  const empty = document.querySelector('#empty')
  const texts = slides.map((c) => c.querySelector('.project').textContent.toLowerCase())

  const applyFilters = () => {
    const formData = new FormData(filters)
    const q = String(formData.get('q') || '').trim().toLowerCase()
    const selected = [...formData.entries()].filter(([k, v]) => k.startsWith('skill-') && v).map(([, v]) => v)
    let visible = 0
    slides.forEach((c, i) => {
      const has = c.dataset.skills.split('|')
      const show = (!q || texts[i].includes(q)) && selected.every((sk) => has.includes(sk))
      c.hidden = !show
      if (show) visible++
    })
    empty.hidden = visible > 0
    showroom.hidden = visible === 0
    track.scrollLeft = 0
    renderProgress()
    updateUi()
  }

  renderProgress()
  updateUi()

  filters.addEventListener('input', applyFilters)
  filters.addEventListener('reset', () => setTimeout(applyFilters))
  filters.addEventListener('submit', (e) => e.preventDefault())

  /* ---------- Painéis Orbitais, Cubo 3D, Partículas & Retrato ---------- */
  const orbitControllers = [...document.querySelectorAll('.obs-canvas')].map((c) =>
    mountOrbitStipple(c, { variant: c.dataset.orbit || 'hero' }),
  )

  const portrait = document.querySelector('.portrait')
  const photo = portrait.querySelector('img')
  const photoCanvas = portrait.querySelector('canvas')
  const paintPortrait = () => {
    if (!photo.complete || !photo.naturalWidth) return
    try {
      drawPortrait(photoCanvas, photo)
      portrait.classList.add('is-dithered')
    } catch {
      portrait.classList.remove('is-dithered')
    }
  }
  photo.addEventListener('load', paintPortrait)
  paintPortrait()

  const abstractPanel = mountAbstractPanel(document.querySelector('#abstract-canvas'))

  const particleLayers = [...document.querySelectorAll('.bg-particles')].map((canvas) =>
    mountParticles(canvas, {
      tone: canvas.dataset.particles || 'paper',
      count: Number(canvas.dataset.count) || 32,
    }),
  )

  /* ---------- Seletor de idioma ---------- */
  const langMenu = document.querySelector('#lang-menu')
  const langToggle = document.querySelector('#lang-toggle')
  const langList = langMenu.querySelector('.lang-list')

  const setLangOpen = (open) => {
    langList.hidden = !open
    langToggle.setAttribute('aria-expanded', String(open))
    langMenu.classList.toggle('is-open', open)
  }

  langToggle.addEventListener('click', (e) => {
    e.stopPropagation()
    setLangOpen(langList.hidden)
  })

  langList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-lang]')
    if (!btn) return
    const next = btn.dataset.lang
    setLangOpen(false)
    if (next && next !== code) {
      saveLang(next)
      renderApp(next)
    }
  })

  const onDocClick = (e) => {
    if (!langMenu.contains(e.target)) setLangOpen(false)
  }
  const onDocKey = (e) => {
    if (e.key === 'Escape') setLangOpen(false)
  }
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onDocKey)

  /* ---------- Tema ---------- */
  const root = document.documentElement
  const toggle = document.querySelector('#theme-toggle')
  const paintToggle = () => {
    toggle.innerHTML = root.dataset.theme === 'dark' ? sunIcon : moonIcon
  }
  toggle.addEventListener('click', () => {
    root.classList.add('theme-switching')
    setTimeout(() => root.classList.remove('theme-switching'), 50)
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('theme', root.dataset.theme)
    } catch {
      /* armazenamento bloqueado: o tema muda só nesta visita */
    }
    paintToggle()
    paintPortrait()
    abstractPanel.refreshTheme()
    particleLayers.forEach((p) => p.refreshTheme())
  })
  paintToggle()

  teardown = () => {
    clearTimeout(scrollTimer)
    if (carouselTimer) clearInterval(carouselTimer)
    trackRo.disconnect()
    orbitControllers.forEach((c) => c && c.destroy())
    if (abstractPanel.destroy) abstractPanel.destroy()
    particleLayers.forEach((p) => p.destroy && p.destroy())
    document.removeEventListener('click', onDocClick)
    document.removeEventListener('keydown', onDocKey)
  }
}

renderApp(getSavedLang())
