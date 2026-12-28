// Готові маршрути й колекції. Кілометри рахуються в застосунку за координатами, тож вони орієнтовні.
// Нові місця для маршрутів додаються в загальну добірку. Координати орієнтовні, перевіряй на місці.
(function () {
  const D = window.APP_DATA;
  const A = (o) => Object.assign({ months: [1,2,3,4,5,6,7,8,9,10,11,12], stay: 1.5, legal: [], access: 'asphalt' }, o);
  D.places.push(
    A({ id: 'zhydychyn', wiki: 'Жидичинський Свято-Миколаївський монастир', name: 'Жидичинський монастир', region: 'volyn', lat: 50.8097, lon: 25.3051, type: 'church', hobbies: ['history', 'views'], stay: 1,
      fact: 'Один із найдавніших монастирів Волині, на березі Стиру за 12 км від Луцька.', tip: 'Дорога з Луцька зручна для велосипеда, біля монастиря гарний вид на річку.' }),
    A({ id: 'pisochne', wiki: 'Пісочне озеро (Шацька селищна громада)', name: 'Озеро Пісочне', region: 'volyn', lat: 51.5708, lon: 23.9167, type: 'lake', hobbies: ['swim', 'fishing', 'camp'], months: [5,6,7,8,9], stay: 2.5, legal: ['reserve'],
      fact: 'Невелике озеро з піщаним дном поруч із Шацьком. Вода прогрівається раніше, ніж у Світязі.', tip: 'Влітку тут людно, тож на світанку найспокійніше.' }),
    A({ id: 'pulemetske', wiki: 'Пулемецьке озеро', name: 'Пулемецьке озеро', region: 'volyn', lat: 51.5231, lon: 23.738, type: 'lake', hobbies: ['swim', 'fishing', 'camp', 'stars'], months: [5,6,7,8,9], stay: 2.5, legal: ['border', 'reserve'], access: 'gravel',
      fact: 'Друге за розміром озеро Шацької групи, з широкими піщаними пляжами й соснами.', tip: 'Близько кордону: май паспорт і не сходь із доріг.' }),
    A({ id: 'klevan', wiki: 'Тунель кохання', name: 'Тунель кохання', region: 'centre', lat: 50.7509, lon: 26.0461, type: 'sight', hobbies: ['views', 'hike'], months: [4,5,6,7,8,9,10], stay: 1, best: { views: [5, 6] },
      fact: 'Зелений коридор із дерев над вузькоколійкою біля Клевані.', tip: 'Колією й досі ходить потяг: тримайся збоку й звільняй шлях.' }),
    A({ id: 'dubno', wiki: 'Дубенський замок', name: 'Дубенський замок', region: 'centre', lat: 50.4194, lon: 25.7483, type: 'castle', hobbies: ['history'], legal: ['fee'],
      fact: 'Замок князів Острозьких над Іквою з бастіонами й підземеллями.', tip: 'Усередині музей, у сезон бувають історичні фестивалі.' }),
    A({ id: 'tarakaniv', wiki: 'Форт-застава Дубно', name: 'Тараканівський форт', region: 'centre', lat: 50.3631, lon: 25.7161, type: 'castle', hobbies: ['history', 'views'], access: 'gravel', stay: 1.5, legal: ['danger'],
      fact: 'Покинутий форт XIX століття з довгими галереями. Улюблене місце фотографів.', tip: 'Руїни без огорожі: не лізь на стіни й у підземелля без провідника.' }),
    A({ id: 'ostroh', wiki: 'Острозький замок', name: 'Острозький замок', region: 'centre', lat: 50.3295, lon: 26.5163, type: 'castle', hobbies: ['history', 'views'], legal: ['fee'],
      fact: 'Родове гніздо князів Острозьких на високому пагорбі над Вілією.', tip: 'Поруч Острозька академія, варто пройтися містом.' }),
    A({ id: 'mezhyrich', wiki: 'Межиріцький монастир', name: 'Межиріцький монастир', region: 'centre', lat: 50.318, lon: 26.574, type: 'church', hobbies: ['history'], stay: 1,
      fact: 'Монастир-фортеця з мурами й вежами за кілька кілометрів від Острога.', tip: 'Діючий монастир: зважай на одяг і правила.' }),
    A({ id: 'plyasheva', wiki: 'Національний історико-меморіальний заповідник «Поле Берестецької битви»', name: 'Козацькі могили', region: 'centre', lat: 50.3492, lon: 25.1942, type: 'museum', hobbies: ['history'], legal: ['fee'],
      fact: 'Меморіальний заповідник на місці Берестецької битви 1651 року.', tip: 'Музей і церква на острові, закладай близько двох годин.' }),
    A({ id: 'kolky', wiki: 'Колки (селище)', name: 'Стир біля Колок', region: 'volyn', lat: 51.0967, lon: 25.678, type: 'river', hobbies: ['fishing', 'swim', 'camp'], months: [5,6,7,8,9,10], stay: 2.5, access: 'gravel', legal: ['spawn'],
      fact: 'Широкий Стир із піщаними берегами й заплавними луками.', tip: 'Навесні діє нерестова заборона, перевір дати перед риболовлею.' }),
    A({ id: 'st-miklosh', wiki: 'Чинадіївський замок', name: 'Замок Сент-Міклош', region: 'zak', lat: 48.4847, lon: 22.8308, type: 'castle', hobbies: ['history'], legal: ['fee'],
      fact: 'Замок-палац у Чинадієві з ровом і кутовими вежами.', tip: 'Невеликий, вистачить години.' })
  );

  D.collections = [
    { id: 'volyn-bike', name: 'Вело по Волині', sub: 'Рівні дороги, ліси й річки поруч', icon: 'bike', cover: 'zhydychyn' },
    { id: 'forest', name: 'Гриби й ліс', sub: 'Поліські бори для грибів і ягід', icon: 'mushroom', cover: 'tsuman' },
    { id: 'lakes', name: 'Озера й річки', sub: 'Купання, риба, піщані береги', icon: 'wave', cover: 'svityaz' },
    { id: 'castles', name: 'Замки й фортеці', sub: 'Підходять і взимку', icon: 'castle', cover: 'olyka' },
    { id: 'carpathians', name: 'Карпати', sub: 'Полонини, водоспади, перевали', icon: 'mountain', cover: 'synevyr' },
    { id: 'stars', name: 'Під зорями', sub: 'Темне небо й ночівля', icon: 'star', cover: 'runa' },
    { id: 'easy', name: 'Легкі, на пів дня', sub: 'Недалеко й без поспіху', icon: 'spark', cover: 'kolodiazhne' }
  ];

  const ALL = [1,2,3,4,5,6,7,8,9,10,11,12];
  D.routes = [
    { id: 'zhydychyn-ride', name: 'Луцьк — Жидичин уздовж Стиру', mode: 'bike', diff: 'easy', days: 1, from: 'lutsk', stops: ['zhydychyn', 'lutsk-castle'], hob: ['history', 'views'], dirt: 20, months: [4,5,6,7,8,9,10], col: ['volyn-bike', 'easy'],
      desc: 'Коротка поїздка до давнього монастиря над Стиром і назад до замку Любарта. Майже весь шлях асфальтом.', high: ['Монастир над Стиром', 'Замок Любарта', 'Майже весь асфальт'] },
    { id: 'olyka-klevan', name: 'Олика і Тунель кохання', mode: 'car', diff: 'easy', days: 1, from: 'lutsk', stops: ['olyka', 'klevan'], hob: ['history', 'views'], dirt: 10, months: [4,5,6,7,8,9,10], col: ['castles'],
      desc: 'Палац Радзивіллів в Олиці й зелений тунель над колією біля Клевані за один день. Найгарніше в травні й червні.', high: ['Замок Радзивіллів', 'Тунель кохання', 'Без ґрунтовок'] },
    { id: 'olyka-bike', name: 'Велосотка до Олики', mode: 'bike', diff: 'hard', days: 1, from: 'lutsk', stops: ['olyka'], hob: ['history'], dirt: 30, months: [5,6,7,8,9], col: ['volyn-bike'],
      desc: 'Близько сотні кілометрів туди й назад сільськими дорогами до замку в Олиці. Для тих, хто вже їздить по 60 км і більше.', high: ['Близько 100 км', 'Сільські дороги', 'Замок в Олиці'] },
    { id: 'shatsk-lakes-bike', name: 'Коло озер біля Шацька', mode: 'bike', diff: 'mid', days: 1, from: 'shatsk', stops: ['pisochne', 'svityaz', 'lutsymer', 'pulemetske'], hob: ['swim', 'views'], dirt: 45, months: [5,6,7,8,9], col: ['lakes', 'volyn-bike'],
      desc: 'Чотири озера Шацького нацпарку за день: Пісочне, Світязь, Люцимер і Пулемецьке. Лісові дороги з піском, тож краще ширші шини.', high: ['4 озера', 'Сосновий ліс', 'Пісок на дорогах'] },
    { id: 'svityaz-weekend', name: 'Вихідні на Світязі', mode: 'car', diff: 'easy', days: 2, from: 'lutsk', stops: ['svityaz', 'lutsymer'], hob: ['swim', 'camp', 'stars'], dirt: 10, months: [6,7,8], col: ['lakes', 'stars'],
      desc: 'Два дні біля найглибшого озера Волині: купання вдень і зорі вночі. Ночувати можна в кемпінгах нацпарку.', high: ['Купання', 'Ночівля в кемпінгу', 'Зорі над озером'] },
    { id: 'manevychi-forest-ride', name: 'Грибна петля навколо Маневичів', mode: 'bike', diff: 'mid', days: 1, from: 'manevychi', stops: ['manevychi-forest'], loop: 25, hob: ['mushrooms', 'berries', 'offroad'], dirt: 75, months: [6,7,8,9,10], col: ['forest', 'volyn-bike'],
      desc: 'Соснові й мішані ліси Полісся одразу за Маневичами: близько 25 км петлею лісовими дорогами по гриби й чорниці. Свої грибні місця можна позначати, вони лишаються тільки в тебе.', high: ['Ліс від порогу', 'Гриби й чорниці', 'Ґрунтові дороги'] },
    { id: 'kolky-styr', name: 'Стир біля Колок', mode: 'bike', diff: 'mid', days: 1, from: 'manevychi', stops: ['kolky'], hob: ['fishing', 'swim'], dirt: 45, months: [6,7,8,9], col: ['volyn-bike', 'lakes'],
      desc: 'Від Маневичів до широкого Стиру біля Колок і назад: піщані береги, риболовля й купання. Частина шляху ґрунтом.', high: ['Широкий Стир', 'Риба й купання', 'Частково ґрунт'] },
    { id: 'stokhid', name: 'До Стоходу з наметом', mode: 'car', diff: 'mid', days: 2, from: 'manevychi', stops: ['stokhid'], hob: ['fishing', 'camp', 'stars'], dirt: 45, months: [6,7,8,9], col: ['lakes', 'stars'],
      desc: 'Річка з сотнею рукавів і темним небом без засвітки. Ночівля з наметом і ранкова риболовля, тільки перевір правила рибалки на сезон.', high: ['Сотня рукавів', 'Темне небо', 'Намет біля води'] },
    { id: 'tsuman', name: 'Цуманська пуща по гриби', mode: 'car', diff: 'easy', days: 1, from: 'lutsk', stops: ['tsuman'], hob: ['mushrooms', 'berries', 'hike'], dirt: 50, months: [6,7,8,9,10], col: ['forest'],
      desc: 'Великий лісовий масив за годину від Луцька. Підходить для грибів і довгої прогулянки, але після дощу лісові дороги розкисають.', high: ['Великий ліс', 'Гриби', 'Довга прогулянка'] },
    { id: 'rivne-castles', name: 'Замки Рівненщини', mode: 'car', diff: 'mid', days: 2, from: 'rivne', stops: ['dubno', 'tarakaniv', 'ostroh', 'mezhyrich'], hob: ['history', 'views'], dirt: 10, months: ALL, col: ['castles'],
      desc: 'Дубно, таємничий Тараканівський форт, Острог і монастир у Межирічі за два дні. Підходить і взимку.', high: ['4 фортеці', 'Підземелля', 'Цілий рік'] },
    { id: 'berestechko', name: 'Козацькі могили і Дубно', mode: 'car', diff: 'easy', days: 1, from: 'lutsk', stops: ['plyasheva', 'dubno'], hob: ['history'], dirt: 10, months: ALL, col: ['castles'],
      desc: 'Меморіал на місці Берестецької битви 1651 року і замок у Дубні за один день від Луцька.', high: ['Історія', 'Музей на острові', 'Цілий рік'] },
    { id: 'kolodiazhne-bike', name: 'До садиби Лесі Українки', mode: 'bike', diff: 'easy', days: 1, from: 'kovel', stops: ['kolodiazhne'], hob: ['history'], dirt: 20, months: [4,5,6,7,8,9,10], col: ['volyn-bike', 'easy'],
      desc: 'Від Ковеля до Колодяжного, де минуло дитинство Лесі Українки. Недалеко й рівно, для неспішної прогулянки.', high: ['Музей-садиба', 'Рівна дорога', 'Недалеко'] },
    { id: 'volodymyr-zymne', name: 'Володимир і Зимне', mode: 'bike', diff: 'easy', days: 1, from: 'volodymyr', stops: ['volodymyr-cathedral', 'zymne'], hob: ['history', 'views'], dirt: 15, months: [4,5,6,7,8,9,10], col: ['volyn-bike', 'easy'],
      desc: 'Успенський собор у Володимирі й Зимненський монастир на пагорбі над Лугою. Коротко й мальовничо.', high: ['Собор XII ст.', 'Монастир на пагорбі', 'Коротко'] },
    { id: 'zak-castles', name: 'Замки Закарпаття', mode: 'car', diff: 'mid', days: 2, from: 'uzhhorod', stops: ['uzhhorod-castle', 'nevytske', 'palanok', 'st-miklosh'], hob: ['history', 'views'], dirt: 10, months: ALL, col: ['castles', 'carpathians'],
      desc: 'Ужгород, руїни Невицького замку в лісі, мукачівський Паланок і Сент-Міклош за два дні.', high: ['4 замки', 'Руїни в лісі', 'Цілий рік'] },
    { id: 'synevyr-shypit', name: 'Шипіт, Боржава і Синевир', mode: 'car', diff: 'mid', days: 2, from: 'mukachevo', stops: ['shypit', 'borzhava', 'synevyr'], hob: ['views', 'hike'], dirt: 30, months: [5,6,7,8,9,10], col: ['carpathians'],
      desc: 'Найвідоміший водоспад, полонина з краєвидами й «морське око» Карпат за два дні.', high: ['Водоспад', 'Полонина', 'Озеро Синевир'] },
    { id: 'borzhava-hike', name: 'Полонина Боржава пішки', mode: 'car', walk: true, diff: 'hard', days: 2, from: 'mukachevo', stops: ['borzhava'], hob: ['hike', 'views', 'stars', 'camp'], dirt: 40, months: [6,7,8,9], col: ['carpathians', 'stars'],
      desc: 'Доїхати авто до Пилипця, далі пішки по хребту з ночівлею під зорями. Набір висоти відчутний, потрібне трекінгове взуття.', high: ['Хребет', 'Ночівля в наметі', 'Чорниці'] },
    { id: 'narcissus-spring', name: 'Долина нарцисів і Колочава', mode: 'car', diff: 'easy', days: 1, from: 'khust', stops: ['narcissus', 'kolochava'], hob: ['views', 'history'], dirt: 10, months: [4,5], col: ['carpathians', 'easy'],
      desc: 'Цвітіння нарцисів біля Хуста наприкінці квітня й у травні, а потім село-музей Колочава.', high: ['Цвітіння весною', 'Село-музей', 'Легко'] },
    { id: 'petros-hike', name: 'Сходження на Петрос', mode: 'car', walk: true, diff: 'hard', days: 1, from: 'rakhiv', stops: ['petros'], hob: ['hike', 'views', 'berries'], dirt: 40, months: [6,7,8,9], col: ['carpathians'],
      desc: 'Одна з найвищих вершин Чорногори. Довгий підйом, виходь на світанку й стеж за грозами після обіду.', high: ['Понад 2000 м', 'Світанок', 'Тільки влітку'] },
    { id: 'berehove-warm', name: 'Термальні басейни Берегового', mode: 'car', diff: 'easy', days: 1, from: 'uzhhorod', stops: ['berehove', 'palanok'], hob: ['warm', 'history'], dirt: 0, months: ALL, col: ['easy', 'carpathians'],
      desc: 'Гаряча вода просто неба навіть узимку, а дорогою замок Паланок у Мукачеві.', high: ['Гаряча вода', 'Навіть узимку', 'Замок дорогою'] },
    { id: 'runa-stars', name: 'Ніч на полонині Руна', mode: 'jeep', diff: 'mid', days: 2, from: 'uzhhorod', stops: ['runa'], hob: ['stars', 'camp', 'views'], dirt: 75, months: [6,7,8,9], col: ['stars', 'carpathians'],
      desc: 'Вища полонина Вулканічних Карпат, куди веде розбита дорога. Темне небо й світанок над хмарами.', high: ['Над хмарами', 'Темне небо', 'Розбита дорога'] }
  ];
})();
