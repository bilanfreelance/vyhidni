{
'use strict';
const D = window.APP_DATA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const MONTHS_N = ['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
const REG = { volyn: 'Волинь', zak: 'Закарпаття' };
const now = new Date();
const MONTH = now.getMonth() + 1;

/* ---------- іконки ---------- */
const P = {
  home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  route:'<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h6"/>',
  map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  stamp:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  next:'<path d="M9 5l7 7-7 7"/>',
  user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
  car:'<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M5 12h14"/>',
  moto:'<circle cx="5.5" cy="16" r="3"/><circle cx="18.5" cy="16" r="3"/><path d="M5.5 16l4-6h5l4 6M14 7h3l1.5 3M9.5 10L8 7H6"/>',
  bike:'<circle cx="5.5" cy="16.5" r="3.3"/><circle cx="18.5" cy="16.5" r="3.3"/><path d="M5.5 16.5L9 9h6l3.5 7.5M9 9l3 7.5 3-7.5M8 6h3"/>',
  jeep:'<path d="M3 15V10h3l2-3h7l2 3h4v5z"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/><path d="M21 12h1"/>',
  mushroom:'<path d="M3.5 11a8.5 6.5 0 0 1 17 0z"/><path d="M9.5 11v6.5a2.5 2.5 0 0 0 5 0V11"/>',
  berry:'<circle cx="9" cy="14" r="4"/><circle cx="16" cy="15" r="3.3"/><path d="M10 10c0-3 2-5 5-6M14 8c1.5-.5 3 0 4 1"/>',
  fish:'<path d="M3 12c3-4.5 9-6 14-2l3-3v10l-3-3c-5 4-11 2.5-14-2z"/><circle cx="14" cy="11" r=".8"/>',
  wave:'<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="16" cy="6.5" r="2.5"/>',
  tent:'<path d="M3 20L12 4l9 16z"/><path d="M12 4v16M8.5 20L12 13l3.5 7"/>',
  star:'<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
  castle:'<path d="M4 20V8h3V5h3v3h4V5h3v3h3v12z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>',
  mountain:'<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5L9 12l1.5-1.5"/>',
  foot:'<path d="M8 3.5c2 0 3 2 3 4.5S10 13 8 13 5 10.5 5 8s1-4.5 3-4.5zM16 9c2 0 3 2 3 4.5S18 18 16 18s-3-2-3-4.5S14 9 16 9z"/><path d="M6.5 15.5h3M14.5 20.5h3"/>',
  track:'<path d="M5 21c1-5 3-9 7-12s5-5 5-6"/><path d="M9 21c1-4 3-7 6-9.5S19 7 19.5 5" stroke-dasharray="2 2.5"/>',
  drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  snow:'<path d="M12 2v20M4 7l16 10M20 7L4 17"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  alert:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.5"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  save:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  spark:'<path d="M12 3c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7z"/><path d="M19 15c.3 1.7 1.1 2.6 2.8 2.8-1.7.3-2.6 1.1-2.8 2.8-.3-1.7-1.1-2.6-2.8-2.8 1.7-.3 2.6-1.1 2.8-2.8z"/>',
  church:'<path d="M12 2v4M10 4h4M7 21V11l5-4 5 4v10z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M3 21h18"/>',
  museum:'<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
};
const I = (n, w) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.pin}</svg>`;
const TYPE_ICON = { lake:'wave', river:'fish', water:'drop', forest:'mushroom', castle:'castle', church:'church', museum:'museum', mountain:'mountain', meadow:'spark', spa:'drop', sight:'pin' };
const TYPE_BG = {
  lake:'linear-gradient(150deg,#BCC388,#5d6d2c)', river:'linear-gradient(150deg,#a9b577,#43511C)', water:'linear-gradient(150deg,#cdd3a6,#6c7b39)',
  forest:'linear-gradient(150deg,#55662a,#151a07)', mountain:'linear-gradient(150deg,#BCC388,#2e3812)', meadow:'linear-gradient(150deg,#dfe3c4,#9aa65f)',
  castle:'linear-gradient(150deg,#3a3a37,#0f0f0e)', church:'linear-gradient(150deg,#3a3a37,#0f0f0e)', museum:'linear-gradient(150deg,#4a4a46,#151514)',
  spa:'linear-gradient(150deg,#d7dbb8,#8b9757)', sight:'linear-gradient(150deg,#4a4a46,#151514)'
};
const TYPE_PIN = { lake:'#6f7f35', river:'#43511C', water:'#8c9a52', forest:'#2b3510', mountain:'#55652a', meadow:'#9aa65f', castle:'#141414', church:'#141414', museum:'#141414', spa:'#8c9a52', sight:'#141414' };
const HOB = Object.fromEntries(D.hobbies.map(h => [h.id, h]));
const PL = Object.fromEntries(D.places.map(p => [p.id, p]));
const ST = Object.fromEntries(D.starts.map(s => [s.id, s]));

/* ---------- стан ---------- */
const KEY = 'vyhidni.v1';
let S = { profile: { name: '', home: 'lutsk', contact: '' }, saved: [], visited: {}, trip: null, last: null };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let F = { wish: '', from: S.profile.home || 'lutsk', days: 2, mode: 'car', dirt: 30, hob: new Set(), force: null };
let PLAN = null, ROUTE = null;

/* ---------- утиліти ---------- */
const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180; const dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon); const h = Math.sin(dLat/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const fmtH = h => { const m = Math.round(h * 60); const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${hh} год${mm ? ' ' + mm + ' хв' : ''}` : `${mm} хв`; };
const kmW = n => Math.round(n).toLocaleString('uk-UA');
const toast = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); };
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Скопійовано'); } catch (e) { toast('Не вдалося скопіювати, виділи текст вручну'); } }
function weekend() {
  const d = new Date(now); const day = d.getDay();
  const add = day === 6 ? 0 : day === 0 ? -1 : 6 - day;
  const sat = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add); const sun = new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() + 1);
  return sat.getMonth() === sun.getMonth() ? `${sat.getDate()}–${sun.getDate()} ${MONTHS[sun.getMonth()]}` : `${sat.getDate()} ${MONTHS[sat.getMonth()]} – ${sun.getDate()} ${MONTHS[sun.getMonth()]}`;
}
const inSeason = p => p.months.includes(MONTH);
const thumb = p => `<span class="th" style="background:${TYPE_BG[p.type]}"><span style="position:absolute;inset:0;display:grid;place-items:center;color:#fff">${I(TYPE_ICON[p.type], 1.6)}</span></span>`;

/* ---------- режими ---------- */
const MODES = {
  car:  { name: 'Авто',  icon: 'car',  day: 320, v: { asphalt: 65, gravel: 38, dirt: 20 }, dirtOk: 0.6 },
  moto: { name: 'Мото',  icon: 'moto', day: 280, v: { asphalt: 62, gravel: 42, dirt: 30 }, dirtOk: 1 },
  bike: { name: 'Вело',  icon: 'bike', day: 70,  v: { asphalt: 18, gravel: 14, dirt: 11 }, dirtOk: 1 },
  jeep: { name: '4×4',   icon: 'jeep', day: 300, v: { asphalt: 60, gravel: 42, dirt: 30 }, dirtOk: 1 }
};

const DRIVE_CAP = { car: 6, moto: 5.5, bike: 5, jeep: 6 };
const HSEASON = { mushrooms: [6,7,8,9,10,11], berries: [6,7,8,9], swim: [6,7,8,9], camp: [5,6,7,8,9], ski: [12,1,2,3], fishing: [1,2,3,4,5,6,7,8,9,10,11,12] };
const hIn = h => !HSEASON[h] || HSEASON[h].includes(MONTH);
const WINTER_HOB = { 12: ['warm','ski','stars','history'], 1: ['warm','ski','history','stars'], 2: ['warm','ski','history'], 3: ['history','views','warm'], 11: ['history','warm','views'] };

/* ---------- розбір побажання («ШІ») ---------- */
const RX = [
  ['mushrooms', /гриб|(^|[^а-яіїєґ])біл(і|их|ий|ого)([^а-яіїєґ]|$)|лисич|опень|маслюк|підберез/],
  ['berries', /ягід|ягод|чорниц|брусниц|журавлин|суниц|малин/],
  ['fishing', /риб|вудк|спінінг|клює|фідер/],
  ['swim', /купа|поплав|пляж|покупат/],
  ['camp', /намет|кемп|ночув|стоянк|з ночівл/],
  ['stars', /зор|зір|небо|галакт|метеор|телескоп/],
  ['history', /замок|замк|історі|музей|церкв|монастир|собор/],
  ['views', /краєвид|вид[иі]|полонин|водоспад|фото|гарн/],
  ['hike', /пішк|похід|піший|хайк|стежк|вершин|гор[уаи]/],
  ['offroad', /бездоріж|ґрунт|грунт|офроуд|офф|ендуро|джип|позашлях|покатат/],
  ['warm', /термал|басейн|джерел|спа|гаряч/],
  ['ski', /лиж|сноуборд/]
];
function parseWish(t) {
  t = (t || '').toLowerCase();
  const r = { hob: [], mode: null, days: null, region: null };
  RX.forEach(([id, rx]) => { if (rx.test(t)) r.hob.push(id); });
  if (/озер/.test(t) && !r.hob.includes('swim') && !r.hob.includes('fishing')) r.hob.push('swim');
  if (/мото|мотоцикл|ендуро/.test(t)) r.mode = 'moto';
  else if (/вело|велосипед|байк/.test(t)) r.mode = 'bike';
  else if (/джип|позашлях|4х4|4x4|нива/.test(t)) r.mode = 'jeep';
  else if (/авто|машин/.test(t)) r.mode = 'car';
  if (/один день|1 день|на день|одноден/.test(t)) r.days = 1;
  else if (/три дні|3 дні|триден/.test(t)) r.days = 3;
  else if (/два дні|2 дні|вихідні|з ночівл/.test(t)) r.days = 2;
  if (/закарпат|карпат|(^|\s)гори|полонин/.test(t)) r.region = 'zak';
  if (/волин|полісс|шацьк|світязь/.test(t)) r.region = 'volyn';
  const CITY = [['lutsk', /луцьк|луцька/], ['kovel', /ковел/], ['manevychi', /маневич/], ['volodymyr', /володимир/], ['shatsk', /шацьк/], ['rivne', /рівн/], ['lviv', /львів|львов/], ['kyiv', /київ|києв/], ['uzhhorod', /ужгород/], ['mukachevo', /мукачев/], ['khust', /хуст/], ['rakhiv', /рахів|рахов/]];
  const fm = t.match(/(?:з|із|від)\s+([а-яіїєґ'’-]+)/g) || [];
  for (const chunk of fm) { const c = CITY.find(([, rx]) => rx.test(chunk)); if (c) { r.from = c[0]; break; } }
  return r;
}

/* ---------- планувальник ---------- */
function scorePlace(p, o, start, maxR, style) {
  const d = hav(start, p);
  if (d > maxR) return null;
  const md = MODES[o.mode];
  if (!inSeason(p) && o.force !== p.id) return null;
  if (p.access === 'dirt' && o.mode === 'car' && o.dirt < 40 && o.force !== p.id) return null;
  const warns = new Set(p.legal);
  let s = 0, why = [];
  const hobs = o.hob.size ? [...o.hob] : ['views', 'history', 'swim', 'mushrooms'];
  hobs.forEach(h => {
    if (!p.hobbies.includes(h)) return;
    let w = 1;
    if (p.best && p.best[h] && !p.best[h].includes(MONTH)) w = 0.3;
    if (h === 'swim' && (p.legal.includes('noswim') || ![6,7,8,9].includes(MONTH))) w = 0;
    if (h === 'fishing' && [4,5].includes(MONTH)) { w = 0.2; warns.add('spawn'); }
    if (!hIn(h)) w = h === 'camp' ? 0.3 : 0;
    if (w > 0) { s += 3 * w; why.push(h); }
  });
  if (o.force === p.id) s += 50;
  if (!s) return null;
  if (o.region && p.region === o.region) s += 2;
  if (style === 'adv') { if (p.access === 'dirt') s += 2.5; if (p.hobbies.includes('offroad')) s += 1.5; if (p.hobbies.includes('stars') || p.hobbies.includes('camp')) s += 1; s -= d / maxR * 0.5; }
  else if (style === 'easy') { s -= d / maxR * 4; if (p.access === 'dirt') s -= 2; }
  else { s -= d / maxR * 1.5; if (p.access === 'dirt') s += (o.dirt - 40) / 40; }
  if (md.dirtOk < 1 && p.access === 'dirt') warns.add('_cardirt');
  return { p, s, d, why, warns };
}
function order(start, stops) {
  const out = [], left = stops.slice(); let cur = start;
  while (left.length) { left.sort((a, b) => hav(cur, a.p) - hav(cur, b.p)); const n = left.shift(); out.push(n); cur = n.p; }
  return out;
}
function surfaceOf(o, legKm, toPlace) {
  const md = o.mode; const k = o.dirt / 100;
  const main = legKm;
  let dirtShare = md === 'car' ? k * 0.12 : md === 'bike' ? k * 0.55 : k * 0.4;
  let gravelShare = md === 'car' ? k * 0.15 : k * 0.25;
  let tail = 0, tailKind = 'asphalt';
  if (toPlace) { if (toPlace.access === 'dirt') { tail = Math.min(12, main * 0.3); tailKind = 'dirt'; } else if (toPlace.access === 'gravel') { tail = Math.min(7, main * 0.25); tailKind = 'gravel'; } }
  const rest = main - tail;
  const r = { asphalt: rest * (1 - dirtShare - gravelShare), gravel: rest * gravelShare, dirt: rest * dirtShare };
  r[tailKind] += tail;
  return r;
}
function buildVariant(o, style) {
  const start = ST[o.from]; const md = MODES[o.mode];
  const maxR = Math.min(md.day * o.days / 2.1, style === 'easy' ? md.day * 0.45 : 9999) * (style === 'adv' ? 1.15 : 1);
  const cand = D.places.map(p => scorePlace(p, o, start, maxR, style)).filter(Boolean).sort((a, b) => b.s - a.s);
  if (!cand.length) return null;
  const budget = (style === 'easy' ? 7 : 10) * o.days;
  const maxStops = style === 'easy' ? o.days * 2 : o.days * 3 + 1;
  let pick = [];
  for (const c of cand) {
    if (pick.length >= maxStops) break;
    const trial = order(start, pick.concat([c]));
    const tt = timeOf(o, start, trial);
    if (tt.total <= budget && tt.drive <= DRIVE_CAP[o.mode] * o.days) pick = trial;
  }
  const stops = order(start, pick);
  if (!stops.length) return null;
  const tm = timeOf(o, start, stops);
  const warns = new Set(); stops.forEach(s => s.warns.forEach(w => warns.add(w)));
  return { style, stops, ...tm, warns: [...warns] };
}
function timeOf(o, start, stops) {
  const md = MODES[o.mode]; let cur = start, km = 0, drive = 0, stay = 0; const legs = []; const surf = { asphalt: 0, gravel: 0, dirt: 0 };
  const pts = stops.map(s => s.p).concat([start]);
  pts.forEach((p, i) => {
    const lk = hav(cur, p) * 1.3; const sf = surfaceOf(o, lk, i < stops.length ? p : null);
    const h = sf.asphalt / md.v.asphalt + sf.gravel / md.v.gravel + sf.dirt / md.v.dirt;
    legs.push({ km: lk, h }); km += lk; drive += h; Object.keys(surf).forEach(k => surf[k] += sf[k]);
    if (i < stops.length) stay += p.stay || 2;
    cur = p;
  });
  return { km, drive, stay, total: drive + stay, legs, surf, real: false };
}
function plan(o) {
  const vs = [];
  const seen = new Set();
  [['bal', 'Збалансований'], ['adv', 'Пригода'], ['easy', 'Легкий']].forEach(([st, name]) => {
    const v = buildVariant(o, st); if (!v) return;
    const key = v.stops.map(s => s.p.id).join(','); if (seen.has(key)) return; seen.add(key);
    v.name = name; v.id = 'r' + Date.now().toString(36) + st; v.opts = { from: o.from, days: o.days, mode: o.mode, dirt: o.dirt, hob: [...o.hob] };
    vs.push(v);
  });
  return vs;
}
function daysSplit(v) {
  const days = v.opts.days; if (days === 1) return [v.stops.map((_, i) => i)];
  const per = Math.ceil(v.stops.length / days); const out = [];
  for (let d = 0; d < days; d++) out.push(v.stops.map((_, i) => i).slice(d * per, d * per + per));
  return out.filter(x => x.length);
}
function narrative(v) {
  const o = v.opts; const hobs = [...new Set(v.stops.flatMap(s => s.why))].map(h => HOB[h].name.toLowerCase());
  const camp = v.stops.find(s => s.p.hobbies.includes('camp'));
  const st = ST[o.from];
  let t = `Я зібрав ${v.stops.length} ${v.stops.length === 1 ? 'зупинку' : v.stops.length < 5 ? 'зупинки' : 'зупинок'} від міста ${esc(st.name)}`;
  if (hobs.length) t += `, бо ти хочеш: <b>${esc(hobs.join(', '))}</b>`;
  t += '. ';
  const sl = D.season[MONTH]; if (sl) t += `У ${MONTHS[MONTH - 1].replace(/ого$/, 'ому').replace(/я$/, 'і').replace(/да$/, 'ді')} зараз: ${esc(sl[0].toLowerCase())}. `;
  if (o.days > 1) t += camp ? `Ночувати можна з наметом біля «${esc(camp.p.name)}», якщо це дозволено на місці. ` : `Житло на ніч краще знайти заздалегідь біля «${esc(v.stops[Math.floor(v.stops.length / 2)].p.name)}». `;
  const dep = v.drive > 6 ? '7:00' : v.drive > 3 ? '8:00' : '9:00';
  t += `Виїжджай о ${dep}, щоб усе встигнути засвітла.`;
  return t;
}

/* ---------- мапа ---------- */
let tilesOk = null; const maps = {};
function makeMap(el, cb) {
  if (!window.L) { el.innerHTML = '<div class="empty">Мапа не завантажилась</div>'; return null; }
  const m = L.map(el, { zoomControl: false, attributionControl: true }).setView([49.6, 24.2], 7);
  L.control.zoom({ position: 'topright' }).addTo(m);
  if (tilesOk !== false) {
    const tl = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 18, attribution: '© OpenStreetMap, © CARTO' });
    let ok = false, bad = 0;
    tl.on('tileload', () => { ok = true; tilesOk = true; });
    tl.on('tileerror', () => { bad++; if (!ok && bad > 2) { tilesOk = false; m.removeLayer(tl); schem(el); } });
    tl.addTo(m);
    setTimeout(() => { if (!ok) { tilesOk = false; if (m.hasLayer(tl)) m.removeLayer(tl); schem(el); } }, 5000);
  } else schem(el);
  cb && cb(m);
  return m;
}
function schem(el) {
  const w = el.parentElement; if (w.classList.contains('schem')) return;
  w.classList.add('schem');
  const n = document.createElement('div'); n.className = 'mapnote'; n.textContent = 'Схема без підкладки: тут мапа не вантажиться';
  w.appendChild(n);
}
const pinIcon = (color, txt, home) => L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: `<div class="pin${home ? ' home' : ''}" style="background:${color}">${txt || ''}</div>` });

/* ---------- навігація ---------- */
const NAV = [['home', 'Головна', 'home'], ['plan', 'Планувати', 'spark'], ['map', 'Мапа', 'map'], ['places', 'Місця', 'pin'], ['passport', 'Паспорт', 'stamp']];
const VIEWS = ['home', 'plan', 'route', 'map', 'places', 'passport', 'profile'];
let cur = 'home', prev = 'home';
function show(v, push = true) {
  if (!VIEWS.includes(v)) v = 'home';
  if (v === 'route' && !ROUTE) v = 'plan';
  if (v !== cur) prev = cur; cur = v;
  $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v));
  $$('#nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === v || (v === 'route' && b.dataset.v === 'plan')));
  $$('#nav button').forEach(b => { if (b.hasAttribute('aria-current')) b.setAttribute('aria-current', 'page'); });
  if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  window.scrollTo(0, 0);
  ({ home: renderHome, map: renderMapAll, places: renderPlaces, passport: renderPassport, profile: renderProfile, route: renderRoute })[v]?.();
  setTimeout(() => Object.values(maps).forEach(m => m && m.invalidateSize()), 60);
}
addEventListener('hashchange', () => show(location.hash.slice(1), false));
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); show(g.dataset.go); return; }
  if (e.target.closest('[data-back]')) { show(prev === cur ? 'home' : prev); return; }
  if (e.target.closest('[data-close]')) closeSheet();
  const pl = e.target.closest('[data-place]'); if (pl) openPlace(pl.dataset.place);
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* ---------- головна ---------- */
const HILLS = `<svg class="hills" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa760"/><stop offset="1" stop-color="#2b3510"/></linearGradient>
<linearGradient id="h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c7b35"/><stop offset="1" stop-color="#141a06"/></linearGradient>
<linearGradient id="h3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43511C"/><stop offset=".7" stop-color="#0d1004"/><stop offset="1" stop-color="#141414"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141414" stop-opacity="0"/><stop offset="1" stop-color="#141414"/></linearGradient></defs>
<path d="M0 120 C60 70 110 60 170 95 S280 40 330 70 S390 90 400 80 V240 H0z" fill="url(#h1)" opacity=".85"/>
<path d="M0 160 C50 120 120 110 180 140 S300 100 360 130 S395 140 400 135 V240 H0z" fill="url(#h2)"/>
<path d="M0 195 C70 165 140 170 210 190 S330 160 400 180 V240 H0z" fill="url(#h3)"/>
<g stroke="#e9ecd6" stroke-width=".8" opacity=".35" fill="none">${Array.from({ length: 46 }, (_, i) => { const x = i * 8.9 + 3, y = 150 + Math.sin(i * 1.7) * 12 + (i % 3) * 4; return `<path d="M${x} ${y} q2 -9 ${4 + (i % 4)} -${12 + (i % 5) * 2}"/>`; }).join('')}</g>
<rect y="170" width="400" height="70" fill="url(#fade)"/></svg>`;
function renderHome() {
  const name = S.profile.name.trim();
  const home = ST[S.profile.home] || ST.lutsk;
  const seasonal = D.places.filter(inSeason);
  $('#hero').innerHTML = `${HILLS}<div class="in"><p class="sm" style="color:#bdbdb7;margin-bottom:6px">${name ? 'Привіт, ' + esc(name) : 'Привіт'}</p>
    <h1>Вихідні<br><span>${esc(weekend())}</span></h1></div>
    <div class="stats"><span class="stat"><b>${seasonal.length}</b><i>/${D.places.length}</i><small>місць у сезоні</small></span>
    <button class="stat" data-go="plan" style="gap:10px"><b style="font-size:16px;letter-spacing:-.01em">Скласти маршрут</b>${I('next')}</button></div>`;
  $('#season-month').textContent = MONTHS_N[MONTH - 1];
  $('#season').innerHTML = (D.season[MONTH] || []).map(t => `<span class="chip">${esc(t)}</span>`).join('');
  const Q = [
    { t: 'Гриби поруч', s: 'Ліс, кошик, ґрунтовки', ic: 'mushroom', cls: 'card', o: { hob: ['mushrooms', 'berries'], days: 1, dirt: 40 } },
    { t: 'Озеро з наметом', s: 'Два дні біля води', ic: 'tent', cls: 'card dk', o: { hob: ['swim', 'camp', 'fishing'], days: 2 } },
    { t: 'Мото по ґрунтовках', s: 'Полонини й ліси', ic: 'moto', cls: 'card ol', o: { hob: ['offroad', 'views'], mode: 'moto', dirt: 80, days: 2 } },
    { t: 'Замки за день', s: 'Історія й кава', ic: 'castle', cls: 'card sg', o: { hob: ['history'], days: 1, dirt: 0 } }
  ];
  $('#quick').innerHTML = Q.map((q, i) => `<button class="${q.cls}" data-q="${i}" style="text-align:left;display:grid;gap:26px;padding:18px">
    <span class="ibtn" style="${q.cls.includes('dk') || q.cls.includes('ol') ? 'background:#2a2a28;color:#fff' : 'background:#F0F0EC'}">${I(q.ic)}</span>
    <span><h3>${q.t}</h3><span class="sm" style="opacity:.7">${q.s}</span></span></button>`).join('');
  $$('#quick [data-q]').forEach(b => b.onclick = () => { const q = Q[b.dataset.q].o; setForm({ hob: q.hob, days: q.days, mode: q.mode || 'car', dirt: q.dirt ?? 30, wish: '', force: null }); show('plan'); runPlan(); });
  renderTrip();
  $('#saved').innerHTML = S.saved.length ? S.saved.map(r => routeItem(r)).join('') : `<div class="card empty">Тут з'являться маршрути, які ти збережеш.</div>`;
  $$('#saved [data-open]').forEach(b => b.onclick = () => { ROUTE = S.saved.find(r => r.id === b.dataset.open); show('route'); });
  const picks = seasonal.map(p => ({ p, d: hav(home, p) })).sort((a, b) => a.d - b.d).slice(0, 4);
  $('#picks').innerHTML = picks.map(({ p, d }) => placeItem(p, `${kmW(d * 1.3)} км від міста ${home.name}`)).join('');
}
function routeItem(r) {
  return `<button class="item" data-open="${esc(r.id)}"><span class="th" style="background:${r.style === 'adv' ? 'var(--dark)' : r.style === 'easy' ? 'var(--sage)' : 'var(--olive)'}"><span style="position:absolute;inset:0;display:grid;place-items:center;color:${r.style === 'easy' ? '#141414' : '#fff'}">${I(MODES[r.opts.mode].icon)}</span></span>
  <span class="tx"><b>${esc(r.title || r.stops.map(s => PL[s.id]?.name).join(' → '))}</b><span class="m sm">${kmW(r.km)} км · ${r.opts.days} ${r.opts.days === 1 ? 'день' : 'дні'} · ${esc(ST[r.opts.from].name)}</span></span><span class="go">${I('next')}</span></button>`;
}
function placeItem(p, sub) {
  return `<button class="item" data-place="${p.id}">${thumb(p)}<span class="tx"><b>${esc(p.name)}</b><span class="m sm">${esc(sub || REG[p.region])}</span>
  <span class="tags" style="margin-top:4px">${p.hobbies.slice(0, 3).map(h => `<span class="tag">${HOB[h].name}</span>`).join('')}</span></span><span class="go">${I('next')}</span></button>`;
}
function renderTrip() {
  const t = S.trip; const el = $('#trip-active');
  if (!t) { el.innerHTML = ''; return; }
  const back = new Date(t.back); const late = Date.now() > back.getTime();
  el.innerHTML = `<div class="card ${late ? 'dk' : 'sg'}" style="margin-top:12px;display:grid;gap:12px">
   <div class="row sp"><span class="tag ${late ? 'w' : ''}" style="${late ? '' : 'background:#fff'}">${I('shield')} Безпечна поїздка</span><span class="sm">${late ? 'Час повернення минув' : 'Повернення о ' + back.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</span></div>
   <h3>${esc(t.title)}</h3>
   <div class="row"><button class="btn sm ${late ? 'sg' : ''}" id="trip-done">Я повернувся</button><button class="btn sm ln" id="trip-msg">Повідомлення</button></div></div>`;
  $('#trip-done').onclick = () => { S.trip = null; save(); renderTrip(); toast('Добре, що ти вдома'); };
  $('#trip-msg').onclick = () => copy(t.msg);
}

/* ---------- форма планувальника ---------- */
function setForm(o) {
  Object.assign(F, o);
  if (o.hob) F.hob = new Set(o.hob);
  syncForm();
}
function syncForm() {
  $('#wish').value = F.wish; $('#from').value = F.from; $('#days').value = String(F.days); $('#dirt').value = F.dirt;
  $$('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === F.mode));
  $$('#hob button').forEach(b => b.setAttribute('aria-pressed', F.hob.has(b.dataset.h)));
  dirtLabel();
}
function dirtLabel() { const v = +$('#dirt').value; $('#dirt-l').textContent = v <= 20 ? 'тільки асфальт' : v <= 50 ? 'можна ґрунтовки' : v <= 80 ? 'більше ґрунтовок' : 'максимум бездоріжжя'; }
function initForm() {
  $('#from').innerHTML = D.starts.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  $('#p-home').innerHTML = $('#from').innerHTML;
  $('#mode').innerHTML = Object.entries(MODES).map(([k, m]) => `<button type="button" data-m="${k}" aria-pressed="false">${I(m.icon)}<span>${m.name}</span></button>`).join('');
  $('#hob').innerHTML = D.hobbies.map(h => `<button type="button" class="chip" data-h="${h.id}" aria-pressed="false">${I(h.icon)}${h.name}</button>`).join('');
  const EX = ['Білі й намет на 2 дні', 'Мото по полонинах', 'Риба і зорі', 'Замки на день'];
  $('#wish-ex').innerHTML = EX.map(x => `<button type="button" class="tag" data-ex="${esc(x)}" style="min-height:36px">${esc(x)}</button>`).join('');
  $$('#wish-ex [data-ex]').forEach(b => b.onclick = () => { $('#wish').value = b.dataset.ex; applyWish(); });
  $('#go-plan').innerHTML = `${I('spark')} Скласти маршрут`;
  $$('#mode button').forEach(b => b.onclick = () => { F.mode = b.dataset.m; syncForm(); });
  $$('#hob button').forEach(b => b.onclick = () => { const h = b.dataset.h; F.hob.has(h) ? F.hob.delete(h) : F.hob.add(h); syncForm(); });
  $('#dirt').oninput = () => { F.dirt = +$('#dirt').value; dirtLabel(); };
  $('#from').onchange = () => F.from = $('#from').value;
  $('#days').onchange = () => F.days = +$('#days').value;
  $('#wish').addEventListener('change', applyWish);
  $('#plan-form').onsubmit = e => { e.preventDefault(); applyWish(); runPlan(); };
  syncForm();
}
function applyWish() {
  F.wish = $('#wish').value;
  const r = parseWish(F.wish);
  r.hob.forEach(h => F.hob.add(h));
  if (r.mode) F.mode = r.mode;
  if (r.days) F.days = r.days;
  if (r.from) F.from = r.from;
  F.region = r.region;
  if (r.hob.includes('offroad') && F.dirt < 60) F.dirt = 70;
  syncForm();
  return r;
}
function runPlan() {
  const out = $('#plan-out');
  const parsed = parseWish(F.wish);
  const heard = [...F.hob].map(h => HOB[h].name.toLowerCase());
  out.innerHTML = `<div class="ai think"><div class="dots"><i></i><i></i><i></i></div><span>Підбираю місця з бази, рахую кілометри й перевіряю заборони…</span></div>`;
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => {
    const off = [...F.hob].filter(h => !hIn(h));
    let alt = false;
    PLAN = plan({ ...F, region: F.region || parsed.region });
    if (!PLAN.length && off.length) {
      const sh = new Set([...F.hob].filter(hIn).concat(WINTER_HOB[MONTH] || ['views', 'history']));
      PLAN = plan({ ...F, hob: sh, region: F.region || parsed.region }); alt = PLAN.length > 0;
    }
    const offTxt = off.length ? `<div class="warn">${I('alert')}<div><b>Зараз не сезон: ${esc(off.map(h => HOB[h].name.toLowerCase()).join(', '))}</b><p>${alt ? 'Тому я підібрав те, що в сезоні у ' + esc(MONTHS_N[MONTH - 1].toLowerCase().replace(/ень$/, 'ні').replace(/ий$/, 'ому')) + '.' : 'Ці заняття я врахував слабше.'}</p></div></div>` : '';
    const coldTxt = ['moto', 'bike'].includes(F.mode) && [11,12,1,2,3].includes(MONTH) ? `<div class="warn">${I('alert')}<div><b>Холодний сезон</b><p>Дорога може бути слизькою, а світловий день короткий. Плануй повернення засвітла.</p></div></div>` : '';
    if (!PLAN.length) {
      out.innerHTML = `<div class="card empty"><h3 style="color:var(--ink);margin-bottom:8px">Нічого не знайшлося</h3>Спробуй інше місто старту, більше днів або інші хобі. Деякі заняття зараз не в сезоні.</div>`;
      return;
    }
    out.innerHTML = `<div class="ai">${I('spark')} <b>Зрозумів так:</b> ${esc(MODES[F.mode].name.toLowerCase())}, ${F.days} ${F.days === 1 ? 'день' : 'дні'}, з міста ${esc(ST[F.from].name)}${heard.length ? ', ' + esc(heard.join(', ')) : ''}. Ось ${PLAN.length} ${PLAN.length === 1 ? 'варіант' : 'варіанти'}.</div>${offTxt}${coldTxt}
      ${PLAN.map((v, i) => variantCard(v, i)).join('')}`;
    $$('#plan-out [data-v]').forEach(b => b.onclick = () => { ROUTE = toSaved(PLAN[b.dataset.v]); S.last = ROUTE; save(); show('route'); });
  }, 650);
}
function variantCard(v, i) {
  const cls = v.style === 'adv' ? 'dark' : v.style === 'easy' ? 'sage' : 'light';
  const tot = v.surf.asphalt + v.surf.gravel + v.surf.dirt || 1;
  return `<button class="var ${cls}" data-v="${i}">
   <div class="row sp"><span class="tag ${cls === 'light' ? 'g' : ''}" style="${cls === 'sage' ? 'background:rgba(255,255,255,.55)' : ''}">${esc(v.name)}</span><span class="go" style="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:${cls === 'dark' ? '#2a2a28' : cls === 'sage' ? 'rgba(255,255,255,.55)' : '#F0F0EC'}">${I('next')}</span></div>
   <h3>${v.stops.map(s => esc(s.p.name)).join(' <span style="opacity:.45">→</span> ')}</h3>
   <div class="kpis"><span class="big">${kmW(v.km)}<small>км</small></span><span class="big">${fmtH(v.drive).replace(/ хв/, '<small>хв</small>').replace(/ год/, '<small>год</small>')}</span><span class="big">${v.stops.length}<small>зуп.</small></span></div>
   <div class="bar">${barSpans(v.surf, tot)}</div>
  </button>`;
}
const barSpans = (sf, tot) => `<span style="width:${sf.asphalt / tot * 100}%;background:var(--asph)"></span><span style="width:${sf.gravel / tot * 100}%;background:var(--sage)"></span><span style="width:${sf.dirt / tot * 100}%;background:var(--olive)"></span>`;
function toSaved(v) {
  return { id: v.id, style: v.style, name: v.name, title: '', opts: v.opts, km: v.km, drive: v.drive, stay: v.stay, surf: v.surf, legs: v.legs, real: false, geom: null,
    stops: v.stops.map(s => ({ id: s.p.id, why: s.why })), warns: v.warns, note: narrative(v), created: Date.now() };
}

/* ---------- маршрут ---------- */
function renderRoute() {
  const r = ROUTE; const st = ST[r.opts.from];
  const stops = r.stops.map(s => PL[s.id]).filter(Boolean);
  const tot = r.surf.asphalt + r.surf.gravel + r.surf.dirt || 1;
  const isSaved = S.saved.some(x => x.id === r.id);
  $('#b-back').innerHTML = I('back'); $('#b-back2').innerHTML = I('back');
  $('#route-actions').innerHTML = `<button class="ibtn" id="r-save" aria-label="${isSaved ? 'Прибрати зі збережених' : 'Зберегти'}" style="${isSaved ? 'background:var(--olive);color:#fff' : ''}">${I('save')}</button><button class="ibtn dk" id="r-trip" aria-label="Почати поїздку">${I('shield')}</button>`;
  const days = daysSplit({ stops, opts: r.opts });
  const warnKeys = r.warns.filter(w => D.legal[w]);
  let idx = 0;
  $('#route').innerHTML = `
   <span class="tag g" style="margin-bottom:10px">${esc(r.name)} · ${esc(MODES[r.opts.mode].name)}</span>
   <h1 style="margin:10px 0 16px">${esc(st.name)} <span class="m">→ ${stops.length} ${stops.length === 1 ? 'місце' : stops.length < 5 ? 'місця' : 'місць'}</span></h1>
   <div class="mapw" id="route-map-w"><div class="map" id="route-map"></div></div>
   <div class="card dk" style="margin-top:12px;display:grid;gap:16px">
     <div class="kpis"><span class="big" id="r-km">${kmW(r.km)}<small>км</small></span><span class="big" id="r-h" style="font-size:32px">${esc(fmtH(r.drive))}</span></div>
     <div><div class="bar">${barSpans(r.surf, tot)}</div>
     <div class="legend"><span><i style="background:#fff"></i>Асфальт ${kmW(r.surf.asphalt)} км</span><span><i style="background:var(--sage)"></i>Ґрунт ${kmW(r.surf.gravel)} км</span><span><i style="background:var(--olive)"></i>Бездоріжжя ${kmW(r.surf.dirt)} км</span></div></div>
     <p class="sm" id="r-src" style="color:#9a9a94">${r.real ? 'Кілометраж за дорогами OpenStreetMap. Покриття оцінене.' : 'Кілометраж і покриття оцінені за прямою з поправкою на дороги.'}</p>
   </div>
   <div class="ai" style="margin-top:12px">${I('spark')} ${r.note}</div>
   ${warnKeys.length ? `<div class="sec"><h2>Перевір перед виїздом</h2></div><div class="stack">${warnKeys.map(w => `<div class="warn">${I('alert')}<div><b>${esc(D.legal[w].title)}</b><p>${esc(D.legal[w].text)}</p></div></div>`).join('')}${r.warns.includes('_cardirt') ? `<div class="warn">${I('alert')}<div><b>Ґрунтовки на легковику</b><p>Частина місць має ґрунтовий під'їзд. Після дощу краще не ризикувати.</p></div></div>` : ''}</div>` : ''}
   ${days.map((d, di) => `<div class="sec"><h2>${days.length > 1 ? 'День ' + (di + 1) : 'План дня'}</h2></div><div class="card"><div class="tl">
     ${di === 0 ? `<div class="st"><span class="n h">${I('home', 2)}</span><div><b>Старт: ${esc(st.name)}</b></div></div>` : ''}
     ${d.map(i => { const p = stops[i]; const leg = r.legs[i]; idx++; return `<div class="st"><span class="n">${i + 1}</span><div style="display:grid;gap:6px"><p class="leg">${kmW(leg.km)} км · ${esc(fmtH(leg.h))} у дорозі</p>
       <button data-place="${p.id}" style="text-align:left"><b>${esc(p.name)}</b> <span class="m sm">· ${esc(fmtH(p.stay || 2))} на місці</span></button>
       <p class="sm m">${esc(p.tip)}</p><div class="tags">${(r.stops[i].why || []).map(h => `<span class="tag g">${HOB[h].name}</span>`).join('')}</div></div></div>`; }).join('')}
     ${di === days.length - 1 ? `<div class="st"><span class="n h">${I('home', 2)}</span><div><p class="leg">${kmW(r.legs[r.legs.length - 1].km)} км назад</p><b>Фініш: ${esc(st.name)}</b></div></div>` : `<div class="st"><span class="n h">${I('tent', 2)}</span><div><b>Ночівля</b><p class="sm m">${stops[d[d.length - 1]].hobbies.includes('camp') ? 'Намет у дозволеному місці біля «' + esc(stops[d[d.length - 1]].name) + '»' : 'Житло поблизу «' + esc(stops[d[d.length - 1]].name) + '». Шукай заздалегідь.'}</p></div></div>`}
   </div></div>`).join('')}
   <div class="sec"><h2>Що взяти</h2></div>
   <div class="card"><div class="tags">${packList(r, stops).map(x => `<span class="tag" style="font-size:13px;padding:8px 14px">${esc(x)}</span>`).join('')}</div></div>
   <div class="sec"><h2>Експорт</h2></div>
   <div class="grid2"><button class="btn ln" id="gpx-copy">${I('copy')} GPX</button><button class="btn ln" id="gpx-dl">${I('route')} Файл GPX</button></div>
   <p class="m sm" style="margin:10px 4px 0">GPX відкривається в OsmAnd, Locus, Organic Maps, Garmin.</p>
   <div style="margin-top:18px"><button class="btn" id="r-trip2">${I('shield')} Почати поїздку</button></div>`;
  $('#r-save').onclick = () => { const i = S.saved.findIndex(x => x.id === r.id); if (i >= 0) { S.saved.splice(i, 1); toast('Прибрав зі збережених'); } else { S.saved.unshift(r); toast('Маршрут збережено'); } save(); renderRoute(); };
  $('#r-trip').onclick = $('#r-trip2').onclick = () => openTrip(r);
  $('#gpx-copy').onclick = () => copy(gpx(r));
  $('#gpx-dl').onclick = () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gpx(r)], { type: 'application/gpx+xml' })); a.download = 'marshrut.gpx'; document.body.appendChild(a); a.click(); a.remove(); toast('Файл GPX готовий'); } catch (e) { copy(gpx(r)); } };
  if (maps.route) { maps.route.remove(); maps.route = null; }
  maps.route = makeMap($('#route-map'), m => drawRoute(m, r, st, stops));
}
function drawRoute(m, r, st, stops) {
  const pts = [[st.lat, st.lon], ...stops.map(p => [p.lat, p.lon]), [st.lat, st.lon]];
  L.marker([st.lat, st.lon], { icon: pinIcon('#141414', I('home', 2), true) }).addTo(m);
  stops.forEach((p, i) => L.marker([p.lat, p.lon], { icon: pinIcon(TYPE_PIN[p.type], i + 1) }).addTo(m).bindPopup(`<b>${esc(p.name)}</b><br>${esc(REG[p.region])}`));
  let line; try { line = L.polyline(r.geom || pts, { color: '#43511C', weight: 4, opacity: .9, dashArray: r.geom ? null : '8 8' }).addTo(m); } catch (e) { return; }
  m.fitBounds(L.latLngBounds(pts).pad(0.18));
  if (!r.geom && r.real !== 'fail') realRoute(r, pts, line, m);
}
async function realRoute(r, pts, line, m) {
  const prof = r.opts.mode === 'bike' ? 'routed-bike' : 'routed-car';
  const coords = pts.map(p => p[1].toFixed(5) + ',' + p[0].toFixed(5)).join(';');
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
  try {
    const res = await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${coords}?overview=full&geometries=geojson`, { signal: ctl.signal });
    const j = await res.json(); clearTimeout(to);
    if (!j.routes || !j.routes[0]) throw 0;
    const rt = j.routes[0];
    r.geom = rt.geometry.coordinates.map(c => [c[1], c[0]]);
    const km = rt.distance / 1000; const k = km / (r.km || km);
    r.km = km; ['asphalt', 'gravel', 'dirt'].forEach(x => r.surf[x] *= k); r.legs = rt.legs.map((l, i) => ({ km: l.distance / 1000, h: r.legs[i] ? r.legs[i].h * (l.distance / 1000) / (r.legs[i].km || 1) : l.duration / 3600 }));
    r.drive = r.legs.reduce((a, b) => a + b.h, 0); r.real = true;
    line.setLatLngs(r.geom); line.setStyle({ dashArray: null });
    $('#r-km').innerHTML = `${kmW(r.km)}<small>км</small>`; $('#r-h').textContent = fmtH(r.drive);
    $('#r-src').textContent = 'Кілометраж за дорогами OpenStreetMap. Покриття оцінене.';
    if (S.saved.some(x => x.id === r.id)) save();
  } catch (e) { clearTimeout(to); r.real = 'fail'; }
}
function packList(r, stops) {
  const h = new Set(stops.flatMap(p => p.hobbies)); const why = new Set(r.stops.flatMap(s => s.why || []));
  const L2 = ['Паспорт', 'Повербанк', 'Офлайн-мапа', 'Аптечка', 'Вода'];
  if (why.has('mushrooms')) L2.push('Кошик і ніж', 'Довгі рукави від кліщів');
  if (why.has('berries')) L2.push('Контейнер для ягід');
  if (why.has('fishing')) L2.push('Снасті й квиток рибалки, якщо треба');
  if (why.has('swim') || why.has('warm')) L2.push('Купальник і рушник');
  if (why.has('camp') || r.opts.days > 1) L2.push('Намет або бронь житла', 'Газовий пальник');
  if (why.has('stars')) L2.push('Теплий одяг на ніч', 'Ліхтарик з червоним світлом');
  if (h.has('mountain') || stops.some(p => p.type === 'mountain')) L2.push('Дощовик', 'Трекінгове взуття');
  if (r.opts.mode === 'moto' || r.opts.mode === 'bike') L2.push('Шолом і захист', 'Ремкомплект');
  if (r.opts.mode === 'jeep' || r.opts.dirt > 60) L2.push('Буксирний трос', 'Лопата');
  return [...new Set(L2)];
}
function gpx(r) {
  const st = ST[r.opts.from]; const stops = r.stops.map(s => PL[s.id]);
  const x = s => esc(s);
  const pts = [st, ...stops, st];
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Vyhidni" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${x(r.name + ': ' + st.name)}</name></metadata>
${stops.map(p => `<wpt lat="${p.lat}" lon="${p.lon}"><name>${x(p.name)}</name><desc>${x(p.tip)}</desc></wpt>`).join('\n')}
${r.geom ? `<trk><name>${x(r.name)}</name><trkseg>${r.geom.filter((_, i) => i % 3 === 0).map(c => `<trkpt lat="${c[0].toFixed(5)}" lon="${c[1].toFixed(5)}"/>`).join('')}</trkseg></trk>` : `<rte><name>${x(r.name)}</name>${pts.map(p => `<rtept lat="${p.lat}" lon="${p.lon}"><name>${x(p.name)}</name></rtept>`).join('')}</rte>`}
</gpx>`;
}

/* ---------- безпечна поїздка ---------- */
function openTrip(r) {
  const st = ST[r.opts.from]; const stops = r.stops.map(s => PL[s.id]);
  const backDef = new Date(now.getTime() + (r.drive + r.stay + 1) * 3600e3 / Math.max(1, r.opts.days > 1 ? 1 : 1));
  const hh = String(Math.min(23, backDef.getHours())).padStart(2, '0') + ':' + String(backDef.getMinutes()).padStart(2, '0');
  openSheet(`<h2 style="margin-bottom:6px">Безпечна поїздка</h2><p class="m" style="margin-bottom:14px">Скажи рідним, куди їдеш і коли повернешся.</p>
   <div class="card stack"><label class="f">Кому повідомляєш<input type="text" id="t-contact" value="${esc(S.profile.contact)}" placeholder="Напр.: мама"></label>
   <label class="f">Повернуся до (сьогодні${r.opts.days > 1 ? ' або в останній день' : ''})<input type="time" id="t-back" value="${hh}"></label></div>
   <div class="sec"><h2>Повідомлення</h2></div><pre class="code" id="t-msg"></pre>
   <div class="grid2" style="margin-top:12px"><button class="btn ln" id="t-copy">${I('copy')} Копіювати</button><button class="btn" id="t-start">Почати</button></div>`);
  const msg = () => { const c = $('#t-contact').value.trim(); return `${c ? c + ', я' : 'Я'} їду ${MODES[r.opts.mode].name.toLowerCase()} з міста ${st.name}: ${stops.map(p => p.name).join(' → ')}. Повернуся до ${$('#t-back').value}${r.opts.days > 1 ? ' в останній день (' + r.opts.days + ' дні)' : ''}. Якщо не вийду на зв'язок до цього часу, подзвони мені.`; };
  const upd = () => $('#t-msg').textContent = msg(); upd();
  $('#t-contact').oninput = upd; $('#t-back').oninput = upd;
  $('#t-copy').onclick = () => copy(msg());
  $('#t-start').onclick = () => {
    const [h, m] = $('#t-back').value.split(':').map(Number); const b = new Date(); b.setHours(h, m, 0, 0); if (r.opts.days > 1) b.setDate(b.getDate() + r.opts.days - 1);
    S.trip = { title: stops.map(p => p.name).join(' → '), back: b.getTime(), msg: msg() }; S.profile.contact = $('#t-contact').value.trim(); save(); closeSheet(); toast('Поїздку почато. Скопіюй повідомлення рідним'); show('home');
  };
}

/* ---------- місце ---------- */
function openPlace(id) {
  const p = PL[id]; if (!p) return; const v = S.visited[id];
  const home = ST[S.profile.home] || ST.lutsk;
  openSheet(`<div style="height:170px;border-radius:var(--r-xl);background:${TYPE_BG[p.type]};position:relative;overflow:hidden;display:grid;place-items:center;color:#fff">
    <span style="width:64px;height:64px;display:block;opacity:.9">${I(TYPE_ICON[p.type], 1.2)}</span>
    <span class="tag" style="position:absolute;left:14px;top:14px;background:rgba(255,255,255,.85)">${esc(REG[p.region])}</span>
    ${inSeason(p) ? '<span class="tag g" style="position:absolute;right:14px;top:14px">У сезоні</span>' : '<span class="tag" style="position:absolute;right:14px;top:14px;background:rgba(255,255,255,.85)">Не сезон</span>'}</div>
   <h2 style="margin:16px 0 8px">${esc(p.name)}</h2>
   <p class="m sm" style="margin-bottom:12px">${kmW(hav(home, p) * 1.3)} км від міста ${esc(home.name)} · під'їзд: ${({ asphalt: 'асфальт', gravel: 'ґрунт і щебінь', dirt: 'ґрунтовка', foot: 'тільки пішки' })[p.access]}</p>
   <div class="tags" style="margin-bottom:14px">${p.hobbies.map(h => `<span class="tag g">${HOB[h].name}</span>`).join('')}</div>
   <div class="card stack"><p>${esc(p.fact)}</p><p class="m sm">${esc(p.tip)}</p><p class="m sm">Сезон: ${p.months.length === 12 ? 'цілий рік' : p.months.map(m => MONTHS_N[m - 1].slice(0, 3).toLowerCase()).join(', ')}</p></div>
   ${p.legal.length ? `<div class="stack" style="margin-top:12px">${p.legal.map(w => `<div class="warn">${I('alert')}<div><b>${esc(D.legal[w].title)}</b><p>${esc(D.legal[w].text)}</p></div></div>`).join('')}</div>` : ''}
   <div class="stack" style="margin-top:14px"><button class="btn" id="pl-plan">${I('spark')} Маршрут сюди</button>
   ${v ? `<div class="card stack"><b>${I('stamp')} Ти тут був ${new Date(v.date).toLocaleDateString('uk-UA')}</b><textarea id="pl-note" placeholder="Нотатка в щоденник">${esc(v.note || '')}</textarea><div class="grid2"><button class="btn sm ln" id="pl-un">Прибрати штамп</button><button class="btn sm sg" id="pl-save">Зберегти</button></div></div>`
       : `<button class="btn ln" id="pl-visit">${I('stamp')} Я тут був</button>`}</div>`);
  $('#pl-plan').onclick = () => { closeSheet(); setForm({ hob: p.hobbies.filter(h => h !== 'offroad').slice(0, 3), force: p.id, from: nearestStart(p), wish: '', mode: p.access === 'dirt' ? (F.mode === 'car' ? 'car' : F.mode) : F.mode, dirt: p.access === 'dirt' ? Math.max(F.dirt, 50) : F.dirt }); show('plan'); runPlan(); F.force = null; };
  if (v) { $('#pl-save').onclick = () => { S.visited[id].note = $('#pl-note').value; save(); toast('Збережено в щоденник'); }; $('#pl-un').onclick = () => { delete S.visited[id]; save(); closeSheet(); refreshCur(); }; }
  else $('#pl-visit').onclick = () => { S.visited[id] = { date: Date.now(), note: '' }; save(); toast('Новий штамп у паспорті'); openPlace(id); refreshCur(); };
}
function nearestStart(p) {
  const home = ST[S.profile.home] || ST.lutsk;
  if (hav(home, p) < 260) return home.id;
  return D.starts.filter(s => s.region === p.region).sort((a, b) => hav(a, p) - hav(b, p))[0]?.id || home.id;
}
const refreshCur = () => ({ passport: renderPassport, places: renderPlaces, home: renderHome })[cur]?.();
function openSheet(html) { $('#sheet-pn').innerHTML = '<div class="grab"></div>' + html; $('#sheet').classList.add('on'); document.body.style.overflow = 'hidden'; }
function closeSheet() { $('#sheet').classList.remove('on'); document.body.style.overflow = ''; }

/* ---------- мапа всіх ---------- */
let mapF = 'all', allLayer = null;
function renderMapAll() {
  $('#map-f').innerHTML = [['all', 'Усі'], ['season', 'У сезоні'], ...D.hobbies.map(h => [h.id, h.name])].map(([k, n]) => `<button class="chip" data-mf="${k}" aria-pressed="${mapF === k}">${n}</button>`).join('');
  $$('#map-f [data-mf]').forEach(b => b.onclick = () => { mapF = b.dataset.mf; renderMapAll(); });
  if (!maps.all) maps.all = makeMap($('#map-all'));
  const m = maps.all; if (!m) return;
  if (allLayer) m.removeLayer(allLayer);
  const list = D.places.filter(p => mapF === 'all' || (mapF === 'season' ? inSeason(p) : p.hobbies.includes(mapF)));
  allLayer = L.layerGroup(list.map(p => L.marker([p.lat, p.lon], { icon: pinIcon(TYPE_PIN[p.type], '') }).on('click', () => openPlace(p.id)))).addTo(m);
  if (list.length) m.fitBounds(L.latLngBounds(list.map(p => [p.lat, p.lon])).pad(0.15));
}

/* ---------- місця ---------- */
let regF = 'all';
function renderPlaces() {
  $('#reg-f').innerHTML = [['all', 'Усі'], ['volyn', 'Волинь'], ['zak', 'Закарпаття'], ['season', 'У сезоні']].map(([k, n]) => `<button class="chip" data-rf="${k}" aria-pressed="${regF === k}">${n}</button>`).join('');
  $$('#reg-f [data-rf]').forEach(b => b.onclick = () => { regF = b.dataset.rf; renderPlaces(); });
  const q = $('#q').value.trim().toLowerCase();
  const list = D.places.filter(p => (regF === 'all' || p.region === regF || (regF === 'season' && inSeason(p))) &&
    (!q || (p.name + ' ' + p.fact + ' ' + p.hobbies.map(h => HOB[h].name).join(' ')).toLowerCase().includes(q)));
  $('#plist').innerHTML = list.length ? list.map(p => placeItem(p, REG[p.region] + (S.visited[p.id] ? ' · був тут' : ''))).join('') : '<div class="card empty">Нічого не знайшлося</div>';
}

/* ---------- паспорт ---------- */
function renderPassport() {
  const ids = Object.keys(S.visited).filter(id => PL[id]); const n = ids.length, t = D.places.length;
  const lvl = n >= 20 ? 'Легенда доріг' : n >= 10 ? 'Досвідчений мандрівник' : n >= 4 ? 'Мандрівник' : 'Новачок';
  $('#pass-sum').innerHTML = `<div class="row sp" style="margin-bottom:18px"><span class="tag" style="background:rgba(255,255,255,.15);color:#fff">${esc(lvl)}</span><span class="sm" style="opacity:.7">${S.saved.length} збережених маршрутів</span></div>
    <span class="big" style="color:#fff">${n}<small style="color:var(--sage)">/ ${t} місць</small></span>
    <div class="bar" style="margin-top:16px;background:rgba(255,255,255,.18)"><span style="width:${n / t * 100}%;background:var(--sage)"></span></div>`;
  $('#stamps').innerHTML = D.places.map(p => `<button class="stamp ${S.visited[p.id] ? 'got' : ''}" data-place="${p.id}"><span><span class="ic">${I(TYPE_ICON[p.type])}</span>${esc(p.name)}</span></button>`).join('');
  const diary = ids.map(id => ({ p: PL[id], v: S.visited[id] })).sort((a, b) => b.v.date - a.v.date);
  $('#diary').innerHTML = diary.length ? diary.map(({ p, v }) => `<button class="item" data-place="${p.id}">${thumb(p)}<span class="tx"><b>${esc(p.name)}</b><span class="m sm">${new Date(v.date).toLocaleDateString('uk-UA')}${v.note ? ' · ' + esc(v.note.slice(0, 70)) : ''}</span></span></button>`).join('')
    : '<div class="card empty">Відкрий місце й натисни «Я тут був», щоб отримати перший штамп.</div>';
}

/* ---------- профіль ---------- */
function renderProfile() {
  $('#p-name').value = S.profile.name; $('#p-home').value = S.profile.home; $('#p-contact').value = S.profile.contact;
  $('#about').innerHTML = `<p><b>Працює зараз:</b> розбір побажання текстом, три варіанти маршруту, кілометраж, покриття, правові попередження, сезони, мапа, паспорт, безпечна поїздка, GPX.</p>
   <p class="m sm">«ШІ» поки локальний: правила на пристрої замість мовної моделі. Демо-база: ${D.places.length} місць Волині й Закарпаття, координати орієнтовні. Дані зберігаються лише в цьому браузері.</p>
   <button class="btn sm ln" id="p-reset">${I('trash')} Стерти мої дані</button>`;
  $('#p-reset').onclick = () => { S = { profile: { name: '', home: 'lutsk', contact: '' }, saved: [], visited: {}, trip: null, last: null }; save(); renderProfile(); toast('Дані стерто'); };
}
['p-name', 'p-home', 'p-contact'].forEach(id => document.getElementById(id).addEventListener('input', () => {
  S.profile = { name: $('#p-name').value, home: $('#p-home').value, contact: $('#p-contact').value }; F.from = S.profile.home; save();
}));
$('#p-home') && $('#p-home').addEventListener('change', () => { S.profile.home = $('#p-home').value; F.from = S.profile.home; $('#from').value = F.from; save(); });
$('#q').addEventListener('input', renderPlaces);

/* ---------- старт ---------- */
$('#logo').innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#E7EAD4" stroke-width="2" stroke-linecap="round"><path d="M6 19c0-6 4-8 6-8s4-2 4-7"/><circle cx="6" cy="19" r="1.6" fill="#E7EAD4"/><circle cx="16" cy="4" r="1.6" fill="#BCC388" stroke="#BCC388"/></svg>`;
$('#b-prof').innerHTML = I('user');
$('#b-back').innerHTML = I('back'); $('#b-back2').innerHTML = I('back');
$('#nav').innerHTML = NAV.map(([v, n, ic]) => `<button data-v="${v}" aria-label="${n}">${I(ic)}<span>${n}</span></button>`).join('');
$$('#nav button').forEach(b => b.onclick = () => show(b.dataset.v));
initForm();
if (S.last) ROUTE = S.last;
show(location.hash.slice(1) || 'home', false);
}
