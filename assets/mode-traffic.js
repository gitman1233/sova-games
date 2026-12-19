/* Режим «Светофор»: совёнок едет по дороге-предложению, на каждом стыке ученик решает, стоп (запятая) или едем.
   Задание: { t: 'Он сказал, что[,] если не спешить[,] *то* успеем.', h: 'почему' }
   [,] запятая нужна, [] запятой нет, *то* вторая часть союза (подсвечивается в разборе) */
(() => {
  const memo = new Map();
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function parse(d) {
    let p = memo.get(d);
    if (!p) {
      const raw = d.t.split(/\[(,?)\]/), segs = [], forks = [];
      raw.forEach((x, i) => i % 2 ? forks.push(x === ',') : segs.push(x));
      memo.set(d, p = { segs, forks });
    }
    return p;
  }
  const plain = s => s.replace(/\*/g, '');
  /* последнее слово перед стыком не отрываем от знака */
  const html = (d, mark) => {
    const { segs, forks } = parse(d);
    return segs.map((s, i) => {
      const body = esc(mark === 'sol' ? s : plain(s)), at = body.lastIndexOf(' ');
      const tail = i < forks.length ? (mark === 'sol' ? (forks[i] ? '<em>,</em>' : '<i class="tnc"></i>') : `<i class="tj" data-j="${i}"></i>`) : '';
      const rich = tail ? `${body.slice(0, at + 1)}<span class="tw">${body.slice(at + 1)}${tail}</span>` : body;
      return `<span class="ts" data-s="${i}">${rich}</span>`;
    }).join('').replace(/\*([^*]+)\*/g, '<b class="ally">$1</b>');
  };

  window.MODE = {
    help: 'Стоп, если здесь нужна запятая. Едем, если не нужна',
    mapHint: 'Выбери улицу и садись за руль',
    dom: true,
    prompt: d => html(d),
    solution: d => html(d, 'sol'),
    check(d) {
      const { segs, forks } = parse(d);
      if (!forks.length) return 'нет ни одного стыка';
      if (forks.length > 6) return 'стыков больше шести';
      const t = segs.join('');
      if (!/[.!?]$/.test(t)) return 'нет точки в конце';
      if (/ {2}| ,|,,|[\[\]]/.test(d.t.replace(/\[,?\]/g, ''))) return 'лишние пробелы или скобки: ' + d.t;
      if ((t.match(/\*/g) || []).length % 2) return 'непарная звёздочка';
      if (segs.slice(1).some(s => !/^( |[.!?])/.test(s))) return 'после стыка нет пробела';
      if (d.h.length > 210) return 'длинная подсказка';
      return null;
    },
    icon(done) {
      const at = [30, 54, 78], on = ['#A3203F', '#E9A23B', '#5F7F4C'];
      return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="110" rx="36" ry="6" fill="#F3DCD2"/><rect x="54" y="90" width="10" height="20" rx="3" fill="#7A4A57"/><path d="M34 24h-12c0 9 5 14 12 14zM84 24h12c0 9-5 14-12 14zM34 48h-12c0 9 5 14 12 14zM84 48h12c0 9-5 14-12 14zM34 72h-12c0 9 5 14 12 14zM84 72h12c0 9-5 14-12 14z" fill="#8F5B69"/><rect x="33" y="10" width="52" height="84" rx="18" fill="#5A2A3C"/><path d="M42 18c4-3 9-4 14-4" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none" stroke-linecap="round"/>${at.map((y, i) => `<circle cx="59" cy="${y}" r="10.500" fill="${done[i] ? on[i] : '#F3D5CF'}" stroke="${done[i] ? '#FDF8EF' : '#C9929A'}" stroke-width="2.500"/>`).join('')}</svg>`;
    },
    css: `
#word .ts{transition:color .4s;color:var(--ink)}
#word .ts.far{color:#8A6470}
#word .tw{white-space:nowrap}
.tj{display:inline-block;font-style:normal;width:.74em;height:.74em;margin:0 .06em 0 .14em;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px var(--pink);vertical-align:-.08em;text-align:center;line-height:.5em;transition:width .3s,background .3s}
.tj.now{box-shadow:inset 0 0 0 2.5px var(--wine),0 0 0 4px rgba(163,32,63,.16);animation:tjp 1.4s infinite}
@keyframes tjp{50%{box-shadow:inset 0 0 0 2.5px var(--wine),0 0 0 8px rgba(163,32,63,.08)}}
.tj.yes{background:var(--wine);color:#fff;box-shadow:none;font-weight:900}
.tj.non{background:var(--leaf);width:.3em;height:.3em;border-radius:50%;box-shadow:none;vertical-align:.1em}
.tnc{display:inline-block;width:.36em;height:.36em;margin:0 .05em 0 .12em;border-radius:50%;background:var(--leaf);vertical-align:.1em}
.ally{color:var(--leaf-dark);font-weight:900;background:#E6EFDB;border-radius:.3em;padding:0 .22em}
.lights{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:10px;width:min(440px,calc(100% - 24px));padding:9px;border-radius:30px;background:#5A2A3C;box-shadow:0 6px 0 #3E1A28}
.lights button{flex:1;min-width:0;min-height:70px;border-radius:22px;color:#fff;font-weight:800;font-size:17px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;transition:transform .12s,filter .25s,box-shadow .25s}
.lights button b{display:block;font-size:22px;font-weight:900;line-height:1.05}
.lights .st{background:#A3203F}.lights .go{background:#55753F}
.lights button:active{transform:scale(.96)}
.lights.off button{filter:saturate(.45) brightness(.82)}
.lights.off button.lit{filter:none;box-shadow:0 0 0 4px rgba(253,248,239,.85)}
@media(max-height:640px){.lights button{min-height:60px}}`,

    create(canvas, api) {
      const c = canvas.getContext('2d');
      const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
      const P = { wave: pic('wave'), think: pic('think'), joy: pic('joy') };
      let W = 0, H = 0, raf = 0, prev = 0, time = 0, top = 200, D = null, lvl = 0, done = [], at = 0;
      let track = [], fs = 22, GAP = 96, len = 0, queue = [], bits = [], robot = null, rate = 1, want = null, state = 'idle', box = null;
      const car = { x: 0, from: 0, to: 0, t: 1, dur: 1, then: null, nose: 0, shake: 0, hop: 0, spin: 0, joy: 0, v: 0 };
      const later = (s, fn) => queue.push({ at: time + s / rate, fn });

      function resize() {
        const d = Math.min(devicePixelRatio || 1, 2.5);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
        if (D) { const i = at, moving = car.t < 1; lay(); paint(); if (!moving) car.x = spot(i); else { car.from = Math.min(car.from, spot(i)); car.to = spot(i); } }
      }
      /* размеры сцены: дорога прижата к пульту, выше небо */
      const pult = () => (H < 640 ? 78 : 88) + 26;
      const roadH = () => H < 640 ? 46 : 58;
      const roadY = () => H - pult() - roadH() - (H < 640 ? 8 : 16);
      const size = () => Math.max(.62, Math.min(W > 800 ? 1.4 : 1.25, (roadY() - top) / 165));
      const carX = () => Math.min(W * .31, 330) + (W > 800 ? 60 : 0);

      /* раскладываем предложение по дороге */
      function lay() {
        fs = W > 800 ? 27 : 21; GAP = W > 800 ? 120 : 92;
        c.font = `800 ${fs}px Nunito, sans-serif`;
        const { segs } = parse(D); let x = 0;
        track = segs.map(s => { const text = plain(s).trim(), w = c.measureText(text).width, o = { text, x, w }; x += w + GAP; return o; });
        len = x - GAP;
      }
      const half = () => 66 * size();
      /* где стоит машинка у стыка i; после последнего она у финишного флажка */
      const spot = i => i < track.length - 1 ? track[i].x + track[i].w + 6 - half() : len + half() + 20;

      function build() {
        api.layer.innerHTML = `<div class="lights off"><button type="button" class="st"><b>Стоп</b>здесь запятая</button><button type="button" class="go"><b>Едем</b>запятой нет</button></div>`;
        box = api.layer.firstChild;
        box.children[0].onclick = () => press(true); box.children[1].onclick = () => press(false);
      }
      /* раскрашиваем текст вверху: что прочитано, где стоим, какие знаки поставлены */
      function paint() {
        const el = document.getElementById('word');
        el.querySelectorAll('.ts').forEach(s => s.classList.toggle('far', +s.dataset.s > at + 1));
        el.querySelectorAll('.tj').forEach(j => {
          const i = +j.dataset.j, k = done[i];
          j.className = 'tj' + (k === undefined ? (i === at ? ' now' : '') : k ? ' yes' : ' non');
          j.textContent = k ? ',' : '';
        });
      }
      function begin() {
        resize(); build(); bits = []; queue = []; D = null; robot = null; rate = 1; time = 0; state = 'idle'; top = api.top(); car.x = 0; car.t = 1; car.joy = 0;
        prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      }
      function ask(q) {
        D = q.data; lvl = q.level; done = []; at = 0; want = null; queue = []; robot = null; rate = 1; car.joy = 0; car.shake = 0;
        lay(); paint(); car.x = -half() * 2.4 - 40; drive(0); open(true);
      }
      function open(on, lit) {
        if (!box) return;
        box.classList.toggle('off', !on);
        [...box.children].forEach((b, i) => b.classList.toggle('lit', lit !== undefined && (i === 0) === lit));
      }
      function drive(i) {
        state = 'drive'; car.from = car.x; car.to = spot(i); car.t = 0;
        car.dur = (api.calm ? .3 : Math.max(.55, Math.min(1.25, (car.to - car.from) / 620))) / rate;
        car.then = () => {
          if (i >= parse(D).forks.length) return finish();
          state = 'wait'; car.nose = .5;
          if (robot) press(robot.ok || at > 0 ? parse(D).forks[at] : !parse(D).forks[at]);
          else if (want !== null) { const w = want; want = null; press(w); }
        };
      }
      /* ученик включил свет: true стоп, false едем */
      function press(stop) {
        if (!D || api.isBusy()) return;
        if (state === 'drive' && at < parse(D).forks.length) { want = stop; open(true, stop); return; }   // нажал заранее: сработает у перекрёстка
        if (state !== 'wait') return;
        state = 'act';
        const right = parse(D).forks[at], ok = api.mark(stop === right);
        open(false, stop);
        const gx = track[at].x + track[at].w + GAP / 2;
        if (ok) {
          done[at] = right; mark(at, right); paint();
          if (right) { car.nose = 1; later(api.calm ? .2 : .55, next); } else { car.hop = 1; puff(car.x - half(), '#E9DCD0', 8); next(); }
        } else {
          car.shake = 1;
          if (!stop) { car.from = car.x; car.to = car.x + 16; car.t = 0; car.dur = .16 / rate; car.then = null; puff(gx, '#F3B7B4', 14); } else puff(car.x - half(), '#CDB9B4', 14);
          car.nose = 1.4;
          later(.4, () => { for (let i = at; i < parse(D).forks.length; i++) { done[i] = parse(D).forks[i]; mark(i, done[i]); } at = parse(D).forks.length; paint(); });
          later(1.25, () => { state = 'idle'; api.done(); });
        }
      }
      function next() {
        at++; paint(); open(true);
        if (at >= parse(D).forks.length) { open(false); drive(at); return; }
        api.free(); drive(at);
      }
      function mark(i, yes) { track[i].born = time; track[i].yes = yes; }
      function finish() {
        state = 'end'; car.joy = 1; car.hop = 1;
        if (!api.calm) for (let i = 0; i < 30; i++) bits.push({ x: car.x + (Math.random() - .3) * 60, y: -90 * size() - Math.random() * 30, vx: (Math.random() - .4) * 330, vy: -120 - Math.random() * 190, g: 430, r: 4 + Math.random() * 4, t: 0, life: 1.4, a: Math.random() * 6, leaf: true, col: ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'][i % 4] });
        const slow = robot ? 1400 : 1700 + Math.min(1800, (D.h || '').length * 16);
        api.done(slow);
      }
      function puff(x, col, n) {
        if (api.calm) return;
        for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - .5) * 20, y: -8 - Math.random() * 14, vx: (Math.random() - .6) * 150, vy: -20 - Math.random() * 70, g: 60, r: 5 + Math.random() * 8, t: 0, life: .7, a: 0, col });
      }
      function stop() { cancelAnimationFrame(raf); queue = []; D = null; box = null; api.layer.innerHTML = ''; }
      function key(k) {
        if (!D) return false;
        if (k === '1' || k === 'arrowleft' || k === ',') press(true);
        else if (k === '2' || k === 'arrowright') press(false);
        else return false;
        return true;
      }
      /* игра за ученика: все стыки подряд, ошибка на первом */
      function auto(ok) {
        robot = { ok }; rate = 1.9;
        if (state === 'wait') press(ok ? parse(D).forks[at] : !parse(D).forks[at]);
        return true;
      }

      function tick(now) {
        const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
        top += (api.top() - top) * Math.min(1, dt * 6);
        const was = car.x;
        if (car.t < 1) {
          car.t = Math.min(1, car.t + dt / car.dur); const t = car.t;
          car.x = car.from + (car.to - car.from) * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
          if (t >= 1 && car.then) { const f = car.then; car.then = null; f(); }
        }
        car.v = dt ? (car.x - was) / dt : 0; car.spin += (car.x - was) / 17;
        car.nose = Math.max(0, car.nose - dt * 3); car.hop = Math.max(0, car.hop - dt * 2.2); car.shake = Math.max(0, car.shake - dt * 1.5);
        const due = queue.filter(q => q.at <= time); queue = queue.filter(q => q.at > time); due.forEach(q => q.fn());
        bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.a += dt * 5; }); bits = bits.filter(b => b.t < b.life);
        draw(); raf = requestAnimationFrame(tick);
      }

      /* ---------- рисование ---------- */
      const dusk = () => lvl === 2;
      function draw() {
        const ry = roadY(), rh = roadH(), cam = car.x - carX(), g = c.createLinearGradient(0, 0, 0, ry);
        if (dusk()) { g.addColorStop(0, '#FDF8EF'); g.addColorStop(.45, '#FBE3D6'); g.addColorStop(1, '#F3B79B'); } else { g.addColorStop(0, '#FDF8EF'); g.addColorStop(.5, '#FDF5EA'); g.addColorStop(1, '#FBE6DF'); }
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        const sun = W * .8; c.fillStyle = dusk() ? 'rgba(240,160,112,.75)' : 'rgba(233,162,59,.35)'; c.beginPath(); c.arc(sun, top + (ry - top) * (dusk() ? .5 : .28), 26 * size(), 0, 7); c.fill();
        for (let i = 0; i < 5; i++) { const s = W + 260, x = ((i * 271 - cam * .08 - time * (api.calm ? 0 : 5)) % s + s) % s - 130; cloud(x, top + 26 + (i * 37 % 50), .45 + (i % 3) * .15); }
        hills(cam * .16, ry, (ry - top) * .42, '#DCE5C6', 210); hills(cam * .28 + 300, ry, (ry - top) * .27, '#C5D6AC', 150);
        town(cam * .5, ry);
        // обочина и дорога
        c.fillStyle = '#A9C393'; c.fillRect(0, ry - 10, W, H);
        c.fillStyle = '#EBD3C4'; c.fillRect(0, ry - 5, W, rh + 10);
        c.fillStyle = '#5E3A49'; c.fillRect(0, ry, W, rh);
        c.fillStyle = '#9AB783'; c.fillRect(0, ry + rh + 5, W, H);
        if (lvl) traffic(ry);
        poles(cam, ry);
        c.save(); c.translate(-cam, 0); road(ry, rh); c.restore();
        ride(carX(), ry + 8);
        bits.forEach(b => { c.save(); c.translate(b.x - cam, ry + b.y); c.rotate(b.a); c.globalAlpha = Math.max(0, 1 - b.t / b.life); c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, b.r * (b.leaf ? 1.3 : 1), b.r * (b.leaf ? .6 : 1), 0, 0, 7); c.fill(); c.restore(); });
        const fog = c.createLinearGradient(0, top - 6, 0, top + 46); fog.addColorStop(0, '#FDF8EF'); fog.addColorStop(1, 'rgba(253,248,239,0)'); c.fillStyle = fog; c.fillRect(0, 0, W, top + 46);
      }
      function cloud(x, y, s) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 28 * s, y - 11 * s, 28 * s, 0, 7); c.arc(x + 60 * s, y, 22 * s, 0, 7); c.rect(x, y, 60 * s, 22 * s); c.fill(); }
      function hills(off, base, h, col, w) { c.fillStyle = col; c.beginPath(); c.moveTo(0, base); for (let x = 0; x <= W + 16; x += 16) { const k = (x + off) / w; c.lineTo(x, base - h * (.55 + .3 * Math.sin(k) + .15 * Math.sin(k * 2.3 + 1))); } c.lineTo(W, base); c.fill(); }
      /* домики и деревья второго плана */
      function town(off, base) {
        const step = 104 * Math.max(.8, size()), from = Math.floor((off - 120) / step), cols = ['#F3B7B4', '#F0A070', '#FDF3E3', '#C98A93', '#F6D3B8'], k = size() * .9;
        for (let i = from; i * step < off + W + 120; i++) {
          const x = i * step - off, n = ((i * 7919) % 13 + 13) % 13;
          if (n % 3 === 0) { tree(x, base, (.75 + n / 26) * k); continue; }
          const w = (54 + n * 2) * k, h = (44 + (n * 17 % 36)) * k;
          c.fillStyle = cols[n % 5]; c.fillRect(x - w / 2, base - h, w, h);
          c.fillStyle = n % 2 ? '#7C1631' : '#8A5B3F'; c.beginPath(); c.moveTo(x - w / 2 - 6, base - h); c.lineTo(x, base - h - 26 * k); c.lineTo(x + w / 2 + 6, base - h); c.fill();
          c.fillStyle = dusk() ? '#F8CF7D' : '#fff'; for (let a = 0; a < 2; a++) for (let b = 0; b < (h > 62 * k ? 2 : 1); b++) c.fillRect(x - w * .3 + a * w * .36, base - h + (10 + b * 24) * k, w * .22, 13 * k);
        }
      }
      function tree(x, y, s) { c.fillStyle = '#8A5B3F'; c.fillRect(x - 4 * s, y - 30 * s, 8 * s, 30 * s); c.fillStyle = '#8FAE78'; c.beginPath(); c.arc(x, y - 52 * s, 24 * s, 0, 7); c.arc(x - 16 * s, y - 38 * s, 16 * s, 0, 7); c.arc(x + 16 * s, y - 38 * s, 16 * s, 0, 7); c.fill(); }
      /* встречные машинки на дальней полосе */
      function traffic(ry) {
        const s = W + 300, k = size() * .42;
        for (let i = 0; i < (lvl === 2 ? 3 : 2); i++) {
          const x = W + 140 - ((time * (api.calm ? 10 : 46 + i * 13) + i * 330 + car.x * .75) % s + s) % s, y = ry - 4;
          c.fillStyle = ['#E9A23B', '#86A570', '#F3B7B4'][i]; rr(x - 60 * k, y - 34 * k, 120 * k, 26 * k, 10 * k); rr(x - 30 * k, y - 56 * k, 62 * k, 30 * k, 12 * k);
          c.fillStyle = '#FDF8EF'; rr(x - 20 * k, y - 50 * k, 42 * k, 16 * k, 5 * k);
          c.fillStyle = '#431322'; [-32, 34].forEach(a => { c.beginPath(); c.arc(x + a * k, y - 8 * k, 11 * k, 0, 7); c.fill(); });
        }
      }
      function rr(x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }
      /* светофоры стоят у каждого стыка */
      function poles(cam, ry) {
        if (!D) return;
        const k = Math.min(1, size()), n = track.length - 1;
        for (let i = 0; i < n; i++) {
          const x = track[i].x + track[i].w + GAP / 2 - cam; if (x < -60 || x > W + 60) continue;
          const d = done[i], y = ry - 4, h = 112 * k;
          c.fillStyle = '#7A4A57'; c.fillRect(x - 3.5 * k, y - h, 7 * k, h);
          c.fillStyle = '#5A2A3C'; rr(x - 15 * k, y - h - 34 * k, 30 * k, 76 * k, 11 * k);
          const lit = d === undefined ? 1 : d ? 0 : 2, blink = d === undefined && i === at && Math.sin(time * 6) > 0;
          ['#C22F52', '#E9A23B', '#86A570'].forEach((col, q) => { const on = q === lit && (d !== undefined || i !== at || blink || api.calm); if (on) { c.globalAlpha = .28; c.fillStyle = col; c.beginPath(); c.arc(x, y - h - 21 * k + q * 24 * k, 17 * k, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = on ? col : '#80515F'; c.beginPath(); c.arc(x, y - h - 21 * k + q * 24 * k, 9 * k, 0, 7); c.fill(); });
        }
        // финишный флажок
        const fx = len + half() * 2 + 44 - cam, fy = ry - 4;
        if (fx < W + 80) { c.fillStyle = '#7A4A57'; c.fillRect(fx, fy - 92 * k, 5, 92 * k); const w = api.calm ? 0 : Math.sin(time * 4) * 5; c.fillStyle = '#E9A23B'; c.beginPath(); c.moveTo(fx + 5, fy - 92 * k); c.quadraticCurveTo(fx + 28 * k, fy - (98 * k + w), fx + 54 * k, fy - 80 * k + w); c.quadraticCurveTo(fx + 28 * k, fy - 66 * k + w, fx + 5, fy - 56 * k); c.fill(); }
      }
      function road(ry, rh) {
        if (!D) return;
        const my = ry + rh * .62;
        c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `800 ${fs}px Nunito, sans-serif`;
        track.forEach((s, i) => {
          c.fillStyle = '#FDF3E6'; c.fillText(s.text, s.x, my);
          if (i >= track.length - 1) return;
          const gx = s.x + s.w, mid = gx + GAP / 2, d = done[i], age = s.born === undefined ? 0 : Math.min(1, (time - s.born) / (api.calm ? .01 : .5));
          if (d === undefined || (d && age < .25)) { c.fillStyle = 'rgba(253,243,230,.5)'; for (let q = 0; q < 4; q++) c.fillRect(gx + GAP * .2 + q * GAP * .17, ry + 7, GAP * .09, rh - 14); }
          if (d) {                                                                                         // запятая спрыгивает на дорогу
            const b = age < .6 ? 1 - Math.pow(age / .6, 2) : Math.sin((age - .6) / .4 * Math.PI) * .12, y = my - b * 120;
            c.save(); c.translate(mid, y); c.scale(1 + (age > .55 && age < .8 ? .15 : 0), 1); c.fillStyle = '#F8CF7D'; c.beginPath(); c.arc(0, -3, rh * .2, 0, 7); c.fill(); c.beginPath(); c.moveTo(rh * .2, -3); c.quadraticCurveTo(rh * .2, rh * .24, -rh * .14, rh * .32); c.quadraticCurveTo(rh * .04, rh * .12, -rh * .05, rh * .1); c.fill(); c.restore();
          } else if (d === false) { c.strokeStyle = `rgba(248,207,125,${age})`; c.lineWidth = 4; c.lineCap = 'round'; c.setLineDash([12, 12]); c.beginPath(); c.moveTo(gx + 14, my); c.lineTo(gx + 14 + (GAP - 28) * age, my); c.stroke(); c.setLineDash([]); }
        });
      }
      /* машинка с совёнком: y это верх дороги */
      function ride(x, y) {
        const k = size(), sh = car.shake > 0 && !api.calm ? Math.sin(time * 46) * car.shake * 4 : 0, hop = api.calm ? 0 : Math.sin(Math.min(1, 1 - car.hop) * Math.PI) * (car.hop > 0 ? 20 : 0);
        const jig = Math.abs(car.v) > 30 && !api.calm ? Math.sin(time * 30) * 1.1 : 0;
        c.save(); c.translate(x + sh, y + jig - hop * k); c.scale(k, k);
        c.fillStyle = 'rgba(67,19,34,.22)'; c.beginPath(); c.ellipse(0, 2 + hop, 66, 6, 0, 0, 7); c.fill();
        c.rotate(car.nose * .05 - Math.min(.05, Math.max(0, car.v) / 14000));
        if (dusk()) { const g = c.createLinearGradient(58, 0, 190, 0); g.addColorStop(0, 'rgba(248,207,125,.55)'); g.addColorStop(1, 'rgba(248,207,125,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(60, -30); c.lineTo(190, -46); c.lineTo(190, 4); c.lineTo(60, -20); c.fill(); }
        const p = car.joy ? P.joy : state === 'wait' ? P.think : P.wave;
        if (p.width) { const h = 106, w = h * p.width / p.height, b = api.calm ? 0 : Math.sin(time * 2.6) * 1.2; c.save(); c.beginPath(); c.rect(-90, -200, 180, 178); c.clip(); c.drawImage(p, -14 - w / 2, -h - 12 + b - car.joy * 8, w, h); c.restore(); }
        // кузов
        c.fillStyle = '#A3203F'; c.beginPath(); c.moveTo(-64, -18); c.quadraticCurveTo(-68, -44, -48, -46); c.lineTo(22, -46); c.quadraticCurveTo(52, -42, 62, -32); c.quadraticCurveTo(70, -24, 64, -14); c.lineTo(-58, -14); c.quadraticCurveTo(-63, -14, -64, -18); c.fill();
        c.strokeStyle = '#7A4A57'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(26, -46); c.lineTo(38, -70); c.stroke();
        c.fillStyle = '#FBE6DF'; rr(-54, -33, 100, 6, 3); c.fillStyle = '#F8CF7D'; c.beginPath(); c.arc(60, -27, 5.5, 0, 7); c.fill(); c.fillStyle = '#7C1631'; rr(-70, -20, 138, 8, 4);
        [-38, 38].forEach(a => { c.save(); c.translate(a, -8); c.fillStyle = '#431322'; c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill(); c.rotate(car.spin); c.fillStyle = '#F3B7B4'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.strokeStyle = '#431322'; c.lineWidth = 2.5; for (let q = 0; q < 3; q++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); } c.restore(); });
        c.restore();
      }
      return { begin, ask, stop, key, resize, auto };
    }
  };
})();
