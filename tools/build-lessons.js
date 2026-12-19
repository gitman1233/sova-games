// Собирает assets/lessons.js из готовых папок: node tools/build-lessons.js
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
// папка: [название, игра]
const L = {
  'z01-svyaz': ['Средства связи', 'Мост'], 'z02-znachenie': ['Значение слова', 'Лабиринт'], 'z03-stil': ['Стили речи', 'Побег из библиотеки'],
  'z04-udareniya': ['Ударения', 'Воздушные шары'], 'z05-paronimy': ['Паронимы', 'Пары'], 'z06-leksnormy': ['Лексические нормы', 'Ремонт'], 'z07-formy': ['Формы слов', 'Совы в дуплах'], 'z08-grammatika': ['Грамматические ошибки', 'Детектив'],
  'korni': ['Корни', 'Вверх по дереву'], 'pristavki': ['Приставки', 'Полёт через кольца'], 'z11-suffiksy': ['Суффиксы', 'Зелье'], 'z12-okonchaniya': ['Окончания глаголов', 'Конвейер'], 'z13-ne': ['НЕ и НИ', 'Карточки'], 'z14-slitno': ['Слитно, раздельно, через дефис', 'Почта'], 'z15-n-nn': ['Н и НН', 'Бегун'],
  'z16-odnorodnye': ['Однородные члены', 'Запятые-зёрнышки'], 'z17-obosobleniya': ['Обособления', 'Забор'], 'z18-vvodnye': ['Вводные слова и обращения', 'Рыбалка'], 'z19-spp': ['Придаточные части', 'Поезд'], 'z20-raznye-svyazi': ['Разные виды связи', 'Светофор'], 'z21-punkt-analiz': ['Почему стоит знак', 'Канатоходец'],
  'z22-sredstva': ['Средства выразительности', 'Нити'], 'z23-soderzhanie': ['Содержание текста', 'Ходилка с кубиком'], 'z24-tipy-rechi': ['Типы речи', 'Битва с Кляксой'], 'z25-leksika': ['Лексика', 'Домино'], 'z26-svyaz-predlozhenij': ['Связь предложений', 'Звездопад'],
  'e27-sochinenie': ['Сочинение', 'Стройка'],
  'o01-izlozhenie': ['Сжатое изложение', 'Чемодан'], 'o02-osnova': ['Грамматическая основа', 'Раскопки'], 'o03-sintaksis': ['Синтаксический анализ', 'Паспортный контроль'], 'o04-znaki': ['Тире, двоеточие, кавычки', 'Кондитерская'],
  'o09-slovosochetaniya': ['Словосочетания', 'Фокусник'], 'o10-soderzhanie': ['Содержание текста', 'Жемчужины'], 'o11-sredstva': ['Средства выразительности', 'Фотоохота'], 'o12-leksika': ['Лексический анализ', 'Филворд'], 'o13-sochinenie': ['Сочинение', 'Театр']
};
// экзамены: раздел и [номер задания, папка]
const EXAMS = {
  ege: [
    ['Текст и стиль', [[1, 'z01-svyaz'], [2, 'z02-znachenie'], [3, 'z03-stil']]],
    ['Нормы языка', [[4, 'z04-udareniya'], [5, 'z05-paronimy'], [6, 'z06-leksnormy'], [7, 'z07-formy'], [8, 'z08-grammatika']]],
    ['Орфография', [[9, 'korni'], [10, 'pristavki'], [11, 'z11-suffiksy'], [12, 'z12-okonchaniya'], [13, 'z13-ne'], [14, 'z14-slitno'], [15, 'z15-n-nn']]],
    ['Пунктуация', [[16, 'z16-odnorodnye'], [17, 'z17-obosobleniya'], [18, 'z18-vvodnye'], [19, 'z19-spp'], [20, 'z20-raznye-svyazi'], [21, 'z21-punkt-analiz']]],
    ['Выразительность и смысл', [[22, 'z22-sredstva'], [23, 'z23-soderzhanie'], [24, 'z24-tipy-rechi'], [25, 'z25-leksika'], [26, 'z26-svyaz-predlozhenij']]],
    ['Сочинение', [[27, 'e27-sochinenie']]]
  ],
  oge: [
    ['Изложение', [[1, 'o01-izlozhenie']]],
    ['Синтаксис', [[2, 'o02-osnova'], [3, 'o03-sintaksis']]],
    ['Пунктуация, задания 4 и 5', [['', 'o04-znaki'], ['', 'z16-odnorodnye'], ['', 'z17-obosobleniya'], ['', 'z18-vvodnye'], ['', 'z19-spp'], ['', 'z20-raznye-svyazi'], ['', 'z21-punkt-analiz']]],
    ['Орфография, задания 6 и 7', [['', 'korni'], ['', 'pristavki'], ['', 'z11-suffiksy'], ['', 'z12-okonchaniya'], ['', 'z13-ne'], ['', 'z14-slitno'], ['', 'z15-n-nn']]],
    ['Нормы языка', [[8, 'z07-formy'], [9, 'o09-slovosochetaniya']]],
    ['Работа с текстом', [[10, 'o10-soderzhanie'], [11, 'o11-sredstva'], [12, 'o12-leksika']]],
    ['Сочинение', [[13, 'o13-sochinenie']]]
  ]
};
const only = process.argv.slice(2);   // можно перечислить новые папки, которые уже проверены; без них берём всё
const published = fs.existsSync(path.join(root, 'assets/lessons.js')) ? fs.readFileSync(path.join(root, 'assets/lessons.js'), 'utf8') : '';
globalThis.window = globalThis; globalThis.matchMedia = () => ({ matches: false });
const load = f => { vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8')); return globalThis; };
const items = {};
let tasks = 0;
for (const [dir, [title, game]] of Object.entries(L)) {
  const page = path.join(root, dir, 'index.html');
  if (!fs.existsSync(page) || (only.length && !only.includes(dir) && !published.includes(`"${dir}"`))) continue;
  const mode = fs.readFileSync(page, 'utf8').match(/assets\/(mode-[\w-]+)\.js/)[1];
  const T = load(`${dir}/words.js`).TOPIC, M = load(`assets/${mode}.js`).MODE, n = T.stops.flatMap(s => s.levels).flat().length;
  items[dir] = { id: T.id, title, game, max: T.stops.length * 9 + 3, tasks: n, icon: M.icon([1, 1, 1]) }; tasks += n;
}
const exams = {};
for (const [k, groups] of Object.entries(EXAMS)) exams[k] = groups.map(([name, list]) => [name, list.filter(([, d]) => items[d])]).filter(([, l]) => l.length);
fs.writeFileSync(path.join(root, 'assets/lessons.js'), '/* собрано tools/build-lessons.js */\nwindow.LESSONS = ' + JSON.stringify({ items, exams }, null, 1) + ';\n');
console.log('игр', Object.keys(items).length, 'заданий', tasks, '| ЕГЭ', exams.ege.flatMap(g => g[1]).length, '| ОГЭ', exams.oge.flatMap(g => g[1]).length);
