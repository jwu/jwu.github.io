// A wrapped title still counts as one entry.
function sizeLogList(list) {
  const rows = Array.from(list.children).slice(0, 8)
  function resize() {
    const height = rows.reduce((sum, row) => sum + row.getBoundingClientRect().height, 0)
    list.style.setProperty('--list-height', height + 'px')
  }
  resize()
  const observer = new ResizeObserver(resize)
  for (const row of rows) observer.observe(row)
}

for (const list of document.querySelectorAll('.devlog-index')) sizeLogList(list)

function setupCalendar(calendar) {
  const allDates = new Map()
  for (const card of document.querySelectorAll('.devlog-projects section')) {
    for (const link of card.querySelectorAll('.devlog-index a')) {
      const date = link.querySelector('time').dateTime
      if (!allDates.has(date)) allDates.set(date, [])
      allDates.get(date).push({card, link})
    }
  }
  if (!allDates.size) return

  const filters = calendar.querySelectorAll('.calendar-key button')
  const dates = new Map(allDates)
  let keys = [...dates.keys()].sort()
  const picker = calendar.querySelector('select')
  const [latest, previous, next] = calendar.querySelectorAll('.calendar-bar button')
  const grid = calendar.querySelector('.calendar-days')
  const result = document.querySelector('.journal-day')
  const format = new Intl.DateTimeFormat('zh-CN', {dateStyle: 'full', timeZone: 'UTC'})
  const first = new Date(keys[0].slice(0, 7) + '-01')
  const last = new Date(keys.at(-1).slice(0, 7) + '-01')
  for (let m = first; m <= last; m.setUTCMonth(m.getUTCMonth() + 1)) {
    picker.add(new Option(`${m.getUTCFullYear()} 年 ${m.getUTCMonth() + 1} 月`, m.toISOString().slice(0, 7)))
  }

  function dot(card) {
    const mark = document.createElement('i')
    mark.className = 'calendar-dot ' + card.id
    return mark
  }

  // Scroll only the list, never the page or the row under the pointer.
  function highlight(date, source) {
    for (const link of document.querySelectorAll('.devlog-index .is-current')) {
      link.classList.remove('is-current')
    }
    for (const {link} of dates.get(date) || []) {
      link.classList.add('is-current')
      if (link === source) continue
      const list = link.closest('ol')
      const row = link.getBoundingClientRect()
      const bounds = list.getBoundingClientRect()
      const visibleHeight = Math.min(bounds.height, window.innerHeight - bounds.top)
      const height = visibleHeight >= row.height ? visibleHeight : bounds.height
      if (row.top < bounds.top || row.bottom > bounds.top + height) {
        list.scrollTop += row.top - bounds.top - Math.min(row.height, (height - row.height) / 2)
      }
    }
  }

  let selectedDate
  let selectedMonth
  function clearHover() {
    if (picker.selectedIndex !== selectedMonth) renderMonth(selectedMonth)
    grid.querySelector('.is-hovered')?.classList.remove('is-hovered')
  }

  function showDay(date, source) {
    selectedDate = date
    const day = document.createElement('time')
    day.dateTime = date
    day.textContent = format.format(new Date(date)).replace(/(\d+)([年月日])/g, '$1 $2 ')
    result.replaceChildren(day)
    for (const {card, link} of dates.get(date)) {
      const item = link.cloneNode(true)
      const project = document.createElement('span')
      project.append(dot(card), card.dataset.project)
      item.querySelector('time').replaceWith(project)
      result.append(item)
    }
    for (const button of grid.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.date === date)
    }
    highlight(date, source)
    latest.disabled = date === keys.at(-1)
  }

  function renderMonth(index) {
    picker.selectedIndex = index
    previous.disabled = index === 0
    next.disabled = index === picker.length - 1
    const [year, month] = picker.value.split('-').map(Number)
    const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7
    const length = new Date(Date.UTC(year, month, 0)).getUTCDate()
    grid.replaceChildren()
    let selected
    for (let n = 1; n <= length; n++) {
      const date = picker.value + '-' + String(n).padStart(2, '0')
      const entries = dates.get(date)
      const cell = document.createElement(entries ? 'button' : 'span')
      if (n === 1) cell.style.gridColumnStart = offset + 1
      cell.textContent = n
      if (entries) {
        selected = date
        cell.dataset.date = date
        cell.setAttribute('aria-pressed', date === selectedDate)
        const marks = document.createElement('span')
        for (const {card} of entries) marks.append(dot(card))
        cell.append(marks)
        cell.setAttribute('aria-label', format.format(new Date(date)) + '，' + entries.map(e => e.card.dataset.project).join('、'))
        cell.onclick = () => showDay(date)
      }
      grid.append(cell)
    }
    return selected
  }

  function showMonth(index, preferredDate, source) {
    selectedMonth = index
    selectedDate = null
    const selected = renderMonth(index)
    if (selected) showDay(dates.has(preferredDate) ? preferredDate : selected, source)
    else {
      highlight(null)
      latest.disabled = !keys.length
      result.textContent = keys.length ? picker.selectedOptions[0].text + '没有符合筛选条件的日志。' : '选择日历下方的项目，查看开发日志。'
    }
  }

  function selectDate(date, source) {
    if (date.startsWith(picker.value)) showDay(date, source)
    else {
      picker.value = date.slice(0, 7)
      showMonth(picker.selectedIndex, date, source)
    }
  }

  for (const [date, entries] of allDates) {
    for (const entry of entries) {
      const {link} = entry
      link.onpointermove = event => {
        if (event.pointerType !== 'mouse' || !dates.get(date)?.includes(entry) || grid.querySelector('.is-hovered')) return
        if (!date.startsWith(picker.value)) {
          picker.value = date.slice(0, 7)
          renderMonth(picker.selectedIndex)
        }
        grid.querySelector(`[data-date="${date}"]`)?.classList.add('is-hovered')
      }
      link.onpointerleave = clearHover
      link.onclick = event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        clearHover()
        if (!dates.get(date)?.includes(entry)) {
          for (const filter of filters) {
            if (filter.dataset.project === entry.card.id) filter.setAttribute('aria-pressed', 'true')
          }
          updateDates()
          picker.value = date.slice(0, 7)
          showMonth(picker.selectedIndex, date, link)
        } else selectDate(date, link)
        history.replaceState({...history.state, devlogDate: date}, '')
      }
    }
  }

  document.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.target.isContentEditable ||
        event.target.closest('input, textarea, select, [role="slider"]')) return

    clearHover()
    const current = selectedDate || picker.value
    const date = event.key === 'ArrowLeft'
      ? keys.findLast(key => key < current)
      : keys.find(key => key > current)
    if (!date) return
    event.preventDefault()
    const moveFocus = grid.contains(event.target)
    selectDate(date)
    if (moveFocus) grid.querySelector('[aria-pressed="true"]').focus()
  })

  function updateDates() {
    const active = new Set(Array.from(filters).filter(f => f.getAttribute('aria-pressed') === 'true').map(f => f.dataset.project))
    dates.clear()
    for (const [date, entries] of allDates) {
      const visible = entries.filter(({card}) => active.has(card.id))
      if (visible.length) dates.set(date, visible)
    }
    keys = [...dates.keys()].sort()
  }

  for (const filter of filters) {
    filter.onclick = () => {
      filter.setAttribute('aria-pressed', filter.getAttribute('aria-pressed') !== 'true')
      updateDates()
      showMonth(picker.selectedIndex, selectedDate)
    }
  }

  picker.onchange = () => showMonth(picker.selectedIndex)
  previous.onclick = () => showMonth(picker.selectedIndex - 1)
  next.onclick = () => showMonth(picker.selectedIndex + 1)
  latest.onclick = () => selectDate(keys.at(-1))
  calendar.hidden = result.hidden = false
  const saved = history.state?.devlogDate ?? new URLSearchParams(location.search).get('date')
  if (dates.has(saved)) {
    picker.value = saved.slice(0, 7)
    showMonth(picker.selectedIndex, saved)
  }
  else showMonth(picker.length - 1)
}

setupCalendar(document.querySelector('.journal-calendar'))
