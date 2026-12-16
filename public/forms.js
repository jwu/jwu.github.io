// Coordinates are in the frame of each composition. The renderer supplies
// its aspect ratio so circular cross sections stay round as the page reflows.
function particlePose(form) {
  const forms = {
    helix: `
      // Recycle one viewport of grains. Both the twist and the rung spacing
      // are periodic over this interval, so scrolling follows one long helix.
      float side=v<.38 ? -1. : 1.;
      bool rung=v>=.76;
      float row=(v-.76)*100.;
      float lane=v*16.5347;
      float eddy=.006*sin(.74*clock+lane+sin(12.*u))+.002*sin(2.*lane-1.34*clock);
      float along=rung ? (floor(row)+.5)/24. : u+side*(clock*.018+eddy+.17*slip);
      float y=fract(along-travel);
      float phase=12.56637*along+.24*t+.26*sin(6.283185*along+t*.43);
      float radius=.548*aspect;
      vec3 radial=vec3(cos(phase),0.,sin(phase));
      vec3 tangent=vec3(-sin(phase),0.,cos(phase));
      vec3 axis=vec3(0.,-1.,0.);
      p=vec3(0.,1.-2.*y,0.);
      if(rung) {
        float across=fract(row+.064*clock*cos(2.4*floor(row))+.036*sin(6.283185*u+t)+slip);
        normal=axis*cos(6.283185*u)+tangent*sin(6.283185*u);
        p+=.41*aspect*(2.*across-1.)*radial+.043*aspect*normal;
      } else {
        vec3 binormal=normalize(tangent-side*radius*6.283185*axis);
        float b=lane+.16*sin(t*2.+u*19.);
        normal=cos(b)*radial+sin(b)*binormal;
        p+=side*radius*radial+.145*aspect*normal;
      }
      // The connecting rungs settle slightly after the backbones.
      float loose=smoothstep(front-(rung ? .23 : .17),front+.12,y+.045*slip);
      float grain=fract(331.*seed.z);
      float drift=loose*(.19+.66*grain)+.18*pow(seed.z,18.);
      float angle=seed.z*187.+clock*(.39+.23*grain);
      p.x=mix(p.x,0.,loose*.58)+aspect*drift*cos(angle);
      p.y+=drift*.16*sin(angle);
      p.z+=aspect*drift*sin(angle);`,
    fragments: `
      float k=floor(8.*v);
      float h=v*2.-1.;
      // Adjacent slices carry the grains in opposite directions.
      float direction=mod(k,2.)<1. ? 1. : -1.;
      float a=u*6.283185+direction*(.081*clock+.061*sin(8.*h+.82*clock))+slip;
      float r=sqrt(max(0.,1.-h*h));
      normal=vec3(r*cos(a),h,r*sin(a));
      p=normal;
      p.x+=.34*sin(t+k*1.7);
      p.z+=.15*cos(t+k);
      p.y+=.04*sin(t*.8);
      float dust=pow(seed.z,17.)*.13;
      p.xy+=dust*vec2(cos(seed.x*71.)/aspect,sin(seed.x*71.));`
  }
  return `
    uniform float aspect, travel, front;
    uniform vec4 junctions;
    void shape(vec3 seed, float clock, vec2 view, out vec3 p, out vec3 normal, out vec2 spin) {
      spin=vec2(0.);
      float t=clock*.53;
      float slip=.006*sin(149.*seed.z+clock*(1.1+seed.z));
      float u=seed.x/6.283185, v=(seed.y+1.)*.5;
      ${forms[form]}
    }`
}
