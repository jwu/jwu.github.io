// Each bead keeps its identity through surface flow and shape changes.
(() => {
  const canvas = document.querySelector('#matter')
  const control = document.querySelector('#motion')
  // Keep the last rendered frame available when animation stops or the browser recomposites.
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true })
  if (!gl) return

  const form = canvas.dataset.form
  const framed = form === 'helix'
  const projection = framed ? 'vec2(1./aspect,1.)' : 'vec2(.536,.6432)*depth'
  const sizes = { fragments: .007 }
  const populations = { helix: 64000, fragments: 38000 }
  const sphere = `
    vec3 surface(vec3 n, float clock) {
      float t=clock*.27;
      float wave=sin(3.7*n.x+2.3*n.y+t)*cos(3.1*n.z-t*.7);
      float fold=sin(6.*n.y+2.4*n.z+wave*1.8+t);
      float r=.96+.078*wave+.054*fold+.015*sin(14.*n.y+3.*wave-t);
      vec3 p=n*r;
      p.xy=turn(.49*p.z+.41*wave+.29*sin(t*.8))*p.xy;
      p.yz=turn(.32*sin(p.x*3.+t))*p.yz;
      return p;
    }
    uniform float weights[6];
    // Transport the grains in twisting streams. Rotation angles depend on
    // the coordinate along the rotation axis, preserving surface density.
    vec3 grain(vec3 id, float clock, vec2 view, out vec3 n, out vec3 base, out vec2 spin) {
      float t=clock*.27;
      float a=id.x, h=id.y, u=id.z;
      float radius=sqrt(max(0.,1.-h*h));
      n=vec3(cos(a)*radius,h,sin(a)*radius);
      float slip=.0035*sin(clock*(1.2+u)+217.*u);
      n.xz=turn(clock*.072+.34*sin(4.*h+t)+.038*sin(7.*h+.85*clock)+slip)*n.xz;
      float bend=5.*n.x-1.7*t;
      n.yz=turn(.093*sin(bend))*n.yz;
      float stream=7.*n.z+2.3*t;
      n.xy=turn(.082*sin(stream))*n.xy;
      // Individual rolling arcs are about one grain across.
      float phase=6.283185*fract(u*217.)+clock*(2.4+.75*fract(u*19.))+.85*sin(stream);
      spin=vec2(cos(phase),sin(phase));
      vec3 axis=cross(n,vec3(0.,1.,0.));
      n=normalize(n+.0058*(spin.x*axis+spin.y*cross(n,axis)));
      base=surface(n,clock);
      float scatter=pow(u,22.)*(.12+.26*pow(.5+.5*sin(n.y*8.+n.z*3.-t),2.));
      vec3 p=base+n*(scatter+.0042*spin.y+.002*sin(812.2*u));
      p.xy=turn(scatter*.55)*p.xy;
      p.xz=turn(.4*sin(t*.5)+view.x)*p.xz;
      p.yz=turn(-.28+view.y+.2*sin(t*.6))*p.yz;
      p.y+=.028*sin(clock*.38);
      return p;
    }
    void resting(vec3 id, float clock, vec2 view, out vec3 p, out vec3 normal, out vec2 spin) {
      vec3 n,base;
      p=grain(id,clock,view,n,base,spin);
      vec3 d=normalize(cross(n,vec3(.4,1.,0.)));
      normal=normalize(cross(surface(normalize(n+.014*d),clock)-base,surface(normalize(n+.014*cross(n,d)),clock)-base));
      float t=clock*.27;
      normal.xz=turn(.4*sin(t*.5)+view.x)*normal.xz;
      normal.yz=turn(-.28+view.y+.2*sin(t*.6))*normal.yz;
    }
    float bridgeRow(float height) {
      return (height-.52)*(17./.48);
    }
    // The six weights include the resting sphere. Keeping the same seed
    // through each pose lets a new hover interrupt a transition in flight.
    void shape(vec3 id, float clock, vec2 view, out vec3 p, out vec3 normal, out vec2 spin) {
      spin=vec2(0.);
      if(weights[0]>.99999) {
        resting(id,clock,view,p,normal,spin);
        return;
      }
      p=vec3(0.); normal=vec3(0.);
      if(weights[0]>0.) {
        resting(id,clock,view,p,normal,spin);
        p*=weights[0]; normal*=weights[0];
      }
      float t=clock*.36, a=id.x, h=id.y, u=id.z;
      float v=.5+.5*h;
      vec3 q,n;
      float dust=pow(u,23.)*(.08+.13*fract(37.*u));
      if(weights[1]>0.) {
        // Two helical tubes with 17 evenly spaced base pairs.
        float row=bridgeRow(h);
        bool bridge=row>=0.;
        // A slow net drift plus local surges. Bound the speed variation
        // in time so neighboring seeds do not shear apart on long visits.
        float side=v<.38 ? -1. : 1.;
        float lane=v*(6.283185/.38);
        float eddy=sin(.81*clock+lane+1.6*sin(a*2.))+.46*sin(1.43*clock-2.*lane+a);
        float slip=sin(6.283185*fract(u*73.)+clock*(1.3+1.1*u));
        float along=fract(a/6.283185+side*(clock*.022+.012*eddy)+.0018*slip);
        float x=bridge ? (floor(row)-8.)/8.5 : 2.*along-1.;
        float phase=4.9*x+.26*t;
        vec3 radial=vec3(0.,cos(phase),sin(phase));
        vec3 tangent=vec3(0.,-sin(phase),cos(phase));
        vec3 axis=vec3(1.,0.,0.);
        q=axis*(1.38*x);
        if(bridge) {
          n=axis*cos(a)+tangent*sin(a);
          // End at the inner wall of each backbone. Fade motion near the
          // joints so the rungs stay attached without piercing the tubes.
          float direction=cos(2.4*floor(row));
          float across=fract(row+direction*.062*clock+.033*sin(a+.85*clock)+.013*slip);
          float edge=2.*across-1.;
          float span=.38-sqrt(.113*.113-.034*.034);
          q+=span*edge*radial+.034*n;
          dust*=mix(1.,.15*(1.-edge*edge),weights[1]);
        } else {
          float b=lane+.17*sin(t*2.+a*3.);
          vec3 binormal=normalize(1.38*tangent-side*1.862*axis);
          n=cos(b)*radial+sin(b)*binormal;
          q+=side*.38*radial+.113*n;
        }
        mat2 roll=turn(.61+.05*sin(t*.63));
        q.xy=roll*q.xy;n.xy=roll*n.xy;
        p+=weights[1]*q;normal+=weights[1]*n;
      }
      // Tiny differences in speed accumulate only over a bounded arc, so
      // the surface stays populated even after a long hover.
      float slip=.005*sin(149.*u+clock*(1.1+1.2*u));
      if(weights[2]>0.) {
        float k=floor(v*3.), b=6.283185*fract(v*3.);
        // Counter-rotating currents spiral around each tube.
        float direction=k==1. ? -1. : 1.;
        float orbit=a+direction*(clock*(.092+.012*k)+.054*sin(b+.93*clock)
                    +.038*sin(a*3.-clock*.78))+slip;
        b+=.25*sin(2.*a+t+k)+.15*clock;
        vec3 radial=vec3(cos(orbit),0.,sin(orbit));
        n=radial*cos(b)+vec3(0.,sin(b),0.);
        q=radial*.94+n*.136;
        mat2 pitch=turn(.38+k*1.09+.36*sin(t+k));
        mat2 roll=turn(.51*k+.25*cos(t*.84+k));
        q.yz=pitch*q.yz;n.yz=pitch*n.yz;
        q.xy=roll*q.xy;n.xy=roll*n.xy;
        p+=weights[2]*q;normal+=weights[2]*n;
      }
      if(weights[3]>0.) {
        float k=floor(v*27.);
        vec3 cell=vec3(mod(k,3.),mod(floor(k/3.),3.),floor(k/9.))-1.;
        float b=3.141593*(fract(v*27.)-.5);
        vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));
        // Rotate the sampling directions before projecting onto the cube.
        // The grains roll over the edges while the flat faces keep their shape.
        float stream=clock*.19+.14*sin(.87*clock+3.*d.y+k)+slip*4.;
        d.xz=turn(mod(k,2.)<1. ? stream : -stream)*d.xz;
        d.yz=turn(.18*sin(.72*clock+4.*d.x+k))*d.yz;
        n=normalize(d*d*d*d*d);
        float gap=.526+.06*cos(t*1.6+dot(cell,vec3(-.81,.95,.36)));
        q=cell*gap+.218*d/pow(dot(d*d*d,d*d*d),1./6.);
        mat2 yaw=turn(.65+.27*sin(t));
        q.xz=yaw*q.xz;n.xz=yaw*n.xz;
        q.yz=turn(-.46)*q.yz;n.yz=turn(-.46)*n.yz;
        p+=weights[3]*q;normal+=weights[3]*n;
      }
      if(weights[4]>0.) {
        // Drift across the relief, following the changing height at each point.
        float x=2.*fract(a/6.283185+.032*clock+.018*sin(4.*h+.91*clock)
                      +.009*sin(2.*a-.83*clock)+.5*slip)-1.;
        float z=h+(1.-h*h)*(.054*sin(4.*x-t)+.021*sin(7.*h+clock));
        float b=3.7*x+2.6*z-t, c=4.*z+1.8*t, e=6.*x-3.*z+1.6*t;
        q=vec3(1.29*x,.32*sin(b)+.22*cos(c)+.15*cos(e),1.03*z);
        n=normalize(vec3((.9*sin(e)-1.184*cos(b))/1.29,1.,-.832*cos(b)+.88*sin(c)-.45*sin(e)));
        q.yz=turn(.59)*q.yz;n.yz=turn(.59)*n.yz;
        q.xy=turn(.15)*q.xy;n.xy=turn(.15)*n.xy;
        p+=weights[4]*q;normal+=weights[4]*n;
      }
      if(weights[5]>0.) {
        // Curl outward from the center and return under the petals.
        float b=6.283185*v+.24*clock+.19*sin(3.*a+.88*clock)+slip*3.;
        float petal=a+.045*clock+.037*sin(b-clock*.83)+slip;
        float phase=3.*petal+.22*t;
        float r=.66+.17*cos(2.*phase)+.28*cos(b);
        q=vec3(r*cos(petal),r*sin(petal),.32*sin(b)+.29*sin(phase));
        n=vec3(cos(petal)*cos(b),sin(petal)*cos(b),sin(b));
        mat2 roll=turn(.46*q.z+.16*t);
        q.xy=roll*q.xy;n.xy=roll*n.xy;
        q.yz=turn(-.31)*q.yz;n.yz=turn(-.31)*n.yz;
        p+=weights[5]*q;normal+=weights[5]*n;
      }
      normal=normalize(normal+vec3(0.,0.,.00001));
      float energy=0.;
      for(int i=0;i<6;i++) energy+=weights[i]*weights[i];
      float drift=(1.-energy)*(.18+.54*fract(u*641.));
      p+=drift*vec3(cos(a*29.),sin(a*29.),sin(113.*u));
      p+=normal*(1.-weights[0])*(dust+.006*sin(812.2*u));
    }
`
  const vertex = `
    attribute vec3 seed;
    uniform float time, scale, haloStrength;
    uniform bool haloPass;
    uniform float baseTheme;
    varying mediump float dark;
    varying mediump vec2 flare;
    uniform mediump vec2 sweep;
    varying vec4 night;
    uniform vec2 tilt;
    uniform vec3 startPose;
    uniform vec2 reversal;
    varying float light;
    varying vec3 reflection;
    varying mediump vec4 roll;
    mat2 turn(float a) {
      float c=cos(a), s=sin(a);
      return mat2(c,s,-s,c);
    }
    ${form ? particlePose(form) : sphere}
    attribute vec3 neighborA, neighborB;
    float diameter(float u) {
      return (.76+.57*fract(u*517.))*(1.-.5*smoothstep(.94,1.,u));
    }
    // Blend both contacts so a change of nearest neighbor cannot flip the highlight.
    vec3 contact(vec3 delta, float other, inout vec4 hit) {
      float gap=max(length(delta),.00001);
      // The 27 cubes distribute the same population over a larger surface.
      float span=${framed ? '.007*aspect' : form ? '.0074' : '(.0074+.0028*weights[3])'}*(diameter(seed.z)+diameter(other));
      vec3 direction=delta/gap;
      float pressure=1.-smoothstep(.32,1.,gap/span);
      float intensity=pressure*pressure*(1.-abs(direction.z));
      hit+=vec4(direction*intensity,intensity);
      return direction*max(0.,span-gap)*.24;
    }
    // Move along the local tangent plane and rise slightly over adjacent beads.
    vec3 movingGrain(vec3 id, float clock, vec2 view, out vec3 normal, out vec2 spin) {
      vec3 p;
      shape(id,clock,view,p,normal,spin);
      float amount=${framed ? 'min(.36,aspect*.68)' : form ? '1.' : '1.-weights[0]'};
      ${form ? '' : 'if(id.y>=.52) amount*=1.-.79*weights[1];'}
      if(amount>0.) {
        vec3 phase=5.*p.yzx+3.*p.zxy+clock*vec3(.92,-.84,1.13);
        vec3 flow=sin(phase);
        float angle=6.283185*fract(id.z*217.)+clock*(2.4+.75*fract(id.z*19.))+.85*flow.x;
        vec2 turnPhase=vec2(cos(angle),sin(angle));
        spin=mix(spin,turnPhase,amount);
        vec3 axis=cross(normal,vec3(0.,1.,0.));
        vec3 orbit=axis*turnPhase.x+cross(normal,axis)*turnPhase.y;
        p+=amount*(.023*(flow-normal*dot(flow,normal))+.006*orbit+.0042*turnPhase.y*normal);
      }
      return p;
    }
    // Distances from each reflected light, shared by shading and the transition.
    vec4 lights(vec3 p, vec3 normal, float t) {
      vec3 ray=reflect(normalize(vec3(p.xy*.055,-1.)),normal);
      ray.xy=turn(.43+.36*sin(t*.62))*ray.xy;
      float strip=abs(ray.y-.42-.24*sin(t*.79+ray.x));
      float edge=abs(ray.x+.68+.16*cos(t*.58+ray.y));
      float band=abs(ray.y-.31-.29*sin(t*.65+ray.x*1.25));
      return vec4(strip,band,edge,ray.z);
    }
    // Evaluate the flight for each member of a neighborhood before resolving
    // contacts. A historical sample uses its own position and local theme.
    float fly(vec3 id, float moment, inout vec3 p, vec3 normal, out vec4 state) {
      state=vec4(baseTheme,0.,0.,0.);
      if(moment<=0.) return 0.;
      if(moment>2.25) { state.x=sweep.y; return 0.; }
      vec3 facing;
      vec2 spin;
      vec3 origin=movingGrain(id,startPose.x,startPose.yz,facing,spin);
      vec4 source=lights(origin,facing,startPose.x*.27);
      float crest=mix(source.x,source.y,baseTheme)+.16*(1.-source.w);
      float flank=.38+.77*source.z+.12*(1.+source.w);
      float delay=min(crest,flank);
      float ripple=sin(5.*origin.x+3.*origin.y+startPose.x*.4)*sin(4.*origin.z-2.*origin.y);
      float u=id.z;
      float arrival=.07+.95*(1.-exp(-1.55*delay))+.084*ripple+.037*fract(u*53.);
      float age=moment-max(.055,arrival);
      state.x=mix(baseTheme,sweep.y,smoothstep(-.05,.26,age));
      float intensity=(.36+.64*exp(-1.8*delay))*smoothstep(-.055,.04,age);
      state.y=intensity*.43*exp(-age*age*180.);
      state.z=intensity*.52*exp(-age*age*46.);
      float life=.55+.31*fract(u*251.);
      if(age<=0. || age>=life+.24) return 0.;
      float peak=.17+.08*fract(u*419.);
      float rise=smoothstep(0.,peak,age);
      float fall=1.-smoothstep(peak,life,age);
      float spread=rise*fall;
      float angle=6.283185*fract(u*613.);
      float reach=.06+.37*fract(u*173.);
      vec3 drift=vec3(cos(angle),sin(angle),fract(u*899.)-.25);
      vec3 offset=spread*reach*(.74*drift+.35*normal+.35*p);
      offset.y*=1.-.7*smoothstep(.68,1.24,abs(p.y));
      p+=offset*${framed ? 'vec3(.85*aspect,.2,.15)' : '1.'};
      // A returning bead can brighten a contact, never empty space.
      state.w=smoothstep(life-.16,life,age)*(1.-smoothstep(life,life+.24,age));
      return spread;
    }
    float pose(float clock, vec2 view, float moment, out vec3 p, out vec3 normal) {
      vec2 spin,otherSpin;
      vec3 normalA,normalB;
      p=movingGrain(seed,clock,view,normal,spin);
      vec3 a=movingGrain(neighborA,clock,view,normalA,otherSpin);
      vec3 b=movingGrain(neighborB,clock,view,normalB,otherSpin);
      vec4 state,sa,sb;
      float spread=fly(seed,moment,p,normal,state);
      fly(neighborA,moment,a,normalA,sa);
      fly(neighborB,moment,b,normalB,sb);
      dark=state.x;
      flare=state.yz;
      vec3 deltaA=a-p,deltaB=b-p;
      vec4 hit=vec4(0.);
      p-=contact(deltaA,neighborA.z,hit);
      float first=hit.w;
      p-=contact(deltaB,neighborB.z,hit);
      float landing=first*max(state.w,sa.w)+(hit.w-first)*max(state.w,sb.w);
      vec2 facing=hit.xy/max(.001,hit.w);
      float glint=min(hit.w,.94)*(.26+.56*abs(spin.x));
      roll=vec4(facing*vec2(1.,-1.),min(1.,glint+.32*landing),spin.x);
      return spread;
    }
    void main() {
      float u=seed.z;
      vec3 p,normal;
      roll=vec4(0.);
      // Stagger contact samples across grains. A bright contact leaves
      // a short-lived footprint at its original position as it spreads.
      if(haloPass) {
        float age=fract(time/.34+fract(u*313.));
        float past=sweep.x-.68*age;
        if(reversal.x>=0.) {
          float sinceTurn=abs(sweep.x-reversal.x);
          past=reversal.x+reversal.y*abs(sinceTurn-.68*age);
        }
        pose(time-.34*age,tilt,past,p,normal);
        // Match the contact threshold to each surface's packing density.
        float threshold=${form === 'fragments' ? '.20' : form ? '.35' :
          '.35+.09*weights[0]-.035*weights[2]-.09*weights[3]+.12*weights[4]+.045*weights[5]'};
        float strength=smoothstep(threshold,.74,roll.z)*haloStrength;
        float envelope=smoothstep(0.,.09,age)*(1.-smoothstep(.09,1.,age));
        float depth=1./(1.-p.z*.055);
        gl_Position=vec4((p.xy+${framed ? '.005*aspect' : '.006'}*roll.xy*vec2(1.,-1.))*${projection},-p.z*.45-.012,1.);
        gl_PointSize=max(1.,scale*(2.+7.*age));
        if(strength<.01) gl_Position.x=3.;
        roll.z=strength*envelope;
        return;
      }
      float spread=pose(time,tilt,sweep.x,p,normal);
      vec4 lit=lights(p,normal,time*.27);
      float depth=1./(1.-p.z*.055);
      gl_Position=vec4(p.xy*${projection},-p.z*.45,1.);
      gl_PointSize=max(1.,scale*(.76+.57*fract(u*517.))*(1.-.5*smoothstep(.94,1.,u))*depth*(1.-.35*spread));
      ${framed ? `
      float height=.5-.5*p.y;
      float loose=smoothstep(front-.17,front+.13,height);
      gl_PointSize*=1.-.73*loose;
      if(fract(u*377.) < .94*loose*loose) gl_Position.x=3.;
      vec4 gaps=abs(junctions-height);
      float gap=min(min(gaps.x,gaps.y),min(gaps.z,gaps.w));
      float junction=exp(-gap*gap*1250.)*smoothstep(-.15,.55,p.x/aspect);
      float joining=exp(-pow(abs(height-front+.14)*13.,2.));
      flare.y+=(.36*joining+.94*junction)*fract(53.*u);
      flare.x+=.26*junction*pow(fract(131.*u),3.);` : ''}
      float soft=max(0.,dot(normal,normalize(vec3(-.55,.85,.24))));
      float rim=pow(1.-abs(normal.z),3.);
      light=.012+.34*soft*soft+.13*rim+.028*fract(u*341.);
      night=vec4(0.);
      if (dark > 0.) {
        float diffuse=max(0.,dot(normal,normalize(vec3(-.5,.72,.62))));
        night.w=.16+.46*diffuse+.35*rim+.085*fract(u*341.);
      }

      float key=exp(-lit.x*lit.x*42.)*(.63+.37*lit.w);
      float fill=exp(-lit.z*lit.z*95.)*(.48-.32*lit.w);
      vec3 blue=vec3(.018,.19,1.);
      vec3 ice=vec3(.34,.8,1.);
      vec3 violet=vec3(.22,.092,.78);
      if (dark > 0.) {
        // Store the green strip's core, its soft spill and the weaker edge light.
        float band=lit.y;
        float facing=.70+.30*lit.w;
        float core=exp(-band*band*93.)*facing;
        float halo=exp(-band*band*9.)*facing;
        night.xyz=vec3(core,halo,fill)*(.8+.35*fract(u*751.))*(.91+.09*sin(time*1.1+3.*p.y));
      }
      reflection=vec3(0.);
      if (dark < 1.) {
        reflection=(blue*key+ice*pow(key,4.)+violet*fill)*(.65+.65*fract(u*751.));
      }
    }`
  const fragment = `
    precision mediump float;
    uniform bool haloPass;
    varying float light;
    varying vec3 reflection;
    varying vec4 night;
    varying mediump float dark;
    varying mediump vec2 flare;
    uniform mediump vec2 sweep;
    varying mediump vec4 roll;
    void main(){
      vec2 uv=gl_PointCoord*2.-1.;
      float r=dot(uv,uv);
      if(r>1.) discard;
      if(haloPass) {
        float glow=.46*roll.z*exp(-5.5*r);
        gl_FragColor=vec4(glow*mix(vec3(.34,.69,1.),vec3(.31,1.,.59),dark),glow);
        return;
      }
      vec3 n=vec3(uv,sqrt(1.-r));
      float l=max(0.,dot(n,vec3(-.48,-.64,.6)));
      l=mix(l,max(0.,dot(n,normalize(vec3(-.48+.32*roll.w,-.64,.6)))),.68);
      float v=.012+light*(.24+1.05*l)+.30*pow(l,10.);
      float shine=max(0.,dot(n,vec3(.62,-.53,.57)));
      vec3 color=vec3(v)+reflection*(.53+1.95*shine*shine);
      if (dark > 0.) {
        vec3 pearl=mix(vec3(.21,.36,.31),vec3(.88,.96,.88),smoothstep(.14,.76,night.w));
        vec3 silver=pearl*night.w*(.65+.47*l);
        float core=night.x, halo=night.y, edge=night.z;
        vec3 emerald=vec3(.005,.46,.205);
        vec3 wisp=vec3(.36,.94,.37);
        vec3 glow=emerald*(.74*halo+.61*edge)+wisp*core*core;
        vec3 green=silver*(1.-.78*halo)+glow*(.63+.58*shine)+.22*pow(l,12.);
        color=mix(color,green,dark);
      }
      vec3 tint=mix(vec3(.15,.49,1.),vec3(.14,1.,.48),sweep.y);
      vec2 spot=uv-.55*roll.xy;
      float spark=roll.z*(.10+1.38*exp(-dot(spot,spot)*5.));
      color+=spark*mix(vec3(.52,.79,1.),vec3(.53,1.,.71),dark);
      color+=flare.y*tint*.65+flare.x*(.74+.5*tint);
      gl_FragColor=vec4(color,1.);
    }`
  const program = gl.createProgram()
  function attach(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)
  const count = populations[form] || 76000
  const seeds = new Float32Array(count * 3)
  let random = 42
  for (let i = 0; i < count; i++) {
    random = random * 16807 % 2147483647
    seeds[i*3] = (i * 2.399963229728653) % (Math.PI * 2)
    seeds[i*3+1] = 1 - (i + .5) * 2 / count
    seeds[i*3+2] = random / 2147483647
  }
  const buffers = new Map()
  function attribute(name, values) {
    if (!buffers.has(name)) buffers.set(name, gl.createBuffer())
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(name))
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0)
  }
  attribute('seed', seeds)
  // Nearby seeds on each parametric surface follow Fibonacci offsets.
  // Narrow bridges, individual cubes and continuous sheets have different spacing.
  const edges = [1,2,3,5,8,13,21,34,55,89,144,233,377,610].map(step =>
    ({ step, chord: 4 * Math.sin(step * 2.399963229728653 / 2) ** 2 }))
  const left = new Float32Array(seeds.length), right = new Float32Array(seeds.length)
  let neighborhood = -1
  function chooseNeighbors(index) {
    if (index === neighborhood) return
    neighborhood = index
    for (let i = 0; i < count; i++) {
      const h = seeds[3*i+1], v = .5 + .5*h
      let offset
      if (framed) offset = v>=.76 ? 34 : 377
      else if (index === 0) {
        const r2 = 1 - h*h
        let best = Infinity
        for (const { step, chord } of edges) {
          const distance = chord*r2 + (2*step/count)**2 / r2
          if (distance < best) { best = distance; offset = step }
        }
      } else if (index === 1) offset = v >= .76 ? 55 : 377
      else if (index === 3) offset = 55
      else offset = index === 5 ? 377 : 233
      const a = i >= offset ? i-offset : i+offset
      const b = i+offset < count ? i+offset : i-offset
      for (let j = 0; j < 3; j++) {
        left[i*3+j] = seeds[a*3+j]
        right[i*3+j] = seeds[b*3+j]
      }
    }
    attribute('neighborA', left)
    attribute('neighborB', right)
  }
  chooseNeighbors(0)
  gl.enable(gl.DEPTH_TEST)
  const uniform = name => gl.getUniformLocation(program, name)
  const time = uniform('time'), scale = uniform('scale'), tilt = uniform('tilt'), baseTheme = uniform('baseTheme')
  let seconds = 4, last = 0, frame, visible = false
  let x = 0, y = 0, targetX = 0, targetY = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !reduced.matches
  const reversal = uniform('reversal')
  const haloPass = uniform('haloPass'), haloStrength = uniform('haloStrength')
  const sweep = uniform('sweep'), startPose = uniform('startPose')
  const theme = () => document.documentElement.dataset.theme === 'dark' ? 1 : 0
  let blend = theme(), elapsed = -1, change = null
  const ease = t => t*t*(3-2*t)
  // Navigation, cards and featured articles share destination poses.
  const weights = new Float32Array([1, 0, 0, 0, 0, 0])
  const weightUniform = uniform('weights[0]')
  let morph
  if (!form) {
    const destinations = ['/', '/wiki/', '/setup/', '/tools/', '/devlog/', '/about/']
    let selected = 0
    function select(index) {
      if (index === selected) return
      selected = index
      morph = { from: weights.slice(), target: index, age: 0 }
    }
    for (const link of document.querySelectorAll('nav a, .portals a, .actions a, .featured a')) {
      if (link.origin !== location.origin) continue
      const index = destinations.findIndex((path, i) => i && link.pathname.startsWith(path))
      if (index < 0) continue
      link.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') select(index)
      })
      link.addEventListener('pointerleave', () => select(0))
      link.addEventListener('focus', () => { if (link.matches(':focus-visible')) select(index) })
      link.addEventListener('blur', () => select(0))
    }
    window.addEventListener('pagehide', () => select(0))
  }
  function advanceMorph(dt) {
    if (!morph) return
    morph.age += dt
    const progress = ease(Math.min(1, morph.age / .78))
    for (let i = 0; i < weights.length; i++) {
      weights[i] = morph.from[i] * (1 - progress) + (i === morph.target ? progress : 0)
    }
    if (weights[morph.target] >= .5) chooseNeighbors(morph.target)
    if (progress === 1) morph = null
  }
  function updateTheme(now) {
    if (!change) return
    const ms = Math.max(0, now - change.start)
    const { from, to, direction, turn, animate } = change
    elapsed = animate ? turn + direction*ms/1000 : -1
    if (!animate) blend = from + (to-from)*ease(Math.min(1, ms/1000))
    // Keep the sweep alive until the last contact footprint has faded.
    const settled = direction > 0 ? elapsed >= 2.94 : elapsed <= -.68
    if (reduced.matches || (animate ? settled : ms >= 1000)) {
      blend = to
      elapsed = -1
      change = null
    }
  }
  const travel = uniform('travel'), front = uniform('front')
  const story = framed && canvas.closest('.biography')
  const markers = framed && story.querySelectorAll('h2, .shelf h3')
  const junctions = uniform('junctions')
  const anchors = new Float32Array(4)
  let layoutChanged = true
  if (framed) {
    const invalidate = () => { layoutChanged = true }
    window.addEventListener('scroll', invalidate, { passive: true })
    new ResizeObserver(invalidate).observe(story)
  }
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (!form) gl.uniform1fv(weightUniform, weights)
    if (framed && layoutChanged) {
      layoutChanged = false
      const {top, height} = canvas.getBoundingClientRect()
      const distance = top - story.getBoundingClientRect().top
      anchors.fill(-2)
      let index = 0
      for (const marker of markers) {
        const rect = marker.getBoundingClientRect()
        const y = (rect.top + rect.height / 2 - top) / height
        if (y > 0 && y < 1 && index < anchors.length) anchors[index++] = y
      }
      gl.uniform4fv(junctions, anchors)
      const remaining = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY)
      const finish = ease(Math.max(0, 1 - remaining / height))
      gl.uniform1f(travel, reduced.matches ? 0 : (distance / height) % 1)
      gl.uniform1f(front, reduced.matches ? 1.3 : .76 + .51*finish)
    }
    gl.uniform1f(time, seconds)
    gl.uniform2f(tilt, x, y)
    gl.uniform1f(baseTheme, change && change.animate ? change.from : blend)
    gl.uniform2f(sweep, elapsed, change ? change.destination : blend)
    gl.uniform2f(reversal, change && change.reversed ? change.turn : -1, change ? change.direction : 1)
    gl.drawArrays(gl.POINTS, 0, count)
    // Suppress afterglow while grains are dispersed between shapes.
    const settled = form ? 1 : Math.max(...weights)
    if (settled > .76) {
      gl.uniform1f(haloStrength, ease(Math.min(1, (settled - .76) / .24)))
      gl.uniform1i(haloPass, 1)
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      gl.drawArrays(gl.POINTS, 0, count)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
      gl.uniform1i(haloPass, 0)
    }
  }
  function tick(now) {
    const dt = Math.min(.06, (now - last) / 1000)
    last = now
    if (playing) {
      advanceMorph(dt)
      seconds += dt * .5
      x += (targetX-x) * dt * 2
      y += (targetY-y) * dt * 2
    }
    updateTheme(now)
    draw()
    if (playing || change) frame = requestAnimationFrame(tick)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (control) {
      control.setAttribute('aria-label', playing ? '暂停粒子动画' : '播放粒子动画')
      control.dataset.playing = playing
    }
    if (!visible || document.hidden || gl.isContextLost()) return
    if (playing || change) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    } else {
      draw()
    }
  }
  function resize() {
    // Measure the layout container independently of the canvas backing store.
    const cssWidth = Math.min(canvas.parentElement.clientWidth, document.documentElement.clientWidth)
    const width = Math.min(2048, Math.round(cssWidth * Math.min(2, devicePixelRatio)))
    if (!width || gl.isContextLost()) return
    layoutChanged = true
    const height = framed ? Math.min(4096, Math.max(1, Math.round(width * canvas.parentElement.clientHeight / cssWidth))) : Math.round(width / 1.2)
    if (form) gl.uniform1f(uniform('aspect'), width / height)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    gl.viewport(0, 0, width, canvas.height)
    gl.uniform1f(scale, framed ? Math.min(height * .0036, width * .018) : width * (sizes[form] || .0052))
    draw()
  }
  resize()
  canvas.classList.add('ready')
  if (control) {
    control.hidden = false
    control.onclick = () => { playing = !playing; refresh() }
  }
  canvas.onpointermove = event => {
    targetX = .45 * (event.offsetX / canvas.clientWidth - .5)
    targetY = .35 * (event.offsetY / canvas.clientHeight - .5)
  }
  canvas.onpointerleave = () => { targetX = targetY = 0 }
  new ResizeObserver(resize).observe(canvas.parentElement)
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() }).observe(canvas)
  new MutationObserver(() => {
    const to = theme()
    if (to === (change ? change.to : blend)) return
    const now = performance.now()
    updateTheme(now)
    if (change && change.animate && elapsed > 0 && elapsed < 2.25) {
      // Reverse the same flight rather than resetting all beads to the shell.
      change = { ...change, start: now, turn: elapsed, to, direction: -change.direction, reversed: true }
    } else {
      if (change && change.animate) blend = change.to
      gl.uniform3f(startPose, seconds, x, y)
      change = { start: now, from: blend, to, destination: to, direction: 1, turn: 0,
        animate: playing && !reduced.matches }
      elapsed = -1
    }
    if (reduced.matches || !visible || document.hidden) {
      change = null
      blend = to
      elapsed = -1
      draw()
    }
    refresh()
  }).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']})
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pageshow', refresh)
  reduced.addEventListener('change', () => { layoutChanged = true; playing = !reduced.matches; refresh() })
  canvas.addEventListener('webglcontextlost', () => {
    playing = false
    refresh()
    if (control) control.hidden = true
    canvas.classList.remove('ready')
  })
})()
