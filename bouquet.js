function growBouquet(canvas, reduced) {
  const ctx = canvas.getContext('2d');
  let scale, width, height;

  const ivory = Lily.skin(.08);
  const blush = Lily.skin(.5);
  const rose = Lily.skin(.94);
  const flowers = [];
  const lilies = new Lily();
  const view = { yaw: 0 };
  function plant(x, y, z, size, pigment, lean, tilt, turn, bed, bloom, duration) {
    flowers.push({ x, y, z, size, pigment, lean, tilt, turn, bed, bloom, duration, start: Infinity });
  }

  // Position each throat in the arrangement. The front stargazer unfurls
  // last; the smaller buds and the two side sprays sit behind its petals.
  plant(196, 159, -157, 180, ivory, -.39, 1.2, .2, null);
  plant(409, 157, -134, 163, blush, .35, 1.28, .2, null);
  plant(287, 175, -87, 285, blush, -.2, .68, .32, [.374, .44], 1.8, 4.9);
  plant(164, 248, -32, 252, rose, -.68, .87, .52, [.155, .63], 1.6, 4.65);
  plant(420, 223, -52, 262, ivory, .65, .84, .29, [.845, .62], 1.7, 4.3);
  plant(172, 348, 4, 214, ivory, -.57, .56, .23, [.235, .54], 1.6, 4.4);
  plant(430, 333, 16, 227, blush, .6, .72, .8, [.69, .46], 1.7, 4.5);
  plant(302, 311, 96, 335, rose, -.19, .47, .58, null, 2.85, 8.7);

  const clamp = t => Math.max(0, Math.min(1, t));
  function ease(t) {
    const p = clamp(t);
    return p * p * (3 - 2 * p);
  }
  function gradient(x, y, endX, endY, ...colors) {
    const paint = ctx.createLinearGradient(x, y, endX, endY);
    colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
    return paint;
  }
  function stroke(color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function ellipse(x, y, width, height, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, 0, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function blade(x, y, direction, length, p) {
    if (!p) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(direction * (.16 + p * .72));
    ctx.scale(Math.sign(direction) * length * p / 150, length * p / 150);
    const tip = 54 * p + Math.sin(length) * 16;
    const curl = -184 + p * (51 + Math.cos(length) * 27);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-32, -69, -19, curl, tip, -151);
    ctx.bezierCurveTo(9, curl + 24, 28, -81, 0, 0);
    ctx.fillStyle = gradient(0, 0, 18, -150, '#213627', '#344322', '#576736', '#889a50', '#496536', '#c8b960');
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-32, -69, -19, curl, tip, -151);
    ctx.bezierCurveTo(0, curl + 8, -3, -68, 0, 0);
    ctx.fillStyle = '#ffe68e38';
    ctx.fill();
    for (let j = -2; j <= 2; j++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(8 * j - 3, -68, 6 * j, curl + 8, tip, -151);
      stroke(j ? '#ffeaa43a' : '#fff2a28c', j ? .7 : 1.2);
    }
    ctx.restore();
  }

  // All stems pass through the ribbon. Subdivide the quadratic at the
  // growing tip so the bud and every leaf stay on the same curve.
  function stalk(f, age) {
    const p = ease((age - .75) / 3.15);
    const d = f.x - 300;
    const base = 300 + d * .075;
    const root = 300 - d * .31;
    // The stem bends under the weight of the opening flower. The tip
    // and the leaves follow the same curve as the breeze dies down.
    const open = ease(f.open);
    const wind = Math.sin(age * 1.31 + f.turn * 7) * (1 - ease((age - 4) / 3)) * 5;
    const bend = f.z * Math.sin(f.yaw) + Math.sign(d) * 33 * f.arc;
    const tip = f.x + wind + bend - d * .065 * (1 - open);
    const height = f.y - (f.bloom ? 12 * (1 - open) : 0) - 51 * f.arc;
    const cx = 300 + d * .34 + wind + bend * .36;
    const cy = height + 56;
    const u = 1 - p;
    f.tipX = base * u * u + 2 * cx * u * p + tip * p * p;
    f.tipY = 476 * u * u + 2 * cy * u * p + height * p * p;
    ctx.beginPath();
    ctx.moveTo(root, 610);
    const reach = ease(age / .75);
    ctx.lineTo(root + (base - root) * reach, 610 - 134 * reach);
    if (p) {
      ctx.quadraticCurveTo(base * u + cx * p, 476 * u + cy * p, f.tipX, f.tipY);
    }
    stroke('#374322', 8);
    stroke(gradient(0, f.y, 0, 610, '#a9ae53', '#606d32', '#2a3925'), 5.7);
    ctx.save();
    ctx.translate(-1.4, 0);
    stroke('#fee39570', 1.15);
    ctx.restore();
    for (const t of [.21, .53]) {
      const v = 1 - t;
      const x = base * v * v + 2 * v * t * cx + t * t * tip;
      const y = 476 * v * v + 2 * v * t * cy + t * t * height;
      const side = t < .3 ? Math.sign(f.lean) : -Math.sign(f.lean);
      blade(x, y, side * (1.02 + .44 * Math.sin(f.turn * 7)) + f.lean * .58,
        115 + 59 * Math.cos(f.x), ease((p - t) / .47));
    }
  }

  function lilyHead(f, age) {
    if (age <= .75) return;
    const nod = ease(f.open);
    const bank = 1 - f.move;
    const side = Math.sign(f.lean);
    const tilt = 1.26 + (f.tilt - 1.26) * nod + .29 * bank * nod - .17 * f.arc;
    const lean = f.lean * (.64 + .36 * nod) + .16 * Math.sin(f.open * Math.PI + f.turn);
    const turn = f.turn + (1 - nod) * .33 + side * (.52 * bank + .18 * f.arc);
    const yaw = f.yaw - side * (.43 * bank + .22 * f.arc) * nod;
    const radius = f.size * .46 * (.78 * ease((age - .75) / 3.27) + .22 * nod);
    lilies.render(f, radius, tilt, lean, turn, yaw);
    if (f.open > .25) {
      const spread = ease((f.open - .25) / .75) * radius;
      const x = f.tipX + 5, y = f.tipY + 11;
      const shade = ctx.createRadialGradient(x, y, 0, x, y, spread);
      shade.addColorStop(0, '#32182599');
      shade.addColorStop(.64, '#54202442');
      shade.addColorStop(1, '#54202400');
      ellipse(x, y, spread, spread, shade);
    }
  }

  function cherry(x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size * .87);
    const pink = gradient(0, 0, 0, -1, '#be4263', '#ffb2bc', '#fff5ec');
    for (let i = 0; i < 5; i++) {
      ctx.rotate(Math.PI * .4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-.25, -.15, -.73, -1, -.09, -1);
      ctx.lineTo(0, -.87);
      ctx.lineTo(.09, -1);
      ctx.bezierCurveTo(.72, -1, .33, -.16, 0, 0);
      ctx.fillStyle = pink;
      ctx.fill();
      ellipse(.06, -.22, .052, .054, '#ffdf79');
      ellipse(-.09, -.33, .04, .04, '#fff3c3');
    }
    ctx.restore();
  }

  function sprig(direction, upper, age) {
    if (age <= 0) return;
    const growth = ease(age / 4);
    const dx = upper ? 159 : 223;
    const dy = upper ? 342 : 164;
    const bend = upper ? 34 : 119;
    ctx.save();
    ctx.translate(300, 476);
    ctx.scale(direction, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(bend * growth, -dy * growth * .47,
      2 * bend * growth * (1 - growth) + dx * growth ** 2, -dy * growth * (.94 + .06 * growth));
    stroke('#684237', 3.6);
    for (let i = 0; i < 10; i++) {
      const t = .52 + i * .052;
      if (growth < t) break;
      const x = 2 * bend * t * (1 - t) + dx * t * t;
      const y = -dy * t * (.94 + .06 * t);
      const phase = age - 2.1 - i * .25;
      const reach = ease(phase / 1.2);
      const X = x + Math.sin(i * 4.4) * 24 * reach;
      const Y = y - (32 + 17 * Math.sin(i * 3)) * reach;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x, Y, X, Y);
      stroke('#865342', 1.6);
      for (let j = 0; j < 3; j++) {
        const bloom = ease((phase - .63 - j * .17) / 2);
        if (bloom) cherry(X + 12 * Math.sin(j * 2 + i), Y + 10 * Math.cos(j * 2 + i),
          (9 + 4 * Math.cos(i * 7 + j)) * bloom, i + bloom * .62);
      }
    }
    ctx.restore();
  }

  function tie(p) {
    if (!p) return;
    ctx.save();
    ctx.translate(300, 476);
    ctx.rotate(-.08);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * p, p);
      ctx.rotate((1 - p) * .54 + side * .08);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(21, 31, 59, 67, 111, 57);
      ctx.lineTo(80, 76);
      ctx.lineTo(92, 89);
      ctx.bezierCurveTo(33, 74, 48, 53, 0, 10);
      ctx.fillStyle = gradient(0, 0, 93, 87, '#4f1120', '#b9324f', '#fc8a78', '#871327', '#de5468', '#6b132d');
      ctx.fill();
      ctx.fillStyle = gradient(0, -40, 0, 26, '#63142b', '#ba3654', '#f58480', '#b4374c', '#6c102c', '#dd6260');
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(128, -139, 169, 58, 0, 0);
      ctx.moveTo(15, -4);
      ctx.bezierCurveTo(52, 9, 98, -8, 95, -25);
      ctx.quadraticCurveTo(65, -33, 15, -4);
      ctx.fill('evenodd');
      stroke('#ffbb8988', 1.2);
      ctx.restore();
    }
    ctx.scale(Math.sqrt(p), Math.sqrt(p));
    ctx.fillStyle = gradient(-13, -10, 16, 0, '#72142c', '#d15e60', '#951d35', '#551124');
    ctx.beginPath();
    ctx.roundRect(-17, -15, 34, 32, 8);
    ctx.fill();
    ctx.restore();
  }

  let gathering = Infinity;
  let onBloom;
  let request, previous = -Infinity;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2, 1800 / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);
    ctx.lineCap = 'round';
    ctx.imageSmoothingQuality = 'medium';
    scale = Math.min(height * .00112, width * .00173);
    const span = width / scale;
    lilies.resize(span, Math.min(1.85, Math.max(1.12, scale * ratio * 1.28), 1580 / span));
    paint(performance.now(), true);
  }

  function paint(now, force = false) {
    request = null;
    if (!force && now - previous < 32) {
      request = requestAnimationFrame(paint);
      return;
    }
    previous = now;
    const seconds = now / 1000;
    const end = reduced.matches && gathering !== Infinity ? 20 : seconds - gathering;
    let changing = end >= 0 && end < 14.5;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2 - 300 * scale, height - 590 * scale);
    ctx.scale(scale, scale);
    if (end >= 0) {
      sprig(-1, true, end);
      sprig(1, true, end - .65);
      sprig(-1, false, end - 1.5);
      sprig(1, false, end - 2.2);
    }

    const orbit = end > 0 && end < 14.5 ? .19 * Math.sin(end * .59) * Math.sin(Math.PI * end / 14.5) : 0;
    lilies.begin();
    // Render nearer heads first so hidden petals can skip pigment and shading.
    for (let i = flowers.length - 1; i >= 0; i--) {
      const f = flowers[i];
      if (!Number.isFinite(f.start)) continue;
      const age = reduced.matches ? 30 : seconds - f.start;
      if (age < 7) changing = true;
      if (age <= 0) continue;

      // Advance through depth on a curved stem, not along a straight line
      // in screen space. Save the last curl of the petals for the approach.
      f.move = f.bed ? ease((end - f.turn * 1.9) / (5.2 + f.turn)) : 1;
      f.arc = Math.sin(Math.PI * f.move);
      f.yaw = (view.yaw + orbit) * f.move;
      f.open = f.bloom ? clamp((age - f.bloom) / f.duration) * (.76 + .24 * f.move) : 0;
      f.zoom = f.bed ? 1 / (f.move + (1 - f.move) / f.bed[1]) : 1;
      const bankX = f.bed ? 300 + (f.bed[0] - .5) * width / scale : f.x;
      f.dx = (1 - f.move) * (bankX - f.x) + f.x * (1 - f.zoom);
      f.dy = 590 * (1 - f.zoom);

      ctx.save();
      ctx.translate(f.dx, f.dy);
      ctx.scale(f.zoom, f.zoom);
      stalk(f, age);
      lilyHead(f, age);
      ctx.restore();
    }
    lilies.composite(ctx);
    tie(ease((end - 9.5) / 4.1));
    ctx.restore();
    if (changing && !reduced.matches) request = requestAnimationFrame(paint);
    else if (onBloom) {
      onBloom();
      onBloom = null;
    }
  }

  function redraw() {
    cancelAnimationFrame(request);
    paint(performance.now(), true);
  }
  return {
    resize() {
      cancelAnimationFrame(request);
      resize();
    },
    reveal(index) {
      flowers[index].start = performance.now() / 1000;
      redraw();
    },
    gather() {
      gathering = performance.now() / 1000;
      flowers[0].start = gathering + .6;
      flowers[1].start = gathering + 1.25;
      flowers[7].start = gathering + 2.7;
      return new Promise(resolve => {
        onBloom = resolve;
        redraw();
      });
    },
    look(x) {
      if (reduced.matches || gathering === Infinity) return;
      gsap.to(view, { yaw: x * .19, duration: 1.25, ease: 'sine.out', overwrite: true,
        onUpdate() {
          if (request === null) request = requestAnimationFrame(paint);
        },
      });
    },
    stop() {
      gsap.killTweensOf(view);
      cancelAnimationFrame(request);
      ctx.clearRect(0, 0, width, height);
    },
  };
}
