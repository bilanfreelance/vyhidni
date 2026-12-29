/* Помічник «Вихідних»: працює прямо в телефоні, без мовної моделі.
   Розуміє помилки, синоніми, скорочення й латиницю, тримає контекст розмови й відповідає картками. */
'use strict';
(function () {
if (!Array.isArray(S.chat)) S.chat = [];

/* ---------- нормалізація ---------- */
const LAT = [['shch', 'щ'], ['sch', 'щ'], ['zh', 'ж'], ['kh', 'х'], ['ch', 'ч'], ['sh', 'ш'], ['ts', 'ц'], ['ya', 'я'], ['yu', 'ю'], ['ye', 'є'], ['yi', 'ї'], ['ia', 'я'], ['iu', 'ю'], ['ie', 'є'],
  ['a', 'а'], ['b', 'б'], ['v', 'в'], ['h', 'г'], ['g', 'г'], ['d', 'д'], ['e', 'е'], ['z', 'з'], ['y', 'и'], ['i', 'і'], ['j', 'й'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'], ['o', 'о'], ['p', 'п'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'], ['c', 'к'], ['w', 'в'], ['x', 'кс'], ['q', 'к']];
const RU = [[/ы/g, 'и'], [/э/g, 'е'], [/ё/g, 'е'], [/ъ/g, "'"]];
const RUW = { 'сколько': 'скільки', 'что': 'що', 'чо': 'що', 'где': 'де', 'когда': 'коли', 'взять': 'взяти', 'брать': 'брати', 'поход': 'похід', 'походе': 'похід', 'ехать': 'їхати', 'как': 'як', 'куда': 'куди', 'можно': 'можна', 'сегодня': 'сьогодні', 'дождь': 'дощ', 'дождик': 'дощ', 'ночевка': 'ночівля', 'костер': 'вогнище', 'клещ': 'кліщ', 'змея': 'змія', 'заблудился': 'заблукав', 'солнце': 'сонце', 'закат': 'захід', 'рассвет': 'світанок', 'темнеет': 'темніє', 'спасибо': 'дякую', 'привет': 'привіт', 'пока': 'бувай', 'идти': 'йти', 'грибы': 'гриби', 'ягоды': 'ягоди', 'озеро': 'озеро', 'неделю': 'тиждень', 'суббота': 'субота', 'субботу': 'суботу', 'воскресенье': 'неділю', 'завтра': 'завтра', 'нужно': 'треба', 'покажи': 'покажи', 'замки': 'замки', 'рядом': 'поруч', 'близко': 'поруч', 'шо': 'що', 'шось': 'щось', 'куда': 'куди', 'поехать': 'поїхати', 'выходные': 'вихідні', 'погода': 'погода', 'маршрут': 'маршрут' };
function translit(w) { let out = '', i = 0; while (i < w.length) { const m = LAT.find(([l]) => w.startsWith(l, i)); if (m) { out += m[1]; i += m[0].length; } else { out += w[i]; i++; } } return out; }
const KEEP_LAT = /^(gpx|km|ok|okay|gps|osm|apk|wifi|ai|fuck|shit|wtf)$/;
function norm(t) {
  t = String(t || '').toLowerCase().replace(/[’'`ʼ‘]/g, "'").replace(/[«»"“”„]/g, ' ');
  RU.forEach(([a, b]) => t = t.replace(a, b));
  t = t.split(/(\s+)/).map(w => RUW[w.replace(/[?!.,]+$/, '')] ? RUW[w.replace(/[?!.,]+$/, '')] + w.slice(w.replace(/[?!.,]+$/, '').length) : w).join('');
  const cyr = (t.match(/[а-яіїєґ]/g) || []).length, lat = (t.match(/[a-z]/g) || []).length;
  if (lat > 2 && lat >= cyr) t = t.replace(/[a-z]+/g, w => KEEP_LAT.test(w) ? w : translit(w));
  return t.replace(/[^a-zа-яіїєґ0-9'.,+\-\s:]/g, ' ').replace(/\s+/g, ' ').trim();
}
const toks = t => t.split(/[\s.,:+]+/).map(x => x.replace(/^['-]+|['-]+$/g, '')).filter(Boolean);
function dl(a, b) {
  const n = a.length, m = b.length; if (!n) return m; if (!m) return n;
  const d = Array.from({ length: n + 1 }, (_, i) => [i, ...Array(m).fill(0)]); for (let j = 1; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[n][m];
}
/* стем збігається з початком слова; довгі стеми прощають 1–2 помилки */
function hit(tok, stem) {
  if (stem[0] === '=') return tok === stem.slice(1) ? 1 : 0;
  if (tok.startsWith(stem)) return 1;
  if (stem.length < 5 || tok.length < stem.length - 1 || tok[0] !== stem[0]) return 0;
  const tol = stem.length >= 8 ? 2 : 1;
  for (const L of [stem.length, stem.length + 1, stem.length - 1]) { if (L > tok.length || L < 4) continue; if (dl(tok.slice(0, L), stem) <= tol) return 0.7; }
  return 0;
}
const anyHit = (T, stems) => { let b = 0; for (const s of stems) for (const t of T) { const h = hit(t, s); if (h > b) b = h; if (b === 1) return 1; } return b; };

/* ---------- наміри ---------- */
const INT = [
  { id: 'greet', k: { 'привіт': 2, '=прив': 2, 'прівет': 2, 'привет': 2, 'превед': 2, '=хелло': 2, 'вітаю': 2, '=хай': 2, 'салют': 2, '=хеллоу': 2, '=здоров': 2, 'здрастуй': 2, 'добрий': 1, 'доброго': 1, 'доброї': 1, '=йо': 1.5 } },
  { id: 'thanks', k: { 'дяку': 2.5, 'спасиб': 2.5, 'дякс': 2.5, '=сенкс': 2.5, 'вдячн': 2, 'супер': 1, 'круто': 1, 'клас': 1, '=ок': 1.2, 'окей': 1.2, '=ok': 1.2, 'чудово': 1, '=добре': 1.2, '=зрозумів': 1.2, '=ясно': 1.2 } },
  { id: 'bye', k: { 'бувай': 2.5, 'допобач': 2.5, 'побачення': 2, 'надобраніч': 2.5, 'добраніч': 2.5 } },
  { id: 'how', ph: ['як справи', 'як ти', 'як життя', 'що нового'], k: {} },
  { id: 'who', ph: ['хто ти', 'що ти таке', 'ти бот', 'ти ші', 'ти штучний', 'ти людина', 'як тебе звати', 'хто тебе', 'що ти можеш', 'ти розумн', 'ти взагалі'], k: { 'розумн': 1.5, 'гпт': 2.5, 'чатгпт': 2.5, '=gpt': 2.5, 'нейромереж': 2.5, 'нейронк': 2.5, 'вмієш': 2, 'можеш': 0.8, 'допомог': 1.2, 'функці': 1.5, 'команд': 1.5, '=help': 2, 'інструкц': 1.5 } },
  { id: 'rude', k: { 'тупий': 2.5, 'тупа': 2.5, 'дурн': 2, 'ідіот': 2.5, '=бля': 2, 'блять': 2, 'блін': 1, '=fuck': 2, '=shit': 2, '=wtf': 2, 'хрін': 1.2, 'відстій': 2.5, 'нікчем': 2.5, 'бісиш': 2.5, 'набрид': 2 }, ph: ['погано працюєш', 'нічого не розумієш', 'ти не розумієш'] },
  { id: 'love', ph: ['люблю тебе', 'тебе люблю', 'ти класний', 'ти крутий', 'ти молодець', 'ти найкращий', 'гарна робота'], k: { 'молодець': 2 } },
  { id: 'price', ph: ['скільки коштує', 'чи платн', 'це безкоштовно', 'ціна квитк', 'вартість вход', 'скільки за вхід'], k: { 'безкоштов': 2.5, 'платн': 2, 'ціна': 2, 'ціни': 2, 'вартіст': 2.5, 'квиток': 2, 'квитк': 2, 'гривен': 1.5, '=грн': 1.5, 'підписк': 2.5 } },
  { id: 'joke', k: { 'жарт': 2.5, 'анекдот': 2.5, 'посміш': 2, 'смішн': 1.5, 'розсміш': 2.5 } },
  { id: 'time', ph: ['котра година', 'скільки часу', 'яке сьогодні число', 'яке число', 'який сьогодні день', 'який день тижня', 'яка дата'], k: {} },
  { id: 'weather', k: { 'погод': 3, 'прогноз': 2.5, 'дощ': 2, 'опад': 2, 'температур': 2.5, 'градус': 2, 'вітер': 1.8, 'вітря': 1.8, 'парасол': 2, 'сонячн': 1.5, 'хмарн': 1.5, 'мороз': 1.5, 'холодн': 1, 'тепло': 1, 'спек': 1.5, 'сніг': 1.5, 'гроз': 1.5, 'мокро': 1, 'дощовик': 1.2, '=мете': 1 } },
  { id: 'sun', k: { 'захід': 2.5, 'схід': 2, 'світанок': 2.5, 'світанк': 2.5, 'стемні': 2.5, 'темніє': 2.5, 'темнієт': 2.5, 'смерка': 2.5, 'сутінк': 2.5, 'світловий': 2.5, 'світла': 1, 'сонце': 1.2, 'стемн': 2.5, 'світає': 2.5, 'засвітла': 2 } },
  { id: 'stars', k: { 'зорі': 2.2, 'зор': 1.6, 'зірк': 2.2, 'місяц': 1.6, 'метеор': 2.5, 'зорепад': 2.5, 'персеїд': 3, 'геміні': 3, 'квадрант': 3, 'лірид': 3, 'оріонід': 3, 'леонід': 3, 'галакт': 2.5, 'чумацьк': 2.5, 'небо': 1.2, 'телескоп': 2.5, 'астро': 2.5, 'повня': 2.5, 'молодик': 2.5 } },
  { id: 'plan', ph: ['куди поїхати', 'куди піти', 'куди з', 'куди б', 'куди можна', 'куди їхати', 'куди поїдемо', 'що подивитися'], k: { 'маршрут': 1.5, 'сплануй': 2.5, 'спланув': 2.5, 'склади': 2, 'склас': 2, 'придумай': 2, 'поїхат': 1.5, 'поїздк': 1.5, 'зїздит': 1.5, "з'їзд": 1.5, 'покатат': 1.6, 'прокатит': 1.6, 'відпочит': 1.4, 'вихідн': 1, 'куди': 1.6, 'порадь': 1, 'поїдем': 1.5 } },
  { id: 'ready', k: { 'готов': 2.5, 'колекці': 2.5, 'добірк': 1.6, 'веломаршрут': 2.5, 'маршрути': 1.4, 'каталог': 2.5, 'популярн': 1.5, 'топ': 1 } },
  { id: 'places', ph: ['що є поруч', 'що поруч', 'що цікавого'], k: { 'замок': 1.8, 'замки': 1.8, 'замк': 1.8, 'фортец': 1.8, 'озер': 1.6, 'водоспад': 1.8, 'музе': 1.8, 'монастир': 1.8, 'церкв': 1.6, 'собор': 1.6, 'храм': 1.6, 'річк': 1.4, 'пляж': 1.6, 'полонин': 1.6, 'вершин': 1.4, 'терми': 1.6, 'термал': 1.6, 'басейн': 1.4, 'кемпінг': 1.4, 'місця': 1.2, 'місце': 0.8, 'покажи': 0.8, 'знайди': 1, 'поруч': 0.8, 'біля': 0.4, 'де ': 0.3, 'цікав': 0.8, 'визначн': 1.8, 'пам\'ятк': 1.8 } },
  { id: 'distance', ph: ['скільки їхати', 'скільки км', 'скільки кілометрів', 'як далеко', 'як доїхати', 'як дістатися', 'скільки до'], k: { 'відстан': 2.5, 'далеко': 1.6, 'доїхат': 1.6, 'дістат': 1.4, 'кілометр': 1 } },
  { id: 'season', ph: ['що зараз', 'коли сезон', 'коли можна', 'коли їхати', 'коли краще'], k: { 'сезон': 2.5, 'коли': 0.9, 'пора': 1, 'зараз': 0.6, 'місяц': 0.4 } },
  { id: 'mushrooms', k: { 'гриб': 2.5, 'грибн': 2.5, 'боровик': 2.5, 'білі': 1.2, 'лисичк': 2.5, 'опеньк': 2.5, 'опенок': 2.5, 'маслюк': 2.5, 'підберез': 2.5, 'підосич': 2.5, 'рижик': 2.5, 'сироїж': 2.5, 'поганк': 2.5, 'мухомор': 2.5, 'кошик': 1.2, 'тихе полювання': 3 } },
  { id: 'fishing', k: { 'риб': 2.4, 'рибал': 2.5, 'порибал': 2.5, 'рибачит': 2.5, 'рибол': 2.5, 'клює': 2.5, 'клюв': 2.5, 'кльов': 2.5, 'нерест': 3, 'вудк': 2.5, 'спінінг': 2.5, 'щук': 2, 'окун': 2, 'карас': 2, 'короп': 2, 'лящ': 2, 'судак': 2, 'фідер': 2.5, 'наживк': 2, 'улов': 2 } },
  { id: 'berries', k: { 'ягід': 2.5, 'ягод': 2.5, 'чорниц': 2.5, 'брусниц': 2.5, 'журавлин': 2.5, 'суниц': 2.5, 'малин': 2.5, 'ожин': 2.5, 'лохин': 2.5 } },
  { id: 'swim', k: { 'купат': 2.5, 'купанн': 2.5, 'скупат': 2.5, 'поплават': 2.5, 'пляж': 1.4, 'вода тепл': 2, 'водичк': 1.5 } },
  { id: 'camp', k: { 'намет': 2.5, 'ночівл': 2.5, 'ночуват': 2.5, 'кемпінг': 2, 'стоянк': 1.5, 'вогнищ': 2.5, 'багатт': 2.5, 'палатк': 2.5, 'спальник': 2, 'переночуват': 2.5 } },
  { id: 'pack', ph: ['що взяти', 'що брати', 'що з собою', 'що спакувати', 'що зібрати', 'що вдягти', 'що одягти', 'як одягнутися', 'як вдягнутися', 'чек-лист', 'чек лист'], k: { 'чеклист': 2.5, 'чекліст': 2.5, 'вдягт': 2.5, 'одягт': 2.5, 'одягн': 2.5, 'вдягн': 2.5, 'одяг': 2, 'спакув': 2.5, 'рюкзак': 2, 'речі': 1.6, 'спорядж': 2.2, 'екіпір': 2.2, 'список': 1.2, 'зібрат': 1, 'взяти': 1.2, 'брати': 1.5, 'термос': 2, 'ліхтар': 1.5, 'дощовик': 1.2 } },
  { id: 'food', ph: ['скільки води', 'скільки їжі', 'що їсти', 'що поїсти', 'скільки пити', 'на скільки людей', 'скільки калор'], k: { 'калор': 2.5, 'ккал': 2.5, 'перекус': 2.5, 'їжа': 2, 'їжі': 2, 'харч': 2.5, 'бутерброд': 2, 'води': 1.2, 'вода': 1, 'пити': 1.2, 'воду': 1.2 } },
  { id: 'safety', ph: ['що робити якщо', 'як поводитися'], k: { 'кліщ': 3, 'змія': 3, 'змії': 3, 'гадюк': 3, 'вуж': 2, 'загубив': 3, 'заблук': 3, 'заблуд': 3, 'гроза': 1.5, 'блискав': 3, 'травм': 3, 'аптечк': 2.5, 'перша допомога': 3, 'небезпек': 2, 'безпек': 2, 'кабан': 3, 'вовк': 3, 'ведмід': 3, '=міни': 3, '=мін': 3, 'мінами': 3, 'замінов': 3, 'мінн': 2.5, 'розтяжк': 3, 'вибухо': 3, 'переохолод': 3, 'тепловий удар': 3, 'тонути': 3, 'тоне': 2.5, 'укус': 2.5, 'кровотеч': 3, '=112': 3, '=103': 3, 'отруєнн': 3, 'отруїв': 3, 'обмор': 3, 'замерз': 3, 'мерзну': 3, 'собак': 3, 'рятувальн': 3, 'екстрен': 3, '=номер': 1.5, 'дснс': 3, 'поліці': 2.5 } },
  { id: 'stats', ph: ['скільки я', 'моя статистика', 'мої кілометри', 'мій прогрес', 'скільки проїхав', 'скільки наїздив'], k: { 'статистик': 2.5, 'паспорт': 1.8, 'штамп': 2, 'нагород': 2.5, 'досягн': 2.5, 'виклик': 2.2, 'бейдж': 2.5, 'прогрес': 2, 'рекорд': 2 } },
  { id: 'saved', ph: ['мої маршрути', 'збережені маршрути', 'хочу туди', 'мої місця', 'збережені місця'], k: { 'збереж': 1.6, 'обран': 2, 'улюблен': 2 } },
  { id: 'help_track', ph: ['записати трек', 'запис треку', 'як записати', 'почни запис', 'запиши трек', 'увімкни запис', 'увімкни трекер'], k: { 'трек': 1.8, 'трекер': 2.2, 'gps': 1.5, 'жпс': 1.5, 'записат': 1.2 } },
  { id: 'help_offline', ph: ['без інтернету', 'немає інтернету', 'без мережі', 'нема зв', 'скільки мапи', 'мапа збережена'], k: { 'офлайн': 3, 'оффлайн': 3, 'інтернет': 1.5, 'кеш': 2, 'зв\'язк': 1 } },
  { id: 'help_voice', ph: ['голосові підказки', 'голосова навігація', 'веди мене', 'вести голосом', 'навігацію', 'включи голос', 'увімкни голос', 'вимкни голос', 'вимкнути голос', 'без голосу', 'замовкни'], k: { 'навігац': 2.5, 'голосов': 1.6, 'підказк': 1.2, 'озвуч': 2, '=голос': 1.6 } },
  { id: 'gohome', ph: ['дорога додому', 'як додому', 'повернутися додому', 'веди додому', 'хочу додому', 'їду додому', 'шлях додому'], k: { 'додому': 2.5 } },
  { id: 'theme', ph: ['темна тема', 'світла тема', 'нічна тема', 'темний режим', 'світлий режим', 'нічний режим'], k: { 'тема': 1, 'тему': 1, 'темн': 0.6 } },
  { id: 'open', ph: ['відкрий мапу', 'покажи мапу', 'відкрий карту', 'покажи карту', 'відкрий паспорт', 'відкрий профіль', 'відкрий налаштування', 'відкрий місця', 'відкрий ідеї', 'на головну'], k: { 'відкрий': 1.2, 'перейди': 1.2, 'налаштуван': 1.6, 'профіл': 1.6 } },
  { id: 'spot', ph: ['грибне місце', 'моє місце', 'мої грибні', 'додай місце', 'постав мітку', 'запам\'ятай місце', 'збережи місце'], k: { 'мітк': 1.6 } },
  { id: 'home_set', ph: ['мій дім', 'постав дім', 'де мій дім', 'змінити дім', 'змінити місто', 'встанови дім', 'поставити дім', 'встановити дім', 'зміни місто', 'зміни дім', 'мітку дому', 'мітка дому', 'моє місто', 'я живу'], k: { 'домашн': 2 } },
  { id: 'gpx', ph: [], k: { 'gpx': 3, 'гпх': 3, 'експорт': 2.5, 'osmand': 2.5, 'османд': 2.5, 'garmin': 2.5, 'гармін': 2.5, 'locus': 2.5 } },
  { id: 'privacy', ph: ['мої дані', 'хто бачить', 'де зберіга', 'видалити дані', 'стерти дані', 'видалити все', 'стерти все', 'очистити дані', 'скинути все'], k: { 'приватн': 2.5, 'конфіденц': 2.5, 'дані': 0.8 } },
  { id: 'photos', ph: ['звідки фото', 'чому немає фото', 'де фото'], k: { 'фото': 1.2, 'фотограф': 1 } },
  { id: 'bike', ph: ['тиск у шинах', 'ланцюг', 'підготувати велосипед', 'обслуговування велосипеда', 'зламався велосипед', 'зламався велик', 'спустило колесо'], k: { 'зламав': 1.5, 'поломк': 2.5, 'ремонт': 2, 'ланцюг': 2, 'спиц': 2, 'шин': 1.2, 'покришк': 2, 'камер': 1, 'гальм': 2, 'змащ': 2, 'проколо': 2.5, 'прокол': 2.5, 'спицi': 2 } },
  { id: 'region', k: { 'волин': 1.6, 'закарпат': 1.6, 'карпат': 1.6, 'рівненщин': 1.8, 'полісс': 1.6, 'шацьк': 1.2 } },
  { id: 'tip', ph: ['дай пораду', 'що порадиш', 'мені нудно', 'нема що робити', 'чим зайнятися', 'що робити на вихідних', 'ідея', 'хочу щось', 'щось цікаве'], k: { 'порад': 2, 'нудно': 2.5, 'ідеї': 2, 'ідею': 2, 'натхнен': 2 } },
  { id: 'yes', k: { '=так': 2, '=давай': 2, '=ага': 2, '=звісно': 2, '=авжеж': 2, '=го': 2, '=погнали': 2, '=yes': 2 } },
  { id: 'no', k: { '=ні': 2, '=не': 1, '=нє': 2, '=неа': 2, '=не треба': 2, 'відміна': 2 } },
  { id: 'more', ph: ['ще варіанти', 'покажи ще', 'а ще', 'інші варіанти', 'щось інше'], k: { '=ще': 1.5, 'більше': 1, 'інш': 1 } }
];

/* ---------- сутності ---------- */
const DOWW = [['неділ', 0], ['понеділ', 1], ['вівтор', 2], ['серед', 3], ['четвер', 4], ["п'ятниц", 5], ['пятниц', 5], ['субот', 6]];
const MON = [['січ', 1], ['лют', 2], ['берез', 3], ['квіт', 4], ['трав', 5], ['черв', 6], ['лип', 7], ['серп', 8], ['верес', 9], ['жовт', 10], ['листоп', 11], ['груд', 12]];
const day0 = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const NUMW = { 'один': 1, 'одна': 1, 'два': 2, 'дві': 2, 'три': 3, 'чотири': 4, "п'ять": 5, 'пять': 5, 'шість': 6, 'сім': 7, 'вісім': 8, "дев'ять": 9, 'десять': 10, 'двоє': 2, 'троє': 3, 'четверо': 4, "п'ятеро": 5, 'шестеро': 6, 'удвох': 2, 'вдвох': 2, 'втрьох': 3, 'утрьох': 3, 'вчотирьох': 4 };
const GENERIC = new Set(['озеро', 'озера', 'замок', 'замку', 'річка', 'річки', 'гора', 'полонина', 'монастир', 'музей', 'ліси', 'ліс', 'довкола', 'навколо', 'водоспад', 'біля', 'села', 'село', 'собор', 'садиба', 'центр', 'європи', 'долина', 'перевал', 'солоні', 'термальні', 'басейни', 'пуща', 'косачів', 'у', 'в', 'на', 'і']);
const ALIAS = { olyka: 'олика олиці олик', 'lutsk-castle': 'луцьк любарт', svityaz: 'світяз', synevyr: 'синевир', shypit: 'шипіт шипот', klevan: 'клевань тунел кохан', kolodiazhne: 'колодяж лесі леся', tsuman: 'цуман', berehove: 'берегов терми термал', narcissus: 'нарцис', petros: 'петрос', palanok: 'паланок паланк', 'uzhhorod-castle': 'ужгород', nevytske: 'невиц', runa: 'руна руну руни', borzhava: 'боржав', drahobrat: 'драгобрат', solotvyno: 'солотвин', dilove: 'ділов', kolochava: 'колочав', zymne: 'зимне зимнен зимно', stokhid: 'стохід стоход', 'manevychi-forest': 'маневиц', lutsymer: 'люцимер', pisochne: 'пісочн', pulemetske: 'пулемец', dubno: 'дубно дубна дубен', tarakaniv: 'тараканів тараканов', ostroh: 'острог острож', mezhyrich: 'межиріч', plyasheva: 'пляшев козацьк могил берестеч', kolky: 'колки колках колок стир', 'st-miklosh': 'міклош чинадієв', zhydychyn: 'жидичин', 'volodymyr-cathedral': 'успенськ', uzhok: 'ужок ужка', vilshany: 'вільшан' };
let PIDX = null;
function placeIdx() {
  if (PIDX) return PIDX;
  PIDX = allPlaces().filter(p => p && p.name && !p.generic).map(p => ({ p, al: (ALIAS[p.id] || '').split(' ').filter(Boolean), keys: [...new Set(toks(norm(p.name + ' ' + (p.wiki || ''))).filter(w => w.length >= 4 && !GENERIC.has(w)).map(w => w.slice(0, Math.min(w.length, w.length > 6 ? 6 : 5))))] })).filter(x => x.keys.length || x.al.length);
  return PIDX;
}
function findPlace(T) {
  let best = null, bs = 0;
  const T4 = T.filter(t => t.length >= 4);
  for (const x of placeIdx()) { let s = 0; for (const k of x.keys) s += anyHit(T4, [k]); s = s / Math.max(1, Math.min(2, x.keys.length)); if (x.al.some(a => T4.some(t => t.startsWith(a)))) s = Math.max(s, 1); if (!x.p.osm) s += 0.05; if (s > bs) { bs = s; best = x.p; } }
  return bs >= 0.75 ? best : null;
}
function ents(t, T) {
  const e = {};
  const d = day0();
  if (/післязавтра/.test(t)) e.days = [addD(d, 2)];
  else if (/завтра/.test(t)) e.days = [addD(d, 1)];
  else if (/сьогодн|зараз|тепер|нині/.test(t)) e.days = [d];
  else if (/вихідн|уікенд|вікенд/.test(t)) { const w = nextWeekend(); e.days = [w.sat, addD(w.sat, 1)].filter(x => x >= d); e.weekend = true; }
  else if (/тижд|тиждень|7 днів/.test(t)) e.days = Array.from({ length: 7 }, (_, i) => addD(d, i));
  else for (const [s, n] of DOWW) if (T.some(w => w.startsWith(s))) { const diff = (n - d.getDay() + 7) % 7; e.days = [addD(d, diff)]; break; }
  for (const [s, n] of MON) if (T.some(w => w.startsWith(s) && !/^(травм|черв'як|липк|груднин)/.test(w))) { e.month = n; break; }
  const hob = []; RX.forEach(([id, rx]) => { if (rx.test(t)) hob.push(id); }); if (/озер/.test(t) && !hob.includes('swim')) hob.push('swim'); if (/рибал|рибол|рибач/.test(t)) hob.push('fishing'); if (/(^|\s)(ліс|лісу|лісом|лісі|пущ)/.test(t) && !hob.length) hob.push('hike'); e.hob = [...new Set(hob)];
  const nd = t.match(/(\d|один|одн|два|дві|три)\s*(дн|день|доб)/); if (nd) e.nd = { 'один': 1, 'одн': 1, 'два': 2, 'дві': 2, 'три': 3 }[nd[1]] || +nd[1];
  if (/мото|мотоцикл|ендуро|скутер/.test(t)) e.mode = 'moto'; else if (/вело|велосипед|байк|на велику|на велі|ровер|(^|\s)(велик|велику|великом|великі)(\s|$)/.test(t)) e.mode = 'bike'; else if (/джип|позашлях|4х4|4x4|нив[аою]/.test(t)) e.mode = 'jeep'; else if (/авто|машин|автомобіл/.test(t)) e.mode = 'car';
  if (/пішки|пішов|пішк|піш(і|их|ий|у|ої|ого)(\s|$)|похід|хайк|ногами|(^|\s)прогулянк/.test(t)) e.walk = true;
  if (/закарпат|карпат|(^|\s)гор[иау]|полонин/.test(t)) e.region = 'zak'; else if (/рівн(е|ого|енщ|ому)/.test(t)) e.region = 'centre'; else if (/волин|полісс|шацьк/.test(t)) e.region = 'volyn';
  if (/легк|прост|недовг|коротк|з дітьми|для дітей|новачк|неважк/.test(t)) e.diff = 'easy'; else if (/складн|важк|довг|хардкор|челендж|виклик для/.test(t)) e.diff = 'hard'; else if (/середн/.test(t)) e.diff = 'mid';
  if (/поруч|поблизу|біля мене|недалеко|близько|навколо|неподалік/.test(t)) e.near = true;
  const km = t.match(/(\d{1,4})\s*(км|кілометр|кілометрів|kilomet)/); if (km) e.km = +km[1];
  const hr = t.match(/(\d{1,2}(?:[.,]\d)?)\s*(год|годин|г\b|h\b)/); if (hr) e.hours = +hr[1].replace(',', '.'); else { const hw = t.match(/(один|два|дві|три|чотири|п'ять|пять|шість|сім|вісім|дев'ять|десять)\s+годин/); if (hw) e.hours = NUMW[hw[1]]; else if (/пів\s*дня|півдня/.test(t)) e.hours = 4; else if (/цілий день|весь день|на день/.test(t)) e.hours = 8; }
  const pp = t.match(/(\d{1,2})\s*(люд|чол|осіб|особ|дорос|дит|друз|челов)/) || t.match(/(?:^|\s)нас\s+(\d{1,2})(?:\s|$)/); if (pp) e.people = +pp[1]; else { for (const [w, n] of Object.entries(NUMW)) if (n >= 2 && new RegExp(`(^|\\s)${w}(\\s|$)`).test(t) && /двоє|троє|четверо|п'ятеро|шестеро|удвох|вдвох|втрьох|утрьох|вчотирьох|люд|чол|осіб|друз/.test(t)) { e.people = n; break; } if (!e.people) { const pw = t.match(/(?:на|для|нас)\s+(двох|трьох|чотирьох|п'ятьох|шістьох)/); if (pw) e.people = { 'двох': 2, 'трьох': 3, 'чотирьох': 4, "п'ятьох": 5, 'шістьох': 6 }[pw[1]]; } if (!e.people && /(^|\s)(сам|один|сама|одна)(\s|$)/.test(t)) e.people = 1; if (!e.people && /з (дружин|жінк|чолов|дівчин|хлопц|другом|подруг)/.test(t)) e.people = 2; }
  const tm = t.match(/([+-]?\d{1,2})\s*(°|градус)/) || t.match(/(?:^|\s)(\+\d{1,2})(?:\s|$)/); if (tm) e.temp = +tm[1]; else if (/спек|жар[ау]|спекот/.test(t)) e.temp = 30; else if (/мороз|холодн/.test(t)) e.temp = -2;
  const fm = (t.match(/(?:^|\s)(?:з|із|зі|від|звідси з)\s+[а-яіїєґ'-]+/g) || []); for (const ch of fm) { const c = CITY.find(([, rx]) => rx.test(ch)); if (c) { e.city = c[0]; break; } }
  if (!e.city) { const c = CITY.find(([, rx]) => rx.test(t)); if (c) e.at = c[0]; }
  let T2 = T; if (e.city) { const crx = CITY.find(([id]) => id === e.city)[1]; let cut = false; T2 = T.filter((w, i) => { if (!cut && i > 0 && /^(з|із|зі|від)$/.test(T[i - 1]) && crx.test(w)) { cut = true; return false; } return true; }); }
  else if (e.at && !/замк|замок|фортец|музе|собор|монастир|терм|садиб|озер/.test(t)) { const crx = CITY.find(([id]) => id === e.at)[1]; T2 = T.filter(w => !crx.test(w)); }
  e.place = findPlace(T2);
  return e;
}

/* ---------- розбір ---------- */
function classify(t, T) {
  const out = INT.map(it => {
    let s = 0; for (const [stem, w] of Object.entries(it.k)) { if (stem.includes(' ')) { if (t.includes(stem)) s += w; continue; } const h = anyHit(T, [stem]); if (h) s += w * h; }
    if (it.ph) for (const p of it.ph) if (t.includes(p)) s += 3;
    return { id: it.id, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  return out;
}
let CTX = { last: null, ent: {}, offer: null, page: 0 };

/* ---------- допоміжне ---------- */
const P_ = s => `<p>${s}</p>`;
const uV = l => (/^[аеєиіїоуюя]/i.test(l) ? 'в ' : 'у ') + l;
const homeName = () => { const h = homeRef(); return h.id === 'home' ? 'дому' : h.gen; };
const kmRoad = p => hav(homeRef(), p) * 1.3;
const placeCards = list => `<div class="ac-list">${list.map(p => placeItem(p, `${kmT(kmRoad(p))} від ${homeName()} · ${regLabel(p)}`)).join('')}</div>`;
const readyCards = list => `<div class="ac-list">${list.map(r => `<button class="item press" data-rr="${r.id}"><span class="th" style="background:${DIFF[r.diff][1]}">${I(r.walk ? 'foot' : MODES[r.mode].icon, 1.7)}</span><span class="tx"><b>${esc(r.name)}</b><span class="m sm">≈${kmW(rrStats(r).km)} км · ${DIFF[r.diff][0].toLowerCase()} · ${r.months.includes(MONTH) ? 'у сезоні' : 'не сезон'}</span></span><span class="go">${I('next')}</span></button>`).join('')}</div>`;
const btn = (label, act, ic) => `<button class="btn sm press ac-btn" data-act="${act}">${ic ? I(ic) + ' ' : ''}${esc(label)}</button>`;
const dayName = d => { const t = day0(); const n = Math.round((d - t) / 864e5); return n === 0 ? 'сьогодні' : n === 1 ? 'завтра' : n === 2 ? 'післязавтра' : `${DOW_F[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const wxCache2 = {};
async function dailyAt(lat, lon) {
  const k = lat.toFixed(2) + ',' + lon.toFixed(2); if (wxCache2[k] && Date.now() - wxCache2[k].t < 30 * 60e3) return wxCache2[k].j;
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FKyiv&forecast_days=10`, { signal: ctl.signal });
  clearTimeout(to); const j = await res.json(); if (!j.daily) throw 0; wxCache2[k] = { t: Date.now(), j }; return j;
}
const BERRY = [['Суниці', [6, 7]], ['Чорниці', [7, 8]], ['Малина', [7, 8]], ['Ожина', [8, 9]], ['Брусниці', [8, 9]], ['Журавлина', [9, 10]]];
const MUSH = [['Білі', [6, 7, 8, 9, 10], 'пік у серпні й вересні'], ['Лисички', [6, 7, 8, 9], 'після теплих дощів'], ['Підберезники', [6, 7, 8, 9, 10], 'березняки'], ['Маслюки', [6, 7, 8, 9, 10], 'молоді сосни'], ['Опеньки', [8, 9, 10, 11], 'пні й повалені дерева'], ['Рижики', [8, 9, 10], 'соснові бори']];
const FISH = [['Щука', 'краще клює восени й ранньою весною до заборони'], ['Окунь', 'майже цілий рік, узимку з льоду'], ['Карась', 'теплі місяці, червень–серпень'], ['Короп', 'літо, зранку й увечері'], ['Лящ', 'травень–жовтень, після заборони']];
const mRange = ms => ms.length === 12 ? 'цілий рік' : `${MONTHS_N[ms[0] - 1].toLowerCase()} – ${MONTHS_N[ms[ms.length - 1] - 1].toLowerCase()}`;
const METEOR = [[1, 3, 'Квадрантиди'], [4, 22, 'Ліриди'], [5, 6, 'Ета-Акваріди'], [8, 12, 'Персеїди'], [10, 21, 'Оріоніди'], [11, 17, 'Леоніди'], [12, 14, 'Геміниди']];
function nextMeteor() { const d = day0(); for (let y = 0; y < 2; y++) for (const [m, dd, n] of METEOR) { const x = new Date(d.getFullYear() + y, m - 1, dd); if (x >= addD(d, -1)) return { n, x }; } return null; }

/* ---------- відповіді ---------- */
const H = {};
H.greet = () => { const n = S.profile.name.trim(); const h = new Date().getHours(); const g = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Доброго дня' : 'Доброго вечора';
  return { h: P_(`${g}${n ? ', ' + esc(n) : ''}! Чим допомогти: погода, куди поїхати, готовий маршрут чи сезон грибів?`), chips: ['Куди поїхати на вихідні?', 'Погода на суботу', 'Що зараз у сезоні?', 'Готові маршрути'] }; };
H.thanks = () => ({ h: P_(['Радий допомогти!', 'Звертайся будь-коли.', 'Гарної дороги!', 'Будь ласка. Якщо щось ще, пиши.'][Math.floor(Math.random() * 4)]), chips: ['Погода на вихідні', 'Що взяти з собою?'] });
H.bye = () => ({ h: P_('До зустрічі! Гарних вихідних і рівної дороги.') });
H.how = () => ({ h: P_('Усе добре, дякую! Готовий шукати маршрути. А в тебе які плани на вихідні?'), chips: ['Куди поїхати?', 'Погода на вихідні'] });
H.who = () => ({ h: P_('Я помічник «Вихідних». Працюю прямо в телефоні, без справжньої мовної моделі, тому розумію не все, зате швидко й без інтернету для більшості питань. Можу:') +
  `<ul class="ac-ul"><li>погода, захід сонця, місяць і зорепади</li><li>куди поїхати й готові маршрути з колекцій</li><li>місця поруч, відстань і час у дорозі</li><li>сезон грибів, ягід, риби, нерестова заборона</li><li>що взяти, скільки води й їжі</li><li>безпека: кліщі, гроза, загубився</li><li>дорога додому, запис треку, грибні місця</li></ul>` + P_('Пиши як зручно, можна з помилками, скорочено, латиницею або голосом.'),
  chips: ['Погода на завтра', 'Скільки води на 5 годин', 'Коли білі гриби?', 'Дорога додому'] });
H.rude = () => ({ h: P_('Схоже, я щось зрозумів не так, вибач. Напиши інакше, коротко, або обери тему нижче. Я помічник без справжнього ШІ, тож складні фрази інколи плутаю.'), chips: ['Що ти вмієш?', 'Куди поїхати?', 'Погода на вихідні'] });
H.love = () => ({ h: P_(['Дякую, приємно! Куди рушаємо на вихідних?', 'Взаємно ціную. Давай знайдемо гарний маршрут.', 'Дякую! Я тут, коли треба.'][Math.floor(Math.random() * 3)]), chips: ['Куди поїхати?', 'Готові маршрути'] });
H.price = e => ({ h: P_('«Вихідні» безкоштовні, без реклами й підписок.') + P_(e.place ? `Ціну входу до «${esc(e.place.name)}» я не знаю напевно: вона змінюється. Уточни на сайті закладу або на місці.` : 'Ціни квитків у замки, музеї й терми змінюються, тому я їх не показую. Уточнюй на сайті закладу або на місці.'), chips: ['Готові маршрути', 'Куди поїхати?'] });
H.joke = () => ({ h: P_(['Грибник грибнику: «Бачив білий?» — «Бачив. Він мене теж, тому й сховався».', 'Велосипедист не спізнюється. Він просто їде довшим маршрутом через ліс.', 'Риба не клює? Значить, у неї теж вихідні.', 'Навігатор каже «поверни праворуч», а Полісся каже «тут болото». Я на боці Полісся.'][Math.floor(Math.random() * 4)]), chips: ['Ще жарт', 'Куди поїхати?'] });
H.time = () => { const d = new Date(); return { h: P_(`Зараз ${hhmm(d)}, ${DOW_F[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}.`), chips: ['Коли захід сонця?', 'Погода зараз'] }; };

H.weather = async e => {
  const p = (e.at ? ST[e.at] : null) || e.place || (e.city ? ST[e.city] : null); const where = p ? (p.loc ? uV(p.loc) : `біля «${p.name}»`) : (S.homePt ? 'біля дому' : uV(homeRef().loc || homeRef().name));
  let j = null; try { if (p) j = await dailyAt(p.lat, p.lon); else { await loadHomeWx(); j = HWX && HWX.j; } } catch (x) {}
  if (!j) return { h: P_('Не можу дістати прогноз: немає інтернету або сервіс погоди не відповідає. Спробуй трохи згодом.'), chips: ['Що зараз у сезоні?', 'Готові маршрути'] };
  const dd = j.daily; let days = e.days || (e.rainQ ? [day0(), addD(day0(), 1)] : [day0()]);
  const rows = []; const lines = [];
  days.forEach(d => { const i = dd.time.indexOf(ymdL(d)); if (i < 0) return; const w = { code: dd.weather_code[i], tmax: dd.temperature_2m_max[i], tmin: dd.temperature_2m_min[i], pp: dd.precipitation_probability_max[i] ?? 0, wind: (dd.wind_speed_10m_max || [])[i] ?? 0 };
    const [ic, lb] = WX_CODE(w.code); rows.push(`<div class="ac-wx"><span>${I(ic, 1.6)}</span><b>${capF(dayName(d))}</b><span>${Math.round(w.tmin)}…${Math.round(w.tmax)}°</span><span class="m">${w.pp}% дощ</span></div>`);
    lines.push(`${capF(dayName(d))}: ${lb.toLowerCase()}, ${Math.round(w.tmin)}…${Math.round(w.tmax)}°, дощ ${w.pp >= 60 ? 'дуже ймовірний' : w.pp >= 30 ? 'можливий' : 'малоймовірний'} (${w.pp}%), вітер до ${Math.round(w.wind / 3.6)} м/с. ${rideVerdict(w).t}.`); });
  if (!rows.length) return { h: P_(`Прогноз є лише на 10 днів уперед, тож на цю дату ще рано. Запитай ближче до поїздки.`), chips: ['Погода на вихідні'] };
  let cur0 = ''; if (days.length === 1 && +days[0] === +day0() && j.current) { const c = j.current; cur0 = `Зараз ${where} ${Math.round(c.temperature_2m)}°, ${WX_CODE(c.weather_code)[1].toLowerCase()}, вітер ${Math.round(c.wind_speed_10m / 3.6)} м/с. `; }
  return { h: P_(esc(cur0) + lines.map(esc).join('<br>')) + `<div class="ac-wxs">${rows.join('')}</div>` + `<p class="sm m">Прогноз ${esc(where)}, Open-Meteo.</p>`, chips: [e.weekend ? 'Погода на завтра' : 'А на вихідні?', 'Куди поїхати?', 'Коли захід сонця?', 'Що взяти з собою?'] };
};
H.sun = e => {
  const p = (e.at ? ST[e.at] : null) || e.place || (e.city ? ST[e.city] : homeRef()); const d = (e.days || [day0()])[0];
  const s = sunTimes(d, p.lat, p.lon); const c = sunTimes(d, p.lat, p.lon, -6); if (!s) return { h: P_('Не вдалося порахувати схід і захід для цього місця.') };
  const len = hDec(s.set) - hDec(s.rise); const today = +d === +day0(); const left = (s.set - Date.now()) / 36e5;
  let extra = ''; if (today) extra = left > 0 ? ` До заходу ще ${fmtHM(left)}.` : left > -1 ? ' Сонце вже сіло, але ще сутінки.' : ' Сонце вже сіло.';
  return { h: P_(`${capF(dayName(d))} ${p.id === 'home' ? 'біля дому' : p.loc ? esc(uV(p.loc)) : 'біля «' + esc(p.name) + '»'}: схід о <b>${tK(s.rise)}</b>, захід о <b>${tK(s.set)}</b>, світла ${fmtHM(len)}.${extra}${c ? ` Зовсім стемніє близько ${tK(c.set)}.` : ''}`) + P_(`Плануй повернення засвітла: виїжджай так, щоб бути вдома до ${clockOf(hDec(s.set) - 0.25)}.`), chips: ['А завтра?', 'Погода на вихідні', 'Коли зорепад?'] };
};
H.stars = e => {
  const d0 = day0(); const tonight = moonIllum(d0).illum; const nights = Array.from({ length: 21 }, (_, i) => ({ d: addD(d0, i), il: moonIllum(addD(d0, i)).illum })); const dark = nights.filter(x => x.il < 25 && [5, 6].includes(x.d.getDay())).slice(0, 2);
  const named = METEOR.find(([, , n]) => anyHit(e._T || [], [norm(n).slice(0, 5)]) >= 0.7);
  if (named) { const d1 = day0(); let x = new Date(d1.getFullYear(), named[0] - 1, named[1]); if (x < addD(d1, -1)) x = new Date(d1.getFullYear() + 1, named[0] - 1, named[1]); const il = moonIllum(x).illum; return { h: P_(`${named[2]}: пік близько ${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}. Місяць тоді буде освітлений на ${il}%, ${il < 35 ? 'темна ніч, видно добре' : 'світло від Місяця заважатиме слабким метеорам'}. Дивись після півночі, подалі від міських вогнів.`), chips: ['Темні місця поруч', 'Погода вночі', 'Що взяти на ніч?'] }; }
  const mt = nextMeteor(); const home = homeRef(); const spots = allPlaces().filter(p => p.hobbies.includes('stars') && !p.osm).sort((a, b) => hav(home, a) - hav(home, b)).slice(0, 3);
  return { h: P_(`Сьогодні Місяць освітлений на ${tonight}%: ${tonight < 30 ? 'темна ніч, зорі буде видно добре' : tonight < 70 ? 'середньо, слабкі зорі губляться' : 'світла ніч, Чумацький Шлях майже не видно'}.`) +
    P_(dark.length ? `Найтемніші ночі на вихідних найближчим часом: ${dark.map(x => `${DOW_F[x.d.getDay()]} ${x.d.getDate()} ${MONTHS[x.d.getMonth()]}`).join(', ')}.` : 'Найближчі три тижні вихідні припадають на світлий Місяць, тож вибирай місце подалі від міста.') +
    (mt ? P_(`Найближчий зорепад: ${mt.n}, близько ${mt.x.getDate()} ${MONTHS[mt.x.getMonth()]}.`) : '') + P_('Темні місця поруч:') + placeCards(spots), chips: ['Режим «Зорі»', 'Погода вночі', 'Що взяти на ніч?'] };
};
H.plan = e => {
  const parts = []; if (e.hob && e.hob.length) parts.push(e.hob.map(h => HOB[h].name.toLowerCase()).join(', ')); if (e.mode) parts.push(MODES[e.mode].name.toLowerCase()); if (e.city) parts.push('від ' + ST[e.city].gen); if (e.region) parts.push(REG[e.region] || (e.region === 'centre' ? 'Рівненщина' : '')); if (e.km) parts.push(`до ${e.km} км`);
  const days = e.nd || (e.days && e.days.length === 1 ? 1 : e.weekend ? 2 : null); if (days) parts.push(days === 1 ? '1 день' : `${days} дні`); if (e.diff === 'easy') parts.push('легко'); if (e.near) parts.push('недалеко');
  const sug = pickReady(e, 2);
  CTX.offer = 'plan'; CTX.planText = e._t && e._t.length > 6 ? e._t : '';
  if (e.place) parts.push('до «' + e.place.name + '»');
  const pf = parts.filter(Boolean);
  if (e.place) return { h: P_(`Зрозумів так: ${esc(pf.join(' · '))}.`) + btn(`Маршрут до «${e.place.name}»`, 'force:' + e.place.id, 'spark') + (sug.length ? P_('Готові маршрути з цим місцем або схожі:') + readyCards(sug) : ''), chips: ['Погода там', 'Що там цікавого?', 'Готові маршрути'] };
  return { h: P_(pf.length ? `Зрозумів так: ${esc(pf.join(' · '))}. Складу три варіанти маршруту з реальних місць OpenStreetMap.` : 'Складу три варіанти маршруту від твого дому. Можеш уточнити: на чому їдеш, що хочеш (гриби, озеро, замки) і скільки днів.') +
    btn('Скласти маршрут', 'plan', 'spark') + (sug.length ? P_('Або готові маршрути з описом:') + readyCards(sug) : ''), chips: ['Велосипедом до лісу', 'На авто до озера на 2 дні', 'Замки поруч', 'Готові маршрути'] };
};
function pickReady(e, n) {
  const home = homeRef(); let L2 = D.routes.slice();
  const f = (fn) => { const x = L2.filter(fn); if (x.length) L2 = x; };
  if (e.walk) f(r => r.walk); else if (e.mode === 'bike') f(r => r.mode === 'bike'); else if (e.mode) f(r => r.mode !== 'bike');
  if (e.hob && e.hob.length) f(r => r.hob.some(h => e.hob.includes(h)));
  if (e.region) f(r => getP(r.stops[0]) && getP(r.stops[0]).region === e.region);
  if (e.diff) f(r => r.diff === e.diff);
  if (e.colId) f(r => r.col.includes(e.colId));
  if (e.days && e.days.length === 1) f(r => r.days === 1);
  if (e.km) f(r => rrStats(r).km <= e.km * 1.35);
  const short = e.near || (e.hours && e.hours <= 5);
  if (short) f(r => hav(home, ST[r.from]) < 60 && rrStats(r).km <= 90);
  const hasP = r => e.place && r.stops.includes(e.place.id);
  L2.sort((a, b) => (hasP(b) - hasP(a)) || (short ? (hav(home, ST[a.from]) + rrStats(a).km / 3) - (hav(home, ST[b.from]) + rrStats(b).km / 3) : 0) || (b.months.includes(MONTH) - a.months.includes(MONTH)) || (hav(home, ST[a.from]) - hav(home, ST[b.from])));
  return L2.slice(0, n);
}
H.ready = e => {
  const t = e._t; const col = D.collections.find(c => { const ws = toks(norm(c.name)).filter(w => w.length >= 4).map(w => w.slice(0, 5)); return (ws.length && ws.every(w => anyHit(e._T, [w]) >= 1)) || (c.id === 'forest' && /гриб/.test(t)) || (c.id === 'castles' && /замк|замок|фортец/.test(t)) || (c.id === 'lakes' && /озер|річк/.test(t)) || (c.id === 'stars' && /зор|зір/.test(t)) || (c.id === 'carpathians' && /карпат|(^|\s)гор/.test(t)) || (c.id === 'easy' && /легк|пів дня|недовг/.test(t) && /колекці/.test(t)); });
  if (col) e.colId = col.id;
  const per = 3; const list = pickReady(e, 30); const pg = CTX.page || 0; const show_ = list.slice(pg * per, pg * per + per);
  CTX.more = list.length > (pg + 1) * per;
  const desc = [e.mode === 'bike' ? 'на велосипеді' : e.walk ? 'пішки' : e.mode ? 'на авто' : '', e.diff ? { easy: 'легкі', mid: 'середні', hard: 'складні' }[e.diff] : '', col ? `з колекції «${col.name}»` : ''].filter(Boolean).join(', ');
  if (!show_.length) return { h: P_('Більше готових маршрутів під ці умови немає.') + btn('Усі готові маршрути', 'routes', 'map'), chips: ['Легкі маршрути', 'Велосипедні маршрути', 'Куди поїхати?'] };
  return { h: P_(`${pg ? 'Ще' : 'Ось'} готові маршрути${desc ? ' ' + esc(desc) : ''}, спершу ті, що в сезоні й ближче до ${esc(homeName())}:`) + readyCards(show_) + btn('Усі готові маршрути', 'routes', 'map'), chips: [CTX.more ? 'Покажи ще' : 'Легкі маршрути', 'Велосипедні маршрути', 'Колекція замків', 'Маршрути по гриби'] };
};
const TYPE_Q = [[/замок|замк|фортец|форт/, p => p.type === 'castle', 'замки'], [/озер/, p => p.type === 'lake', 'озера'], [/річк|річц/, p => p.type === 'river' || p.type === 'fishing', 'річки'], [/водоспад/, p => p.type === 'water', 'водоспади'], [/музе|садиб/, p => p.type === 'museum', 'музеї'], [/монастир|церкв|собор|храм|святин/, p => p.type === 'church', 'храми й монастирі'], [/ліс|пущ|бор/, p => p.type === 'forest', 'ліси'], [/гор[иау]|полонин|вершин|перевал/, p => p.type === 'mountain', 'гори й полонини'], [/терм(и|і|ал|ах)|басейн|гаряч/, p => p.hobbies.includes('warm'), 'термальні басейни'], [/пляж|купа/, p => p.hobbies.includes('swim'), 'місця для купання'], [/кемпінг|намет|ночівл/, p => p.hobbies.includes('camp') || p.type === 'camp', 'місця з наметом'], [/джерел|криниц/, p => p.type === 'spring', 'джерела'], [/оглядов|краєвид|панорам/, p => p.type === 'viewpoint' || p.hobbies.includes('views'), 'краєвиди']];
H.places = e => {
  const t = e._t; const home = e.city ? ST[e.city] : e.at ? ST[e.at] : homeRef(); const q = TYPE_Q.find(([rx]) => rx.test(t));
  let L2 = allPlaces().filter(p => p && !p.generic);
  let label = 'цікаві місця';
  if (q) { L2 = L2.filter(q[1]); label = q[2]; } else if (e.hob && e.hob.length) { L2 = L2.filter(p => p.hobbies.some(h => e.hob.includes(h))); label = 'місця: ' + e.hob.map(h => HOB[h].name.toLowerCase()).join(', '); }
  if (e.region) L2 = L2.filter(p => p.region === e.region || (!REG[p.region] && e.region === 'volyn'));
  L2.sort((a, b) => hav(home, a) - hav(home, b)); let farNote = ''; if (e.at && !e.near) { const nn = L2.filter(p => hav(home, p) < 60); if (nn.length) L2 = nn; } if (e.near) { const nn = L2.filter(p => hav(home, p) < 45); if (nn.length) L2 = nn; else if (L2.length) farNote = `У радіусі 45 км ${label} не знайшов. `; }
  const pg = CTX.page || 0; const sl = L2.slice(pg * 4, pg * 4 + 4); CTX.more = L2.length > (pg + 1) * 4;
  if (!sl.length) return { h: P_(`Не знайшов ${esc(label)}${e.near ? ' поруч' : ''}. ${e.near ? 'Спробуй без «поруч» або відкрий мапу: вона підтягує OpenStreetMap навколо.' : 'Спробуй інше слово.'}`), chips: ['Замки поруч', 'Озера', 'Відкрий мапу'] };
  CTX.ent.place = sl[0];
  return { h: P_(`${esc(farNote)}${pg ? 'Ще' : 'Найближчі'} ${esc(label)} від ${esc(home.id === 'home' ? 'дому' : home.gen)}:`) + placeCards(sl), chips: [CTX.more ? 'Покажи ще' : 'Відкрий мапу', 'Скільки їхати до першого?', 'Готові маршрути'] };
};
H.placeInfo = e => {
  const p = e.place; const d = kmRoad(p); const md = MODES[e.mode || S.profile.mode || 'car'];
  const warn = p.legal.filter(x => D.legal[x]).map(x => D.legal[x].title.toLowerCase());
  CTX.ent.place = p;
  return { h: `<p><b>${esc(p.name)}</b> · ${esc(regLabel(p))}</p>` + (p.fact ? P_(esc(p.fact)) : '') + (p.tip ? P_(esc(p.tip)) : '') +
    P_(`Від ${esc(homeName())} ≈${kmW(d)} км дорогами, ${md.name.toLowerCase()} ${fmtH(d / md.v.asphalt)}. Сезон: ${esc(mRange(p.months))}${p.months.includes(MONTH) ? ', зараз саме час' : ', зараз не сезон'}.${warn.length ? ' Зверни увагу: ' + esc(warn.join(', ')) + '.' : ''}`) +
    `<div class="ac-list">${placeItem(p, regLabel(p))}</div>` + btn('Маршрут сюди', 'force:' + p.id, 'spark'), chips: ['Погода там', 'Скільки їхати велосипедом?', 'Що поруч?'] };
};
H.distance = e => {
  const p = e.place || (e.at ? ST[e.at] : null) || CTX.ent.place; if (!p) return { h: P_('До якого місця порахувати? Напиши назву, наприклад: «скільки до Світязя».'), chips: ['Скільки до Світязя?', 'Скільки до Луцького замку?'] };
  const from = e.city ? ST[e.city] : homeRef(); const d = hav(from, p) * 1.3;
  const rows = ['car', 'bike'].map(k => `${MODES[k].name}: ${fmtH(d / MODES[k].v.asphalt)}`).join(', ');
  CTX.ent.place = p;
  return { h: P_(`До «${esc(p.name)}» від ${esc(from.id === 'home' ? 'дому' : from.gen)} ≈<b>${kmW(d)} км</b> дорогами (по прямій ${kmW(hav(from, p))} км). ${esc(rows)}. Рахую орієнтовно, точну відстань побачиш у маршруті.`) + btn('Скласти маршрут сюди', 'force:' + p.id, 'spark'), chips: ['Погода там', 'Що там цікавого?', 'Готові маршрути'] };
};
H.season = e => {
  const m = e.month || MONTH; const now0 = m === MONTH; const hob = (e.hob || [])[0];
  if (hob === 'mushrooms') return H.mushrooms(e); if (hob === 'berries') return H.berries(e); if (hob === 'fishing') return H.fishing(e);
  const items = (D.season[m] || []).map(s => s.t); const kw = w => w.toLowerCase().split(/\s+/).filter(x => x.length > 4).map(x => x.slice(0, 5)); const seen = new Set(items.flatMap(kw)); const tips = (TIPS[m] || []).map(x => x[0]).filter(x => !kw(x).some(k => seen.has(k))).slice(0, 2);
  const rr = D.routes.filter(r => r.months.includes(m)).slice(0, 2);
  return { h: P_(`${now0 ? 'Зараз, у ' + MONTHS_IN[m - 1] : 'У ' + MONTHS_IN[m - 1]}, саме час для такого: ${esc(items.concat(tips).slice(0, 5).join('; ').toLowerCase())}.`) + (rr.length ? P_('Готові маршрути на цю пору:') + readyCards(rr) : ''), chips: ['Коли білі гриби?', 'Коли нерест?', 'Коли чорниці?', 'Порада сезону'] };
};
H.mushrooms = e => {
  const t = e._t;
  if (/поган|отру|їстівн|сплута|відрізн|чи можна їсти|визнач|що за гриб|який це гриб|мухомор|смертел/.test(t)) return { h: P_('Визначати гриби за описом чи фото я не можу, і помилка тут коштує здоров’я.') + P_('Не їж гриб, якщо не впевнений на всі сто. Бліда поганка смертельно отруйна, її плутають із сироїжками й печерицями. Не бери старі, червиві й ті, що ростуть біля доріг.') + P_('Якщо після грибів нудить, болить живіт чи паморочиться, одразу дзвони <b>103</b> або <b>112</b>, навіть якщо стало легше.'), chips: ['Коли білі гриби?', 'Мої грибні місця', 'Гриби поруч'] };
  const sp = MUSH.find(([n]) => anyHit(e._T, [norm(n).slice(0, 5)]) >= 0.8 || (n === 'Білі' && /білі|білих|боровик/.test(t)));
  const home = homeRef(); const near = allPlaces().filter(p => p.hobbies.includes('mushrooms') && !p.generic).sort((a, b) => hav(home, a) - hav(home, b)).slice(0, 3);
  const inS = HSEASON.mushrooms.includes(MONTH);
  const head = sp ? `${sp[0]}: ${mRange(sp[1])}, ${sp[2]}. ${sp[1].includes(MONTH) ? 'Зараз сезон.' : 'Зараз не сезон.'}` : `Грибний сезон ${mRange(HSEASON.mushrooms)}. ${inS ? 'Зараз саме час.' : `Зараз, у ${MONTHS_IN[MONTH - 1]}, у лісі майже порожньо: чекай травня й червня.`}`;
  return { h: P_(esc(head)) + (sp ? '' : `<div class="ac-cal">${MUSH.map(([n, ms]) => `<div class="row sp"><span class="sm">${n}</span>${monthStrip(ms, '#A8681C').replace('mstrip', 'mstrip mini')}</div>`).join('')}</div>`) +
    P_(`Твоїх грибних місць: ${S.spots.length}. Вони зберігаються тільки в телефоні.`) + placeCards(near), chips: ['Додай грибне місце тут', 'Режим «Гриби»', 'Як не отруїтися грибами?', 'Маршрути по гриби'] };
};
H.berries = e => {
  const sp = BERRY.find(([n]) => anyHit(e._T, [norm(n).slice(0, 5)]) >= 0.8);
  const home = homeRef(); const near = allPlaces().filter(p => p.hobbies.includes('berries') && !p.generic).sort((a, b) => hav(home, a) - hav(home, b)).slice(0, 3);
  return { h: P_(sp ? `${sp[0]}: ${mRange(sp[1])}. ${sp[1].includes(MONTH) ? 'Зараз сезон.' : 'Зараз не сезон.'}` : 'Ягідний календар:') + (sp ? '' : `<div class="ac-cal">${BERRY.map(([n, ms]) => `<div class="row sp"><span class="sm">${n}</span>${monthStrip(ms, '#8A3F5C').replace('mstrip', 'mstrip mini')}</div>`).join('')}</div>`) + P_('Збирай подалі від доріг і полів, які обробляють, і не топчи кущики: наступного року знову вродять.') + placeCards(near), chips: ['Коли чорниці?', 'Гриби', 'Режим «Ягоди»'] };
};
H.fishing = e => {
  const t = e._t; const ban = [4, 5].includes(MONTH);
  const banTxt = 'Нерестова заборона щороку діє навесні, зазвичай з квітня до кінця травня чи червня. Точні дати й водойми для своєї області дивись у рибоохороні: правила різняться.';
  const home = homeRef(); const near = allPlaces().filter(p => p.hobbies.includes('fishing') && !p.generic).sort((a, b) => hav(home, a) - hav(home, b)).slice(0, 3);
  if (/нерест|заборон|можна ловити|штраф|правил/.test(t)) return { h: P_(banTxt) + P_(ban ? 'Зараз якраз той період, тож перевір обмеження перед виїздом.' : 'Зараз заборона не діє, але свої правила можуть мати нацпарки й заказники.'), chips: ['Де порибалити поруч?', 'Що клює зараз?'] };
  const f = FISH.find(([n]) => anyHit(e._T, [norm(n).slice(0, 4)]) >= 0.8);
  return { h: P_(f ? `${f[0]}: ${f[1]}.` : `Що клює ${MONTH >= 11 || MONTH <= 2 ? 'взимку: окунь, щука, плотва з льоду. Тільки виходь на міцний лід' : MONTH <= 5 ? 'навесні: після заборони оживає короп і лящ, щука ще до неї' : MONTH <= 8 ? 'влітку: карась, короп, лящ, краще на світанку й увечері' : 'восени: щука й окунь на спінінг, найкращий час для хижака'}.`) + (ban ? P_(banTxt) : '') + P_('Водойми поруч:') + placeCards(near), chips: ['Коли нерест?', 'Погода на вихідні', 'Режим «Риба»'] };
};
H.swim = e => { const home = homeRef(); const near = allPlaces().filter(p => p.hobbies.includes('swim') && !p.generic && !p.legal.includes('noswim')).sort((a, b) => hav(home, a) - hav(home, b)).slice(0, 3); const inS = [6, 7, 8].includes(MONTH) || (MONTH === 9 && new Date().getDate() <= 15);
  return { h: P_(inS ? 'Купальний сезон. Купайся в дозволених місцях, не сам, і не стрибай у незнайому воду.' : `Купатися просто неба зараз холодно. ${[12, 1, 2].includes(MONTH) ? 'Зате терми Берегового працюють і взимку.' : 'Вода прогріється в червні.'}`) + placeCards(near), chips: ['Терми Берегового', 'Озера й річки', 'Погода на вихідні'] }; };
H.camp = () => ({ h: P_('Ночувати з наметом можна в облаштованих стоянках і там, де це не заборонено. У нацпарках і заказниках ставай лише в дозволених зонах.') + P_(`Улітку часто діє заборона на вогнища, тож бери газовий пальник. Перевір, чи не обмежено відвідування лісів в області${[6, 7, 8].includes(MONTH) ? ', особливо в спеку' : ''}.`) + P_('Візьми намет, спальник під температуру ночі, каремат, ліхтарик і воду з запасом.'), chips: ['Що взяти на ніч?', 'Місця з наметом', 'Під зорями'] });
H.pack = e => {
  const md = e.walk ? 'walk' : e.mode || S.profile.mode || 'bike'; const days = e.weekend || /ночівл|ніч|намет/.test(e._t) ? 2 : 1; const hob = e.hob || [];
  const w = HWX && wxDayOf(nextWeekend().sat); const cold = w ? w.tmin < 5 : [11, 12, 1, 2, 3].includes(MONTH); const rain = w ? w.pp >= 40 : false; const hot = w ? w.tmax >= 25 : [6, 7, 8].includes(MONTH);
  const G = [['Основне', ['Телефон і повербанк', 'Документи', 'Аптечка', 'Вода', 'Перекус', 'Офлайн-мапа']]];
  const wx = []; if (rain) wx.push('Дощовик'); if (cold) wx.push('Теплий шар', 'Рукавиці', 'Термос'); if (hot) wx.push('Кепка', 'Крем від сонця'); if (wx.length) G.push([w ? 'За прогнозом на суботу' : 'За сезоном', wx]);
  G.push(['Транспорт', md === 'bike' ? ['Шолом', 'Насос і камера', 'Мультитул', 'Ліхтарі'] : md === 'walk' ? ['Трекінгове взуття', 'Палиці', 'Рюкзак'] : md === 'jeep' ? ['Трос', 'Лопата', 'Компресор'] : ['Повний бак', 'Зарядка в авто']]);
  const hb = []; if (hob.includes('mushrooms')) hb.push('Кошик і ніж', 'Репелент від кліщів'); if (hob.includes('fishing')) hb.push('Снасті й наживка'); if (hob.includes('swim')) hb.push('Купальник і рушник'); if (hob.includes('stars')) hb.push('Червоний ліхтарик', 'Каремат'); if (hb.length) G.push(['Для хобі', hb]);
  if (days > 1) G.push(['Ночівля', ['Намет або бронь житла', 'Спальник', 'Каремат', 'Пальник']]);
  return { h: P_(`Список для поїздки: ${md === 'walk' ? 'пішки' : MODES[md].name.toLowerCase()}, ${days > 1 ? 'з ночівлею' : 'на день'}${hob.length ? ', ' + hob.map(h => HOB[h].name.toLowerCase()).join(', ') : ''}.`) + G.map(([t2, its]) => `<p class="pk-h">${esc(t2)}</p><div class="chips">${its.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>`).join('') + P_('<span class="sm m">У кожному маршруті є такий самий список із галочками, який враховує погоду погодинно.</span>'), chips: ['Для велосипеда', 'З ночівлею', 'Для грибів', 'Скільки води взяти?'] };
};
H.food = e => {
  const w = HWX && wxDayOf((e.days || [day0()])[0]); const o = { mode: e.mode || S.profile.mode || 'bike', walk: !!e.walk, hours: e.hours || (e.km ? Math.max(1, Math.round(e.km / ((MODES[e.walk ? 'car' : (e.mode || S.profile.mode || 'bike')] || MODES.bike).v.asphalt * (e.walk ? 0.06 : 1)) + 0.5)) : e.weekend ? 8 : 5), people: e.people || 1, temp: e.temp != null ? e.temp : w ? Math.round(w.tmax) : seasonT(MONTH) };
  const c = waterCalc(o); CTX.calc = o;
  const kq = /калор|ккал|їжі|їсти|перекус|харч|поїсти/.test(e._t || '');
  if (kq) return { h: P_(`На ${c.hours} ${plural(c.hours, 'годину', 'години', 'годин')} ${c.act === 'bike' ? 'на велосипеді' : c.act === 'walk' ? 'пішки' : 'в дорозі з прогулянками'} витратиш на перекуси близько <b>${kmW(c.kcal)} ккал</b> на людину${c.people > 1 ? `, разом ${kmW(c.kcal * c.people)}` : ''}, без основних прийомів їжі. Води ${String(c.per).replace('.', ',')} л на людину. Підлаштуй цифри нижче:`) + calcHtml(o, 'ac-calc-' + Date.now().toString(36)), calc: o, chips: ['Скільки води на 5 годин?', 'Що взяти з собою?'] };
  return { h: P_(`На ${c.hours} ${plural(c.hours, 'годину', 'години', 'годин')} ${c.act === 'bike' ? 'на велосипеді' : c.act === 'walk' ? 'пішки' : 'в дорозі з прогулянками'} при ${Math.round(c.temp)}° бери близько <b>${String(c.per).replace('.', ',')} л</b> води на людину${c.people > 1 ? `, разом ${String(c.total).replace('.', ',')} л` : ''}. Підлаштуй цифри нижче:`) + calcHtml(o, 'ac-calc-' + Date.now().toString(36)), calc: o, chips: ['Нас троє на 8 годин', 'Пішки 4 години в спеку', 'Що взяти з собою?'] };
};
const SAFE = [
  [/кліщ/, 'Кліщі', 'Довгі рукави й штани, заправлені в шкарпетки, репелент на одяг. Після лісу оглянь тіло, особливо пахви, коліна, шию. Кліща витягуй пінцетом обертальним рухом, місце продезінфікуй. Якщо з’явилася червона пляма, що росте, або температура, звернись до лікаря.'],
  [/гроз|блискав/, 'Гроза', 'Злізь з велосипеда, відійди від окремих дерев, щогл і води. У лісі стань серед невисоких дерев, у полі присядь у низині, ноги разом. Не ховайся під самотнім деревом. На полонині спускайся вниз заздалегідь, грози в горах частіше після обіду.'],
  [/загубив|заблук|заблуд|не знаю де/, 'Загубився', 'Зупинись і не біжи. Відкрий мапу: синя точка покаже, де ти, навіть без інтернету, якщо мапа збережена. Кнопка «Додому» на мапі побудує шлях назад. Якщо батарея сідає, увімкни енергозбереження. У небезпеці дзвони 112 і назви орієнтири.'],
  [/змі|гадюк|укус/, 'Змії', 'Гадюки трапляються на болотах і вирубках. Дивись під ноги, ходи у високому взутті. Якщо вкусила: не розрізай і не відсмоктуй рану, не накладай джгут, знерухом кінцівку й одразу дзвони 103 чи 112.'],
  [/кабан|вовк|ведмід|звір/, 'Дикі звірі', 'Звірі зазвичай уникають людей. Побачив кабана, особливо з малими, спокійно відійди назад і не повертайся спиною бігом. Не підходь до тварин, які поводяться дивно: це може бути сказ.'],
  [/мін|розтяжк|вибухо|снаряд/, 'Вибухонебезпечні предмети', 'Біля кордону з Білоруссю можуть бути мінні загородження й заборони на відвідування лісів. Не сходь із доріг і стежок, не чіпай підозрілі предмети, позначені зони обходь. Знайшов щось підозріле, відійди тим самим шляхом і дзвони 101 або 112.'],
  [/переохол|мерзн|замерз|холодно|обмор/, 'Холод', 'Одягайся шарами, тримай одяг сухим, пий тепле. Тремтіння, що не минає, сплутаність і сонливість означають переохолодження: зігрій людину й клич допомогу 112. Біла тверда шкіра на пальцях чи щоках означає обмороження: зігрівай поступово теплом тіла чи теплою, не гарячою водою, не розтирай снігом.'],
  [/тепловий|спек|перегрі|сонячний удар/, 'Спека', 'Виїжджай зранку, пий потроху щопівгодини, головний убір обов’язково. Головний біль, нудота й слабкість у спеку означають, що треба в тінь, розстебнутися й пити. Якщо гірше, дзвони 103.'],
  [/тоне|тонути|потопа|втопи/, 'На воді', 'Не купайся сам і не запливай далеко. Тоне людина: кличте 112 і кидайте щось плавуче, не пливіть до неї, якщо не вмієте рятувати.'],
  [/отру/, 'Отруєння', 'Нудота, блювання, біль у животі після грибів чи ягід: одразу 103 або 112, навіть якщо полегшало. Збережи залишки їжі для лікарів.'],
  [/собак|пес(\s|$)|пси(\s|$)/, 'Собаки', 'На велосипеді не тікай від собаки, а зупинись і стань так, щоб велосипед був між вами. Говори спокійно й твердо, не дивись їй прямо в очі, відходь повільно. Допомагає вода з пляшки в морду або свисток. Укусила: промий рану водою з милом 10 хвилин і звернись до травмпункту через ризик сказу.'],
  [/номер|рятувальн|екстрен|дснс|поліці|куди дзвон/, 'Екстрені номери', 'Єдиний номер 112 працює навіть без сім-картки й без коштів. Рятувальники ДСНС 101, поліція 102, швидка 103, газова служба 104.'],
  [/травм|кровотеч|аптечк|перш.*допомог|переломи|розтягн/, 'Перша допомога', 'Сильна кровотеча: тисни на рану чистою тканиною й клич 112. Підозра на перелом: не рухай кінцівку. В аптечку поклади бинти, пластирі, антисептик, знеболювальне, свої ліки й термоковдру.']
];
H.safety = e => { const f = SAFE.filter(([rx]) => rx.test(e._t)).slice(0, 2); if (!f.length) return { h: P_('Про безпеку можу підказати: кліщі, гроза, загубився, змії, дикі звірі, вибухонебезпечні предмети, холод, спека, вода, перша допомога. Що саме?') + P_('У небезпеці завжди дзвони <b>112</b>.'), chips: ['Кліщі', 'Гроза в лісі', 'Загубився', 'Аптечка'] };
  return { h: f.map(([, t2, x]) => `<p><b>${t2}.</b> ${esc(x)}</p>`).join('') + P_('Екстрений номер <b>112</b>, швидка <b>103</b>.'), chips: ['Що в аптечку?', 'Дорога додому', 'Безпечна поїздка'] }; };
H.stats = () => {
  const ts = trackStats(); const v = Object.keys(S.visited).filter(id => getP(id)).length; const got = BADGES.filter(b => S.badges && S.badges[b.id]).length; const next = BADGES.filter(b => !(S.badges && S.badges[b.id])).map(b => ({ b, p: (([c, g]) => c / g)(b.f()) })).sort((a, b) => b.p - a.p)[0];
  return { h: `<div class="ac-stat"><div><b>${kmW(S.stats.km)}</b><span>км усього</span></div><div><b>${S.tracks.length}</b><span>треків</span></div><div><b>${v}</b><span>штампів</span></div><div><b>${got}/${BADGES.length}</b><span>нагород</span></div></div>` +
    P_(`За ${MONTHS_N[MONTH - 1].toLowerCase()} у треках ${ts.km < 10 ? ts.km.toFixed(1).replace('.', ',') : Math.round(ts.km)} км.${next ? ` Найближча нагорода: «${esc(next.b.t)}», ${esc(next.b.d.toLowerCase())}.` : ''}`) + btn('Відкрити паспорт', 'go:passport', 'stamp'), chips: ['Як записати трек?', 'Готові маршрути'] };
};
H.saved = () => { const sv = S.saved.slice(0, 4); const fv = S.favs.map(getP).filter(Boolean).slice(0, 3);
  if (!sv.length && !fv.length) return { h: P_('Поки нічого не збережено. Маршрут зберігай кнопкою з закладкою вгорі, а місце серцем на його сторінці.'), chips: ['Готові маршрути', 'Куди поїхати?'] };
  return { h: (sv.length ? P_('Збережені маршрути:') + `<div class="ac-list">${sv.map(r => routeItem(r).replace('data-open=', 'data-sv=')).join('')}</div>` : '') + (fv.length ? P_('Хочу туди:') + placeCards(fv) : ''), chips: ['Погода на вихідні', 'Що взяти з собою?'] }; };
H.help_track = e => { if (/почни|запиши|увімкни|старт|запуст/.test(e._t)) { return { h: P_('Вмикаю запис треку на мапі. Тримай екран увімкненим: у браузері запис у фоні зупиняється.'), act: 'rec' }; }
  return { h: P_('На вкладці «Мапа» натисни «Записати трек». Точність зазвичай 3–5 метрів, на відкритому місці краща. Тримай екран увімкненим. Після зупинки трек зберігається в паспорті, його можна вивантажити в GPX.'), chips: ['Почни запис', 'Мої кілометри', 'Що таке GPX?'] }; };
H.help_offline = async () => { const s = await tileStats(); return { h: (s && s.n ? P_(`Зараз у телефоні збережено ${kmW(s.n)} ${plural(s.n, 'фрагмент', 'фрагменти', 'фрагментів')} мапи.`) : '') + P_('Без інтернету працює все, що вже є в телефоні: збережені маршрути, паспорт, записи, грибні місця, запис треку і я. Мапа показує лише ті ділянки, які ти вже переглядав з інтернетом, тож перед поїздкою наблизь і прогорни маршрут удома.') + P_('Погода, фото й нові місця з OpenStreetMap потребують мережі.'), chips: ['Скільки мапи збережено?', 'Готові маршрути'] }; };
H.help_voice = e => {
  const t = (e && e._t) || '';
  if (/вимк|без голос|замовк|тихо/.test(t) && /голос|підказ|замовк|тихо/.test(t)) { S.voiceOn = false; save(); return { h: P_('Вимкнув голосові підказки в дорозі, вони лишаться на екрані. Щоб я не читав відповіді тут уголос, кнопка з динаміком угорі.'), chips: ['Увімкни голос', 'Готові маршрути'] }; }
  if (/увімк|включ/.test(t) && /голос|підказ/.test(t)) { S.voiceOn = true; save(); return { h: P_(canSpeak() ? 'Увімкнув голосові підказки в дорозі.' : 'Увімкнув голосові підказки, але в цьому застосунку синтез мовлення недоступний: підказки будуть на екрані й вібрацією. У Chrome голос працює.') + (canSpeak() ? btn('Перевірити голос', 'voicetest', 'vol') : ''), chips: ['Вимкни голос', 'Дорога додому'] }; }
  return H.help_voice0();
};
H.help_voice0 = () => ({ h: P_('Відкрий маршрут і натисни «Вести голосом». Я скажу, скільки до наступної точки, де повернути, якщо доріг уже завантажено, попереджу, якщо з’їдеш з лінії, і нагадаю про захід сонця. Запис треку вмикається сам.') + P_(`${!canSpeak() ? 'У цьому застосунку синтез мовлення недоступний, підказки будуть на екрані й вібрацією. У браузері Chrome голос працює.' : window.hasUkVoice() ? 'Український голос у телефоні є.' : 'Українського голосу в телефоні не знайшов, тож говоритиму голосом за замовчуванням. Його можна додати в налаштуваннях Android.'}`) + (canSpeak() ? btn('Перевірити голос', 'voicetest', 'vol') : ''), chips: ['Дорога додому', 'Готові маршрути'] });
H.gohome = () => ({ h: P_(`Будую дорогу додому до ${esc(homeName())}. Якщо дозволиш геолокацію, покажу лінію на мапі й зможу вести голосом.`), act: 'home' });
H.theme = e => { const want = /світл|денн/.test(e._t) ? false : /темн|нічн/.test(e._t) ? true : !S.dark; if (want !== !!S.dark) $('#b-night').click(); return { h: P_(want ? 'Увімкнув темну тему.' : 'Увімкнув світлу тему.') + (want ? P_('Червоне світло для зір вмикається окремо в режимі «Зорі».') : ''), chips: ['Режим «Зорі»'] }; };
H.open = e => { const t = e._t; const m = [[/мап|карт/, 'map', 'мапу'], [/паспорт/, 'passport', 'паспорт'], [/профіл|налаштуван/, 'profile', 'профіль'], [/місц/, 'places', 'місця'], [/ідеї|ідей/, 'ideas', 'ідеї'], [/головн/, 'home', 'головну'], [/план|маршрут/, 'plan', 'планувальник'], [/готов/, 'routes', 'готові маршрути']].find(([rx]) => rx.test(t));
  if (!m) return { h: P_('Що відкрити: мапу, місця, паспорт, профіль чи готові маршрути?'), chips: ['Відкрий мапу', 'Відкрий паспорт', 'Готові маршрути'] };
  return { h: P_(`Відкриваю ${m[2]}.`), act: 'go:' + m[1] }; };
H.spot = e => { if (/додай|постав|запам|збережи|тут|познач|нове/.test(e._t)) return { h: P_('Ставлю грибне місце там, де ти зараз. Воно збережеться тільки в телефоні.'), act: 'spot' };
  return { h: P_(`Твоїх грибних місць: ${S.spots.length}. Додай нове кнопкою «Я тут» у режимі «Гриби» або утримай палець на мапі.`) + (S.spots.length ? `<div class="ac-list">${S.spots.slice(0, 4).map(s => `<button class="item press" data-spot="${s.id}"><span class="th" style="background:linear-gradient(150deg,#d39a4a,#7a4510)">${I('mushroom', 1.6)}</span><span class="tx"><b>${esc(s.name)}</b><span class="m sm">${esc(s.kinds.join(', ') || 'без позначок')}</span></span></button>`).join('')}</div>` : ''), chips: ['Додай грибне місце тут', 'Режим «Гриби»'] }; };
H.home_set = e => {
  const c = e && (e.at || e.city); const t = (e && e._t) || '';
  if (c && ST[c] && /змін|постав|встанов|живу|зроби|переключ/.test(t)) { S.profile.home = c; if (!S.homePt) F.from = c; save(); try { renderHome(); } catch (x) {} return { h: P_(S.homePt ? `Місто за замовчуванням тепер ${esc(ST[c].name)}. Але на мапі стоїть твоя мітка дому, і маршрути будуються від неї. Прибрати її можна на мапі кнопкою «Мій дім».` : `Готово: тепер маршрути, погода й відстані рахуються від ${esc(ST[c].gen)}. Точну мітку дому можна поставити на мапі кнопкою «Мій дім».`), chips: ['Куди поїхати?', 'Погода на вихідні'] }; }
  return H.home_set0();
};
H.home_set0 = () => ({ h: P_(`Зараз маршрути будуються від ${esc(homeName())}. Щоб поставити точну мітку дому, відкрий мапу й натисни «Мій дім», потім торкнись мапи. Місто за замовчуванням змінюється в профілі.`) + btn('Поставити дім на мапі', 'sethome', 'home'), chips: ['Відкрий профіль'] });
H.gpx = () => ({ h: P_('GPX — файл маршруту чи треку, який відкривають OsmAnd, Organic Maps, Locus і Garmin. Кнопка «GPX» є внизу кожного маршруту, а для треків у паспорті біля кожного запису.'), chips: ['Як записати трек?', 'Мої маршрути'] });
H.privacy = () => ({ h: P_('Усе твоє зберігається тільки в цьому телефоні: маршрути, треки, записи, грибні місця, розмова зі мною. Нічого нікуди не надсилається. В інтернет іде лише запит координат для погоди, мапи, доріг і фото, без імені й без історії.') + P_('Стерти все можна в профілі.'), chips: ['Відкрий профіль'] });
H.photos = () => ({ h: P_('Фото місць беру з Вікіпедії, Вікіданих і Wikimedia Commons, тварин і гриби з iNaturalist, лише з вільними ліцензіями й підписом автора. Де фото немає, стоїть ілюстрація з написом. Фото завантажуються з інтернету.'), chips: ['Що поруч?'] });
H.bike = e => (/зламав|поломк|ремонт|порвав|лопну|спуст|прокол/.test((e && e._t) || '') ? { h: P_('Якщо зламався велосипед далеко від дому:') + `<ul class="ac-ul"><li>прокол: зніми колесо, знайди причину пальцями всередині покришки, постав нову камеру або латку</li><li>порвався ланцюг: вижимка ланцюга й замок, або укороти й їдь на одній передачі</li><li>погнуте колесо: послаб гальмо, щоб не терло, і їдь обережно</li><li>не лагодиться: кнопка «Додому» на мапі покаже відстань, далі таксі, автобус або знайомі</li></ul>` + P_('У сумці завжди май камеру, латки, насос, мультитул і пару стяжок.'), chips: ['Дорога додому', 'Що взяти на велосипед?'] } : H.bike0());
H.bike0 = () => ({ h: P_('Перед поїздкою: накачай шини до тиску, що вказаний на боковині, перевір гальма й змасти ланцюг. У сумку: камера, латки, насос, мультитул.') + P_('Для ґрунтовок і піску тримай тиск ближче до нижньої межі, для асфальту до верхньої. Прокол у дорозі: зніми колесо, знайди причину пальцями всередині покришки, тоді став нову камеру.'), chips: ['Що взяти на велосипед?', 'Велосипедні маршрути'] });
H.region = e => { const reg = e.region || 'volyn'; const name = { volyn: 'Волинь', zak: 'Закарпаття', centre: 'Рівненщина' }[reg]; const pl = D.places.filter(p => p.region === reg).filter(inSeason).slice(0, 3); const rr = pickReady({ region: reg }, 2);
  const intro = { volyn: 'Озера Шацька, поліські ліси з грибами й ягодами, замки Луцька й Олики, тихі ґрунтові дороги для велосипеда.', zak: 'Полонини й водоспади, Синевир, замки, терми Берегового, найвищі вершини України.', centre: 'Замки й фортеці Дубна, Острога й Тараканова, Тунель кохання біля Клевані.' }[reg];
  return { h: P_(`<b>${name}.</b> ${intro}`) + (pl.length ? P_('Зараз у сезоні:') + placeCards(pl) : '') + (rr.length ? P_('Готові маршрути:') + readyCards(rr) : ''), chips: ['Погода там', 'Куди поїхати?'] }; };
H.tip = () => { const list = TIPS[MONTH] || []; const t = list[Math.floor(Math.random() * list.length)]; const rr = pickReady({}, 2); const w = HWX && wxDayOf(nextWeekend().sat);
  return { h: (t ? `<p><b>${esc(t[0])}.</b> ${esc(t[1])}</p>` : '') + (w ? P_(`На суботу ${Math.round(w.tmin)}…${Math.round(w.tmax)}°, ${rideVerdict(w).t.toLowerCase()}.`) : '') + P_('Кілька ідей на вихідні:') + readyCards(rr) + btn('Ідеї зі свайпами', 'go:ideas', 'spark'), chips: ['Ще порада', 'Куди поїхати?', 'Погода на вихідні'] }; };
H.more = () => { if (CTX.last && CTX.more) { CTX.page = (CTX.page || 0) + 1; return run(CTX.last, Object.assign({}, CTX.ent, { _t: CTX.ent._t || '', _T: CTX.ent._T || [] }), true); } if (CTX.last === 'joke') return H.joke(); if (CTX.last === 'tip') return H.tip(); return { h: P_(CTX.last ? 'Більше варіантів на це запитання не маю. Спробуй уточнити або обери інше:' : 'Що саме показати ще?'), chips: ['Готові маршрути', 'Цікаві місця поруч', 'Куди поїхати?'] }; };
H.fallback = (e, top) => {
  const DY = { weather: 'Погода на вихідні', plan: 'Куди поїхати?', ready: 'Готові маршрути', places: 'Цікаві місця поруч', season: 'Що зараз у сезоні?', mushrooms: 'Гриби', fishing: 'Риболовля', pack: 'Що взяти з собою?', food: 'Скільки води взяти?', safety: 'Безпека в лісі', sun: 'Коли захід сонця?', stars: 'Зорі й Місяць', stats: 'Моя статистика' };
  const sug = top.filter(x => DY[x.id]).slice(0, 2).map(x => DY[x.id]);
  if (e.place) return H.placeInfo(e);
  if (e.hob && e.hob.length) return H.plan(e);
  return { h: P_(sug.length ? 'Не до кінця зрозумів. Ти мав на увазі одне з цього?' : 'Не зрозумів запитання. Я знаю про погоду, маршрути, місця, сезони, гриби, рибу, безпеку й речі в дорогу. Спробуй сказати інакше або обери:'), chips: sug.concat(['Куди поїхати?', 'Погода на вихідні', 'Що ти вмієш?']).slice(0, 4) };
};
H.yes = () => { const o = CTX.offer; CTX.offer = null; if (o === 'plan') return { h: P_('Складаю маршрут.'), act: 'plan' }; if (o === 'rec') return { h: P_('Вмикаю запис треку.'), act: 'rec' }; return { h: P_('Добре! Що саме зробити: скласти маршрут, показати погоду чи готові маршрути?'), chips: ['Скласти маршрут', 'Погода на вихідні', 'Готові маршрути'] }; };
H.no = () => { CTX.offer = null; return { h: P_('Добре. Якщо щось знадобиться, питай.'), chips: ['Що ти вмієш?'] }; };

/* ---------- маршрутизація запиту ---------- */
const FOLLOW = new Set(['weather', 'sun', 'distance', 'pack', 'food', 'places', 'ready', 'plan', 'mushrooms', 'fishing', 'berries', 'season', 'stars']);
async function run(id, e, keepPage) {
  if (!keepPage) CTX.page = 0;
  const offer0 = CTX.offer; if (id !== 'more') CTX.offer = null; if (id === 'yes' || id === 'no') CTX.offer = offer0;
  if (id !== 'more' && id !== 'yes' && id !== 'no') { const keep = CTX.ent.place; CTX.last = id; CTX.ent = Object.assign({}, e); if (!CTX.ent.place && keep) CTX.ent.place = keep; }
  const fn = H[id] || H.fallback; return await fn(e, []);
}
async function answer(text) {
  const t = norm(text); const T = toks(t); if (!T.length) return null;
  const e = ents(t, T); e._t = t; e._T = T;
  if (/дощ|парасол|опад|мокро/.test(t)) e.rainQ = true;
  let top = classify(t, T);
  if (/(^|\s)(там|туди|тут же|першого|першому|перше|нього|неї|цього місця)(\s|$)/.test(t) && !e.place && CTX.ent.place) e.place = CTX.ent.place;
  const unknownName = !e.place && !e.at && !e.city && /(скільки|далеко|відстан|доїхат|дістат|розкажи|що таке|що за)/.test(t) && T.filter(w => w.length >= 5 && !classify(w, [w]).length && !/скільки|далеко|їхати|кілометр|розкажи|відстань|дістатися|доїхати|звідси|можна|треба|машиною|велосипедом|автомобілем|пішки/.test(w)).length > 0;
  /* уточнення: місце + «погода»/«скільки» уже враховано; короткі доповнення до попереднього */
  const best = top[0];
  const prepFollow = (!best || best.s < 2.5) && T.length <= 3 && /^(з|для|на|в|у|без|а)$/.test(T[0] || '') && ['pack', 'food', 'weather', 'sun', 'ready', 'distance'].includes(CTX.last);
  if (prepFollow) return run(CTX.last, Object.assign({}, CTX.ent, pickNew(e), { _t: t, _T: T, rainQ: e.rainQ }));
  const followish = T.length <= 4 && /^(а|і|ну|ще|та)$/.test(T[0] || '');
  if (followish && CTX.last && FOLLOW.has(CTX.last) && (!best || best.s < 2.5 || best.id === 'more')) {
    if (best && best.id === 'more') return H.more() || run(CTX.last, Object.assign({}, CTX.ent, e, pickNew(e)));
    return run(CTX.last, Object.assign({}, CTX.ent, pickNew(e), { _t: t, _T: T, rainQ: e.rainQ }));
  }
  if (!best || best.s < 1) {
    if (e.place && e.city) return run('distance', e);
    if (e.place) return run('placeInfo', e);
    if (unknownName) return { h: P_('Не знайшов такого місця в базі. Спробуй іншу назву або знайди його на мапі.'), chips: ['Відкрий мапу', 'Цікаві місця поруч'] };
    const REL = { weather: ['days', 'city', 'at', 'place'], sun: ['days', 'city', 'at', 'place'], stars: ['days'], distance: ['mode', 'city', 'place'], food: ['people', 'hours', 'mode', 'temp', 'walk', 'km'], pack: ['mode', 'days', 'walk', 'nd'], plan: ['mode', 'days', 'diff', 'near', 'region', 'nd', 'walk', 'km', 'city'], ready: ['mode', 'diff', 'near', 'region', 'walk', 'km'], places: ['near', 'region', 'city', 'at'], mushrooms: ['month'], fishing: ['month'], berries: ['month'], season: ['month'] };
    if (CTX.last && FOLLOW.has(CTX.last) && (T.length <= 4 || followish) && (REL[CTX.last] || []).some(k => e[k] != null && !(Array.isArray(e[k]) && !e[k].length))) return run(CTX.last, Object.assign({}, CTX.ent, pickNew(e), { _t: t, _T: T }));
    if (e.place && e.city) return run('distance', e);
    if ((e.hours || e.people) && /вод|їж|пити|їсти|годин|калор|перекус/.test(t)) return run('food', e);
    if (/що (подивит|побачит|цікав)/.test(t) && (e.at || e.city)) return run('places', e);
    if (e.mode || e.region || (e.hob && e.hob.length) || e.walk || e.diff || e.nd || e.km) return run('plan', e);
    return H.fallback(e, top);
  }
  let id = best.id;
  /* розв'язання конфліктів */
  const has = x => top.some(y => y.id === x && y.s >= 1);
  if (id === 'more') { const r = H.more(); if (r) return r; }
  if (['greet', 'thanks', 'yes', 'no'].includes(id) && top[1] && top[1].s >= 2) id = top[1].id;
  if ((id === 'yes' || id === 'no') && T.length > 3) id = top[1] && top[1].s >= 1 ? top[1].id : 'fallback';
  const QW = /(^|\s)(коли|скільки|що таке|розкажи|сезон|чи можна|можна їсти|покажи|де |які|який|яка|як )/;
  const SKL = /сплан|(^|\s)склад(и|іть|ай|у|ання|ати)(\s|$)/;
  const wantTrip = (e.mode && !/скільки|далеко/.test(t)) || /хочу|поїх|з'їзд|зїзд|маршрут(?!и)|на \d+ дн|на день|на вихідн/.test(t) || SKL.test(t);
  if (/(^|\s)маршрути|колекці|добірк|каталог/.test(t) && !/збереж|мої/.test(t) && !SKL.test(t)) id = 'ready';
  else if (['places', 'swim', 'mushrooms', 'fishing', 'berries', 'camp', 'stars', 'region'].includes(id) && wantTrip && !QW.test(t)) id = 'plan';
  if (e.place && /скільки|далеко|відстан|доїхат|дістат|як доїхати/.test(t)) id = 'distance';
  else if (e.place && /розкажи|що таке|що за|що там|інформац|опиши/.test(t)) id = 'placeInfo';
  if (unknownName && (id === 'distance' || id === 'placeInfo' || id === 'places')) return { h: P_('Не знайшов такого місця в базі. Спробуй іншу назву або знайди його на мапі.'), chips: ['Відкрий мапу', 'Цікаві місця поруч'] };
  if ((e.hours || e.people) && /вод|їж|пити|їсти|калор|перекус|годин/.test(t) && !/погод/.test(t)) id = 'food';
  if (/гроз|блискав/.test(t) && /ліс|пол[еі]|що робити|сховат|безпе|гор/.test(t)) id = 'safety';
  if (/отру/.test(t) && (/гриб|поган/.test(t) || CTX.last === 'mushrooms')) id = 'mushrooms';
  if (id === 'season' && e.hob && e.hob.length === 1 && ['mushrooms', 'berries', 'fishing'].includes(e.hob[0])) id = e.hob[0];
  if ((id === 'mushrooms' || id === 'fishing' || id === 'berries' || id === 'swim') && has('plan') && /куди|поїха|маршрут|сплан|склад/.test(t)) id = 'plan';
  if (id === 'mushrooms' && /місц/.test(t) && /мо[їє]|грибн|додай|постав|збереж/.test(t)) id = 'spot';
  if (id === 'plan' && has('ready') && /готов|колекці|добірк|каталог/.test(t)) id = 'ready';
  if (id === 'places' && e.place && !TYPE_Q.some(([rx]) => rx.test(t))) id = 'placeInfo';
  if (id === 'places' && has('plan') && /куди|поїха|сплан/.test(t) && !/покажи|знайди|які|список/.test(t)) id = 'plan';
  if (id === 'weather' && has('sun') && /захід|схід|стемн|світан/.test(t)) id = 'sun';
  if (id === 'weather' && has('stars') && /зор|місяц|небо/.test(t) && !/дощ|температ|погод/.test(t)) id = 'stars';
  if (id === 'food' && has('pack') && /взяти|речі|спакув|рюкзак/.test(t) && !/скільки|калор|води/.test(t)) id = 'pack';
  if (id === 'distance' && !e.place && !CTX.ent.place && has('food')) id = 'food';
  if (id === 'region' && top.some(x => ['weather', 'plan', 'places'].includes(x.id) && x.s >= 1.5)) id = top.find(x => ['weather', 'plan', 'places'].includes(x.id) && x.s >= 1.5).id;
  if (id === 'safety' && has('mushrooms') && /отру|поган/.test(t)) id = 'mushrooms';
  if (id === 'theme' && !/тем|режим/.test(t)) id = top[1] ? top[1].id : 'fallback';
  if (id === 'joke' && /ще/.test(t)) id = 'joke';
  if (e.place && ['distance', 'weather', 'sun'].includes(id) === false && id === 'season') id = 'placeInfo';
  if (id === 'help_track' && has('stats') && /скільки|кілометр/.test(t)) id = 'stats';
  if (/зламав|поломк|ремонт|прокол|спусти|порвав/.test(t) && /велос|велик|колес|ланцюг|шин|камер/.test(t)) id = 'bike';
  if (/що (подивит|побачит|цікав)/.test(t) && (e.at || e.city) && !e.place && ['plan', 'places', 'fallback'].includes(id)) id = 'places';
  if (e.place && e.city && ['placeInfo', 'plan', 'places'].includes(id) && !/розкажи|що таке|що за/.test(t)) id = 'distance';
  if (id === 'ready' && e.place && /маршрут/.test(t)) id = 'ready';
  if (id === 'home_set' && e.place) id = 'home_set';
  return run(id, e);
}
function pickNew(e) { const o = {}; ['days', 'weekend', 'mode', 'walk', 'place', 'people', 'hours', 'temp', 'city', 'region', 'diff', 'near', 'month'].forEach(k => { if (e[k] !== undefined && e[k] !== null && !(Array.isArray(e[k]) && !e[k].length)) o[k] = e[k]; }); if (e.hob && e.hob.length) o.hob = e.hob; return o; }
window.askAnswer = answer; window.askNorm = norm; window.askEnts = (x) => { const t = norm(x); return ents(t, toks(t)); }; window.askClassify = x => { const t = norm(x); return classify(t, toks(t)); };

/* ---------- дії ---------- */
function doAct(a) {
  if (!a) return;
  if (a === 'plan') { const q = CTX.planText || ''; if (q) $('#wish').value = q; applyWish(); show('plan'); setTimeout(() => runPlan(), 250); return; }
  if (a.startsWith('force:')) { const id = a.slice(6); setForm({ force: id, wish: '' }); show('plan'); setTimeout(() => runPlan(), 250); return; }
  if (a.startsWith('go:')) { show(a.slice(3)); return; }
  if (a === 'routes') { window.openCollection(null); return; }
  if (a === 'rec') { show('map'); setTimeout(() => { if (!REC) startRec(); }, 350); return; }
  if (a === 'home') { setTimeout(() => goHome(), 200); return; }
  if (a === 'spot') { addSpotHere(); return; }
  if (a === 'sethome') { show('map'); setTimeout(setHomeMode, 400); return; }
  if (a === 'voicetest') { speak('Привіт! Через двісті метрів поверни праворуч.', true); return; }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (b) { vib(); doAct(b.dataset.act); return; }
  const sv = e.target.closest('[data-sv]'); if (sv) { const r = S.saved.find(x => x.id === sv.dataset.sv); if (r) { ROUTE = r; show('route'); } }
});

/* ---------- інтерфейс ---------- */
const CHIP_ACT = { 'Режим «Зорі»': () => openHobby('stars'), 'Режим «Гриби»': () => openHobby('mushrooms'), 'Режим «Риба»': () => openHobby('fishing'), 'Режим «Ягоди»': () => openHobby('berries'), 'Відкрий мапу': () => show('map'), 'Відкрий профіль': () => show('profile'), 'Відкрий паспорт': () => show('passport'), 'Безпечна поїздка': null, 'Скласти маршрут': () => doAct('plan') };
const strip2 = h => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('.ac-list,.ac-wxs,.ac-cal,.calc,.ac-btn,.ac-stat,.chips').forEach(x => x.remove()); return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
function bubble(m, anim) {
  const el = document.createElement('div'); el.className = 'msg ' + (m.w === 'u' ? 'me' : 'bot') + (anim && !RM ? ' in' : '');
  el.innerHTML = m.w === 'u' ? `<p>${esc(m.t)}</p>` : m.h;
  return el;
}
function renderChips(list) {
  const box = $('#ask-chips'); if (!box) return;
  box.innerHTML = (list || []).map(c => `<button type="button" class="chip press">${esc(c)}</button>`).join('');
  box.querySelectorAll('button').forEach(b => b.onclick = () => { vib(); const t = b.textContent; if (CHIP_ACT[t]) { CHIP_ACT[t](); return; } send(t); });
}
function scrollEnd() { const c = $('#chat'); if (!c) return; requestAnimationFrame(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: RM ? 'auto' : 'smooth' }); }); }
const INTRO = () => ({ w: 'b', h: `<p>Привіт${S.profile.name.trim() ? ', ' + esc(S.profile.name.trim()) : ''}! Я помічник «Вихідних». Підкажу погоду й захід сонця, куди поїхати, готові маршрути, сезон грибів і риби, що взяти й скільки води, що робити, якщо загубився.</p><p>Пиши як зручно: з помилками, скорочено, латиницею або голосом.</p>` });
const START_CHIPS = ['Куди поїхати на вихідні?', 'Погода на суботу', 'Що зараз у сезоні?', 'Готові маршрути на велосипеді', 'Скільки води на 5 годин?', 'Коли захід сонця?'];
function renderAsk() {
  $('#b-back5').innerHTML = I('back'); $('#ask-clr').innerHTML = I('trash'); $('#ask-mic').innerHTML = I('mic'); $('#ask-go').innerHTML = I('next'); $('#ask-spk').innerHTML = I(S.askSpeak ? 'vol' : 'volx');
  $('#ask-spk').setAttribute('aria-pressed', !!S.askSpeak); $('#ask-spk').setAttribute('aria-label', S.askSpeak ? 'Не читати відповіді вголос' : 'Читати відповіді вголос');
  const c = $('#chat'); c.innerHTML = '';
  const list = S.chat.length ? S.chat : [INTRO()];
  list.forEach(m => c.appendChild(bubble(m, false)));
  fillThumbs(c);
  renderChips(S.chat.length ? (S.chatChips || START_CHIPS.slice(0, 4)) : START_CHIPS);
  scrollEnd();
}
window.renderAsk = renderAsk;
let busy = false;
async function send(text) {
  text = String(text || '').trim().slice(0, 300); if (!text || busy) return; busy = true;
  const c = $('#chat'); if (!S.chat.length) S.chat.push(INTRO());
  const um = { w: 'u', t: text }; S.chat.push(um); c.appendChild(bubble(um, true));
  $('#ask-q').value = ''; renderChips([]);
  const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.innerHTML = '<span></span><span></span><span></span>'; c.appendChild(typing); scrollEnd();
  let r = null; const t0 = Date.now();
  try { r = await answer(text); } catch (err) { r = null; }
  if (!r) r = H.fallback({ _t: norm(text), _T: toks(norm(text)) }, []);
  await new Promise(res => setTimeout(res, Math.max(0, (RM ? 120 : 450) - (Date.now() - t0))));
  typing.remove();
  const bm = { w: 'b', h: r.h }; const el = bubble(bm, true); c.appendChild(el);
  if (r.calc) { const box = el.querySelector('.calc'); if (box) wireCalc(box, r.calc); }
  fillThumbs(el); reveal(el.querySelector('.ac-list'));
  const store = Object.assign({}, bm); if (/class="calc"/.test(bm.h)) { const d = document.createElement('div'); d.innerHTML = bm.h; d.querySelectorAll('.calc').forEach(x => x.remove()); store.h = d.innerHTML; }
  S.chat.push(store); if (S.chat.length > 40) S.chat.splice(0, S.chat.length - 40);
  S.chatChips = r.chips || ['Що ти вмієш?']; S.askN = (S.askN || 0) + 1; save();
  renderChips(S.chatChips); scrollEnd(); busy = false;
  if (S.askSpeak) { try { speechSynthesis.cancel(); } catch (e) {} speak(strip2(r.h).slice(0, 400), true); }
  if (r.act) setTimeout(() => doAct(r.act), 650);
  if ((S.askN || 0) === 10) setTimeout(() => checkBadges(), 800);
}
window.askSend = send;
$('#ask-f').addEventListener('submit', e => { e.preventDefault(); send($('#ask-q').value); });
$('#ask-clr').onclick = () => { if (!S.chat.length) return; const bak = S.chat.slice(); S.chat = []; CTX = { last: null, ent: {}, offer: null, page: 0 }; save(); renderAsk(); toast('Розмову очищено', { label: 'Повернути', fn: () => { S.chat = bak; save(); renderAsk(); } }); };
$('#ask-spk').onclick = () => { S.askSpeak = !S.askSpeak; save(); vib(); if (!S.askSpeak && canSpeak()) speechSynthesis.cancel(); renderAsk(); toast(S.askSpeak ? (canSpeak() ? 'Читатиму відповіді вголос' : 'Голос у цьому застосунку недоступний') : 'Не читатиму вголос'); };
{
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, on = false;
  $('#ask-mic').onclick = () => {
    if (!SR) { toast('Голосове введення тут недоступне. Скористайся мікрофоном на клавіатурі телефону'); $('#ask-q').focus(); return; }
    if (on) { try { rec.stop(); } catch (e) {} return; }
    rec = new SR(); rec.lang = 'uk-UA'; rec.interimResults = true; rec.maxAlternatives = 1;
    rec.onstart = () => { on = true; $('#ask-mic').classList.add('on'); vib(); };
    rec.onresult = ev => { let txt = ''; let fin = false; for (const r of ev.results) { txt += r[0].transcript; if (r.isFinal) fin = true; } $('#ask-q').value = txt; if (fin) { try { rec.stop(); } catch (e) {} send(txt); } };
    rec.onerror = ev => { toast(ev.error === 'not-allowed' ? 'Дозволь доступ до мікрофона' : 'Не почув. Спробуй ще раз'); };
    rec.onend = () => { on = false; $('#ask-mic').classList.remove('on'); };
    try { rec.start(); } catch (e) { toast('Не вдалося ввімкнути мікрофон'); }
  };
}
})();
/* нові розділи з'являються одразу, навіть якщо застосунок уже відмалювався */
try { const h0 = location.hash.slice(1); if (VIEWS.includes(h0) && h0 !== cur) show(h0, false); else if (typeof cur !== 'undefined' && cur) show(cur, false); } catch (e) {}
