/* Режим «Полёт через кольца»: совёнок летит, ученик выбирает кольцо с буквой */
window.MODE = {
  help: 'Нажми на кольцо, в которое лететь',
  mapHint: 'Выбери облако и отправляйся в полёт',
  icon(done) {
    const at = [[33, 64], [59, 64], [85, 64]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="32" ry="5" fill="#F3DCD2"/><path d="M28 92a21 21 0 01-3-41.800A30 30 0 0180 36a25 25 0 0116 48.500c-3 5-8 7.500-14 7.500z" fill="#F8D9D3"/><path d="M27 50c3-13 14-20 26-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${at.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="14" fill="${done[i] ? '#E9A23B' : '#fff'}" stroke="${done[i] ? '#A3203F' : '#DFA9A8'}" stroke-width="4"/>`).join('')}</svg>`;
  },

  create(canvas, api) {
    const c = canvas.getContext('2d');
    const pic = n => { const i = new Image(); i.src = `../assets/img/${n}.webp`; return i; };
    const owlFly = pic('joy'), owlWait = pic('wave');
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, drift = 0, pace = 1;
    let q = null, gate = null, old = [], bits = [], aim = -1, frozen = false;
    const owl = { y: 0, tilt: 0, dizzy: 0 };
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: i / 9 + Math.random() * .08, y: Math.random(), s: .5 + Math.random() * .8, v: .25 + Math.random() * .35 }));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      if (gate) layout();
    }
    const ox = () => Math.max(70, Math.min(W * .24, 330));
    const floor = () => H - Math.max(54, H * .1);
    const band = () => { const t = api.top() + 4; return { t, h: floor() - t }; };

    function layout() {
      const b = band(), n = gate.rings.length;
      const r = n > 2 ? Math.min(54, b.h * .145) : Math.min(72, b.h * .2);
      gate.rings.forEach((g, i) => { g.r = r; g.home = b.t + b.h * (n > 2 ? .17 + i * .33 : .25 + i * .5); g.y = g.home; });
    }
    function spawn() {
      gate = { x: W + 90, rings: q.options.map(letter => ({ letter, state: '' })), done: false, seed: Math.random() * 6 };
      layout(); aim = -1;
    }

    function begin() { resize(); old = []; bits = []; gate = null; frozen = false; owl.y = band().t + band().h / 2; owl.dizzy = 0; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function ask(next) { q = next; frozen = false; if (gate) old.push(gate); spawn(); }
    function stop() { cancelAnimationFrame(raf); gate = null; }

    function choose(y) {
      if (!gate || gate.done) return;
      let best = 0;
      gate.rings.forEach((g, i) => { if (Math.abs(g.y - y) < Math.abs(gate.rings[best].y - y)) best = i; });
      aim = best;
    }
    const where = e => e.clientY - canvas.getBoundingClientRect().top;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); choose(where(e)); });
    canvas.addEventListener('pointermove', e => { if (e.buttons || e.pressure) choose(where(e)); });
    function key(k) {
      if (!gate || gate.done) return false;
      const i = gate.rings.findIndex(g => g.letter === k);
      if (i >= 0) aim = i;
      else if (k === 'arrowup') aim = aim < 0 ? 0 : Math.max(0, aim - 1);
      else if (k === 'arrowdown') aim = aim < 0 ? gate.rings.length - 1 : Math.min(gate.rings.length - 1, aim + 1);
      else return false;
      return true;
    }

    function pass() {
      gate.done = true;
      if (aim < 0) { // никуда не направили: слово прилетит ещё раз, без штрафа
        api.note(MODE.help); old.push(gate); spawn(); return;
      }
      const g = gate.rings[aim], ok = api.answer(g.letter);
      g.state = ok ? 'ok' : 'bad';
      if (ok) { burst(ox(), g.y); api.settle(true, ox(), g.y); }
      else { owl.dizzy = 1; frozen = true; setTimeout(() => api.settle(false), 600); }
    }
    function burst(x, y) {
      if (api.calm) return;
      const cols = ['#E9A23B', '#A3203F', '#F3B7B4', '#fff'];
      for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, v = 90 + Math.random() * 210; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: 3 + Math.random() * 4, col: cols[i % 4] }); }
    }

    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      pace += ((frozen ? .06 : 1) - pace) * Math.min(1, dt * 5);
      drift += dt * pace * (api.calm ? 20 : 120);
      if (gate) move(dt);
      const target = gate && aim >= 0 && !gate.gone ? gate.rings[aim].y : band().t + band().h / 2;
      const dy = (target - owl.y) * Math.min(1, dt * 7);
      owl.y += dy; owl.tilt += (Math.max(-.35, Math.min(.35, dy * .05)) - owl.tilt) * Math.min(1, dt * 10);
      owl.dizzy = Math.max(0, owl.dizzy - dt * .9);
      old.forEach(g => { g.x -= dt * 420 * pace; }); old = old.filter(g => g.x > -120);
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 260 * dt; }); bits = bits.filter(b => b.t < .8);
      draw();
      raf = requestAnimationFrame(tick);
    }
    function move(dt) {
      if (gate.done) { gate.x -= dt * 420 * pace; if (gate.x < ox() - 70) gate.gone = true; return; }
      const way = W + 90 - ox();
      const wait = q.level === 0 || api.calm;                 // лёгкий уровень: кольца ждут ученика
      const secs = wait ? 1.5 : (q.level === 1 ? 4.6 : 3.1) + (q.long ? 4.5 : 0);
      const rest = ox() + Math.min(W * .48, 380);
      let v = way / secs;
      if (aim >= 0) v = Math.max(v, way / 1.5);
      else if (wait) v = gate.x > rest ? Math.min(way / 1.1, (gate.x - rest) * 3 + 8) : 0;
      gate.x -= v * dt;
      const sway = api.calm ? 0 : [4, 12, 24][q.level];
      gate.rings.forEach((g, i) => { g.y = g.home + Math.sin(time * (1.1 + q.level * .35) + gate.seed + i * 2.4) * Math.min(sway, g.r * .4); });
      if (gate.x <= ox()) { gate.x = ox(); pass(); }
    }

    /* ---------- рисование ---------- */
    function draw() {
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#FDF8EF'); sky.addColorStop(.45, '#FDF1EA'); sky.addColorStop(1, '#F9D8D0');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      const top = api.top();
      clouds.forEach(k => {
        const span = W + 260, x = ((k.x * span - drift * k.v) % span + span) % span - 130, y = top + 10 + k.y * (floor() - top - 90);
        cloud(x, y, k.s);
      });
      hill(.35, 46, '#F6CFC8', H * .1 + 34, 210); hill(.7, 26, '#EDB0AC', H * .1, 150);
      const all = gate ? old.concat(gate) : old;
      all.forEach(g => g.rings.forEach(r => ring(g, r, 0)));
      wind(); bird();
      all.forEach(g => g.rings.forEach(r => ring(g, r, 1)));
      bits.forEach(b => { c.globalAlpha = 1 - b.t / .8; c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    function cloud(x, y, s) {
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath();
      c.arc(x, y, 24 * s, 0, 7); c.arc(x + 30 * s, y - 12 * s, 30 * s, 0, 7); c.arc(x + 64 * s, y, 24 * s, 0, 7);
      c.rect(x, y, 64 * s, 24 * s); c.fill();
    }
    function hill(v, amp, col, base, len) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 12; x += 12) { const u = (x + drift * v) / len; c.lineTo(x, H - base - Math.sin(u) * amp * .5 - Math.sin(u * .43 + 2) * amp * .5); }
      c.lineTo(W, H); c.fill();
    }
    function ring(g, r, front) {
      const w = r.r * .64, hot = gate === g && !g.done && aim >= 0 && g.rings[aim] === r;
      const main = r.state === 'ok' ? '#E9A23B' : r.state === 'bad' ? '#B9A3A6' : '#A3203F';
      c.lineCap = 'butt';
      if (!front) {
        c.fillStyle = hot ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.72)'; c.beginPath(); c.ellipse(g.x, r.y, w, r.r, 0, 0, 7); c.fill();
        arc(g.x, r.y, w, r.r, 1.5708, 4.7124, main, hot);
        if (!r.state || r.state === 'bad') {
          const word = r.letter || 'без ь';
          c.fillStyle = r.state ? '#8C7478' : '#431322'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.font = `900 ${r.letter ? r.r * .86 : r.r * .4}px Nunito, sans-serif`; c.fillText(word, g.x, r.y + (r.letter ? -r.r * .05 : 0));
        }
      } else arc(g.x, r.y, w, r.r, -1.5708, 1.5708, main, hot);
    }
    function arc(x, y, w, h, a, b, col, hot) {
      c.strokeStyle = col; c.lineWidth = hot ? 13 : 10; c.beginPath(); c.ellipse(x, y, w, h, 0, a, b); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x - 2, y - 2, w, h, 0, a, b); c.stroke();
    }
    function wind() {
      if (api.calm) return;
      c.strokeStyle = 'rgba(163,32,63,.22)'; c.lineWidth = 4; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const l = (time * 1.6 + i / 3) % 1, x = ox() - 46 - l * 70, y = owl.y - 18 + i * 22; c.globalAlpha = (1 - l) * pace; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 24, y); c.stroke(); }
      c.globalAlpha = 1;
    }
    function bird() {
      const p = owl.dizzy > 0 ? owlWait : owlFly; if (!p.width) return;
      const h = Math.max(92, Math.min(132, band().h * .34)), w = h * p.width / p.height;
      const flap = api.calm ? 0 : Math.sin(time * 11) * .035;
      c.save(); c.translate(ox(), owl.y + (api.calm ? 0 : Math.sin(time * 3) * 4));
      c.rotate(.16 + owl.tilt + Math.sin(owl.dizzy * 22) * .3 * owl.dizzy); c.scale(1 + flap, 1 - flap);
      c.drawImage(p, -w / 2, -h / 2, w, h); c.restore();
    }

    return { begin, ask, stop, key, resize };
  }
};
