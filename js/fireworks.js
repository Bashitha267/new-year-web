// The finale: rocket, heart, twelve strikes round a clock, then the greeting in sparks.
{
  // Coordinates: y is 0 at the bottom and 1 at the top, x is 0 in the middle.
  const HEAD = `attribute vec4 a;varying vec4 c;uniform float asp,px,age,size,bright;uniform vec2 o;uniform vec3 k1,k2;
    vec4 at(vec2 p){return vec4(p.x*2./asp,p.y*2.-1.,0.,1.);}`;
  const BURST = `${HEAD}uniform float fall,life;void main(){float e=1.-exp(-3.4*age),q=clamp(age/life,0.,1.);
    vec2 p=o+a.xy*size*e;p.y-=fall*age*age;float fl=mix(1.,.45+.55*sin(age*38.+a.w*40.),smoothstep(.35,.8,q));
    c=vec4(mix(k1,k2,a.z)*bright*pow(1.-q,1.4)*fl,1.);gl_PointSize=max(1.,px*.0052*(1.2-q*.5));gl_Position=at(p);}`;
  // a.xy target, a.z seed, a.w delay; age runs from launch to settled
  const WORDS = `${HEAD}uniform float spread,time,ball;void main(){
    float e=clamp((age-a.w)/.9,0.,1.);e=1.-pow(1.-e,3.);float s=a.z*6.283,r=sqrt(fract(a.z*57.3))*ball;
    vec2 b=o+vec2(cos(s*9.+time*.8),sin(s*9.+time*.8))*r;vec2 t=o+vec2(0.,0.)+a.xy*size;
    vec2 m=vec2(cos(s*5.),sin(s*5.))*spread*sin(e*3.1416);
    float tw=.62+.38*sin(time*(2.+a.z*4.)+s*20.);float gl=smoothstep(.985,1.,sin(time*1.1+s*50.));
    c=vec4(mix(k1,k2,fract(a.z*13.))*bright*tw+gl*.7*bright,1.);gl_PointSize=max(1.,px*(.0038+.0034*gl));gl_Position=at(mix(b,t,e)+m);}`;
  const DOT = `precision mediump float;varying vec4 c;void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(c.rgb*smoothstep(.25,.02,dot(q,q)),1.);}`;
  const COMP = `precision mediump float;varying vec2 v;uniform sampler2D t,b,city;uniform float asp,sea,time,cityH,flash;
    void main(){vec2 p=v;float w=step(v.y,sea),d=(sea-v.y)/sea;
    if(w>.5){p.y=sea+(sea-v.y)*1.9;p.x+=(sin(v.y*260.+time*1.6)+sin(v.y*117.-time*1.1))*.004*(.3+d)/asp*.6;}
    float h=(p.y-sea)/(1.-sea);vec3 s=mix(vec3(.105,.028,.15),vec3(.012,.008,.035),smoothstep(0.,.55,h));
    s+=vec3(.06,.02,.05)*flash*(1.-h);
    float ch=(p.y-sea)/cityH;vec4 k=ch<1.&&ch>=0.?texture2D(city,vec2(p.x,1.-ch)):vec4(0.);
    vec3 sp=texture2D(t,p).rgb;vec3 c=(s+sp)*(1.-k.a)+k.rgb+texture2D(b,p).rgb*.95;
    c=mix(c,c*mix(.5,.12,d)+vec3(.006,.004,.016),w);
    float n=smoothstep(.1,0.,1.-v.y);c=mix(c,vec3(.047,.016,.055),n);gl_FragColor=vec4(c,1.);}`;

  const heartXY = a => [.0588 * 16 * Math.pow(Math.sin(a), 3), .0588 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + .12];
  const sphere = n => { const o = []; for (let i = 0; i < n; i++) { const z = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - z * z), s = Math.random() < .75 ? 1 : .55; o.push(Math.cos(a) * r * s, Math.sin(a) * r * s, Math.random(), Math.random()); } return o; };
  const hearts = () => { const o = []; for (const [s, n, k] of [[1, 190, 0], [.94, 150, .1], [.64, 130, 1], [.58, 90, .9], [.3, 80, 0]]) for (let i = 0; i < n; i++) { const p = heartXY(i / n * 6.283); o.push(p[0] * s, p[1] * s, k, Math.random()); } return o; };
  const words = (text, font, count, wide, byX) => {
    const c = document.createElement('canvas'), W = c.width = 900, H = c.height = 360, x = c.getContext('2d', { willReadFrequently: true });
    let px = 260; x.font = font.replace('SIZE', px); px *= W * .96 / x.measureText(text).width; if (px > 330) px = 330;
    x.font = font.replace('SIZE', px); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(text, W / 2, H / 2);
    const d = x.getImageData(0, 0, W, H).data, hit = []; for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) if (d[(j * W + i) * 4 + 3] > 128) hit.push(i, j);
    const o = []; for (let k = 0; k < count; k++) { const q = Math.floor(Math.random() * hit.length / 2) * 2, i = hit[q] + Math.random() * 2, j = hit[q + 1] + Math.random() * 2; o.push((i / W - .5) * wide, -(j - H / 2) / W * wide, Math.random(), byX ? i / W * 1.5 : Math.random() * .25); }
    return o;
  };
  const skyline = (W, H, dpr) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, u = dpr;
    for (const [far, fill] of [[1, '#120a22'], [0, '#0a0615']]) {
      let q = -10 * u; while (q < W) {
        const w = (16 + R() * 26) * u, mid = 1 - Math.abs(q / W - .5) * .9, h = H * (far ? .45 + R() * .5 * mid : .22 + R() * .42 * mid);
        x.fillStyle = fill; x.fillRect(q, H - h, w, h);
        if (R() > .6) { x.fillRect(q + w * .3, H - h - 5 * u, w * .4, 6 * u); if (R() > .4) x.fillRect(q + w * .5 - u * .5, H - h - 14 * u, u, 14 * u); }
        const col = R(); for (let j = H - h + 4 * u; j < H - 2 * u; j += 5 * u) for (let i = q + 3 * u; i < q + w - 3 * u; i += 4.4 * u) if (R() > (far ? .62 : .5)) {
          x.fillStyle = col < .62 || R() < .2 ? `rgba(255,${170 + R() * 50 | 0},96,${.25 + R() * .55})` : `rgba(120,185,255,${.25 + R() * .5})`; x.fillRect(i, j, 1.5 * u, 1.9 * u);
        }
        q += w + (R() > .7 ? 4 * u : 0);
      }
    }
    return c;
  };

  const PINK = [1, .12, .5], WHITE = [1, .9, .95], GOLD = [1, .68, .25], PALE = [1, .9, .62];
  const HUES = [[1, .75, .3], [1, .55, .12], [1, .3, .15], [1, .15, .35], [1, .15, .7], [.7, .2, 1], [.4, .35, 1], [.2, .6, 1], [.15, .9, .85], [.2, 1, .55], [.75, 1, .35], [1, .95, .75]];

  window.startFireworks = (canvas, { still, onSettled, onReplay } = {}) => {
    const G = new Glow(canvas, COMP), gl = G.gl; let city = null, told = false;
    const B = G.program(BURST, DOT), Wd = G.program(WORDS, DOT);
    const ball = G.buffer(sphere(300)), heart = G.buffer(hearts()), dot = G.buffer(sphere(26)), NH = 640;
    const NW = 8500, NY = 9500, hello = G.buffer(words('Happy New Year', '700 SIZEpx "Oleo Script", Georgia, serif', NW, .94, true)), year = G.buffer(words('2027', '700 SIZEpx "Oleo Script", Georgia, serif', NY, .9, false));
    const L = [['a', 4]], rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
    const hand = G.buffer(Array.from({ length: 60 }, (_, i) => [i / 60, 0, .5, 0]).flat());
    const player = G.run(T => {
      if (G.resize() || !city) {
        city = city || gl.createTexture(); const c = skyline(G.w, Math.round(G.h * .15), G.w / canvas.clientWidth);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, city); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      }
      const asp = G.w / G.h, S = Math.min(asp, .85), sea = .2, cy = .66, px = G.h * Math.max(.62, S); let flash = 0;
      const burst = (buf, n, t0, x, y, size, k1, k2, life = 2.2, trail = 7, fall = .022) => {
        const age = T - t0; if (age <= 0 || age > life + .3) return; flash += Math.max(0, 1 - age * 2.2);
        gl.uniform2f(B.u.o, x, y); gl.uniform1f(B.u.size, size); gl.uniform3f(B.u.k1, ...k1); gl.uniform3f(B.u.k2, ...k2); gl.uniform1f(B.u.life, life); gl.uniform1f(B.u.fall, fall);
        G.bind(B, buf, L);
        for (let j = 0; j < trail; j++) { const a = age - j * .032; if (a <= 0) break; gl.uniform1f(B.u.age, a); gl.uniform1f(B.u.bright, .85 * (1 - j / trail)); gl.drawArrays(gl.POINTS, 0, n); }
        if (age < .3) { G.bind(B, dot, L); gl.uniform1f(B.u.size, .012); gl.uniform1f(B.u.age, age); gl.uniform1f(B.u.bright, 1.5); gl.drawArrays(gl.POINTS, 0, 26); }
      };
      const rocket = (t0, dur, x, y) => { const q = (T - t0) / dur; if (q <= 0 || q >= 1) return; for (let j = 0; j < 14; j++) { const e = Math.max(0, q - j * .018), h = sea + (y - sea) * (1 - (1 - e) * (1 - e)); gl.uniform2f(B.u.o, x + Math.sin(e * 22) * .002, h); gl.uniform1f(B.u.size, .003 + j * .0007); gl.uniform1f(B.u.age, .5); gl.uniform1f(B.u.life, 4); gl.uniform1f(B.u.fall, 0); gl.uniform3f(B.u.k1, ...PALE); gl.uniform3f(B.u.k2, ...GOLD); gl.uniform1f(B.u.bright, .8 * (1 - j / 14)); G.bind(B, dot, L); gl.drawArrays(gl.POINTS, 0, 14); } };

      G.begin(); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(B.p); gl.uniform1f(B.u.asp, asp); gl.uniform1f(B.u.px, px);
      rocket(0, 1.3, 0, cy);
      burst(heart, NH, 1.3, 0, cy, .42 * S, PINK, WHITE, 3, 9, .012);
      // the clock strikes twelve
      const R = .34 * S, tick = 4.1;
      for (let i = 0; i < 12; i++) { const a = (i + 1) / 12 * 6.283; burst(ball, 300, tick + i * .28, Math.sin(a) * R, cy + Math.cos(a) * R, .105 * S, HUES[i], WHITE, 1.9, 6); }
      if (T > 3.7 && T < 8.1) {
        const on = Math.min(1, (T - 3.7) * 2, (8.1 - T) * 2), q = Math.min(1, Math.max(0, (T - tick + .2) / 3.4));
        G.bind(B, hand, L); gl.uniform1f(B.u.fall, 0); gl.uniform1f(B.u.life, 99);
        for (const [len, a] of [[.27 * S, q * 6.283], [.17 * S, -.52 * (1 - q)]]) for (let j = 0; j < 60; j++) { const d = j / 60 * len; gl.uniform2f(B.u.o, Math.sin(a) * d, cy + Math.cos(a) * d); gl.uniform1f(B.u.size, 0); gl.uniform1f(B.u.age, .1); gl.uniform3f(B.u.k1, ...PALE); gl.uniform3f(B.u.k2, ...PALE); gl.uniform1f(B.u.bright, .75 * on); gl.drawArrays(gl.POINTS, 0, 1); }
      }
      // the sky keeps going after the words settle
      if (T > 11.6) for (let n = Math.max(0, Math.floor((T - 11.6) / .75) - 5), e = Math.floor((T - 11.6) / .75); n <= e; n++) {
        const t0 = 11.6 + n * .75, x = (rnd(n) - .5) * asp * .86, y = n % 2 ? .87 + rnd(n + 9) * .07 : .4 + rnd(n + 9) * .07, k = HUES[Math.floor(rnd(n + 5) * 12)];
        rocket(t0, .8, x, y);
        if (n % 4 === 2) burst(heart, NH, t0 + .8, x * .8, y, .17 * S, PINK, WHITE, 2.4, 6, .015); else burst(ball, 300, t0 + .8, x, y, (.14 + .08 * rnd(n + 3)) * S, k, WHITE, 2.2, 6);
      }
      if (T > 7.6) {
        gl.useProgram(Wd.p); gl.uniform1f(Wd.u.asp, asp); gl.uniform1f(Wd.u.px, px); gl.uniform1f(Wd.u.time, T); gl.uniform1f(Wd.u.size, S);
        gl.uniform1f(Wd.u.ball, .15 * S * Math.min(1, (T - 7.6) / .8)); const lit = Math.min(1, (T - 7.6) / .8);
        const put = (buf, n, t0, y, k1, k2, spread) => {
          G.bind(Wd, buf, L); gl.uniform2f(Wd.u.o, 0, y); gl.uniform1f(Wd.u.age, T - t0); gl.uniform3f(Wd.u.k1, ...k1); gl.uniform3f(Wd.u.k2, ...k2);
          gl.uniform1f(Wd.u.spread, spread); gl.uniform1f(Wd.u.bright, lit * .8); gl.drawArrays(gl.POINTS, 0, n);
        };
        put(year, NY, 10.4, cy - .13 * S, GOLD, PALE, .3 * S); if (T > 8.4) put(hello, NW, 8.5, cy + .2 * S, WHITE, PALE, .05 * S);
      }
      G.end(u => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, city); gl.uniform1i(u.city, 2); gl.uniform1f(u.asp, asp); gl.uniform1f(u.sea, sea); gl.uniform1f(u.time, T); gl.uniform1f(u.cityH, .15); gl.uniform1f(u.flash, Math.min(1.2, flash)); });
      if (T > 11.8 && !told) { told = true; onSettled && onSettled(); }
    }, still);
    return { replay() { told = false; onReplay && onReplay(); player.restart(); } };
  };
}
