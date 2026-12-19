/* Общая страница: два экзамена, уроки по порядку, прогресс берём из сохранений каждой игры */
(() => {
const $ = id => document.getElementById(id), { items, exams } = LESSONS;
const read = id => { try { return JSON.parse(localStorage.getItem('sova-' + id) || '{}').stars || {}; } catch (e) { return {}; } };
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c;
const NAMES = { ege: 'ЕГЭ', oge: 'ОГЭ' };
for (const k in items) { const s = read(items[k].id); items[k].got = Object.values(s).reduce((a, b) => a + b, 0); items[k].done = !!s['final-0']; }
const saved = () => { try { return localStorage.getItem('sova-exam'); } catch (e) { return null; } };
let exam = exams[location.hash.slice(1)] ? location.hash.slice(1) : exams[saved()] ? saved() : 'ege';

function draw() {
  const list = exams[exam].flatMap(([, l]) => l.map(([, d]) => ({ d, ...items[d] })));
  const total = list.reduce((a, l) => a + l.got, 0), passed = list.filter(l => l.done).length;
  // продолжаем начатый урок, иначе предлагаем первый непройденный
  const next = list.find(l => l.got && !l.done) || list.find(l => !l.done) || list[0];
  $('hubSub').textContent = total ? `Пройдено уроков: ${passed} из ${list.length}, собрано ${total} ${plural(total, 'звезда', 'звезды', 'звёзд')}` : `${list.length} ${plural(list.length, 'урок', 'урока', 'уроков')} к ${NAMES[exam]}, и в каждом своя игра`;
  $('hubGo').textContent = total ? `Продолжить: ${next.title}` : 'Начать с первого урока';
  $('hubGo').href = next.d + '/';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.exam === exam));
  $('hubList').innerHTML = exams[exam].map(([name, l]) => `<h2>${name}</h2><div class="grid">${l.map(([n, d]) => { const x = items[d];
    return `<a class="les${d === next.d && total ? ' next' : ''}" href="${d}/">${x.icon}<span><b>${n ? n + '. ' : ''}${x.title}</b><small>${x.game}</small>${x.got ? `<span class="line" style="display:block" role="img" aria-label="Звёзд: ${x.got} из ${x.max}"><i style="width:${Math.max(4, x.got / x.max * 100)}%"></i></span>` : ''}</span></a>`; }).join('')}</div>`).join('');
}
function choose(k) {
  exam = k; draw();
  try { localStorage.setItem('sova-exam', k); } catch (e) {}
  history.replaceState(null, '', '#' + k);          // ссылкой #oge можно поделиться
}
document.querySelectorAll('.tabs button').forEach(b => { b.onclick = () => choose(b.dataset.exam); });
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (exams[k] && k !== exam) choose(k); });
draw();
try { if (location.hash) localStorage.setItem('sova-exam', exam); } catch (e) {}
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // вернулись кнопкой «назад»: обновить звёзды
})();
