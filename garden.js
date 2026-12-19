function createGarden(reduced) {
  const land = document.querySelector('#land');
  const vista = land.querySelector('.vista');
  const bough = document.querySelector('#bough');
  const grass = document.querySelector('#grass');
  const night = document.querySelector('#night');
  const cover = document.querySelector('.garden');
  const air = document.querySelector('.air');
  const water = document.querySelector('#water');
  const canvas = document.querySelector('#atmosphere');
  const ctx = canvas.getContext('2d');
  const state = { dark: 0, glint: 0, wind: 0 };
  const cursor = { x: 0, y: 0 };
  let lake, bouquet, frame, width, height;
  let scene = '', since = 0, last = 0;
  const sparks = Array.from({ length: 54 }, (_, i) => ({
    x: (i * .618) % 1, y: (i * .273) % 1, phase: i * 17.3,
  }));
  const petal = new Path2D('M0 13C-7 11-14-7-4-11L0-7L3-12C13-12 11 4 0 13');
  const wing = new Path2D('M0 0C9-20 35-27 28-11Q26-4 14-1C29 7 12 21 0 0');
  const particles = [];

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 1.5, 1080 / Math.max(width, height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (land.hidden) return;
    lake?.resize();
    bouquet.resize();
  }

  const halo = document.createElement('canvas');
  halo.width = halo.height = 64;
  const haloCtx = halo.getContext('2d');
  const glowGradient = haloCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glowGradient.addColorStop(0, '#fffac4');
  glowGradient.addColorStop(.18, '#ffdb72cb');
  glowGradient.addColorStop(1, '#ffa03700');
  haloCtx.fillStyle = glowGradient;
  haloCtx.fillRect(0, 0, 64, 64);
  function glow(x, y, radius, opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(halo, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  }

  function drawPetal(x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale * (.69 + .31 * Math.sin(2.8 * angle)), scale);
    const pink = ctx.createLinearGradient(-8, -11, 6, 11);
    pink.addColorStop(0, '#fff7e6');
    pink.addColorStop(.53, '#ffb1bf');
    pink.addColorStop(1, '#dc4772');
    ctx.fillStyle = pink;
    ctx.fill(petal);
    ctx.restore();
  }

  function scatterPaper(rect) {
    for (let i = 0; i < 112; i++) {
      const x = Math.random(), y = Math.random();
      particles.push({ x: rect.left + x * rect.width, y: rect.top + y * rect.height,
        birth: since + (.7 * y + .3 * x) * 1.12, distance: (Math.random() - .41) * width * .81,
        lift: (.18 + Math.random() * .51) * height, size: .41 + Math.random() * 1.09, phase: i * 7 });
    }
  }

  function scatterInk(thought, duration) {
    const box = thought.getBoundingClientRect();
    const night = thought.classList.contains('night');
    const now = performance.now() / 1000;
    for (let i = 0; i < 8; i++) {
      const u = (i + Math.random()) / 8;
      particles.push({
        x: box.left + box.width * (.13 + .74 * u), y: box.top + box.height * Math.random() * .62,
        birth: now + duration * (.18 + .33 * u), night,
        lift: height * (.12 + .18 * Math.random()), distance: width * (.06 + .19 * Math.random()),
        size: .21 + .28 * Math.random(), phase: Math.random() * 6.28,
      });
    }
  }

  // A single point of light travels below the new phrase, then lifts
  // clear of the writing. Use the typeset bounds, including wrapped lines.
  let guideLight;
  function guide(thought, delay, playful) {
    const box = thought.getBoundingClientRect();
    const baseline = thought.querySelector('p:last-of-type').getBoundingClientRect().bottom;
    guideLight = {
      birth: performance.now() / 1000 + delay - .16,
      duration: playful ? 1.66 : 2.2,
      y: baseline + Math.min(26, height * .029),
      reach: Math.min(box.width * .46, height * .32),
      rise: Math.min(68, height * .085),
      night: thought.classList.contains('night'),
    };
  }

  function sweep(t) {
    const { birth, duration, y, reach, rise, night } = guideLight;
    const age = (t - birth) / duration;
    if (age < 0) return;
    if (age >= 1) {
      guideLight = null;
      return;
    }
    const alpha = Math.sin(Math.PI * age);
    for (let i = 10; i >= 0; i--) {
      const p = Math.max(0, age - .009 * i);
      const arc = Math.cos(p * Math.PI);
      const x = width / 2 - reach * arc;
      const py = y + rise * (.14 * Math.sin(p * Math.PI) - .94 * p ** 6);
      if (i) {
        glow(x, py, 4, alpha * (11 - i) * .04);
      } else {
        glow(x, py, night ? 22 : 16, alpha * .91);
        if (!night) {
          ctx.globalAlpha = alpha;
          drawPetal(x, py, p * 5, .58);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function drift(time) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = (time - p.birth) / 2.35;
      if (age < 0) continue;
      if (age > 1) { particles.splice(i, 1); continue; }
      const alpha = Math.min(1, (1 - age) * 2, age * 11);
      const x = p.x + p.distance * age + 42 * Math.sin(7 * age + p.phase) * age;
      const y = p.y - p.lift * age + 11 * Math.sin(9 * age + p.phase);
      if (p.night) {
        glow(x, y, p.size * 28, alpha);
      } else {
        ctx.globalAlpha = alpha;
        drawPetal(x, y, p.phase + age * 7, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function butterfly(x, y, angle, phase, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * (.17 + .82 * Math.abs(Math.cos(phase))), 1);
      const paint = ctx.createLinearGradient(0, 0, 27, -8);
      paint.addColorStop(0, '#943443');
      paint.addColorStop(.45, '#ff978b');
      paint.addColorStop(1, '#fff1be');
      ctx.fillStyle = paint;
      ctx.fill(wing);
      ctx.strokeStyle = '#70322c';
      ctx.lineWidth = 1.2;
      ctx.stroke(wing);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(15, -12, 26, -17);
      ctx.moveTo(0, 0); ctx.lineTo(16, 8);
      ctx.moveTo(0, -3); ctx.quadraticCurveTo(1, -12, 6, -13);
      ctx.lineWidth = .67;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function fireworks(age) {
    const cycle = 6.6;
    for (let k = 0; k < 3; k++) {
      const time = age - 2.15 * k - 1.4;
      if (time < 0) continue;
      const t = (time % cycle) / 3.7;
      if (t > 1) continue;
      const seed = Math.floor(time / cycle) * 3 + k;
      const x = width * ((seed % 2 ? .85 : .14) + Math.sin(seed * 7) * .06);
      const y = height * (.35 + .11 * Math.sin(seed * 13));
      const radius = Math.min(width * .18, height * .152);
      if (t < .13) {
        glow(x, y + (.13 - t) * height * 2.6, 9, .94);
        continue;
      }
      const f = (t - .13) / .87;
      const reach = radius * (1 - (1 - f) ** 3);
      glow(x, y, radius * .84, .75 * (1 - f) ** 5);
      for (let j = 0; j < 64; j++) {
        const a = j * 2.4 + seed, s = .73 + .27 * Math.cos(j * 28.7);
        const px = Math.cos(a) * reach * s, py = Math.sin(a) * reach * s;
        const fall = f * f * radius * .61;
        ctx.globalAlpha = (1 - f) * (.77 + .22 * Math.cos(j + t * 49));
        ctx.beginPath();
        ctx.moveTo(x + px, y + py + fall);
        ctx.lineTo(x + px * (.88 + f * .12), y + py * (.88 + f * .12) + fall * .92);
        ctx.strokeStyle = j % 3 ? '#ffe3a6' : '#ffb4a3';
        ctx.lineWidth = j % 2 ? 1.4 : .8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function paint(now) {
    if (!reduced.matches) frame = requestAnimationFrame(paint);
    if (now - last < 32) return;
    last = now;
    const t = now / 1000, age = t - since;
    ctx.clearRect(0, 0, width, height);
    if (reduced.matches) return;
    lake.draw(t, state.dark, state.glint);
    bough.style.translate = `${cursor.x * 12 + 4 * Math.sin(t * .64)}px ${cursor.y * 5}px`;
    bough.style.rotate = `${.52 * Math.sin(t * .61) + state.wind * .38}deg`;
    grass.style.translate = `${cursor.x * 9 + Math.sin(t * .83) * 3}px 0`;
    if (particles.length) drift(t);
    if (guideLight) sweep(t);
    for (const dot of sparks) {
      const light = (.5 + .49 * Math.sin(t * 1.35 + dot.phase)) * (state.dark * .74 + state.glint * .51);
      if (light < .02) continue;
      const x = dot.x * width + 18 * Math.sin(t * .65 + dot.phase);
      const y = height * (.72 + dot.y * .24) + 19 * Math.sin(t + dot.phase);
      glow(x, y, 4 + 10 * dot.y, Math.min(1, light));
    }
    if (scene === 'laugh' || scene === 'sweet') {
      for (let i = 0; i < 2; i++) {
        const phase = age + i * 3;
        const x = (.5 + .34 * Math.sin(phase * .71)) * width;
        const y = (.61 + .09 * Math.cos(phase * 2.14) + .041 * Math.sin(phase * 4.15)) * height;
        butterfly(x, y, .84 * Math.cos(phase * .71), phase * 10, Math.min(width / 550, 1.1) * Math.min(age * 1.5, 1));
      }
    }
    if (scene === 'stubborn' || (scene === 'sweet' && age < 1.35)) {
      const escape = scene === 'sweet' ? age : 0;
      drawPetal(width * (.51 + escape * .5) + 23 * Math.sin(t * 2), height * (.53 - escape * .36),
        .6 * Math.cos(t * 2.3) + escape * 6, 1.64);
    }
    if (scene === 'ending') fireworks(age);
  }

  function pointer(event) {
    if (reduced.matches) return;
    const x = event.clientX, y = event.clientY;
    if (scene === 'ending') bouquet.look(1 - 2 * x / innerWidth);
    gsap.to(cursor, { x: 1 - x * 2 / innerWidth, y: 1 - y * 2 / innerHeight, duration: .9, overwrite: true });
    if (event.type === 'pointermove') return;
    for (const item of air.querySelectorAll('.petal')) {
      const box = item.getBoundingClientRect();
      const dx = box.x - x, dy = box.y - y;
      if (dx * dx + dy * dy < 16000) {
        item.animate([{ left: item.style.left }, { left: `${box.x + dx * .7}px` }, { left: item.style.left }],
          { duration: 1250, easing: 'ease-out' });
      }
    }
  }
  window.addEventListener('pointerdown', pointer, { passive: true });
  window.addEventListener('pointermove', pointer, { passive: true });
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', () => {
    if (land.hidden) return;
    cancelAnimationFrame(frame);
    water.hidden = reduced.matches;
    if (!reduced.matches) lake ??= createLake(water, document.querySelector('#dusk'), night);
    resize();
    if (!reduced.matches) frame = requestAnimationFrame(paint);
  });

  async function enter(note) {
    land.hidden = false;
    scene = 'enter';
    since = performance.now() / 1000;
    bouquet = growBouquet(document.querySelector('#bouquet'), reduced);
    water.hidden = reduced.matches;
    if (!reduced.matches) lake ??= createLake(water, document.querySelector('#dusk'), night);
    resize();
    if (reduced.matches) {
      land.style.opacity = 1;
      return;
    }
    scatterPaper(note.getBoundingClientRect());
    frame = requestAnimationFrame(paint);
    const dissolve = { p: -10 };
    const sequence = gsap.timeline();
    sequence.to(dissolve, { p: 115, duration: 1.33, ease: 'none', onUpdate() {
      note.style.maskImage = `linear-gradient(148deg, transparent ${dissolve.p - 9}%, black ${dissolve.p + 9}%)`;
    } }, 0);
    sequence.to(cover, { scale: 1.48, duration: 2.25, ease: 'power2.inOut' }, 0);
    sequence.to(land, { opacity: 1, duration: 1.5, ease: 'sine.inOut' }, .47);
    sequence.from(vista, { scale: 1.19, duration: 2.4, ease: 'power2.out' }, .1);
    sequence.from(bough, { yPercent: -26, scale: 1.19, duration: 1.9, ease: 'power2.out' }, .42);
    sequence.from(grass, { yPercent: 27, duration: 1.7, ease: 'sine.out' }, .57);
    await sequence;
  }

  function visit(beat) {
    scene = beat.scene;
    since = performance.now() / 1000;
    const dark = ['midnight', 'wish', 'forever', 'ending'].includes(scene) ? 1 : 0;
    const quiet = ['still', 'university', 'sorry', 'regret', 'promise', 'beside'].includes(scene);
    const intimate = scene === 'pause' || scene === 'choose';
    const glint = scene === 'eyes' || scene === 'always' ? 1.6 : (beat.flower !== undefined ? .87 : 0);
    const drift = ['laugh', 'stubborn', 'sweet'].includes(scene) ? 1 : 0;
    const duration = reduced.matches ? 0 : (scene === 'midnight' ? 2.6 : 1.8);
    const tween = { duration, ease: 'sine.inOut', overwrite: 'auto' };
    gsap.to(state, { ...tween, dark, glint, wind: drift });
    gsap.to(night, { ...tween, opacity: dark });
    gsap.to(air, { ...tween, opacity: quiet || intimate ? .2 : dark ? .36 : .74 });
    gsap.to([grass, bough], { ...tween, filter: dark ? 'brightness(.47) hue-rotate(-18deg)' : 'brightness(1) hue-rotate(0deg)' });
    const finale = scene === 'ending';
    const zoom = intimate ? 1.24 : quiet ? 1.09 : 1.04 + drift * .08;
    // Lift the moon clear of the greeting as the flowers gather.
    const scale = finale ? 1.28 : reduced.matches ? 1 : zoom;
    gsap.to(vista, { ...tween, scale, xPercent: !reduced.matches && drift ? (scene === 'laugh' ? 3 : -3) : 0,
      filter: intimate ? 'blur(3px)' : 'none' });
    gsap.to(bough, { ...tween, yPercent: finale ? -54 : -9 - 10 * drift, scale: zoom + .04 });
    gsap.to(grass, { ...tween, yPercent: drift * 5, scale: zoom + .03 });
    if (beat.flower !== undefined) bouquet.reveal(beat.flower);
  }

  function finish() {
    visit({ scene: 'ending' });
    bouquet.gather();
  }
  function reset() {
    scene = '';
    guideLight = null;
    cancelAnimationFrame(frame);
    particles.length = 0;
    ctx.clearRect(0, 0, width, height);
    bouquet.stop();
    bouquet = null;
    const layers = [vista, cover, bough, grass, night, air, land];
    gsap.killTweensOf([...layers, state]);
    gsap.set(layers, { clearProps: 'all' });
    Object.assign(state, { dark: 0, glint: 0, wind: 0 });
    document.querySelector('article').style.maskImage = '';
    land.hidden = true;
  }
  return { enter, visit, scatterInk, guide, finish, reset };
}
