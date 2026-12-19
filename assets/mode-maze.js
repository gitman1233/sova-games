/* Режим «Лабиринт»: на каждой развилке верное толкование открывает проход, неверное ведёт в тупик */
window.MODE = {
  help: 'Нажми на табличку или на стрелку',
  mapHint: 'Выбери сад и проведи совёнка через лабиринт',
  dom: true,
  css: `
.mz-q{display:block;font-size:15px;font-weight:800;color:var(--wine);margin-bottom:4px;line-height:1.2}
.mz-t{display:block;max-width:680px;margin:auto;font-weight:700;line-height:1.32;text-wrap:balance}
.mz-t b{font-weight:900;color:var(--wine);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
.mz-d{display:block;width:fit-content;max-width:min(620px,100%);margin:8px auto 0;padding:7px 16px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 2px var(--pink);font-weight:700;line-height:1.28;text-wrap:balance}
.mz-box{position:absolute;left:0;right:0;bottom:calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;padding:0 12px;max-width:980px;margin:auto;transition:opacity .3s}
.mz-box.two{grid-template-columns:1fr 1fr;max-width:640px}
.mz-c{display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 14px 8px 10px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px var(--pink),0 4px 0 #E3A9A6,0 8px 18px rgba(67,19,34,.22);font-weight:700;font-size:16px;line-height:1.22;text-align:left;transition:transform .15s,box-shadow .2s}
.mz-c:active{transform:translateY(3px)}
.mz-c svg{width:30px;height:30px;flex:none}
.mz-box.two .mz-c{flex-direction:column;justify-content:center;text-align:center;gap:5px;padding:8px 10px}
.mz-box.word .mz-c{flex-direction:row;font-size:20px;font-weight:800}
.mz-c.sel{box-shadow:inset 0 0 0 3px var(--wine),0 4px 0 #C98A8F}
.mz-c.yes{box-shadow:inset 0 0 0 3px #5F7F4C,0 4px 0 #86A570}
.mz-box.gone{opacity:0;pointer-events:none}
.mz-box.in .mz-c{animation:mz-in .4s var(--ease) both}
.mz-box.in .mz-c:nth-child(2){animation-delay:.06s}.mz-box.in .mz-c:nth-child(3){animation-delay:.12s}
@keyframes mz-in{from{transform:translateY(60px);opacity:0}}
@media(min-width:760px){.mz-q{font-size:17px}.mz-c{font-size:18px;min-height:64px}.mz-box.three{grid-template-columns:repeat(3,1fr)}.mz-box.three .mz-c{flex-direction:column;justify-content:center;text-align:center;gap:6px}}
@media(prefers-reduced-motion:reduce){.word-zone,.word-zone *{transition:none!important}}`,
  icon(done) {
    const at = [[37, 81], [59, 59], [81, 37]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="40" ry="5" fill="#F3DCD2"/><rect x="12" y="10" width="94" height="94" rx="22" fill="#86A570"/><path d="M12 82v0c0 12 10 22 22 22h50c12 0 22-10 22-22v6c0 12-10 22-22 22H34c-12 0-22-10-22-22z" fill="#5F7F4C"/><path d="M37 104V81h22V59h22V37h25M37 81H24V48M59 59V28H36M81 59v28h12" fill="none" stroke="#F5E6CC" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 23a3 3 0 110 .1M96 94a3 3 0 110 .1M21 34a3 3 0 110 .1" stroke="#F3B7B4" stroke-width="5" stroke-linecap="round"/>${at.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${done[i] ? '#A3203F' : '#fff'}" stroke="${done[i] ? '#7C1631' : '#DFA9A8'}" stroke-width="3"/>`).join('')}</svg>`;
  },

  /* в тексте нужное слово стоит между звёздочками */
  text: d => d.t.replace(/\*([^*]+)\*/, '<b>$1</b>'),
  prompt(d) {
    if (d.v) return `<span class="mz-q">Что здесь значит выделенное слово?</span><span class="mz-t">${this.text(d)}</span>`;
    return `<span class="mz-q">Верно ли истолковано слово?</span><span class="mz-t">${this.text(d)}</span><span class="mz-d">${d.d}</span>`;
  },
  solution(d) {
    const t = d.t.replace(/\*([^*]+)\*/, '<em>$1</em>');
    return d.v ? `${t}<br>Здесь это <em>${d.v[0]}</em>` : `${t}<br>«${d.d}» — толкование <em>${d.a === 'да' ? 'верное' : 'неверное'}</em>`;
  },
  check(d) {
    if ((d.t.match(/\*/g) || []).length !== 2) return 'выдели одно слово звёздочками';
    if (d.v) {
      if (d.v.length < 2 || d.v.length > 3 || new Set(d.v).size !== d.v.length) return 'нужно 2–3 разных толкования, первое верное';
      if (d.v.some(x => x.length > 62)) return 'толкование длиннее 62 знаков';
    } else if (!d.d || !['да', 'нет'].includes(d.a)) return 'нужно толкование d и ответ a: да или нет';
    return d.t.length > 130 ? 'текст длиннее 130 знаков' : null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), books: pic('books'), back: pic('back') };
    const ARROW = { L: 180, U: 270, R: 0 }, STEP = { L: [-1, 0], U: [0, -1], R: [1, 0] };
    let W = 0, H = 0, u = 70, raf = 0, prev = 0, time = 0, q = null, box = null, cards = [], exits = [], right = 0;
    let roads = [], decor = [], stubs = {}, J = [0, 0], walk = null, ready = false, picked = -1, queued = -1, pend = null, bits = [], steps = [], hogs = [];
    let left = 0, limit = 0, light = 1, cy = 0, low = 0, topY = 0, later = [], tile = null;
    const cam = { x: 0, y: 0 }, owl = { x: 0, y: 0, pose: 'think', squash: 0, lift: 0, shake: 0 };
    const moths = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * 8 - 4, y: Math.random() * 6 - 3, s: i * 1.7, col: ['#F3B7B4', '#E9A23B', '#fff'][i % 3] }));
    const wait = (f, ms) => later.push(setTimeout(f, ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      u = Math.max(62, Math.min(98, W / 5.3)); fit();
    }
    function fit() { low = box ? box.getBoundingClientRect().top - canvas.getBoundingClientRect().top : H - 90; }
    const view = () => { const t = api.top(); return t + Math.max(70, low - t) * .66; };

    /* ---------- дорожки: точки в клетках, растут по мере движения ---------- */
    function road(pts, grown, goal) {
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
      const r = { pts, len, grown: grown || 0, goal: goal === undefined ? len : goal }; roads.push(r); return r;
    }
    function at(r, s) {
      for (let i = 1; i < r.pts.length; i++) {
        const [a, b] = r.pts[i - 1], [x, y] = r.pts[i], l = Math.abs(x - a) + Math.abs(y - b);
        if (s <= l || i === r.pts.length - 1) { const t = l ? Math.min(1, s / l) : 0; return [a + (x - a) * t, b + (y - b) * t, Math.sign(x - a), Math.sign(y - b)]; }
        s -= l;
      }
    }
    const from = list => list.map(([x, y]) => [J[0] + x, J[1] + y]);
    const any = a => a[Math.random() * a.length | 0];
    function route(k) {                                           // верная дорожка до следующей развилки
      if (k === 'U') { const s = any([-1, 1]); return from(any([[[0, 0], [0, -2], [s, -2], [s, -4]], [[0, 0], [0, -3], [s, -3], [s, -4]]])); }
      const s = k === 'L' ? -1 : 1;
      return from(any([[[0, 0], [2 * s, 0], [2 * s, -2], [3 * s, -2], [3 * s, -4]], [[0, 0], [2 * s, 0], [2 * s, -4]], [[0, 0], [2 * s, 0], [2 * s, -3], [s, -3], [s, -4]]]));
    }
    function dead(k) { const s = k === 'L' ? -1 : 1; return from(k === 'U' ? [[0, 0], [0, -2], [any([-1, 1]), -2]] : [[0, 0], [2 * s, 0], [2 * s, -1], [3 * s, -1]]); }
    const stub = k => from(k === 'U' ? [[0, 0], [0, -1.7]] : [[0, 0], [STEP[k][0] * 2, 0], [STEP[k][0] * 2, -.8]]);

    /* соседние ходы лабиринта, чтобы вокруг тоже был сад */
    function garden(x, y) {
      [-1, 1].forEach(s => {
        const a = x + s * 5, shapes = [[[0, 0], [2, 0], [2, -2]], [[0, 0], [0, -2], [2, -2]], [[0, -2], [3, -2], [3, 0], [1, 0]], [[0, 0], [3, 0]], [[0, -1], [2, -1], [2, 0]]];
        decor.push({ pts: any(shapes).map(([p, r]) => [a + s * p, y + r]), prop: Math.random() * 3 | 0, grown: 0 });
        decor.push({ pts: any(shapes).map(([p, r]) => [a + s * (p + 4.5), y + r]), prop: Math.random() * 3 | 0, grown: 0 });
      });
      if (decor.length > 40) decor.splice(0, 4);
    }

    function begin() {
      later.forEach(clearTimeout); later = []; q = null; box = null; roads = []; decor = []; stubs = {}; bits = []; steps = []; hogs = []; pend = null; picked = queued = -1; time = 0; light = 1;
      J = [0, 0]; resize(); for (let k = 2; k > 0; k--) garden(0, k * 4 - 1); decor.forEach(d => { d.grown = 9; });
      const r = road([[-2, 5], [0, 5], [0, 0]]); r.grown = r.len;
      ready = false; walk = { r, s: 3, to: r.len, v: 5, end: fork };
      owl.x = 0; owl.y = 4; owl.pose = 'back'; owl.squash = owl.lift = owl.shake = 0; cam.x = 0; cam.y = 1; cy = view(); topY = api.top();
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); later.forEach(clearTimeout); later = []; api.layer.innerHTML = ''; box = null; q = null; }

    function fork() {                                             // совёнок на развилке: вырастают начала дорожек
      owl.pose = 'think'; owl.squash = .6; owl.lift = 0;
      stubs = {}; exits.forEach(k => { stubs[k] = road(stub(k)); leaves(J[0] + STEP[k][0], J[1] + STEP[k][1], 6); });
      garden(J[0], J[1] - 1);
      if (roads.length > 26) roads.splice(0, 6);
      ready = true;
      if (queued >= 0) { const i = queued; queued = -1; choose(i); }
    }

    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function table() {
      const d = q.data, list = d.v ? d.v.map((x, i) => ({ text: x, ok: !i })) : [{ text: 'Верно', ok: d.a === 'да' }, { text: 'Неверно', ok: d.a === 'нет' }];
      cards = shuffle(list); exits = cards.length === 3 ? ['L', 'U', 'R'] : ['L', 'R']; right = cards.findIndex(x => x.ok);
      api.layer.innerHTML = ''; box = document.createElement('div'); box.className = `mz-box in ${cards.length === 3 ? 'three' : 'two'}${d.v ? '' : ' word'}`;
      cards.forEach((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'mz-c';
        b.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="15" fill="#A3203F"/><path d="M8 15h13M16 9l6 6-6 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${ARROW[exits[i]]} 15 15)"/></svg><span>${x.text}</span>`;
        b.onclick = () => choose(i); box.append(b);
      });
      api.layer.append(box); api.layer.scrollTop = 0; fit();
    }
    function ask(n) {
      q = n; picked = queued = -1; table();
      const len = document.getElementById('word').textContent.length + cards.reduce((s, x) => s + x.text.length, 0);
      limit = n.level === 2 && !api.calm ? 20 + len / 8 : 0; left = limit;
      if (pend) { const k = pend; pend = null; ready = false; go(k); }                    // после ошибки идём по верной дорожке
      else if (!walk && !ready) fork();
    }
    /* пройти верной дорожкой до новой развилки */
    function go(k) {
      const r = road(route(k), stubs[k] ? stubs[k].grown : 0, 2.2);
      const e = r.pts.at(-1);
      exits.forEach(x => { if (x !== k && stubs[x]) road(dead(x), stubs[x].grown); });    // остальные ходы дорастают до тупиков
      walk = { r, s: 0, to: r.len, v: 6.4, open: true, end: () => { J = e; if (q && picked < 0) fork(); else { ready = false; owl.pose = 'joy'; owl.squash = 1; } } };
      return r;
    }
    function choose(i) {
      if (!q || picked >= 0 || !cards[i]) return;
      const b = [...box.children];
      if (!ready) { queued = i; b.forEach((x, k) => x.classList.toggle('sel', k === i)); return; }
      picked = i; ready = false; limit = 0; b.forEach((x, k) => x.classList.toggle('sel', k === i)); box.classList.remove('in');
      const k = exits[i], ok = i === right;
      if (ok) {
        go(k); walk.at = 1.5; walk.hit = () => { api.mark(true); leaves(owl.x, owl.y - .4, 22); box && box.classList.add('gone'); api.done(1700); };
      } else {
        const r = road(dead(k), stubs[k].grown), e = r.pts.at(-1); hogs.push(e);
        walk = { r, s: 0, to: r.len - .75, v: 6, end() {
          api.mark(false); owl.pose = 'wave'; owl.shake = 1; leaves(e[0], e[1] - .2, 18); walk = null;
          b[right] && b[right].classList.add('yes'); pend = exits[right];
          wait(() => { walk = { r, s: r.len - .75, to: 0, v: 8, end() { owl.pose = 'think'; owl.squash = .6; walk = null; api.done(); } }; }, api.calm ? 250 : 520);
        } };
      }
    }
    function dark() {                                             // фонарик погас: таблички меняются местами, без штрафа
      api.note('Фонарик погас. Зажигаем снова!'); limit = 0;
      wait(() => { if (!q || picked >= 0) return; table(); const len = q.data.t.length; limit = left = 24 + len / 6; }, 700);
    }
    function leaves(x, y, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - .5) * .7, y: y + (Math.random() - .5) * .5, vx: (Math.random() - .5) * 3.4, vy: -1 - Math.random() * 2.6, a: Math.random() * 6, t: 0, col: ['#86A570', '#E9A23B', '#A3203F', '#F3B7B4'][i % 4] });
    }
    canvas.addEventListener('pointerdown', e => {
      if (!box || picked >= 0) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left - W / 2, y = e.clientY - r.top - cy;
      if (e.clientY - r.top < api.top()) return;
      const k = exits.length === 3 && y < -u * .5 && Math.abs(x) < u * .9 ? 'U' : Math.abs(x) > u * .5 ? (x < 0 ? 'L' : 'R') : '';
      if (k) choose(exits.indexOf(k));
    });
    function key(k) {
      if (!box || picked >= 0) return false;
      const i = { arrowleft: exits.indexOf('L'), arrowup: exits.indexOf('U'), arrowright: exits.indexOf('R') }[k] ?? (+k >= 1 && +k <= cards.length ? +k - 1 : -1);
      if (i < 0) return false;
      choose(i); return true;
    }
    const auto = ok => choose(ok ? right : (right + 1) % cards.length);

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      topY = api.top(); cy += (view() - cy) * Math.min(1, dt * 6);
      roads.forEach(r => { if (r.grown < r.goal) r.grown = Math.min(r.goal, r.grown + dt * (r.len > 3.5 ? 11 : 5)); });
      decor.forEach(d => { d.grown = Math.min(9, d.grown + dt * 7); });
      if (limit && ready) { left -= dt; if (left <= 0) dark(); }
      light += ((limit ? Math.max(0, left / limit) : q && q.level === 2 && picked < 0 && !api.calm ? .02 : 1) - light) * Math.min(1, dt * 4);
      if (walk) {
        const w = walk, back = w.to < w.s; w.s += (back ? -1 : 1) * dt * w.v; if (back ? w.s <= w.to : w.s >= w.to) w.s = w.to;
        if (w.open) w.r.goal = Math.max(w.r.goal, Math.min(w.r.len, w.s + 2.2));
        const [x, y, dx, dy] = at(w.r, Math.max(0, w.s)); owl.x = x; owl.y = y;
        owl.pose = (back ? -dy : dy) < 0 ? 'back' : 'books'; owl.lift = api.calm ? 0 : Math.abs(Math.sin(time * 13)) * .1;
        if (!steps.length || Math.abs(steps.at(-1)[0] - x) + Math.abs(steps.at(-1)[1] - y) > .36) { steps.push([x, y, dx, dy]); if (steps.length > 60) steps.shift(); }
        if (w.hit && w.s >= w.at) { const f = w.hit; w.hit = null; f(); }
        if (w.s === w.to) { if (walk === w) walk = null; owl.lift = 0; w.end(); }
      }
      owl.squash = Math.max(0, owl.squash - dt * 4); owl.shake = Math.max(0, owl.shake - dt * 2);
      cam.x += (owl.x - cam.x) * Math.min(1, dt * 7); cam.y += (owl.y - cam.y) * Math.min(1, dt * 7);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 6 * dt; b.a += dt * 5; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const sx = x => W / 2 + (x - cam.x) * u, sy = y => cy + (y - cam.y) * u;
    function leafTile() {                                         // бесшовный кусок живой изгороди
      const t = document.createElement('canvas'), g = t.getContext('2d'), n = 480; t.width = t.height = n;
      g.fillStyle = '#7B9B64'; g.fillRect(0, 0, n, n);
      for (let i = 0; i < 520; i++) {
        const x = Math.random() * n, y = Math.random() * n, r = 8 + Math.random() * 13, a = Math.random() * 6;
        g.fillStyle = ['#86A570', '#92B07B', '#6F8F59', '#7F9E69'][i % 4];
        [-n, 0, n].forEach(dx => [-n, 0, n].forEach(dy => { if (x + dx < -30 || x + dx > n + 30 || y + dy < -30 || y + dy > n + 30) return; g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, r * .55, 0, 0, 7); g.fill(); g.restore(); }));
      }
      for (let i = 0; i < 9; i++) { const x = 20 + Math.random() * (n - 40), y = 20 + Math.random() * (n - 40); g.fillStyle = i % 3 ? '#F6D3CB' : '#FDF8EF'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 5, 0, 7); g.fill(); } g.fillStyle = '#E9A23B'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }
      return c.createPattern(t, 'repeat');
    }
    function trace(pts, upto) {
      c.beginPath(); let s = upto; c.moveTo(sx(pts[0][0]), sy(pts[0][1]));
      for (let i = 1; i < pts.length && s > 0; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], l = Math.abs(x - a) + Math.abs(y - b), t = Math.min(1, s / l); c.lineTo(sx(a + (x - a) * t), sy(b + (y - b) * t)); s -= l; }
    }
    function draw() {
      tile = tile || leafTile();
      c.save(); c.translate(W / 2 - cam.x * u, cy - cam.y * u); c.scale(.5, .5); c.fillStyle = tile; c.fillRect((cam.x * u - W / 2) * 2, (cam.y * u - cy) * 2, W * 2, H * 2); c.restore();
      c.lineCap = 'round'; c.lineJoin = 'round';
      const cw = u * .66, seen = d => d.pts.some(([x, y]) => Math.abs(sx(x) - W / 2) < W / 2 + u * 4 && Math.abs(sy(y) - H / 2) < H / 2 + u * 4);
      const far = decor.filter(seen), near = roads.filter(r => r.grown > .05 && seen(r));
      [['#4F7040', cw + 9, -2], ['#D9BE94', cw, 0], ['#F3E3C6', cw - 5, 4]].forEach(([col, w, dy]) => {
        c.strokeStyle = col; c.lineWidth = w; c.save(); c.translate(0, dy);
        far.forEach(d => { trace(d.pts, Math.max(.01, d.grown)); c.stroke(); }); near.forEach(r => { trace(r.pts, r.grown); c.stroke(); });
        c.restore();
      });
      far.forEach(d => { if (d.grown > 5) prop(d); });
      c.fillStyle = 'rgba(155,106,76,.34)'; steps.forEach(([x, y, dx, dy], i) => { const s = i % 2 ? 5 : -5; c.beginPath(); c.ellipse(sx(x) + dy * s, sy(y) + dx * s + 4, dx ? 5 : 3, dx ? 3 : 5, 0, 0, 7); c.fill(); });
      hogs.forEach(([x, y]) => hog(sx(x), sy(y))); if (hogs.length > 6) hogs.shift();
      if (!api.calm) moths.slice(0, q ? 2 + q.level * 2 : 2).forEach(moth);
      if (ready && picked < 0) exits.forEach((k, i) => badge(k, i === queued));
      owlet();
      bits.forEach(b => { c.save(); c.translate(sx(b.x), sy(b.y)); c.rotate(b.a); c.globalAlpha = 1 - b.t / .9; c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); c.restore(); });
      if (light < .99) night();
      const t = topY; c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, Math.floor(t) + 4);
      const g = c.createLinearGradient(0, t + 4, 0, t + 40); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = g; c.fillRect(0, Math.floor(t) + 3, W, 38);
    }
    function badge(k, on) {
      const r = u * .21, b = api.calm ? 0 : Math.sin(time * 4) * 3, x = sx(J[0] + STEP[k][0] * 1.12) + STEP[k][0] * b, y = k === 'U' ? sy(J[1]) + u * .2 - tall() - r - 5 - b : sy(J[1]);
      c.save(); c.translate(x, y); c.fillStyle = 'rgba(67,19,34,.2)'; c.beginPath(); c.arc(0, 4, r, 0, 7); c.fill(); c.fillStyle = on ? '#E9A23B' : '#A3203F'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
      c.rotate(ARROW[k] * Math.PI / 180); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-r * .45, 0); c.lineTo(r * .42, 0); c.moveTo(r * .05, -r * .4); c.lineTo(r * .45, 0); c.lineTo(r * .05, r * .4); c.stroke(); c.restore();
    }
    function prop(d) {                                            // клумба, куст-шар или фонарик в соседнем ходу
      const [x0, y0] = d.pts.at(-1), x = sx(x0), y = sy(y0), r = u * .2;
      if (d.prop === 0) { c.fillStyle = '#5F7F4C'; c.beginPath(); c.arc(x, y - r * .5, r * 1.1, 0, 7); c.fill(); c.fillStyle = '#86A570'; c.beginPath(); c.arc(x - r * .25, y - r * .8, r * .7, 0, 7); c.fill(); }
      else if (d.prop === 1) { for (let k = 0; k < 5; k++) { c.fillStyle = ['#A3203F', '#F3B7B4', '#E9A23B'][k % 3]; c.beginPath(); c.arc(x + Math.cos(k * 1.26) * r * .8, y + Math.sin(k * 1.26) * r * .6, r * .36, 0, 7); c.fill(); } }
      else { c.strokeStyle = '#7C1631'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, y - r * 1.4); c.stroke(); c.fillStyle = 'rgba(233,162,59,.35)'; c.beginPath(); c.arc(x, y - r * 1.8, r * 1.1, 0, 7); c.fill(); c.fillStyle = '#E9A23B'; c.beginPath(); c.arc(x, y - r * 1.8, r * .5, 0, 7); c.fill(); }
    }
    function hog(x, y) {                                          // ёжик сторожит тупик
      const r = u * .2; c.fillStyle = '#8A5B3F'; c.beginPath();
      for (let k = 0; k <= 12; k++) { const a = Math.PI + k / 12 * Math.PI, l = r * (k % 2 ? 1.28 : .98); c.lineTo(x + Math.cos(a) * l, y + 4 + Math.sin(a) * l); } c.fill();
      c.fillStyle = '#E8C9A4'; c.beginPath(); c.ellipse(x, y + 1, r * .62, r * .5, 0, 0, 7); c.fill();
      c.fillStyle = '#431322'; [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * r * .24, y - 2, 2, 0, 7); c.fill(); }); c.beginPath(); c.arc(x, y + 4, 2.8, 0, 7); c.fill();
    }
    function moth(m) {
      const x = W / 2 + Math.sin(time * .35 + m.s) * W * .4 + Math.sin(time * 1.7 + m.s) * 18, y = cy + Math.cos(time * .5 + m.s * 2) * u * 1.6, f = Math.abs(Math.sin(time * 9 + m.s));
      c.fillStyle = m.col; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(x + s * 5 * f, y, 6 * f + 1, 7, s * .5, 0, 7); c.fill(); }); c.fillStyle = '#431322'; c.fillRect(x - 1, y - 5, 2, 10);
    }
    function night() {                                            // круг света вокруг совёнка — это и есть время
      const r = u * (1.15 + 3.4 * light), x = sx(owl.x), y = sy(owl.y) - u * .3, g = c.createRadialGradient(x, y, r * .55, x, y, r * 1.5), a = .6 * Math.min(1, (1 - light) * 3);
      g.addColorStop(0, 'rgba(67,19,34,0)'); g.addColorStop(1, `rgba(67,19,34,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    const tall = () => Math.min(u * 1.28, Math.max(74, (low - topY) * .5));
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = tall(), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, s = owl.squash * .12;
      const x = sx(owl.x) + Math.sin(owl.shake * 26) * owl.shake * 7, y = sy(owl.y) + u * .2;
      c.fillStyle = 'rgba(67,19,34,.16)'; c.beginPath(); c.ellipse(x, y - 1, w * .36, 6, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y - owl.lift * u); c.scale(1 + s - b, 1 - s + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
