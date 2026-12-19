/* Общая страница: уроки по порядку, прогресс берём из сохранений каждой игры */
(() => {
const $ = id => document.getElementById(id);
const read = id => { try { return JSON.parse(localStorage.getItem('sova-' + id) || '{}').stars || {}; } catch (e) { return {}; } };
const list = LESSONS.map(l => { const s = read(l.id), got = Object.values(s).reduce((a, b) => a + b, 0); return { ...l, got, done: !!s['final-0'] }; });
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c;
function draw() {
  const total = list.reduce((a, l) => a + l.got, 0), passed = list.filter(l => l.done).length;
  // продолжаем начатый урок, иначе предлагаем первый непройденный
  const next = list.find(l => l.got && !l.done) || list.find(l => !l.done) || list[0];
  $('hubSub').textContent = total ? `Пройдено уроков: ${passed} из ${list.length}, собрано ${total} ${plural(total, 'звезда', 'звезды', 'звёзд')}` : `${list.length} ${plural(list.length, 'урок', 'урока', 'уроков')} к ЕГЭ, и в каждом своя игра`;
  $('hubGo').textContent = total ? `Продолжить: ${next.title}` : 'Начать с первого урока';
  $('hubGo').href = next.dir + '/';
  $('hubList').innerHTML = [...new Set(list.map(l => l.group))].map(g => `<h2>${g}</h2><div class="grid">${list.filter(l => l.group === g).map(l =>
    `<a class="les${l === next && total ? ' next' : ''}" href="${l.dir}/">${l.icon}<span><b>${l.n}. ${l.title}</b><small>${l.game}</small>${l.got ? `<span class="line" style="display:block" role="img" aria-label="Звёзд: ${l.got} из ${l.max}"><i style="width:${Math.max(4, l.got / l.max * 100)}%"></i></span>` : ''}</span></a>`).join('')}</div>`).join('');
}
draw();
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // вернулись кнопкой «назад»: обновить звёзды
})();
