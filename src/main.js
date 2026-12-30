import * as THREE from 'three';
import gsap from 'gsap';
import Lenis from 'lenis';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { V, U, clamp, ss, lerp, ground, river, PAD, CHATEAU, SITE, SPIRE, buildWorld, buildDrone } from './world.js';
import { Post } from './post.js';
import { Game } from './game.js';
import { Sound } from './sound.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const A = window.ASSETS || {}; if (A.logo) { const i = new Image(); i.src = A.logo; i.alt = ''; $('.logo svg').replaceWith(i); }
$$('[data-client]').forEach(l => { const u = A.clients?.[l.dataset.client]; if (u) { const i = new Image(); i.src = u; i.alt = l.dataset.client; l.replaceChildren(i); } });

/* ---------- menu et formulaire : fonctionnent sans WebGL ---------- */
const nav = $('#nav'), bg = $('#burger'), menu = o => { nav.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); bg.firstChild.textContent = o ? 'Fermer' : 'Menu'; };
bg.onclick = () => menu(!nav.classList.contains('open')); nav.addEventListener('click', e => e.target.closest('a') && menu(false)); addEventListener('keydown', e => e.key === 'Escape' && menu(false));
$('#form').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, st = $('#st'), bad = [...f.elements].filter(i => i.willValidate && !i.checkValidity());
  [...f.elements].forEach(i => { i.classList.toggle('bad', bad.includes(i)); bad.includes(i) ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); });
  if (bad.length) { st.textContent = bad[0].name === 'ok' ? 'Cochez la case d’autorisation pour continuer.' : bad[0].name === 'mail' && bad[0].value ? 'Vérifiez l’adresse e-mail.' : 'À compléter : ' + bad.filter(i => i.name !== 'ok').map(i => i.closest('label').firstChild.data.trim().toLowerCase()).join(', ') + '.'; bad[0].focus(); return; }
  const d = Object.fromEntries(new FormData(f)), b = `${d.msg}\n\n${[d.civ, d.prenom, d.nom].filter(Boolean).join(' ')}\n${d.mail}${d.tel ? '\n' + d.tel : ''}`;
  location.href = `mailto:contact@drone33.fr?subject=${encodeURIComponent(d.type + (d.objet ? ' : ' + d.objet : ''))}&body=${encodeURIComponent(b)}`;
  st.textContent = 'Votre messagerie s’ouvre avec le message prêt à envoyer. Rien ne s’ouvre ? Écrivez à contact@drone33.fr.';
});

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, mobile = touch || innerWidth < 900;
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); } catch { $('#gl').remove(); }
if (!renderer) $$('[data-fly]').forEach(b => b.remove()); else start();

function start() {
  if (!calm) root.classList.add('fx'); else $$('[data-fly]').forEach(b => b.remove());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25; renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .05, 1000), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .16;
  const W = buildWorld(scene, mobile), D = buildDrone(); scene.add(D); D.traverse(o => { if (o.material?.isMeshPhysicalMaterial) o.material.envMapIntensity = 1; });
  // l'environnement du drone est plus lumineux que celui du décor pour le détacher
  const env = scene.environment; D.traverse(o => { if (o.material?.isMeshPhysicalMaterial) { o.material.envMap = env; o.material.envMapIntensity = .75; } });
  const key = new THREE.PointLight('#fff', 8, 14, 1.8), rim = new THREE.PointLight('#ffd9b8', 10, 12, 1.8); key.position.set(2.2, 3, -2.6); rim.position.set(-2.6, 1.2, 2.6); D.add(key, rim);
  const post = Post(renderer, mobile), P = post.u, snd = Sound($('#snd'));

  let vw, vh, pr, secs = [], ratio = 1, max = 1, heroTop = .45;
  const lenis = calm ? null : new Lenis({ lerp: .085, syncTouch: false, anchors: false });
  function size() {
    vw = innerWidth; vh = innerHeight; const lv = Math.max(vh, $('#gl').clientHeight); pr = Math.min(devicePixelRatio, mobile ? 1.6 : 2) * ratio;
    renderer.setPixelRatio(pr); renderer.setSize(vw, lv, false); const w = Math.round(vw * pr), h = Math.round(lv * pr); post.size(w, h); U.uRes.value.set(w, h); camera.aspect = vw / lv; W.ptsU.pr.value = pr * lv / 900;
    secs = $$('[data-s]').map(e => ({ e, n: e.dataset.s, top: e.offsetTop, h: e.offsetHeight })); max = root.scrollHeight - vh; heroTop = clamp($('h1').offsetTop / vh, .2, .7);
  }
  addEventListener('resize', () => { if (touch && innerWidth === vw) { vh = innerHeight; return; } size(); }); size(); document.fonts?.ready.then(size);

  /* ---------- plans de vol ----------
     pos/look : monde. d : position du drone dans le repère caméra. yaw 0 = il s'éloigne, PI = il nous regarde. */
  const tall = () => camera.aspect < .9;
  const orb = (c, r, y, a) => V(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r), hl = V(-135, 0, -35).normalize();
  const services = [
    u => ({ pos: V(lerp(2, 62, u), lerp(7, 10, u), lerp(46, 34, u)), look: V(lerp(34, 44, u), 3, 0), d: V(lerp(2.4, -.6, u), .3, -8.5), yaw: -.5, day: .42, az: 2.6, vf: 1 }),
    u => { const a = 3.4 + u * Math.PI * 2, p = V(38, 34, 22); return { pos: p, look: p.clone().add(V(Math.cos(a) * 20, -4.6, Math.sin(a) * 20)), d: V(1.6, .9, -8), yaw: u * -6.28, day: .6, az: 3.6, fish: 1, fov: 60 }; },
    u => ({ pos: orb(SPIRE, 58, lerp(30, 46, u), lerp(1.95, 1.2, u)), look: V(SPIRE.x, 36, SPIRE.z), d: V(-1.5, lerp(-1, 1.1, u), -8.5), yaw: -.35, day: .62, az: .9, dim: ss(.12, .55, u), fov: 48 }),
    u => ({ pos: V(lerp(166, 178, u), lerp(170, 150, u), 32), look: V(lerp(166, 178, u), 0, 31), d: V(1.2, .4, -11), yaw: .4, day: .55, az: 1, cont: ss(.04, .72, u), fov: 44 }),
    u => ({ pos: V(lerp(-52, -62, u), lerp(70, 75, u), lerp(66, 70, u)), look: V(lerp(-24, -14, u), lerp(54, 40, u), -60), d: V(-.2, -1.1, -8.5), yaw: .1, day: .12, az: 4, laser: ss(.1, .5, u), fov: 44 }),
    u => ({ pos: orb(CHATEAU, 47, CHATEAU.y + lerp(20, 13, u), lerp(1.75, 1.3, u)), look: V(CHATEAU.x, CHATEAU.y + 6, CHATEAU.z), d: V(1.9, 1.7, -9), yaw: -.3, day: .16, az: 4.4, th: ss(.03, .26, u) }),
    u => ({ pos: orb(CHATEAU, 45, CHATEAU.y + lerp(13, 19, u), lerp(1.3, .35, u)), look: V(CHATEAU.x, CHATEAU.y + 6, CHATEAU.z), d: V(1.9, 1.9, -9), yaw: -.3, day: .2, az: 4.4, build: u, th: 0 }),
    u => ({ pos: V(lerp(112, 98, u), lerp(34, 30, u), 48), look: V(-50, 12, 0), d: V(1.4, .7, -8.5), yaw: .15, day: u < .8 ? .03 + .97 * Math.sin(ss(.04, .8, u) * Math.PI) : .03, az: lerp(2.1, 4.8, u), wind: .1 }),
  ];
  const metiers = [
    u => ({ pos: orb(SPIRE, lerp(74, 60, u), lerp(21, 32, u), lerp(-.35, .35, u)), look: V(SPIRE.x, 24, SPIRE.z), d: V(1.2, .6, -8), yaw: -.4, day: .33, az: 2.9, fov: 46 }),
    u => ({ pos: orb(CHATEAU, lerp(60, 46, u), CHATEAU.y + lerp(20, 15, u), lerp(1.05, .8, u)), look: V(CHATEAU.x, CHATEAU.y + 5, CHATEAU.z), d: V(-1.7, 1.3, -8.5), yaw: .3, day: .5, az: 1.5 }),
    u => { const z = lerp(128, 40, u), x = 168.8; return { pos: V(x, ground(x, z) + lerp(4.2, 6.5, u), z), look: V(x + 3, ground(x, z - 40) + 2, z - 40), d: V(1.3, .75, -8), yaw: .1, day: .52, az: 4.3, fov: 46 }; },
    (u, t) => { const c = W.carAt(t * 13 + 120), a = W.car.rotation.y, f = V(Math.sin(a), 0, Math.cos(a)), s = V(-f.z, 0, f.x), b = lerp(-.4, .9, u); return { pos: c.clone().addScaledVector(f, -13 + b * 4).addScaledVector(s, -5 - 4 * b).add(V(0, 8.6, 0)), look: c.clone().addScaledVector(f, 9).add(V(0, 1.4, 0)), d: V(1.5, 1.9, -8.5), yaw: 0, day: .1, az: 3.5, fov: 46 }; },
  ];
  const seq = (list, s, t) => { // vol continu d'un plan au suivant
    s = clamp(s, 0, list.length - .0001); const i = Math.floor(s), u = s - i, a = list[i](Math.min(1, u / .78), t); a.i = i; a.u = u;
    if (i === list.length - 1 || u < .78) return a; const k = ss(0, 1, (u - .78) / .22), b = list[i + 1](0, t), L = a.pos.distanceTo(b.pos), hop = Math.sin(k * Math.PI);
    return { ...a, pos: a.pos.lerp(b.pos, k).add(V(0, hop * Math.min(34, L * .16), 0)), look: a.look.lerp(b.look, k), d: a.d.lerp(b.d, k), yaw: lerp(a.yaw % 6.2831, b.yaw, k), day: lerp(a.day, b.day, k), az: lerp(a.az, b.az, k), fov: lerp(a.fov || 38, b.fov || 38, k), fish: lerp(a.fish || 0, b.fish || 0, k), dim: (a.dim || 0) * (1 - k * 3), cont: (a.cont || 0) * (1 - k * 1.6), laser: (a.laser || 0) * (1 - k * 2), th: (a.th || 0) * (1 - ss(.5, 1, k)), vf: 0, wind: hop * Math.min(.9, L / 130), build: a.build !== undefined ? 1 : b.build !== undefined ? -k : undefined };
  };
  const intro = { y: -1, spin: 0, k: 0 };
  const shots = {
    hero(t) {
      const up = ss(.02, .55, t), z = ss(.42, .97, t), alt = up * 24, p = V(PAD.x, PAD.y, PAD.z), base = p.clone().addScaledVector(hl, -10.5).add(V(0, 2.5 + alt, 0)), sm = tall();
      const dist = lerp(9.6, .02, Math.pow(z, .55)); // z -> 0 : l'objectif remplit l'écran
      const d = V(lerp(sm ? 0 : 2.95, 0, z), lerp(sm ? (.5 - (110 / vh + heroTop) / 2) * 9 + .25 : .35, .36, z), -lerp(sm ? 9.6 : 7.6, dist + 1.04, ss(0, .35, z)));
      d.y -= (1 - intro.k) * (sm ? 2.6 : 1.9);
      return { pos: base, look: base.clone().addScaledVector(hl, 60).add(V(0, lerp(2, -9, up), 0)), d, yaw: ss(.3, .6, t) * Math.PI + (sm ? .5 : .55) * (1 - ss(.3, .6, t)), day: .1, az: 3.9, sh: 0, ground: 1, blk: ss(.93, 1, t), calmTilt: ss(.3, .6, t) };
    },
    services: (t, s, tm) => ({ ...seq(services, s, tm), sh: 1 }), metiers: (t, s, tm) => ({ ...seq(metiers, s, tm), sh: .0, up: 1 }),
    confiance: t => ({ pos: V(lerp(60, -10, t), 78, lerp(150, 95, t)), look: V(lerp(-20, -60, t), 0, lerp(20, -20, t)), d: V(lerp(-3.6, 3.4, t), lerp(-.4, 1.4, t), -9), yaw: lerp(-1.3, -.5, t), day: .04, az: 4, dk: .5, sh: 0 }),
    garanties: t => ({ pos: V(SITE.x + lerp(52, 34, t), SITE.y + lerp(24, 52, t), SITE.z + lerp(62, 48, t)), look: V(SITE.x - 6, SITE.y + lerp(20, 24, t), SITE.z), d: V(lerp(2.6, 3, t), lerp(2.6, 1, t), -14), yaw: lerp(.2, 1.1, t), day: .28, az: 2.4, dk: .52, sh: .4, fov: 44 }),
    contact(t, s) { const k = ss(0, 1, s), f = ss(.75, 1.7, s), pos = V(PAD.x + lerp(15, 10, k), PAD.y + lerp(12, 5.2, k), PAD.z + lerp(12, 8.6, k)); return { pos, look: V(PAD.x, PAD.y + lerp(3, .6, k), PAD.z), world: V(PAD.x, PAD.y + .42 + .62 + (1 - ss(0, .8, s)) * 9, PAD.z), wyaw: 2.2 + s * .9, day: .1, az: 3.9, sh: -.9, ring: f, dk: f * .55, spin: 1 - ss(.8, 1.05, s) }; },
  };

  /* ---------- état ---------- */
  const st = { cam: V(), look: V(), init: false, vel: V(), last: V(), roll: 0, pitch: 0, day: .1 }, q = new THREE.Quaternion(), yq = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), Y = V(0, 1, 0), X = V();
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, in: false }; addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') { mouse.x = ev.clientX; mouse.y = ev.clientY; mouse.in = true; } });
  const vf = $('#vf'), hud = $('#hud'), hAlt = $('#h-alt'), hCap = $('#h-cap'), lab = [$('#d0'), $('#d1')];
  const lists = { services: $$('#services .item'), metiers: $$('#metiers .item') }, idx = $$('.idx li'), cur = { services: 0, metiers: 0 }, heroEl = [$('h1'), $('.intro')], pad = $('.pad'), heroSt = $('#vol .stage');
  const vids = (A.metiers || []).map(u => { if (!u) return null; const v = document.createElement('video'); Object.assign(v, { src: u, muted: true, loop: true, playsInline: true, preload: 'none' }); $('#vids').append(v); return v; });
  const setOn = (k, i) => { if (cur[k] === i) return; cur[k] = i; lists[k].forEach((l, j) => l.classList.toggle('on', i === j)); if (k === 'services') idx.forEach((l, j) => l.classList.toggle('on', i === j)); }; idx[0].classList.add('on');
  const goto = (y, imm) => lenis ? lenis.scrollTo(y, { duration: Math.min(3.2, 1.2 + Math.abs(y - scrollY) / vh / 9), immediate: imm }) : scrollTo(0, y);
  $$('.idx button').forEach((b, i) => b.onclick = () => { const s = secs[1]; goto(s.top + (i + .32) / 8 * (s.h - vh)); });
  document.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (!a || !lenis) return; const n = a.getAttribute('href'), s = secs.find(s => '#' + s.e.id === n); if (!s) return; ev.preventDefault(); const y = n === '#contact' ? s.top + pad.offsetTop - 110 : n === '#vol' ? 0 : s.top + 4; Math.abs(y - scrollY) > vh * 4 ? warp(y) : goto(y); history.replaceState(null, '', n); if (n === '#contact') setTimeout(() => $('#form').elements.nom.focus({ preventScroll: true }), 1300); });
  const wp = { iris: 0 }; const warp = y => gsap.timeline().to(wp, { iris: 1, duration: .55, ease: 'power3.in' }).add(() => { goto(y, true); st.init = false; }).to(wp, { iris: 0, duration: .9, ease: 'power3.out', delay: .08 });
  if (!touch && !calm) $$('.btn').forEach(b => { b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (ev.clientX - r.x - r.width / 2) * .22, y: (ev.clientY - r.y - r.height / 2) * .32, duration: .4 }); }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' })); });

  function fx() { // transitions entre sections
    const y = lenis ? lenis.scroll : scrollY, mid = y + vh / 2; let i = secs.findIndex(s => mid < s.top + s.h); if (i < 0) i = secs.length - 1;
    const s = secs[i], o = { iris: 0, cloud: 0, scan: 0, dust: 0, wind: 0, roll: 0, dark: 0 }, span = vh * .46;
    let j = -1, d = 0; if (i > 0 && mid - s.top < span) { j = i - 1; d = (mid - s.top) / span; } else if (i < secs.length - 1 && s.top + s.h - mid < span) { j = i; d = -(s.top + s.h - mid) / span; }
    if (j >= 0) { const a = 1 - Math.abs(d), c = ss(0, .82, a);
      if (j === 0) o.iris = d < 0 ? ss(.45, .9, a) : c; else if (j === 1) { o.cloud = c * 1.25; o.wind = c * .4; } else if (j === 2) { o.dust = c * 1.3; o.wind = c * 1.5; } else if (j === 3) o.scan = d < 0 ? Math.max(.0011, ss(.05, .95, a)) : -Math.max(.0011, ss(.95, .05, a)) ; else { o.roll = (d < 0 ? 1 : -1) * c * c * 1.25; o.wind = c * 1.6; o.dark = ss(.55, .95, a); }
    }
    if (o.scan < 0) o.scan = -(1 - clamp(ss(.95, .05, clamp(1 - Math.abs(d))))) ;
    return { y, s, i, o, a: j < 0 ? 0 : 1 - Math.abs(d) };
  }

  // zone de texte par section : [gauche, haut, droite, bas] en fraction d'écran
  const Z = { hero: [-.2, .34, .66, 1.2], services: [-.2, -.2, .55, 1.2], metiers: [-.2, .56, 1.2, 1.2], left: [-.2, -.2, .45, 1.2], all: [-.2, -.2, 1.2, 1.2] }, Zm = { hero: [-.2, .44, 1.2, 1.2], services: [-.2, .56, 1.2, 1.2], metiers: [-.2, .56, 1.2, 1.2] }, zv = new THREE.Vector4();
  let T = 0, prev = 0, acc = 0, nf = 0, idle = 0;
  const vProj = V(), proj = p => { vProj.copy(p).project(camera); return { x: (vProj.x * .5 + .5) * vw, y: (-vProj.y * .5 + .5) * $('#gl').clientHeight, z: vProj.z }; };
  const kd = (k, dt) => 1 - Math.exp(-k * dt);

  function fly(dt) {
    const { y, s, o, i: si, a: tr } = fx(), n = s.n, sticky = clamp((y - s.top) / Math.max(1, s.h - vh)), t = n === 'hero' ? clamp(y / (s.h - vh / 2)) : clamp((y + vh / 2 - s.top) / s.h);
    const sub = n === 'services' ? sticky * 8 : n === 'metiers' ? sticky * 4 : n === 'contact' ? Math.max(0, (y + vh / 2 - s.top) / vh / 1.05) : 0, c = shots[n](t, sub, T);
    // caméra
    if (!st.init || st.sec !== n) { st.cam.copy(c.pos); st.look.copy(c.look); st.last.copy(c.pos); st.init = true; st.sec = n; st.day = c.day; }
    const f = kd(n === 'hero' ? 14 : 9, dt); st.cam.lerp(c.pos, f); st.look.lerp(c.look, f); if (n === 'metiers' && c.i === 3) { st.cam.copy(c.pos); st.look.copy(c.look); }
    camera.position.copy(st.cam); m4.lookAt(st.cam, st.look, Y); q.setFromRotationMatrix(m4); X.set(1, 0, 0).applyQuaternion(q); const yaw = Math.atan2(-X.z, X.x); camera.quaternion.copy(q); if (o.roll) camera.rotateZ(o.roll);
    const sm = tall(), fov = (c.fov || 38) * (sm ? 1.32 : 1); camera.fov = fov; const gh = camera.aspect, H = 1000, WW = H * gh, sh = c.sh || 0;
    camera.setViewOffset(WW, H, sm ? 0 : -WW * .19 * sh, sm ? (n === 'hero' ? 0 : H * (n === 'confiance' ? 0 : .17)) : c.up ? H * .1 : 0, WW, H);
    camera.updateMatrixWorld();
    // drone
    const vel = st.cam.clone().sub(st.last).divideScalar(Math.max(dt, .008)); st.last.copy(st.cam); if (vel.length() > 220) vel.setLength(220); st.vel.lerp(vel, kd(4, dt));
    const bob = Math.sin(T * 1.3) * .05, wob = Math.sin(T * .9) * .025, sp = c.spin ?? intro.spin; D.spin = lerp(D.spin, sp, kd(5, dt)); D.visible = !(n === 'hero' && c.blk >= 1);
    if (c.world) { D.position.copy(c.world); D.position.y += bob * D.spin; D.rotation.set(0, c.wyaw, 0); }
    else {
      const dd = c.d.clone(); if (sm && n !== 'hero') { dd.x *= .5; dd.y = Math.abs(dd.y) * .3 + .6; dd.z *= 1.1; } const ct = 1 - (c.calmTilt || 0);
      D.position.copy(dd.add(V(0, bob * ct * sp, 0)).applyQuaternion(q)).add(st.cam); if (c.ground) D.position.y = Math.max(D.position.y, PAD.y + .42 + .62);
      const sx = st.vel.dot(X), fw = st.vel.dot(V(-Math.sin(yaw), 0, -Math.cos(yaw))); st.roll = lerp(st.roll, clamp(-sx * .013, -.3, .3), kd(5, dt)); st.pitch = lerp(st.pitch, clamp(-fw * .009, -.4, .4), kd(5, dt));
      e.set((st.pitch + wob) * ct * sp, 0, st.roll * ct * sp, 'YXZ'); D.quaternion.setFromAxisAngle(Y, yaw + c.yaw).multiply(yq.setFromEuler(e)); if (n === 'hero') D.quaternion.slerp(q.clone().multiply(yq.setFromAxisAngle(Y, Math.PI)), ss(.5, .7, t));
    }
    const mx = mouse.in ? mouse.sx / vw - .5 : 0, my = mouse.in ? mouse.sy / vh - .5 : 0, lz = n === 'hero' ? 1 - ss(.55, .75, t) : 1; D.head.rotation.set(-my * .7 * lz, -mx * .9 * lz, 0);
    // effets
    st.day = lerp(st.day, c.day, kd(8, dt)); W.setDay(st.day, c.az || 3, D.position.distanceTo(st.cam) < 30 && c.pos.y < 26 && n !== 'services' ? D.position : st.look);
    U.uContour.value = clamp(c.cont || 0); W.dimK(clamp(c.dim || 0)); W.laserLen(clamp(c.laser || 0)); U.uTherm.value = P.therm.value = clamp(c.th || 0);
    const b = c.build; W.pts.visible = b !== undefined; W.wire.visible = b > .3 && b < .97;
    if (b === undefined) U.uBuildY.value = 999; else if (b < 0) { U.uBuildY.value = CHATEAU.y + 24 * (1 + b); W.ptsU.k.value = 0; W.ptsU.a.value = 0; } else { U.uBuildY.value = CHATEAU.y - 1 + 26 * ss(.62, .96, b); W.ptsU.k.value = ss(0, .34, b); W.ptsU.a.value = ss(0, .08, b) * (1 - ss(.8, .97, b)); W.wireY.value = CHATEAU.y - 1 + 26 * ss(.32, .6, b); W.wire.material.opacity = .34 * (1 - ss(.85, .97, b)); }
    W.setRing(5.25 + (c.ring || 0) * 5); P.fish.value = c.fish || 0; P.dim.value = c.dk || 0; P.dark.value = Math.max(o.dark, c.blk || 0); P.iris.value = Math.max(o.iris, wp.iris); P.cloud.value = o.cloud; P.scan.value = o.scan; P.dust.value = o.dust;
    const v = lenis ? Math.abs(lenis.velocity) : 0; P.wind.value = Math.max(o.wind, c.wind || 0, n === 'services' || n === 'metiers' ? clamp(v / 900, 0, .35) : 0);
    Zm.hero[1] = heroTop - .01; const zt = tr > .05 ? Z.all : n === 'contact' && !sm && sub < 1.3 ? Z.left : (sm ? Zm : Z)[n] || Z.all; zv.set(...zt); P.zone.value.lerp(zv, kd(9, dt)); P.zk.value = n === 'hero' ? 1 - ss(.24, .42, t) * (1 - ss(0, .3, tr)) : 1;
    // interface
    if (n === 'services' || n === 'metiers') setOn(n, Math.min(lists[n].length - 1, Math.floor(clamp(sub, 0, lists[n].length - .001) + .11)));
    if (n === 'services') idx.forEach((l, i) => l.firstChild.style.setProperty('--p', clamp(sub - i))); vids.forEach((v, i) => { if (!v) return; const on = n === 'metiers' && cur.metiers === i; if (on !== v.classList.contains('on')) { v.classList.toggle('on', on); on ? v.play().catch(() => { }) : v.pause(); } });
    for (const [s, k] of [[secs[1], 'services'], [secs[2], 'metiers']]) if (n === k || s.top - y < vh && y < s.top + s.h) s.e.firstElementChild.style.setProperty('--o', 1 - ss(0, .42, Math.max(s.top - y, y - s.top - s.h + vh, 0) / vh));
    if (n === 'hero') { const k = ss(.1, .42, t); heroEl[0].style.transform = `translate3d(${-k * 9}vw,${-k * 12}vh,0)`; heroEl[1].style.transform = `translate3d(0,${k * 8}vh,0)`; heroEl.forEach(h => { h.style.opacity = 1 - ss(.45, 1, k); h.style.visibility = k > .98 ? 'hidden' : ''; }); heroSt.style.setProperty('--o', 1 - k); }
    if (n === 'contact') { const top = pad.offsetTop + s.top - y; pad.style.setProperty('--c', pad.contains(document.activeElement) ? '160%' : ss(vh * .95, vh * .25, top) * 160 + '%'); }
    const mq = Math.sign(lenis?.velocity || 1) * clamp(v / 14, 0, 26); mqs.forEach(m => { m.x += (m.dir * (1.1 + Math.abs(mq))) * dt * 60; m.w ||= m.e.firstChild.offsetWidth; m.x = ((m.x % m.w) + m.w) % m.w; if (n === 'confiance') m.e.style.transform = `translate3d(${-m.x}px,0,0)`; });
    const big = c.vf && !sm; vf.classList.toggle('big', !!big); const vx = big ? vw * .69 : mouse.sx, vy = big ? vh * .47 : mouse.sy; vf.style.transform = `translate(${vx}px,${vy}px)`; vf.style.opacity = big ? .9 : c.vf && sm ? 0 : mouse.in && mouse.y > 90 && !touch && (n === 'services' || n === 'metiers') && !nav.classList.contains('open') ? .8 : 0;
    W.dims.forEach((d, i) => { const k = (c.dim || 0) > .5; const p = proj(d.mid); lab[i].style.opacity = k ? 1 : 0; if (k) { lab[i].style.transform = `translate(${i ? p.x : Math.min(p.x, vw - 100)}px,${p.y}px) translate(${i ? '-50%,-150%' : '16px,-50%'})`; lab[i].textContent = (d.len * ss(0, 1, c.dim)).toFixed(1).replace('.', ',') + ' m'; } });
    if (idle++ % 6 === 0) { hAlt.textContent = Math.round(clamp(D.position.y - Math.max(-1, ground(D.position.x, D.position.z)) - (c.ground || c.world ? 1 : 0), 0, 120)) + ' m'; hCap.textContent = String(Math.round(((-yaw * 57.2958) % 360 + 360) % 360)).padStart(3, '0') + '°'; } root.classList.toggle('solid', si > 2 && y > s.top - 70 || si > 3); hud.classList.toggle('off', n === 'contact' && sub > 1.1);
    snd.set(D.spin * (n === 'contact' ? .8 : 1), st.vel.length() / 60);
  }
  const mqs = $$('.mq').map(e => ({ e: e, dir: +e.dataset.dir, x: 0 })); mqs.forEach(m => { const w = document.createElement('div'); w.style.cssText = 'display:flex;flex:none;will-change:transform'; w.append(...m.e.children); m.e.append(w); m.e = w; });

  const game = Game({ $, W, D, U, P, camera, renderer, snd, gsap, touch, proj, ground, wp, vp: () => [vw, $('#gl').clientHeight],
    enter() { lenis?.stop(); root.classList.add('flying'); root.style.overflow = 'hidden'; W.pts.visible = W.wire.visible = false; U.uBuildY.value = 999; U.uContour.value = 0; U.uTherm.value = P.therm.value = 0; W.dimK(0); W.laserLen(0); W.setRing(5.25); lab.forEach(l => l.style.opacity = 0); vf.style.opacity = 0; for (const k of ['iris', 'cloud', 'scan', 'dust', 'wind', 'dark', 'dim', 'fish', 'zk']) P[k].value = 0; camera.clearViewOffset(); },
    leave(quote) { P.flash.value = P.wind.value = 0; P.zk.value = 1; root.classList.remove('flying'); root.style.overflow = ''; lenis?.start(); st.init = false; if (quote) { const s = secs.at(-1); goto(s.top + pad.offsetTop - 110, true); } } });
  $$('[data-fly]').forEach(b => b.onclick = () => game.open(b));

  function frame(now) {
    const dt = Math.min(.05, (now - prev) / 1000 || .016), raw = now - prev; prev = now; T += dt; U.uTime.value = P.time.value = T; mouse.sx = lerp(mouse.sx, mouse.x, kd(12, dt)); mouse.sy = lerp(mouse.sy, mouse.y, kd(12, dt));
    lenis?.raf(now); W.jib.rotation.y = Math.sin(T * .07) * 1.2 + .4; if (!(st.sec === 'metiers' && cur.metiers === 3) || game.on) W.carAt(T * 13 + 120);
    game.on ? (game.tick(dt, T), P.iris.value = wp.iris) : fly(dt); D.tick(dt); W.sky.position.copy(camera.position);
    camera.near = st.sec === 'hero' && !game.on ? .05 : .4; camera.updateProjectionMatrix(); post.render(scene, camera); game.after();
    if (raw < 200) { acc += raw; if (++nf === 50) { const a = acc / nf; acc = nf = 0; if (a > (mobile ? 30 : 23) && ratio > .55) { ratio = Math.max(.55, ratio * .85); size(); } } }
    requestAnimationFrame(frame);
  }
  if (calm) { intro.k = intro.spin = 1; T = 1; D.spin = 1; st.sec = 'hero'; const draw = () => { fly(.016); W.sky.position.copy(camera.position); post.render(scene, camera); }; secs[0].h = 1e9; draw(); addEventListener('resize', () => { secs[0].h = 1e9; draw(); }); return; }

  // chaque lettre du titre est animée seule : on lui rend l'approche (crénage) prévue par la police
  document.fonts.load('600 100px Josefin').then(() => { const c = document.createElement('canvas').getContext('2d'); c.font = '600 200px Josefin'; const w = s => c.measureText(s).width; $$('.ln').forEach(l => { let p = null; l.childNodes.forEach(n => { const s = n.textContent.toUpperCase(); if (p && n.nodeType === 1 && p !== ' ') n.style.marginLeft = ((w(p + s) - w(p) - w(s)) / 200).toFixed(4) + 'em'; p = s; }); }); });
  // décollage
  gsap.set('.ln i', { yPercent: 110, rotate: 9, opacity: 0 }); gsap.set('.intro', { autoAlpha: 0 });
  gsap.to('#load i', { scaleX: .8, duration: .5 });
  renderer.compileAsync(scene, camera).catch(() => { }).then(() => {
    requestAnimationFrame(t => { prev = t; frame(t);
      gsap.timeline().to('#load i', { scaleX: 1, duration: .25 }).to('#load', { autoAlpha: 0, duration: .8 }).to(intro, { spin: 1, duration: 1.2, ease: 'power2.in' }, '<').to(intro, { k: 1, duration: 2.2, ease: 'power3.inOut' }, '<.7').to('.ln i', { yPercent: 0, rotate: 0, opacity: 1, duration: 1, stagger: .028, ease: 'power4.out' }, '<.55').to('.intro', { autoAlpha: 1, duration: .9 }, '<.6').set('.intro', { clearProps: 'visibility' }); });
  });
}
