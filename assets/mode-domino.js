/* Режим «Домино»: к открытому концу цепочки нужно приставить костяшку, подходящую по смыслу */
(() => {
const ASK = {
  syn: 'Подбери синоним', ant: 'Подбери антоним', phr: 'Что значит фразеологизм?', rev: 'Подбери фразеологизм', typ: 'Что это за слово?', old: 'Что значит это слово?',
  csyn: 'Найди синоним в предложении', cant: 'Найди антоним в предложении', find: 'Найди в предложении'
};
const plain = t => t.replace(/[{}]/g, '');
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

window.MODE = {
  dom: true,
  help: 'Выбери костяшку, которая подходит к концу цепочки',
  mapHint: 'Выбери набор и строй цепочку',
  css: `#play .word-zone{width:100%;max-width:760px;margin:0 auto;padding-right:104px;text-align:left}#word{margin:0;text-wrap:pretty}#word small{display:block;font-size:16px;font-weight:700;color:var(--soft);line-height:1.3;margin-bottom:2px}#word .key{color:var(--wine);text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}
#layer{overflow:hidden}
.dv{position:absolute;left:0;right:0;top:0;overflow:hidden;transition:top .3s var(--ease);-webkit-mask-image:linear-gradient(transparent,#000 16px,#000 calc(100% - 12px),transparent);mask-image:linear-gradient(transparent,#000 16px,#000 calc(100% - 12px),transparent)}
.dw{position:absolute;left:0;top:0;transition:transform .55s var(--ease)}
.dt{position:absolute;border-radius:14px;background:#FFFBF2;box-shadow:inset 0 0 0 2px #E8CFBB,0 4px 0 #D3AF94,0 9px 16px rgba(67,19,34,.16)}
.dh{position:absolute;display:grid;place-items:center;text-align:center;padding:3px 10px;font-weight:800;font-size:16px;line-height:1.1;border-radius:12px}
.dt .ln{position:absolute;background:#E3C4AE;border-radius:2px}
.dh.end{background:#FFF1D0;box-shadow:inset 0 0 0 3px #E9A23B;animation:dend 1.8s infinite}@keyframes dend{50%{box-shadow:inset 0 0 0 3px #E9A23B,0 0 0 5px rgba(233,162,59,.28)}}
.dh.turn>*{animation:dturn .42s var(--ease)}@keyframes dturn{from{transform:rotateX(90deg)}}
.dt.new .b{animation:dopen .3s var(--ease)}@keyframes dopen{from{opacity:0}}
.dg{position:absolute;border-radius:14px;border:3px dashed rgba(95,127,76,.6)}
.dj{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#5F7F4C;z-index:2;display:grid;place-items:center;animation:djoin .35s var(--ease)}.dj svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round}@keyframes djoin{from{transform:scale(0)}}
.hd{position:absolute;left:0;top:0;border-radius:14px;background:#FFFBF2;box-shadow:inset 0 0 0 2px #E8CFBB,0 -1px 0 #fff,0 8px 16px rgba(67,19,34,.14);padding:0;transition:transform .42s var(--ease),width .42s var(--ease),height .42s var(--ease),opacity .3s;touch-action:manipulation;z-index:1}
.hd .tx{position:absolute;left:0;right:0;top:0;display:grid;place-items:center;text-align:center;padding:3px 8px;font-weight:800;font-size:16px;line-height:1.14}
.hd .pp{position:absolute;left:12px;right:12px;bottom:4px;height:20px;border-top:2px solid #E3C4AE;background:radial-gradient(circle,#A3203F 3.4px,transparent 4px) 50% 60%/22px 14px repeat-x;transition:opacity .2s}
.hd.fly{z-index:5}.hd.fly .pp{opacity:0}.hd.no{background:#EFE2DF;color:#7A4A57}.hd.focus{box-shadow:inset 0 0 0 3px #A3203F,0 8px 16px rgba(67,19,34,.2)}
.hd.shake .tx{animation:dshake .4s}@keyframes dshake{20%,60%{transform:translateX(8px)}40%,80%{transform:translateX(-8px)}}
.rk{position:absolute;height:20px;border-radius:8px;background:linear-gradient(#C08A63,#9E6A48);box-shadow:inset 0 3px 0 rgba(255,255,255,.28),0 5px 10px rgba(67,19,34,.2);z-index:2;pointer-events:none}
@media(min-width:900px){.dh,.hd .tx{font-size:18px}}`,
  icon(done) {
    const t = [[12, 22, 46, 24, 0], [60, 46, 46, 24, 1], [12, 70, 46, 24, 2]], f = ['#A3203F', '#E9A23B', '#86A570'], s = ['#7C1631', '#C9821F', '#5F7F4C'];
    const p = [[[24, 34], [40, 30], [52, 38]], [[72, 54], [78, 62], [96, 58]], [[22, 78], [30, 86], [47, 82]]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="108" rx="44" ry="6" fill="#F3DCD2"/><path d="M58 34h24v12M82 70v12H58" fill="none" stroke="#D9B0A0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${t.map(([x, y, w, h, i]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${done[i] ? f[i] : '#FFF6EA'}" stroke="${done[i] ? s[i] : '#DFA9A8'}" stroke-width="2.5"/><path d="M${x + w / 2} ${y + 4}v${h - 8}" stroke="${done[i] ? '#fff' : '#DFA9A8'}" stroke-width="2"/>${p[i].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${done[i] ? '#fff' : '#DFA9A8'}"/>`).join('')}`).join('')}</svg>`;
  },
  prompt(d) {
    if (d.k === 'find') return `<small>Найди в предложении ${d.q}</small>${d.t}`;
    return `<small>${ASK[d.k]}</small>${d.t ? d.t.replace(/\{(.+?)\}/, '<span class="key">$1</span>') : d.q}`;
  },
  solution(d) {
    if (d.k === 'find') return `${d.t.replace(d.a, `<em>${d.a}</em>`)}`;
    if (d.t) return `${d.q} и <em>${d.a}</em>`;
    return `${d.q}: <em>${d.a}</em>`;
  },
  check(d) {
    if (!ASK[d.k]) return 'нет вида ' + d.k;
    if (!d.q || !d.a) return 'пустое задание';
    if (!d.b || d.b.length < 2 || d.b.length > 3) return 'обманок ' + (d.b || []).length;
    const all = [d.a, ...d.b]; if (new Set(all).size !== all.length) return 'повтор на костяшках: ' + all;
    const long = [d.q, ...all].find(x => x.length > 36); if (long) return 'длинная костяшка: ' + long;
    if (d.k === 'find' && !d.t.includes(d.a)) return 'ответа нет в предложении: ' + d.a;
    if (/^c/.test(d.k) && !d.t.toLowerCase().includes('{' + d.q + '}')) return 'слово не отмечено в предложении: ' + d.q;
    if (d.t) { const lost = all.find(x => !plain(d.t).toLowerCase().includes(x)); if (lost) return 'нет в предложении: ' + lost; }
    return null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d'), box = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, edge = 190, goal = 190, state = '', focus = -1;
    let chain = [], hand = [], bits = [], timers = [], view, world, racks = [];
    const S = { cw: 150, ch: 60, cols: 2, hw: 160, hh: 62, vh: 200 };
    const owl = { pose: 'think', hop: 0, sad: 0 };
    const later = (f, ms) => { const round = q; timers.push(setTimeout(() => { if (q === round) f(); }, ms)); };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      goal = box.offsetTop || api.top();
      if (q && view) { measure(); drawChain(); layHand(true); }
    }
    function begin() {
      timers.forEach(clearTimeout); timers = []; chain = []; hand = []; bits = []; racks = []; q = null; state = '';
      box.innerHTML = '<div class="dv"><div class="dw"></div></div>'; view = box.firstChild; world = view.firstChild;
      resize(); edge = goal; owl.pose = 'think'; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; box.innerHTML = ''; chain = []; hand = []; racks = []; q = null; state = ''; }

    /* ---------- цепочка: змейка по клеткам, костяшка занимает две соседние ---------- */
    function cell(i) {
      const n = S.cols + 1, p = i / n | 0, r = i % n, right = p % 2 === 0;
      return r < S.cols ? [right ? r : S.cols - 1 - r, p * 2] : [right ? S.cols - 1 : 0, p * 2 + 1];
    }
    const at = i => { const [x, y] = cell(i); return [x * S.cw, y * S.ch]; };
    function measure() {
      const w = box.clientWidth, h = box.clientHeight, wide = w >= 700, n = hand.length || 4, rows = wide ? 1 : Math.ceil(n / 2);
      S.cols = wide ? Math.min(5, Math.floor((w - 220) / 178)) : 2;
      S.cw = wide ? 178 : Math.min(172, (w - 32) / 2); S.ch = wide ? 76 : 65;
      S.hw = wide ? Math.min(236, (w - 60 - (n - 1) * 16) / n) : (w - 34) / 2; S.hh = wide ? 78 : 60;
      S.foot = rows * (S.hh + 30) + 16; S.vh = Math.max(120, h - S.foot - 6);
      box.style.overflowY = S.vh + S.foot + 4 > h ? 'auto' : 'hidden';        // телефон лёжа: костяшки можно прокрутить
      S.x0 = (w - S.cols * S.cw) / 2;
    }
    function tileBox(k) { const [ax, ay] = at(k * 2), [bx, by] = at(k * 2 + 1); return { x: Math.min(ax, bx), y: Math.min(ay, by), w: ax === bx ? S.cw : S.cw * 2, h: ay === by ? S.ch : S.ch * 2, ax, ay, bx, by }; }
    function half(cls, x, y, html) { return `<div class="dh ${cls}" style="left:${x + 5}px;top:${y + 5}px;width:${S.cw - 10}px;height:${S.ch - 10}px"><span>${html}</span></div>`; }
    function drawChain() {
      const last = chain.length - 1; let html = '';
      chain.forEach((t, k) => {
        const b = tileBox(k), hor = b.ay === b.by, px = b.ax - b.x, py = b.ay - b.y, qx = b.bx - b.x, qy = b.by - b.y;
        html += `<div class="dt${t.fresh ? ' new' : ''}" style="left:${b.x + 2}px;top:${b.y + 2}px;width:${b.w - 4}px;height:${b.h - 4}px"><i class="ln" style="${hor ? `left:${b.w / 2 - 3}px;top:9px;width:2px;bottom:9px` : `top:${b.h / 2 - 3}px;left:9px;height:2px;right:9px`}"></i>${half('a', px - 2, py - 2, t.a || PAW)}${half('b' + (k === last && t.q && state !== 'next' ? ' end' : '') + (t.flip ? ' turn' : ''), qx - 2, qy - 2, t.q || PAW)}</div>`;
        if (k) { const [x1, y1] = at(k * 2 - 1), [x2, y2] = at(k * 2); html += `<div class="dj" style="left:${(x1 + x2 + S.cw) / 2}px;top:${(y1 + y2 + S.ch) / 2}px${t.fresh ? '' : ';animation:none'}"><svg viewBox="0 0 16 16">${JOIN[chain[k - 1].k] || JOIN.any}</svg></div>`; }
      });
      if (state === 'play') { const g = at(chain.length * 2); html += `<div class="dg" style="left:${g[0] + 4}px;top:${g[1] + 4}px;width:${S.cw - 8}px;height:${S.ch - 8}px"></div>`; }
      world.innerHTML = html;
      view.style.height = S.vh + 'px'; camera();
    }
    const PAW = '<svg width="34" height="26" viewBox="0 0 34 26"><path d="M17 24C9 24 5 18 7 12c1-4 4-2 5-7 1 5 4 5 5 0 1 5 4 5 5 0 1 5 4 3 5 7 2 6-2 12-10 12z" fill="#F3B7B4"/></svg>';
    const JOIN = { any: '<path d="M3 8.500l3.500 3.500L13 4.500"/>', syn: '<path d="M3 5.500h10M3 10.500h10"/>', ant: '<path d="M3 5.500h10M3 10.500h10M11 2L5 14"/>' };
    JOIN.csyn = JOIN.syn; JOIN.cant = JOIN.ant;
    /* открытый конец держим в поле зрения, место для новой костяшки тоже */
    let cam = [0, 0];
    function camera() {
      const i = chain.length * 2 - 1, [, y1] = at(Math.max(0, i)), [, y2] = at(i + 1), mid = (y1 + y2 + S.ch) / 2;
      cam = [S.x0, Math.max(S.vh * .52 - mid, S.vh - 14 - Math.max(y1, y2) - S.ch) ];
      if (S.vh * .52 - mid > 14 && chain.length < 2) cam[1] = Math.min(cam[1], Math.max(14, S.vh * .3 - S.ch / 2));
      world.style.transform = `translate(${Math.round(cam[0])}px,${Math.round(cam[1])}px)`;
    }

    /* ---------- костяшки на руке ---------- */
    function ask(next) {
      const first = !chain.length; q = next; state = 'play'; focus = -1; owl.pose = 'think'; goal = box.offsetTop; view.style.top = 0;
      const d = q.data;
      hand.forEach(k => k.el.remove()); racks.forEach(r => r.remove()); racks = [];
      hand = mix([d.a, ...d.b]).map(text => {
        const el = document.createElement('button'); el.type = 'button'; el.className = 'hd';
        el.innerHTML = `<span class="tx"><span>${text}</span></span><span class="pp"></span>`;
        const k = { el, text, gone: false }; el.onclick = () => play(k); box.append(el); return k;
      });
      measure();
      if (first) chain.push({ a: '', q: d.q, k: d.k, flip: 1 });
      else { const t = chain.at(-1); chain.forEach(x => { x.fresh = x.flip = 0; }); t.q = d.q; t.k = d.k; t.flip = 1; }
      drawChain(); layHand(false);
    }
    function layHand(still) {
      const w = box.clientWidth, wide = w >= 700, n = hand.length, per = wide ? n : 2, rows = Math.ceil(n / per), gap = wide ? 16 : 10, top = S.vh + 8;
      racks.forEach(r => r.remove()); racks = [];
      for (let r = 0; r < rows; r++) {
        const cnt = Math.min(per, n - r * per), all = cnt * S.hw + (cnt - 1) * gap, x0 = (w - all) / 2, y = top + r * (S.hh + 30);
        const bar = document.createElement('div'); bar.className = 'rk'; bar.style.cssText = `left:${x0 - 7}px;top:${y + S.hh + 3}px;width:${all + 14}px`; box.append(bar); racks.push(bar);
        for (let i = 0; i < cnt; i++) {
          const k = hand[r * per + i]; k.x = x0 + i * (S.hw + gap); k.y = y;
          k.el.style.width = S.hw + 'px'; k.el.style.height = S.hh + 16 + 'px'; k.el.querySelector('.tx').style.height = S.hh - 8 + 'px';
          if (still || api.calm) put(k, k.x, k.y); else { k.el.style.transitionDelay = (r * per + i) * 55 + 'ms'; put(k, k.x, k.y + S.hh + 120); }
        }
      }
      if (!still && !api.calm) { box.offsetWidth; hand.forEach(k => put(k, k.x, k.y)); later(() => hand.forEach(k => { k.el.style.transitionDelay = ''; }), 480); }
    }
    const put = (k, x, y, more = '') => { k.el.style.transform = `translate(${x}px,${y}px)${more}`; };

    /* ---------- ход ---------- */
    function play(k) {
      if (state !== 'play' || k.gone || api.isBusy()) return false;
      const ok = k.text === q.data.a; state = 'fly'; focus = -1; hand.forEach(x => x.el.classList.remove('focus')); api.mark(ok);
      if (ok) { send(k); later(() => land(k, true), 430); later(told, 900); }
      else {
        const good = hand.find(x => x.text === q.data.a);
        send(k); owl.pose = 'wave'; owl.sad = 1;
        later(() => k.el.classList.add('no', 'shake'), 420);
        later(() => { put(k, Math.min(k.tx, box.clientWidth - S.cw - 24), k.ty + 240, ' rotate(16deg)'); k.el.style.opacity = 0; }, 860);
        later(() => { k.el.style.visibility = 'hidden'; }, 1180);
        later(() => send(good), 1060); later(() => land(good, false), 1490); later(() => api.done(), 2150);
      }
      return true;
    }
    function send(k) {
      const [x, y] = at(chain.length * 2); k.gone = true;
      k.tx = cam[0] + x + 2; k.ty = cam[1] + y + 2;
      k.el.style.transitionDelay = ''; k.el.classList.add('fly'); k.el.style.width = S.cw - 4 + 'px'; k.el.style.height = S.ch - 4 + 'px'; k.el.querySelector('.tx').style.height = S.ch - 4 + 'px';
      put(k, k.tx, k.ty);
    }
    function land(k, joy) {
      k.el.style.transition = 'none'; k.el.style.opacity = 0; k.el.style.pointerEvents = 'none';
      chain.forEach(t => { t.fresh = t.flip = 0; }); chain.push({ a: k.text, q: '', fresh: 1 }); state = 'next'; drawChain();
      if (joy) { owl.pose = 'joy'; owl.hop = 1; spark(k.tx + S.cw / 2, k.ty + S.ch / 2); }
    }
    /* подсказка бывает в несколько строк: край стола и цепочка опускаются под неё */
    function told() {
      api.done(Math.min(3000, Math.max(1600, (q.data.h || '').length * 30)));
      const low = Math.max(0, api.top() + 6 - (box.getBoundingClientRect().top));
      goal = box.offsetTop + low; view.style.top = low + 'px';
    }

    function key(k) {
      if (state !== 'play') return false;
      const n = hand.length;
      if (/^[1-4]$/.test(k)) return hand[k - 1] ? play(hand[k - 1]) : false;
      if (k === 'arrowright' || k === 'arrowdown') focus = (focus + 1) % n;
      else if (k === 'arrowleft' || k === 'arrowup') focus = focus < 0 ? n - 1 : (focus + n - 1) % n;
      else return false;
      hand.forEach((x, i) => x.el.classList.toggle('focus', i === focus)); hand[focus].el.focus({ preventScroll: true });
      return true;
    }
    function auto(ok) {
      const bad = hand.filter(k => k.text !== q.data.a);
      return play(ok ? hand.find(k => k.text === q.data.a) : bad[Math.random() * bad.length | 0]);
    }

    /* ---------- сцена ---------- */
    function spark(x, y) {
      if (api.calm) return;
      const y0 = box.offsetTop + y, cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'];
      for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28, v = 90 + Math.random() * 210; bits.push({ x: x + Math.cos(a) * S.cw * .42, y: y0 + Math.sin(a) * S.ch * .42, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, a, t: 0, r: 3 + Math.random() * 3, col: cols[i % 4] }); }
    }
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      edge += (goal - edge) * Math.min(1, dt * 9); owl.hop = Math.max(0, owl.hop - dt * 1.6); owl.sad = Math.max(0, owl.sad - dt * 1.2);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < .9);
      draw(); raf = requestAnimationFrame(tick);
    }
    function draw() {
      const g = c.createLinearGradient(0, 0, 0, edge); g.addColorStop(0, '#FDF8EF'); g.addColorStop(1, '#FBEFDD');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const wide = W >= 1000, zx = Math.min(W, (W + 760) / 2);
      if (wide) { win(W * .11, edge - 74); plant(W * .9, edge + 4); }
      owlet(zx - 52);
      const t = c.createLinearGradient(0, edge, 0, H); t.addColorStop(0, '#DCE7CC'); t.addColorStop(1, '#BFD1A8'); c.fillStyle = t; c.fillRect(0, edge, W, H - edge);
      c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 2; c.beginPath();
      for (let x = -H; x < W + H; x += 46) { c.moveTo(x, edge); c.lineTo(x + (H - edge), H); c.moveTo(x, edge); c.lineTo(x - (H - edge), H); } c.stroke();
      c.fillStyle = '#B07A55'; c.fillRect(0, edge - 2, W, 9); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, edge - 2, W, 3); c.fillStyle = 'rgba(67,19,34,.1)'; c.fillRect(0, edge + 7, W, 5);
      if (wide) { crate(W * .085, H - 210); }
      bits.forEach(b => { c.save(); c.globalAlpha = 1 - b.t / .9; c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col; c.beginPath(); c.roundRect ? c.roundRect(-b.r, -b.r * 1.7, b.r * 2, b.r * 3.4, 2) : c.rect(-b.r, -b.r * 1.7, b.r * 2, b.r * 3.4); c.fill(); c.restore(); });
    }
    function owlet(x) {
      const p = P[owl.pose]; if (!p.width) return;
      const h = Math.min(116, goal - 66, 96 * p.height / p.width), w = h * p.width / p.height, br = api.calm ? 0 : Math.sin(time * 2.3) * .012, up = owl.hop * Math.abs(Math.sin(owl.hop * 9.4)) * 16;
      c.save(); c.translate(x, edge + h * .1 - up); c.rotate(Math.sin(owl.sad * 18) * .08 * owl.sad); c.scale(1 - br, 1 + br); c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }
    function win(x, y) { c.fillStyle = '#C99A78'; rr(x - 62, y - 62, 124, 112, 10); c.fillStyle = '#FBE3DA'; rr(x - 53, y - 53, 106, 94, 5); c.fillStyle = 'rgba(240,160,112,.6)'; c.beginPath(); c.arc(x + 22, y - 18, 14, 0, 7); c.fill(); c.fillStyle = '#A9C393'; c.beginPath(); c.moveTo(x - 53, y + 41); c.lineTo(x - 53, y + 18); c.quadraticCurveTo(x - 20, y, x + 8, y + 20); c.quadraticCurveTo(x + 30, y + 8, x + 53, y + 22); c.lineTo(x + 53, y + 41); c.fill(); c.fillStyle = '#C99A78'; c.fillRect(x - 3, y - 56, 6, 100); c.fillRect(x - 56, y - 10, 112, 6); }
    function plant(x, y) { c.strokeStyle = '#5F7F4C'; c.lineWidth = 4; c.lineCap = 'round'; [[-34, -92, '#86A570'], [0, -108, '#6F9159'], [32, -88, '#93B27D'], [-18, -70, '#6F9159'], [20, -64, '#86A570']].forEach(([dx, dy, f], i) => { const s = api.calm ? 0 : Math.sin(time * .8 + i) * 2; c.beginPath(); c.moveTo(x, y - 38); c.quadraticCurveTo(x, y + dy * .6, x + dx + s, y + dy); c.stroke(); c.fillStyle = f; c.beginPath(); c.ellipse(x + dx + s, y + dy, 11, 21, dx / 60, 0, 7); c.fill(); }); c.fillStyle = '#C4745A'; c.beginPath(); c.moveTo(x - 29, y - 42); c.lineTo(x + 29, y - 42); c.lineTo(x + 21, y); c.lineTo(x - 21, y); c.fill(); c.fillStyle = '#A95F48'; rr(x - 33, y - 49, 66, 13, 5); }
    function crate(x, y) { c.fillStyle = 'rgba(67,19,34,.12)'; c.beginPath(); c.ellipse(x, y + 52, 78, 14, 0, 0, 7); c.fill(); [[-40, -.16], [-4, .08], [32, -.05]].forEach(([dx, a], i) => { c.save(); c.translate(x + dx, y - 10); c.rotate(a); c.fillStyle = '#FFFBF2'; rr(-15, -32, 30, 62, 6); c.fillStyle = '#E3C4AE'; c.fillRect(-11, -2, 22, 2); c.fillStyle = '#A3203F'; for (let k = 0; k <= i; k++) { c.beginPath(); c.arc(-6 + k * 6, -24 + k * 7, 2.6, 0, 7); c.fill(); } c.restore(); }); c.fillStyle = '#B07A55'; rr(x - 66, y, 132, 52, 8); c.fillStyle = 'rgba(255,255,255,.22)'; rr(x - 66, y, 132, 7, 4); c.fillStyle = '#8A5B3F'; c.font = '800 17px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFF6EA'; c.fillText('домино', x, y + 29); }
    function rr(x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
