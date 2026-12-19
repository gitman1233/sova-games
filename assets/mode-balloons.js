/* Режим «Воздушные шары»: слово разлетелось на слоги, лопни шар с ударным слогом */
(() => {
const VOW = 'аеёиоуыэюя', ACC = '\u0301';
/* в данных ударная гласная помечена апострофом: то'рты; ё ударная сама по себе; дефис задаёт слоги вручную */
function slogi(s) {
  if (s.includes('-')) return s.split('-');
  const v = [...s].map((ch, i) => VOW.includes(ch) ? i : -1).filter(i => i >= 0), out = [];
  let from = 0;
  for (let k = 0; k < v.length - 1; k++) {
    const u = s.slice(v[k] + 1, v[k + 1]).match(/.[ьъ]?/g) || [], n = u.length;
    const left = n < 2 ? 0 : n === 2 && !/[ьъ]/.test(u[0]) && /[рлв]/.test(u[1][0]) && !/[рлмнй]/.test(u[0][0]) && u[0][0] !== u[1][0] ? 0 : 1;
    const cut = v[k] + 1 + u.slice(0, left).join('').length;
    out.push(s.slice(from, cut)); from = cut;
  }
  out.push(s.slice(from));
  return out;
}
const memo = new Map();
function word(d) {
  if (memo.has(d)) return memo.get(d);
  const parts = slogi(d.w.replace(/'/g, '')), marks = [];
  let n = -1;
  const s = d.w.replace(/-/g, '');
  [...s].forEach((ch, i) => { if (VOW.includes(ch)) { n++; if (ch === 'ё' || s[i + 1] === "'") marks.push(n); } });
  const r = { parts: parts.map(p => p.replace(/ё/g, 'е')), at: marks[0], marks, vowels: n + 1 };
  memo.set(d, r); return r;
}
const ctx = d => d.c ? ` <small>${d.c}</small>` : '';
const stressed = d => d.w.replace(/-/g, '').replace(/ё|([аеиоуыэюя])'/, (m, v) => `<em>${v ? v + ACC : 'ё'}</em>`);

/* слово целиком; длинное ужимается по ширине экрана */
const big = (d, html) => `<span class="bw" style="font-size:min(1.38em,calc((100vw - 40px)/${(word(d).parts.join('').length * .65).toFixed(1)}))">${html}</span>${ctx(d)}`;

window.MODE = {
  help: 'Лопни шар с ударным слогом',
  mapHint: 'Выбери шар и отправляйся в полёт',
  css: `#word .bw{line-height:1.15;white-space:nowrap;letter-spacing:.01em}#word small{font-size:.8em;font-weight:700;color:var(--soft);white-space:nowrap}
#word .bw em{font-style:normal;color:var(--wine);display:inline-block;animation:bwpop .45s var(--ease)}@keyframes bwpop{40%{transform:translateY(-.22em) scale(1.25)}}
.right small,.errs small{font-size:.8em;color:var(--soft)}`,
  icon(done) {
    const b = [[36, 34, '#E9A23B', '#C9821F'], [82, 34, '#86A570', '#5F7F4C'], [59, 26, '#A3203F', '#7C1631']];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="112" rx="26" ry="4" fill="#F3DCD2"/><path d="M36 60L50 88M82 60L68 88M59 52V88" stroke="#B98D7A" stroke-width="2" fill="none"/>${b.map(([x, y, f, s], i) => `<path d="M${x} ${y + 25}c-13-6-19-15-19-25a19 21 0 0138 0c0 10-6 19-19 25zM${x - 4} ${y + 29}l4-5 4 5z" fill="${done[i] ? f : '#FBE6DF'}" stroke="${done[i] ? s : '#DFA9A8'}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}<path d="M44 86h30l-4 22a4 4 0 01-4 3H52a4 4 0 01-4-3z" fill="#BC8660" stroke="#8A5B3F" stroke-width="2.5"/><path d="M42 86h34M48 97h22" stroke="#8A5B3F" stroke-width="4" stroke-linecap="round"/></svg>`;
  },
  prompt: d => big(d, word(d).parts.join('')),
  solution: d => stressed(d) + ctx(d),
  check(d) {
    const r = word(d);
    if (r.marks.length !== 1) return `ударений ${r.marks.length}: ${d.w}`;
    if (r.parts.length !== r.vowels || r.vowels < 2) return `слоги: ${d.w} → ${r.parts}`;
    if (r.parts.some(p => ![...p].some(ch => VOW.includes(ch)))) return `слог без гласной: ${r.parts}`;
    return null;
  },
  slogi: d => word(d).parts.join('-'),

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const COL = [['#A3203F', '#7C1631', '#fff'], ['#F0A070', '#CF7746', '#431322'], ['#E9A23B', '#C9821F', '#431322'], ['#93B27D', '#5F7F4C', '#2F1119'], ['#F3B7B4', '#D98C8E', '#431322'], ['#6B2A55', '#4E1B3D', '#fff']];
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, w = null, top = 190;
    let now = [], old = [], bits = [], state = '', clock = 0, limit = 0, focus = -1, timers = [], r = 48;
    let alt = 0, goal = 0;                                        // высота полёта, 0..1
    const fit = { climb: 0, roam: 0 };                            // сколько места шарам для движения
    const car = { x: 0, y: 0, v: 0, dy: 0, tilt: 0, pose: 'think', hop: 0 };
    const puffs = Array.from({ length: 9 }, (_, i) => ({ x: (i * .37 + Math.random() * .2) % 1, y: i / 9 + Math.random() * .08, s: .5 + Math.random() * .8, v: 4 + Math.random() * 8 }));
    const later = (f, ms) => timers.push(setTimeout(f, api.calm ? Math.min(ms, 350) : ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      top = api.top(); car.x = W / 2; car.y = H - (low() ? 20 : 34);
      if (now.length) layout();
    }
    const low = () => H < 430;                                     // телефон лёжа: всё ниже и плотнее
    const owlH = () => low() ? 60 : Math.max(82, Math.min(132, (H - top) * .24));
    const limitOn = () => !!q && q.level === 2 && !api.calm;

    function layout() {
      const n = now.length, wide = W >= 700, per = wide || n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / per);
      const room = car.y - owlH() - (low() ? 12 : 34) - top;                     // место для шаров над корзиной
      r = Math.min(wide ? 62 : 54, (W - 20) / (per * 2.1), room / (rows * 2.35 + .25));
      const stepX = Math.min(r * 2.1 + (wide ? 16 : 10), (W - 12) / per), stepY = r * 2.4;
      const free = Math.max(0, room - r * (rows * 2.4 + .1));
      const lift = limitOn() ? 0 : free * .34;
      now.forEach((b, i) => {
        const row = i / per | 0, cnt = row === rows - 1 ? n - row * per : per, k = i - row * per - (cnt - 1) / 2;
        b.hx = W / 2 + k * stepX;
        b.hy = top + lift + r * 1.22 + 6 + row * stepY + Math.abs(k) * Math.min(7, free * .2);
      });
      fit.climb = limitOn() ? Math.min(free * .8, 150) : 0;
      fit.roam = Math.max(0, Math.min(110, (W - stepX * per) / 2 - 4));
    }

    function begin() {
      timers.forEach(clearTimeout); timers = [];
      now = []; old = []; bits = []; state = ''; time = 0; alt = 0; goal = 0; resize();
      car.dy = 0; car.v = 0; car.tilt = 0; car.pose = 'think'; car.hop = 0;
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; now = []; old = []; document.querySelectorAll('.flyer').forEach(f => f.remove()); }
    function ask(next) {
      q = next; w = word(q.data); car.pose = 'think'; goal = api.progress();
      release(); inflate();
    }
    /* прежние шары уходят вверх, из корзины надуваются новые */
    function release() { now.forEach(b => { if (!b.gone) { b.free = 0; b.glow = 0; old.push(b); } }); now = []; }
    function inflate() {
      const cols = COL.slice().sort(() => Math.random() - .5);
      now = w.parts.map((text, i) => ({ text, i, col: cols[i % cols.length], seed: Math.random() * 6, age: -i * .07, x: W / 2, y: car.y, s: 0, glow: 0 }));
      state = 'wait'; clock = 0; focus = -1; limit = limitOn() ? 15 : 0; top = api.top(); layout();
    }

    function pick(i) {
      if (state !== 'wait' || !now[i] || now[i].age < .12 || api.isBusy()) return false;
      const b = now[i], ok = i === w.at, seen = q;
      state = 'done'; focus = -1; api.mark(ok); b.gone = true;
      const reveal = () => { if (q === seen && state === 'done') document.getElementById('word').innerHTML = big(seen.data, stressed(seen.data)); };
      if (ok) {
        pop(b); car.pose = 'joy'; car.hop = 1; car.v = -150;
        fly(b, reveal); later(() => api.done(1500), 480);
      } else {
        b.zip = 0; b.zx = b.x; b.zy = b.y; old.push(b); car.pose = 'wave'; car.v = 190; car.tilt = (b.x < W / 2 ? 1 : -1) * .16;
        later(() => { if (now[w.at]) now[w.at].glow = .01; reveal(); }, 380);
        later(() => api.done(), 1350);
      }
      return true;
    }
    function pop(b) {
      if (api.calm) return;
      for (let i = 0; i < 30; i++) {
        const a = Math.random() * 6.28, v = 80 + Math.random() * 250;
        bits.push({ x: b.x + Math.cos(a) * r * .5, y: b.y + Math.sin(a) * r * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, a, r: 3 + Math.random() * 5, col: i % 3 ? b.col[0] : ['#E9A23B', '#fff', '#F3B7B4'][i % 9 / 3 | 0], leaf: i % 3 });
      }
      bits.push({ ring: 1, x: b.x, y: b.y, vx: 0, vy: 0, t: 0, a: 0, col: b.col[1] });
    }
    /* слог улетает в слово, и в слове появляется ударение */
    function fly(b, end) {
      const box = document.querySelector('#word .bw'); if (api.calm || !box) return end();
      const z = box.getBoundingClientRect(), before = w.parts.slice(0, w.at).join('').length, all = w.parts.join('').length;
      const tx = z.left + z.width * (before + b.text.length / 2) / all, ty = z.top + z.height / 2, o = canvas.getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'flyer'; f.textContent = b.text; f.style.fontSize = '34px'; document.body.append(f);
      const at = (x, y, s) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
      f.animate([{ transform: at(b.x + o.left, b.y + o.top, 1) }, { transform: at(b.x + o.left, b.y + o.top - 22, 1.35), offset: .35 }, { transform: at(tx, ty, 1) }], { duration: 460, easing: 'ease-in-out' }).onfinish = () => { f.remove(); end(); };
    }
    function away() {                                              // время вышло: то же слово ещё раз, без штрафа
      api.note('Шары улетели. Вот они снова, не спеши');
      release(); inflate();
    }

    canvas.addEventListener('pointerdown', e => {
      const z = canvas.getBoundingClientRect(), x = e.clientX - z.left, y = e.clientY - z.top;
      const near = now.filter(b => !b.gone).map(b => [Math.hypot(b.x - x, (b.y - y) * .9), b]).sort((a, b) => a[0] - b[0])[0];
      if (near && near[0] < Math.max(30, r * 1.25)) pick(near[1].i);
    });
    function key(k) {
      if (state !== 'wait') return false;
      const n = now.length;
      if (/^[1-9]$/.test(k)) return pick(+k - 1);
      if (k === 'arrowright' || k === 'arrowdown') { focus = (focus + 1) % n; return true; }
      if (k === 'arrowleft' || k === 'arrowup') { focus = focus < 0 ? n - 1 : (focus + n - 1) % n; return true; }
      if ((k === 'enter' || k === ' ') && focus >= 0) return pick(focus);
      return false;
    }
    function auto(ok) {
      const bad = w.parts.map((_, i) => i).filter(i => i !== w.at), i = ok ? w.at : bad[Math.random() * bad.length | 0];
      now.forEach(b => { b.age = Math.max(b.age, .2); });
      return pick(i);
    }

    function tick(t0) {
      const dt = prev ? Math.min(.05, (t0 - prev) / 1000) : 0; prev = t0; time += dt;
      const lv = q ? q.level : 0, calm = api.calm;
      alt += (goal - alt) * Math.min(1, dt * 1.2);
      car.v += (-car.dy * 38 - car.v * 5) * dt; car.dy += car.v * dt; car.tilt *= Math.max(0, 1 - dt * 1.6); car.hop = Math.max(0, car.hop - dt * 1.7);
      if (limit && state === 'wait') { clock += dt; if (clock > limit) away(); }
      const part = limit ? clock / limit : 0, ampY = calm ? 0 : [4, 8, 11][lv], ampX = calm ? 0 : [2, 6, 7][lv];
      now.forEach(b => {
        b.age += dt; if (b.gone) return;
        const k = calm ? 1 : Math.max(0, Math.min(1, b.age / .65)), e = 1 - (1 - k) ** 3;
        b.s = calm ? 1 : k < 1 ? e * (1 + Math.sin(k * 3.14) * .12) : 1;
        const roam = lv === 2 && !calm ? Math.sin(time * .55) * fit.roam : 0;
        const tx = b.hx + roam + Math.sin(time * (.9 + lv * .2) + b.seed) * ampX;
        const ty = b.hy + fit.climb * (1 - part) + Math.sin(time * (1.3 + lv * .25) + b.seed * 2) * ampY + car.dy * .4;
        b.x = car.x + (tx - car.x) * e; b.y = car.y - 60 + (ty - car.y + 60) * e;
        if (b.glow) b.glow += dt;
      });
      old.forEach(b => {
        if (b.zip !== undefined) {                                  // сдувшийся шар мечется и исчезает
          b.zip += dt; const z = Math.min(1, b.zip / .95), dir = b.zx < W / 2 ? 1 : -1;
          b.x = b.zx + Math.sin(z * 13) * 46 * (1 - z * .3) + dir * z * 70; b.y = b.zy + (Math.cos(z * 11) - 1) * 26 + z * z * 150; b.s = 1 - z * .85; b.a = 1 - z; b.rot = z * 9;
        } else { b.free += dt; b.y -= dt * (90 + b.free * 420); b.x += Math.sin(time * 3 + b.seed) * dt * 24; b.a = Math.max(0, 1 - b.free / .9); }
      });
      old = old.filter(b => b.a === undefined || b.a > .01);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.ring) b.vy += 330 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.45, alt > .5 ? '#FDEFE7' : '#FCF3E6'); g.addColorStop(1, alt > .5 ? '#F8D5CC' : '#F9E2D2');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      sun();
      puffs.forEach(k => { const s = H + 200, y = ((k.y * s + alt * H * 1.5 * k.s) % s + s) % s - 100, x = ((k.x * (W + 200) + (api.calm ? 0 : time * k.v)) % (W + 200)) - 100; cloud(x, y, k.s); });
      land();
      const f = c.createLinearGradient(0, top - 16, 0, top + 34); f.addColorStop(0, '#FDF8EF'); f.addColorStop(1, 'rgba(253,248,239,0)');
      c.fillStyle = f; c.fillRect(0, 0, W, top + 34);
      const tied = now.filter(b => !b.gone);
      tied.forEach(string);
      basket();
      old.forEach(b => { c.globalAlpha = (b.a === undefined ? 1 : b.a) * Math.max(0, Math.min(1, (b.y - top + r) / 60)); balloon(b); c.globalAlpha = 1; });
      tied.forEach(b => { if (b.s > .05) balloon(b); });
      bits.forEach(b => {
        c.save(); c.globalAlpha = Math.max(0, 1 - b.t / .9); c.translate(b.x, b.y);
        if (b.ring) { c.strokeStyle = b.col; c.lineWidth = 5 * (1 - b.t); c.beginPath(); c.arc(0, 0, r * (.8 + b.t * 1.6), 0, 7); c.stroke(); }
        else { c.rotate(b.a); c.fillStyle = b.col; c.beginPath(); if (b.leaf) { c.moveTo(-b.r * 1.5, 0); c.quadraticCurveTo(0, -b.r * 1.4, b.r * 1.5, 0); c.quadraticCurveTo(0, b.r * .5, -b.r * 1.5, 0); } else c.arc(0, 0, b.r * .7, 0, 7); c.fill(); }
        c.restore();
      });
    }
    function sun() {
      const x = W * .84, y = top + (H - top) * (.5 - alt * .3), s = Math.min(54, W * .1);
      c.fillStyle = 'rgba(233,162,59,.14)'; c.beginPath(); c.arc(x, y, s * 1.7, 0, 7); c.fill();
      c.fillStyle = 'rgba(240,160,112,.34)'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
    }
    function cloud(x, y, s) {
      c.fillStyle = 'rgba(255,255,255,.82)'; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 28 * s, y - 11 * s, 28 * s, 0, 7); c.arc(x + 60 * s, y, 22 * s, 0, 7); c.rect(x, y, 60 * s, 22 * s); c.fill();
    }
    function land() {                                              // луг уходит вниз по мере подъёма
      const sink = alt * H * .3;
      [['#F4CFC2', .2, 150, .6, 0], ['#C9D6B4', .13, 105, .9, 2], ['#A9C393', .07, 80, 1.25, 4]].forEach(([col, h, len, v, p], i) => {
        const y0 = H - H * h - 14 + sink * v; if (y0 > H + 40) return;
        const line = x => y0 + Math.sin(x / len + p) * 13 + Math.sin(x / len * .4 + p) * 15;
        c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, line(x));
        c.lineTo(W, H); c.fill();
        if (i === 1) for (let k = 0; k < W / 90; k++) { const x = k * 90 + 34 + (k * 53) % 37; tree(x, line(x) + 5, .7 + (k * 31 % 10) / 22); }
      });
    }
    function tree(x, y, s) { c.fillStyle = '#A9785A'; c.fillRect(x - 2 * s, y - 15 * s, 4 * s, 16 * s); c.fillStyle = '#8FAE78'; c.beginPath(); c.arc(x, y - 23 * s, 12 * s, 0, 7); c.fill(); }
    function string(b) {
      const y0 = b.y + r * 1.2 * b.s, x1 = car.x + Math.max(-26, Math.min(26, (b.hx - W / 2) * .16)), y1 = car.y + car.dy - 40;
      c.strokeStyle = 'rgba(122,74,87,.55)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(b.x, y0); c.quadraticCurveTo(b.x + (x1 - b.x) * .2, y0 + (y1 - y0) * .6, x1, y1); c.stroke();
    }
    function balloon(b) {
      const [f, d, txt] = b.col, R = r * b.s, hot = focus === b.i && state === 'wait' && now.includes(b);
      c.save(); c.translate(b.x, b.y); if (b.rot) c.rotate(b.rot); else if (!api.calm) c.rotate(Math.sin(time * 1.1 + b.seed) * .04);
      if (b.glow) { const k = 1 + Math.sin(b.glow * 7) * .05; c.scale(k, k); c.fillStyle = 'rgba(233,162,59,.35)'; c.beginPath(); c.ellipse(0, 0, R * 1.25, R * 1.36, 0, 0, 7); c.fill(); }
      c.fillStyle = d; c.beginPath(); c.moveTo(0, R * 1.04); c.lineTo(-R * .14, R * 1.24); c.lineTo(R * .14, R * 1.24); c.fill();
      c.beginPath(); c.moveTo(0, R * 1.12); c.bezierCurveTo(-R * .62, R * .86, -R, R * .4, -R, -R * .1); c.bezierCurveTo(-R, -R * .68, -R * .56, -R * 1.1, 0, -R * 1.1); c.bezierCurveTo(R * .56, -R * 1.1, R, -R * .68, R, -R * .1); c.bezierCurveTo(R, R * .4, R * .62, R * .86, 0, R * 1.12);
      c.fillStyle = f; c.fill(); if (hot) { c.strokeStyle = '#431322'; c.lineWidth = 4; c.stroke(); }
      c.save(); c.clip(); c.fillStyle = d; c.globalAlpha *= .3; c.beginPath(); c.ellipse(R * .5, R * .62, R * 1.1, R * .62, -.6, 0, 7); c.fill(); c.restore();
      c.fillStyle = 'rgba(255,255,255,.42)'; c.beginPath(); c.ellipse(-R * .48, -R * .64, R * .15, R * .27, .7, 0, 7); c.fill();
      let size = R * .72; c.font = `900 ${size}px Nunito, sans-serif`; const m = c.measureText(b.text).width; if (m > R * 1.62) { size *= R * 1.62 / m; c.font = `900 ${size}px Nunito, sans-serif`; }
      c.fillStyle = txt; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.text, 0, -R * .04);
      c.restore();
    }
    function basket() {
      const p = P[car.pose], h = owlH(), bob = api.calm ? 0 : Math.sin(time * 1.5) * 3, bw = h * .86, bh = h * .46;
      c.save(); c.translate(car.x, car.y + car.dy + bob); c.rotate(car.tilt + (api.calm ? 0 : Math.sin(time * .9) * .015));
      if (p.width) {
        const ww = h * p.width / p.height, up = car.hop * Math.abs(Math.sin(car.hop * 9.4)) * 16, br = api.calm ? 0 : Math.sin(time * 2.4) * .012;
        c.save(); c.translate(0, -bh * .34 - up); c.scale(1 - br, 1 + br); c.drawImage(p, -ww / 2, -h, ww, h); c.restore();
      }
      c.beginPath(); c.moveTo(-bw * .5, -bh * .72); c.lineTo(bw * .5, -bh * .72); c.lineTo(bw * .4, bh * .16); c.quadraticCurveTo(bw * .38, bh * .28, bw * .28, bh * .28); c.lineTo(-bw * .28, bh * .28); c.quadraticCurveTo(-bw * .38, bh * .28, -bw * .4, bh * .16); c.closePath();
      c.fillStyle = '#BC8660'; c.fill(); c.save(); c.clip();
      c.strokeStyle = 'rgba(94,56,36,.34)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let k = 0; k < 4; k++) for (let j = -5; j < 6; j++) { const x = j * bw * .12 + (k % 2) * bw * .06, y = -bh * .52 + k * bh * .24; c.beginPath(); c.moveTo(x - bw * .05, y); c.quadraticCurveTo(x, y + 5, x + bw * .05, y); c.stroke(); }
      c.restore();
      c.strokeStyle = '#8A5B3F'; c.lineWidth = bh * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-bw * .47, -bh * .74); c.lineTo(bw * .47, -bh * .74); c.stroke();
      c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
