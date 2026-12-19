/* Режим «Карточки»: фразу смахивают влево (раздельно) или вправо (слитно), НЕ сдвигается вместе с карточкой */
(() => {
const SIDES = ['слитно', 'раздельно'];
/* «Дом (не)большой» → до, НЕ, слово, после; предлог остаётся со своим словом: (ни)с кем */
const cut = t => { const m = /\((не|ни)\)((?:(?:с|к|о|у|в|на|при|по) )?[^\s,.!?:;]+)/i.exec(t); return m ? [t.slice(0, m.index), m[1], m[2], t.slice(m.index + m[0].length)] : null; };
const paw = '<svg class="sw-paw" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36c-5 0-7-4-6-9l-6-9c-2-4 2-7 5-4l4 6-1-11c0-5 8-5 8 0l-1 11 4-6c3-3 7 0 5 4l-6 9c1 5-1 9-6 9z" fill="currentColor"/></svg>';

window.MODE = {
  dom: true,
  help: 'Смахни влево: раздельно, вправо: слитно',
  mapHint: 'Выбери колоду и разложи карточки',
  icon(done) {
    const at = [[-14, 40, 34], [0, 59, 27], [14, 78, 34]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="40" ry="5" fill="#F3DCD2"/>${[0, 2, 1].map(i => { const [a, x, y] = at[i], on = done[i]; return `<g transform="rotate(${a} ${x} 100)"><rect x="${x - 25}" y="${y}" width="50" height="68" rx="9" fill="${on ? '#A3203F' : '#fff'}" stroke="${on ? '#7C1631' : '#DFA9A8'}" stroke-width="3"/><path d="M${x - 14} ${y + 18}h28M${x - 14} ${y + 30}h18" stroke="${on ? '#F3B7B4' : '#F3CFC9'}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y + 50}" r="7" fill="${on ? '#E9A23B' : '#FBE6DF'}"/></g>`; }).join('')}</svg>`;
  },
  prompt: () => '',
  solution(d) { const p = cut(d.t); return p ? `${p[0]}<em>${p[1]}${d.a === 'слитно' ? '' : ' '}${p[2]}</em>${p[3]}` : ''; },
  check(d) {
    if (!d.t || !cut(d.t)) return 'нет пометки (не) или (ни): ' + d.t;
    if ((d.t.match(/\(/g) || []).length !== 1) return 'должна быть одна пометка: ' + d.t;
    return SIDES.includes(d.a) ? null : 'ответ должен быть «слитно» или «раздельно»: ' + d.t;
  },
  css: `
.sw{position:relative;height:100%;min-height:430px;max-width:860px;margin:auto;display:flex;flex-direction:column;padding:0 12px calc(10px + env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none}
.sw-note{flex:none;min-height:78px;padding:8px 8px 4px;display:flex;flex-direction:column;justify-content:center;text-align:center;font-size:16px;line-height:1.3;color:var(--soft);max-width:620px;margin:0 auto;text-wrap:balance}
.sw-note b{color:var(--wine);font-size:20px;font-weight:900;line-height:1.25}
.sw-deck{flex:1;position:relative;min-height:176px;z-index:2}
.sw-card,.sw-back{position:absolute;inset:0;margin:auto;width:min(86%,460px);height:min(100% - 18px,270px);border-radius:24px;background:#fff}
.sw-back{background:#F8D9D3;border:3px solid #F3B7B4}
.sw-back.a{transform:translateY(9px) rotate(2.2deg)}.sw-back.b{transform:translateY(7px) rotate(-2.600deg);background:#FBE6DF}
.sw-card{display:grid;place-items:center;padding:20px 18px;text-align:center;font-weight:800;font-size:var(--fs,24px);line-height:1.38;cursor:grab;touch-action:none;box-shadow:0 8px 22px rgba(67,19,34,.16);will-change:transform;border:3px solid #fff;overflow:hidden}
.sw-card.hold{cursor:grabbing}
.sw-card p{text-wrap:balance;pointer-events:none}
.sw-x{white-space:nowrap;color:var(--wine);font-weight:900}
.sw-x i{display:inline-block;font-style:normal;overflow:hidden;vertical-align:bottom;width:calc(var(--b,1)*.36em);opacity:var(--b,1)}
.sw-x span{display:inline-block;margin-right:calc(var(--g,0)*1em)}
.sw-x.set{color:#fff;background:var(--wine);border-radius:.3em;padding:.04em .28em}
.sw-x.set span,.sw-x.set i{transition:margin .35s var(--ease),width .35s var(--ease),opacity .2s}
.sw-time{position:absolute;left:24px;right:24px;top:9px;height:6px;border-radius:4px;background:#F6D9D3;overflow:hidden}
.sw-time u{display:block;height:100%;background:#E9A23B;transform-origin:left;border-radius:4px}
.sw-foot{flex:none;display:flex;align-items:flex-end;justify-content:space-between;gap:6px;height:min(168px,27vh);min-height:132px;position:relative;z-index:1}
.sw-foot>img{width:auto;height:min(100%,150px);max-width:calc(100% - 232px);object-fit:contain;object-position:bottom;transition:transform .25s var(--ease)}
.sw-foot>img.hop{animation:swhop .55s var(--ease)}
@keyframes swhop{35%{transform:translateY(-20px) scale(1.04)}}
.sw-tray{position:relative;flex:none;width:112px;height:126px;padding:0;color:#fff;font-weight:800;font-size:17px;transition:transform .18s var(--ease)}
.sw-tray.on{transform:translateY(-5px) scale(1.05)}
.sw-tray:active{transform:scale(.96)}
.sw-tray.no{animation:swno .4s}
@keyframes swno{25%{transform:translateX(-7px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
.sw-box{position:absolute;inset:46px 0 0;border-radius:12px 12px 20px 20px;background:var(--wine);box-shadow:inset 0 -7px 0 var(--deep),0 6px 14px rgba(67,19,34,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding-bottom:7px}
.sw-box::before{content:"";position:absolute;left:-4px;right:-4px;top:-5px;height:12px;border-radius:7px;background:var(--deep)}
.sw-tray.on .sw-box::before{background:#E9A23B}
.sw-paw{width:34px;height:34px;color:#F3B7B4}
.sw-pile{position:absolute;left:14px;right:14px;top:0;height:50px}
.sw-pile s{position:absolute;left:0;right:0;bottom:-18px;height:56px;border-radius:9px;background:#fff;border:2px solid #F3B7B4}
@media(min-width:640px){.sw-tray{width:190px;height:146px;font-size:20px}.sw-pile{left:34px;right:34px;height:60px}.sw-box{inset:54px 0 0}.sw-foot>img{max-width:200px}.sw-foot{justify-content:center;gap:56px}}
@media(max-height:640px){.sw-note{min-height:66px}.sw-foot{height:134px}.sw-tray{height:118px}.sw-box{inset:40px 0 0}}
@media(max-height:460px){.sw{min-height:280px}.sw-note{min-height:44px;padding:2px 8px}.sw-deck{min-height:120px}.sw-foot{height:92px;min-height:92px}.sw-tray{height:88px}.sw-box{inset:24px 0 0}.sw-paw{display:none}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - (1 - t) ** 3;
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, el = {}, bits = [], timers = [], limit = 0, left = 0, live = false;
    let card = null, drag = null, fly = null, back = 0, tableY = 0;                     // card: положение верхней карточки
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5); W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); place();
    }
    const place = () => { if (el.foot) tableY = el.foot.getBoundingClientRect().top + 62 - canvas.getBoundingClientRect().top; };
    function begin() {
      stop(); bits = [];
      const tray = (side, name) => `<button type="button" class="sw-tray" data-side="${side}"><span class="sw-pile"></span><span class="sw-box">${paw}<span>${name}</span></span></button>`;
      layer.innerHTML = `<div class="sw"><div class="sw-note" aria-live="polite"></div><div class="sw-deck"><div class="sw-back a"></div><div class="sw-back b"></div><div class="sw-card"></div></div><div class="sw-foot">${tray('раздельно', 'Раздельно')}<img src="${api.img('think')}" alt="">${tray('слитно', 'Слитно')}</div></div>`;
      const $ = s => layer.querySelector(s);
      el = { note: $('.sw-note'), deck: $('.sw-deck'), card: $('.sw-card'), foot: $('.sw-foot'), owl: $('.sw-foot>img'), no: $('[data-side=раздельно]'), yes: $('[data-side=слитно]') };
      [el.no, el.yes].forEach(b => { b.onclick = () => choose(b.dataset.side); });
      el.card.addEventListener('pointerdown', down); el.card.addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(n => el.card.addEventListener(n, up));
      ['think', 'joy', 'wave'].forEach(n => { new Image().src = api.img(n); });
      prev = 0; raf = requestAnimationFrame(tick);
      requestAnimationFrame(resize);
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; el = {}; q = null; live = false; card = drag = fly = null; }

    function ask(n) {
      q = n; drag = fly = null; back = 0; live = true;
      const [a, ne, word, z] = cut(q.data.t), len = q.data.t.length, big = innerWidth > 800 ? 1.22 : 1;
      const base = (len > 90 ? 20 : len > 60 ? 22 : len > 36 ? 25 : 28) * big, room = (el.card.clientWidth || 300) - 40;      // длинное слово должно влезть и раздвинутым
      el.card.style.setProperty('--fs', Math.max(17, Math.min(base, room / ((ne + word).length * .6 + 1))).toFixed(1) + 'px');
      el.card.innerHTML = `<p>${a}<span class="sw-x"><i>(</i><span>${ne}<i>)</i></span>${word}</span>${z}</p>`;
      el.word = el.card.querySelector('.sw-x'); el.card.style.visibility = '';
      limit = q.level === 2 && !api.calm ? 16 + len / 15 : 0; left = limit;
      if (limit) { el.card.insertAdjacentHTML('beforeend', '<div class="sw-time"><u></u></div>'); el.time = el.card.querySelector('u'); }
      card = { x: 0, y: 10, r: -2.6, s: .95, seed: Math.random() * 6 }; glue(0);
      say(q.index ? '' : MODE.help); mood('think'); [el.no, el.yes].forEach(b => b.classList.remove('on', 'no')); place();
    }
    const say = html => { el.note.innerHTML = html; };
    const mood = n => { const s = api.img(n); if (el.owl.getAttribute('src') !== s) el.owl.src = s; };
    /* p от −1 (НЕ отъехало) до 1 (НЕ вплотную) */
    function glue(p) { el.word.style.setProperty('--b', (1 - Math.abs(p)).toFixed(3)); el.word.style.setProperty('--g', (p < 0 ? -p * .42 : 0).toFixed(3)); }

    function down(e) { if (!live || back) return; drag = { x: e.clientX, y: e.clientY, t: performance.now() }; el.card.setPointerCapture(e.pointerId); el.card.classList.add('hold'); }
    function move(e) { if (!drag || !live) return; card.x = e.clientX - drag.x; card.y = (e.clientY - drag.y) * .35; }
    function up(e) {
      if (!drag) return; const fast = Math.abs(card.x) / Math.max(60, performance.now() - drag.t) > .5; drag = null; el.card.classList.remove('hold');
      if (live && e.type === 'pointerup' && (Math.abs(card.x) > 84 || fast && Math.abs(card.x) > 34)) choose(card.x > 0 ? 'слитно' : 'раздельно');
    }
    function key(k) {
      if (!live) return false;
      if (k === 'arrowleft' || k === '1') choose('раздельно'); else if (k === 'arrowright' || k === '2') choose('слитно'); else return false;
      return true;
    }

    /* карточка уходит в стопку, а при ошибке отскакивает назад и показывает, как надо */
    function choose(side) {
      if (!live || !q || back) return;
      live = false; drag = null; el.card.classList.remove('hold');
      const tray = side === 'слитно' ? el.yes : el.no, ok = side === q.data.a, t = tray.getBoundingClientRect(), d = el.deck.getBoundingClientRect();
      tray.classList.add('on');
      fly = { t: 0, ok, side, tray, x0: card.x, y0: card.y, r0: card.r, s0: card.s, x1: t.left + t.width / 2 - d.left - d.width / 2, y1: t.top + 34 - d.top - d.height / 2, s1: t.width * .74 / el.card.offsetWidth, p0: clamp(card.x / 110, -1, 1), p1: side === 'слитно' ? 1 : -1 };
      fly.dur = api.calm ? .3 : ok ? .55 : .3;
      if (!ok) { fly.x1 *= .62; fly.y1 *= .45; fly.s1 = .8; }
    }
    function land() {
      const f = fly; fly = null; f.tray.classList.remove('on');
      const ok = api.mark(f.ok), sign = q.data.a === 'слитно' ? 1 : -1;
      if (ok) {
        const pile = f.tray.querySelector('.sw-pile'), n = pile.children.length, s = document.createElement('s');
        s.style.transform = `translateY(${-Math.min(n, 7) * 3.4}px) rotate(${(Math.random() * 10 - 5).toFixed(1)}deg)`; if (n < 12) pile.append(s);
        el.card.style.visibility = 'hidden'; mood('joy'); el.owl.classList.remove('hop'); void el.owl.offsetWidth; el.owl.classList.add('hop');
        const b = f.tray.getBoundingClientRect(), o = canvas.getBoundingClientRect(); party(b.left + b.width / 2 - o.left, b.top - o.top + 20);
        const p = cut(q.data.t); say(`<b>${p[1].toLowerCase()}${sign > 0 ? '' : ' '}${p[2]}</b><span>${q.data.h}</span>`);
        api.done(2100);
      } else {
        f.tray.classList.add('no'); mood('wave'); card.home = true;
        later(() => { if (!el.word) return; el.word.classList.add('set'); glue(sign); }, 330);
        later(() => api.done(), 950);
      }
    }
    function party(x, y) {
      if (api.calm) return; const col = ['#E9A23B', '#A3203F', '#F3B7B4', '#86A570', '#F0A070'];
      for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = 190 + Math.random() * 260; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: Math.random() * 12 - 6, r: 3.5 + Math.random() * 4, t: 0, col: col[i % 5] }); }
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (card && el.card) step(dt);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.a += b.va * dt; }); bits = bits.filter(b => b.t < 1.1);
      draw(); raf = requestAnimationFrame(tick);
    }
    function step(dt) {
      if (fly) {
        fly.t += dt; const f = fly, k = Math.min(1, f.t / f.dur), e = ease(k);
        card.x = f.x0 + (f.x1 - f.x0) * e; card.y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * (f.ok ? 34 : 8);
        card.s = f.s0 + (f.s1 - f.s0) * e; card.r = f.r0 + (f.p1 * 9 - f.r0) * e; glue(f.p0 + (f.p1 - f.p0) * Math.min(1, k * 2.4));
        if (k >= 1) land();
      } else if (back) {                                            // время вышло: карточка ныряет под колоду и возвращается
        back += dt; const k = Math.min(1, back / .8); card.y = Math.sin(k * Math.PI) * el.deck.offsetHeight * .5; card.s = 1 - Math.sin(k * Math.PI) * .14; card.r = Math.sin(k * Math.PI * 2) * 5; el.card.style.opacity = 1 - Math.sin(k * Math.PI) * .7;
        if (k >= 1) { back = 0; left = limit; el.card.style.opacity = ''; }
      } else {
        const idle = live && q.level && !api.calm ? Math.sin(time * 1.6 + card.seed) * q.level * .9 : 0, want = drag ? clamp(card.x / 11, -13, 13) : idle, v = Math.min(1, dt * 11);
        if (!drag) { card.x -= card.x * v; card.y -= card.y * v; }
        card.r += (want - card.r) * Math.min(1, dt * 16); card.s += ((drag ? 1.03 : 1) - card.s) * v;
        if (live) { const p = clamp(card.x / 110, -1, 1); glue(Math.abs(p) < .04 ? 0 : p); el.yes.classList.toggle('on', p > .4); el.no.classList.toggle('on', p < -.4); }
        if (limit && live && !drag) { left -= dt; if (left <= 0) { back = .001; say('Карточка вернулась в колоду. Попробуй ещё раз, без штрафа'); } }
      }
      if (limit && el.time) el.time.style.transform = `scaleX(${clamp(left / limit, 0, 1)})`;
      const lift = Math.min(1, Math.abs(card.x) / 120);
      el.card.style.transform = `translate(${card.x.toFixed(1)}px,${card.y.toFixed(1)}px) rotate(${card.r.toFixed(2)}deg) scale(${card.s.toFixed(3)})`;
      el.card.style.boxShadow = `${(-card.x * .08).toFixed(0)}px ${8 + lift * 16}px ${22 + lift * 22}px rgba(67,19,34,${(.16 + lift * .1).toFixed(2)})`;
    }

    /* ---------- комната: флажки, стол, полки на широком экране ---------- */
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FDF8EF'); g.addColorStop(.6, '#FCEDE5'); g.addColorStop(1, '#F8DAD1'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const y0 = api.top() + (el.note ? el.note.offsetHeight : 78) + 14, col = ['#F3B7B4', '#F6D9A8', '#CBDCBB', '#F8CDB6'], sag = Math.min(46, W * .07), n = Math.max(9, Math.round(W / 62));
      const line = u => y0 + Math.sin(u * Math.PI) * sag - 22; c.strokeStyle = '#E7B9AE'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(W * i / 40, line(i / 40)); c.stroke();
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = W * u, y = line(u), s = api.calm ? 0 : Math.sin(time * 1.3 + i) * 2.5; c.fillStyle = col[i % 4]; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.lineTo(x + s, y + 25); c.fill(); }
      if (W > 1020) [-1, 1].forEach(s => { for (let k = 0; k < 2; k++) books(W / 2 + s * Math.min(W * .4, 560), y0 + 140 + k * 150, s + k); });
      const y = tableY || H * .82; c.fillStyle = '#D9A98E'; c.beginPath(); c.ellipse(W / 2, y + H * .5, Math.max(W * .78, 560), H * .5, 0, 0, 7); c.fill();
      c.fillStyle = '#E8C1A8'; c.beginPath(); c.ellipse(W / 2, y + H * .5 + 9, Math.max(W * .78, 560), H * .5, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(124,74,52,.12)'; c.lineWidth = 3; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(W / 2, y + H * .5 + i * 34, Math.max(W * .78, 560), H * .5, 0, Math.PI, 0); c.stroke(); }
      bits.forEach(b => { c.save(); c.globalAlpha = Math.min(1, 2.2 - b.t * 2); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col; c.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); c.restore(); });
    }
    function books(x, y, k) {
      const w = 190; c.fillStyle = '#C08A68'; c.fillRect(x - w / 2, y, w, 11); c.fillStyle = 'rgba(67,19,34,.08)'; c.fillRect(x - w / 2 + 8, y + 11, w - 16, 6);
      const cs = ['#E8B4AE', '#EBC98F', '#BCCFA9', '#C98F86', '#F0C3AE']; let bx = x - w / 2 + 14;
      for (let i = 0; i < 7; i++) { const bw = 15 + (i * 7 + k * 5 + 10) % 9, bh = 52 + (i * 13 + k * 9 + 20) % 26; c.fillStyle = cs[(i + k + 5) % 5]; c.fillRect(bx, y - bh, bw, bh); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(bx, y - bh + 9, bw, 4); bx += bw + 3; }
    }

    return { begin, ask, stop, key, resize, auto: ok => choose(ok === (q.data.a === 'слитно') ? 'слитно' : 'раздельно') };
  }
};
})();
