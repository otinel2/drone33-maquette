import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- uniformes partagés par tous les matériaux ---------- */
export const U = {
  uTime: { value: 0 }, uNight: { value: 1 }, uContour: { value: 0 }, uContourC: { value: V(172, 0, 30) },
  uTherm: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uBuildY: { value: 999 }, uNdvi: { value: 0 },
};

/* ---------- relief ---------- */
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
export const river = z => 40 * Math.cos(z / 120);
export const PAD = V(95, 3, 75), CHATEAU = V(165, 13, -50), SITE = V(112, 3, -150), SPIRE = V(-40, 0, 40);
const flat = [[PAD, 12, 26], [CHATEAU, 24, 46], [SITE, 26, 50]];
export function ground(x, z) {
  const d = x - river(z);
  let h = 0;
  if (d > 0) h = ss(42, 130, d) * (6 + 34 * noise(x / 62 + 3.1, z / 62) * (0.55 + 0.45 * noise(x / 24, z / 24 + 7)));
  for (const [c, a, b] of flat) h = lerp(c.y, h, ss(a, b, Math.hypot(x - c.x, z - c.z)));
  return lerp(-5, h, ss(22, 28, Math.abs(d)));
}

/* ---------- obstacles (mode pilotage) ---------- */
const cells = new Map(), CS = 12;
function solid(x, z, hw, hd, top) {
  for (let i = Math.floor((x - hw) / CS); i <= Math.floor((x + hw) / CS); i++)
    for (let j = Math.floor((z - hd) / CS); j <= Math.floor((z + hd) / CS); j++) {
      const k = i + ',' + j; (cells.get(k) || cells.set(k, []).get(k)).push([x - hw, x + hw, z - hd, z + hd, top]);
    }
}
export function floorAt(x, z) {
  let h = Math.max(ground(x, z), -1);
  for (const c of cells.get(Math.floor(x / CS) + ',' + Math.floor(z / CS)) || [])
    if (x > c[0] && x < c[1] && z > c[2] && z < c[3]) h = Math.max(h, c[4]);
  return h;
}

/* ---------- matériau commun : fenêtres, courbes de niveau, thermique, reconstruction ---------- */
export function mat(p, o = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...p });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix*wq;
        #endif
        vW = (modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uTime,uNight,uContour,uTherm,uBuildY,uNdvi; uniform vec2 uRes; uniform vec3 uContourC;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n21(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${o.build ? 'if(vW.y>uBuildY) discard;' : ''}
        vec3 gN = inverseTransformDirection(normalize(vNormal),viewMatrix);
        float heat = ${(o.heat ?? 0.25).toFixed(2)};
        ${o.ground ? `float fld = n21(vW.xz*.045); diffuseColor.rgb *= .62+.75*n21(vW.xz*.35)*.5+.45*fld; heat = .16+.16*n21(vW.xz*.12);` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${o.water ? `{ float t=uTime; vec2 q=vW.xz;
          vec2 w=vec2(n21(q*.55+vec2(t*.5,t*.22))-.5, n21(q*.55+vec2(9.-t*.3,t*.4))-.5)*.15+vec2(n21(q*2.1+t*.9)-.5,n21(q*2.1-t*.7)-.5)*.05;
          w*=exp(-length(vViewPosition)*.012); normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${o.win ? `if(abs(gN.y)<.35){
          vec2 c=vec2(dot(vW.xz,normalize(vec2(-gN.z,gN.x))),vW.y)/vec2(1.9,2.7); vec2 id=floor(c),f=fract(c);
          float aa=max(fwidth(c.x),fwidth(c.y)); float fade=smoothstep(1.1,.35,aa);
          float w=smoothstep(.28,.28+aa,f.x)*smoothstep(.72+aa,.72,f.x)*smoothstep(.2,.2+aa,f.y)*smoothstep(.78+aa,.78,f.y);
          float r=h21(id+floor(vW.xz*.09)); float on=step(${(o.lit ?? 0.74).toFixed(2)},r);
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.28,w*fade);
          totalEmissiveRadiance+=mix(.16,w,fade)*on*vec3(1.,.66,.34)*(.7+1.6*fract(r*31.))*uNight;
          heat=mix(heat,.62+.33*fract(r*17.),w*fade); }` : ''}
        ${o.build ? 'totalEmissiveRadiance += vec3(1.6,.02,.03)*smoothstep(.5,0.,uBuildY-vW.y)*step(uBuildY,60.);' : ''}
        ${o.ground ? `if(uContour>0.){ float dR=distance(vW.xz,uContourC.xz); float rev=smoothstep(.05,.5,vW.y)*smoothstep(uContour*170.,uContour*170.-14.,dR);
          float a=vW.y/1.6, l=1.-smoothstep(0.,1.4,abs(fract(a-.5)-.5)/fwidth(a)); float b=vW.y/8., L=1.-smoothstep(0.,2.,abs(fract(b-.5)-.5)/fwidth(b));
          float ring=smoothstep(5.,0.,abs(dR-uContour*170.+7.))*step(uContour,.99)*smoothstep(.05,.5,vW.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018)+vec3(.05)*smoothstep(4.,34.,vW.y),rev*.92);
          totalEmissiveRadiance+=rev*(l*vec3(.42)+L*vec3(1.5,.03,.05))+ring*vec3(1.4,.02,.04);} ` : ''}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if(gl_FragCoord.x/uRes.x<uTherm){ float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
          float hh=uNdvi>0.?${o.vine ? 'smoothstep(.12,.8,n21(vW.xz*.034+3.)*.62+n21(vW.xz*.11)*.3+n21(vW.xz*.6)*.12)*.86+.14' : '.02'}:heat+(n21(vW.xz*.7+vW.y*.8)-.5)*.2-fr*.1; gl_FragColor=vec4(vec3(clamp(hh,.02,1.)),1.); }`);
    if (o.heat !== undefined && !o.fogTherm) s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', 'if(gl_FragCoord.x/uRes.x>=uTherm){\n#include <fog_fragment>\n}');
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}

export const instancedMesh = (...a) => instanced(...a);
export const cone = (r, h, n = 24) => new THREE.ConeGeometry(r, h, n);
export const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
export const cyl = (r1, r2, h, x = 0, y = 0, z = 0, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z);
export const hip = (w, h, d, x = 0, y = 0, z = 0, k = 0) => new THREE.CylinderGeometry(.7071 * k, .7071, 1, 4).rotateY(Math.PI / 4).scale(w, h, d).translate(x, y + h / 2, z);
export const merge = a => mergeGeometries(a.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
const dummy = new THREE.Object3D();
function instanced(geo, m, list, shadow = true) {
  const im = new THREE.InstancedMesh(geo, m, list.length), c = new THREE.Color();
  list.forEach((l, i) => {
    dummy.position.set(l[0], l[1], l[2]); dummy.scale.set(l[3], l[4], l[5]); dummy.rotation.set(0, l[6] || 0, 0); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    im.setColorAt(i, l[7] !== undefined ? c.setScalar(l[7]) : c.setScalar(1));
  });
  im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; return im;
}

/* ---------- monde ---------- */
export function buildWorld(scene, mobile) {
  const W = {}, add = (g, m, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = true; scene.add(o); return o; };
  const stone = mat({ color: '#8d857a' }, { heat: .34 }), slate = mat({ color: '#2b2d31', roughness: .6 }, { heat: .5 });
  const conc = mat({ color: '#77746f' }, { heat: .3 }), steel = mat({ color: '#b9b9b6', roughness: .4, metalness: .5 }, { heat: .2 });
  const glow = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });

  // sol
  const n = mobile ? 170 : 260, g = new THREE.PlaneGeometry(760, 760, n, n).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  add(g, mat({ color: '#3d3f38', roughness: 1 }, { ground: 1, heat: .2 }), false);
  add(new THREE.PlaneGeometry(200, 760).rotateX(-Math.PI / 2).translate(10, -1, 0), mat({ color: '#0c1013', roughness: .12, metalness: .75 }, { water: 1, heat: .08 }), false);

  // ville : îlots en pierre et toits d'ardoise
  const walls = [], roofs = [], tower = [];
  const put = (x, z) => {
    if (Math.hypot(x - SPIRE.x, z - SPIRE.z) < 24) return;
    const r = hash(x, z), far = clamp((-x - 60) / 190), w = 8.2 + r * 1.6, d = 8.2 + hash(z, x) * 1.6;
    if (noise(x / 40, z / 40) > .8) return;
    if (far > .35 && r > .93) { const h = 18 + 26 * hash(x + 1, z); tower.push([x, h / 2, z, w, h, d, 0, .8]); solid(x, z, w / 2, d / 2, h); return; }
    const h = 6 + 5.5 * hash(x + 5, z + 2); walls.push([x, h / 2, z, w, h, d, 0, .75 + .4 * r]);
    const rh = 2.2 + r * 1.6; roofs.push([x, h + rh / 2, z, w + .5, rh, d + .5, 0, .7 + .7 * hash(z, x + 3)]); solid(x, z, w / 2, d / 2, h + rh);
  };
  for (let z = -270; z <= 270; z += 10) {
    if (Math.round(z / 10) % 5 === 0) continue;
    for (let i = 0; i < 24; i++) { if (i % 6 === 5) continue; put(river(z) - 43 - i * 10, z); }
    for (let i = 0; i < 3; i++) if (hash(i, z) > .45 && Math.abs(z) > 14 && (z < 20 || z > 150)) put(river(z) + 40 + i * 11, z);
  }
  const cube = new THREE.BoxGeometry(1, 1, 1);
  scene.add(instanced(cube, mat({ color: '#978d7f' }, { win: 1, heat: .34 }), walls), instanced(hip(1, 1, 1, 0, -.5, 0, .25), slate, roofs),
    instanced(cube, mat({ color: '#6d7074', roughness: .5 }, { win: 1, lit: .55, heat: .4 }), tower));

  // flèche gothique
  const sp = [box(13, 26, 13), box(10.5, 14, 10.5, 0, 26), new THREE.ConeGeometry(5.6, 27, 8).translate(0, 53.5, 0)];
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) sp.push(box(2, 31, 2, a * 6.4, 0, b * 6.4), new THREE.ConeGeometry(1.3, 7, 4).translate(a * 6.4, 34.5, b * 6.4), box(1.2, 16, 1.2, a * 5, 26, b * 5), new THREE.ConeGeometry(.9, 5, 4).translate(a * 5, 44.5, b * 5));
  for (let i = 0; i < 4; i++) for (const s of [-1.9, 1.9]) { const q = box(1.5, 9, .5, s, 29, 5.2); q.rotateY(i * Math.PI / 2); sp.push(q); }
  add(merge(sp).translate(SPIRE.x, 0, SPIRE.z), mat({ color: '#a59a89' }, { heat: .3 }));
  add(new THREE.SphereGeometry(.35, 12, 8).translate(SPIRE.x, 67.2, SPIRE.z), glow('#ff0a14', 6), false);
  solid(SPIRE.x, SPIRE.z, 7.5, 7.5, 40); solid(SPIRE.x, SPIRE.z, 3, 3, 60);

  // pont de pierre
  const sh = new THREE.Shape(); sh.moveTo(-46, -4); sh.lineTo(-46, 5); sh.lineTo(36, 5); sh.lineTo(36, -4); sh.closePath();
  { const h = new THREE.Path(); h.moveTo(-42, -3.9); h.lineTo(-42, 2.4); h.quadraticCurveTo(-37, 5.6, -32, 2.4); h.lineTo(-32, -3.9); h.closePath(); sh.holes.push(h); }
  for (let i = 1; i < 9; i++) { const x = -32 + i * 8, h = new THREE.Path(); h.moveTo(x - 3, -4); h.lineTo(x - 3, .8); h.absarc(x, .8, 3, Math.PI, 0, true); h.lineTo(x + 3, -4); h.closePath(); sh.holes.push(h); }
  const br = [new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false, curveSegments: 14 }).translate(40, 0, -4.5), box(82, .9, .5, 35, 5, 4.3), box(82, .9, .5, 35, 5, -4.3)];
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) br.push(cyl(.9, 1.2, 6.2, 12 + i * 8, -4, s * 5, 10));
  add(merge(br), stone); solid(35, 0, 41, 5, 6);
  const lamps = [], pole = [];
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { lamps.push([7 + i * 4.4, 8.5, s * 4.2, .28, .28, .28]); pole.push([7 + i * 4.4, 7, s * 4.2, .09, 3, .09]); }
  for (let z = -230; z < 230; z += 9) { lamps.push([river(z) - 31, 5, z, .26, .26, .26]); pole.push([river(z) - 31, 2.5, z, .09, 5, .09]); }
  scene.add(instanced(new THREE.SphereGeometry(1, 8, 6), W.lamp = glow('#ffb970', 5), lamps, false), instanced(cube, conc, pole, false));

  // pont levant
  const lz = -150, lx = river(lz), lv = [box(84, 1, 10, lx, 7, lz), box(32, 1.4, 9, lx, 21, lz)];
  for (const a of [-17, 17]) for (const b of [-7, 7]) { lv.push(box(2.6, 46, 2.6, lx + a, -4, lz + b)); solid(lx + a, lz + b, 1.6, 1.6, 42); }
  W.pylon = V(lx - 17, 42.4, lz + 7);
  add(merge(lv), steel);
  scene.add(instanced(new THREE.SphereGeometry(.3, 8, 6), glow('#ff0a14', 6), [[lx - 17, 42.6, lz - 7, 1, 1, 1], [lx + 17, 42.6, lz + 7, 1, 1, 1], [lx + 17, 42.6, lz - 7, 1, 1, 1]], false));

  // vignes
  const vines = [];
  for (let x = 118; x < 240; x += 3.1) for (let z = -8; z < 128; z += mobile ? 6 : 3) {
    if (Math.hypot(x - CHATEAU.x, z - CHATEAU.z) < 44 || (Math.floor(z / 3) % 16 === 0)) continue;
    const y = ground(x, z), y2 = ground(x, z + 3); vines.push([x, (y + y2) / 2 + .45, z + (mobile ? 1.5 : 0), .8 + hash(x, z) * .35, 1.5 + hash(z, x) * .4 + Math.abs(y2 - y) * .6, mobile ? 6 : 3.05, 0, .7 + .4 * hash(x * 3, 1)]);
  }
  scene.add(instanced(cube, mat({ color: '#46532a' }, { heat: .42, vine: 1 }), vines, !mobile));
  const trees = [];
  for (let i = 0; i < 620; i++) {
    const x = 70 + hash(i, 1) * 230, z = -230 + hash(i, 2) * 460; if (x > 112 && x < 244 && z > -14 && z < 132) continue;
    if (flat.some(([c, a]) => Math.hypot(x - c.x, z - c.z) < a + 4) || x - river(z) < 44) continue;
    const s = 1.6 + hash(i, 3) * 2.4; trees.push([x, ground(x, z) + s * .8, z, s, s * 1.25, s, hash(i, 4) * 6, .6 + .6 * hash(i, 5)]);
  }
  for (let i = 0; i < 26; i++) { const s = 1.7 + hash(i, 9); trees.push([CHATEAU.x - 24 - Math.floor(i / 2) * 5 * 0 - 0, CHATEAU.y + s, CHATEAU.z - 32 + i * 2.6, s * .8, s * 1.8, s * .8, i, .8]); }
  scene.add(instanced((g => (g.computeVertexNormals(), g))(new THREE.IcosahedronGeometry(1, 1)), mat({ color: '#36422b' }, { heat: .22 }), trees));

  // château : volume plein + nuage de points + maillage
  const wa = [box(24, 9, 10), box(8, 11, 12), box(26, .8, 12, 0, 0, 0), box(6, 1.4, 4, 0, 0, 7)], wt = [], ro = [hip(25, 5.5, 11, 0, 9, 0, .45), hip(8.8, 7, 12.8, 0, 11, 0, .3)];
  for (const [x, z] of [[-13, 4], [13, 4], [-13, -4], [13, -4]]) { wt.push(cyl(2.6, 2.8, 13, x, 0, z, 18)); ro.push(new THREE.ConeGeometry(3.2, 7.5, 18).translate(x, 16.7, z)); }
  for (const x of [-8, 8]) ro.push(box(1.2, 5, 1.2, x, 11.5, 0));
  const M = new THREE.Matrix4().makeRotationY(-.75).setPosition(CHATEAU), wg = merge(wa).applyMatrix4(M), rg = merge(ro).applyMatrix4(M), tg = merge(wt).applyMatrix4(M); add(tg, mat({ color: '#b3a893' }, { heat: .38, build: 1 }));
  add(wg, mat({ color: '#b3a893' }, { win: 1, lit: .5, heat: .38, build: 1 })); add(rg, mat({ color: '#34363b', roughness: .55 }, { heat: .72, build: 1 }));
  solid(CHATEAU.x, CHATEAU.z, 13, 13, CHATEAU.y + 17);
  const all = mergeGeometries([wg, rg, tg]), sam = new MeshSurfaceSampler(new THREE.Mesh(all)).build(), N = mobile ? 9000 : 22000, pos = new Float32Array(N * 3), rnd = new Float32Array(N), v = V();
  for (let i = 0; i < N; i++) { sam.sample(v); pos.set([v.x, v.y, v.z], i * 3); rnd[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('r', new THREE.BufferAttribute(rnd, 1));
  W.ptsU = { k: { value: 0 }, a: { value: 0 }, pr: { value: 1 }, y0: { value: CHATEAU.y } };
  W.pts = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: W.ptsU, transparent: true, depthWrite: false,
    vertexShader: `attribute float r; uniform float k,pr,y0; varying float vr; varying float vy; void main(){ vr=r; vy=(position.y-y0)/22.; float t=clamp(k*1.7-r*.7,0.,1.); t=1.-pow(1.-t,3.);
      vec3 p=position; float a=r*40.; p+=(1.-t)*vec3(sin(a)*16.,14.+r*22.,cos(a*1.7)*16.); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=pr*(1.1+r*1.1)*42./-m.z; }`,
    fragmentShader: `uniform float a; varying float vr; varying float vy; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; vec3 c=mix(vec3(.95,.93,.9),vec3(1.7,.05,.08),step(.86,vr)); gl_FragColor=vec4(c,a*(.55+.45*vr)); }`,
  })); W.pts.frustumCulled = false; W.pts.visible = false; scene.add(W.pts);
  W.wire = new THREE.LineSegments(new THREE.WireframeGeometry(all), new THREE.LineBasicMaterial({ color: '#d8d4cc', transparent: true, opacity: 0 }));
  W.wire.material.onBeforeCompile = s => { s.uniforms.uWireY = W.wireY; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vy; void main() { vy=position.y;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vy; uniform float uWireY; void main() { if(vy>uWireY) discard;'); };
  W.wireY = { value: 0 }; W.wire.visible = false; scene.add(W.wire);

  // chantier
  const fr = [], S = SITE;
  for (let f = 0; f < 5; f++) { fr.push(box(22 - (f > 3 ? 9 : 0), .5, 15, f > 3 ? -4.5 : 0, f * 3.4)); if (f < 4) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) fr.push(box(.6, 3.4, .6, -10 + i * 5, f * 3.4, -6.8 + j * 6.8)); }
  fr.push(box(5, 20, 5, 6, 0, 0));
  W.site = add(merge(fr).translate(S.x, S.y, S.z), conc); solid(S.x, S.z, 11, 7.5, S.y + 17);
  const cr = [], cm = (x, y, z, w, h, d) => cr.push(box(w, h, d, x, y, z));
  for (const a of [-.8, .8]) for (const b of [-.8, .8]) cm(a, 0, b, .22, 46, .22);
  for (let i = 0; i < 23; i++) { cm(0, i * 2, .8, 1.7, .12, .12); cm(0, i * 2, -.8, 1.7, .12, .12); cm(.8, i * 2, 0, .12, .12, 1.7); cm(-.8, i * 2, 0, .12, .12, 1.7); }
  W.crane = add(merge(cr).translate(S.x - 16, S.y, S.z - 3), steel); solid(S.x - 16, S.z - 3, 1.5, 1.5, S.y + 47);
  const jb = [box(44, .2, .2, 13, 0, .7), box(44, .2, .2, 13, 0, -.7), box(44, .2, .2, 13, 1.6, 0), box(3.4, 2.4, 2, -8, -1.8, 0), box(1.6, 2, 1.6, 1, -2.2, 1.2), box(.2, 6, .2, 0, 0, 0), box(.07, 16, .07, 24, -16, 0), box(2.4, .9, 1.4, 24, -17, 0)];
  for (let i = 0; i < 22; i++) { const q = box(.1, 1.8, .1, 0, -.9, 0).rotateZ(i % 2 ? .6 : -.6).translate(-7 + i * 2, .8, .35); jb.push(q, q.clone().translate(0, 0, -.7)); }
  W.jib = add(merge(jb), steel); W.jib.position.set(S.x - 16, S.y + 46.5, S.z - 3);
  const dirt = [[S.x + 20, S.z + 10, 6], [S.x + 24, S.z - 2, 4.4], [S.x + 13, S.z + 18, 5]].map(([x, z, r]) => new THREE.ConeGeometry(r, r * .72, 14).translate(x, S.y + r * .34, z));
  W.dirt = add(merge(dirt), mat({ color: '#6b5a45', roughness: 1 }, { heat: .28 }));

  // piste H
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#17181a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#e9e6e0'; c.lineWidth = 12; c.beginPath(); c.arc(256, 256, 205, 0, 7); c.stroke(); c.fillStyle = '#e9e6e0'; c.fillRect(168, 140, 38, 232); c.fillRect(306, 140, 38, 232); c.fillRect(190, 238, 134, 36);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  add(cyl(5.2, 5.6, .5, PAD.x, PAD.y - .1, PAD.z, 64), conc);
  const top = add(new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2).rotateY(1.31), new THREE.MeshStandardMaterial({ map: tx, roughness: .8 }), false); top.position.set(PAD.x, PAD.y + .42, PAD.z);
  W.ring = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8), W.ringM = glow('#ff0a14', 5), 20);
  W.setRing = r => { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; dummy.position.set(PAD.x + Math.cos(a) * r, Math.max(PAD.y + .45, ground(PAD.x + Math.cos(a) * r, PAD.z + Math.sin(a) * r) + .2), PAD.z + Math.sin(a) * r); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); W.ring.setMatrixAt(i, dummy.matrix); } W.ring.instanceMatrix.needsUpdate = true; };
  W.setRing(5.25); W.ring.frustumCulled = false; scene.add(W.ring);

  // voiture suivie
  W.car = new THREE.Group(); const cb = new THREE.Mesh(merge([new RoundedBoxGeometry(2, .7, 4.5, 3, .25).translate(0, .75, 0), new RoundedBoxGeometry(1.7, .65, 2.3, 3, .28).translate(0, 1.25, -.2)]), new THREE.MeshStandardMaterial({ color: '#c9c7c2', roughness: .25, metalness: .6 }));
  cb.castShadow = true; const hl = new THREE.Mesh(merge([box(.45, .14, .06, -.65, .72, 2.26), box(.45, .14, .06, .65, .72, 2.26)]), glow('#fff2d8', 9)), tl = new THREE.Mesh(merge([box(1.6, .1, .06, 0, .85, -2.26)]), glow('#ff0a14', 7));
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3.4, 17, 24, 1, true).rotateX(-Math.PI / 2).translate(0, .8, 10.7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, vertexShader: 'varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float z;void main(){float k=1.-clamp((z-2.2)/17.,0.,1.);gl_FragColor=vec4(vec3(1.,.86,.62)*k*k*.16,1.);}' }));
  W.car.add(cb, hl, tl, beam); scene.add(W.car);
  const rd = [], idx = []; for (let i = 0; i <= 160; i++) { const z = -240 + i * 3, x = river(z) - 35; rd.push(x - 3.4, .06, z, x + 3.4, .06, z); if (i < 160) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const rgx = new THREE.BufferGeometry(); rgx.setAttribute('position', new THREE.Float32BufferAttribute(rd, 3)); rgx.setIndex(idx); rgx.computeVertexNormals(); add(rgx, mat({ color: '#1b1c1e', roughness: .45, side: 2 }, { heat: .3 }), false);
  const dash = []; for (let z = -235; z < 235; z += 5) dash.push([river(z) - 35, .09, z, .16, .02, 2, Math.atan(-Math.sin(z / 120) / 3)]);
  scene.add(instanced(cube, mat({ color: '#cfcac0' }, { heat: .3 }), dash, false));
  W.carAt = t => { const z = -200 + ((t % 400) + 400) % 400, x = river(z) - 36.6, a = Math.atan(-Math.sin(z / 120) / 3); W.car.position.set(x, 0, z); W.car.rotation.y = a; return W.car.position; };

  // faisceau laser
  const A = V(SPIRE.x, 67.2, SPIRE.z), B = W.pylon, L = A.distanceTo(B);
  W.laser = new THREE.Group(); W.laserB = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1, 8).translate(0, .5, 0), glow('#ff0a14', 9)); W.laserB.position.copy(A); W.laserB.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); W.laser.add(W.laserB);
  W.laserLen = k => { W.laser.visible = k > .001; W.laserB.scale.y = Math.max(.001, L * k); }; W.laserLen(0); scene.add(W.laser); W.laserDist = L;

  // cotes
  const ln = (a, b) => [a.x, a.y, a.z, b.x, b.y, b.z];
  W.dims = [
    { a: V(SPIRE.x + 12, 0, SPIRE.z + 9), b: V(SPIRE.x + 12, 67, SPIRE.z + 9), t: V(1, 0, 0) },
    { a: V(SPIRE.x - 7.4, 42, SPIRE.z + 9), b: V(SPIRE.x + 7.4, 42, SPIRE.z + 9), t: V(0, 1, 0) },
  ].map(d => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(18).fill(0), 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color('#ff0a14').multiplyScalar(4) })); l.frustumCulled = false; l.visible = false; scene.add(l); return { ...d, l, len: d.a.distanceTo(d.b), mid: d.a.clone().lerp(d.b, d.t.x ? .66 : .5) }; });
  W.dimK = k => W.dims.forEach(d => { d.l.visible = k > .01; const e = d.a.clone().lerp(d.b, k), t = d.t.clone().multiplyScalar(1.4); d.l.geometry.attributes.position.array.set([...ln(d.a, e), ...ln(d.a.clone().sub(t), d.a.clone().add(t)), ...ln(e.clone().sub(t), e.clone().add(t))]); d.l.geometry.attributes.position.needsUpdate = true; });

  // ciel et lumières
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(650, 32, 20), new THREE.ShaderMaterial({
    side: 2, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: V(0, 1, 0) }, sc: { value: new THREE.Color() }, uNight: U.uNight, uTherm: U.uTherm, uRes: U.uRes, uTime: U.uTime },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sc;uniform float uNight,uTherm,uTime;uniform vec2 uRes;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.42));float s=max(dot(v,sun),0.);c+=sc*(pow(s,420.)*5.+pow(s,9.)*.16);
      vec2 q=v.xz/(y+.12)*1.4+uTime*.006;float cl=smoothstep(.52,.9,n(q)*.55+n(q*2.3)*.3+n(q*5.)*.15)*smoothstep(.02,.25,y);c=mix(c,c*1.25+hor*.35+sc*.05,cl*.7);
      gl_FragColor=vec4(c,1.);if(gl_FragCoord.x/uRes.x<uTherm)gl_FragColor=vec4(vec3(.05+.05*y),1.);}`,
  })); W.sky.frustumCulled = false; W.sky.renderOrder = -1; scene.add(W.sky);
  scene.fog = new THREE.FogExp2('#000', .0036);
  W.hemi = new THREE.HemisphereLight('#aab4c4', '#1c1a18', .5); W.sun = new THREE.DirectionalLight('#fff', 1);
  if (!mobile) { W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); const s = W.sun.shadow.camera; s.left = s.bottom = -95; s.right = s.top = 95; s.near = 10; s.far = 420; W.sun.shadow.bias = -.0006; W.sun.shadow.normalBias = .5; }
  scene.add(W.hemi, W.sun, W.sun.target);
  const C = s => new THREE.Color(s), K = { hor: ['#12161b', '#80604c', '#98a2a8'].map(C), top: ['#020203', '#1e2129', '#4d5861'].map(C), sc: ['#a9bbd6', '#ffab70', '#fff1dc'].map(C), si: [1.0, 2.7, 3.1], hi: [.55, 1.15, 1.3], el: [.75, .2, .85] };
  const mix3 = (a, d, o) => d < .5 ? o.copy(a[0]).lerp(a[1], d * 2) : o.copy(a[1]).lerp(a[2], d * 2 - 1), m3 = (a, d) => d < .5 ? lerp(a[0], a[1], d * 2) : lerp(a[1], a[2], d * 2 - 1), su = W.sky.material.uniforms;
  W.setDay = (d, az, foc) => { d = d < .5 ? .5 * ss(.1, .5, d) : d;
    mix3(K.hor, d, su.hor.value); mix3(K.top, d, su.top.value); mix3(K.sc, d, su.sc.value); scene.fog.color.copy(su.hor.value).multiplyScalar(.9);
    W.sun.color.copy(su.sc.value); W.sun.intensity = m3(K.si, d); W.hemi.intensity = m3(K.hi, d); U.uNight.value = 1 - ss(.45, .85, d); W.lamp.color.set('#ffb970').multiplyScalar(5 * U.uNight.value + .15);
    const e = m3(K.el, d); su.sun.value.set(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)); W.sun.target.position.copy(foc); W.sun.position.copy(foc).addScaledVector(su.sun.value, 200);
  };
  return W;
}

/* ---------- drone ---------- */
export function buildDrone() {
  const D = new THREE.Group(), body = new THREE.Group(); D.add(body);
  const std = (color, roughness, metalness = 0, x = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, ...x });
  const shell = std('#c9c9c6', .34, .15, { clearcoat: .5, clearcoatRoughness: .3 }), dark = std('#17181a', .5, .3), mid = std('#5c5e61', .4, .6), red = std('#c8000a', .22, .05, { clearcoat: 1, clearcoatRoughness: .08 }), glass = std('#020203', .04, .2, { clearcoat: 1 });
  const m = (g, mt, p = body) => { const o = new THREE.Mesh(g, mt); o.castShadow = true; p.add(o); return o; };
  const taper = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); const k = f(z, y); p.setX(i, p.getX(i) * k[0]); p.setY(i, y * k[1]); } g.computeVertexNormals(); return g; };
  m(taper(new RoundedBoxGeometry(.62, .3, 1.5, 6, .13), (z, y) => [1 - .22 * Math.abs(z / .75) ** 2 - (y > 0 ? .12 : 0), 1 - .3 * Math.max(0, -z / .75) ** 2]), shell);
  m(taper(new RoundedBoxGeometry(.5, .16, 1.3, 5, .07), z => [1 - .2 * Math.abs(z / .65) ** 2, 1]).translate(0, -.15, .04), dark);
  m(new RoundedBoxGeometry(.34, .05, .62, 3, .02).translate(0, .15, .22), dark);
  for (const s of [-1, 1]) { m(new THREE.CylinderGeometry(.055, .055, .04, 20).rotateX(Math.PI / 2).translate(s * .15, .03, -.735), glass); m(new THREE.TorusGeometry(.06, .012, 8, 24).translate(s * .15, .03, -.75), mid); }
  const props = [], discs = [];
  const bl = new THREE.PlaneGeometry(.56, .1, 14, 3); { const p = bl.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + .28, t = x / .56, w = Math.sin(Math.PI * Math.min(1, t * .85 + .13)) * 1.05, z = p.getY(i) * w, a = .45 * (1 - t * .7); p.setXYZ(i, x + .03, z * Math.sin(a), z * Math.cos(a) - .03 * t * t); } bl.computeVertexNormals(); }
  const pm = std('#1b1c1e', .45, .1, { side: 2 }), tip = new THREE.MeshBasicMaterial({ color: '#c8000a', side: 2 });
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { a: { value: 0 }, t: U.uTime }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float a,t;void main(){float r=length(p)/.6;float g=atan(p.y,p.x);float s=.5+.5*sin(g*2.+t*31.);float k=smoothstep(.05,.2,r)*smoothstep(1.,.94,r);vec3 c=mix(vec3(.5),vec3(.85,.02,.04),smoothstep(.9,.95,r));gl_FragColor=vec4(c,a*k*(.1+.16*s+.25*smoothstep(.9,.96,r)));}' });
  for (const [x, z, y] of [[1, -.86, .1], [-1, -.86, .1], [1, .9, .02], [-1, .9, .02]]) {
    const a = V(x * .2, 0, z * .55), b = V(x * .98, y, z), c = new THREE.CatmullRomCurve3([a, V(x * .5, .06, z * .72), b]);
    const tg = new THREE.TubeGeometry(c, 14, .062, 10); m(tg, shell);
    m(new THREE.CylinderGeometry(.115, .1, .2, 24).translate(b.x, b.y + .03, b.z), dark); m(new THREE.CylinderGeometry(.1, .115, .07, 24).translate(b.x, b.y + .165, b.z), mid);
    m(new THREE.CapsuleGeometry(.035, z < 0 ? .3 : .2, 4, 10).translate(b.x, b.y - (z < 0 ? .22 : .17), b.z), dark);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(z < 0 ? '#ff0a14' : '#fff4e4').multiplyScalar(z < 0 ? 7 : 3) })); led.position.set(b.x, b.y - .08, b.z + Math.sign(z) * .11); body.add(led);
    const P = new THREE.Group(); P.position.set(b.x, b.y + .225, b.z); for (const r of [0, Math.PI]) { const q = new THREE.Mesh(bl, pm); q.rotation.y = r; P.add(q); const e = new THREE.Mesh(new THREE.PlaneGeometry(.05, .045).rotateX(-1.4).translate(.57, 0, -.02), tip); e.rotation.y = r; P.add(e); }
    body.add(P); P.dir = x * z > 0 ? 1 : -1; props.push(P); const d = new THREE.Mesh(new THREE.CircleGeometry(.6, 48).rotateX(-Math.PI / 2), dm); d.position.copy(P.position); body.add(d); discs.push(d);
  }
  // nacelle et caméra rouge
  const G = new THREE.Group(); G.position.set(0, -.36, -.56); body.add(G); m(new THREE.CylinderGeometry(.09, .12, .14, 20).translate(0, .19, .02), dark, G);
  m(new THREE.TorusGeometry(.25, .026, 10, 40, Math.PI).rotateY(0), mid, G); const H = new THREE.Group(); G.add(H);
  m(new THREE.SphereGeometry(.2, 48, 32), red, H); for (const s of [-1, 1]) m(new THREE.CylinderGeometry(.05, .05, .07, 16).rotateZ(Math.PI / 2).translate(s * .22, 0, 0), dark, H);
  m(new THREE.CylinderGeometry(.125, .135, .09, 40, 1, true).rotateX(Math.PI / 2).translate(0, 0, -.185), dark, H); m(new THREE.TorusGeometry(.125, .012, 10, 48).translate(0, 0, -.23), mid, H);
  m(new THREE.SphereGeometry(.16, 40, 20, 0, Math.PI * 2, 0, .78).rotateX(-Math.PI / 2).translate(0, 0, -.085), glass, H);
  for (const [r, z] of [[.085, -.236], [.055, -.243]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .0035, 8, 48).translate(0, 0, z), new THREE.MeshBasicMaterial({ color: '#7a1016' })); H.add(o); }
  D.lens = V(0, -.36, -.8); D.head = H; D.body = body; D.props = props; D.disc = dm; D.low = -.62; D.spin = 0;
  D.tick = dt => { props.forEach(p => p.rotation.y += p.dir * dt * D.spin * 46); dm.uniforms.a.value = ss(.35, 1, D.spin); props.forEach(p => p.children.forEach(c => c.visible = D.spin < .8)); };
  return D;
}
