import {
  profile,
  nav,
  stats,
  about,
  showcase,
  experience,
  skills,
  education,
  languages,
  contacts,
} from './data.js'

// Bandeiras vetoriais em SVG para renderização nítida em qualquer sistema operacional.
export const FLAGS = {
  pt: `<svg class="flag-svg" width="20" height="14" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#009c3b"/><polygon points="12,1.6 22,8 12,14.4 2,8" fill="#ffdf00"/><circle cx="12" cy="8" r="3.6" fill="#002776"/><path d="M8.8 7.3c2.2-.7 4.6-.2 6.5 1.1" fill="none" stroke="#ffffff" stroke-width="0.9"/></svg>`,
  es: `<svg class="flag-svg" width="20" height="14" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/><rect x="5.2" y="6.1" width="2.8" height="3.8" fill="#aa151b"/></svg>`,
  en: `<svg class="flag-svg" width="20" height="14" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#ffffff"/><g fill="#b22234"><rect y="0" width="24" height="1.23"/><rect y="2.46" width="24" height="1.23"/><rect y="4.92" width="24" height="1.23"/><rect y="7.38" width="24" height="1.23"/><rect y="9.85" width="24" height="1.23"/><rect y="12.31" width="24" height="1.23"/><rect y="14.77" width="24" height="1.23"/></g><rect width="10.5" height="8.62" fill="#3c3b6e"/><g fill="#ffffff"><circle cx="2" cy="2" r="0.55"/><circle cx="4.5" cy="2" r="0.55"/><circle cx="7" cy="2" r="0.55"/><circle cx="9" cy="2" r="0.55"/><circle cx="3.2" cy="4.2" r="0.55"/><circle cx="5.7" cy="4.2" r="0.55"/><circle cx="8.2" cy="4.2" r="0.55"/><circle cx="2" cy="6.4" r="0.55"/><circle cx="4.5" cy="6.4" r="0.55"/><circle cx="7" cy="6.4" r="0.55"/><circle cx="9" cy="6.4" r="0.55"/></g></svg>`,
  de: `<svg class="flag-svg" width="20" height="14" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="5.34" y="0" fill="#111111"/><rect width="24" height="5.34" y="5.33" fill="#dd0000"/><rect width="24" height="5.34" y="10.66" fill="#ffce00"/></svg>`,
}

export const LOCALES = [
  { code: 'pt', htmlLang: 'pt-BR', short: 'PT', label: 'Português' },
  { code: 'es', htmlLang: 'es', short: 'ES', label: 'Español' },
  { code: 'en', htmlLang: 'en', short: 'EN', label: 'English' },
  { code: 'de', htmlLang: 'de', short: 'DE', label: 'Deutsch' },
]

const TRANSLATIONS = {
  pt: {
    title: 'Luiz Gusttavo | Portfólio',
    metaDesc: 'Portfólio de Luiz Gusttavo, desenvolvedor web.',
    ui: {
      themeToggle: 'Alternar tema claro/escuro',
      langToggle: 'Selecionar idioma',
      talkToMe: 'Fale comigo',
      viewProjects: 'Ver projetos',
      aboutMe: 'Sobre mim',
      heroLabel: 'Apresentação',
      pillarsLabel: 'Pilares de atuação',
      domainsLabel: 'Áreas de domínio',
      aboutTitle: 'Sobre e Contato',
      languagesTitle: 'Idiomas & Base',
      showcaseTitle: 'Vitrine',
      showcaseSub: 'Projetos publicados. Filtre por habilidade ou procure pelo nome.',
      searchLabel: 'Buscar',
      searchPlaceholder: 'Nome ou descrição',
      allOption: 'Todas',
      clearFilters: 'Limpar',
      openProject: 'Abrir projeto',
      prevProject: 'Projeto anterior',
      nextProject: 'Próximo projeto',
      carouselRole: 'carrossel',
      carouselLabel: 'Projetos',
      goToProject: (name) => `Ir para ${name}`,
      imageOf: (k, total) => `Imagem ${k} de ${total}`,
      shotAlt: (k, name) => `Captura ${k} de ${name}`,
      openLabel: (name) => `Abrir ${name}`,
      emptyShowcase: 'Nenhum projeto com essa habilidade.',
      experienceTitle: 'Experiência',
      educationTitle: 'Formação',
      ctaLabel: 'Contato',
      ctaHeading: 'Vamos construir algo juntos?',
      ctaSub: 'Aberto a projetos, automações e oportunidades full-stack — do front-end à infraestrutura em nuvem.',
      sendEmail: 'Enviar e-mail',
      statusValue: 'aberto',
      backToTop: 'Voltar ao topo ↑',
      photoAlt: `Foto de ${profile.name}`,
      portraitAria: `Retrato de ${profile.name} em pontilhado`,
    },
    role: profile.role,
    bio: profile.bio,
    nav,
    proofCards: [
      {
        title: 'Web End-to-End',
        text: 'Interfaces em React e Next.js integradas a APIs Node.js e FastAPI.',
      },
      {
        title: 'Automação & RPA',
        text: 'Python, C# e UiPath para extração de dados, OCR e fluxos críticos.',
      },
      {
        title: 'Cloud & Telemetria',
        text: 'Docker, AWS e pipelines contínuos para arquiteturas escaláveis.',
      },
    ],
    stats,
    about,
    languages,
    skillGroups: skills.map((g) => g.group),
    showcaseDescriptions: showcase.map((p) => p.description),
    experience,
    education,
  },

  es: {
    title: 'Luiz Gusttavo | Portafolio',
    metaDesc: 'Portafolio de Luiz Gusttavo, desarrollador web full-stack.',
    ui: {
      themeToggle: 'Alternar tema claro/oscuro',
      langToggle: 'Seleccionar idioma',
      talkToMe: 'Contáctame',
      viewProjects: 'Ver proyectos',
      aboutMe: 'Sobre mí',
      heroLabel: 'Presentación',
      pillarsLabel: 'Pilares de trabajo',
      domainsLabel: 'Áreas de dominio',
      aboutTitle: 'Sobre mí y Contacto',
      languagesTitle: 'Idiomas y Base',
      showcaseTitle: 'Proyectos',
      showcaseSub: 'Proyectos publicados. Filtra por tecnología o busca por nombre.',
      searchLabel: 'Buscar',
      searchPlaceholder: 'Nombre o descripción',
      allOption: 'Todas',
      clearFilters: 'Limpiar',
      openProject: 'Abrir proyecto',
      prevProject: 'Proyecto anterior',
      nextProject: 'Siguiente proyecto',
      carouselRole: 'carrusel',
      carouselLabel: 'Proyectos',
      goToProject: (name) => `Ir a ${name}`,
      imageOf: (k, total) => `Imagen ${k} de ${total}`,
      shotAlt: (k, name) => `Captura ${k} de ${name}`,
      openLabel: (name) => `Abrir ${name}`,
      emptyShowcase: 'Ningún proyecto con esa tecnología.',
      experienceTitle: 'Experiencia',
      educationTitle: 'Formación',
      ctaLabel: 'Contacto',
      ctaHeading: '¿Construimos algo juntos?',
      ctaSub: 'Abierto a proyectos, automatizaciones y oportunidades full-stack — del front-end a la infraestructura en la nube.',
      sendEmail: 'Enviar correo',
      statusValue: 'abierto',
      backToTop: 'Volver arriba ↑',
      photoAlt: `Foto de ${profile.name}`,
      portraitAria: `Retrato de ${profile.name} en puntillismo`,
    },
    role: 'Full-Stack Developer',
    bio: 'Creo soluciones web end-to-end, automatizaciones e integraciones de sistemas. Del front-end a la infraestructura, con foco en arquitecturas escalables.',
    nav: [
      { label: 'Sobre mí', href: '#sobre' },
      { label: 'Proyectos', href: '#vitrine' },
      { label: 'Experiencia', href: '#experiencia' },
      { label: 'Formación', href: '#formacao' },
    ],
    proofCards: [
      {
        title: 'Web End-to-End',
        text: 'Interfaces en React y Next.js integradas con APIs en Node.js y FastAPI.',
      },
      {
        title: 'Automatización & RPA',
        text: 'Python, C# y UiPath para extracción de datos, OCR y flujos críticos.',
      },
      {
        title: 'Cloud & Telemetría',
        text: 'Docker, AWS y pipelines continuos para arquitecturas escalables.',
      },
    ],
    stats: [
      { value: '3+', label: 'Años de experiencia corporativa' },
      { value: '04', label: 'Proyectos en vitrina' },
      { value: '31', label: 'Cursos en Alura' },
    ],
    about:
      'Desarrollador Full-Stack enfocado en soluciones web end-to-end, automatización (RPA) e integraciones. Experiencia corporativa en datos e inteligencia de mercado, con Cloud/DevOps para arquitecturas escalables.',
    languages: ['Portugués — Nativo', 'Inglés — Básico', 'Licencia B (Autos)'],
    skillGroups: [
      'Automatización y Programación',
      'Desarrollo Web',
      'Bases de Datos',
      'Cloud e Infraestructura',
      'UI/UX Design',
    ],
    showcaseDescriptions: [
      'Hub de automatización asíncrono: plataforma multi-tenant en la nube que orquesta procesos automatizados en servidores dedicados, con control de ciclo de vida (iniciar, pausar, editar parámetros) y monitoreo en tiempo real.',
      'Forma sencilla de consumir la API de Spotify: al iniciar sesión, devuelve las canciones más escuchadas por el usuario.',
      'Plataforma de web analytics open source, al estilo de Vercel Analytics y PostHog: basta con pegar el script en el sitio. Recolección asíncrona de navegación y paneles con métricas de visitas, conversión y estabilidad.',
      'Landing page ficticia para un producto conceptual de autos eléctricos, creada para demostrar dominio en la construcción de páginas de alto impacto.',
    ],
    experience: [
      {
        period: 'Ago 2025 — Actual',
        role: 'Desarrollador — Inteligencia de Mercado',
        company: 'Grupo Inova · John Deere',
        points: [
          'WebApps en Node.js (Express) y React.js para democratizar y escalar con seguridad el uso de herramientas internas de inteligencia de mercado.',
          'Rutinas de backend (Python/C#) para extracción, tratamiento masivo y transformación de datos corporativos consumiendo APIs RESTful y Webhooks.',
          'Hiperautomatización (RPA) y procesamiento de imágenes/documentos con OCR, aumentando la eficiencia en rutinas críticas.',
        ],
      },
      {
        period: 'Nov 2022 — 2025',
        role: 'Asistente de Telemetría — Agricultura de Precisión',
        company: 'Grupo Inova · John Deere',
        points: [
          'Ingesta y análisis continuo de datos IoT de equipos de agricultura de precisión, generando oportunidades de optimización y reducción de costos.',
          'Scripts en Python y C# para automatización de interfaces web y rutinas corporativas.',
          'Procesos en segundo plano para validación continua de la salud de los equipos de telemetría.',
        ],
      },
      {
        period: '6 meses',
        role: 'Practicante de Telemetría — Agricultura de Precisión',
        company: 'Grupo Inova · John Deere',
        points: [
          'Robots y scripts en Python para procesar reglas de negocio y enviar alertas y correos corporativos.',
          'Consumo de APIs de telemetría para monitorear rendimiento y anticipar fallos sistémicos.',
        ],
      },
    ],
    education: [
      { title: 'Análisis y Desarrollo de Sistemas', place: 'FIAP', note: 'En curso · Educación Superior' },
      { title: 'Técnico en Mecatrónica', place: 'Centro 4.0 · Senai Euvaldo Lodi', note: 'Formación Técnica' },
      { title: 'Alura · 31 cursos', place: 'Front-End, Back-End, DevOps, Data Science', note: 'Cursos relevantes' },
      { title: 'OneBitCode', place: 'FullStack Developer', note: 'Cursos relevantes' },
    ],
  },

  en: {
    title: 'Luiz Gusttavo | Portfolio',
    metaDesc: 'Portfolio of Luiz Gusttavo, Full-Stack Web Developer.',
    ui: {
      themeToggle: 'Toggle light/dark theme',
      langToggle: 'Select language',
      talkToMe: 'Contact me',
      viewProjects: 'View projects',
      aboutMe: 'About me',
      heroLabel: 'Introduction',
      pillarsLabel: 'Core engineering pillars',
      domainsLabel: 'Technical domains',
      aboutTitle: 'About & Contact',
      languagesTitle: 'Languages & Base',
      showcaseTitle: 'Showcase',
      showcaseSub: 'Published projects. Filter by skill or search by name.',
      searchLabel: 'Search',
      searchPlaceholder: 'Name or description',
      allOption: 'All',
      clearFilters: 'Clear',
      openProject: 'Open project',
      prevProject: 'Previous project',
      nextProject: 'Next project',
      carouselRole: 'carousel',
      carouselLabel: 'Projects',
      goToProject: (name) => `Go to ${name}`,
      imageOf: (k, total) => `Image ${k} of ${total}`,
      shotAlt: (k, name) => `Screenshot ${k} of ${name}`,
      openLabel: (name) => `Open ${name}`,
      emptyShowcase: 'No project matches that skill.',
      experienceTitle: 'Experience',
      educationTitle: 'Education',
      ctaLabel: 'Contact',
      ctaHeading: "Let's build something together?",
      ctaSub: 'Open to projects, automations, and full-stack opportunities — from front-end to cloud infrastructure.',
      sendEmail: 'Send email',
      statusValue: 'open',
      backToTop: 'Back to top ↑',
      photoAlt: `Photo of ${profile.name}`,
      portraitAria: `Dithered portrait of ${profile.name}`,
    },
    role: 'Full-Stack Developer',
    bio: 'I build end-to-end web solutions, automations, and system integrations. From front-end to infrastructure, focused on scalable architectures.',
    nav: [
      { label: 'About & Contact', href: '#sobre' },
      { label: 'Showcase', href: '#vitrine' },
      { label: 'Experience', href: '#experiencia' },
      { label: 'Education', href: '#formacao' },
    ],
    proofCards: [
      {
        title: 'End-to-End Web',
        text: 'React and Next.js interfaces integrated with Node.js and FastAPI services.',
      },
      {
        title: 'Automation & RPA',
        text: 'Python, C#, and UiPath for data extraction, OCR, and critical workflows.',
      },
      {
        title: 'Cloud & Telemetry',
        text: 'Docker, AWS, and continuous pipelines for scalable architectures.',
      },
    ],
    stats: [
      { value: '3+', label: 'Years of corporate experience' },
      { value: '04', label: 'Featured projects' },
      { value: '31', label: 'Courses on Alura' },
    ],
    about:
      'Full-Stack developer focused on end-to-end web solutions, automation (RPA), and system integrations. Corporate background in data and market intelligence, combining Cloud/DevOps for scalable architectures.',
    languages: ['Portuguese — Native', 'English — Basic', 'Driver License B'],
    skillGroups: [
      'Automation & Programming',
      'Web Development',
      'Databases',
      'Cloud & Infrastructure',
      'UI/UX Design',
    ],
    showcaseDescriptions: [
      'Asynchronous automation hub: a multi-tenant cloud platform that orchestrates automated processes on dedicated servers, with full lifecycle control (start, pause, edit parameters) and real-time status monitoring.',
      'A straightforward way to consume the Spotify API: after signing in, it fetches and displays the user’s most listened tracks.',
      'Open-source web analytics platform inspired by Vercel Analytics and PostHog: just drop the script into any site. Asynchronous navigation tracking and dashboards for traffic, conversion, and stability metrics.',
      'Concept landing page for a fictional electric vehicle product, crafted to showcase crisp single-page design and front-end execution.',
    ],
    experience: [
      {
        period: 'Aug 2025 — Present',
        role: 'Developer — Market Intelligence',
        company: 'Grupo Inova · John Deere',
        points: [
          'Node.js (Express) and React.js web apps to securely scale and democratize internal market intelligence tools.',
          'Backend routines in Python/C# for large-scale extraction, cleansing, and transformation of corporate data via RESTful APIs and Webhooks.',
          'Hyperautomation (RPA) and image/document OCR processing to boost efficiency across mission-critical operations.',
        ],
      },
      {
        period: 'Nov 2022 — 2025',
        role: 'Telemetry Assistant — Precision Agriculture',
        company: 'Grupo Inova · John Deere',
        points: [
          'Continuous ingestion and analysis of IoT telemetry data from precision agriculture machinery, driving optimization and cost savings.',
          'Python and C# scripts automating web interfaces and corporate workflows.',
          'Background validation routines continuously monitoring telemetry hardware health.',
        ],
      },
      {
        period: '6 months',
        role: 'Telemetry Intern — Precision Agriculture',
        company: 'Grupo Inova · John Deere',
        points: [
          'Python bots and scripts processing business rules and dispatching automated alerts and corporate emails.',
          'Telemetry API integrations to track performance and anticipate systemic failures.',
        ],
      },
    ],
    education: [
      { title: 'Systems Analysis and Development', place: 'FIAP', note: 'In progress · Higher Education' },
      { title: 'Mechatronics Technician', place: 'Centro 4.0 · Senai Euvaldo Lodi', note: 'Technical Degree' },
      { title: 'Alura · 31 courses', place: 'Front-End, Back-End, DevOps, Data Science', note: 'Relevant courses' },
      { title: 'OneBitCode', place: 'FullStack Developer', note: 'Relevant courses' },
    ],
  },

  de: {
    title: 'Luiz Gusttavo | Portfolio',
    metaDesc: 'Portfolio von Luiz Gusttavo, Full-Stack-Webentwickler.',
    ui: {
      themeToggle: 'Helles/dunkles Design umschalten',
      langToggle: 'Sprache auswählen',
      talkToMe: 'Kontakt',
      viewProjects: 'Projekte ansehen',
      aboutMe: 'Über mich',
      heroLabel: 'Vorstellung',
      pillarsLabel: 'Kompetenzbereiche',
      domainsLabel: 'Fachgebiete',
      aboutTitle: 'Über mich & Kontakt',
      languagesTitle: 'Sprachen & Standort',
      showcaseTitle: 'Projekte',
      showcaseSub: 'Veröffentlichte Projekte. Nach Technologie filtern oder per Namen suchen.',
      searchLabel: 'Suchen',
      searchPlaceholder: 'Name oder Beschreibung',
      allOption: 'Alle',
      clearFilters: 'Zurücksetzen',
      openProject: 'Projekt öffnen',
      prevProject: 'Vorheriges Projekt',
      nextProject: 'Nächstes Projekt',
      carouselRole: 'Karussell',
      carouselLabel: 'Projekte',
      goToProject: (name) => `Zu ${name} wechseln`,
      imageOf: (k, total) => `Bild ${k} von ${total}`,
      shotAlt: (k, name) => `Ansicht ${k} von ${name}`,
      openLabel: (name) => `${name} öffnen`,
      emptyShowcase: 'Kein Projekt mit dieser Technologie gefunden.',
      experienceTitle: 'Erfahrung',
      educationTitle: 'Ausbildung',
      ctaLabel: 'Kontakt',
      ctaHeading: 'Wollen wir etwas zusammen bauen?',
      ctaSub: 'Offen für Projekte, Automatisierungen und Full-Stack-Möglichkeiten — vom Frontend bis zur Cloud-Infrastruktur.',
      sendEmail: 'E-Mail senden',
      statusValue: 'offen',
      backToTop: 'Nach oben ↑',
      photoAlt: `Foto von ${profile.name}`,
      portraitAria: `Gerastertes Porträt von ${profile.name}`,
    },
    role: 'Full-Stack Developer',
    bio: 'Ich entwickle End-to-End-Weblösungen, Automatisierungen und Systemintegrationen. Vom Frontend bis zur Infrastruktur mit Fokus auf skalierbare Architekturen.',
    nav: [
      { label: 'Über mich', href: '#sobre' },
      { label: 'Projekte', href: '#vitrine' },
      { label: 'Erfahrung', href: '#experiencia' },
      { label: 'Ausbildung', href: '#formacao' },
    ],
    proofCards: [
      {
        title: 'Web End-to-End',
        text: 'React- und Next.js-Oberflächen angebunden an Node.js- und FastAPI-APIs.',
      },
      {
        title: 'Automatisierung & RPA',
        text: 'Python, C# und UiPath für Datenextraktion, OCR und kritische Abläufe.',
      },
      {
        title: 'Cloud & Telemetrie',
        text: 'Docker, AWS und kontinuierliche Pipelines für skalierbare Architekturen.',
      },
    ],
    stats: [
      { value: '3+', label: 'Jahre Berufserfahrung' },
      { value: '04', label: 'Projekte im Showcase' },
      { value: '31', label: 'Kurse bei Alura' },
    ],
    about:
      'Full-Stack-Entwickler mit Fokus auf End-to-End-Weblösungen, Prozessautomatisierung (RPA) und Systemintegrationen. Berufserfahrung in Daten- und Marktintelligenz sowie Cloud/DevOps für skalierbare Architekturen.',
    languages: ['Portugiesisch — Muttersprache', 'Englisch — Grundkenntnisse', 'Führerschein Klasse B'],
    skillGroups: [
      'Automatisierung & Programmierung',
      'Webentwicklung',
      'Datenbanken',
      'Cloud & Infrastruktur',
      'UI/UX Design',
    ],
    showcaseDescriptions: [
      'Asynchroner Automatisierungs-Hub: mandantenfähige Cloud-Plattform zur Orchestrierung automatisierter Prozesse auf dedizierten Servern mit voller Lebenszyklus-Steuerung (Starten, Pausieren, Parameter anpassen) und Echtzeit-Monitoring.',
      'Einfache Nutzung der Spotify-API: Nach dem Login werden die meistgehörten Titel des Nutzers übersichtlich dargestellt.',
      'Open-Source-Web-Analytics-Plattform nach dem Vorbild von Vercel Analytics und PostHog: einfach das Skript einbinden. Asynchrone Erfassung und Dashboards für Besuche, Konversion und Stabilität.',
      'Konzept-Landingpage für ein fiktives Elektroauto-Produkt zur Demonstration moderner One-Page-Entwicklung.',
    ],
    experience: [
      {
        period: 'Aug 2025 — Heute',
        role: 'Entwickler — Market Intelligence',
        company: 'Grupo Inova · John Deere',
        points: [
          'Web-Apps mit Node.js (Express) und React.js zur sicheren Skalierung interner Market-Intelligence-Werkzeuge.',
          'Backend-Routinen in Python/C# zur Extraktion, Aufbereitung und Transformation großer Unternehmensdaten über REST-APIs und Webhooks.',
          'Hyperautomatisierung (RPA) sowie Bild- und Dokumentenverarbeitung mit OCR zur Effizienzsteigerung kritischer Prozesse.',
        ],
      },
      {
        period: 'Nov 2022 — 2025',
        role: 'Telemetrie-Assistent — Präzisionslandwirtschaft',
        company: 'Grupo Inova · John Deere',
        points: [
          'Kontinuierliche Erfassung und Analyse von IoT-Daten aus Landmaschinen zur Optimierung und Kostensenkung.',
          'Python- und C#-Skripte zur Automatisierung von Weboberflächen und Unternehmensabläufen.',
          'Hintergrundprozesse zur laufenden Zustandsprüfung der Telemetrie-Hardware.',
        ],
      },
      {
        period: '6 Monate',
        role: 'Telemetrie-Praktikant — Präzisionslandwirtschaft',
        company: 'Grupo Inova · John Deere',
        points: [
          'Python-Bots und Skripte zur Verarbeitung von Geschäftsregeln sowie zum automatischen Versand von Warnmeldungen und E-Mails.',
          'Anbindung von Telemetrie-APIs zur Leistungsüberwachung und frühzeitigen Fehlererkennung.',
        ],
      },
    ],
    education: [
      { title: 'Systemanalyse und -entwicklung', place: 'FIAP', note: 'Laufend · Hochschulstudium' },
      { title: 'Mechatronik-Techniker', place: 'Centro 4.0 · Senai Euvaldo Lodi', note: 'Technische Ausbildung' },
      { title: 'Alura · 31 Kurse', place: 'Front-End, Back-End, DevOps, Data Science', note: 'Relevante Kurse' },
      { title: 'OneBitCode', place: 'FullStack Developer', note: 'Relevante Kurse' },
    ],
  },
}

export function getSavedLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (saved && TRANSLATIONS[saved]) return saved
  } catch {
    /* armazenamento bloqueado */
  }
  return 'pt'
}

export function saveLang(code) {
  try {
    localStorage.setItem('lang', code)
  } catch {
    /* armazenamento bloqueado */
  }
}

export function getContent(lang) {
  const code = TRANSLATIONS[lang] ? lang : 'pt'
  const tr = TRANSLATIONS[code]
  const locale = LOCALES.find((l) => l.code === code) || LOCALES[0]

  return {
    code,
    locale,
    title: tr.title,
    metaDesc: tr.metaDesc,
    ui: tr.ui,
    profile: { ...profile, role: tr.role, bio: tr.bio },
    nav: tr.nav,
    proofCards: tr.proofCards,
    stats: tr.stats,
    about: tr.about,
    languages: tr.languages,
    contacts,
    skills: skills.map((g, idx) => ({
      id: g.group,
      group: tr.skillGroups[idx] || g.group,
      items: g.items,
    })),
    showcase: showcase.map((p, idx) => ({
      ...p,
      description: tr.showcaseDescriptions[idx] || p.description,
    })),
    experience: tr.experience,
    education: tr.education,
  }
}
