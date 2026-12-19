/* Режим «Пары»: открой карточки и найди каждому слову его место; иногда нужно проверить слово в предложении */
(() => {
const memo = new Map();
/* пары: p: ['лемма: фраза со {словом}', ...]; замена: s: 'Предложение со {верным|показанным} словом', v: 'верное остальные' */
function read(d) {
  if (memo.has(d)) return memo.get(d);
  let r;
  if (d.p) r = { pairs: d.p.map(x => { const m = x.match(/^(?:([а-яё-]+): )?(.*?)\{([^}]+)\}(.*)$/i) || [], form = m[3] || ''; return { word: (m[1] || form).toLowerCase(), a: m[2], form, b: m[4] }; }) };
  else { const m = (d.s || '').match(/^(.*?)\{([^}|]+)(?:\|([^}]+))?\}(.*)$/) || []; r = { a: m[1], form: m[2], shown: m[3] || m[2], b: m[4], words: (d.v || '').split(' ') }; }
  memo.set(d, r); return r;
}
const many = n => n === 2 ? '2 пары' : n + ' пары';
const full = x => `${x.a}<em>${x.form}</em>${x.b}`;

window.MODE = {
  dom: true,
  help: 'Открой карточки. Нажми на слово, потом на его место',
  mapHint: 'Выбери колоду и собирай пары',
  css: `#play .word-zone{width:100%;max-width:700px;margin:0 auto;padding-left:108px;text-align:left}#word{margin:0;text-wrap:pretty}#word small{display:block;font-size:16px;font-weight:700;color:var(--soft);line-height:1.3}
#word .chk{color:var(--wine);text-decoration:underline;text-decoration-style:wavy;text-decoration-thickness:2px;text-underline-offset:5px}#word .fine{color:#4F7040;font-style:normal;animation:pfin .4s var(--ease)}@keyframes pfin{40%{opacity:.2}}
.pc{position:absolute;left:0;top:0;padding:0;transition:transform .42s var(--ease),opacity .3s;perspective:700px;-webkit-perspective:700px;touch-action:manipulation}
.pc-in{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .36s ease}
.pc.open .pc-in{transform:rotateY(180deg)}
.pc-f,.pc-b{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 4px 0 rgba(124,22,49,.16),0 8px 18px rgba(67,19,34,.12)}
.pc-b{display:grid;place-items:center;background:#A3203F;border:4px solid #fff}.pc.f .pc-b{background:#F3B7B4}
.pc-b svg{width:46px;height:46px;opacity:.95}
.pc-f{transform:rotateY(180deg);background:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:5px 6px;border:3px solid #F3B7B4;font-size:16px;line-height:1.22;font-weight:700;transition:border-color .2s,background .2s}
.pc.w .pc-f{font-weight:800;border-color:#A3203F;color:var(--wine)}
.pc.sel{z-index:3}.pc.sel .pc-f{background:#FFF3D9;border-color:#E9A23B;box-shadow:0 10px 24px rgba(67,19,34,.26)}
.pc.good .pc-f{background:#F0F6E9;border-color:#86A570;color:var(--ink)}.pc.bad .pc-f{background:#F1E7E6;border-color:#B9A3A6;color:#7A4A57}
.pc em{font-style:normal;font-weight:900;color:#4F7040}.pc .gp{display:inline-block;width:2.6em;height:.95em;border-bottom:3px dotted #A3203F;vertical-align:baseline}
.pc.shake .pc-in{animation:pshake .42s}@keyframes pshake{20%,60%{transform:rotateY(180deg) translateX(9px)}40%,80%{transform:rotateY(180deg) translateX(-9px)}}
@media(min-width:700px){.pc-f{font-size:18px;padding:8px 12px}}`,
  icon(done) {
    const cards = [[26, 38, -12, '#A3203F', '#7C1631'], [59, 30, 0, '#E9A23B', '#C9821F'], [92, 38, 12, '#86A570', '#5F7F4C']];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="108" rx="42" ry="6" fill="#F3DCD2"/><path d="M14 92h90l-5 12a5 5 0 01-5 3H24a5 5 0 01-5-3z" fill="#C99A78" stroke="#8A5B3F" stroke-width="2.5"/>${cards.map(([x, y, a, f, s], i) => `<g transform="rotate(${a} ${x} ${y + 26})"><rect x="${x - 17}" y="${y}" width="34" height="50" rx="7" fill="${done[i] ? f : '#FBE6DF'}" stroke="${done[i] ? s : '#DFA9A8'}" stroke-width="2.5"/><path d="M${x - 8} ${y + 20}q8-11 16 0t-8 16q-13-6-8-16z" fill="${done[i] ? '#fff' : '#F3B7B4'}" opacity=".9"/></g>`).join('')}</svg>`;
  },
  prompt(d) {
    const r = read(d);
    return d.p ? `Собери ${many(r.pairs.length)}<small>слово и место для него</small>` : `<small>Верное ли слово? Выбери карточку</small>${r.a}<span class="chk">${r.shown}</span>${r.b}`;
  },
  solution(d) { const r = read(d); return d.p ? r.pairs.map(full).join('<br>') : full(r); },
  check(d) {
    const r = read(d);
    if (d.p) {
      if (r.pairs.length < 2 || r.pairs.length > 4) return 'пар ' + r.pairs.length;
      if (r.pairs.some(x => !x.form || !/^[а-яё-]+$/.test(x.word))) return 'не разобрана пара: ' + d.p.join(' / ');
      if (new Set(r.pairs.map(x => x.word)).size < 2) return 'все слова одинаковые';
      const long = r.pairs.find(x => (x.a + x.b).length > 52); if (long) return 'длинная карточка: ' + long.a + long.b;
      return null;
    }
    if (!r.form) return 'нет слова в скобках: ' + d.s;
    if (r.words.length < 2 || r.words.length > 4 || new Set(r.words).size !== r.words.length) return 'карточки: ' + d.v;
    const root = r.words[0].slice(0, 3); if (!r.form.toLowerCase().startsWith(root.slice(0, 2))) return `первое слово не подходит к ответу: ${r.form} / ${d.v}`;
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), box = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), read: pic('read') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, r = null, edge = 190, goal = 190;
    let cards = [], order = [], sel = null, left = 0, state = '', bits = [], timers = [], size = { w: 150, h: 100 };
    const owl = { pose: 'think', hop: 0, sad: 0 };
    const later = (f, ms) => { const round = q; timers.push(setTimeout(() => { if (q === round) f(); }, ms)); };
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      goal = box.offsetTop || api.top();
      if (cards.length) layout(true);
    }
    function clear() { timers.forEach(clearTimeout); timers = []; cards = []; order = []; sel = null; box.innerHTML = ''; }
    function begin() { clear(); bits = []; resize(); edge = goal; owl.pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); clear(); state = ''; }

    /* ---------- раздача ---------- */
    const keep = () => q.level === 0 ? 99 : q.level === 1 ? 4 : 3;       // сколько карточек остаются открытыми
    function ask(next) {
      clear(); q = next; r = read(q.data); state = 'play'; owl.pose = 'think'; goal = box.offsetTop;
      if (q.data.p) {
        left = r.pairs.length;
        cards = mix(r.pairs.flatMap(x => [make('w', x.word, x), make('f', x.word, x)]));
      } else {
        cards = mix(r.words.map(w => make('w', w, null)));
        if (!q.index) api.note('Оставь то же слово или замени его другим');
      }
      cards.forEach((k, i) => { k.i = i; box.append(k.el); });
      layout(false);
      later(() => cards.forEach((k, i) => { if (q.data.s || (q.level === 0 && k.kind === 'w')) later(() => turn(k, true), 160 + i * 60); }), api.calm ? 0 : 260);
    }
    function make(kind, word, pair) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'pc ' + kind;
      const back = kind === 'w' ? '<path d="M10 33L19 11h4l9 22M14 25h14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 33c-5 0-6-8 0-8h3v8M38 25c0-6-6-6-7-4" fill="none" stroke="#F3B7B4" stroke-width="3.500" stroke-linecap="round"/>' : '<path d="M8 13h30M8 23h9M30 23h8M8 33h20" stroke="#7C1631" stroke-width="4" stroke-linecap="round"/><path d="M20 23h7" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
      el.innerHTML = `<span class="pc-in"><span class="pc-b"><svg viewBox="0 0 46 46" aria-hidden="true">${back}</svg></span><span class="pc-f"><span></span></span></span>`;
      const k = { el, kind, word, pair, open: false, done: false, text: el.querySelector('.pc-f span') };
      el.setAttribute('aria-label', kind === 'w' ? 'Закрытая карточка со словом' : 'Закрытая карточка с фразой');
      if (pair && kind === 'f') k.text.innerHTML = `${pair.a}<i class="gp"></i>${pair.b}`;
      el.onclick = () => tap(k);
      return k;
    }
    function place(k, x, y, extra = '') { k.x = x; k.y = y; k.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)${extra}`; }
    function layout(still) {
      const w = box.clientWidth, h = box.clientHeight, n = cards.length, wide = w >= 700, pad = 12, gap = wide ? 18 : 10;
      const cols = wide ? (n <= 4 ? n : n <= 6 ? 3 : 4) : 2, rows = Math.ceil(n / cols);
      size.w = Math.min(wide ? 236 : 190, (w - pad * 2 - gap * (cols - 1)) / cols);
      size.h = Math.max(84, Math.min(wide ? 150 : q.data.s ? 96 : 124, (h - pad * 2 - 8 - gap * (rows - 1)) / rows));
      const all = rows * size.h + (rows - 1) * gap, y0 = Math.max(pad + 4, (h - all) * .42);
      cards.forEach((k, i) => {
        const row = i / cols | 0, cnt = Math.min(cols, n - row * cols), x0 = (w - cnt * size.w - (cnt - 1) * gap) / 2;
        k.el.style.width = size.w + 'px'; k.el.style.height = size.h + 'px';
        if (k.kind === 'w') fitWord(k);
        k.hx = x0 + (i - row * cols) * (size.w + gap); k.hy = y0 + row * (size.h + gap);
        if (still || api.calm) { place(k, k.hx, k.hy); return; }
        place(k, (w - size.w) / 2 - 90, -size.h - 30, ' rotate(-14deg)'); k.el.style.opacity = 0; k.el.style.transitionDelay = i * 45 + 'ms';
      });
      if (!still && !api.calm) { box.offsetWidth; cards.forEach(k => { k.el.style.opacity = 1; place(k, k.hx, k.hy); }); later(() => cards.forEach(k => { k.el.style.transitionDelay = ''; }), 650); }
    }
    /* слово крупно, но в одну строку; самое длинное переносится по слогам */
    function fitWord(k) {
      const fs = Math.min(W >= 700 ? 25 : 21, (size.w - 22) / (k.word.length * .63));
      k.el.querySelector('.pc-f').style.fontSize = Math.max(16, fs) + 'px';
      k.text.textContent = fs < 16 ? k.word.replace(/([аеёиоуыэюя])([бвгджзклмнпрстфхцчшщ][аеёиоуыэюя])/g, '$1\u00AD$2').replace(/([бвгджзклмнпрстфхцчшщ])([бвгджзклмнпрстфхцчшщ][аеёиоуыэюя])/g, '$1\u00AD$2') : k.word;
    }

    /* ---------- ход ---------- */
    function turn(k, on) {
      k.open = on; k.el.classList.toggle('open', on);
      k.el.setAttribute('aria-label', on ? (k.kind === 'w' ? k.word : k.text.textContent.replace(/\s+/g, ' ')) : 'Закрытая карточка');
      order = order.filter(x => x !== k); if (on) order.push(k);
    }
    function choose(k) {
      if (sel) { sel.el.classList.remove('sel'); place(sel, sel.hx, sel.hy); }
      sel = k; if (k) { k.el.classList.add('sel'); place(k, k.hx, k.hy - 5, ' scale(1.04)'); }
    }
    function tap(k) {
      if (state !== 'play' || k.done || api.isBusy()) return false;
      if (q.data.s) return k.open ? (swap(k), true) : false;
      if (!k.open) {                                                        // открыть карточку можно всегда, это не ошибка
        turn(k, true);
        const up = order.filter(x => !x.done);
        if (up.length > keep()) { const old = up.find(x => x !== sel && x !== k); if (old) later(() => { if (!old.done && old !== sel && old.open && state === 'play') turn(old, false); }, 260); }
        return true;
      }
      if (sel === k) choose(null);
      else if (!sel || sel.kind === k.kind) choose(k);
      else join(sel, k);
      return true;
    }
    function join(a, b) {
      const w = a.kind === 'w' ? a : b, f = w === a ? b : a, ok = w.word === f.word;
      api.mark(ok); choose(null);
      if (ok) {
        merge(w, f, true); left--;
        if (left > 1) { api.free(); return; }
        state = 'end';
        if (left === 1) later(() => { const l = cards.filter(k => !k.done); l.forEach(k => turn(k, true)); later(() => merge(l.find(k => k.kind === 'w'), l.find(k => k.kind === 'f'), true), 520); }, 420);
        later(finish, left === 1 ? 1500 : 700);
      } else {
        state = 'end'; owl.pose = 'wave'; owl.sad = 1;
        [w, f].forEach(k => k.el.classList.add('bad', 'shake'));
        later(() => {
          const rest = cards.filter(k => !k.done); rest.forEach(k => { turn(k, true); k.el.classList.remove('bad', 'shake'); });
          later(() => { rest.filter(k => k.kind === 'f').forEach(x => merge(cards.find(k => k.kind === 'w' && !k.done && k.word === x.word), x, false)); }, 450);
        }, 620);
        later(() => api.done(), 1900);
      }
    }
    /* слово ложится в пропуск */
    function merge(w, f, joy) {
      w.done = f.done = true; w.el.style.zIndex = 4;
      f.el.style.zIndex = 2; place(w, f.x, f.y, ' scale(.72)');
      setTimeout(() => { w.el.style.opacity = 0; w.el.style.pointerEvents = 'none'; f.text.innerHTML = full(f.pair); f.el.classList.add('good'); if (joy) { spark(f.hx + size.w / 2, f.hy + size.h / 2); owl.pose = 'joy'; owl.hop = 1; } }, api.calm ? 0 : 300);
    }
    function finish() {
      if (state !== 'end') return;
      const done = cards.filter(k => k.kind === 'f'), w = box.clientWidth, h = box.clientHeight, wide = w >= 700, gap = 12;
      if (!wide) done.forEach((k, i) => {                                   // собранные фразы съезжают вниз и освобождают место подсказке
        const cnt = Math.min(2, done.length - (i / 2 | 0) * 2), rows = Math.ceil(done.length / 2);
        place(k, (w - cnt * size.w - (cnt - 1) * gap) / 2 + (i % 2) * (size.w + gap), h - (rows - (i / 2 | 0)) * (size.h + gap) - 14);
      });
      told();
    }
    /* подсказка бывает в три строки: край стола опускается под неё */
    function told() { api.done(wait()); goal = Math.max(goal, api.top() + 4); }
    const wait = () => Math.min(3200, Math.max(1700, (q.data.h || '').length * 30));

    /* ---------- проверка слова в предложении ---------- */
    function swap(k) {
      const ok = k.word === r.words[0], good = cards.find(x => x.word === r.words[0]);
      state = 'end'; api.mark(ok); choose(null);
      const put = () => {
        const s = document.querySelector('#word .chk'); if (!s) return;
        const z = s.getBoundingClientRect(), b = box.getBoundingClientRect();
        good.el.style.zIndex = 5; place(good, z.left - b.left + z.width / 2 - size.w / 2, Math.max(-size.h * .75, z.top - b.top), ' scale(.5)'); good.el.style.opacity = 0;
        setTimeout(() => { s.className = 'fine'; s.textContent = r.form; }, api.calm ? 0 : 240);
        cards.forEach(x => { if (x !== good) { x.el.style.opacity = 0; place(x, x.hx, x.hy + 60); } });
      };
      if (ok) { k.el.classList.add('good'); owl.pose = 'joy'; owl.hop = 1; spark(k.hx + size.w / 2, k.hy + size.h / 2); later(put, 260); later(told, 640); }
      else { k.el.classList.add('bad', 'shake'); owl.pose = 'wave'; owl.sad = 1; later(() => good.el.classList.add('good'), 520); later(put, 1150); later(() => api.done(), 1700); }
    }

    function key(k) {
      if (state !== 'play' || !/^[1-8]$/.test(k) || !cards[k - 1]) return false;
      return tap(cards[k - 1]);
    }
    /* сыграть за ученика теми же нажатиями */
    function auto(ok) {
      if (state !== 'play') return false;
      const round = q; let at = 60;
      const go = f => { at += 110; timers.push(setTimeout(() => { if (q === round && state === 'play') f(); }, at)); };
      if (q.data.s) {
        const bad = cards.filter(k => k.word !== r.words[0]), k = ok ? cards.find(x => x.word === r.words[0]) : bad[Math.random() * bad.length | 0];
        at = 700; go(() => { if (!k.open) turn(k, true); tap(k); }); return true;
      }
      const link = (w, f) => { go(() => { if (!w.open) tap(w); }); go(() => { if (sel !== w) { if (!w.open) turn(w, true); tap(w); } }); go(() => { if (!f.open) tap(f); }); go(() => tap(f)); };
      if (ok) { const ws = cards.filter(k => k.kind === 'w'), used = new Set(); ws.slice(0, -1).forEach(w => { const f = cards.find(k => k.kind === 'f' && k.word === w.word && !used.has(k)); used.add(f); link(w, f); }); }
      else { const w = cards.find(k => k.kind === 'w'); link(w, cards.find(k => k.kind === 'f' && k.word !== w.word)); }
      return true;
    }

    /* ---------- сцена ---------- */
    function spark(x, y) {
      if (api.calm) return;
      const y0 = box.offsetTop - box.scrollTop + y, cols = ['#E9A23B', '#A3203F', '#86A570', '#F0A070'];
      for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = 110 + Math.random() * 220; bits.push({ x: x + Math.cos(a) * size.w * .4, y: y0 + Math.sin(a) * size.h * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, a, t: 0, r: 4 + Math.random() * 4, col: cols[i % 4] }); }
    }
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      edge += (goal - edge) * Math.min(1, dt * 9); owl.hop = Math.max(0, owl.hop - dt * 1.6); owl.sad = Math.max(0, owl.sad - dt * 1.2);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, edge); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FCEBE0');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const zx = Math.max(0, (W - 700) / 2), wide = W >= 1000;
      if (wide) { frame(W * .12, edge - 118, 92, 70); shelf(W * .86, edge - 70); }
      owlet(zx + 52);
      /* стол со скатертью */
      c.fillStyle = 'rgba(67,19,34,.10)'; c.fillRect(0, edge - 5, W, 6);
      c.fillStyle = '#F8DCCF'; c.fillRect(0, edge, W, H);
      const t = c.createLinearGradient(0, edge, 0, H); t.addColorStop(0, '#FBE6DB'); t.addColorStop(1, '#F3CDBF'); c.fillStyle = t; c.fillRect(0, edge, W, H - edge);
      c.fillStyle = 'rgba(255,255,255,.4)';
      for (let y = edge + 26, k = 0; y < H + 20; y += 44, k++) for (let x = (k % 2) * 32 + (W % 64) / 2 - 32; x < W + 20; x += 64) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
      c.fillStyle = '#A3203F'; c.fillRect(0, edge, W, 4); c.fillStyle = '#fff'; for (let x = -8; x < W; x += 22) { c.beginPath(); c.arc(x + 11, edge + 4, 8, 0, 3.1416); c.fill(); }
      if (wide) { cup(W * .1, H - 120); books(W * .9, H - 92); }
      bits.forEach(b => { c.save(); c.globalAlpha = 1 - b.t / .9; c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283, m = i % 2 ? b.r * .45 : b.r; c.lineTo(Math.cos(a) * m, Math.sin(a) * m); } c.fill(); c.restore(); });
    }
    function owlet(x) {
      const p = P[owl.pose]; if (!p.width) return;
      const h = Math.min(116, goal - 66, 96 * p.height / p.width), w = h * p.width / p.height, br = api.calm ? 0 : Math.sin(time * 2.3) * .012, up = owl.hop * Math.abs(Math.sin(owl.hop * 9.4)) * 16;
      c.save(); c.translate(x, edge + h * .12 - up); c.rotate(Math.sin(owl.sad * 18) * .08 * owl.sad); c.scale(1 - br, 1 + br); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    function frame(x, y, w, h) { c.fillStyle = '#C99A78'; rr(x - w / 2, y - h / 2, w, h, 8); c.fillStyle = '#FDF8EF'; rr(x - w / 2 + 7, y - h / 2 + 7, w - 14, h - 14, 4); c.fillStyle = '#A9C393'; c.beginPath(); c.arc(x - 12, y + 26, 20, 3.5, 5.9); c.arc(x + 18, y + 30, 22, 3.6, 5.8); c.fill(); c.fillStyle = '#F0A070'; c.beginPath(); c.arc(x + 20, y - 12, 8, 0, 7); c.fill(); }
    function shelf(x, y) { c.fillStyle = '#C99A78'; rr(x - 80, y, 160, 9, 4); [['#A3203F', 44], ['#E9A23B', 36], ['#86A570', 48], ['#F3B7B4', 40], ['#6B2A55', 46]].forEach(([f, h], i) => { c.fillStyle = f; rr(x - 62 + i * 21, y - h, 17, h, 3); }); }
    function cup(x, y) { c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(x, y + 40, 58, 14, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y + 34, 52, 13, 0, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(x + 34, y + 6, 13, -1.4, 1.6); c.stroke(); c.beginPath(); c.moveTo(x - 34, y - 14); c.quadraticCurveTo(x - 30, y + 34, x, y + 34); c.quadraticCurveTo(x + 30, y + 34, x + 34, y - 14); c.fill(); c.fillStyle = '#B5683F'; c.beginPath(); c.ellipse(x, y - 14, 34, 9, 0, 0, 7); c.fill(); if (!api.calm) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.lineCap = 'round'; [-10, 8].forEach((d, i) => { c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(x + d + Math.sin(time * 1.6 + k * .8 + i) * 4, y - 26 - k * 5); c.stroke(); }); } }
    function books(x, y) { [['#A3203F', 120, 0], ['#F0A070', 104, 6], ['#86A570', 92, -4]].forEach(([f, w, o], i) => { c.fillStyle = f; rr(x - w / 2 + o, y + 30 - i * 24, w, 22, 5); c.fillStyle = '#FDF8EF'; rr(x - w / 2 + o + 8, y + 35 - i * 24, w - 10, 12, 2); }); }
    function rr(x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
