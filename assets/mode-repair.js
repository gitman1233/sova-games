/* Режим «Ремонт»: предложение собрано из деталей, лишнюю вытаскиваем, сломанную меняем */
(() => {
'use strict';
/* предлоги и союзы живут на одной детали со следующим словом */
const LITTLE = new Set('в во на с со и а но не ни от до по за из к ко о об у над под при про без для'.split(' '));
const big = s => s.charAt(0).toUpperCase() + s.slice(1);

/* строка → детали */
function build(t) {
  const out = []; let pre = [];
  t.split(' ').forEach(tok => {
    if (tok === '–') { out.at(-1).post += ' –'; return; }
    if (LITTLE.has(tok.toLowerCase())) { pre.push(tok); return; }
    const m = tok.match(/^([«(]*)(?:\[([^\]]+)\]|\{([^}]+)\}|(.*?))([.,!?;:»)]*)$/);
    const p = { pre: pre.join(' '), lead: m[1], word: m[2] || m[4] || '', post: m[5], extra: !!m[2] };
    if (m[3]) { const [bad, good] = m[3].split('='); p.word = bad; p.spare = good.split('/'); p.right = p.spare[0]; }
    pre = []; out.push(p);
  });
  if (pre.length) out.dangling = true;
  return out;
}
/* предложение без детали i: знаки и предлог достаются соседям */
function take(parts, i) {
  const a = parts.map(p => ({ ...p })), x = a[i], twins = a.filter(p => p.extra).length > 1;
  const first = twins && a[i + 1] && a[i + 1].extra;
  if (!first && x.post && a[i - 1]) a[i - 1].post = x.post;
  if (a[i + 1]) {
    if (x.pre) a[i + 1].pre = (x.pre + ' ' + a[i + 1].pre).trim();
    else if (!i) { if (a[i + 1].pre) a[i + 1].pre = big(a[i + 1].pre); else a[i + 1].word = big(a[i + 1].word); }
  }
  a.splice(i, 1);
  return a;
}
const plain = a => a.map(p => (p.pre ? p.pre + ' ' : '') + p.lead + p.word + p.post).join(' ');

const gear = (n, R, r, hole) => {
  let d = '';
  for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? R : r; d += (i ? 'L' : 'M') + (50 + Math.cos(a) * q).toFixed(1) + ' ' + (50 + Math.sin(a) * q).toFixed(1); }
  return `${d}ZM${50 + hole} 50A${hole} ${hole} 0 1 0 ${50 - hole} 50A${hole} ${hole} 0 1 0 ${50 + hole} 50Z`;
};
const GEAR = gear(10, 48, 38, 13);
const wheel = '<svg class="rp-wheel" viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="#431322"/><circle cx="30" cy="30" r="19" fill="#F3B7B4"/><path d="M30 12v36M12 30h36M17.300 17.300l25.400 25.400M42.700 17.300L17.300 42.700" stroke="#7C1631" stroke-width="4"/><circle cx="30" cy="30" r="6" fill="#7C1631"/></svg>';
/* четыре машинки: крыша и ход */
const RIGS = {
  car: {
    color: '#A3203F', dark: '#7C1631', exit: 'x',
    top: '<path d="M92 44V26h136v18" fill="none" stroke="#7C1631" stroke-width="5"/><rect x="104" y="10" width="62" height="30" rx="6" fill="#B97A50"/><path d="M122 10V4h26v6M104 24h62" fill="none" stroke="#7A4A30" stroke-width="4"/><rect x="172" y="18" width="44" height="22" rx="5" fill="#86A570"/><path d="M194 18v22M172 29h44" stroke="#5F7F4C" stroke-width="3"/><path d="M60 44c0-9 5-14 12-14s12 5 12 14z" fill="#FFF1D6" class="rp-lamp"/>',
    base: wheel + wheel + wheel, vent: .3
  },
  train: {
    color: '#5F7F4C', dark: '#46613A', exit: 'x',
    top: '<path d="M62 44V18h-8l4-14h36l4 14h-8v26z" fill="#431322"/><path d="M56 12h40" stroke="#E9A23B" stroke-width="4"/><path d="M122 44c0-18 10-26 24-26s24 8 24 26z" fill="#E9A23B"/><circle cx="146" cy="15" r="5" fill="#7C1631"/><path d="M196 44V12h62v32z" fill="#7C1631"/><path d="M188 12h78" stroke="#431322" stroke-width="7" stroke-linecap="round"/><rect x="210" y="20" width="34" height="18" rx="4" fill="#FFF1D6" class="rp-lamp"/>',
    base: wheel + wheel + wheel + wheel, vent: .24
  },
  heli: {
    color: '#E9A23B', dark: '#C07F22', exit: 'y',
    top: '<path d="M160 44V16" stroke="#7C1631" stroke-width="8"/><path d="M136 44c2-12 12-16 24-16s22 4 24 16z" fill="#7C1631"/><g class="rp-rotor"><path d="M30 14c40-9 90-9 130 0-40 8-90 8-130 0zM290 14c-40-9-90-9-130 0 40 8 90 8 130 0z" fill="#6B2A55"/></g><circle cx="160" cy="14" r="8" fill="#431322"/><circle cx="214" cy="36" r="8" fill="#FFF1D6" class="rp-lamp"/>',
    base: '<svg class="rp-skid" viewBox="0 0 320 40"><path d="M80 0l-14 26M240 0l14 26" stroke="#6B2A55" stroke-width="7"/><path d="M24 20c4 10 14 12 24 12h224c12 0 20-2 24-12" fill="none" stroke="#6B2A55" stroke-width="8" stroke-linecap="round"/></svg>', vent: .68
  },
  robot: {
    color: '#6B2A55', dark: '#4E1B3D', exit: 'x',
    top: '<path d="M160 10V2" stroke="#4E1B3D" stroke-width="4"/><circle cx="160" cy="3" r="4" fill="#E9A23B"/><rect x="112" y="9" width="96" height="35" rx="13" fill="#F3B7B4"/><circle cx="140" cy="26" r="10" fill="#FFF1D6" class="rp-lamp"/><circle cx="180" cy="26" r="10" fill="#FFF1D6" class="rp-lamp"/><circle cx="141" cy="27" r="4" fill="#431322"/><circle cx="181" cy="27" r="4" fill="#431322"/><path d="M100 22v12M220 22v12" stroke="#4E1B3D" stroke-width="7" stroke-linecap="round"/>',
    base: '<svg class="rp-skid" viewBox="0 0 320 40"><rect x="36" y="2" width="248" height="34" rx="17" fill="#431322"/><g fill="#F3B7B4"><circle cx="56" cy="19" r="10"/><circle cx="108" cy="19" r="10"/><circle cx="160" cy="19" r="10"/><circle cx="212" cy="19" r="10"/><circle cx="264" cy="19" r="10"/></g><path class="rp-track" d="M54 4h212M54 34h212" stroke="#F0A070" stroke-width="4" stroke-dasharray="10 10"/></svg>', vent: .5
  }
};

window.MODE = {
  help: '',
  mapHint: 'Выбери машинку и помоги её починить',
  dom: true,
  icon(done) {
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="109" rx="42" ry="6" fill="#F3DCD2"/><path d="M28 44V26h16v18" fill="#7C1631"/><path d="M24 26h24" stroke="#431322" stroke-width="6" stroke-linecap="round"/><rect x="10" y="42" width="98" height="48" rx="13" fill="#F3B7B4" stroke="#7C1631" stroke-width="4"/>${[30, 59, 88].map((x, i) => `<g transform="translate(${x - 13} 53) scale(.26)"><path fill-rule="evenodd" d="${GEAR}" fill="${done[i] ? '#A3203F' : '#FFF6EA'}" stroke="${done[i] ? '#7C1631' : '#C99A94'}" stroke-width="7"/></g>`).join('')}<circle cx="34" cy="94" r="14" fill="#431322"/><circle cx="34" cy="94" r="6" fill="#F0A070"/><circle cx="84" cy="94" r="14" fill="#431322"/><circle cx="84" cy="94" r="6" fill="#F0A070"/></svg>`;
  },
  prompt: d => `<span class="rp-task">${d.t.includes('{') ? 'Замени неверное слово точным' : 'Найди лишнее слово и убери его'}</span>`,
  solution(d) {
    const a = build(d.t), x = a.findIndex(p => p.extra || p.spare), twins = a.filter(p => p.extra).length > 1;
    return a.map((p, i) => {
      const start = (p.pre ? p.pre + ' ' : '') + p.lead;
      if (i !== x) return start + (i === 1 && !x && a[0].extra && !a[0].pre ? big(p.word) : p.word) + p.post;
      if (p.spare) return `${start}<s>${p.word}</s> <em>${p.right}</em>${p.post}`;
      return `${start}<s>${p.word}${twins ? p.post : ''}</s>${twins ? '' : p.post}`;
    }).join(' ');
  },
  check(d) {
    const a = build(d.t), ex = a.map((p, i) => p.extra ? i : -1).filter(i => i >= 0), sp = a.filter(p => p.spare);
    if (a.dangling) return 'предлог в конце';
    if (!/[.!?]$/.test(d.t)) return 'нет точки';
    if (sp.length + (ex.length ? 1 : 0) !== 1) return 'нужна ровно одна ошибка';
    if (ex.length > 2 || (ex.length === 2 && ex[1] - ex[0] !== 1)) return 'двойники не рядом';
    if (sp.length && (sp[0].spare.length < 3 || sp[0].spare.length > 4 || new Set([...sp[0].spare, sp[0].word]).size !== sp[0].spare.length + 1)) return 'запчасти';
    if (ex.some(i => a[i].pre && !a[i + 1])) return 'предлог повис';
    return null;
  },
  build, take, plain,
  css: `
.rp-task{display:inline-block;font-size:clamp(17px,5vw,30px);color:#7C1631}
.right s,.errs s{color:#A87682;font-weight:700;text-decoration-thickness:2px}
.rp-shop{min-height:100%;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:4px 0 calc(10px + env(safe-area-inset-bottom));transition:transform .3s}
.rp-rig{position:relative;width:min(700px,calc(100% - 28px));margin:auto;flex:none}
.rp-top{display:block;width:100%;height:44px;margin-bottom:-2px}
.rp-body{position:relative;border-radius:24px;border:4px solid var(--dark);background:var(--rig);padding:13px 10px;min-height:92px;display:flex;flex-wrap:wrap;gap:7px;justify-content:center;align-content:center}
.rp-body::before,.rp-body::after{content:"";position:absolute;top:5px;width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.45)}
.rp-body::before{left:8px}.rp-body::after{right:8px}
.rp-base{display:flex;justify-content:space-around;padding:0 7%;margin-top:-13px;position:relative;height:46px}
.rp-wheel{width:46px;height:46px;flex:none}
.rp-skid{width:100%;height:40px;margin-top:13px}
.rp-gear{position:absolute;z-index:-1;width:58px;height:58px;fill:#D9A07E}
.rp-gear.a{left:-12px;top:30px}.rp-gear.b{right:-12px;bottom:34px}
.rp-bit{position:relative;display:inline-flex;align-items:center;gap:.28em;min-height:46px;min-width:46px;justify-content:center;padding:6px 12px 8px;border-radius:13px;background:#FFF8EC;box-shadow:inset 0 -4px 0 #EBD3C1;font-weight:800;font-size:19px;line-height:1.1;color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.rp-scroll .rp-bit{touch-action:pan-y}
.rp-long .rp-bit{font-size:17px;padding:6px 10px 8px}
.rp-bit i{font-style:normal;font-weight:700;color:#7A4A57}
.rp-bit b{font-weight:800}
.rp-bit u{text-decoration:none;margin-left:-.22em}
.rp-bit:active{transform:translateY(2px)}
.rp-bit.drag{z-index:8;box-shadow:0 12px 26px rgba(67,19,34,.35);transition:none}
.rp-bit.hot{background:#FCE3D2;box-shadow:inset 0 0 0 3px #C25A2E}
.rp-bit.hot:not(.still){animation:rp-rattle .5s infinite}
.rp-bit.bad{animation:rp-no .4s;background:#F6D3CB;box-shadow:inset 0 0 0 3px #A3203F}
.rp-bit.new{background:#E7F0DB;box-shadow:inset 0 -4px 0 #B8CDA3}
.rp-bit.gone{visibility:hidden}
.rp-bit.dim{opacity:.45}
@keyframes rp-rattle{25%{transform:rotate(-1.200deg) translateX(-1px)}75%{transform:rotate(1.200deg) translateX(1px)}}
@keyframes rp-no{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.rp-bench{position:relative;width:min(700px,calc(100% - 20px));min-height:118px;display:flex;align-items:flex-end;gap:10px;flex:none;margin-top:8px}
.rp-owl{height:104px;width:auto;flex:none;transform-origin:50% 100%}
.rp-owl.hop{animation:rp-hop .5s 2}
@keyframes rp-hop{40%{transform:translateY(-16px) scale(.97,1.040)}}
.rp-crate{flex:1;display:flex;justify-content:center;align-items:flex-end}
.rp-crate svg{width:170px;height:104px;overflow:visible}
.rp-crate.bump svg{animation:rp-bump .3s}
@keyframes rp-bump{50%{transform:translateY(5px) scale(1.040,.94)}}
.rp-spares{flex:1;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-content:center;align-self:stretch;min-height:118px;border-radius:20px;background:#E9CDBB;box-shadow:inset 0 5px 0 #D9B49E;padding:13px 8px 9px}
.rp-spares.shut{color:#6A3B2A;font-weight:800;align-items:center;text-align:center}
.rp-spares .rp-bit{flex:0 1 auto;min-width:min(44%,130px)}
.rp-run .rp-wheel{animation:rp-turn 1.100s linear infinite}
.rp-roll .rp-wheel{animation:rp-turn .5s linear infinite}
.rp-run .rp-gear.a{animation:rp-turn 2.400s linear infinite}.rp-run .rp-gear.b{animation:rp-turn 2.400s linear infinite reverse}
.rp-rotor{transform-origin:160px 14px}
.rp-run .rp-rotor,.rp-roll .rp-rotor{animation:rp-blade .22s linear infinite alternate}
.rp-run .rp-track,.rp-roll .rp-track{animation:rp-track .4s linear infinite}
.rp-lamp{transition:fill .25s}.rp-run .rp-lamp{fill:#FFD36B}
.rp-run .rp-body{animation:rp-purr .18s linear infinite}
@keyframes rp-turn{to{transform:rotate(360deg)}}
@keyframes rp-blade{to{transform:scaleX(.16)}}
@keyframes rp-track{to{stroke-dashoffset:-20}}
@keyframes rp-purr{50%{transform:translateY(1px)}}
.rp-gauge{position:absolute;right:10px;top:2px;width:44px;height:44px}
.rp-fly{position:fixed;left:0;top:0;z-index:9;pointer-events:none;margin:0}
@media(min-width:800px){.rp-bit{font-size:24px;min-height:54px;padding:8px 17px 11px}.rp-long .rp-bit{font-size:22px;padding:8px 15px 11px}.rp-body{padding:22px 24px;gap:10px;min-height:120px}.rp-top{height:64px}.rp-bench{min-height:150px}.rp-owl{height:146px}.rp-crate svg{width:220px;height:134px}.rp-gear{width:84px;height:84px}.rp-gear.a{left:-30px}.rp-gear.b{right:-30px}.rp-wheel{width:56px;height:56px}.rp-base{height:56px}.rp-gauge{width:60px;height:60px}}
@media(max-height:660px){.rp-top{height:34px}.rp-body{padding:9px 8px;gap:6px;min-height:78px}.rp-bit{min-height:44px;padding:5px 10px 7px;font-size:17px}.rp-bench,.rp-spares{min-height:108px}.rp-owl{height:88px}.rp-base{height:38px}.rp-wheel{width:40px;height:40px}.rp-skid{height:32px}.rp-crate svg{height:92px}}
@media(prefers-reduced-motion:reduce){.rp-shop *{animation:none!important}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer, rnd = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, floor = 0, floorTo = 0, frame = 0;
    let q = null, parts = [], phase = '', lock = true, shop = null, rig = null, kind = '', timers = [], puffs = [], run = false, left = 0, limit = 0, spares = [];
    const $ = s => shop.querySelector(s);
    const later = (f, ms) => timers.push(setTimeout(f, api.calm ? Math.min(ms, 900) : ms));

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      fit();
    }
    function begin() { resize(); puffs = []; kind = ''; time = 0; floor = floorTo = H * .8; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; document.querySelectorAll('.rp-fly').forEach(e => e.remove()); layer.innerHTML = ''; layer.classList.remove('rp-scroll'); shop = rig = null; q = null; lock = true; }

    /* ---------- новое задание ---------- */
    function ask(next) {
      timers.forEach(clearTimeout); timers = []; q = next; run = false; lock = true;
      parts = build(q.data.t); spares = [];
      const swap = parts.some(p => p.spare), names = Object.keys(RIGS).filter(k => k !== kind);
      kind = names[Math.random() * names.length | 0];
      const r = RIGS[kind], long = plain(parts).length > 62;
      phase = swap ? (q.level === 0 ? 'swap' : 'find') : 'drop';
      layer.innerHTML = `<div class="rp-shop${long ? ' rp-long' : ''}"><div class="rp-rig rp-roll" style="--rig:${r.color};--dark:${r.dark}">
        <svg class="rp-gear a" viewBox="0 0 100 100"><path fill-rule="evenodd" d="${GEAR}"/></svg><svg class="rp-gear b" viewBox="0 0 100 100"><path fill-rule="evenodd" d="${GEAR}"/></svg>
        <svg class="rp-top" viewBox="0 0 320 44" aria-hidden="true">${r.top}</svg>
        ${q.level === 2 && !api.calm ? '<svg class="rp-gauge" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#FFF8EC" stroke="#431322" stroke-width="5"/><path d="M14 38a18 18 0 1132 0" fill="none" stroke="#F0A070" stroke-width="5"/><path class="rp-hand" d="M30 32V13" stroke="#A3203F" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="31" r="4" fill="#431322"/></svg>' : ''}
        <div class="rp-body"></div><div class="rp-base" aria-hidden="true">${r.base}</div></div>
        <div class="rp-bench"><img class="rp-owl" alt="" src="${api.img('think')}">${swap ? '<div class="rp-spares shut">Запасные детали</div>' : '<div class="rp-crate" aria-hidden="true"><svg viewBox="0 0 170 104"><path d="M18 34h134l-9 66H27z" fill="#C08A63"/><path d="M22 56h126M25 78h120" stroke="#9A6743" stroke-width="4"/><path d="M12 24h146v16H12z" fill="#A9744E"/><rect x="43" y="50" width="84" height="28" rx="7" fill="#FFF3E2"/><text x="85" y="70" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="17" fill="#7C1631">лишнее</text></svg></div>'}</div></div>`;
      shop = layer.firstElementChild; rig = $('.rp-rig'); layer.scrollTop = 0;
      draw();
      if (phase === 'swap') { bit(parts.findIndex(p => p.spare)).classList.add('hot'); openSpares(); }
      fit();
      limit = q.level === 2 && !api.calm ? 26 + plain(parts).length / 10 : 0; left = limit;
      const free = () => { if (rig) rig.classList.remove('rp-roll'); };
      lock = false;
      if (api.calm) { free(); return; }
      const from = r.exit === 'y' ? `translateY(-${H * .8}px)` : `translateX(-${W}px)`;
      rig.animate([{ transform: from }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = free;
      $('.rp-bench').animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    }
    const bit = i => $('.rp-body').children[i];
    function face(p) { return `${p.pre ? `<i>${p.pre}</i>` : ''}<b>${p.lead}${p.word}</b>${p.post ? `<u>${p.post.replace(' ', '\u00a0')}</u>` : ''}`; }
    function draw() {
      const box = $('.rp-body'); box.innerHTML = '';
      parts.forEach((p, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rp-bit'; b.innerHTML = face(p);
        b.onclick = () => { if (!b.moved) pick(i); };
        drag(b, () => phase === 'drop' && $('.rp-crate'), () => pick(i));
        box.append(b);
      });
    }
    function openSpares() {
      const box = $('.rp-spares'), bad = parts.find(p => p.spare); box.classList.remove('shut'); box.textContent = '';
      const list = bad.spare.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      spares = list.map((w, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rp-bit'; b.word = w; b.innerHTML = `<b>${/^[А-ЯЁ]/.test(bad.word) ? big(w) : w}</b>`;
        b.onclick = () => { if (!b.moved) mount(b); };
        drag(b, () => phase === 'swap' && shop.querySelector('.rp-bit.hot'), () => mount(b));
        box.append(b);
        if (!api.calm) b.animate([{ transform: 'translateY(40px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: i * 70, easing: 'cubic-bezier(.2,1.400,.4,1)', fill: 'backwards' });
        return b;
      });
      fit();
      // на низком экране запчасти могли остаться под краем
      if (layer.scrollHeight > layer.clientHeight + 2) layer.scrollTo({ top: layer.scrollHeight, behavior: api.calm ? 'auto' : 'smooth' });
    }
    /* деталь можно и перетащить: goal – куда, done – что сделать */
    function drag(b, goal, done) {
      let s = null;
      b.addEventListener('pointerdown', e => { b.moved = false; if (lock || api.isBusy() || !goal()) return; s = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
      b.addEventListener('pointermove', e => {
        if (!s || e.pointerId !== s.id) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!b.moved) { if (Math.hypot(dx, dy) < 9) return; b.moved = true; b.classList.add('drag'); try { b.setPointerCapture(s.id); } catch (x) {} }
        b.style.transform = `translate(${dx}px,${dy}px) rotate(${Math.max(-6, Math.min(6, dx / 20))}deg)`;
      });
      const end = e => {
        if (!s) return; const was = s; s = null;
        if (!b.moved) return;
        b.classList.remove('drag');
        const g = goal(), r = g && g.getBoundingClientRect(), hit = r && e.type === 'pointerup' && e.clientX > r.left - 26 && e.clientX < r.right + 26 && e.clientY > r.top - 30 && e.clientY < r.bottom + 60;
        if (hit && !lock) done(); else b.animate([{ transform: b.style.transform }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
        if (b.isConnected) b.style.transform = '';
        setTimeout(() => { b.moved = false; }, 60);
      };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    }

    /* ---------- ходы ---------- */
    function pick(i) {
      if (lock || api.isBusy() || !parts[i]) return;
      if (phase === 'swap') { if (parts[i].spare) api.note('Эту деталь и надо заменить. Выбери запасную внизу'); return; }
      lock = true;
      const b = bit(i), ok = phase === 'drop' ? parts[i].extra : !!parts[i].spare;
      if (phase === 'find') {
        if (ok) {
          api.mark(true); b.classList.add('hot'); sparks(b, 10); phase = 'swap'; openSpares(); api.note('Верно, сломано здесь. Теперь выбери замену');
          later(() => { api.free(); lock = false; }, 260);
        } else { wrong(b); const k = parts.findIndex(p => p.spare); later(() => { bit(k).classList.add('hot'); openSpares(); }, 620); later(() => put(spares.find(x => x.word === parts[k].right), false), 1350); }
        return;
      }
      if (ok) { api.mark(true); toss(i, true); }
      else { wrong(b); const k = parts.findIndex(p => p.extra); later(() => bit(k).classList.add('hot'), 620); later(() => toss(k, false), 1300); }
    }
    function mount(b) {
      if (lock || phase !== 'swap' || api.isBusy()) return;
      lock = true;
      const bad = parts.find(p => p.spare);
      if (b.word === bad.right) { api.mark(true); put(b, true); }
      else { wrong(b); later(() => put(spares.find(x => x.word === bad.right), false), 800); }
    }
    function wrong(b) { api.mark(false); b.classList.add('bad'); owl('read'); smoke(16, '#B9A2A0'); }
    function owl(name, hop) { const o = $('.rp-owl'); o.src = api.img(name); o.classList.toggle('hop', !!hop); }
    /* копия детали летит из a в точку или на место b */
    function fly(el, to, spin, then) {
      const a = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'rp-bit rp-fly'; f.innerHTML = `<b>${el.querySelector('b').textContent}</b>`;
      f.style.width = a.width + 'px'; f.style.height = a.height + 'px'; f.style.fontSize = getComputedStyle(el).fontSize; document.body.append(f);
      if (api.calm) { f.remove(); then(); return; }
      const mx = (a.left + to.x) / 2, my = Math.min(a.top, to.y) - 60;
      f.animate([{ transform: `translate(${a.left}px,${a.top}px)` }, { transform: `translate(${mx}px,${my}px) rotate(${spin / 2}deg)`, offset: .45 }, { transform: `translate(${to.x}px,${to.y}px) rotate(${spin}deg) scale(${spin ? .55 : 1})` }], { duration: 480, easing: 'ease-in-out' }).onfinish = () => { f.remove(); if (shop) then(); };
    }
    function toss(i, ok) {
      const b = bit(i), r = $('.rp-crate').getBoundingClientRect(), w = b.getBoundingClientRect().width;
      fly(b, { x: r.left + r.width / 2 - w / 2, y: r.top + 26 }, 24, () => { const k = $('.rp-crate'); k.classList.add('bump'); });
      b.classList.add('gone');
      later(() => {
        // соседи съезжаются на новое место
        const olds = [...$('.rp-body').children].filter((_, k) => k !== i).map(e => e.getBoundingClientRect());
        parts = take(parts, i); draw(); fit();
        if (!api.calm) [...$('.rp-body').children].forEach((e, k) => { const n = e.getBoundingClientRect(); e.animate([{ transform: `translate(${olds[k].left - n.left}px,${olds[k].top - n.top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
        finish(ok);
      }, 300);
    }
    function put(b, ok) {
      const k = parts.findIndex(p => p.spare), hot = bit(k); hot.classList.add('still');
      const r = hot.getBoundingClientRect();
      spares.forEach(x => { if (x !== b) x.classList.add('dim'); });
      fly(b, { x: r.left, y: r.top }, 0, () => {});
      b.classList.add('gone');
      later(() => { parts[k] = { ...parts[k], word: b.textContent, spare: null }; hot.innerHTML = face(parts[k]); hot.className = 'rp-bit new'; fit(); finish(ok); }, 480);
    }
    /* машинка ожила */
    function finish(ok) {
      phase = 'end'; run = true; rig.classList.add('rp-run');
      if (ok) {
        owl('joy', true); sparks(rig, 34);
        api.done(2500); clear();
        later(leave, 2050);
      } else later(() => api.done(), 900);
    }
    /* подсказка под заданием могла занять две строки: опускаем сцену */
    function clear() { const over = api.top() - layer.getBoundingClientRect().top; if (over > 4) shop.style.transform = `translateY(${Math.min(over, 44)}px)`; }
    function leave() {
      if (!rig || api.calm) return;
      rig.classList.add('rp-roll');
      rig.animate([{ transform: 'none' }, { transform: RIGS[kind].exit === 'y' ? `translateY(-${H}px)` : `translateX(${W}px)` }], { duration: 520, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' });
    }
    function fit() {
      if (!shop) return;
      layer.classList.toggle('rp-scroll', layer.scrollHeight > layer.clientHeight + 2);
    }
    function timeout() {
      left = limit; smoke(26, '#DCC8C4'); api.note('Пар вышел, но машинка подождёт. Попробуй ещё раз');
      if (phase === 'swap') { const box = $('.rp-spares'); box.append(...[...box.children].sort(() => Math.random() - .5)); spares = [...box.children]; }
    }

    function key(k) {
      if (lock || !shop) return false;
      if (phase === 'swap' && /^[1-4]$/.test(k)) { if (!spares[k - 1]) return false; mount(spares[k - 1]); return true; }
      if (k === 'arrowleft' || k === 'arrowright') {
        const list = phase === 'swap' ? spares : [...$('.rp-body').children], at = list.indexOf(document.activeElement), d = k === 'arrowright' ? 1 : -1;
        list[at < 0 ? (d > 0 ? 0 : list.length - 1) : (at + d + list.length) % list.length].focus(); return true;
      }
      return false;
    }
    /* ответ за ученика: весь путь до конца задания */
    function auto(ok) {
      const at = parts.findIndex(p => p.extra || p.spare);
      if (phase === 'drop') return pick(ok ? at : parts.findIndex(p => !p.extra));
      const second = () => { const bad = parts.find(p => p.spare); mount(spares.find(b => (b.word === bad.right) === ok)); };
      if (phase === 'swap') return second();
      if (!ok && Math.random() < .5) return pick(parts.findIndex(p => !p.spare));
      pick(at); later(second, 700);
    }

    /* ---------- мастерская на холсте ---------- */
    const local = el => { const r = el.getBoundingClientRect(), o = canvas.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    function vent() { const r = local(rig); return [r.x + r.w / 2 + (RIGS[kind].vent - .5) * Math.min(r.w, W < 800 ? 320 : 465), r.y + 4]; }
    function smoke(n, col) { if (api.calm || !rig) return; const [x, y] = vent(); for (let i = 0; i < n; i++) puffs.push({ x: x + rnd(-8, 8), y, vx: rnd(-40, 40), vy: rnd(-90, -30), r: rnd(6, 13), t: 0, life: rnd(.8, 1.5), col, grow: 14 }); }
    function sparks(el, n) {
      if (api.calm) return; const r = local(el), cols = ['#E9A23B', '#A3203F', '#86A570', '#F3B7B4'];
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.3); puffs.push({ x: r.x + r.w / 2 + Math.cos(a) * r.w * .46, y: r.y + r.h / 2 + Math.sin(a) * r.h * .4, vx: Math.cos(a) * rnd(60, 220), vy: Math.sin(a) * rnd(60, 200) - 90, r: rnd(3, 6), t: 0, life: rnd(.7, 1.2), col: cols[i % 4], g: 380 }); }
    }
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt; frame++;
      if (rig) {
        if (frame % 8 === 1) { const r = local($('.rp-base')); if (r.w && RIGS[kind].exit === 'x' ) floorTo = r.y + r.h - 4; else floorTo = local($('.rp-bench')).y + 6; }
        if (frame % (run ? 9 : 34) === 0) smoke(1, run ? '#FFFFFF' : '#CDB6B2');
        if (limit && phase !== 'end' && !lock) { left -= dt; const h = $('.rp-hand'); if (h && frame % 6 === 0) h.setAttribute('transform', `rotate(${110 - 220 * left / limit} 30 31)`); if (left <= 0) timeout(); }
      }
      floor += (floorTo - floor) * Math.min(1, dt * 6);
      puffs.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; else p.r += p.grow * dt; }); puffs = puffs.filter(p => p.t < p.life);
      paint(dt); raf = requestAnimationFrame(tick);
    }
    const P = new Path2D(GEAR);
    function cog(x, y, s, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s / 50, s / 50); c.translate(-50, -50); c.fillStyle = col; c.fill(P, 'evenodd'); c.restore(); }
    let spin = 0;
    function paint(dt) {
      spin += dt * (api.calm ? 0 : run ? 1.1 : .14);
      const g = c.createLinearGradient(0, 0, 0, floor); g.addColorStop(0, '#FDF8EF'); g.addColorStop(.35, '#FDF3EA'); g.addColorStop(1, '#F9E3DA');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const wide = W > 820, m = W / 2;
      cog(wide ? m - 470 : -14, floor * .62, wide ? 120 : 74, spin, '#F6D9CE'); cog(wide ? m - 340 : W * .2, floor * .42, wide ? 62 : 38, -spin * 1.9, '#F8E1D7');
      cog(wide ? m + 480 : W + 8, floor * .5, wide ? 140 : 86, -spin * .8, '#F6D9CE'); cog(wide ? m + 350 : W * .78, floor * .33 + 40, wide ? 56 : 34, spin * 2, '#F8E1D7');
      c.fillStyle = '#E8C6B2'; c.fillRect(0, floor, W, H - floor);
      c.fillStyle = '#D9AF97'; c.fillRect(0, floor, W, 6);
      c.strokeStyle = 'rgba(160,104,78,.22)'; c.lineWidth = 3;
      for (let y = floor + 38, k = 0; y < H; y += 38, k++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); for (let x = (k % 2) * 80 - 20; x < W; x += 160) { c.moveTo(x, y - 38); c.lineTo(x, y); } c.stroke(); }
      puffs.forEach(p => { c.globalAlpha = Math.max(0, 1 - p.t / p.life) * (p.g ? 1 : .8); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
