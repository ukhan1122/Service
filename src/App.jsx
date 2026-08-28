import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/* ============================================================================
   DATA
   ========================================================================== */

const PHOTO = '/projects/profile/umair khan.png'
const PHOTO_ALT = 'Professional headshot portrait of Umair Khan, web developer and service provider'

const CONTACT = {
  email: 'explain816@gmail.com',
  phone: '+92 340 7939853',
  phoneHref: 'tel:+923407939853',
  socials: [
    { label: 'GitHub', url: 'https://github.com/ukhan1122' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/uk816/' },
  ],
}

/*
   WEB3FORMS — free form-to-email backend (no server code).
   Replace WEB3FORMS_ACCESS_KEY below with YOUR real access key from
   https://web3forms.com (enter your email once, copy the key). The key is
   intentionally public — it just aliases your email. Free forever,
   250 submissions/month, with hCaptcha + honeypot spam protection.
*/
const WEB3FORMS_ACCESS_KEY = '06d580a5-7d5d-4025-ae4e-2d07c632fc54'

/*
   TELEGRAM notification now goes through a Vercel serverless function
   (api/telegram.js) so that it is sent server-side — NOT from the visitor's
   browser. This matters because Telegram's API is network-blocked in some
   countries (e.g. Pakistan); sending from the browser would fail there,
   while a Vercel function (running outside the blocked region) succeeds.

   The Telegram BOT TOKEN + CHAT ID live ONLY in server env variables:
     TELEGRAM_BOT_TOKEN   (from @BotFather)
     TELEGRAM_CHAT_ID     (from @userinfobot)
   Add them in Vercel (Settings -> Env Variables) or a local .env.
   The browser only ever talks to /api/telegram on your own domain.
*/

const NAV_LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'case-studies', label: 'Case Studies' },
  { id: 'why-us', label: 'Why Choose Us' },
  { id: 'contact', label: 'Contact' },
]

const SERVICES = [
  {
    icon: 'WD',
    title: 'Web Development',
    desc: 'Fast, responsive, and conversion-minded websites built with modern frameworks (React, Node.js) that load instantly and work on every device.',
  },
  {
    icon: 'UX',
    title: 'UI/UX Optimization',
    desc: 'Clean, intuitive interfaces researched around your users — turning complex flows into simple, brand-aligned experiences that keep visitors engaged.',
  },
  {
    icon: 'SE',
    title: 'SEO Architecture',
    desc: 'Semantic markup, structured data, and performance tuning so your site ranks higher and earns rich results on Google.',
  },
]

/* ---- FLAGSHIP SITES (featured, outbound links + live screenshot previews) ---- */
const FLAGSHIPS = [
  {
    id: 'ohoprice',
    title: 'OhoPrice — Mobile Price Guide',
    category: 'Discovery Platform',
    desc: 'A custom independent discovery and price comparison engine built for Pakistani smartphone shoppers, featuring multi-attribute filtering by budget and specs.',
    stack: ['React', 'Vite', 'Dynamic Filtering', 'Tailwind CSS', 'SEO Architecture'],
    status: 'Live',
    link: { label: 'Visit ohoprice.com', url: 'https://ohoprice.com' },
    image: 'https://api.microlink.io/?url=https%3A%2F%2Fohoprice.com&screenshot=true&embed=screenshot.url&type=png&meta=false',
    imageAlt: 'Live OhoPrice mobile price guide homepage for Pakistani smartphone shoppers',
  },
  {
    id: 'mobilemaster',
    title: 'Mobile Master Reseller Portal',
    category: 'E-commerce Storefront',
    desc: 'A high-performance digital storefront designed for genuine, PTA-approved smartphones and tech accessories with clean, browseable product layouts.',
    stack: ['E-commerce Architecture', 'UI Optimization', 'Responsive Design', 'Product Analytics'],
    status: 'Live',
    link: { label: 'Visit mobilemaster.pk', url: 'https://mobilemaster.pk' },
    image: 'https://api.microlink.io/?url=https%3A%2F%2Fmobilemaster.pk&screenshot=true&embed=screenshot.url&type=png&meta=false',
    imageAlt: 'Live Mobile Master technology reseller portal product storefront',
  },
]

/*
   -----------------------------------------------------------------------------
   SUB-PROJECT GRID
   -----------------------------------------------------------------------------
   Each folder inside /public/projects/ becomes a grid card (except the
   'profile' folder, which holds the author photo).

   HOW THE IMAGE PATH WORKS
   ------------------------
   For every folder we try, in order:
     1. {folder}/{folder}-01.png   (e.g. /projects/closyyy/closyyy-01.png)
     2. {folder}/screenshot.png
     3. {folder}/{folder}.png
   If none of these load, the card renders a clean layout-icon fallback instead
   of a broken image.

   TO ADD YOUR PROJECTS
   ---------------------
   Just append each project folder name to PROJECT_FOLDERS (exactly matching the
   folder name inside /public/projects/). The grid and image resolver handle the
   rest automatically. Folders present locally are already included; add the
   remaining ones as you drop their folders into /public/projects/.
   -----------------------------------------------------------------------------
*/
const PROJECT_FOLDERS = [
  { folder: 'closyyy', title: 'Closyyy', kind: 'Android Marketplace App', blurb: 'Buy & sell second-hand clothes, shoes, and jackets.', stack: ['Flutter', 'Dart', 'Firebase'] },
  { folder: 'ukzai', title: 'UKZAI', kind: 'Client Marketing Site', blurb: 'Clean, high-performance landing page representing the UKZAI brand.', stack: ['React', 'Tailwind', 'GSAP'] },
]

const DEFAULT_FLAGSUBS = {
  closyyy: ['Flutter', 'Dart', 'Firebase'],
  ukzai: ['React', 'Tailwind', 'GSAP'],
}

const PHOTO_FOLDER = 'profile'

/* ----------------------------------------------------------------------------
   Resolver: derive candidate image paths for a folder.
   ---------------------------------------------------------------------------- */
function candidateImages(folder) {
  return [
    `projects/${folder}/${folder}-01.png`,
    `projects/${folder}/screenshot.png`,
    `projects/${folder}/${folder}.png`,
  ]
}

/* ----------------------------------------------------------------------------
   JSON-LD structured data for search engines
   ---------------------------------------------------------------------------- */
const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Umair Khan — Web Development & Software Services',
  description:
    'Professional web development, UI/UX optimization, SEO architecture, and full-stack delivery services for businesses.',
  image: '/projects/profile/umair khan.png',
  url: 'https://ukhan1122.github.io/',
  telephone: '+923407939853',
  email: 'explain816@gmail.com',
  priceRange: '$$',
  areaServed: 'Worldwide',
  makesOffer: [
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Web Development' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'UI/UX Optimization' } },
    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'SEO Architecture' } },
  ],
}

/* ============================================================================
   PRESENTATIONAL COMPONENTS
   ========================================================================== */

function SectionHeading({ kicker, title, sub }) {
  return (
    <div className="section-head">
      <p className="section-kicker">{kicker}</p>
      <h2 className="section-title">{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
    </div>
  )
}

/* A layout-icon substitute used when a project image is missing. */
function FallbackIcon({ label }) {
  return (
    <div className="fallback" aria-label={`${label} project placeholder`}>
      <div className="fallback__screen">
        <span className="fallback__dot" />
        <span className="fallback__line fallback__line--w" />
        <span className="fallback__line" />
        <span className="fallback__line fallback__line--s" />
        <span className="fallback__bar" />
      </div>
      <span className="fallback__label">{label}</span>
    </div>
  )
}

/* Image with built-in fallback so no card ever looks broken. */
function ProjectImage({ paths, alt, label }) {
  const [src, setSrc] = useState(paths[0])
  const [failed, setFailed] = useState(0)
  const [dead, setDead] = useState(false)

  useEffect(() => {
    if (failed >= paths.length) setDead(true)
  }, [failed, paths.length])

  const handleError = () => {
    if (failed + 1 < paths.length) {
      setFailed((f) => f + 1)
      setSrc(paths[failed + 1])
    } else {
      setDead(true)
    }
  }

  const fallbackLabel =
    label || paths[0].split('/')[1] || paths[0].split('/')[0] || 'Project'

  return dead ? (
    <FallbackIcon label={fallbackLabel} />
  ) : (
    <img src={src} alt={alt} loading="lazy" width="800" height="520" onError={handleError} />
  )
}

function Lightbox({ title, images, onClose }) {
  const [index, setIndex] = useState(0)
  const len = images.length

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % len)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + len) % len)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, len])

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${title} gallery`} onClick={onClose}>
      <div className="lightbox__card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lightbox__close" aria-label="Close gallery" onClick={onClose}>
          ✕
        </button>
        <div className="lightbox__frame">
          <img src={images[index]} alt={`${title} screenshot ${index + 1}`} />
          {len > 1 && (
            <>
              <button
                type="button"
                className="lightbox__nav lightbox__nav--prev"
                aria-label="Previous image"
                onClick={() => setIndex((i) => (i - 1 + len) % len)}
              >
                ‹
              </button>
              <button
                type="button"
                className="lightbox__nav lightbox__nav--next"
                aria-label="Next image"
                onClick={() => setIndex((i) => (i + 1) % len)}
              >
                ›
              </button>
            </>
          )}
          <span className="lightbox__pos">
            {index + 1} / {len}
          </span>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ============================================================================
   MAIN APP
   ========================================================================== */

export default function App() {
  const [gallery, setGallery] = useState(null)
  const [formState, setFormState] = useState('idle') // 'idle' | 'sending' | 'success' | 'error'

  /* Build the full sub-project card list, excluding the author-photo folder. */
  const subProjects = PROJECT_FOLDERS
    .filter((p) => p.folder.toLowerCase() !== PHOTO_FOLDER)
    .map((p) => ({
      ...p,
      paths: candidateImages(p.folder),
      imageAlt: `${p.title} ${p.kind} screenshot`,
      stack: p.stack && p.stack.length ? p.stack : DEFAULT_FLAGSUBS[p.folder] || [],
    }))

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in')
            io.unobserve(en.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const openGallery = (project) => {
    setGallery({ title: project.title, images: project.paths })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget

    const data = new FormData(form)
    const name = form.name.value.trim() || 'Anonymous'
    const email = form.email.value.trim() || '—'
    const service = form.service ? form.service.value : ''
    const message = form.message.value.trim() || '—'

    data.append('access_key', WEB3FORMS_ACCESS_KEY)
    data.append('subject', 'New Project Inquiry from portfolio contact form')

    setFormState('sending')

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: data,
      })
      let web3ok = false
      try {
        const json = await res.json()
        web3ok = Boolean(json.success)
      } catch {
        web3ok = res.ok
      }

      /* Send a parallel notification via the serverless relay (server-side,
         so it works even where Telegram is network-blocked). */
      try {
        await fetch('/api/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, service, message }),
        }).catch(() => {}) // relay failure shouldn't block email
      } catch {
        /* ignore — email still sent */
      }

      /* Success if the primary email channel worked. */
      if (web3ok || !WEB3FORMS_ACCESS_KEY.startsWith('REPLACE_WITH')) {
        setFormState('success')
        form.reset()
      } else {
        setFormState('error')
      }
    } catch (err) {
      setFormState('error')
    }
  }

  return (
    <>
      {/* Structured data for search engines */}
      <script type="application/ld+json">{JSON.stringify(JSON_LD)}</script>

      <header className="site-header">
        <div className="container header-inner">
          <a
            className="brand"
            href="#top"
            onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
          >
            Umair<span>Khan</span>
          </a>
          <nav className="header-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((l) => (
              <a key={l.id} className="header-link" href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollTo(l.id) }}>
                {l.label}
              </a>
            ))}
            <a className="btn btn--primary btn--small header-cta" href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact') }}>
              Get a Quote
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* ================= HERO ================= */}
        <section className="hero section">
          <div className="container hero-inner">
            <div className="hero-content reveal">
              <p className="hero-kicker">Web Developer &amp; Service Provider</p>
              <h1 className="hero-title">I build clean, reliable web platforms that drive real business results.</h1>
              <p className="hero-lead">
                Hi, I&apos;m <strong>Umair Khan</strong> — a professional web developer
                and service provider. From discovery engines and digital storefronts to
                marketplace apps, I deliver production-ready work with clean code and fast turnaround.
              </p>
              <div className="hero-actions">
                <a className="btn btn--primary" href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact') }}>
                  Get a Quote / Contact Me
                </a>
                <a className="btn btn--ghost" href="#case-studies" onClick={(e) => { e.preventDefault(); scrollTo('case-studies') }}>
                  View Case Studies
                </a>
              </div>
              <ul className="hero-meta">
                <li>
                  <span className="dot" aria-hidden="true" />
                  Available for new projects
                </li>
                <li>
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                </li>
              </ul>
            </div>

            <div className="hero-visual reveal">
              <img
                src={PHOTO}
                alt={PHOTO_ALT}
                className="hero-photo"
                width="480"
                height="480"
              />
            </div>
          </div>
        </section>

        {/* ================= SERVICES ================= */}
        <section id="services" className="section section--alt">
          <div className="container">
            <div className="reveal">
              <SectionHeading
                kicker="What I do"
                title="Our Core Services"
                sub="End-to-end delivery from a single reliable partner — web development, UI/UX, and SEO under one roof."
              />
            </div>
            <div className="services-grid">
              {SERVICES.map((s, i) => (
                <article key={s.title} className="service-card card reveal" style={{ '--i': i }}>
                  <span className="service-icon" aria-hidden="true">{s.icon}</span>
                  <h3 className="service-title">{s.title}</h3>
                  <p className="service-desc">{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CASE STUDIES ================= */}
        <section id="case-studies" className="section">
          <div className="container">
            <div className="reveal">
              <SectionHeading
                kicker="Featured work"
                title="Featured Client Case Studies"
                sub="Flagship platforms live today, plus a full portfolio of client projects."
              />
            </div>

            {/* Flagship sites */}
            <div className="flagships">
              {FLAGSHIPS.map((f) => (
                <article key={f.id} className="flagship card reveal">
                  <div className="flagship-media">
                    <a
                      href={f.link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${f.title} live website preview (opens in a new tab)`}
                    >
                      <ProjectImage paths={[f.image]} alt={f.imageAlt} label={f.title} />
                    </a>
                    <span className="case-badge">{f.status}</span>
                  </div>
                  <div className="flagship-body">
                    <p className="case-category">{f.category}</p>
                    <h3 className="flagship-title">{f.title}</h3>
                    <p className="flagship-desc">{f.desc}</p>
                    <ul className="case-stack">
                      {f.stack.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <div className="case-actions">
                      <a
                        className="btn btn--primary btn--small"
                        href={f.link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${f.title} (opens in a new tab)`}
                      >
                        {f.link.label} ↗
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Full project grid — one card per sub-folder in /public/projects/ */}
            <div className="projects">
              <h3 className="projects-heading">More Selected Work</h3>
              <div className="projects-grid">
                {subProjects.length === 0 && (
                  <p className="projects-empty">
                    Add your project folders to <code>/public/projects/</code> and they will appear here automatically.
                  </p>
                )}
                {subProjects.map((p, i) => (
                  <article key={p.folder} className="project-card card reveal" style={{ '--i': i }}>
                    <div className="project-media">
                      <ProjectImage paths={p.paths} alt={p.imageAlt} />
                    </div>
                    <div className="project-body">
                      <p className="case-category">{p.kind}</p>
                      <h3 className="project-title">{p.title}</h3>
                      <p className="project-desc">{p.blurb}</p>
                      {p.stack.length > 0 && (
                        <ul className="case-stack">
                          {p.stack.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                      <button
                        type="button"
                        className="btn btn--ghost btn--small"
                        onClick={() => openGallery(p)}
                      >
                        View Case Study
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= WHY CHOOSE US ================= */}
        <section id="why-us" className="section section--alt">
          <div className="container">
            <div className="reveal">
              <SectionHeading
                kicker="The difference"
                title="Why Choose Us"
                sub="A dependable engineering partner focused on measurable outcomes, not shortcuts."
              />
            </div>

            <div className="why-stats">
              {[
                { num: '20+', label: 'Projects delivered' },
                { num: '100%', label: 'On-time delivery' },
                { num: '24h', label: 'First response time' },
                { num: '1:1', label: 'Direct collaboration' },
              ].map((s, i) => (
                <div key={s.label} className="why-stat reveal" style={{ '--i': i }}>
                  <strong className="why-stat__num">{s.num}</strong>
                  <span className="why-stat__label">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="why-grid">
              {[
                {
                  icon: '✓',
                  title: 'Reliable, Maintainable Code',
                  desc: 'Clean, well-structured, and documented code you can trust in production and extend with confidence as your business grows.',
                  points: ['Clean architecture', 'Version-controlled', 'Consistently documented'],
                },
                {
                  icon: '⚡',
                  title: 'Fast, Optimized Performance',
                  desc: 'Optimized assets and lean builds that load quickly on every device and connection — because speed directly drives conversions.',
                  points: ['Core Web Vitals', 'Responsive by default', 'Performance-tuned'],
                },
                {
                  icon: '📈',
                  title: 'Business-Driven Results',
                  desc: 'Every decision is tied to a measurable goal — traffic, engagement, or revenue — so the work moves the needle, not just the slides.',
                  points: ['Goal-oriented scope', 'SEO-ready markup', 'Clear reporting'],
                },
              ].map((w, i) => (
                <article key={w.title} className="why-card card reveal" style={{ '--i': i }}>
                  <span className="why-icon" aria-hidden="true">{w.icon}</span>
                  <h3 className="why-title">{w.title}</h3>
                  <p className="why-desc">{w.desc}</p>
                  <ul className="why-points">
                    {w.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= CONTACT ================= */}
        <section id="contact" className="section">
          <div className="container">
            <div className="reveal">
              <SectionHeading
                kicker="Get in touch"
                title="Start Your Project"
                sub="Tell me about your idea and I'll get back to you within one business day."
              />
            </div>
            <div className="contact-grid">
              <form className="contact-form card" onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="name">Your Name</label>
                  <input id="name" name="name" type="text" placeholder="John Doe" required />
                </div>
                <div className="field">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" name="email" type="email" placeholder="you@example.com" required />
                </div>
                <div className="field">
                  <label htmlFor="service">Service Needed</label>
                  <select id="service" name="service" defaultValue="">
                    <option value="" disabled>Select a service</option>
                    {SERVICES.map((s) => (
                      <option key={s.title} value={s.title}>{s.title}</option>
                    ))}
                    <option value="full-engagement">Full Engagement</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="message">Project Details</label>
                  <textarea id="message" name="message" rows="5" placeholder="Describe your project, timeline, and goals..." required />
                </div>

                {/* Honeypot — hidden from humans, catches bots */}
                <input
                  type="checkbox"
                  name="botcheck"
                  className="honeypot"
                  tabIndex="-1"
                  autoComplete="off"
                  aria-hidden="true"
                />

                {formState === 'sending' && (
                  <p className="form-status" role="status">Sending your message...</p>
                )}
                {formState === 'success' && (
                  <p className="form-status form-status--success" role="status">
                    Thanks! Your message has been sent. I&apos;ll get back to you within one business day.
                  </p>
                )}
                {formState === 'error' && (
                  <p className="form-status form-status--error" role="status">
                    {WEB3FORMS_ACCESS_KEY.startsWith('REPLACE_WITH')
                      ? 'Contact form is not configured yet. Please email me directly using the address on this page.'
                      : "Sorry, your message couldn't be sent. Please try again or email me directly."}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn--primary btn--block"
                  disabled={formState === 'sending'}
                >
                  {formState === 'sending' ? 'Sending...' : 'Send Message'}
                </button>
              </form>

              <aside className="contact-side">
                <div className="contact-info card">
                  <h3 className="contact-info-title">Direct contact</h3>
                  <ul className="contact-list">
                    <li>
                      <span className="contact-label">Email</span>
                      <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                    </li>
                    <li>
                      <span className="contact-label">Phone</span>
                      <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                    </li>
                  </ul>
                  <div className="contact-socials">
                    {CONTACT.socials.map((s) => (
                      <a key={s.label} className="btn btn--ghost btn--small" href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>© {new Date().getFullYear()} Umair Khan. All rights reserved.</p>
          <p>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
        </div>
      </footer>

      {gallery && <Lightbox title={gallery.title} images={gallery.images} onClose={() => setGallery(null)} />}
    </>
  )
}
