// Shared wind field, damped spring-damper solver, drag/buoyancy helpers,
// and pointer gust impulses used across the bouquet, foliage, petals,
// butterflies, rain, steam, smoke, fireworks, and envelope.
const Physics = (() => {
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const drag = (v, k, dt) => v * Math.exp(-Math.max(0, k) * dt);
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  class Spring {
    constructor(value = 0, stiffness = 18, damping = 3.2, limit = 48) {
      this.x = value;
      this.v = 0;
      this.k = stiffness;
      this.c = damping;
      this.limit = limit;
    }

    impulse(dv) {
      if (Number.isFinite(dv)) this.v = clamp(this.v + dv, -120, 120);
    }

    reset(value = 0) {
      this.x = value;
      this.v = 0;
    }

    step(target, force = 0, dt = 0.016) {
      const clampedDt = clamp(dt, 0, 0.05);
      if (clampedDt <= 0) return this.x;
      // Subdivide when stiffness is high so semi-implicit Euler stays strictly stable.
      const steps = Math.max(1, Math.min(4, Math.ceil(clampedDt * Math.sqrt(this.k) * 1.4)));
      const h = clampedDt / steps;
      for (let i = 0; i < steps; i++) {
        const accel = -this.k * (this.x - target) - this.c * this.v + force;
        this.v = clamp(this.v + accel * h, -120, 120);
        this.x = clamp(this.x + this.v * h, -this.limit, this.limit);
      }
      if (!Number.isFinite(this.x) || !Number.isFinite(this.v)) this.reset(target);
      return this.x;
    }
  }

  let breezeScale = 1;
  let lastPointer = null;
  let simTime = 0;
  const gusts = [];

  function setBreeze(scale) {
    if (Number.isFinite(scale)) breezeScale = clamp(scale, 0, 2.6);
  }

  function tick(dt) {
    const stepDt = clamp(dt, 0, 0.05);
    simTime += stepDt;
    for (let i = gusts.length - 1; i >= 0; i--) {
      gusts[i].age += stepDt;
      if (gusts[i].age >= gusts[i].life) gusts.splice(i, 1);
    }
    return stepDt;
  }

  // Adds a decaying radial air impulse in normalized [0, 1] viewport space.
  function gust(nx, ny, vx, vy, strength = 1, radius = 0.24, life = 1.25) {
    if (gusts.length >= 8) gusts.shift();
    gusts.push({
      x: clamp(nx, -0.2, 1.2),
      y: clamp(ny, -0.2, 1.2),
      vx: clamp(vx, -4, 4),
      vy: clamp(vy, -4, 4),
      strength: clamp(strength, 0, 3),
      radius: Math.max(0.05, radius),
      age: 0,
      life: Math.max(0.25, life),
    });
  }

  function pointerGust(clientX, clientY, width, height, isTap = false) {
    if (!width || !height) return;
    const nx = clientX / width;
    const ny = clientY / height;
    const now = performance.now() * 0.001;
    if (isTap) {
      // Soft radial burst outward when tapped.
      gust(nx, ny, 0.45 * (nx > 0.5 ? -1 : 1), -0.55, 1.35, 0.3, 1.35);
      lastPointer = { x: nx, y: ny, t: now };
      return;
    }
    if (lastPointer) {
      const dt = Math.max(0.012, now - lastPointer.t);
      const vx = clamp((nx - lastPointer.x) / dt * 0.42, -2.8, 2.8);
      const vy = clamp((ny - lastPointer.y) / dt * 0.36, -2.2, 2.2);
      if (Math.hypot(vx, vy) > 0.14) {
        gust(nx, ny, vx, vy, clamp(Math.hypot(vx, vy) * 0.55, 0.15, 1.4), 0.22, 0.9);
      }
    }
    lastPointer = { x: nx, y: ny, t: now };
  }

  // Layered traveling gusts moving left-to-right so foliage and blooms ripple organically.
  function windAt(nx, ny, t = simTime) {
    const phase = nx * 2.15 + ny * 0.42;
    const slow = 0.28 + 0.36 * Math.sin(t * 0.41 - phase * 0.65);
    const swell = 0.34 * Math.sin(t * 0.93 - phase * 1.15 + 1.4);
    const flutter = 0.16 * Math.sin(t * 2.17 - phase * 2.3 + Math.sin(t * 0.53 + nx * 3.1));
    const envelope = 0.65 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.23 - nx * 0.9), 2);
    let wx = (slow + swell + flutter) * envelope * breezeScale;
    let wy = (0.14 * Math.sin(t * 0.77 + nx * 1.7) + 0.08 * Math.cos(t * 1.85 - ny * 2.2)) * breezeScale;

    for (const g of gusts) {
      const dx = nx - g.x;
      const dy = ny - g.y;
      const d2 = dx * dx + dy * dy;
      const r2 = g.radius * g.radius;
      if (d2 > r2 * 4.5) continue;
      const falloff = Math.exp(-d2 / (r2 * 1.1));
      const fade = Math.sin(Math.PI * (g.age / g.life)) * (1 - g.age / g.life * 0.45);
      const w = falloff * fade * g.strength;
      wx += g.vx * w;
      wy += g.vy * w;
    }
    return { x: clamp(wx, -3.5, 3.5), y: clamp(wy, -2.5, 2.5) };
  }

  // Realistic stick-slip surface tension progression for droplets on glass.
  function stepStickSlip(drop, dt) {
    drop.timer = (drop.timer ?? 0) - dt;
    if (drop.timer <= 0) {
      drop.sliding = !drop.sliding;
      drop.timer = drop.sliding
        ? 0.35 + ((drop.phase * 1.7) % 1) * 0.95
        : 0.22 + ((drop.phase * 2.9) % 1) * 1.1;
      drop.burstSpeed = drop.sliding ? drop.speed * (1.8 + Math.abs(Math.sin(drop.phase * 5)) * 1.8) : drop.speed * 0.14;
    }
    const targetSpeed = drop.sliding ? (drop.burstSpeed ?? drop.speed * 2) : drop.speed * 0.12;
    drop.vy = (drop.vy ?? targetSpeed) + (targetSpeed - (drop.vy ?? targetSpeed)) * Math.min(1, dt * 6);
    drop.p += drop.vy * dt;
    if (drop.p >= 1) {
      drop.p %= 1;
      drop.phase += 1.37;
    }
    return drop.p;
  }

  function reset() {
    gusts.length = 0;
    lastPointer = null;
  }

  return {
    Spring,
    clamp,
    drag,
    smoothstep,
    setBreeze,
    tick,
    gust,
    pointerGust,
    windAt,
    stepStickSlip,
    reset,
    get time() { return simTime; },
  };
})();
