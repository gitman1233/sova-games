/* Режим «Рыбалка»: совёнок в лодке, под водой плавают рыбы со словами, нужно поймать верную */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const MARK = /\[([^\]]+)\]/;
const YES = 'вводное', NO = 'не вводное';
const low = (d, t) => d.p ? t : t[0].toLowerCase() + t.slice(1);
/* что просят сделать */
const task = d => d.v !== undefined ? 'Выделенное слово здесь вводное?' : d.n === 1 ? 'Поймай слово, которое никогда не бывает вводным' : d.n === 0 ? 'Поймай слово, которое может быть вводным' : d.o ? 'Поймай обращение' : 'Поймай вводное слово';
const bare = s => s.replace(/,/g, '').replace(/ — /g, ' ');        // предложение без запятых и тире
const full = d => esc(d.s).replace(/,/g, '<i class="zp">,</i>').replace(MARK, '<em>$1</em>');
window.TOPIC.stops.forEach(s => s.levels.forEach(l => l.forEach(d => {
  d.a = d.v !== undefined ? (d.v ? YES : NO) : low(d, d.s.match(MARK)[1]);
  d.fish = d.v !== undefined ? [YES, NO] : [d.a, ...d.w];
})));

window.MODE = {
  help: 'Нажми на рыбу, которую нужно поймать',
  mapHint: 'Выбери пруд и закидывай удочку',
  css: `.task{display:block;font-size:16px;line-height:1.3;font-weight:700;color:var(--soft);margin-bottom:4px}
.task.big{font-size:clamp(20px,6vw,28px);font-weight:800;color:var(--ink);line-height:1.25}
#word mark{background:#FBE6DF;color:var(--wine);border-radius:.25em;padding:0 .18em;font-weight:900;white-space:nowrap}
#word em{font-style:normal;color:var(--wine);font-weight:900}
.zp{font-style:normal;color:var(--wine);font-weight:900;position:relative}
#word .zp{animation:zp .5s var(--ease) both}
@keyframes zp{from{top:-18px;opacity:0}}`,
  icon(done) {
    const at = [[38, 78, 1], [78, 70, -1], [60, 95, 1]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="83" rx="52" ry="29" fill="#8FB3A6"/><ellipse cx="59" cy="79" rx="52" ry="28" fill="#B5D0C3"/><path d="M28 46h54c-2 12-9 18-18 18H46c-9 0-16-6-18-18z" fill="#8A5B3F"/><path d="M26 43h58v6H26z" fill="#A9785A"/><path d="M62 44L96 12" stroke="#7C1631" stroke-width="3.500" stroke-linecap="round"/><path d="M96 12v48" stroke="#431322" stroke-width="1.200"/><circle cx="96" cy="60" r="4.500" fill="#A3203F"/><path d="M96 55.500a4.500 4.500 0 014.500 4.500h-9a4.500 4.500 0 014.500-4.500z" fill="#fff"/><circle cx="45" cy="34" r="11" fill="#F3B7B4"/><path d="M36 28l-3-9 9 4M54 28l3-9-9 4" fill="#A3203F"/><circle cx="41" cy="34" r="2.500" fill="#431322"/><circle cx="49" cy="34" r="2.500" fill="#431322"/>${at.map(([x, y, d], i) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M-12 0c5-9 18-9 23 0-5 9-18 9-23 0zM-10 0l-9-6v12z" fill="${done[i] ? '#E9A23B' : '#FDF8EF'}" stroke="${done[i] ? '#B9761B' : '#8FB3A6'}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="6" cy="-1.500" r="1.500" fill="#431322"/></g>`).join('')}</svg>`;
  },
  prompt(d) {
    if (d.n !== undefined) return `<span class="task big">${task(d)}</span>`;
    const t = esc(bare(d.s));
    return `<span class="task">${task(d)}</span>${d.v !== undefined ? t.replace(MARK, '<mark>$1</mark>') : t.replace(/[[\]]/g, '')}`;
  },
  solution: d => full(d),
  check(d) {
    const m = d.s.match(MARK); if (!m) return 'нет слова в скобках: ' + d.s;
    if (new Set(d.fish.map(x => x.toLowerCase())).size !== d.fish.length) return 'рыбы повторяются: ' + d.s;
    if (d.fish.length < 2 || d.fish.length > 4) return 'рыб должно быть от 2 до 4: ' + d.s;
    if (d.o !== undefined) { const t = bare(d.s).toLowerCase(); for (const x of d.w) if (!t.includes(x.toLowerCase())) return `слова «${x}» нет в предложении: ${d.s}`; }
    if (d.v === 1 && !/(^|, )\[[^\]]+\],/.test(d.s) && !/(\. |и, )\[[^\]]+\],/.test(d.s)) return 'вводное без запятых: ' + d.s;
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const SKIN = [['#F8CDB4', '#F0A070'], ['#F7DC9E', '#E9A23B'], ['#F8D3D0', '#E39A9A'], ['#D5E3C4', '#86A570'], ['#EAD3DC', '#B88199']];
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, run = 0, T = 0, level = 0, d = null, lock = true, caught = 0, near = 0, left = 0, limit = 0, sun = 0;
    let fish = [], bits = [], bubbles = [], act = null, hop = 0;
    const boat = { x: 0, to: 0, pose: 'think' }, hook = { x: 0, y: 0 };
    const small = Array.from({ length: 7 }, () => ({ x: Math.random(), y: Math.random(), v: (Math.random() < .5 ? -1 : 1) * (.015 + Math.random() * .03), s: .5 + Math.random() * .6 }));
    const weeds = Array.from({ length: 12 }, (_, i) => ({ x: (i + Math.random() * .8) / 12, h: 40 + Math.random() * 70, p: Math.random() * 6 }));
    const pads = [.06, .2, .37, .63, .79, .94].map(x => ({ x, s: .8 + Math.random() * .4 }));
    const puffs = Array.from({ length: 5 }, (_, i) => ({ x: i / 5 + Math.random() * .1, y: Math.random(), s: .5 + Math.random() * .6 }));

    function resize() {
      const k = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * k; canvas.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
      boat.x = boat.to = home(); fish.forEach(measure);
    }
    /* ---------- размеры: небо с лодкой, ниже вода и ряды рыб ---------- */
    const deck = () => Math.max(88, Math.min(190, (H - T) * .31));
    const line = () => T + deck();                                  // уровень воды
    const rows = () => Math.max(2, fish.length ? Math.max(...fish.map(f => f.row)) + 1 : 2);
    const rowH = () => Math.min(96, (H - line() - 44) / rows());
    const fishH = () => Math.min(62, Math.max(44, rowH() * .84));
    const fy = f => line() + 30 + rowH() * (f.row + .5) + (f.dy || 0);
    const home = () => Math.max(86, W / 2 - 60);
    const owlH = () => Math.min(150, deck() * .98);
    const tip = () => ({ x: boat.x + owlH() * .95, y: line() - owlH() * .92 + Math.sin(time * 1.6) * 2 });
    const pail = () => ({ x: boat.x - owlH() * .62, y: line() - owlH() * .3 });

    function measure(f) {
      let size = W > 800 ? 21 : 18; c.font = `800 ${size}px Nunito, sans-serif`;
      let w = c.measureText(f.text).width; const max = Math.min(W - 24, 420) - 64;
      if (w > max) { size = Math.max(14, size * max / w); w = max; }
      f.size = size; f.len = Math.max(104, w + 62);
      f.amp = Math.max(0, Math.min((W - f.len) / 2 - 10, W > 800 ? 230 : 200));
    }
    function begin() {
      run++; T = api.top(); fish = []; bits = []; bubbles = []; act = null; caught = 0; near = 0; sun = 0; hop = 0; time = 0; prev = 0; lock = true;
      resize(); boat.pose = 'wave'; rest(1); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { run++; cancelAnimationFrame(raf); fish = []; act = null; d = null; }
    const later = (fn, ms) => { const r = run; setTimeout(() => { if (r === run) fn(); }, ms); };
    function rest(k) { const t = tip(); hook.x += (t.x - hook.x) * k; hook.y += (line() + 16 + Math.sin(time * 2.2) * 3 - hook.y) * k; }

    function ask(n) {
      d = n.data; level = n.level; act = null; lock = false;
      const words = d.fish.slice(), skins = SKIN.slice();
      for (const a of [words, skins]) for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
      fish = words.map((text, row) => {
        const f = { text, row, skin: skins[row], ph: row * 2.1 + Math.random() * 1.5, dir: 1, turn: 1, state: '', t: 0, shown: 0, ok: text === d.a };
        measure(f); f.x = W / 2 + Math.sin(f.ph) * f.amp; return f;
      });
      boat.pose = 'think'; boat.to = home();
      limit = level === 2 && !api.calm ? 15 + bare(d.s).length / 11 : 0; left = limit;
    }
    function choose(f) {
      if (lock || !f || f.state || api.isBusy()) return;
      lock = true; f.state = 'aim'; limit = 0;
      boat.to = Math.max(86, Math.min(W - owlH() * 1.05, f.x - owlH() * .5));
      act = { k: 'drop', f, t: 0, dur: .6, x: hook.x, y: hook.y };
    }
    const mouth = f => ({ x: f.x + f.dir * f.len * .47, y: fy(f) + 4 });
    function strike(f) {
      if (f.ok) {
        api.mark(true); reveal(); boat.pose = 'joy';
        fish.forEach(o => { if (o !== f) { o.state = 'leave'; o.t = 0; } });
        act = { k: 'pull', f, t: 0, dur: .95, x: f.x, y: fy(f), wet: true }; f.state = 'hook';
      } else {
        api.mark(false); act = { k: 'slip', f, t: 0, dur: .75, x: hook.x, y: hook.y }; f.state = 'hook';
      }
    }
    /* предложение вверху получает верные запятые */
    function reveal() { const w = document.getElementById('word'); if (w && d.n === undefined) w.innerHTML = `<span class="task">${task(d)}</span>${full(d)}`; }
    function landed(f) {
      fish = fish.filter(o => o !== f); caught++; hop = 1; act = null;
      const p = pail(); splash(p.x, p.y - 14, 14, ['#E9A23B', '#CFE0D4', '#F3B7B4', '#86A570']);
      api.done(1500 + d.h.length * 17);
    }
    function lost(f) {                                               // рыба сорвалась, показываем верную
      f.state = 'flee'; f.t = 0; act = null; boat.pose = 'think';
      for (let i = 0; i < 8; i++) bubble(f.x, fy(f));
      later(() => { const g = fish.find(o => o.ok); if (g) g.state = 'shine'; reveal(); }, 250);
      later(() => api.done(), 1250);
    }
    function dusk() {                                                // солнце село: рыбы меняются местами, задание то же и без штрафа
      api.note('Рыбы успели перемешаться. Подумай ещё, клёв продолжается');
      const order = fish.map(f => f.row); order.push(order.shift());
      fish.forEach((f, i) => { f.dy = fy(f) - (line() + 30 + rowH() * (order[i] + .5)); f.row = order[i]; });
      limit *= 1.3; left = limit;
    }
    function splash(x, y, n, cols = ['#E4F0E6', '#CFE0D4', '#FFFFFF']) { if (!api.calm) for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - .5) * 26, y, vx: (Math.random() - .5) * 220, vy: -90 - Math.random() * 200, t: 0, r: 2.5 + Math.random() * 3.5, col: cols[i % cols.length] }); }
    const bubble = (x, y) => { if (!api.calm) bubbles.push({ x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 16, r: 2 + Math.random() * 4, v: 34 + Math.random() * 40, p: Math.random() * 6 }); };

    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const hit = fish.filter(f => !f.state && Math.abs(y - fy(f)) < Math.max(24, rowH() / 2) && Math.abs(x - f.x) < f.len / 2 + 30);
      if (hit.length) choose(hit.sort((a, b) => Math.abs(y - fy(a)) - Math.abs(y - fy(b)))[0]);
    });
    function key(k) {
      if (lock) return false;
      const f = fish.find(o => o.text.toLowerCase() === k) || ('1234'.includes(k) ? fish.find(o => o.row === k - 1) : null);
      if (!f) return false; choose(f); return true;
    }
    function auto(ok) {
      const go = () => { if (lock) { setTimeout(go, 60); return; } const list = fish.filter(f => f.ok === ok); choose(list[Math.random() * list.length | 0]); };
      go();
    }

    /* ---------- движение ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      T += (api.top() - T) * Math.min(1, dt * 7); near += (api.progress() - near) * Math.min(1, dt * 2);
      const pace = api.calm ? 0 : [.34, .5, .68][level];
      fish.forEach(f => {
        f.shown = Math.min(1, f.shown + dt * 2.6); f.dy = (f.dy || 0) * Math.max(0, 1 - dt * 4);
        if (!f.state || f.state === 'shine') { f.ph += dt * pace; f.x = W / 2 + Math.sin(f.ph) * f.amp; if (!api.calm) f.dir = Math.cos(f.ph) < 0 ? -1 : 1; }
        else { f.t += dt; if (f.state === 'leave') f.x += f.dir * dt * 130; if (f.state === 'flee') f.x += f.dir * dt * (260 + f.t * 1500); }
        f.turn += (f.dir - f.turn) * Math.min(1, dt * 9);
      });
      fish = fish.filter(f => !(f.state === 'leave' && f.t > .8) && !(f.state === 'flee' && f.t > 1.3));
      boat.x += (boat.to - boat.x) * Math.min(1, dt * 4.5); hop = Math.max(0, hop - dt * 1.5);
      if (act) {
        const a = act; a.t = Math.min(1, a.t + dt / a.dur); const t = a.t, e = t * t * (3 - 2 * t);
        if (a.k === 'drop') { const m = mouth(a.f); hook.x = a.x + (m.x - a.x) * e; hook.y = a.y + (m.y - a.y) * e; if (t >= 1) strike(a.f); }
        else if (a.k === 'pull') {
          const p = pail(), k = Math.max(0, (t - .22) / .78), top = Math.min(line() - owlH() * 1.05, p.y - 70);
          const tug = t < .22 ? Math.sin(t * 90) * 5 : 0;
          a.px = a.x + (p.x - a.x) * k + tug; a.py = (1 - k) ** 2 * a.y + 2 * k * (1 - k) * (2 * top - (a.y + p.y) / 2) + k * k * p.y;
          a.s = 1 - (1 - Math.min(.38, 58 / a.f.len)) * Math.min(1, k * 1.7); a.py = Math.max(a.py, T + a.f.len * .5 * a.s * (a.f.len > 170 ? .7 : 1));   // длинная рыба не залетает на текст
          hook.x = a.px; hook.y = a.py - a.f.len * .2 * a.s;
          if (a.wet && a.py < line()) { a.wet = false; splash(a.px, line(), 18); }
          if (t >= 1) landed(a.f);
        } else if (a.k === 'slip') {
          const m = mouth(a.f); a.f.x += Math.sin(t * 60) * 2.4; hook.x = m.x; hook.y = m.y - Math.abs(Math.sin(t * 9)) * 12;
          if (t >= 1) lost(a.f);
        }
      } else rest(Math.min(1, dt * 4));
      if (limit && !lock && !api.isBusy()) { left -= dt; if (left <= 0) dusk(); }
      sun += ((limit && limit > 0 ? 1 - left / limit : 0) - sun) * Math.min(1, dt * 3);
      small.forEach(s => { if (!api.calm) s.x = (s.x + s.v * dt + 1.2) % 1.2; });
      if (Math.random() < dt * 1.2) bubble(Math.random() * W, H - 10);
      bubbles.forEach(b => { b.y -= b.v * dt; b.x += Math.sin(time * 3 + b.p) * 12 * dt; }); bubbles = bubbles.filter(b => b.y > line() + 6);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 640 * dt; }); bits = bits.filter(b => b.t < 1);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const wl = line(), g = c.createLinearGradient(0, 0, 0, wl);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.55, '#FCF1E3'); g.addColorStop(1, '#FADCC8'); c.fillStyle = g; c.fillRect(0, 0, W, wl + 4);
      /* солнце: на сложном уровне садится, пока идёт время */
      const sx = W * .84, sy = wl - deck() * .62 + sun * (deck() * .62 + 26);
      c.fillStyle = 'rgba(233,162,59,.18)'; ball(sx, sy, 36); c.fillStyle = '#F4BE68'; ball(sx, sy, 24);
      c.fillStyle = 'rgba(255,255,255,.8)'; puffs.forEach(k => cloud(((k.x * (W + 160) + time * 6 * k.s) % (W + 160)) - 80, T + 6 + k.y * deck() * .3, k.s));
      shore(wl, 34, '#DDD8B8', 1.2); shore(wl, 20, '#B9CBA2', 3.4);
      reeds(wl); boatman(wl);
      /* вода */
      const w = c.createLinearGradient(0, wl, 0, H); w.addColorStop(0, 'rgba(171,203,189,.9)'); w.addColorStop(.3, '#8FB5A8'); w.addColorStop(1, '#5C8A80');
      c.fillStyle = w; wave(wl, 4, 0); c.fillStyle = 'rgba(255,255,255,.13)'; wave(wl + 9, 5, 2);
      c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 4; i++) { const x = W * (.1 + i * .27) + Math.sin(time * .3 + i) * 20; c.beginPath(); c.moveTo(x, wl + 12); c.lineTo(x + 46, wl + 12); c.lineTo(x - 30, H); c.lineTo(x - 150, H); c.fill(); }
      c.fillStyle = 'rgba(67,110,100,.35)'; small.forEach(s => minnow(s.x * W - 20, wl + 40 + s.y * (H - wl - 80), s.s, s.v < 0 ? -1 : 1));
      bottom(); lilies(wl);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; bubbles.forEach(b => { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); });
      fish.forEach(f => { if (f.state !== 'hook') swim(f); });
      rod(wl);
      const a = act; if (a && a.f.state === 'hook') { if (a.k === 'pull' && a.px !== undefined) body(a.f, a.px, a.py, a.s, -Math.PI / 2 * (a.f.len > 170 ? .42 : 1) * Math.min(1, a.t * 3) * a.f.dir + Math.sin(a.t * 34) * .16, 1, a.t > .6); else swim(a.f); }
      if (a && a.k !== 'pull' || !a) tackle();
      bits.forEach(b => { c.globalAlpha = 1 - b.t; c.fillStyle = b.col; ball(b.x, b.y, b.r); }); c.globalAlpha = 1;
    }
    const ball = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    function cloud(x, y, s) { c.beginPath(); c.arc(x, y, 16 * s, 0, 7); c.arc(x + 22 * s, y - 8 * s, 22 * s, 0, 7); c.arc(x + 48 * s, y, 16 * s, 0, 7); c.rect(x, y, 48 * s, 16 * s); c.fill(); }
    function shore(y, h, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y + 4); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y - h * (.6 + .4 * Math.sin(x / Math.max(90, W * .13) + ph))); c.lineTo(W, y + 4); c.fill(); }
    function wave(y, h, ph) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y + Math.sin(x / 46 + time * 1.5 + ph) * h * .5 + Math.sin(x / 19 - time + ph) * h * .25); c.lineTo(W, H); c.fill(); }
    function reeds(y) { [[.02, 1], [.05, .8], [.075, 1.1], [.95, 1], [.975, .8]].forEach(([x, s], i) => { const b = Math.sin(time * 1.1 + i) * 3, X = x * W, h = 54 * s; c.strokeStyle = '#7F9E69'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, y + 8); c.quadraticCurveTo(X, y - h * .5, X + b, y - h); c.stroke(); c.fillStyle = '#8A5B3F'; c.beginPath(); c.ellipse(X + b, y - h - 6, 4, 11, 0, 0, 7); c.fill(); }); }
    function boatman(wl) {
      const h = owlH(), tilt = api.calm ? 0 : Math.sin(time * 1.3) * .022 + (act && act.k !== 'drop' ? Math.sin(time * 22) * .012 : 0), p = P[boat.pose], s = h / 110;
      c.save(); c.translate(boat.x, wl + Math.sin(time * 1.6) * 2); c.rotate(tilt);
      if (p.width) { const ph = h * .94, pw = ph * p.width / p.height, up = Math.sin(hop * Math.PI) * 16; c.drawImage(p, -pw / 2 + 4, -ph - h * .04 - up, pw, ph); }
      /* ведро с уловом */
      c.save(); c.translate(-h * .6, -h * .25); c.scale(s, s);
      const n = Math.min(4, caught); for (let i = 0; i < n; i++) { c.fillStyle = SKIN[i % 5][1]; c.beginPath(); c.moveTo(-12 + i * 8, -14); c.lineTo(-19 + i * 8, -31); c.quadraticCurveTo(-12 + i * 8, -26, -5 + i * 8, -31); c.fill(); }
      c.strokeStyle = '#7A4A57'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, -15, 17, Math.PI * 1.02, Math.PI * 1.98); if (!n) c.stroke();
      c.fillStyle = '#E9A23B'; c.beginPath(); c.moveTo(-18, -17); c.lineTo(18, -17); c.lineTo(14, 14); c.lineTo(-14, 14); c.fill(); c.fillStyle = '#F6CD86'; c.fillRect(-19, -19, 38, 5);
      c.fillStyle = '#431322'; c.font = '900 16px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(caught, 0, -4); c.restore();
      /* борт лодки поверх совёнка */
      c.scale(s, s); c.fillStyle = '#8A5B3F'; c.beginPath(); c.moveTo(-96, -24); c.quadraticCurveTo(0, -8, 84, -26); c.quadraticCurveTo(76, 18, 40, 24); c.lineTo(-56, 24); c.quadraticCurveTo(-88, 16, -96, -24); c.fill();
      c.strokeStyle = '#B58464'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-96, -24); c.quadraticCurveTo(0, -8, 84, -26); c.stroke();
      c.strokeStyle = 'rgba(67,19,34,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-90, -6); c.quadraticCurveTo(0, 9, 79, -8); c.stroke(); c.restore();
    }
    function rod(wl) {
      const t = tip(), h = owlH(), gx = boat.x + h * .24, gy = wl - h * .28, pull = act && act.k !== 'drop' ? 10 : 0;
      c.strokeStyle = '#7C1631'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + h * .34, gy - h * .5, t.x, t.y + pull); c.stroke();
      c.strokeStyle = 'rgba(67,19,34,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(t.x, t.y + pull); c.quadraticCurveTo(act ? (t.x + hook.x) / 2 : t.x + 2, (t.y + hook.y) / 2, hook.x, hook.y); c.stroke();
    }
    function tackle() {                                              // крючок и поплавок
      if (!act) { c.fillStyle = '#FFFCF6'; ball(hook.x, hook.y - 16, 7); c.fillStyle = '#A3203F'; c.beginPath(); c.arc(hook.x, hook.y - 16, 7, Math.PI, 0); c.fill(); }
      c.strokeStyle = '#431322'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(hook.x, hook.y); c.lineTo(hook.x, hook.y + 8); c.arc(hook.x - 5, hook.y + 8, 5, 0, Math.PI * .9); c.stroke();
    }
    function minnow(x, y, s, k) { c.save(); c.translate(x, y); c.scale(s * k, s); c.beginPath(); c.ellipse(0, 0, 15, 6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-12, 0); c.lineTo(-23, -7); c.lineTo(-23, 7); c.fill(); c.restore(); }
    function bottom() {
      weeds.forEach(k => { const x = k.x * W, s = Math.sin(time * 1.2 + k.p) * 9; c.strokeStyle = 'rgba(72,104,82,.5)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H + 4); c.quadraticCurveTo(x - s, H - k.h * .5, x + s, H - k.h); c.stroke(); });
      c.fillStyle = '#D9BE97'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, H - 9 - Math.sin(x / 70) * 5); c.lineTo(W, H); c.fill();
    }
    function lilies(wl) {                                            // кувшинки распускаются по мере раунда
      pads.forEach((p, i) => {
        const x = p.x * W, y = wl + 4 + Math.sin(time * 1.5 + i * 2) * 2, open = Math.max(0, Math.min(1, near * pads.length - i)); c.save(); c.translate(x, y); c.scale(p.s, p.s);
        c.fillStyle = '#6F9159'; c.beginPath(); c.ellipse(0, 0, 19, 5.5, 0, .25, 6.1); c.lineTo(0, 0); c.fill();
        if (open > 0) { c.scale(open, open); [['#F3B7B4', -8, .6], ['#F3B7B4', 8, -.6], ['#FBE6DF', -4, .25], ['#FBE6DF', 4, -.25], ['#FFF6F2', 0, 0]].forEach(([col, dx, a]) => { c.save(); c.translate(dx, -5); c.rotate(-a); c.fillStyle = col; c.beginPath(); c.ellipse(0, -5, 4.5, 10, 0, 0, 7); c.fill(); c.restore(); }); c.fillStyle = '#E9A23B'; ball(0, -5, 3); }
        c.restore();
      });
    }
    function swim(f) {
      const al = f.state === 'leave' ? Math.max(0, 1 - f.t / .8) : f.state === 'flee' ? Math.max(0, 1.2 - f.t) : f.shown;
      const y = fy(f) + (api.calm ? 0 : Math.sin(time * 1.8 + f.row * 2) * 2.5) + (1 - f.shown) * 24;
      if (f.state === 'shine') { c.save(); c.strokeStyle = '#E9A23B'; c.lineWidth = 5; c.globalAlpha = .6 + Math.sin(time * 6) * .3; c.beginPath(); c.ellipse(f.x, y, f.len / 2 + 13, fishH() / 2 + 9, 0, 0, 7); c.stroke(); c.restore(); }
      body(f, f.x, y, 1, Math.sin(time * 2.2 + f.row) * .02, Math.min(1, al));
    }
    function body(f, x, y, s, rot, al, mute) {
      const h = fishH(), L = f.len, b = h / 2, wag = api.calm ? 0 : Math.sin(time * (f.state === 'flee' || f.state === 'hook' ? 26 : 7) + f.row) * .22, [light, dark] = f.skin;
      c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); c.scale(s, s);
      c.save(); const k = Math.abs(f.turn) < .25 ? (f.turn < 0 ? -.25 : .25) : f.turn; c.scale(k, 1);
      c.fillStyle = dark; c.save(); c.translate(-L * .5 + 9, 0); c.scale(1 - Math.abs(wag) * .6, 1); c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(-12, -b * .2, -20, -b * .85); c.quadraticCurveTo(-13, 0, -20, b * .85); c.quadraticCurveTo(-12, b * .2, 4, 0); c.fill(); c.restore();
      c.beginPath(); c.moveTo(-L * .16, -b * .82); c.quadraticCurveTo(-L * .05, -b * 1.5, L * .14, -b * .86); c.fill(); c.beginPath(); c.moveTo(-L * .06, b * .84); c.quadraticCurveTo(-L * .02, b * 1.35, L * .1, b * .86); c.fill();
      const path = () => { c.beginPath(); c.moveTo(-L * .5 + 8, 0); c.bezierCurveTo(-L * .42, -b * 1.12, L * .3, -b * 1.2, L * .5, 0); c.bezierCurveTo(L * .3, b * 1.2, -L * .42, b * 1.12, -L * .5 + 8, 0); };
      c.fillStyle = light; path(); c.fill(); c.strokeStyle = dark; c.lineWidth = 2.5; path(); c.stroke();
      c.fillStyle = '#FFFCF6'; ball(L * .5 - 18, -b * .24, 6); c.fillStyle = '#431322'; ball(L * .5 - 16.500, -b * .24, 3.2);
      c.strokeStyle = '#431322'; c.lineWidth = 1.8; c.beginPath(); c.arc(L * .5 - 8, b * .04, 5, .5, 2.2); c.stroke(); c.restore();
      if (!mute && Math.abs(f.turn) > .3) { c.fillStyle = '#431322'; c.font = `800 ${f.size}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(Math.min(1, Math.abs(f.turn)), 1); c.fillText(f.text, -f.dir * 6, 1); }
      c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
