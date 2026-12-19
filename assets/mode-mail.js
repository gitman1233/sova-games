/* Режим «Почта»: совёнок-почтальон, письмо нужно опустить в ящик «слитно», «раздельно» или «через дефис» */
(() => {
const BOXES = ['слитно', 'раздельно', 'через дефис'];
const TOKEN = /[а-яё]*(?:\([а-яё]+\)[а-яё]*)+/i;                 // спорное слово: (в)течение, что(бы), (точь)в(точь)
const kind = w => w.includes(' ') ? BOXES[1] : w.includes('-') ? BOXES[2] : BOXES[0];
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
/* верное написание с той же первой буквой, что и во фразе */
const proper = d => { const first = d.t.match(TOKEN)[0].replace(/[()]/g, '')[0]; return first === first.toUpperCase() ? first + d.w.slice(1) : d.w; };
const swap = (d, html) => { const m = d.t.match(TOKEN); return esc(d.t.slice(0, m.index)) + html + esc(d.t.slice(m.index + m[0].length)); };
window.TOPIC.stops.forEach(s => { s.options = BOXES.filter(o => s.levels.some(l => l.some(d => kind(d.w) === o))); s.levels.forEach(l => l.forEach(d => { d.a = kind(d.w); })); });

const GLYPH = [
  '<rect x="33" y="50" width="34" height="11" rx="4"/><path d="M50 50v11" stroke="#A3203F" stroke-width="1.5" stroke-dasharray="2 3"/>',
  '<rect x="26" y="50" width="20" height="11" rx="4"/><rect x="54" y="50" width="20" height="11" rx="4"/>',
  '<rect x="23" y="50" width="19" height="11" rx="4"/><rect x="58" y="50" width="19" height="11" rx="4"/><rect x="45" y="54" width="10" height="3.500" rx="1.700"/>'
];
const boxSvg = i => `<svg viewBox="0 0 100 112" aria-hidden="true">
  <rect x="44" y="76" width="12" height="36" fill="#9B6A4C"/><rect x="44" y="76" width="5" height="36" fill="#B58464"/>
  <g class="flag"><rect x="86" y="26" width="5" height="32" rx="2.500" fill="#8A5B3F"/><path d="M88 26h-15c-2 0-3 2-2 3l4 5-4 5c-1 1 0 3 2 3h15z" fill="#E9A23B"/></g>
  <path d="M10 80V38a26 26 0 0126-26h28a26 26 0 0126 26v42a4 4 0 01-4 4H14a4 4 0 01-4-4z" fill="#A3203F"/>
  <path d="M10 80V38a26 26 0 0126-26h8a26 26 0 00-26 26v46h-4a4 4 0 01-4-4z" fill="#BE3D58"/>
  <path d="M36 12h28a26 26 0 0126 26v4a26 26 0 00-26-26H36a26 26 0 00-26 26v-4a26 26 0 0126-26z" fill="#7C1631"/>
  <rect x="22" y="30" width="56" height="10" rx="5" fill="#431322"/><rect x="19" y="27" width="62" height="5" rx="2.500" fill="#D9657A"/>
  <g fill="#FDF8EF">${GLYPH[i]}</g><circle cx="50" cy="73" r="3.500" fill="#E9A23B"/></svg>`;

window.MODE = {
  help: 'Опусти письмо в нужный ящик: перетащи его или нажми на ящик',
  mapHint: 'Выбери ящик и разнеси письма',
  dom: true,
  icon(done) {
    const at = [[26, 24, -12], [59, 12, 4], [91, 25, 14]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><ellipse cx="59" cy="111" rx="32" ry="5" fill="#F3DCD2"/>${at.map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-10" width="30" height="21" rx="4" fill="${done[i] ? '#E9A23B' : '#fff'}" stroke="${done[i] ? '#B9761B' : '#DFA9A8'}" stroke-width="2"/><path d="M-14-8l14 11L14-8" fill="none" stroke="${done[i] ? '#B9761B' : '#DFA9A8'}" stroke-width="2" stroke-linejoin="round"/></g>`).join('')}<rect x="54" y="88" width="10" height="23" fill="#9B6A4C"/><path d="M25 89V62a22 22 0 0122-22h24a22 22 0 0122 22v27a4 4 0 01-4 4H29a4 4 0 01-4-4z" fill="#A3203F"/><path d="M47 40h24a22 22 0 0122 22v4a22 22 0 00-22-22H47a22 22 0 00-22 22v-4a22 22 0 0122-22z" fill="#7C1631"/><rect x="36" y="57" width="46" height="9" rx="4.500" fill="#431322"/><rect x="44" y="75" width="30" height="8" rx="3" fill="#FDF8EF"/></svg>`;
  },
  prompt: () => '',                                               // фраза написана прямо на конверте
  solution: d => swap(d, `<em>${esc(proper(d))}</em>`),
  check(d) {
    const m = (d.t || '').match(TOKEN), bare = s => s.toLowerCase().replace(/[^а-яё]/g, '');
    if (!m) return 'нет слова со скобками: ' + d.t;
    if ((d.t.match(/\(/g) || []).length !== (m[0].match(/\(/g) || []).length) return 'скобки в двух словах: ' + d.t;
    return bare(m[0]) === bare(d.w || '') ? null : `буквы не совпали: ${d.t} / ${d.w}`;
  },
  css: `
.mail{position:relative;overflow:hidden;height:100%;min-height:440px;max-width:940px;margin:auto;display:flex;flex-direction:column;padding:6px 14px calc(10px + env(safe-area-inset-bottom));touch-action:pan-y}
.mail-top{flex:1;display:grid;place-items:center;min-height:170px}
.env{position:relative;z-index:4;width:min(100%,430px);min-height:158px;display:grid;place-items:center;padding:26px 20px 24px;border-radius:14px;background:#FFFCF6;box-shadow:0 12px 26px rgba(67,19,34,.2);touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform}
.env:before{content:"";position:absolute;inset:0;border-radius:14px;padding:9px;background:repeating-linear-gradient(135deg,#A3203F 0 13px,#FFFCF6 13px 22px,#F3B7B4 22px 35px,#FFFCF6 35px 44px);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.env.drag{cursor:grabbing;box-shadow:0 22px 40px rgba(67,19,34,.28)}
.env p{font-weight:800;line-height:1.28;text-align:center;text-wrap:balance;font-size:var(--f)}
.env p b{font-weight:900;color:var(--wine);white-space:nowrap;background:#FBE6DF;border-radius:.25em;padding:0 .18em}
.env.sealed p b{background:none;padding:0}
.ink{position:absolute;left:50%;bottom:-22px;transform:translateX(-50%) rotate(-5deg);white-space:nowrap;padding:5px 16px 6px;border:3px solid var(--wine);border-radius:12px;background:#FFFCF6;color:var(--wine);font-weight:900;font-size:var(--i);line-height:1.2;box-shadow:inset 0 0 0 2px #FFFCF6,inset 0 0 0 3.5px var(--pink)}
.clock{position:absolute;right:16px;top:16px;width:22px;height:22px;border-radius:50%;background:conic-gradient(#E9A23B var(--p,100%),#FBE6DF 0)}
.mail-mid{position:relative;z-index:2;flex:none;height:112px;display:flex;align-items:flex-end;margin-bottom:2px}
.mail-mid img{height:112px;width:auto;flex:none;transform-origin:50% 100%}
.bag{width:58px;height:54px;flex:none;margin-left:-16px}
.say{position:absolute;left:112px;right:0;bottom:22px;display:flex;pointer-events:none}
.say span{background:#fff;border-radius:18px 18px 18px 5px;padding:10px 14px;font-size:16px;line-height:1.35;font-weight:700;box-shadow:0 6px 18px rgba(67,19,34,.14);max-width:430px}
.say b{display:block;font-size:20px;font-weight:900;color:var(--wine)}
.boxes{position:relative;z-index:3;flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:620px;width:100%;margin:0 auto}
.post-box{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:0;min-width:0;border-radius:18px}
.post-box svg{width:min(100%,108px);display:block;transform-origin:50% 100%;overflow:visible}
.post-box .flag{transform:rotate(90deg);transform-origin:88px 56px;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.post-box.up .flag{transform:none}
.post-box em{font-style:normal;font-weight:800;font-size:16px;line-height:1.1;background:#fff;border-radius:12px;min-height:44px;width:100%;display:grid;place-items:center;margin-top:-10px;position:relative;box-shadow:0 4px 12px rgba(67,19,34,.12);transition:background .15s,color .15s;text-align:center;padding:2px 4px}
.post-box.over em{background:var(--wine);color:#fff}
.post-box.over svg{transform:scale(1.07)}
.post-box svg{transition:transform .15s}
@media(min-width:800px) and (min-height:640px){.env{width:540px;min-height:190px}.mail-mid{height:150px;width:720px;margin:0 auto 4px}.mail-mid img{height:150px}.say{left:150px;bottom:40px}.say span{font-size:18px}.say b{font-size:24px}.post-box svg{width:128px}.post-box em{font-size:18px;width:150px}.bag{width:74px;height:68px}}
@media(max-height:620px){.mail-mid,.mail-mid img{height:98px}.say{left:100px}.post-box svg{width:min(100%,88px)}}
`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), layer = api.layer;
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, light = 0, run = 0, lock = true, fresh = true;
    let d = null, level = 0, limit = 0, left = 0, env = null, boxes = [], mid = null, say = null, owl = null, bits = [], leaves = [], moveX = 0, moveY = 0;
    const clouds = Array.from({ length: 7 }, (_, i) => ({ x: i / 7 + Math.random() * .1, y: Math.random() * .34, s: .5 + Math.random() * .7, v: .004 + Math.random() * .006 }));
    const homes = [[.04, 1.1], [.15, .8], [.29, 1], [.68, .9], [.82, 1.15], [.94, .85]];   // домики на холме: место и размер

    function resize() {
      const r = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * r; canvas.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
    }
    function begin() {
      resize(); run++; bits = []; leaves = []; light = 0; time = 0; prev = 0; fresh = true; lock = true;
      layer.innerHTML = `<div class="mail"><div class="mail-top"></div><div class="mail-mid"><img src="${api.img('wave')}" alt=""><svg class="bag" viewBox="0 0 74 68" aria-hidden="true"><path d="M16 22C18 2 56 2 58 22" fill="none" stroke="#7A4A35" stroke-width="5"/><path d="M18 8l22-5 5 22-24 4z" fill="#FFFCF6" stroke="#E2BFA9" stroke-width="2"/><path d="M36 10l22 3-4 20-22-3z" fill="#FBE6DF" stroke="#E2BFA9" stroke-width="2"/><path d="M7 24h60l-4 38a5 5 0 01-5 4H16a5 5 0 01-5-4z" fill="#B5764F"/><path d="M7 24h60l-2 17c-18 8-38 8-56 0z" fill="#8F5737"/><rect x="31" y="36" width="12" height="13" rx="3" fill="#E9A23B"/></svg><div class="say"></div></div><div class="boxes"></div></div>`;
      mid = layer.querySelector('.mail-mid'); owl = mid.querySelector('img'); say = layer.querySelector('.say');
      const row = layer.querySelector('.boxes');
      boxes = BOXES.map((name, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'post-box'; b.innerHTML = boxSvg(i) + `<em>${name}</em>`;
        b.onclick = () => choose(i); row.append(b); return b;
      });
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }
    function stop() { run++; lock = true; cancelAnimationFrame(raf); layer.innerHTML = ''; env = null; d = null; bits = []; }

    /* ---------- письмо ---------- */
    const later = (fn, ms) => { const r = run; setTimeout(() => { if (r === run) fn(); }, api.calm ? ms * .5 : ms); };
    const anim = (el, frames, ms, easing = 'cubic-bezier(.3,.7,.3,1)') => el.animate(frames, { duration: api.calm ? 1 : ms, easing, fill: 'forwards' });
    const pose = n => { owl.src = api.img(n); };
    const talk = html => { say.innerHTML = html ? `<span>${html}</span>` : ''; if (html) anim(say.firstChild, [{ transform: 'translateY(10px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260); };

    function ask(n) {
      d = n.data; level = n.level; run++;
      boxes.forEach(b => b.classList.remove('over'));
      if (env) env.remove();
      env = document.createElement('div'); env.className = 'env';
      const len = d.t.length, big = innerWidth > 800 ? 1.25 : 1;
      const word = Math.max(d.w.length, d.t.match(TOKEN)[0].length), room = Math.min(W - 28, innerWidth > 800 ? 540 : 430) - 56;   // длинное слово должно влезть в строку
      env.style.setProperty('--f', Math.min((len > 48 ? 20 : len > 34 ? 22 : len > 24 ? 25 : 28) * big, room / word / .62) + 'px');
      env.style.setProperty('--i', Math.min(25 * big, room / d.w.length / .6) + 'px');
      env.innerHTML = `<p>${swap(d, `<b>${esc(d.t.match(TOKEN)[0])}</b>`)}</p>`;
      layer.querySelector('.mail-top').append(env);
      drag(env);
      limit = level === 2 && !api.calm ? 14 + len / 12 : 0; left = limit;
      if (limit) env.insertAdjacentHTML('beforeend', '<i class="clock" aria-hidden="true"></i>');
      pose('wave'); talk(fresh ? MODE.help : '');
      fresh = false; moveX = moveY = 0;
      arrive();
    }
    function arrive() {                                           // письмо прилетает из сумки совёнка
      const a = owl.getBoundingClientRect(), b = env.getBoundingClientRect(), x = a.left + a.width - (b.left + b.width / 2), y = a.top + 40 - (b.top + b.height / 2);
      const go = anim(env, [{ transform: `translate(${x}px,${y}px) rotate(-30deg) scale(.1)`, opacity: .3 }, { transform: `translate(${x * .3}px,${y * .1 - 40}px) rotate(12deg) scale(.8)`, opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 520);
      const r = run;
      go.onfinish = () => { if (r !== run) return; go.cancel(); lock = false; pose('think'); };
    }
    /* перетаскивание: письмо едет за пальцем, ящик под ним подсвечивается */
    function drag(el) {
      let id = null, x0 = 0, y0 = 0;
      const under = e => boxes.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX > r.left - 4 && e.clientX < r.right + 4 && e.clientY > r.top - 46; });
      el.onpointerdown = e => { if (lock || api.isBusy()) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; el.setPointerCapture(id); el.classList.add('drag'); };
      el.onpointermove = e => {
        if (e.pointerId !== id || lock) return;
        moveX = e.clientX - x0; moveY = e.clientY - y0;
        const i = under(e); boxes.forEach((b, k) => b.classList.toggle('over', k === i));
        el.style.transform = `translate(${moveX}px,${moveY}px) rotate(${Math.max(-8, Math.min(8, moveX * .04))}deg) scale(${i < 0 ? 1 : .5})`;
      };
      el.onpointerup = el.onpointercancel = e => {
        if (e.pointerId !== id) return; id = null; el.classList.remove('drag');
        const i = e.type === 'pointerup' && Math.hypot(moveX, moveY) > 10 ? under(e) : -1;
        boxes.forEach(b => b.classList.remove('over'));
        if (lock) return;
        if (i >= 0) { choose(i); return; }
        const from = el.style.transform; el.style.transform = ''; moveX = moveY = 0;
        if (from) { const a = anim(el, [{ transform: from }, { transform: 'none' }], 260, 'cubic-bezier(.3,1.5,.5,1)'); a.onfinish = () => a.cancel(); }
      };
    }
    function choose(i) {
      if (lock || !d || api.isBusy()) return;
      lock = true; limit = 0; const ok = BOXES[i] === d.a, box = boxes[i];
      const clock = env.querySelector('.clock'); if (clock) clock.remove();
      box.classList.add('over');
      const from = env.style.transform || 'none', b = box.getBoundingClientRect();
      env.style.transform = 'none'; const e = env.getBoundingClientRect(); env.style.transform = from;
      const dx = b.left + b.width / 2 - e.left - e.width / 2, dy = b.top + b.width * .3 - e.top - e.height / 2;
      const over = `translate(${dx * .72}px,${dy - e.height * .5}px) rotate(0deg) scale(.62)`, slot = `translate(${dx}px,${dy}px) scale(.16,.05)`;
      if (ok) {
        anim(env, [{ transform: from }, { transform: over }], 300);
        later(() => {
          api.mark(true); stamp(); pose('joy'); hop();
          later(() => {
            anim(env, [{ transform: over, opacity: 1 }, { transform: slot, opacity: 1, offset: .9 }, { transform: slot, opacity: 0 }], 420, 'cubic-bezier(.6,0,.8,.4)');
            later(() => {
              box.classList.remove('over'); box.classList.add('up'); bump(box, 1); burst(b.left + b.width / 2, b.top + 20);
              talk(`<b>${esc(d.w)}</b>${esc(d.h)}`);
              later(() => box.classList.remove('up'), 1700);
              api.done(1500 + d.h.length * 17);
            }, 400);
          }, 620);
        }, 300);
      } else {
        anim(env, [{ transform: from }, { transform: over, offset: .55 }, { transform: slot }], 520, 'ease-in');
        later(() => {
          api.mark(false); bump(box, 0); box.classList.remove('over'); pose('think'); talk('');
          anim(env, [{ transform: slot }, { transform: `translate(${dx * .4}px,${dy * .2 - 30}px) rotate(${dx > 0 ? -14 : 14}deg) scale(.9)`, offset: .6 }, { transform: 'none' }], 560);
          later(() => { stamp(); later(() => api.done(), 750); }, 560);
        }, 520);
      }
    }
    function stamp() {                                             // штамп с верным написанием
      env.classList.add('sealed'); env.querySelector('p b').textContent = proper(d);
      const s = document.createElement('span'); s.className = 'ink'; s.textContent = d.w; env.append(s);
      anim(s, [{ transform: 'translateX(-50%) rotate(8deg) scale(2.4)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-5deg) scale(.94)', opacity: 1, offset: .7 }, { transform: 'translateX(-50%) rotate(-5deg)', opacity: 1 }], 260, 'ease-in');
    }
    const hop = () => anim(owl, [{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: .15 }, { transform: 'translateY(-30px)', offset: .5 }, { transform: 'scale(1.08,.9)', offset: .85 }, { transform: 'none' }], 620, 'ease-in-out');
    const bump = (box, ok) => anim(box.querySelector('svg'), ok ? [{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: .3 }, { transform: 'scale(.95,1.08)', offset: .6 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'rotate(-7deg)', offset: .2 }, { transform: 'rotate(6deg)', offset: .45 }, { transform: 'rotate(-4deg)', offset: .7 }, { transform: 'none' }], 440);
    function gust() {                                              // время вышло: ветер унёс письмо, задание то же и без штрафа
      lock = true; const was = limit; limit = 0;
      for (let i = 0; i < 16; i++) leaves.push(leaf(-Math.random() * W * .5));
      talk('Ветер унёс письмо. Вот оно снова, подумай ещё');
      anim(env, [{ transform: 'none' }, { transform: `translate(${W * .3}px,-40px) rotate(14deg)`, offset: .4 }, { transform: `translate(${W}px,-120px) rotate(40deg)` }], 620, 'ease-in');
      later(() => { env.style.transform = ''; env.getAnimations().forEach(a => a.cancel()); pose('wave'); arrive(); limit = left = was * 1.3; }, 900);
    }
    function key(k) {
      if (lock) return false;
      const i = BOXES.indexOf(k) >= 0 ? BOXES.indexOf(k) : { 1: 0, 2: 1, 3: 2, arrowleft: 0, arrowdown: 1, arrowup: 1, arrowright: 2 }[k];
      if (i === undefined) return false;
      choose(i); return true;
    }
    function auto(ok) {
      const good = BOXES.indexOf(d.a), go = () => { if (lock) setTimeout(go, 60); else choose(ok ? good : (good + 1 + (Math.random() * 2 | 0)) % 3); };
      go();
    }

    /* ---------- сцена ---------- */
    const leaf = x => ({ x, y: H * (.15 + Math.random() * .6), v: 120 + Math.random() * 160, a: Math.random() * 6, w: Math.random() * 6, col: ['#E9A23B', '#A3203F', '#86A570', '#F0A070'][Math.random() * 4 | 0] });
    function burst(x, y) {
      if (api.calm) return; const r = canvas.getBoundingClientRect();
      for (let i = 0; i < 22; i++) bits.push({ x: x - r.left, y: y - r.top, vx: (Math.random() - .5) * 300, vy: -120 - Math.random() * 240, a: Math.random() * 6, t: 0, col: ['#E9A23B', '#F3B7B4', '#86A570', '#FFFCF6'][i % 4] });
    }
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      light += (api.progress() - light) * Math.min(1, dt * 2);
      if (!api.calm) {
        clouds.forEach(k => { k.x += k.v * dt * (1 + level); if (k.x > 1.15) k.x = -.2; });
        if (level && leaves.length < level * 5 && Math.random() < dt * level * .9) leaves.push(leaf(-20));
        leaves.forEach(l => { l.x += l.v * dt; l.y += Math.sin(time * 2 + l.w) * 26 * dt + 10 * dt; l.a += dt * 3; }); leaves = leaves.filter(l => l.x < W + 30);
        if (env && !lock && level && !env.classList.contains('drag') && !env.getAnimations().length) env.style.transform = `translate(0,${Math.sin(time * 2) * 3 * level}px) rotate(${Math.sin(time * 1.4) * .8 * level}deg)`;
      }
      if (limit && !lock && !api.isBusy()) { left -= dt; const k = env.querySelector('.clock'); if (k) k.style.setProperty('--p', Math.max(0, left / limit * 100) + '%'); if (left <= 0 && !env.classList.contains('drag')) gust(); }
      bits.forEach(b => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.a += dt * 6; }); bits = bits.filter(b => b.t < 1.1);
      draw(); raf = requestAnimationFrame(tick);
    }
    const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
    function draw() {
      const p = light, g = c.createLinearGradient(0, 0, 0, H);         // к концу разноски вечереет
      g.addColorStop(0, mix('#FDF8EF', '#F7D9D2', p)); g.addColorStop(.6, mix('#FBEFDF', '#F9C6A8', p)); g.addColorStop(1, mix('#F6E6CF', '#F2B493', p));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const box = canvas.getBoundingClientRect(), m = mid ? mid.getBoundingClientRect() : { top: H * .6, bottom: H * .75 }, line = m.top - box.top + (m.bottom - m.top) * .5, foot = m.bottom - box.top;
      const sx = W * (.78 - p * .06), sun = H * .16 + (line - H * .16) * p * .92;
      c.fillStyle = 'rgba(233,162,59,.16)'; c.beginPath(); c.arc(sx, sun, 54, 0, 7); c.fill(); c.fillStyle = mix('#F6C97A', '#EE8E5E', p); c.beginPath(); c.arc(sx, sun, 34, 0, 7); c.fill();
      clouds.forEach(k => cloud(k.x * W, H * (.1 + k.y), k.s, p));
      hill(line - 6, 26, mix('#CFDDB9', '#B9A58C', p * .6), 1.3);
      homes.forEach(([x, s], i) => house(x * W, line + 4 + Math.sin(x * 9) * 5, s * Math.min(1.25, .75 + W / 1600), i, p));
      hill(line + 14, 16, mix('#A9C393', '#93A077', p * .6), .4);
      hill(foot - 12, 10, mix('#8FAE78', '#7C9364', p * .6), 2.2);
      leaves.forEach(l => bit(l.x, l.y, l.a, l.col, .8));
      bits.forEach(b => bit(b.x, b.y, b.a, b.col, 1 - b.t / 1.1));
    }
    function bit(x, y, a, col, al) { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 8, 4.5, 0, 0, 7); c.fill(); c.restore(); }
    function cloud(x, y, s, p) { c.fillStyle = `rgba(255,255,255,${.85 - p * .35})`; c.beginPath(); c.arc(x, y, 18 * s, 0, 7); c.arc(x + 24 * s, y - 9 * s, 24 * s, 0, 7); c.arc(x + 52 * s, y, 18 * s, 0, 7); c.rect(x, y, 52 * s, 18 * s); c.fill(); }
    function hill(y, h, col, ph) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y + Math.sin(x / Math.max(360, W * .55) * 6.28 + ph) * h * .5); c.lineTo(W, H); c.fill(); }
    function house(x, y, s, i, p) {                                // доставленные письма зажигают окна
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = ['#FBE6DF', '#FFF6E6', '#F6D9C8'][i % 3]; c.fillRect(-21, -32, 42, 40);
      c.fillStyle = ['#A3203F', '#C0694A', '#7C1631'][i % 3]; c.beginPath(); c.moveTo(-28, -30); c.lineTo(0, -56); c.lineTo(28, -30); c.fill(); c.fillRect(10, -58, 7, 16);
      c.fillStyle = p > (i + .6) / homes.length ? '#F6BE4F' : '#C9AFA6'; c.fillRect(-14, -24, 11, 12); c.fillRect(4, -24, 11, 12);
      c.fillStyle = '#8A5B3F'; c.fillRect(-5, -8, 10, 16); c.restore();
    }

    return { begin, ask, stop, key, resize, auto };
  }
};
})();
