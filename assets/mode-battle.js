/* Режим «Битва с Кляксой»: верный ответ летит в чернильную Кляксу волшебным пером, она съёживается */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const clues = (s, tag) => esc(s).replace(/[а-яё]+(?:-[а-яё]+)+/gi, '<span class="bt-w">$&</span>').replace(/\*([^*]+)\*/g, tag).replace(/ ?\((\d)\)/g, (m, n) => `${n > 1 ? '<br>' : ''}<b class="bt-n">${n}</b>`);
const QUILL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c2-8 7-14 16-16-1 8-6 13-13 13" fill="#F3B7B4" stroke="#A3203F" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 20c3-5 6-8 11-11" fill="none" stroke="#A3203F" stroke-width="1.8" stroke-linecap="round"/></svg>';

window.MODE = {
  help: 'Выбери ответ, и перо полетит в Кляксу',
  mapHint: 'Выбери страницу и прогони с неё Кляксу',
  dom: true,
  icon(done) {
    // чернильница, три строки на странице и клякса
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="38" ry="6" fill="#F3DCD2"/>
      <path d="M26 12h54l14 14v78H26z" fill="#fff" stroke="#E9C3BC" stroke-width="3" stroke-linejoin="round"/><path d="M80 12v14h14" fill="#FBE6DF" stroke="#E9C3BC" stroke-width="3" stroke-linejoin="round"/>
      ${[40, 58, 76].map((y, i) => `<path d="M38 ${y}h${[42, 34, 42][i]}" stroke="${done[i] ? '#A3203F' : '#EBD3CC'}" stroke-width="8" stroke-linecap="round"/>`).join('')}
      <path d="M74 84c8-9 21-6 25 3 8 1 10 11 3 15-7 5-26 5-34 1-8-3-5-15 6-19z" fill="#6B2A55"/><circle cx="83" cy="93" r="4.200" fill="#fff"/><circle cx="95" cy="93" r="4.200" fill="#fff"/><circle cx="84" cy="94" r="1.900" fill="#431322"/><circle cx="94" cy="94" r="1.900" fill="#431322"/></svg>`;
  },
  css: `
    #word{width:100%}
    .bt-w{white-space:nowrap}
    .bt-q{display:block;color:var(--wine);font-size:max(16px,.8em);margin-bottom:5px;line-height:1.2}
    .bt-t{display:block;font-weight:700;line-height:1.28;text-wrap:pretty}
    .bt-c{display:block;margin-top:6px;font-weight:900;line-height:1.2}
    .bt-n{display:inline-block;min-width:1.35em;height:1.35em;line-height:1.35em;border-radius:50%;background:var(--blush);color:var(--deep);font-size:.8em;margin:0 .3em 0 0;font-weight:900;text-align:center}
    .bt-t i{font-style:normal;border-radius:.25em;transition:background .35s,color .35s}
    .lit .bt-t i{background:#FBE0B4;color:var(--deep);box-shadow:0 0 0 .12em #FBE0B4}
    .bt{min-height:100%;display:flex;flex-direction:column}
    .bt-scene{flex:1 0 112px}
    .bt-opts{flex:none;display:grid;gap:8px;width:100%;max-width:560px;margin:0 auto;padding:6px 14px calc(12px + env(safe-area-inset-bottom))}
    .bt-opts.two{grid-template-columns:1fr 1fr}
    .bt-o{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:6px 12px;border-radius:16px;background:#fff;color:var(--ink);font-weight:800;font-size:17px;line-height:1.15;box-shadow:inset 0 0 0 2px var(--pink),0 3px 0 #E7A5A6;transition:transform .15s,opacity .25s,box-shadow .25s}
    .bt-o svg{width:24px;height:24px;flex:none}
    .bt-o:active{transform:translateY(2px)}
    .bt-o.yes{box-shadow:inset 0 0 0 3px var(--leaf-dark),0 3px 0 var(--leaf-dark);background:#F1F6EA}
    .bt-o.no{box-shadow:inset 0 0 0 3px var(--wine),0 3px 0 var(--wine);background:#FBE6DF}
    .bt-o.off{opacity:.55}
    @media(min-width:760px){.bt-opts{max-width:900px;gap:12px;padding-bottom:22px}.bt-opts.n2{max-width:560px;grid-template-columns:1fr 1fr}.bt-opts.n3{grid-template-columns:repeat(3,1fr)}.bt-opts.n4{grid-template-columns:1fr 1fr;max-width:640px}.bt-o{min-height:56px;font-size:18px}}
  `,
  prompt: d => `<span class="bt-q">${esc(d.q)}</span><span class="bt-t">${clues(d.t, '<i>$1</i>')}</span>${d.c ? `<span class="bt-c">«${esc(d.c.replace(/\.$/, ''))}»</span>` : ''}`,
  solution: d => `${clues(d.t, '<em>$1</em>')}<br>${d.c ? `«${esc(d.c.replace(/\.$/, ''))}» ` : ''}Ответ: <em>${esc(d.a.toLowerCase())}</em>`,
  check(d) {
    if (!d.o || d.o.length < 2 || new Set(d.o).size !== d.o.length) return 'плохие варианты';
    if (!d.o.includes(d.a)) return 'ответа нет среди вариантов: ' + d.a;
    if ((d.t.match(/\*/g) || []).length % 2) return 'непарная звёздочка';
    if (d.t.length > 380) return 'длинный текст ' + d.t.length;
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), box = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const word = document.getElementById('word');
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, order = [], btns = [], open = false;
    let drops = [], stains = [], quill = null, spit = null, todo = [], left = 0, limit = 0, combo = 0, total = 8;
    let y0 = 0, y1 = 0;                                          // верх и низ сцены, сглаженные
    const owl = { pose: 'think', hop: 0 };
    const ink = { hp: 1, show: 1, grow: 0, mood: 'idle', until: 0, squash: 0, x: 0, look: [-1, 0], blink: 2, out: false };
    const later = (s, fn) => todo.push([time + s, fn]);

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      measure(1);
    }
    /* сцена живёт между текстом и кнопками; подсказка может её немного поджать */
    function measure(k) {
      const s = box.querySelector('.bt-opts'), r = canvas.getBoundingClientRect();
      const a = api.top() - r.top, b = s ? s.getBoundingClientRect().top - r.top : H - 190;
      y0 += (a - y0) * k; y1 += (Math.max(b, a + 60) - y1) * k;
    }
    const mid = () => W / 2, span = () => Math.min(W, 820);
    const base = () => y1 - 8;
    const room = () => Math.max(60, y1 - y0);
    const size = () => Math.min(room() * .37, span() * .17, W > 760 ? 124 : 96) * (.42 + .58 * ink.show) * ink.grow;
    const homeX = () => mid() + span() * .2;
    const owlX = () => mid() - span() * .29;

    function begin() {
      todo = []; drops = []; stains = []; quill = spit = null; combo = 0; time = 0; prev = 0; open = false;
      Object.assign(ink, { hp: 1, show: 1, grow: 0, mood: 'idle', until: 0, squash: 0, out: false }); owl.pose = 'think'; owl.hop = 0;
      box.innerHTML = ''; y0 = y1 = 0; resize(); ink.x = homeX();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); todo = []; open = false; box.innerHTML = ''; word.classList.remove('lit'); }

    function ask(n) {
      q = n; const d = q.data;
      total = window.GAME ? GAME.state().total || total : total;
      word.classList.remove('lit');
      owl.pose = 'think'; mood(ink.hp < .4 ? 'worry' : 'idle', 1e9);
      order = d.o.length === 2 && d.o[0] === 'Верно' ? d.o.slice() : shuffle(d.o.slice());
      const longest = Math.max(...order.map(x => x.length));
      box.innerHTML = `<div class="bt"><div class="bt-scene"></div><div class="bt-opts n${order.length}${order.length === 2 && longest < 12 ? ' two' : ''}">${order.map(x => `<button type="button" class="bt-o">${QUILL}<span>${esc(x)}</span></button>`).join('')}</div></div>`;
      btns = [...box.querySelectorAll('.bt-o')];
      btns.forEach((b, i) => { b.onclick = () => choose(i); });
      box.scrollTop = 0;
      if (y1 === 0 || !ink.grow) measure(1);
      limit = q.level === 2 && !api.calm ? 16 + d.t.length / 12 : 0; left = limit;
      open = true;
    }
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function mood(m, secs) { ink.mood = m; ink.until = time + secs; }

    function choose(i) {
      if (!open || !btns[i]) return false;
      open = false;
      const d = q.data, ok = order[i] === d.a;
      btns.forEach((b, k) => { if (order[k] === d.a) b.classList.add('yes'); else b.classList.add(k === i ? 'no' : 'off'); });
      api.mark(ok);
      const r = btns[i].getBoundingClientRect(), z = canvas.getBoundingClientRect();
      owl.pose = 'joy'; owl.hop = 1; combo = ok ? combo + 1 : 0;
      quill = { x0: owlX() + 26, y0: base() - owlH() * .6, t: 0, ok, gold: ok && combo > 2, dur: api.calm ? .25 : .5 };
      spark(r.left - z.left + r.width / 2, r.top - z.top, 6, ['#E9A23B', '#F3B7B4']);
      if (ok) word.classList.add('lit'); else mood('smug', 1);
      return true;
    }
    function land() {
      const ok = quill.ok, big = quill.gold; quill = null;
      const d = q.data, s = size(), cy = base() - s * .7;
      if (ok) {
        const left = total - (Math.round(api.progress() * total) + 1);
        ink.hp = Math.max(0, left / total); ink.squash = 1; stains.shift();
        mood('hurt', .9);
        splash(ink.x, cy, big ? 34 : 22);
        if (left <= 0) { ink.out = true; mood('beat', 1e9); later(.3, () => confetti()); }
        owl.hop = 1;
        api.done((left <= 0 ? 2200 : 1000) + (d.h || '').length * 18);
      } else {
        mood('laugh', 1.1); owl.pose = 'wave';
        const right = Math.random() < .5;
        later(.25, () => { spit = { x0: ink.x, y0: cy, x1: right ? W - 8 : 8, y1: y0 + room() * (.25 + Math.random() * .3), right, t: 0 }; });
        later(api.calm ? .6 : 1.05, () => api.done());
      }
    }
    function sneeze() {                                           // время вышло: задание то же, без штрафа
      mood('laugh', 1); ink.squash = 1; splash(ink.x, base() - size(), 16);
      api.note('Клякса чихнула! Время пошло заново, думай спокойно');
      limit *= 1.5; left = limit;
    }

    function key(k) { const i = '1234'.indexOf(k); return i >= 0 && k !== '' && choose(i); }
    function auto(ok) { return choose(ok ? order.indexOf(q.data.a) : order.findIndex(x => x !== q.data.a)); }

    /* ---------- частицы ---------- */
    function splash(x, y, n) { if (api.calm) return; for (let i = 0; i < n; i++) { const a = -Math.random() * Math.PI, v = 90 + Math.random() * 230; drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5 + Math.random() * 6, t: 0, life: .9, g: 560, col: i % 4 ? '#6B2A55' : '#8D4673' }); } }
    function spark(x, y, n, cols) { if (api.calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 30 + Math.random() * 80; drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: 1.5 + Math.random() * 2.5, t: 0, life: .6, g: 60, col: cols[i % cols.length] }); } }
    function confetti() { if (api.calm) return; for (let i = 0; i < 46; i++) drops.push({ x: mid() + (Math.random() - .5) * span(), y: y0 + 4, vx: (Math.random() - .5) * 60, vy: 30 + Math.random() * 90, r: 3 + Math.random() * 3, t: 0, life: 2.2, g: 60, col: ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'][i % 4] }); }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      for (const t of todo.filter(t => t[0] <= time)) { todo.splice(todo.indexOf(t), 1); t[1](); }
      measure(Math.min(1, dt * 9));
      ink.grow += (1 - ink.grow) * Math.min(1, dt * 5); ink.show += (ink.hp - ink.show) * Math.min(1, dt * 3.5);
      ink.squash = Math.max(0, ink.squash - dt * 2.4); owl.hop = Math.max(0, owl.hop - dt * 2);
      const lv = q ? q.level : 0, roam = api.calm ? 0 : [4, 22, 30][lv] * Math.min(1, W / 500);
      ink.x += (homeX() + Math.sin(time * (.5 + lv * .22)) * roam - ink.x) * Math.min(1, dt * 4);
      if (time > ink.until) mood(ink.hp < .4 ? 'worry' : 'idle', 1e9);
      ink.blink -= dt; if (ink.blink < -.14) ink.blink = 1.6 + Math.random() * 3;
      if (open && limit) { left -= dt; if (left <= 0) sneeze(); }
      if (quill) {
        quill.t += dt / quill.dur;
        if (!api.calm && quill.t < 1) { const p = quillAt(quill.t); spark(p[0], p[1], 1, ['#E9A23B', '#F3B7B4', '#fff']); }
        if (quill.t >= 1) land();
      }
      if (spit) { spit.t += dt / .45; if (spit.t >= 1) { stains.push({ right: spit.right, f: (spit.y1 - y0) / room(), r: 10 + Math.random() * 7, seed: Math.random() * 6, t: 0 }); if (stains.length > 5) stains.shift(); spit = null; } }
      stains.forEach(s => { s.t += dt; });
      drops.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; }); drops = drops.filter(b => b.t < b.life);
      draw(); raf = requestAnimationFrame(tick);
    }
    function quillAt(t) {
      const s = size(), x1 = quill.ok ? ink.x - s * .5 : ink.x + s * .9, y1q = quill.ok ? base() - s * .8 : y0 + 8;
      return [quill.x0 + (x1 - quill.x0) * t, quill.y0 + (y1q - quill.y0) * t - Math.sin(t * Math.PI) * room() * .22];
    }

    /* ---------- рисование ---------- */
    const owlH = () => Math.min(room() * .84, W > 760 ? 196 : 146);
    function draw() {
      c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, H);
      page(); stains.forEach(stain); sea(0);
      boat(); monster(); sea(1);
      if (spit) { const t = spit.t; c.fillStyle = '#6B2A55'; c.beginPath(); c.arc(spit.x0 + (spit.x1 - spit.x0) * t, spit.y0 + (spit.y1 - spit.y0) * t - Math.sin(t * Math.PI) * 30, 9, 0, 7); c.fill(); }
      if (quill) feather();
      drops.forEach(b => { c.globalAlpha = Math.max(0, 1 - b.t / b.life); c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    /* строчки тетради начинаются под текстом и не мешают читать */
    function page() {
      c.strokeStyle = 'rgba(243,183,180,.42)'; c.lineWidth = 1.5;
      for (let y = y0 + 26; y < H; y += 26) { c.globalAlpha = Math.min(1, (y - y0) / 80); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.globalAlpha = 1;
    }
    function sea(front) {
      const top = base() + (H - base() + 30) * Math.pow(1 - ink.show, 1.25) * ink.grow + (1 - ink.grow) * 60;
      if (top > H + 8) return;
      const a = api.calm ? 0 : 3.5, shift = front ? 2 : 0, y = top + (front ? 9 : 0);
      const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, front ? '#6B2A55' : '#8D4673'); g.addColorStop(1, front ? '#4F1D3F' : '#6B2A55');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, H + 2);
      for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, y + Math.sin(x * .03 + time * (front ? 1.5 : -1.2) + shift) * a + Math.sin(x * .011 + time * .7) * a);
      c.lineTo(W, H + 2); c.fill();
    }
    function blob(x, y, r, seed, wob) {
      c.beginPath();
      for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI * 2, k = r * (1 + wob * (Math.sin(a * 3 + seed) + .8 * Math.sin(a * 5 - seed * 1.3) + .5 * Math.sin(a * 8 + seed * 2))); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
      c.closePath();
    }
    function stain(s) {
      const x = s.right ? W - 6 : 6, y = y0 + room() * s.f, k = Math.min(1, s.t * 6);
      c.fillStyle = 'rgba(107,42,85,.8)'; blob(x, y, s.r * k, s.seed, .09); c.fill();
      c.beginPath(); c.arc(x + (s.right ? -1 : 1) * s.r * 1.5, y - s.r * .9, 2.6 * k, 0, 7); c.arc(x + (s.right ? -1 : 1) * s.r * .6, y + s.r * 1.6, 2 * k, 0, 7); c.fill();
    }
    /* совёнок плывёт на бумажном кораблике */
    function boat() {
      const p = P[owl.pose]; if (!p.width) return;
      const bob = api.calm ? 0 : Math.sin(time * 1.7) * 2.5, h = owlH() * .86, w = h * p.width / p.height, x = owlX(), b = base() + 5 + bob, bw = Math.max(58, h * .74);
      const jump = Math.sin(Math.min(1, owl.hop) * Math.PI) * h * .16;
      c.save(); c.translate(x, b); if (!api.calm) c.rotate(Math.sin(time * 1.1) * .025);
      c.drawImage(p, -w / 2, -h - 10 - jump, w, h);
      c.fillStyle = '#fff'; c.strokeStyle = '#E3B2AC'; c.lineWidth = 2; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-bw * .78, -24); c.lineTo(-bw * .46, 8); c.lineTo(bw * .46, 8); c.lineTo(bw * .78, -24); c.lineTo(0, -11); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-bw * .46, 8); c.lineTo(0, -11); c.lineTo(bw * .46, 8); c.stroke();
      c.restore();
    }
    function monster() {
      const r = size(); if (r < 3) return;
      const m = ink.mood, tired = limit && open ? 1 - left / limit : 0, puff = 1 + tired * .16;
      const breathe = api.calm ? 0 : Math.sin(time * 2.2) * .025, sq = Math.sin(ink.squash * Math.PI) * .22;
      const shake = m === 'laugh' && !api.calm ? Math.sin(time * 26) * r * .035 : 0;
      const x = ink.x, y = base() - r * .62 + 4;
      bar(x, y - r * puff * 1.46 - 13, r);
      c.save(); c.translate(x, y + r * .7); c.scale((1 + sq - breathe) * puff, (1 - sq + breathe) * puff); c.translate(0, -r * .7 + shake);
      const g = c.createRadialGradient(-r * .35, -r * .45, r * .1, 0, 0, r * 1.15); g.addColorStop(0, '#96507C'); g.addColorStop(.55, '#6B2A55'); g.addColorStop(1, '#54203F');
      // ручки
      c.strokeStyle = '#5E2449'; c.lineCap = 'round'; c.lineWidth = r * .17;
      const lift = m === 'laugh' ? -.5 : m === 'hurt' ? -.8 : m === 'beat' ? -.9 : Math.sin(time * 2) * .12;
      [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * r * .82, r * .1); c.quadraticCurveTo(s * r * 1.28, r * .15, s * r * 1.22, r * (.1 + lift)); c.stroke(); });
      if (m === 'beat') flag(r, lift);
      // тело и капли-вихры
      c.fillStyle = g; blob(0, 0, r, api.calm ? 1 : time * 1.5, .028); c.fill();
      [[-.34, -1.06, .17], [.02, -1.2, .21], [.36, -1.04, .15]].forEach(([a, b, k], i) => { const sway = api.calm ? 0 : Math.sin(time * 2.4 + i) * .05; c.beginPath(); c.moveTo((a - k) * r, -r * .82); c.quadraticCurveTo((a + sway) * r, (b - k) * r, (a + sway) * r, (b - k) * r); c.quadraticCurveTo((a + k) * r, (b + .05) * r, (a + k) * r, -r * .82); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-r * .46, -r * .56, r * .2, r * .11, -.7, 0, 7); c.fill();
      c.fillStyle = 'rgba(243,183,180,.5)'; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * r * .6, r * .16, r * .15, r * .09, 0, 0, 7); c.fill(); });
      face(r, m, tired); c.restore();
    }
    function face(r, m, tired) {
      const ex = r * .3, ey = -r * .16; c.lineCap = 'round'; c.lineJoin = 'round';
      if (m === 'hurt' || m === 'laugh') {
        c.strokeStyle = '#fff'; c.lineWidth = r * .075;
        [-1, 1].forEach(s => { c.beginPath(); if (m === 'hurt') { c.moveTo(s * (ex + r * .13), ey - r * .12); c.lineTo(s * (ex - r * .1), ey); c.lineTo(s * (ex + r * .13), ey + r * .12); } else c.arc(s * ex, ey + r * .06, r * .14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
      } else {
        const shut = ink.blink < 0 ? .12 : 1, big = m === 'worry' || m === 'beat' ? 1.12 : 1;
        const lx = quill ? -.4 : -.55 + Math.sin(time * .6) * .3, ly = m === 'smug' ? .1 : .25;
        [-1, 1].forEach(s => {
          c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * ex, ey, r * .18 * big, r * .22 * big * shut, 0, 0, 7); c.fill();
          if (shut === 1) { c.fillStyle = '#431322'; c.beginPath(); c.arc(s * ex + lx * r * .09, ey + ly * r * .16, r * .09, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ex + lx * r * .09 - r * .03, ey + ly * r * .16 - r * .035, r * .03, 0, 7); c.fill(); }
        });
        c.strokeStyle = '#431322'; c.lineWidth = r * .06;
        const up = m === 'worry' || m === 'beat' ? 1 : -1;
        [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * (ex - r * .16), ey - r * (.32 + .07 * up)); c.lineTo(s * (ex + r * .16), ey - r * (.32 - .05 * up)); c.stroke(); });
      }
      c.strokeStyle = c.fillStyle = '#431322'; c.lineWidth = r * .06; c.beginPath();
      if (m === 'laugh') { c.moveTo(-r * .26, r * .2); c.quadraticCurveTo(0, r * .7, r * .26, r * .2); c.closePath(); c.fill(); c.fillStyle = '#F3B7B4'; c.beginPath(); c.ellipse(0, r * .4, r * .12, r * .06, 0, 0, 7); c.fill(); }
      else if (m === 'hurt') { c.moveTo(-r * .2, r * .32); c.quadraticCurveTo(-r * .1, r * .2, 0, r * .32); c.quadraticCurveTo(r * .1, r * .44, r * .2, r * .32); c.stroke(); }
      else if (m === 'worry') { c.ellipse(0, r * .3, r * .09, r * .07, 0, 0, 7); c.fill(); }
      else if (m === 'beat') { c.moveTo(-r * .14, r * .34); c.quadraticCurveTo(0, r * .24, r * .14, r * .34); c.stroke(); }
      else if (tired > .55) { c.ellipse(0, r * .28, r * (.05 + tired * .07), r * (.05 + tired * .07), 0, 0, 7); c.fill(); }
      else { c.moveTo(-r * .2, r * .24); c.quadraticCurveTo(r * .06, r * .42, r * .24, r * .16); c.stroke(); }
    }
    function flag(r, lift) {
      const x = -r * 1.22, y = r * (.1 + lift);
      c.strokeStyle = '#B98D97'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + r * .2); c.lineTo(x, y - r * 1.1); c.stroke();
      c.fillStyle = '#fff'; c.strokeStyle = '#E3B2AC'; c.lineWidth = 1.5; c.beginPath(); const w = Math.sin(time * 5) * r * .08;
      c.moveTo(x, y - r * 1.1); c.quadraticCurveTo(x - r * .4, y - r * 1.2 + w, x - r * .8, y - r * 1.05); c.lineTo(x - r * .8, y - r * .55); c.quadraticCurveTo(x - r * .4, y - r * .7 + w, x, y - r * .6); c.closePath(); c.fill(); c.stroke();
    }
    /* полоска сил Кляксы */
    function bar(x, y, r) {
      const w = Math.max(54, Math.min(96, r * 1.3)), top = Math.max(y0 + 6, y);
      c.fillStyle = '#F6D9D3'; round(x - w / 2, top, w, 9); c.fill();
      if (ink.show > .02) { c.fillStyle = '#6B2A55'; round(x - w / 2, top, Math.max(9, w * ink.show), 9); c.fill(); }
      if (limit && open) { c.fillStyle = '#E9A23B'; round(x - w / 2, top + 12, Math.max(5, w * left / limit), 5); c.fill(); }
    }
    function round(x, y, w, h) { const r = h / 2; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function feather() {
      const t = Math.min(1, quill.t), [x, y] = quillAt(t), [x2, y2] = quillAt(Math.min(1, t + .03)), a = Math.atan2(y2 - y, x2 - x), k = quill.gold ? 1.35 : 1;
      c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
      c.fillStyle = quill.gold ? '#E9A23B' : '#A3203F'; c.beginPath(); c.moveTo(14, 0); c.quadraticCurveTo(-4, -15, -40, -7); c.lineTo(-31, -1); c.lineTo(-41, 5); c.quadraticCurveTo(-6, 11, 14, 0); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, 0); c.lineTo(12, 0); c.stroke();
      c.strokeStyle = '#431322'; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(22, 0); c.stroke(); c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
