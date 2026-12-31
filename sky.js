// The living sky: stars, clouds, birds, the real weather over Athens, lit windows, fireworks,
// and rays round the record that follow the music.
const Sky = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const back = document.getElementById('sky-back'), front = document.getElementById('sky-front');
  const b = back.getContext('2d'), f = front.getContext('2d'), host = back.parentElement, disc = document.getElementById('disc');
  const R = Math.random, root = document.documentElement;
  let w = 0, h = 0, ground = 0, stars = [], clouds = [], drops = [], birds = null, sparks = [], rockets = [], running = false, last = 0, colours = {}, flash = 0, nextBird = 4, nextBolt = 6;
  const state = { night: true, stars: 1, cover: .25, wet: 0, snow: false, storm: false, party: false, bands: null, playing: false };
  const DARK = { 0: 1, 1: .8, 6: .45, 7: .9 };

  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5), r = host.getBoundingClientRect();
    if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1) return;
    w = r.width; h = r.height;
    for (const [c, x] of [[back, b], [front, f]]) { c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    const dial = host.querySelector('.dial'); ground = h - (dial ? dial.offsetHeight : 0);
    stars = Array.from({ length: Math.min(220, w * h / 5200) | 0 }, () => ({ x: R() * w, y: R() * ground * .8, r: .5 + R() * 1.3, t: R() * 7, s: .5 + R() * 2 }));
    if (!clouds.length) clouds = Array.from({ length: 9 }, (_, i) => ({ x: (i + R()) / 9, y: .06 + R() * .38, s: .6 + R() * .9, v: .0016 + R() * .0028, n: Array.from({ length: 5 }, () => [R() * .8, .5 + R() * .5]) }));
    drops = Array.from({ length: Math.min(320, w / 4) | 0 }, () => ({ x: R() * w * 1.1, y: R() * h, z: .4 + R() * .6 }));
  }
  function cloud(c, a) {
    const x = c.x * (w + 500) - 250, y = c.y * ground, u = 46 * c.s;
    f.globalAlpha = a; f.fillStyle = colours.far; f.beginPath();
    f.roundRect(x - u * 2.1, y - u * .32, u * 4.2, u * .64, u * .32);
    c.n.forEach(([p, r], i) => { const cx = x - u * 1.5 + i * u * .75; f.moveTo(cx + u * r * .8, y - u * .25); f.arc(cx, y - u * .25, u * r * .8, 0, 7); });
    f.fill(); f.globalAlpha = 1;
  }
  function burst(x, y) {
    const c = [colours.disc, '#fff4d6', '#8fd6ff', '#ff9ec4', '#ffd84a'][R() * 5 | 0], n = 70 + R() * 50 | 0, v = 170 + R() * 190; sparks.push({ x, y, glow: 1, life: 1, d: 2.6, c });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * .1, k = v * (R() < .3 ? .55 : .85 + R() * .2); sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, life: 1, d: .38 + R() * .28, c }); }
  }
  function rays(dt) {
    const r = disc.getBoundingClientRect(), o = host.getBoundingClientRect(), cx = r.left - o.left + r.width / 2, cy = r.top - o.top + r.height / 2, rad = r.width / 2;
    rays.a = (rays.a || 0) + ((state.playing ? 1 : 0) - (rays.a || 0)) * Math.min(1, dt * 3);
    if (rays.a < .02) return;
    const n = 96, t = performance.now() / 1000;
    b.strokeStyle = colours.disc; b.lineCap = 'round'; b.lineWidth = Math.max(2, rad * .018); b.globalAlpha = .85 * rays.a; b.beginPath();
    for (let i = 0; i < n; i++) {
      const m = i < n / 2 ? i : n - 1 - i; // the same on both sides
      const v = state.bands ? state.bands[m] : .16 + .1 * Math.sin(t * 1.4 + m * .55) + .06 * Math.sin(t * 2.3 - m * .31);
      const a = i / n * 6.283 + 1.571, s = rad * 1.045, e = s + rad * (.015 + v * .36) * rays.a;
      b.moveTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); b.lineTo(cx + Math.cos(a) * e, cy + Math.sin(a) * e);
    }
    b.stroke(); b.globalAlpha = 1;
  }
  function draw(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (state.read) state.read(dt);
    b.clearRect(0, 0, w, h); f.clearRect(0, 0, w, h);
    const bright = state.stars * (1 - state.cover * .75), lift = state.bands ? state.bands[38] || 0 : 0;
    if (bright > .05) for (const s of stars) {
      s.t += dt * s.s; b.globalAlpha = bright * Math.min(1, .35 + .45 * (.5 + .5 * Math.sin(s.t)) + lift * .5); b.fillStyle = colours.ink;
      b.beginPath(); b.arc(s.x, s.y, s.r, 0, 7); b.fill();
    }
    b.globalAlpha = 1; rays(dt);
    const many = Math.round(1 + state.cover * 8);
    clouds.forEach((c, i) => { c.x += c.v * dt * (1 + state.cover); if (c.x > 1) c.x = 0; if (i < many) cloud(c, .55 + state.cover * .3); });
    if (!state.night && !state.wet) {
      nextBird -= dt;
      if (nextBird < 0 && !birds) birds = { x: -60, y: ground * (.18 + R() * .25), k: Array.from({ length: 5 + R() * 4 | 0 }, (_, i) => [-i * 24 - R() * 10, (i % 2 ? 1 : -1) * i * 8, R() * 6]) };
      if (birds) {
        birds.x += 70 * dt; f.strokeStyle = colours.mid; f.lineWidth = 2; f.lineCap = 'round'; f.beginPath();
        for (const k of birds.k) { k[2] += dt * 9; const x = birds.x + k[0], y = birds.y + k[1], q = Math.sin(k[2]) * 5; f.moveTo(x - 8, y - q); f.quadraticCurveTo(x - 3, y - 2, x, y); f.quadraticCurveTo(x + 3, y - 2, x + 8, y - q); }
        f.stroke(); if (birds.x > w + 260) { birds = null; nextBird = 14 + R() * 20; }
      }
    }
    if (state.wet) {
      f.strokeStyle = f.fillStyle = state.night ? '#d8e2f2' : '#ffffff';
      drops.slice(0, drops.length * state.wet | 0).forEach(d => {
        if (state.snow) { d.y += (40 + 50 * d.z) * dt; d.x += Math.sin(d.y * .02 + d.z * 9) * 14 * dt; f.globalAlpha = .4 + d.z * .5; f.beginPath(); f.arc(d.x, d.y, 1 + d.z * 2, 0, 7); f.fill(); }
        else { d.y += (560 + 520 * d.z) * dt; d.x -= 110 * d.z * dt; f.globalAlpha = .16 + d.z * .3; f.lineWidth = .7 + d.z * .8; f.beginPath(); f.moveTo(d.x, d.y); f.lineTo(d.x + 3, d.y - 18 * d.z); f.stroke(); }
        if (d.y > ground) { d.y = -20; d.x = R() * w * 1.1; }
      });
      f.globalAlpha = 1;
    }
    if (state.storm) { nextBolt -= dt; if (nextBolt < 0) { flash = .5; nextBolt = 9 + R() * 14; } if (flash > 0) { b.globalAlpha = flash; b.fillStyle = '#fff'; b.fillRect(0, 0, w, ground); b.globalAlpha = 1; flash -= dt * 1.6; } }
    if (state.party) {
      if (R() < dt * 1.5 && rockets.length < 5) rockets.push({ x: w * (R() < .75 ? .5 + R() * .46 : .05 + R() * .4), y: ground * .82, to: ground * (.12 + R() * .3) });
      rockets = rockets.filter(r => { r.y -= 420 * dt; f.fillStyle = '#fff4d6'; f.beginPath(); f.arc(r.x, r.y, 1.8, 0, 7); f.fill(); if (r.y < r.to) { burst(r.x, r.y); return false; } return true; });
    }
    if (sparks.length) {
      f.lineCap = 'round'; f.lineWidth = 2.6;
      sparks = sparks.filter(s => { if (s.glow) { s.life -= dt * s.d; if (s.life <= 0) return false; const g = f.createRadialGradient(s.x, s.y, 0, s.x, s.y, 170); g.addColorStop(0, s.c); g.addColorStop(1, 'transparent'); f.globalAlpha = s.life * .5; f.fillStyle = g; f.fillRect(s.x - 170, s.y - 170, 340, 340); return true; } s.px = s.x; s.py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - 1.5 * dt; s.vy = s.vy * (1 - 1.5 * dt) + 60 * dt; s.life -= dt * s.d; if (s.life <= 0) return false;
        f.globalAlpha = Math.min(1, s.life * 1.4); f.strokeStyle = s.c; f.beginPath(); f.moveTo(s.px - s.vx * .11, s.py - s.vy * .11); f.lineTo(s.x, s.y); f.stroke(); return true; });
      f.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  function dress() {
    const c = getComputedStyle(root), get = n => c.getPropertyValue(n).trim();
    colours = { far: get('--far'), mid: get('--mid'), disc: get('--disc'), ink: get('--ink') };
    const n = root.dataset.show; state.night = n in DARK; state.stars = DARK[n] || 0; root.classList.toggle('night', state.night);
  }
  // Windows, only where the roofline really is.
  const town = document.getElementById('town'), lights = document.getElementById('lights'), svg = town.ownerSVGElement;
  if (town.isPointInFill) {
    const p = svg.createSVGPoint(), inside = (x, y) => { p.x = x; p.y = y; return town.isPointInFill(p); };
    let made = '';
    for (let x = 8; x < 1592; x += 15) for (let y = 300; y < 412; y += 19) if (R() < .3 && inside(x - 3, y - 6) && inside(x + 10, y - 6)) made += `<rect x="${x}" y="${y}" width="6" height="8"/>`;
    lights.innerHTML = made;
  }
  if (!still) setInterval(() => { const all = lights.children; if (all.length && !document.hidden && state.night) all[R() * all.length | 0].classList.toggle('out'); }, 900);

  new ResizeObserver(() => { size(); if (still) once(); }).observe(host);
  function once() { running = true; draw(performance.now()); running = false; }
  if (!still) new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) { last = performance.now(); requestAnimationFrame(draw); } }).observe(host);
  dress();
  return { state, dress() { dress(); if (still) { size(); once(); } }, still, burst: () => burst(w * (.2 + R() * .6), ground * .3) };
})();
