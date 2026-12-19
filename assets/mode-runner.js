/* Режим «Бегун»: совёнок бежит по лесной дороге к школе, ученик выбирает ворота с нужными буквами */
window.MODE = {
  help: 'Нажми на ворота, в которые бежать',
  mapHint: 'Выбери дорогу и беги к школе',
  icon(done) {
    const at = [[59, 92, 11], [52, 70, 8.5], [61, 53, 6.5]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="44" ry="5" fill="#F3DCD2"/><path d="M12 108c-4-26 8-58 47-60 39 2 51 34 47 60z" fill="#A9C393"/><path d="M30 108c6-24 14-40 24-60h10c10 20 18 36 24 60z" fill="#F1D3B4"/><path d="M46 48V28l13-12 13 12v20z" fill="#FFF6E6"/><path d="M42 30l17-17 17 17z" fill="#A3203F"/><rect x="54" y="35" width="10" height="13" rx="4" fill="#8A5B3F"/><path d="M59 13V3l11 4-11 4" fill="#E9A23B" stroke="#8A5B3F" stroke-width="1.500"/><circle cx="21" cy="62" r="14" fill="#86A570"/><circle cx="98" cy="64" r="13" fill="#86A570"/>${at.map(([x, y, r], i) => `<path transform="translate(${x} ${y}) rotate(-30)" d="M${-r} 0C${-r * .5} ${-r} ${r * .6} ${-r * .9} ${r} 0C${r * .6} ${r * .9} ${-r * .5} ${r} ${-r} 0z" fill="${done[i] ? '#E9A23B' : '#FDF8EF'}" stroke="${done[i] ? '#B9761B' : '#D9AE8C'}" stroke-width="2"/>`).join('')}</svg>`;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const back = pic('back'), joy = pic('joy');
    const F = 8, FAR = 36, WAIT = 2.700;                            // «фокус» перспективы, где появляются ворота, где совёнок ждёт ответа
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, run = 0, dist = 0, v = 0, goal = 0, near = 0;
    let q = null, cur = null, sets = [], logs = [], gold = [], side = [], bits = [], left = 0, limit = 0, count = 0, shown = 0, retry = false;
    const owl = { lane: 0, to: 0, h: 0, vh: 0, joy: 0, hit: 0, squash: 0, step: 0 };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    }
    /* ---------- перспектива: z это расстояние впереди совёнка ---------- */
    const base = () => H - Math.max(62, H * .1);
    const sky = () => { const t = api.top() + 26; return t + (base() - t) * .2; };   // линия горизонта
    const road = () => Math.min(W * .3, 185);                      // расстояние между дорожками у самого экрана
    const size = z => F / (Math.max(z, -5.5) + F);
    const bend = () => api.calm ? 0 : Math.sin(dist * .012) * Math.min(W * .2, 130);
    const px = (lane, z) => { const s = size(z); return W / 2 + lane * road() * s + bend() * Math.max(0, 1 - s) ** 2; };
    const py = z => { const h = sky(); return h + (base() - h) * size(z); };

    const KIND = ['tree', 'tree', 'fir', 'bush', 'flower', 'shroom', 'fir', 'flower', 'post'];
    const thing = z => ({ z, x: (Math.random() < .5 ? -1 : 1) * (1.95 + Math.random() ** 1.6 * 4.5), k: KIND[Math.random() * KIND.length | 0], s: .8 + Math.random() * .5 });
    function begin() {
      resize(); run++; sets = []; logs = []; gold = []; bits = []; cur = null; q = null; count = 0; near = 0; dist = 0; v = 0; goal = 7; time = 0; prev = 0; retry = false;
      Object.assign(owl, { lane: 0, to: 0, h: 0, vh: 0, joy: 0, hit: 0, squash: 0 });
      side = Array.from({ length: 26 }, (_, i) => thing(i * 1.6)); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { run++; cancelAnimationFrame(raf); cur = null; sets = []; }
    const later = (fn, ms) => { const r = run; setTimeout(() => { if (r === run) fn(); }, ms); };

    function ask(n) {
      q = n; shown = 0;
      sets.forEach(s => { if (s.z > 0) { owl.to = s.gates.find(g => !g.shut).lane; s.gone = true; } });   // после ошибки пробегаем в верные ворота
      const from = Math.max(FAR, ...sets.map(s => s.z + 26));
      cur = { z: from, gates: q.options.map((letter, i) => ({ letter, lane: q.options.length < 3 ? (i ? 1 : -1) : i - 1, shut: false, t: 0 })), pick: null, hedge: q.options.length < 3 };
      sets.push(cur);
      limit = q.level === 2 && !api.calm ? (q.long ? 21 : 14) : 0; left = limit; retry = false;
      /* листики по пути к развилке, на среднем и сложном ещё бревно */
      const start = owl.to, mid = from - 19;
      for (let i = 0; i < 5; i++) gold.push({ z: mid - 6 + i * 1.7, lane: start * Math.max(0, 1 - i / 3), h: 0 });
      if (q.level || Math.random() < .5) { logs.push({ z: mid + 5 }); for (let i = -1; i < 2; i++) gold.push({ z: mid + 5 + i * 1.3, lane: 0, h: i ? 34 : 52 }); }
      cur.gates.forEach(g => { for (let i = 0; i < 2; i++) gold.push({ z: from - 1.6 - i * 1.5, lane: g.lane, h: 0, gate: true }); });
    }
    function choose(g) {
      if (!cur || cur.pick || cur.gone || api.isBusy()) return;
      cur.pick = g; owl.squash = .6;
    }
    function cross() {                                              // совёнок добежал до выбранных ворот
      const s = cur, g = s.pick, ok = api.answer(g.letter), x = px(g.lane, .4), y = base() - road() * 1.25;
      if (ok) {
        owl.joy = 1; jump(1.15); cheer(x, base() - road() * .8, 26); cur = null; s.gone = true;
        api.settle(true, x, y);
      } else {
        g.shut = true; s.z = .9; v = -9; owl.hit = 1.1; cheer(x, base() - road() * .5, 10, ['#8A5B3F', '#B58464']);
        later(() => { cur = null; api.settle(false); }, 750);
      }
    }
    function bush() {                                               // время вышло: впереди куст, задание то же и без штрафа
      v = -20; owl.hit = 1; retry = true; cheer(px(0, 0), base() - 50, 16, ['#86A570', '#5F7F4C']);
      limit *= 1.3; left = limit; api.note('Впереди куст! Выбери ворота слева или справа');
    }
    function jump(k = 1) { if (owl.h > 0) return; owl.vh = 430 * k; owl.h = .1; }
    function cheer(x, y, n, cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4']) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - .5) * 60, y: y + (Math.random() - .5) * 40, vx: (Math.random() - .5) * 340, vy: -80 - Math.random() * 260, a: Math.random() * 6, t: 0, col: cols[i % cols.length] });
    }

    /* ---------- управление: нажатие, свайп, клавиши ---------- */
    let down = null;
    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', e => { down = spot(e); });
    canvas.addEventListener('pointerup', e => {
      if (!down) return;
      const [x, y] = spot(e), dx = x - down[0], dy = y - down[1]; down = null;
      if (dy < -32 && Math.abs(dy) > Math.abs(dx)) { jump(); return; }
      if (!cur) return;
      if (Math.abs(dx) > 32) { choose(cur.gates[dx < 0 ? 0 : cur.gates.length - 1]); return; }
      const ox = px(owl.lane, 0), r = road();
      if (Math.abs(x - ox) < r * .5 && y > base() - bird()) { jump(); return; }   // нажатие на совёнка это прыжок
      if (y < sky() - 40) return;
      choose(cur.gates.slice().sort((a, b) => Math.abs(px(a.lane, Math.min(cur.z, WAIT)) - x) - Math.abs(px(b.lane, Math.min(cur.z, WAIT)) - x))[0]);
    });
    canvas.addEventListener('pointercancel', () => { down = null; });
    function key(k) {
      if (k === 'arrowup' || k === ' ') { jump(); return true; }
      if (!cur || cur.pick) return false;
      const g = cur.gates.find(o => o.letter === k) || (k === 'arrowleft' || k === '1' ? cur.gates[0] : k === 'arrowright' || k === '2' ? cur.gates.at(-1) : null);
      if (!g) return false;
      choose(g); return true;
    }

    /* ---------- движение ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt; shown = Math.min(1, shown + dt * 2);
      near += (api.progress() - near) * Math.min(1, dt * 1.5);
      if (cur && cur.pick && cur.pick.shut) goal = 0;
      else if (cur && cur.pick) goal = 25;
      else if (cur) {
        if (limit) { goal = cur.z > 12 ? 15 : Math.min((cur.z - .9) / Math.max(.4, left), 6); if (cur.z <= 12) left -= dt; if (left <= 0 || cur.z < 1) bush(); }
        else goal = Math.max(0, Math.min(15, (cur.z - WAIT) * 2.4));
      } else goal = sets.some(s => s.z > 0 && !s.gone) ? 0 : 11;
      v += (goal - v) * Math.min(1, dt * (v < 0 ? 4 : 5)); if (Math.abs(v) < .02) v = 0;
      const move = v * dt; dist += move; owl.step += Math.abs(move) * 1.35 + (v === 0 ? 0 : dt * 2);
      [sets, logs, gold].forEach(a => a.forEach(o => { o.z -= move; }));
      side.forEach(o => { o.z -= move; if (o.z < -5) Object.assign(o, thing(o.z + 42)); else if (o.z > 40) o.z -= 45; });

      if (cur && cur.pick && !cur.pick.shut) owl.to = cur.z < 15 ? cur.pick.lane : owl.to;
      else if (cur && !sets.some(s => s.gone && s.z > -1)) owl.to = 0;
      owl.lane += (owl.to - owl.lane) * Math.min(1, dt * 7);
      if (owl.h > 0) { owl.h += owl.vh * dt; owl.vh -= 1250 * dt; if (owl.h <= 0) { owl.h = 0; owl.squash = 1; } }
      logs.forEach(l => {
        if (l.z < 1.9 && l.z > 0 && !l.done && (!q.level || cur && cur.pick || api.calm)) { jump(); l.done = true; }   // на лёгком уровне и после выбора прыгает сам
        if (l.z < .25 && !l.over) { l.over = true; if (owl.h < 14) { owl.hit = .7; v *= .35; const lost = Math.min(3, count); count -= lost; cheer(px(0, 0), base() - 40, 4 + lost * 3, ['#E9A23B', '#8A5B3F']); } }
      });
      gold.forEach(o => { if (!o.got && o.z < .5 && o.z > -.8 && Math.abs(o.lane - owl.lane) < .5 && Math.abs(o.h - owl.h) < 46) { o.got = true; count++; if (!api.calm) bits.push({ x: px(o.lane, 0), y: base() - 46 - owl.h, vx: 0, vy: -160, a: 0, t: .4, col: '#E9A23B' }); } });
      sets = sets.filter(s => s.z > -4.5); logs = logs.filter(s => s.z > -4.5); gold = gold.filter(s => s.z > -3 && !s.got);
      owl.joy = Math.max(0, owl.joy - dt * 1.3); owl.hit = Math.max(0, owl.hit - dt); owl.squash = Math.max(0, owl.squash - dt * 4);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 640 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < 1.1);
      if (cur && cur.pick && !cur.pick.shut && cur.z < .55) cross();
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const bird = () => Math.max(104, Math.min(150, (base() - sky()) * .42));
    function draw() {
      const hz = sky(), b = base(), g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.6, '#FCEFE2'); g.addColorStop(1, '#FAD9C6');
      c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
      const shift = bend() * .35;
      c.fillStyle = 'rgba(255,255,255,.75)'; [[.1, 30, .7], [.8, 46, .9], [.45, 60, .5]].forEach(([x, y, s]) => cloud((x * W + time * 5 * s) % (W + 120) - 60, hz - y, s));
      hill(hz, 46, '#E3D2B4', .9, shift * .5); hill(hz, 28, '#CBD7B0', 2.6, shift);
      school(W / 2 + bend() * .8, hz + 2);
      c.fillStyle = '#A9C393'; c.fillRect(0, hz, W, H - hz);
      /* полосы травы и дороги бегут навстречу */
      for (let i = 46; i >= -3; i--) {
        const z0 = i - ((dist % 2) + 2) % 2, z1 = z0 + 1, y0 = py(z1), y1 = py(z0), odd = i % 2;
        if (y0 > H) continue;
        if (odd) { c.fillStyle = '#9DBA86'; c.fillRect(0, y0, W, y1 - y0 + .6); }
        strip(-1.72, 1.72, z0, z1, odd ? '#D9B391' : '#DFBB99'); strip(-1.6, 1.6, z0, z1, odd ? '#EDCBA9' : '#F1D3B4');
        if (odd) { strip(-.53, -.47, z0, z1, '#FDF0DF'); strip(.47, .53, z0, z1, '#FDF0DF'); }
      }
      const all = [...side.map(o => [o.z, () => scenery(o)]), ...sets.map(s => [s.z, () => gates(s)]), ...logs.map(l => [l.z, () => log(l)]), ...gold.map(o => [o.z + .01, () => leafCoin(o)]), [0, owlet]];
      all.sort((m, n) => n[0] - m[0]).forEach(o => { if (o[0] < 44) o[1](); });
      bits.forEach(k => leaf(k.x, k.y, 9, k.a, k.col, 1 - k.t / 1.1));
      chip();
    }
    function strip(a, d, z0, z1, col) { c.fillStyle = col; c.beginPath(); c.moveTo(px(a, z0), py(z0) + .6); c.lineTo(px(d, z0), py(z0) + .6); c.lineTo(px(d, z1), py(z1)); c.lineTo(px(a, z1), py(z1)); c.fill(); }
    function cloud(x, y, s) { c.beginPath(); c.arc(x, y, 18 * s, 0, 7); c.arc(x + 24 * s, y - 9 * s, 24 * s, 0, 7); c.arc(x + 52 * s, y, 18 * s, 0, 7); c.rect(x, y, 52 * s, 18 * s); c.fill(); }
    function hill(y, h, col, ph, sh) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y + 4); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y - h * (.55 + .45 * Math.sin((x + sh) / Math.max(150, W * .16) + ph))); c.lineTo(W, y + 4); c.fill(); }
    function school(x, y) {                                        // школа на горизонте растёт вместе с раундом
      const s = .42 + near * .75; c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = '#FFF6E6'; c.fillRect(-58, -42, 116, 44); c.fillRect(-20, -66, 40, 68);
      c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(-28, -64); c.lineTo(0, -92); c.lineTo(28, -64); c.fill(); c.fillRect(-62, -48, 42, 8); c.fillRect(20, -48, 42, 8);
      c.fillStyle = '#E9A23B'; [-50, -34, 24, 40].forEach(k => c.fillRect(k, -32, 11, 14));
      c.fillStyle = '#8A5B3F'; c.beginPath(); c.arc(0, -14, 9, Math.PI, 0); c.lineTo(9, 2); c.lineTo(-9, 2); c.fill();
      c.fillStyle = '#FDF8EF'; c.strokeStyle = '#8A5B3F'; c.lineWidth = 2.500; c.beginPath(); c.arc(0, -48, 9, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -53); c.lineTo(0, -48); c.lineTo(4, -46); c.stroke();
      c.beginPath(); c.moveTo(0, -92); c.lineTo(0, -114); c.stroke(); c.fillStyle = '#E9A23B'; c.beginPath(); c.moveTo(1, -114); c.lineTo(20, -108); c.lineTo(1, -101); c.fill(); c.restore();
    }
    const fade = z => Math.min(1, (40 - z) / 8) * (z < -1 ? Math.max(0, 1 + (z + 1) / 3) : 1);
    function scenery(o) {
      const s = size(o.z) * o.s * road() / 108, x = px(o.x, o.z); if (x < -140 * s || x > W + 140 * s) return;
      c.save(); c.globalAlpha = Math.max(0, fade(o.z)); c.translate(x, py(o.z)); c.scale(s, s);
      c.fillStyle = 'rgba(67,19,34,.1)'; c.beginPath(); c.ellipse(0, 0, 34, 7, 0, 0, 7); c.fill();
      if (o.k === 'tree') { c.fillStyle = '#8A5B3F'; c.fillRect(-7, -50, 14, 50); c.fillStyle = '#7F9E69'; ball(0, -92, 40); ball(-26, -70, 27); ball(26, -70, 27); c.fillStyle = '#93B07D'; ball(-8, -100, 26); }
      else if (o.k === 'fir') { c.fillStyle = '#8A5B3F'; c.fillRect(-6, -20, 12, 20); c.fillStyle = '#5F7F4C'; [[0, 38], [-34, 31], [-66, 23]].forEach(([y, w]) => { c.beginPath(); c.moveTo(-w, y - 14); c.lineTo(0, y - 62); c.lineTo(w, y - 14); c.fill(); }); }
      else if (o.k === 'bush') { c.fillStyle = '#7F9E69'; ball(-17, -13, 17); ball(16, -13, 18); ball(0, -24, 20); c.fillStyle = '#A3203F'; [[-14, -17], [4, -28], [18, -14]].forEach(([a, b]) => ball(a, b, 3.500)); }
      else if (o.k === 'flower') { [[-12, -18, '#A3203F'], [3, -27, '#E9A23B'], [15, -16, '#F3B7B4']].forEach(([a, b, col]) => { c.strokeStyle = '#5F7F4C'; c.lineWidth = 3; c.beginPath(); c.moveTo(a, 0); c.lineTo(a, b); c.stroke(); c.fillStyle = col; ball(a, b, 7); c.fillStyle = '#FDF8EF'; ball(a, b, 2.500); }); }
      else if (o.k === 'shroom') { c.fillStyle = '#FFF6E6'; c.fillRect(-6, -20, 12, 20); c.fillStyle = '#C0694A'; c.beginPath(); c.ellipse(0, -18, 20, 17, 0, Math.PI, 0); c.fill(); c.fillStyle = '#FFF6E6'; ball(-8, -25, 3); ball(6, -28, 3); }
      else { c.fillStyle = '#8A5B3F'; c.fillRect(-4, -44, 8, 44); c.fillStyle = '#B58464'; c.beginPath(); c.moveTo(-26, -48); c.lineTo(20, -48); c.lineTo(31, -39); c.lineTo(20, -30); c.lineTo(-26, -30); c.fill(); }
      c.restore();
    }
    const ball = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    function gates(s) {
      const k = size(s.z), u = road() * k, y = py(s.z), a = Math.max(0, fade(s.z));
      if (s.hedge) {                                                // посередине куст: нужно выбрать сторону
        c.save(); c.globalAlpha = a; c.translate(px(0, s.z), y); c.scale(u, u); c.fillStyle = '#6F9159'; ball(-.24, -.2, .23); ball(.24, -.2, .23); ball(0, -.34, .27); c.fillStyle = '#86A570'; ball(-.08, -.4, .17); ball(.22, -.25, .12); c.fillStyle = '#F3B7B4'; [[-.2, -.2], [.06, -.43], [.27, -.2]].forEach(([m, n]) => ball(m, n, .045)); c.restore();
      }
      s.gates.forEach(g => {
        const tilt = api.calm || s.pick ? 0 : Math.sin(time * 1.7 + g.lane) * .025 * (q ? q.level : 0);
        c.save(); c.globalAlpha = a; c.translate(px(g.lane, s.z), y); c.scale(u, u);
        c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(0, 0, .5, .07, 0, 0, 7); c.fill();
        c.fillStyle = '#8A5B3F'; c.fillRect(-.45, -1.05, .11, 1.05); c.fillRect(.34, -1.05, .11, 1.05); c.fillStyle = '#A9785A'; c.fillRect(-.45, -1.05, .04, 1.05); c.fillRect(.34, -1.05, .04, 1.05);
        if (g.shut) { c.fillStyle = '#B58464'; for (let i = 0; i < 4; i++) c.fillRect(-.33 + i * .168, -.72, .15, .7); c.fillStyle = '#8A5B3F'; c.fillRect(-.34, -.58, .68, .08); c.fillRect(-.34, -.2, .68, .08); }
        c.rotate(tilt);
        c.fillStyle = '#7C1631'; round(-.53, -1.52, 1.06, .62, .13); c.fillStyle = '#FFFCF6'; round(-.47, -1.46, .94, .5, .09);
        c.fillStyle = '#A3203F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.scale(.01, .01); c.font = '900 46px Nunito, sans-serif'; c.fillText(g.letter, 0, -123); c.restore();
        c.restore();
      });
    }
    function round(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
    function log(l) {
      const u = road() * size(l.z), y = py(l.z); c.save(); c.globalAlpha = Math.max(0, fade(l.z)); c.translate(px(0, l.z), y); c.scale(u, u);
      c.fillStyle = 'rgba(67,19,34,.14)'; c.beginPath(); c.ellipse(0, .02, 1.35, .07, 0, 0, 7); c.fill();
      c.fillStyle = '#8A5B3F'; round(-1.3, -.24, 2.6, .26, .12); c.fillStyle = '#A9785A'; round(-1.24, -.22, 2.4, .08, .04);
      c.fillStyle = '#E8C7A2'; c.beginPath(); c.ellipse(1.22, -.11, .09, .13, 0, 0, 7); c.fill(); c.strokeStyle = '#B58464'; c.lineWidth = .02; c.beginPath(); c.ellipse(1.22, -.11, .045, .07, 0, 0, 7); c.stroke();
      c.fillStyle = '#86A570'; ball(-.7, -.23, .09); ball(-.58, -.25, .07); c.restore();
    }
    function leaf(x, y, r, a, col, al = 1) { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .5, -r, r * .6, -r * .9, r, 0); c.bezierCurveTo(r * .6, r * .9, -r * .5, r, -r, 0); c.fill(); c.restore(); }
    function leafCoin(o) {
      const s = size(o.z) * road() / 108, x = px(o.lane, o.z), y = py(o.z) - (22 + o.h + Math.sin(time * 3 + o.z) * 3) * s, w = Math.abs(Math.cos(time * 2.2 + o.z * .4)) * .6 + .4;
      c.save(); c.globalAlpha = Math.max(0, fade(o.z)); c.translate(x, y); c.scale(w * s, s); leaf(0, 0, 13, -.6, '#E9A23B', c.globalAlpha); c.strokeStyle = '#B9761B'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 6); c.lineTo(7, -5); c.stroke(); c.restore();
    }
    function owlet() {
      const p = owl.joy > .25 ? joy : back; if (!p.width) return;
      const h = bird() * (p === joy ? 1.05 : 1), w = h * p.width / p.height, x = px(owl.lane, 0), y = base(), pace = api.calm ? 0 : Math.min(1, Math.abs(v) / 9);
      const bob = Math.abs(Math.sin(owl.step * 1.5)) * 10 * pace, sway = Math.sin(owl.step * 1.5) * .075 * pace, rest = api.calm ? 0 : Math.sin(time * 2.4) * .012 * (1 - pace);
      const sq = owl.squash * .12, shake = owl.hit > 0 && !api.calm ? Math.sin(time * 46) * 5 * Math.min(1, owl.hit) : 0;
      c.fillStyle = `rgba(67,19,34,${.2 - Math.min(.12, owl.h / 900)})`; c.beginPath(); c.ellipse(x, y + 2, w * .36 * (1 - Math.min(.4, owl.h / 300)), 8, 0, 0, 7); c.fill();
      c.save(); c.translate(x + shake, y + 6 - bob - owl.h); c.rotate(sway + (owl.to - owl.lane) * .22); c.scale(1 + sq - rest, 1 - sq + rest); c.drawImage(p, -w / 2, -h, w, h); c.restore();
      if (owl.hit > 0) for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; c.fillStyle = '#E9A23B'; spark(x + Math.cos(a) * w * .38, y - h - owl.h + 4 + Math.sin(a) * 8, 8); }
      if (pace > .5 && owl.h === 0 && Math.random() < .25 && bits.length < 60) bits.push({ x: x + (Math.random() - .5) * w * .5, y: y, vx: (Math.random() - .5) * 60, vy: -60, a: 0, t: .6, col: '#E5C3A0' });
    }
    function spark(x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); }
    function chip() {                                              // сколько листиков собрано
      const y = H - 28; c.fillStyle = 'rgba(255,252,246,.92)'; c.save(); c.translate(0, 0); round(12, y - 17, 78, 34, 17); c.restore();
      leaf(34, y, 11, -.6, '#E9A23B'); c.fillStyle = '#431322'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 18px Nunito, sans-serif'; c.fillText(count, 52, y + 1);
    }

    return { begin, ask, stop, key, resize };
  }
};
