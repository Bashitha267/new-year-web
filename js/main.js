{
  const $ = s => document.querySelector(s), { memories, quotes, lastQuote, letter } = window.CONTENT;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const draw = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
  const debug = new URLSearchParams(location.search), num = k => debug.has(k) ? +debug.get(k) : undefined;

  // Countdown. Add ?now=2026-12-31T23:59:50+05:30 to the address to try another moment.
  const midnight = Date.parse('2027-01-01T00:00:00+05:30');
  const shift = debug.has('now') ? (Date.parse(debug.get('now').replace(' ', '+')) - Date.now() || 0) : 0;
  const spokes = Array.from({ length: 60 }, (_, i) => `<line y1="${i % 5 ? -96 : -90}" y2="-103" transform="rotate(${i * 6})" stroke-width="${i % 5 ? 2 : 4}"/>`).join('');
  $('#clock').innerHTML = `<g id="ticks" stroke="#ff4fa3" stroke-linecap="round">${spokes}</g><g stroke="#fff1e6" stroke-linecap="round"><line id="hh" y2="-48" stroke-width="6"/><line id="mm" y2="-76" stroke-width="4"/><line id="ss" y1="12" y2="-84" stroke="#ffc56b" stroke-width="2"/></g><circle r="5" fill="#ffc56b"/>`;
  const cells = ['days', 'hours', 'minutes', 'seconds'].map(n => { const b = el('b'), t = el('span'); return { n, b, t, box: el('div', {}, b, t) }; });
  $('#digits').append(...cells.map(c => c.box));
  const ticks = [...$('#ticks').children];
  const tick = () => {
    const now = Date.now() + shift, left = Math.ceil((midnight - now) / 1000), done = left <= 0;
    $('#before').hidden = done; $('#after').hidden = !done; if (done) return;
    const v = [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].map(Math.floor);
    cells.forEach((c, i) => { c.box.hidden = i === 0 && !v[0]; c.b.textContent = i ? String(v[i]).padStart(2, '0') : v[i]; c.t.textContent = v[i] === 1 ? c.n.slice(0, -1) : c.n; });
    const s = 86400 - left % 86400;
    $('#hh').setAttribute('transform', `rotate(${s / 120})`); $('#mm').setAttribute('transform', `rotate(${s / 10})`); $('#ss').setAttribute('transform', `rotate(${s % 60 * 6})`);
    ticks.forEach((t, i) => t.setAttribute('opacity', i <= s % 60 ? 1 : .28));
    setTimeout(tick, 1000 - (now % 1000) + 5);
  };
  tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() + shift >= midnight) tick(); });

  // Memories
  const bloom = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 25C10 20 5 28 3 36c9 1 17-2 21-11z" fill="#2f7d55"/><circle cx="24" cy="22" r="14" fill="#c9116b"/><path d="M11 20c2-10 22-13 26 0-4 11-22 12-26 0z" fill="#ff4fa3"/><path d="M16 20c1-7 14-8 16 0-2 7-14 7-16 0z" fill="#c9116b"/><path d="M20 20c1-4 8-4 9 0-1 4-8 4-9 0z" fill="#ffa3cd"/></svg>`;
  const all = memories.flatMap(m => m.photos.map(name => ({ m, name })));
  const photo = ({ m, name }, small) => el('img', { width: m.wide ? 1300 : 1125, height: m.wide ? 975 : 1500, alt: m.title, loading: 'lazy', decoding: 'async', src: `photos/${small ? 'small/' : ''}${name}.jpg` });
  const viewer = $('#viewer'), track = $('#track');
  const go = (i, smooth) => track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' });
  const here = () => Math.round(track.scrollLeft / track.clientWidth);
  const step = d => go(Math.min(all.length - 1, Math.max(0, here() + d)), true);
  const quote = (tag, text) => el(tag, { className: 'quote' }, ...text.split(' ').flatMap(w => [el('span', { textContent: w }), ' ']));
  memories.forEach((m, n) => {
    const set = el('div', { className: 'set' }), count = m.photos.length;
    // An odd set leads with one large photo. Two landscape photos are stacked. The rest sit in pairs.
    const large = k => (count % 2 && !k) || (m.wide && count < 3);
    all.forEach((p, i) => {
      if (p.m !== m) return;
      const b = el('button', { type: 'button', ariaLabel: `${m.title}: open photo ${i + 1} of ${all.length} full screen` }, photo(p, !large(m.photos.indexOf(p.name))));
      b.addEventListener('click', () => { viewer.showModal(); document.documentElement.style.overflow = 'hidden'; go(i); });
      set.append(el('div', { className: large(m.photos.indexOf(p.name)) ? 'cell large' : 'cell' }, b)); track.append(el('figure', {}, photo(p), el('figcaption', {}, el('b', { textContent: m.title }), m.caption)));
    });
    const li = el('li', {}, draw(bloom), el('h3', { textContent: m.title }), set, el('p', { textContent: m.caption }));
    if (m.date) li.querySelector('h3').after(el('time', { textContent: m.date }));
    $('#stem').append(li);
    for (const q of quotes) if (q.after === n + 1) $('#stem').append(quote('li', q.text));
  });
  $('#letter').prepend(quote('p', lastQuote));
  $('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1));
  $('#close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  viewer.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });

  // Letter: all the text is in place from the start, so nothing moves as it types.
  const chars = [];
  for (const [text, cls] of [[letter.greeting, 'hi'], ...letter.paragraphs.map(p => [p, '']), [letter.signature, 'bye']]) {
    const p = el('p', { className: cls, ariaLabel: text }), s = el('span', { ariaHidden: 'true' });
    for (const ch of text) { const c = el('i', { textContent: ch }); chars.push(c); s.append(c); }
    p.setAttribute('role', 'text'); p.append(s); $('#paper').append(p);
  }
  let shown = 0; const show = n => { while (shown < Math.min(n, chars.length)) chars[shown++].className = 'on'; };
  if (calm) show(1e9); else {
    const seen = new IntersectionObserver(e => {
      if (!e.some(x => x.isIntersecting)) return; seen.disconnect(); const t0 = performance.now();
      const type = t => { show((t - t0) / 38); if (shown < chars.length) requestAnimationFrame(type); }; requestAnimationFrame(type);
    }, { rootMargin: '0px 0px -30% 0px' });
    seen.observe($('#paper')); $('#paper').addEventListener('click', () => show(1e9));
  }

  // Scroll animations. Each item gets --p, from 0 as it enters the screen to 1 once it is in place.
  if (!calm) {
    document.documentElement.classList.add('moving');
    const clamp = x => Math.min(1, Math.max(0, x)), stem = $('#stem'), hero = $('#hero');
    const items = [...document.querySelectorAll('#stem > li:not(.quote), .cell, #letter')].map(n => ({ n, p: -1 }));
    const lines = [...document.querySelectorAll('.quote')].map(n => ({ n, words: [...n.children], lit: -1 }));
    let queued = false;
    const update = () => {
      queued = false; const H = innerHeight, box = n => n.getBoundingClientRect();
      const ps = items.map(({ n }) => clamp((H * .98 - box(n).top) / (H * .42)));
      const ls = lines.map(({ n, words }) => { const r = box(n); return Math.round(clamp((H * .86 - r.top) / (H * .3 + r.height)) * words.length); });
      const sr = box(stem), grow = clamp((H * .72 - sr.top) / sr.height), up = clamp(-box(hero).top / H);
      items.forEach((it, i) => { if (it.p !== ps[i]) it.n.style.setProperty('--p', (it.p = ps[i]).toFixed(3)); });
      lines.forEach((l, i) => { if (l.lit !== ls[i]) { l.lit = ls[i]; l.words.forEach((w, k) => w.classList.toggle('lit', k < l.lit)); } });
      stem.style.setProperty('--grow', grow.toFixed(4)); hero.style.setProperty('--up', up.toFixed(3));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); update();
  }

  // Rose and fireworks
  const end = $('#end'), settle = () => end.classList.add('on');
  const fonts = Promise.race([Promise.all(['400 40px "Oleo Script"', '700 40px "Oleo Script"'].map(f => document.fonts.load(f, 'Happy2027'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  fonts.then(() => {
    try { startRose($('#rose'), num('rose') ?? (calm ? 14 : undefined)); } catch (e) { console.error(e); $('#rose').style.background = 'radial-gradient(circle,#a51360,#0c030a 65%)'; }
    try {
      const sky = startFireworks($('#sky'), { still: num('sky') ?? (calm ? 13.6 : undefined), onSettled: settle, onReplay: () => end.classList.remove('on') });
      if (calm) $('#again').hidden = true;
      $('#again').addEventListener('click', sky.replay);
    } catch (e) { console.error(e); settle(); $('#again').hidden = true; $('#finale').style.background = 'linear-gradient(#0c040e,#4b0d35)'; $('#end').prepend(el('h2', { textContent: 'Happy New Year 2027' })); }
  });
}
