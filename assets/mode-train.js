/* Режим «Поезд»: куски предложения едут вагонами, на каждой сцепке ученик решает, нужна ли запятая, и даёт гудок.
   В тексте задания:  ^  граница вагонов, где запятая нужна,  _  граница вагонов без запятой. */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const cars = d => d.s.split(/[\^_] /);
const need = d => [...d.s.matchAll(/[\^_]/g)].map(m => m[0] === '^');
const COL = ['#A3203F', '#E9A23B', '#5F7F4C', '#6B2A55', '#F0A070', '#86A570', '#7C1631'];

window.MODE = {
  help: 'Реши для каждой сцепки, нужна ли запятая, и дай гудок',
  mapHint: 'Выбери станцию и собери состав',
  dom: true,
  icon(done) {
    const car = (x, on, i) => `<rect x="${x}" y="58" width="24" height="24" rx="4" fill="${on ? COL[i] : '#F6E3D6'}" stroke="${on ? '#7C1631' : '#C9A08C'}" stroke-width="2.500"/><rect x="${x + 5}" y="63" width="14" height="8" rx="2" fill="#FFFBF3"/><circle cx="${x + 6}" cy="86" r="5" fill="#431322"/><circle cx="${x + 18}" cy="86" r="5" fill="#431322"/>`;
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><path d="M6 92h106v6H6z" fill="#8A5B3F"/><path d="M8 98h10v12h84V98h8v14H8zM18 110a21 16 0 0142 0M60 110a21 16 0 0142 0" fill="#C49A78"/><path d="M24 112a15 13 0 0130 0zM66 112a15 13 0 0130 0z" fill="#FDF8EF"/><circle cx="18" cy="34" r="7" fill="#F3DCD2"/><circle cx="29" cy="24" r="9" fill="#F3DCD2"/><path d="M11 48h8v13h-8z" fill="#431322"/><path d="M6 60h14V50h14v32H6z" fill="#7C1631"/><rect x="23" y="54" width="8" height="8" rx="2" fill="#FFFBF3"/><circle cx="12" cy="86" r="5" fill="#431322"/><circle cx="27" cy="86" r="5" fill="#431322"/>${[0, 1, 2].map(i => `<path d="M${33 + i * 26} 76h5" stroke="#431322" stroke-width="3"/>` + car(37 + i * 26, done[i], i)).join('')}</svg>`;
  },
  prompt: () => '',
  solution: d => esc(d.s).replace(/_/g, '').replace(/\^/g, '<em>,</em>'),
  check(d) {
    if (!d.s || !d.h) return 'нет текста или подсказки';
    const n = need(d);
    if (n.length < 2 || n.length > 6) return 'сцепок должно быть от 2 до 6: ' + d.s;
    if (!n.includes(true)) return 'нет ни одной запятой: ' + d.s;
    if (/[\^_](?! )|[\^_,;:] *[\^_]| {2}| [\^_]/.test(d.s)) return 'метка стоит не там: ' + d.s;
    if (!/[.!?]$/.test(d.s)) return 'нет точки: ' + d.s;
    if (d.s.length > 135) return 'длинное: ' + d.s;
    return null;
  },
  css: `
  .tr{min-height:100%;display:flex;flex-direction:column}
  .tr-mid{margin:auto 0;width:100%}
  .tr-yard{display:flex;flex-wrap:wrap;row-gap:8px;padding:8px 8px 4px;overflow:hidden}
  .tr-u{position:relative;display:flex;align-items:flex-end;max-width:100%;padding-bottom:7px}
  .tr-u::before{content:"";position:absolute;left:-1200px;right:-1200px;bottom:0;height:8px;background:linear-gradient(#7A4A57 0 3px,transparent 3px),repeating-linear-gradient(90deg,#C49A78 0 9px,transparent 9px 20px)}
  .tr-go{display:flex;align-items:flex-end;max-width:100%;position:relative}
  .tr-car{position:relative;min-width:54px;min-height:50px;display:flex;align-items:center;justify-content:center;padding:4px 10px 9px;margin-bottom:9px;border-radius:12px 12px 7px 7px;background:#FFFBF3;border:3px solid var(--c);border-top-width:9px;font-weight:800;font-size:var(--fs,19px);line-height:1.2;text-align:center;box-shadow:inset 0 -5px 0 #F1E2D2}
  .tr-car::before,.tr-car::after{content:"";position:absolute;bottom:-11px;width:15px;height:15px;border-radius:50%;background:#431322;border:4px solid #B98D97;box-sizing:border-box}
  .tr-car::before{left:9px}.tr-car::after{right:9px}
  .tr-loco{position:relative;flex:none;width:64px;height:72px;margin:0 2px 2px 0}
  .tr-loco svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
  .tr-loco img{position:absolute;right:-2px;bottom:26px;width:38px;height:auto}
  .tr-hook{flex:none;position:relative;width:46px;height:48px;margin:0 0 10px;padding:0;border-radius:14px}
  .tr-hook::before{content:"";position:absolute;left:0;right:0;bottom:8px;height:6px;background:#431322}
  .tr-hook i{position:absolute;left:50%;top:50%;width:36px;height:36px;margin:-18px;border-radius:50%;background:#FFFBF3;box-shadow:inset 0 0 0 3px #C9A08C;display:grid;place-items:center;font:900 20px/1 Nunito,sans-serif;color:#7A4A57;transition:transform .2s}
  .tr-hook.cur i{box-shadow:inset 0 0 0 4px #A3203F;transform:scale(1.1);animation:trCur 1.3s infinite}
  @keyframes trCur{50%{box-shadow:inset 0 0 0 4px #A3203F,0 0 0 7px rgba(163,32,63,.18)}}
  .tr-hook svg{width:24px;height:24px}
  .tr-hook.c i{background:#A3203F;box-shadow:none;color:#fff;animation:trSet .25s var(--ease)}
  .tr-hook.n i{background:#EADBD0;box-shadow:inset 0 0 0 3px #7A4A57;animation:trSet .25s var(--ease)}
  .tr-hook.c.cur i,.tr-hook.n.cur i{box-shadow:0 0 0 4px rgba(163,32,63,.3)}
  @keyframes trSet{from{transform:scale(.4) rotate(-40deg)}}
  .tr-hook.good i{box-shadow:0 0 0 4px #86A570}
  .tr-hook.bad i{background:#E9A23B;color:#431322;box-shadow:0 0 0 4px #7C1631;animation:trBreak .6s var(--ease)}
  .tr-hook.bad::before{background:linear-gradient(90deg,#431322 0 22%,transparent 22% 78%,#431322 78%)}
  @keyframes trBreak{20%{transform:translateY(-14px) rotate(-30deg)}50%{transform:translateY(5px) rotate(22deg)}}
  .tr-jolt .tr-go{animation:trJolt .5s var(--ease);transform:translateX(7px)}
  @keyframes trJolt{0%{transform:none}35%{transform:translateX(16px) rotate(1.500deg)}65%{transform:translateX(3px) rotate(-1deg)}}
  .tr-away .tr-go{animation:trAway 1.5s cubic-bezier(.55,0,.8,.45) var(--d) both}
  @keyframes trAway{12%{transform:translateX(5px)}to{transform:translateX(-115vw)}}
  .tr-tip{min-height:48px;max-width:640px;margin:6px auto 0;padding:0 12px;text-align:center;font-size:16px;line-height:1.3;display:flex;align-items:center;justify-content:center;gap:8px}
  .tr-tip span{background:rgba(255,251,243,.93);border-radius:14px;padding:5px 14px}
  .tr-tip span:empty{display:none}
  .tr-tip.ok span{background:#EAF2DF;animation:trUp .3s var(--ease)}
  @keyframes trUp{from{transform:translateY(16px);opacity:0}}
  .tr-clock{flex:none;width:42px;height:42px}
  .tr-foot{flex:none;display:flex;gap:10px;justify-content:center;padding:8px 12px calc(14px + env(safe-area-inset-bottom));max-width:520px;width:100%;margin:0 auto}
  .tr-foot .btn{flex:1;min-height:64px;padding:6px 10px;line-height:1.1;display:flex;align-items:center;justify-content:center;gap:10px;font-size:17px;box-shadow:0 4px 0 rgba(67,19,34,.25)}
  .tr-foot .btn svg{width:26px;height:26px;flex:none}
  .tr-foot .no{background:#FFFBF3;color:var(--ink);box-shadow:inset 0 0 0 3px #7A4A57,0 4px 0 rgba(67,19,34,.25)}
  .tr-foot .horn{background:#5F7F4C;animation:trUp .3s var(--ease)}
  @media(hover:hover){.tr-foot .no:hover{background:#F6E7DB}.tr-foot .horn:hover{background:#4F7040}}
  @media(min-width:700px){.tr-yard{row-gap:20px;justify-content:center;padding-left:max(12px,calc(50% - 540px));padding-right:max(12px,calc(50% - 540px))}.tr-car{min-height:64px;padding:6px 16px 12px}.tr-hook{width:56px;margin-bottom:14px}.tr-hook i{width:44px;height:44px;margin:-22px;font-size:24px}.tr-loco{width:88px;height:99px}.tr-loco img{width:52px;bottom:36px}}
  @media(max-height:620px){.tr-yard{row-gap:4px;padding-top:2px}.tr-car{min-height:46px;padding:2px 8px 7px}.tr-tip{min-height:44px;margin-top:2px}.tr-foot .btn{min-height:56px}.tr-foot{padding-top:4px;padding-bottom:10px}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, right = [], set = [], hooks = [], cur = -1, state = '', timers = [], limit = 0, left = 0;
    let mini = null, smoke = [], bits = [], made = 0;
    const rnd = i => { const s = Math.sin(i * 73.7 + 2.9) * 43758.5; return s - Math.floor(s); };
    const puffs = Array.from({ length: 6 }, (_, i) => ({ x: rnd(i), y: rnd(i + 20), s: .5 + rnd(i + 40) * .7 }));
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const COMMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9a5.200 5.200 0 1110.300 1.400c0 5.600-3.400 9.800-8.500 12.300l-1.500-2.500c3-1.700 4.500-3.600 4.700-5.700C9.300 14.700 7 12.300 7 9z" fill="currentColor"/></svg>';
    const LINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.800"><rect x="2" y="8" width="11" height="8" rx="4"/><rect x="11" y="8" width="11" height="8" rx="4"/></g></svg>';
    const HORN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.500v5l4 .5 9 5V4l-9 5z" fill="currentColor"/><path d="M19 8.500c1.500 2 1.500 5 0 7" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>';
    const LOCO = `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M12 20h11v18H12z" fill="#431322"/><path d="M9 16h17v6H9z" fill="#7C1631"/><path d="M4 36h30v24H4z" fill="#A3203F"/><path d="M4 42h30" stroke="#E9A23B" stroke-width="3"/><path d="M32 22h28v38H32z" fill="#7C1631"/><path d="M29 17h34v6H29z" fill="#431322"/><rect x="37" y="28" width="19" height="17" rx="3" fill="#FFF3DF"/><path d="M0 60h60v5H0z" fill="#431322"/><circle cx="4" cy="48" r="4" fill="#E9A23B"/><g fill="#431322" stroke="#B98D97" stroke-width="3"><circle cx="13" cy="64" r="6.500"/><circle cx="29" cy="64" r="6.500"/><circle cx="50" cy="64" r="6.500"/></g></svg>`;

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      size();
    }
    function size() {
      const y = L.querySelector('.tr-yard'); if (!y || !q) return;
      const n = q.data.s.length;
      y.style.setProperty('--fs', innerWidth > 800 ? (n > 100 ? '23px' : '26px') : n > 95 ? '17px' : n > 70 ? '18px' : '20px');
    }
    function begin() { clear(); resize(); mini = null; smoke = []; bits = []; made = 0; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; hooks = []; q = null; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    function ask(n) {
      timers.forEach(clearTimeout); timers = [];
      q = n; right = need(n.data); set = right.map(() => null); cur = -1; state = 'play';
      const list = cars(n.data);
      limit = n.level === 2 && !api.calm ? 28 + n.data.s.length / 5 : 0; left = limit;
      L.innerHTML = `<div class="tr"><div class="tr-mid"><div class="tr-yard">${list.map((t, i) => `<div class="tr-u"><div class="tr-go">${i ? '' : `<div class="tr-loco">${LOCO}<img src="${api.img('peek')}" alt=""></div>`}<div class="tr-car" style="--c:${COL[(i + n.index) % COL.length]}">${esc(t)}</div>${i < list.length - 1 ? `<button type="button" class="tr-hook" data-i="${i}"><i>?</i></button>` : ''}</div></div>`).join('')}</div>
        <p class="tr-tip" aria-live="polite">${limit ? '<svg class="tr-clock" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="18" fill="#FFFBF3" stroke="#7C1631" stroke-width="4"/><path d="M21 8v4M21 30v4M8 21h4M30 21h4" stroke="#C9A08C" stroke-width="2.500"/><path class="hand" d="M21 22V10" stroke="#A3203F" stroke-width="3.500" stroke-linecap="round"/><circle cx="21" cy="21" r="3" fill="#A3203F"/></svg>' : ''}<span></span></p></div><div class="tr-foot"></div></div>`;
      L.scrollTop = 0; size();
      hooks = [...L.querySelectorAll('.tr-hook')];
      hooks.forEach((h, i) => { h.onclick = () => tap(i); name(i); });
      tip(n.index ? '' : MODE.help);
      focus(0); panel(true);
    }
    const text = () => L.querySelector('.tr-tip span');
    function tip(t, cls) { if (!text()) return; text().parentNode.className = 'tr-tip ' + (cls || ''); text().textContent = t; }
    function name(i) { hooks[i].setAttribute('aria-label', `Сцепка ${i + 1}: ${set[i] === null ? 'не решено' : set[i] ? 'запятая' : 'без запятой'}`); }
    function focus(i) { cur = i; hooks.forEach((h, k) => h.classList.toggle('cur', k === i)); if (hooks[i]) hooks[i].scrollIntoView({ block: 'nearest' }); }
    let shown = '';
    function panel(fresh) {
      const f = L.querySelector('.tr-foot'), want = set.every(x => x !== null) ? 'horn' : 'pick';
      if (!f || (!fresh && want === shown)) return;
      shown = want;
      f.innerHTML = want === 'horn' ? `<button type="button" class="btn horn">${HORN}Дать гудок</button>` : `<button type="button" class="btn yes">${COMMA}Запятая</button><button type="button" class="btn no">${LINK}Без запятой</button>`;
      if (want === 'horn') { f.querySelector('.horn').onclick = submit; focus(-1); if (q.index === 0) tip('Нажми на сцепку, если хочешь её поменять'); }
      else { f.querySelector('.yes').onclick = () => choose(true); f.querySelector('.no').onclick = () => choose(false); }
    }
    /* поставить сцепку и перейти к следующей нерешённой */
    function put(i, v) {
      set[i] = v; const h = hooks[i]; h.classList.remove('c', 'n'); void h.offsetWidth; h.classList.add(v ? 'c' : 'n');
      h.firstChild.innerHTML = v ? COMMA : LINK; name(i);
    }
    function choose(v) {
      if (state !== 'play' || api.isBusy() || cur < 0) return;
      put(cur, v); spark(hooks[cur], '#E9A23B', 5);
      const n = set.length; let k = -1;
      for (let j = 1; j <= n; j++) if (set[(cur + j) % n] === null) { k = (cur + j) % n; break; }
      focus(k); panel();
    }
    function tap(i) {
      if (state !== 'play' || api.isBusy()) return;
      if (set[i] === null) { if (cur === i) choose(true); else focus(i); }
      else { put(i, !set[i]); spark(hooks[i], '#E9A23B', 5); if (set.includes(null)) return; focus(-1); }
    }
    function submit() {
      if (state !== 'play' || api.isBusy() || set.includes(null)) return;
      state = 'shown'; focus(-1);
      const ok = set.every((x, i) => x === right[i]);
      api.mark(ok);
      L.querySelector('.tr-foot').style.visibility = 'hidden';
      const clock = L.querySelector('.tr-clock'); if (clock) clock.remove();
      const units = [...L.querySelectorAll('.tr-u')];
      if (ok) {
        hooks.forEach(h => h.classList.add('good')); tip(q.data.h, 'ok');
        const rows = [...new Set(units.map(u => u.offsetTop + u.offsetHeight))];
        units.forEach(u => u.querySelector('.tr-go').style.setProperty('--d', .25 + rows.indexOf(u.offsetTop + u.offsetHeight) * .2 + 's'));
        puff(L.querySelector('.tr-loco'));
        later(() => L.querySelector('.tr-yard').classList.add('tr-away'), 150);
        mini = { x: W + 40, n: units.length, v: (W + 120 + units.length * 40) / 2.3, wait: .75 }; made++;
        later(() => api.done(Math.max(1700, q.data.h.length * 26)), 1200);
      } else {
        let off = false;
        units.forEach((u, i) => { if (off) u.classList.add('tr-jolt'); if (i < right.length && set[i] !== right[i]) off = true; });
        hooks.forEach((h, i) => { if (set[i] !== right[i]) { put(i, right[i]); h.classList.remove('c', 'n'); h.classList.add('bad'); spark(h, '#E9A23B', 14); } });
        tip('Сцепка не выдержала');
        later(() => api.done(), 1700);
      }
    }
    function timeout() {                                           // время на станции вышло: сцепки снова открыты, без штрафа
      set = set.map(() => null); hooks.forEach((h, i) => { h.classList.remove('c', 'n'); h.firstChild.textContent = '?'; name(i); });
      left = limit; focus(0); panel(true); tip('Отправление перенесли. Проверь сцепки ещё раз');
    }
    function spot(el) { const r = el.getBoundingClientRect(), z = canvas.getBoundingClientRect(); return [r.left - z.left + r.width / 2, r.top - z.top + r.height / 2]; }
    function spark(el, col, n) { if (api.calm) return; const [x, y] = spot(el); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 130; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, col }); } }
    function puff(el) { if (api.calm || !el) return; const r = el.getBoundingClientRect(), z = canvas.getBoundingClientRect(); for (let i = 0; i < 9; i++) smoke.push({ x: r.left - z.left + r.width * .28 + i * 2, y: r.top - z.top + 8, vx: 10 + Math.random() * 40, vy: -40 - Math.random() * 40, r: 7 + Math.random() * 6, t: -i * .05 }); }

    function key(k) {
      if (state !== 'play') return false;
      if (k === ',' || k === '1') choose(true);
      else if (k === '2' || k === ' ') choose(false);
      else if (k === 'arrowright') focus(Math.min(hooks.length - 1, cur + 1));
      else if (k === 'arrowleft') focus(Math.max(0, cur - 1));
      else if (k === 'enter') { if (set.includes(null)) return false; submit(); }
      else return false;
      return true;
    }
    function auto(ok) {
      const want = right.slice(); if (!ok) want[0] = !want[0];
      want.forEach((x, i) => { focus(i); choose(x); });
      later(() => { const b = L.querySelector('.horn'); if (b) b.click(); }, 420);
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && state === 'play' && !document.hidden) {
        left -= dt; if (left <= 0) timeout();
        const h = L.querySelector('.hand'); if (h) h.setAttribute('transform', `rotate(${(1 - left / limit) * 360} 21 21)`);
      }
      if (mini) {
        if (mini.wait > 0) mini.wait -= dt;
        else { mini.x -= mini.v * dt; if (!api.calm && Math.random() < dt * 14) smoke.push({ x: mini.x + 9, y: deck() - 34, vx: 26, vy: -26, r: 5, t: 0 }); }
        if (mini.x < -80 - mini.n * 40) mini = null;
      }
      smoke.forEach(s => { s.t += dt; if (s.t > 0) { s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 9; } }); smoke = smoke.filter(s => s.t < 1.2);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 320 * dt; }); bits = bits.filter(b => b.t < .7);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    const deck = () => H - 62;
    function draw() {
      const top = api.top(), g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.6, '#FCE9DF'); g.addColorStop(1, '#F7D3C6');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      puffs.forEach(k => { const span = W + 220; cloud(((k.x * span + time * (api.calm ? 0 : 6) * k.s) % span) - 110, top + 8 + k.y * (H - top) * .4, k.s); });
      if (q && q.level && !api.calm) birds(top);
      const hy = H - Math.max(190, H * .34);
      peaks(hy + 40, 86, 190, '#F3CFC6', 0); peaks(hy + 66, 60, 150, '#E4AFA9', 1);
      hill(hy + 96, 20, 190, '#CBD9B3', 0); hill(hy + 120, 14, 120, '#B4C999', 2);
      for (let i = 0; i < made * 3 && i < 36; i++) fir(rnd(i + 11) * W, hy + 112 + rnd(i + 50) * 26, .5 + rnd(i + 80) * .4);   // лес вдоль дороги растёт по ходу раунда
      bridge();
      if (mini) train();
      smoke.forEach(s => { if (s.t < 0) return; c.globalAlpha = .75 * (1 - s.t / 1.2); c.fillStyle = '#FFFBF3'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      bits.forEach(b => { c.globalAlpha = 1 - b.t / .7; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, 3.5, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    function cloud(x, y, s) { c.fillStyle = 'rgba(255,255,255,.8)'; [[0, 0, 20], [26, -10, 26], [56, 0, 20]].forEach(([a, b, r]) => { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); }); c.fillRect(x, y, 56 * s, 20 * s); }
    function birds(top) {
      c.strokeStyle = '#7A4A57'; c.lineWidth = 2; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const x = W + 40 - ((time * 34 + i * 26) % (W + 160)), y = top + 26 + (i % 2) * 13 + Math.sin(time * 1.4 + i) * 5, f = 3 + Math.sin(time * 8 + i) * 3; c.beginPath(); c.moveTo(x - 7, y - f); c.quadraticCurveTo(x - 2, y - 2, x, y); c.quadraticCurveTo(x + 2, y - 2, x + 7, y - f); c.stroke(); }
    }
    function peaks(y, h, len, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let i = -1; i * len < W + len; i++) { const x = i * len + ph * 60, k = .6 + rnd(i + 3 + ph * 9) * .4; c.lineTo(x, y); c.lineTo(x + len * .5, y - h * k); } c.lineTo(W + 60, H); c.fill(); }
    function hill(y, amp, len, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 14; x += 14) c.lineTo(x, y - Math.sin(x / len + ph) * amp); c.lineTo(W, H); c.fill(); }
    function fir(x, y, s) { c.fillStyle = '#8A5B3F'; c.fillRect(x - 2 * s, y - 6 * s, 4 * s, 10 * s); c.fillStyle = '#5F7F4C'; [0, 1, 2].forEach(i => { const w = (17 - i * 4) * s, t = y - (6 + i * 10) * s; c.beginPath(); c.moveTo(x - w, t); c.lineTo(x, t - 18 * s); c.lineTo(x + w, t); c.fill(); }); }
    function bridge() {
      const y = deck(), river = H - 18;
      c.fillStyle = '#B9CFCB'; c.fillRect(0, river - 10, W, 40);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.lineCap = 'round';
      for (let i = 0; i < W / 60; i++) { const x = (i * 60 + (api.calm ? 0 : time * 12)) % (W + 40) - 20; c.beginPath(); c.moveTo(x, river + (i % 3) * 6 - 3); c.lineTo(x + 18, river + (i % 3) * 6 - 3); c.stroke(); }
      const n = Math.max(3, Math.round(W / 130)), w = W / n;
      c.fillStyle = '#C49A78'; c.beginPath(); c.moveTo(0, y + 2); c.lineTo(W, y + 2); c.lineTo(W, H);
      for (let i = n - 1; i >= 0; i--) { const x = i * w; c.lineTo(x + w - 9, H); c.lineTo(x + w - 9, H - 12); c.quadraticCurveTo(x + w - 9, y + 14, x + w / 2, y + 14); c.quadraticCurveTo(x + 9, y + 14, x + 9, H - 12); c.lineTo(x + 9, H); }
      c.lineTo(0, H); c.fill();
      c.fillStyle = '#8A5B3F'; c.fillRect(0, y, W, 6); c.fillStyle = '#431322'; c.fillRect(0, y - 2, W, 2.5);
    }
    function train() {
      const y = deck() - 2;
      for (let i = 0; i <= mini.n; i++) {
        const x = mini.x + i * 40, b = api.calm ? 0 : Math.sin(time * 22 + i) * .8;
        c.fillStyle = '#431322'; if (i) c.fillRect(x - 8, y - 10, 10, 3);
        if (!i) { c.fillStyle = '#A3203F'; c.fillRect(x, y - 22 + b, 20, 16); c.fillStyle = '#7C1631'; c.fillRect(x + 17, y - 31 + b, 16, 25); c.fillStyle = '#431322'; c.fillRect(x + 5, y - 33 + b, 7, 12); c.fillRect(x + 15, y - 34 + b, 20, 4); c.fillStyle = '#FFF3DF'; c.fillRect(x + 21, y - 26 + b, 8, 8); }
        else { c.fillStyle = COL[(i - 1 + (q ? q.index : 0)) % COL.length]; c.beginPath(); c.roundRect ? c.roundRect(x, y - 28 + b, 33, 22, 4) : c.rect(x, y - 28 + b, 33, 22); c.fill(); c.fillStyle = '#FFFBF3'; c.fillRect(x + 5, y - 23 + b, 23, 10); }
        c.fillStyle = '#431322'; [7, 26].forEach(d => { c.beginPath(); c.arc(x + d, y - 4, 4.5, 0, 7); c.fill(); });
      }
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
