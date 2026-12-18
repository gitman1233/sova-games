/* Режим «Прыжки вверх»: совёнок прыгает по веткам от корней к кроне */
window.MODE = {
  help: 'Нажми на ветку, куда прыгнуть',
  mapHint: 'Выбери дерево и начни подъём',
  icon(done) {
    const at = [[38, 66], [80, 50], [50, 32]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="38" ry="6" fill="#F3DCD2"/><path d="M59 6c15 0 25 9 27 19 13 2 21 12 20 25-1 12-10 20-21 21-5 9-15 14-26 14s-21-5-26-14C22 70 13 62 12 50c-1-13 7-23 20-25C34 15 44 6 59 6z" fill="#A9C393"/><path d="M36 111c12-4 17-12 17-26h12c0 14 6 22 18 26-9 0-14-2-18-6-1 4-3 6-6 6s-5-2-6-6c-4 4-9 6-17 6z" fill="#8A5B3F"/>${at.map(([x, y], i) => `<path d="M${x - 14} ${y}c4-12 20-16 29-11-1 13-16 21-29 11z" fill="${done[i] ? '#A3203F' : '#DDE9D0'}" stroke="${done[i] ? '#7C1631' : '#7F9E69'}" stroke-width="2"/>`).join('')}</svg>`;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = `../assets/img/${n}.webp`; return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), books: pic('books') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, cam = 0, q = null, left = 0, limit = 0;
    let past = [], next = [], bits = [], step = 0, jump = null, shown = 0;
    const owl = { x: 0, h: 0, pose: 'think', squash: 0 };       // h: высота над землёй
    const puffs = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), s: .5 + Math.random() * .8 }));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5), was = W;
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (was && was !== W) { past.forEach(b => { b.x = W / 2 + (b.x - was / 2) * Math.min(1, W / was); }); if (next.length) place(); owl.x = past.length ? past.at(-1).x : W / 2; }
    }
    const base = () => H - Math.max(66, H * .12);               // где на экране стоит совёнок
    const gap = () => Math.max(150, Math.min(250, (base() - api.top()) * .56));
    const sy = h => base() - (h - cam);
    const bird = () => Math.max(88, Math.min(126, gap() * .58));

    function place() {
      const off = Math.min(W * .29, 230), n = next.length;
      next.forEach((b, i) => { b.home = W / 2 + (n === 2 ? (i ? off : -off) : (i - 1) * off * 1.08); b.x = b.home; b.h = past.at(-1).h + gap() * (n === 3 && i === 1 ? (W < 600 ? 1.3 : 1.16) : 1); });
    }
    function begin() {
      resize(); past = [{ x: W / 2, h: 0, ground: true }]; next = []; bits = []; jump = null; step = 0; cam = 0; time = 0; shown = 0;
      owl.x = W / 2; owl.h = 0; owl.pose = 'think'; owl.squash = 0;
      prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function ask(n) {
      q = n; shown = 0; owl.pose = 'think';
      next = q.options.map((letter, i) => ({ letter, seed: i * 2 + Math.random(), state: '', dip: 0 }));
      place();
      limit = q.level === 2 && !api.calm ? (q.long ? 24 : 11) : 0; left = limit;
    }
    function stop() { cancelAnimationFrame(raf); next = []; }

    function go(b) {
      if (jump || !next.includes(b) || next.some(x => x.state)) return;
      b.state = 'go'; owl.pose = 'joy';
      jump = { x0: owl.x, h0: owl.h, b, t: 0, dur: .46, end: () => land(b) };
    }
    function land(b) {
      const ok = api.answer(b.letter), y = sy(b.h) - 62;
      owl.squash = 1; b.dip = 1;
      if (ok) {
        b.state = 'ok'; step++; leaves(b.x, b.h + 40, ['#E9A23B', '#A3203F', '#86A570'], 20);
        past.push({ x: b.x, h: b.h }); if (past.length > 6) past.splice(1, 1);
        next = next.filter(o => o !== b).map(o => (o.state = 'fade', o.t = 0, o));
        api.settle(true, b.x, y);
      } else {
        b.state = 'break'; b.t = 0; owl.pose = 'wave'; leaves(b.x, b.h, ['#86A570', '#8A5B3F'], 18);
        const p = past.at(-1);
        setTimeout(() => { jump = { x0: owl.x, h0: owl.h, b: p, t: 0, dur: .5, fall: true, end: () => { owl.squash = 1; owl.pose = 'think'; api.settle(false); } }; }, 260);
      }
    }
    function timeout() {                                           // ветка не выдержала: слово то же, без штрафа
      api.note('Ветка сломалась! Прыгай быстрее');
      const p = past.at(-1);
      leaves(p.x, p.h, ['#86A570', '#8A5B3F'], 18);
      if (past.length > 1) { past.pop(); const d = past.at(-1); jump = { x0: owl.x, h0: owl.h, b: d, t: 0, dur: .5, fall: true, end: () => { owl.squash = 1; ask(q); } }; }
      else left = limit;
    }
    function leaves(x, h, cols, n) {
      if (api.calm) return;
      for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - .5) * 60, h, vx: (Math.random() - .5) * 220, vh: 60 + Math.random() * 190, a: Math.random() * 6, t: 0, col: cols[i % cols.length] });
    }

    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.addEventListener('pointerdown', e => {
      const [x, y] = spot(e); if (!next.length || next.some(b => b.state)) return;
      if (y > sy(next[0].h) + gap() * .62) return;              // нажатие на самого совёнка не считается
      go(next.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]);
    });
    function key(k) {
      if (!next.length || next.some(b => b.state)) return false;
      const b = next.find(o => o.letter === k) || (k === 'arrowleft' ? next[0] : k === 'arrowright' ? next.at(-1) : k === 'arrowup' && next.length === 3 ? next[1] : null);
      if (!b) return false;
      go(b); return true;
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt; shown = Math.min(1, shown + dt * 3.5);
      const sway = api.calm ? 0 : [0, 16, 30][q ? q.level : 0] * (next.length > 2 ? .3 : 1) * Math.min(1, W / 600 + .25);
      next.forEach(b => { if (!b.state) b.x = b.home + Math.sin(time * 1.5 + b.seed) * sway; if (b.t !== undefined) b.t += dt; b.dip = Math.max(0, b.dip - dt * 2.5); });
      next = next.filter(b => !(b.state === 'fade' && b.t > .3) && !(b.state === 'break' && b.t > 1.2));
      if (limit && !jump && next.length && !next.some(b => b.state)) { left -= dt; if (left <= 0) timeout(); }
      if (jump) {
        const j = jump; j.t += dt / j.dur; const t = Math.min(1, j.t);
        owl.x = j.x0 + (j.b.x - j.x0) * t;
        owl.h = j.fall ? j.h0 + (j.b.h - j.h0) * t * t : j.h0 + (j.b.h - j.h0) * t + Math.sin(t * Math.PI) * gap() * .3;
        if (t >= 1) { jump = null; j.end(); }
      }
      owl.squash = Math.max(0, owl.squash - dt * 4);
      cam += (past.length ? past.at(-1).h - cam : 0) * Math.min(1, dt * 4);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.h += b.vh * dt; b.vh -= 420 * dt; b.a += dt * 5; }); bits = bits.filter(b => b.t < 1.1);
      draw(); raf = requestAnimationFrame(tick);
    }

    /* ---------- рисование ---------- */
    function draw() {
      const p = api.progress(), g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#FDF8EF'); g.addColorStop(.5, p > .5 ? '#FCEBE4' : '#FBF4E6'); g.addColorStop(1, p > .5 ? '#F7D3CC' : '#EFEFD9');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      puffs.forEach(k => { const s = H + 160, y = ((k.y * s + cam * .35) % s + s) % s - 80; cloud(k.x * W, y, k.s); });
      trunk();
      const t = api.top(), fog = c.createLinearGradient(0, t - 10, 0, t + 70);
      fog.addColorStop(0, '#FDF8EF'); fog.addColorStop(1, 'rgba(253,248,239,0)');
      c.fillStyle = fog; c.fillRect(0, 0, W, t + 70);
      const last = past.at(-1);
      past.forEach(b => { if (!b.ground) branch(b, b === last && limit ? 1 - left / limit : 0); });
      next.forEach(b => branch(b, 0));
      if (sy(0) < H + 60) ground();
      next.forEach(b => { if (!b.state || b.state === 'fade') sign(b); });
      owlet();
      bits.forEach(b => { c.save(); c.translate(b.x, sy(b.h)); c.rotate(b.a); c.globalAlpha = 1 - b.t / 1.1; c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 9, 4.5, 0, 0, 7); c.fill(); c.restore(); });
    }
    function cloud(x, y, s) {
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 28 * s, y - 11 * s, 28 * s, 0, 7); c.arc(x + 60 * s, y, 22 * s, 0, 7); c.rect(x, y, 60 * s, 22 * s); c.fill();
    }
    const half = y => Math.min(46, W * .085) + 5 * Math.sin((y - cam) * .012);   // половина толщины ствола
    function trunk() {
      const bottom = Math.min(H + 60, sy(0) + 14);
      c.fillStyle = '#A9785A'; c.beginPath(); c.moveTo(W / 2 - half(0), 0);
      for (let y = 0; y <= bottom; y += 20) c.lineTo(W / 2 - half(y), y);
      for (let y = bottom; y >= 0; y -= 20) c.lineTo(W / 2 + half(y + 90), y);
      c.fill();
      c.strokeStyle = 'rgba(94,56,36,.28)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let k = Math.floor((cam - 200) / 70); k < (cam + H) / 70; k++) { const y = sy(k * 70), x = W / 2 + ((k * 37) % 5 - 2) * 10; if (y > bottom - 40) continue; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 14, x, y + 30); c.stroke(); }
    }
    function ground() {
      const y = sy(0) + 8;
      c.fillStyle = '#8FAE78'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y + 12); c.quadraticCurveTo(W / 2, y - 22, W, y + 12); c.lineTo(W, H + 80); c.lineTo(0, H + 80); c.fill();
      c.fillStyle = '#9B6A4C'; c.beginPath(); c.rect(0, y + 34, W, H); c.fill();
      c.strokeStyle = '#A9785A'; c.lineCap = 'round';
      [[-1, 150, 46, 16], [1, 160, 40, 16], [-1, 80, 70, 13], [1, 70, 74, 13], [-1, 240, 30, 11], [1, 250, 34, 11]].forEach(([d, x, dy, w]) => { c.lineWidth = w; c.strokeStyle = '#C4967A'; c.beginPath(); c.moveTo(W / 2 + d * 20, y + 4); c.quadraticCurveTo(W / 2 + d * x * .5, y + 10, W / 2 + d * x, y + dy); c.stroke(); });
    }
    function branch(b, strain) {
      let y = sy(b.h) + (b.dip || 0) * 9 + strain * 15, a = 1, fall = 0;
      if (y < -80 || y > H + 120) return;
      if (b.state === 'fade') a = 1 - b.t / .3;
      else if (b.state === 'break') { fall = b.t * b.t * 620; a = Math.max(0, 1 - b.t); }
      else if (next.includes(b)) a = shown;
      const d = b.x < W / 2 ? -1 : 1, mid = Math.abs(b.x - W / 2) < 30, sx = W / 2 + (mid ? 0 : d * 26), reach = mid ? 62 : 44;
      c.save(); c.globalAlpha = a; c.translate(0, fall);
      if (strain > .55 && !api.calm) c.translate(Math.sin(time * 50) * (strain - .5) * 5, 0);
      c.strokeStyle = strain > .55 ? '#C0694A' : '#8A5B3F'; c.lineCap = 'round'; c.lineWidth = 17;
      c.beginPath(); if (mid) { c.moveTo(b.x - reach, y + 4); c.lineTo(b.x + reach, y + 4); } else { c.moveTo(sx, y + 40); c.quadraticCurveTo(b.x - d * 40, y + 6, b.x + d * reach, y + 4); } c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 4; c.beginPath(); if (mid) { c.moveTo(b.x - reach, y); c.lineTo(b.x + reach, y); } else { c.moveTo(b.x - d * 30, y + 2); c.lineTo(b.x + d * reach, y); } c.stroke();
      leaf(b.x + d * (reach + 6), y - 4, 15, d > 0 ? -.5 : 3.6, '#86A570'); leaf(b.x + d * (reach - 8), y + 14, 13, d > 0 ? .8 : 2.3, '#6F9159'); leaf(b.x - d * (reach - 14), y + 16, 12, d > 0 ? 1.8 : 1.3, '#86A570');
      c.restore();
    }
    function leaf(x, y, r, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r, -r * .9, r * 2, 0); c.quadraticCurveTo(r, r * .9, 0, 0); c.fill(); c.restore(); }
    function sign(b) {
      const r = Math.min(42, gap() * .21) * (next.length > 2 && W < 600 ? .78 : 1), x = b.x, y = sy(b.h) - r - 12, s = b.state === 'fade' ? Math.max(0, 1 - b.t / .3) : .6 + .4 * shown;
      c.save(); c.globalAlpha = b.state === 'fade' ? s : shown; c.translate(x, y); c.scale(s, s);
      c.fillStyle = '#4F7040'; c.beginPath(); c.moveTo(-r * 1.25, r * .5); c.bezierCurveTo(-r * 1.3, -r * .8, r * .2, -r * 1.35, r * 1.3, -r * .85); c.bezierCurveTo(r * 1.35, r * .5, r * .1, r * 1.4, -r * 1.25, r * .5); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 1.1, r * .45); c.quadraticCurveTo(0, r * .2, r * 1.1, -r * .7); c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `900 ${b.letter ? (b.letter.length > 1 ? r * .8 : r * 1.2) : r * .62}px Nunito, sans-serif`; c.fillText(b.letter || 'без ь', 0, b.letter ? -r * .04 : 0);
      c.restore();
    }
    function owlet() {
      const p = P[owl.pose]; if (!p.width) return;
      const h = bird(), w = h * p.width / p.height, strain = limit && !jump && past.length > 1 ? 1 - left / limit : 0;
      const breathe = api.calm ? 0 : Math.sin(time * 2.4) * .012, s = owl.squash * .13;
      c.save(); c.translate(owl.x, sy(owl.h) + 6 + strain * 15); c.scale(1 + s - breathe, 1 - s + breathe);
      if (jump && !jump.fall) c.rotate((jump.b.x - jump.x0) / W * .4 * Math.sin(Math.min(1, jump.t) * Math.PI));
      c.drawImage(p, -w / 2, -h, w, h); c.restore();
    }

    return { begin, ask, stop, key, resize };
  }
};
