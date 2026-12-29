/* Вихідні: готові маршрути, світловий день, дощ по годинах, речі, їжа й вода,
   грибні місця, нагороди, поради сезону, голосові підказки, дорога додому, офлайн-мапа. */
'use strict';
(function () {
P.vol = '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'; P.volx = '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>';
if (!S.spots) S.spots = []; if (!S.packed) S.packed = {}; if (!S.readyDone) S.readyDone = []; if (S.voiceOn === undefined) S.voiceOn = true;
if (!Array.isArray(S.spots)) S.spots = []; if (!Array.isArray(S.readyDone)) S.readyDone = [];
S.spots = S.spots.filter(x => x && isFinite(x.lat) && isFinite(x.lon) && x.lat !== null && x.lon !== null).map(x => Object.assign(x, { lat: +x.lat, lon: +x.lon, id: String(x.id || 's' + Math.random().toString(36).slice(2, 8)), name: String(x.name || 'Місце'), kinds: Array.isArray(x.kinds) ? x.kinds : [], finds: Array.isArray(x.finds) ? x.finds : [] }));
if (!S.packed || typeof S.packed !== 'object' || Array.isArray(S.packed)) S.packed = {};

const tK = d => d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' });
const kmT = k => k < 1 ? `${Math.max(10, Math.round(k * 1000 / 10) * 10)} м` : `${k < 10 ? k.toFixed(1).replace(/\.0$/, '').replace('.', ',') : Math.round(k)} км`;
const kmSay = k => { if (k < 1) return `${Math.max(10, Math.round(k * 1000 / 50) * 50)} метрів`; const r = k < 10 ? Math.round(k * 10) / 10 : Math.round(k); return Number.isInteger(r) ? `${r} ${plural(r, 'кілометр', 'кілометри', 'кілометрів')}` : `${String(r).replace('.', ',')} кілометра`; };
window.kmT = kmT; window.tK = tK;

/* ---------- сонце: схід і захід (алгоритм NOAA/SunCalc) ---------- */
function sunTimes(date, lat, lng, h0deg) {
  const rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545;
  const toJ = d => d.valueOf() / dayMs - 0.5 + J1970, fromJ = j => new Date((j + 0.5 - J1970) * dayMs);
  const e = rad * 23.4397;
  const d = toJ(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)) - J2000;
  const lw = rad * -lng, phi = rad * lat;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
  const ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = rad * (357.5291 + 0.98560028 * ds);
  const C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const Lm = M + C + rad * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(Lm) * Math.sin(e));
  const Jnoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * Lm);
  const h0 = rad * (h0deg ?? -0.833);
  const cw = (Math.sin(h0) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  if (cw < -1 || cw > 1) return null;
  const w = Math.acos(cw);
  const Jset = J2000 + 0.0009 + (w + lw) / (2 * Math.PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * Lm);
  return { rise: fromJ(Jnoon - (Jset - Jnoon)), set: fromJ(Jset), noon: fromJ(Jnoon) };
}
window.sunTimes = sunTimes;
const hDec = d => { const p = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Kyiv' }).split(':'); return +p[0] + +p[1] / 60; };
const fmtHM = h => { const m = Math.round(h * 60); const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${hh} год${mm ? ' ' + mm + ' хв' : ''}` : `${mm} хв`; };
const clockOf = h => { const m = Math.round(((h % 24) + 24) % 24 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
window.hDec = hDec; window.clockOf = clockOf; window.fmtHM = fmtHM;

/* ---------- готові маршрути ---------- */
const RR = Object.fromEntries((D.routes || []).map(r => [r.id, r]));
const COL = Object.fromEntries((D.collections || []).map(c => [c.id, c]));
const DIFF = { easy: ['Легкий', '#6F7F35'], mid: ['Середній', '#B8862B'], hard: ['Складний', '#8E2F27'] };
window.RR = RR; window.COLL = COL; window.DIFF = DIFF;
function readyRoute(rr) {
  const r = { id: 'rr-' + rr.id, ready: rr.id, style: 'ready', name: rr.name, opts: { from: rr.from, days: rr.days, mode: rr.mode, dirt: rr.dirt ?? 30, hob: rr.hob.slice() },
    stops: rr.stops.filter(id => getP(id)).map(id => { const p = getP(id); const why = p.hobbies.filter(h => rr.hob.includes(h)); return { id, why: (why.length ? why : p.hobbies).slice(0, 3) }; }),
    warns: [], note: esc(rr.desc), created: Date.now(), real: false, geom: null, loop: rr.loop || 0 };
  recompute(r); return r;
}
const RST = {};
const rrStats = rr => RST[rr.id] || (RST[rr.id] = (() => { const r = readyRoute(rr); const tot = r.surf.asphalt + r.surf.gravel + r.surf.dirt || 1; return { km: r.km, drive: r.drive, ground: Math.round((r.surf.gravel + r.surf.dirt) / tot * 100), stay: r.stay }; })());
const rrSeason = rr => rr.months.includes(MONTH);
function openReady(id) {
  const rr = RR[id]; if (!rr) return;
  const saved = S.saved.find(x => x.ready === id);
  ROUTE = saved || readyRoute(rr); S.last = ROUTE; save(); vib(); show('route');
}
window.openReady = openReady; window.readyRoute = readyRoute; window.rrStats = rrStats;
const modeLabel = rr => rr.walk ? 'Авто й пішки' : (MODES[rr.mode] || MODES.car).name;
function rrCard(rr, big) {
  const st = rrStats(rr); const [dl, dc] = DIFF[rr.diff]; const cover = getP(rr.stops[0]);
  const badges = `<span class="tag wh rc-d" style="--dc:${dc}"><i></i>${dl}</span>${rrSeason(rr) ? '<span class="tag wh rc-s">У сезоні</span>' : `<span class="tag wh rc-s off">${esc(MONTHS_N[rr.months[0] - 1])}–${esc(MONTHS_N[rr.months[rr.months.length - 1] - 1].toLowerCase())}</span>`}`;
  return `<button class="rcard press" data-rr="${rr.id}">${cover ? photoBox(cover, big ? 170 : 150, badges) : ''}
    <span class="rc-b"><b>${esc(rr.name)}</b><span class="m sm">${esc(modeLabel(rr))} · від ${esc(ST[rr.from].gen)} · ${rr.days} ${plural(rr.days, 'день', 'дні', 'днів')}</span>
    <span class="rc-k"><span><b>≈${kmW(st.km)}</b> км</span><span><b>${esc(fmtH(st.drive))}</b> у дорозі</span><span><b>${st.ground}%</b> ґрунт</span></span>
    <span class="sm rc-t">${esc(rr.desc.split('. ')[0].replace(/\.$/, ''))}.</span></span></button>`;
}
window.rrCard = rrCard;
function colCard(c) {
  const n = D.routes.filter(r => r.col.includes(c.id)).length; const p = getP(c.cover);
  return `<button class="ccard press" data-col="${c.id}">${p ? photoBox(p, 0, `<span class="cc-ic">${I(c.icon, 2)}</span>`) : ''}<span class="cc-b"><b>${esc(c.name)}</b><span>${n} ${plural(n, 'маршрут', 'маршрути', 'маршрутів')}</span></span></button>`;
}
let rrF = 'all', rrCol = null;
function renderRoutes() {
  $('#b-back4').innerHTML = I('back');
  $('#rr-cols').innerHTML = D.collections.map(colCard).join('');
  const F2 = [['all', 'Усі'], ['near', 'Поруч'], ['season', 'У сезоні'], ['bike', 'Вело'], ['car', 'Авто'], ['walk', 'Пішки'], ['easy', 'Легкі'], ['mid', 'Середні'], ['hard', 'Складні']];
  $('#rr-f').innerHTML = (rrCol ? `<button class="chip on press" id="rr-colx" aria-pressed="true">${I(COL[rrCol].icon)}${esc(COL[rrCol].name)} ${I('x')}</button>` : '') + F2.map(([k, n]) => `<button class="chip press" data-rf="${k}" aria-pressed="${rrF === k}">${n}</button>`).join('');
  const home = homeRef();
  let list = D.routes.slice();
  if (rrCol) list = list.filter(r => r.col.includes(rrCol));
  const fs = { near: r => hav(home, ST[r.from]) < 130, season: rrSeason, bike: r => r.mode === 'bike', car: r => r.mode !== 'bike' && !r.walk, walk: r => !!r.walk, easy: r => r.diff === 'easy', mid: r => r.diff === 'mid', hard: r => r.diff === 'hard' };
  if (fs[rrF]) list = list.filter(fs[rrF]);
  list.sort((a, b) => (rrSeason(b) - rrSeason(a)) || (hav(home, ST[a.from]) - hav(home, ST[b.from])));
  $('#rr-n').textContent = `${list.length} ${plural(list.length, 'маршрут', 'маршрути', 'маршрутів')}${rrCol ? ' у колекції' : ''}`;
  $('#rr-list').innerHTML = list.length ? list.map(r => rrCard(r)).join('') : `<div class="card empty">Під ці умови маршрутів немає. Зніми фільтр або <button class="link" data-go="plan">склади свій</button>.</div>`;
  $$('#rr-f [data-rf]').forEach(b => b.onclick = () => { rrF = b.dataset.rf; vib(); renderRoutes(); });
  if ($('#rr-colx')) $('#rr-colx').onclick = () => { rrCol = null; vib(); renderRoutes(); };
  fillPhotos($('#v-routes')); reveal($('#rr-list'));
}
window.renderRoutes = renderRoutes;
window.openCollection = id => { rrCol = COL[id] ? id : null; rrF = 'all'; show('routes'); };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-rr]'); if (a) { e.preventDefault(); openReady(a.dataset.rr); return; }
  const c = e.target.closest('[data-col]'); if (c) { e.preventDefault(); vib(); window.openCollection(c.dataset.col); }
});

/* ---------- поради сезону ---------- */
const TIPS = {
  1: [['Квадрантиди 3–4 січня', 'Метеорний потік, найкраще видно після півночі подалі від міських вогнів.', 'stars'], ['Підмерзлі ґрунтовки', 'Морозом болотисті лісові дороги стають проїзними для велосипеда. Стеж лише за льодом.', 'offroad'], ['Терми Берегового', 'Гаряча вода просто неба працює і в мороз. Готовий маршрут є в каталозі.', 'warm'], ['Короткий день', 'Плануй повернення до 16:00 і бери ліхтарі навіть на денну поїздку.', '']],
  2: [['Прозоре зимове небо', 'Морозні ночі найчистіші для зір, а темніє рано.', 'stars'], ['Підготуй велосипед', 'Перед сезоном перевір ланцюг, гальма й покришки, поки є час.', ''], ['Тонкий лід', 'Не виходь на лід озер і річок, якщо не впевнений у його товщині.', 'fishing'], ['Замки взимку', 'Музеї й замки працюють цілий рік і не залежать від погоди.', 'history']],
  3: [['Перші квіти в лісі', 'Підсніжники й проліски під охороною: фотографуй, але не зривай.', 'views'], ['Розкислі ґрунтовки', 'Після танення снігу обирай асфальт і гравій, лісом буде важко.', 'offroad'], ['Кліщі прокидаються', 'Уже з +5 °C. Обробляй одяг репелентом і оглядайся після лісу.', 'hike']],
  4: [['Нерестова заборона', 'Зазвичай діє з квітня. Точні дати щороку оголошує рибоохорона області.', 'fishing'], ['Долина нарцисів', 'Під Хустом квітне наприкінці квітня і в травні.', 'views'], ['Обережно з ранніми грибами', 'Весняні гриби легко сплутати з отруйними. Якщо не впевнений, не бери.', 'mushrooms'], ['Ліриди 22 квітня', 'Невеликий, але гарний зорепад у другій половині ночі.', 'stars']],
  5: [['Тунель кохання', 'Найзеленіший у травні й червні. Готовий маршрут «Олика і Тунель кохання» в каталозі.', 'views'], ['Перша ночівля', 'Вечори вже теплі: час для першої ночі з наметом.', 'camp'], ['Кліщі найактивніші', 'Довгі рукави, репелент і огляд після прогулянки.', 'hike'], ['Грози після обіду', 'У травні гроза часто приходить після 14:00, стеж за прогнозом.', '']],
  6: [['Суниці на узліссях', 'Червень: найсолодші суниці на сонячних галявинах.', 'berries'], ['Перші білі й лисички', 'З’являються після теплих дощів у мішаних лісах.', 'mushrooms'], ['Найдовший день', 'Світла вистачить навіть на сотню кілометрів на велосипеді.', ''], ['Купайся безпечно', 'Лише в дозволених місцях і не сам.', 'swim']],
  7: [['Чорниці в борах', 'Поліські соснові ліси, липень і серпень.', 'berries'], ['Спека', 'Виїжджай о 6–7 ранку й бери більше води. Калькулятор води є в кожному маршруті.', ''], ['Без багаття', 'Улітку часто діє заборона на вогнища, бери пальник.', 'camp'], ['Карпатські грози', 'На полонині краще бути до 13:00, а потім спускатися.', 'hike']],
  8: [['Персеїди 12–13 серпня', 'Найкращий зорепад року. Їдь подалі від міста.', 'stars'], ['Пік білих грибів', 'Після дощів і теплих ночей. Позначай свої місця на мапі.', 'mushrooms'], ['Найтепліша вода', 'Світязь, Пісочне й Пулемецьке саме для купання.', 'swim'], ['Брусниці й малина', 'Друга половина серпня.', 'berries']],
  9: [['Грибний розпал', 'Білі, маслюки, а з кінця серпня й опеньки.', 'mushrooms'], ['Журавлина на болотах', 'Вересень і жовтень, тільки обережно на трясовині.', 'berries'], ['Бабине літо', 'Найкраща погода для довгих велопоїздок без спеки.', ''], ['Темніє раніше', 'Бери передній і задній ліхтарі.', '']],
  10: [['Золота осінь у Карпатах', 'Полонини й ліси в барвах, найгарніше в першій половині жовтня.', 'views'], ['Опеньки', 'Пні й повалені дерева, жовтень і листопад.', 'mushrooms'], ['Оріоніди 21 жовтня', 'Зорепад у другій половині ночі.', 'stars'], ['Мокре листя', 'На велосипеді гальмуй завчасно, особливо на спусках.', '']],
  11: [['Останні опеньки', 'Ще можна знайти до перших морозів.', 'mushrooms'], ['Багнюка на ґрунтовках', 'Краще асфальтові маршрути або ґрунт після морозу.', 'offroad'], ['Сезон замків', 'Час для історичних поїздок: каталог «Замки й фортеці».', 'history'], ['Ліхтарі обов’язкові', 'Темніє близько 16:00, світловідбивач на одязі теж допоможе.', '']],
  12: [['Геміниди 13–14 грудня', 'Один із найрясніших зорепадів року, видно ввечері й уночі.', 'stars'], ['Терми серед зими', 'Термальні басейни Берегового: гаряча вода на морозі.', 'warm'], ['Короткий день', 'Плануй повернення до 15:30–16:00 і бери ліхтарі.', ''], ['Замки в мороз', 'Замки Рівненщини й Закарпаття підходять для зимових вихідних.', 'history']]
};
window.TIPS = TIPS;
const MGEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
function tipOk(title) { const m = String(title).match(/(\d{1,2})(?:–(\d{1,2}))?\s+([а-яії]+)/); if (!m) return true; const mi = MGEN.indexOf(m[3]); if (mi < 0) return true; const d = new Date(); if (d.getMonth() !== mi) return true; return d.getDate() <= +(m[2] || m[1]) + 1; }
window.tipOk = tipOk;
let tipI = (new Date().getDate()) % 4;
function renderTip() {
  const el = $('#h-tip'); if (!el) return; const list = (TIPS[MONTH] || []).filter(x => tipOk(x[0])); if (!list.length) { el.innerHTML = ''; return; }
  const [t, d, h] = list[tipI % list.length];
  el.innerHTML = `<div class="tipc rv"><span class="tip-ic">${I(h && HOB[h] ? HOB[h].icon : 'spark', 2)}</span><div class="tip-b"><span class="sm tip-l">Порада на ${esc(MONTHS_N[MONTH - 1].toLowerCase())} · ${tipI % list.length + 1}/${list.length}</span><b>${esc(t)}</b><p class="sm">${esc(d)}</p></div><button class="ibtn press tip-n" aria-label="Наступна порада">${I('next')}</button></div>`;
  el.querySelector('.tip-n').onclick = e => { e.stopPropagation(); tipI++; vib(); renderTip(); };
  el.querySelector('.tipc').onclick = () => { if (h && typeof openHobby === 'function' && HMODE.some(x => x.id === h)) openHobby(h); };
}

/* ---------- світловий день у маршруті ---------- */
function tripPlan(r) {
  const perDay = (r.drive + r.stay) / r.opts.days;
  const dep = r.drive / r.opts.days > 4 ? 7 : r.drive / r.opts.days > 2.5 ? 8 : 9;
  return { dep, perDay, back: dep + perDay };
}
window.tripPlan = tripPlan;
function sunCard(r, stops) {
  const p = stops[0] || routeStart(r); const day = nextWeekend().sat;
  const s = sunTimes(day, p.lat, p.lon); if (!s) return '';
  const rise = hDec(s.rise), set = hDec(s.set); const tp = tripPlan(r);
  const span = [5, 22]; const pct = h => Math.max(0, Math.min(100, (h - span[0]) / (span[1] - span[0]) * 100));
  const late = tp.back - set; let msg, warn = false;
  if (tp.perDay > set - rise) { warn = true; msg = `На день виходить ${fmtHM(tp.perDay)}, а світла лише ${fmtHM(set - rise)}. Прибери зупинку або розбий поїздку на ${r.opts.days + 1} ${plural(r.opts.days + 1, 'день', 'дні', 'днів')}.`; }
  else if (late > 0.1) { warn = true; const need = set - tp.perDay; msg = `Якщо виїхати о ${clockOf(tp.dep)}, повернешся близько ${clockOf(tp.back)}, це на ${fmtHM(late)} після заходу. Виїжджай не пізніше ${clockOf(Math.max(rise, need))}${r.opts.mode === 'bike' ? ' і візьми передній та задній ліхтарі' : ''}.`; }
  else msg = `Виїзд о ${clockOf(tp.dep)}, повернення близько ${clockOf(tp.back)}. Запас світла ${fmtHM(set - tp.back)}.`;
  return `<div class="sec"><h2>Світловий день</h2><span class="m sm">${capF(DOW_F[day.getDay()])}</span></div>
   <div class="card sunc" id="r-sun"><div class="row sp"><span class="sun-v">${I('sun')} <b>${tK(s.rise)}</b><small>схід</small></span><span class="sun-v"><b>${fmtHM(set - rise)}</b><small>світла</small></span><span class="sun-v">${I('moon')} <b>${tK(s.set)}</b><small>захід</small></span></div>
   <div class="sunbar"><i class="sb-day" style="left:${pct(rise)}%;width:${pct(set) - pct(rise)}%"></i><i class="sb-trip ${warn ? 'late' : ''}" style="left:${pct(tp.dep)}%;width:${pct(tp.back) - pct(tp.dep)}%"></i><span style="left:0">5:00</span><span style="left:50%">13:30</span><span style="right:0">22:00</span></div>
   <div class="${warn ? 'warn' : 'okn'}">${I(warn ? 'alert' : 'sun')}<p class="sm">${msg}</p></div></div>`;
}

/* ---------- дощ по годинах уздовж маршруту ---------- */
const RAIN = {}; let CALC_O = null;
async function loadRain(r, stops) {
  const box = $('#r-rain'); if (!box) return;
  const day = nextWeekend().sat; const st = routeStart(r);
  const pts = [st, ...stops].filter(Boolean).slice(0, 4);
  const key = pts.map(p => p.lat.toFixed(2) + ',' + p.lon.toFixed(2)).join(';') + '|' + ymdL(day);
  try {
    let j = RAIN[key];
    if (!j) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${pts.map(p => p.lat.toFixed(3)).join(',')}&longitude=${pts.map(p => p.lon.toFixed(3)).join(',')}&hourly=precipitation_probability,precipitation,temperature_2m&timezone=Europe%2FKyiv&start_date=${ymdL(day)}&end_date=${ymdL(day)}`;
      const res = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
      j = await res.json(); if (!Array.isArray(j)) j = [j]; if (!j[0] || !j[0].hourly) throw 0; RAIN[key] = j;
    }
    if (!box.isConnected) return;
    const H = Array.from({ length: 13 }, (_, i) => 8 + i);
    let first = null, pmax = 0, tmin = 99, tmax = -99, mm = 0;
    const rows = pts.map((p, k) => {
      const h = j[k] ? j[k].hourly : null; if (!h) return '';
      const cells = H.map(hr => { const i = h.time.findIndex(t => +t.slice(11, 13) === hr); const pr = i >= 0 ? h.precipitation_probability[i] ?? 0 : 0; const am = i >= 0 ? h.precipitation[i] || 0 : 0; const tt = i >= 0 ? h.temperature_2m[i] : null;
        pmax = Math.max(pmax, pr); mm += am; if (tt != null) { tmin = Math.min(tmin, tt); tmax = Math.max(tmax, tt); }
        if (pr >= 50 && (!first || hr < first.hr)) first = { hr, p, pr };
        const lv = pr >= 70 ? 4 : pr >= 50 ? 3 : pr >= 30 ? 2 : pr >= 15 ? 1 : 0;
        return `<i class="rl${lv}" title="${hr}:00 · ${pr}%${am ? ', ' + am.toFixed(1) + ' мм' : ''}"></i>`; }).join('');
      return `<div class="rrow"><span class="rn">${k === 0 ? 'Старт' : esc(p.name.length > 16 ? p.name.slice(0, 15) + '…' : p.name)}</span><span class="rcells">${cells}</span></div>`;
    }).join('');
    RAIN[r.id] = { pmax, tmin, tmax, mm };
    const sum = first ? `Дощ імовірний з ${first.hr}:00 біля «${esc(first.p.name === st.name ? 'старту' : first.p.name)}», до ${first.pr}%. ${r.opts.mode === 'bike' ? 'Візьми дощовик і чохол для телефону.' : 'Візьми дощовик.'}` : pmax >= 25 ? `Сухо з невеликим шансом дощу, до ${pmax}%.` : 'Удень без дощу на всьому маршруті.';
    box.innerHTML = `<p class="sm" style="margin-bottom:12px">${sum}</p>${rows}<div class="rrow rh"><span class="rn"></span><span class="rcells">${H.map(h => `<b>${h % 2 === 0 ? h : ''}</b>`).join('')}</span></div><p class="sm m" style="margin-top:10px">Імовірність опадів щогодини, ${DOW[day.getDay()]} ${day.getDate()} ${MONTHS[day.getMonth()]}. Open-Meteo.</p>`;
    reveal(box); paintPack(r, stops);
    const rc = $('#r-calc'); if (rc && CALC_O && !CALC_O.touched && tmax > -50) { CALC_O.temp = Math.round(tmax); rc.outerHTML = calcHtml(CALC_O, 'r-calc'); wireCalc($('#r-calc'), CALC_O); }
  } catch (e) { if (box.isConnected) box.innerHTML = `<p class="sm m">${navigator.onLine === false ? 'Немає інтернету: прогноз з’явиться, щойно телефон буде онлайн.' : 'Сервіс погоди зараз не відповідає. Відкрий маршрут ще раз трохи згодом.'}</p>`; }
}

/* ---------- розумний список речей ---------- */
function smartPack(r, stops) {
  const why = new Set(r.stops.flatMap(s => s.why || [])); const w = RAIN[r.id]; const md = r.opts.mode; const rr = r.ready ? RR[r.ready] : null;
  const tp = tripPlan(r); const day = nextWeekend().sat; const p0 = stops[0] || routeStart(r); const sn = sunTimes(day, p0.lat, p0.lon);
  const dark = sn && tp.back > hDec(sn.set) - 0.2; const wtr = waterCalc({ mode: md, walk: rr && rr.walk, hours: tp.perDay, temp: w ? w.tmax : null, people: 1 });
  const G = [];
  G.push(['Основне', ['Телефон і повербанк', 'Документи', 'Аптечка', `Вода, ${wtr.per.toString().replace('.', ',')} л на людину`, 'Перекус', 'Офлайн-мапа (переглянь маршрут удома)']]);
  const wx = [];
  if (w) { if (w.pmax >= 40) wx.push('Дощовик', 'Чохол для телефону'); if (w.tmin < 6) wx.push('Теплий шар одягу', 'Рукавиці'); if (w.tmin < 2) wx.push('Термос із чаєм', 'Шапка'); if (w.tmax >= 25) wx.push('Кепка', 'Сонцезахисний крем'); }
  else if ([11, 12, 1, 2, 3].includes(MONTH)) wx.push('Теплий шар одягу', 'Рукавиці', 'Термос із чаєм');
  if (dark) wx.push('Ліхтарик', md === 'bike' ? 'Передній і задній велоліхтарі' : 'Світловідбивач на одяг');
  if (wx.length) G.push([w ? 'За прогнозом' : 'За сезоном', wx]);
  const tr = [];
  if (md === 'bike') tr.push('Шолом', 'Насос і запасна камера', 'Мультитул', 'Велозамок');
  if (md === 'car') tr.push('Повний бак', 'Зарядка для телефону в авто');
  if (md === 'moto') tr.push('Шолом і екіпірування', 'Ремкомплект');
  if (md === 'jeep' || (md === 'car' && r.opts.dirt > 60)) tr.push('Буксирний трос', 'Лопата', 'Компресор');
  if (rr && rr.walk) tr.push('Трекінгове взуття', 'Трекінгові палиці', 'Рюкзак на 25–35 л');
  if (tr.length) G.push([rr && rr.walk ? 'Дорога й стежка' : 'Транспорт', tr]);
  const hb = packList(r, stops).filter(x => !['Паспорт', 'Повербанк', 'Офлайн-мапа', 'Аптечка', 'Вода', 'Шолом і захист', 'Ремкомплект', 'Буксирний трос', 'Лопата', 'Термос', 'Дощовик', 'Трекінгове взуття'].includes(x));
  if (why.has('mushrooms')) hb.push('Репелент від кліщів'); if (why.has('swim')) hb.push('Рушник'); if (why.has('stars')) hb.push('Каремат, щоб лежати');
  if (hb.length) G.push(['Для поїздки', [...new Set(hb)]]);
  return G;
}
function paintPack(r, stops) {
  const box = $('#r-pack'); if (!box) return;
  const G = smartPack(r, stops); const got = S.packed[r.id] || {}; const all = G.flatMap(g => g[1]); const n = all.filter(x => got[x]).length;
  box.innerHTML = `<div class="row sp" style="margin-bottom:12px"><span class="sm"><b id="pk-n">${n}</b> з ${all.length} зібрано</span><button class="link sm" id="pk-clr">Скинути</button></div>
   <div class="pbar"><i style="width:${all.length ? n / all.length * 100 : 0}%"></i></div>
   ${G.map(([t, items]) => `<p class="pk-h">${esc(t)}</p><div class="pk">${items.map(x => `<button type="button" class="pk-i press" aria-pressed="${!!got[x]}" data-pk="${esc(x)}"><span class="pk-c">${I('next', 3)}</span>${esc(x)}</button>`).join('')}</div>`).join('')}`;
  $$('#r-pack [data-pk]').forEach(b => b.onclick = () => { const x = b.dataset.pk; const g = S.packed[r.id] = S.packed[r.id] || {}; if (g[x]) delete g[x]; else g[x] = 1; prunePacked(); save(); vib(); paintPack(r, stops); });
  $('#pk-clr').onclick = () => { delete S.packed[r.id]; save(); paintPack(r, stops); };
}
function prunePacked() { const ks = Object.keys(S.packed); if (ks.length > 30) ks.slice(0, ks.length - 30).forEach(k => delete S.packed[k]); }

/* ---------- калькулятор їжі й води ---------- */
function waterCalc(o) {
  const act = o.walk ? 'walk' : o.mode === 'bike' ? 'bike' : 'car';
  const t = o.temp == null ? seasonT(MONTH) : o.temp; const hours = Math.max(1, Math.min(16, o.hours || 6)); const people = Math.max(1, Math.min(20, o.people || 1));
  let rate = act === 'bike' ? 0.55 : act === 'walk' ? 0.5 : 0.22;
  if (t >= 28) rate += 0.3; else if (t >= 22) rate += 0.15; else if (t < 5) rate -= 0.12;
  const per = Math.ceil(Math.max(hours >= 4 ? 1 : 0.5, rate * hours) * 2) / 2;
  const kph = act === 'bike' ? 420 : act === 'walk' ? 300 : 120; const activeShare = act === 'car' ? 0.5 : 0.75;
  const kcal = Math.round(kph * hours * activeShare / 50) * 50;
  const snacks = Math.max(1, Math.round(kcal / 250));
  return { act, per, total: Math.ceil(per * people * 2) / 2, kcal, snacks, hours, people, temp: t };
}
window.waterCalc = waterCalc;
function seasonT(m) { return [-1, 1, 7, 14, 20, 23, 25, 25, 19, 12, 5, 0][(m || MONTH) - 1]; }
window.seasonT = seasonT;
const SNACK = ['бутерброд', 'банан', 'жменя горіхів', 'батончик', 'шматок сиру', 'сухофрукти', 'яблуко', 'печиво'];
function snackList(n) { const out = {}; for (let i = 0; i < n; i++) { const s = SNACK[i % SNACK.length]; out[s] = (out[s] || 0) + 1; } return Object.entries(out).map(([s, c]) => c > 1 ? `${s} ×${c}` : s).join(', '); }
window.snackList = snackList;
function calcHtml(o, id) {
  const c = waterCalc(o);
  return `<div class="calc" id="${id}">
   <div class="cst"><span class="sm m">Людей</span><span class="stp"><button type="button" class="press" data-cs="people" data-d="-1" aria-label="Менше людей">−</button><b>${c.people}</b><button type="button" class="press" data-cs="people" data-d="1" aria-label="Більше людей">+</button></span></div>
   <div class="cst"><span class="sm m">Годин</span><span class="stp"><button type="button" class="press" data-cs="hours" data-d="-1" aria-label="Менше годин">−</button><b>${c.hours}</b><button type="button" class="press" data-cs="hours" data-d="1" aria-label="Більше годин">+</button></span></div>
   <div class="cst"><span class="sm m">Темп., °C</span><span class="stp"><button type="button" class="press" data-cs="temp" data-d="-3" aria-label="Холодніше">−</button><b>${Math.round(c.temp)}</b><button type="button" class="press" data-cs="temp" data-d="3" aria-label="Тепліше">+</button></span></div>
   <div class="cout"><div><b>${String(c.total).replace('.', ',')} л</b><span>води${c.people > 1 ? `, по ${String(c.per).replace('.', ',')} л` : ''}</span></div><div><b>${kmW(c.kcal * c.people)}</b><span>ккал на перекуси</span></div></div>
   <p class="sm">Візьми на кожного: ${esc(snackList(c.snacks))}.${c.temp >= 25 ? ' У спеку додай щось солоне й пий потроху щопівгодини.' : c.temp < 5 ? ' У холод тепле питво з термоса краще за холодну воду.' : ''}</p>
   <p class="sm m">Орієнтовно: ${c.act === 'bike' ? 'велосипед' : c.act === 'walk' ? 'пішки' : 'авто з прогулянками'}, без урахування основних прийомів їжі.</p></div>`;
}
window.calcHtml = calcHtml;
function wireCalc(box, o) {
  box.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { const k = b.dataset.cs; const d = +b.dataset.d; const lim = { people: [1, 20], hours: [1, 16], temp: [-20, 40] }[k];
    o[k] = Math.max(lim[0], Math.min(lim[1], Math.round((o[k] == null ? (k === 'temp' ? seasonT(MONTH) : 1) : o[k]) + d))); o.touched = true; vib(); const id = box.id; box.outerHTML = calcHtml(o, id); wireCalc($('#' + id), o); });
}
window.wireCalc = wireCalc;

/* ---------- доповнення сторінки маршруту ---------- */
const _rrb = renderRouteBody;
renderRouteBody = function (first) {
  _rrb(first);
  const r = ROUTE; if (!r) return; const stops = r.stops.map(s => getP(s.id)).filter(Boolean); const body = $('#route-body'); if (!body) return;
  if (r.ready && RR[r.ready]) {
    const rr = RR[r.ready]; const [dl, dc] = DIFF[rr.diff]; const cover = getP(rr.stops[0]);
    const el = document.createElement('div'); el.className = 'rrhead';
    el.innerHTML = `${cover ? photoBox(cover, 190, `<span class="tag wh rc-d" style="--dc:${dc};position:absolute;left:12px;top:12px"><i></i>${dl}</span>`) : ''}
      <div class="rrh-b"><div class="chips">${rr.high.map(h => `<span class="tag">${esc(h)}</span>`).join('')}</div>
      <p class="sm m">Найкраще: ${rr.months.length === 12 ? 'цілий рік' : esc(MONTHS_N[rr.months[0] - 1].toLowerCase() + ' – ' + MONTHS_N[rr.months[rr.months.length - 1] - 1].toLowerCase())}${rr.walk ? '. Частину шляху пішки, кілометри рахуються до точки старту стежки' : ''}.</p>
      <div class="chips">${rr.col.map(c => `<button class="chip sm press" data-col="${c}">${I(COL[c].icon)}${esc(COL[c].name)}</button>`).join('')}</div></div>`;
    body.prepend(el); fillPhotos(el);
  }
  const dk = body.querySelector('.card.dk .grid2');
  if (dk && !$('#r-voice')) { const b = document.createElement('button'); b.className = 'btn press vbtn'; b.id = 'r-voice'; b.innerHTML = `${I('nav')} Вести голосом`; dk.after(b); b.onclick = () => navFromRoute(r, stops); }
  const wx = $('#wx');
  if (wx && !$('#r-sun')) { wx.insertAdjacentHTML('afterend', sunCard(r, stops) + `<div class="sec"><h2>Дощ по годинах</h2><span class="m sm">по маршруту</span></div><div class="card rainc" id="r-rain"><div class="skel" style="height:90px"></div></div>`); loadRain(r, stops); }
  const h2 = [...body.querySelectorAll('.sec h2')].find(h => h.textContent === 'Що взяти');
  if (h2) { const sec = h2.parentElement; sec.innerHTML = `<h2>Що взяти</h2><span class="m sm">за погодою</span>`; const card = sec.nextElementSibling; card.id = 'r-pack'; paintPack(r, stops);
    const tp = tripPlan(r); const w = RAIN[r.id]; const o = { mode: r.opts.mode, walk: r.ready && RR[r.ready] && RR[r.ready].walk, hours: Math.round(tp.perDay), temp: w ? Math.round(w.tmax) : null, people: 1 };
    CALC_O = o; card.insertAdjacentHTML('afterend', `<div class="sec"><h2>Їжа й вода</h2><span class="m sm">калькулятор</span></div><div class="card">${calcHtml(o, 'r-calc')}</div>`); wireCalc($('#r-calc'), o); }
};

/* ---------- мої грибні місця (лише в цьому телефоні) ---------- */
const KINDS = ['Білі', 'Лисички', 'Опеньки', 'Маслюки', 'Підберезники', 'Підосичники', 'Рижики', 'Сироїжки'];
const spotIcon = () => L.divIcon({ className: '', iconSize: [34, 40], iconAnchor: [17, 38], html: `<div class="spin">${I('mushroom', 2)}</div>` });
let spotsLayer = null, showSpots = true;
function drawSpots() {
  const m = maps.all; if (!m || typeof L === 'undefined') return;
  try { if (spotsLayer) m.removeLayer(spotsLayer); } catch (e) {}
  spotsLayer = null; if (!showSpots || !S.spots.length) return;
  spotsLayer = L.layerGroup(S.spots.map(s => L.marker([s.lat, s.lon], { icon: spotIcon(), zIndexOffset: 900 }).on('click', () => openSpot(s.id)))).addTo(m);
}
window.drawSpots = drawSpots;
function spotEditor(s, isNew) {
  openSheet(`<div class="hhead" style="--hc:#A8681C"><span class="hi">${I('mushroom', 1.5)}</span><div><h2 style="color:#fff">${isNew ? 'Нове грибне місце' : esc(s.name)}</h2><p class="sm" style="color:rgba(255,255,255,.85)">${I('shield')} Бачиш тільки ти, нікуди не надсилається</p></div></div>
   <div class="card stack" style="margin-top:12px">
    <label class="f">Назва<input type="text" id="sp-n" maxlength="40" value="${esc(s.name)}" placeholder="Напр.: березняк за ставком"></label>
    <span class="m sm" style="font-weight:500">Що тут росте</span>
    <div class="chips" id="sp-k">${KINDS.map(k => `<button type="button" class="chip press" data-k="${k}" aria-pressed="${s.kinds.includes(k)}">${k}</button>`).join('')}</div>
    <label class="f">Нотатка<textarea id="sp-note" maxlength="300" placeholder="Як дістатися, коли краще">${esc(s.note || '')}</textarea></label>
    <p class="sm m">${s.lat.toFixed(5)}, ${s.lon.toFixed(5)}${s.acc ? ` · точність ±${s.acc} м` : ''}</p>
    <button class="btn press" id="sp-save" style="background:#A8681C">${I('save')} Зберегти</button></div>
   ${isNew ? '' : `<div class="sec"><h2>Знахідки тут</h2><span class="m sm">${(s.finds || []).length}</span></div>
    <div class="card stack"><div class="grid2"><select id="sp-fk">${KINDS.map(k => `<option>${k}</option>`).join('')}</select><input type="number" id="sp-fn" min="1" max="999" placeholder="Скільки" inputmode="numeric"></div><button class="btn ln press" id="sp-fadd">${I('plus')} Записати знахідку сьогодні</button>
    <div class="stack" id="sp-fl">${(s.finds || []).slice(0, 12).map(f => `<div class="row sp sm"><span>${esc(f.k)}${f.n ? ' · ' + f.n + ' шт.' : ''}</span><span class="m">${new Date(f.d).toLocaleDateString('uk-UA')}</span></div>`).join('') || '<p class="sm m">Ще нічого не записано.</p>'}</div></div>
    <div class="grid2" style="margin-top:12px"><a class="btn ln press" style="width:100%" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}">${I('nav')} Дорога сюди</a><button class="btn ln press" id="sp-del">${I('trash')} Видалити</button></div>`}`);
  $$('#sp-k [data-k]').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); vib(); });
  $('#sp-save').onclick = () => {
    s.name = $('#sp-n').value.trim().slice(0, 40) || `Місце ${S.spots.length + (isNew ? 1 : 0)}`; s.kinds = $$('#sp-k [aria-pressed=true]').map(b => b.dataset.k); s.note = $('#sp-note').value.trim().slice(0, 300);
    if (isNew) S.spots.unshift(s); save(); vib([15, 30, 15]); closeSheet(); drawSpots(); checkBadges(); toast(isNew ? 'Грибне місце збережено тільки в цьому телефоні' : 'Збережено');
  };
  if (!isNew) {
    $('#sp-fadd').onclick = () => { s.finds = s.finds || []; s.finds.unshift({ d: Date.now(), k: $('#sp-fk').value, n: Math.max(0, Math.min(999, +$('#sp-fn').value || 0)) }); if (s.finds.length > 60) s.finds.length = 60; save(); vib(); checkBadges(); spotEditor(s, false); };
    $('#sp-del').onclick = () => { const i = S.spots.indexOf(s); if (i < 0) return; S.spots.splice(i, 1); save(); closeSheet(); drawSpots(); toast('Місце видалено', { label: 'Повернути', fn: () => { S.spots.splice(i, 0, s); save(); drawSpots(); } }); };
  }
}
function addSpot(lat, lon, acc) { spotEditor({ id: 's' + Date.now().toString(36), lat: +(+lat).toFixed(6), lon: +(+lon).toFixed(6), acc: acc || null, name: '', kinds: [], note: '', finds: [], date: Date.now() }, true); }
function openSpot(id) { const s = S.spots.find(x => x.id === id); if (s) spotEditor(s, false); }
window.addSpot = addSpot; window.openSpot = openSpot;
async function addSpotHere() { const g = await getRaw(); if (!g) { toast('GPS недоступний. Утримуй палець на мапі, щоб поставити мітку вручну'); return; } addSpot(g.lat, g.lon, g.acc); }
window.addSpotHere = addSpotHere;
function spotsBlock() {
  const home = homeRef();
  return `<div class="sec"><h2>Мої грибні місця</h2><span class="m sm">${S.spots.length}</span></div>
   <div class="card stack"><p class="sm m">${I('shield')} Зберігаються тільки в цьому телефоні й нікому не показуються.</p>
   ${S.spots.length ? `<div class="stack">${S.spots.slice(0, 8).map(s => `<button class="item press" data-spot="${s.id}"><span class="th" style="background:linear-gradient(150deg,#d39a4a,#7a4510)">${I('mushroom', 1.6)}</span><span class="tx"><b>${esc(s.name)}</b><span class="m sm">${esc(s.kinds.join(', ') || 'без позначок')} · ${kmT(hav(home, s))} від ${home.id === 'home' ? 'дому' : esc(home.gen)}${(s.finds || []).length ? ` · ${(s.finds || []).length} ${plural((s.finds || []).length, 'знахідка', 'знахідки', 'знахідок')}` : ''}</span></span>${I('next')}</button>`).join('')}</div>` : ''}
   <div class="grid2"><button class="btn press" id="sp-here" style="background:#A8681C">${I('pin')} Я тут</button><button class="btn ln press" id="sp-map">${I('map')} На мапі</button></div></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-spot]'); if (b) { vib(); openSpot(b.dataset.spot); } });
const _oh = openHobby;
openHobby = function (id) {
  _oh(id);
  if (id !== 'mushrooms') return;
  const first = $('#sheet-pn .card'); if (!first) return;
  first.insertAdjacentHTML('afterend', spotsBlock());
  $('#sp-here').onclick = () => addSpotHere();
  $('#sp-map').onclick = () => { closeSheet(); showSpots = true; show('map'); setTimeout(() => { toast('Утримуй палець на мапі, щоб поставити грибне місце'); if (S.spots.length && maps.all) { try { maps.all.fitBounds(L.latLngBounds(S.spots.map(s => [s.lat, s.lon])).pad(0.3), { maxZoom: 14 }); } catch (e) {} } }, 400); };
};

/* ---------- нагороди й виклики ---------- */
const vis = () => Object.keys(S.visited).map(getP).filter(Boolean);
const totKm = () => S.stats.km || 0;
const nFinds = () => S.notes.filter(n => n.h === 'mushrooms').length + S.spots.reduce((a, s) => a + (s.finds || []).length, 0);
const trackAt = f => S.tracks.some(f);
const BADGES = [
  { id: 'first', t: 'Перша поїздка', d: 'Почни поїздку з будь-якого маршруту', ic: 'spark', f: () => [S.stats.trips, 1] },
  { id: 'track1', t: 'Перший трек', d: 'Запиши трек на мапі', ic: 'track', f: () => [S.tracks.length, 1] },
  { id: 'km50', t: 'Перші 50 км', d: 'Разом у поїздках і треках', ic: 'bike', f: () => [totKm(), 50] },
  { id: 'km300', t: '300 кілометрів', d: 'Разом у поїздках і треках', ic: 'bike', f: () => [totKm(), 300] },
  { id: 'km1000', t: 'Тисяча кілометрів', d: 'Разом у поїздках і треках', ic: 'track', f: () => [totKm(), 1000] },
  { id: 'track10', t: 'Десять треків', d: 'Записаних на мапі', ic: 'track', f: () => [S.tracks.length, 10] },
  { id: 'stamp5', t: 'П’ять штампів', d: 'Відмічай «Я тут був»', ic: 'stamp', f: () => [vis().length, 5] },
  { id: 'stamp15', t: 'П’ятнадцять штампів', d: 'Відмічай «Я тут був»', ic: 'stamp', f: () => [vis().length, 15] },
  { id: 'castles', t: 'Хранитель замків', d: 'Штампи в трьох замках', ic: 'castle', f: () => [vis().filter(p => p.type === 'castle').length, 3] },
  { id: 'water', t: 'Озерний', d: 'Три озера чи річки', ic: 'wave', f: () => [vis().filter(p => p.type === 'lake' || p.type === 'river').length, 3] },
  { id: 'zak', t: 'Карпатець', d: 'Штамп у Закарпатті', ic: 'mountain', f: () => [vis().filter(p => p.region === 'zak').length, 1] },
  { id: 'spots3', t: 'Грибна карта', d: 'Три власні грибні місця', ic: 'mushroom', f: () => [S.spots.length, 3] },
  { id: 'finds10', t: 'Повний кошик', d: 'Десять записаних знахідок', ic: 'mushroom', f: () => [nFinds(), 10] },
  { id: 'ready3', t: 'Колекціонер', d: 'Почни три готові маршрути', ic: 'map', f: () => [S.readyDone.length, 3] },
  { id: 'early', t: 'Ранній птах', d: 'Трек, що почався до 7:00', ic: 'sun', f: () => [trackAt(t => new Date(t.date).getHours() < 7) ? 1 : 0, 1] },
  { id: 'night', t: 'Нічна сова', d: 'Трек, що закінчився після 21:00', ic: 'moon', f: () => [trackAt(t => new Date(t.date + t.dur).getHours() >= 21) ? 1 : 0, 1] },
  { id: 'winter', t: 'Зимовий райдер', d: 'Трек від 5 км у грудні, січні чи лютому', ic: 'snow', f: () => [trackAt(t => [11, 0, 1].includes(new Date(t.date).getMonth()) && t.km >= 5) ? 1 : 0, 1] },
  { id: 'ask10', t: 'Співрозмовник', d: 'Десять запитань помічнику', ic: 'spark', f: () => [S.askN || 0, 10] }
];
window.BADGES = BADGES;
const MCH = { 12: 25, 1: 20, 2: 25, 3: 40, 4: 60, 5: 80, 6: 100, 7: 100, 8: 100, 9: 80, 10: 60, 11: 40 };
function monthCh() { const ts = trackStats(); return { goal: MCH[MONTH], km: ts.km }; }
function checkBadges(quiet) {
  const first = !S.badges; S.badges = S.badges || {}; const fresh = [];
  BADGES.forEach(b => { const [c, g] = b.f(); if (c >= g && !S.badges[b.id]) { S.badges[b.id] = Date.now(); fresh.push(b); } });
  const mc = monthCh(); const mk = 'm' + new Date().getFullYear() + '-' + MONTH; if (mc.km >= mc.goal && !S.badges[mk]) { S.badges[mk] = Date.now(); fresh.push({ t: `Виклик ${MONTHS[MONTH - 1]}` }); }
  if (fresh.length) { save(); if (!first && !quiet) { vib([20, 40, 20, 40]); toast(fresh.length > 1 ? `Нові нагороди: ${fresh.length}` : `Нова нагорода: ${fresh[0].t}`, { label: 'Глянути', fn: () => show('passport') }); } }
}
window.checkBadges = checkBadges;
function badgesHtml() {
  const mc = monthCh(); const pct = Math.min(100, mc.km / mc.goal * 100); const got = BADGES.filter(b => S.badges && S.badges[b.id]).length;
  return `<div class="sec"><h2>Виклики й нагороди</h2><span class="m sm">${got}/${BADGES.length}</span></div>
   <div class="card mch"><div class="row sp"><div><span class="sm tip-l">Виклик ${esc(MONTHS[MONTH - 1])}</span><b style="display:block;font-size:18px;margin-top:2px">Наїзди ${mc.goal} км у треках</b></div><b class="mch-n">${mc.km < 10 ? mc.km.toFixed(1).replace('.', ',') : Math.round(mc.km)}<small>/${mc.goal}</small></b></div><div class="pbar" style="margin-top:12px"><i style="width:${pct}%"></i></div><p class="sm m" style="margin-top:8px">${pct >= 100 ? 'Виконано, так тримати.' : `Лишилось ${kmW(mc.goal - mc.km)} км до кінця місяця. Запиши трек на мапі.`}</p></div>
   <div class="badges">${BADGES.map(b => { const [c, g] = b.f(); const on = S.badges && S.badges[b.id]; return `<button type="button" class="bdg ${on ? 'on' : ''}" data-bdg="${b.id}"><span class="bdg-ic">${I(b.ic, 2)}</span><b>${esc(b.t)}</b>${on ? '<span class="sm">Отримано</span>' : `<span class="bdg-p"><i style="width:${Math.min(100, c / g * 100)}%"></i></span>`}</button>`; }).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-bdg]'); if (!b) return; const x = BADGES.find(y => y.id === b.dataset.bdg); if (!x) return; const [c, g] = x.f(); vib(); toast(`${x.t}: ${x.d}. ${S.badges && S.badges[x.id] ? 'Отримано.' : `Зараз ${g >= 50 ? kmW(c) : Math.min(c, g)} з ${g}.`}`); });

/* ---------- голос: синтез мовлення ---------- */
let VOICE = null;
const canSpeak = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
function pickVoice() { if (!canSpeak()) return; const vs = speechSynthesis.getVoices() || []; VOICE = vs.find(v => /^uk/i.test(v.lang)) || null; }
if (canSpeak()) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
function speak(t, force) {
  if (!t) return false; if (!force && !S.voiceOn) return false;
  if (!canSpeak()) { vib([60, 40, 60]); return false; }
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'uk-UA'; if (VOICE) u.voice = VOICE; u.rate = 1.02; speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
window.speak = speak; window.canSpeak = canSpeak; window.hasUkVoice = () => !!VOICE;

/* ---------- голосові підказки в дорозі ---------- */
const DIR = { left: 'ліворуч', 'slight left': 'плавно ліворуч', 'sharp left': 'різко ліворуч', right: 'праворуч', 'slight right': 'плавно праворуч', 'sharp right': 'різко праворуч', straight: 'прямо', uturn: 'розвернись' };
function stepText(m, name) {
  const t = m.type, mod = m.modifier || '', d = DIR[mod] || '';
  const on = name ? ` на ${name}` : '';
  if (t === 'depart' || t === 'arrive') return null;
  if (t === 'roundabout' || t === 'rotary' || t === 'roundabout turn') return `На колі ${m.exit ? m.exit + '-й з’їзд' : 'з’їжджай'}${on}`;
  if ((t === 'continue' || t === 'new name' || t === 'notification' || t === 'merge') && (!d || mod === 'straight' || mod.startsWith('slight'))) return null;
  if (t === 'fork') return d && mod !== 'straight' ? `На розвилці тримайся ${d.replace('плавно ', '').replace('різко ', '')}${on}` : null;
  if (t === 'end of road') return d ? `У кінці дороги поверни ${d}${on}` : null;
  if (mod === 'uturn') return 'Розвернись';
  if (!d || mod === 'straight') return null;
  return `Поверни ${d}${on}`;
}
window.navSteps = function (rt) {
  const out = [];
  (rt.legs || []).forEach(l => (l.steps || []).forEach(s => { const txt = stepText(s.maneuver || {}, s.name || ''); if (txt && s.maneuver && s.maneuver.location) out.push([+s.maneuver.location[1].toFixed(5), +s.maneuver.location[0].toFixed(5), txt]); }));
  return out.slice(0, 500);
};
let NAVI = null;
window.NAVI_ = () => NAVI;
const P2 = (a, b) => hav({ lat: a[0], lon: a[1] }, { lat: b[0], lon: b[1] });
function distToLine(pt, geom) {
  if (!geom || geom.length < 2) return 0; let best = 1e9; const lat0 = pt[0] * Math.PI / 180; const kx = 111.32 * Math.cos(lat0), ky = 110.57;
  const step = geom.length > 3000 ? 2 : 1;
  for (let i = 0; i < geom.length - step; i += step) {
    const ax = (geom[i][1] - pt[1]) * kx, ay = (geom[i][0] - pt[0]) * ky, bx = (geom[i + step][1] - pt[1]) * kx, by = (geom[i + step][0] - pt[0]) * ky;
    const dx = bx - ax, dy = by - ay; const L2 = dx * dx + dy * dy; let t = L2 ? -(ax * dx + ay * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
    const x = ax + t * dx, y = ay + t * dy; const d = Math.sqrt(x * x + y * y); if (d < best) best = d;
  }
  return best;
}
function startNav(o) {
  NAVI = { title: o.title, geom: o.geom || null, steps: o.steps || [], targets: o.targets, ti: 0, si: 0, said: {}, off: 0, offT: 0, sunT: 0, last: null, start: Date.now() };
  if (!REC) startRec(); else if (cur !== 'map') show('map');
  const t0 = NAVI.targets[0];
  const msg = `Починаємо. ${o.title}. Перша точка: ${t0.name}.`;
  if (!speak(msg)) toast(canSpeak() ? 'Голос вимкнено, підказки буде видно на екрані' : 'Голос у цьому застосунку недоступний: підказки на екрані й вібрацією. У браузері Chrome голос працює');
  else toast('Голосові підказки увімкнено');
  if (o.geom && maps.all) { try { if (NAVI.line) maps.all.removeLayer(NAVI.line); NAVI.line = L.polyline(o.geom, { color: '#E8B04B', weight: 6, opacity: .85 }).addTo(maps.all); maps.all.fitBounds(NAVI.line.getBounds().pad(0.1)); } catch (e) {} }
  setTimeout(renderRec, 50);
}
window.startNav = startNav;
function stopNav(silent) { if (!NAVI) return; try { NAVI.line && maps.all && maps.all.removeLayer(NAVI.line); } catch (e) {} NAVI = null; if (!silent) toast('Навігацію завершено, запис треку триває'); renderRec(); }
function navFromRoute(r, stops) {
  const st = routeStart(r);
  const AREA = { lake: 0.9, forest: 1, river: 1.2, mountain: 0.8, meadow: 0.8, fishing: 0.8 }; const targets = stops.map(p => ({ lat: p.lat, lon: p.lon, name: p.name, r: AREA[p.type] || 0 })).concat([{ lat: st.lat, lon: st.lon, name: st.id === 'home' || r.opts.pt ? (r.opts.pt ? r.opts.pt.name : 'Дім') : st.name, fin: true }]);
  if (canSpeak() && !VOICE) toast('Українського голосу в телефоні не знайшов, буде голос за замовчуванням');
  startNav({ title: r.name || 'Маршрут', geom: r.geom, steps: r.steps || [], targets });
  if (!r.geom) setTimeout(() => toast('Лінію доріг ще не отримав, веду за точками маршруту'), 2600);
}
function navTick(c) {
  if (!NAVI || !c) return; const pt = [c.latitude, c.longitude]; const acc = c.accuracy || 30; NAVI.last = pt;
  const tg = NAVI.targets[NAVI.ti]; if (!tg) return;
  const d = P2(pt, [tg.lat, tg.lon]);
  const near = Math.max(tg.r || 0, Math.max(0.06, Math.min(0.15, acc / 1000 + 0.04)));
  if (d <= near) {
    vib([40, 60, 40]);
    if (tg.fin || NAVI.ti >= NAVI.targets.length - 1) { speak(tg.fin ? `Ти на місці: ${tg.name}. Маршрут завершено.` : `Ти на місці: ${tg.name}.`); stopNav(true); toast('Ти на місці'); return; }
    NAVI.ti++; const nx = NAVI.targets[NAVI.ti]; speak(`Ти біля точки ${tg.name}. Далі: ${nx.name}, ${kmSay(P2(pt, [nx.lat, nx.lon]) * 1.25)}.`); NAVI.said = {}; return;
  }
  const marks = [10, 5, 2, 1, 0.5].filter(m => m > (tg.r || 0) * 1.2); for (const m of marks) { const k = NAVI.ti + ':' + m; if (d <= m && d > m * 0.7 && !NAVI.said[k]) { NAVI.said[k] = 1; marks.forEach(x => { if (x > m) NAVI.said[NAVI.ti + ':' + x] = 1; }); speak(`${tg.name}: ще ${kmSay(m === 0.5 ? d : m)}.`); break; } }
  const S2 = NAVI.steps;
  if (S2.length) {
    let bi = NAVI.si, bd = 1e9; for (let i = NAVI.si; i < Math.min(S2.length, NAVI.si + 6); i++) { const dd = P2(pt, S2[i]); if (dd < bd) { bd = dd; bi = i; } }
    if (bi > NAVI.si && bd < 0.3) NAVI.si = bi;
    const s = S2[NAVI.si]; if (s) { const ds = P2(pt, s); const k = 's' + NAVI.si;
      if (ds < 0.3 && ds > 0.12 && !NAVI.said[k + 'f']) { NAVI.said[k + 'f'] = 1; speak(`Через ${Math.round(ds * 1000 / 50) * 50} метрів ${s[2].charAt(0).toLowerCase() + s[2].slice(1)}.`); }
      else if (ds <= 0.045 && !NAVI.said[k + 'n']) { NAVI.said[k + 'n'] = 1; speak(s[2] + '.'); vib(30); NAVI.si++; }
      else if (ds > 0.6 && NAVI.said[k + 'n']) NAVI.si++; }
  }
  if (NAVI.geom) { const off = distToLine(pt, NAVI.geom); if (off > 0.08 + acc / 1000) NAVI.off++; else NAVI.off = 0;
    if (NAVI.off >= 3 && Date.now() - NAVI.offT > 90e3) { NAVI.offT = Date.now(); speak('Схоже, ти з’їхав з маршруту. Повернися до жовтої лінії на мапі.'); vib([80, 50, 80]); } }
  const sn = sunTimes(new Date(), pt[0], pt[1]); if (sn) { const left = (sn.set - Date.now()) / 60e3; const fin = NAVI.targets[NAVI.targets.length - 1];
    if (left > 0 && left < 45 && !NAVI.sunT && P2(pt, [fin.lat, fin.lon]) > 3) { NAVI.sunT = 1; speak(`До заходу сонця ${Math.round(left)} хвилин. Увімкни ліхтарі.`); } }
}
const _onPos = onPos;
onPos = function (p) { try { navTick(p.coords); } catch (e) {} _onPos(p); };
const _rRec = renderRec;
renderRec = function () {
  _rRec(); const el = $('#rec'); if (!REC || !el) return;
  const box = document.createElement('div'); box.className = 'navl';
  if (NAVI) {
    const tg = NAVI.targets[NAVI.ti]; const d = NAVI.last ? P2(NAVI.last, [tg.lat, tg.lon]) : null; const s = NAVI.steps[NAVI.si]; const ds = s && NAVI.last ? P2(NAVI.last, s) : null;
    box.innerHTML = `<div class="row sp"><span class="sm"><b>До «${esc(tg.name)}»</b>${d != null ? ' · ' + kmT(d) : ''}</span><button class="ibtn press nv-m" aria-label="${S.voiceOn ? 'Вимкнути голос' : 'Увімкнути голос'}">${I(S.voiceOn ? 'vol' : 'volx')}</button></div>
      ${s && ds != null && ds < 2 ? `<p class="sm nv-s">${I('nav')} ${esc(s[2])} через ${kmT(ds)}</p>` : ''}
      <div class="grid2"><button class="btn sm ln press nv-h">${I('home')} Додому</button><button class="btn sm ln press nv-x">Завершити</button></div>`;
  } else box.innerHTML = `<button class="btn sm ln press nv-h">${I('home')} Дорога додому</button>`;
  el.prepend(box);
  const q = s => box.querySelector(s);
  if (q('.nv-m')) q('.nv-m').onclick = () => { S.voiceOn = !S.voiceOn; save(); if (!S.voiceOn && canSpeak()) speechSynthesis.cancel(); vib(); renderRec(); toast(S.voiceOn ? 'Голос увімкнено' : 'Голос вимкнено, підказки лишаються на екрані'); };
  if (q('.nv-x')) q('.nv-x').onclick = () => stopNav();
  q('.nv-h').onclick = () => goHome();
};
const _stopRec = stopRec;
stopRec = function (silent) { if (NAVI) stopNav(true); _stopRec(silent); try { checkBadges(); } catch (e) {} };

/* ---------- дорога додому ---------- */
let homeLine = null;
async function goHome() {
  const home = homeRef(); let pos = null;
  if (REC && REC.pts.length) { const l = REC.pts[REC.pts.length - 1]; pos = { lat: l[0], lon: l[1] }; }
  if (!pos && NAVI && NAVI.last) pos = { lat: NAVI.last[0], lon: NAVI.last[1] };
  if (!pos) { toast('Визначаю, де ти…'); pos = await getGeo(true); }
  if (!pos) { toast('Не вдалося визначити, де ти. Дозволь доступ до геолокації'); return; }
  const dStraight = hav(pos, home);
  if (dStraight < 0.15) { toast('Ти вже вдома'); return; }
  if (cur !== 'map') show('map');
  const prof = (S.profile.mode || 'bike') === 'bike' ? 'routed-bike' : 'routed-car';
  let rt = null;
  try { const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 9000);
    const res = await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${pos.lon.toFixed(5)},${pos.lat.toFixed(5)};${home.lon.toFixed(5)},${home.lat.toFixed(5)}?overview=full&geometries=geojson&steps=true`, { signal: ctl.signal });
    const j = await res.json(); clearTimeout(to); if (j.routes && j.routes[0]) rt = j.routes[0]; } catch (e) {}
  const geom = rt ? rt.geometry.coordinates.map(c => [c[1], c[0]]) : null; const km = rt ? rt.distance / 1000 : dStraight * 1.3;
  const md = MODES[S.profile.mode || 'bike'] || MODES.bike; const h = km / md.v.asphalt * (rt ? 1 : 1.1);
  if (maps.all) { try { if (homeLine) maps.all.removeLayer(homeLine); homeLine = L.polyline(geom || [[pos.lat, pos.lon], [home.lat, home.lon]], { color: '#E8B04B', weight: 6, opacity: .9, dashArray: geom ? null : '8 8' }).addTo(maps.all); maps.all.fitBounds(homeLine.getBounds().pad(0.2)); } catch (e) {} }
  const bearing = (() => { const y = Math.sin((home.lon - pos.lon) * Math.PI / 180) * Math.cos(home.lat * Math.PI / 180); const x = Math.cos(pos.lat * Math.PI / 180) * Math.sin(home.lat * Math.PI / 180) - Math.sin(pos.lat * Math.PI / 180) * Math.cos(home.lat * Math.PI / 180) * Math.cos((home.lon - pos.lon) * Math.PI / 180); const b = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; return ['північ', 'північний схід', 'схід', 'південний схід', 'південь', 'південний захід', 'захід', 'північний захід'][Math.round(b / 45) % 8]; })();
  const sn = sunTimes(new Date(), pos.lat, pos.lon); const arrive = new Date(Date.now() + h * 3600e3); const dark = sn && arrive > sn.set && Date.now() < sn.set + 3 * 3600e3 && new Date().getHours() > 10;
  openSheet(`<h2 style="margin-bottom:6px">Дорога додому</h2><p class="m" style="margin-bottom:14px">${home.id === 'home' ? 'До мітки дому' : 'До ' + esc(home.gen)} · ${esc(md.name.toLowerCase())}</p>
   <div class="card dk"><div class="kpis"><span class="big">${kmT(km).replace(' км', '')}<small>${km < 1 ? '' : 'км'}</small></span><span class="big" style="font-size:28px">${esc(fmtH(h))}</span></div>
   <p class="sm" style="color:#bdbdb6;margin-top:8px">${rt ? `Дорогами OpenStreetMap. Будеш удома близько ${hhmm(arrive)}.` : `Маршрут доріг не завантажився. Напрямок: на ${bearing}, по прямій ${kmT(dStraight)}.`}</p></div>
   ${dark ? `<div class="warn" style="margin-top:12px">${I('alert')}<div><b>Стемніє раніше</b><p>Сонце сідає о ${tK(sn.set)}. Увімкни ліхтарі й світловідбивач.</p></div></div>` : ''}
   <div class="grid2" style="margin-top:14px"><button class="btn press" id="gh-voice">${I('nav')} Вести голосом</button><a class="btn ln press" style="width:100%" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${home.lat},${home.lon}&travelmode=${(S.profile.mode || 'bike') === 'bike' ? 'bicycling' : 'driving'}">${I('map')} Google Мапи</a></div>`);
  $('#gh-voice').onclick = () => { closeSheet(); if (NAVI) stopNav(true); try { homeLine && maps.all && maps.all.removeLayer(homeLine); } catch (e) {} homeLine = null; startNav({ title: 'Дорога додому', geom, steps: rt ? window.navSteps(rt) : [], targets: [{ lat: home.lat, lon: home.lon, name: home.id === 'home' ? 'Дім' : home.name, fin: true }] }); };
}
window.goHome = goHome;
const _rTrip = renderTrip;
renderTrip = function () { _rTrip(); const el = $('#trip-active'); if (!S.trip || !el || !el.querySelector('.row.wrap:last-child')) return; const b = document.createElement('button'); b.className = 'btn sm ln press'; b.innerHTML = `${I('home')} Дорога додому`; b.onclick = () => goHome(); el.querySelector('.row.wrap:last-child').appendChild(b); };
const _oTrip = openTrip;
openTrip = function (r) { _oTrip(r); const b = $('#t-start'); if (b) b.addEventListener('click', () => { if (r.ready && !S.readyDone.includes(r.ready)) { S.readyDone.push(r.ready); save(); } setTimeout(() => checkBadges(), 2600); }); };

/* ---------- мапа: кнопки «Додому» і «Грибні місця», довге натискання ---------- */
let mapX = false;
const _rMap = renderMapAll;
renderMapAll = function () {
  _rMap();
  const row = $('#mb-home') && $('#mb-home').parentElement;
  if (row && !$('#mb-gohome')) {
    row.insertAdjacentHTML('beforeend', `<button class="chip" id="mb-gohome">${I('home')} Додому</button><button class="chip" id="mb-spots" aria-pressed="${showSpots}">${I('mushroom')} Мої грибні</button>`);
    $('#mb-gohome').onclick = () => { vib(); goHome(); };
    $('#mb-spots').onclick = () => { showSpots = !showSpots; $('#mb-spots').setAttribute('aria-pressed', showSpots); vib(); drawSpots(); if (showSpots && !S.spots.length) toast('Утримуй палець на мапі, щоб додати своє грибне місце'); };
  }
  if (maps.all && !mapX) { mapX = true; maps.all.on('contextmenu', e => { vib(25); addSpot(e.latlng.lat, e.latlng.lng); }); }
  drawSpots();
  if (navigator.onLine === false && !window._offT) { window._offT = 1; toast('Без інтернету: мапа показує лише ділянки, які ти вже переглядав'); }
};

/* ---------- офлайн-мапа: скільки збережено ---------- */
async function tileStats() {
  try { const c = await caches.open('vyhidni-tiles'); const ks = await c.keys(); let mb = null; try { const e = await navigator.storage.estimate(); mb = e.usage / 1048576; } catch (x) {} return { n: ks.length, mb }; } catch (e) { return null; }
}
window.tileStats = tileStats;

/* ---------- профіль: офлайн і голос ---------- */
const _rProf = renderProfile;
renderProfile = function () {
  _rProf();
  let box = $('#p-extra');
  if (!box) { box = document.createElement('div'); box.id = 'p-extra'; const ab = $('#about'); ab.previousElementSibling.before(box); }
  const uk = window.hasUkVoice();
  box.innerHTML = `<div class="sec"><h2>Голосові підказки</h2></div>
   <div class="card stack"><div class="row sp"><span>Говорити в дорозі</span><button type="button" class="tgl press" id="p-voice" aria-pressed="${!!S.voiceOn}" aria-label="Голосові підказки"><i></i></button></div>
   <p class="sm m">${!canSpeak() ? 'Цей застосунок не має доступу до синтезу мовлення. Відкрий сайт у Chrome, там голос працює. Підказки все одно видно на екрані.' : uk ? 'Український голос знайдено в телефоні.' : 'Українського голосу в телефоні не знайшов. Його можна додати в налаштуваннях Android: Мова і введення, Синтез мовлення.'}</p>
   ${canSpeak() ? `<button class="btn sm ln press" id="p-vtest">${I('vol')} Перевірити голос</button>` : ''}</div>
   <div class="sec"><h2>Мапа без інтернету</h2></div>
   <div class="card stack" id="p-off"><p class="sm">Мапа зберігається в телефоні тільки там, де ти вже її переглядав. Щоб мати ділянку без інтернету, наблизь і прогорни її вдома. Інші місця без мережі будуть сірими.</p><p class="sm m" id="p-offn">Рахую…</p><button class="btn sm ln press" id="p-offc">${I('trash')} Очистити збережену мапу</button></div>`;
  $('#p-voice').onclick = () => { S.voiceOn = !S.voiceOn; save(); $('#p-voice').setAttribute('aria-pressed', S.voiceOn); vib(); };
  if ($('#p-vtest')) $('#p-vtest').onclick = () => speak('Привіт! Через двісті метрів поверни праворуч.', true);
  tileStats().then(s => { const el = $('#p-offn'); if (!el) return; el.textContent = s ? (s.n ? `Збережено ${kmW(s.n)} ${plural(s.n, 'фрагмент', 'фрагменти', 'фрагментів')} мапи.` : 'Поки нічого не збережено.') : 'Браузер не дає порахувати збережене.'; });
  $('#p-offc').onclick = async () => { try { await caches.delete('vyhidni-tiles'); toast('Збережену мапу очищено'); } catch (e) { toast('Не вдалося очистити'); } renderProfile(); };
};

/* ---------- головна і паспорт ---------- */
const _rHome = renderHome;
renderHome = function () {
  _rHome();
  const hc = $('#h-cols'); if (hc) { hc.innerHTML = D.collections.map(colCard).join(''); fillPhotos(hc); }
  renderTip();
  const ab = $('#b-ask'); if (ab) ab.innerHTML = I('spark');
};
const _rPass = renderPassport;
renderPassport = function () {
  _rPass(); checkBadges(true);
  const el = $('#pass-badges'); if (el) { el.innerHTML = badgesHtml(); reveal(el.querySelector('.badges')); }
  const sp = $('#pass-spots'); if (sp) sp.innerHTML = S.spots.length ? `<div class="sec"><h2>Мої грибні місця</h2><span class="m sm">лише в телефоні</span></div><div class="stack">${S.spots.slice(0, 6).map(s => `<button class="item press" data-spot="${s.id}"><span class="th" style="background:linear-gradient(150deg,#d39a4a,#7a4510)">${I('mushroom', 1.6)}</span><span class="tx"><b>${esc(s.name)}</b><span class="m sm">${esc(s.kinds.join(', ') || 'без позначок')}</span></span>${I('next')}</button>`).join('')}</div>` : '';
};

/* ---------- перемикання розділів ---------- */
VIEWS.push('routes', 'ask');
const _show = show;
show = function (v, push) {
  _show(v, push);
  if (cur === 'routes') renderRoutes();
  if (cur === 'ask' && typeof renderAsk === 'function') renderAsk();
  if (cur === 'plan' && $('#pl-rr')) $('#pl-rr').innerHTML = `${I('map')} Готові маршрути з описом`;
  try { checkBadges(); } catch (e) {}
};
setTimeout(() => { try { checkBadges(true); } catch (e) {} }, 1500);
})();
