// The hero: one rose opens, the view pulls back, and it becomes a bouquet.
{
  const CAM = `uniform float yaw,pitch,dist,f,aspect,off,px;uniform vec3 ctr;
    vec4 cam(vec3 p){p-=ctr;float c=cos(yaw),s=sin(yaw);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);
    c=cos(pitch);s=sin(pitch);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);float z=dist-p.z;
    return vec4(f*p.x/aspect,f*p.y+off*z,(z*20.2-8.)/19.8,z);}`;
  const DOT = `precision mediump float;varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);if(d>.25||c.a<.02)discard;gl_FragColor=vec4(c.rgb*(1.15-d*2.),1.);}`;
  const FLAT = `precision mediump float;varying vec4 c;void main(){gl_FragColor=vec4(c.rgb,1.);}`;
  // a = (u -1..1, v 0..1, layer 0..1, angle)
  const PETAL = `attribute vec4 a;varying vec4 c;uniform vec3 pos;uniform mat3 rot;uniform float scale,bloom,point,time;${CAM}
    vec3 surf(float u,float v,float t,float th){
      float o=mix(.35,1.,bloom),phi=mix(.03,1.42,pow(t,.85))*o,L=mix(.5,1.12,t);
      float hw=mix(1.5,.72,smoothstep(0.,.6,t));
      v*=1.-.2*pow(abs(u),3.)*mix(.4,1.,t);
      float r=.03+.13*t+L*(sin(phi)*v+.2*sin(v*2.6)*(1.-.35*t))*mix(.62,1.,t)+u*.035;
      float y=L*cos(phi)*pow(v,1.25)*1.05+.1*sin(v*3.1)*t-.2*t*t*bloom*pow(v,5.)+(1.-t)*.16;
      y+=sin(u*7.+th*5.)*.035*pow(v,4.)*(.3+t);
      float g=th+u*hw;return vec3(cos(g)*r,y,sin(g)*r);}
    void main(){float t=a.z;vec3 p=surf(a.x,a.y,t,a.w),q=surf(a.x+.03,a.y,t,a.w),r=surf(a.x,a.y+.03,t,a.w);
      vec3 n=normalize(cross(q-p,r-p)+1e-5);n=rot*n;float l=abs(dot(n,normalize(vec3(-.35,.8,.5))));
      float sway=sin(time*.9+pos.x*3.)*.012;
      vec4 g=cam(pos+rot*p*scale+vec3(sway,0.,0.));
      vec3 deep=vec3(.13,.0,.05),hot=vec3(.86,.03,.36),rim=vec3(1.,.6,.79);
      float e=a.y;vec3 k=mix(deep,hot,smoothstep(.38,.98,e)*(.12+.88*l*l));k=mix(k,rim,smoothstep(.8,1.,e)*(.22+.6*t)*(.3+.7*l));
      if(point>.5){c=vec4(k*1.08,1.);g.z-=.012*g.w*.5;gl_PointSize=max(1.,px*scale*f/g.w*(.015+.013*e));}
      else c=vec4(k*.3,1.);
      gl_Position=g;}`;
  const DUST = `attribute vec3 p,k;attribute vec2 s;varying vec4 c;uniform float grow,time;${CAM}
    float h(float n){return fract(sin(n)*43758.5);}
    void main(){float i=dot(p,vec3(127.1,311.7,74.7)),e=clamp(grow*1.7-s.y,0.,1.);e=1.-pow(1.-e,3.);
      vec3 w=vec3(h(i)-.5,h(i+1.)-.9,h(i+2.)-.5)*vec3(3.,2.,3.);
      vec4 g=cam(p+w*(1.-e)+vec3(sin(time*.9+p.x*3.)*.012*step(0.,p.y),0.,0.));
      c=vec4(k*(.85+.3*sin(time*1.7+i)),e);gl_PointSize=max(1.,px*f/g.w*s.x*e);gl_Position=g;}`;
  // falling petals: l = local shape, s = seed
  const FALL = `attribute vec3 l;attribute float s;varying vec4 c;uniform float time,fallIn,point;${CAM}
    float h(float n){return fract(sin(n*91.7)*43758.5);}
    void main(){float sp=.16+.16*h(s+3.),y=fract(h(s)+time*sp*.28),a=time*(.5+h(s+4.))+s,b=time*(.7*h(s+5.)+.3)+s*2.;
      vec3 q=l;q.y+=l.x*l.x*2.2;q*=.5+.7*h(s+8.);
      q=vec3(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a),q.z);q=vec3(q.x,q.y*cos(b)-q.z*sin(b),q.y*sin(b)+q.z*cos(b));
      vec3 o=vec3((h(s+1.)-.5)*4.4+sin(time*.6+s)*.2,3.-y*6.4,(h(s+2.)-.75)*3.2);
      vec4 g=cam(o+q);float v=smoothstep(0.,.08,y)*fallIn;
      c=vec4(mix(vec3(.75,.02,.33),vec3(1.,.42,.7),l.z*4.+.5)*(point>.5?1.:.35),v);
      if(v<.02)g=vec4(9.,9.,9.,1.);gl_PointSize=max(1.,px*f/g.w*.014);gl_Position=g;if(point>.5)gl_Position.z-=.01*g.w;}`;
  const COMP = `precision mediump float;varying vec2 v;uniform sampler2D t,b;uniform float asp,glow;uniform vec2 mid;
    void main(){vec2 q=(v-mid)*vec2(asp,1.);float r=length(q);
    vec3 c=vec3(.028,.008,.022)+vec3(.27,.012,.14)*glow*exp(-r*r*7.);
    c+=texture2D(t,v).rgb+texture2D(b,v).rgb*.5*(.5+glow*.5);
    c+=(fract(sin(dot(v,vec2(12.99,78.2)))*43758.5)-.5)*.012;
    c*=mix(1.,smoothstep(0.,.1,v.y),1.);c+=vec3(.028,.008,.022)*(1.-smoothstep(0.,.1,v.y));gl_FragColor=vec4(c,1.);}`;

  const petals = (N, U, V) => {
    const a = [], ix = []; let n = 0;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), th = i * 2.39996;
      for (let y = 0; y < V; y++) for (let x = 0; x < U; x++) {
        a.push(x / (U - 1) * 2 - 1, y / (V - 1), t, th);
        if (x && y) ix.push(n, n - 1, n - U, n - 1, n - U - 1, n - U);
        n++;
      }
    }
    return { a, ix, n };
  };

  const dust = () => {
    const o = [], R = Math.random, add = (x, y, z, c, s, d) => { const j = .75 + R() * .4; o.push(x, y, z, c[0] * j, c[1] * j, c[2] * j, s, d); };
    const cream = [.62, .53, .5], silk = [.98, .87, .8], green = [.05, .36, .2], pale = [.6, .34, .46];
    // paper wrap, open at the top
    for (let i = 0; i < 17000; i++) {
      const h = R(), g = R() * 6.283, y = -2.15 + h * 2.35, up = Math.max(0, (y + 1.15) / 1.35);
      const r = (y < -1.15 ? .2 + (-1.15 - y) * .28 : .2 + 1.0 * Math.pow(up, .85)) * (1 + .05 * Math.sin(g * 14));
      if (R() > .3 + .8 * Math.abs(Math.sin(g * 7)) * (1 - up * .5)) continue;
      add(Math.cos(g) * r, y + .1 * up * Math.sin(g * 7), Math.sin(g) * r, cream, .013, .1 + h * .5);
    }
    // stems
    for (let k = 0; k < 15; k++) {
      const g = k * 2.4, e = .25 + .75 * Math.sqrt(k / 15);
      for (let i = 0; i < 260; i++) {
        const h = R(), q = R() * 6.283, r = .1 + e * .75 * h * h;
        add(Math.cos(g) * r + Math.cos(q) * .028, -1.2 + h * 1.65, Math.sin(g) * r + Math.sin(q) * .028, green, .014, .3 + h * .4);
      }
    }
    // leaves round the flowers
    for (let k = 0; k < 46; k++) {
      const g = k * 2.4, y = -.35 + (k % 7) * .13, r = .82 + .42 * Math.sin((y + .6) * 1.7), n = [Math.cos(g), .35, Math.sin(g)];
      for (let i = 0; i < 95; i++) {
        const a = R() * 6.283, d = Math.sqrt(R()) * .15, u = Math.cos(a) * d, v = Math.sin(a) * d * 1.35, f = .7 + 1.1 * (1 - d / .15);
        add(n[0] * r - n[2] * u, y + v, n[2] * r + n[0] * u + .05 * Math.cos(a), green.map(c => c * f), .018, .5 + R() * .3);
      }
    }
    // tiny filler flowers
    for (let i = 0; i < 1500; i++) {
      const g = R() * 6.283, z = R() * 1.15 - .35, r = Math.sqrt(Math.max(0, 1 - z * z)) * 1.22;
      add(Math.cos(g) * r, .25 + z * 1.15, Math.sin(g) * r - .12, pale, .014, .6 + R() * .3);
    }
    // bow
    const ribbon = (fn, count, w) => { for (let i = 0; i < count; i++) { const s = R(), c = fn(s), k = R() - .5, e = Math.abs(k) > .42 ? 1.15 : .72; add(c[0] + c[3] * k * w, c[1] + c[4] * k * w, c[2] + k * .1, silk.map(x => x * e), .012, .55 + s * .25); } };
    for (const m of [-1, 1]) {
      ribbon(s => { const a = s * 6.283, r = Math.sin(a / 2); return [m * (.04 + .62 * r * r), -1.13 + .2 * Math.sin(a) * r + .12 * r, .27 + .1 * r, 0, 1]; }, 2300, .13);
      ribbon(s => [m * (.03 + .27 * s + .05 * Math.sin(s * 6)), -1.15 - 1.05 * s, .27 + .1 * s, 1, .15 * m], 1700, .15);
    }
    ribbon(s => [Math.cos(s * 6.283) * .07, -1.13 + Math.sin(s * 6.283) * .07, .36, .5, .5], 700, .1);
    // tag with "for you"
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 150; cv.height = 74;
    x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 2.5; x.strokeRect(4, 4, 142, 66);
    x.font = '600 32px "Oleo Script", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('for you', 80, 38);
    x.beginPath(); x.arc(17, 37, 4, 0, 7); x.stroke();
    const d = x.getImageData(0, 0, 150, 74).data, ca = Math.cos(-.32), sa = Math.sin(-.32);
    for (let j = 0; j < 74; j++) for (let i = 0; i < 150; i++) if (d[(j * 150 + i) * 4 + 3] > 120) {
      const u = i / 150 * .78, v = -(j - 37) / 150 * .78; add(.42 + u * ca - v * sa, -1.5 + u * sa + v * ca, .52, [1, .86, .88], .0085, .8);
    }
    for (let i = 0; i < 160; i++) { const s = i / 160; add(.05 + .42 * s, -1.17 - .35 * s - .09 * Math.sin(s * 3.14), .36 + .16 * s, silk, .009, .8); }
    return o;
  };

  const falling = () => {
    const p = [], m = [], G = 9, at = (i, j) => { const u = i / (G - 1) * 2 - 1, v = j / (G - 1) * 2 - 1; const w = Math.sqrt(1 - v * v * .82) * (v > 0 ? 1 : 1 + v * .3); return [u * w * .1, 0, v * .125]; };
    for (let s = 1; s <= 34; s++) for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
      p.push(...at(i, j), s);
      if (i && j) for (const [a, b] of [[i, j], [i - 1, j], [i, j - 1], [i - 1, j], [i - 1, j - 1], [i, j - 1]]) m.push(...at(a, b), s);
    }
    return { p, m };
  };

  const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const basis = n => { const x = unit(cross(n, [0, 0, 1])), z = cross(x, n); return [...x, ...n, ...z]; };
  const ease = (t, a, b) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  window.startRose = (canvas, still) => {
    const G = new Glow(canvas, COMP), gl = G.gl;
    const P = G.program(PETAL, DOT), M = G.program(PETAL, FLAT), D = G.program(DUST, DOT), F = G.program(FALL, DOT), FM = G.program(FALL, FLAT);
    const geo = (n, u, v) => { const g = petals(n, u, v); return { a: G.buffer(g.a), i: G.buffer(g.ix, true), n: g.n, m: g.ix.length }; };
    const big = geo(32, 34, 26), small = geo(24, 24, 17);
    const du = dust(), dustB = G.buffer(du), dustN = du.length / 8, fa = falling(), fp = G.buffer(fa.p), fm = G.buffer(fa.m);
    const axis = unit([0, .8, .6]), ex = [1, 0, 0], ez = cross(ex, axis);
    const roses = [{ n: axis, c: [0, .68, .42], s: .56, at: 0 }];
    [90, 38, 142, -12, 192, -62, 242].forEach((deg, i) => {
      const a = deg * Math.PI / 180, q = 1.0, n = unit([0, 1, 2].map(k => axis[k] * Math.cos(q) + (ex[k] * Math.cos(a) - ez[k] * Math.sin(a)) * Math.sin(q)));
      roses.push({ n: unit([n[0], n[1] + .35, n[2] + .1]), c: [n[0] * 1.02, .08 + n[1] * .82, n[2] * .8], s: .43, at: 5.4 + i * .42 });
    });
    for (const r of roses) r.m = basis(r.n);
    let drag = 0, vel = 0, down = null;
    canvas.addEventListener('pointerdown', e => { down = e.clientX; });
    addEventListener('pointermove', e => { if (down != null) { vel = (e.clientX - down) * .006; drag += vel; down = e.clientX; } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { down = null; });

    return G.run(T => {
      G.resize(); if (down == null) { drag += vel; vel *= .93; drag *= .985; }
      const asp = G.w / G.h, pull = ease(T, 2.6, 5.4), fit = Math.min(1, asp / .62);
      const cam = { yaw: drag + Math.sin(T * .35) * .22 * pull + (1 - pull) * (T * .12 - .3), pitch: mix(.12, .24, pull), dist: mix(3.1, 8.2, pull), f: 2.5 * fit, aspect: asp, off: mix(-.02, -.1, pull), px: G.h / 2 };
      const ctr = [0, mix(.78, -.38, pull), mix(.42, 0, pull)];
      const use = p => { gl.useProgram(p.p); for (const k in cam) gl.uniform1f(p.u[k], cam[k]); gl.uniform3f(p.u.ctr, ...ctr); gl.uniform1f(p.u.time, T); };
      G.begin(); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      for (const [prog, point] of [[M, 0], [P, 1]]) {
        use(prog); gl.uniform1f(prog.u.point, point);
        for (const g of [big, small]) {
          G.bind(prog, g.a, [['a', 4]]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i);
          roses.forEach((r, i) => {
            if ((i === 0) !== (g === big)) return;
            const b = i ? ease(T, r.at, r.at + 1.9) : ease(T, -.9, 3); if (b <= 0) return;
            gl.uniform3f(prog.u.pos, ...r.c); gl.uniformMatrix3fv(prog.u.rot, false, r.m);
            gl.uniform1f(prog.u.scale, r.s * (i ? mix(.35, 1, b) * ease(b, 0, .12) : mix(.75, 1, b))); gl.uniform1f(prog.u.bloom, b);
            if (point) gl.drawArrays(gl.POINTS, 0, g.n); else gl.drawElements(gl.TRIANGLES, g.m, gl.UNSIGNED_SHORT, 0);
          });
        }
      }
      if (T > 2.4) { use(D); gl.uniform1f(D.u.grow, Math.min(1, (T - 2.4) / 3.6) * 1.1); G.bind(D, dustB, [['p', 3], ['k', 3], ['s', 2]]); gl.drawArrays(gl.POINTS, 0, dustN); }
      for (const [prog, b, n, mode, point] of [[FM, fm, fa.m.length / 4, gl.TRIANGLES, 0], [F, fp, fa.p.length / 4, gl.POINTS, 1]]) {
        use(prog); gl.uniform1f(prog.u.yaw, cam.yaw * .3); gl.uniform1f(prog.u.fallIn, ease(T, .6, 2)); gl.uniform1f(prog.u.point, point);
        G.bind(prog, b, [['l', 3], ['s', 1]]); gl.drawArrays(mode, 0, n);
      }
      G.end(u => { gl.uniform1f(u.asp, asp); gl.uniform1f(u.glow, .75 + .5 * ease(T, 8, 10) + .1 * Math.sin(T * 1.3)); gl.uniform2f(u.mid, .5, .55); });
    }, still);
  };
}
