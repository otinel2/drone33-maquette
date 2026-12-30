import * as THREE from 'three';
const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const N = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.)*.08;}`;
export function Post(renderer, mobile) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }), rt = T({ samples: mobile ? 2 : 4 }), a = T({ depthBuffer: false }), b = T({ depthBuffer: false });
  const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  const br = M('varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(.9,2.2,l),vec3(6.)),1.);}', { t: { value: null } });
  const bl = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<7;i++){float f=float(i);float w=.8*exp(-f*f*.09)/5.;c+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const u = { t: { value: rt.texture }, bt: { value: a.texture }, asp: { value: 1 }, time: { value: 0 }, iris: { value: 0 }, cloud: { value: 0 }, scan: { value: 0 }, wind: { value: 0 }, dust: { value: 0 }, dark: { value: 0 }, therm: { value: 0 }, dim: { value: 0 }, flash: { value: 0 }, fish: { value: 0 }, zone: { value: new THREE.Vector4(0, 0, 1, 1) }, zk: { value: 0 }, gr: { value: .028 }, ndvi: { value: 0 } };
  const fin = M(`varying vec2 v;uniform sampler2D t,bt;uniform float asp,time,iris,cloud,scan,wind,dust,dark,therm,dim,flash,fish,zk,gr,ndvi;uniform vec4 zone;${N}
    vec3 pal(float x){return x<.25?mix(vec3(.01,.0,.05),vec3(.16,.02,.36),x*4.):x<.5?mix(vec3(.16,.02,.36),vec3(.72,.04,.2),x*4.-1.):x<.75?mix(vec3(.72,.04,.2),vec3(1.4,.5,.05),x*4.-2.):mix(vec3(1.4,.5,.05),vec3(2.2,1.9,1.2),x*4.-3.);}
    vec3 pal2(float x){return x<.09?vec3(.018,.02,.03):x<.4?mix(vec3(.75,.02,.02),vec3(1.1,.3,.03),x*3.2-.28):x<.62?mix(vec3(1.1,.3,.03),vec3(1.05,.85,.08),(x-.4)*4.5):mix(vec3(1.05,.85,.08),vec3(.03,.42,.08),min(1.,(x-.62)*3.));}
    void main(){vec2 p=(v-.5)*vec2(asp,1.);vec2 uv=v;
      uv=.5+(uv-.5)*(1.-fish*.16+fish*.3*dot(p,p));
      vec3 c;
      if(wind>.004){c=vec3(0.);float j=h(v*913.+time);for(int i=0;i<10;i++){float f=(float(i)+j)/10.-.5;vec2 q=uv-.5;float an=f*wind*.22;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q*(1.+f*wind*.42);c+=texture2D(t,q+.5).rgb;}c/=10.;}
      else c=texture2D(t,uv).rgb;
      bool th=v.x<therm; if(th)c=ndvi>0.?pal2(clamp(c.r,0.,1.)):pal(clamp(c.r,0.,1.)); else c+=texture2D(bt,uv).rgb*.62;
      if(therm>0.&&therm<1.)c+=vec3(3.,.05,.08)*smoothstep(.0035,0.,abs(v.x-therm));
      c*=1.-dim; c*=1.-.42*smoothstep(.35,1.15,length(p));
      if(cloud>0.){float f=fb(p*1.6+vec2(time*.05,-cloud*1.6))*.75+fb(p*4.+cloud*2.)*.25;float m=smoothstep(1.-cloud*1.25,1.35-cloud*1.25,f+.12);c=mix(c,vec3(.085,.09,.1)*(.55+f*1.1),m);}
      if(dust>0.){float r=length(p),an=atan(p.y,p.x);float s=n(vec2(an*5.+r*3.-time*.6,r*2.2-dust*4.));float m=smoothstep(1.02-dust*1.3,1.3-dust*1.3,s*.6+.4*(1.-abs(r-dust)));c=mix(c,vec3(.012)+vec3(.05)*s*s,m);}
      // lisibilité : les hautes lumières sont compressées dans la zone occupée par le texte (zone = gauche, haut, droite, bas)
      if(zk>0.){vec2 z=vec2(v.x,1.-v.y);float m=smoothstep(zone.x-.1,zone.x,z.x)*smoothstep(zone.z+.1,zone.z,z.x)*smoothstep(zone.y-.1,zone.y,z.y)*smoothstep(zone.w+.1,zone.w,z.y)*zk;c=mix(c,c/(1.+max(c.r,max(c.g,c.b))/.075),m);}
      if(scan!=0.){float y=1.-v.y;float e=scan>0.?scan:1.+scan;bool cov=scan>0.?y<e:y>e;if(cov)c=vec3(.004);c+=vec3(1.1,.0,.012)*(smoothstep(.004,0.,abs(y-e))+.07*smoothstep(.12,0.,abs(y-e)))*step(.001,e)*step(e,.999);}
      if(iris>0.){float an=atan(p.y,p.x)+iris*1.1,R=length(p),k=6.2831853/7.;float s=mod(an,k)-k*.5;float d=R*cos(s)/cos(k*.5);float rad=(1.-iris)*1.35*max(asp,1.)*.75;float m=smoothstep(rad,rad+.004,d);float ed=smoothstep(.02,0.,abs(d-rad))*step(rad,d);float seam=smoothstep(.006,0.,abs(sin(an*3.5+(d-rad)*2.2))*d*.3);c=mix(c,vec3(.006)+vec3(.05)*seam+vec3(.7,.01,.02)*ed,m);}
      c*=1.-dark; c+=flash;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(h(v*vec2(1231.,977.)+fract(time)*7.)-.5)*gr;
    }`, u);
  const pass = (m, to) => { q.material = m; renderer.setRenderTarget(to); renderer.render(sc, cam); };
  return {
    u, size(w, h) { rt.setSize(w, h); const k = 4; a.setSize(w / k | 0, h / k | 0); b.setSize(w / k | 0, h / k | 0); u.asp.value = w / h; },
    render(scene, camera) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      br.uniforms.t.value = rt.texture; pass(br, a);
      for (const s of [1, 2.2]) { bl.uniforms.t.value = a.texture; bl.uniforms.d.value.set(s / a.width, 0); pass(bl, b); bl.uniforms.t.value = b.texture; bl.uniforms.d.value.set(0, s / a.height); pass(bl, a); }
      pass(fin, null);
    },
  };
}
