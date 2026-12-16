(() => {
  const demo = document.querySelector('.tech-demo')
  if (!demo) return
  const buttons = [...demo.querySelectorAll('.technology')]
  const notes = [...demo.querySelectorAll('.stack-caption > div')]
  const screen = demo.querySelector('#stack-screen')
  const replay = demo.querySelector('.stack-bar button')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const prompt = '<b>~/studio</b> <i>❯</i> '
  const caret = '<span class="caret"></span>'
  const arch = `<div class="fetch"><b class="fetch-art">          /\\
         /  \\
        /    \\
       /-     \\
      /   ,,   \\
     /   |  |  -\\
    /_-''    ''-_\\</b><span class="fetch-info"><i>johnny</i>@<i>arch</i>
<s>──────────────</s>
<b>OS</b>       Arch Linux
<b>WM</b>       niri
<b>Terminal</b> Ghostty
<b>Editor</b>   Neovim<span class="fetch-colors"></span></span></div>`

  // Each tape describes a local illustration. No command is evaluated by a shell.
  function tape(key) {
    const frames = []
    let buffer = ''
    let theme = ''
    function frame(html, ms) { frames.push({html, ms, theme}) }
    function type(prefix, text, speed = 53) {
      frame(prefix + caret, 225)
      let typed = ''
      for (const char of text) {
        typed += char
        frame(prefix + typed + caret, char === ' ' ? speed * 2 : speed)
      }
      frame(prefix + text + caret, 310)
      return prefix + text
    }
    function command(text) {
      buffer = type(buffer + prompt, text) + '\n'
      frame(buffer, 175)
    }
    function print(text, ms = 240) {
      buffer += text + '\n'
      frame(buffer, ms)
    }
    function rows(text) { text.split('\n').forEach(line => print(line, 135)) }
    function editor(code, mode, footer = '') {
      return `<b>  motion.lua</b>\n\n<s> 1 </s> <em>local function</em> <b>step</b>(x, v, dt)\n<s> 2 </s>   ${code}\n<s> 3 </s> <em>end</em>\n<s> 4 </s>\n<s> 5 </s> <em>return</em> step\n<s> ~\n ~</s>\n<span class="stack-status"> <i>${mode}</i>   motion.lua   <b>Lua</b></span>${footer}`
    }
    switch (key) {
      case 'arch':
        command('fastfetch')
        frame(buffer + arch, 1100)
        buffer += arch
        break
      case 'neovim': {
        command('nvim motion.lua')
        frame(editor(caret + '<s>-- TODO</s>', 'NORMAL'), 650)
        for (let i = 0; i <= 17; i++) frame(editor('return x + v * dt'.slice(0, i) + caret, 'INSERT'), 80)
        const saved = editor('<em>return</em> x + v * dt', 'NORMAL')
        type(saved, ':w', 160)
        frame(saved + '<i>"motion.lua" 5L written</i>', 1200)
        return frames
      }
      case 'ghostty':
        command('ghostty +list-themes | rg Catppuccin')
        rows(`Catppuccin Frappe <s>(resources)</s>\nCatppuccin Latte <s>(resources)</s>\nCatppuccin Macchiato <s>(resources)</s>\nCatppuccin Mocha <s>(resources)</s>`)
        command('ghostty --theme="Catppuccin Mocha"')
        theme = 'mocha'
        buffer = type('<em>~/studio</em> <i>❯</i> ', 'ls -F') + '\n'
        print('<b>assets/    scenes/    src/    tests/</b>')
        print('<span class="fetch-colors"></span>')
        break
      case 'ripgrep':
        command('rg -n velocity src')
        rows(`<em>src/motion.c</em>\n<i>12</i>:  Vec2 <mark>velocity</mark>;\n<i>34</i>:  p.x += <mark>velocity</mark>.x * dt;\n<i>35</i>:  p.y += <mark>velocity</mark>.y * dt;\n\n<em>src/player.h</em>\n<i>8</i>:   Vec2 <mark>velocity</mark>;`)
        command('rg -l velocity src')
        rows('<em>src/motion.c</em>\n<em>src/player.h</em>')
        break
      case 'flecs':
        command('cat move.cpp')
        rows('world.system&lt;Position, Velocity&gt;()\n  .each([](Position&amp; p, Velocity v) {\n    p.x += v.x;\n  });')
        command('./motion --steps 60')
        for (let i = 0; i <= 60; i++) {
          const bar = n => '<s>─</s>'.repeat(n) + '<i>●</i>' + '<s>─</s>'.repeat(20 - n)
          frame(buffer + `<b>Move</b>  Position, Velocity\nframe ${i}/60\nA  ${bar(Math.round(i/3))}\nB  ${bar(Math.round(i/6))}`, 50)
        }
        return frames
      case 'git':
        command('git status -sb')
        rows('## <i>main</i>\n <del>M</del> motion.lua')
        command('git diff -U0 motion.lua')
        rows(`diff --git a/motion.lua b/motion.lua\nindex a81d378..81c928e 100644\n--- a/motion.lua\n+++ b/motion.lua\n<b>@@ -2 +2 @@</b>\n<del>-  -- TODO</del>\n<i>+  return x + v * dt</i>`)
        break
      case 'raylib':
        command('cc orbit.c -o orbit -lraylib')
        command('./orbit')
        print('<i>INFO:</i> Initializing raylib')
        print('<i>INFO:</i> Display device initialized successfully')
        for (let i = 0; i <= 100; i++) {
          const dots = Array.from({length:18}, (_, j) => {
            const angle = i * .075 - j * .075
            return `<circle cx="${210 + Math.cos(angle)*148}" cy="${92 + Math.sin(angle)*56}" r="${8 - j*.38}" fill="#82cbff" opacity="${1-j/18}"/>`
          }).join('')
          frame(buffer + `<svg class="stack-result" viewBox="0 0 420 184" style="width:100%;stroke:none"><ellipse cx="210" cy="92" rx="148" ry="56" fill="none" stroke="#394d72"/><circle cx="210" cy="92" r="20" fill="#ffc479"/>${dots}</svg>`, 38)
        }
        return frames
      case 'herdr':
        command('hc run --bg --name tests -- npm test')
        print('<i>t7</i>  tests')
        command('hc ls')
        rows('<s>ID   NAME     STATUS</s>\n<b>t7</b>   tests    running')
        command('hc attach t7')
        buffer = ''
        rows('> test\n> node --test\n\n<i>✔</i> position follows velocity\n<i>✔</i> zero dt keeps position\n<i>✔</i> negative velocity moves left\n\n<b>ℹ tests 3</b>\n<i>ℹ pass 3</i>\n<s>ℹ fail 0</s>')
        return frames
      case 'blender':
        command('blender -b studio.blend -o //ring -f 1')
        print('Blender 5.2.2 LTS')
        for (let i = 1; i <= 10; i++) frame(buffer + `<b>Cycles</b>  Rendering ${i} / 10 samples`, 190)
        print('<i>Saved: ring0001.png</i>')
        command('kitten icat ring0001.png')
        buffer += '<img class="stack-result" src="/public/terminal-render.webp" alt="">'
        break
      case 'pi':
        command('pi')
        buffer = '<em>π</em>  <b>~/studio</b>\n\n'
        buffer = type(buffer + '<i>›</i> ', '检查 motion.lua 的位移计算。', 105) + '\n\n'
        print('<mark>Read</mark> motion.lua', 620)
        print('<s>  2 │</s>   return x + v * dt', 700)
        print('')
        buffer = type(buffer, '速度乘以时间，得到这一帧的位移。', 65) + '\n'
        print('x = 10，v = 4，dt = 0.5 时，')
        print('下一帧的位置是 <i>12</i>。')
        frame(buffer + '\n<i>›</i> ' + caret, 1000)
        return frames
    }
    frame(buffer + prompt + caret, 400)
    return frames
  }

  let timer, selected, frames, position
  function show() {
    const frame = frames[position]
    screen.dataset.theme = frame.theme
    screen.innerHTML = frame.html
    screen.scrollTop = screen.scrollHeight
    const image = screen.querySelector('img')
    if (image) image.onload = () => { screen.scrollTop = screen.scrollHeight }
    if (position === frames.length - 1) {
      screen.classList.remove('running')
      replay.textContent = '↻'
      replay.setAttribute('aria-label', '重播演示')
      return
    }
    timer = setTimeout(() => { position++; show() }, frame.ms)
  }
  function play(button, still = false) {
    clearTimeout(timer)
    selected?.removeAttribute('aria-current')
    selected = button
    selected.setAttribute('aria-current', 'true')
    notes.forEach((note, i) => { note.hidden = buttons[i] !== button })
    frames = tape(button.dataset.tech)
    position = still ? frames.length - 1 : 0
    screen.classList.add('running')
    replay.textContent = 'Ⅱ'
    replay.setAttribute('aria-label', '暂停演示')
    show()
  }
  buttons.forEach((button, i) => {
    button.onpointerenter = event => {
      if (event.pointerType === 'mouse') play(button, reduced.matches)
    }
    button.onfocus = () => {
      if (button.matches(':focus-visible')) play(button, reduced.matches)
    }
    button.onclick = () => play(button, reduced.matches)
    button.onkeydown = event => {
      const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-5, ArrowDown:5}[event.key]
      if (!step) return
      event.preventDefault()
      buttons[(i + step + buttons.length) % buttons.length].focus({preventScroll:true})
    }
  })
  replay.onclick = () => {
    if (position === frames.length - 1) return play(selected)
    if (screen.classList.toggle('running')) {
      replay.textContent = 'Ⅱ'
      replay.setAttribute('aria-label', '暂停演示')
      show()
    } else {
      clearTimeout(timer)
      replay.textContent = '▶'
      replay.setAttribute('aria-label', '继续演示')
    }
  }
  reduced.onchange = () => play(selected, true)
  play(demo.querySelector('[aria-current]'), true)
})()
