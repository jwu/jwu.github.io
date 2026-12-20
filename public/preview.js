(() => {
  const dialog = document.querySelector('.media-preview')
  if (!dialog?.showModal) return
  const english = document.documentElement.lang === 'en'
  const videoPreview = english ? 'Video preview' : '视频预览'
  const imagePreview = english ? 'Image preview' : '图片预览'
  const downloadVideo = english ? 'Download video' : '下载视频'
  const stage = dialog.querySelector('.preview-stage')
  const tools = dialog.querySelector('.preview-tools')
  const download = tools.querySelector('a')
  const downloadImage = download.getAttribute('aria-label')
  const pointers = new Map()
  let media, origin, zoom, angle, x, y, closing

  function reset() {
    zoom = 1
    angle = x = y = 0
    render()
  }

  function render() {
    if (!media || closing) return
    const width = media.videoWidth || media.naturalWidth || Number(media.getAttribute('width')) || origin.clientWidth
    const height = media.videoHeight || media.naturalHeight || width * origin.clientHeight / origin.clientWidth
    const sideways = angle % 180 !== 0
    const w = sideways ? height : width
    const h = sideways ? width : height
    const fit = Math.min(1, (stage.clientWidth - 24) / w, Math.max(80, stage.clientHeight - 160) / h)
    const limitX = Math.max(0, (w * fit * zoom - stage.clientWidth + 24) / 2)
    const limitY = Math.max(0, (h * fit * zoom - stage.clientHeight + 160) / 2)
    x = Math.max(-limitX, Math.min(limitX, x))
    y = Math.max(-limitY, Math.min(limitY, y))
    media.style.width = `${width * fit}px`
    media.style.height = `${height * fit}px`
    media.style.transform = `translate(${x}px,${y}px) rotate(${angle}deg) scale(${zoom})`
    stage.classList.toggle('can-pan', limitX > 0 || limitY > 0)
    for (const button of tools.querySelectorAll('[data-zoom]')) {
      button.disabled = button.dataset.zoom > 1 ? zoom >= 6 : zoom <= 0.5
    }
  }

  function scale(factor, cx = 0, cy = 0) {
    const next = Math.min(6, Math.max(0.5, zoom * factor))
    x = cx + (x - cx) * next / zoom
    y = cy + (y - cy) * next / zoom
    zoom = next
    render()
  }

  function animate(opening) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = origin.getBoundingClientRect()
    const dx = box.left + box.width / 2 - stage.clientWidth / 2
    const dy = box.top + box.height / 2 - stage.clientHeight / 2
    const thumbnail = `translate(${dx}px,${dy}px) scale(${box.width / media.offsetWidth},${box.height / media.offsetHeight})`
    const frames = [{transform: thumbnail}, {transform: media.style.transform}]
    return media.animate(opening ? frames : frames.reverse(), {duration: 190, easing: 'ease-out'}).finished
  }

  // 移动同一个播放器，保留进度、音量和播放速度。
  function moveVideo(parent, before = null) {
    if (parent.moveBefore) return parent.moveBefore(media, before)
    const playing = !media.paused
    parent.insertBefore(media, before)
    if (playing) media.play().catch(() => {})
  }

  function open(trigger, item) {
    const video = item instanceof HTMLVideoElement
    media = item
    origin = trigger
    closing = false
    dialog.setAttribute('aria-label', video ? videoPreview : imagePreview)
    for (const button of tools.querySelectorAll('[data-turn]')) button.hidden = video
    download.href = media.currentSrc || media.src
    download.title = video ? downloadVideo : downloadImage
    download.setAttribute('aria-label', download.title)
    if (video) {
      origin.style.height = `${origin.offsetHeight}px`
      moveVideo(stage)
    } else stage.replaceChildren(media)
    dialog.showModal()
    reset()
    animate(true)
  }

  async function close() {
    if (closing) return
    closing = true
    await animate(false)
    dialog.close()
    pointers.clear()
    if (media instanceof HTMLVideoElement) {
      const button = origin.querySelector('button')
      for (const property of ['width', 'height', 'transform']) media.style.removeProperty(property)
      moveVideo(origin, button)
      origin.style.removeProperty('height')
      button.focus({preventScroll:true})
    } else {
      stage.replaceChildren()
      origin.focus({preventScroll:true})
    }
    media = origin = null
  }

  dialog.querySelector('.preview-close').onclick = close
  dialog.oncancel = event => { event.preventDefault(); close() }
  stage.onclick = event => { if (event.target === stage) close() }
  window.addEventListener('resize', render)
  for (const button of dialog.querySelectorAll('button')) button.title = button.getAttribute('aria-label')
  tools.onclick = event => {
    const button = event.target.closest('button')
    if (!button) return
    if (button.dataset.turn) {
      angle += Number(button.dataset.turn)
      x = y = 0
      render()
    } else if (button.dataset.zoom) scale(Number(button.dataset.zoom))
    else reset()
  }
  stage.addEventListener('wheel', event => {
    event.preventDefault()
    scale(Math.exp(-event.deltaY * 0.002), event.clientX - stage.clientWidth / 2, event.clientY - stage.clientHeight / 2)
  }, {passive:false})

  // 不接管视频底部控制栏的拖动和点击。
  stage.onpointerdown = event => {
    if (event.button || event.target !== media) return
    if (media.controls && event.clientY > media.getBoundingClientRect().bottom - 52 * zoom) return
    if (media.controls && zoom <= 1 && event.pointerType === 'mouse') return
    media.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, event)
  }
  stage.onpointermove = event => {
    const previous = pointers.get(event.pointerId)
    if (!previous) return
    pointers.set(event.pointerId, event)
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== event)
      const distance = p => Math.hypot(other.clientX - p.clientX, other.clientY - p.clientY)
      if (distance(previous)) scale(distance(event) / distance(previous))
    } else {
      x += event.clientX - previous.clientX
      y += event.clientY - previous.clientY
      render()
    }
  }
  stage.onlostpointercapture = event => pointers.delete(event.pointerId)

  for (const image of document.querySelectorAll('article img')) {
    const link = image.closest('a')
    if (!link || link.href !== image.src) continue
    link.classList.add('preview-image')
    link.setAttribute('aria-haspopup', 'dialog')
    link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const full = image.cloneNode()
      full.loading = 'eager'
      full.draggable = false
      full.onload = render
      open(link, full)
    }
  }
  const videos = document.querySelectorAll('article video')
  for (const video of videos) {
    video.addEventListener('play', () => {
      for (const other of videos) {
        if (other !== video && !other.paused) other.pause()
      }
    })
    const container = document.createElement('div')
    container.className = 'inline-video'
    const button = document.createElement('button')
    button.type = 'button'
    button.title = english ? 'Enlarge video' : '放大视频'
    button.setAttribute('aria-label', button.title)
    button.setAttribute('aria-haspopup', 'dialog')
    button.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/></svg>'
    button.onclick = () => open(container, video)
    video.addEventListener('loadedmetadata', () => {
      if (media === video) render()
    })
    video.before(container)
    container.append(video, button)
  }

  // 只让靠近视口中央的循环演示自动播放。观察外层，放大时播放器会移入弹窗。
  const demos = [...videos].filter(video => video.loop && video.muted)
  if (!demos.length || !window.IntersectionObserver) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let observer
  function observeDemos() {
    observer?.disconnect()
    if (reduced.matches || navigator.connection?.saveData) return
    const inset = Math.floor(document.documentElement.clientHeight * .42)
    observer = new IntersectionObserver(entries => {
      if (dialog.open) return
      for (const entry of entries) {
        const video = entry.target.querySelector('video')
        if (!video) continue
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      }
    }, {rootMargin:`-${inset}px 0px`})
    for (const video of demos) observer.observe(video.closest('.inline-video') || origin)
  }
  observeDemos()
  reduced.addEventListener('change', () => {
    if (reduced.matches) demos.forEach(video => video.pause())
    observeDemos()
  })
  window.addEventListener('resize', observeDemos)
})()
