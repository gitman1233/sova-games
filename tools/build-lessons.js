// Собирает assets/lessons.js из готовых папок: node tools/build-lessons.js
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
const G = ['Текст и стиль', 'Нормы языка', 'Орфография', 'Пунктуация', 'Выразительность и смысл'];
const list = [
  [1, 'z01-svyaz', 'Средства связи', 'Мост', 0], [2, 'z02-znachenie', 'Значение слова', 'Лабиринт', 0], [3, 'z03-stil', 'Стили речи', 'Побег из библиотеки', 0],
  [4, 'z04-udareniya', 'Ударения', 'Воздушные шары', 1], [5, 'z05-paronimy', 'Паронимы', 'Пары', 1], [6, 'z06-leksnormy', 'Лексические нормы', 'Ремонт', 1], [7, 'z07-formy', 'Формы слов', 'Совы в дуплах', 1], [8, 'z08-grammatika', 'Грамматические ошибки', 'Детектив', 1],
  [9, 'korni', 'Корни', 'Вверх по дереву', 2], [10, 'pristavki', 'Приставки', 'Полёт через кольца', 2], [11, 'z11-suffiksy', 'Суффиксы', 'Зелье', 2], [12, 'z12-okonchaniya', 'Окончания глаголов', 'Конвейер', 2], [13, 'z13-ne', 'НЕ и НИ', 'Карточки', 2], [14, 'z14-slitno', 'Слитно, раздельно, через дефис', 'Почта', 2], [15, 'z15-n-nn', 'Н и НН', 'Бегун', 2],
  [16, 'z16-odnorodnye', 'Однородные члены', 'Запятые-зёрнышки', 3], [17, 'z17-obosobleniya', 'Обособления', 'Забор', 3], [18, 'z18-vvodnye', 'Вводные слова и обращения', 'Рыбалка', 3], [19, 'z19-spp', 'Сложноподчинённое предложение', 'Поезд', 3], [20, 'z20-raznye-svyazi', 'Разные виды связи', 'Светофор', 3], [21, 'z21-punkt-analiz', 'Почему стоит знак', 'Канатоходец', 3],
  [22, 'z22-sredstva', 'Средства выразительности', 'Нити', 4], [23, 'z23-soderzhanie', 'Содержание текста', 'Ходилка с кубиком', 4], [24, 'z24-tipy-rechi', 'Типы речи', 'Битва с Кляксой', 4], [25, 'z25-leksika', 'Лексика', 'Домино', 4], [26, 'z26-svyaz-predlozhenij', 'Связь предложений', 'Звездопад', 4]
];
const only = process.argv.slice(2);   // можно перечислить папки, которые уже проверены
const out = [];
for (const [n, dir, title, game, g] of list) {
  const page = path.join(root, dir, 'index.html');
  if (!fs.existsSync(page) || (only.length && !only.includes(dir))) continue;
  const mode = fs.readFileSync(page, 'utf8').match(/assets\/(mode-[\w-]+)\.js/)[1];
  const load = f => { const c = { matchMedia: () => ({ matches: false }), document: {}, console }; c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c); return c; };
  const T = load(`${dir}/words.js`).TOPIC, M = load(`assets/${mode}.js`).MODE;
  out.push({ n, dir, id: T.id, title, game, group: G[g], max: T.stops.length * 9 + 3, tasks: T.stops.flatMap(s => s.levels).flat().length, icon: M.icon([1, 1, 1]) });
}
fs.writeFileSync(path.join(root, 'assets/lessons.js'), '/* собрано tools/build-lessons.js */\nwindow.LESSONS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(out.map(x => `${x.n} ${x.title}: ${x.tasks}`).join('\n'), '\nуроков', out.length, 'заданий', out.reduce((a, x) => a + x.tasks, 0));
