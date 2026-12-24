// The entire arrangement shares a camera and depth buffer. Two crossing
// petals can hide one another even when they belong to different stems.
class Lily {
  static focal = 1060;

  constructor() {
    this.layer = document.createElement('canvas');
    this.surfaceContext = this.layer.getContext('2d');
    this.vertices = Array.from({ length: 37 * 19 }, () => ({}));
    this.nightMix = 0;
  }

  setMood(nightMix) {
    this.nightMix = Math.max(0, Math.min(1, nightMix));
  }

  resize(width, density) {
    // Bouquet coordinates are centered at x = 300, with the bank at y = 590.
    this.density = density;
    this.left = 300 - width / 2;
    this.width = this.layer.width = Math.ceil(width * density);
    this.height = this.layer.height = Math.ceil(590 * density);
    this.image = this.surfaceContext.createImageData(this.width, this.height);
    this.pixels = new Uint32Array(this.image.data.buffer);
    this.depth = new Float32Array(this.pixels.length);
  }

  begin() {
    this.depth.fill(-Infinity);
    this.pixels.fill(0);
    this.top = this.height;
    this.bottom = 0;
    this.minX = this.width;
    this.maxX = 0;
  }

  composite(ctx) {
    const x = Math.max(0, Math.floor(this.minX));
    const y = Math.max(0, Math.floor(this.top));
    const w = Math.min(this.width, Math.ceil(this.maxX)) - x;
    const h = Math.min(this.height, Math.ceil(this.bottom)) - y;
    if (w <= 0 || h <= 0) return;
    this.shadePetals(x, y, w, h);
    this.surfaceContext.putImageData(this.image, 0, 0, x, y, w, h);
    const d = this.density;
    ctx.drawImage(this.layer, x, y, w, h, this.left + x / d, y / d, w / d, h / d);
  }

  // Texture coordinates run from the green throat to the tip and across
  // the midrib. Pigmentation, veins and freckles stay attached to the skin.
  static skin(pink) {
    const texels = new Uint8ClampedArray(256 * 256 * 3);
    for (let y = 0; y < 256; y++) {
      const t = y / 255;
      const gold = Math.exp(-31 * t * t);
      for (let x = 0; x < 256; x++) {
        const across = x / 127.5 - 1;
        const u = Math.abs(across);
        const rib = Math.exp(-780 * u * u);
        const fiber = across * (1.1 - .15 * t) + .014 * Math.sin(9 * t + across * 6);
        const vein = 3 * Math.cos(85 * fiber) + 2 * Math.sin(207 * fiber + 4 * t)
          + 6 * Math.cos(39 * fiber + t) * (1 - t);
        const stripe = (1 - u ** 1.6) * (.58 + .42 * Math.sin(t * 3.9)) * pink;
        const blush = stripe + .11 * pink * Math.cos(13 * u) * (1 - u) - rib * .16;
        const throat = gold * (1 - .27 * u) + .39 * Math.exp(-55 * u * u - 13 * t * t);
        const i = (y * 256 + x) * 3;
        texels[i] = 253 - 24 * blush - 83 * throat + vein;
        texels[i + 1] = 243 - 174 * blush - 41 * throat + vein;
        texels[i + 2] = 229 - 105 * blush - 181 * throat + vein;
      }
    }
    for (let n = 1; n <= 116; n++) {
      const x = Math.round(128 + 104 * Math.sin(n * 47 + pink * 5));
      const y = Math.round(48 + 111 * ((n * .618) % 1) ** 1.4);
      const radius = 1.25 + (n % 4) * .6;
      for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) {
        const dot = Math.max(0, 1 - (j * j + k * k * .64) / (radius * radius));
        const i = ((y + k) * 256 + x + j) * 3;
        const strength = dot * (.2 + pink) * (1.49 - y / 139);
        texels[i] -= 132 * strength;
        texels[i + 1] -= 160 * strength;
        texels[i + 2] -= 108 * strength;
      }
    }
    // Small beads of dew, with a sunlit edge and a reflected point of sky.
    for (const [cx, cy, radius] of [[73, 160, 5], [179, 191, 3], [61, 150, 2]]) {
      for (let j = -radius; j <= radius; j++) for (let k = -radius; k <= radius; k++) {
        const x = k / radius, y = j / radius;
        const d = x * x + y * y;
        if (d > 1) continue;
        const shine = Math.exp(-15 * ((x + .34) ** 2 + (y + .42) ** 2));
        const light = 165 * shine + y * 45 - 33 * d ** 5;
        const i = ((cy + j) * 256 + cx + k) * 3;
        texels[i] += light;
        texels[i + 1] += light;
        texels[i + 2] += light + 8;
      }
    }
    return texels;
  }

  project(v, x, y, z, u, t) {
    const vertical = y * this.cosTilt - z * this.sinTilt;
    const horizontal = x * this.cosLean - vertical * this.sinLean;
    const forward = z * this.cosTilt + y * this.sinTilt;
    const dx = horizontal * this.cosYaw + forward * this.sinYaw;
    const dz = forward * this.cosYaw - horizontal * this.sinYaw;
    v.z = this.originZ + this.radius * dz;
    const perspective = Lily.focal / (Lily.focal - v.z);
    v.x = this.originX + this.radius * this.density * perspective * dx;
    v.y = this.originY + this.radius * this.density * perspective * (x * this.sinLean + vertical * this.cosLean);
    v.u = u * 255;
    v.t = t * 255;
    if (v.x < this.minX) this.minX = v.x;
    if (v.x > this.maxX) this.maxX = v.x;
    if (v.y < this.top) this.top = v.y;
    if (v.y > this.bottom) this.bottom = v.y;
  }

  petal(index, open, turn) {
    const { rows, columns } = this;
    const { sin, cos, PI } = Math;
    const outer = index % 2;
    const variation = sin(9 * index + this.seed);
    const length = 1 + open * (.065 * variation - .018 * outer);
    const wrap = .72 * (1 - open) ** 2;
    const arch = 1.52 + .41 * sin(index * 5 + this.seed);
    const sweep = .17 * sin(index * 4 + 1) * open + .37 * (1 - open);
    let radius = .026;
    let height = 0;
    for (let row = 0; row <= rows; row++) {
      const t = row / rows;
      const arc = sin(PI * t);
      // Integrate the tangent along the petal instead of stretching a flat
      // outline. The shoulders lift first, then the tips roll backwards.
      const closed = .51 * cos(PI * t) - .009;
      const spread = .24 + 1.45 * t ** .76 + arch * t ** 5 + outer * .23;
      const release = open + (.6 * t - .36) * open * (1 - open);
      const bend = closed + (spread - closed) * release;
      if (row) {
        radius += length * sin(bend) / rows;
        height += length * cos(bend) / rows;
      }
      const angle = turn + index * PI / 3 + sweep * t;
      const width = (.33 - outer * .071) * arc ** .9 * (.73 + .48 * t) * (1 + .046 * variation);
      const twist = .089 * sin(index + t * 5 + this.seed);
      const c = cos(bend), s = sin(bend);
      for (let col = 0; col <= columns; col++) {
        const u = 2 * col / columns - 1;
        const phi = angle + u * wrap;
        const edge = u * u;
        const wave = (.024 * sin(26 * t + index + u) + .009 * sin(49 * t + u * 3 + this.seed)) * edge * edge;
        const fold = (.123 * edge + wave + twist * u + .026 * Math.abs(u)) * arc * open;
        const r = radius - fold * c + outer * .008;
        const w = width * u * open;
        const v = this.vertices[row * (columns + 1) + col];
        this.project(v, r * cos(phi) - w * sin(phi), r * sin(phi) + w * cos(phi),
          height + fold * s, (u + 1) / 2, t);
      }
    }
    this.surface(rows, columns, null);
  }

  stamen(index, open, turn) {
    const pistil = index === 6;
    const angle = turn + index * Math.PI / 3 + .25;
    const reach = pistil ? .045 : .18 + .06 * Math.sin(index * 5);
    const length = (pistil ? .63 : .52 + Math.cos(5 * index) * .059) * (.78 + .22 * open);
    const { sin, cos } = Math;
    const dx = cos(angle), dy = sin(angle), slope = sin(index);
    const curve = .046 * sin(index * 6 + open * 3);
    const rows = 6;
    for (let part = 0; part < 2; part++) {
      for (let row = 0; row <= rows; row++) {
        const t = row / rows;
        const h = part ? 1 : t;
        const r = reach * (.18 + .82 * open) * h ** 1.8;
        const along = part ? (t - .5) * (pistil ? .047 : .106) : 0;
        const width = part ? .021 * Math.sin(Math.PI * t) ** .42 : .009 * (pistil ? 1.4 : 1);
        for (let col = 0; col <= 6; col++) {
          const a = col * Math.PI / 3;
          const radial = r + width * cos(a);
          const side = (part ? along : width * sin(a)) + curve * h * h;
          const z = length * h + (part ? width * sin(a) + along * slope : 0);
          this.project(this.vertices[row * 7 + col], radial * dx - side * dy,
            radial * dy + side * dx, z, col / 6, t);
        }
      }
      this.surface(rows, 6, part ? (pistil ? Lily.stigma : Lily.pollen) : Lily.filament);
    }
  }

  static stigma = [181, 138, 44];
  static pollen = [161, 65, 17];
  static filament = [255, 221, 117];

  surface(rows, columns, color) {
    const stride = columns + 1;
    const vertices = this.vertices;
    for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) {
      const i = row * stride + col;
      const p = vertices[i];
      const a = vertices[i - (col > 0 ? 1 : 0)];
      const b = vertices[i + (col < columns ? 1 : 0)];
      const c = vertices[i - (row > 0 ? stride : 0)];
      const d = vertices[i + (row < rows ? stride : 0)];
      const ax = b.x - a.x, ay = b.y - a.y, az = (b.z - a.z) * this.scale;
      const bx = d.x - c.x, by = d.y - c.y, bz = (d.z - c.z) * this.scale;
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-9);
      const light = Math.abs(.48 * nx + .69 * ny - .54 * nz) * inv;
      const t = row / rows;
      const rim = 1 - Math.abs(nz) * inv;
      const nightRim = this.nightMix * (0.28 * rim * rim + 0.14 * Math.max(0, -ny * inv));
      p.light = color
        ? .62 + .66 * light + nightRim * .4
        : (.57 - this.nightMix * .13) + (.43 + this.nightMix * .08) * light + .095 * Math.sqrt(t)
          + (.12 + this.nightMix * .16) * rim * rim - .105 * (1 - t) ** 4;
      if (col && row) {
        this.triangle(vertices[i - stride - 1], vertices[i - stride], p, color);
        this.triangle(vertices[i - stride - 1], vertices[i - 1], p, color);
      }
    }
  }

  // Interpolate camera depth, light and pigment across each scanline.
  triangle(a, b, c, color) {
    if (b.y < a.y) { const v = a; a = b; b = v; }
    if (c.y < b.y) { const v = c; c = b; b = v; }
    if (b.y < a.y) { const v = a; a = b; b = v; }
    const { width, height, depth, pixels, skin } = this;
    const end = Math.min(height, Math.ceil(c.y));
    for (let y = Math.max(0, Math.ceil(a.y)); y < end; y++) {
      const lo = y < b.y ? a : b, hi = y < b.y ? b : c;
      const f = (y - a.y) / (c.y - a.y), g = (y - lo.y) / (hi.y - lo.y);
      const x0 = a.x + (c.x - a.x) * f, x1 = lo.x + (hi.x - lo.x) * g;
      const z0 = a.z + (c.z - a.z) * f, z1 = lo.z + (hi.z - lo.z) * g;
      const l0 = a.light + (c.light - a.light) * f, l1 = lo.light + (hi.light - lo.light) * g;
      const s0 = a.u + (c.u - a.u) * f, s1 = lo.u + (hi.u - lo.u) * g;
      const t0 = a.t + (c.t - a.t) * f, t1 = lo.t + (hi.t - lo.t) * g;
      const right = Math.min(width, Math.ceil(Math.max(x0, x1)));
      for (let x = Math.max(0, Math.ceil(Math.min(x0, x1))); x < right; x++) {
        const p = y * width + x;
        const k = (x - x0) / (x1 - x0);
        const z = z0 + (z1 - z0) * k;
        if (z <= depth[p]) continue;
        depth[p] = z;
        const light = l0 + (l1 - l0) * k;
        const i = color ? 0 : 3 * (Math.floor(t0 + (t1 - t0) * k) * 256 + Math.floor(s0 + (s1 - s0) * k));
        const source = color || skin;
        const n = this.nightMix;
        const red = Math.min(255, source[i] * light * (1 - n * .08) + n * 10 * (light - .45));
        const green = Math.min(255, source[i + 1] * light * (1 - n * .11) + n * 12 * (light - .35));
        const blue = Math.min(255, source[i + 2] * light + (24 + n * 28) * Math.max(0, 1 - light) + n * 18 * Math.max(0, light - .4));
        pixels[p] = 0xff000000 | blue << 16 | green << 8 | red;
      }
    }
  }

  // A higher petal or filament shades the surface beneath it. Sample the
  // finished depth map toward the light, with a soft penumbra at distance.
  shadePetals(x, y, w, h) {
    const { pixels, depth, width } = this;
    const near = Math.max(1, Math.round(this.density * 2));
    const step = near * (width + 1);
    for (let row = Math.max(y, 8 * near); row < y + h; row++) {
      const end = row * width + x + w;
      for (let p = row * width + Math.max(x, 8 * near); p < end; p++) {
        if (!pixels[p]) continue;
        const z = depth[p];
        const shade = .12 * Math.min(1, Math.max(0, (depth[p - step] - z - 6) * .065))
          + .09 * Math.min(1, Math.max(0, (depth[p - 2 * step] - z - 11) * .044))
          + .06 * Math.min(1, Math.max(0, (depth[p - 4 * step] - z - 19) * .03))
          + .04 * Math.min(1, Math.max(0, (depth[p - 8 * step] - z - 34) * .018));
        if (!shade) continue;
        const rgba = pixels[p];
        const red = (rgba & 255) * (1 - shade * .86);
        const green = ((rgba >> 8) & 255) * (1 - shade);
        const blue = ((rgba >> 16) & 255) * (1 - shade * .69);
        pixels[p] = 0xff000000 | blue << 16 | green << 8 | red;
      }
    }
    // Soften staircase silhouette pixels by feathering boundary pixels that
    // touch empty background, reducing aliased edges on dark night skies.
    const rowEnd = Math.min(y + h, this.height - 1);
    const colEnd = Math.min(x + w, this.width - 1);
    const rowStart = Math.max(y, 1);
    const colStart = Math.max(x, 1);
    for (let row = rowStart; row < rowEnd; row++) {
      let p = row * width + colStart;
      for (let col = colStart; col < colEnd; col++, p++) {
        const px = pixels[p];
        if (!px) continue;
        const emptyNeighbors = (pixels[p - 1] ? 0 : 1) + (pixels[p + 1] ? 0 : 1)
          + (pixels[p - width] ? 0 : 1) + (pixels[p + width] ? 0 : 1);
        if (emptyNeighbors > 0) {
          const alpha = emptyNeighbors >= 3 ? 132 : emptyNeighbors === 2 ? 176 : 214;
          pixels[p] = (alpha << 24) | (px & 0x00ffffff);
        }
      }
    }
  }

  render(f, radius, tilt, lean, turn, yaw) {
    const openness = f.open;
    this.skin = f.pigment;
    this.seed = f.turn;
    this.originX = (f.dx + f.tipX * f.zoom - this.left) * this.density;
    this.originY = (f.dy + f.tipY * f.zoom) * this.density;
    this.originZ = Lily.focal - (Lily.focal - f.z) / f.zoom;
    this.scale = this.density * Lily.focal / (Lily.focal - this.originZ);
    this.radius = radius * (1 - f.z / Lily.focal);
    // Keep the same mesh topology as a stem approaches the camera so
    // highlights don't flicker when a new row of vertices is introduced.
    const detail = Math.round(f.size / 20);
    this.rows = 2 * detail + 2;
    this.columns = detail + 1;
    this.cosYaw = Math.cos(yaw);
    this.sinYaw = Math.sin(yaw);
    this.sinTilt = Math.sin(tilt);
    this.cosTilt = Math.cos(tilt);
    this.sinLean = Math.sin(lean);
    this.cosLean = Math.cos(lean);
    for (let i = 0; i < 6; i++) {
      const phase = (i % 2 ? .06 : .21) + .06 * Math.sin(i * 7 + this.seed);
      const p = Math.max(0, Math.min(1, (openness - phase) / (.94 - phase + .058 * Math.cos(4 * i))));
      const ease = p * p * (3 - 2 * p);
      this.petal(i, ease + .035 * Math.sin(3 * Math.PI * p) * ease, turn);
    }
    if (openness > .18) {
      for (let i = 0; i < 7; i++) this.stamen(i, openness, turn);
    }
  }
}
