/* Режим «Канатоходец»: совёнок идёт по канату над городом, ученик объясняет, почему стоит знак, или выбирает знак.
   Задание: { t: 'Книга {—} источник знаний.', a: 'pis', o: 'pril bsp', h: 'почему' }
   {знак} выделен в тексте; a — верный ответ, o — обманки (коды из TOPIC.rules).
   {?} место пропуска: тогда a — сам знак (— : ,), а o — остальные знаки через пробел */
(() => {
  const SIGN = { '—': 'тире', ':': 'двоеточие', ',': 'запятая' };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const gapTask = d => d.t.includes('{?}');
  const label = a => SIGN[a] ? a : (window.TOPIC.rules || {})[a];
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* знак не отрывается от слова перед ним; у пропуска отступы одинаковые, чтобы не подсказывать */
  const draw = (d, tag) => esc(d.t).replace(/(\S+)?(\s*)\{(.)\}/g, (m, w = '', gap, s) => {
    const q = s === '?', sign = q && tag ? d.a : s;
    if (q && !tag) return `<span class="sw">${w}<b class="sg q" data-a="${d.a === '—' ? ' ' : ''}">?</b></span>`;
    return `<span class="sw">${w}${sign === '—' ? '&nbsp;' : ''}${tag ? `<em>${sign}</em>` : `<b class="sg">${sign}</b>`}</span>`;
  });

  window.MODE = {
    help: 'Прочитай предложение и выбери ответ',
    mapHint: 'Выбери канат и держи равновесие',
    dom: true,
    prompt: d => draw(d),
    solution: d => `${draw(d, 1)}<span class="why">${SIGN[d.a] ? 'Нужно ' + SIGN[d.a].replace('запятая', 'поставить запятую') : label(d.a)}</span>`,
    check(d) {
      const o = d.o.split(' ');
      if (!/\{.\}/.test(d.t)) return 'нет выделенного знака';
      if (!label(d.a)) return 'неизвестный ответ ' + d.a;
      const bad = o.find(x => !label(x)); if (bad) return 'неизвестная обманка ' + bad;
      if (o.includes(d.a) || new Set(o).size !== o.length) return 'повтор в вариантах';
      if (o.length < 1 || o.length > 3) return 'вариантов должно быть 2–4';
      if (gapTask(d) !== !!SIGN[d.a]) return 'вид задания не совпадает с ответом';
      if (!/[.!?»…]$/.test(d.t)) return 'нет точки: ' + d.t;
      if (/ {2}| [,:]|\S\{—\}|\{[—:,]\}[^\s»]/.test(d.t)) return 'пробелы: ' + d.t;
      if (d.h.length > 190) return 'длинная подсказка';
      return null;
    },
    icon(done) {
      const c = ['#A3203F', '#E9A23B', '#86A570'];
      return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="46" ry="5" fill="#F3DCD2"/><path d="M6 108V52l12-12 12 12v56z" fill="#C98A93"/><path d="M88 108V52l12-12 12 12v56z" fill="#F0A070"/><path d="M3 54l15-17 15 17zM85 54l15-17 15 17z" fill="#7C1631"/><path d="M13 62h10v11H13zM13 82h10v11H13zM95 62h10v11H95zM95 82h10v11H95z" fill="#FDF3E3"/><path d="M18 36Q59 56 100 36" fill="none" stroke="#7A4A57" stroke-width="3.500"/>${[36, 59, 82].map((x, i) => `<path d="M${x - 9} ${[42.5, 46, 42.5][i]}h18l-9 22z" fill="${done[i] ? c[i] : '#F6DDD6'}" stroke="${done[i] ? '#7C1631' : '#DFA9A8'}" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg>`;
    },
    css: `
#word .sw{white-space:nowrap}
.sg{display:inline-block;min-width:1.15em;height:1.15em;line-height:1.05em;margin:0 .12em;border-radius:.32em;background:#F8CF7D;color:#7C1631;font-weight:900;text-align:center;box-shadow:0 0 0 3px rgba(233,162,59,.3)}
.sg.q{background:#fff;box-shadow:inset 0 0 0 2.5px var(--wine),0 0 0 4px rgba(163,32,63,.12);animation:pulse 1.4s infinite}
.sg.set{background:var(--wine);color:#fff;box-shadow:none;animation:none}
.why{display:table;margin-top:8px;padding:3px 12px;border-radius:12px;background:#E6EFDB;color:#4A6639;font-weight:800;font-size:16px;line-height:1.3}
.rope{min-height:100%;display:flex;flex-direction:column;pointer-events:none}
.rope-in{margin:auto auto 0;width:100%;max-width:720px;display:grid;gap:8px;padding:12px 12px calc(12px + env(safe-area-inset-bottom));background:#FDF8EF;border-radius:26px 26px 0 0;box-shadow:0 -6px 26px rgba(67,19,34,.16);pointer-events:auto;box-sizing:border-box}
.rope-in.four{grid-template-columns:1fr 1fr}
.rope-in.signs{grid-template-columns:repeat(var(--n),1fr)}
.rope-in button{min-height:52px;padding:7px 14px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 2px var(--pink);font-weight:800;font-size:17px;line-height:1.18;color:var(--ink);text-align:center;transition:transform .12s,background .2s,opacity .25s,color .2s}
.rope-in.four button{font-size:16px;padding:7px 8px;min-height:58px;hyphens:manual}
.rope-in.signs button{min-height:78px;display:grid;gap:2px;justify-items:center;align-content:center;font-size:16px}
.rope-in.signs button b{font-size:40px;line-height:.8;height:32px;color:var(--wine);font-weight:900}
.rope-in button:active{transform:scale(.97)}
.rope-in.shut button{opacity:.45}
.rope-in.shut button.good{opacity:1;background:#5F7F4C;color:#fff;box-shadow:none}
.rope-in.shut button.good b{color:#fff}
.rope-in.shut button.bad{opacity:1;background:#FBE6DF;box-shadow:inset 0 0 0 3px var(--wine)}
@media(min-width:760px){.rope-in{border-radius:26px;margin-bottom:18px;padding:14px}.rope-in.three{grid-template-columns:repeat(3,1fr)}.rope-in.two{grid-template-columns:1fr 1fr}.rope-in button{min-height:62px}}
@media(max-height:640px){.rope-in.signs button{min-height:66px}.rope-in{gap:7px;padding-top:10px}}`,

    create(canvas, api) {
      const c = canvas.getContext('2d');
      const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
      const P = { wave: pic('wave'), think: pic('think'), joy: pic('joy') };
      let W = 0, H = 0, raf = 0, prev = 0, time = 0, top = 200, deck = 500, D = null, lvl = 0, opts = [], box = null;
      let cam = 0, steps = 0, flags = [], bits = [], queue = [], limit = 0, left = 0, live = false;
      const owl = { x: 0, from: 0, to: 0, t: 1, tilt: 0, sway: 0, pose: 'think', joy: 0 };
      const STEP = 104, later = (s, fn) => queue.push({ at: time + s, fn });

      function resize() {
        const d = Math.min(devicePixelRatio || 1, 2.5);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
        if (D && box && !live) fill();                                  // движок перерисовал текст: вернём знак на место
      }
      /* верхний край панели с ответами: ниже сцену не видно */
      const deckY = () => box ? box.getBoundingClientRect().top - canvas.getBoundingClientRect().top : H * .7;
      const ropeY = () => top + (deck - top) * .74;
      const size = () => Math.max(56, Math.min(W > 800 ? 190 : 158, (ropeY() - top) * .9));
      const homeX = () => W > 800 ? W * .42 : W * .4;

      function begin() {
        resize(); bits = []; queue = []; flags = []; steps = 0; D = null; box = null; live = false; time = 0; top = api.top(); deck = H * .7;
        Object.assign(owl, { x: 0, from: 0, to: 0, t: 1, tilt: 0, sway: 0, pose: 'think', joy: 0 }); cam = 0;
        prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      }
      function ask(q) {
        const first = !D;
        D = q.data; lvl = q.level; owl.pose = 'think'; owl.joy = 0; queue = [];
        build(); if (first) deck = deckY();
        // на сложном уровне есть ветер: не успел, попробуешь ещё раз без штрафа
        const chars = D.t.length + opts.reduce((n, o) => n + label(o).length, 0);
        limit = lvl === 2 && !api.calm ? 16 + chars / 10 : 0; left = limit;
      }
      function build() {
        const signs = gapTask(D), all = [D.a, ...D.o.split(' ')];
        opts = signs ? ['—', ':', ','].filter(s => all.includes(s)) : mix(all);
        api.layer.innerHTML = `<div class="rope"><div class="rope-in ${signs ? 'signs' : ['', 'two', 'two', 'three', 'four'][opts.length]}" style="--n:${opts.length}">${opts.map(o => `<button type="button">${signs ? `<b>${o}</b>${SIGN[o]}` : label(o)}</button>`).join('')}</div></div>`;
        box = api.layer.querySelector('.rope-in'); live = true;
        [...box.children].forEach((b, i) => { b.onclick = () => choose(opts[i]); });
      }
      function fill() { document.querySelectorAll('#word .sg.q').forEach(e => { e.textContent = D.a; e.className = 'sg set'; }); }
      function choose(o) {
        if (!live || !D || api.isBusy()) return;
        live = false;
        const ok = api.mark(o === D.a);
        box.classList.add('shut');
        [...box.children].forEach((b, i) => { if (opts[i] === D.a) b.classList.add('good'); else if (opts[i] === o) b.classList.add('bad'); });
        fill();
        if (ok) {
          steps++; owl.pose = 'joy'; owl.joy = 1; owl.from = owl.x; owl.to = steps * STEP; owl.t = 0;
          flags.push({ x: (steps - .5) * STEP, born: time, col: ['#A3203F', '#E9A23B', '#86A570', '#F0A070'][steps % 4] });
          spark(owl.x, 14);
          later(.95, () => { owl.pose = 'wave'; });
          api.done(Math.max(1700, 1100 + (D.h || '').length * 18));
        } else {
          owl.sway = 1; owl.pose = 'think'; paper();
          later(1.25, () => api.done());
        }
      }
      /* листки из рук */
      function paper() { if (!api.calm) for (let i = 0; i < 3; i++) bits.push({ x: owl.x + (i - 1) * 14, y: -size() * .5, vx: (i - 1) * 40 + 12, vy: -50 - i * 14, g: 120, t: 0, life: 2.2, a: i, kind: 'paper' }); }
      function spark(x, n) { if (!api.calm) for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 150; bits.push({ x, y: -size() * .55, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 240, t: 0, life: 1, a, kind: 'leaf', col: ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'][i % 4] }); } }
      function gust() {                                                 // время вышло: то же задание, без штрафа
        left = limit; owl.sway = .8; paper();
        api.note('Порыв ветра! Удержались, попробуй ещё раз');
      }
      function stop() { cancelAnimationFrame(raf); queue = []; D = null; box = null; live = false; api.layer.innerHTML = ''; }
      function key(k) {
        if (!live) return false;
        const i = '1234'.indexOf(k);
        if (i >= 0 && i < opts.length) { choose(opts[i]); return true; }
        const s = { '': '—', ':': ':', ',': ',' }[k];
        if (s && opts.includes(s)) { choose(s); return true; }
        return false;
      }
      const auto = ok => { choose(ok ? D.a : opts.find(o => o !== D.a)); return true; };

      function tick(now) {
        const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
        const e = Math.min(1, dt * 7);
        top += (api.top() - top) * e; if (box) deck += (deckY() - deck) * e;
        if (owl.t < 1) { owl.t = Math.min(1, owl.t + dt / (api.calm ? .3 : .9)); const t = owl.t; owl.x = owl.from + (owl.to - owl.from) * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)); }
        owl.sway = Math.max(0, owl.sway - dt * .8); owl.joy = Math.max(0, owl.joy - dt * 1.1);
        if (limit && live) { left -= dt; if (left <= 0) gust(); }
        const lean = limit && live ? Math.max(0, 1 - left / limit - .5) * .22 : 0;
        const aim = api.calm ? 0 : owl.sway * Math.sin(time * 9) * .42 + Math.sin(time * 1.3) * (.025 + lvl * .012) + lean * Math.sin(time * 2.2);
        owl.tilt += (aim - owl.tilt) * Math.min(1, dt * 14);
        cam += (owl.x - cam) * Math.min(1, dt * 3.5);
        const due = queue.filter(q => q.at <= time); queue = queue.filter(q => q.at > time); due.forEach(q => q.fn());
        bits.forEach(b => { b.t += dt; b.vy += b.g * dt; if (b.kind === 'paper') { b.vy = Math.min(b.vy, 80); b.x += Math.sin(time * 4 + b.a) * 50 * dt; } b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * (b.kind === 'paper' ? 1.6 : 5); }); bits = bits.filter(b => b.t < b.life);
        draw(); raf = requestAnimationFrame(tick);
      }

      /* ---------- рисование ---------- */
      const sx = x => homeX() + x - cam;
      const bob = () => api.calm ? 0 : Math.sin(time * 1.1) * (1.5 + lvl * 1.6);
      /* канат прогибается под совёнком */
      function rope(x) { const d = Math.abs(x - sx(owl.x)), dip = 16 * Math.max(0, 1 - d / 210) ** 2; return ropeY() + dip + bob() * Math.min(1, d / 300 + .4); }
      function draw() {
        const ry = ropeY(), g = c.createLinearGradient(0, 0, 0, deck), eve = lvl === 2;
        g.addColorStop(0, '#FDF8EF'); g.addColorStop(.45, eve ? '#FBE0D2' : '#FDF3E7'); g.addColorStop(1, eve ? '#EFA98F' : lvl ? '#F9D5C4' : '#FBE6DF');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = eve ? 'rgba(253,243,227,.9)' : 'rgba(233,162,59,.4)'; c.beginPath(); c.arc(W * .8, top + (ry - top) * .42, eve ? 24 : 30, 0, 7); c.fill();
        for (let i = 0; i < 5; i++) { const s = W + 260, x = ((i * 263 - cam * .12 - time * (api.calm ? 0 : 6 + lvl * 5)) % s + s) % s - 130; cloud(x, top + 30 + (i * 43 % 80) * Math.min(1, (ry - top) / 190), .4 + (i % 3) * .16); }
        if (lvl) birds(ry);
        city(cam * .18 + 40, deck, (deck - top) * .5, 62, '#F2CDBF', '#F8DCCB', 3);
        city(cam * .36, deck, (deck - top) * .33, 74, '#D99C9C', eve ? '#F8CF7D' : '#F7DCCF', 7);
        city(cam * .62 + 90, deck + 8, (deck - top) * .2, 92, '#A8596B', eve ? '#F8CF7D' : '#F3C9BD', 11);
        c.fillStyle = '#A8596B'; c.fillRect(0, deck - 2, W, H);
        tower(sx(-78), ry);
        // канат
        c.strokeStyle = '#6B3344'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); const x0 = Math.max(-10, sx(-78)); c.moveTo(x0, rope(x0)); for (let x = x0; x <= W + 12; x += 8) c.lineTo(x, rope(x)); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.stroke();
        // впереди отметки, куда шагать
        for (let i = steps + 1; i < steps + 12; i++) { const x = sx(i * STEP); if (x > W + 10) break; c.fillStyle = '#FDF8EF'; c.strokeStyle = '#6B3344'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, rope(x), 6, 0, 7); c.fill(); c.stroke(); }
        flags.forEach(f => flag(f));
        bits.forEach(b => { c.save(); c.translate(sx(b.x), ry + b.y); c.rotate(b.kind === 'paper' ? Math.sin(b.a * 2) * .7 : b.a); c.globalAlpha = Math.min(1, (b.life - b.t) * 2); if (b.kind === 'paper') { c.fillStyle = '#fff'; c.strokeStyle = '#DFA9A8'; c.lineWidth = 1.5; c.fillRect(-11, -14, 22, 28); c.strokeRect(-11, -14, 22, 28); c.beginPath(); [-7, -1, 5].forEach(y => { c.moveTo(-7, y); c.lineTo(7, y); }); c.stroke(); } else { c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); } c.restore(); });
        walker();
        const fog = c.createLinearGradient(0, top - 6, 0, top + 44); fog.addColorStop(0, '#FDF8EF'); fog.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, top - 5); c.fillStyle = fog; c.fillRect(0, top - 6, W, 50);
      }
      function cloud(x, y, s) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 28 * s, y - 11 * s, 28 * s, 0, 7); c.arc(x + 60 * s, y, 22 * s, 0, 7); c.rect(x, y, 60 * s, 22 * s); c.fill(); }
      function birds(ry) {
        c.strokeStyle = '#8F5B69'; c.lineWidth = 2.5; c.lineCap = 'round';
        for (let i = 0; i < 2 + lvl; i++) { const s = W + 160, x = ((i * 190 + time * (api.calm ? 4 : 34 + i * 6)) % s) - 80, y = top + 34 + (ry - top) * (.18 + i * .13) + Math.sin(time * 1.4 + i) * 8, f = Math.sin(time * 9 + i * 2) * 5; c.beginPath(); c.moveTo(x - 10, y - f); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 10, y - f); c.stroke(); }
      }
      /* ряд домов: форма каждого зависит только от номера, поэтому город не мигает */
      function city(off, base, h, step, col, win, salt) {
        for (let i = Math.floor((off - step) / step); i * step < off + W + step; i++) {
          const n = ((i * 7919 + salt * 31) % 17 + 17) % 17, x = i * step - off, w = step * (.82 + n % 3 * .09), hh = h * (.55 + n / 34);
          c.fillStyle = col; c.fillRect(x, base - hh, w, hh + 4);
          if (n % 4 === 0) { c.beginPath(); c.moveTo(x - 4, base - hh); c.lineTo(x + w / 2, base - hh - w * .42); c.lineTo(x + w + 4, base - hh); c.fill(); }
          else if (n % 4 === 1) { c.beginPath(); c.arc(x + w / 2, base - hh, w * .3, Math.PI, 0); c.fill(); c.fillRect(x + w / 2 - 1.5, base - hh - w * .3 - 14, 3, 14); }
          else if (n % 4 === 2) c.fillRect(x + w * .62, base - hh - 12, 10, 14);
          c.fillStyle = win; const a = w / 5;
          for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) { const y = base - hh + 12 + r * 24; if (y > base - 14) break; if ((n + r * 3 + q) % 4) c.fillRect(x + a * (1 + q * 1.8), y, a * 1.1, 12); }
        }
      }
      function tower(x, ry) {
        if (x < -90) return;
        c.fillStyle = '#7C3A4C'; c.fillRect(x - 34, ry + 4, 46, H); c.fillStyle = '#5A2A3C'; c.fillRect(x - 42, ry - 6, 62, 14); c.fillStyle = '#F8CF7D'; [34, 70, 106].forEach(y => c.fillRect(x - 20, ry + y, 18, 20));
        c.strokeStyle = '#5A2A3C'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, ry - 4); c.lineTo(x, ry - 60); c.stroke(); c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(x, ry - 60); c.lineTo(x - 30, ry - 50); c.lineTo(x, ry - 40); c.fill();
      }
      function flag(f) {
        const x = sx(f.x); if (x < -30 || x > W + 30) return;
        const s = Math.min(1, (time - f.born) * 2.5), y = rope(x), w = api.calm ? 0 : Math.sin(time * 2.4 + f.x) * .14;
        c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); c.fillStyle = f.col; c.beginPath(); c.moveTo(-15, 1); c.lineTo(15, 1); c.lineTo(0, 34); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-15, 1); c.lineTo(-4, 1); c.lineTo(0, 34); c.fill(); c.restore();
      }
      function walker() {
        const p = P[owl.pose]; if (!p.width) return;
        const h = size(), w = h * p.width / p.height, x = sx(owl.x), walk = owl.t < 1 && !api.calm ? Math.abs(Math.sin(owl.t * Math.PI * 3)) * 9 : 0, k = h / 150;
        c.save(); c.translate(x, rope(x) + 3 - walk); c.rotate(owl.tilt);
        c.drawImage(p, -w / 2, -h, w, h);
        // шест в лапах
        const half = Math.min(W * .34, 118 * k + 26), y = -h * .33;
        c.translate(0, y); c.rotate(-owl.tilt * 1.7);
        c.lineCap = 'round'; c.strokeStyle = '#8A5B3F'; c.lineWidth = 6 * k + 1.5; c.beginPath(); c.moveTo(-half, 9 * k); c.quadraticCurveTo(0, -7 * k, half, 9 * k); c.stroke();
        c.strokeStyle = '#E9A23B'; c.beginPath(); c.moveTo(-half, 9 * k); c.lineTo(-half + 13, 7 * k); c.moveTo(half, 9 * k); c.lineTo(half - 13, 7 * k); c.stroke();
        c.fillStyle = '#A3203F'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * w * .2, 2 * k, 11 * k, 8 * k, s * .3, 0, 7); c.fill(); });
        c.restore();
      }
      return { begin, ask, stop, key, resize, auto };
    }
  };
})();
