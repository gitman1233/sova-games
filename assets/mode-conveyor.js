/* Режим «Конвейер»: ящик со словом едет к развилке, ученик переводит стрелку на нужный вагон */
window.MODE = {
  help: 'Нажми на вагон с нужной буквой',
  mapHint: 'Выбери вагон и запусти ленту',
  icon(done) {
    const at = [[20, 62], [49, 62], [34, 37]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="108" rx="48" ry="5" fill="#F3DCD2"/><path d="M6 102h106" stroke="#B98D97" stroke-width="5" stroke-linecap="round"/><path d="M14 70h62v22H14z" fill="#7C1631"/><path d="M80 44h20c6 0 10 4 10 10v38H80z" fill="#A3203F"/><path d="M86 52h16v14H86z" fill="#FFF3D6"/><path d="M92 30h10v14H92z" fill="#7C1631"/><path d="M74 84h8" stroke="#431322" stroke-width="5"/>${at.map(([x, y], i) => `<rect x="${x}" y="${y}" width="26" height="23" rx="4" fill="${done[i] ? '#E9A23B' : '#FBE6DF'}" stroke="${done[i] ? '#B06A1E' : '#DFA9A8'}" stroke-width="3"/><path d="M${x + 13} ${y + 2}v19" stroke="${done[i] ? '#B06A1E' : '#DFA9A8'}" stroke-width="3"/>`).join('')}<path d="M12 78h66v15H12z" fill="#A3203F"/>${[26, 62, 94].map(x => `<circle cx="${x}" cy="96" r="9" fill="#431322"/><circle cx="${x}" cy="96" r="3.500" fill="#F3B7B4"/>`).join('')}</svg>`;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, topY = 0, G = {};
    let q = null, cars = [], gone = [], box = null, pick = -1, focus = -1, bits = [], made = 0, roll = 0, speed = 0, needle = 0, limit = 0, left = 0, timers = [], pose = 'think', joy = 0, stamp = null, puffT = 0;

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      topY = api.top(); measure();
    }
    /* сверху ворота, посередине поворотный круг, внизу поезд */
    function measure() {
      const n = Math.max(2, cars.length), carH = clamp((H - topY) * .17, 74, 100), rail = H - Math.max(16, H * .03), carTop = rail - carH;
      const area = carTop - topY, span = Math.min(W - 12, n > 2 ? 720 : 520), step = span / n;
      G = { carH, rail, carTop, step, carW: Math.min(step - 10, 190), gate: topY + 10, bw: Math.min(116, W * .3), x: W / 2 };
      G.gateH = clamp(area * .13, 34, 54); G.start = G.gate + G.gateH * .5; G.fork = topY + area * .6; G.r = G.bw * .6;
      G.bh = clamp(area * .17, 50, 74); G.wait = G.fork - G.r * .55;
      cars.forEach((k, i) => { k.hx = W / 2 + (i - (cars.length - 1) / 2) * step; });
    }

    function begin() {
      cars = []; gone = []; box = null; bits = []; made = 0; pick = -1; q = null; pose = 'think'; joy = 0; stamp = null; speed = 0; needle = 0;
      resize(); prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function ask(next) {
      q = next; pick = -1; focus = -1; pose = 'think'; stamp = null;
      if (cars.length) gone = cars.map(k => ({ ...k, t: 0 }));
      cars = q.options.map(letter => ({ letter, load: 0, glow: 0 })); measure();
      box = { y: G.start - G.bh, x: G.x, a: 0, s: 1, o: 1, state: 'in', t: 0, text: label(), sign: '' };
      limit = q.level === 2 && !api.calm ? (q.long ? 26 : 16) : 0; left = limit; needle = 0;
    }
    /* слово с пропуском берём с экрана: на ящике оно написано так же */
    function label() {
      const gap = document.querySelector('#word .gap.now'), w = gap && gap.closest('.w');
      return w ? [...w.childNodes].map(n => n === gap ? '\u0001' : n.textContent).join('') : '';
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; cars = []; gone = []; box = null; q = null; }
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    function choose(i) { if (!q || !box || pick >= 0 || !cars[i] || box.state === 'back') return; pick = i; cars[i].glow = 1; }
    canvas.addEventListener('pointerdown', e => {
      if (!cars.length || pick >= 0) return;
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (y < G.fork + G.r * .5) return;                          // ниже развилки любая точка относится к ближайшему вагону
      const i = cars.map((k, j) => [Math.abs(k.hx - x), j]).sort((a, b) => a[0] - b[0])[0];
      if (i[0] < G.step * .6) choose(i[1]);
    });
    function key(k) {
      if (!cars.length || pick >= 0) return false;
      const like = cars.filter(v => k.length === 1 && v.letter.startsWith(k));
      let i = cars.findIndex(v => v.letter === k);
      if (i < 0) i = '1234'.slice(0, cars.length).indexOf(k);
      if (i < 0 && like.length === 1) i = cars.indexOf(like[0]);
      if (k && i >= 0) { choose(i); return true; }
      if (k === 'arrowleft') focus = focus < 0 ? 0 : Math.max(0, focus - 1);
      else if (k === 'arrowright') focus = Math.min(cars.length - 1, focus + 1);
      else if ((k === 'enter' || k === ' ' || k === 'arrowdown') && focus >= 0) choose(focus);
      else return false;
      return true;
    }

    /* точка на боковой ленте, t от развилки до вагона */
    function path(hx, t) {
      const x0 = G.x, y0 = G.fork, x2 = hx, y2 = G.carTop + 6, x1 = x0 + (x2 - x0) * .92, y1 = y0 + (y2 - y0) * .3, u = 1 - t;
      return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2];
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      const t = api.top(); topY += (t - topY) * Math.min(1, dt * 7); measure();
      if (box) drive(dt);
      speed += ((box && box.moving ? 1 : 0) - speed) * Math.min(1, dt * 8); roll += dt * speed * 120;
      cars.forEach(k => { k.load = Math.max(0, k.load - dt * 2.5); });
      gone.forEach(k => { k.t += dt; }); gone = gone.filter(k => k.t < .9);
      const want = pick >= 0 ? Math.atan2(cars[pick].hx - G.x, (G.carTop - G.fork) * .8) : api.calm ? 0 : Math.sin(time * 1.6) * .5;
      needle += (want - needle) * Math.min(1, dt * (pick >= 0 ? 12 : 3));
      joy = Math.max(0, joy - dt * 1.1); puffT = Math.max(0, puffT - dt);
      if (stamp) { stamp.t += dt; if (stamp.t > .62) stamp = null; }
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.a += b.va * dt; }); bits = bits.filter(b => b.t < b.life);
      draw(); raf = requestAnimationFrame(tick);
    }
    function drive(dt) {
      const b = box; b.t += dt; b.moving = false;
      if (b.state === 'in') {
        const rest = G.wait, fast = G.start + (rest - G.start) * .38, lv = q.level;
        if (pick >= 0) { b.y = Math.min(G.fork, b.y + dt * (rest - G.start) * 3.4); b.moving = true; if (b.y >= G.fork) { b.state = 'side'; b.t = 0; } return; }
        // лёгкий уровень: подъехал и ждёт; дальше лента ползёт медленнее
        if (b.y < fast || lv === 0) { const v = Math.min((rest - G.start) * 1.5, (lv ? 999 : (rest - b.y) * 5 + 4)); if (b.y < rest - 1) { b.y = Math.min(rest, b.y + v * dt); b.moving = rest - b.y > 3; } }
        else if (b.y < rest) { const way = rest - fast; b.y = Math.min(rest, b.y + way / (limit ? limit - 1 : 7) * dt); b.moving = true; }
        if (limit) { left -= dt; if (left <= 0) { b.state = 'back'; b.t = 0; api.note('Ящик едет на второй круг, успеешь'); } }
      } else if (b.state === 'back') {
        b.moving = true; b.y -= dt * (G.fork - G.start) * 1.6;
        if (b.y < G.start - G.bh) { b.state = 'in'; left = limit; }
      } else if (b.state === 'side') {
        b.moving = true; b.k = Math.min(1, b.t / (api.calm ? .35 : .55));
        const e = b.k * .62; [b.x, b.y] = path(cars[pick].hx, e);
        if (b.k >= 1) check();
      } else if (b.state === 'stamped') {
        if (b.t > .52) { b.state = 'hop'; b.t = 0; b.x0 = b.x; b.y0 = b.y; }
      } else if (b.state === 'hop') {
        const k = Math.min(1, b.t / .38), tx = cars[pick].hx, ty = G.carTop + G.bh * .34;
        b.x = b.x0 + (tx - b.x0) * k; b.y = b.y0 + (ty - b.y0) * k - Math.sin(k * Math.PI) * 34; b.s = 1 - k * .22;
        if (k >= 1 && !b.inside) { b.inside = true; b.state = 'done'; cars[pick].load = 1; made++; spark(b.x, G.carTop, 14); }
      } else if (b.state === 'done') {
        b.x = cars[pick].hx; b.y = G.carTop + G.bh * .34 + Math.sin(cars[pick].load * Math.PI) * 5;
      } else if (b.state === 'fall') {
        b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.o = clamp(1.25 - b.t * 1.7);
      }
    }
    function check() {
      const b = box, k = cars[pick], ok = api.answer(k.letter);
      b.moving = false; b.t = 0;
      if (ok) {
        b.state = 'stamped'; stamp = { t: 0 }; pose = 'joy'; joy = 1;
        later(() => { if (!box) return; box.sign = k.letter; spark(box.x, box.y, 10); api.settle(true, box.x, box.y); }, 230);
      } else {
        b.state = 'fall'; const s = k.hx < G.x - 5 ? 1 : k.hx > G.x + 5 ? -1 : Math.random() < .5 ? 1 : -1;
        b.vx = s * 120; b.vy = -230; b.va = s * 3.4; pose = 'wave';
        dust(b.x, b.y + G.bh * .4); later(() => api.settle(false), 800);
      }
    }
    function spark(x, y, n) {
      if (api.calm) return; const cols = ['#E9A23B', '#A3203F', '#F3B7B4', '#86A570'];
      for (let i = 0; i < n; i++) { const a = rnd(-2.9, -.2), v = rnd(90, 260); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 520, a: rnd(0, 6), va: rnd(-8, 8), r: rnd(3, 6), t: 0, life: rnd(.5, .9), col: cols[i % 4] }); }
    }
    function dust(x, y) { if (api.calm) return; for (let i = 0; i < 12; i++) bits.push({ x: x + rnd(-30, 30), y, vx: rnd(-70, 70), vy: rnd(-60, -10), g: 0, a: 0, va: 0, r: rnd(7, 15), t: 0, life: rnd(.5, .9), col: '#D9BFB4', soft: true }); }

    /* ---------- рисование ---------- */
    function round(x, y, w, h, r) { r = clamp(r, 0, Math.min(w, h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function draw() {
      hall(); rails();
      cars.forEach(k => lane(k)); main(); disc(); owlet(); stack();
      gone.forEach(k => { const s = ease(clamp(k.t / .7)) * (W + 120); wagon(k, k.hx + s, 0); if (k.box) crate({ ...k.box, x: k.hx + s }); wagon(k, k.hx + s, 1); });
      const arrive = k => k.hx - (gone.length ? (1 - ease(clamp((gone[0].t - .15) / .7))) * (W + 60) : 0);
      cars.forEach(k => wagon(k, arrive(k), 0));
      const inCar = box && (box.state === 'hop' || box.state === 'done');
      if (box && inCar) crate(box);
      cars.forEach((k, i) => wagon(k, arrive(k), 1, i));
      if (box && !inCar) { c.save(); if (box.state === 'in' || box.state === 'back') { c.beginPath(); c.rect(0, G.gate + G.gateH * .62, W, H); c.clip(); } crate(box); c.restore(); }
      gate(); press();
      bits.forEach(b => { c.save(); c.globalAlpha = (b.soft ? .6 : 1) * (1 - b.t / b.life); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col; if (b.soft) { c.beginPath(); c.arc(0, 0, b.r * (1 + b.t), 0, 7); c.fill(); } else c.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); c.restore(); });
      if (box && box.inside && cars[pick]) cars[pick].box = box;
    }
    function hall() {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FDF8EF'); g.addColorStop(.45, '#FDF1E8'); g.addColorStop(1, '#F6D6CC');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const y0 = G.fork - Math.min(150, (G.fork - topY) * .62), s = Math.min(64, W * .16);             // окна цеха
      for (let x = W / 2 - s * 2.2, k = 0; k < 14; k++) [-1, 1].forEach(d => {
        const wx = W / 2 + d * (s * 2.1 + k * s * 1.7); if (Math.abs(wx - W / 2) > W / 2 + s || G.fork - topY < 190) return;
        const wy = topY + 26, wh = Math.min(s * 1.3, (G.fork - topY) * .34); c.fillStyle = '#F6D3CB'; round(wx - s * .62, wy - 5, s * 1.24, wh + 10, 10); c.fill(); c.fillStyle = '#FFF6E4'; round(wx - s * .52, wy, s * 1.04, wh, 7); c.fill();
        c.strokeStyle = '#F6D3CB'; c.lineWidth = 4; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + wh); c.moveTo(wx - s * .5, wy + wh * .5); c.lineTo(wx + s * .5, wy + wh * .5); c.stroke();
      });
      const f = G.fork - 4; c.fillStyle = '#F1CBBD'; c.fillRect(0, f, W, H - f);
      c.fillStyle = 'rgba(163,32,63,.1)'; c.fillRect(0, f, W, 5);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(W / 2 + i * 70, f + 5); c.lineTo(W / 2 + i * 130, H); c.stroke(); }
    }
    function rails() {
      const y = G.rail; c.fillStyle = '#DDAE9E'; c.fillRect(0, y - 6, W, H - y + 6);
      c.fillStyle = '#A9785A'; for (let x = (W / 2) % 34 - 34; x < W; x += 34) { round(x, y + 1, 20, 8, 3); c.fill(); }
      c.fillStyle = '#7A4A57'; c.fillRect(0, y - 2, W, 5);
    }
    function band(trace) {
      c.lineCap = 'butt'; c.lineJoin = 'round'; c.setLineDash([]);
      c.strokeStyle = 'rgba(67,19,34,.14)'; c.lineWidth = G.bw + 12; c.save(); c.translate(0, 7); c.beginPath(); trace(); c.stroke(); c.restore();
      c.strokeStyle = '#B98D97'; c.lineWidth = G.bw + 8; c.beginPath(); trace(); c.stroke();
      c.strokeStyle = '#5B3644'; c.lineWidth = G.bw - 6; c.beginPath(); trace(); c.stroke();
      c.strokeStyle = '#714858'; c.lineWidth = G.bw - 16; c.setLineDash([5, 19]); c.lineDashOffset = -roll; c.beginPath(); trace(); c.stroke(); c.setLineDash([]);
    }
    function lane(k) {
      const on = cars[pick] === k;
      band(() => { const [x1, y1] = [G.x + (k.hx - G.x) * .92, G.fork + (G.carTop + 6 - G.fork) * .3]; c.moveTo(G.x, G.fork); c.quadraticCurveTo(x1, y1, k.hx, G.carTop + 30); });
      if (on) { c.strokeStyle = 'rgba(233,162,59,.35)'; c.lineWidth = G.bw - 6; c.beginPath(); c.moveTo(G.x, G.fork); c.quadraticCurveTo(G.x + (k.hx - G.x) * .92, G.fork + (G.carTop + 6 - G.fork) * .3, k.hx, G.carTop + 30); c.stroke(); }
    }
    function main() { band(() => { c.moveTo(G.x, G.gate + 10); c.lineTo(G.x, G.fork); }); }
    /* поворотный круг со стрелкой */
    function disc() {
      const r = G.r; c.save(); c.translate(G.x, G.fork);
      c.fillStyle = 'rgba(67,19,34,.16)'; c.beginPath(); c.ellipse(0, 7, r + 6, r * .8 + 6, 0, 0, 7); c.fill();
      c.fillStyle = '#F3B7B4'; c.beginPath(); c.ellipse(0, 0, r + 6, r * .8 + 5, 0, 0, 7); c.fill();
      c.fillStyle = '#FDF1E8'; c.beginPath(); c.ellipse(0, 0, r - 2, r * .8 - 3, 0, 0, 7); c.fill();
      c.scale(1, .8); c.rotate(-needle); c.fillStyle = '#E9A23B'; c.strokeStyle = '#B06A1E'; c.lineWidth = 3; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, r * .84); c.lineTo(r * .48, r * .26); c.lineTo(r * .18, r * .26); c.lineTo(r * .18, -r * .62); c.lineTo(-r * .18, -r * .62); c.lineTo(-r * .18, r * .26); c.lineTo(-r * .48, r * .26); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
    function gate() {
      const w = G.bw + 46, h = G.gateH, x = G.x - w / 2, y = G.gate;
      c.fillStyle = '#7C1631'; round(x, y, w, h, 12); c.fill(); c.fillStyle = '#A3203F'; round(x, y, w, h - 7, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; round(x + 10, y + 5, w - 20, 4, 2); c.fill();
      c.save(); round(x + 18, y + h - 17, w - 36, 10, 3); c.clip(); c.fillStyle = '#E9A23B'; c.fillRect(x, y, w, h); c.fillStyle = '#7C1631'; for (let i = -1; i < w / 16; i++) { c.beginPath(); c.moveTo(x + i * 18, y + h); c.lineTo(x + i * 18 + 9, y + h); c.lineTo(x + i * 18 + 21, y + h - 20); c.lineTo(x + i * 18 + 12, y + h - 20); c.fill(); } c.restore();
      const part = limit && box && box.state === 'in' ? left / limit : 1, n = 5;                         // лампочки: сколько ещё осталось времени
      for (let i = 0; i < n; i++) { c.fillStyle = limit && i / n >= part ? '#6B2A55' : '#FFE3A6'; c.beginPath(); c.arc(G.x + (i - 2) * 15, y + h * .36, 4.2, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(67,19,34,.16)'; c.fillRect(G.x - G.bw / 2, y + h, G.bw, 7);
    }
    function crate(b) {
      const h = G.bh, size = Math.max(16, Math.min(21, h * .31)); c.font = `800 ${size}px Nunito, sans-serif`;
      const cut = b.text.split('\u0001'), mid = b.sign || '', gw = mid ? c.measureText(mid).width + 8 : size * .95, a = c.measureText(cut[0] || '').width, z = c.measureText(cut[1] || '').width;
      const full = a + gw + z, w = Math.max(92, full + 24), k = Math.min(1, Math.min(G.step + 14, W - 16, b.state === 'done' ? G.carW + 20 : 999) / w);
      c.save(); c.globalAlpha = b.o; c.translate(b.x, b.y); c.rotate(b.a); c.scale(b.s * k, b.s * (k + 1) / 2);
      c.fillStyle = 'rgba(67,19,34,.2)'; round(-w / 2 + 4, -h / 2 + 8, w, h, 8); c.fill();
      c.fillStyle = '#D79A68'; round(-w / 2, -h / 2, w, h, 8); c.fill(); c.fillStyle = '#E8B484'; round(-w / 2, -h / 2, w, h * .22, 7); c.fill();
      c.strokeStyle = '#A66B3F'; c.lineWidth = 3; round(-w / 2, -h / 2, w, h, 8); c.stroke(); c.beginPath(); c.moveTo(-w / 2, -h * .28); c.lineTo(w / 2, -h * .28); c.stroke();
      c.fillStyle = '#A66B3F'; [[-1, 1], [1, 1]].forEach(([p, r]) => { c.beginPath(); c.arc(p * (w / 2 - 8), r * (h / 2 - 8), 2, 0, 7); c.fill(); });
      c.fillStyle = '#FFFDF7'; round(-full / 2 - 7, -h * .19, full + 14, h * .56, 6); c.fill();
      const y = h * .095; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#431322'; let x = -full / 2; c.fillText(cut[0] || '', x, y); x += a;
      if (mid) { c.fillStyle = '#A3203F'; round(x + 1, y - size * .64, gw - 2, size * 1.24, 5); c.fill(); c.fillStyle = '#fff'; c.fillText(mid, x + 4, y); }
      else { c.strokeStyle = '#A3203F'; c.lineWidth = 2; round(x + 2, y - size * .56, gw - 4, size * 1.06, 4); c.stroke(); }
      c.fillStyle = '#431322'; c.fillText(cut[1] || '', x + gw, y);
      c.restore();
    }
    /* штамп опускается на ящик */
    function press() {
      if (!stamp || !box) return; const t = stamp.t, d = t < .2 ? ease(t / .2) : t < .32 ? 1 : 1 - ease(clamp((t - .32) / .3)), y = box.y - G.bh * .34 - (1 - d) * 90;
      c.save(); c.globalAlpha = clamp(t < .32 ? t * 12 : (.62 - t) * 5); c.translate(box.x, y);
      c.fillStyle = '#8A5B3F'; round(-9, -58, 18, 40, 8); c.fill(); c.beginPath(); c.arc(0, -60, 14, 0, 7); c.fill(); c.fillStyle = '#7C1631'; round(-30, -24, 60, 22, 7); c.fill(); c.fillStyle = '#A3203F'; round(-33, -6, 66, 10, 4); c.fill(); c.restore();
    }
    function wagon(k, x, front, i) {
      const w = G.carW, h = G.carH, y = G.carTop, f = i !== undefined && (focus === i || pick === i), dip = Math.sin(k.load * Math.PI) * 4;
      c.save(); c.translate(x, y + dip);
      if (!front) { c.fillStyle = '#5A1226'; round(-w / 2 + 6, 8, w - 12, h * .5, 8); c.fill(); c.restore(); return; }
      c.strokeStyle = '#431322'; c.lineWidth = 5; c.beginPath(); c.moveTo(-w / 2 - 7, h - 24); c.lineTo(w / 2 + 7, h - 24); c.stroke();
      c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(-w / 2, h * .2); c.lineTo(w / 2, h * .2); c.lineTo(w / 2 - 7, h - 18); c.lineTo(-w / 2 + 7, h - 18); c.closePath(); c.fill();
      c.fillStyle = f ? '#E9A23B' : '#7C1631'; round(-w / 2 - 3, h * .16, w + 6, 9, 4); c.fill();
      const ph = h * .5, pw = Math.min(w - 18, Math.max(ph * 1.1, k.letter.length * ph * .56 + 14));
      c.fillStyle = '#FFFDF7'; round(-pw / 2, h * .285, pw, ph, 9); c.fill(); if (f) { c.strokeStyle = '#E9A23B'; c.lineWidth = 4; c.stroke(); }
      c.fillStyle = '#431322'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${Math.min(ph * .84, pw / k.letter.length * 1.25)}px Nunito, sans-serif`; c.fillText(k.letter, 0, h * .285 + ph * .48);
      [-1, 1].forEach(s => { c.fillStyle = '#431322'; c.beginPath(); c.arc(s * w * .28, h - 12, 12, 0, 7); c.fill(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.arc(s * w * .28, h - 12, 4.5, 0, 7); c.fill(); });
      c.restore();
    }
    function owlet() {
      const p = P[pose]; if (!p.width) return;
      const room = W / 2 - G.bw / 2 - 12, h = Math.min(140, (G.fork - topY) * .62, room * 1.28), w = h * p.width / p.height, x = W / 2 - G.bw / 2 - Math.max(room / 2, w / 2 + 4) + (W > 700 ? room / 2 - 80 : 0), b = api.calm ? 0 : Math.sin(time * 2.4) * .012, up = api.calm ? 0 : Math.abs(Math.sin(joy * Math.PI * 2)) * 20 * joy;
      if (h < 60) return;                                         // телефон боком: места для совёнка нет
      c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(x, G.fork + 16, w * .42, 8, 0, 0, 7); c.fill();
      c.save(); c.translate(x, G.fork + 18 - up); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    /* отправленные ящики копятся горкой справа */
    function stack() {
      const room = W / 2 - G.bw / 2 - 12, s = Math.min(24, room / 4.6), x = W / 2 + G.bw / 2 + (W > 700 ? 80 : room / 2), y = G.fork + 14; let n = 0;
      for (let r = 0; r < 5 && n < made; r++) for (let i = 0; i < 4 && n < made; i++, n++) {
        const bx = x + (i - 1.5) * s * 1.04 - s / 2, by = y - (r + 1) * s * .92;
        c.fillStyle = (i + r) % 2 ? '#E0A877' : '#D79A68'; round(bx, by, s, s * .88, 3); c.fill(); c.strokeStyle = '#A66B3F'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(bx, by + s * .26); c.lineTo(bx + s, by + s * .26); c.stroke();
      }
    }

    return { begin, ask, stop, key, resize };
  }
};
