/* Режим «Запятые-зёрнышки»: предложение лежит на грядке, совёнок бросает зёрнышки-запятые в лунки между словами.
   В тексте задания:  ^  лунка, где запятая нужна,  _  лунка-обманка. Остальные знаки уже стоят. */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const need = d => [...d.s.matchAll(/[\^_]/g)].map(m => m[0] === '^');
const plural = n => ['одной', 'одной', 'двух', 'трёх', 'четырёх', 'пяти', 'шести'][n] || n;

window.MODE = {
  help: 'Нажми на лунку, чтобы посадить запятую',
  mapHint: 'Выбери грядку и посади запятые',
  dom: true,
  icon(done) {
    const at = [[34, 50], [59, 34], [84, 50]];
    const flower = (x, y, on, i) => on
      ? `<path d="M${x} 84C${x - 3} ${y + 26} ${x + 3} ${y + 18} ${x} ${y}" fill="none" stroke="#5F7F4C" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${x + Math.cos(k * 1.257 - 1.57) * 9}" cy="${y + Math.sin(k * 1.257 - 1.57) * 9}" r="7.500" fill="${['#A3203F', '#E9A23B', '#F0A070'][i]}"/>`).join('')}<circle cx="${x}" cy="${y}" r="5.500" fill="#FFF6E4"/>`
      : `<path d="M${x} 84v-14" stroke="#86A570" stroke-width="4" stroke-linecap="round"/><path d="M${x} 74c-9 1-13-4-14-10 8-1 13 3 14 10zM${x} 72c8 0 12-5 12-10-7 0-12 4-12 10z" fill="#B5CBA2"/>`;
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="44" ry="5" fill="#F3DCD2"/>${at.map(([x, y], i) => flower(x, y, done[i], i)).join('')}<path d="M14 88c0-6 6-9 12-9h66c6 0 12 3 12 9v10H14z" fill="#8A5B3F"/><path d="M14 92h90v12a4 4 0 01-4 4H18a4 4 0 01-4-4z" fill="#C49A78"/><path d="M14 99h90" stroke="#A9785A" stroke-width="2.500"/></svg>`;
  },
  prompt: () => '',
  solution: d => esc(d.s).replace(/_/g, '').replace(/\^/g, '<em>,</em>'),
  check(d) {
    if (!d.s || !d.h) return 'нет текста или подсказки';
    if (need(d).length < 2) return 'мало лунок: ' + d.s;
    if (/[\^_](?! )|[\^_,;:] *[\^_]| {2}|[,;:][\^_]| [\^_]/.test(d.s)) return 'метка стоит не там: ' + d.s;
    if (!/[.!?»]$/.test(d.s)) return 'нет точки: ' + d.s;
    return null;
  },
  css: `
  .sd{min-height:100%;display:flex;flex-direction:column;max-width:860px;margin:auto;padding:6px 12px calc(12px + env(safe-area-inset-bottom))}
  .sd-mid{margin:auto 0;width:100%}
  .sd-bed{position:relative;border:7px solid #C49A78;border-bottom-width:12px;border-radius:20px;background:#FFFBF3;box-shadow:0 2px 0 #A9785A,0 12px 26px rgba(94,56,36,.18);animation:sdIn .4s var(--ease)}
  @keyframes sdIn{from{transform:translateY(26px);opacity:0}}
  .sd-text{--lh:58px;margin:0;padding:0 12px 0 14px;font-weight:800;font-size:var(--fs,20px);line-height:calc(var(--lh) - 16px);border-radius:12px;overflow:hidden;
    background:repeating-linear-gradient(#FFFBF3 0 calc(var(--lh) - 17px),#8A5B3F calc(var(--lh) - 17px) calc(var(--lh) - 14px),#A9785A calc(var(--lh) - 14px) calc(var(--lh) - 5px),#FFFBF3 calc(var(--lh) - 5px) var(--lh))}
  .sd-text .w{display:inline-block;height:var(--lh);white-space:nowrap;vertical-align:top}
  .sd-hole{position:relative;display:inline-block;width:30px;height:var(--lh);vertical-align:top;padding:0;margin:0 -3px 0 0;border-radius:12px}
  .sd-hole::before{content:"";position:absolute;inset:0 -8px}
  .sd-hole svg{position:absolute;left:0;bottom:3px;width:30px;height:54px;overflow:visible;pointer-events:none}
  .sd-hole .pit{fill:#5E3824}.sd-hole .rim{fill:none;stroke:#F3D9BF;stroke-width:2}
  .sd-hole.cur .rim{stroke:#A3203F;stroke-width:3}
  .sd-hole .com,.sd-hole .spr,.sd-hole .stem,.sd-hole .flo,.sd-hole .miss{opacity:0}
  .sd-hole.in .com{opacity:1;animation:sdPop .25s .2s var(--ease) backwards}
  .sd-hole.in .spr{opacity:1;transform-origin:15px 46px;animation:sdGrow .3s .24s var(--ease) backwards}
  @keyframes sdPop{from{transform:translateY(-12px);opacity:0}}
  @keyframes sdGrow{from{transform:scaleY(0)}}
  .sd-hole.good .stem{opacity:1;stroke-dasharray:60;animation:sdStem .5s var(--ease) backwards}
  @keyframes sdStem{from{stroke-dashoffset:60}}
  .sd-hole.good .flo{opacity:1;transform-origin:15px 7px;animation:sdFlo .5s .3s var(--ease) backwards}
  @keyframes sdFlo{from{transform:scale(0) rotate(-120deg)}}
  .sd-hole.bad .com{opacity:1;fill:#B7A3A5;animation:sdFall .6s ease-in forwards}
  .sd-hole.bad .spr{filter:grayscale(1);transform:rotate(64deg);transform-origin:15px 46px;transition:transform .5s}
  @keyframes sdFall{60%{transform:translate(2px,6px) rotate(30deg);opacity:.8}to{transform:translate(3px,14px) rotate(60deg);opacity:0}}
  .sd-hole.lost .miss{opacity:1;animation:sdPop .4s var(--ease),sdBeat .6s .4s 2}
  .sd-hole.lost .rim{stroke:#E9A23B;stroke-width:3.500}
  @keyframes sdBeat{50%{transform:translateY(-4px)}}
  .sd-tip{min-height:52px;max-width:640px;margin:10px auto 0;padding:5px 16px;text-align:center;font-size:16px;line-height:1.3;color:var(--ink);display:flex;align-items:center;justify-content:center}
  .sd-tip span{background:rgba(255,251,243,.92);border-radius:14px;padding:5px 14px}
  .sd-tip span:empty{display:none}
  .sd-tip.ok span{background:#EAF2DF;animation:sdIn .3s var(--ease)}
  .sd-foot{flex:none;height:104px;display:flex;align-items:center;justify-content:flex-end;padding-left:118px}
  .sd-foot .btn{width:100%;max-width:250px}
  @media(min-width:700px){.sd-text{--lh:68px}.sd-hole,.sd-hole svg{width:34px}.sd-foot{justify-content:center;padding-left:0}}
  @media(max-height:620px){.sd-foot{height:88px}.sd-tip{margin-top:4px;min-height:46px}.sd-text{--lh:54px}.sd-hole svg{height:51px}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, holes = [], right = [], on = [], cur = -1, state = '', limit = 0, left = 0, timers = [], dusk = 0, grown = 0;
    let seeds = [], bits = [];
    const owl = { pose: 'think', hop: 0, toss: 0 };
    const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
    const puffs = Array.from({ length: 6 }, (_, i) => ({ x: rnd(i), y: rnd(i + 20), s: .5 + rnd(i + 40) * .7 }));
    const later = (f, ms) => timers.push(setTimeout(f, ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      size();
    }
    function size() {
      const t = L.querySelector('.sd-text'); if (!t || !q) return;
      const n = q.data.s.length, big = innerWidth > 800;
      t.style.setProperty('--fs', (big ? (n > 130 ? 23 : 26) : n > 115 ? 18 : n > 80 ? 19 : 21) + 'px');
    }
    const ground = () => H - 46, ox = () => W < 700 ? 64 : W / 2 - Math.min(W * .4, 330), owlH = () => H < 620 ? 88 : W < 700 ? 104 : 132;

    function begin() { clear(); resize(); seeds = []; bits = []; grown = 0; dusk = 0; owl.pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; holes = []; q = null; state = ''; }
    function stop() { cancelAnimationFrame(raf); clear(); }

    const art = `<svg viewBox="0 0 30 54" aria-hidden="true"><ellipse class="pit" cx="15" cy="45" rx="10" ry="4.200"/><ellipse class="rim" cx="15" cy="45" rx="11.500" ry="5.500"/>
      <path class="stem" d="M15 45C12 34 18 22 15 8" fill="none" stroke="#5F7F4C" stroke-width="3" stroke-linecap="round"/>
      <path class="spr" d="M15 46c-1-6-5-9-11-9 0 6 5 9 11 9zM15 46c1-5 5-7 10-7 0 5-5 8-10 7z" fill="#86A570"/>
      <path class="com" d="M11 24a4.600 4.600 0 119 1.200c0 5-3 8.800-7.500 11l-1.400-2.200c2.700-1.500 4-3.200 4.200-5-2.400.2-4.300-2-4.300-5z" fill="#A3203F"/>
      <path class="miss" d="M11 24a4.600 4.600 0 119 1.200c0 5-3 8.800-7.500 11l-1.400-2.200c2.700-1.500 4-3.200 4.200-5-2.400.2-4.300-2-4.300-5z" fill="#E9A23B" stroke="#7C1631" stroke-width="1.500"/>
      <g class="flo"></g></svg>`;
    const bloom = i => { const col = ['#A3203F', '#E9A23B', '#F0A070', '#6B2A55'][i % 4]; return [0, 1, 2, 3, 4].map(k => `<circle cx="${(15 + Math.cos(k * 1.257 - 1.57) * 6.2).toFixed(1)}" cy="${(7 + Math.sin(k * 1.257 - 1.57) * 6.2).toFixed(1)}" r="5" fill="${col}"/>`).join('') + '<circle cx="15" cy="7" r="3.600" fill="#FFF6E4"/>'; };

    function ask(n) {
      timers.forEach(clearTimeout); timers = [];
      q = n; right = need(n.data); on = right.map(() => false); cur = -1; state = 'play'; owl.pose = 'think';
      let i = 0;
      const html = n.data.s.split(' ').map(w => {
        const m = /[\^_]$/.test(w), word = esc(m ? w.slice(0, -1) : w);
        return `<span class="w">${word}${m ? `<button type="button" class="sd-hole" data-i="${i++}" aria-pressed="false" aria-label="Запятая после слова ${word}">${art}</button>` : ''}</span>`;
      }).join(' ');
      L.innerHTML = `<div class="sd"><div class="sd-mid"><div class="sd-bed"><p class="sd-text">${html}</p></div><p class="sd-tip" aria-live="polite"><span></span></p></div><div class="sd-foot"><button type="button" class="btn sd-done"></button></div></div>`;
      L.scrollTop = 0; size();
      holes = [...L.querySelectorAll('.sd-hole')];
      holes.forEach((h, k) => { h.onclick = () => toggle(k); });
      L.querySelector('.sd-done').onclick = submit;
      limit = n.level === 2 && !api.calm ? 25 + n.data.s.length / 6 : 0; left = limit;
      tip(n.level === 0 ? `Запятых здесь не больше ${plural(right.filter(Boolean).length)}` : n.index ? '' : MODE.help);
      label();
    }
    function tip(t, cls) { const p = L.querySelector('.sd-tip'); if (!p) return; p.className = 'sd-tip ' + (cls || ''); p.firstChild.textContent = t; }
    function label() { const b = L.querySelector('.sd-done'); if (b) b.textContent = on.some(Boolean) ? 'Готово' : 'Запятых нет'; }

    function toggle(k) {
      if (state !== 'play' || api.isBusy()) return;
      on[k] = !on[k]; const h = holes[k];
      h.classList.toggle('in', on[k]); h.setAttribute('aria-pressed', on[k]);
      if (on[k] && !api.calm) {
        const r = h.getBoundingClientRect(), z = canvas.getBoundingClientRect();
        seeds.push({ x0: ox() + 22, y0: ground() - owlH() * .5, x1: r.left - z.left + 15, y1: r.bottom - z.top - 14, t: 0 }); owl.toss = 1;
      }
      label();
    }
    function submit() {
      if (state !== 'play' || api.isBusy()) return;
      state = 'shown'; mark(-1);
      const ok = on.every((x, i) => x === right[i]);
      api.mark(ok);
      holes.forEach((h, i) => {
        h.tabIndex = -1;
        if (on[i] && right[i]) { h.querySelector('.flo').innerHTML = bloom(i + q.index); later(() => { h.classList.add('good'); petals(h); }, i * 90); }
        else if (on[i]) h.classList.add('bad');
        else if (right[i]) h.classList.add('lost');
      });
      L.querySelector('.sd-done').style.visibility = 'hidden';
      if (ok) { owl.pose = 'joy'; owl.hop = 1; grown++; tip(q.data.h, 'ok'); later(() => api.done(Math.max(1500, q.data.h.length * 26)), 700); }
      else { owl.pose = 'wave'; later(() => api.done(), 1500); }
    }
    function timeout() {                                           // солнце село: то же задание ещё раз, без штрафа
      on = on.map(() => false); holes.forEach(h => { h.classList.remove('in'); h.setAttribute('aria-pressed', 'false'); });
      left = limit; label(); tip('Солнце село. Новый день, то же предложение');
    }
    function petals(h) {
      if (api.calm) return;
      const r = h.getBoundingClientRect(), z = canvas.getBoundingClientRect();
      for (let i = 0; i < 12; i++) bits.push({ x: r.left - z.left + 15, y: r.top - z.top + 8, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 130, a: Math.random() * 6, t: 0, col: ['#F3B7B4', '#E9A23B', '#A3203F', '#86A570'][i % 4] });
    }
    function mark(k) { cur = k; holes.forEach((h, i) => h.classList.toggle('cur', i === k)); if (k >= 0) holes[k].scrollIntoView({ block: 'nearest' }); }
    function key(k) {
      if (state !== 'play') return false;
      if (k === 'arrowright') mark(Math.min(holes.length - 1, cur + 1));
      else if (k === 'arrowleft') mark(Math.max(0, cur - 1));
      else if (k === ' ' || k === ',') { if (cur < 0) return false; toggle(cur); }
      else if (k === 'enter') submit();
      else return false;
      return true;
    }
    function auto(ok) {
      const want = right.slice(); if (!ok) want[0] = !want[0];
      want.forEach((x, i) => { if (x !== on[i]) holes[i].click(); });
      later(() => L.querySelector('.sd-done').click(), 420);
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && state === 'play' && !document.hidden) { left -= dt; if (left <= 0) timeout(); }
      const late = limit && state ? 1 - left / limit : 0; dusk += (late - dusk) * Math.min(1, dt * 2.5);
      owl.hop = Math.max(0, owl.hop - dt * 1.1); owl.toss = Math.max(0, owl.toss - dt * 4);
      seeds.forEach(s => { s.t += dt / .34; }); seeds = seeds.filter(s => s.t < 1);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt; b.a += dt * 4; }); bits = bits.filter(b => b.t < 1);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.6, `rgb(252,${238 - dusk * 26 | 0},${226 - dusk * 34 | 0})`); g.addColorStop(1, `rgb(${247 - dusk * 4 | 0},${226 - dusk * 34 | 0},${206 - dusk * 30 | 0})`);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const top = api.top(), hy = H - Math.max(150, H * .25);
      const sx = limit ? W * (.2 + .62 * dusk) : W * .82, y0 = top + (hy - top) * .16, sunY = limit ? y0 + (hy + 40 - y0) * dusk * dusk : y0 + 10;
      c.fillStyle = 'rgba(233,162,59,.16)'; c.beginPath(); c.arc(sx, sunY, 58, 0, 7); c.fill();
      c.fillStyle = `rgb(${240 - dusk * 4 | 0},${184 - dusk * 34 | 0},${94 - dusk * 12 | 0})`; c.beginPath(); c.arc(sx, sunY, 36, 0, 7); c.fill();
      puffs.forEach(k => { const span = W + 220; cloud(((k.x * span + time * (api.calm ? 0 : 5) * k.s) % span) - 110, top + 14 + k.y * (hy - top) * .7, k.s); });
      hill(hy + 34, 26, 230, '#E3E7CB', 0); hill(hy + 62, 20, 170, '#C9D7AE', 2);
      const gy = ground() - 18;
      c.fillStyle = '#9DBB86'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy + 10); c.quadraticCurveTo(W / 2, gy - 12, W, gy + 10); c.lineTo(W, H); c.fill();
      c.fillStyle = '#86A570'; c.fillRect(0, H - 24, W, 24);
      garden(gy);
      if (q && q.level) butterflies(hy);
      owlet();
      seeds.forEach(s => { const t = s.t, x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * t - Math.sin(t * Math.PI) * 70; seed(x, y, t * 7, 1); });
      bits.forEach(b => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = 1 - b.t; c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 7, 4, 0, 0, 7); c.fill(); c.restore(); });
    }
    function seed(x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#A3203F'; c.beginPath(); c.arc(0, -3, 6, 0, 7); c.fill(); c.beginPath(); c.moveTo(5.8, -4); c.quadraticCurveTo(7, 6, -4, 11); c.quadraticCurveTo(1, 4, -1, 0); c.fill(); c.restore(); }
    function cloud(x, y, s) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x, y, 20 * s, 0, 7); c.arc(x + 26 * s, y - 10 * s, 26 * s, 0, 7); c.arc(x + 56 * s, y, 20 * s, 0, 7); c.rect(x, y, 56 * s, 20 * s); c.fill(); }
    function hill(y, amp, len, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 14; x += 14) c.lineTo(x, y - Math.sin(x / len + ph) * amp); c.lineTo(W, H); c.fill(); }
    function garden(gy) {                                          // луг зарастает цветами по ходу раунда
      const all = Math.round(Math.min(46, W / 14)), n = Math.round(all * Math.min(1, api.progress()));
      for (let i = 0; i < n; i++) {
        const x = (rnd(i + 3) * .98 + .01) * W, y = gy + 12 + rnd(i + 60) * 26, h = 14 + rnd(i + 90) * 12, sw = api.calm ? 0 : Math.sin(time * 1.6 + i) * 2;
        c.strokeStyle = '#5F7F4C'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * .6, x + sw, y - h); c.stroke();
        c.fillStyle = ['#A3203F', '#E9A23B', '#F0A070', '#FDF8EF', '#F3B7B4'][i % 5]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + sw + Math.cos(k * 1.257) * 4, y - h + Math.sin(k * 1.257) * 4, 3.2, 0, 7); c.fill(); }
        c.fillStyle = '#7C1631'; c.beginPath(); c.arc(x + sw, y - h, 2, 0, 7); c.fill();
      }
    }
    function butterflies(hy) {
      for (let i = 0; i < 2; i++) {
        const t = api.calm ? i * 3 : time * .35 + i * 3, x = W * (.5 + .44 * Math.sin(t + i)), y = hy + 20 + Math.sin(t * 2.3 + i) * 34, f = api.calm ? .8 : .35 + .65 * Math.abs(Math.sin(time * 9 + i));
        c.fillStyle = ['#F0A070', '#A3203F'][i];
        [-1, 1].forEach(d => { c.beginPath(); c.ellipse(x + d * 6 * f, y - 3, 7 * f, 8, d * .5, 0, 7); c.ellipse(x + d * 5 * f, y + 6, 5 * f, 5, 0, 0, 7); c.fill(); });
        c.fillStyle = '#431322'; c.beginPath(); c.ellipse(x, y, 1.800, 8, 0, 0, 7); c.fill();
      }
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = owlH(), w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.4) * .012, jump = api.calm ? 0 : Math.abs(Math.sin((1 - owl.hop) * Math.PI * 2)) * owl.hop * 30;
      c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(ox(), ground() + 3, w * .4, 6, 0, 0, 7); c.fill();
      c.save(); c.translate(ox(), ground() + 4 - jump); c.rotate(owl.toss * .1); c.scale(1 - b, 1 + b); c.drawImage(p, -w / 2, -h, w, h);
      c.translate(w * .42, -h * .2);                               // мешочек с зёрнышками
      c.fillStyle = '#C49A78'; c.beginPath(); c.moveTo(-11, -13); c.bezierCurveTo(-24, 4, -17, 18, 0, 18); c.bezierCurveTo(17, 18, 24, 4, 11, -13); c.fill();
      c.fillStyle = '#8A5B3F'; c.beginPath(); c.ellipse(0, -13, 12, 4.500, 0, 0, 7); c.fill();
      c.restore();
      c.save(); c.translate(ox() + w * .42, ground() + 4 - jump - h * .2); seed(0, 3, 0, .8); c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
