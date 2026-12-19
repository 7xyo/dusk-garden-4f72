// Only the water moves. Leave the full-resolution mountains and sky in the
// image layers above it, and composite the two reflections at the same dusk mix.
function createLake(canvas, sun, moon) {
  const gl = location.protocol !== 'file:' && canvas.getContext('webgl', { alpha: false, antialias: false });
  const ctx = gl ? null : canvas.getContext('2d');
  const strips = [sun, moon].map(() => document.createElement('canvas'));
  let draw;
  if (gl) {
    const program = gl.createProgram();
    function shader(type, source) {
      const stage = gl.createShader(type);
      gl.shaderSource(stage, source);
      gl.compileShader(stage);
      if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(stage));
      gl.attachShader(program, stage);
      gl.deleteShader(stage);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec2 position;
      varying vec2 uv;
      void main() {
        uv = .5 + position * vec2(.5, -.5);
        gl_Position = vec4(position, 0., 1.);
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 uv;
      uniform sampler2D daylight, starlight;
      uniform float time, night, shimmer;
      void main() {
        float y = uv.y;
        float a = sin(y * 115. + 6. * uv.x + time * 1.6);
        float b = sin(y * 81. - 14. * uv.x - time * 1.3);
        float wave = a + .6 * b + .3 * sin(289. * y + 19. * uv.x + time);
        vec2 p = uv + vec2(.0019 * b, .0039 * wave) * smoothstep(0., .26, y);
        vec3 light = mix(texture2D(daylight, p).rgb, texture2D(starlight, p).rgb, night);
        float reflection = 1. - smoothstep(0., .18, abs(p.x - mix(.465, .68, night)));
        light += vec3(1., .8, .42) * reflection * (.08 + shimmer * .24) * smoothstep(1.1, 1.8, wave);
        gl_FragColor = vec4(light, 1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const location = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
    const uniform = name => gl.getUniformLocation(program, name);
    const time = uniform('time'), night = uniform('night'), shimmer = uniform('shimmer');
    ['daylight', 'starlight'].forEach((name, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(uniform(name), i);
    });
    draw = (seconds, mix, glow) => {
      gl.uniform1f(time, seconds);
      gl.uniform1f(night, mix);
      gl.uniform1f(shimmer, glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  } else {
    // Offline file previews and browsers without WebGL use the same artwork.
    draw = (seconds, mix) => {
      const { width, height } = canvas;
      for (let i = 0; i < 2; i++) {
        if (i ? mix === 0 : mix === 1) continue;
        ctx.globalAlpha = i ? mix : 1;
        for (let y = 0; y < height; y += 3) {
          const offset = Math.sin(y * .27 + seconds * 1.5) * Math.min(2, y / 15);
          ctx.drawImage(strips[i], 0, Math.min(height - 3, y + offset), width, 3, 0, y, width, 3);
        }
      }
    };
  }

  function resize() {
    if (!sun.naturalWidth || !moon.naturalWidth || !canvas.clientWidth) return;
    const width = canvas.width = Math.min(gl ? 1440 : 880, Math.round(canvas.clientWidth * Math.min(1.5, devicePixelRatio)));
    const height = canvas.height = Math.round(width * canvas.clientHeight / canvas.clientWidth);
    if (gl) gl.viewport(0, 0, width, height);
    [sun, moon].forEach((img, i) => {
      const strip = strips[i];
      strip.width = width;
      strip.height = height;
      strip.getContext('2d').drawImage(img, 0, img.naturalHeight * .69, img.naturalWidth,
        img.naturalHeight * .31, 0, 0, width, height);
      if (gl) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip);
      }
    });
  }
  sun.addEventListener('load', resize);
  moon.addEventListener('load', resize);
  return { resize, draw };
}
