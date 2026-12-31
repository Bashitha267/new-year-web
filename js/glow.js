// Small WebGL helper: draws a scene to a texture, blurs a small copy of it and
// adds the blur back, which is what makes the points glow.
window.Glow = class {
  constructor(canvas, compositeSrc) {
    const gl = this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL is not available');
    this.canvas = canvas; this.maxDpr = 2; this.slow = 0;
    this.quad = this.buffer([-1, -1, 3, -1, -1, 3]);
    const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
    this.blurP = this.program(vs, `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;
      void main(){vec3 c=texture2D(t,v).rgb*.227;
      c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;
      c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1);}`);
    this.compP = this.program(vs, compositeSrc);
  }
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
    return { p, u, a };
  }
  buffer(data, index) {
    const gl = this.gl, b = gl.createBuffer(), t = index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
    gl.bindBuffer(t, b); gl.bufferData(t, index ? new Uint16Array(data) : new Float32Array(data), gl.STATIC_DRAW);
    return b;
  }
  // layout: [['name', size], ...] of one interleaved buffer
  bind(prog, buf, layout) {
    const gl = this.gl, stride = layout.reduce((s, l) => s + l[1], 0) * 4; let off = 0;
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (const [n, size] of layout) {
      if (prog.a[n] >= 0) { gl.enableVertexAttribArray(prog.a[n]); gl.vertexAttribPointer(prog.a[n], size, gl.FLOAT, false, stride, off); }
      off += size * 4;
    }
  }
  target(w, h, depth) {
    const gl = this.gl, tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let rb = null;
    if (depth) {
      rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    return { tex, fb, rb, w, h };
  }
  resize() {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, this.maxDpr);
    const w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr));
    if (w === this.w && h === this.h) return false;
    const gl = this.gl;
    for (const t of [this.scene, this.b1, this.b2]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); if (t.rb) gl.deleteRenderbuffer(t.rb); }
    c.width = this.w = w; c.height = this.h = h;
    this.scene = this.target(w, h, true);
    this.b1 = this.target(w >> 2 || 1, h >> 2 || 1); this.b2 = this.target(w >> 2 || 1, h >> 2 || 1);
    return true;
  }
  begin() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.fb); gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  end(setUniforms) {
    const gl = this.gl; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const pass = (prog, tex, to) => {
      gl.useProgram(prog.p); this.bind(prog, this.quad, [['p', 2]]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u.t, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, to ? to.w : this.w, to ? to.h : this.h);
    };
    let src = this.scene.tex;
    for (const r of [1, 2.2]) {
      for (const [x, y, to] of [[r / this.b1.w, 0, this.b1], [0, r / this.b1.h, this.b2]]) {
        pass(this.blurP, src, to); gl.uniform2f(this.blurP.u.d, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); src = to.tex;
      }
    }
    pass(this.compP, this.scene.tex, null);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.b2.tex); gl.uniform1i(this.compP.u.b, 1);
    setUniforms(this.compP.u); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Runs draw(seconds) only while the canvas is on screen. Lowers the resolution on slow phones.
  run(draw, still) {
    let on = false, raf = 0, last = 0, time = 0;
    const frame = now => {
      raf = 0; const dt = last ? (now - last) / 1000 : 0; last = now; time += Math.min(dt, .1);
      if (dt > .034) this.slow++; else if (this.slow > 0) this.slow -= .5;
      if (this.slow > 40 && this.maxDpr > 1) { this.maxDpr = this.maxDpr > 1.5 ? 1.5 : 1; this.slow = 0; }
      draw(still ?? time);
      if (on && still == null) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .02 }).observe(this.canvas);
    addEventListener('resize', () => { if (on) wake(); });
    return { restart() { time = 0; if (on) wake(); } };
  }
};
