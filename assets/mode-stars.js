/* Режим «Звездопад»: с вечернего неба падают звёзды со средствами связи,
   верная звезда зажигает созвездие между предложениями */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const mark = (s, a, b) => esc(s).replace(/\[/g, a).replace(/\]/g, b);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* пятиконечная звезда со скруглёнными лучами: путь вокруг нуля */
const starPath = (r, k = .5) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(2) + ' ' + (Math.sin(a) * q).toFixed(2); } return d + 'Z'; };
const NS = 'http://www.w3.org/2000/svg';
const STAR = `<svg viewBox="-26 -26 52 52" aria-hidden="true"><path d="${starPath(19, .56)}" fill="#E9A23B" stroke="#FBE0B4" stroke-width="5" stroke-linejoin="round"/><path d="M-8 -5a9 9 0 017 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>`;
/* созвездие Сова: точки и линии, загорается по ходу раунда */
const OWL = [[.2, .06], [.34, .2], [.5, .24], [.66, .2], [.8, .06], [.86, .42], [.94, .7], [.7, .92], [.5, 1], [.3, .92], [.06, .7], [.14, .42], [.38, .4], [.62, .4], [.5, .52]];
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [12, 14], [14, 13]];

window.MODE = {
  help: 'Поймай звезду с верным ответом',
  mapHint: 'Выбери участок неба и лови звёзды',
  dom: true,
  icon(done) {
    const at = [[32, 46], [60, 28], [86, 50]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="36" ry="5" fill="#F3DCD2"/><circle cx="59" cy="58" r="48" fill="#8E4A66"/><path d="M14 74a48 48 0 0090 0c-18-14-30-2-45-2s-28-12-45 2z" fill="#F0A070"/><path d="M20 86a48 48 0 0078 0c-16-10-26-4-39-4s-25-6-39 4z" fill="#7C1631"/>
      <path d="M32 46L60 28l26 22" fill="none" stroke="#F3B7B4" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/>
      ${at.map(([x, y], i) => `<path transform="translate(${x} ${y})" d="${starPath(done[i] ? 12 : 10, .56)}" fill="${done[i] ? '#E9A23B' : '#B98098'}" stroke="${done[i] ? '#FBE0B4' : '#B98098'}" stroke-width="3" stroke-linejoin="round"/>`).join('')}</svg>`;
  },
  css: `
    #play .icon{background:#FDF8EF}
    #play .bar .progress{background:#C98F97}
    #play .bar .progress i{background:#FBE0B4}
    #play .word-zone{background:#FDF8EF;border-radius:22px;width:calc(100% - 20px);max-width:800px;margin:4px auto 0;padding:11px 14px 7px;min-height:104px;box-shadow:0 6px 24px rgba(67,19,34,.22)}
    #word{width:100%}
    .st-q{display:block;color:var(--wine);font-size:16px;line-height:1.2;margin-bottom:5px}
    .st-s{display:block;line-height:1.34;text-wrap:pretty}
    .st-s+.st-s{margin-top:.32em}
    .st-s i{font-style:normal;border-radius:.25em;transition:background .4s,color .4s,box-shadow .4s}
    .lit .st-s i{background:#FBE0B4;box-shadow:0 0 0 .1em #FBE0B4;color:var(--deep)}
    .st{position:relative;min-height:100%;height:100%;overflow:hidden}
    .st-b{position:absolute;left:0;top:0;width:var(--w,168px);margin-left:calc(var(--w,168px) / -2);display:flex;flex-direction:column;align-items:center;padding:0 0 4px;will-change:transform;transition:filter .3s}
    .st-b svg{width:54px;height:54px;flex:none;filter:drop-shadow(0 0 7px rgba(251,224,180,.75))}
    .st-b span{margin-top:-9px;background:#FDF8EF;color:var(--ink);font-weight:800;font-size:16px;line-height:1.14;padding:6px 10px 7px;border-radius:14px;box-shadow:0 3px 12px rgba(67,19,34,.25);max-width:100%;text-wrap:balance}
    .st-b.yes span{box-shadow:0 0 0 3px var(--leaf-dark)}
    .st-b.no{filter:grayscale(.85)}
    .st-b:focus-visible{outline-offset:0}
    #st-over{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;overflow:visible}
    @media(min-width:760px){.st-q{font-size:19px}.st-b{--w:210px}.st-b svg{width:68px;height:68px}.st-b span{font-size:18px;padding:8px 14px 9px}}
  `,
  prompt: d => `<span class="st-q">${esc(d.q)}</span><span class="st-s">${mark(d.s1, '<i>', '</i>')}</span><span class="st-s">${mark(d.s2, '<i>', '</i>')}</span>`,
  solution: d => `${mark(d.s1, '<em>', '</em>')} ${mark(d.s2, '<em>', '</em>')}<br>Ответ: <em>${esc(d.a[0] === d.a[0].toUpperCase() && !/слово/.test(d.q) ? d.a.toLowerCase() : d.a)}</em>`,
  check(d) {
    if (!d.o || d.o.length < 2 || new Set(d.o).size !== d.o.length) return 'плохие варианты';
    if (!d.o.includes(d.a)) return 'ответа нет среди вариантов: ' + d.a;
    if (!/\[[^\]]+\]/.test(d.s2)) return 'не отмечен крючок';
    for (const s of [d.s1, d.s2]) { if ((s.match(/\[/g) || []).length !== (s.match(/\]/g) || []).length) return 'непарная скобка'; if (!/[.!?»]\]?$/.test(s)) return 'нет точки: ' + s; }
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), box = api.layer, play = document.getElementById('play'), word = document.getElementById('word');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { back: pic('back'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, stars = [], sky = null, open = false;
    let todo = [], bits = [], fly = null, link = null, over = null, left = 0, limit = 0, shown = 0, y0 = 0, shoot = null;
    const owl = { pose: 'back', hop: 0, swing: 0, x: 0 };
    const dust = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.pow(Math.random(), 1.5), r: .6 + Math.random() * 1.3, s: Math.random() * 6 }));
    const later = (s, fn) => todo.push([time + s, fn]);

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (stars.length) layout();
    }
    const origin = () => play.getBoundingClientRect();
    const wide = () => W > 760;
    const layerTop = () => box.getBoundingClientRect().top - origin().top;
    const layerH = () => Math.max(200, H - layerTop());

    function begin() {
      todo = []; bits = []; stars = []; fly = link = shoot = null; time = 0; prev = 0; open = false; shown = 0; y0 = 0;
      owl.pose = 'back'; owl.hop = owl.swing = 0; box.innerHTML = ''; word.classList.remove('lit');
      if (!over) { over = document.createElementNS(NS, 'svg'); over.id = 'st-over'; }
      over.innerHTML = ''; play.append(over);
      resize(); owl.x = W * .5;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); todo = []; stars = []; open = false; box.innerHTML = ''; if (over) over.remove(); word.classList.remove('lit'); }

    function ask(n) {
      q = n; const d = q.data;
      word.classList.remove('lit'); over.innerHTML = ''; fly = link = null; owl.pose = 'back';
      box.innerHTML = '<div class="st"></div>'; sky = box.firstChild; box.scrollTop = 0;
      stars = shuffle(d.o.slice()).map((text, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'st-b'; b.innerHTML = `${STAR}<span>${esc(text)}</span>`;
        b.onclick = () => choose(stars.find(s => s.el === b)); sky.append(b);
        return { text, el: b, i, x: 0, y: -200, a: 0, seed: Math.random() * 6, state: '', t: 0, spin: 0 };
      });
      layout(); born();
      limit = q.level === 2 && !api.calm ? 20 + (d.s1.length + d.s2.length) / 10 : 0; left = limit;
      open = true;
    }
    let born0 = 0; const born = () => { born0 = time; };

    /* где висят или падают звёзды */
    let G = {};
    function layout() {
      if (!sky) return;
      const n = stars.length, w = wide() ? 210 : Math.min(172, W / 2 - 12), room = layerH();
      sky.style.setProperty('--w', w + 'px');
      const h = Math.max(...stars.map(s => s.el.offsetHeight || 90)), rows = wide() ? 1 : Math.ceil(n / 2);
      const zone = Math.max(62, Math.min(150, room - rows * (h + 14) - 10));        // низ неба оставлен совёнку
      G = { n, w, h, rows, zone, sky: room - zone, span: Math.min(W, 980) };
      G.cycle = wide() ? G.sky + h * .6 : Math.max(G.sky + h * .5, n / 2 * (h + 12));
    }
    function place(s, dt) {
      const still = q.level === 0 || api.calm, mid = W / 2, off = Math.min(W * .25, 190);
      const age = Math.max(0, time - born0 - (still ? (G.n - 1 - s.i) * .26 : 0));   // нижние звёзды идут первыми
      let x, y, a = 1;
      if (still) {                                              // лёгкий уровень: звезда опустилась и ждёт
        const row = wide() ? 0 : s.i / 2 | 0, alone = !wide() && G.n % 2 && s.i === G.n - 1;
        x = wide() ? mid + (s.i - (G.n - 1) / 2) * (G.span / G.n) : alone ? mid : mid + (s.i % 2 ? off : -off);
        const free = Math.max(0, G.sky - G.rows * G.h), gap = Math.min(40, free / (G.rows + 1)), drop = wide() ? Math.max(20, (G.sky - G.h) * .42) + (s.i % 2 ? 34 : 0) : gap + row * (G.h + gap) + (s.i % 2 && !alone ? Math.min(16, gap * .6) : 0);
        const k = Math.min(1, age / 1.1), e = 1 - Math.pow(1 - k, 3);
        y = -G.h + (drop + G.h) * e + (api.calm ? 0 : Math.sin(time * 1.3 + s.seed) * 4); a = Math.min(1, age * 3);
      } else {                                                  // дальше звёзды медленно падают по кругу
        const v = (q.level === 1 ? 17 : 27) * (wide() ? 1.5 : 1), start = G.sky * .16 + G.h;
        const run = age * v + start * Math.min(1, age * 1.5) + (G.n - 1 - s.i) * G.cycle / G.n, pass = Math.floor(run / G.cycle);
        y = run % G.cycle - G.h;
        const order = pass * G.n + s.i;
        x = wide() ? mid + (s.i - (G.n - 1) / 2) * (G.span / G.n) : mid + (order % 2 ? off : -off);
        x += Math.sin(time * .8 + s.seed) * Math.min(5, off * .04);
        const bottom = G.sky - G.h * .55;
        a = Math.min(1, age * 2.5, Math.max(0, (bottom + 40 - y) / 40), Math.max(0, (y + G.h) / 40));
      }
      s.x = x; s.y = y; s.a = a;
    }

    function choose(s) {
      if (!open || !s || s.state) return false;
      open = false; const d = q.data, ok = s.text === d.a;
      api.mark(ok); owl.swing = 1; owl.pose = ok ? 'joy' : 'wave'; owl.hop = ok ? 1 : .4;
      const r = s.el.querySelector('svg').getBoundingClientRect(), o = origin(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height / 2;
      stars.forEach(t => { t.state = t === s ? (ok ? 'caught' : 'fall') : t.text === d.a ? 'show' : 'fade'; t.t = 0; });
      if (ok) {
        s.el.classList.add('yes'); s.el.querySelector('svg').style.visibility = 'hidden';
        word.classList.add('lit'); burst(x, y, 20);
        fly = { x, y, t: 0, dur: api.calm ? .2 : .6, node: star(13) };
        later(api.calm ? .25 : .65, () => { const last = Math.round(api.progress() * total()) + 1 >= total(); if (last) shoot = { t: 0 }; api.done((last ? 1800 : 1300) + (d.h || '').length * 18); });
      } else {
        s.el.classList.add('no'); const good = stars.find(t => t.text === d.a); if (good) good.el.classList.add('yes');
        later(1.1, () => api.done());
      }
      return true;
    }
    const total = () => window.GAME ? GAME.state().total || 8 : 8;
    function sunset() {                                          // время вышло: звёзды взойдут снова, без штрафа
      api.note('Звёзды закатились, сейчас взойдут снова');
      shuffle(stars).forEach((s, i) => { s.i = i; }); born(); limit *= 1.4; left = limit;
    }
    function key(k) { const i = k ? '1234'.indexOf(k) : -1; if (i < 0 || !open) return false; return choose(stars.slice().sort((a, b) => a.i - b.i)[i]); }
    function auto(ok) { return choose(stars.find(s => (s.text === q.data.a) === ok)); }

    /* ---------- созвездие поверх текста ---------- */
    function star(r) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', starPath(r, .5)); p.setAttribute('fill', '#E9A23B'); p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', '2.500'); p.setAttribute('stroke-linejoin', 'round'); over.append(p); return p; }
    function points() {
      const o = origin(), out = [], rows = [...word.querySelectorAll('.st-s')];
      const at = r => [r.left - o.left + r.width / 2, r.top - o.top - 1];
      rows.forEach((row, i) => {
        const m = [...row.querySelectorAll('i')];
        if (!m.length && !i) { const g = document.createRange(); g.selectNodeContents(row); const r = [...g.getClientRects()].pop(); if (r) out.push([r.right - o.left + 5, r.top - o.top + r.height / 2]); }
        m.forEach(e => { const r = e.getClientRects()[0]; if (r) out.push(r.width > W * .5 ? [r.left - o.left - 2, r.top - o.top + r.height / 2] : at(r)); });
      });
      return out;
    }
    function constellation() {
      link = { t: 0, line: document.createElementNS(NS, 'polyline'), nodes: [] };
      link.line.setAttribute('fill', 'none'); link.line.setAttribute('stroke', '#E9A23B'); link.line.setAttribute('stroke-width', '3'); link.line.setAttribute('stroke-linecap', 'round'); link.line.setAttribute('stroke-dasharray', '.1 7');
      over.append(link.line); link.nodes = points().map(() => star(8));
    }
    function drawLink(dt) {
      link.t = Math.min(1.4, link.t + dt * 2.2); const p = points(); if (!p.length) return;
      const k = Math.min(1, link.t) * (p.length - 1), n = Math.floor(k), part = p.slice(0, n + 1);
      if (n < p.length - 1) part.push([p[n][0] + (p[n + 1][0] - p[n][0]) * (k - n), p[n][1] + (p[n + 1][1] - p[n][1]) * (k - n)]);
      link.line.setAttribute('points', part.map(a => a.map(v => v.toFixed(1)).join(',')).join(' '));
      link.nodes.forEach((s, i) => { if (!p[i]) return; const z = Math.max(0, Math.min(1, (link.t * (p.length - 1) - i + .5) * 2)) * (1 + (api.calm ? 0 : Math.sin(time * 4 + i) * .1)); s.setAttribute('transform', `translate(${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)}) scale(${z.toFixed(2)})`); });
    }

    function burst(x, y, n) { if (api.calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 170; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: 2 + Math.random() * 4, col: ['#FBE0B4', '#E9A23B', '#fff', '#F3B7B4'][i % 4] }); } }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      for (const t of todo.filter(t => t[0] <= time)) { todo.splice(todo.indexOf(t), 1); t[1](); }
      owl.hop = Math.max(0, owl.hop - dt * 1.6); owl.swing = Math.max(0, owl.swing - dt * 1.7);
      shown += (api.progress() - shown) * Math.min(1, dt * 2);
      if (open && limit) { left -= dt; if (left <= 0) sunset(); }
      stars.forEach(s => {
        s.t += dt;
        if (!s.state) place(s, dt);
        else if (s.state === 'fade') s.a = Math.max(0, s.a - dt * 3);
        else if (s.state === 'fall') { s.y += dt * 60 * s.t; s.spin = Math.sin(s.t * 14) * 6 * Math.max(0, 1 - s.t); s.a = Math.max(.0, 1 - Math.max(0, s.t - .6) * 2); }
        else if (s.state === 'caught') { s.a = 1; s.y = Math.max(4, Math.min(s.y, G.sky - G.h)); }
        else if (s.state === 'show') { s.a = Math.min(1, s.a + dt * 5); s.y += (Math.max(6, Math.min(s.y, G.sky - G.h)) - s.y) * Math.min(1, dt * 8); s.spin = 0; }
        s.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) rotate(${s.spin.toFixed(1)}deg)${s.state === 'show' ? ` scale(${(1 + Math.sin(Math.min(1, s.t * 2) * Math.PI) * .12).toFixed(3)})` : ''}`;
        s.el.style.opacity = s.a.toFixed(2); s.el.style.pointerEvents = s.a < .3 || s.state ? 'none' : 'auto';
      });
      const aim = stars.find(s => s.state === 'caught' || s.state === 'fall');
      const rest = W * .5, to = aim ? Math.max(W / 2 - 300, Math.min(W / 2 + 300, aim.x)) : rest + (api.calm ? 0 : Math.sin(time * .5) * Math.min(60, W * .1));
      owl.x += (to - owl.x) * Math.min(1, dt * (aim ? 6 : 2));
      if (fly) {
        fly.t += dt / fly.dur; const p = points(), z = p[p.length - 1] || [W / 2, 120], t = Math.min(1, fly.t), e = t * t * (3 - 2 * t);
        fly.node.setAttribute('transform', `translate(${(fly.x + (z[0] - fly.x) * e + Math.sin(t * Math.PI) * 40).toFixed(1)} ${(fly.y + (z[1] - fly.y) * e).toFixed(1)}) rotate(${(t * 360).toFixed(0)}) scale(${(1.7 - t).toFixed(2)})`);
        if (fly.t >= 1) { fly.node.remove(); fly = null; constellation(); }
      }
      if (link) drawLink(dt);
      if (shoot) shoot.t += dt;
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 120 * dt; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#6B2A55'); g.addColorStop(.3, '#9C4A64'); g.addColorStop(.58, '#E08E77'); g.addColorStop(.8, '#F7C6A6'); g.addColorStop(1, '#FBE6DF');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      dust.forEach(s => { c.globalAlpha = (.35 + (api.calm ? .2 : Math.sin(time * 1.5 + s.s) * .3)) * (1 - s.y); c.fillStyle = '#FDF8EF'; c.beginPath(); c.arc(s.x * W, s.y * H * .62, s.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      const t = api.top() - origin().top; y0 += (t - y0) * (y0 ? .12 : 1);
      if (limit) sun(open ? left / limit : .5);
      picture(); comet();
      hill(H - 34, 20, 150, .9, '#C26A66'); hill(H - 20, 16, 110, 2.4, '#9A3350');
      owlet();
      hill(H - 2, 8, 90, 4, '#7C1631');
      bits.forEach(b => { c.globalAlpha = 1 - b.t / .9; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    /* на сложном уровне время показывает солнце: сядет за холм, и звёзды взойдут заново */
    let low = 1;
    function sun(k) {
      low += (k - low) * .06; const r = Math.min(34, W * .075), x = W / 2 + Math.min(W * .4, 420), y = H - 20 + r - low * Math.min((H - y0) * .5, 240);
      c.fillStyle = 'rgba(251,224,180,.28)'; c.beginPath(); c.arc(x, y, r * 1.45, 0, 7); c.fill();
      c.fillStyle = '#FBE0B4'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    function hill(y, amp, len, seed, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H + 2); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y - Math.sin(x / len + seed) * amp - Math.sin(x / len * .43 + seed) * amp * .6); c.lineTo(W, H + 2); c.fill(); }
    /* созвездие Сова на фоне */
    function picture() {
      const h = Math.max(90, (H - y0) * .62), w = Math.min(h * .86, W * .62), x0 = W / 2 - w / 2, top = y0 + (H - y0) * .1, lit = shown * OWL.length + .01;
      const at = i => [x0 + OWL[i][0] * w, top + OWL[i][1] * h];
      c.lineCap = 'round'; c.lineWidth = 1.5;
      EDGES.forEach(([a, b]) => { const on = a < lit && b < lit; c.strokeStyle = on ? 'rgba(251,224,180,.75)' : 'rgba(253,248,239,.16)'; const p = at(a), z = at(b); c.beginPath(); c.moveTo(...p); c.lineTo(...z); c.stroke(); });
      OWL.forEach((_, i) => { const p = at(i), on = i < lit; c.fillStyle = on ? '#FBE0B4' : 'rgba(253,248,239,.32)'; c.beginPath(); c.arc(p[0], p[1], on ? 4 : 2.2, 0, 7); c.fill(); });
    }
    function comet() {
      if (!shoot || api.calm) return;
      for (let i = 0; i < 5; i++) { const t = shoot.t * 1.1 - i * .22; if (t < 0 || t > 1) continue; const x = W * (1.05 - t * 1.1) + i * 26, y = y0 + (H - y0) * (.05 + i * .13 + t * .34); const g = c.createLinearGradient(x, y, x + 90, y - 34); g.addColorStop(0, 'rgba(251,224,180,1)'); g.addColorStop(1, 'rgba(251,224,180,0)'); c.strokeStyle = g; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 34); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    }
    /* совёнок с сачком на холме */
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = Math.max(66, Math.min(150, (G.zone || 90) * .98)), w = h * p.width / p.height, hop = Math.sin(Math.min(1, owl.hop) * Math.PI) * h * .25, y = H - 12 - hop;
      const b = api.calm ? 0 : Math.sin(time * 2.2) * .012, side = w * .42, sw = Math.sin(Math.min(1, owl.swing) * Math.PI);
      c.save(); c.translate(owl.x + side, y - h * .34); c.rotate(.5 - sw * 1.15 + (api.calm ? 0 : Math.sin(time * 1.4) * .04)); net(h); c.restore();
      c.save(); c.translate(owl.x, y); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    function net(h) {
      const l = h * .72, r = h * .2; c.lineCap = 'round';
      c.strokeStyle = '#8A5B3F'; c.lineWidth = Math.max(3, h * .045); c.beginPath(); c.moveTo(0, h * .16); c.lineTo(0, -l); c.stroke();
      c.fillStyle = 'rgba(253,248,239,.35)'; c.strokeStyle = 'rgba(253,248,239,.85)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-r, -l - r * .5); c.quadraticCurveTo(r * .2, -l + r * 2.1, r, -l - r * .5); c.fill(); c.stroke();
      c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(i * r * .5, -l - r * .3); c.lineTo(i * r * .18 + r * .15, -l + r * .62); } c.moveTo(-r * .7, -l + r * .05); c.lineTo(r * .8, -l + r * .05); c.stroke();
      c.strokeStyle = '#FBE0B4'; c.lineWidth = Math.max(2.5, h * .035); c.beginPath(); c.ellipse(0, -l - r * .5, r, r * .42, 0, 0, 7); c.stroke();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
