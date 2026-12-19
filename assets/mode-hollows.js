/* Режим «Совы в дуплах»: совята держат таблички с формами слов, нужно найти ту, о которой просят */
(() => {
'use strict';
const word = (t, w) => t.replace('*', `<b>${w}</b>`);
const stem = s => (s.match(/[А-ЯЁ]{3,}/) || [''])[0].replace(/Ё/g, 'Е').slice(0, 4);
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const COLORS = [['#F0B0AE', '#D98B8E'], ['#EBA78A', '#D0805F'], ['#E6BE8C', '#C99655'], ['#D59FB4', '#B4748F'], ['#C9A48F', '#A67B64'], ['#B9C7A0', '#8DA172']];

/* совёнок в дупле; n нужен, чтобы имена масок не повторялись */
const nest = ([a, b], n) => `<svg class="hl-nest" viewBox="0 0 160 122" aria-hidden="true">
<defs><clipPath id="hlc${n}"><path d="M22 66V-60H138V66A58 50 0 0122 66Z"/></clipPath></defs>
<ellipse cx="80" cy="66" rx="69" ry="55" fill="#8A5B3F"/><path d="M17 50C24 24 50 11 80 11" fill="none" stroke="#B5815E" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="80" cy="66" rx="58" ry="46" fill="#4A2618"/>
<g clip-path="url(#hlc${n})"><g class="hl-owl"><g class="hl-in">
<path d="M42 48L36 18 62 32ZM118 48l6-30-26 14Z" fill="${b}"/>
<path d="M80 24c26 0 42 18 42 44v62H38V68c0-26 16-44 42-44Z" fill="${a}"/>
<path d="M80 92c16 0 26 12 26 38H54c0-26 10-38 26-38Z" fill="#FFF1E2"/>
<path d="M66 112q5 6 9 0M85 112q5 6 9 0" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/>
<path d="M38 78c-9 12-9 30-3 48l13-8c-4-14-3-28-10-40ZM122 78c9 12 9 30 3 48l-13-8c4-14 3-28 10-40Z" fill="${b}"/>
<circle cx="62" cy="62" r="20" fill="#FFF1E2"/><circle cx="98" cy="62" r="20" fill="#FFF1E2"/>
<g class="hl-eyes"><circle cx="63" cy="62" r="11" fill="#431322"/><circle cx="97" cy="62" r="11" fill="#431322"/><circle cx="67" cy="58" r="4" fill="#fff"/><circle cx="101" cy="58" r="4" fill="#fff"/></g>
<g class="hl-smile" fill="none" stroke="#431322" stroke-width="5" stroke-linecap="round"><path d="M53 65q10-12 20 0M87 65q10-12 20 0"/></g>
<path d="M80 69l8 8-8 10-8-10Z" fill="#E9A23B"/><circle cx="46" cy="81" r="6" fill="#E88D90" opacity=".55"/><circle cx="114" cy="81" r="6" fill="#E88D90" opacity=".55"/>
</g></g></g></svg>`;

window.MODE = {
  help: '',
  mapHint: 'Выбери дерево и загляни к совятам',
  dom: true,
  icon(done) {
    const at = [[40, 48], [78, 60], [46, 82]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="40" ry="5" fill="#F3DCD2"/><path d="M26 112c8-6 10-20 8-46C32 44 26 34 18 26l14 4c6-12 46-14 54 0l14-6c-8 10-14 24-15 42-1 24 2 38 10 46-12-1-18-4-22-8-8 6-20 6-28 0-4 4-9 7-19 8z" fill="#B98A69"/><path d="M6 30C2 14 18 2 32 8c8-9 46-9 54 0 14-6 30 6 26 22-8 8-20 8-26 2-12 8-42 8-54 0-6 6-18 6-26-2z" fill="#A9C393"/>${at.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="13" fill="#8A5B3F"/><ellipse cx="${x}" cy="${y}" rx="11.500" ry="9.500" fill="#4A2618"/>${done[i] ? `<path d="M${x - 9} ${y + 6}c0-18 18-18 18 0z" fill="#F0B0AE"/><circle cx="${x - 3.6}" cy="${y - 1}" r="3.200" fill="#fff"/><circle cx="${x + 3.6}" cy="${y - 1}" r="3.200" fill="#fff"/><circle cx="${x - 3.4}" cy="${y - 1}" r="1.700" fill="#431322"/><circle cx="${x + 3.4}" cy="${y - 1}" r="1.700" fill="#431322"/>` : ''}`).join('')}</svg>`;
  },
  prompt: d => d.n ? '<span class="hl-task">Найди табличку <b class="yes">без ошибки</b></span>' : '<span class="hl-task">Найди табличку <b>с ошибкой</b></span>',
  solution: d => d.t.replace('*', d.n ? `<em>${d.y}</em>` : `<s>${d.x}</s> <em>${d.y}</em>`),
  check(d) {
    if (d.t.split('*').length !== 2) return 'нет звёздочки';
    if (!d.y || !!d.x === !!d.n) return 'нужно либо x, либо n';
    const all = [d.y, ...(d.n || [d.x])];
    if (new Set(all).size !== all.length || (d.n && d.n.length !== 2)) return 'варианты';
    if (all.some(w => w !== w.toUpperCase())) return 'слово строчными';
    return null;
  },
  css: `
.hl-task{display:inline-block;font-size:clamp(18px,5.200vw,30px);line-height:1.35}
.hl-task b{display:inline-block;background:#A3203F;color:#fff;border-radius:.45em;padding:0 .4em;font-weight:800;white-space:nowrap}
.hl-task b.yes{background:#4F7040}
.right s,.errs s{color:#A87682;font-weight:700;text-decoration-thickness:2px}
.hl-tree{min-height:100%;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;padding:2px 0 calc(8px + env(safe-area-inset-bottom));overflow:hidden;transition:transform .3s}
.hl-row{display:flex;justify-content:center;width:min(900px,100%);padding:0 7px;gap:4px;flex:none}
.hl-cell{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:50%;max-width:250px;min-width:0;padding:0;border-radius:22px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.hl-nest{height:var(--hh,90px);width:auto;aspect-ratio:160/122;max-width:100%;overflow:visible;display:block}
.hl-owl{transform:translateY(112px);transition:transform .5s cubic-bezier(.3,1.350,.5,1)}
.hl-cell.in .hl-owl{transform:none}
.hl-cell.duck .hl-owl{transform:translateY(112px);transition:transform .3s ease-in}
.hl-in{animation:hl-breathe 2.800s ease-in-out infinite;animation-delay:var(--d)}
@keyframes hl-breathe{50%{transform:translateY(3px)}}
.hl-eyes{transform-box:fill-box;transform-origin:50% 50%;animation:hl-blink 4.600s infinite;animation-delay:var(--d)}
@keyframes hl-blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
.hl-live .hl-eyes{animation:hl-look 6s infinite;animation-delay:var(--d)}
@keyframes hl-look{0%,20%,44%,48%,52%,60%,84%,88%,92%,100%{transform:none}24%,40%{transform:translateX(-4px)}64%,80%{transform:translateX(4px)}50%,90%{transform:scaleY(.08)}}
.hl-smile{display:none}
.hl-cell.joy .hl-smile{display:block}.hl-cell.joy .hl-eyes{display:none}
.hl-cell.joy .hl-in{animation:hl-hop .42s 4}
@keyframes hl-hop{45%{transform:translateY(-22px)}}
.hl-sign{position:relative;z-index:1;margin-top:-13px;width:calc(100% - 4px);min-height:56px;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px 5px 7px;border-radius:14px;background:#FFF7E8;box-shadow:inset 0 0 0 3px #C9976F,0 4px 0 #8A5B3F;font-size:16px;line-height:1.15;font-weight:700;color:#5E2C3B;transform:scale(.6);opacity:0;transition:transform .35s cubic-bezier(.2,1.300,.4,1) .12s,opacity .2s .12s}
.hl-cell.in .hl-sign{transform:none;opacity:1}
.hl-sign::before,.hl-sign::after{content:"";position:absolute;top:-5px;width:19px;height:13px;border-radius:8px;background:var(--owl)}
.hl-sign::before{left:22%}.hl-sign::after{right:22%}
.hl-sign b{font-weight:800;font-size:var(--fs,18px);color:var(--ink)}
.hl-sign s{text-decoration-thickness:2px;color:#A87682}
.hl-cell:active .hl-sign{transform:translateY(2px)}
.hl-cell.pick .hl-sign{box-shadow:inset 0 0 0 4px #A3203F,0 4px 0 #7C1631}
.hl-cell.good .hl-sign{background:#EDF4E2;box-shadow:inset 0 0 0 4px #5F7F4C,0 4px 0 #46613A}
.hl-cell.no{animation:hl-no .42s}
@keyframes hl-no{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.hl-cell.off .hl-sign{opacity:.5}
@media(max-height:660px){.hl-sign{min-height:52px;padding:4px 5px 6px}}
@media(min-width:800px){.hl-cell{max-width:290px}.hl-sign{font-size:20px;min-height:68px;border-radius:18px;width:calc(100% - 14px)}.hl-sign b{font-size:var(--fs,23px)}.hl-row{gap:14px}}
@media(prefers-reduced-motion:reduce){.hl-tree *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a);
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), read: pic('read') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, cells = [], tree = null, lock = true, timers = [], bits = [], pose = 'think', hop = 0, left = 0, limit = 0, dusk = 0, no = 0, half = 160;
    const later = (f, ms) => timers.push(setTimeout(f, api.calm ? Math.min(ms, 900) : ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (q && tree && !lock) { const keep = cells.map(x => x.item); build(keep, true); } else fit();
    }
    function begin() { resize(); bits = []; time = 0; dusk = 0; pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; layer.innerHTML = ''; tree = null; cells = []; q = null; lock = true; }

    /* ---------- новое задание ---------- */
    function choose() {
      const d = q.data;
      if (d.n) return mix([d.y, ...d.n].map(w => ({ html: word(d.t, w), hit: w === d.y })));
      // на сложном уровне соседи из всех разделов, как на экзамене
      const bank = q.level === 2 ? TOPIC.stops.flatMap(s => s.bank) : q.stop.bank;
      const used = new Set([stem(d.x), stem(d.y)]), out = [];
      for (const b of mix(bank)) {
        if (out.length >= q.level + 2) break;
        const s = stem(b); if (used.has(s)) continue;
        used.add(s); out.push({ html: b.replace(/[А-ЯЁ]{2,}( [А-ЯЁ]{2,})*/, w => `<b>${w}</b>`), hit: false });
      }
      out.push({ html: word(d.t, d.x), hit: true });
      return mix(out);
    }
    function ask(next) {
      timers.forEach(clearTimeout); timers = []; q = next; pose = 'think';
      const list = choose();
      limit = q.level === 2 && !api.calm ? 26 + list.reduce((n, x) => n + x.html.length - 7, 0) / 8 : 0; left = limit;
      build(list);
    }
    function build(list, quick) {
      const wide = W >= 800, n = list.length;
      const rows = wide ? (n === 5 ? [3, 2] : n === 4 ? [2, 2] : [n]) : n === 5 ? [2, 1, 2] : n === 4 ? [2, 2] : [1, 2];
      let i = 0; const paint = mix(COLORS);
      layer.innerHTML = `<div class="hl-tree${q.level ? ' hl-live' : ''}">${rows.map(k => `<div class="hl-row">${list.slice(i, i += k).map(() => { const j = no++, col = paint[j % paint.length]; return `<button type="button" class="hl-cell" style="--owl:${col[1]};--d:-${rnd(0, 5).toFixed(1)}s">${nest(col, j)}<span class="hl-sign"><span></span></span></button>`; }).join('')}</div>`).join('')}</div>`;
      tree = layer.firstElementChild; layer.scrollTop = 0;
      cells = [...tree.querySelectorAll('.hl-cell')].map((el, k) => {
        const s = { el, item: list[k], sign: el.querySelector('.hl-sign'), text: el.querySelector('.hl-sign span') };
        s.text.innerHTML = list[k].html; el.onclick = () => tap(k); return s;
      });
      tree.style.setProperty('--rows', rows.length); fit(rows.length);
      half = Math.min(W / 2 - 6, (wide ? Math.max(...rows) * 148 + 26 : W));
      lock = false;
      if (quick || api.calm) cells.forEach(s => s.el.classList.add('in'));
      else cells.forEach((s, k) => later(() => s.el.classList.add('in'), 60 + k * 90));
    }
    /* дупла занимают всё свободное место, длинные слова чуть мельче */
    function fit(rows) {
      if (!tree) return;
      rows = rows || tree.children.length;
      const wide = W >= 800, signs = Math.max(...cells.map(s => s.sign.offsetHeight));
      const free = (layer.clientHeight - 14) / rows - signs - (wide ? 18 : 2);
      tree.style.setProperty('--hh', Math.max(58, Math.min(wide ? 168 : 138, free)) + 'px');
      cells.forEach(s => {
        const b = s.text.querySelector('b'); if (!b) return;
        b.style.removeProperty('--fs'); b.style.letterSpacing = ''; const room = s.sign.clientWidth - 12, size = parseFloat(getComputedStyle(b).fontSize);
        const w = Math.max(...[...b.getClientRects()].map(r => r.width), 1) / (s.el.classList.contains('in') ? 1 : .6), one = !/ /.test(b.textContent);
        if (one && w > room) { b.style.letterSpacing = '-.035em'; b.style.setProperty('--fs', Math.max(15, Math.min(size, Math.floor(size * room / (w * .95) * 2) / 2)) + 'px'); }
      });
    }

    /* ---------- ходы ---------- */
    const set = (s, ...k) => s.el.classList.add(...k);
    function flip(s, html, then) {
      const put = () => { s.text.innerHTML = html; set(s, 'good'); if (then) then(); };
      if (api.calm) { put(); return; }
      s.sign.animate([{ transform: 'none' }, { transform: 'rotateX(90deg)' }], { duration: 170, easing: 'ease-in' }).onfinish = () => { if (!s.el.isConnected) return; put(); s.sign.animate([{ transform: 'rotateX(-90deg)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); };
    }
    const fixed = () => word(q.data.t, q.data.y);
    function tap(k) {
      if (lock || api.isBusy()) return;
      lock = true;
      const s = cells[k], goal = cells.find(x => x.item.hit), d = q.data;
      if (s.item.hit) {
        api.mark(true); set(s, 'joy'); flip(s, fixed(), () => burst(s.el, 22)); pose = 'joy'; hop = 1;
        // в задании на верную форму остальные прячутся, в задании на ошибку все рады
        cells.forEach((x, i) => { if (x !== s) later(() => d.n ? set(x, 'duck', 'off') : set(x, 'joy'), 260 + i * 70); });
        api.done(2500); lift(); later(leave, 2080);
      } else {
        api.mark(false); set(s, 'pick', 'no'); pose = 'read';
        later(() => { set(s, 'duck'); cells.forEach(x => { if (x !== goal) set(x, 'off'); }); if (goal.el.scrollIntoView && layer.scrollHeight > layer.clientHeight + 2) goal.el.scrollIntoView({ block: 'nearest' }); flip(goal, fixed(), () => set(goal, 'joy')); }, 560);
        later(() => api.done(), 1500);
      }
    }
    function leave() { if (api.calm) return; cells.forEach((s, k) => later(() => s.el.classList.remove('in', 'joy'), k * 45)); }
    /* подсказка бывает в две-три строки: опускаем таблички под неё */
    function lift() { const over = api.top() - layer.getBoundingClientRect().top; if (over > 4 && tree) tree.style.transform = `translateY(${Math.min(over, 40)}px)`; }
    function timeout() {                                            // стемнело: то же задание, но совята пересели, без штрафа
      api.note('Стемнело, и совята пересели. Время есть, поищи ещё раз');
      ask(q);
    }
    function burst(el, n) {
      if (api.calm) return; const r = el.getBoundingClientRect(), o = canvas.getBoundingClientRect(), x = r.left - o.left + r.width / 2, y = r.top - o.top + r.height * .4;
      const cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'];
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.3); bits.push({ x, y, vx: Math.cos(a) * rnd(130, 330), vy: Math.sin(a) * rnd(90, 260) - 90, a: rnd(0, 6), t: 0, life: rnd(.8, 1.4), g: 300, col: cols[i % 4], s: rnd(.8, 1.3) }); }
    }
    function key(k) {
      if (lock || !cells.length) return false;
      if (/^[1-5]$/.test(k) && cells[k - 1]) { tap(k - 1); return true; }
      const d = { arrowright: 1, arrowdown: 1, arrowleft: -1, arrowup: -1 }[k]; if (!d) return false;
      const at = cells.findIndex(s => s.el === document.activeElement);
      cells[at < 0 ? 0 : (at + d + cells.length) % cells.length].el.focus(); return true;
    }
    const auto = ok => tap(cells.findIndex(s => s.item.hit === ok));

    /* ---------- дерево на холсте ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      if (limit && !lock) { left -= dt; if (left <= 0) timeout(); }
      const to = limit ? 1 - left / limit : 0; dusk += (to - dusk) * Math.min(1, dt * 1.5);
      hop = Math.max(0, hop - dt / 1.6);
      if (!api.calm && Math.random() < dt * .7 && bits.length < 60) bits.push({ x: rnd(0, W), y: api.top() - 10, vx: rnd(-14, 14), vy: rnd(26, 46), a: rnd(0, 6), t: 0, life: 12, g: 0, col: ['#A9C393', '#E9A23B', '#F0A070'][Math.random() * 3 | 0], s: 1, calm: true });
      bits.forEach(b => { b.t += dt; b.x += (b.vx + (b.calm ? Math.sin(time * 2 + b.a) * 16 : 0)) * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.a += dt * (b.calm ? 1 : 5); });
      bits = bits.filter(b => b.t < b.life && b.y < H + 20);
      paint(); raf = requestAnimationFrame(tick);
    }
    const mixc = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
    function paint() {
      const g = c.createLinearGradient(0, 0, 0, H), top = api.top(), cx = W / 2, gy = H - 22;
      g.addColorStop(0, mixc('#FDF8EF', '#FBE9E2', dusk)); g.addColorStop(.45, mixc('#FCF1E4', '#F6CDBF', dusk)); g.addColorStop(1, mixc('#EDEFD9', '#D9A9A6', dusk));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const wide = W >= 800;
      if (dusk > .02) { c.globalAlpha = Math.min(1, dusk * 1.4); c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(W * .88, top + 120 - dusk * 70, wide ? 38 : 20, 0, 7); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = mixc('#D6E0C2', '#C08F90', dusk); c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy - 90); c.quadraticCurveTo(W * .2, gy - 170, W * .45, gy - 60); c.quadraticCurveTo(W * .75, gy - 180, W, gy - 80); c.lineTo(W, H); c.fill();
      // ствол
      const edge = (y, s) => cx + s * (half + Math.sin(y * .013 + s) * 7 + Math.max(0, y - gy + 70) * .5), y0 = top + 14;
      c.fillStyle = '#A97A58'; c.beginPath(); c.moveTo(edge(y0, -1), y0); for (let y = y0; y <= H; y += 14) c.lineTo(edge(y, -1), y); c.lineTo(edge(H, -1) - 20, H); c.lineTo(edge(H, 1) + 20, H); for (let y = H; y >= y0; y -= 14) c.lineTo(edge(y, 1), y); c.fill();
      c.fillStyle = '#BC8E6B'; c.beginPath(); c.moveTo(edge(y0, -1) + 16, y0); for (let y = y0; y <= H; y += 14) c.lineTo(edge(y, -1) + 16 + Math.sin(y * .03) * 4, y); for (let y = H; y >= y0; y -= 14) c.lineTo(edge(y, 1) - 22 + Math.sin(y * .026) * 5, y); c.fill();
      c.strokeStyle = 'rgba(94,56,36,.2)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let k = 0; k < (wide ? 34 : 22); k++) { const x = cx + ((k * 73) % 100 / 50 - 1) * (half - 26), y = y0 + 40 + (k * 131) % Math.max(60, H - y0 - 90), l = 18 + k % 4 * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + l / 2, x, y + l); c.stroke(); }
      // крона по верхнему краю
      const sway = api.calm ? 0 : Math.sin(time * .9) * 4;
      const step = wide ? 64 : 42, r = wide ? 46 : 27;
      for (let x = cx - half - r * 2, k = 0; x < cx + half + r * 3; x += step, k++) { const e = Math.abs(x - cx) / half; blob(x + sway * (k % 2 ? 1 : -1), y0 - r * .25 + e * e * r * .9 + (k % 3) * 5, r * (1 + (k % 2) * .2), k % 2 ? mixc('#A9C393', '#A98F7A', dusk) : mixc('#97B57F', '#967A69', dusk)); }
      const fog = c.createLinearGradient(0, 0, 0, top + 12); fog.addColorStop(0, mixc('#FDF8EF', '#FBE9E2', dusk)); fog.addColorStop(.9, mixc('#FDF6EB', '#FAE3DA', dusk)); fog.addColorStop(1, 'rgba(253,246,235,0)'); c.fillStyle = fog; c.fillRect(0, 0, W, top + 12);
      // трава
      c.fillStyle = mixc('#8FAE78', '#8A7A62', dusk); c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy); for (let x = 0; x <= W; x += 14) c.lineTo(x, gy + (x / 14 % 2 ? 0 : 7)); c.lineTo(W, H); c.fill();
      if (W > 1120) mascot(cx - half - 130, gy + 8);
      bits.forEach(b => { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = b.calm ? .75 : Math.max(0, 1 - b.t / b.life); c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 8 * b.s, 4 * b.s, 0, 0, 7); c.fill(); c.restore(); });
    }
    function blob(x, y, r, col) { c.fillStyle = col; [[0, 0, 1], [-.7, .35, .62], [.7, .35, .62]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, 7); c.fill(); }); }
    function mascot(x, y) {
      const p = P[pose]; if (!p.width) return; const h = 210, w = h * p.width / p.height, up = Math.abs(Math.sin(hop * Math.PI * 3)) * 40 * hop;
      c.fillStyle = 'rgba(67,19,34,.14)'; c.beginPath(); c.ellipse(x, y - 4, w * .34, 9, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y - up); const s = api.calm ? 0 : Math.sin(time * 2.2) * .01; c.scale(1 - s, 1 + s); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
