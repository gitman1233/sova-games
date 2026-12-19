/* Режим «Зелье»: лаборатория, ученик выбирает склянку с суффиксом, она выливается в котёл */
window.MODE = {
  help: 'Нажми на склянку с нужной буквой',
  mapHint: 'Выбери колбу и начни варить зелье',
  icon(done) {
    const col = ['#A3203F', '#E9A23B', '#86A570'];
    const bands = ['M22 92h74c3 8-2 14-9 14H31c-7 0-12-6-9-14z', 'M31 74h56l9 18H22z', 'M40 56h38l9 18H31z'];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="40" ry="5" fill="#F3DCD2"/><path d="M48 16h22v28l27 48c4 8-1 15-10 15H31c-9 0-14-7-10-15l27-48z" fill="#fff"/>${bands.map((d, i) => `<path d="${d}" fill="${done[i] ? col[i] : '#FBE6DF'}"/>`).join('')}<path d="M48 16h22v28l27 48c4 8-1 15-10 15H31c-9 0-14-7-10-15l27-48z" fill="none" stroke="#7C1631" stroke-width="4" stroke-linejoin="round"/><rect x="42" y="9" width="34" height="10" rx="5" fill="#B9805E"/><path d="M36 92l14-26" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="66" r="4" fill="#fff" fill-opacity=".7"/><circle cx="56" cy="82" r="5" fill="#fff" fill-opacity=".6"/></svg>`;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const COLORS = ['#A3203F', '#E9A23B', '#86A570', '#F0A070', '#6B2A55', '#DB7F8E', '#5F7F4C'];
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), css = (a, o = 1) => `rgba(${a.map(Math.round)},${o})`;
    const rnd = (a, b) => a + Math.random() * (b - a), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, topY = 0, G = {};
    let q = null, vials = [], act = null, bits = [], made = [], focus = -1, shown = 0, limit = 0, left = 0, timers = [];
    let mix = rgb('#DB7F8E'), goal = mix.slice(), good = mix.slice(), boil = 0, hop = 0, joy = 0, pose = 'think';

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      topY = api.top(); measure();
    }
    /* размеры сцены: полка со склянками сверху, котёл снизу */
    function measure() {
      const floor = H - Math.max(40, H * .075), area = floor - topY;
      const vh = Math.max(84, Math.min(132, area * .29)), n = Math.max(2, vials.length);
      const shelf = topY + 16 + vh, r = Math.min(104, W * .23, (floor - shelf) * .3);
      const step = Math.min(W > 700 ? 150 : 124, (W - 20) / n);
      G = { floor, vh, shelf, r, step, x: W / 2 + Math.min(W * .13, 90), rim: floor - r * 1.62, owl: W / 2 - Math.min(W * .29, 190) };
      vials.forEach((v, i) => { v.hx = W / 2 + (i - (vials.length - 1) / 2) * step; v.hy = shelf - vh / 2; });
    }

    function begin() {
      vials = []; bits = []; made = []; act = null; q = null; boil = 0; hop = 0; joy = 0; pose = 'think';
      mix = rgb('#DB7F8E'); goal = mix.slice(); good = mix.slice(); resize();
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function ask(next) {
      q = next; act = null; focus = -1; shown = 0; pose = 'think'; goal = good.slice();
      const cols = COLORS.slice().sort(() => Math.random() - .5), shape = Math.random() * 3 | 0;
      vials = q.options.map((letter, i) => ({ letter, col: cols[i], shape: (shape + i) % 3, a: 0, full: 1, state: '', seed: Math.random() * 6 }));
      limit = q.level === 2 && !api.calm ? (q.long ? 26 : 16) : 0; left = limit;
      measure();
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; vials = []; act = null; q = null; }
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    function choose(v) {
      if (act || !q || !v) return;
      act = { v, t: 0, hit: false, side: v.hx < G.x ? 1 : -1 }; v.state = 'go';
    }
    canvas.addEventListener('pointerdown', e => {
      if (act || !vials.length) return;
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (y > G.shelf + 26 || y < G.shelf - G.vh - 24) return;
      const v = vials.slice().sort((a, b) => Math.abs(a.hx - x) - Math.abs(b.hx - x))[0];
      if (Math.abs(v.hx - x) < G.step / 2 + 4) choose(v);
    });
    function key(k) {
      if (act || !vials.length) return false;
      const like = vials.filter(v => k.length === 1 && v.letter.startsWith(k));
      const v = vials.find(v => v.letter === k) || k && vials['1234'.indexOf(k)] || (like.length === 1 && like[0]);
      if (v) { choose(v); return true; }
      if (k === 'arrowleft') focus = focus < 0 ? 0 : Math.max(0, focus - 1);
      else if (k === 'arrowright') focus = Math.min(vials.length - 1, focus + 1);
      else if ((k === 'enter' || k === ' ') && focus >= 0) choose(vials[focus]);
      else return false;
      return true;
    }

    /* жидкость долетела до котла */
    function splash(v) {
      const ok = api.answer(v.letter);
      hop = 1;
      if (ok) {
        goal = rgb(v.col); good = goal.slice(); boil = 1; joy = 1; pose = 'joy';
        for (let i = 0; i < (api.calm ? 0 : 20); i++) bits.push({ k: 'drop', x: G.x + rnd(-.6, .6) * G.r, y: G.rim, vx: rnd(-130, 130), vy: rnd(-330, -130), r: rnd(3, 7), t: 0, life: 1, col: i % 4 ? v.col : '#FFF3D6' });
        steam('#FFFFFF', 9);
        later(() => { if (!q) return; made.push(v.col); api.settle(true, G.x, G.rim - 20); }, 420);
      } else {
        goal = rgb('#4A3A3E'); pose = 'wave'; steam('#6E5A5E', 20);
        later(() => api.settle(false), 850);
      }
    }
    function steam(col, n) {
      if (api.calm) n = Math.min(n, 4);
      for (let i = 0; i < n; i++) bits.push({ k: 'puff', x: G.x + rnd(-.6, .6) * G.r, y: G.rim - rnd(0, 14), vx: rnd(-26, 26), vy: rnd(-95, -40), r: rnd(9, 20), t: -i * .035, life: rnd(1.1, 1.8), col });
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      const t = api.top(); topY += (t - topY) * Math.min(1, dt * 7); measure();
      shown = Math.min(1, shown + dt * 3);
      if (act) pour(dt);
      if (limit && !act && q) {
        left -= dt;
        if (left <= 0) { left = limit; api.note('Огонь погас. Разожгли снова, выбирай спокойно'); steam('#CDB9B6', 10); }
      }
      mix = mix.map((m, i) => m + (goal[i] - m) * Math.min(1, dt * 4));
      boil = Math.max(0, boil - dt * .5); hop = Math.max(0, hop - dt * 2.4); joy = Math.max(0, joy - dt * 1.1);
      if (!api.calm && Math.random() < dt * (3 + boil * 26)) bits.push({ k: 'bub', x: G.x + rnd(-.72, .72) * G.r, y: G.rim + rnd(-3, 5), vx: 0, vy: boil ? rnd(-60, -20) : -8, r: rnd(3, 5 + boil * 6), t: 0, life: rnd(.5, 1 + boil * .5), col: css(mix) });
      if (!api.calm && Math.random() < dt * 1.3) steam('#FFFFFF', 1);
      bits.forEach(b => { b.t += dt; if (b.t < 0) return; b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 'drop') b.vy += 720 * dt; if (b.k === 'puff') b.r += dt * 15; });
      bits = bits.filter(b => b.t < b.life);
      draw(); raf = requestAnimationFrame(tick);
    }
    /* склянка летит к котлу, наклоняется, выливается и уходит назад */
    function pour(dt) {
      const v = act.v, s = act.side, h = G.vh; act.t += dt * (api.calm ? 1.5 : 1);
      const up = ease(Math.min(1, act.t / .42)), tilt = ease(Math.max(0, Math.min(1, (act.t - .26) / .32)));
      const back = act.t > 1.35 ? ease(Math.min(1, (act.t - 1.35) / .4)) : 0;
      const tx = G.x - s * h * .46, ty = G.rim - h * .18 - Math.min(46, h * .42);
      v.x = v.hx + (tx - v.hx) * up - s * back * 26; v.y = v.hy + (ty - v.hy) * up - Math.sin(up * Math.PI) * 18 - back * 20;
      v.a = s * tilt * 1.98; v.fade = back;
      v.full = 1 - Math.max(0, Math.min(1, (act.t - .5) / .75));
      act.flow = act.t > .52 && act.t < 1.28;
      if (!act.hit && act.t > .68) { act.hit = true; splash(v); }
    }

    /* ---------- рисование ---------- */
    function draw() {
      room(); if (W > 820) decor();
      shelf(); hearth(); owlet();
      if (act && act.flow) stream();
      pot();
      bits.forEach(b => {
        if (b.t < 0) return; const p = b.t / b.life;
        c.globalAlpha = b.k === 'puff' ? .55 * Math.min(1, p * 5) * (1 - p) : b.k === 'bub' ? .85 * (1 - p * p) : 1 - p;
        c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.k === 'bub' ? b.r * (.4 + p) : b.r, 0, 7); c.fill();
        if (b.k === 'bub') { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(b.x - b.r * .3, b.y - b.r * .3, b.r * .28, 0, 7); c.fill(); }
      });
      c.globalAlpha = 1;
      vials.forEach((v, i) => { if (v !== (act && act.v)) vial(v, i); });
      if (act) vial(act.v, -1);
      trophies();
    }
    function room() {
      const g = c.createLinearGradient(0, 0, 0, G.floor);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.35, '#FDF4EA'); g.addColorStop(1, '#F8DCD3');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const x = G.owl, w = Math.min(64, W * .15), b = G.floor - 74, y = Math.max(G.shelf + 34, b - w * 3.6);   // окно за совёнком
      if (b - y > 70) {
        c.fillStyle = '#F3C9BE'; arch(x, y - 7, w + 8, b + 7); c.fillStyle = '#FFF6E4'; arch(x, y, w, b);
        c.save(); arch(x, y, w, b, true); c.clip();
        c.fillStyle = '#F6D9A8'; c.beginPath(); c.arc(x + w * .35, y + w * .75, w * .3, 0, 7); c.fill();
        c.fillStyle = '#E7B9AE'; c.beginPath(); c.ellipse(x - w * .5, b + 6, w, 34, 0, 0, 7); c.ellipse(x + w * .7, b + 10, w, 30, 0, 0, 7); c.fill();
        c.restore();
        c.strokeStyle = '#F3C9BE'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, b); c.moveTo(x - w, y + (b - y) * .5); c.lineTo(x + w, y + (b - y) * .5); c.stroke();
      }
      c.fillStyle = '#D9A98E'; c.fillRect(0, G.floor - 10, W, H);
      c.fillStyle = '#E8C1A8'; c.fillRect(0, G.floor - 10, W, 7);
      c.strokeStyle = 'rgba(124,74,52,.2)'; c.lineWidth = 2;
      for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(W / 2 + i * 90, G.floor - 2); c.lineTo(W / 2 + i * 150, H); c.stroke(); }
    }
    function arch(x, y, w, b, only) { c.beginPath(); c.moveTo(x - w, b); c.lineTo(x - w, y + w); c.arc(x, y + w, w, Math.PI, 0); c.lineTo(x + w, b); c.closePath(); if (!only) c.fill(); }
    /* на широком экране по бокам стоят стеллажи */
    function decor() {
      [-1, 1].forEach(s => {
        const x = W / 2 + s * Math.min(W * .39, 530), w = 170, y0 = G.shelf - 40;
        for (let k = 0; k < 3; k++) {
          const y = y0 + k * (G.floor - y0 - 40) / 2.6 + 30; if (y > G.floor - 30) break;
          c.fillStyle = '#B9805E'; round(x - w / 2, y, w, 11, 5); c.fillStyle = 'rgba(67,19,34,.1)'; c.fillRect(x - w / 2 + 8, y + 11, w - 16, 5);
          for (let i = 0; i < 4; i++) {
            const bx = x - w / 2 + 26 + i * 39, t = (i * 3 + k * 2 + (s > 0 ? 1 : 0)) % 5, col = ['#E8B4AE', '#EBC98F', '#BCCFA9', '#D9A2A9', '#CDB3C4'][(i + k * 2) % 5];
            c.fillStyle = col;
            if (t < 2) { round(bx - 13, y - 40, 26, 40, 8); c.fillStyle = '#B9805E'; round(bx - 10, y - 47, 20, 9, 4); c.fillStyle = 'rgba(255,255,255,.55)'; round(bx - 9, y - 28, 18, 14, 3); }
            else if (t < 4) { round(bx - 14, y - 46, 11, 46, 2); c.fillStyle = '#C98F86'; round(bx - 2, y - 52, 13, 52, 2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(bx - 2, y - 42, 13, 4); }
            else { c.beginPath(); c.arc(bx, y - 16, 16, 0, 7); c.fill(); c.fillRect(bx - 5, y - 46, 10, 20); c.fillStyle = '#B9805E'; round(bx - 7, y - 51, 14, 8, 3); }
          }
        }
      });
    }
    function round(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
    function shelf() {
      const w = Math.min(W - 12, Math.max(260, vials.length * G.step + 24)), y = G.shelf;
      c.fillStyle = '#8A5B3F'; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(W / 2 + s * (w / 2 - 22), y + 10); c.lineTo(W / 2 + s * (w / 2 - 36), y + 10); c.lineTo(W / 2 + s * (w / 2 - 22), y + 30); c.fill(); });
      c.fillStyle = '#B9805E'; round(W / 2 - w / 2, y, w, 13, 6);
      c.fillStyle = 'rgba(255,255,255,.28)'; round(W / 2 - w / 2 + 6, y + 2, w - 12, 3, 2);
      c.fillStyle = 'rgba(67,19,34,.08)'; c.fillRect(W / 2 - w / 2 + 12, y + 13, w - 24, 6);
    }
    function body(s, w, h) {                                        // контур склянки, центр в нуле
      const n = w * .2, t = -h / 2 + h * .1, b = h / 2;
      c.beginPath(); c.moveTo(-n, t);
      if (s === 0) { c.lineTo(-n, -h * .16); c.bezierCurveTo(-w * .62, -h * .06, -w * .62, b, -w * .26, b); c.lineTo(w * .26, b); c.bezierCurveTo(w * .62, b, w * .62, -h * .06, n, -h * .16); }
      else if (s === 1) { c.lineTo(-n, -h * .2); c.lineTo(-w * .5, b - 12); c.quadraticCurveTo(-w * .52, b, -w * .38, b); c.lineTo(w * .38, b); c.quadraticCurveTo(w * .52, b, w * .5, b - 12); c.lineTo(n, -h * .2); }
      else { c.lineTo(-n, -h * .24); c.quadraticCurveTo(-w * .44, -h * .2, -w * .44, -h * .04); c.lineTo(-w * .44, b - 10); c.quadraticCurveTo(-w * .44, b, -w * .34, b); c.lineTo(w * .34, b); c.quadraticCurveTo(w * .44, b, w * .44, b - 10); c.lineTo(w * .44, -h * .04); c.quadraticCurveTo(w * .44, -h * .2, n, -h * .24); }
      c.lineTo(n, t); c.closePath();
    }
    function vial(v, i) {
      const h = G.vh, w = Math.min(h * .84, G.step - 8), go = v.state === 'go', lv = q ? q.level : 0;
      const bob = go || api.calm || !lv ? 0 : Math.sin(time * 2 + v.seed) * .05 * lv, pop = Math.min(1, Math.max(0, shown * 1.5 - Math.max(0, i) * .12));
      let a = go ? 1 - (v.fade || 0) : act && act.hit ? .45 : 1;
      c.save(); c.globalAlpha = a * pop;
      if (go) { c.translate(v.x, v.y); c.rotate(v.a); }
      else { c.translate(v.hx, v.hy + h / 2); c.rotate(bob); c.translate(0, -h / 2 - (focus === i ? 8 : 0) + (1 - pop) * 14); }
      body(v.shape, w, h); c.fillStyle = 'rgba(255,255,255,.82)'; c.fill();
      c.save(); c.clip(); c.rotate(-(go ? v.a : bob));
      const lvl = go ? -h * .08 + (1 - v.full) * h * .62 : -h * .08, wave = api.calm ? 0 : 2.5;
      c.fillStyle = v.col; c.beginPath(); c.moveTo(-h, h);
      for (let x = -h; x <= h; x += 8) c.lineTo(x, lvl + Math.sin(x * .12 + time * 4 + v.seed) * wave);
      c.lineTo(h, h); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      if (!api.calm) for (let k = 0; k < 3; k++) { const u = (time * .35 + k / 3 + v.seed) % 1; c.beginPath(); c.arc(Math.sin(k * 9 + v.seed) * w * .3, h / 2 - u * (h / 2 - lvl), 2.6, 0, 7); c.fill(); }
      c.restore();
      body(v.shape, w, h); c.strokeStyle = focus === i ? '#7C1631' : '#B98D97'; c.lineWidth = focus === i ? 5 : 3; c.lineJoin = 'round'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .08, -h * .34); c.lineTo(-w * .08, -h * .22); c.stroke();
      if (!go) { c.fillStyle = '#A9785A'; round(-w * .17, -h / 2 - 2, w * .34, h * .13, 4); }
      else { c.strokeStyle = '#B98D97'; c.lineWidth = 5; c.beginPath(); c.moveTo(-w * .25, -h * .4); c.lineTo(w * .25, -h * .4); c.stroke(); }
      const text = v.letter, lw = Math.max(h * .42, Math.min(w * .86, text.length * h * .2 + h * .14)), lh = h * .4;   // бумажная этикетка
      c.fillStyle = '#FFFDF7'; c.shadowColor = 'rgba(67,19,34,.25)'; c.shadowBlur = 5; c.shadowOffsetY = 2; round(-lw / 2, h * .02, lw, lh, 7); c.shadowColor = 'transparent';
      c.fillStyle = '#431322'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `900 ${text.length > 1 ? Math.min(h * .3, lw / text.length * 1.35) : h * .37}px Nunito, sans-serif`; c.fillText(text, 0, h * .02 + lh * .5 - h * .012);
      c.restore();
    }
    function stream() {
      const v = act.v, h = G.vh, x = v.x + Math.sin(v.a) * h * .42, y = v.y - Math.cos(v.a) * h * .42, u = Math.min(1, (act.t - .52) / .16), end = y + (G.rim + 4 - y) * u, w = 10 * Math.min(1, (1.28 - act.t) * 5);
      c.strokeStyle = v.col; c.lineWidth = Math.max(2, w); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + act.side * 9, y + 4, x + act.side * 8, end); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(1, w * .25); c.beginPath(); c.moveTo(x + act.side * 5, y + 8); c.lineTo(x + act.side * 6, end); c.stroke();
    }
    function hearth() {
      const x = G.x, y = G.floor, r = G.r, fire = limit ? Math.max(.12, left / limit) : 1;
      c.fillStyle = 'rgba(67,19,34,.13)'; c.beginPath(); c.ellipse(x, y + 9, r * 1.15, 11, 0, 0, 7); c.fill();
      c.strokeStyle = '#8A5B3F'; c.lineWidth = r * .15; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * .62, y + 2); c.lineTo(x + r * .5, y - 5); c.moveTo(x + r * .62, y + 2); c.lineTo(x - r * .5, y - 5); c.stroke();
      [['#A3203F', 1], ['#E9A23B', .72], ['#FFE3A6', .4]].forEach(([col, k], n) => {
        c.fillStyle = col; c.globalAlpha = .9;
        for (let i = -2; i <= 2; i++) {
          const f = api.calm ? 1 : .82 + .18 * Math.sin(time * 9 + i * 2 + n), hh = r * (.52 - Math.abs(i) * .09) * k * fire * f, w = r * .17 * (k + .2), fx = x + i * r * .24;
          c.beginPath(); c.moveTo(fx - w, y - 4); c.quadraticCurveTo(fx - w * .9, y - 4 - hh * .6, fx + (api.calm ? 0 : Math.sin(time * 6 + i) * 3), y - 4 - hh); c.quadraticCurveTo(fx + w * .9, y - 4 - hh * .6, fx + w, y - 4); c.fill();
        }
      });
      c.globalAlpha = 1;
    }
    function pot() {
      const r = G.r, s = Math.sin(hop * Math.PI) * 7, x = G.x, y = G.rim - s, bad = goal[0] < 80 ? Math.sin(time * 46) * hop * 3 : 0;
      c.save(); c.translate(x + (api.calm ? 0 : bad), y);
      c.fillStyle = '#3B1A2B'; [-1, 1].forEach(d => { c.beginPath(); c.moveTo(d * r * .72, r * .95); c.lineTo(d * r * .86, r * 1.6 + s); c.lineTo(d * r * .66, r * 1.6 + s); c.lineTo(d * r * .42, r * 1.1); c.fill(); });
      const g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#6A3B50'); g.addColorStop(.35, '#5A2C42'); g.addColorStop(1, '#3B1A2B');
      c.fillStyle = g; c.beginPath(); c.moveTo(-r * .95, 0); c.bezierCurveTo(-r * 1.32, r * .9, -r * .6, r * 1.28, 0, r * 1.28); c.bezierCurveTo(r * .6, r * 1.28, r * 1.32, r * .9, r * .95, 0); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = r * .08; c.lineCap = 'round'; c.beginPath(); c.arc(-r * .02, r * .42, r * .86, Math.PI * .78, Math.PI * 1.02); c.stroke();
      c.fillStyle = '#7B4A60'; c.beginPath(); c.ellipse(0, 0, r * 1.06, r * .25, 0, 0, 7); c.fill();
      c.fillStyle = '#2E1320'; c.beginPath(); c.ellipse(0, 0, r * .93, r * .185, 0, 0, 7); c.fill();
      c.save(); c.beginPath(); c.ellipse(0, 0, r * .93, r * .185, 0, 0, 7); c.clip();
      c.fillStyle = css(mix); c.beginPath(); c.ellipse(0, r * .05, r * .92, r * .18, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.ellipse(Math.sin(time) * r * .1, r * .06, r * (.45 + .06 * Math.sin(time * 2)), r * .075, 0, .3, 2.6); c.stroke();
      c.restore();
      c.fillStyle = css(mix); [[-.55, .34], [-.4, .2], [.62, .28]].forEach(([k, l]) => round(r * k, r * .17, r * .1, r * l * (1 + boil * .4), r * .05));   // потёки зелья
      c.restore();
    }
    function owlet() {
      const p = P[pose]; if (!p.width) return;
      const h = Math.min(150, (G.floor - G.shelf) * .56, W * .36), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, up = api.calm ? 0 : Math.abs(Math.sin(joy * Math.PI * 2)) * 22 * joy;
      c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(G.owl, G.floor + 6, w * .42, 8, 0, 0, 7); c.fill();
      c.save(); c.translate(G.owl, G.floor + 8 - up); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    /* готовые зелья на полу */
    function trophies() {
      const s = Math.min(24, (W - 24) / 14), y = H - 8;
      made.forEach((col, i) => {
        const x = W / 2 + (i - (made.length - 1) / 2) * s;
        c.fillStyle = '#FFFDF7'; c.beginPath(); c.arc(x, y - 8, s * .36, 0, 7); c.fill(); c.fillRect(x - 3, y - 22, 6, 10);
        c.fillStyle = col; c.beginPath(); c.arc(x, y - 8, s * .28, 0, 7); c.fill(); c.fillStyle = '#8A5B3F'; c.fillRect(x - 3.5, y - 25, 7, 4);
      });
    }

    return { begin, ask, stop, key, resize };
  }
};
