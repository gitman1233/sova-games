/* Режим «Побег из библиотеки»: верный ключ открывает замок, два замка открывают дверь в следующую комнату */
window.MODE = {
  help: 'Выбери ключ с верным ответом',
  mapHint: 'Выбери дверь и выведи совёнка из библиотеки',
  dom: true,
  css: `
.es-q{display:block;font-size:15px;font-weight:800;color:var(--wine);margin-bottom:5px;line-height:1.2}
.es-t{display:block;width:fit-content;max-width:min(720px,100%);margin:auto;padding:8px 14px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 2px var(--blush),0 3px 10px rgba(67,19,34,.07);font-weight:600;line-height:1.34;text-align:left;text-wrap:pretty}
.es-d{display:block;max-width:680px;margin:7px auto 0;font-weight:800;line-height:1.28;text-wrap:balance}
.es-box{position:absolute;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;padding:0 12px;max-width:660px;margin:auto;transition:opacity .3s}
.es-box.long{grid-template-columns:minmax(0,1fr)}
.es-k{display:flex;align-items:center;gap:9px;min-height:50px;padding:7px 12px 7px 10px;border-radius:14px;background:linear-gradient(#FBE9C6,#F1D196);box-shadow:inset 0 0 0 2px #D9A441,0 4px 0 #B9812F,0 8px 16px rgba(67,19,34,.2);font-weight:800;font-size:16px;line-height:1.18;text-align:left;transition:transform .15s}
.es-k svg{width:24px;height:24px;flex:none}
.es-k:active{transform:translateY(3px)}
.es-box.word .es-k{font-size:19px;min-height:56px;justify-content:center}
.es-box:not(.long) .es-k:nth-child(3):last-child{grid-column:1/-1;justify-self:center;min-width:calc(50% - 5px)}
.es-k.sel{box-shadow:inset 0 0 0 3px var(--wine),0 4px 0 #B9812F}
.es-k.yes{background:#E4EDD8;box-shadow:inset 0 0 0 3px #5F7F4C,0 4px 0 #86A570}
.es-box.gone{opacity:0;pointer-events:none}
.es-box.in .es-k{animation:es-in .4s var(--ease) both}
.es-box.in .es-k:nth-child(2){animation-delay:.05s}.es-box.in .es-k:nth-child(3){animation-delay:.1s}.es-box.in .es-k:nth-child(4){animation-delay:.15s}
@keyframes es-in{from{transform:translateY(50px);opacity:0}}
@media(max-width:460px){.es-box.tight .es-k{flex-direction:column;justify-content:center;gap:1px;padding:5px 6px 6px;text-align:center}.es-box.tight .es-k svg{width:18px;height:18px}}
@media(min-width:760px){.es-q{font-size:17px}.es-t{padding:12px 22px}.es-k{font-size:18px;min-height:56px;justify-content:center}.es-box{max-width:820px}.es-box.long{grid-template-columns:repeat(3,1fr);max-width:1000px}}
@media(prefers-reduced-motion:reduce){.word-zone,.word-zone *{transition:none!important}}`,
  icon(done) {
    const at = [43, 61, 79];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="42" ry="5" fill="#F3DCD2"/><rect x="10" y="20" width="98" height="90" rx="10" fill="#C4967A"/><path d="M16 42h86M16 66h86M16 90h86" stroke="#8A5B3F" stroke-width="4"/><path d="M19 26h7v14h-7zM28 29h6v11h-6zM20 50h6v14h-6zM28 47h6v17h-6zM19 74h7v14h-7zM28 71h6v17h-6zM85 27h6v13h-6zM93 25h7v15h-7zM85 48h7v16h-7zM94 51h6v13h-6zM85 73h6v15h-6zM93 70h7v18h-7z" fill="#F6D3CB"/><path d="M36 110V40a23 23 0 0146 0v70z" fill="#5F2338"/><path d="M40 110V41a19 19 0 0138 0v69z" fill="#7C1631"/><path d="M59 23v87" stroke="#5F2338" stroke-width="2.500"/>${at.map((y, i) => `<rect x="34" y="${y - 3}" width="50" height="6" rx="3" fill="#D9A441"/><circle cx="59" cy="${y}" r="8" fill="${done[i] ? '#86A570' : '#FBE9C6'}" stroke="${done[i] ? '#5F7F4C' : '#B9812F'}" stroke-width="2.500"/>${done[i] ? `<path d="M55.500 ${y}l2.500 2.800 4.500-5.300" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M59 ${y - 2.500}v5" stroke="#7C1631" stroke-width="3" stroke-linecap="round"/>`}`).join('')}</svg>`;
  },

  prompt(d) {
    return `<span class="es-q">${d.v ? d.q : 'Верно ли утверждение?'}</span><span class="es-t">${d.t}</span>${d.v ? '' : `<span class="es-d">${d.d}</span>`}`;
  },
  solution(d) {
    return d.v ? `${d.t}<br>${d.q} <em>${d.v[0]}</em>` : `${d.t}<br>${d.d} <em>${d.a === 'да' ? 'Верно' : 'Неверно'}</em>`;
  },
  check(d) {
    if (!d.t) return 'нет текста';
    if (d.v) {
      if (!d.q) return 'нет вопроса q';
      if (d.v.length < 2 || d.v.length > 4 || new Set(d.v).size !== d.v.length) return 'нужно 2–4 разных ответа, первый верный';
      if (d.v.some(x => x.length > 44)) return 'ответ длиннее 44 знаков';
    } else if (!d.d || !['да', 'нет'].includes(d.a)) return 'нужно утверждение d и ответ a: да или нет';
    const n = d.t.length + (d.d || '').length;
    return n > 260 ? 'слишком длинно: ' + n : null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), books: pic('books'), back: pic('back') };
    const THEMES = [
      { wall: '#F5D2C7', line: '#F0C5B8', panel: '#9A4652', panel2: '#87394A', floor: '#C0906C', floor2: '#AD7C59', door: '#7C1631', rug: '#A3203F' },
      { wall: '#DFE5CB', line: '#D3DBBB', panel: '#6F8F59', panel2: '#5F7F4C', floor: '#B98562', floor2: '#A57350', door: '#8A5B3F', rug: '#5F7F4C' },
      { wall: '#F4DFB8', line: '#EDD3A3', panel: '#A9785A', panel2: '#976649', floor: '#9B6A4C', floor2: '#885A3F', door: '#6B2A55', rug: '#E9A23B' },
      { wall: '#E3C5CD', line: '#D9B6C0', panel: '#7B3D66', panel2: '#6B2A55', floor: '#C0906C', floor2: '#AD7C59', door: '#A3203F', rug: '#6B2A55' }
    ];
    const BOOKS = ['#C9A27E', '#D9B79A', '#A9BE94', '#E3B5A4', '#93AA7E', '#CF9A8B', '#E6CFA4', '#B5868F'];
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, box = null, cards = [], right = 0, picked = -1, queued = -1, ready = false;
    let room = null, next = null, pass = null, fly = null, junk = [], bits = [], flash = 0, spin = 0, gear = 0, left = 0, limit = 0, later = [], low = 0;
    const g = { top: 0, fy: 0, dh: 200, dw: 130, owl: 90 }, owl = { x: 0, k: 0, pose: 'think', squash: 0, shake: 0, lift: 0 };
    const wait = (f, ms) => later.push(setTimeout(f, ms));
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const newRoom = n => ({ n, th: THEMES[n % 4], locks: [0, 0], leaf: 0 });   // locks: 0 закрыт … 1 снят

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      fit(); if (q) geo(1);
    }
    function fit() { low = box ? box.getBoundingClientRect().top - canvas.getBoundingClientRect().top : H - 90; }
    function geo(k) {                                             // размеры комнаты плавно подстраиваются под длину текста
      const t = api.top(), s = Math.max(120, low - t), dh = Math.max(100, Math.min(s * .9 - 36, W > 700 ? 330 : 290)), to = { top: t, fy: t + s * .9, dh, dw: Math.min(dh * .74, W * .4, 220), owl: Math.max(66, Math.min(dh * .56, W * .27, 150)) };
      for (const n in to) g[n] += (to[n] - g[n]) * k;
    }
    const stand = () => W / 2 - g.dw / 2 - Math.min(W > 700 ? 110 : 60, (W / 2 - g.dw / 2) * .56);
    const lockY = i => g.fy - g.dh * (i ? .3 : .6);

    function begin() {
      later.forEach(clearTimeout); later = []; q = null; box = null; room = newRoom(0); next = pass = fly = null; junk = []; bits = []; flash = spin = 0; time = 0; picked = queued = -1; ready = false;
      resize(); geo(1); owl.k = 0; owl.shake = owl.squash = owl.lift = 0; owl.pose = 'books'; owl.x = -60; enter();
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); later.forEach(clearTimeout); later = []; api.layer.innerHTML = ''; box = null; q = null; }
    let walk = 1;
    function enter() { walk = 0; owl.pose = 'books'; owl.k = 0; }          // совёнок входит в комнату слева

    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function table() {
      const d = q.data;
      cards = shuffle(d.v ? d.v.map((x, i) => ({ text: x, ok: !i })) : [{ text: 'Верно', ok: d.a === 'да' }, { text: 'Неверно', ok: d.a === 'нет' }]);
      right = cards.findIndex(x => x.ok);
      const long = d.v && d.v.some(x => x.length > 19), tight = d.v && !long && d.v.some(x => x.length > 11);
      api.layer.innerHTML = ''; box = document.createElement('div'); box.className = `es-box in${long ? ' long' : tight ? ' tight' : ''}${d.v ? '' : ' word'}`;
      cards.forEach((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'es-k';
        b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#9B6420" stroke-width="3" stroke-linecap="round"><circle cx="7.500" cy="7.500" r="4.500"/><path d="M11 11l9 9M16 16l3-3M19 19l2-2"/></g></svg><span>${x.text}</span>`;
        b.onclick = () => choose(i); box.append(b);
      });
      api.layer.append(box); api.layer.scrollTop = 0; fit();
    }
    const size = () => q.data.t.length + (q.data.d || cards.map(x => x.text).join('')).length;
    function ask(n) {
      q = n; picked = queued = -1; table();
      if (!pass && walk >= 1) { ready = true; owl.pose = 'think'; }
      limit = n.level === 2 && !api.calm ? 30 + size() / 8 : 0; left = limit;
    }
    function chime() {                                            // часы пробили: ключи перемешались, без штрафа
      api.note('Часы пробили, ключи перемешались'); limit = 0; flash = .5;
      wait(() => { if (!q || picked >= 0) return; table(); limit = left = 34 + size() / 7; }, 700);
    }
    function choose(i) {
      if (!q || picked >= 0 || !cards[i]) return;
      const b = [...box.children]; b.forEach((x, k) => x.classList.toggle('sel', k === i));
      if (!ready) { queued = i; return; }
      picked = i; limit = 0; box.classList.remove('in');
      const r = b[i].getBoundingClientRect(), k = canvas.getBoundingClientRect(), n = room.locks[0] ? 1 : 0;
      fly = { t: 0, x: r.left - k.left + 26, y: r.top - k.top + r.height / 2, n, ok: i === right, turn: 0 };
      b[i].style.opacity = '.35';
    }
    function hit() {                                              // ключ в замке
      const f = fly, x = W / 2, y = lockY(f.n);
      api.mark(f.ok);
      if (f.ok) {
        owl.pose = 'joy'; owl.squash = 1; spin = 1; box && box.classList.add('gone');
        stars(x, y, ['#E9A23B', '#FBE9C6', '#A3203F', '#86A570'], 24);
        room.locks[f.n] = .001;
        if (f.n) { ready = false; wait(() => { fly = null; pass = { t: 0 }; }, api.calm ? 250 : 620); api.done(2500); }
        else { wait(() => { fly = null; }, 500); api.done(1500); }
      } else {
        owl.pose = 'wave'; owl.shake = 1; flash = 1;
        const b = box && box.children[right]; if (b) b.classList.add('yes');
        wait(() => { fly = null; junk.push({ x: x - 4, y, vx: -60, vy: -120, a: 0, va: -7, part: 0, t: 0 }, { x: x + 6, y, vx: 70, vy: -150, a: 0, va: 8, part: 1, t: 0 }); stars(x, y, ['#8A5B3F', '#D9A441'], 10); }, api.calm ? 120 : 420);
        wait(() => { owl.pose = 'think'; api.done(); }, api.calm ? 450 : 1150);
      }
    }
    function stars(x, y, cols, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 200; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, t: 0, r: 2.500 + Math.random() * 4, col: cols[i % cols.length] }); }
    }
    function key(k) {
      if (!box || picked >= 0) return false;
      if (+k >= 1 && +k <= cards.length) { choose(+k - 1); return true; }
      const d = { arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1 }[k]; if (!d) return false;
      const all = [...box.children], i = all.indexOf(document.activeElement);
      all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length].focus({ preventScroll: true }); return true;
    }
    const auto = ok => choose(ok ? right : (right + 1) % cards.length);

    const ease = t => t * t * (3 - 2 * t), part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      geo(Math.min(1, dt * 7));
      room.locks = room.locks.map(v => v ? Math.min(1, v + dt * 1.5) : 0);
      spin = Math.max(0, spin - dt * .7); gear += dt * (.15 + spin * 5) * (api.calm ? .2 : 1);
      flash = Math.max(0, flash - dt * 1.8); owl.squash = Math.max(0, owl.squash - dt * 4); owl.shake = Math.max(0, owl.shake - dt * 1.8);
      if (limit && ready) { left -= dt; if (left <= 0) chime(); }
      if (fly) { if (fly.t < 1) { fly.t += dt / (api.calm ? .25 : .48); if (fly.t >= 1) { fly.t = 1; hit(); } } else fly.turn = Math.min(1, fly.turn + dt * 4); }
      if (pass) {                                                 // дверь открывается, совёнок уходит в следующую комнату
        pass.t += dt / (api.calm ? .9 : 1.45); const t = pass.t; room.leaf = ease(part(t, 0, .34));
        const w = ease(part(t, .22, .68)); owl.x = stand() + (W / 2 - stand()) * w; owl.k = w; owl.pose = t > .2 ? 'back' : 'joy'; owl.lift = api.calm || w >= 1 ? 0 : Math.abs(Math.sin(t * 22)) * 7;
        if (t > .6 && !next) next = newRoom(room.n + 1);
        if (t >= 1) { room = next; next = pass = null; owl.lift = 0; owl.x = -50; enter(); }
      } else if (walk < 1) {
        walk = Math.min(1, walk + dt / (api.calm ? .2 : .5)); owl.x = -50 + (stand() + 50) * ease(walk); owl.lift = api.calm ? 0 : Math.abs(Math.sin(walk * 9.4)) * 8;
        if (walk >= 1) { owl.lift = 0; owl.pose = 'think'; owl.squash = .5; if (q && picked < 0) { ready = true; if (queued >= 0) { const i = queued; queued = -1; choose(i); } } }
      } else owl.x = stand();
      junk.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.a += b.va * dt; const f = g.fy + 10; if (b.y > f) { b.y = f; b.vy *= -.3; b.vx *= .6; b.va *= .4; } }); junk = junk.filter(b => b.t < 2);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 380 * dt; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function rr(x, y, w, h, r, fill) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } }
    function draw() {
      const z = pass ? ease(part(pass.t, .62, 1)) : 0;
      c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, H);
      stage(room, 1 + z * 1.5, 1);
      if (next) stage(next, .86 + .14 * z, z);
      if (!next) actor();
      if (next && z < .4) { c.globalAlpha = 1 - z / .4; actor(); c.globalAlpha = 1; }
      if (fly) { const f = fly, e = ease(f.t), y1 = lockY(f.n) + 3, x = f.x + (W / 2 - f.x) * e, y = f.y + (y1 - f.y) * e - Math.sin(f.t * Math.PI) * 40; const a = f.t < 1 ? -Math.PI / 2 + f.t * Math.PI * 2 : -Math.PI / 2 + (f.ok ? f.turn * 1.57 : Math.sin(time * 45) * .22); drawKey(x, y, g.dw * .2, a, 2); }
      junk.forEach(b => { c.globalAlpha = Math.min(1, (2 - b.t) * 2); drawKey(b.x, b.y, g.dw * .2, b.a, b.part); c.globalAlpha = 1; });
      bits.forEach(b => { c.globalAlpha = 1 - b.t / .9; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      const t = Math.floor(api.top()); c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, t + 3);
      const f = c.createLinearGradient(0, t + 2, 0, t + 34); f.addColorStop(0, '#FDF8EF'); f.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = f; c.fillRect(0, t + 2, W, 33);
    }
    function stage(r, s, alpha) {
      const cx = W / 2, cy = g.fy - g.dh * .42;
      c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy);
      wall(r); door(r); gears(r); if (r.locks[0] < 1 || r.locks[1] < 1) [0, 1].forEach(i => lock(r, i));
      c.restore(); c.globalAlpha = 1;
    }
    function wall(r) {
      const th = r.th, fy = g.fy, t = Math.min(g.top, fy - g.dh - 70) - 60, side = g.dw / 2;
      c.fillStyle = th.wall; c.fillRect(-60, t, W + 120, fy - t);
      c.fillStyle = th.line; for (let x = W / 2 % 44 - 66; x < W + 60; x += 44) c.fillRect(x, t, 20, fy - t);
      const ph = g.dh * .2; c.fillStyle = th.panel; c.fillRect(-60, fy - ph, W + 120, ph); c.fillStyle = th.panel2; c.fillRect(-60, fy - ph, W + 120, 6);
      for (let x = W / 2 % 66 - 66; x < W + 60; x += 66) rr(x + 8, fy - ph + 14, 50, ph - 22, 5, th.panel2);
      const wide = W > 700, sw = wide ? 190 : Math.max(64, (W - g.dw) / 2 - 16);
      if (wide) { for (let k = 0; k < 3; k++) { shelf(W / 2 - side - 190 - sw * (k + 1) - k * 14, sw, r.n * 9 + k); shelf(W / 2 + side + 190 + k * (sw + 14), sw, r.n * 9 + k + 4); } }
      else { shelf(-10, sw, r.n * 9); shelf(W + 10 - sw, sw, r.n * 9 + 4); }
      c.fillStyle = th.floor; c.fillRect(-60, fy, W + 120, H - fy + 80); c.strokeStyle = th.floor2; c.lineWidth = 3;
      for (let k = -9; k <= 9; k++) { c.beginPath(); c.moveTo(W / 2 + k * W * .09, fy); c.lineTo(W / 2 + k * W * .2, H + 60); c.stroke(); }
      c.fillStyle = 'rgba(67,19,34,.16)'; c.fillRect(-60, fy, W + 120, 6);
      c.fillStyle = th.rug; c.beginPath(); c.ellipse(W / 2, fy + 26, g.dw * 1.05, 17, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2, fy + 26, g.dw * .93, 12, 0, 0, 7); c.stroke();
    }
    function shelf(x, w, seed) {                                  // книжный шкаф
      const h = g.dh * .98, y = g.fy - h, n = Math.max(2, Math.round(h / 62)), row = (h - 10) / n;
      rr(x - 5, y - 6, w + 10, h + 6, 6, '#8A5B3F'); c.fillStyle = '#74492F'; c.fillRect(x, y, w, h);
      for (let k = 0; k < n; k++) {
        const base = y + row * (k + 1); let bx = x + 4, i = 0;
        while (bx < x + w - 9) { const bw = 7 + rnd(seed + k, i) * 8, bh = row * (.52 + rnd(seed + k, i + 50) * .3); if (bx + bw > x + w - 3) break; if (rnd(seed + k, i + 90) > .1) { c.fillStyle = BOOKS[rnd(seed + k, i + 20) * BOOKS.length | 0]; c.fillRect(bx, base - bh, bw, bh); c.fillStyle = 'rgba(67,19,34,.16)'; c.fillRect(bx, base - bh * .78, bw, 3); } bx += bw + 1.500; i++; }
        c.fillStyle = '#9B6A4C'; c.fillRect(x, base, w, 5);
      }
    }
    function arch(x, w, h, y) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath(); }
    function door(r) {
      const x = W / 2, w = g.dw, h = g.dh, y = g.fy;
      arch(x, w + 26, h + 13, y); c.fillStyle = '#E9CFA6'; c.fill(); c.strokeStyle = '#C49A62'; c.lineWidth = 3; c.stroke();
      arch(x, w, h, y); const gl = c.createRadialGradient(x, y - h * .4, 10, x, y - h * .4, h * .8); gl.addColorStop(0, '#FFF6DC'); gl.addColorStop(1, '#F3C98B'); c.fillStyle = gl; c.fill();
      [-1, 1].forEach(s => {                                      // две створки сжимаются к петлям
        const k = 1 - r.leaf * .86; c.save(); arch(x, w, h, y); c.clip(); c.translate(x + s * w / 2, 0); c.scale(k, 1);
        const x0 = s > 0 ? -w / 2 : 0; c.fillStyle = r.th.door; c.fillRect(x0, y - h, w / 2, h);
        c.fillStyle = 'rgba(255,255,255,.1)'; rr(x0 + w * .07, y - h * .46, w * .36, h * .38, 6); c.fill(); rr(x0 + w * .07, y - h * .84, w * .36, h * .32, 6); c.fill();
        c.fillStyle = 'rgba(67,19,34,.28)'; c.fillRect(s > 0 ? -w / 2 : w / 2 - 3, y - h, 3, h); c.restore();
      });
      const cr = Math.min(19, h * .085), cy = y - h - cr - 12;     // часы над дверью отмеряют время на сложном уровне
      if (cy - cr > g.top - 4) {
        c.fillStyle = '#8A5B3F'; c.beginPath(); c.arc(x, cy, cr + 5, 0, 7); c.fill(); c.fillStyle = '#FDF8EF'; c.beginPath(); c.arc(x, cy, cr, 0, 7); c.fill();
      }
      clock(limit && r === room ? 1 - left / limit : null, time);
    }
    function clock(p, t) {
      const h = g.dh, x0 = W / 2, small = g.fy - h - Math.min(19, h * .085) * 2 - 12 < g.top - 4, cr = Math.min(19, h * .085), x = x0, y = small ? g.fy - h * .86 : g.fy - h - cr - 12;
      if (small) { c.fillStyle = '#D9A441'; c.beginPath(); c.arc(x, y, cr + 4, 0, 7); c.fill(); c.fillStyle = '#FDF8EF'; c.beginPath(); c.arc(x, y, cr, 0, 7); c.fill(); }
      if (p !== null) { c.fillStyle = p > .75 ? '#F0A070' : '#F3B7B4'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, cr - 1, -Math.PI / 2, -Math.PI / 2 + p * 6.283); c.fill(); }
      const a = p === null ? t * .12 : p * 6.283; c.strokeStyle = '#431322'; c.lineCap = 'round'; c.lineWidth = 2.500;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * cr * .74, y - Math.cos(a) * cr * .74); c.moveTo(x, y); c.lineTo(x + Math.sin(a / 12 + 2) * cr * .45, y - Math.cos(a / 12 + 2) * cr * .45); c.stroke();
    }
    function cog(x, y, r, n, a, col) {
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath();
      for (let k = 0; k < n; k++) { const s = 6.283 / n, b = k * s; c.lineTo(Math.cos(b) * r * .8, Math.sin(b) * r * .8); c.lineTo(Math.cos(b + s * .2) * r, Math.sin(b + s * .2) * r); c.lineTo(Math.cos(b + s * .5) * r, Math.sin(b + s * .5) * r); c.lineTo(Math.cos(b + s * .7) * r * .8, Math.sin(b + s * .7) * r * .8); }
      c.fill(); c.fillStyle = 'rgba(67,19,34,.3)'; c.beginPath(); c.arc(0, 0, r * .46, 0, 7); c.fill(); c.fillStyle = '#FBE9C6'; c.beginPath(); c.arc(0, 0, r * .2, 0, 7); c.fill(); c.restore();
    }
    function gears(r) {                                           // механизм двери: крутится, когда замок открывается
      const R = Math.min(34, g.dw * .2), x = W / 2 + g.dw / 2 + Math.min(W > 700 ? 92 : 56, (W / 2 - g.dw / 2) * .56), y = g.fy - g.dh * .46, a = r === room ? gear : 0;
      rr(x - R * 1.35, y - R * 1.7, R * 2.7, R * 3.7, 12, '#F4E3C4'); c.strokeStyle = '#C49A62'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#C49A62'; c.lineWidth = 6; c.beginPath(); c.moveTo(x - R * 1.35, y + R * .4); c.lineTo(W / 2 + g.dw / 2 + 12, y + R * .4); c.stroke();
      cog(x - R * .24, y - R * .5, R, 10, a, '#D9A441'); cog(x + R * .42, y + R * .86, R * .72, 7, -a * 1.43 + .3, '#A3203F');
      const n = r.locks.filter(v => v > .3).length; [0, 1].forEach(i => { c.fillStyle = i < n ? '#86A570' : '#E3B5A4'; c.beginPath(); c.arc(x - R * .85 + i * R * .5, y + R * 1.62, R * .16, 0, 7); c.fill(); });
    }
    function lock(r, i) {
      const v = r.locks[i], x = W / 2, y = lockY(i), w = g.dw, e = ease(part(v, .45, 1)), fall = part(v, .4, 1), s = w * .15, sh = r === room && flash && fly && fly.n === i && !fly.ok ? Math.sin(time * 50) * 4 : 0;
      if (v >= 1) return;
      c.save(); c.globalAlpha *= 1 - e * e; c.translate((i ? 1 : -1) * e * w * .9, 0);              // засов уезжает в стену
      rr(x - w / 2 - 12, y - 7, w + 24, 15, 7, '#A9702A'); rr(x - w / 2 - 12, y - 9, w + 24, 13, 6, '#D9A441'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - w / 2 - 6, y - 7, w + 12, 2.500); c.restore();
      c.save(); c.globalAlpha *= 1 - fall * fall; c.translate(x + sh, y + 4 + fall * fall * g.dh * .25); c.rotate(fall * .5 * (i ? 1 : -1));
      const up = part(v, .12, .34) * s * .55; c.strokeStyle = '#8C7478'; c.lineWidth = s * .3; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-s * .6, 0); c.lineTo(-s * .6, -s * .6 - up); c.arc(0, -s * .6 - up, s * .6, Math.PI, 0); c.lineTo(s * .6, up ? -s * .5 - up : 0); c.stroke();
      rr(-s, -s * .5, s * 2, s * 1.7, s * .35, '#8E5A1C'); rr(-s, -s * .62, s * 2, s * 1.66, s * .35, flash && sh ? '#F0A070' : '#EDBE62'); c.fillStyle = 'rgba(255,255,255,.4)'; rr(-s * .8, -s * .5, s * 1.6, s * .22, 3); c.fill();
      c.fillStyle = '#5F2338'; c.beginPath(); c.arc(0, s * .08, s * .25, 0, 7); c.fill(); c.fillRect(-s * .11, s * .1, s * .22, s * .55); c.restore();
    }
    function drawKey(x, y, s, a, part2) {                         // part2: 0 головка, 1 бородка, 2 целый ключ
      c.save(); c.translate(x, y); c.rotate(a + Math.PI); c.strokeStyle = '#8E5A1C'; c.lineCap = 'round';
      for (const [col, w] of [['#8E5A1C', s * .34], ['#E9A23B', s * .2]]) {
        c.strokeStyle = col; c.lineWidth = w;
        if (part2 !== 1) { c.beginPath(); c.arc(s * 1.25, 0, s * .42, 0, 7); c.moveTo(s * .8, 0); c.lineTo(s * .45, 0); c.stroke(); }
        if (part2 !== 0) { c.beginPath(); c.moveTo(s * .45, 0); c.lineTo(-s * .5, 0); c.moveTo(-s * .4, 0); c.lineTo(-s * .4, s * .38); c.moveTo(-s * .08, 0); c.lineTo(-s * .08, s * .3); c.stroke(); }
      }
      c.restore();
    }
    function actor() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = g.owl * (1 - owl.k * .28) * (owl.pose === 'joy' ? .98 : 1), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, s = owl.squash * .12;
      const x = owl.x + Math.sin(owl.shake * 26) * owl.shake * 6, y = g.fy + Math.min(22, (low - g.fy) * .72) * (1 - owl.k * .8);
      c.save(); c.globalAlpha *= pass ? 1 - part(pass.t, .66, .8) : 1; c.fillStyle = 'rgba(67,19,34,.2)'; c.beginPath(); c.ellipse(x, y - 1, w * .36, 6, 0, 0, 7); c.fill();
      c.translate(x, y - owl.lift); c.scale(1 + s - b, 1 - s + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
