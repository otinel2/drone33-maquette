import { V, clamp, lerp, ss, floorAt, PAD, CHATEAU, SITE, SPIRE, ground } from './world.js';
const S = 'https://drone33.fr/services/';
const TG = [
  { n: 'Pont de pierre', p: V(40, 8, 0), s: 'Inspection & mesure', u: S + 'inspection-mesure/' },
  { n: 'Flèche', p: V(SPIRE.x, 46, SPIRE.z), s: 'Vidéo & photo', u: S + 'video-photo/' },
  { n: 'Chantier', p: V(SITE.x, SITE.y + 14, SITE.z), s: 'Cartographie & topographie', u: S + 'cartographie-topographie/' },
  { n: 'Château', p: V(CHATEAU.x, CHATEAU.y + 9, CHATEAU.z), s: 'Modélisation 3D', u: S + 'modelisation-3d/' },
  { n: 'Vignes', p: V(178, ground(178, 62) + 3, 62), s: 'Agriculture & vignes', u: S + 'agriculture-vignes/' },
];
export function Game(x) {
  const { $, W, D, P, camera, renderer, snd, gsap, proj, wp } = x, el = $('#game'), keys = new Set(), stick = { a: [0, 0], b: [0, 0] };
  let state = 'off', time = 60, pos, vel, yaw, yv, got = [], opener, want = false, ok = null, cam = V(), cardT;
  const marks = TG.map(t => { const m = document.createElement('div'); m.className = 'mk'; $('#g-marks').append(m); return m; });
  const show = (id, v) => { $(id).hidden = !v; };
  function reset() { pos = V(PAD.x, PAD.y + 1.05, PAD.z); vel = V(); yaw = 1.05; yv = 0; time = 60; got = []; keys.clear(); marks.forEach(m => m.classList.remove('done')); $('#g-n').textContent = '0/5'; $('#g-time').textContent = 60; el.classList.remove('low'); $('#g-card').classList.remove('on'); cam.copy(pos).add(V(Math.sin(yaw) * 9, 3.4, Math.cos(yaw) * 9)); }
  const swap = (mid, done) => gsap.timeline().to(wp, { iris: 1, duration: .5, ease: 'power3.in' }).add(mid).to(wp, { iris: 0, duration: .9, ease: 'power3.out', delay: .1 }).add(done || (() => { }));
  const G = {
    on: false,
    open(b) { if (state !== 'off') return; opener = b; state = 'in'; swap(() => { x.enter(); G.on = true; el.hidden = false; reset(); show('#g-start', 1); show('#g-end', 0); state = 'ready'; $('#g-go').focus({ preventScroll: true }); }); },
    close(q) { if (state === 'off' || state === 'out' || state === 'in') return; state = 'out'; swap(() => { G.on = false; el.hidden = true; x.leave(q); state = 'off'; q ? document.querySelector('#form').elements.nom.focus({ preventScroll: true }) : opener?.focus({ preventScroll: true }); }); },
    tick(dt, T) {
      const play = state === 'play'; let up = 0, fw = 0, st = 0, tn = 0;
      if (play) {
        const k = (...a) => a.some(c => keys.has(c)) ? 1 : 0; fw = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') - stick.b[1]; tn = k('KeyA', 'ArrowLeft') - k('KeyD', 'ArrowRight') - stick.a[0]; up = k('Space') - k('ShiftLeft', 'ShiftRight') - stick.a[1]; st = stick.b[0];
        const o = time; time = Math.max(0, time - dt); if (Math.ceil(o) !== Math.ceil(time)) $('#g-time').textContent = Math.ceil(time); el.classList.toggle('low', time < 11); if (!time) G.end();
      }
      yv = lerp(yv, tn * 1.75, 1 - Math.exp(-5 * dt)); yaw += yv * dt;
      const f = V(-Math.sin(yaw), 0, -Math.cos(yaw)), r = V(-f.z, 0, f.x), tgt = f.clone().multiplyScalar(fw * (fw > 0 ? 38 : 20)).addScaledVector(r, st * 20).add(V(Math.sin(T * .8) * .5, up * 19, Math.cos(T * .7) * .5));
      vel.lerp(tgt, 1 - Math.exp(-(fw || up || st ? 2 : 1.35) * dt)); const p0 = pos.clone(); pos.addScaledVector(vel, dt); pos.x = clamp(pos.x, -230, 250); pos.z = clamp(pos.z, -235, 235);
      let fl = floorAt(pos.x, pos.z) + 1.05; if (pos.y < fl) { if (fl - pos.y > 2.5) { pos.x = p0.x; pos.z = p0.z; vel.x *= -.35; vel.z *= -.35; fl = floorAt(pos.x, pos.z) + 1.05; } if (pos.y < fl) { pos.y = fl; vel.y = Math.max(0, vel.y); } } if (pos.y > 120) { pos.y = 120; vel.y = Math.min(0, vel.y); }
      D.position.copy(pos); D.position.y += Math.sin(T * 1.6) * .06; D.visible = true; D.spin = lerp(D.spin, state === 'ready' ? .5 : 1, .1);
      const vf = vel.dot(f), vr = vel.dot(r); D.rotation.set(clamp(-vf * .011, -.42, .42), yaw, clamp(-vr * .02 + yv * .2, -.5, .5), 'YXZ'); D.head.rotation.set(0, 0, 0);
      const want2 = pos.clone().addScaledVector(f, -8.8).add(V(0, 2.9, 0)); want2.y = Math.max(want2.y, floorAt(want2.x, want2.z) + 1.2); cam.lerp(want2, 1 - Math.exp(-5.5 * dt)); camera.position.copy(cam); camera.up.set(0, 1, 0); camera.lookAt(pos.clone().addScaledVector(f, 16).add(V(0, .5, 0))); camera.rotateZ(yv * .045);
      const [w, h] = x.vp(), sp = vel.length(); camera.fov = (camera.aspect < .9 ? 66 : 50) + sp * .16; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); P.wind.value = lerp(P.wind.value, ss(30, 42, sp) * .14, .1); P.flash.value *= Math.exp(-7 * dt); W.setDay(.21, 2.8, pos); snd.set(D.spin, sp / 38);
      ok = null; let best = 1e9;
      TG.forEach((t, i) => {
        const m = marks[i]; if (got[i]) return; const s = proj(t.p), d = pos.distanceTo(t.p), behind = s.z > 1; let X = s.x, Y = s.y; if (behind) { X = w - X; Y = h; }
        if (!behind && d < 62 && Math.abs(s.x / w - .5) < .24 && Math.abs(s.y / h - .5) < .27 && d < best) { best = d; ok = i; }
        X = clamp(X, 80, w - 80); Y = clamp(Y - 26, 110, h - (x.touch ? 240 : 60)); m.textContent = `${t.n} ${Math.round(d)} m`; m.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%)`; m.style.display = play ? '' : 'none';
      });
      $('#g-cross').classList.toggle('ok', ok !== null && play); const tip = !play ? '' : ok !== null ? (x.touch ? 'Déclenchez !' : 'Entrée pour déclencher') : ''; if ($('#g-tip').textContent !== tip) $('#g-tip').textContent = tip;
    },
    after() { // la capture se fait juste après le rendu, avant le flash
      if (!want) return; want = false; const i = ok; if (i === null || state !== 'play') { P.flash.value = .25; return; }
      const c = document.createElement('canvas'), s = renderer.domElement, r = 1.6; let w = s.width, h = w / r; if (h > s.height) { h = s.height; w = h * r; } c.width = 480; c.height = 300; c.getContext('2d').drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, 480, 300);
      const t = TG[i], img = c.toDataURL('image/jpeg', .85); got[i] = { img, t: time }; marks[i].classList.add('done'); P.flash.value = 1.6; const n = got.filter(Boolean).length; $('#g-n').textContent = n + '/5';
      const k = $('#g-card'); k.href = t.u; k.querySelector('img').src = img; k.querySelector('b').textContent = t.n; k.querySelector('em').textContent = t.s; k.classList.add('on'); clearTimeout(cardT); cardT = setTimeout(() => k.classList.remove('on'), 3600); if (n === 5) setTimeout(() => state === 'play' && G.end(), 900);
    },
    end() {
      state = 'end'; keys.clear(); stick.a = [0, 0]; stick.b = [0, 0]; const n = got.filter(Boolean).length, sc = n * 100 + (n === 5 ? Math.ceil(time) * 10 : 0); $('#g-card').classList.remove('on'); $('#g-ttl').textContent = n === 5 ? 'Mission accomplie' : 'Batterie vide';
      $('#g-sc').textContent = `${n} photo${n > 1 ? 's' : ''} sur 5, ${sc} points.` + (n === 5 ? ` Il vous restait ${Math.ceil(time)} secondes.` : ' Votre prochain vol sera le bon.');
      $('#g-roll').replaceChildren(...TG.flatMap((t, i) => { if (!got[i]) return []; const a = document.createElement('a'), m = new Image(); m.src = got[i].img; m.alt = 'Votre photo : ' + t.n; a.href = t.u; a.target = '_blank'; a.rel = 'noopener'; a.append(m, t.s); return [a]; })); show('#g-end', 1); $('#g-dev').focus({ preventScroll: true }); $('#g-end').scrollTop = 0;
    },
  };
  const go = () => { reset(); show('#g-start', 0); show('#g-end', 0); state = 'play'; document.activeElement?.blur(); vel.y = 16; };
  $('#g-go').onclick = $('#g-re').onclick = go; $('#g-x').onclick = () => G.close(); $('#g-dev').onclick = () => G.close(true);
  const shot = () => { if (state === 'play') { want = true; snd.click(); } }; $('#g-shot').addEventListener('pointerdown', e => { e.preventDefault(); shot(); });
  addEventListener('keydown', e => {
    if (!G.on) return; if (e.code === 'Escape') return G.close();
    if (e.code === 'Tab') { const f = [...el.querySelectorAll('button,a[href]')].filter(b => b.offsetParent && getComputedStyle(b).visibility !== 'hidden'); if (f.length) { e.preventDefault(); f[(f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } return; }
    if (state !== 'play') return; if (e.code === 'Enter' && document.activeElement === $('#g-x')) return; if (/^(Space|Arrow|Key[WASD]|Shift|Enter)/.test(e.code)) e.preventDefault(); if (e.code === 'Enter' && !e.repeat) shot(); keys.add(e.code);
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (G.on && state === 'play' && e.code === 'Space') e.preventDefault(); }); addEventListener('blur', () => keys.clear());
  for (const [id, k] of [['#j1', 'a'], ['#j2', 'b']]) { const j = $(id), n = j.firstElementChild; let pid = null; const mv = e => { if (e.pointerId !== pid) return; const r = j.getBoundingClientRect(); let a = (e.clientX - r.x) / r.width * 2 - 1, b = (e.clientY - r.y) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(a, b)); a /= l; b /= l; stick[k] = [Math.abs(a) < .12 ? 0 : a, Math.abs(b) < .12 ? 0 : b]; n.style.transform = `translate(${a * 38}px,${b * 38}px)`; }, end = e => { if (e.pointerId !== pid) return; pid = null; stick[k] = [0, 0]; n.style.transform = ''; };
    j.addEventListener('pointerdown', e => { pid = e.pointerId; j.setPointerCapture(pid); mv(e); }); j.addEventListener('pointermove', mv); j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end); }
  return G;
}
