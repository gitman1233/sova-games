/* Режим «Жемчужины»: совёнок в подводной лодке читает текст, погружается и открывает раковины с высказываниями, которые тексту соответствуют.
   Задание: { n: название, t: текст, s: [{ s: высказывание, ok: верно ли, why: пояснение, e: место в тексте }], h } */
(() => {
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const pearls = n => n % 10 === 1 && n !== 11 ? 'жемчужина' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'жемчужины' : 'жемчужин';
/* предложение текста, в котором стоит нужный кусочек */
const quote = (t, e) => {
  const a = t.indexOf(e), ends = /[.!?]»?(?= [А-ЯЁ«])/g; let from = 0, to = t.length, m;
  while ((m = ends.exec(t))) { const z = m.index + m[0].length; if (z <= a) from = z + 1; else if (z >= a + e.length) { to = z; break; } }
  return esc(t.slice(from, a)) + '<b>' + esc(e) + '</b>' + esc(t.slice(a + e.length, to));
};
const PAINT = [['#F3B7B4', '#DC8F90'], ['#F6C79B', '#DE9A63'], ['#F3D79A', '#D9AE57'], ['#CFDDBD', '#9DB686'], ['#E3C3D3', '#BE8FA8']];
/* гребешок: верхняя створка откидывается */
const shell = ([a, b]) => `<svg viewBox="0 0 60 56" aria-hidden="true">
  <path d="M6 34c0 12 11 19 24 19s24-7 24-19z" fill="${b}"/><ellipse cx="30" cy="34" rx="24" ry="8" fill="#FFF6EE"/><ellipse cx="30" cy="35.500" rx="18" ry="4.800" fill="#F3DAD3"/>
  <g class="pl"><circle cx="30" cy="29" r="8.500" fill="#FFFDF8"/><circle cx="30" cy="29" r="8.500" fill="none" stroke="#E5C9B8" stroke-width="1.200"/><circle cx="27" cy="26" r="2.600" fill="#fff"/><path d="M35 33a7 7 0 01-7 3" stroke="#F3B7B4" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <g class="no"><circle cx="24" cy="29" r="3" fill="none" stroke="#7FA5A3" stroke-width="1.600"/><circle cx="34" cy="25" r="4" fill="none" stroke="#7FA5A3" stroke-width="1.600"/><circle cx="31" cy="33" r="2" fill="none" stroke="#7FA5A3" stroke-width="1.600"/></g>
  <g class="up"><path d="M4 35C2 16 14 4 30 4s28 12 26 31c-8 5-17 7-26 7S12 40 4 35z" fill="${a}"/><path d="M30 41V7M21 40L15 11M39 40l6-29M12 37L6 22M48 37l6-15" stroke="${b}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M11 18c3-6 8-9 13-10" stroke="#fff" stroke-opacity=".65" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>`;

window.MODE = {
  help: '',
  mapHint: 'Выбери бухту и ныряй за жемчугом',
  dom: true,
  icon(done) {
    const at = [[27, 84], [59, 92], [91, 84]];
    return `<svg viewBox="0 0 118 118" aria-hidden="true"><rect x="8" y="8" width="102" height="102" rx="30" fill="#A9CDC6"/><path d="M8 40V38a30 30 0 0130-30h42a30 30 0 0130 30v2c-9 5-17 5-26 0s-17-5-25 0-17 5-25 0-17-5-26 0z" fill="#DCEBE2"/><path d="M8 84c20-8 40 4 60 0s30-6 42 0a30 30 0 01-30 26H38A30 30 0 018 84z" fill="#F0DDB8"/>
      <path d="M59 22v12M59 22h9" stroke="#7C1631" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="48" y="30" width="22" height="12" rx="5" fill="#7C1631"/><rect x="26" y="38" width="66" height="32" rx="16" fill="#A3203F"/><path d="M26 54h66" stroke="#F8D9D2" stroke-width="4"/><path d="M26 46l-9-6v28l9-6z" fill="#E9A23B"/><circle cx="62" cy="54" r="12" fill="#E9A23B"/><circle cx="62" cy="54" r="8.500" fill="#FDF3DF"/><circle cx="59" cy="54" r="1.800" fill="#431322"/><circle cx="65" cy="54" r="1.800" fill="#431322"/>
      ${at.map(([x, y], i) => `<path d="M${x - 13} ${y + 3}c0 7 6 10 13 10s13-3 13-10z" fill="${PAINT[i][1]}"/>${done[i] ? `<path d="M${x - 13} ${y - 2}c0-10 6-15 13-15s13 5 13 15z" fill="${PAINT[i][0]}" opacity=".8"/><ellipse cx="${x}" cy="${y + 3}" rx="13" ry="4" fill="#FFF6EE"/><circle cx="${x}" cy="${y - 1}" r="5.500" fill="#fff" stroke="#E5C9B8"/>` : `<path d="M${x - 13} ${y + 4}c-1-10 6-16 13-16s14 6 13 16c-8 4-18 4-26 0z" fill="${PAINT[i][0]}"/><path d="M${x} ${y + 6}v-16M${x - 5} ${y + 6}l-4-12M${x + 5} ${y + 6}l4-12" stroke="${PAINT[i][1]}" stroke-width="1.600"/>`}`).join('')}</svg>`;
  },
  prompt: () => '',
  solution(d) {
    const one = x => `<span class="pr-m">«${esc(x.s.replace(/\.$/, ''))}»: <em>${x.ok ? 'соответствует тексту' : 'не соответствует тексту'}</em>. ${esc(x.why)}<i>${quote(d.t, x.e)}</i></span>`;
    return (d.f && d.f.length ? d.f.map(i => d.s[i]) : d.s.filter(x => x.ok)).map(one).join('');
  },
  check(d) {
    if (d.t.length < 450 || d.t.length > 800) return 'длина текста ' + d.t.length;
    if (d.s.length < 3 || d.s.length > 5) return 'высказываний ' + d.s.length;
    const n = d.s.filter(x => x.ok).length; if (n < 2 || n > 3 || n === d.s.length) return 'верных высказываний ' + n;
    for (const x of d.s) { if (!x.s || !x.why) return 'пустое высказывание или пояснение'; if (!d.t.includes(x.e)) return 'нет в тексте: ' + x.e; if (!/[.!?]$/.test(x.s)) return 'нет точки: ' + x.s; }
    return null;
  },
  css: `
  #play .icon{background:rgba(255,255,255,.82)}
  .right .pr-m,.errs .pr-m{display:block;font-weight:700}.pr-m+.pr-m{margin-top:12px}
  .pr-m em{text-decoration:none!important}
  .pr-m i{display:block;margin-top:4px;padding-left:10px;border-left:3px solid #E9A23B;font-style:normal;font-weight:600;font-size:16px;color:var(--soft)}.pr-m i b{color:var(--deep);font-weight:800}
  .pr{height:100%;display:flex;flex-direction:column;gap:8px;max-width:640px;margin:0 auto;padding:0 10px calc(10px + env(safe-area-inset-bottom))}
  .pr-top{flex:1 1 auto;min-height:84px;display:flex;flex-direction:column;gap:6px}
  .pr-map{flex:1 1 0;min-height:60px}
  .pr-ctl{flex:none;display:flex;flex-direction:column;gap:6px}
  .pr-tt{display:flex;align-items:center;justify-content:center;gap:9px;min-height:46px;width:100%;padding:6px 14px;border-radius:23px;background:#FFFBF2;color:var(--wine);font-weight:800;font-size:17px;line-height:1.15;box-shadow:inset 0 0 0 3px #E9A23B,0 4px 12px rgba(20,50,60,.2)}
  .pr-tt svg{width:24px;height:24px;flex:none}
  .pr-n{text-wrap:balance;font-size:16px;line-height:1.25;font-weight:800;color:#fff;text-align:center;text-shadow:0 1px 6px rgba(24,54,64,.55)}
  .pr-n.ok{background:#EAF2DF;color:#3F5A30;text-shadow:none;border-radius:14px;padding:6px 12px}.pr-n.no{background:#FBE6DF;color:var(--wine);text-shadow:none;border-radius:14px;padding:6px 12px}
  .pr-text{position:relative;display:flex;flex-direction:column;min-height:0;border-radius:26px;background:#FFFBF2;border:7px solid #A3203F;box-shadow:0 0 0 3px #E9A23B,0 8px 22px rgba(20,50,60,.28);overflow:hidden;margin:3px}
  .pr-text h3{flex:none;padding:10px 16px 2px;font-size:19px;line-height:1.15;font-weight:900;color:var(--wine)}
  .pr-tx{overflow:hidden auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:2px 16px 12px;font-size:16px;line-height:1.42;font-weight:600}
  .pr-tx mark{background:#FBE0B4;color:var(--deep);border-radius:.25em;box-shadow:0 0 0 .1em #FBE0B4}
  .pr-list{flex:0 1 auto;min-height:0;overflow:hidden auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;flex-direction:column;gap:7px;padding:2px;margin:-2px}
  .sh{flex:none;display:flex;align-items:center;gap:9px;width:100%;min-height:54px;padding:6px 13px 7px 6px;text-align:left;border-radius:27px 20px 20px 27px;background:#FFFCF7;color:var(--ink);font-size:16px;line-height:1.27;font-weight:700;box-shadow:inset 0 -4px 0 rgba(124,22,49,.07),0 3px 10px rgba(20,50,60,.2);animation:prIn .45s var(--ease) backwards;transition:background .2s,box-shadow .2s}
  @keyframes prIn{from{transform:scale(.9);opacity:0}}
  .sh svg{width:48px;height:45px;flex:none;overflow:visible}
  .sh .up{transform-box:fill-box;transform-origin:50% 92%;transition:transform .34s cubic-bezier(.3,1.5,.6,1)}
  .sh[aria-pressed=true] .up,.sh.lost .up{transform:translateY(-17px) scaleY(.46)}
  .sh[aria-pressed=true]{background:#FFF3DC;box-shadow:inset 0 0 0 3px #E9A23B,0 3px 10px rgba(20,50,60,.2)}
  .sh .pl,.sh .no{opacity:0;transition:opacity .25s}
  .sh.good .pl,.sh.lost .pl{opacity:1}.sh.empty .no{opacity:1}
  .sh.good{background:#EAF2DF!important;box-shadow:inset 0 0 0 3px var(--leaf-dark)!important}
  .sh.empty{background:#FBE6DF!important;box-shadow:inset 0 0 0 3px var(--wine)!important;animation:prShake .4s}
  .sh.lost{background:#FFF3DC;box-shadow:inset 0 0 0 3px #E9A23B!important;animation:prBeat .6s 2}
  .sh.taken .pl{opacity:0;transition:none}
  .sh.rest{background:#D3E0DC;color:#4A3A44}.sh.rest svg{opacity:.6}
  @keyframes prShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  @keyframes prBeat{50%{transform:scale(1.02)}}
  .sh-t{flex:1;min-width:0}.sh-t small{display:block;margin-top:2px;font-size:14px;line-height:1.25;font-weight:800;color:var(--wine)}.sh.lost small{color:#8A5410}
  .pr-foot{flex:none}.pr-foot .btn{width:100%;box-shadow:0 5px 14px rgba(20,50,60,.28)}
  .pr-foot .btn[aria-disabled=true]{background:#F3D3CF;color:var(--deep)}
  .pr.up .pr-list,.pr.up .pr-foot,.pr.up .pr-text,.pr.up .pr-tt{transform:translateY(60vh);opacity:0;transition:transform .9s cubic-bezier(.5,0,.9,.6),opacity .6s .15s}
  .pr.read .pr-ctl,.pr.read .pr-list{display:none}
  .pr.read .pr-text{flex:0 1 auto}
  .pr.low .pr-top{flex:none;flex-direction:row;align-items:stretch}
  .pr.low .pr-map{flex:0 0 112px;min-height:84px}.pr.low .pr-ctl{flex:1;min-width:0;justify-content:center}
  .pr.low.read .pr-top{flex:1 0 58px;min-height:58px}.pr.low.read .pr-map{flex:1;min-height:58px}
  .pr.shut .pr-text{display:none}.pr.low.shut .pr-list{margin-top:auto}
  .pr.open .pr-text{flex:1 1 52%}.pr.open .pr-list{flex:1 1 48%}
  .pr-fly{position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;z-index:9;pointer-events:none;background:radial-gradient(circle at 35% 32%,#fff 0 18%,#FFFDF8 30%,#F3DAD3 100%);box-shadow:0 0 12px rgba(255,255,255,.9)}
  @media(min-height:740px){.pr-tx{font-size:17px}.sh{font-size:16.500px}}
  @media(min-width:900px){
    .pr{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;gap:10px 30px;max-width:1200px;padding:6px 22px 22px}
    .pr-text{grid-area:1/1/4/2;align-self:center;max-height:100%;border-width:11px;border-radius:38px}
    .pr-text h3{font-size:25px;padding:18px 28px 4px}.pr-tx{font-size:18.500px;line-height:1.54;padding:4px 28px 22px}
    .pr-top{grid-area:1/2;min-height:110px}.pr-list{grid-area:2/2}.pr-foot{grid-area:3/2}
    .pr-tt{display:none}.pr-n{font-size:18px}.sh{font-size:17.500px;min-height:58px;padding-right:18px}.sh-t small{font-size:15px}
  }
  @media(min-width:900px) and (max-height:760px){.sh{font-size:17px;min-height:54px}.pr-list{gap:6px}.pr-tx{font-size:18px;line-height:1.5}}`,

  create(canvas, api) {
    const c = canvas.getContext('2d'), L = api.layer;
    const pic = n => { const i = new Image(); i.src = api.img(n); return i; };
    const P = { think: pic('think'), joy: pic('joy'), wave: pic('wave'), read: pic('read') };
    let W = 0, H = 0, raf = 0, prev = 0, time = 0, q = null, order = [], on = [], state = '', timers = [], deep = 0, want = 0, view = null, robot = null;
    let net = 0, bits = [], lean = 0, pose = 'read', nod = 0;
    const $ = s => L.querySelector(s), all = s => [...L.querySelectorAll(s)], later = (f, ms) => timers.push(setTimeout(f, ms)), wide = () => innerWidth >= 900;

    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); view = null;
      if ($('.pr') && q) { if (wide() && state === 'read') dive(); fit(); }
    }
    function clear() { timers.forEach(clearTimeout); timers = []; L.innerHTML = ''; q = null; state = ''; robot = null; document.querySelectorAll('.pr-fly').forEach(x => x.remove()); }
    function begin() { clear(); net = 0; bits = []; deep = want = 0; prev = 0; pose = 'read'; resize(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); clear(); }

    /* ---------- задание ---------- */
    const scroll = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h11a3 3 0 013 3v1h-4v9a3 3 0 01-3 3H5a3 3 0 01-3-3v-1h4z" fill="#F8E3BE" stroke="#A3203F" stroke-width="1.800" stroke-linejoin="round"/><path d="M9 9h4M9 13h4" stroke="#A3203F" stroke-width="1.800" stroke-linecap="round"/></svg>';
    function ask(n) {
      timers.forEach(clearTimeout); timers = []; q = n; robot = null; want = 0; pose = 'read';
      const d = n.data; order = shuffle(d.s.map((_, i) => i)); on = order.map(() => false);
      const tint = Math.random() * 5 | 0;
      L.innerHTML = `<div class="pr read"><div class="pr-top"><div class="pr-map"></div><div class="pr-ctl"><button type="button" class="pr-tt" aria-expanded="false">${scroll}<span></span></button><p class="pr-n" aria-live="polite"></p></div></div>
        <div class="pr-text"><h3>${esc(d.n)}</h3><div class="pr-tx" tabindex="0"></div></div>
        <div class="pr-list">${order.map((k, i) => `<button type="button" class="sh" aria-pressed="false" style="animation-delay:${.12 + i * .07}s">${shell(PAINT[(i + tint) % 5])}<span class="sh-t">${esc(d.s[k].s)}</span></button>`).join('')}</div>
        <div class="pr-foot"><button type="button" class="btn">Текст прочитан, погружаемся</button></div></div>`;
      L.scrollTop = 0; paint([]); state = 'read';
      all('.sh').forEach((b, i) => { b.onclick = () => toggle(i); });
      $('.pr-tt').onclick = flap; $('.btn').onclick = press;
      if (wide()) dive(); else fit();
    }
    const press = () => state === 'read' ? dive() : check();
    /* подсветить в тексте нужные места */
    function paint(list) {
      const t = q.data.t, cuts = list.map(e => [t.indexOf(e), t.indexOf(e) + e.length]).sort((a, b) => a[0] - b[0]); let s = '', p = 0;
      for (const [a, b] of cuts) { if (b <= p) continue; const z = Math.max(a, p); s += esc(t.slice(p, z)) + '<mark>' + esc(t.slice(z, b)) + '</mark>'; p = b; }
      $('.pr-tx').innerHTML = s + esc(t.slice(p));
    }
    function dive() {
      if (state !== 'read') return; state = 'play'; want = 1; pose = 'think';
      const p = $('.pr'); p.classList.remove('read'); if (!wide()) p.classList.add('shut');
      all('.sh').forEach(b => { b.style.animationName = 'none'; void b.offsetWidth; b.style.animationName = ''; });
      $('.btn').textContent = 'Всплываем'; label(); tell(); fit(); spray(14);
      if (robot !== null) later(play, 260);
    }
    function tell() {
      const n = q.data.s.filter(x => x.ok).length, p = $('.pr-n'); p.className = 'pr-n';
      p.textContent = q.level ? 'Открой раковины, где сказано то же, что в тексте' : `Жемчуг в ${n === 2 ? 'двух' : 'трёх'} раковинах: там, где сказано то же, что в тексте`;
    }
    function label() { const b = $('.btn'); if (state === 'play') b.setAttribute('aria-disabled', !on.some(Boolean)); else b.removeAttribute('aria-disabled'); }
    /* текст сворачивается и разворачивается одним нажатием */
    function flap() {
      if (state === 'read' || wide()) return; const p = $('.pr'), open = p.classList.contains('shut');
      p.classList.toggle('shut', !open); p.classList.toggle('open', open); fit();
    }
    /* мало места: лодка встаёт сбоку от кнопки, чтобы высказывания поместились */
    function fit() {
      const p = $('.pr'); if (!p) return; p.classList.remove('low');
      if (wide()) { p.classList.remove('shut', 'open', 'read'); return; }
      if (!p.matches('.read,.shut,.open')) p.classList.add('shut');                // окно стало узким посреди задания
      const list = $('.pr-list'), whole = all('.sh').reduce((n, b) => n + b.offsetHeight + 7, 0), read = p.classList.contains('read'), tall = read ? $('.pr-map').offsetHeight >= 96 : $('.pr-map').offsetHeight >= 104 && whole <= list.clientHeight + 4;
      p.classList.toggle('low', !tall || p.classList.contains('open'));
      const open = p.classList.contains('open'), b = $('.pr-tt'); b.querySelector('span').textContent = open ? 'Свернуть текст' : 'Показать текст'; b.setAttribute('aria-expanded', open);
    }
    function toggle(i) {
      if (state !== 'play' || api.isBusy()) return; on[i] = !on[i]; const b = all('.sh')[i]; b.setAttribute('aria-pressed', on[i]); label();
      if (on[i]) { const r = b.getBoundingClientRect(), z = canvas.getBoundingClientRect(); bubbles(r.left - z.left + 34, r.top - z.top, 5); }
      const p = $('.pr-n'); if (p.classList.contains('no')) tell();
    }

    /* ---------- проверка ---------- */
    function check() {
      if (state !== 'play' || api.isBusy()) return;
      const p = $('.pr-n');
      if (!on.some(Boolean)) { p.className = 'pr-n no'; p.textContent = 'Сначала открой хотя бы одну раковину'; return; }
      state = 'shown';
      const d = q.data, sh = all('.sh'), miss = order.filter((k, i) => on[i] !== d.s[k].ok), ok = !miss.length;
      api.mark(ok); $('.btn').setAttribute('aria-disabled', 'true');
      if ($('.pr').classList.contains('open')) { $('.pr').classList.replace('open', 'shut'); fit(); }
      order.forEach((k, i) => {
        const x = d.s[k], b = sh[i];
        if (on[i] && x.ok) b.classList.add('good'); else if (on[i]) { b.classList.add('empty'); b.lastChild.insertAdjacentHTML('beforeend', '<small>Пусто: это не соответствует тексту</small>'); }
        else if (x.ok) { b.classList.add('lost'); b.lastChild.insertAdjacentHTML('beforeend', '<small>Жемчуг остался здесь</small>'); } else b.classList.add('rest');
      });
      paint((ok ? d.s.filter(x => x.ok) : miss.map(k => d.s[k])).map(x => x.e));
      const mark = $('.pr-tx mark'); if (mark && wide()) $('.pr-tx').scrollTop = Math.max(0, mark.offsetTop - 120);
      if (ok) {
        const got = on.filter(Boolean).length; pose = 'joy'; p.className = 'pr-n ok'; p.textContent = `Точно! ${got} ${pearls(got)} твои`;
        sh.forEach((b, i) => { if (on[i]) later(() => fly(b), api.calm ? 100 : 620 + on.slice(0, i).filter(Boolean).length * 230); });
        const rise = api.calm ? 900 : wide() ? 2500 : 1750;                        // на компьютере успеваем увидеть места в тексте
        later(() => { want = 0; spray(18); if (!wide()) $('.pr').classList.add('up'); }, rise);
        api.done(rise + (api.calm ? 200 : 950));
      } else {
        d.f = miss.slice().sort((a, b) => a - b); pose = 'wave'; lean = 1; p.className = 'pr-n no';
        const lost = miss.filter(k => d.s[k].ok).length, bad = miss.length - lost; p.textContent = bad && lost ? 'Одна раковина пуста, а жемчуг остался в другой' : bad ? (bad > 1 ? 'Некоторые раковины пустые' : 'Одна раковина пустая') : 'Не весь жемчуг собран';
        if (bad > 1 && lost) p.textContent = 'Есть пустые раковины, а жемчуг остался в других';
        const first = sh[order.findIndex(k => miss.includes(k))]; if (first) first.scrollIntoView({ block: 'nearest' });
        later(() => api.done(), 1900);
      }
    }
    /* жемчужина плывёт из раковины в сетку под лодкой */
    function fly(b) {
      const r = b.querySelector('.pl').getBoundingClientRect(), z = canvas.getBoundingClientRect(), t = netAt(), x = r.left + r.width / 2, y = r.top + r.height / 2, X = t[0] + z.left, Y = t[1] + z.top;
      b.classList.add('taken'); if (api.calm) { net++; return; }
      const f = document.createElement('div'); f.className = 'pr-fly'; document.body.append(f);
      f.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${(x + X) / 2 - 46}px,${(y + Y) / 2}px) scale(1.15)`, offset: .5 }, { transform: `translate(${X}px,${Y}px) scale(.6)` }], { duration: 620, easing: 'ease-in-out' }).onfinish = () => { f.remove(); net++; nod = 1; };
    }

    function key(k) {
      if (state === 'read') { if (k === 'enter' || k === ' ') { dive(); return true; } return false; }
      if (state !== 'play') return false;
      if (k === 'enter' && !(document.activeElement && document.activeElement.classList.contains('sh'))) { check(); return true; }
      const i = k ? '12345'.indexOf(k) : -1; if (i < 0 || i >= on.length) return false; toggle(i); return true;
    }
    function auto(ok) { robot = ok; if (state === 'read') dive(); else play(); return true; }
    function play() {
      const right = order.map(k => q.data.s[k].ok); if (!robot) { right[right.indexOf(true)] = false; right[order.findIndex(k => !q.data.s[k].ok)] = true; }
      robot = null; all('.sh').forEach((b, i) => { if (right[i] !== on[i]) b.click(); }); later(() => $('.btn').click(), 220);
    }

    /* ---------- море ---------- */
    function bubbles(x, y, n) { if (api.calm) return; for (let i = 0; i < n; i++) bits.push({ x: x + Math.random() * 20 - 10, y: y + Math.random() * 10, r: 2 + Math.random() * 4, v: 40 + Math.random() * 60, t: 0, p: Math.random() * 6 }); }
    function spray(n) { if (view) bubbles(view.x, view.y, n); }
    function look(k) {
      const m = $('.pr-map'), o = canvas.getBoundingClientRect(), r = m ? m.getBoundingClientRect() : { left: 0, top: 60, width: W, height: 150 };
      const h = Math.max(50, r.height), s = Math.min(1.5, h / 132, r.width / 168), n = { x: r.left - o.left + r.width / 2, y: r.top - o.top + h * .45, s };
      if (!view) view = n; else for (const i in n) view[i] += (n[i] - view[i]) * k;
    }
    const bob = () => api.calm ? 0 : Math.sin(time * 1.5) * 4;
    const netAt = () => [view.x - 8 * view.s, view.y + bob() + 56 * view.s];
    function tick(now) {
      const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; time += dt;
      deep += (want - deep) * Math.min(1, dt * (api.calm ? 9 : 2.4)); lean = Math.max(0, lean - dt * .8); nod = Math.max(0, nod - dt * 4);
      look(Math.min(1, dt * 7)); if (!api.calm && Math.random() < dt * 1.6 && view) bits.push({ x: view.x - 80 * view.s, y: view.y, r: 2 + Math.random() * 3, v: 50, t: 0, p: Math.random() * 6 });
      bits.forEach(b => { b.t += dt; b.y -= b.v * dt; b.x += Math.sin(b.t * 4 + b.p) * 14 * dt; }); bits = bits.filter(b => b.y > -10 && b.t < 5);
      draw(); raf = requestAnimationFrame(tick);
    }
    const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => v + (y[i] - v) * k | 0)})`; };
    function draw() {
      const lv = q ? q.level : 0, low = ['#5C9197', '#4B7F89', '#3C6877'][lv], g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, mix('#E3F0E8', '#8FBDB9', deep)); g.addColorStop(1, mix('#8FBDB9', low, deep)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      rays(); surface(); weeds(lv); fishes(lv); if (lv > 1) jelly();
      if (view) sub();
      bits.forEach(b => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); });
    }
    function rays() { for (let i = 0; i < 5; i++) { const x = W * (.1 + i * .22) + Math.sin(time * .3 + i) * 22; c.fillStyle = `rgba(255,255,255,${.1 - deep * .045})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 34, 0); c.lineTo(x - 60 - i * 12, H); c.lineTo(x - 150 - i * 12, H); c.fill(); } }
    /* поверхность воды видна, пока лодка не погрузилась */
    function surface() {
      const y = 62 - deep * 190; if (y < -30) return;
      c.fillStyle = '#FDF3DF'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, y); for (let x = W; x >= 0; x -= 12) c.lineTo(x, y + Math.sin(x * .035 + time * 1.6) * 5); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 12) c[x ? 'lineTo' : 'moveTo'](x, y + 3 + Math.sin(x * .035 + time * 1.6) * 5); c.stroke();
    }
    function weeds(lv) {
      const y = H + 130 - deep * 130;                                          // дно поднимается навстречу лодке
      for (const [k, col, dy] of [[.021, '#D9BF93', 92], [.013, '#EBD6AE', 56]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y - dy + Math.sin(x * k + dy) * 13); c.lineTo(W, H); c.fill(); }
      const n = Math.ceil(W / 58);
      for (let i = 0; i < n; i++) {
        const x = i * 58 + rnd(i) * 34, h = 60 + rnd(i + 5) * (wide() ? 150 : 90), b = y - 52 + rnd(i + 2) * 30, kind = rnd(i + 8);
        if (kind < .62) { c.strokeStyle = ['#5F7F4C', '#86A570', '#6E8F66'][i % 3]; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, b); for (let j = 1; j <= 8; j++) c.lineTo(x + Math.sin(time * 1.2 + i + j * .6) * j * (1.4 + lv * .7), b - h * j / 8); c.stroke(); }
        else if (kind < .8) { c.fillStyle = i % 2 ? '#E39A9A' : '#F0A070'; for (const [dx, hh] of [[-14, 30], [0, 46], [13, 26]]) { box(x + dx - 5, b - hh, 10, hh + 8, 5); c.fill(); } }
        else { c.fillStyle = '#E9A23B'; c.save(); c.translate(x, b + 14); c.rotate(rnd(i) * 6); c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 6 : 14, a = j * .628; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); }
      }
    }
    function fishes(lv) {
      for (let i = 0; i < 3 + lv * 2; i++) {
        const dir = i % 2 ? 1 : -1, sp = 16 + rnd(i) * 18 + lv * 5, span = W + 160, x = dir > 0 ? (time * sp + i * 210) % span - 80 : W + 80 - (time * sp + i * 170) % span, y = H * (.14 + rnd(i + 4) * .62) + Math.sin(time + i) * 8 + (1 - deep) * 60, s = .7 + rnd(i + 9) * .5, w = Math.sin(time * 7 + i) * 3;
        c.save(); c.translate(x, y); c.scale(dir * s, s); c.globalAlpha = .85; c.fillStyle = ['#F0A070', '#F3D79A', '#F3B7B4', '#FDF3DF'][i % 4]; c.beginPath(); c.moveTo(-15, 0); c.lineTo(-27, -8 + w); c.lineTo(-27, 8 + w); c.fill(); c.beginPath(); c.ellipse(0, 0, 18, 9.500, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-3, -8, 4, 16); c.fillStyle = '#431322'; c.beginPath(); c.arc(10, -2, 1.900, 0, 7); c.fill(); c.restore();
      }
    }
    function jelly() {
      for (let i = 0; i < 2; i++) {
        const x = W * (i ? .88 : .1) + Math.sin(time * .4 + i) * 16, y = H * (i ? .3 : .5) + Math.sin(time * .7 + i * 2) * 26 + (1 - deep) * 90, k = 1 + Math.sin(time * 2 + i) * .08;
        c.globalAlpha = .55 * deep; c.fillStyle = '#E3C3D3'; c.beginPath(); c.ellipse(x, y, 22 * k, 19 / k, 0, Math.PI, 0); c.fill(); c.strokeStyle = '#E3C3D3'; c.lineWidth = 3; c.lineCap = 'round';
        for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(x + j * 8, y); c.quadraticCurveTo(x + j * 8 + Math.sin(time * 2 + j) * 6, y + 18, x + j * 7, y + 34); c.stroke(); } c.globalAlpha = 1;
      }
    }
    const box = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    function sub() {
      const k = api.calm ? 1 : 0, tilt = Math.max(-.12, Math.min(.12, (want - deep) * .22)) + Math.sin(lean * 16) * lean * .1 + (k ? 0 : Math.sin(time * 1.1) * .018);
      c.save(); c.translate(view.x, view.y + bob()); c.scale(view.s, view.s); c.rotate(tilt);
      /* фонарь освещает дно */
      if (deep > .15) { const g = c.createLinearGradient(60, 10, 150, 90); g.addColorStop(0, `rgba(255,240,200,${.5 * deep})`); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(66, 10); c.lineTo(190, 60); c.lineTo(112, 130); c.fill(); }
      /* сетка с жемчугом */
      const sw = k ? 0 : Math.sin(time * 1.7) * 3 + nod * 3; c.strokeStyle = '#8A5B3F'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, 30); c.lineTo(-24 + sw, 46); c.moveTo(6, 30); c.lineTo(8 + sw, 46); c.stroke();
      c.save(); c.translate(-8 + sw, 46); c.fillStyle = 'rgba(255,251,242,.35)'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-17, 23, 0, 24); c.quadraticCurveTo(17, 23, 17, 0); c.fill();
      const rows = [[0, 18], [-7, 14.500], [7, 14.500], [-11, 8], [-3.500, 9], [4, 9], [11, 8], [-9, 2], [-2, 2.500], [5, 2.500], [12, 2], [-6, -4], [1, -4.500], [8, -4], [-2, -10], [5, -10]];
      rows.slice(0, net).forEach(([x, y]) => { c.fillStyle = '#FFFDF8'; c.beginPath(); c.arc(x, y, 4.200, 0, 7); c.fill(); c.strokeStyle = '#E5C9B8'; c.lineWidth = .8; c.stroke(); });
      c.strokeStyle = 'rgba(138,91,63,.8)'; c.lineWidth = 1.300; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 8, 0); c.quadraticCurveTo(i * 8, 15, i * 2, 23.500); } c.moveTo(-16, 8); c.quadraticCurveTo(0, 14, 16, 8); c.moveTo(-12, 16); c.quadraticCurveTo(0, 21, 12, 16); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke(); c.restore();
      /* винт и рули */
      c.fillStyle = '#7C1631'; c.beginPath(); c.moveTo(-60, -8); c.lineTo(-84, -26); c.lineTo(-78, 2); c.lineTo(-84, 26); c.lineTo(-60, 12); c.fill();
      c.fillStyle = '#E9A23B'; const f = k ? 1 : Math.cos(time * 12); c.beginPath(); c.ellipse(-88, -11 * 1, 4.500, 11 * Math.abs(f) + 1, 0, 0, 7); c.ellipse(-88, 11, 4.500, 11 * Math.abs(f) + 1, 0, 0, 7); c.fill(); c.fillRect(-90, -3, 10, 6);
      /* рубка и перископ */
      c.strokeStyle = '#7C1631'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-18, -40); c.lineTo(-18, -62); c.lineTo(-6, -62); c.stroke(); c.fillStyle = '#FDF3DF'; c.beginPath(); c.arc(-4, -62, 4.500, 0, 7); c.fill();
      c.fillStyle = '#7C1631'; box(-34, -48, 50, 24, 9); c.fill(); c.fillStyle = '#BE3D58'; box(-34, -48, 50, 8, 4); c.fill();
      /* корпус */
      c.fillStyle = '#A3203F'; c.beginPath(); c.ellipse(0, 0, 76, 35, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#BE3D58'; c.beginPath(); c.ellipse(-4, -16, 70, 22, 0, 0, 7); c.fill(); c.fillStyle = '#F8D9D2'; c.fillRect(-80, 9, 160, 7); c.fillStyle = '#7C1631'; c.fillRect(-80, 22, 160, 20); c.restore();
      c.fillStyle = '#E9A23B'; for (const x of [-58, -46, 54]) { c.beginPath(); c.arc(x, -2, 3, 0, 7); c.fill(); }
      c.fillStyle = '#FDF3DF'; c.beginPath(); c.ellipse(68, 10, 7, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#E9A23B'; c.lineWidth = 3; c.stroke();
      /* иллюминатор с совёнком */
      c.fillStyle = '#E9A23B'; c.beginPath(); c.arc(8, -5, 30, 0, 7); c.fill(); c.fillStyle = '#FFF6E4'; c.beginPath(); c.arc(8, -5, 25, 0, 7); c.fill();
      const p = P[pose]; c.save(); c.clip(); if (p.width) { const w = { think: 52, joy: 66, wave: 56, read: 58 }[pose], h = w * p.height / p.width, dy = { think: -29, joy: -28, wave: -29, read: -28 }[pose]; c.drawImage(p, 8 - w / 2 + ({ think: 3, wave: -4 }[pose] || 0), -5 + dy + (pose === 'joy' && !k ? Math.abs(Math.sin(time * 7)) * -3 : 0), w, h); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-4, -18, 13, 5, -.7, 0, 7); c.fill(); c.restore();
      c.strokeStyle = '#B9761B'; c.lineWidth = 1.500; c.beginPath(); c.arc(8, -5, 25, 0, 7); c.stroke(); c.fillStyle = '#B9761B'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(8 + Math.cos(i * .785) * 27.500, -5 + Math.sin(i * .785) * 27.500, 1.500, 0, 7); c.fill(); }
      c.restore();
    }
    return { begin, ask, stop, key, resize, auto };
  }
};
})();
