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

  const music = document.querySelector('#shelf-s')
  const albums = [...music.querySelectorAll('.work')]
  const panel = music.querySelector('.track-panel')
  let selected = -1

  function selectTrack(i, reveal = false) {
    const next = (i + albums.length) % albums.length
    const album = albums[next]
    if (selected === next && !reveal) return
    // Normalize the falloff so the row keeps its width even at either end.
    const weights = albums.map((_, j) => [2.7, 1.8, 1.35, 1.1][Math.abs(j - next)] ?? 1)
    const total = weights.reduce((sum, value) => sum + value, 0)
    albums.forEach((cover, j) => {
      const sleeve = cover.parentElement
      sleeve.style.setProperty('--share', weights[j] / total)
      sleeve.style.setProperty('--lift', ['-59%', '-17%', '-12%', '-7%'][Math.abs(j - next)] ?? '0%')
    })
    if (reveal) {
      const row = music.querySelector('ol')
      const gap = parseFloat(getComputedStyle(row).columnGap)
      const strip = row.scrollWidth - gap * (albums.length - 1)
      const center = weights.slice(0, next).reduce((sum, value) => sum + value, weights[next] / 2)
      row.scrollLeft = next * gap + strip * center / total - row.clientWidth / 2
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
    album.addEventListener('focus', () => selectTrack(i))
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
  selectTrack(0)
  panel.hidden = false

  let active
  const film = document.querySelector('#shelf-t')
  const gate = film.querySelector('.film-window')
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
  function dismiss() {
    if (!active) return
    active.classList.remove('show-detail')
    notes.get(active).classList.remove('show-detail')
    active = null
  }

  function describe(item) {
    if (active === item) return
    dismiss()
    active = item
    const detail = notes.get(item)
    const isFilm = film.contains(item)
    const rect = item.getBoundingClientRect()
    const bounds = (isFilm ? gate : item.parentElement).getBoundingClientRect()
    if (isFilm) detail.classList.add('show-detail')
    const origin = isFilm ? film.getBoundingClientRect() : rect
    const width = document.documentElement.clientWidth
    item.classList.add('show-detail')
    if (matchMedia('(max-width:767px)').matches) {
      // On phones the two adjacent covers share a space beneath their row.
      let edge = bounds.bottom
      if (isFilm || item.closest('#shelf-m')) edge += 18
      else {
        const pair = item.matches(':nth-child(odd)') ? item.nextElementSibling : item.previousElementSibling
        edge = Math.max(rect.bottom, pair.getBoundingClientRect().bottom) + 18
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
    const top = Math.max(bounds.top, links[0].parentElement.offsetHeight + 18)
    const bottom = Math.min(bounds.bottom, innerHeight - 16) - height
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
    item.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && active === item) dismiss()
    })
    item.addEventListener('focusin', () => describe(item))
    item.addEventListener('focusout', event => {
      if (active === item && !item.contains(event.relatedTarget)) dismiss()
    })
    item.addEventListener('click', event => {
      if (event.target.closest('.work')) describe(item)
    })
  }
  document.addEventListener('pointerdown', event => {
    if (active && !active.contains(event.target)) dismiss()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismiss()
  })
  addEventListener('resize', dismiss)
})()
