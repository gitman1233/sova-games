/* Режим «Стройка»: башенный кран ставит выбранный блок, верный держится, неверный рассыпается; за раунд вырастает дом */
window.MODE = {
  help: 'Выбери блок, и кран поставит его на дом',
  mapHint: 'Выбери дом и начинай стройку',
  dom: true,
  css: `
.bd-t{display:block;width:fit-content;max-width:min(720px,100%);margin:0 auto 7px;padding:8px 13px;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 2px var(--blush),0 3px 10px rgba(67,19,34,.07);font-weight:600;line-height:1.32;text-align:left;text-wrap:pretty}
.bd-q{display:block;font-size:min(1em,27px);max-width:700px;margin:auto;font-weight:800;line-height:1.24;color:var(--deep);text-wrap:balance}
.bd-box{min-height:100%;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:96px 12px calc(12px + env(safe-area-inset-bottom));max-width:640px;margin:auto;transition:opacity .25s}
.bd-k{position:relative;display:flex;align-items:center;gap:10px;min-height:46px;width:100%;padding:7px 14px;border-radius:9px;background:linear-gradient(#FCEDE2,#F3D0BD);box-shadow:inset 0 0 0 2px #D69A84,0 4px 0 #B0685A,0 8px 14px rgba(67,19,34,.2);font-weight:700;font-size:16px;line-height:1.2;text-align:left;transition:transform .15s,opacity .25s}
.bd-k::before,.bd-k::after{content:"";position:absolute;top:-6px;width:15px;height:9px;border:3px solid #8C6A60;border-bottom:0;border-radius:8px 8px 0 0;z-index:-1}
.bd-k::before{left:22px}.bd-k::after{right:22px}
.bd-k span{flex:1;min-width:0}
.bd-k:active{transform:translateY(3px)}
.bd-k i{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;box-shadow:inset 0 0 0 2px #D69A84;font-style:normal;font-weight:900;color:#fff;margin-left:-5px}
.bd-k.put{opacity:1!important;background:#E7EEDC;box-shadow:inset 0 0 0 2px #86A570,0 4px 0 #86A570}
.bd-k.put i{background:#5F7F4C;box-shadow:none}
.bd-k.yes{background:#E7EEDC;box-shadow:inset 0 0 0 3px #5F7F4C,0 4px 0 #86A570}
.bd-k.yes i{background:#A3203F;box-shadow:none}
.bd-k.up{opacity:.3}
.bd-box.many{gap:7px;padding-top:88px}.bd-box.many .bd-k{min-height:44px;padding-top:5px;padding-bottom:5px}
.bd-box.gone{opacity:0;pointer-events:none}
.bd-box.in .bd-k{animation:bd-in .4s var(--ease) both}
.bd-box.in .bd-k:nth-child(2){animation-delay:.05s}.bd-box.in .bd-k:nth-child(3){animation-delay:.1s}.bd-box.in .bd-k:nth-child(4){animation-delay:.15s}.bd-box.in .bd-k:nth-child(5){animation-delay:.2s}.bd-box.in .bd-k:nth-child(6){animation-delay:.25s}
@keyframes bd-in{from{transform:translateY(60px);opacity:0}}
@media(min-width:760px){.bd-q{font-size:min(1em,34px)}.bd-t{padding:11px 20px}.bd-k{font-size:18px;min-height:56px;padding:9px 18px}.bd-box{padding-bottom:22px;max-width:700px;gap:11px}.bd-box.row{flex-direction:row;flex-wrap:wrap;align-content:flex-end;align-items:stretch;justify-content:center;max-width:1060px}.bd-box.row .bd-k{width:calc(33.33% - 8px)}.bd-box.row.two .bd-k{width:calc(50% - 8px)}}`,

  icon(done) {
    const f = [[88, '#F6D3CB', '#E3A596'], [66, '#FBE3BD', '#DDB26A'], [44, '#E1E8CF', '#A9BE94']];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="60" cy="112" rx="46" ry="5" fill="#F3DCD2"/><path d="M17 110V14M27 110V14M17 24l10 10-10 10 10 10-10 10 10 10-10 10 10 10-10 10 10 8" fill="none" stroke="#D9952F" stroke-width="3" stroke-linejoin="round"/><path d="M8 14h96M22 4L8 14M22 4l70 10" fill="none" stroke="#D9952F" stroke-width="3.500" stroke-linecap="round"/><rect x="4" y="12" width="12" height="11" rx="2" fill="#7C1631"/><path d="M74 15v10" stroke="#8C6A60" stroke-width="2"/><path d="M70 25h8l-2 5h-4z" fill="#8C6A60"/>${f.map(([y, a, b], i) => done[i]
      ? `<rect x="42" y="${y}" width="64" height="22" rx="2" fill="${a}" stroke="${b}" stroke-width="2"/>${[50, 69, 88].map(x => `<rect x="${x}" y="${y + 5}" width="11" height="12" rx="2" fill="#F7B945"/>`).join('')}`
      : `<rect x="43" y="${y + 1}" width="62" height="20" rx="2" fill="#FFF8F2" stroke="#E3B5A4" stroke-width="2" stroke-dasharray="5 4"/>`).join('')}${done[2] ? '<path d="M38 45l36-15 36 15z" fill="#A3203F"/>' : ''}<path d="M36 111h76" stroke="#8C6A60" stroke-width="4" stroke-linecap="round"/></svg>`;
  },

  prompt(d) {
    return `${d.t ? `<span class="bd-t">${d.t.replace(/\n/g, '<br>')}</span> ` : ''}<span class="bd-q">${d.q}</span>`;
  },
  solution(d) {
    const t = d.t ? d.t.replace(/\n/g, '<br>') + '<br>' : '';
    return d.o ? `${t}${d.q}<br>${d.o.map((x, i) => `<em>${i + 1}</em>. ${x}`).join('<br>')}` : `${t}${d.q} <em>${d.v[0]}</em>`;
  },
  check(d) {
    const a = d.o || d.v;
    if (!d.q || !a) return 'нужен вопрос q и варианты v или порядок o';
    if (a.length < (d.o ? 3 : 2) || a.length > (d.o ? 6 : 4) || new Set(a).size !== a.length) return 'варианты: 2–4 разных, в порядке 3–6 шагов';
    const rows = (s, n) => Math.ceil(s.length / n);                // примерная высота на телефоне 360×600
    const h = 96 + (d.t ? d.t.split('\n').reduce((n, x) => n + rows(x, 39), 0) * 22 + 23 : 0) + rows(d.q, 31) * 24 + a.reduce((n, x) => n + Math.max(46, rows(x, d.o ? 31 : 36) * 19 + 15) + 8, 12);
    return h > 520 ? 'не влезет на маленький телефон: ' + h : null;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave') };
    const CAP = { think: [.415, .155, .52, -.25], joy: [.505, .185, .4, .1], wave: [.6, .15, .5, .1] };   // каска: центр, низ, ширина, наклон
    const FACE = [['#F6D3CB', '#E5AFA2'], ['#FBE3BD', '#E4BE80'], ['#E1E8CF', '#B9C79E'], ['#F3C6B6', '#DB9D89'], ['#F6EBDD', '#D8C2A8']];
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, box = null, cards = [], order = null, step = 0, picked = -1, line = [], gap = false, auto = null, seed = 0;
    let floors = [], part = null, fly = null, junk = [], bits = [], dust = [], later = [], ft = -1, dusk = 0, lift = 0;
    const g = { top: 0, low: 0, fh: 40, base: 0, zoom: 1, cx: 0, hw: 150, tro: 0, hook: 0, oy: 0 }, owl = { pose: 'think', hop: 0, shake: 0 };
    const wait = (f, ms) => later.push(setTimeout(f, ms));
    const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const ease = t => t * t * (3 - 2 * t), cut = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      geo(1);
    }
    function geo(k) {                                             // всё плавно подстраивается под длину текста и высоту дома
      const wide = W > 700, to = {};                              // yardY — верх забора, чуть выше первого блока
      to.top = api.top(); to.low = yardY === null ? g.low || H - 150 : yardY;
      const s = Math.max(90, to.low - to.top);
      to.hw = Math.min(W * .42, wide ? 270 : 210); to.cx = wide ? W / 2 : W * .48;
      to.fh = Math.max(24, Math.min(s * .24, 62));
      const n = floors.length + (part ? 1 : 0), roof = to.fh * 1.15, ty = to.top + 40 + to.fh * 1.35;
      if (ft >= 0) { to.zoom = Math.min(1.15, (to.low - to.top - 40) / (n * to.fh + roof)); to.base = to.low - 2; }
      else { to.zoom = 1; to.base = Math.max(to.low - 2, ty + floors.length * to.fh); }
      const top = to.base - n * to.fh * to.zoom, oh = owlH(s);
      to.oy = ft >= 0 ? to.low - 10 : Math.max(to.top + oh + 14, Math.min(to.low - 8, top + to.fh * 1.5));
      for (const i in to) g[i] = mix(g[i], to[i], k);
    }
    const owlH = s => Math.min(s * .66, W > 700 ? 170 : 124, (W - g.cx - g.hw / 2) * 1.28);
    let yardY = null;

    function begin() {
      stopAll(); q = null; box = null; floors = []; part = null; fly = null; junk = []; bits = []; dust = []; ft = -1; dusk = 0; lift = 0; auto = null; yardY = null; time = 0; seed = Math.random() * 99 | 0;
      owl.pose = 'wave'; owl.hop = owl.shake = 0;
      resize(); g.tro = g.cx; g.hook = g.top + 46;
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stopAll() { cancelAnimationFrame(raf); later.forEach(clearTimeout); later = []; }
    function stop() { stopAll(); api.layer.innerHTML = ''; box = null; q = null; }

    function ask(n) {
      q = n; picked = -1; line = []; gap = false; step = 0; lift = 0; auto = null; part = null; order = n.data.o || null;
      cards = shuffle((order || n.data.v).map((text, i) => ({ text, n: i })));
      if (order) while (cards.every((x, i) => x.n === i)) shuffle(cards);
      const long = Math.max(...cards.map(x => x.text.length)), row = !order && (cards.length === 3 || cards.length === 2 || long < 40);
      api.layer.innerHTML = ''; box = document.createElement('div'); box.className = `bd-box in${row ? ' row' : ''}${cards.length % 3 ? ' two' : ''}${cards.length > 4 ? ' many' : ''}`;
      cards.forEach((x, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'bd-k';
        b.innerHTML = `${order ? '<i></i>' : ''}<span>${x.text}</span>`;
        b.onclick = () => choose(i); box.append(b);
      });
      api.layer.append(box); api.layer.scrollTop = 0;
      yardY = box.firstElementChild.offsetTop + api.layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top - 18;
      if (!time) geo(1);
      wait(() => { if (owl.pose !== 'think' && !fly) owl.pose = 'think'; }, time < .2 ? 1500 : 200);
    }
    const isRight = i => order ? cards[i].n === step : cards[i].n === 0;

    function choose(i) {
      if (!q || !cards[i] || cards[i].put) return;
      if (order && (fly && fly.t < 1 || gap)) { if (picked !== i && !line.includes(i)) line.push(i); return; }   // кран занят: блок ждёт очереди
      if (picked >= 0 || fly || api.isBusy()) return;
      picked = i;
      const b = box.children[i], r = b.getBoundingClientRect(), k = canvas.getBoundingClientRect();
      box.classList.remove('in'); b.classList.add('up');
      const col = floors.length % FACE.length, n = order ? order.length : 1;
      fly = { t: 0, x: r.left - k.left + r.width / 2, y: r.top - k.top + r.height / 2, w: r.width, h: r.height, ok: isRight(i), i, n, p: order ? step : 0, col, crack: 0 };
      owl.pose = 'think';
    }
    /* куда встаёт блок */
    function spot(f) { const w = g.hw / f.n; return { x: g.cx - g.hw / 2 + w * (f.p + .5), y: g.base - (floors.length + .5) * g.fh, w, h: g.fh }; }

    function land() {
      const f = fly, s = spot(f), b = box.children[f.i];
      api.mark(f.ok); puff(s.x, s.y + s.h / 2, s.w);
      if (f.ok) {
        fly = null; picked = -1; owl.pose = 'joy'; owl.hop = 1;
        sparks(s.x, s.y, 14);
        if (order) {
          if (!part) part = { n: f.n, k: 0, col: f.col, at: time };
          part.k++; part.at = time; step++; cards[f.i].put = true;
          b.classList.remove('up'); b.classList.add('put'); b.querySelector('i').textContent = step;
          if (step < order.length) { gap = true; api.free(); wait(() => { gap = false; if (!fly && q) { owl.pose = 'think'; if (auto) pickAuto(true); else if (line.length) choose(line.shift()); } }, api.calm ? 120 : 420); return; }
        }
        floors.push({ n: f.n, col: f.col, at: time, sold: !!order }); part = null;
        const st = window.GAME.state(), last = st.done + 1 >= st.total;
        wait(() => { if (box) box.classList.add('gone'); }, order ? 350 : 120);
        if (last) { wait(() => { ft = 0; yardY = H - 44; }, order ? 420 : 200); api.done(api.calm ? 1500 : 3400); }
        else { wait(() => { if (H < 760 && yardY !== null) yardY = Math.min(H - 60, yardY + 120); }, 380); api.done(1500); }
      } else {
        owl.pose = 'wave'; owl.shake = 1; f.crack = .01; line = [];
        [...box.children].forEach((x, k) => { if (isRight(k)) { x.classList.add('yes'); if (order) x.querySelector('i').textContent = step + 1; } });
        wait(() => {
          const s = spot(f); shatter(s.x, s.y, s.w, s.h, f.col); fly = null;
          if (part) { const w = g.hw / part.n; for (let k = 0; k < part.k; k++) shatter(g.cx - g.hw / 2 + w * (k + .5), s.y, w, s.h, part.col); part = null; }
        }, api.calm ? 150 : 520);
        wait(() => { owl.pose = 'think'; api.done(); }, api.calm ? 400 : 1300);
      }
    }
    function puff(x, y, w) { if (!api.calm) for (let i = 0; i < 12; i++) dust.push({ x: x + (i / 11 - .5) * w * 1.1, y, vx: (i / 11 - .5) * 90, r: 4 + Math.random() * 6, t: 0 }); }
    function sparks(x, y, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 150; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, r: 2 + Math.random() * 3.5, col: ['#E9A23B', '#A3203F', '#86A570', '#F0A070'][i % 4] }); }
    }
    function shatter(x, y, w, h, col) {
      if (api.calm) return;
      const nx = Math.max(3, Math.round(w / 22)), ny = 2;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) junk.push({ x: x - w / 2 + (i + .5) * w / nx, y: y - h / 2 + (j + .5) * h / ny, w: w / nx, h: h / ny, vx: (i / (nx - 1) - .5) * 190 + (Math.random() - .5) * 60, vy: -60 - Math.random() * 120, a: 0, va: (Math.random() - .5) * 9, col: FACE[col][(i + j) % 2], t: 0 });
      puff(x, y + h / 2, w);
    }
    function key(k) {
      if (!box || picked >= 0) return false;
      if (+k >= 1 && +k <= cards.length) { choose(+k - 1); return true; }
      const d = { arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1 }[k]; if (!d) return false;
      const all = [...box.children], i = all.indexOf(document.activeElement);
      all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length].focus({ preventScroll: true }); return true;
    }
    function pickAuto(ok) { const i = cards.findIndex((x, k) => !x.put && isRight(k) === ok); if (i >= 0) choose(i); }
    function play(ok) { auto = ok; pickAuto(ok); }

    /* ---------- кадр ---------- */
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      geo(1 - Math.exp(-dt * 7));
      owl.hop = Math.max(0, owl.hop - dt * 1.7); owl.shake = Math.max(0, owl.shake - dt * 1.5);
      const jy = g.top + 20, rest = jy + 30;
      if (fly) {
        const f = fly;
        if (f.t < 1) {
          f.t = Math.min(1, f.t + dt / (api.calm ? .2 : order ? .85 : 1.05));
          const s = spot(f), a = ease(cut(f.t, 0, .55)), b = cut(f.t, .55, 1), hang = rest + s.h / 2 - 8;
          const sway = api.calm ? 0 : Math.sin(time * 5) * (q.level === 2 ? 9 : 4) * (1 - b) * a;
          f.cx = mix(f.x, s.x, a) + sway; f.cy = mix(mix(f.y, hang, a), s.y, b * b); f.cw = mix(f.w, s.w, a); f.ch = mix(f.h, s.h, a); f.a = sway * .004;
          if (f.t >= 1) land();
        } else if (f.crack) { const s = spot(f); f.crack = Math.min(1, f.crack + dt * 2.2); f.cx = s.x + Math.sin(time * 60) * 2 * f.crack; f.cy = s.y; f.cw = s.w; f.ch = s.h; f.a = 0; }
      }
      const tx = fly ? Math.max(g.cx - g.hw / 2 - 10, Math.min(g.cx + g.hw / 2 + 10, fly.cx || g.cx)) : g.cx + Math.sin(time * .5) * g.hw * .3, hy = fly && fly.cy ? fly.cy - fly.ch / 2 - 12 : rest - 6;
      const kt = 1 - Math.exp(-dt * (fly ? 14 : 4)); g.tro = mix(g.tro, tx, kt); g.hook = fly && !fly.crack ? hy : mix(g.hook, hy, kt);
      if (ft >= 0) { ft += dt * (api.calm ? 4 : 1); dusk = cut(ft, .5, 1.5); if (ft > .62 && !lift) { lift = 1; puff(g.cx, g.base - floors.length * g.fh * g.zoom, g.hw * g.zoom); } if (lift === 1 && ft > 1.9) { lift = 2; owl.pose = 'joy'; owl.hop = 1; for (let i = 0; i < 4; i++) sparks(g.cx + (i - 1.5) * g.hw * .4, g.base - (floors.length + 1.3) * g.fh * g.zoom, 12); } if (lift === 2 && owl.hop <= 0) owl.hop = 1; }
      junk.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 760 * dt; b.a += b.va * dt; }); junk = junk.filter(b => b.t < 1.6);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 300 * dt; }); bits = bits.filter(b => b.t < 1);
      dust.forEach(b => { b.t += dt; b.x += b.vx * dt; b.vx *= .96; b.y -= 10 * dt; }); dust = dust.filter(b => b.t < .7);
      draw(jy); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function rr(x, y, w, h, r, fill) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } }
    function draw(jy) {
      sky(); town(); house(); flying(); crane(jy); cradle();
      junk.forEach(b => { c.save(); c.globalAlpha = Math.min(1, (1.6 - b.t) * 2); c.translate(b.x, b.y); c.rotate(b.a); rr(-b.w / 2, -b.h / 2, b.w - 1, b.h - 1, 2, b.col); c.restore(); });
      dust.forEach(b => { c.globalAlpha = .6 * (1 - b.t / .7); c.fillStyle = '#E9CDBB'; c.beginPath(); c.arc(b.x, b.y, b.r * (1 + b.t * 2.4), 0, 7); c.fill(); }); c.globalAlpha = 1;
      fence();
      bits.forEach(b => { c.globalAlpha = 1 - b.t; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
      const t = Math.floor(api.top()); c.fillStyle = '#FDF8EF'; c.fillRect(0, 0, W, t + 1);
      const fh = 16 + dusk * 26, f = c.createLinearGradient(0, t, 0, t + fh); f.addColorStop(0, '#FDF8EF'); f.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = f; c.fillRect(0, t, W, fh);
    }
    function sky() {
      const p = api.progress(), f = c.createLinearGradient(0, g.top, 0, g.low);
      f.addColorStop(0, '#FDF3E7'); f.addColorStop(1, '#FAD9CB'); c.fillStyle = f; c.fillRect(0, 0, W, H);
      if (p) { c.globalAlpha = p * .55; const e = c.createLinearGradient(0, g.top, 0, g.low); e.addColorStop(0, '#FBE3C2'); e.addColorStop(1, '#F6B78F'); c.fillStyle = e; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      if (dusk) { c.globalAlpha = dusk; const e = c.createLinearGradient(0, g.top, 0, g.low); e.addColorStop(0, '#8E3F55'); e.addColorStop(.6, '#D9796A'); e.addColorStop(1, '#F3B27A'); c.fillStyle = e; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.globalAlpha = dusk * (.5 + .4 * Math.sin(time * 2 + i)); c.fillStyle = '#FDF1D6'; c.beginPath(); c.arc(rnd(i, 1) * W, g.top + 14 + rnd(i, 2) * (g.low - g.top) * .5, 1 + rnd(i, 3) * 1.3, 0, 7); c.fill(); } c.globalAlpha = 1; }
      else { const r = Math.min(26, (g.low - g.top) * .14), x = W * .86, y = mix(g.top + r + 18, g.low - r, p * .6); c.fillStyle = 'rgba(233,162,59,.2)'; c.beginPath(); c.arc(x, y, r * 1.5, 0, 7); c.fill(); c.fillStyle = '#F2BC62'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      const sp = q && q.level ? q.level === 2 ? 22 : 13 : 6;                                 // чем сложнее, тем сильнее ветер
      for (let i = 0; i < (W > 700 ? 6 : 3); i++) { const r = 12 + rnd(i, 4) * 12, x = (rnd(i, 5) * (W + 200) + (api.calm ? 0 : time * sp * (.6 + rnd(i, 6)))) % (W + 200) - 100, y = g.top + 26 + rnd(i, 7) * (g.low - g.top) * .4; c.fillStyle = dusk ? `rgba(253,220,200,${.8 - dusk * .5})` : 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, y, r * 1.9, r * .55, 0, 0, 7); c.ellipse(x - r * .3, y - r * .4, r * .8, r * .6, 0, 0, 7); c.ellipse(x + r * .6, y - r * .25, r * .6, r * .45, 0, 0, 7); c.fill(); }
      if (q && q.level && !api.calm && !dusk) for (let i = 0; i < 3; i++) { const x = (time * 34 + i * 26 + seed * 9) % (W + 260) - 60, y = g.top + 44 + Math.sin(time + i) * 8 + i * 7, w = Math.sin(time * 9 + i) * 4; c.strokeStyle = '#A56B70'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 7, y - w); c.quadraticCurveTo(x - 2, y - 2, x, y); c.quadraticCurveTo(x + 2, y - 2, x + 7, y - w); c.stroke(); }
    }
    function town() {                                             // соседние дома: уходят вниз, когда наш растёт
      const up = g.base - g.low;
      [[.18, '#F5D5C8', 46, .9, '#C0695F'], [.4, '#EEC3B4', 62, .6, '#A8534F']].forEach(([k, col, w, h, dk], n) => {
        const y = g.low + 10 + up * k;
        for (let i = -1; i * w < W + w; i++) {
          const bh = (30 + rnd(i + seed, n) * 70) * h * Math.min(1.5, (g.low - g.top) / 170), x = i * w + rnd(i, n + 8) * 12, bw = w * .86;
          c.fillStyle = col; c.fillRect(x, y - bh, bw, bh + up + 40);
          if (rnd(i + seed, n + 3) > .5) { c.beginPath(); c.moveTo(x - 3, y - bh); c.lineTo(x + bw / 2, y - bh - 13); c.lineTo(x + bw + 3, y - bh); c.fill(); }
          if (dusk) { c.globalAlpha = dusk * .7; c.fillStyle = dk; c.fillRect(x, y - bh, bw, bh + 40); c.globalAlpha = 1; }
          if (n) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const on = rnd(i * 7 + a, b + 20) > .6; c.fillStyle = dusk && on ? `rgba(255,210,122,${dusk})` : 'rgba(255,255,255,.28)'; if (y - bh + 10 + b * 15 < g.low) c.fillRect(x + 9 + a * 14, y - bh + 10 + b * 15, 6, 8); }
        }
      });
    }
    /* кусок фасада: стена, кладка, окна */
    function wall(x, y, w, h, col, wins, lit) {
      const [a, b] = FACE[col], r = Math.min(3, h * .1);
      rr(x - w / 2, y - h / 2, w, h, r, a);
      c.strokeStyle = b; c.globalAlpha *= .5; c.lineWidth = 1; const st = Math.max(6, h / 6); c.beginPath();
      for (let i = 1, yy = y - h / 2 + st; yy < y + h / 2 - 2; yy += st, i++) { c.moveTo(x - w / 2 + 2, yy); c.lineTo(x + w / 2 - 2, yy); for (let xx = x - w / 2 + (i % 2 ? 10 : 20); xx < x + w / 2 - 3; xx += 20) { c.moveTo(xx, yy); c.lineTo(xx, Math.min(yy + st, y + h / 2)); } }
      c.stroke(); c.globalAlpha /= .5;
      c.fillStyle = b; c.fillRect(x - w / 2, y + h / 2 - Math.max(3, h * .09), w, Math.max(3, h * .09));
      c.strokeStyle = b; c.lineWidth = 1.5; rr(x - w / 2 + .75, y - h / 2 + .75, w - 1.5, h - 1.5, r); c.stroke();
      const ww = Math.min(h * .5, w / wins * .5), wh = h * .56;
      for (let i = 0; i < wins; i++) {
        const wx = x - w / 2 + w * (i + .5) / wins, wy = y - h * .04, on = lit ? cut(lit, i * .12, i * .12 + .25) : 0;
        if (on) { const gl = c.createRadialGradient(wx, wy, 2, wx, wy, wh * 1.2); gl.addColorStop(0, `rgba(255,205,110,${.75 * on})`); gl.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = gl; c.fillRect(wx - wh * 1.2, wy - wh * 1.2, wh * 2.4, wh * 2.4); }
        rr(wx - ww / 2 - 2, wy - wh / 2 - 2, ww + 4, wh + 4, 3, '#FFFDF8'); rr(wx - ww / 2, wy - wh / 2, ww, wh, 2, on ? '#F7BE55' : '#C79A9A');
        if (on < 1 && !on) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(wx - ww / 2, wy + wh / 4); c.lineTo(wx + ww / 4, wy - wh / 2); c.lineTo(wx - ww / 2, wy - wh / 2); c.fill(); }
        c.fillStyle = '#FFFDF8'; c.fillRect(wx - 1, wy - wh / 2, 2, wh); c.fillRect(wx - ww / 2, wy - 1, ww, 2);
        c.fillStyle = b; c.fillRect(wx - ww / 2 - 4, wy + wh / 2 + 2, ww + 8, 2.5);
      }
    }
    const litAt = i => ft < 0 ? 0 : Math.max(0, ft - 1 - i * .13);
    function house() {
      c.save(); c.translate(g.cx, g.base); c.scale(g.zoom, g.zoom);
      rr(-g.hw / 2 - 10, -5, g.hw + 20, 14, 3, '#B98B7B'); c.fillStyle = '#A5786A'; c.fillRect(-g.hw / 2 - 10, 2, g.hw + 20, 80);
      const draw1 = (f, i, k) => {
        const age = time - f.at, sq = api.calm || age > .35 ? 0 : Math.sin(age / .35 * Math.PI) * .09, w = g.hw / f.n;
        for (let p = 0; p < k; p++) {
          const last = p === k - 1 || k === f.n && !f.sold, s = last ? sq : 0;
          c.save(); c.translate(-g.hw / 2 + w * (p + .5), -i * g.fh); c.scale(1 + s * .5, 1 - s);
          wall(0, -g.fh / 2, w, g.fh, f.col, f.n > 1 ? 1 : 3, litAt(i)); c.restore();
        }
      };
      floors.forEach((f, i) => { if (g.base - i * g.fh * g.zoom > g.top - 60 && g.base - (i + 1) * g.fh * g.zoom < g.low + 10 || ft >= 0) draw1(f, i, f.n); });
      if (part) {
        draw1(part, floors.length, part.k);
        const w = g.hw / part.n, y = -(floors.length + 1) * g.fh; c.setLineDash([5, 4]); c.strokeStyle = 'rgba(124,22,49,.45)'; c.lineWidth = 2; for (let p = part.k; p < part.n; p++) { rr(-g.hw / 2 + w * p + 3, y + 3, w - 6, g.fh - 5, 3); c.stroke(); } c.setLineDash([]);
      }
      if (ft >= 0) {                                              // крыша приезжает последней
        const n = floors.length, e = cut(ft, 0, .62), y = -n * g.fh - (1 - e * e) * 90, r = g.fh * .85, w = g.hw / 2 + 12;
        c.globalAlpha = Math.min(1, e * 4); c.fillStyle = '#8A4A44'; c.fillRect(g.hw * .24, y - r * 1.1, 14, r); c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(-w, y + 1); c.lineTo(-w * .62, y - r); c.lineTo(w * .62, y - r); c.lineTo(w, y + 1); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(124,22,49,.6)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { const t = k / 4, ww = mix(w * .62, w, t) - 2; c.beginPath(); c.moveTo(-ww, y - r + r * t); c.lineTo(ww, y - r + r * t); c.stroke(); }
        const on = cut(ft, 1.9, 2.1); c.fillStyle = '#FFFDF8'; c.beginPath(); c.arc(0, y - r * .46, r * .3 + 3, 0, 7); c.fill(); c.fillStyle = on ? '#F7BE55' : '#C79A9A'; c.beginPath(); c.arc(0, y - r * .46, r * .3, 0, 7); c.fill();
        if (!api.calm && ft > 1.2) for (let k = 0; k < 4; k++) { const t = (ft * .5 + k / 4) % 1; c.globalAlpha = .5 * (1 - t); c.fillStyle = '#FDE9DC'; c.beginPath(); c.arc(g.hw * .24 + 7 + Math.sin(t * 5 + k) * 5, y - r * 1.2 - t * 34, 4 + t * 6, 0, 7); c.fill(); }
        c.globalAlpha = 1;
      }
      c.restore();
    }
    function flying() {
      const f = fly; if (!f || !f.cw) return;
      c.save(); c.translate(f.cx, f.cy); c.rotate(f.a || 0); wall(0, 0, f.cw, f.ch, f.col, f.n > 1 ? 1 : 3, 0);
      if (f.crack) { c.strokeStyle = '#5F2338'; c.lineWidth = 2; c.lineJoin = 'round'; for (let k = 0; k < 3; k++) { let x = (k - 1) * f.cw * .3, y = -f.ch / 2; c.beginPath(); c.moveTo(x, y); for (let j = 1; j <= 5 * f.crack + 1 && j < 6; j++) { x += (rnd(j, k + 30) - .5) * f.cw * .16; y += f.ch / 5; c.lineTo(x, y); } c.stroke(); } }
      c.restore();
    }
    function crane(jy) {
      const out = ft >= 0 ? cut(ft, .7, 1.5) : 0; if (out >= 1) return;                     // достроили: кран уезжает
      const wide = W > 700, mx = g.cx - g.hw / 2 - (wide ? 92 : Math.min(46, (g.cx - g.hw / 2) * .62)), end = Math.min(W - 8, g.cx + g.hw / 2 + (wide ? 60 : 34)), m = wide ? 11 : 8, A = '#E2A03A', B = '#B9742A';
      c.save(); c.globalAlpha = 1 - out; c.translate(-out * 60, 0); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = B; c.lineWidth = 2; c.beginPath(); const st = m * 2.4, off = ((g.base % st) + st) % st;
      for (let y = jy + off - st, i = Math.round((g.base - jy - off) / st); y < g.low + 20; y += st, i--) { if (y < jy) continue; c.moveTo(mx - m, y); c.lineTo(mx + m, y + st); c.moveTo(mx + m, y); c.lineTo(mx - m, y + st); } c.stroke();
      c.strokeStyle = A; c.lineWidth = 4; c.beginPath(); c.moveTo(mx - m, jy); c.lineTo(mx - m, g.low + 20); c.moveTo(mx + m, jy); c.lineTo(mx + m, g.low + 20); c.stroke();
      const back = mx - Math.min(60, mx - 4); c.strokeStyle = B; c.lineWidth = 1.5; c.beginPath(); for (let x = mx + m; x < end - 8; x += 14) { c.moveTo(x, jy); c.lineTo(x + 7, jy - 8); c.lineTo(x + 14, jy); } c.moveTo(mx, jy - 18); c.lineTo(end - 20, jy - 8); c.moveTo(mx, jy - 18); c.lineTo(back + 6, jy); c.stroke();
      c.strokeStyle = A; c.lineWidth = 4; c.beginPath(); c.moveTo(back, jy); c.lineTo(end, jy); c.moveTo(mx + m, jy - 8); c.lineTo(end - 8, jy - 8); c.lineTo(end, jy); c.moveTo(mx - m, jy); c.lineTo(mx, jy - 18); c.lineTo(mx + m, jy); c.stroke();
      rr(back, jy - 3, Math.min(20, mx - back - m), 17, 3, '#7C1631');
      rr(mx - m - 3, jy + 4, m * 2 + 6, 20, 4, '#A3203F'); rr(mx - m + 1, jy + 8, m * 2 - 2, 9, 2, '#FBE6DF');
      const x = g.tro, hy = Math.max(jy + 14, g.hook), sw = fly || api.calm ? 0 : Math.sin(time * 1.6) * 3;
      rr(x - 11, jy + 1, 22, 7, 3, '#7C1631'); c.strokeStyle = '#6E4A4E'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, jy + 8); c.lineTo(x - 2 + sw, hy); c.moveTo(x + 4, jy + 8); c.lineTo(x + 2 + sw, hy); c.stroke();
      if (fly && fly.cw && !fly.crack) { c.beginPath(); c.moveTo(x, hy + 3); c.lineTo(fly.cx - fly.cw * .32, fly.cy - fly.ch / 2 + 1); c.moveTo(x, hy + 3); c.lineTo(fly.cx + fly.cw * .32, fly.cy - fly.ch / 2 + 1); c.stroke(); }
      rr(x - 6 + sw, hy - 4, 12, 9, 3, '#7C1631'); if (!fly) { c.strokeStyle = '#6E4A4E'; c.lineWidth = 3; c.beginPath(); c.arc(x + sw, hy + 10, 5, -1.4, 2.6); c.stroke(); }
      c.restore();
    }
    function cradle() {                                           // совёнок-строитель в подвесной люльке
      const p = P[owl.pose]; if (!p.width) return;
      const s = g.low - g.top, oh = owlH(s) * (owl.pose === 'joy' ? .96 : 1), ow = oh * p.width / p.height, room = W - (g.cx + g.hw / 2), x = g.cx + g.hw / 2 + Math.min(room / 2, ow * .75 + 14) + (W > 700 ? 34 : 2), y = g.oy + (api.calm ? 0 : Math.sin(time * 1.3) * 2), w = Math.min(room - 10, owlH(s) * .86), out = ft >= 0 ? cut(ft, .3, 1) : 0;
      if (out < 1) { c.globalAlpha = 1 - out; c.strokeStyle = '#8C6A60'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 + 3, g.top); c.lineTo(x - w / 2 + 3, y); c.moveTo(x + w / 2 - 3, g.top); c.lineTo(x + w / 2 - 3, y); c.stroke(); c.globalAlpha = 1; }
      const hop = api.calm ? 0 : Math.abs(Math.sin(owl.hop * Math.PI * 2)) * 13 * Math.min(1, owl.hop * 2), sx = Math.sin(owl.shake * 28) * owl.shake * 5, b = api.calm ? 0 : Math.sin(time * 2.4) * .012;
      c.save(); c.translate(x + sx, y - hop); c.scale(1 - b, 1 + b); c.drawImage(p, -ow / 2, -oh, ow, oh); helmet(CAP[owl.pose], ow, oh); c.restore();
      if (out < 1) { c.globalAlpha = 1 - out; rr(x - w / 2, y - 2, w, 8, 3, '#B9742A'); rr(x - w / 2, y - 2, w, 4, 2, '#E2A03A'); rr(x - w / 2, y - oh * .2, w, 4, 2, '#E2A03A'); c.strokeStyle = '#B9742A'; c.lineWidth = 2; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(x - w / 2 + w * k / 4, y - oh * .2); c.lineTo(x - w / 2 + w * k / 4, y); } c.stroke(); c.globalAlpha = 1; }
    }
    function helmet([x, y, w, a], ow, oh) {
      const r = ow * w / 2; c.save(); c.translate(-ow / 2 + ow * x, -oh + oh * y); c.rotate(a);
      c.fillStyle = '#E9A23B'; c.beginPath(); c.ellipse(0, 0, r, r * .78, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#F6C673'; c.beginPath(); c.ellipse(-r * .4, -r * .34, r * .22, r * .3, .4, 0, 7); c.fill();
      c.fillStyle = '#C9812A'; rr(-r * .13, -r * .84, r * .26, r * .84, r * .1); c.fill(); rr(-r * 1.14, -r * .1, r * 2.28, r * .2, r * .1); c.fill(); c.restore();
    }
    function fence() {                                            // забор стройки: на нём лежат блоки
      const y = g.low; c.fillStyle = '#DDB08C'; c.fillRect(0, y, W, H - y + 2);
      for (let x = W / 2 % 38 - 38, i = 0; x < W; x += 38, i++) { c.fillStyle = i % 2 ? '#EACAA9' : '#E6C19D'; rr(x + 1, y, 36, H - y + 8, 3); c.fill(); c.fillStyle = 'rgba(138,91,63,.35)'; c.beginPath(); c.arc(x + 19, y + 24, 1.8, 0, 7); c.fill(); }
      c.save(); c.beginPath(); c.rect(0, y - 2, W, 12); c.clip(); c.fillStyle = '#FDF1E6'; c.fillRect(0, y - 2, W, 12); c.fillStyle = '#A3203F'; for (let x = -12; x < W + 12; x += 26) { c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x + 12, y - 2); c.lineTo(x + 25, y - 2); c.lineTo(x + 13, y + 10); c.fill(); } c.restore();
      c.fillStyle = 'rgba(67,19,34,.16)'; c.fillRect(0, y + 10, W, 4);
      if (dusk) { c.fillStyle = `rgba(95,35,56,${dusk * .3})`; c.fillRect(0, y - 2, W, H - y + 4); }
    }

    return { begin, ask, stop, key, resize: () => { resize(); if (box && box.firstElementChild && ft < 0) { yardY = box.firstElementChild.offsetTop + api.layer.getBoundingClientRect().top - canvas.getBoundingClientRect().top - 18; } }, auto: play };
  }
};
