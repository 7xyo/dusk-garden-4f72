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
  const spring = land.querySelector('#spring');
  const study = land.querySelector('#study');
  const home = land.querySelector('#home');
  const hush = land.querySelector('.hush');
  const flowers = land.querySelector('#bouquet');
  const state = { glint: 0, wind: 0, crossing: 1 };
  let world = '', bloom, bloomTime;
  const cursor = { x: 0, y: 0 };
  let lake, bouquet, frame, width, height;
  let scene = '', since = 0, last = 0, prevTime = 0, studyAlpha = 0, homeAlpha = 0, springAlpha = 0;
  const boughSpring = new Physics.Spring(0, 11, 2.5, 42);
  const boughRotSpring = new Physics.Spring(0, 9, 2.2, 10);
  const grassSpring = new Physics.Spring(0, 19, 3.3, 36);
  const livePetals = Array.from({ length: 22 }, (_, i) => ({
    x: (i * .618) % 1,
    y: (i * .371) % 1,
    vx: 0,
    vy: .035 + (i % 4) * .009,
    angle: i * 1.1,
    spin: (i % 2 ? 1 : -1) * (.8 + (i % 3) * .45),
    phase: i * 1.9,
    size: .46 + (i % 5) * .16,
  }));
  const flutterers = Array.from({ length: 2 }, (_, i) => ({
    x: .35 + i * .3, y: .62, vx: 0, vy: 0, phase: i * 3.1, seed: i * 1.7,
  }));
  const fireworkSparks = [];
  let fireworkCursor = 0;
  let lastFireworkLaunch = -10;
  const pointerPos = { x: .5, y: .5, active: false };
  const portraitMQ = matchMedia('(max-aspect-ratio: 7/10)');
  const squareMQ = matchMedia('(max-aspect-ratio: 5/4)');
  const STUDY_LAYOUT = {
    portrait: {
      window: [.095, 0, .82, .665],
      lamp: [.18, .625, .28],
      cups: [[.466, .737, .062], [.66, .77, .062]],
      vase: [.855, .6],
    },
    square: {
      window: [.1, 0, .84, .655],
      lamp: [.13, .58, .22],
      cups: [[.59, .68, .042], [.72, .735, .042]],
      vase: [.87, .52],
    },
    landscape: {
      window: [.085, 0, .87, .635],
      lamp: [.118, .535, .21],
      cups: [[.594, .653, .036], [.712, .715, .036]],
      vase: [.885, .45],
    },
  };
  const HOME_LAYOUT = {
    portrait: {
      chimney: [.415, .515],
      moon: [.138, .568, .18],
      windows: [
        [.264, .626, .085],
        [.668, .622, .095],
        [.246, .722, .14],
        [.428, .742, .1],
        [.678, .73, .19],
        [.874, .728, .06],
      ],
      gardenY: [.78, .96],
    },
    square: {
      chimney: [.492, .506],
      moon: [.214, .578, .16],
      windows: [
        [.398, .616, .052],
        [.658, .616, .06],
        [.388, .718, .092],
        [.5, .74, .072],
        [.664, .726, .125],
        [.778, .726, .042],
      ],
      gardenY: [.78, .96],
    },
    landscape: {
      chimney: [.53, .49],
      moon: [.274, .592, .14],
      windows: [
        [.47, .605, .045],
        [.625, .61, .048],
        [.464, .72, .072],
        [.53, .745, .06],
        [.63, .728, .098],
        [.708, .728, .034],
      ],
      gardenY: [.77, .96],
    },
  };
  function studyLayout() {
    return portraitMQ.matches ? STUDY_LAYOUT.portrait
      : squareMQ.matches ? STUDY_LAYOUT.square
        : STUDY_LAYOUT.landscape;
  }
  function homeLayout() {
    return portraitMQ.matches ? HOME_LAYOUT.portrait
      : squareMQ.matches ? HOME_LAYOUT.square
        : HOME_LAYOUT.landscape;
  }
  const glassDrops = Array.from({ length: 18 }, (_, i) => ({
    u: (i * .371 + .07) % 1,
    p: (i * .29) % 1,
    phase: i * 1.93,
    speed: .034 + (i % 5) * .011,
    size: 1.2 + (i % 3) * .65,
    sliding: i % 2 === 0,
    timer: (i % 4) * .28,
    vy: .03,
  }));
  const homeMotes = Array.from({ length: 22 }, (_, i) => ({
    x: (i * .618) % 1,
    y: (i * .417) % 1,
    phase: i * 1.83,
    size: 2.2 + (i % 4) * .9,
  }));
  const waterGlints = Array.from({ length: 18 }, (_, i) => ({
    x: .12 + ((i * .531) % .76),
    y: .72 + ((i * .293) % .24),
    phase: i * 2.31,
  }));
  const lampMotes = Array.from({ length: 14 }, (_, i) => ({
    ox: ((i * .618) % 1 - .5) * 1.35,
    phase: i * 2.17,
    speed: .065 + (i % 4) * .018,
    size: 1.2 + (i % 3) * .55,
  }));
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

  const steamSprite = document.createElement('canvas');
  steamSprite.width = steamSprite.height = 64;
  const steamCtx = steamSprite.getContext('2d');
  const steamGradient = steamCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  steamGradient.addColorStop(0, 'rgba(255, 246, 232, .34)');
  steamGradient.addColorStop(.45, 'rgba(244, 231, 218, .15)');
  steamGradient.addColorStop(1, 'rgba(244, 231, 218, 0)');
  steamCtx.fillStyle = steamGradient;
  steamCtx.fillRect(0, 0, 64, 64);

  const lampSprite = document.createElement('canvas');
  lampSprite.width = lampSprite.height = 96;
  const lampCtx = lampSprite.getContext('2d');
  const lampGradient = lampCtx.createRadialGradient(48, 48, 0, 48, 48, 48);
  lampGradient.addColorStop(0, 'rgba(255, 232, 166, .52)');
  lampGradient.addColorStop(.38, 'rgba(255, 192, 102, .22)');
  lampGradient.addColorStop(.72, 'rgba(255, 148, 66, .06)');
  lampGradient.addColorStop(1, 'rgba(255, 140, 56, 0)');
  lampCtx.fillStyle = lampGradient;
  lampCtx.fillRect(0, 0, 96, 96);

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
    const night = ['stars', 'study'].includes(thought.dataset.world);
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
      night: ['stars', 'study'].includes(thought.dataset.world),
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

  function spawnBurst(seed) {
    const x = width * ((seed % 2 ? .84 : .16) + Math.sin(seed * 7) * .06);
    const y = height * (.3 + .11 * Math.sin(seed * 13));
    const speedBase = Math.min(width * .17, height * .145) * 1.45;
    const count = 56;
    for (let j = 0; j < count; j++) {
      const a = (j / count) * Math.PI * 2 + Math.sin(j * 12.7 + seed) * .12;
      const spd = speedBase * (.48 + .58 * Math.abs(Math.cos(j * 23.1 + seed)));
      fireworkSparks.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 16,
        age: 0,
        life: 1.7 + (j % 5) * .28,
        color: j % 3 ? '#ffe3a6' : '#ffb4a3',
        size: j % 2 ? 1.6 : 1,
      });
    }
    glow(x, y, Math.min(width * .16, height * .14), .68);
  }

  function stepFireworks(age, dt) {
    if (age > .8 && age - lastFireworkLaunch >= 2.35) {
      lastFireworkLaunch = age;
      spawnBurst(fireworkCursor++);
    }
    for (let i = fireworkSparks.length - 1; i >= 0; i--) {
      const s = fireworkSparks[i];
      s.age += dt;
      if (s.age >= s.life) {
        fireworkSparks.splice(i, 1);
        continue;
      }
      const w = Physics.windAt(s.x / Math.max(1, width), s.y / Math.max(1, height));
      const px = s.x, py = s.y;
      s.vx = Physics.drag(s.vx + w.x * 18 * dt, 1.35, dt);
      s.vy = Physics.drag(s.vy + (88 + w.y * 8) * dt, 1.15, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const lifeRatio = 1 - s.age / s.life;
      ctx.globalAlpha = lifeRatio * (.72 + .26 * Math.sin(s.age * 28 + i));
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(px - s.vx * .038, py - s.vy * .038);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function stepLivePetals(t, dt, alpha) {
    if (alpha <= .02) return;
    ctx.save();
    for (const p of livePetals) {
      const w = Physics.windAt(p.x, p.y, t);
      const flutter = Math.sin(t * 2.4 + p.phase) * .045;
      p.vx = Physics.drag(p.vx + (w.x * .085 + flutter) * dt, 2.2, dt);
      p.vy = Physics.drag(p.vy + (.042 - Math.abs(Math.sin(p.angle)) * .018 + w.y * .014) * dt, 1.8, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += (p.spin + w.x * 1.45) * dt;
      if (p.y > 1.08) {
        p.y = -.06 - (p.phase * .03) % .08;
        p.x = (p.x + .23 + Math.random() * .5) % 1;
        p.vx = w.x * .03;
        p.vy = .032;
      }
      if (p.x > 1.08) p.x -= 1.16;
      else if (p.x < -.08) p.x += 1.16;
      ctx.globalAlpha = alpha * (.46 + .44 * Math.min(1, p.size));
      drawPetal(p.x * width, p.y * height, p.angle, p.size * Math.min(width, height) / 480);
    }
    ctx.restore();
  }

  function stepButterflies(t, dt) {
    const unit = Math.min(width / 550, 1.1);
    for (const b of flutterers) {
      const targetX = .5 + .3 * Math.sin(t * .62 + b.seed);
      const targetY = .6 + .09 * Math.cos(t * 1.4 + b.seed);
      const w = Physics.windAt(b.x, b.y, t);
      b.phase += dt * (9.5 + Math.hypot(b.vx, b.vy) * 14);
      const wingLift = Math.sin(b.phase) * .085;
      let ax = (targetX - b.x) * 3.1 + w.x * .09;
      let ay = (targetY - b.y) * 3.4 - wingLift + w.y * .05;
      if (pointerPos.active) {
        const dx = b.x - pointerPos.x, dy = b.y - pointerPos.y;
        const d = Math.hypot(dx, dy);
        if (d < .18 && d > .001) {
          const flee = (.18 - d) * 3.6;
          ax += (dx / d) * flee;
          ay += (dy / d) * flee;
        }
      }
      b.vx = Physics.drag(b.vx + ax * dt, 2.8, dt);
      b.vy = Physics.drag(b.vy + ay * dt, 2.8, dt);
      b.x = Physics.clamp(b.x + b.vx * dt, .06, .94);
      b.y = Physics.clamp(b.y + b.vy * dt, .22, .86);
      const bank = Math.atan2(b.vy, Math.max(.08, Math.abs(b.vx) + .12)) * (b.vx >= 0 ? 1 : -1) * .55;
      butterfly(b.x * width, b.y * height, bank, b.phase, unit);
    }
  }

  function rain(time, dt, alpha) {
    const [wx, wy, ww, wh] = studyLayout().window;
    const left = width * wx, top = height * wy, spanW = width * ww, spanH = height * wh;
    const windSlant = Physics.windAt(.5, .25, time).x * 3.2;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(left, top, spanW, spanH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(235, 228, 255, .28)';
    ctx.lineWidth = .85;
    ctx.beginPath();
    for (let i = 0; i < 104; i++) {
      const y = top + ((time * (.34 + .04 * (i % 7)) + i * .617) % 1) * (spanH + 18);
      const x = left + ((i * .319) % 1) * spanW - y * (.09 + windSlant * .012);
      ctx.moveTo(x, y);
      ctx.lineTo(x - (1.5 + windSlant * .5), y + 10 + i % 9);
    }
    ctx.stroke();
    // Stick-slip water droplets pausing from surface tension then sliding down glass.
    for (const d of glassDrops) {
      const p = Physics.stepStickSlip(d, dt);
      const wobble = Math.sin(p * 19 + d.phase) * 2.2 + windSlant * .3;
      const x = left + d.u * spanW + wobble;
      const y = top + (p * p * .45 + p * .55) * spanH;
      const fade = Math.sin(p * Math.PI);
      ctx.strokeStyle = `rgba(220, 228, 255, ${.16 * fade})`;
      ctx.lineWidth = .8;
      ctx.beginPath();
      ctx.moveTo(x, y - 16 - d.size * 6);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 248, 232, ${.52 * fade})`;
      ctx.beginPath();
      ctx.arc(x, y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function studyLife(time, alpha) {
    const layout = studyLayout();
    const minDim = Math.min(width, height);
    const draft = Physics.windAt(.6, .6, time).x;
    // 1. Warm breathing desk lamp glow + gentle rising dust motes.
    const [lx, ly, lr] = layout.lamp;
    const lampX = width * lx, lampY = height * ly;
    const lampR = minDim * lr * 1.45;
    const flicker = .72 + .18 * Math.sin(time * 1.7) + .08 * Math.sin(time * 4.3 + 1.1) + .04 * Math.sin(time * 8.9);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha * .5 * flicker;
    ctx.drawImage(lampSprite, lampX - lampR, lampY - lampR, lampR * 2, lampR * 2);
    ctx.globalAlpha = alpha * .24 * flicker;
    ctx.drawImage(lampSprite, lampX - lampR * .72, lampY + lampR * .18, lampR * 1.44, lampR * .52);
    ctx.restore();

    for (const m of lampMotes) {
      const p = (time * m.speed + m.phase) % 1;
      const mx = lampX + m.ox * lampR * .65 + Math.sin(time * .9 + m.phase) * 9 + draft * p * 8;
      const my = lampY + lampR * .42 - p * lampR * 1.05;
      const ma = Math.sin(p * Math.PI) * alpha * .62;
      if (ma > .03) glow(mx, my, m.size * 5.2, ma);
    }

    // 2. Soft curling steam rising from both hot coffee cups with indoor draft advection.
    const steamHeight = Math.max(76, height * .165);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    layout.cups.forEach(([cx, cy, spread], cupIdx) => {
      const rimX = width * cx;
      const rimY = height * cy - 4;
      const cupSpan = width * spread;
      const puffs = 9;
      for (let i = 0; i < puffs; i++) {
        const p = (time * (.165 + (i % 3) * .018) + i / puffs + cupIdx * .37) % 1;
        const sway = Math.sin(p * 5.2 + time * .7 + i * 1.7 + cupIdx * 2.4) * (cupSpan * (.28 + p * .62));
        const x = rimX + (i % 2 ? 1 : -1) * cupSpan * .12 + sway + p * (cupSpan * .16 + draft * 14);
        const y = rimY - p * steamHeight;
        const rx = cupSpan * (.38 + p * .92);
        const ry = rx * (1.28 - p * .24);
        const a = Math.sin(Math.pow(p, .68) * Math.PI) * (.56 - p * .24) * alpha;
        if (a <= .01) continue;
        ctx.globalAlpha = a;
        ctx.drawImage(steamSprite, x - rx, y - ry, rx * 2, ry * 2);
      }
    });
    ctx.restore();

    // 3. Delicate warm sparkle motes near the lily vase.
    const [vx, vy] = layout.vase;
    for (let i = 0; i < 4; i++) {
      const shimmer = (.5 + .5 * Math.sin(time * 1.3 + i * 2.1)) * alpha;
      if (shimmer < .12) continue;
      const sx = width * vx + Math.sin(time * .45 + i * 1.9) * minDim * .08;
      const sy = height * vy + Math.cos(time * .38 + i * 2.6) * minDim * .07;
      glow(sx, sy, 5 + (i % 2) * 3.5, shimmer * .55);
    }
  }

  function homeLife(time, alpha) {
    const layout = homeLayout();
    const minDim = Math.min(width, height);
    const wind = Physics.windAt(layout.chimney[0], layout.chimney[1], time).x;

    // 1. Soft breathing low moon/sunset halo.
    const [mx, my, mr] = layout.moon;
    const moonR = minDim * mr * (.94 + .06 * Math.sin(time * .72));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = alpha * .26 * (.85 + .15 * Math.sin(time * .58));
    ctx.drawImage(lampSprite, width * mx - moonR, height * my - moonR, moonR * 2, moonR * 2);

    // 2. Warm flickering cottage windows & doorway glow.
    layout.windows.forEach(([wx, wy, wr], i) => {
      const flicker = .62 + .22 * Math.sin(time * (1.25 + i * .31) + i * 1.9) + .12 * Math.sin(time * 3.7 + i * 2.7);
      const radius = width * wr * 1.45;
      ctx.globalAlpha = alpha * .34 * flicker;
      ctx.drawImage(lampSprite, width * wx - radius, height * wy - radius * .82, radius * 2, radius * 1.64);
    });

    // 3. Curling chimney smoke carried by the shared wind field.
    ctx.restore();
    ctx.save();
    const [cx, cy] = layout.chimney;
    const smokeH = Math.max(92, height * .22);
    const puffs = 11;
    for (let i = 0; i < puffs; i++) {
      const p = (time * (.1 + (i % 3) * .014) + i / puffs) % 1;
      const driftX = p * (wind * 58 + 26) + Math.sin(p * 4.5 + time * .5 + i) * (10 + p * 18);
      const sx = width * cx + driftX;
      const sy = height * cy - p * smokeH;
      const rx = minDim * (.017 + p * .06);
      const ry = rx * .86;
      const a = Math.sin(Math.pow(p, .58) * Math.PI) * (.56 - p * .24) * alpha;
      if (a <= .01) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(steamSprite, sx - rx, sy - ry, rx * 2, ry * 2);
    }
    ctx.restore();

    // 4. Golden fireflies drifting above the flowerbeds and stone path.
    const [y0, y1] = layout.gardenY;
    for (const m of homeMotes) {
      const pulse = (.3 + .7 * Math.sin(time * 1.35 + m.phase)) * alpha;
      if (pulse < .08) continue;
      const fx = width * ((m.x + Math.sin(time * .36 + m.phase) * .045 + wind * .012 + 1) % 1);
      const fy = height * (y0 + (y1 - y0) * m.y) + Math.cos(time * .68 + m.phase) * 14;
      glow(fx, fy, m.size * 3.8, pulse * .72);
    }
  }

  function springLife(time, alpha) {
    for (const g of waterGlints) {
      const sparkle = Math.pow(Math.max(0, Math.sin(time * 2.1 + g.phase)), 4) * alpha;
      if (sparkle < .08) continue;
      glow(g.x * width + Math.sin(time * .6 + g.phase) * 8, g.y * height, 5 + sparkle * 7, sparkle * .7);
    }
  }

  const folds = [
    ['#ae745c', new Path2D('M-28 -6L42 0L-15 24Z')],
    ['#ffdfb8', new Path2D('M-15 24L42 0L-11 6Z')],
    ['#fffbec', new Path2D('M-42 -24L42 0L-22 -2ZM-33 11L42 0L-11 5Z')],
  ];
  const crease = new Path2D('M-42 -24L42 0L-33 11');
  function plane(x, y, pitch, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pitch);
    ctx.scale(size, size);
    for (const [color, face] of folds) {
      ctx.fillStyle = color;
      ctx.fill(face);
    }
    ctx.strokeStyle = '#ceaa90';
    ctx.lineWidth = .5;
    ctx.stroke(crease);
    ctx.restore();
  }

  function passage(p) {
    const strength = Math.sin(Math.PI * p);
    const unit = Math.min(width, height);
    if (world === 'spring') {
      const x = width * (.43 + .3 * Math.sin(p * 6) + .44 * p);
      const y = height * (.66 - p * .61 + .09 * Math.sin(p * 7));
      glow(x, y, unit * (.07 + .22 * strength), strength);
      butterfly(x, y, .7 * Math.cos(6 * p), p * 34, strength * unit / 135);
    } else if (world === 'lake') {
      for (let i = 0; i < 85; i++) {
        const phase = (i * .618) % 1;
        const x = width * (phase * 1.2 - .1 + (p - .5) * 1.38);
        const y = height * ((i * .271) % 1 + .18 * Math.sin(p * 5 + i));
        ctx.globalAlpha = strength;
        drawPetal(x, y, i + p * 9, (.32 + phase * 1.6) * strength * unit / 380);
      }
      ctx.globalAlpha = 1;
    } else if (world === 'study') {
      const x = width * .47, y = height * .77;
      if (p < .25) drawPetal(x, y - (.25 - p) * height, 13 * p, 1.22);
      for (let i = 0; i < 4; i++) {
        const radius = Math.max(0, p - .22 - .034 * i) ** 1.6 * Math.hypot(width, height) * 2.5;
        if (!radius) continue;
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * (.22 + .74 * p), 0, 0, 2 * Math.PI);
        ctx.strokeStyle = `rgba(255,238,205,${.58 * strength})`;
        ctx.lineWidth = 2.5 - .46 * i;
        ctx.stroke();
      }
    } else if (world === 'home') {
      const x = width * (.41 + .62 * p + .18 * Math.sin(p * 5.8));
      const y = height * (.86 - .92 * p - .08 * Math.sin(p * 7));
      const dx = width * (.62 + .18 * 5.8 * Math.cos(p * 5.8));
      const dy = height * (-.92 - .08 * 7 * Math.cos(p * 7));
      const pitch = Math.atan2(dy, dx);
      glow(x, y, unit * .23, strength * .82);
      plane(x, y, pitch, strength * unit / 310);
    } else if (world === 'stars') {
      const x = width * (.06 + .87 * p);
      const y = height * (.55 - .54 * p + .13 * p * p);
      for (let i = 1; i < 48; i++) {
        glow(x - i * width * .007, y + i * height * .0037, 8 - i * .13, strength * (1 - i / 48));
      }
      glow(x, y, unit * .12, strength);
    }
  }

  function paint(now) {
    if (world === 'real' && state.crossing === 1) {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    if (!reduced.matches) frame = requestAnimationFrame(paint);
    if (now - last < 32) return;
    const dt = prevTime ? Physics.tick((now - prevTime) * .001) : Physics.tick(.032);
    prevTime = now;
    last = now;
    const t = now / 1000, age = t - since;
    ctx.clearRect(0, 0, width, height);
    if (reduced.matches) return;
    if (world === 'lake' || world === 'stars') {
      lake.draw(t, world === 'stars' ? 1 : 0, state.glint);
      const topWind = Physics.windAt(.5, .15, t);
      const lowWind = Physics.windAt(.5, .85, t);
      const bx = boughSpring.step(cursor.x * 12 + topWind.x * 13, 0, dt);
      const br = boughRotSpring.step(topWind.x * 1.15 + state.wind * .45, 0, dt);
      const gx = grassSpring.step(cursor.x * 9 + lowWind.x * 10, 0, dt);
      bough.style.translate = `${bx}px ${cursor.y * 5}px`;
      bough.style.rotate = `${br}deg`;
      grass.style.translate = `${gx}px 0`;
    }
    const studyTarget = world === 'study' ? Physics.smoothstep(.32, 1, state.crossing) : 0;
    studyAlpha += (studyTarget - studyAlpha) * (world === 'study' ? .12 : .06);
    if (studyAlpha > .015) {
      rain(t, dt, studyAlpha);
      studyLife(t, studyAlpha);
    }
    const homeTarget = world === 'home' ? Physics.smoothstep(.24, .95, state.crossing) : 0;
    homeAlpha += (homeTarget - homeAlpha) * (world === 'home' ? .11 : .06);
    if (homeAlpha > .015) homeLife(t, homeAlpha);
    const springTarget = world === 'spring' ? Physics.smoothstep(.4, 1, state.crossing) : 0;
    springAlpha += (springTarget - springAlpha) * .09;
    if (springAlpha > .015) springLife(t, springAlpha);

    const petalTarget = world === 'study' || world === 'real' ? 0 : world === 'stars' ? .35 : .88;
    stepLivePetals(t, dt, petalTarget);

    if (state.crossing < 1) passage(state.crossing);
    if (particles.length) drift(t);
    if (guideLight) sweep(t);
    for (const dot of sparks) {
      const light = (.5 + .49 * Math.sin(t * 1.35 + dot.phase)) * state.glint;
      if (light < .02) continue;
      const w = Physics.windAt(dot.x, .72 + dot.y * .24, t);
      const x = dot.x * width + 18 * Math.sin(t * .65 + dot.phase) + w.x * 12;
      const y = height * (.72 + dot.y * .24) + 19 * Math.sin(t + dot.phase);
      glow(x, y, 4 + 10 * dot.y, Math.min(1, light));
    }
    if (scene === 'laugh' || scene === 'sweet' || (world === 'spring' && state.crossing === 1)) {
      stepButterflies(t, dt);
    }
    if (bloom && world === 'stars') stepFireworks(t - bloomTime, dt);
    if (scene === 'stubborn' || (scene === 'sweet' && age < 1.35)) {
      const escape = scene === 'sweet' ? age : 0;
      const w = Physics.windAt(.51, .53, t);
      drawPetal(width * (.51 + escape * .5) + 23 * Math.sin(t * 2) + w.x * 18,
        height * (.53 - escape * .36), .6 * Math.cos(t * 2.3) + escape * 6 + w.x * .6, 1.64);
    }
  }

  function pointer(event) {
    if (reduced.matches || world === 'real') return;
    const x = event.clientX, y = event.clientY;
    const isTap = event.type === 'pointerdown';
    pointerPos.x = x / Math.max(1, innerWidth);
    pointerPos.y = y / Math.max(1, innerHeight);
    pointerPos.active = true;
    Physics.pointerGust(x, y, innerWidth, innerHeight, isTap);
    if (bouquet && (world === 'lake' || world === 'stars')) {
      bouquet.nudge(pointerPos.x, pointerPos.y, isTap ? 1.15 : .28);
    }
    if (bloom && world === 'stars') bouquet.look(1 - 2 * x / innerWidth);
    gsap.to(cursor, { x: 1 - x * 2 / innerWidth, y: 1 - y * 2 / innerHeight, duration: .9, overwrite: true });
    if (event.type === 'pointermove') return;
    const push = (x / Math.max(1, innerWidth) - .5) * 2;
    boughSpring.impulse(push * 12);
    grassSpring.impulse(-push * 16);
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
    bouquet = growBouquet(flowers, reduced);
    water.hidden = reduced.matches;
    if (!reduced.matches) lake ??= createLake(water, document.querySelector('#dusk'), night);
    resize();
    if (reduced.matches) return;
    scatterPaper(note.getBoundingClientRect());
    frame = requestAnimationFrame(paint);
    const dissolve = { p: -10 };
    const sequence = gsap.timeline();
    sequence.to(dissolve, { p: 115, duration: 1.33, ease: 'none', onUpdate() {
      note.style.maskImage = `linear-gradient(148deg, transparent ${dissolve.p - 9}%, black ${dissolve.p + 9}%)`;
    } }, 0);
    sequence.to(cover, { scale: 1.12, duration: 1.62, ease: 'power2.inOut' }, 0);
    await sequence;
  }

  function travel(destination) {
    // Start every journey from the settled state of the current world,
    // then hand the screen over gradually: the outgoing layer drifts
    // and keeps a short ghost while the incoming one slides beneath.
    const previous = world;
    world = destination;
    if (world === 'garden') return 0;
    const seconds = world === 'real' ? 4.6 : 3.9;
    const entry = { duration: seconds * .9, ease: 'sine.inOut' };
    const ghost = { duration: seconds * 1.12, ease: 'sine.inOut' };
    const path = gsap.timeline();
    state.crossing = 0;
    path.to(state, { crossing: 1, duration: seconds, ease: 'none' }, 0);

    if (world === 'spring') {
      // The cover scene stays warm; the new bridge slides in beneath.
      gsap.set(cover, { opacity: 1, scale: 1.12, xPercent: 0, yPercent: 0 });
      gsap.set(spring, { opacity: 0, scale: 1.16, xPercent: -5, yPercent: 1 });
      gsap.set(land, { opacity: 0 });
      path.to(land, { opacity: 1, duration: 1.5, ease: 'sine.inOut' }, .2)
        .to(spring, { opacity: 1, scale: 1, xPercent: 0, yPercent: 0, ...entry }, 0)
        .to(cover, { opacity: 0, scale: 1.5, ...ghost }, .5);
    } else if (world === 'lake') {
      // The vista is already settled at scale 1 in the stack behind.
      gsap.set(spring, { opacity: 1, scale: 1, xPercent: 0, yPercent: 0 });
      gsap.set(vista, { scale: 1.3, xPercent: -7, yPercent: 0 });
      gsap.set(bough, { yPercent: -52 });
      path.to(spring, { scale: 1.13, xPercent: 6, opacity: 0, ...ghost }, .35)
        .to(vista, { scale: 1, xPercent: 0, ...entry }, 0)
        .to(bough, { yPercent: -9, ...ghost }, 0);
    } else if (world === 'study') {
      // The lamp circle opens early, while the lake is still visible.
      gsap.set(study, { opacity: 0, scale: 1.14, clipPath: 'circle(16% at 47% 77%)' });
      gsap.set(vista, { scale: 1, xPercent: 0, yPercent: 0 });
      path.to(vista, { scale: 1.26, yPercent: -9, opacity: 0, ...ghost }, .2)
        .to(flowers, { opacity: 0, duration: .95 }, .4)
        .to(study, { scale: 1, opacity: 1, clipPath: 'circle(125% at 47% 77%)', duration: seconds * .92, ease: 'sine.inOut' }, .14);
    } else if (world === 'home') {
      gsap.set(home, { opacity: 0, scale: 1.15, xPercent: -5, yPercent: 2 });
      gsap.set([bough, grass], { opacity: 0 });
      path.to(study, { scale: 1.2, xPercent: 5, opacity: 0, ...ghost }, .15)
        .to(home, { opacity: 1, scale: 1, xPercent: 0, yPercent: 0, ...entry }, .3);
    } else if (world === 'stars') {
      gsap.set(vista, { opacity: 1, scale: 1.3, xPercent: -7, yPercent: 0 });
      gsap.set(night, { opacity: 0 });
      gsap.set([bough, grass], { opacity: 1, filter: 'brightness(.52) hue-rotate(-18deg)' });
      path.to(home, { scale: 1.18, xPercent: 6, opacity: 0, ...ghost }, .15)
        .to(vista, { scale: 1, xPercent: 0, ...entry }, 0)
        .to(night, { opacity: 1, duration: seconds * .9, ease: 'sine.inOut' }, 0)
        .to(flowers, { opacity: 1, duration: 1.3 }, seconds * .4);
    } else {
      gsap.set(hush, { opacity: 0 });
      path.to([flowers, air], { opacity: 0, duration: 1.6 }, 0)
        .to(hush, { opacity: 1, duration: 2.3, ease: 'sine.inOut' }, .3);
    }
    if (reduced.matches) path.progress(1);
    return seconds - .52;
  }

  function visit(beat) {
    scene = beat.scene;
    since = performance.now() / 1000;
    let delay = beat.world ? travel(beat.world) : 0;
    const duration = reduced.matches ? 0 : 1.8;
    const tween = { duration, ease: 'sine.inOut', overwrite: 'auto' };
    const drift = ['laugh', 'stubborn', 'sweet'].includes(scene);
    const glint = world === 'stars' || scene === 'eyes' ? .84 : world === 'home' || beat.flower !== undefined ? .47 : 0;
    gsap.to(state, { ...tween, glint, wind: drift ? 1 : 0 });
    Physics.setBreeze(drift ? 1.75 : world === 'study' ? .45 : world === 'stars' ? .72 : 1);
    if (bouquet) {
      bouquet.setMood(world === 'stars' ? 1 : 0);
      bouquet.setVisible(world === 'lake' || world === 'stars');
    }
    if (beat.world && world !== 'real') {
      gsap.to(air, { ...tween, opacity: world === 'study' ? 0 : world === 'stars' ? .22 : .42 });
    }
    if (beat.flower !== undefined) {
      bouquet.reveal(beat.flower);
      if (world === 'lake') gsap.to(vista, { ...tween, scale: drift ? 1.13 : 1.07,
        xPercent: !reduced.matches && drift ? (scene === 'laugh' ? 3 : -3) : 0 });
    }
    if (scene === 'house') gsap.to(home, { ...tween, scale: 1.07, yPercent: -2 });
    if (scene === 'bouquet') {
      bloomTime = since;
      bloom = bouquet.gather();
      // Hold the vista still while the bouquet gathers; it already rests
      // at scale 1, so a separate zoom here would fight the arrival.
      delay = 2.4;
    }
    return delay;
  }

  function reset() {
    scene = world = '';
    bloom = null;
    guideLight = null;
    studyAlpha = homeAlpha = springAlpha = 0;
    prevTime = 0;
    fireworkSparks.length = 0;
    fireworkCursor = 0;
    lastFireworkLaunch = -10;
    pointerPos.active = false;
    boughSpring.reset(0);
    boughRotSpring.reset(0);
    grassSpring.reset(0);
    Physics.reset();
    Physics.setBreeze(1);
    cancelAnimationFrame(frame);
    particles.length = 0;
    ctx.clearRect(0, 0, width, height);
    bouquet.stop();
    bouquet = null;
    const layers = [vista, cover, bough, grass, night, air, land, spring, study, home, hush, flowers];
    gsap.killTweensOf([...layers, state]);
    gsap.set(layers, { clearProps: 'all' });
    gsap.set([spring, study, home], { opacity: 0 });
    gsap.set(night, { opacity: 0 });
    gsap.set(hush, { opacity: 0 });
    gsap.set(bough, { clearProps: 'filter' });
    gsap.set(grass, { clearProps: 'filter' });
    gsap.set(cover, { opacity: 1 });
    Object.assign(state, { glint: 0, wind: 0, crossing: 1 });
    document.querySelector('article').style.maskImage = '';
    land.hidden = true;
  }
  return { enter, visit, scatterInk, guide, reset, get bloom() { return bloom; } };
}
