const lab = document.querySelector('#ak-lab')
const rows = [...lab.querySelectorAll('tbody tr')]
const slider = lab.querySelector('input'), svg = lab.querySelector('svg')
const names = ['初始角速度', '冲击强度', '手动下拉']
const hues = ['var(--signal)', '#df7820', '#ad60bd']
const presets = [[0.2, 2, 0.1, 1], [0.2, 1.6, 0.1, 1], [0, 7, 0.1, 3]]
let mode
// One isolated impulse. Time covers a second, sampled at 240 Hz.
function spring(k, damping, v, u) {
  const curve = [0]
  let x = 0
  for (let i=1; i<=240; i++) {
    v += (k*(u*Math.exp(-14*i/240)-x)-damping*v)/240
    x += v/240
    curve.push(x)
  }
  return curve
}
function draw() {
  const value = Number(slider.value)
  let series, note, unit, scale
  if (mode===0) {
    series = [spring(140,17,value,0)]
    note = ['枪口偏角 x · 峰值 '+(Math.max(...series[0])*180/Math.PI).toFixed(2)+'°']
    scale = 0.08
    unit = ' rad/s'
  } else if (mode===1) {
    const parts = [['肩',24,0.6],['头',15,0.5],['躯干',10.5,0.55]]
    series = parts.map(([,w,z])=>spring(w*w,2*z*w,0,value))
    note = parts.map(([part,w,z])=>`${part} (ω=${w}, ζ=${z})`)
    scale = 0.92
    unit = ' 倍'
  } else {
    let r = Math.max(0,5-value)
    note = [`上抬 5°，手动下拉后还需回正 ${r.toFixed(1)}°`]
    scale = 5.4
    unit = '°'
    series = [Array.from({length:241},(_,i)=>{
      const idle = Math.max(0,i/240-0.13)
      r *= Math.exp(-7*Math.min(1,idle/0.14)/240)
      return r
    })]
  }
  lab.querySelector('output').textContent = value.toFixed(1)+unit
  slider.setAttribute('aria-valuetext', value.toFixed(1)+unit)
  svg.setAttribute('aria-label', note.join('，'))
  svg.innerHTML = '<path d="M0 1V133H600M300 0V133M599 0V133" fill="none" stroke="var(--line)" stroke-width="2"/>' + series.map((curve,j)=>`<polyline points="${curve.map((x,i)=>`${i*2.5},${(133-x*125/scale).toFixed(2)}`).join(' ')}" stroke="${hues[j]}" stroke-width="3.4" stroke-linejoin="round" fill="none"/>`).join('')
  lab.querySelector('.ak-key').innerHTML = note.map((label,i)=>`<span><b style="color:${hues[i]}">━</b> ${label}</span>`).join('')
}
function select(i) {
  mode = i
  rows.forEach((row,n)=>row.querySelector('button').setAttribute('aria-pressed',String(n===i)))
  const [min,max,step,value] = presets[i]
  Object.assign(slider,{min,max,step,value})
  lab.querySelector('label span').textContent = names[i]
  draw()
}
rows.forEach((row,i)=>{
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = row.cells[0].textContent
  row.cells[0].replaceChildren(button)
  row.onclick = ()=>select(i)
})
slider.oninput = draw
select(0)
lab.querySelector('section').hidden=false
