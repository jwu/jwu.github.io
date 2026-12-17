(() => {
  const links = [...document.querySelectorAll('.shelf-links a')]
  const shelves = [...document.querySelectorAll('.shelf')]


  let marked = -1
  function markSection() {
    const top = links[0].parentElement.offsetHeight + 24
    let active = shelves.findLastIndex(section => section.getBoundingClientRect().top <= top)
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 1) active = shelves.length - 1
    const next = Math.max(active, 0)
    if (next === marked) return
    links[marked]?.removeAttribute('aria-current')
    links[next].setAttribute('aria-current', 'location')
    marked = next
  }
  addEventListener('scroll', markSection, { passive: true })
  addEventListener('resize', markSection)
  markSection()

  const mobile = matchMedia('(max-width:767px)')
  const music = document.querySelector('#shelf-s')
  const albums = [...music.querySelectorAll('.work')]
  const panel = music.querySelector('.track-panel')
  const row = music.querySelector('ol')
  row.style.setProperty('--slots', albums.length)
  let selected = -1
  let scrollFrame

  function stopCentering() {
    cancelAnimationFrame(scrollFrame)
  }
  row.addEventListener('pointerdown', stopCentering)
  row.addEventListener('wheel', stopCentering, {passive:true})

  function centerTrack(left) {
    stopCentering()
    const start = row.scrollLeft
    const end = Math.max(0, Math.min(left, row.scrollWidth - row.clientWidth))
    const duration = parseFloat(getComputedStyle(row).getPropertyValue('--track-ms')) || 0
    if (!duration || start === end) {
      row.scrollLeft = end
      return
    }
    let began
    function step(now) {
      began ??= now
      const t = Math.min(1, (now - began) / duration)
      // Match the sleeve's cubic-bezier(1/3, 0, 2/3, 1).
      row.scrollLeft = start + (end - start) * t * t * (3 - 2 * t)
      if (t < 1) scrollFrame = requestAnimationFrame(step)
    }
    scrollFrame = requestAnimationFrame(step)
  }

  function selectTrack(i, reveal = false) {
    const next = (i + albums.length) % albums.length
    const album = albums[next]
    if (selected === next && !reveal) return
    // Normalize the falloff so the row keeps its width even at either end.
    const weights = albums.map((_, j) => [2.7, 1.8, 1.35, 1.1][Math.abs(j - next)] ?? 1)
    const total = weights.reduce((sum, value) => sum + value, 0)
    // Keep equal layout slots. Translate and scale each sleeve without reflowing the row.
    let start = 0
    albums.forEach((cover, j) => {
      const sleeve = cover.parentElement
      const zoom = weights[j] * albums.length / total
      sleeve.style.setProperty('--shift', (start - j) * 100 + '%')
      sleeve.style.setProperty('--zoom', zoom)
      start += zoom
      sleeve.style.setProperty('--lift', ['-59%', '-17%', '-12%', '-7%'][Math.abs(j - next)] ?? '0%')
    })
    if (reveal) {
      const gap = parseFloat(getComputedStyle(row).columnGap)
      const strip = row.scrollWidth - gap * (albums.length - 1)
      const center = weights.slice(0, next).reduce((sum, value) => sum + value, weights[next] / 2)
      centerTrack(next * gap + strip * center / total - row.clientWidth / 2)
    }
    if (selected === next) return
    albums[selected]?.removeAttribute('aria-current')
    selected = next
    album.setAttribute('aria-current', 'true')
    panel.querySelector('.track-title').textContent = album.querySelector('strong').textContent
    panel.querySelector('.track-title').href = album.dataset.source
    panel.querySelector('.track-credit').textContent = album.dataset.artist
    panel.querySelector('.track-year').textContent = album.dataset.year
    panel.querySelector('.track-duration').textContent = album.dataset.duration
    panel.querySelector('.track-origin').textContent = '《' + album.querySelector('small').textContent + '》'
    panel.querySelector('.track-note').textContent = album.dataset.note
  }
  albums.forEach((album, i) => {
    album.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') selectTrack(i)
    })
    album.addEventListener('focus', () => {
      if (album.matches(':focus-visible')) selectTrack(i)
    })
    album.addEventListener('click', () => selectTrack(i, true))
    album.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
      event.preventDefault()
      selectTrack(i + (event.key === 'ArrowRight' ? 1 : -1), true)
      albums[selected].focus({preventScroll:true})
    })
  })
  panel.querySelectorAll('button').forEach(button => {
    button.onclick = () => selectTrack(selected + Number(button.dataset.track), true)
  })
  music.classList.add('albums')
  const defaultTrack = albums.findIndex(album => album.parentElement.hasAttribute('data-desktop-default'))
  selectTrack(mobile.matches || defaultTrack < 0 ? 0 : defaultTrack)
  panel.hidden = false

  const film = document.querySelector('#shelf-t')
  const gate = film.querySelector('.film-window')
  new IntersectionObserver(([entry]) => {
    gate.classList.toggle('in-view', entry.isIntersecting)
  }, {rootMargin:'120px'}).observe(gate)
  for (const row of gate.querySelectorAll('ol')) {
    const frames = [...row.children]
    const count = frames.length
    // Split the edge frame across both ends without duplicating keyboard stops.
    frames.forEach((frame, i) => {
      const button = frame.querySelector('button')
      const echo = document.createElement('span')
      echo.className = 'echo'
      echo.setAttribute('aria-hidden', 'true')
      const picture = document.createElement('span')
      picture.className = 'work'
      picture.append(...Array.from(button.children, child => child.cloneNode(true)))
      echo.append(picture)
      frame.append(echo, echo.cloneNode(true))
      frame.style.setProperty('--slot', i)
    })
    row.classList.add('rolling')
    row.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
      e.preventDefault()
      const next = (frames.indexOf(e.target.closest('li')) + (e.key === 'ArrowRight' ? 1 : -1) + count) % count
      frames[next].querySelector('button').focus({preventScroll:true})
    })
  }

  const notes = new Map()
  const games = document.querySelector('#shelf-g')
  const selections = new Map()

  function pairStart(item) {
    return item.matches(':nth-child(odd)') ? item : item.previousElementSibling
  }

  function groupFor(item) {
    const shelf = item.closest('.shelf')
    return mobile.matches && shelf === games ? pairStart(item) : shelf
  }

  function describe(item) {
    const previous = selections.get(groupFor(item))
    const shelf = item.closest('.shelf')
    selections.set(shelf, item)
    if (shelf === games) selections.set(pairStart(item), item)
    if (previous === item) return
    update(previous)
    update(item)
  }

  function update(item) {
    const detail = notes.get(item)
    const visible = selections.get(groupFor(item)) === item
    item.classList.toggle('show-detail', visible)
    if (film.contains(item)) detail.classList.toggle('show-detail', visible)
    if (visible) position(item, detail)
  }

  function layout() {
    for (const item of notes.keys()) update(item)
  }

  function position(item, detail) {
    const isFilm = film.contains(item)
    const rect = item.getBoundingClientRect()
    const bounds = (isFilm ? gate : item.parentElement).getBoundingClientRect()
    const origin = isFilm ? film.getBoundingClientRect() : rect
    const width = document.documentElement.clientWidth
    if (mobile.matches) {
      // On phones the two adjacent covers share a space beneath their row.
      let edge = bounds.bottom
      if (isFilm || item.closest('#shelf-m')) edge += 18
      else {
        const first = pairStart(item)
        const second = first.nextElementSibling || first
        edge = Math.max(first.getBoundingClientRect().bottom, second.getBoundingClientRect().bottom) + 18
      }
      detail.style.width = bounds.width + 'px'
      detail.style.left = bounds.left - origin.left + 'px'
      detail.style.top = edge - origin.top + 'px'
      return
    }

    const left = bounds.left >= 220 && rect.left + rect.width / 2 < width / 2
    const gutter = left ? bounds.left : width - bounds.right
    const noteWidth = Math.min(288, gutter - 64)
    const x = left ? bounds.left - 32 - noteWidth : bounds.right + 32
    detail.style.width = noteWidth + 'px'
    detail.style.left = x - origin.left + 'px'
    const height = detail.offsetHeight
    const top = bounds.top
    const bottom = bounds.bottom - height
    const center = rect.top + (rect.height - height) / 2
    detail.style.top = Math.max(top, Math.min(center, bottom)) - origin.top + 'px'
  }

  for (const detail of document.querySelectorAll('.item-detail')) {
    const item = detail.parentElement
    notes.set(item, detail)
    if (film.contains(item)) film.append(detail)
    item.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') describe(item)
    })
    item.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) describe(item)
    })
    item.addEventListener('click', event => {
      if (event.target.closest('.work')) describe(item)
    })
    const shelf = item.closest('.shelf')
    if (!selections.has(shelf) || (!mobile.matches && item.hasAttribute('data-desktop-default'))) {
      selections.set(shelf, item)
    }
    if (shelf === games && pairStart(item) === item) selections.set(item, item)
  }
  layout()
  const observer = new ResizeObserver(layout)
  for (const shelf of [games, film, document.querySelector('#shelf-m')]) observer.observe(shelf)
  addEventListener('resize', layout)
  document.fonts.ready.then(layout)
})()
