// A continuous, transparent particle field behind the document.
(() => {
  const canvas = document.querySelector('#filaments')
  const gl = canvas.getContext('webgl', { antialias:false, depth:false })
  if (!gl) return

  const vertex = `
    precision highp float;
    attribute vec3 seed;
    uniform float t, night, aspect, scale, column, drift, travel;
    varying vec4 tint;
    void main() {
      float u=seed.x, lane=seed.y, r=seed.z;
      float side=lane<9.?-1.:1.;
      lane=mod(lane,9.);
      float clock=t*(side<0.?1.:-.76)+lane*.43;
      float slip=.0021*sin(312.*r+t*(1.3+r));
      float flow=.009*t+.004*sin(clock*.38)+.002*sin(clock*.77)+slip;
      // Integrate travel along the strands without pulling them back on release.
      float y=1.58-3.16*fract(u+side*flow-travel*(.048+.009*cos(lane*.63)));
      float bend=y-travel*.072;
      float a=bend*4.8+clock+side*1.4;
      vec3 p=vec3(.46*sin(a)*cos(bend*2.55-.23*t)+.11*cos(2.*a),y,.36*cos(a));
      // Individual grains drift away from the strands and rejoin them.
      float spread=.003+.005*pow(abs(sin(a*.5)),2.)+.28*pow(r,14.);
      p+=spread*vec3(cos(188.*r+.15*t),sin(53.*r),sin(553.*r+.2*t));
      float yaw=side*2.56+.36*sin(.33*t+side);
      p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
      float perspective=1./(1.54-p.z);
      float x=side*(.315+.067*sin(.29*t+side))+(p.x+.09*y)*perspective/clamp(aspect,1.12,1.9);
      float h=p.y*perspective;
      float margin=smoothstep(column-.10,column+.10,abs(x));
      float weight=mix(.045,1.,margin)*mix(.4,1.,smoothstep(-.35,.34,p.z));
      weight*=(side<0.?1.:.55)*(1.+.32*abs(drift)*margin);
      float glint=pow(max(0.,cos(a*2.+r*3.)*sin(y*9.+.6*t)),4.);
      vec3 ink=mix(vec3(.035,.08,.18),vec3(.16,.4,1.),glint);
      vec3 silver=mix(vec3(.53,.68,.66),vec3(.23,1.,.60),glint);
      tint=vec4(mix(ink,silver,night),weight*(.095+.14*glint));
      gl_Position=vec4(x*2.,h*2.,0.,1.);
      gl_PointSize=max(1.,scale*(1.75+2.15*fract(r*79.))*perspective);
    }`
  const fragment = `
    precision mediump float;
    varying vec4 tint;
    void main() {
      vec2 uv=2.*gl_PointCoord-1.;
      float alpha=tint.a*(1.-smoothstep(.42,1.,dot(uv,uv)));
      gl_FragColor=vec4(tint.rgb,alpha);
    }`

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  const count = 54000
  const points = new Float32Array(count*3)
  for (let i=0;i<count;i++) {
    points[i*3] = (i*.618033989)%1
    points[i*3+1] = i%18
    points[i*3+2] = (i*.754877666)%1
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
  const seed = gl.getAttribLocation(program,'seed')
  gl.enableVertexAttribArray(seed)
  gl.vertexAttribPointer(seed,3,gl.FLOAT,false,0,0)
  const uniform = name => gl.getUniformLocation(program,name)
  const time = uniform('t'), theme = uniform('night'), drift = uniform('drift')
  const distance = uniform('travel')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dark = () => Number(document.documentElement.dataset.theme==='dark')
  let night=dark(), t=0, last=0, frame=0, particles=count
  let previousY=scrollY, velocity=0, speed=0, travel=0

  function draw(now) {
    frame=0
    if (document.hidden || gl.isContextLost()) return
    const dt=last ? Math.min(.1,(now-last)/1000) : 0
    last=now
    const y=Math.max(0,scrollY)
    if (reduced.matches || !dt) {
      velocity=speed=0
    } else {
      // Smooth wheel ticks before limiting speed, so a long scroll keeps flowing.
      const delta=(y-previousY)/innerHeight
      const input=Math.max(-.4,Math.min(.4,delta))/dt
      velocity+=(input-velocity)*(1-Math.exp(-dt*7))
      const target=Math.tanh(velocity*.82)
      const response=Math.abs(target)>Math.abs(speed) ? 12 : 6
      speed+=(target-speed)*(1-Math.exp(-dt*response))
      travel+=dt*speed
      t+=dt*(.41+.22*Math.abs(speed))
    }
    previousY=y
    gl.uniform1f(distance,travel)
    gl.uniform1f(drift,speed)
    night=reduced.matches ? dark() : night+(dark()-night)*(1-Math.exp(-dt*5))
    gl.uniform1f(time,t)
    gl.uniform1f(theme,night)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.POINTS,0,particles)
    if (!reduced.matches) request()
  }
  function request() {
    if (!frame) frame=requestAnimationFrame(draw)
  }
  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (!w || !h) return
    // The soft background needs fewer pixels than the foreground artwork.
    const ratio=Math.min(devicePixelRatio,1.5,2160/Math.max(w,h))
    const width=Math.round(w*ratio), height=Math.round(h*ratio)
    if (canvas.width!==width) canvas.width=width
    if (canvas.height!==height) canvas.height=height
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform1f(uniform('aspect'),w/h)
    gl.uniform1f(uniform('scale'),ratio*Math.min(1.6,h/850))
    gl.uniform1f(uniform('column'),Math.min(.42,document.querySelector('.biography').offsetWidth/(2*w)))
    particles=w<680 ? count/2 : count
    request()
  }
  new ResizeObserver(resize).observe(canvas)
  new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  reduced.addEventListener('change',request)
  document.addEventListener('visibilitychange',()=>{ last=0; request() })
  window.addEventListener('pageshow',resize)
  resize()
})()
