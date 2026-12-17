(() => {
  const stage = document.querySelector('.anime-stage')
  const screen = stage.querySelector('.anime-screen')
  const shots = [...stage.querySelectorAll('.work')]
  const toggle = screen.querySelector('.anime-toggle')
  const info = document.querySelector('#anime-info')
  const cover = screen.querySelector('.anime-cover')
  const scene = screen.querySelector('.anime-scene')
  const blend = screen.querySelector('.anime-blend').getContext('2d')
  const canvas = screen.querySelector('.anime-dust')
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let selected, video, timer, visible = false

  function stop() {
    clearTimeout(timer)
    if (video) {
      video.pause()
      video.remove()
      video = null
    }
    screen.classList.remove('playing')
    toggle.setAttribute('aria-label', `播放《${selected.textContent.trim()}》片段`)
    toggle.firstElementChild.textContent = ''
    sync()
  }

  function select(shot) {
    if (shot === selected) return
    selected?.removeAttribute('aria-current')
    selected = shot
    stop()
    const {cut} = shot.dataset
    const name = shot.textContent.trim()
    shot.setAttribute('aria-current', 'true')
    scene.src = `/public/anime/scene${cut}.webp`
    screen.dataset.cut = cut
    screen.querySelector('.anime-slate span').textContent = shot.dataset.author
    screen.querySelector('.anime-slate small').textContent = shot.dataset.year
    screen.querySelector('.anime-slate strong').textContent = name
    cover.src = `/public/anime/poster${cut}.webp`
    info.querySelectorAll('div').forEach((detail, i) => {
      detail.hidden = shots[i] !== shot
    })
  }

  function play(shot, direct = false) {
    select(shot)
    if (video || document.hidden || (!direct && reduced.matches)) return
    clearTimeout(timer)
    // Skip passing shots when the pointer crosses the strip quickly.
    timer = setTimeout(async () => {
      const next = document.createElement('video')
      video = next
      next.muted = next.loop = next.playsInline = true
      next.src = `/public/anime/op${shot.dataset.cut}.mp4`
      screen.querySelector('.anime-film').append(next)
      try {
        await Promise.all([next.play(), cover.decode()])
        if (video !== next) return
        blendEdges(next)
        screen.classList.add('playing')
        toggle.setAttribute('aria-label', `停止播放《${shot.textContent.trim()}》片段`)
        sync()
      } catch {
        if (video !== next) return
        stop()
        toggle.firstElementChild.textContent = '片段加载失败，点击重试'
      }
    }, direct ? 0 : 140)
  }

  shots.forEach((shot, i) => {
    shot.onpointerenter = event => { if (event.pointerType === 'mouse') play(shot) }
    shot.onfocus = () => {
      if (shot.matches(':focus-visible')) play(shot)
    }
    shot.onclick = () => play(shot, true)
    shot.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
      event.preventDefault()
      const n = i + (event.key === 'ArrowRight' ? 1 : -1)
      shots[(n + shots.length) % shots.length].focus({preventScroll:true})
    }
  })
  screen.onpointerenter = event => { if (event.pointerType === 'mouse') play(selected) }
  toggle.onclick = () => video ? stop() : play(selected, true)
  stage.onpointerleave = event => { if (event.pointerType === 'mouse') stop() }
  stage.onfocusout = event => { if (!stage.contains(event.relatedTarget)) stop() }
  document.addEventListener('keydown', event => { if (event.key === 'Escape') stop() })
  document.addEventListener('pointerdown', event => { if (!stage.contains(event.target)) stop() })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })

  // Extend the adjacent edges into a soft backdrop, including the gap beside 4:3 footage.
  function blendEdges(clip) {
    if (video !== clip) return
    const edge = clip.videoWidth * .22
    blend.drawImage(cover, cover.naturalWidth * .7, 0, cover.naturalWidth * .3, cover.naturalHeight, 0, 0, 42, 48)
    blend.drawImage(clip, 0, 0, edge, clip.videoHeight, 42, 0, 54, 48)
    if (clip.requestVideoFrameCallback) clip.requestVideoFrameCallback(() => blendEdges(clip))
  }

  // Reuse one soft sprite for every mote instead of building gradients per frame.
  const glow = document.createElement('canvas')
  glow.width = glow.height = 96
  const brush = glow.getContext('2d')
  const gradient = brush.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'#ffeabe')
  gradient.addColorStop(1,'#ffe3a900')
  brush.fillStyle = gradient
  brush.fillRect(0,0,96,96)
  const dust = Array.from({length:165}, (_, i) => [Math.sin(21.47*i)*1.7, Math.sin(99.151*i)*1.25, (i*173%167)/167, .3+.7*Math.abs(Math.sin(i*3.4))])
  let frame, time = 0, last = 0, mx = 0, my = 0, px = 0, py = 0
  function draw(now) {
    const dt = reduced.matches ? 0 : Math.min(.05, (now-last)/1000)
    last = now
    time += dt
    px += (mx-px)*(1-Math.exp(-dt*4))
    py += (my-py)*(1-Math.exp(-dt*4))
    const w = canvas.width, h = canvas.height
    const x = px*.11+Math.sin(time*.19)*.048, y = py*.085+Math.sin(time*.26)*.025
    ctx.clearRect(0,0,w,h)
    ctx.globalCompositeOperation = 'lighter'
    for (const [a,b,c,l] of dust) {
      const z = .38+((c+time*.011)%1)*2.5
      const u = w*(.5+(a+.08*Math.sin(time*.25+c*72)-x)/z)
      const v = h*(.5+(b+.09*Math.cos(time*.24+c*31)-y)/z)
      const r = (z < .66 ? 15 : 2.65)*w/1100*l/z
      if (u < -r || u > w+r || v < -r || v > h+r) continue
      ctx.globalAlpha = (z < .66 ? .13 : .78)*l*Math.min(1,(z-.38)*5,(2.88-z)*5)
      ctx.drawImage(glow,u-r,v-r,r*2,r*2)
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw)
  }
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !screen.classList.contains('playing') && !document.hidden) frame = requestAnimationFrame(draw)
  }
  screen.onpointermove = event => {
    const bounds = screen.getBoundingClientRect()
    mx = (event.clientX-bounds.left)/bounds.width-.5
    my = (event.clientY-bounds.top)/bounds.height-.5
  }
  screen.onpointerleave = () => { mx = my = 0 }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) sync()
    else stop()
  }).observe(screen)
  new ResizeObserver(() => {
    const dpr = Math.min(2, devicePixelRatio)
    canvas.width = screen.clientWidth*dpr
    canvas.height = screen.clientHeight*dpr
    sync()
  }).observe(screen)
  reduced.onchange = stop
  const initial = shots.find(shot => shot.hasAttribute('aria-current'))
  const desktop = shots.find(shot => shot.hasAttribute('data-desktop-default'))
  initial.removeAttribute('aria-current')
  select(matchMedia('(max-width:767px)').matches ? initial : desktop || initial)
})()
