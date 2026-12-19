/* Режим «Ходилка с кубиком»: прочитай текст, оцени высказывание, брось кубик и веди совёнка к финишу */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const STEPS = 2;                                                  // высказываний в каждом задании
/* предложение текста, в котором стоит нужный кусочек */
const quote = (t, e) => { const a = t.indexOf(e), from = Math.max(t.lastIndexOf('. ', a), t.lastIndexOf('! ', a), t.lastIndexOf('? ', a)); let to = t.indexOf('.', a + e.length - 1); if (to < 0) to = t.length - 1; const s = from < 0 ? 0 : from + 2; return esc(t.slice(s, a)) + '<em>' + esc(e) + '</em>' + esc(t.slice(a + e.length, Math.max(to + 1, a + e.length))); };

window.MODE = {
  help: '',
  mapHint: 'Выбери дорожку и доведи совёнка до финиша',
  dom: true,
  icon(done) {
    const at = [[30, 84], [60, 60], [88, 34]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="38" ry="5" fill="#F3DCD2"/><rect x="9" y="10" width="100" height="94" rx="22" fill="#C9DAB4"/><path d="M22 92c18 4 26-6 34-20s14-18 26-22 12-14 16-28" fill="none" stroke="#FDF3DF" stroke-width="20" stroke-linecap="round"/>
      ${at.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9.500" fill="${done[i] ? '#A3203F' : '#fff'}" stroke="${done[i] ? '#7C1631' : '#E5C9A8'}" stroke-width="3"/>`).join('')}
      <g transform="rotate(-12 34 36)"><rect x="20" y="22" width="28" height="28" rx="7" fill="#fff" stroke="#F3B7B4" stroke-width="3"/><circle cx="28" cy="30" r="2.800" fill="#A3203F"/><circle cx="34" cy="36" r="2.800" fill="#A3203F"/><circle cx="40" cy="42" r="2.800" fill="#A3203F"/></g></svg>`;
  },
  css: `
    #play .icon{background:rgba(255,255,255,.8)}
    .bd{height:100%;display:flex;flex-direction:column;gap:8px;max-width:640px;margin:0 auto;padding:0 10px calc(10px + env(safe-area-inset-bottom))}
    .bd-map{flex:1 1 0;min-height:112px}
    .bd-text,.bd-ask{background:#fff;border-radius:20px;box-shadow:0 4px 18px rgba(67,19,34,.13)}
    .bd-text{flex:0 1 auto;min-height:50px;display:flex;flex-direction:column;overflow:hidden}
    .bd-tt{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:50px;padding:8px 16px;text-align:left;font-weight:900;font-size:18px;line-height:1.15;color:var(--wine);flex:none}
    .bd-tt small{flex:none;font-size:16px;font-weight:800;color:var(--soft);text-decoration:underline;text-underline-offset:3px}
    .bd-tx{overflow:hidden auto;-webkit-overflow-scrolling:touch;padding:0 16px 14px;font-size:16px;line-height:1.4;font-weight:600}
    .bd-tx mark{background:#FBE0B4;color:var(--deep);border-radius:.25em;box-shadow:0 0 0 .1em #FBE0B4}
    .bd.shut .bd-tx{display:none}
    .bd.peek .bd-map{flex:0 0 0;min-height:0}
    .bd.read .bd-map{min-height:54px}
    .bd.read .bd-tt small{display:none}
    .bd-ask{flex:none;padding:12px 14px 14px}
    .bd.read .bd-ask{background:none;box-shadow:none;padding:0;text-align:center}
    .bd.read .btn{width:100%}
    .bd-n{font-size:16px;line-height:1.2;color:var(--soft);font-weight:700}
    .bd-s{font-size:18px;line-height:1.28;font-weight:800;margin:4px 0 11px;text-wrap:pretty}
    .bd-h{font-size:16px;line-height:1.35;color:var(--soft);margin-top:10px}
    .bd-h b{color:var(--leaf-dark);font-weight:900}.bd-h.bad b{color:var(--wine)}
    .bd-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .bd-o{min-height:50px;border-radius:16px;padding:6px 10px;font-weight:800;font-size:17px;background:var(--blush);color:var(--deep);box-shadow:inset 0 0 0 2px var(--pink);transition:transform .15s,opacity .25s}
    .bd-o:nth-child(3){grid-column:1/-1}
    .bd-o:active{transform:scale(.97)}
    .bd-o.yes{background:#EAF2E0;color:#3F5A30;box-shadow:inset 0 0 0 3px var(--leaf-dark)}
    .bd-o.no{background:#FBE6DF;box-shadow:inset 0 0 0 3px var(--wine)}
    .bd-o.off{opacity:.45}
    .bd-e{display:block;font-weight:600;margin-top:6px}
    @media(min-height:740px){.bd-tx{font-size:17px}.bd-s{font-size:19px}}
    @media(min-width:900px){
      .bd{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:18px 24px;max-width:1140px;padding:10px 20px 26px}
      .bd-text{grid-area:1/1/3/2;align-self:center;max-height:100%}
      .bd-map{grid-area:1/2}.bd-ask{grid-area:2/2;padding:18px 20px 20px}
      .bd-tt{font-size:23px;padding:16px 24px 8px;cursor:default;pointer-events:none}.bd-tt small{display:none}
      .bd-tx{font-size:18.500px;line-height:1.52;padding:0 24px 22px}.bd-s{font-size:21px;margin-bottom:14px}
    }
  `,
  prompt: () => '',
  solution(d) {
    const one = ([s, a, , e]) => `«${esc(s.replace(/\.$/, ''))}». Ответ: <em>${esc(a.toLowerCase())}</em>${e ? `<span class="bd-e">В тексте: ${quote(d.t, e)}</span>` : ''}`;
    return d.f === undefined ? d.s.map(one).join('<br>') : one(d.s[d.f]);
  },
  check(d) {
    if (!d.s || d.s.length !== STEPS) return 'высказываний должно быть ' + STEPS;
    if (d.t.length < 300 || d.t.length > 720) return 'длина текста ' + d.t.length;
    for (const [s, a, h, e] of d.s) { if (!s || !h) return 'пустое высказывание или подсказка'; if (!d.o.includes(a)) return 'нет такого ответа: ' + a; if (e && !d.t.includes(e)) return 'нет в тексте: ' + e; if (!e && !/не сказано/.test(a)) return 'не указано место в тексте: ' + s; }
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), box = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { wait: pic('books'), joy: pic('joy'), sad: pic('wave'), read: pic('read') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, step = 0, order = [], open = false, robot = null;
    let total = 6, len = 20, special = {}, pos = 0, home = 0, leaves = 0, camX = 0, camY = 0, view = null;
    let todo = [], bits = [], says = [], wind = 0, cup = 0, glide = null;
    const owl = { p: 0, up: 0, pose: 'wait', squash: 0 };
    const dice = { t: 9, v: 6, face: 6, flip: 0, a: 0 };
    const later = (s, fn) => todo.push([time + s, fn]);
    const el = s => box.querySelector(s), wide = () => innerWidth >= 900;

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      view = null; if (el('.bd') && q) fit();
    }
    /* окно, в котором видно поле */
    function look(k) {
      const m = el('.bd-map'), o = canvas.getBoundingClientRect(), r = m ? m.getBoundingClientRect() : { left: 0, top: 60, width: W, height: 160 };
      const n = { x: r.left - o.left + r.width / 2, y: r.top - o.top, h: Math.max(r.height, 1), w: r.width };
      if (!view) view = n; else for (const i in n) view[i] += (n[i] - view[i]) * k;
    }

    /* ---------- поле ---------- */
    const cell = i => [i * 62, Math.sin(i * .62) * 24 + Math.sin(i * .27 + 1) * 17];
    const at = p => { const a = Math.floor(p), f = p - a, u = cell(a), v = cell(a + 1); return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]; };
    const land = i => special[i] && special[i].to ? special[i].to : i;
    function build() {
      const n = total * STEPS; len = Math.max(n + 3, Math.round(n * 3.5)); special = {};
      for (let i = 4; i < len - 5; i += 9 + (rnd(i + total) * 3 | 0)) special[i] = { to: i + 3 };
      for (let i = 2; i < len - 1; i += 3 + (rnd(i * 3) * 3 | 0)) if (!special[i] && !Object.values(special).some(s => s.to === i)) special[i] = { leaf: 1 };
    }
    /* дойдёт ли фишка ровно до финиша за k бросков: кубик выбирается только из таких значений */
    const can = (p, k, memo = {}) => { const id = p + ':' + k; if (id in memo) return memo[id]; let r = false; for (let v = 1; v <= 6 && !r; v++) r = good(p, v, k, memo); return memo[id] = r; };
    function good(p, v, k, memo) { if (p + v > len) return false; if (k <= 1) return p + v === len; const z = land(p + v); return z < len && can(z, k - 1, memo); }
    function throwOf(k) { const fit = [1, 2, 3, 4, 5, 6].filter(v => good(pos, v, k, {})); return fit.length ? fit[Math.random() * fit.length | 0] : Math.max(1, Math.min(6, len - pos)); }

    function begin() {
      todo = []; bits = []; says = []; time = 0; prev = 0; open = false; pos = home = leaves = 0; wind = cup = 0; robot = null; glide = null;
      total = window.GAME ? GAME.state().total || 6 : 6; build();
      Object.assign(owl, { p: 0, up: 0, pose: 'wait', squash: 0 }); dice.t = 9; dice.v = dice.face = 6;
      box.innerHTML = ''; view = null; resize(); camX = cell(0)[0]; camY = 0;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); todo = []; glide = null; open = false; box.innerHTML = ''; }

    /* ---------- карточки ---------- */
    function ask(n) {
      q = n; step = 0; robot = null; home = pos = Math.round(owl.p); owl.pose = wide() ? 'wait' : 'read';
      const d = q.data;
      order = d.s.map((_, i) => i); if (Math.random() < .5) order.reverse();
      box.innerHTML = `<div class="bd${wide() ? '' : ' read'}"><div class="bd-map"></div><div class="bd-text"><button type="button" class="bd-tt" aria-expanded="true"><span>${esc(d.n)}</span><small></small></button><div class="bd-tx"></div></div><div class="bd-ask"></div></div>`;
      box.scrollTop = 0; paint(); el('.bd-tt').onclick = toggle;
      if (wide()) card(); else { el('.bd-ask').innerHTML = '<button type="button" class="btn">Текст прочитан</button>'; el('.bd-ask .btn').onclick = card; }
      open = wide();
    }
    function paint(e) { const t = esc(q.data.t); el('.bd-tx').innerHTML = e ? t.replace(esc(e), m => `<mark>${m}</mark>`) : t; }
    const now = () => q.data.s[order[step]];
    function card() {
      const [s] = now(), d = q.data;
      el('.bd').classList.remove('read'); owl.pose = 'wait'; paint();
      el('.bd-ask').innerHTML = `<p class="bd-n">Соответствует ли это тексту? ${step + 1} из ${d.s.length}</p><p class="bd-s">${esc(s)}</p><div class="bd-opts">${d.o.map(o => `<button type="button" class="bd-o">${esc(o)}</button>`).join('')}</div>`;
      [...box.querySelectorAll('.bd-o')].forEach((b, i) => { b.onclick = () => choose(i); });
      open = true; fit();
      if (robot !== null) later(.35, () => choose(right(robot)));
    }
    /* если текст, вопрос и поле помещаются вместе, текст остаётся открытым */
    function fit() {
      const b = el('.bd'); if (!b || wide()) { if (b) b.classList.remove('shut', 'peek', 'read'); if (b && wide() && !el('.bd-o')) card(); return; }
      if (b.classList.contains('read')) return;
      b.classList.remove('shut', 'peek');
      const need = 112 + el('.bd-tt').offsetHeight + el('.bd-tx').scrollHeight + el('.bd-ask').offsetHeight + 40;
      b.classList.toggle('shut', need > box.clientHeight); tell();
    }
    function tell() { const b = el('.bd'), s = b.classList.contains('shut'); el('.bd-tt small').textContent = s ? 'Открыть текст' : 'Свернуть'; el('.bd-tt').setAttribute('aria-expanded', !s); }
    function toggle() {
      const b = el('.bd'); if (b.classList.contains('read')) return;
      if (b.classList.contains('shut')) { b.classList.remove('shut'); const need = 112 + el('.bd-tt').offsetHeight + el('.bd-tx').scrollHeight + el('.bd-ask').offsetHeight + 40; b.classList.toggle('peek', need > box.clientHeight); }
      else { b.classList.add('shut'); b.classList.remove('peek'); }
      tell();
    }

    /* ---------- ход ---------- */
    const right = ok => { const a = q.data.o.indexOf(now()[1]); return ok ? a : (a + 1) % q.data.o.length; };
    function choose(i) {
      const btns = [...box.querySelectorAll('.bd-o')]; if (!open || !btns[i]) return false;
      open = false;
      const d = q.data, [, a, h, e] = now(), ok = d.o[i] === a, b = el('.bd');
      btns.forEach((x, k) => x.classList.add(d.o[k] === a ? 'yes' : k === i ? 'no' : 'off'));
      api.mark(ok); if (e) paint(e);
      if (b.classList.contains('peek')) { b.classList.remove('peek'); b.classList.add('shut'); tell(); }   // поле должно быть видно
      const p = document.createElement('p'); p.className = 'bd-h' + (ok ? '' : ' bad'); p.innerHTML = `<b>${ok ? 'Точно!' : 'Не совсем.'}</b> ${esc(h)}`; el('.bd-ask').append(p);
      const m = box.querySelector('mark'); if (m && !b.classList.contains('shut')) { const t = el('.bd-tx'); t.scrollTop = Math.max(0, m.offsetTop - t.offsetTop - 60); }
      const last = step === d.s.length - 1;
      if (ok) {
        const k = (total - q.index) * STEPS - step, v = throwOf(k), from = time;
        owl.pose = 'joy'; toss(v);
        later(api.calm ? .3 : 1, () => walk(v, () => {
          const read = Math.max(.15, 1.6 + h.length * .022 - (time - from));   // время дочитать пояснение
          if (last) { const end = pos >= len; if (end) { cup = 1; party(); } later(.1, () => api.done(end ? 2300 : 900)); }
          else later(read, () => { step++; api.free(); card(); });
        }));
      } else {
        d.f = order[step]; d.h = h; owl.pose = 'sad'; owl.squash = 1;
        if (pos !== home) later(.45, back);
        later(pos !== home ? 1.9 : 1.2, () => api.done());
      }
      return true;
    }
    function toss(v) { dice.t = 0; dice.v = v; dice.flip = 0; }
    function walk(v, then) {
      const hop = (n) => {
        if (!n) return arrive(then);
        const a = pos; pos++; move(a, pos, api.calm ? .12 : .25, 26, () => { owl.squash = .7; hop(n - 1); });
      };
      hop(v);
    }
    function move(a, b, dur, up, end) { glide = { a, b, dur, up, t: 0, end }; }
    function arrive(then) {
      const s = special[pos];
      if (s && s.to && pos < len) { say('Тропинка!'); const a = pos; pos = s.to; later(.2, () => move(a, pos, api.calm ? .2 : .7, 46, () => { owl.squash = 1; then(); })); return; }
      if (s && s.leaf && !s.got) { s.got = 1; leaves++; say('Золотой лист!'); burst(at(pos), 16, ['#E9A23B', '#F0A070', '#FBE0B4']); }
      then();
    }
    /* ошибка: ветерок относит фишку туда, где начался этот текст */
    function back() { wind = 1; say('Ветер сдул назад'); const a = pos; pos = home; move(a, home, api.calm ? .3 : 1, 18, () => { owl.squash = 1; }); }
    function say(text) { says = [{ text, t: 0 }]; }
    function burst([x, y], n, cols) { if (api.calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 120; bits.push({ x, y: y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, t: 0, a: a, col: cols[i % cols.length] }); } }
    function party() { burst(at(len), 46, ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4']); later(.4, () => burst(at(len), 30, ['#E9A23B', '#A3203F', '#86A570'])); }

    function key(k) {
      if (el('.bd.read')) { if (k === 'enter' || k === ' ' || k === '1') { card(); return true; } return false; }
      const i = k ? '123'.indexOf(k) : -1; return i >= 0 && choose(i);
    }
    /* за ученика: все высказывания подряд, при ok=false ошибка на первом */
    function auto(ok) { robot = ok; if (el('.bd.read')) card(); else choose(right(ok)); return true; }

    function tick(t0) {
      const dt = prev ? Math.min(.05, (t0 - prev) / 1000) : 0; prev = t0; time += dt;
      for (const t of todo.filter(t => t[0] <= time)) { todo.splice(todo.indexOf(t), 1); t[1](); }
      look(Math.min(1, dt * 8));
      if (glide) { const g = glide; g.t += dt / g.dur; const k = Math.min(1, g.t), e = g.dur > .4 ? k * k * (3 - 2 * k) : k; owl.p = g.a + (g.b - g.a) * e; owl.up = Math.sin(k * Math.PI) * g.up; if (k >= 1) { glide = null; owl.up = 0; g.end(); } }
      owl.squash = Math.max(0, owl.squash - dt * 4); wind = Math.max(0, wind - dt * .8); dice.t += dt;
      const z = at(Math.min(len, owl.p)); camX += (z[0] + (wide() ? 40 : 24) - camX) * Math.min(1, dt * 3.5); camY += (z[1] * .55 - camY) * Math.min(1, dt * 3);
      says.forEach(s => { s.t += dt; }); says = says.filter(s => s.t < 1.6);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 220 * dt; b.a += dt * 5; }); bits = bits.filter(b => b.t < 1.3);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const zoom = () => Math.max(.82, Math.min(1.45, view.h / 165));
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E9F0DA'); g.addColorStop(1, '#D3E2BF');
      c.fillStyle = g; c.fillRect(0, 0, W, H); if (!view) return;
      const k = zoom(), cx = view.x, cy = view.y + view.h * .62 - Math.max(0, 46 - view.h) * 3;   // поле свёрнуто: уходит вверх
      c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-camX, -camY);
      const a = camX - cx / k - 120, b = camX + (W - cx) / k + 120, i0 = Math.floor(a / 62), i1 = Math.ceil(b / 62);
      for (let i = i0; i <= i1; i++) meadow(i);
      road(Math.max(-1, i0), Math.min(len + 1, i1));
      for (let i = Math.max(0, i0); i <= Math.min(len, i1); i++) tile(i);
      for (let i = Math.max(0, i0 - 3); i <= Math.min(len, i1); i++) if (special[i] && special[i].to) bridge(i, special[i].to);
      for (let i = i0; i <= i1; i++) plant(i, 0);
      finish(); token();
      for (let i = i0; i <= i1; i++) plant(i, 1);
      bits.forEach(o => { c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.globalAlpha = 1 - o.t / 1.3; c.fillStyle = o.col; c.beginPath(); c.ellipse(0, 0, 6, 3.4, 0, 0, 7); c.fill(); c.restore(); });
      c.restore();
      gusts(); flies(); cube(); score(); words();
    }
    function meadow(i) {
      const x = i * 62 + rnd(i) * 40, y = (rnd(i + 50) - .5) * 520;
      c.fillStyle = rnd(i + 9) > .5 ? 'rgba(134,165,112,.16)' : 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x, y, 54 + rnd(i + 3) * 50, 18 + rnd(i + 4) * 14, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(95,127,76,.4)'; c.lineWidth = 2; c.lineCap = 'round';
      for (let j = 0; j < 4; j++) { const u = i * 62 + rnd(i * 7 + j) * 62, v = (rnd(i * 5 + j + 30) - .5) * 560; if (Math.abs(v - cell(i)[1]) < 40) continue; c.beginPath(); c.moveTo(u, v); c.lineTo(u - 3, v - 7); c.moveTo(u + 3, v); c.lineTo(u + 5, v - 8); c.stroke(); }
    }
    function road(a, b) {
      if (b < a) return; c.lineCap = c.lineJoin = 'round';
      for (const [w, col] of [[50, '#E2CBA4'], [43, '#FAEBD0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = a; i <= b; i++) { const [x, y] = cell(i); c[i === a ? 'moveTo' : 'lineTo'](x, y + (w === 50 ? 3 : 0)); } c.stroke(); }
    }
    function tile(i) {
      const [x, y] = cell(i), s = special[i], been = i <= owl.p + .01;
      c.fillStyle = 'rgba(124,22,49,.12)'; c.beginPath(); c.ellipse(x, y + 3, 24, 16, 0, 0, 7); c.fill();
      c.fillStyle = been ? '#F3B7B4' : s && s.to ? '#F6D9A6' : '#fff'; c.beginPath(); c.ellipse(x, y, 23, 15, 0, 0, 7); c.fill();
      c.strokeStyle = been ? '#A3203F' : '#E0B7A6'; c.lineWidth = 2; c.stroke();
      if (s && s.leaf && !s.got) leaf(x, y - 4 + (api.calm ? 0 : Math.sin(time * 2 + i) * 2), 9, -.6, '#E9A23B');
      else if (!(s && s.to)) { c.fillStyle = been ? '#7C1631' : '#B98D97'; c.font = '900 13px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i ? i : 'старт', x, y + (i ? 1 : 25)); }
    }
    /* тропинка: мостик через несколько клеток */
    function bridge(a, b) {
      const [x1, y1] = cell(a), [x2, y2] = cell(b), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 62;
      const p = t => [(1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * mx + t * t * x2, (1 - t) * (1 - t) * (y1 - 6) + 2 * t * (1 - t) * my + t * t * (y2 - 6)];
      c.lineCap = 'round'; c.strokeStyle = '#8A5B3F'; c.lineWidth = 4;
      for (const d of [-6, 6]) { c.beginPath(); for (let i = 0; i <= 14; i++) { const [x, y] = p(i / 14); c[i ? 'lineTo' : 'moveTo'](x, y + d); } c.stroke(); }
      c.strokeStyle = '#C4967A'; c.lineWidth = 5; for (let i = 1; i < 14; i++) { const [x, y] = p(i / 14); c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x, y + 7); c.stroke(); }
    }
    function leaf(x, y, r, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 1.1, r, 0); c.quadraticCurveTo(0, r * 1.1, -r, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-r * .8, 0); c.lineTo(r * .7, 0); c.stroke(); c.restore(); }
    /* деревья, кусты, грибы и цветы вдоль дороги: сначала дальние, потом ближние */
    function plant(i, front) {
      for (let j = 0; j < 3; j++) {
        const n = i * 3 + j, side = rnd(n + 1) > .5 ? 1 : 0; if (side !== front) continue;
        const road = cell(i)[1], x = i * 62 + rnd(n + 2) * 50, far = 46 + j * 62 + rnd(n + 3) * 44, y = front ? road + far + 14 : road - far, kind = rnd(n + 4);
        if (!front && Object.keys(special).some(s => special[s].to && x > cell(+s)[0] - 30 && x < cell(special[s].to)[0] + 30) && j === 0) continue;
        if (Math.abs(x - cell(len)[0]) < 70 && j < 2) continue;
        if (kind < .3) tree(x, y, .8 + rnd(n + 5) * .35, rnd(n + 6)); else if (kind < .45) fir(x, y, .8 + rnd(n + 5) * .3); else if (kind < .65) bush(x, y, n); else if (kind < .8) shroom(x, y); else flowers(x, y, n);
      }
    }
    function tree(x, y, s, h) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(67,19,34,.1)'; c.beginPath(); c.ellipse(0, 2, 22, 6, 0, 0, 7); c.fill(); c.fillStyle = '#8A5B3F'; c.fillRect(-4, -20, 8, 22); const sw = api.calm ? 0 : Math.sin(time + x) * 1.2; c.fillStyle = h > .7 ? '#E9A86B' : h > .4 ? '#86A570' : '#9DBB86'; c.beginPath(); c.arc(sw, -42, 20, 0, 7); c.arc(-14 + sw, -30, 14, 0, 7); c.arc(14 + sw, -30, 14, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(-6 + sw, -48, 7, 0, 7); c.fill(); c.restore(); }
    function fir(x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(67,19,34,.1)'; c.beginPath(); c.ellipse(0, 2, 18, 5, 0, 0, 7); c.fill(); c.fillStyle = '#8A5B3F'; c.fillRect(-3, -10, 6, 12); c.fillStyle = '#5F7F4C'; for (const [w, b, t] of [[20, -8, -34], [16, -22, -48], [11, -38, -60]]) { c.beginPath(); c.moveTo(-w, b); c.lineTo(0, t); c.lineTo(w, b); c.fill(); } c.restore(); }
    function bush(x, y, n) { c.fillStyle = '#86A570'; c.beginPath(); c.arc(x - 11, y - 6, 10, 0, 7); c.arc(x, y - 11, 13, 0, 7); c.arc(x + 12, y - 6, 10, 0, 7); c.fill(); c.fillStyle = '#A3203F'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - 12 + i * 8, y - 8 - rnd(n + i) * 8, 2.2, 0, 7); c.fill(); } }
    function shroom(x, y) { c.fillStyle = '#FDF8EF'; c.beginPath(); c.ellipse(x, y - 5, 4, 7, 0, 0, 7); c.fill(); c.fillStyle = '#A3203F'; c.beginPath(); c.arc(x, y - 10, 11, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4, y - 14, 1.8, 0, 7); c.arc(x + 4, y - 15, 1.8, 0, 7); c.fill(); }
    function flowers(x, y, n) { for (let i = 0; i < 3; i++) { const u = x + i * 11 - 11, v = y - rnd(n + i + 8) * 10; c.strokeStyle = '#5F7F4C'; c.lineWidth = 2; c.beginPath(); c.moveTo(u, v); c.lineTo(u, v - 10); c.stroke(); c.fillStyle = ['#F3B7B4', '#E9A23B', '#fff'][(n + i) % 3]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(u + Math.cos(k * 1.257) * 3.4, v - 12 + Math.sin(k * 1.257) * 3.4, 2.6, 0, 7); c.fill(); } c.fillStyle = '#A3203F'; c.beginPath(); c.arc(u, v - 12, 1.8, 0, 7); c.fill(); } }
    /* финиш: арка с флажками и домик в дереве */
    function finish() {
      const [x, y] = cell(len); c.save(); c.translate(x + 66, y + 2);
      c.fillStyle = '#8A5B3F'; c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(-16, -40, -20, -78); c.lineTo(20, -78); c.quadraticCurveTo(16, -40, 28, 4); c.fill();
      c.fillStyle = '#86A570'; c.beginPath(); c.arc(0, -96, 34, 0, 7); c.arc(-30, -80, 24, 0, 7); c.arc(30, -80, 24, 0, 7); c.fill();
      c.fillStyle = '#FBE0B4'; c.beginPath(); c.ellipse(0, -42, 12, 15, 0, 0, 7); c.fill(); c.strokeStyle = '#6B4330'; c.lineWidth = 3; c.stroke(); c.restore();
      c.strokeStyle = '#A3203F'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 27, y + 6); c.lineTo(x - 27, y - 58); c.moveTo(x + 27, y + 6); c.lineTo(x + 27, y - 58); c.stroke();
      const t = api.calm ? 0 : Math.sin(time * 3) * 2; c.beginPath(); c.moveTo(x - 27, y - 58); c.quadraticCurveTo(x, y - 46 + t, x + 27, y - 58); c.stroke();
      for (let i = 0; i < 5; i++) { const u = x - 20 + i * 10, v = y - 54 + (i % 4 ? 2 : 0) + t * .5; c.fillStyle = ['#E9A23B', '#A3203F', '#86A570'][i % 3]; c.beginPath(); c.moveTo(u - 5, v); c.lineTo(u + 5, v); c.lineTo(u, v + 10); c.fill(); }
    }
    function token() {
      const p = P[owl.pose]; if (!p.width) return;
      const [x, y] = at(Math.min(len, owl.p)), h = 66, w = h * p.width / p.height, s = Math.sin(owl.squash * Math.PI) * .12, b = api.calm ? 0 : Math.sin(time * 2.4) * .014;
      const dance = cup && !api.calm ? Math.abs(Math.sin(time * 6)) * 12 : 0;
      c.fillStyle = 'rgba(67,19,34,.18)'; c.beginPath(); c.ellipse(x, y + 2, 17 - owl.up * .1, 6, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y + 4 - owl.up - dance); c.scale(1 + s - b, 1 - s + b); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    function gusts() {
      if (wind <= 0 || api.calm) return; c.strokeStyle = `rgba(255,255,255,${Math.min(1, wind * 1.6)})`; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x = view.x + view.w / 2 - ((time * 620 + i * 130) % (view.w + 120)), y = view.y + view.h * (.22 + i * .15); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 9, x + 64, y); c.stroke(); }
    }
    /* на среднем и сложном уровне над лугом летают бабочки */
    function flies() {
      if (!q || !q.level || api.calm) return;
      for (let i = 0; i < 2 + q.level; i++) { const x = view.x + Math.sin(time * .4 + i * 2.2) * view.w * .42, y = view.y + view.h * (.3 + .2 * Math.sin(time * .9 + i * 1.7)), f = Math.abs(Math.sin(time * 9 + i)); c.fillStyle = ['#F0A070', '#F3B7B4', '#E9A23B', '#fff'][i % 4]; c.beginPath(); c.ellipse(x - 4 * f, y, 5 * f + 1, 6, -.4, 0, 7); c.ellipse(x + 4 * f, y, 5 * f + 1, 6, .4, 0, 7); c.fill(); c.fillStyle = '#431322'; c.fillRect(x - .8, y - 5, 1.600, 10); }
    }
    function cube() {
      const size = Math.max(38, Math.min(62, view.h * .3)), x1 = view.x + view.w / 2 - size * .85, y1 = view.y + size * .85 + 4, t = Math.min(1, dice.t / .85);
      const roll = t < 1 && !api.calm; let x = x1, y = y1, a = -.1;
      if (roll) { const e = 1 - Math.pow(1 - t, 2); x = x1 + (1 - e) * 150 - Math.sin(e * Math.PI) * 60; y = y1 + view.h * .4 * (1 - Math.abs(Math.cos(e * Math.PI * 2.5)) * (1 - e * .8)) * (1 - e); a = -.1 + (1 - e) * 9; if (dice.t > dice.flip) { dice.flip = dice.t + .07; dice.face = 1 + (Math.random() * 6 | 0); } }
      else dice.face = dice.v;
      const pop = !roll && dice.t < 1.25 ? 1 + Math.sin((dice.t - .85) / .4 * Math.PI) * .22 : 1, s = size * Math.max(.2, pop), r = s * .24;
      c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = dice.t > 60 || dice.t === 9 ? .9 : 1;
      c.fillStyle = 'rgba(67,19,34,.14)'; box4(-s / 2 + 2, -s / 2 + 4, s, r); c.fill();
      c.fillStyle = '#fff'; box4(-s / 2, -s / 2, s, r); c.fill(); c.strokeStyle = '#F3B7B4'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#A3203F'; const o = s * .25, dots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[dice.face];
      dots.forEach(([u, v]) => { c.beginPath(); c.arc(u * o, v * o, s * .085, 0, 7); c.fill(); }); c.restore();
    }
    function box4(x, y, s, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r); c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r); c.closePath(); }
    /* сколько листьев собрано */
    function score() {
      if (view.h < 60) return; const x = view.x - view.w / 2 + 22, y = view.y + 22;
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x + 2, y, 17, Math.PI / 2, Math.PI * 1.5); c.arc(x + (leaves > 9 ? 32 : 22), y, 17, -Math.PI / 2, Math.PI / 2); c.fill();
      leaf(x, y, 11, -.6, '#E9A23B'); c.fillStyle = '#431322'; c.font = '900 18px Nunito, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(leaves, x + 16, y + 1);
    }
    function words() {
      says.forEach(s => {
        const k = zoom(), z = at(Math.min(len, owl.p)), y = view.y + view.h * .62 + (z[1] - camY - 78) * k - s.t * 12, x0 = view.x + (z[0] - camX) * k;
        c.globalAlpha = Math.min(1, (1.6 - s.t) * 2.5, s.t * 6); c.font = '900 17px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const w = c.measureText(s.text).width + 24, yy = Math.max(view.y + 16, y), x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x0)); c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(x - w / 2 + 14, yy - 14); c.arcTo(x + w / 2, yy - 14, x + w / 2, yy + 14, 14); c.arcTo(x + w / 2, yy + 14, x - w / 2, yy + 14, 14); c.arcTo(x - w / 2, yy + 14, x - w / 2, yy - 14, 14); c.arcTo(x - w / 2, yy - 14, x + w / 2, yy - 14, 14); c.fill();
        c.fillStyle = '#fff'; c.fillText(s.text, x, yy + 1); c.globalAlpha = 1;
      });
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
