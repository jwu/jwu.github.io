const siteHost = new URL(document.currentScript.dataset.siteUrl, location.href).hostname
for (const link of document.links) {
  if (['http:', 'https:'].includes(link.protocol) &&
      link.hostname !== location.hostname && link.hostname !== siteHost) {
    link.classList.add('external')
  }
}

const root = document.documentElement
const toggle = document.querySelector('#theme')
toggle.hidden = false
toggle.setAttribute('aria-pressed', root.dataset.theme === 'dark')
toggle.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark'
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    toggle.querySelector('svg').animate([
      { transform: 'rotate(-65deg) scale(.7)' },
      { transform: 'rotate(0) scale(1)' }
    ], { duration: 650, easing: 'ease-out' })
  }
  root.dataset.theme = dark ? 'dark' : 'light'
  toggle.setAttribute('aria-pressed', dark)
  try { localStorage.theme = root.dataset.theme } catch {}
})

// Keep short headings at their designed size. Very long ones can scroll locally.
const headings = document.querySelectorAll('main :is(h1,h2,h3,h4,h5,h6)')
function fitHeadings() {
  for (const heading of headings) heading.style.removeProperty('font-size')
  const changes = []
  for (const heading of headings) {
    const width = heading.clientWidth
    if (!width || heading.scrollWidth <= width) continue
    const size = parseFloat(getComputedStyle(heading).fontSize)
    const fit = Math.floor(size * (width - 2) / heading.scrollWidth * 10) / 10
    changes.push([heading, Math.min(size, Math.max(13, fit))])
  }
  for (const [heading, size] of changes) heading.style.fontSize = size + 'px'
  const overflow = new Set(changes.filter(([heading]) => heading.scrollWidth > heading.clientWidth).map(([heading]) => heading))
  for (const heading of headings) heading.classList.toggle('heading-scroll', overflow.has(heading))
}
document.fonts.ready.then(fitHeadings)
let headingFrame
window.addEventListener('resize', () => {
  cancelAnimationFrame(headingFrame)
  headingFrame = requestAnimationFrame(fitHeadings)
})

const pager = document.querySelector('.devlog-pager')
if (pager) {
  document.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (event.defaultPrevented || event.isComposing || event.repeat ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.target.isContentEditable || event.target.closest('input, textarea, select, video, audio, [role="slider"]') ||
        document.querySelector('dialog[open]') || document.fullscreenElement) return

    const rel = event.key === 'ArrowLeft' ? 'prev' : 'next'
    const link = pager.querySelector(`a[rel="${rel}"]`)
    if (!link) return
    event.preventDefault()
    link.click()
  })
}

const search = document.querySelector('.study input[type="search"]')
if (search) {
  search.closest('label').hidden = false
  const groups = document.querySelectorAll('.featured, .series, .grid section')
  function filterWiki() {
    const words = search.value.toLowerCase().trim().split(/\s+/)
    let matches = 0
    for (const group of groups) {
      const title = group.querySelector('h2, h3').textContent
      let count = 0
      for (const link of group.querySelectorAll('a')) {
        const text = `${title} ${link.textContent} ${link.dataset.keywords}`.toLowerCase()
        link.hidden = !words.every(word => text.includes(word))
        if (!link.hidden) count++
      }
      group.hidden = !count
      matches += count
    }
    document.querySelector('.archive').hidden = !document.querySelector('.grid section:not([hidden])')
    document.querySelector('#empty').hidden = matches > 0
  }
  search.addEventListener('input', filterWiki)
  window.addEventListener('pageshow', filterWiki)
  document.addEventListener('keydown', event => {
    if (event.isComposing) return
    if (event.key === '/' && event.target !== search && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      search.focus()
    }
    if (event.key === 'Escape' && event.target === search) {
      search.value = ''
      filterWiki()
      search.blur()
    }
  })
}

if (location.pathname === '/' && location.hash === '#wiki') location.replace('/wiki/')
