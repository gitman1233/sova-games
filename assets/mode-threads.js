/* Режим «Нити»: слева примеры на катушках, справа названия; ученик протягивает нить, из нитей получается вышивка.
   Задание: { p: [{ q: 'пример', t: 'код термина', w: 'почему' }, ...], h }
   *слово* в примере выделяется. Названия терминов: TOPIC.terms */
(() => {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<u>$1</u>');
  const name = t => (window.TOPIC.terms || {})[t];
  const soft = s => esc(s).replace('интаксический', 'интакси&shy;ческий').replace('рофессионализм', 'рофессио&shy;нализм');
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const COLS = ['#A3203F', '#E9A23B', '#5F7F4C', '#6B2A55', '#D9774F'];
  const spool = c => `<svg class="sp" viewBox="0 0 30 34" aria-hidden="true"><rect x="3" y="1" width="24" height="6" rx="3" fill="#C4967A"/><rect x="3" y="27" width="24" height="6" rx="3" fill="#C4967A"/><rect x="6" y="7" width="18" height="20" rx="3" fill="${c}"/><path d="M6 12l18-2M6 17l18-2M6 22l18-2M6 26l18-1" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/></svg>`;

  window.MODE = {
    help: '',
    mapHint: 'Выбери моток и начни вышивку',
    dom: true,
    prompt: () => '',
    solution: d => d.p.map(x => `<span class="tp">${rich(x.q)} <em>${esc(name(x.t))}</em></span>`).join(''),
    check(d) {
      if (d.p.length < 3 || d.p.length > 4) return 'нужно 3–4 пары';
      if (new Set(d.p.map(x => x.t)).size !== d.p.length) return 'термины повторяются';
      const no = d.p.find(x => !name(x.t)); if (no) return 'нет названия для ' + no.t;
      for (const a of d.p) for (const b of d.p) if (a !== b && (a.no || '').split(' ').includes(b.t)) return `«${a.q}» подходит и под «${name(b.t)}»`;
      const bad = d.p.find(x => !x.w || x.w.length > 100 || x.q.length > 82 || (x.q.match(/\*/g) || []).length % 2); if (bad) return 'длина или звёздочки: ' + bad.q;
      return null;
    },
    icon(done) {
      const c = ['#A3203F', '#E9A23B', '#86A570'];
      return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="42" ry="5" fill="#F3DCD2"/><rect x="14" y="10" width="90" height="11" rx="5.500" fill="#A9785A"/><rect x="14" y="95" width="90" height="11" rx="5.500" fill="#A9785A"/><rect x="20" y="20" width="78" height="76" fill="#FDF3E3"/>${[0, 1, 2].map(i => { const x = 33 + i * 26, f = done[i] ? c[i] : '#F3D9D2'; return `<path d="M${x} 28l11 13-11 13-11-13zM${x} 62l11 13-11 13-11-13z" fill="${f}"/><path d="M${x} 35l5 6-5 6-5-6zM${x} 69l5 6-5 6-5-6z" fill="#FDF3E3"/><path d="M${x - 11} 58h22" stroke="${f}" stroke-width="3" stroke-dasharray="4 3"/>`; }).join('')}<path d="M20 20v76M98 20v76" stroke="#E2C2B4" stroke-width="2"/></svg>`;
    },
    css: `
.tp{display:block;padding:3px 0 5px}.tp+.tp{border-top:2px solid var(--blush)}
.tp u,.lw u{text-decoration:none;font-weight:900;background:linear-gradient(transparent 62%,#F9D9A6 62%)}
.right .tp{font-size:16px;line-height:1.3}
.lw{min-height:100%;display:flex;flex-direction:column;max-width:980px;margin:auto;padding:0 8px calc(10px + env(safe-area-inset-bottom));box-sizing:border-box;position:relative}
.lw-band{display:block;width:100%;flex:none;height:56px}
.lw-cap{min-height:46px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:16px;line-height:1.25;font-weight:700;color:var(--soft);padding:2px 6px;flex:none;text-wrap:balance}
.lw-cap.ok{color:#4A6639}.lw-cap.no{color:var(--wine)}
.lw-grid{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 146px;column-gap:36px;flex:1;max-height:var(--mh,none)}
.lw.roomy .lw-l .lw-c{font-size:18px}
.lw-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.lw-c{position:relative;flex:1 1 auto;min-height:52px;display:flex;align-items:center;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px #F0CFC8,0 2px 0 #F0D9D0;font-size:16px;line-height:1.22;font-weight:700;color:var(--ink);text-align:left;padding:7px 17px 7px 10px;transition:box-shadow .2s,background .25s,opacity .3s;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.lw.scroll .lw-c{touch-action:pan-y}
.lw-r .lw-c{justify-content:center;text-align:center;font-weight:800;padding:7px 4px 7px 10px;flex:1 1 0}
.lw-c .sp{position:absolute;right:-14px;top:50%;width:27px;height:31px;margin-top:-15px;transition:transform .2s}
.lw-c .hk{position:absolute;left:-9px;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#FDF8EF;box-shadow:inset 0 0 0 4px #C4967A;box-sizing:border-box}
.lw-c.on{box-shadow:inset 0 0 0 3px var(--wine),0 2px 0 #F0D9D0;background:#FFF6F2}
.lw-c.on .sp{transform:scale(1.18) rotate(-8deg)}
.lw-c.ok{background:#F1F5EA;box-shadow:inset 0 0 0 2.5px var(--tc)}
.lw-c.ok .hk{box-shadow:inset 0 0 0 4px var(--tc)}
.lw-c.shake{animation:lws .4s}
@keyframes lws{20%{transform:translateX(-5px)}50%{transform:translateX(5px)}80%{transform:translateX(-3px)}}
.lw svg.ln{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2;transition:opacity .5s,transform .6s var(--ease)}
.ln path{fill:none;stroke-width:4;stroke-linecap:round}
.lw.fin .ln{opacity:.35}
@media(min-width:760px){.lw{padding:0 24px 22px}.lw.roomy .lw-l .lw-c{font-size:21px}.lw.roomy .lw-r .lw-c{font-size:20px}.lw-grid{grid-template-columns:minmax(0,1fr) 270px;column-gap:150px}.lw-col{gap:12px}.lw-c{font-size:19px;padding:10px 26px 10px 18px;border-radius:20px;min-height:60px}.lw-r .lw-c{padding:10px 12px}.lw-cap{font-size:18px}.ln path{stroke-width:5}}`,

    create(canvas, api) {
      const c = canvas.getContext('2d');
      const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
      const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
      let W = 0, H = 0, raf = 0, prev = 0, time = 0, D = null, el = null, band = null, b = null, order = [], cols = [], tied = [], sel = null, drag = null, failed = false, hold = false;
      let threads = [], timers = [], cells = [], grown = 0, hop = 0, sad = 0, bits = [];
      const $ = s => el.querySelector(s), later = (ms, fn) => timers.push(setTimeout(fn, ms));

      function resize() {
        const d = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
        wall(); if (el) fit();
      }
      function begin() { cells = Array(5).fill('#F3B7B4'); grown = 5; hop = 0; sad = 0; bits = []; D = null; el = null; time = 0; clear(); resize(); prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
      function clear() { timers.forEach(clearTimeout); timers = []; threads = []; sel = null; drag = null; hold = false; }
      function stop() { cancelAnimationFrame(raf); clear(); D = null; el = null; band = null; api.layer.innerHTML = ''; }

      function ask(q) {
        clear(); D = q.data; failed = false; tied = [];
        const left = mix(D.p.map((_, i) => i)); order = mix(D.p.map((_, i) => i)); cols = mix(COLS.slice());
        api.layer.innerHTML = `<div class="lw"><canvas class="lw-band"></canvas><p class="lw-cap" aria-live="polite">${cells.length > 5 ? 'Протяни нить от примера к названию' : 'Протяни нить от примера к названию или нажми на них по очереди'}</p><div class="lw-grid"><div class="lw-col lw-l">${left.map(i => `<button type="button" class="lw-c" data-q="${i}" style="--tc:${cols[i]}"><span>${rich(D.p[i].q)}</span>${spool(cols[i])}</button>`).join('')}</div><div class="lw-col lw-r">${order.map(i => `<button type="button" class="lw-c" data-t="${i}"><i class="hk"></i><span>${soft(name(D.p[i].t))}</span></button>`).join('')}</div><svg class="ln" aria-hidden="true"></svg></div></div>`;
        api.layer.scrollTop = 0;
        el = api.layer.firstChild; band = $('.lw-band'); b = band.getContext('2d');
        el.querySelectorAll('.lw-c').forEach(k => {
          k.addEventListener('pointerdown', down); k.addEventListener('click', e => { if (!e.detail) tap(k); });
        });
        fit();
      }
      /* вышивка занимает то место, что осталось от карточек */
      function fit() {
        const grid = $('.lw-grid'); el.classList.remove('scroll'); band.style.height = '56px'; grid.style.minHeight = ''; grid.style.setProperty('--mh', '0px');
        const size = () => { const n = Math.max(...[...grid.children].slice(0, 2).map(x => x.scrollHeight)); return [n, api.layer.clientHeight - $('.lw-cap').offsetHeight - 56 - n - 34]; };
        el.classList.add('roomy'); let [need, room] = size();               // есть место: буквы крупнее
        if (room < 60) { el.classList.remove('roomy'); [need, room] = size(); }
        const big = Math.max(0, Math.min(W > 800 ? 130 : 150, room * .5));
        band.style.height = Math.round(56 + big) + 'px'; grid.style.setProperty('--mh', Math.round(need + Math.max(0, Math.min(room - big, need * .8))) + 'px'); grid.style.minHeight = need + 'px';
        el.classList.toggle('scroll', api.layer.scrollHeight > api.layer.clientHeight + 2);
        const d = Math.min(devicePixelRatio || 1, 2.5); band.width = band.clientWidth * d; band.height = band.clientHeight * d; b.setTransform(d, 0, 0, d, 0, 0);
      }
      const say = (text, k = '') => { const e = $('.lw-cap'); e.textContent = text; e.className = 'lw-cap ' + k; };
      const card = (side, i) => $(`[data-${side}="${i}"]`);
      /* точка, где нить выходит из катушки (q) или цепляется (t) */
      function pin(side, i) { const r = card(side, i).getBoundingClientRect(), g = $('.lw-grid').getBoundingClientRect(); return { x: (side === 'q' ? r.right + 1 : r.left) - g.left, y: r.top + r.height / 2 - g.top }; }

      /* ---------- управление ---------- */
      const free = k => k && !k.classList.contains('ok');
      const read = k => k.dataset.q !== undefined ? { side: 'q', i: +k.dataset.q } : { side: 't', i: +k.dataset.t };
      function down(e) {
        const k = e.currentTarget; if (!free(k) || hold || api.isBusy() || drag) return;
        drag = { ...read(k), k, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, far: false };
        try { k.setPointerCapture(e.pointerId); } catch (x) {}
        k.onpointermove = m => { if (!drag || m.pointerId !== drag.id) return; drag.x = m.clientX; drag.y = m.clientY; if (Math.hypot(m.clientX - drag.x0, m.clientY - drag.y0) > 12 && !drag.far) { drag.far = true; light(null); k.classList.add('on'); } };
        k.onpointerup = u => { const g = drag; drop(k); if (!g) return; if (!g.far) { tap(k); return; } k.classList.remove('on'); sel = null; const to = near(u.clientX, u.clientY, g.side === 'q' ? 't' : 'q'); if (to) link(g.side === 'q' ? g.i : read(to).i, g.side === 'q' ? read(to).i : g.i); };
        k.onpointercancel = () => { drop(k); k.classList.remove('on'); sel = null; };
      }
      function drop(k) { drag = null; k.onpointermove = k.onpointerup = k.onpointercancel = null; }
      function near(x, y, side) {
        let best = null, dist = 30;
        el.querySelectorAll(`[data-${side}]`).forEach(k => { if (!free(k)) return; const r = k.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (d < dist) { dist = d; best = k; } });
        return best;
      }
      function light(k) { el.querySelectorAll('.on').forEach(x => x.classList.remove('on')); if (k) k.classList.add('on'); }
      /* первое нажатие выбирает карточку, второе на другой стороне протягивает нить */
      function tap(k) {
        if (!free(k) || hold || api.isBusy()) return;
        const a = read(k);
        if (sel && sel.side !== a.side) { const s = sel; sel = null; light(null); link(s.side === 'q' ? s.i : a.i, s.side === 'q' ? a.i : s.i); return; }
        if (sel && sel.i === a.i) { sel = null; light(null); return; }
        sel = a; light(k);
      }
      function key(k) {
        if (!D || hold) return false;
        const i = '1234'.indexOf(k); if (i < 0 || i >= D.p.length) return false;
        tap(el.querySelectorAll(sel && sel.side === 'q' ? '[data-t]' : '[data-q]')[i]); return true;
      }
      /* q — номер примера, t — номер пары, чьё название выбрали */
      function link(q, t) {
        const ok = api.mark(q === t), x = D.p[q];
        threads.push({ q, t, col: cols[q], born: time, ok });
        if (ok) {
          tied.push(q); card('q', q).classList.add('ok'); card('t', t).classList.add('ok'); card('t', t).style.setProperty('--tc', cols[q]);
          for (let i = 0; i < 4; i++) cells.push(cols[q]); if (cells.length > 400) { cells.splice(0, 48); grown -= 48; }
          hop = 1; say(x.w, 'ok');
          if (tied.length < D.p.length) { api.free(); return; }
          hold = true; el.classList.add('fin'); party();
          if (failed) later(900, () => api.done()); else api.done(Math.max(1900, 900 + x.w.length * 20));
        } else {
          if (!failed) { failed = true; D.h = `«${x.q.replace(/\*/g, '').replace(/[.…]$/, '')}» — это ${name(x.t).toLowerCase()}. ${x.w}`; }
          hold = true; sad = 1; say(`Нить порвалась: это не ${name(D.p[t].t).toLowerCase()}. Попробуй ещё`, 'no');
          [card('q', q), card('t', t)].forEach(k => { k.classList.remove('shake'); void k.offsetWidth; k.classList.add('shake'); });
          later(520, () => { hold = false; api.free(); });
        }
      }
      function party() { if (!api.calm) for (let i = 0; i < 22; i++) bits.push({ x: .5 + (Math.random() - .5) * .9, y: .3, vx: (Math.random() - .5) * 120, vy: -40 - Math.random() * 60, t: 0, a: Math.random() * 6, col: COLS[i % 5] }); }
      /* игра за ученика: все пары подряд, ошибка на первой */
      function auto(ok) {
        const todo = D.p.map((_, i) => i).filter(i => !tied.includes(i)), me = D;
        const go = () => { if (D !== me) return; if (hold || api.isBusy()) { later(80, go); return; } const i = todo.shift(); link(i, i); if (todo.length) later(330, go); };
        if (!ok && todo.length > 1) { link(todo[0], todo[1]); later(600, go); } else go();
        return true;
      }

      /* ---------- кадр ---------- */
      function tick(now) {
        const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
        hop = Math.max(0, hop - dt * 1.6); sad = Math.max(0, sad - dt * .9); grown += Math.min(cells.length - grown, dt * 9);
        bits.forEach(k => { k.t += dt; k.vy += 190 * dt; k.a += dt * 5; }); bits = bits.filter(k => k.t < 1.3);
        if (el) { lines(); cloth(); }
        raf = requestAnimationFrame(tick);
      }
      const curve = (a, z, sag) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${(a.x + (z.x - a.x) * .35).toFixed(1)} ${(a.y + (z.y - a.y) * .12 + sag).toFixed(1)} ${(a.x + (z.x - a.x) * .65).toFixed(1)} ${(a.y + (z.y - a.y) * .88 + sag).toFixed(1)} ${z.x.toFixed(1)} ${z.y.toFixed(1)}`;
      function lines() {
        const out = [];
        threads = threads.filter(k => k.ok || time - k.born < .75);
        threads.forEach(k => {
          const a = pin('q', k.q), z = pin('t', k.t), t = time - k.born;
          if (k.ok) { const s = api.calm ? 0 : 30 * Math.exp(-t * 7) * Math.cos(t * 26); out.push(`<path d="${curve(a, z, s)}" stroke="${k.col}"/>`); return; }
          // порванная нить: два конца расходятся и падают
          const p = Math.min(1, t / .7), m = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }, w = 1 - p * .75, fall = p * p * 60;
          out.push(`<g opacity="${(1 - p).toFixed(2)}"><path d="${curve(a, { x: a.x + (m.x - a.x) * w - 3, y: a.y + (m.y - a.y) * w + fall }, 12 * p)}" stroke="${k.col}"/><path d="${curve(z, { x: z.x + (m.x - z.x) * w + 3, y: z.y + (m.y - z.y) * w + fall }, 12 * p)}" stroke="${k.col}"/></g>`);
        });
        if (drag && drag.far) { const g = $('.lw-grid').getBoundingClientRect(), a = pin(drag.side, drag.i), z = { x: drag.x - g.left, y: drag.y - g.top }; out.push(`<path d="${curve(a, z, Math.min(26, Math.hypot(z.x - a.x, z.y - a.y) * .12))}" stroke="${drag.side === 'q' ? cols[drag.i] : '#C4967A'}"/><circle cx="${z.x}" cy="${z.y}" r="7" fill="${drag.side === 'q' ? cols[drag.i] : '#C4967A'}"/>`); }
        $('.ln').innerHTML = out.join('');
      }
      /* стена мастерской: едва заметная основа ткани */
      function wall() {
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FBE9E1'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(196,150,122,.13)'; c.lineWidth = 2; c.beginPath(); for (let x = 9; x < W; x += 14) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke();
      }
      /* узор крестиком: ромбы в середине, зигзаг по краям */
      function stitch(col, row, rows) {
        const mid = (rows - 1) / 2, k = ((col % 12) + 12) % 12, d = Math.abs(k - 5.5) + Math.abs(row - mid), r = Math.min(5.5, mid - 1.2);
        if (row < 1 || row > rows - 2) return (col + row) % 2 ? 1 : 0;
        if (rows > 9 && (row === 2 || row === rows - 3)) return Math.abs((col % 4) - 1.5) < 1 ? 1 : 0;
        if (d <= r && d > r - 1.3) return 1;
        if (d <= r - 2.6) return 2;
        return d > r + 2.4 && d < r + 3.8 && rows > 9 ? 2 : 0;
      }
      function cloth() {
        const w = band.clientWidth, h = band.clientHeight; b.clearRect(0, 0, w, h);
        const ow = Math.min(h * .98, 128), right = w - ow - 8, x0 = 10, top = 6, ch = h - 16, size = Math.max(5, Math.min(9, ch / 13)), rows = Math.floor((ch - 8) / size), room = Math.floor((right - x0 - 14) / size);
        // рама станка
        b.fillStyle = '#C4967A'; rr(x0 - 8, top - 4, right - x0 + 16, 7, 3.5); rr(x0 - 8, top + ch - 1, right - x0 + 16, 7, 3.5);
        b.fillStyle = '#FDF3E3'; b.fillRect(x0, top + 3, right - x0, ch - 4);
        b.strokeStyle = 'rgba(169,120,90,.28)'; b.lineWidth = 1; b.beginPath(); for (let x = x0 + size / 2; x < right; x += size) { b.moveTo(x, top + 3); b.lineTo(x, top + ch - 1); } b.stroke();
        const shift = Math.max(0, grown - room + 3), y0 = top + 3 + (ch - 4 - rows * size) / 2;
        b.save(); b.beginPath(); b.rect(x0, top + 3, right - x0, ch - 4); b.clip();
        for (let i = Math.floor(shift); i < Math.ceil(grown); i++) {
          const x = x0 + 6 + (i - shift) * size, part = Math.min(1, grown - i);
          b.fillStyle = '#FBEBDD'; b.fillRect(x, y0, size + .5, rows * size * part);
          for (let r = 0; r < rows * part; r++) { const k = stitch(i, r, rows); if (!k) continue; b.fillStyle = k === 1 ? cells[i] : 'rgba(163,32,63,.28)'; b.fillRect(x + .6, y0 + r * size + .6, size - 1.2, size - 1.2); }
        }
        // иголка на краю вышивки
        const nx = x0 + 6 + (grown - shift) * size + 3, live = cells.length - grown > .05, ny = y0 + (live && !api.calm ? (Math.sin(time * 22) * .5 + .5) * rows * size : rows * size * .5);
        b.strokeStyle = '#8F5B69'; b.lineWidth = 2.5; b.lineCap = 'round'; b.beginPath(); b.moveTo(nx, ny); b.lineTo(nx + 15, ny - 13); b.stroke(); if (cells.length) { b.strokeStyle = cells.at(-1); b.lineWidth = 2; b.beginPath(); b.moveTo(nx + 14, ny - 12); b.quadraticCurveTo(nx + 30, ny + 4, nx + 46, ny - 10); b.stroke(); }
        b.restore();
        // совёнок рядом со станком
        const p = hop > .05 ? P.joy : sad > .05 ? P.think : tied.length === (D ? D.p.length : 9) ? P.joy : P.wave;
        if (p.width) { const oh = Math.min(h - 4, 124), pw = oh * p.width / p.height, y = h - 2 - (api.calm ? 0 : Math.abs(Math.sin(hop * Math.PI)) * Math.min(8, h * .07)), s = api.calm ? 0 : Math.sin(time * 2.4) * .012; b.save(); b.translate(w - ow / 2 - 2, y); b.rotate(sad > 0 && !api.calm ? Math.sin(time * 20) * sad * .06 : 0); b.scale(1 - s, 1 + s); b.drawImage(p, -pw / 2, -oh, pw, oh); b.restore(); }
        bits.forEach(k => { b.save(); b.translate(k.x * w + k.vx * k.t, k.y * h + k.vy * k.t); b.rotate(k.a); b.globalAlpha = Math.max(0, 1 - k.t / 1.3); b.fillStyle = k.col; b.beginPath(); b.ellipse(0, 0, 7, 3.5, 0, 0, 7); b.fill(); b.restore(); });
      }
      function rr(x, y, w, h, r) { b.beginPath(); b.roundRect ? b.roundRect(x, y, w, h, r) : b.rect(x, y, w, h); b.fill(); }
      return { begin, ask, stop, key, resize, auto };
    }
  };
})();
