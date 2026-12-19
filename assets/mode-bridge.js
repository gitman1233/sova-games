/* Режим «Мост»: в мосту не хватает доски, ученик выбирает доску с нужным словом */
window.MODE = {
  help: 'Нажми на доску с подходящим словом',
  mapHint: 'Выбери мост и помоги совёнку перейти реку',
  dom: true,
  css: `
.br-k{display:block;font-size:15px;font-weight:800;color:var(--wine);margin-bottom:4px;line-height:1.2}
.br-t{display:block;max-width:700px;margin:auto;font-weight:700;line-height:1.34;text-wrap:pretty}
.br-t .gap{min-width:3.6em;height:auto;min-height:1.3em;line-height:1.3em;padding:0 .4em;font-weight:800}
.br-n{white-space:nowrap}
.br-box{position:absolute;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:0 14px;max-width:860px;margin:auto}
.br-p{flex:0 1 calc(50% - 5px);min-height:54px;padding:6px 18px;border-radius:12px;font-weight:800;font-size:18px;line-height:1.15;color:#431322;background:linear-gradient(#E9C39A,#D6A273 70%,#C48D5E);box-shadow:inset 0 0 0 2px #9B6A4C,0 5px 0 #8A5B3F,0 9px 14px rgba(67,19,34,.18);position:relative;animation:br-bob 3.2s ease-in-out infinite;transition:opacity .35s}
.br-p:before,.br-p:after{content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:#8A5B3F}
.br-p:before{left:7px}.br-p:after{right:7px}
.br-p:nth-child(2n){animation-delay:-1.1s}.br-p:nth-child(3n){animation-delay:-2.2s}
.br-box.in .br-p{animation:br-in .5s var(--ease) both,br-bob 3.2s .5s ease-in-out infinite}
.br-box.gone .br-p{opacity:0;pointer-events:none}
.br-box.drift .br-p{animation:none;transform:translateX(110vw) rotate(8deg);transition:transform .8s ease-in;pointer-events:none}
@keyframes br-bob{50%{transform:translateY(-5px) rotate(.8deg)}}
@keyframes br-in{from{transform:translateX(-60vw) rotate(-6deg);opacity:0}}
@media(max-width:389px){.br-p{padding:6px 11px}.br-p:before{left:3px}.br-p:after{right:3px}}
@media(min-width:700px){.br-p{flex:0 1 190px;font-size:20px}.br-k{font-size:17px}}
@media(prefers-reduced-motion:reduce){.br-box .br-p,.br-box.in .br-p{animation:none!important}}
@media(prefers-reduced-motion:reduce){.word-zone,.word-zone *{transition:none!important}}`,
  icon(done) {
    const at = [[34, 60], [59, 64], [84, 60]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="40" ry="5" fill="#F3DCD2"/><path d="M14 78h90v14c0 8-6 14-14 14H28c-8 0-14-6-14-14z" fill="#B9D3CA"/><path d="M28 88q8-5 16 0t16 0 16 0 16 0" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M6 58h16c4 16 2 30-4 44-8-4-12-12-12-22zM112 58H96c-4 16-2 30 4 44 8-4 12-12 12-22z" fill="#A9785A"/><path d="M4 54q10-6 20 0v8H4zM94 54q10-6 20 0v8H94z" fill="#86A570"/><path d="M20 30q39 34 78 0" fill="none" stroke="#8A5B3F" stroke-width="3.500"/><path d="M20 26v34M98 26v34" stroke="#8A5B3F" stroke-width="6" stroke-linecap="round"/><path d="M46 44v16M72 44v16" stroke="#8A5B3F" stroke-width="2.500"/>${at.map(([x, y], i) => `<rect x="${x - 11}" y="${y - 6}" width="22" height="12" rx="4" fill="${done[i] ? '#A3203F' : '#EBD3BC'}" stroke="${done[i] ? '#7C1631' : '#C4967A'}" stroke-width="2"/>`).join('')}</svg>`;
  },

  /* текст задания: в фигурных скобках верное слово */
  right: d => d.t.match(/\{([^}]*)\}/)[1],
  prompt(d) {
    const [a, b] = d.t.split(/\{[^}]*\}/), mark = b.match(/^[^\sа-яё]*/i)[0];          // знак препинания не отрываем от пропуска
    return `<span class="br-k">${d.k || ''}</span><span class="br-t">${a}<span class="br-n"><span class="gap now">&nbsp;</span>${mark}</span>${b.slice(mark.length)}</span>`;
  },
  solution: d => d.t.replace(/\{([^}]*)\}/, '<em>$1</em>'),
  check(d) {
    const m = d.t.match(/\{[^}]*\}/g);
    if (!m || m.length !== 1) return 'нужен ровно один пропуск';
    const a = this.right(d).toLowerCase(), v = d.v.split('/');
    if (v.includes(a)) return 'верный ответ среди обманок: ' + a;
    if (v.length < 2 || v.length > 3 || new Set(v).size !== v.length) return 'нужно 2–3 разные обманки';
    if (!d.k) return 'не указано, что искать';
    if (d.t.length > 230) return 'текст длиннее 230 знаков: ' + d.t.length;
    if (/ {2}| [,.]/.test(d.t)) return 'лишний пробел';
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), right = MODE.right;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), books: pic('books') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, box = null, opts = [], picked = null;
    let seg = 0, cam = 0, walk = null, fly = null, crack = null, placed = {}, bits = [], rings = [], left = 0, limit = 0, dip = 0;
    let topY = 0, deck = 0, owlH = 100, water = 0, later = [], G = {};
    const owl = { x: 0, lift: 0, squash: 0, pose: 'think' };
    const clouds = Array.from({ length: 8 }, (_, i) => ({ x: i / 8 + Math.random() * .08, y: Math.random(), s: .5 + Math.random() * .7 }));
    const wait = (f, ms) => later.push(setTimeout(f, ms));

    /* размеры: edge — край левого берега, L — длина моста, S — шаг до следующей реки */
    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      const wide = W > 700, L = wide ? Math.min(560, W * .44) : W * .56, edge = wide ? W / 2 - L / 2 : W * .25;
      G = { wide, L, edge, S: wide ? W * .92 : W * .96, stand: edge - (wide ? 96 : W * .115), hole: Math.max(112, Math.min(200, L * .42)) };
      if (q) { fit(); deck = goal(); }
      if (!walk) { owl.x = seg * G.S + G.stand; cam = seg * G.S; }
    }
    let base = 0;
    function fit() {
      const t = api.top(), low = box ? box.getBoundingClientRect().top - canvas.getBoundingClientRect().top : H - 80, free = Math.max(150, low - t);
      owlH = Math.max(64, Math.min(G.wide ? 150 : 120, free * .46));
      base = t + Math.max(owlH + 12, Math.min(free * .66, free - 74)); water = Math.max(26, Math.min(62, free * .17));
    }
    const goal = () => Math.max(base, api.top() + owlH + 12);     // подсказка стала длиннее — мост чуть опускается
    const sag = u => Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * (G.wide ? 14 : 9);
    function groundAt(x) {                                        // высота дороги под совёнком
      const i = Math.floor((x - G.edge + G.S * .1) / G.S), u = (x - i * G.S - G.edge) / G.L;
      return u > 0 && u < 1 ? deck + sag(u) : deck;
    }

    function begin() {
      later.forEach(clearTimeout); later = []; q = null; box = null; seg = 0; cam = 0; walk = fly = crack = null; placed = {}; bits = []; rings = []; time = 0;
      resize(); owl.x = G.stand; owl.pose = 'think'; owl.lift = owl.squash = 0; deck = H * .6; topY = api.top();
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); later.forEach(clearTimeout); later = []; api.layer.innerHTML = ''; box = null; opts = []; q = null; }

    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function planks() {
      const a = right(q.data).toLowerCase();
      opts = shuffle([a, ...q.data.v.split('/')]); picked = null;
      api.layer.innerHTML = ''; box = document.createElement('div'); box.className = 'br-box in';
      opts.forEach(o => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'br-p'; b.textContent = o;
        b.onclick = () => choose(o); box.append(b);
      });
      api.layer.append(box); api.layer.scrollTop = 0;
    }
    function ask(n) {
      const first = !q; q = n;
      if (walk) arrive();
      owl.pose = 'think'; owl.squash = .5; planks(); fit(); if (first) deck = goal();
      limit = n.level === 2 && !api.calm ? 18 + n.data.t.length / 9 : 0; left = limit;
    }
    function timeout() {                                          // течение унесло доски: то же задание, без штрафа
      limit = 0; api.note('Течение унесло доски, лови новые');
      const old = box; old.classList.remove('in'); picked = 'x'; requestAnimationFrame(() => old.classList.add('drift'));
      wait(() => { if (!q) return; planks(); limit = left = 22 + q.data.t.length / 8; }, 850);
    }

    function choose(o) {
      if (picked || api.isBusy() || !q) return;
      picked = o; limit = 0;
      const b = [...box.children][opts.indexOf(o)], r = b.getBoundingClientRect(), k = canvas.getBoundingClientRect(), ok = o === right(q.data).toLowerCase();
      api.isBusy(); b.style.visibility = 'hidden'; box.classList.remove('in'); box.classList.add('gone'); b.style.transition = 'none';
      rings.push({ x: r.left + r.width / 2 + cam, y: r.top - k.top + r.height / 2, t: 0 });
      fly = { o, ok, t: 0, x: r.left - k.left + r.width / 2, y: r.top - k.top + r.height / 2, w: r.width, h: r.height };
    }
    function land() {
      const { o, ok } = fly, x = G.edge + G.L / 2; fly = null;
      api.mark(ok); dip = 1; show(ok);
      if (ok) {
        placed[seg] = o; owl.pose = 'joy'; owl.squash = 1;
        burst(x + seg * G.S, deck + sag(.5), ['#E9A23B', '#A3203F', '#F3B7B4', '#86A570'], 24);
        wait(() => { walk = { t: 0, from: owl.x, dur: api.calm ? 1.2 : 1.9 }; owl.pose = 'books'; }, 380);
        api.done(2500);
      } else {
        owl.pose = 'wave'; owl.squash = 1;
        crack = { o, t: 0, x: x + seg * G.S, y: deck + sag(.5), splash: false };
        wait(() => api.done(), api.calm ? 500 : 1250);
      }
    }
    function show() {                                             // верное слово встаёт в текст
      const g = document.querySelector('#word .gap'); if (!g) return;
      g.textContent = right(q.data); g.className = 'gap ok';
    }
    function arrive() { walk = null; seg++; owl.x = seg * G.S + G.stand; owl.lift = 0; cam = seg * G.S; delete placed[seg - 3]; }
    function burst(x, y, cols, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 70 + Math.random() * 190; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, r: 3 + Math.random() * 4, col: cols[i % cols.length] }); }
    }
    function key(k) {
      if (!box || picked) return false;
      const n = +k;
      if (n >= 1 && n <= opts.length) { choose(opts[n - 1]); return true; }
      if (opts.includes(k)) { choose(k); return true; }
      const d = { arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1 }[k];
      if (!d) return false;
      const all = [...box.children], i = all.indexOf(document.activeElement);
      all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length].focus({ preventScroll: true }); return true;
    }
    function auto(ok) { const a = right(q.data).toLowerCase(); choose(ok ? a : opts.find(o => o !== a)); }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      topY += (api.top() - topY) * Math.min(1, dt * 8);
      if (q) deck += (goal() - deck) * Math.min(1, dt * 6);
      dip = Math.max(0, dip - dt * 2.4); owl.squash = Math.max(0, owl.squash - dt * 4);
      if (limit) { left -= dt; if (left <= 0) timeout(); }
      if (fly) { fly.t += dt / (api.calm ? .25 : .5); if (fly.t >= 1) land(); }
      if (walk) {
        walk.t += dt / walk.dur; const t = Math.min(1, walk.t), e = t * t * (3 - 2 * t);
        owl.x = walk.from + (seg + 1) * G.S * t + (G.stand - walk.from) * t;
        owl.lift = api.calm ? 0 : Math.abs(Math.sin(t * Math.PI * 7)) * 13;
        cam = (seg + e) * G.S;
        if (t >= 1) arrive();
      }
      if (crack) { crack.t += dt; if (crack.t > .62 && !crack.splash) { crack.splash = true; burst(crack.x, deck + water, ['#fff', '#DDEBE4'], 18); rings.push({ x: crack.x, y: deck + water + 8, t: 0 }); } if (crack.t > 4) crack = null; }
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; }); bits = bits.filter(b => b.t < .9);
      rings.forEach(r => { r.t += dt; }); rings = rings.filter(r => r.t < 1);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    function draw() {
      const p = api.progress(), sky = c.createLinearGradient(0, 0, 0, deck + water);
      sky.addColorStop(0, '#FDF8EF'); sky.addColorStop(.6, '#FDF3E8'); sky.addColorStop(1, p > .5 ? '#F9D3C8' : '#FBE6DF');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      const yw = deck + water, air = Math.max(40, deck - topY);
      c.fillStyle = 'rgba(240,160,112,.38)'; c.beginPath(); c.arc(W * .8, topY + air * (.3 + p * .4), G.wide ? 46 : 30, 0, 7); c.fill();
      clouds.forEach(k => { const s = W + 200, x = ((k.x * s - cam * .12 - time * 5) % s + s) % s - 110; cloud(x, topY + 16 + k.y * air * .45, k.s * (G.wide ? 1 : .7)); });
      hill(.18, yw - air * .16, air * .22, '#F3D3C6', 190); hill(.35, yw - air * .05, air * .16, '#DCE0C4', 130);
      river(yw - 8, true);
      for (let i = seg - 1; i <= seg + 1; i++) bank(i);
      for (let i = seg - 1; i <= seg + 1; i++) bridge(i, false);
      owlet();
      for (let i = seg - 1; i <= seg + 1; i++) bridge(i, true);
      river(yw + 10, false); boat(yw + 16);
      if (crack) pieces(yw);
      rings.forEach(r => { c.strokeStyle = `rgba(255,255,255,${.8 * (1 - r.t)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(r.x - cam, r.y, 20 + r.t * 70, 6 + r.t * 16, 0, 0, 7); c.stroke(); });
      bits.forEach(b => { c.globalAlpha = 1 - b.t / .9; c.fillStyle = b.col; c.beginPath(); c.arc(b.x - cam, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      if (fly) {
        const t = Math.min(1, fly.t), e = t * t * (3 - 2 * t), x = fly.x + (G.edge + G.L / 2 - fly.x) * e, y = fly.y + (deck + sag(.5) - fly.y) * e - Math.sin(t * Math.PI) * 46;
        board(x, y, fly.w + (G.hole - 8 - fly.w) * e, fly.h + (30 - fly.h) * e, fly.o, Math.sin(t * Math.PI * 2) * .16);
      }
    }
    function cloud(x, y, s) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, 20 * s, 0, 7); c.arc(x + 26 * s, y - 10 * s, 26 * s, 0, 7); c.arc(x + 56 * s, y, 20 * s, 0, 7); c.rect(x, y, 56 * s, 20 * s); c.fill(); }
    function hill(v, y, amp, col, len) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = (x + cam * v) / len; c.lineTo(x, y - Math.sin(u) * amp * .5 - Math.sin(u * .47 + 2) * amp * .5); } c.lineTo(W, H); c.fill(); }
    function river(y, back) {
      const g = c.createLinearGradient(0, y, 0, H);
      if (back) { g.addColorStop(0, '#CBDFD6'); g.addColorStop(1, '#A9C8BD'); } else { g.addColorStop(0, 'rgba(169,203,192,.92)'); g.addColorStop(1, '#7FAA9E'); }
      c.fillStyle = g; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y + Math.sin((x + cam) / 34 + time * (back ? 1 : 1.5)) * (back ? 2 : 3.2));
      c.lineTo(W, H); c.fill();
      if (back) return;
      c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 3; c.lineCap = 'round';
      const n = Math.ceil((H - y) / 26);
      for (let r = 0; r < n; r++) for (let k = 0; k < (G.wide ? 6 : 3); k++) {
        const s = W + 120, x = (((rnd(r, k) + k * .31) * s + time * (14 + r * 5) - cam) % s + s) % s - 60, yy = y + 16 + r * 26, l = 16 + rnd(k, r) * 26;
        c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + l / 2, yy - 5, x + l, yy); c.stroke();
      }
    }
    function bank(i) {                                            // берег между рекой i-1 и рекой i
      const a = (i - 1) * G.S + G.edge + G.L - cam, b = i * G.S + G.edge - cam, y = deck, low = deck + water + 26;
      if (b < -40 || a > W + 40) return;
      c.fillStyle = '#A9785A'; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.quadraticCurveTo(b - 4, (y + low) / 2, b + 10, low); c.lineTo(a - 10, low); c.quadraticCurveTo(a + 4, (y + low) / 2, a, y); c.fill();
      c.fillStyle = 'rgba(94,56,36,.22)'; for (let k = 0; k < 9; k++) { const x = a + 14 + (b - a - 28) * rnd(i, k), yy = y + 22 + (water - 14) * rnd(i, k + 20); c.beginPath(); c.ellipse(x, yy, 7 + 6 * rnd(i, k + 9), 4, 0, 0, 7); c.fill(); }
      plants(i, a, b, y);
      c.fillStyle = '#86A570'; c.beginPath(); c.moveTo(a - 5, y + 6); c.quadraticCurveTo(a - 5, y - 5, a + 8, y - 5); c.lineTo(b - 8, y - 5); c.quadraticCurveTo(b + 5, y - 5, b + 5, y + 6);
      for (let x = b, k = 0; x > a; x -= 16, k++) c.quadraticCurveTo(x - 8, y + (k % 2 ? 18 : 13), Math.max(a - 5, x - 16), y + 8);
      c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(a + 6, y - 4, Math.max(0, b - a - 12), 3);
    }
    function plants(i, a, b, y) {                                 // деревья, кусты и камыши у каждого берега свои
      const room = Math.max(50, y - topY), kind = ((i % 3) + 3) % 3, h = Math.min(room * .9, G.wide ? 210 : 150);
      const at = G.wide ? [a + (b - a) * .18, a + (b - a) * .42, b - 230] : [a + (b - a) * .3];
      at.forEach((x, k) => {
        const s = h * (.72 + .28 * rnd(i, k + 3)), type = (kind + k) % 3;
        c.fillStyle = '#9B6A4C'; c.fillRect(x - s * .035, y - s * .45, s * .07, s * .45);
        if (type === 0) { c.fillStyle = '#A9C393'; blob(x, y - s * .62, s * .27); c.fillStyle = '#93B27C'; blob(x + s * .08, y - s * .52, s * .16); }
        else if (type === 1) { c.fillStyle = '#7F9E69'; [0, 1, 2].forEach(m => { c.beginPath(); c.moveTo(x, y - s + m * s * .2); c.lineTo(x + s * (.14 + m * .05), y - s * .68 + m * s * .22); c.lineTo(x - s * (.14 + m * .05), y - s * .68 + m * s * .22); c.fill(); }); }
        else { c.fillStyle = '#F0A070'; blob(x, y - s * .6, s * .25); c.fillStyle = '#E9A23B'; blob(x - s * .09, y - s * .52, s * .14); }
      });
      [b - 12, a + 14].forEach((x, k) => { c.strokeStyle = '#6F9159'; c.lineWidth = 3; c.lineCap = 'round'; for (let m = -1; m < 2; m++) { const w = api.calm ? 0 : Math.sin(time * 1.3 + m + k + i) * 3; c.beginPath(); c.moveTo(x + m * 5, y); c.quadraticCurveTo(x + m * 7, y - 12, x + m * 10 + w, y - 18 - 5 * (m === 0)); c.stroke(); } });
    }
    function blob(x, y, r) { [[0, -.35, .8], [-.65, .15, .62], [.65, .15, .62], [0, .2, .6]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(x + r * dx, y + r * dy, r * k, 0, 7); c.fill(); }); }
    function bridge(i, front) {
      const x0 = i * G.S + G.edge - cam, L = G.L, has = placed[i] !== undefined || i < seg;
      if (x0 > W + 30 || x0 + L < -30) return;
      const weight = u => { const o = (owl.x - cam - x0) / L; return (i === seg && o > 0 && o < 1 ? Math.max(0, 1 - Math.abs(u - o) * 4) * 5 : 0) + (i === seg ? dip * 8 * Math.sin(u * Math.PI) : 0); };
      const py = u => deck + sag(u) + weight(u), rail = G.wide ? 62 : 46, off = front ? 5 : -5;
      c.strokeStyle = front ? '#8A5B3F' : '#B08A70'; c.lineCap = 'round';
      c.lineWidth = front ? 3.5 : 3; c.beginPath(); c.moveTo(x0 - 6, deck - rail + off); for (let k = 1; k <= 14; k++) { const u = k / 14; c.lineTo(x0 - 6 + (L + 12) * u, py(u) - rail + Math.sin(u * Math.PI) * rail * .42 + off); } c.stroke();
      c.lineWidth = 2; for (let k = 1; k < 8; k++) { const u = k / 8; c.beginPath(); c.moveTo(x0 + L * u, py(u) - rail + Math.sin(u * Math.PI) * rail * .42 + off); c.lineTo(x0 + L * u, py(u) + (front ? 4 : 0)); c.stroke(); }
      c.lineWidth = G.wide ? 10 : 8; [x0 - 6, x0 + L + 6].forEach(x => { c.beginPath(); c.moveTo(x, deck + 4); c.lineTo(x, deck - rail - 6 + off); c.stroke(); });
      if (front) return;
      c.lineWidth = 3; c.strokeStyle = '#9B6A4C'; c.beginPath(); c.moveTo(x0, deck + 8); for (let k = 1; k <= 14; k++) c.lineTo(x0 + L * k / 14, py(k / 14) + 10); c.stroke();
      const side = (L - G.hole) / 2, n = Math.max(2, Math.round(side / 28)), w = side / n;
      for (let s = 0; s < 2; s++) for (let k = 0; k < n; k++) { const x = x0 + (s ? side + G.hole : 0) + w * (k + .5); slat(x, py((x - x0) / L) + 4, w - 4); }
      if (has) board(x0 + L / 2, py(.5), G.hole - 8, 30, placed[i] || '', 0);
      else if (i === seg && !fly) { c.setLineDash([6, 7]); c.strokeStyle = 'rgba(124,22,49,.55)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect ? c.roundRect(x0 + side + 4, py(.5) - 13, G.hole - 8, 27, 8) : c.rect(x0 + side + 4, py(.5) - 13, G.hole - 8, 27); c.stroke(); c.setLineDash([]); }
    }
    function slat(x, y, w) { c.fillStyle = '#8A5B3F'; rect(x - w / 2, y - 4, w, 14, 4); c.fillStyle = '#C4967A'; rect(x - w / 2, y - 7, w, 12, 4); c.fillStyle = 'rgba(255,255,255,.25)'; rect(x - w / 2 + 3, y - 5, w - 6, 2.5, 1); }
    function rect(x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); }
    function board(x, y, w, h, text, a) {
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = '#8A5B3F'; rect(-w / 2, -h / 2 + 4, w, h, 9); c.fillStyle = '#DBAA7C'; rect(-w / 2, -h / 2, w, h, 9); c.fillStyle = 'rgba(255,255,255,.28)'; rect(-w / 2 + 6, -h / 2 + 3, w - 12, 3, 2);
      c.fillStyle = '#8A5B3F'; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * (w / 2 - 8), 0, 2.6, 0, 7); c.fill(); });
      if (text) { label(text, w - 26, h); }
      c.restore();
    }
    function label(text, w, h) { let f = Math.min(19, h * .62); c.font = `800 ${f}px Nunito, sans-serif`; const m = c.measureText(text).width; if (m > w) { f *= w / m; c.font = `800 ${f}px Nunito, sans-serif`; } c.fillStyle = '#431322'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 1); }
    function pieces(yw) {                                         // сломанная доска: половинки падают и уплывают
      const t = crack.t, w = G.hole - 8;
      [-1, 1].forEach(s => {
        const f = Math.max(0, t - .16), fall = Math.min(f * f * 420, yw + 14 - crack.y), wet = fall >= yw + 13 - crack.y, d = wet ? Math.max(0, t - .62) : 0;
        c.save(); c.globalAlpha = Math.max(0, Math.min(1, (3.8 - t) / 1.2));
        c.translate(crack.x - cam + s * (w / 4 + Math.min(f, .5) * 22) + d * 62, crack.y + fall + (wet ? Math.sin(time * 3 + s) * 3 : 0)); c.rotate(s * Math.min(f * 1.5, .34) + (wet ? Math.sin(time * 2.2 + s) * .06 : 0));
        c.fillStyle = '#8A5B3F'; rect(-w / 4, -11, w / 2, 30, 7); c.fillStyle = '#DBAA7C'; rect(-w / 4, -15, w / 2, 30, 7);
        c.strokeStyle = '#8A5B3F'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-s * w / 4, -15); c.lineTo(-s * (w / 4 - 7), -6); c.lineTo(-s * w / 4, 2); c.lineTo(-s * (w / 4 - 6), 14); c.stroke();
        c.beginPath(); c.rect(-w / 4, -15, w / 2, 30); c.clip(); c.translate(-s * w / 4, 0); label(crack.o, w - 22, 30);
        c.restore();
      });
    }
    function boat(y) {                                            // кораблик отмеряет время на сложном уровне
      if (!limit) return;
      const x = -20 + (1 - left / limit) * (W + 20), s = G.wide ? 1.2 : 1;
      c.save(); c.translate(x, y + Math.sin(time * 2.4) * 2.5); c.scale(s, s); c.rotate(Math.sin(time * 2) * .05);
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -5); c.lineTo(-15, -5); c.fill(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.moveTo(2, -33); c.lineTo(2, -5); c.lineTo(20, -5); c.fill();
      c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(-22, -3); c.lineTo(24, -3); c.lineTo(15, 9); c.lineTo(-14, 9); c.fill(); c.restore();
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = owlH * (owl.pose === 'joy' ? .98 : 1), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, s = owl.squash * .12;
      c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(owl.x - cam, groundAt(owl.x) - 3, w * .34, 5, 0, 0, 7); c.fill();
      c.save(); c.translate(owl.x - cam, groundAt(owl.x) - 1 - owl.lift); c.scale(1 + s - b, 1 - s + b); if (walk) c.rotate(Math.sin(walk.t * Math.PI * 7) * .05);
      c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
/* что искать: общая подпись раздела, если у задания нет своей */
TOPIC.stops.forEach(s => s.levels.forEach(l => l.forEach(d => { d.k = d.k || s.k; })));
