const D = window.APP_DATA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const MONTHS_N = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const MONTHS_IN = ['січні', 'лютому', 'березні', 'квітні', 'травні', 'червні', 'липні', 'серпні', 'вересні', 'жовтні', 'листопаді', 'грудні'];
const MONTHS_S = ['січ.', 'лют.', 'бер.', 'квіт.', 'трав.', 'черв.', 'лип.', 'серп.', 'вер.', 'жовт.', 'лист.', 'груд.'];
const DOW = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const REG = { volyn: 'Волинь', zak: 'Закарпаття' };
const now = new Date();
const MONTH = now.getMonth() + 1;
document.documentElement.classList.add('season-' + ([12, 1, 2].includes(new Date().getMonth() + 1) ? 'winter' : [3, 4, 5].includes(new Date().getMonth() + 1) ? 'spring' : [6, 7, 8].includes(new Date().getMonth() + 1) ? 'summer' : 'autumn'));
const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) {} };
const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };

/* ---------- іконки ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  tree: '<path d="M12 3l-5 7h3l-4 6h12l-4-6h3z"/><path d="M12 16v5"/>',
  fire: '<path d="M12 3c1 3 4 4.5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/><path d="M5 21h14"/>',
  hut: '<path d="M3 12l9-8 9 8"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  fall: '<path d="M4 4h16"/><path d="M8 4v9M12 4v12M16 4v9"/><path d="M5 20c2-2 4-2 7 0s5 2 7 0"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  stamp: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
  car: '<path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M5 12h14"/>',
  moto: '<circle cx="5.5" cy="16" r="3"/><circle cx="18.5" cy="16" r="3"/><path d="M5.5 16l4-6h5l4 6M14 7h3l1.5 3M9.5 10L8 7H6"/>',
  bike: '<circle cx="5.5" cy="16.5" r="3.3"/><circle cx="18.5" cy="16.5" r="3.3"/><path d="M5.5 16.5L9 9h6l3.5 7.5M9 9l3 7.5 3-7.5M8 6h3"/>',
  jeep: '<path d="M3 15V10h3l2-3h7l2 3h4v5z"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/>',
  mushroom: '<path d="M3.5 11a8.5 6.5 0 0 1 17 0z"/><path d="M9.5 11v6.5a2.5 2.5 0 0 0 5 0V11"/>',
  berry: '<circle cx="9" cy="14" r="4"/><circle cx="16" cy="15" r="3.3"/><path d="M10 10c0-3 2-5 5-6M14 8c1.5-.5 3 0 4 1"/>',
  fish: '<path d="M3 12c3-4.5 9-6 14-2l3-3v10l-3-3c-5 4-11 2.5-14-2z"/><circle cx="14" cy="11" r=".8"/>',
  wave: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="16" cy="6.5" r="2.5"/>',
  tent: '<path d="M3 20L12 4l9 16z"/><path d="M12 4v16M8.5 20L12 13l3.5 7"/>',
  star: '<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>',
  castle: '<path d="M4 20V8h3V5h3v3h4V5h3v3h3v12z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>',
  mountain: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.5 10.5L9 12l1.5-1.5"/>',
  foot: '<path d="M8 3.5c2 0 3 2 3 4.5S10 13 8 13 5 10.5 5 8s1-4.5 3-4.5zM16 9c2 0 3 2 3 4.5S18 18 16 18s-3-2-3-4.5S14 9 16 9z"/><path d="M6.5 15.5h3M14.5 20.5h3"/>',
  track: '<path d="M5 21c1-5 3-9 7-12s5-5 5-6"/><path d="M9 21c1-4 3-7 6-9.5S19 7 19.5 5" stroke-dasharray="2 2.5"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  snow: '<path d="M12 2v20M4 7l16 10M20 7L4 17"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  alert: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
  spark: '<path d="M12 3c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7z"/><path d="M19 15c.3 1.7 1.1 2.6 2.8 2.8-1.7.3-2.6 1.1-2.8 2.8-.3-1.7-1.1-2.6-2.8-2.8 1.7-.3 2.6-1.1 2.8-2.8z"/>',
  church: '<path d="M12 2v4M10 4h4M7 21V11l5-4 5 4v10z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M3 21h18"/>',
  museum: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  share: '<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
  heart: '<path d="M12 20s-7.5-4.6-9-9.3C2 7 4.6 4 7.8 4c1.8 0 3.2 1 4.2 2.4C13 5 14.4 4 16.2 4 19.4 4 22 7 21 10.7 19.5 15.4 12 20 12 20z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>',
  rain: '<path d="M7 15h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 6.5 4.3 4.3 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>',
  download: '<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  swipe: '<path d="M4 12h16M15 7l5 5-5 5"/>'
};
const I = (n, w) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.pin}</svg>`;
const TYPE_ICON = { camp: 'tent', shelter: 'hut', picnic: 'fire', viewpoint: 'eye', spring: 'drop', beach: 'sun', fishing: 'fish', ski: 'snow', monument: 'castle', reserve: 'spark', lake: 'wave', river: 'fish', water: 'fall', forest: 'tree', castle: 'castle', church: 'church', museum: 'museum', mountain: 'mountain', meadow: 'spark', spa: 'drop', sight: 'star' };
const TYPE_BG = {
  camp: 'linear-gradient(150deg,#7d8a4c,#2b3510)', shelter: 'linear-gradient(150deg,#6f6146,#2a2418)', picnic: 'linear-gradient(150deg,#a9b577,#55662a)', viewpoint: 'linear-gradient(150deg,#BCC388,#43511C)', spring: 'linear-gradient(150deg,#9db3be,#4F6B7A)', beach: 'linear-gradient(150deg,#e1d7b8,#9a8c5f)', fishing: 'linear-gradient(150deg,#8aa3b2,#3c5563)', ski: 'linear-gradient(150deg,#c9d6df,#5F7F99)', monument: 'linear-gradient(150deg,#4a4a46,#151514)', reserve: 'linear-gradient(150deg,#6f7f35,#1e2609)',
  lake: 'linear-gradient(150deg,#BCC388,#5d6d2c)', river: 'linear-gradient(150deg,#a9b577,#43511C)', water: 'linear-gradient(150deg,#cdd3a6,#6c7b39)',
  forest: 'linear-gradient(150deg,#55662a,#151a07)', mountain: 'linear-gradient(150deg,#BCC388,#2e3812)', meadow: 'linear-gradient(150deg,#dfe3c4,#9aa65f)',
  castle: 'linear-gradient(150deg,#3a3a37,#0f0f0e)', church: 'linear-gradient(150deg,#3a3a37,#0f0f0e)', museum: 'linear-gradient(150deg,#4a4a46,#151514)',
  spa: 'linear-gradient(150deg,#d7dbb8,#8b9757)', sight: 'linear-gradient(150deg,#4a4a46,#151514)'
};
const TYPE_PIN = { camp: '#56663A', shelter: '#6F6146', picnic: '#7d8a4c', viewpoint: '#43511C', spring: '#4F6B7A', beach: '#9a8c5f', fishing: '#4F6B7A', ski: '#5F7F99', monument: '#141414', reserve: '#2b3510', lake: '#6f7f35', river: '#43511C', water: '#8c9a52', forest: '#2b3510', mountain: '#55652a', meadow: '#9aa65f', castle: '#141414', church: '#141414', museum: '#141414', spa: '#8c9a52', sight: '#141414' };
const HCOL = { mushrooms: '#A8681C', berries: '#8A3F5C', fishing: '#4F6B7A', swim: '#5A7C93', camp: '#56663A', stars: '#1F2A48', history: '#4A4540', views: '#43511C', hike: '#6F6146', offroad: '#6B4A2A', warm: '#A35A3A', ski: '#5F7F99' };
const PIN_V = { camp: ['#43C46B', '#1E8A47'], shelter: ['#A78BFA', '#6D4AE0'], picnic: ['#FFA94D', '#E8590C'], viewpoint: ['#FFD43B', '#F08C00'], spring: ['#4DD4FF', '#1C8ED8'], beach: ['#FFD166', '#F4A20B'], fishing: ['#4C9BFF', '#1F5FD6'], ski: ['#8FE3FF', '#3BA7E0'], monument: ['#FF7A7A', '#D63A3A'], reserve: ['#7BD957', '#2E9E3A'], lake: ['#38C8F0', '#0E83C9'], river: ['#4C9BFF', '#1F5FD6'], water: ['#3EE0D0', '#0BA39A'], forest: ['#5BCB6F', '#1F7A3A'], castle: ['#FF6B6B', '#C92A2A'], church: ['#FFB347', '#E06A00'], museum: ['#D08CFF', '#9036D8'], mountain: ['#B197FC', '#6741D9'], meadow: ['#C0EB75', '#74B816'], spa: ['#FF8FA3', '#E64980'], sight: ['#FF6FAE', '#D6336C'] };
const pinGrad = t => { const v = PIN_V[t] || ['#9BC53D', '#4D7C0F']; return `linear-gradient(145deg,${v[0]},${v[1]})`; };
const pinMain = t => (PIN_V[t] || ['', '#4D7C0F'])[1];
const pinColor = p => HCOL[p.hobbies[0]] || TYPE_PIN[p.type] || '#43511C';
const HOB = Object.fromEntries(D.hobbies.map(h => [h.id, h]));
const PL = Object.fromEntries(D.places.map(p => [p.id, p]));
const ST = Object.fromEntries(D.starts.map(s => [s.id, s]));
const OSMP = {};
const getP = id => PL[id] || OSMP[id] || (S.keep && S.keep[id]) || null;
const keepP = id => { if (OSMP[id] && !PL[id]) { S.keep[id] = OSMP[id]; } };
const regOSM = list => (list || []).forEach(p => { if (p && !PL[p.id]) OSMP[p.id] = p; });
const allPlaces = () => D.places.concat(Object.values(OSMP));
const regLabel = p => REG[p.region] || ('Біля ' + (ST[nearestStartId(p)] || ST.lutsk).gen);
const ACCESS = { asphalt: 'асфальт', gravel: 'ґрунт і щебінь', dirt: 'ґрунтовка', foot: 'тільки пішки' };

/* ---------- стан ---------- */
const KEY = 'vyhidni.v1';
const fresh = () => ({ profile: { name: '', home: 'lutsk', contact: '', mode: 'bike' }, saved: [], visited: {}, favs: [], trip: null, last: null, stats: { km: 0, trips: 0 }, onboarded: false, keep: {}, tracks: [], notes: [], homePt: null, hobbies: [] });
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); S = Object.assign(fresh(), o); S.profile = Object.assign(fresh().profile, o.profile || {}); S.stats = Object.assign(fresh().stats, o.stats || {}); } } catch (e) {}
if (!ST[S.profile.home]) S.profile.home = 'lutsk';
['keep', 'tracks', 'notes', 'hobbies'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = fresh()[k]; });
if (!Array.isArray(S.tracks)) S.tracks = []; if (!Array.isArray(S.notes)) S.notes = []; if (!Array.isArray(S.hobbies)) S.hobbies = [];
Object.assign(OSMP, S.keep);
S.saved = (S.saved || []).filter(r => r && r.stops && r.opts && ST[r.opts.from] && r.stops.every(s => PL[s.id] || (S.keep || {})[s.id]));
if (S.last && !(S.last.opts && ST[S.last.opts.from] && S.last.stops.every(s => PL[s.id] || (S.keep || {})[s.id]))) S.last = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

let F = { wish: '', from: S.homePt ? 'home' : S.profile.home, days: 2, mode: S.profile.mode || 'car', dirt: 30, hob: new Set(), force: null, region: 'any' };
let PLAN = null, ROUTE = null, GEO = null;

/* ---------- утиліти ---------- */
const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180; const dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const fmtH = h => { const m = Math.max(1, Math.round(h * 60)); const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${hh} год${mm ? ' ' + mm + ' хв' : ''}` : `${mm} хв`; };
const kmW = n => Math.round(n).toLocaleString('uk-UA');
const homePt = () => S.homePt ? { id: 'home', name: 'Мій дім', gen: 'дому', loc: 'дома', lat: S.homePt.lat, lon: S.homePt.lon, region: (ST[nearestStartId(S.homePt)] || ST.lutsk).region } : null;
const homeRef = () => homePt() || ST[S.profile.home];
const startOf = id => id === 'geo' && GEO ? GEO : id === 'home' && S.homePt ? homePt() : ST[id] || ST.lutsk;
const fromGen = id => startOf(id).gen;
let toastT;
function toast(t, act) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(t)}</span>${act ? `<button type="button">${esc(act.label)}</button>` : ''}`;
  el.classList.toggle('act', !!act);
  if (act) el.querySelector('button').onclick = () => { act.fn(); el.classList.remove('on'); };
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), act ? 4500 : 2200);
}
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Скопійовано'); vib(); } catch (e) { toast('Не вдалося скопіювати'); } }
function nextWeekend() {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); const day = d.getDay();
  const add = day === 6 ? 0 : day === 0 ? -1 : 6 - day;
  const sat = new Date(d.getFullYear(), d.getMonth(), d.getDate() + add);
  return { sat, sun: new Date(sat.getFullYear(), sat.getMonth(), sat.getDate() + 1), left: Math.max(0, add) };
}
function weekendLabel() {
  const { sat, sun } = nextWeekend();
  return sat.getMonth() === sun.getMonth() ? `${sat.getDate()}–${sun.getDate()} ${MONTHS[sun.getMonth()]}` : `${sat.getDate()} ${MONTHS[sat.getMonth()]} – ${sun.getDate()} ${MONTHS[sun.getMonth()]}`;
}
const inSeason = p => p.months.includes(MONTH);
const thumb = p => `<span class="th" data-tph="${p.id}" style="background:${TYPE_BG[p.type]}">${I(TYPE_ICON[p.type], 1.6)}</span>`;
const greet = () => { const h = now.getHours(); return h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Доброго дня' : 'Доброго вечора'; };
function reveal(root) { if (RM || !root) return; [...root.children].forEach((c, i) => { c.classList.remove('rv'); void c.offsetWidth; c.style.setProperty('--i', Math.min(i, 10)); c.classList.add('rv'); }); }
function countUp(el, to, fmt) {
  if (!el) return; if (RM || !window.requestAnimationFrame) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 900;
  const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function moonIllum(date) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const age = (((date.getTime() - ref) / 864e5) % syn + syn) % syn;
  return { age, illum: Math.round((1 - Math.cos(2 * Math.PI * age / syn)) / 2 * 100) };
}
const gmapsDir = (r) => {
  const st = startOf(r.opts.from); const stops = r.stops.map(s => getP(s.id));
  const ll = p => `${p.lat},${p.lon}`;
  const wp = stops.map(ll).join('|');
  return `https://www.google.com/maps/dir/?api=1&origin=${ll(st)}&destination=${ll(st)}&waypoints=${encodeURIComponent(wp)}&travelmode=${r.opts.mode === 'bike' ? 'bicycling' : 'driving'}`;
};
const gmapsPlace = p => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`;

/* ---------- режими ---------- */
const MODES = {
  bike: { name: 'Вело', icon: 'bike', day: 70, v: { asphalt: 18, gravel: 14, dirt: 11 } },
  car: { name: 'Авто', icon: 'car', day: 320, v: { asphalt: 65, gravel: 38, dirt: 20 } },
  moto: { name: 'Мото', icon: 'moto', day: 280, v: { asphalt: 62, gravel: 42, dirt: 30 } },
  jeep: { name: '4×4', icon: 'jeep', day: 300, v: { asphalt: 60, gravel: 42, dirt: 30 } }
};
const MODE_IN = { car: 'автомобілем', moto: 'мотоциклом', bike: 'велосипедом', jeep: 'позашляховиком' };
const DRIVE_CAP = { car: 6, moto: 5.5, bike: 5, jeep: 6 };
const HSEASON = { mushrooms: [6, 7, 8, 9, 10, 11], berries: [6, 7, 8, 9], swim: [6, 7, 8, 9], camp: [5, 6, 7, 8, 9], ski: [12, 1, 2, 3] };
const hIn = h => !HSEASON[h] || HSEASON[h].includes(MONTH);
const SEASON_HOB = { 12: ['warm', 'ski', 'stars', 'history'], 1: ['warm', 'ski', 'history', 'stars'], 2: ['warm', 'ski', 'history'], 3: ['history', 'views', 'warm'], 4: ['views', 'history', 'hike'], 5: ['views', 'hike', 'camp'], 11: ['history', 'warm', 'views'] };

/* ---------- розбір побажання («ШІ») ---------- */
const NB = '(^|[^а-яіїєґ’\'])';
const RX = [
  ['mushrooms', new RegExp(`гриб|${NB}біл(і|их|ими)($|[^а-яіїєґ])|лисич|опен|маслюк|підберез|підосик`)],
  ['berries', /ягід|ягод|чорниц|брусниц|журавлин|суниц|малин|ожин/],
  ['fishing', new RegExp(`${NB}(риб|рыб)|вудк|спінінг|клює|фідер|коропа|щук|карас`)],
  ['swim', /купа|поплав|пляж|покупат|скупат/],
  ['camp', /намет|кемп|ночув|стоянк|з ночівл|палатк/],
  ['stars', /зор|зір|небо|галакт|метеор|телескоп|астро/],
  ['history', /замок|замк|істор|музей|церкв|монастир|собор|фортец/],
  ['views', /краєвид|вид[иі]|полонин|водоспад|фото|гарн|панорам/],
  ['hike', /пішк|похід|піший|хайк|стежк|вершин|сходит|підйом/],
  ['offroad', /бездоріж|ґрунт|грунт|офроуд|оффроуд|офф|ендуро|джип|позашлях|грязюк|болот/],
  ['warm', /термал|басейн|джерел|спа\b|гаряч/],
  ['ski', /лиж|сноуборд|гірськолиж/]
];
const CITY = [['lutsk', /луцьк/], ['kovel', /ковел/], ['manevychi', /маневич/], ['volodymyr', /володимир/], ['shatsk', /шацьк/], ['rivne', /рівн/], ['lviv', /львів|львов/], ['kyiv', /київ|києв/], ['uzhhorod', /ужгород/], ['mukachevo', /мукачев/], ['khust', /хуст/], ['rakhiv', /рахів|рахов/]];
function parseWish(t) {
  t = (t || '').toLowerCase().replace(/[‘’`ʼ]/g, "'").slice(0, 600);
  const r = { hob: [], mode: null, days: null, region: null, from: null, neg: [] };
  RX.forEach(([id, rx]) => {
    const m = t.match(rx); if (!m) return;
    const before = t.slice(Math.max(0, m.index - 12), m.index);
    if (/(не|без|ні)\s+(хочу\s+|треба\s+|буду\s+)?$/.test(before)) r.neg.push(id); else r.hob.push(id);
  });
  if (/озер/.test(t) && !r.hob.some(h => h === 'swim' || h === 'fishing')) r.hob.push('swim');
  if (/мото|мотоцикл|ендуро|скутер/.test(t)) r.mode = 'moto';
  else if (/вело|велосипед|байк|на велику|на велі/.test(t)) r.mode = 'bike';
  else if (/джип|позашлях|4х4|4x4|нив[аою]/.test(t)) r.mode = 'jeep';
  else if (/авто|машин/.test(t)) r.mode = 'car';
  if (r.mode === 'bike' && /стежк|лісом|по лісу|лісов/.test(t) && !r.hob.includes('offroad')) r.hob.push('offroad');
  if (/(один|1)\s*день|на день|одноден|за день/.test(t)) r.days = 1;
  else if (/(три|3)\s*дн|триден/.test(t)) r.days = 3;
  else if (/(два|2)\s*дн|вихідн|з ночівл|на ніч/.test(t)) r.days = 2;
  if (/закарпат|карпат|(^|\s)гор[иау]|полонин/.test(t)) r.region = 'zak';
  if (/волин|полісс|шацьк|світяз/.test(t)) r.region = 'volyn';
  const fm = t.match(/(?:^|\s)(?:з|із|зі|від|біля|коло|навколо|довкола|поруч з)\s+[а-яіїєґ'-]+/g) || [];
  for (const chunk of fm) { const c = CITY.find(([, rx]) => rx.test(chunk)); if (c) { r.from = c[0]; break; } }
  return r;
}

/* ---------- планувальник ---------- */
function scorePlace(p, o, start, maxR, style) {
  const d = hav(start, p);
  if (d > maxR && o.force !== p.id) return null;
  if (o.region && o.region !== 'any' && p.region !== o.region && o.force !== p.id) return null;
  if (o.exclude && o.exclude.includes(p.id)) return null;
  if (!inSeason(p) && o.force !== p.id) return null;
  if (p.access === 'dirt' && o.mode === 'car' && o.dirt < 40 && o.force !== p.id) return null;
  const warns = new Set(p.legal);
  let s = 0; const why = [];
  const hobs = o.hob.size ? [...o.hob] : ['views', 'history', 'swim', 'mushrooms', 'warm'];
  hobs.forEach(h => {
    if (!p.hobbies.includes(h)) return;
    let w = 1;
    if (p.best && p.best[h] && !p.best[h].includes(MONTH)) w = 0.3;
    if (h === 'swim' && p.legal.includes('noswim')) w = 0;
    if (!hIn(h)) w = h === 'camp' ? 0.3 : 0;
    if (h === 'fishing' && [4, 5].includes(MONTH)) { w = 0.2; warns.add('spawn'); }
    if (w > 0) { s += 3 * w; why.push(h); }
  });
  if (o.force === p.id) { s += 50; if (!why.length) why.push(p.hobbies[0]); }
  if (!s) return null;
  if (p.osm) { s += (p.score || 0) * 0.6; if (p.generic) s -= 1.2; }
  if (style === 'adv') { if (p.access === 'dirt') s += 2.5; if (p.hobbies.includes('offroad')) s += 1.5; if (p.hobbies.includes('stars') || p.hobbies.includes('camp')) s += 1; s -= d / maxR * 0.5; }
  else if (style === 'easy') { s -= d / maxR * 4; if (p.access === 'dirt') s -= 2; }
  else { s -= d / maxR * 1.5; if (p.access === 'dirt') s += (o.dirt - 40) / 40; }
  if (o.mode === 'car' && p.access === 'dirt') warns.add('_cardirt');
  if (p.access === 'foot') warns.add('_foot');
  return { p, s, d, why, warns };
}
function order(start, stops) {
  const out = [], left = stops.slice(); let cur = start;
  while (left.length) { left.sort((a, b) => hav(cur, a.p) - hav(cur, b.p)); const n = left.shift(); out.push(n); cur = n.p; }
  return out;
}
function surfaceOf(o, legKm, toPlace) {
  const k = o.dirt / 100;
  const dirtShare = o.mode === 'car' ? k * 0.12 : o.mode === 'bike' ? k * 0.55 : k * 0.4;
  const gravelShare = o.mode === 'car' ? k * 0.15 : k * 0.25;
  let tail = 0, tailKind = 'asphalt';
  if (toPlace) { if (toPlace.access === 'dirt') { tail = Math.min(12, legKm * 0.3); tailKind = 'dirt'; } else if (toPlace.access === 'gravel') { tail = Math.min(7, legKm * 0.25); tailKind = 'gravel'; } }
  const rest = legKm - tail;
  const r = { asphalt: rest * (1 - dirtShare - gravelShare), gravel: rest * gravelShare, dirt: rest * dirtShare };
  r[tailKind] += tail;
  return r;
}
function timeOf(o, start, stops) {
  const md = MODES[o.mode]; let cur = start, km = 0, drive = 0, stay = 0; const legs = []; const surf = { asphalt: 0, gravel: 0, dirt: 0 };
  const pts = stops.map(s => s.p || s).concat([start]);
  pts.forEach((p, i) => {
    const lk = hav(cur, p) * 1.3; const sf = surfaceOf(o, lk, i < stops.length ? p : null);
    const h = sf.asphalt / md.v.asphalt + sf.gravel / md.v.gravel + sf.dirt / md.v.dirt;
    legs.push({ km: lk, h }); km += lk; drive += h; Object.keys(surf).forEach(k => surf[k] += sf[k]);
    if (i < stops.length) stay += p.stay || 2;
    cur = p;
  });
  return { km, drive, stay, total: drive + stay, legs, surf };
}
function buildVariant(o, style, start) {
  const md = MODES[o.mode];
  const maxR = Math.min(md.day * o.days / 2.1, style === 'easy' ? md.day * 0.45 : 9999) * (style === 'adv' ? 1.15 : 1);
  const cand = allPlaces().map(p => scorePlace(p, o, start, maxR, style)).filter(Boolean).sort((a, b) => b.s - a.s);
  if (!cand.length) return null;
  const budget = (style === 'easy' ? 7 : 10) * o.days;
  const maxStops = style === 'easy' ? o.days * 2 : o.days * 3 + 1;
  let pick = [];
  for (const c of cand) {
    if (pick.length >= maxStops) break;
    const trial = order(start, pick.concat([c]));
    const tt = timeOf(o, start, trial);
    const forced = o.force === c.p.id;
    if ((tt.total <= budget && tt.drive <= DRIVE_CAP[o.mode] * o.days) || (forced && !pick.length)) pick = trial;
  }
  if (o.force && !pick.some(c => c.p.id === o.force)) return null;
  const stops = order(start, pick);
  if (!stops.length) return null;
  const tm = timeOf(o, start, stops);
  const warns = new Set(); stops.forEach(s => s.warns.forEach(w => warns.add(w)));
  if (tm.drive > DRIVE_CAP[o.mode] * o.days) warns.add('_long');
  return { style, stops, ...tm, warns: [...warns] };
}
function plan(o) {
  const start = startOf(o.from);
  const vs = []; const seen = new Set();
  [['bal', 'Оптимальний'], ['adv', 'Пригодницький'], ['easy', 'Легкий']].forEach(([st, name]) => {
    const v = buildVariant(o, st, start); if (!v) return;
    const key = v.stops.map(s => s.p.id).join(','); if (seen.has(key)) return; seen.add(key);
    v.name = name; v.id = 'r' + Date.now().toString(36) + st;
    const custom = o.from === 'geo' || o.from === 'home';
    v.opts = { from: custom ? nearestStartId(start) : o.from, days: o.days, mode: o.mode, dirt: o.dirt, hob: [...o.hob] };
    if (custom) v.opts.pt = { lat: start.lat, lon: start.lon, name: start.name, gen: start.gen };
    vs.push(v);
  });
  return vs;
}
const nearestStartId = pt => D.starts.slice().sort((a, b) => hav(a, pt) - hav(b, pt))[0].id;
function daysSplit(n, days) {
  if (days <= 1 || n <= 1) return [Array.from({ length: n }, (_, i) => i)];
  const per = Math.ceil(n / days); const out = [];
  for (let d = 0; d < days; d++) out.push(Array.from({ length: n }, (_, i) => i).slice(d * per, d * per + per));
  return out.filter(x => x.length);
}
function narrative(v) {
  const o = v.opts; const hobs = [...new Set(v.stops.flatMap(s => s.why))].map(h => HOB[h].name.toLowerCase());
  const camp = v.stops.find(s => s.p.hobbies.includes('camp') && hIn('camp'));
  const n = v.stops.length;
  let t = `Склав маршрут на ${n} ${plural(n, 'зупинку', 'зупинки', 'зупинок')} від ${esc(o.pt ? o.pt.gen : ST[o.from].gen)}`;
  t += hobs.length ? `, під твої побажання: <b>${esc(hobs.join(', '))}</b>. ` : '. ';
  const sl = D.season[MONTH]; if (sl) t += `У ${MONTHS_IN[MONTH - 1]} саме час для такого: ${esc(sl[0].t.toLowerCase())}. `;
  if (o.days > 1) t += camp ? `Ночувати можна з наметом біля «${esc(camp.p.name)}», де це дозволено. ` : `Житло на ніч краще знайти заздалегідь біля «${esc(v.stops[Math.min(n - 1, Math.ceil(n / o.days) - 1)].p.name)}». `;
  const dep = v.drive / o.days > 4 ? '7:00' : v.drive / o.days > 2.5 ? '8:00' : '9:00';
  t += `Виїжджай о ${dep}, щоб усе встигнути засвітла.`;
  return t;
}

/* ---------- фото з Wikimedia Commons (лише вільні ліцензії, з підписом) ---------- */
const PKEY = 'vyhidni.photos.v4';
const BADIMG = /flag|prapor|прапор|герб|gerb|coat_of_arms|_v_h\.|_vh\.|emblem|logo|locator|location_map|map_|_map|карта|мапа|схема|scheme|seal|печатк/i;
let PH = {}; try { PH = JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) {}
const phInflight = {};
const strip = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
function getPhoto(p) {
  if (!p) return Promise.resolve(null);
  if (PH[p.id]) return Promise.resolve(PH[p.id] === 'none' ? null : PH[p.id]);
  if (phInflight[p.id]) return phInflight[p.id];
  return phInflight[p.id] = phQueue(async () => {
    let net = false;
    const tmo = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
    const getJ = async url => { const r = await fetch(url, { signal: tmo(7000) }); if (!r.ok) throw (r.status === 404 ? 'http' : 'net'); return r.json(); };
    const fileOf = async (lang, title) => { try { const sj = await getJ(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`); const o = sj.originalimage && sj.originalimage.source; if (!o && sj.wikibase_item && !p.wd) p.wd = sj.wikibase_item; return o ? decodeURIComponent(o.split('?')[0].split('#')[0].split('/').pop()) : null; } catch (e) { if (e !== 'http') net = true; return null; } };
    const info = async (file, near) => {
      try {
        const cj = await getJ(`https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900&format=json&origin=*`);
        const pg = Object.values((cj.query && cj.query.pages) || {})[0]; const ii = pg && pg.imageinfo && pg.imageinfo[0]; if (!ii) return null;
        const md = ii.extmetadata || {}; const lic = md.LicenseShortName ? strip(md.LicenseShortName.value) : '';
        if (!lic || /fair|non-free|невільн/i.test(lic)) return null;
        if (!/\.(jpe?g|png|webp)$/i.test(file) || BADIMG.test(file)) return null;
        return { src: ii.thumburl || ii.url, href: ii.descriptionurl, author: md.Artist ? strip(md.Artist.value).slice(0, 60) : 'автор невідомий', lic, near: !!near };
      } catch (e) { net = true; return null; }
    };
    let out = null;
    // 1) стаття Вікіпедії українською; 2) стаття іншою мовою з тегу OSM
    if (p.wiki) { const f = await fileOf('uk', p.wiki); if (f) out = await info(f); }
    if (!out && p.wikiL) { const m = /^([a-z-]{2,8}):(.+)$/.exec(p.wikiL); if (m) { const f = await fileOf(m[1], m[2]); if (f) out = await info(f); } }
    // 3) файл Commons прямо з тегу OSM
    if (!out && p.wc && /^File:/i.test(p.wc)) out = await info(p.wc.replace(/^File:/i, ''));
    // 4) зображення з Вікіданих (P18)
    if (!out && p.wd && /^Q\d+$/.test(p.wd)) { try { const wj = await getJ(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${p.wd}&property=P18&format=json&origin=*`); const v = wj.claims && wj.claims.P18 && wj.claims.P18[0] && wj.claims.P18[0].mainsnak.datavalue && wj.claims.P18[0].mainsnak.datavalue.value; if (v) out = await info(v); } catch (e) { net = true; } }
    // 5) справжнє фото, зняте поруч (до 400 м), з чесною позначкою
    if (!out && p.lat) {
      try {
        const gj = await getJ(`https://commons.wikimedia.org/w/api.php?action=query&list=geosearch&gscoord=${p.lat}%7C${p.lon}&gsradius=400&gsnamespace=6&gslimit=8&format=json&origin=*`);
        const files = ((gj.query && gj.query.geosearch) || []).map(g => g.title.replace(/^File:/, '')).filter(f => /\.(jpe?g)$/i.test(f) && !/map|мапа|карта|schema|plan|logo|герб|flag|board|sign|табл|stamp|\.svg/i.test(f));
        for (const f of files.slice(0, 3)) { out = await info(f, true); if (out) break; }
      } catch (e) { net = true; }
    }
    if (out) PH[p.id] = out; else if (!net) PH[p.id] = 'none'; else { delete phInflight[p.id]; return null; }
    try { const keys = Object.keys(PH); if (keys.length > 600) keys.slice(0, 200).forEach(k => delete PH[k]); localStorage.setItem(PKEY, JSON.stringify(PH)); } catch (e) {}
    return PH[p.id] === 'none' ? null : PH[p.id];
  });
}
/* не більше трьох запитів фото одночасно */
let phRun = 0; const phWait = [];
function phQueue(fn) { return new Promise(res => { const go = async () => { phRun++; try { res(await fn()); } catch (e) { res(null); } phRun--; const n = phWait.shift(); if (n) n(); }; if (phRun < 3) go(); else phWait.push(go); }); }
const phCredit = ph => `Фото: ${esc(ph.author)}, ${esc(ph.lic)}${ph.near ? ', зняте поруч' : ''}, <a href="${esc(ph.href)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
function photoBox(p, h, extra) {
  return `<div class="photo" data-ph="${p.id}" style="background:${TYPE_BG[p.type]};${h ? 'height:' + h + 'px' : ''}"><span class="ph-ic" style="opacity:.85">${I(TYPE_ICON[p.type], 1.1).replace('class="i"', 'class="i" style="width:56px;height:56px"')}</span>${extra || ''}</div>`;
}
function fillPhotos(root) {
  (root || document).querySelectorAll('.photo[data-ph]:not([data-done])').forEach(box => {
    box.dataset.done = '1'; const p = getP(box.dataset.ph);
    const lab = document.createElement('span'); lab.className = 'illus'; lab.textContent = 'Ілюстрація'; box.appendChild(lab);
    getPhoto(p).then(ph => {
      if (!box.isConnected) return;
      if (!ph) { lab.textContent = 'Ілюстрація, фото немає'; return; }
      const img = new Image(); img.alt = p.name; img.decoding = 'async'; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
      img.onload = () => { img.classList.add('ok'); lab.remove(); box.classList.add('has'); }; img.src = ph.src;
      box.prepend(img);
      const cr = document.createElement('span'); cr.className = 'cr'; cr.innerHTML = phCredit(ph);
      box.appendChild(cr);
    });
  });
  fillThumbs(root);
}
/* мініатюри у списках: фото підтягуються, коли картка з’являється на екрані */
let thObs = null;
function fillThumbs(root) {
  const els = (root || document).querySelectorAll('.th[data-tph]:not([data-done])'); if (!els.length) return;
  const load = el => { el.dataset.done = '1'; getPhoto(getP(el.dataset.tph)).then(ph => { if (!ph || !el.isConnected) return; const img = new Image(); img.alt = ''; img.decoding = 'async'; img.referrerPolicy = 'no-referrer'; img.onload = () => img.classList.add('ok'); img.src = ph.src; el.appendChild(img); }); };
  if (!('IntersectionObserver' in window)) { els.forEach(load); return; }
  if (!thObs) thObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { thObs.unobserve(e.target); load(e.target); } }), { rootMargin: '200px' });
  els.forEach(el => thObs.observe(el));
}
/* ---------- хто водиться поруч: iNaturalist (фото з відкритими ліцензіями) ---------- */
const INAT = {}; const ICON_T = { all: ['Усі', ''], Fungi: ['Гриби', 'Fungi'], Aves: ['Птахи', 'Aves'], Actinopterygii: ['Риби', 'Actinopterygii'], Plantae: ['Рослини', 'Plantae'], Mammalia: ['Звірі', 'Mammalia'], Insecta: ['Комахи', 'Insecta'] };
const LIC_N = { 'cc0': 'CC0', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA', 'cc-by-nc': 'CC BY-NC', 'cc-by-nc-sa': 'CC BY-NC-SA', 'cc-by-nd': 'CC BY-ND', 'cc-by-nc-nd': 'CC BY-NC-ND' };
async function inatNear(lat, lon, taxa, km) {
  const key = `${lat.toFixed(2)}|${lon.toFixed(2)}|${taxa || 'all'}|${km}`;
  if (INAT[key]) return INAT[key];
  const c = new AbortController(); setTimeout(() => c.abort(), 9000);
  const url = `https://api.inaturalist.org/v1/observations/species_counts?lat=${lat.toFixed(4)}&lng=${lon.toFixed(4)}&radius=${km}&quality_grade=research&photos=true&per_page=24&locale=uk${taxa ? '&iconic_taxa=' + taxa : ''}`;
  const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw 'http';
  const j = await r.json();
  const list = (j.results || []).map(x => ({ t: x.taxon, n: x.count })).filter(x => x.t && x.t.default_photo && x.t.default_photo.license_code && LIC_N[x.t.default_photo.license_code])
    .map(x => ({ id: x.t.id, uk: x.t.preferred_common_name || '', lat: x.t.name, n: x.n, img: x.t.default_photo.medium_url, by: (x.t.default_photo.attribution || '').replace(/^\(c\)\s*/i, '').replace(/,?\s*some rights reserved.*$/i, '').slice(0, 50), lic: LIC_N[x.t.default_photo.license_code], ic: x.t.iconic_taxon_name }));
  INAT[key] = list; return list;
}
function wildBlock(box, lat, lon, km, taxa0) {
  if (!box) return;
  let taxa = taxa0 || '';
  const paint = async () => {
    box.innerHTML = `<div class="chips scroll wtax">${Object.entries(ICON_T).map(([k, v]) => `<button type="button" class="chip ${((v[1] || '') === taxa) ? '' : ''}" data-tx="${v[1]}" aria-pressed="${(v[1] || '') === taxa}">${v[0]}</button>`).join('')}</div><div class="wild"><div class="skel" style="height:190px;border-radius:22px"></div></div>`;
    box.querySelectorAll('[data-tx]').forEach(b => b.onclick = () => { taxa = b.dataset.tx; vib(); paint(); });
    const w = box.querySelector('.wild');
    try {
      const list = await inatNear(lat, lon, taxa, km);
      if (!box.isConnected) return;
      if (!list.length) { w.innerHTML = '<p class="sm m">Поруч ще немає підтверджених спостережень з відкритими фото.</p>'; return; }
      w.innerHTML = `<div class="wcar">${list.slice(0, 16).map(x => `<a class="wc press" href="https://www.inaturalist.org/taxa/${x.id}" target="_blank" rel="noopener"><img src="${esc(x.img)}" alt="${esc(x.uk || x.lat)}" loading="lazy" referrerpolicy="no-referrer"><span class="wc-b"><b>${esc(x.uk || x.lat)}</b><i>${esc(x.lat)}</i><span class="sm">${x.n} ${plural(x.n, 'спостереження', 'спостереження', 'спостережень')}</span></span><span class="wc-cr">© ${esc(x.by)}, ${x.lic}</span></a>`).join('')}</div>
        <p class="sm m" style="margin:8px 2px 0">Дані й фото: учасники iNaturalist, у радіусі ${km} км.${taxa === 'Fungi' || (!taxa && list.some(x => x.ic === 'Fungi')) ? ' Їстівність гриба за фото не визначай.' : ''}</p>`;
    } catch (e) { if (box.isConnected) w.innerHTML = '<p class="sm m">Не вдалося завантажити спостереження. Перевір інтернет.</p>'; }
  };
  paint();
}
async function loadElevation(r) {
  const box = $('#elev'); if (!box) return;
  const src = r.geom || [[routeStart(r).lat, routeStart(r).lon], ...r.stops.map(s => [getP(s.id).lat, getP(s.id).lon]), [routeStart(r).lat, routeStart(r).lon]];
  const sig = (r.geom ? 'g' : 's') + src.length + r.stops.map(s => s.id).join(',');
  try {
    if (!r.elev || r.elevSig !== sig) {
      const N = 60; const pts = [];
      for (let i = 0; i < N; i++) { const k = i / (N - 1) * (src.length - 1); const a = src[Math.floor(k)], b = src[Math.min(src.length - 1, Math.floor(k) + 1)], t = k - Math.floor(k); pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      const c = new AbortController(); setTimeout(() => c.abort(), 7000);
      const res = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${pts.map(p => p[0].toFixed(4)).join(',')}&longitude=${pts.map(p => p[1].toFixed(4)).join(',')}`, { signal: c.signal });
      const j = await res.json(); if (!j.elevation) throw 0;
      r.elev = j.elevation.map(Math.round); r.elevSig = sig;
    }
    if (!box.isConnected) return;
    const e = r.elev, mn = Math.min(...e), mx = Math.max(...e); let up = 0; for (let i = 1; i < e.length; i++) if (e[i] > e[i - 1]) up += e[i] - e[i - 1];
    const W = 340, H = 100, rng = Math.max(40, mx - mn);
    const xy = e.map((v, i) => [i / (e.length - 1) * W, H - 8 - (v - mn) / rng * (H - 24)]);
    const line = 'M' + xy.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
    box.innerHTML = `<div class="row sp" style="margin-bottom:8px"><span class="sm m">від ${mn} до ${mx} м</span><span class="sm"><b>↑ ${kmW(up)} м</b> набору</span></div>
      <svg class="elev" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Профіль висоти"><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BCC388" stop-opacity=".8"/><stop offset="1" stop-color="#BCC388" stop-opacity=".05"/></linearGradient></defs>
      <path class="a" d="${line} L${W} ${H} L0 ${H}Z"/><path class="l" d="${line}" ${RM ? '' : `style="stroke-dasharray:1200;stroke-dashoffset:1200;animation:draw 1.4s var(--ease) forwards"`}/></svg>`;
  } catch (e) { if (box.isConnected) box.innerHTML = '<p class="sm m">Профіль висоти з’явиться, коли буде інтернет.</p>'; }
}

/* ---------- мапа ---------- */
let tilesOk = null; const maps = {};
const MAP_STYLES = {
  bright: { name: 'Яскрава', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', o: { maxZoom: 19, attribution: '© OpenStreetMap' } },
  bike: { name: 'Вело', url: 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png', o: { subdomains: 'abc', maxZoom: 19, attribution: '© OpenStreetMap · CyclOSM' } },
  topo: { name: 'Рельєф', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', o: { subdomains: 'abc', maxZoom: 17, attribution: '© OpenStreetMap · OpenTopoMap (CC-BY-SA)' } }
};
const mapStyle = () => MAP_STYLES[S.mapStyle] ? S.mapStyle : 'bright';
function setMapStyle(k) {
  if (!MAP_STYLES[k]) return; S.mapStyle = k; save();
  Object.values(maps).forEach(m => { if (!m || !m._vyTiles) return; const st = MAP_STYLES[k]; const nl = L.tileLayer(st.url, st.o); try { m.removeLayer(m._vyTiles); } catch (e) {} nl.addTo(m); nl.bringToBack(); m._vyTiles = nl; });
  renderMapStyleChips();
}
function renderMapStyleChips() {
  const el = $('#map-style'); if (!el) return;
  el.innerHTML = Object.entries(MAP_STYLES).map(([k, v]) => `<button class="chip ms-${k}" data-ms="${k}" aria-pressed="${mapStyle() === k}">${v.name}</button>`).join('');
  el.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { vib(); setMapStyle(b.dataset.ms); });
}
function makeMap(el, cb, o) {
  o = o || {};
  if (!window.L) { el.innerHTML = '<div class="empty">Мапа не завантажилась. Перевір інтернет.</div>'; return null; }
  const m = L.map(el, Object.assign({ zoomControl: false, attributionControl: true, tap: true }, o.static ? { dragging: false, touchZoom: false, doubleClickZoom: false, scrollWheelZoom: false, boxZoom: false, keyboard: false, tap: false } : {})).setView([49.6, 24.2], 7);
  if (!o.static) L.control.zoom({ position: 'topright' }).addTo(m);
  m.attributionControl.setPrefix('');
  if (tilesOk !== false) {
    const tl = L.tileLayer(MAP_STYLES[mapStyle()].url, MAP_STYLES[mapStyle()].o);
    m._vyTiles = tl;
    let ok = false, bad = 0;
    tl.on('tileload', () => { ok = true; tilesOk = true; });
    tl.on('tileerror', () => { bad++; if (!ok && bad > 2) { tilesOk = false; if (m.hasLayer(tl)) m.removeLayer(tl); schem(el); } });
    tl.addTo(m);
    setTimeout(() => { if (!ok) { tilesOk = false; if (m.hasLayer(tl)) m.removeLayer(tl); schem(el); } }, 6000);
  } else schem(el);
  try { cb && cb(m); } catch (e) {}
  return m;
}
function schem(el) {
  const w = el.parentElement; if (!w || w.classList.contains('schem')) return;
  w.classList.add('schem');
  const n = document.createElement('div'); n.className = 'mapnote'; n.textContent = 'Схема без підкладки: мапа не завантажилась';
  w.appendChild(n);
}
const pinIcon = (color, txt, d, home, type) => L.divIcon({ className: '', iconSize: [36, 44], iconAnchor: [18, 42], html: `<div class="vpin${home ? ' home' : ''}" style="--pg:${type ? pinGrad(type) : color};--d:${d || 0}ms"><span>${txt || ''}</span></div>` });
function animateLine(line) {
  if (RM || !line || !line._path || !line._path.getTotalLength) return;
  try { const p = line._path, len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.classList.remove('route-line'); void p.getBoundingClientRect(); p.classList.add('route-line'); } catch (e) {}
}

/* ---------- навігація ---------- */
const NAV = [['home', 'Головна', 'home'], ['plan', 'Планувати', 'spark'], ['map', 'Мапа', 'map'], ['places', 'Місця', 'pin'], ['passport', 'Паспорт', 'stamp']];
const VIEWS = ['home', 'plan', 'route', 'map', 'places', 'passport', 'profile', 'ideas'];
let cur = null, prev = 'home';
const navIdx = v => { const i = NAV.findIndex(n => n[0] === v); return i < 0 ? (v === 'route' ? 1.5 : 5) : i; };
function show(v, push = true) {
  if (!VIEWS.includes(v)) v = 'home';
  if (v === 'route' && !ROUTE) v = 'plan';
  const dir = cur === null ? '' : navIdx(v) >= navIdx(cur) ? 'fwd' : 'bwd';
  if (v !== cur && cur) prev = cur;
  cur = v;
  document.body.classList.toggle('asking', v === 'ask');
  $$('.view').forEach(x => { const on = x.id === 'v-' + v; x.classList.toggle('on', on); x.classList.remove('fwd', 'bwd'); if (on && dir && !RM) { void x.offsetWidth; x.classList.add(dir); } });
  const ai = NAV.findIndex(n => n[0] === v || (v === 'route' && n[0] === 'plan'));
  $$('#nav button').forEach((b, i) => { if (i === ai) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  const ind = $('#nav .ind'); if (ind) { ind.style.opacity = ai < 0 ? 0 : 1; if (ai >= 0) ind.style.transform = `translateX(${ai * 60}px)`; }
  if (push && location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
  window.scrollTo(0, 0);
  ({ home: renderHome, map: renderMapAll, places: renderPlaces, passport: renderPassport, profile: renderProfile, route: renderRoute, plan: renderPlanView, ideas: renderIdeas })[v]?.();
  setTimeout(() => Object.values(maps).forEach(m => { try { m && m.invalidateSize(); } catch (e) {} }), 80);
  setTimeout(() => fillThumbs(), 30);
}
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== cur) show(h, false); });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); vib(); show(g.dataset.go); return; }
  if (e.target.closest('[data-back]')) { show(prev && prev !== cur ? prev : 'home'); return; }
  if (e.target.closest('[data-close]')) { closeSheet(); return; }
  const pl = e.target.closest('[data-place]'); if (pl && !e.target.closest('.x') && !e.target.closest('a')) { vib(); openPlace(pl.dataset.place); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

/* свайп між вкладками */
{
  let sx = 0, sy = 0, st = 0, ok = false;
  const blocked = el => el.closest('.ccar,.askbar,.calc,.istage,.hmapw,.mapw,.chips.scroll,.vcar,.seg,input,textarea,select,.sheet,.swipe,.ob,.leaflet-container');
  document.addEventListener('touchstart', e => { if (e.touches.length !== 1) { ok = false; return; } const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); ok = !blocked(e.target) && sx > 24 && sx < innerWidth - 24; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - st > 650) return;
    const i = NAV.findIndex(n => n[0] === cur);
    if (cur === 'route' || cur === 'profile' || cur === 'ideas' || cur === 'routes' || cur === 'ask') { if (dx > 0) { vib(); show(prev && prev !== cur ? prev : 'home'); } return; }
    if (i < 0) return;
    const j = i + (dx < 0 ? 1 : -1); if (j < 0 || j >= NAV.length) return;
    vib(); show(NAV[j][0]);
  }, { passive: true });
}
/* ховаємо меню під час прокрутки вниз */
{
  let ly = 0, tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      ly = y; tick = false;
      if (cur === 'home' && !RM) { const h = $('#hero .hills'); if (h && y < 500) h.style.transform = `translateY(${y * 0.18}px)`; }
    });
  }, { passive: true });
}

/* ---------- головна ---------- */
const HILLS = () => `<svg class="hills" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa760"/><stop offset="1" stop-color="#2b3510"/></linearGradient>
<linearGradient id="h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c7b35"/><stop offset="1" stop-color="#141a06"/></linearGradient>
<linearGradient id="h3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43511C"/><stop offset=".7" stop-color="#0d1004"/><stop offset="1" stop-color="#141414"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141414" stop-opacity="0"/><stop offset="1" stop-color="#141414"/></linearGradient></defs>
<g class="l l1"><path d="M-20 120 C60 70 110 60 170 95 S280 40 330 70 S400 90 420 80 V240 H-20z" fill="url(#h1)" opacity=".85"/></g>
<g class="l l2"><path d="M-20 160 C50 120 120 110 180 140 S300 100 360 130 S400 140 420 135 V240 H-20z" fill="url(#h2)"/></g>
<path d="M0 195 C70 165 140 170 210 190 S330 160 400 180 V240 H0z" fill="url(#h3)"/>
<g class="grass" stroke="#e9ecd6" stroke-width=".8" opacity=".35" fill="none">${Array.from({ length: 46 }, (_, i) => { const x = i * 8.9 + 3, y = 150 + Math.sin(i * 1.7) * 12 + (i % 3) * 4; return `<path d="M${x} ${y} q2 -9 ${4 + (i % 4)} -${12 + (i % 5) * 2}"/>`; }).join('')}</g>
<rect y="170" width="400" height="70" fill="url(#fade)"/></svg>`;
let deferredInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (cur === 'home') renderHome(); });
const DOW_F = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'п’ятниця', 'субота'];
const capF = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
let clockT = null, homeLayer = null, HWX = null, wxDay = 0;
function renderHome() {
  const name = S.profile.name.trim();
  const home = homeRef();
  const seasonal = D.places.filter(inSeason);
  const wk = nextWeekend();
  const d = new Date();
  $('#h-date').textContent = `${capF(DOW_F[d.getDay()])}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  $('#h-greet').innerHTML = `${esc(greet())}${name ? `,<br><span class="m">${esc(name)}</span>` : ''}`;
  $('#hs-i').innerHTML = I('search', 2);
  $('#hs-t').textContent = wk.left === 0 ? 'Куди сьогодні?' : 'Куди їдемо в суботу?';
  $('#hs-ai').innerHTML = I('spark', 2);
  $('#b-prof').innerHTML = I('user');
  renderHomeMap(); renderHRoute(); renderDash(); renderWx(); renderIdeasTeaser();
  $('#season-month').textContent = MONTHS_N[MONTH - 1];
  $('#season').innerHTML = (D.season[MONTH] || []).map((s, i) => `<button class="chip ss" data-si="${i}">${I(HOB[s.h[0]]?.icon || 'spark')}${esc(s.t)}</button>`).join('');
  $$('#season [data-si]').forEach(b => b.onclick = () => { const s = D.season[MONTH][b.dataset.si]; vib(); setForm({ hob: s.h, wish: '', force: null }); show('plan'); runPlan(); });
  renderHobbyRow();
  renderTrip();
  renderSaved();
  const picks = seasonal.map(p => ({ p, d: hav(home, p) })).sort((a, b) => a.d - b.d).slice(0, 4);
  $('#picks').innerHTML = picks.map(({ p, d }) => `<button class="pcard press" data-place="${p.id}">${photoBox(p, 170, `<span class="tag wh" style="position:absolute;left:12px;top:12px">${esc(regLabel(p))}</span>`)}<span class="bd2"><b style="font-size:17px;letter-spacing:-.02em">${esc(p.name)}</b><span class="m sm">${esc(distLabel(d, home))}</span><span class="tags">${p.hobbies.slice(0, 2).map(h => `<span class="tag hc" style="--hc:${HCOL[h]}">${HOB[h].name}</span>`).join('')}</span></span></button>`).join('');
  fillPhotos($('#picks'));
  const inst = $('#install');
  if (inst) inst.remove();
  if (deferredInstall) {
    const c = document.createElement('div'); c.id = 'install'; c.className = 'card sg row sp'; c.style.marginTop = '12px';
    c.innerHTML = `<div><h3>Встанови на телефон</h3><p class="sm">Відкривається як застосунок, працює без інтернету.</p></div><button class="btn sm press">Встановити</button>`;
    c.querySelector('button').onclick = async () => { deferredInstall.prompt(); try { await deferredInstall.userChoice; } catch (e) {} deferredInstall = null; c.remove(); };
    $('#dash').after(c);
  }
  reveal($('#dash')); reveal($('#hobrow')); reveal($('#picks')); reveal($('#season'));
  $('#b-night').innerHTML = I(S.dark ? 'sun' : 'moon'); $('#b-night').classList.toggle('on', !!S.dark); $('#b-night').setAttribute('aria-label', S.dark ? 'Світла тема' : 'Темна тема');
  clearInterval(clockT); clockT = setInterval(() => { const c = $('#clk'); if (!c || cur !== 'home') { clearInterval(clockT); return; } c.textContent = hhmm(new Date()); }, 15000);
}
/* мапа на головній: маршрут або місця в сезоні поруч з домом */
function renderHomeMap() {
  const el = $('#map-home'); if (!el) return;
  if (!maps.home) { maps.home = makeMap(el, null, { static: true }); if (maps.home) el.addEventListener('click', () => { vib(); show('map'); }); }
  const m = maps.home; if (!m) return;
  try { if (homeLayer) m.removeLayer(homeLayer); } catch (e) {}
  homeLayer = L.layerGroup().addTo(m);
  const home = homeRef(); const r = S.last && S.last.stops && S.last.stops.length ? S.last : null;
  const pts = [[home.lat, home.lon]];
  L.marker([home.lat, home.lon], { icon: pinIcon('#141414', I('home', 2), 0, true), interactive: false }).addTo(homeLayer);
  if (r) {
    const st = routeStart(r); const stops = r.stops.map(x => getP(x.id)).filter(Boolean);
    const line = [[st.lat, st.lon], ...stops.map(p => [p.lat, p.lon]), [st.lat, st.lon]];
    try { L.polyline(r.geom || line, { color: '#141414', weight: 7, opacity: .25 }).addTo(homeLayer); L.polyline(r.geom || line, { color: '#43511C', weight: 4.5, opacity: 1, dashArray: r.geom ? null : '7 8' }).addTo(homeLayer); } catch (e) {}
    stops.forEach((p, i) => { L.marker([p.lat, p.lon], { icon: pinIcon(pinColor(p), i + 1, 120 + i * 90, false, p.type), interactive: false }).addTo(homeLayer); pts.push([p.lat, p.lon]); });
  } else {
    const near = allPlaces().filter(inSeason).map(p => ({ p, d: hav(home, p) })).filter(x => x.d < 70).sort((a, b) => a.d - b.d).slice(0, 10);
    near.forEach(({ p }, i) => { L.marker([p.lat, p.lon], { icon: pinIcon(pinColor(p), I(TYPE_ICON[p.type], 2.2), 80 + i * 60, false, p.type), interactive: false }).addTo(homeLayer); pts.push([p.lat, p.lon]); });
  }
  setTimeout(() => { try { m.invalidateSize(); if (pts.length > 1) m.fitBounds(L.latLngBounds(pts).pad(0.25), { maxZoom: 12, paddingTopLeft: [0, 70], paddingBottomRight: [0, 150] }); else m.setView(pts[0], 10); } catch (e) {} }, 60);
}
function renderHRoute() {
  const el = $('#hroute'); if (!el) return;
  const r = S.last && S.last.stops && S.last.stops.length ? S.last : null; const wk = nextWeekend();
  const day = `${capF(DOW_F[wk.sat.getDay()])}, ${wk.sat.getDate()} ${MONTHS[wk.sat.getMonth()]}`;
  if (r) {
    const tot = (r.surf.asphalt + r.surf.gravel + r.surf.dirt) || 1; const ground = Math.round((r.surf.gravel + r.surf.dirt) / tot * 100);
    const title = r.stops.map(s => getP(s.id)?.name).filter(Boolean).slice(0, 2).join(' і ') + (r.stops.length > 2 ? ` та ще ${r.stops.length - 2}` : '');
    el.innerHTML = `<div class="row sp"><span class="sm m" id="hr-wx">${esc(day)}</span><span class="sm hr-tag">${esc(r.name || 'Твій маршрут')}</span></div>
      <h2 class="hr-h">${esc(title)}</h2>
      <div class="hr-st"><div><b>${kmW(r.km)} км</b><span>${r.opts.days > 1 ? r.opts.days + ' дні' : 'за день'}</span></div><div><b>${ground}%</b><span>ґрунт</span></div><div><b>${esc(fmtH(r.drive))}</b><span>у дорозі</span></div></div>
      <div class="row" style="gap:8px"><button class="btn press" id="hr-go" style="flex:1">Відкрити маршрут</button><button class="btn ghost press" data-go="plan">Інший</button></div>`;
    $('#hr-go').onclick = () => { vib(); ROUTE = r; show('route'); };
  } else {
    const home = homeRef(); const near = allPlaces().filter(inSeason).map(p => ({ p, d: hav(home, p) })).sort((a, b) => a.d - b.d)[0];
    el.innerHTML = `<div class="row sp"><span class="sm m" id="hr-wx">${esc(day)}</span><span class="sm hr-tag">від ${home.id === 'home' ? 'дому' : esc(home.gen)}</span></div>
      <h2 class="hr-h">${near ? 'Поруч у сезоні: ' + esc(near.p.name) : 'Склади перший маршрут'}</h2>
      <p class="sm m" style="margin:0">${near ? `${esc(distLabel(near.d, home))}. Піни на мапі показують, що є навколо.` : 'Опиши, чого хочеш, і я підберу три варіанти.'}</p>
      <div class="row" style="gap:8px"><button class="btn press" data-go="plan" style="flex:1">${I('spark')} Скласти маршрут</button>${near ? `<button class="btn ghost press" data-place="${near.p.id}">Деталі</button>` : ''}</div>`;
  }
}
/* дашборд: час, погода, кілометри, сезон, паспорт */
function trackStats() {
  const d = new Date(); const m0 = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  const month = S.tracks.filter(t => t.date >= m0); const km = month.reduce((a, t) => a + t.km, 0);
  const wk = [0, 0, 0, 0, 0]; const day0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() + 864e5;
  S.tracks.forEach(t => { const w = Math.floor((day0 - t.date) / (7 * 864e5)); if (w >= 0 && w < 5) wk[4 - w] += t.km; });
  return { km, n: month.length, wk, all: S.tracks.reduce((a, t) => a + t.km, 0) };
}
function renderDash() {
  const el = $('#dash'); if (!el) return;
  const wk = nextWeekend(); const d = new Date(); const ts = trackStats();
  const seasonal = D.places.filter(inSeason).length, tot = D.places.length;
  const vis = Object.keys(S.visited).map(getP).filter(Boolean);
  const mx = Math.max(...ts.wk, 0.001);
  const dots = vis.slice(-3).map((p, i) => `<span class="pdot" style="background:${pinGrad(p.type)};${i ? 'margin-left:-9px' : ''}">${I(TYPE_ICON[p.type], 2.2)}</span>`).join('') + (vis.length > 3 ? `<span class="pdot more" style="margin-left:-9px">+${vis.length - 3}</span>` : '') || `<span class="pdot more">0</span>`;
  el.innerHTML = `
    <div class="dc dsage"><span class="dl">Зараз</span><b class="dclock" id="clk">${hhmm(d)}</b><span class="ds">${wk.left === 0 ? 'Вихідні вже сьогодні' : `до суботи ${wk.left} ${plural(wk.left, 'день', 'дні', 'днів')}`}</span></div>
    <div class="dc ddark" id="d-wx"><span class="dl">Погода біля ${S.homePt ? 'дому' : esc(homeRef().gen)}</span><span class="dwx"><b class="dtemp">…</b><span class="dic"></span></span><span class="ds dsg">завантажую прогноз</span></div>
    <button class="dc dwide press" data-go="passport"><span class="row sp"><b class="dt">Наїздив за ${MONTHS_N[d.getMonth()].toLowerCase()}</b><span class="sm m">${esc(MODES[S.profile.mode || 'bike'].name.toLowerCase())}</span></span>
      <span class="row" style="align-items:flex-end;gap:14px"><b class="dkm"><span id="d-km">0</span><small> км</small></b>
      <span class="bars">${ts.wk.map((v, i) => `<i style="height:${Math.max(10, v / mx * 100)}%;background:${i === 4 ? '#43511C' : v ? '#BCC388' : 'var(--bar0)'}"></i>`).join('')}</span></span>
      <span class="sm m">${ts.n ? `${ts.n} ${plural(ts.n, 'трек', 'треки', 'треків')} за місяць · усього ${kmW(ts.all)} км` : 'Запиши трек на мапі, і тут з’явиться статистика'}</span></button>
    <button class="dc dring press" data-go="places"><svg width="54" height="54" viewBox="0 0 54 54" role="img" aria-label="${seasonal} з ${tot} місць у сезоні"><circle cx="27" cy="27" r="22" fill="none" stroke="var(--bar0)" stroke-width="7"/><circle class="ringv" cx="27" cy="27" r="22" fill="none" stroke="url(#rg)" stroke-width="7" stroke-linecap="round" transform="rotate(-90 27 27)" stroke-dasharray="${(seasonal / tot * 138.2).toFixed(1)} 138.2"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#43511C"/><stop offset="1" stop-color="#E8B04B"/></linearGradient></defs></svg>
      <span><b class="dn">${seasonal}/${tot}</b><span class="sm m">місць у сезоні</span></span></button>
    <button class="dc dpass press" data-go="passport"><span class="sm m">Паспорт місць</span><span class="row">${dots}</span><span class="sm"><b>${vis.length}</b> ${plural(vis.length, 'штамп', 'штампи', 'штампів')}</span></button>`;
  countUp($('#d-km'), ts.km, x => ts.km === 0 ? '0' : x < 10 ? x.toFixed(1) : Math.round(x));
  loadHomeWx().then(() => { paintDashWx(); renderWx(); });
}
const wxKey = () => { const h = homeRef(); return h.lat.toFixed(2) + '|' + h.lon.toFixed(2); };
let HWX_TRIED = false;
async function loadHomeWx() {
  const k = wxKey();
  if (HWX && HWX.k === k && Date.now() - HWX.t < 30 * 60e3) return HWX;
  try { const c = JSON.parse(localStorage.getItem('vyhidni.wx') || 'null'); if (c && c.k === k && Date.now() - c.t < 30 * 60e3) { HWX = c; return HWX; } } catch (e) {}
  const h = homeRef();
  const base = `https://api.open-meteo.com/v1/forecast?latitude=${h.lat.toFixed(3)}&longitude=${h.lon.toFixed(3)}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FKyiv&forecast_days=10&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max`;
  for (const url of [base + ',cloud_cover_mean', base]) {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const res = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
      if (!res.ok) continue; const j = await res.json(); if (!j.daily || !j.current) continue;
      HWX = { k, t: Date.now(), j }; try { localStorage.setItem('vyhidni.wx', JSON.stringify(HWX)); } catch (e) {}
      return HWX;
    } catch (e) {}
  }
  HWX_TRIED = true; return null;
}
const ymdL = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function wxDayOf(date) { if (!HWX) return null; const dd = HWX.j.daily; const i = dd.time.indexOf(ymdL(date)); if (i < 0) return null; return { code: dd.weather_code[i], tmax: dd.temperature_2m_max[i], tmin: dd.temperature_2m_min[i], pp: dd.precipitation_probability_max[i], wind: dd.wind_speed_10m_max[i], sr: (dd.sunrise[i] || '').slice(11, 16), ss: (dd.sunset[i] || '').slice(11, 16), cc: dd.cloud_cover_mean ? dd.cloud_cover_mean[i] : null }; }
function rideVerdict(w) {
  const mode = MODES[S.profile.mode || 'bike'].name.toLowerCase();
  if (w.pp >= 60) return { ok: false, t: 'Ймовірний дощ, краще замок, музей чи терми' };
  if (w.wind >= 40) return { ok: false, t: 'Сильний вітер, обирай ліс, а не поле' };
  if (w.tmax <= -8) return { ok: false, t: 'Дуже холодно, вистачить короткої петлі' };
  if (w.tmax >= 30) return { ok: true, t: 'Спекотно: виїжджай зранку, бери воду' };
  return { ok: true, t: (w.tmin < 0 && w.tmax < 4) ? 'Ґрунт підмерз, для велосипеда добре' : `Добрий день для поїздки: ${mode}` };
}
function paintDashWx() {
  const el = $('#d-wx'); if (!el) return;
  if (!HWX) { el.querySelector('.dtemp').textContent = '—'; el.querySelector('.dsg').textContent = 'прогноз недоступний'; return; }
  const c = HWX.j.current; const [ic, lbl] = WX_CODE(c.weather_code);
  el.querySelector('.dtemp').textContent = `${Math.round(c.temperature_2m)}°`;
  el.querySelector('.dic').innerHTML = I(ic, 1.6);
  const sat = wxDayOf(nextWeekend().sat);
  el.querySelector('.dsg').textContent = sat ? `Сб ${Math.round(sat.tmax)}°, ${WX_CODE(sat.code)[1].toLowerCase()}` : `${lbl}, вітер ${Math.round(c.wind_speed_10m / 3.6)} м/с`;
}
/* прогноз вихідних із порадою, куди поїхати */
function renderWx() {
  const el = $('#wxw'); if (!el) return;
  const wk = nextWeekend(); const days = [wk.sat, wk.sun];
  const w = HWX ? wxDayOf(days[wxDay]) : null;
  if (!HWX || !w) { el.innerHTML = `<div class="wxc"><div class="wx-in"><div class="wtabs"><span class="on">Субота</span><span>Неділя</span></div><div class="wbig">…</div><p class="wd">${HWX ? 'Прогноз на ці вихідні з’явиться ближче до дати' : (HWX_TRIED ? 'Прогноз зараз недоступний. Він підтягнеться, коли буде інтернет' : 'Завантажую прогноз на вихідні')}</p></div></div>`; return; }
  const [ic, lbl] = WX_CODE(w.code); const v = rideVerdict(w);
  const stars = w.cc == null ? '—' : w.cc < 35 ? 'ясно' : w.cc < 70 ? 'хмарно' : 'закрито';
  const hob = w.pp >= 60 ? ['history', 'warm'] : w.tmax >= 22 ? ['swim', 'camp'] : (S.profile.mode || 'bike') === 'bike' ? ['offroad', 'views'] : ['views', 'history'];
  const home = homeRef(); const sug = allPlaces().filter(p => inSeason(p) && p.hobbies.some(h => hob.includes(h))).map(p => ({ p, d: hav(home, p) })).sort((a, b) => a.d - b.d)[0];
  el.innerHTML = `<div class="wxc">
    <svg class="wx-art" viewBox="0 0 354 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="none" stroke="rgba(188,195,136,.13)"><circle cx="290" cy="70" r="40"/><circle cx="290" cy="70" r="70"/><circle cx="290" cy="70" r="100"/></g><circle cx="290" cy="70" r="26" fill="${ic === 'sun' ? '#FFD43B' : '#E7EAD4'}"/>${ic === 'sun' ? '' : '<circle cx="300" cy="62" r="24" fill="#141414"/>'}<path d="M0 300 C70 260 140 290 200 270 S310 240 354 260 L354 400 L0 400Z" fill="#43511C"/><path d="M0 330 C90 300 170 330 250 310 S330 300 354 310 L354 400 L0 400Z" fill="#56663A"/></svg>
    <div class="wx-in"><div class="wtabs" role="tablist">${['Субота', 'Неділя'].map((n, i) => `<button role="tab" class="${i === wxDay ? 'on' : ''}" data-wd="${i}" aria-selected="${i === wxDay}">${n}, ${days[i].getDate()}</button>`).join('')}</div>
    <div class="wbig">${Math.round(w.tmax)}°<small> / ${Math.round(w.tmin)}°</small></div>
    <p class="wd">${esc(lbl)}, вітер до ${Math.round(w.wind / 3.6)} м/с, опади ${w.pp ?? 0}%</p>
    <span class="wverd ${v.ok ? '' : 'bad'}"><i></i>${esc(v.t)}</span></div>
    ${sug ? `<button class="wsug press" data-wsug="1"><span><span class="sm m">Під цю погоду</span><b>${esc(sug.p.name)}, ${kmW(sug.d * 1.3)} км</b></span><span class="go2">${I('next', 2.4)}</span></button>` : ''}
  </div>
  <div class="wchips"><div><span>Схід</span><b>${w.sr}</b></div><div><span>Захід</span><b>${w.ss}</b></div><div><span>Опади</span><b>${w.pp ?? 0}%</b></div><div class="st"><span>Зорі</span><b>${stars}</b></div></div>`;
  $$('#wxw [data-wd]').forEach(b => b.onclick = () => { wxDay = +b.dataset.wd; vib(); renderWx(); });
  const sb = $('#wxw [data-wsug]'); if (sb) sb.onclick = () => { vib(); setForm({ hob, wish: '', force: sug.p.id, days: 1 }); show('plan'); runPlan(); };
  const hw = $('#hr-wx'); if (hw && wxDayOf(wk.sat)) { const s0 = wxDayOf(wk.sat); hw.textContent = `${capF(DOW_F[wk.sat.getDay()])}, ${wk.sat.getDate()} ${MONTHS[wk.sat.getMonth()]} · ${Math.round(s0.tmax)}°, ${WX_CODE(s0.code)[1].toLowerCase()}`; }
}
function renderIdeasTeaser() {
  const el = $('#ideas-t'); if (!el) return;
  const n = buildIdeas().length;
  const top = IDEAS.slice(0, 3);
  el.innerHTML = `<span class="it-art">${top.map((x, i) => `<span class="it-c" style="background:${pinGrad(x.p.type)};--r:${[-10, 2, 12][i]}deg;--x:${i * 26}px">${I(TYPE_ICON[x.p.type], 2)}</span>`).join('')}</span>
    <span class="it-tx"><b>Ідеї на вихідні</b><span>${n ? `${n} ${plural(n, 'ідея', 'ідеї', 'ідей')} поруч. Гортай свайпом: праворуч зберегти, ліворуч пропустити` : 'Нові ідеї з’являться, коли підтягнуться місця поруч'}</span></span><span class="go2">${I('next', 2.4)}</span>`;
}
function distLabel(d, home) { return d < 6 ? (home.id === 'home' ? 'Поруч із домом' : `У ${home.loc}`) : `${kmW(d * 1.3)} км від ${home.gen}`; }
function renderSaved() {
  const el = $('#saved');
  el.innerHTML = S.saved.length ? S.saved.map(r => `<div class="swipe" data-sid="${esc(r.id)}"><div class="del">${I('trash')} Видалити</div>${routeItem(r)}</div>`).join('') + (S.saved.length ? '<p class="hint">Свайп уліво, щоб видалити</p>' : '')
    : `<div class="card empty">Тут з’являться маршрути, які ти збережеш.</div>`;
  $$('#saved [data-open]').forEach(b => b.onclick = () => { if (b.dataset.moved) return; ROUTE = S.saved.find(r => r.id === b.dataset.open); show('route'); });
  $$('#saved .swipe').forEach(w => swipeDelete(w, () => {
    const id = w.dataset.sid; const i = S.saved.findIndex(r => r.id === id); if (i < 0) return;
    const [r] = S.saved.splice(i, 1); save(); renderSaved();
    toast('Маршрут видалено', { label: 'Повернути', fn: () => { S.saved.splice(i, 0, r); save(); renderSaved(); } });
  }));
}
function swipeDelete(w, onDel) {
  const it = w.querySelector('.item'); let sx = 0, sy = 0, dx = 0, on = false, lock = null;
  it.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; on = true; lock = null; it.dataset.moved = ''; }, { passive: true });
  it.addEventListener('touchmove', e => {
    if (!on) return; const t = e.touches[0]; const mx = t.clientX - sx, my = t.clientY - sy;
    if (lock === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (lock !== 'x') return;
    dx = Math.min(0, mx); it.classList.add('drag'); it.style.transform = `translateX(${dx}px)`; if (Math.abs(dx) > 10) it.dataset.moved = '1';
  }, { passive: true });
  it.addEventListener('touchend', () => {
    if (!on) return; on = false; it.classList.remove('drag');
    if (dx < -110) { vib(15); it.style.transform = 'translateX(-110%)'; setTimeout(onDel, 260); }
    else it.style.transform = '';
    setTimeout(() => { it.dataset.moved = ''; }, 50);
  });
}
function routeItem(r) {
  const n = r.stops.length;
  return `<button class="item press" data-open="${esc(r.id)}"><span class="th" style="background:${r.style === 'adv' ? 'var(--dark)' : r.style === 'easy' ? 'var(--sage)' : 'var(--olive)'};color:${r.style === 'easy' ? '#141414' : '#fff'}">${I(MODES[r.opts.mode].icon)}</span>
  <span class="tx"><b>${esc(r.stops.map(s => getP(s.id).name).join(' → '))}</b><span class="m sm">${kmW(r.km)} км · ${r.opts.days} ${plural(r.opts.days, 'день', 'дні', 'днів')} · від ${esc(routeStart(r).gen)}</span></span><span class="go">${I('next')}</span></button>`;
}
function placeItem(p, sub) {
  const fav = S.favs.includes(p.id), vis = !!S.visited[p.id];
  return `<button class="item press" data-place="${p.id}">${thumb(p)}<span class="tx"><b>${esc(p.name)}</b><span class="m sm">${esc(sub || regLabel(p))}${vis ? ' · відвідано' : ''}</span>
  <span class="tags" style="margin-top:4px">${p.hobbies.slice(0, 3).map(h => `<span class="tag hc" style="--hc:${HCOL[h]}">${HOB[h].name}</span>`).join('')}${fav ? `<span class="tag g">${I('heart')}</span>` : ''}</span></span><span class="go">${I('next')}</span></button>`;
}
function renderTrip() {
  const t = S.trip; const el = $('#trip-active');
  if (!t) { el.innerHTML = ''; return; }
  const back = new Date(t.back); const late = Date.now() > back.getTime();
  const when = back.toDateString() === now.toDateString() ? back.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }) : `${back.getDate()} ${MONTHS[back.getMonth()]}, ${back.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`;
  el.innerHTML = `<div class="card ${late ? 'dk' : 'sg'} rv" style="margin-top:12px;display:grid;gap:12px">
   <div class="row sp wrap"><span class="tag ${late ? 'w' : 'wh'}">${I('shield')} Безпечна поїздка</span><span class="sm">${late ? 'Час повернення минув' : 'Повернення: ' + esc(when)}</span></div>
   <h3>${esc(t.title)}</h3>
   <div class="row wrap"><button class="btn sm ${late ? 'sg' : ''} press" id="trip-done">Я вдома</button><button class="btn sm ln press" id="trip-msg">${I('copy')} Повідомлення</button></div></div>`;
  $('#trip-done').onclick = () => { S.trip = null; save(); renderTrip(); vib(20); toast('Добре, що ти вдома'); };
  $('#trip-msg').onclick = () => copy(t.msg);
}

/* ---------- форма планувальника ---------- */
function setForm(o) { Object.assign(F, o); if (o.hob) F.hob = new Set(o.hob); syncForm(); }
function knob(seg) { const b = seg.querySelector('[aria-pressed=true]'); const k = seg.querySelector('.knob'); if (!b || !k) return; const i = [...seg.querySelectorAll('button')].indexOf(b); k.style.transform = `translateX(calc(${i * 100}% + ${i * 4}px))`; }
function syncForm() {
  $('#wish').value = F.wish; $('#from').value = (F.from === 'geo' && !GEO) || (F.from === 'home' && !S.homePt) ? S.profile.home : F.from; $('#days').value = String(F.days); $('#dirt').value = F.dirt;
  $$('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === F.mode));
  $$('#region button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === (F.region || 'any')));
  $$('#hob button').forEach(b => b.setAttribute('aria-pressed', F.hob.has(b.dataset.h)));
  knob($('#mode')); knob($('#region'));
  dirtLabel(); aiSum();
}
function dirtLabel() { const v = +$('#dirt').value; $('#dirt').style.setProperty('--p', v + '%'); $('#dirt-l').textContent = v <= 20 ? 'тільки асфальт' : v <= 50 ? 'можна ґрунтовки' : v <= 80 ? 'більше ґрунтовок' : 'максимум бездоріжжя'; }
function initForm() {
  fillFrom();
  $('#p-home').innerHTML = D.starts.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  const segHtml = (attr) => '<span class="knob"></span>' + Object.entries(MODES).map(([k, m]) => `<button type="button" data-${attr}="${k}" aria-pressed="false">${I(m.icon)}<span>${m.name}</span></button>`).join('');
  $('#mode').innerHTML = segHtml('m');
  $('#p-mode').innerHTML = segHtml('pm');
  $('#region').innerHTML = '<span class="knob"></span>' + [['any', 'Будь-куди'], ['volyn', 'Волинь'], ['zak', 'Закарпаття']].map(([k, n]) => `<button type="button" data-r="${k}" aria-pressed="false">${n}</button>`).join('');
  $('#hob').innerHTML = D.hobbies.map(h => `<button type="button" class="chip hc" style="--hc:${HCOL[h.id]}" data-h="${h.id}" aria-pressed="false">${I(h.icon)}${h.name}</button>`).join('');
  const EX = ['Білі й намет на 2 дні', 'Мото по полонинах', 'Риба і зорі з Маневичів', 'Замки на один день'];
  $('#wish-ex').innerHTML = EX.map(x => `<button type="button" class="tag press" data-ex="${esc(x)}" style="min-height:36px">${esc(x)}</button>`).join('');
  $$('#wish-ex [data-ex]').forEach(b => b.onclick = () => { $('#wish').value = b.dataset.ex; F.hob = new Set(); applyWish(); vib(); });
  $('#go-plan').innerHTML = `Скласти маршрут <span class="ai-ar">${I('next', 2.4)}</span>`;
  $$('#mode button').forEach(b => b.onclick = () => { F.mode = b.dataset.m; vib(); syncForm(); });
  $$('#region button').forEach(b => b.onclick = () => { F.region = b.dataset.r; vib(); syncForm(); });
  $$('#hob button').forEach(b => b.onclick = () => { const h = b.dataset.h; F.hob.has(h) ? F.hob.delete(h) : F.hob.add(h); vib(); syncForm(); });
  $('#dirt').oninput = () => { F.dirt = +$('#dirt').value; dirtLabel(); };
  $('#from').onchange = async () => {
    if ($('#from').value === 'geo') {
      const g = await getGeo();
      if (g) { F.from = 'geo'; toast('Старт: твоє місце'); } else { F.from = S.profile.home; $('#from').value = F.from; toast('Не вдалося визначити, де ти'); }
    } else F.from = $('#from').value;
    aiSum();
  };
  $('#days').onchange = () => { F.days = +$('#days').value; aiSum(); };
  $('#wish').addEventListener('change', applyWish);
  $('#wish').addEventListener('input', () => { F.wish = $('#wish').value; });
  $('#plan-form').onsubmit = e => { e.preventDefault(); applyWish(); vib(12); runPlan(); };
  syncForm();
}
const PRESETS = [
  { t: 'Ліс і ґрунт до 30 км', ic: 'bike', col: '#43511C', o: { hob: ['offroad', 'mushrooms', 'views'], mode: 'bike', dirt: 80, days: 1 } },
  { t: 'Річка й риболовля', ic: 'fish', col: '#4F6B7A', o: { hob: ['fishing', 'swim'], days: 1, dirt: 40 } },
  { t: 'Ночівля з вогнищем', ic: 'tent', col: '#B8862B', o: { hob: ['camp', 'swim', 'stars'], days: 2, dirt: 50 } },
  { t: 'Ніч під зорями', ic: 'star', col: '#1F2A48', o: { hob: ['stars', 'camp'], days: 1, dirt: 40 } },
  { t: 'Гриби поруч', ic: 'mushroom', col: '#A8681C', o: { hob: ['mushrooms', 'berries'], days: 1, dirt: 50 } },
  { t: 'Замки за день', ic: 'castle', col: '#141414', o: { hob: ['history'], days: 1, dirt: 0 } }
];
function aiSum() {
  const el = $('#ai-sum'); if (!el) return;
  const wk = nextWeekend(); const st = startOf(F.from);
  el.innerHTML = [`${DOW[wk.sat.getDay()]}, ${wk.sat.getDate()} ${MONTHS[wk.sat.getMonth()]}`, F.from === 'home' ? 'Від дому' : F.from === 'geo' ? 'Від мене' : 'Від ' + st.gen, MODES[F.mode].name, `${F.days} ${plural(F.days, 'день', 'дні', 'днів')}`].concat([...F.hob].slice(0, 3).map(h => HOB[h].name))
    .map((t, i) => `<button type="button" class="aichip" data-open-more="${i}">${esc(t)}</button>`).join('');
  $$('#ai-sum [data-open-more]').forEach(b => b.onclick = () => { const d = $('#pl-adv'); d.open = true; vib(); setTimeout(() => { knob($('#mode')); knob($('#region')); d.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }, 30); });
  const ms = $('#pl-adv-s'); if (ms) ms.textContent = `${MODES[F.mode].name.toLowerCase()} · ${F.days} ${plural(F.days, 'день', 'дні', 'днів')}`;
}
let recog = null;
function renderPlanView() {
  fillFrom(); syncForm();
  const wk = nextWeekend();
  $('#pl-sub').textContent = `${esc(greet())} · ${wk.left === 0 ? 'вихідні вже сьогодні' : `до суботи ${wk.left} ${plural(wk.left, 'день', 'дні', 'днів')}`}`;
  $('#presets').innerHTML = PRESETS.map((q, i) => `<button type="button" class="preset press" data-pr="${i}"><span class="pr-ic" style="background:${q.col}">${I(q.ic, 2)}</span><span>${q.t}</span></button>`).join('');
  $$('#presets [data-pr]').forEach(b => b.onclick = () => { const q = PRESETS[b.dataset.pr].o; vib(); setForm({ hob: q.hob, days: q.days, mode: q.mode || S.profile.mode || 'bike', dirt: q.dirt ?? 30, wish: '', force: null }); runPlan(); });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const mic = $('#ai-mic');
  mic.innerHTML = I('mic', 2); mic.hidden = !SR;
  mic.onclick = () => {
    if (!SR) return;
    if (recog) { try { recog.stop(); } catch (e) {} return; }
    try {
      recog = new SR(); recog.lang = 'uk-UA'; recog.interimResults = true; recog.maxAlternatives = 1;
      const base = $('#wish').value.trim(); mic.classList.add('on'); vib(15);
      recog.onresult = e => { let t = ''; for (const r of e.results) t += r[0].transcript; $('#wish').value = (base ? base + ' ' : '') + t; F.wish = $('#wish').value; };
      recog.onend = () => { mic.classList.remove('on'); recog = null; if ($('#wish').value.trim()) applyWish(); };
      recog.onerror = e => { mic.classList.remove('on'); recog = null; toast(e.error === 'not-allowed' ? 'Дозволь мікрофон, щоб диктувати' : 'Не вдалося розпізнати голос'); };
      recog.start();
    } catch (e) { recog = null; mic.classList.remove('on'); toast('Голосовий ввід тут недоступний'); }
  };
  const d = $('#pl-adv'); if (d && !d._k) { d._k = 1; d.addEventListener('toggle', () => { knob($('#mode')); knob($('#region')); }); }
  aiSum();
}
function fillFrom() { const v = $('#from').value; $('#from').innerHTML = (S.homePt ? '<option value="home">Мій дім</option>' : '') + `<option value="geo">Де я зараз</option>` + D.starts.map(s => `<option value="${s.id}">${s.name}</option>`).join(''); if (v && [...$('#from').options].some(o => o.value === v)) $('#from').value = v; }
function getGeo(any) {
  return new Promise(res => {
    if (!navigator.geolocation) return res(null);
    try {
      navigator.geolocation.getCurrentPosition(p => {
        const pt = { lat: p.coords.latitude, lon: p.coords.longitude };
        const near = ST[nearestStartId(pt)];
        if (!any && hav(near, pt) > 400) { res(null); return; }
        GEO = { id: 'geo', name: 'Твоє місце', gen: 'твого місця', loc: 'тебе', lat: pt.lat, lon: pt.lon, region: near.region };
        res(GEO);
      }, () => res(null), { timeout: 8000, maximumAge: 600000 });
    } catch (e) { res(null); }
  });
}
function applyWish() {
  F.wish = $('#wish').value;
  const r = parseWish(F.wish);
  r.hob.forEach(h => F.hob.add(h));
  r.neg.forEach(h => F.hob.delete(h));
  if (r.mode) F.mode = r.mode;
  if (r.days) F.days = r.days;
  if (r.from) F.from = r.from;
  if (r.region) F.region = r.region;
  if (r.hob.includes('offroad') && F.dirt < 60) F.dirt = 70;
  if (r.neg.includes('offroad')) F.dirt = Math.min(F.dirt, 20);
  syncForm();
  return r;
}
const STEPS = ['Читаю побажання', 'Шукаю реальні місця в OpenStreetMap', 'Рахую кілометри й час', 'Перевіряю сезон і заборони'];
let planRun = 0, lastOsmNote = '';
const delay = ms => new Promise(r => setTimeout(r, ms));
function osmRadius(o) { const md = MODES[o.mode]; return Math.min(o.mode === 'bike' ? 60 : 90, md.day * o.days / 2.1); }
async function loadAround(pt, km) {
  if (!window.OSM) return null;
  try { const res = await Promise.race([OSM.around(pt.lat, pt.lon, km), delay(16000).then(() => { throw new Error('timeout'); })]); regOSM(res.places); return res; } catch (e) { return null; }
}
async function runPlan() {
  const out = $('#plan-out'); const run = ++planRun;
  const opts = { ...F, hob: new Set(F.hob) };
  F.force = null;
  if (!opts.hob.size && S.hobbies.length) opts.hob = new Set(S.hobbies.filter(hIn).slice(0, 3));
  const heard = [...opts.hob].map(h => HOB[h].name.toLowerCase());
  out.innerHTML = `<div class="ai"><div class="steps" style="flex:1">${STEPS.map(s => `<div><i></i>${s}</div>`).join('')}</div></div><div class="skel"></div>`;
  setTimeout(() => out.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }), 30);
  const rows = [...out.querySelectorAll('.steps div')];
  const stepTo = i => { if (run !== planRun) return; rows.forEach((r, j) => r.className = j < i ? 'ok' : j === i ? 'on' : ''); };
  const T = RM ? 0 : 300;
  stepTo(0); await delay(T);
  stepTo(1);
  const start = startOf(opts.from);
  const [osm] = await Promise.all([loadAround(start, osmRadius(opts)), delay(T)]);
  if (run !== planRun) return;
  stepTo(2); await delay(T); stepTo(3); await delay(T);
  if (run !== planRun) return;
  rows.forEach(r => r.className = 'ok');
  const off = [...opts.hob].filter(h => !hIn(h));
  let alt = false;
  PLAN = plan(opts);
  if (!PLAN.length && opts.hob.size) {
    const sh = new Set([...opts.hob].filter(hIn).concat(SEASON_HOB[MONTH] || ['views', 'history']));
    PLAN = plan({ ...opts, hob: sh, force: null }); alt = PLAN.length > 0;
  }
  if (!PLAN.length && opts.region !== 'any') { PLAN = plan({ ...opts, region: 'any', force: null }); if (PLAN.length) alt = 'region'; }
  const near = osm ? osm.places.filter(p => hav(start, p) <= osmRadius(opts)).length : 0;
  const srcTxt = osm ? `<p class="sm m" style="margin:2px 6px 0">У радіусі ${kmW(osmRadius(opts))} км знайшов ${kmW(near)} реальних місць в OpenStreetMap${osm.cached ? ' (збережено ' + new Date(osm.at).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ')' : ''}. Плюс перевірена добірка.</p>` : `<p class="sm m" style="margin:2px 6px 0">OpenStreetMap зараз недоступний, тому беру місця лише з добірки.</p>`;
  const offTxt = off.length ? `<div class="warn">${I('alert')}<div><b>Зараз не сезон: ${esc(off.map(h => HOB[h].name.toLowerCase()).join(', '))}</b><p>${alt === true ? `Тому я підібрав те, що в сезоні в ${MONTHS_IN[MONTH - 1]}.` : 'Ці побажання я врахував слабше.'}</p></div></div>` : '';
  const regTxt = alt === 'region' ? `<div class="warn">${I('alert')}<div><b>У вибраному регіоні нічого не знайшлося</b><p>Показую варіанти з усієї бази.</p></div></div>` : '';
  const coldTxt = ['moto', 'bike'].includes(opts.mode) && [11, 12, 1, 2, 3].includes(MONTH) ? `<div class="warn">${I('alert')}<div><b>Холодний сезон</b><p>Дорога може бути слизькою, а світловий день короткий. Плануй повернення засвітла.</p></div></div>` : '';
  if (!PLAN.length) {
    out.innerHTML = `<div class="card empty rv"><h3 style="color:var(--ink);margin-bottom:8px">Нічого не знайшлося</h3>Спробуй інше місто, більше днів або інший транспорт.${opts.mode === 'bike' ? ` На велосипеді за ${opts.days === 1 ? 'день' : opts.days + ' дні'} я шукаю до ${kmW(MODES.bike.day * opts.days / 2.1)} км від старту.` : ''}</div>${srcTxt}`;
    return;
  }
  const n = PLAN.length;
  out.innerHTML = `<div class="ai">${I('spark')}<div><b>Зрозумів так:</b> ${esc(MODE_IN[opts.mode])}, ${opts.days} ${plural(opts.days, 'день', 'дні', 'днів')}, від ${esc(fromGen(opts.from))}${heard.length ? ', ' + esc(heard.join(', ')) : ''}${opts.region !== 'any' ? ', ' + esc(REG[opts.region]) : ''}. ${n === 1 ? 'Ось варіант.' : `Ось ${n} ${plural(n, 'варіант', 'варіанти', 'варіантів')}.`}</div></div>${srcTxt}${offTxt}${regTxt}${coldTxt}
    <div class="vcar" id="vcar">${PLAN.map((v, i) => variantCard(v, i)).join('')}</div>
    ${n > 1 ? `<div class="dots" id="vdots">${PLAN.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><p class="hint">Гортай варіанти ${I('swipe')}</p>` : ''}`;
  if (n === 1) $('#vcar').style.gridAutoColumns = '100%';
  $$('#plan-out [data-v]').forEach(b => b.onclick = () => { vib(); ROUTE = toSaved(PLAN[b.dataset.v]); ROUTE.stops.forEach(s => keepP(s.id)); S.last = ROUTE; save(); show('route'); });
  const car = $('#vcar');
  car.addEventListener('scroll', () => { const i = Math.round(car.scrollLeft / (car.firstElementChild.offsetWidth + 12)); $$('#vdots i').forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
  reveal(out);
  PLAN.forEach((v, i) => countUp($(`#vk${i}`), v.km, x => kmW(x)));
}
function variantCard(v, i) {
  const cls = v.style === 'adv' ? 'dark' : v.style === 'easy' ? 'sage' : 'light';
  const tot = v.surf.asphalt + v.surf.gravel + v.surf.dirt || 1;
  const n = v.stops.length; const show = v.stops.slice(0, 4);
  return `<button class="var ${cls}" data-v="${i}">
   <div class="row sp"><span class="tag ${cls === 'light' ? 'g' : cls === 'sage' ? 'wh' : ''}">${esc(v.name)}</span><span class="go" style="background:${cls === 'dark' ? '#2a2a28' : cls === 'sage' ? 'rgba(255,255,255,.55)' : 'var(--soft)'}">${I('next')}</span></div>
   <div class="stops">${show.map((s, j) => `<span><em>${j + 1}</em>${esc(s.p.name)}</span>`).join('')}${n > 4 ? `<span class="m sm" style="font-weight:500">і ще ${n - 4}</span>` : ''}</div>
   <div class="kpis"><span class="big"><span id="vk${i}">0</span><small>км</small></span><span class="big" style="font-size:26px">${esc(fmtH(v.drive))}</span></div>
   <div><div class="bar">${barSpans(v.surf, tot)}</div><p class="sm" style="margin-top:8px;opacity:.65">${n} ${plural(n, 'зупинка', 'зупинки', 'зупинок')} · у дорозі ${esc(fmtH(v.drive))}</p></div>
  </button>`;
}
const barSpans = (sf, tot) => `<span style="width:${sf.asphalt / tot * 100}%;background:var(--asph)"></span><span style="width:${sf.gravel / tot * 100}%;background:var(--sage)"></span><span style="width:${sf.dirt / tot * 100}%;background:var(--olive)"></span>`;
function toSaved(v) {
  return { id: v.id, style: v.style, name: v.name, opts: v.opts, km: v.km, drive: v.drive, stay: v.stay, surf: v.surf, legs: v.legs, real: false, geom: null,
    stops: v.stops.map(s => ({ id: s.p.id, why: s.why })), warns: v.warns, note: narrative(v), created: Date.now() };
}
function recompute(r) {
  const st = routeStart(r); const stops = r.stops.map(s => getP(s.id));
  const tm = timeOf(r.opts, st, stops);
  Object.assign(r, { km: tm.km, drive: tm.drive, stay: tm.stay, surf: tm.surf, legs: tm.legs, real: false, geom: null });
  applyLoop(r);
  const w = new Set(); stops.forEach(p => p.legal.forEach(x => w.add(x))); if (r.opts.mode === 'car' && stops.some(p => p.access === 'dirt')) w.add('_cardirt'); if (stops.some(p => p.access === 'foot')) w.add('_foot');
  r.warns = [...w];
}
/* петля на місці (наприклад, лісом): додається до кілометрів і часу готового маршруту */
function applyLoop(r) { if (r.loop) { const md = MODES[r.opts.mode]; r.km += r.loop; r.drive += r.loop * 0.7 / md.v.dirt + r.loop * 0.3 / md.v.gravel; r.surf.dirt += r.loop * 0.7; r.surf.gravel += r.loop * 0.3; } if (r.ready) r.stay = Math.min(r.stay, Math.max(r.stops.length * 0.75, r.opts.days * 9.5 - r.drive)); }
const routeStart = r => r.opts.pt ? { ...r.opts.pt } : r.opts.geo ? { ...r.opts.geo, name: 'Твоє місце', gen: 'твого місця' } : ST[r.opts.from];

/* ---------- маршрут ---------- */
function renderRoute() {
  const r = ROUTE; const st = routeStart(r);
  const stops = r.stops.map(s => getP(s.id));
  const isSaved = S.saved.some(x => x.id === r.id);
  $('#route-actions').innerHTML = `<button class="ibtn press" id="r-share" aria-label="Поділитися">${I('share')}</button><button class="ibtn press ${isSaved ? 'on' : ''}" id="r-save" aria-label="${isSaved ? 'Прибрати зі збережених' : 'Зберегти маршрут'}">${I('save')}</button>`;
  $('#route').innerHTML = `
   <span class="tag g">${esc(r.name)} · ${esc(MODES[r.opts.mode].name)} · ${r.opts.days} ${plural(r.opts.days, 'день', 'дні', 'днів')}</span>
   <h1 style="margin:12px 0 16px">${esc(st.name)} <span class="m">· ${stops.length} ${plural(stops.length, 'місце', 'місця', 'місць')}</span></h1>
   <div class="mapw" id="route-map-w"><div class="map" id="route-map"></div></div>
   <div id="route-body"></div>`;
  $('#r-save').onclick = () => { const i = S.saved.findIndex(x => x.id === r.id); vib(12); if (i >= 0) { S.saved.splice(i, 1); toast('Прибрав зі збережених'); } else { S.saved.unshift(r); toast('Маршрут збережено'); } save(); $('#r-save').classList.toggle('on', i < 0); };
  $('#r-share').onclick = () => shareRoute(r);
  renderRouteBody(true);
  if (maps.route) { try { maps.route.remove(); } catch (e) {} maps.route = null; }
  maps.route = makeMap($('#route-map'), m => drawRoute(m, r, st, stops));
}
function renderRouteBody(first) {
  const r = ROUTE; const st = routeStart(r); const stops = r.stops.map(s => getP(s.id));
  const tot = r.surf.asphalt + r.surf.gravel + r.surf.dirt || 1;
  const days = daysSplit(stops.length, r.opts.days);
  const warnKeys = r.warns.filter(w => D.legal[w]);
  const extra = [];
  if (r.warns.includes('_cardirt')) extra.push({ title: 'Ґрунтовки на легковику', text: 'Частина місць має ґрунтовий під’їзд. Після дощу краще не ризикувати.' });
  if (r.warns.includes('_foot')) extra.push({ title: 'Останній відрізок пішки', text: 'До деяких точок можна дійти лише стежкою. Час на місці вже враховує підйом.' });
  if (r.warns.includes('_long')) extra.push({ title: 'Довго за кермом', text: 'Дорога займає більше, ніж зазвичай комфортно. Прибери зайву зупинку або додай день.' });
  const allW = warnKeys.map(w => D.legal[w]).concat(extra);
  const stars = r.stops.some(s => (s.why || []).includes('stars'));
  const moon = moonIllum(nextWeekend().sat);
  $('#route-body').innerHTML = `
   <div class="card dk topo" style="margin-top:12px;display:grid;gap:16px">
     <div class="kpis"><span class="big"><span id="r-km">${kmW(r.km)}</span><small>км</small></span><span class="big" style="font-size:30px">${esc(fmtH(r.drive))}</span><span class="sm" style="color:#9a9a94">у дорозі</span></div>
     <div><div class="bar">${barSpans(r.surf, tot)}</div>
     <div class="legend"><span><i style="background:#fff"></i>Асфальт ${kmW(r.surf.asphalt)} км</span><span><i style="background:var(--sage)"></i>Ґрунт ${kmW(r.surf.gravel)} км</span><span><i style="background:var(--olive);outline:1px solid #555"></i>Бездоріжжя ${kmW(r.surf.dirt)} км</span></div></div>
     <p class="sm" style="color:#9a9a94">${r.real === true ? 'Відстань за дорогами OpenStreetMap, покриття оцінене.' : 'Відстань і покриття оцінені приблизно. Точна відстань з’явиться, коли завантажиться маршрут.'}</p>
     <div class="grid2"><a class="btn sm sg press" style="width:100%" href="${gmapsDir(r)}" target="_blank" rel="noopener">${I('nav')} Навігація</a><button class="btn sm press" style="width:100%;background:#2a2a28" id="r-trip">${I('shield')} Почати</button></div>
   </div>
   <div class="ai" style="margin-top:12px">${I('spark')}<div id="r-note"></div></div>
   <div class="sec"><h2>Погода</h2><span class="m sm">${esc(weekendLabel())}</span></div>
   <div class="card" id="wx"><div class="skel" style="height:96px"></div></div>
   <div class="sec"><h2>Профіль висоти</h2></div>
   <div class="card" id="elev"><div class="skel" style="height:110px"></div></div>
   ${stars ? `<div class="card row" style="margin-top:12px">${I('moon')}<p class="sm">Місяць у суботу освітлений на ${moon.illum}%. ${moon.illum < 35 ? 'Темна ніч, зорі буде видно добре.' : moon.illum < 70 ? 'Зорі видно, але краще дивитися після заходу Місяця.' : 'Яскравий Місяць заважатиме зорям.'}</p></div>` : ''}
   ${allW.length ? `<div class="sec"><h2>Перевір перед виїздом</h2><span class="m sm">${allW.length}</span></div><div class="stack">${allW.map(w => `<div class="warn">${I('alert')}<div><b>${esc(w.title)}</b><p>${esc(w.text)}</p></div></div>`).join('')}</div>` : ''}
   ${days.map((d, di) => `<div class="sec"><h2>${days.length > 1 ? 'День ' + (di + 1) : 'План дня'}</h2></div><div class="card"><div class="tl">
     ${di === 0 ? `<div class="st"><span class="n h">${I('home', 2)}</span><div style="align-self:center"><b>Старт: ${esc(st.name)}</b></div><span></span></div>` : ''}
     ${d.map(i => { const p = stops[i]; const leg = r.legs[i] || { km: 0, h: 0 }; return `<div class="st"><span class="n">${i + 1}</span><div style="display:grid;gap:6px"><p class="leg">${kmW(leg.km)} км · ${esc(fmtH(leg.h))} у дорозі</p>
       <button data-place="${p.id}" style="text-align:left"><b>${esc(p.name)}</b> <span class="m sm">· ${esc(fmtH(p.stay || 2))} на місці</span></button>
       <p class="sm m">${esc(p.tip)}</p><div class="tags">${(r.stops[i].why || []).map(h => `<span class="tag hc" style="--hc:${HCOL[h]}">${HOB[h].name}</span>`).join('')}</div></div>${stops.length > 1 ? `<button class="x press" data-rm="${i}" aria-label="Прибрати ${esc(p.name)}">${I('x')}</button>` : '<span></span>'}</div>`; }).join('')}
     ${di === days.length - 1 ? `<div class="st"><span class="n h">${I('home', 2)}</span><div><p class="leg">${kmW((r.legs[r.legs.length - 1] || { km: 0 }).km)} км назад</p><b>Фініш: ${esc(st.name)}</b></div><span></span></div>` : `<div class="st"><span class="n h">${I('tent', 2)}</span><div><b>Ночівля</b><p class="sm m">${stops[d[d.length - 1]].hobbies.includes('camp') && hIn('camp') ? 'Намет у дозволеному місці біля «' + esc(stops[d[d.length - 1]].name) + '»' : 'Житло поблизу «' + esc(stops[d[d.length - 1]].name) + '». Шукай заздалегідь.'}</p></div><span></span></div>`}
   </div></div>`).join('')}
   <div class="sec"><h2>Що взяти</h2></div>
   <div class="card"><div class="tags">${packList(r, stops).map(x => `<span class="tag" style="font-size:13px;padding:8px 14px">${esc(x)}</span>`).join('')}</div></div>
   <div class="sec"><h2>Експорт</h2></div>
   <div class="grid2"><button class="btn ln press" id="gpx-dl">${I('download')} GPX</button><button class="btn ln press" id="gpx-copy">${I('copy')} Копіювати</button></div>
   <p class="m sm" style="margin:10px 4px 0">GPX відкривається в OsmAnd, Locus, Organic Maps і Garmin.</p>`;
  const note = $('#r-note');
  if (first && !RM) typeText(note, r.note); else note.innerHTML = r.note;
  $('#r-trip').onclick = () => openTrip(r);
  $('#gpx-copy').onclick = () => copy(gpx(r));
  $('#gpx-dl').onclick = () => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gpx(r)], { type: 'application/gpx+xml' })); a.download = 'vyhidni-marshrut.gpx'; document.body.appendChild(a); a.click(); a.remove(); toast('Файл GPX збережено'); } catch (e) { copy(gpx(r)); } };
  $$('#route-body [data-rm]').forEach(b => b.onclick = () => {
    const i = +b.dataset.rm; const removed = r.stops.splice(i, 1)[0]; vib(15);
    recompute(r); if (S.saved.some(x => x.id === r.id)) save(); S.last = r; save();
    renderRoute();
    toast(`Прибрав «${getP(removed.id).name}»`, { label: 'Повернути', fn: () => { r.stops.splice(i, 0, removed); recompute(r); S.last = r; save(); renderRoute(); } });
  });
  if (first) { countUp($('#r-km'), r.km, x => kmW(x)); reveal($('#route-body')); }
  loadWeather(r, stops);
  loadElevation(r);
}
function typeText(el, html) {
  const words = html.split(/(\s+)/); let i = 0; el.classList.add('cursor');
  const tick = () => { if (!el.isConnected) return; i += 2; el.innerHTML = words.slice(0, i).join(''); if (i < words.length) setTimeout(tick, 28); else { el.classList.remove('cursor'); el.innerHTML = html; } };
  tick();
}
const WX_CODE = c => c <= 1 ? ['sun', 'Ясно'] : c <= 3 ? ['cloud', 'Хмарно'] : c <= 48 ? ['cloud', 'Туман'] : c <= 67 || (c >= 80 && c <= 82) ? ['rain', 'Дощ'] : c <= 77 || c === 85 || c === 86 ? ['snow', 'Сніг'] : ['rain', 'Гроза'];
const wxCache = {};
async function loadWeather(r, stops) {
  const box = $('#wx'); if (!box) return;
  const p = stops[0]; const wk = nextWeekend();
  const days = Array.from({ length: r.opts.days }, (_, i) => new Date(wk.sat.getFullYear(), wk.sat.getMonth(), wk.sat.getDate() + i));
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const key = `${p.id}|${ymd(days[0])}|${days.length}`;
  try {
    let j = wxCache[key];
    if (!j) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Europe%2FKyiv&start_date=${ymd(days[0])}&end_date=${ymd(days[days.length - 1])}`;
      const res = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
      j = await res.json(); if (!j.daily) throw 0; wxCache[key] = j;
    }
    if (!box.isConnected) return;
    const dd = j.daily; const hm = s => (s || '').slice(11, 16);
    box.innerHTML = `<p class="sm m" style="margin-bottom:10px">Біля «${esc(p.name)}»</p><div class="wx">${dd.time.map((t, i) => { const [ic, lbl] = WX_CODE(dd.weather_code[i]); const d = new Date(t + 'T12:00'); return `<div>${I(ic)}<span>${DOW[d.getDay()]}, ${d.getDate()}</span><b>${Math.round(dd.temperature_2m_max[i])}°</b><span class="m">${Math.round(dd.temperature_2m_min[i])}° · ${esc(lbl)}</span><span class="m">${I('drop', 1.6).replace('class="i"', 'class="i" style="width:12px;height:12px;color:inherit"')} ${dd.precipitation_probability_max[i] ?? 0}%</span><span class="m">${hm(dd.sunrise[i])}–${hm(dd.sunset[i])}</span></div>`; }).join('')}</div>`;
    reveal(box.querySelector('.wx'));
  } catch (e) { if (box.isConnected) box.innerHTML = `<p class="sm m">${navigator.onLine === false ? 'Немає інтернету: прогноз з’явиться, щойно телефон буде онлайн.' : 'Сервіс погоди зараз не відповідає. Відкрий маршрут ще раз трохи згодом.'}</p>`; }
}
function drawRoute(m, r, st, stops) {
  const pts = [[st.lat, st.lon], ...stops.map(p => [p.lat, p.lon]), [st.lat, st.lon]];
  L.marker([st.lat, st.lon], { icon: pinIcon('#141414', I('home', 2), 0, true) }).addTo(m);
  stops.forEach((p, i) => L.marker([p.lat, p.lon], { icon: pinIcon(pinColor(p), i + 1, 200 + i * 120, false, p.type) }).addTo(m).bindPopup(`<b>${esc(p.name)}</b><br>${esc(regLabel(p))}`));
  let line;
  try { line = L.polyline(r.geom || pts, { color: '#43511C', weight: 4, opacity: .9, dashArray: r.geom ? null : '8 8' }).addTo(m); } catch (e) { return; }
  m.fitBounds(L.latLngBounds(pts).pad(0.18));
  if (r.geom) animateLine(line);
  if (!r.geom && r.real !== 'fail') realRoute(r, pts, line);
}
async function realRoute(r, pts, line) {
  const prof = r.opts.mode === 'bike' ? 'routed-bike' : 'routed-car';
  const coords = pts.map(p => p[1].toFixed(5) + ',' + p[0].toFixed(5)).join(';');
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 9000);
  const rid = r.id, sig = r.stops.map(s => s.id).join(',');
  try {
    const res = await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`, { signal: ctl.signal });
    const j = await res.json(); clearTimeout(to);
    if (!j.routes || !j.routes[0]) throw 0;
    if (ROUTE !== r || r.id !== rid || r.stops.map(s => s.id).join(',') !== sig) return;
    const rt = j.routes[0];
    r.geom = rt.geometry.coordinates.map(c => [c[1], c[0]]);
    try { if (typeof navSteps === 'function') r.steps = navSteps(rt); } catch (e) {}
    const km = rt.distance / 1000; const k = km / (r.km || km);
    const md = MODES[r.opts.mode];
    ['asphalt', 'gravel', 'dirt'].forEach(x => r.surf[x] *= k);
    r.legs = rt.legs.map((l, i) => { const lk = l.distance / 1000; const old = r.legs[i]; const h = old && old.km ? old.h * lk / old.km : lk / md.v.asphalt; return { km: lk, h }; });
    r.km = km; r.drive = r.legs.reduce((a, b) => a + b.h, 0); r.real = true; applyLoop(r);
    line.setLatLngs(r.geom); line.setStyle({ dashArray: null }); animateLine(line);
    if (S.saved.some(x => x.id === r.id) || S.last === r) save();
    if (cur === 'route') renderRouteBody(false);
  } catch (e) { clearTimeout(to); if (ROUTE === r) r.real = 'fail'; }
}
async function shareRoute(r) {
  const st = routeStart(r); const stops = r.stops.map(s => getP(s.id));
  const text = `Маршрут на вихідні від ${st.gen}: ${stops.map(p => p.name).join(' → ')}. ${kmW(r.km)} км, ${fmtH(r.drive)} у дорозі.`;
  const url = location.hostname.endsWith('github.io') ? location.href.split('#')[0] : '';
  vib();
  try { if (navigator.share) { await navigator.share({ title: 'Вихідні', text, url: url || undefined }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  copy(text + (url ? ' ' + url : ''));
}
function packList(r, stops) {
  const why = new Set(r.stops.flatMap(s => s.why || []));
  const L2 = ['Паспорт', 'Повербанк', 'Офлайн-мапа', 'Аптечка', 'Вода'];
  if (why.has('mushrooms')) L2.push('Кошик і ніж', 'Одяг із довгими рукавами від кліщів');
  if (why.has('berries')) L2.push('Контейнер для ягід');
  if (why.has('fishing')) L2.push('Снасті й наживка');
  if (why.has('swim') || why.has('warm')) L2.push('Купальник і рушник');
  if (why.has('ski')) L2.push('Лижне спорядження', 'Термобілизна');
  if (r.opts.days > 1) L2.push(stops.some(p => p.hobbies.includes('camp')) && hIn('camp') ? 'Намет і спальник' : 'Бронь житла');
  if (why.has('camp') || r.opts.days > 1) L2.push('Газовий пальник');
  if (why.has('stars')) L2.push('Теплий одяг на ніч', 'Ліхтарик з червоним світлом');
  if (stops.some(p => p.type === 'mountain')) L2.push('Дощовик', 'Трекінгове взуття');
  if (r.opts.mode === 'moto' || r.opts.mode === 'bike') L2.push('Шолом і захист', 'Ремкомплект');
  if (r.opts.mode === 'jeep' || r.opts.dirt > 60) L2.push('Буксирний трос', 'Лопата');
  if ([11, 12, 1, 2, 3].includes(MONTH)) L2.push('Термос', 'Шкребок для скла');
  return [...new Set(L2)];
}
function gpx(r) {
  const st = routeStart(r); const stops = r.stops.map(s => getP(s.id));
  const x = s => esc(s); const pts = [st, ...stops, st];
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Vyhidni" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${x(r.name + ': ' + st.name)}</name></metadata>
${stops.map(p => `<wpt lat="${p.lat}" lon="${p.lon}"><name>${x(p.name)}</name><desc>${x(p.tip)}</desc></wpt>`).join('\n')}
${r.geom ? `<trk><name>${x(r.name)}</name><trkseg>${r.geom.filter((_, i) => i % 3 === 0).map(c => `<trkpt lat="${c[0].toFixed(5)}" lon="${c[1].toFixed(5)}"/>`).join('')}</trkseg></trk>` : `<rte><name>${x(r.name)}</name>${pts.map(p => `<rtept lat="${p.lat}" lon="${p.lon}"><name>${x(p.name)}</name></rtept>`).join('')}</rte>`}
</gpx>`;
}

/* ---------- безпечна поїздка ---------- */
function openTrip(r) {
  const st = routeStart(r); const stops = r.stops.map(s => getP(s.id));
  const multi = r.opts.days > 1;
  const est = new Date(now.getTime() + Math.min(16, (r.drive + r.stay) / r.opts.days + 1) * 3600e3);
  const hh = est.getDate() !== now.getDate() || est.getHours() < now.getHours() ? '21:00' : String(est.getHours()).padStart(2, '0') + ':' + String(est.getMinutes() < 30 ? 30 : 0).padStart(2, '0').replace('00', '00');
  openSheet(`<h2 style="margin-bottom:6px">Безпечна поїздка</h2><p class="m" style="margin-bottom:14px">Скажи близьким, куди їдеш і коли повернешся. Якщо щось піде не так, вони знатимуть, де шукати.</p>
   <div class="card stack"><label class="f">Кому повідомляєш<input type="text" id="t-contact" value="${esc(S.profile.contact)}" placeholder="Напр.: мама" maxlength="40"></label>
   <label class="f">Повернуся до${multi ? ` (в останній, ${r.opts.days}-й день)` : ' (сьогодні)'}<input type="time" id="t-back" value="${hh}"></label></div>
   <div class="sec"><h2>Повідомлення</h2></div><pre class="code" id="t-msg"></pre>
   <div class="grid2" style="margin-top:12px"><button class="btn ln press" id="t-copy">${I('copy')} Копіювати</button><button class="btn press" id="t-start">Почати поїздку</button></div>`);
  const msg = () => { const c = $('#t-contact').value.trim(); const b = $('#t-back').value || '21:00'; return `${c ? c + ', я' : 'Я'} їду ${MODE_IN[r.opts.mode]} від ${st.gen}: ${stops.map(p => p.name).join(' → ')}. Повернуся до ${b}${multi ? ` в останній день поїздки (їду на ${r.opts.days} ${plural(r.opts.days, 'день', 'дні', 'днів')})` : ''}. Якщо до цього часу не вийду на зв’язок, подзвони мені.`; };
  const upd = () => $('#t-msg').textContent = msg(); upd();
  $('#t-contact').oninput = upd; $('#t-back').oninput = upd;
  $('#t-copy').onclick = () => copy(msg());
  $('#t-start').onclick = () => {
    const [h, m] = ($('#t-back').value || '21:00').split(':').map(Number); const b = new Date(); b.setHours(h || 0, m || 0, 0, 0);
    if (multi) b.setDate(b.getDate() + r.opts.days - 1); else if (b.getTime() < Date.now()) b.setDate(b.getDate() + 1);
    S.trip = { title: stops.map(p => p.name).join(' → '), back: b.getTime(), msg: msg() };
    S.profile.contact = $('#t-contact').value.trim(); S.stats.km += r.km; S.stats.trips += 1; save();
    closeSheet(); vib(25); copy(msg()); toast('Поїздку почато, повідомлення скопійовано'); show('home');
  };
}

/* ---------- місце ---------- */
function openPlace(id, stampAnim) {
  const p = getP(id); if (!p) return; const v = S.visited[id]; const fav = S.favs.includes(id);
  const home = homeRef();
  const mshow = p.months.length === 12 ? 'цілий рік' : p.months.map(m => MONTHS_S[m - 1]).join(', ');
  openSheet(`${photoBox(p, 230, `<span class="tag wh" style="position:absolute;left:14px;top:14px">${esc(regLabel(p))}</span>
    <span class="tag ${inSeason(p) ? 'g' : 'wh'}" style="position:absolute;right:14px;top:14px">${inSeason(p) ? 'У сезоні' : 'Зараз не сезон'}</span>
    <button class="ibtn press ${fav ? 'on' : ''}" id="pl-fav" aria-label="${fav ? 'Прибрати з «Хочу туди»' : 'Додати в «Хочу туди»'}" style="position:absolute;right:14px;bottom:14px">${I('heart')}</button>`)}
   <h2 style="margin:16px 0 8px">${esc(p.name)}</h2>
   <p class="m sm" style="margin-bottom:12px">${esc(distLabel(hav(home, p), home))} · під’їзд: ${ACCESS[p.access]}</p>
   <div class="tags" style="margin-bottom:14px">${p.hobbies.map(h => `<span class="tag hc" style="--hc:${HCOL[h]}">${I(HOB[h].icon)}${HOB[h].name}</span>`).join('')}</div>
   <div class="card stack"><p>${esc(p.fact)}</p><p class="m sm">${esc(p.tip)}</p><p class="m sm">Найкращий час: ${esc(mshow)}. На місці закладай ${esc(fmtH(p.stay || 2))}.</p>
   <p class="sm m">${p.osm ? `Джерело: <a href="https://www.openstreetmap.org/${esc(p.osm)}" target="_blank" rel="noopener" style="text-decoration:underline">OpenStreetMap</a>, дані оновлюються щодня. Можуть бути неточності.` : 'Джерело: перевірена добірка «Вихідних». Координати орієнтовні.'}</p></div>
   <div class="sec" style="margin-top:18px"><h2>Хто тут водиться</h2><span class="m sm">iNaturalist</span></div><div id="pl-wild"></div>
   ${p.legal.length ? `<div class="stack" style="margin-top:12px">${p.legal.map(w => `<div class="warn">${I('alert')}<div><b>${esc(D.legal[w].title)}</b><p>${esc(D.legal[w].text)}</p></div></div>`).join('')}</div>` : ''}
   <div class="stack" style="margin-top:14px"><button class="btn press" id="pl-plan">${I('spark')} Маршрут сюди</button>
   <div class="grid2"><a class="btn ln press" href="${gmapsPlace(p)}" target="_blank" rel="noopener">${I('nav')} На мапі</a>${v ? `<button class="btn ln press" id="pl-un">Скасувати штамп</button>` : `<button class="btn ol press" id="pl-visit">${I('stamp')} Я тут був(-ла)</button>`}</div>
   ${v ? `<div class="card stack ${stampAnim ? 'stamp new' : ''}" style="aspect-ratio:auto;text-align:left;font-size:15px;color:inherit;display:grid"><b>${I('stamp')} Відвідано ${new Date(v.date).toLocaleDateString('uk-UA')}</b><textarea id="pl-note" placeholder="Що запам’ятав? Нотатка в щоденник" maxlength="500">${esc(v.note || '')}</textarea><button class="btn sm sg press" id="pl-save">Зберегти нотатку</button></div>` : ''}</div>`);
  fillPhotos($('#sheet-pn'));
  wildBlock($('#pl-wild'), p.lat, p.lon, p.type === 'forest' || p.type === 'reserve' ? 8 : 4, p.hobbies.includes('mushrooms') && hIn('mushrooms') ? 'Fungi' : p.hobbies.includes('fishing') ? '' : '');
  $('#pl-plan').onclick = () => {
    closeSheet(); vib();
    const from = nearestStart(p);
    const dist = hav(ST[from], p);
    const mode = F.mode === 'bike' && dist > 60 ? 'car' : F.mode;
    setForm({ hob: p.hobbies.filter(h => h !== 'offroad' && hIn(h)).slice(0, 3), force: p.id, from, wish: '', region: 'any', mode, days: dist > 180 ? 2 : F.days, dirt: p.access === 'dirt' ? Math.max(F.dirt, 50) : F.dirt });
    show('plan'); runPlan();
  };
  $('#pl-fav').onclick = () => { keepP(id); const i = S.favs.indexOf(id); if (i >= 0) S.favs.splice(i, 1); else S.favs.unshift(id); save(); vib(12); const b = $('#pl-fav'); b.classList.toggle('on', i < 0); toast(i < 0 ? 'Додав у «Хочу туди»' : 'Прибрав з «Хочу туди»'); refreshCur(); };
  if (v) {
    $('#pl-save').onclick = () => { S.visited[id].note = $('#pl-note').value.slice(0, 500); save(); toast('Збережено в щоденник'); refreshCur(); };
    $('#pl-un').onclick = () => { const old = S.visited[id]; delete S.visited[id]; save(); openPlace(id); refreshCur(); toast('Штамп прибрано', { label: 'Повернути', fn: () => { S.visited[id] = old; save(); openPlace(id); refreshCur(); } }); };
  } else $('#pl-visit').onclick = () => { keepP(id); S.visited[id] = { date: Date.now(), note: '' }; save(); vib([20, 40, 20]); toast('Новий штамп у паспорті'); lastStamp = id; openPlace(id, true); refreshCur(); };
}
let lastStamp = null;
function nearestStart(p) {
  const home = homeRef();
  if (hav(home, p) < 260) return home.id;
  return D.starts.filter(s => s.region === p.region).sort((a, b) => hav(a, p) - hav(b, p))[0]?.id || home.id;
}
const refreshCur = () => ({ passport: renderPassport, places: renderPlaces, home: renderHome })[cur]?.();
function openSheet(html) {
  const pn = $('#sheet-pn'); pn.innerHTML = '<div class="grab" aria-hidden="true"></div>' + html; pn.scrollTop = 0; pn.style.transform = '';
  $('#sheet').classList.add('on'); document.body.style.overflow = 'hidden'; $('#nav').classList.add('hide');
}
function closeSheet() { const s = $('#sheet'); if (!s.classList.contains('on')) return; s.classList.remove('on'); $('#sheet-pn').style.transform = ''; document.body.style.overflow = ''; $('#nav').classList.remove('hide'); }
/* перетягування шторки вниз */
{
  const pn = $('#sheet-pn'); let sy = 0, dy = 0, on = false;
  pn.addEventListener('touchstart', e => { if (pn.scrollTop > 0 && !e.target.closest('.grab')) { on = false; return; } sy = e.touches[0].clientY; dy = 0; on = true; }, { passive: true });
  pn.addEventListener('touchmove', e => { if (!on) return; dy = e.touches[0].clientY - sy; if (dy > 0) { pn.classList.add('drag'); pn.style.transform = `translate(-50%,${dy}px)`; } }, { passive: true });
  pn.addEventListener('touchend', () => { if (!on) return; on = false; pn.classList.remove('drag'); if (dy > 110) { vib(); closeSheet(); } else pn.style.transform = ''; });
}

/* ---------- мапа всіх ---------- */
let mapF = 'all', allLayer = null, meMarker = null, homeMarker = null, trackLayer = null, showTracks = false, notesLayer = null, mapWired = false, bboxBusy = false;
const clusterGroup = () => (L.markerClusterGroup ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48, spiderfyOnMaxZoom: true, chunkedLoading: true,
  iconCreateFunction: c => { const n = c.getChildCount(); const sz = n < 10 ? 42 : n < 100 ? 50 : 58; const cnt = {}; c.getAllChildMarkers().forEach(mk => { const k = mk.options.pc || '#4D7C0F'; cnt[k] = (cnt[k] || 0) + 1; }); const tot = Object.values(cnt).reduce((a, b) => a + b, 0) || 1; let acc = 0; const seg = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const a0 = acc / tot * 360; acc += v; return `${k} ${a0}deg ${acc / tot * 360}deg`; }).join(','); return L.divIcon({ className: '', iconSize: [sz, sz], html: `<div class="clu" style="width:${sz}px;height:${sz}px;--ring:conic-gradient(${seg})"><b>${n}</b></div>` }); } }) : L.layerGroup());
function mapList() {
  return allPlaces().filter(p => mapF === 'all' || (mapF === 'season' ? inSeason(p) : mapF === 'fav' ? S.favs.includes(p.id) : mapF === 'osm' ? !!p.osm : mapF === 'mine' ? false : p.hobbies.includes(mapF)));
}
function drawMapPlaces(fit) {
  const m = maps.all; if (!m) return;
  if (allLayer) m.removeLayer(allLayer);
  const list = mapList();
  allLayer = clusterGroup();
  list.forEach(p => allLayer.addLayer(L.marker([p.lat, p.lon], { icon: pinIcon(pinColor(p), I(TYPE_ICON[p.type], 2.2), 0, false, p.type), title: p.name, pc: pinMain(p.type) }).on('click', () => openPlace(p.id))));
  allLayer.addTo(m);
  if (notesLayer) { m.removeLayer(notesLayer); notesLayer = null; }
  if (mapF === 'mine' || mapF === 'all') {
    notesLayer = L.layerGroup(S.notes.filter(n => n.lat).map(n => L.marker([n.lat, n.lon], { icon: L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13], html: `<div class="pin" style="width:26px;height:26px;background:${HCOL[n.h] || '#43511C'}">${I(HOB[n.h]?.icon || 'pin', 2)}</div>` }) }).bindPopup(`<b>${esc(n.what || HOB[n.h]?.name)}</b>${n.amt ? '<br>' + esc(n.amt) : ''}<br>${new Date(n.date).toLocaleDateString('uk-UA')}${n.note ? '<br>' + esc(n.note) : ''}`))).addTo(m);
  }
  if (fit) {
    const pts = mapF === 'mine' ? S.notes.filter(n => n.lat).map(n => [n.lat, n.lon]) : list.map(p => [p.lat, p.lon]);
    if (pts.length) m.fitBounds(L.latLngBounds(pts).pad(0.15), { animate: !RM, maxZoom: 13 }); else toast(mapF === 'mine' ? 'Тут з’являться твої знахідки й улов' : 'Тут поки порожньо');
  }
  $('#map-count').textContent = `${kmW(list.length)} ${plural(list.length, 'місце', 'місця', 'місць')} на мапі`;
}
async function loadBbox() {
  const m = maps.all; if (!m || !window.OSM || bboxBusy) return;
  const b = m.getBounds(); const span = Math.max(b.getNorth() - b.getSouth(), b.getEast() - b.getWest());
  const st = $('#map-osm');
  if (m.getZoom() < 9 || span > 1.6) { st.textContent = 'Наблизь мапу, щоб підтягнути реальні місця з OpenStreetMap'; return; }
  bboxBusy = true; st.textContent = 'Шукаю місця в OpenStreetMap…';
  try {
    const res = await OSM.bbox(b.getSouth(), b.getWest(), b.getNorth(), b.getEast());
    const before = Object.keys(OSMP).length; regOSM(res.places);
    st.textContent = `OpenStreetMap: ${kmW(res.places.length)} місць у цій частині мапи · ${res.cached ? 'збережено ' : 'оновлено '}${new Date(res.at).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`;
    if (Object.keys(OSMP).length !== before) drawMapPlaces(false);
  } catch (e) { st.textContent = 'OpenStreetMap зараз не відповідає. Посунь мапу, щоб спробувати ще раз.'; }
  bboxBusy = false;
  if (showTracks) loadTracks();
}
async function loadTracks() {
  const m = maps.all; if (!m) return;
  if (trackLayer) { m.removeLayer(trackLayer); trackLayer = null; }
  if (!showTracks) return;
  const b = m.getBounds(); const span = Math.max(b.getNorth() - b.getSouth(), b.getEast() - b.getWest());
  if (m.getZoom() < 12 || span > 0.3) { toast('Наблизь мапу до рівня сіл, щоб побачити ґрунтовки й стежки'); return; }
  try {
    const ways = await OSM.tracks(b.getSouth(), b.getWest(), b.getNorth(), b.getEast());
    const col = w => w.hw === 'cycleway' ? '#2f6fd6' : w.hw === 'path' || w.hw === 'bridleway' ? '#6B4A2A' : /grade[45]/.test(w.grade) ? '#8a5a2b' : /grade[23]/.test(w.grade) ? '#6f7f35' : '#9aa65f';
    trackLayer = L.layerGroup(ways.map(w => L.polyline(w.pts, { color: col(w), weight: w.hw === 'path' ? 2.5 : 3.5, opacity: .9, dashArray: w.hw === 'path' ? '4 5' : null }).bindPopup(`<b>${({ track: 'Ґрунтовка', path: 'Стежка', bridleway: 'Стежка', cycleway: 'Велодоріжка' })[w.hw]}</b>${w.grade ? '<br>Якість: ' + esc(({ grade1: 'тверде покриття', grade2: 'щебінь, добре', grade3: 'змішане', grade4: 'м’який ґрунт', grade5: 'дуже м’який ґрунт' })[w.grade] || w.grade) : ''}${w.surface ? '<br>Покриття: ' + esc(w.surface) : ''}`))).addTo(m);
    toast(`${kmW(ways.length)} ґрунтовок і стежок на екрані`);
  } catch (e) { toast('Не вдалося завантажити стежки'); }
}
function drawHome() {
  const m = maps.all; if (!m) return;
  if (homeMarker) { m.removeLayer(homeMarker); homeMarker = null; }
  if (S.homePt) homeMarker = L.marker([S.homePt.lat, S.homePt.lon], { icon: pinIcon('#141414', I('home', 2), 0, true), zIndexOffset: 1000 }).addTo(m).bindPopup('<b>Мій дім</b>');
}
function setHomeMode() {
  const m = maps.all; if (!m) return;
  toast('Торкнись мапи там, де твій дім'); vib();
  m.getContainer().style.cursor = 'crosshair';
  m.once('click', e => {
    m.getContainer().style.cursor = '';
    S.homePt = { lat: +e.latlng.lat.toFixed(5), lon: +e.latlng.lng.toFixed(5) }; F.from = 'home'; save(); drawHome(); vib(20);
    toast('Дім збережено. Маршрути будуватимуться звідси', { label: 'Скасувати', fn: () => { S.homePt = null; F.from = S.profile.home; save(); drawHome(); } });
  });
}
function renderMapAll() {
  $('#map-f').innerHTML = [['all', 'Усі'], ['season', 'У сезоні'], ['mine', 'Мої записи'], ['fav', 'Хочу туди'], ['osm', 'OpenStreetMap'], ...D.hobbies.map(h => [h.id, h.name])].map(([k, n]) => `<button class="chip ${HCOL[k] ? 'hc' : ''}" style="${HCOL[k] ? '--hc:' + HCOL[k] : ''}" data-mf="${k}" aria-pressed="${mapF === k}">${HOB[k] ? I(HOB[k].icon) : ''}${n}</button>`).join('');
  $$('#map-f [data-mf]').forEach(b => b.onclick = () => { mapF = b.dataset.mf; vib(); $$('#map-f [data-mf]').forEach(x => x.setAttribute('aria-pressed', x === b)); drawMapPlaces(true); });
  $('#locate').innerHTML = I('locate');
  $('#locate').onclick = async () => { const g = await getGeo(true); if (!g || !maps.all) { toast('Не вдалося визначити, де ти. Дозволь доступ до геолокації'); return; } if (meMarker) maps.all.removeLayer(meMarker); meMarker = L.marker([g.lat, g.lon], { icon: L.divIcon({ className: '', iconSize: [20, 20], iconAnchor: [10, 10], html: '<div class="me"></div>' }), zIndexOffset: 1500 }).addTo(maps.all); maps.all.setView([g.lat, g.lon], 12); };
  renderMapStyleChips();
  $('#mb-home').innerHTML = `${I('home')} ${S.homePt ? 'Перенести дім' : 'Мій дім'}`;
  $('#mb-trails').setAttribute('aria-pressed', showTracks);
  $('#mb-trails').innerHTML = `${I('track')} Ґрунтовки й стежки`;
  $('#mb-rec').innerHTML = REC ? `${I('stamp')} Іде запис` : `<span class="recdot"></span> Записати трек`;
  if (!maps.all) {
    maps.all = makeMap($('#map-all'));
    if (maps.all && !mapWired) {
      mapWired = true;
      let t; maps.all.on('moveend', () => { clearTimeout(t); t = setTimeout(loadBbox, 500); });
      $('#mb-home').onclick = () => setHomeMode();
      $('#mb-trails').onclick = () => { showTracks = !showTracks; $('#mb-trails').setAttribute('aria-pressed', showTracks); vib(); loadTracks(); };
      $('#mb-rec').onclick = () => { REC ? stopRec() : startRec(); };
      drawMapPlaces(true); drawHome(); setTimeout(loadBbox, 800);
      return;
    }
  }
  if (maps.all) { drawMapPlaces(false); drawHome(); }
}

/* ---------- GPS-трекер ---------- */
let REC = null;
function fmtDur(ms) { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(ss).padStart(2, '0'); }
async function wake() { try { if (navigator.wakeLock && REC) REC.wl = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && REC) wake(); });
function startRec() {
  if (!navigator.geolocation) { toast('Цей пристрій не дає доступу до GPS'); return; }
  if (cur !== 'map') show('map');
  REC = { pts: [], km: 0, start: Date.now(), acc: null, alt: null, spd: null, line: null, circ: null, dot: null };
  try {
    REC.watch = navigator.geolocation.watchPosition(onPos, err => { toast(err.code === 1 ? 'Дозволь доступ до геолокації, щоб записати трек' : 'GPS поки не відповідає. Вийди на відкрите місце'); if (err.code === 1) stopRec(true); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  } catch (e) { toast('Не вдалося ввімкнути GPS'); REC = null; return; }
  wake(); vib([20, 30, 20]);
  $('#rec').classList.remove('hide'); renderRec(); $('#mb-rec').innerHTML = `${I('stamp')} Іде запис`;
  REC.tick = setInterval(renderRec, 1000);
  toast('Запис почато. Не вимикай екран: у браузері запис у фоні зупиняється');
}
function onPos(p) {
  if (!REC) return;
  const c = p.coords; const pt = [+c.latitude.toFixed(6), +c.longitude.toFixed(6), Date.now(), Math.round(c.accuracy), c.altitude != null ? Math.round(c.altitude) : null];
  REC.acc = Math.round(c.accuracy); REC.alt = c.altitude != null ? Math.round(c.altitude) : REC.alt; REC.spd = c.speed != null ? c.speed * 3.6 : null;
  const m = maps.all;
  if (m) try {
    const ll = [pt[0], pt[1]];
    if (!REC.dot) { REC.circ = L.circle(ll, { radius: c.accuracy, color: '#2f6fd6', weight: 1, fillOpacity: .12 }).addTo(m); REC.dot = L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [20, 20], iconAnchor: [10, 10], html: '<div class="me"></div>' }), zIndexOffset: 2000 }).addTo(m); m.setView(ll, Math.max(m.getZoom(), 15)); }
    else { REC.circ.setLatLng(ll).setRadius(c.accuracy); REC.dot.setLatLng(ll); if (!m.getBounds().pad(-0.2).contains(ll)) m.panTo(ll); }
  } catch (e) {}
  if (c.accuracy > 35) { renderRec(); return; }
  const last = REC.pts[REC.pts.length - 1];
  if (last) { const d = hav({ lat: last[0], lon: last[1] }, { lat: pt[0], lon: pt[1] }) * 1000; if (d < Math.max(3, c.accuracy * 0.6)) { renderRec(); return; } REC.km += d / 1000; }
  REC.pts.push(pt);
  if (m) try { if (!REC.line) REC.line = L.polyline([], { color: '#2f6fd6', weight: 5, opacity: .9 }).addTo(m); REC.line.addLatLng([pt[0], pt[1]]); } catch (e) {}
  renderRec();
}
function renderRec() {
  const el = $('#rec'); if (!REC || !el) return;
  const dur = Date.now() - REC.start; const avg = REC.km / Math.max(1 / 3600, dur / 3600e3);
  el.innerHTML = `<div class="row sp"><span class="row" style="gap:8px"><span class="recdot on"></span><b>${fmtDur(dur)}</b></span><span class="tag ${REC.acc != null && REC.acc <= 10 ? 'g' : 'w'}">±${REC.acc ?? '…'} м</span></div>
   <div class="grid3"><div><b>${REC.km.toFixed(2)}</b><span>км</span></div><div><b>${REC.spd != null ? REC.spd.toFixed(1) : avg ? avg.toFixed(1) : '0'}</b><span>км/год</span></div><div><b>${REC.alt ?? '…'}</b><span>м висоти</span></div></div>
   <button class="btn press" id="rec-stop" style="background:#8E2F27">Зупинити й зберегти</button>`;
  $('#rec-stop').onclick = () => stopRec();
}
function stopRec(silent) {
  if (!REC) return;
  try { navigator.geolocation.clearWatch(REC.watch); } catch (e) {}
  clearInterval(REC.tick); try { REC.wl && REC.wl.release(); } catch (e) {}
  const m = maps.all; [REC.line, REC.circ, REC.dot].forEach(x => { try { x && m && m.removeLayer(x); } catch (e) {} });
  const r = REC; REC = null; $('#rec').classList.add('hide'); $('#mb-rec').innerHTML = `<span class="recdot"></span> Записати трек`;
  if (silent) return;
  if (r.pts.length < 2) { toast('Трек закороткий, нічого не зберіг'); return; }
  let pts = r.pts; if (pts.length > 4000) { const k = Math.ceil(pts.length / 4000); pts = pts.filter((_, i) => i % k === 0 || i === pts.length - 1); }
  const t = { id: 't' + Date.now().toString(36), date: r.start, dur: Date.now() - r.start, km: r.km, pts };
  S.tracks.unshift(t); S.stats.km += r.km; save(); vib([20, 40, 20]);
  toast(`Трек ${r.km.toFixed(2)} км збережено в паспорті`, { label: 'GPX', fn: () => downloadText(trackGpx(t), `trek-${new Date(t.date).toISOString().slice(0, 10)}.gpx`) });
}
function trackGpx(t) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Vyhidni" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Трек ${new Date(t.date).toLocaleString('uk-UA')}</name><trkseg>${t.pts.map(p => `<trkpt lat="${p[0]}" lon="${p[1]}">${p[4] != null ? `<ele>${p[4]}</ele>` : ''}<time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`;
}
function downloadText(text, name) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/gpx+xml' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Файл збережено'); } catch (e) { copy(text); }
}

/* ---------- місця ---------- */
let regF = 'all', plLimit = 40, nearLoaded = false;
function renderPlaces() {
  const home = homeRef();
  if (!nearLoaded) { nearLoaded = true; $('#pl-src').textContent = 'Шукаю реальні місця поруч в OpenStreetMap…'; loadAround(home, 35).then(res => { $('#pl-src').textContent = res ? `OpenStreetMap: ${kmW(res.places.length)} місць у радіусі 35 км від ${home.id === 'home' ? 'дому' : home.gen}. Плюс добірка ${D.places.length} місць.` : 'OpenStreetMap недоступний. Показую добірку.'; if (cur === 'places') renderPlaces(); }); }
  $('#reg-f').innerHTML = [['all', 'Усі'], ['near', 'Поруч'], ['volyn', 'Волинь'], ['zak', 'Закарпаття'], ['curated', 'Добірка'], ['season', 'У сезоні'], ['fav', 'Хочу туди'], ...D.hobbies.map(h => [h.id, h.name])].map(([k, n]) => `<button class="chip ${HCOL[k] ? 'hc' : ''}" style="${HCOL[k] ? '--hc:' + HCOL[k] : ''}" data-rf="${k}" aria-pressed="${regF === k}">${n}</button>`).join('');
  $$('#reg-f [data-rf]').forEach(b => b.onclick = () => { regF = b.dataset.rf; plLimit = 40; vib(); renderPlaces(); });
  const q = $('#q').value.trim().toLowerCase().replace(/[’']/g, '');
  const list = allPlaces().filter(p => (regF === 'all' || p.region === regF || (regF === 'near' && hav(home, p) <= 35) || (regF === 'curated' && !p.osm) || (regF === 'season' && inSeason(p)) || (regF === 'fav' && S.favs.includes(p.id)) || (HOB[regF] && p.hobbies.includes(regF))) &&
    (!q || (p.name + ' ' + p.fact + ' ' + regLabel(p) + ' ' + p.hobbies.map(h => HOB[h].name).join(' ')).toLowerCase().replace(/[’']/g, '').includes(q)))
    .sort((a, b) => (a.generic ? 1 : 0) - (b.generic ? 1 : 0) || hav(home, a) - hav(home, b));
  const shown = list.slice(0, plLimit);
  $('#plist').innerHTML = list.length ? shown.map(p => placeItem(p, `${regLabel(p)} · ${distLabel(hav(home, p), home)}`)).join('') + (list.length > plLimit ? `<button class="btn ln press" id="pl-more">Показати ще ${Math.min(40, list.length - plLimit)} з ${kmW(list.length - plLimit)}</button>` : '') : `<div class="card empty">Нічого не знайшлося${q ? ` за запитом «${esc(q)}»` : ''}.</div>`;
  if ($('#pl-more')) $('#pl-more').onclick = () => { plLimit += 40; renderPlaces(); };
  reveal($('#plist')); fillThumbs($('#plist'));
}

/* ---------- паспорт ---------- */
function renderPassport() {
  const ids = Object.keys(S.visited).filter(id => getP(id)); const n = ids.length, t = D.places.length; const nc0 = D.places.filter(p => S.visited[p.id]).length;
  const lvl = n >= 20 ? 'Легенда доріг' : n >= 10 ? 'Досвідчений мандрівник' : n >= 4 ? 'Мандрівник' : 'Новачок';
  const nextAt = n < 4 ? 4 : n < 10 ? 10 : n < 20 ? 20 : t;
  $('#pass-sum').innerHTML = `<div class="row sp" style="gap:16px"><div style="display:grid;gap:10px"><span class="tag" style="background:rgba(255,255,255,.15);color:#fff;justify-self:start">${esc(lvl)}</span>
    <span class="big" style="color:#fff"><span id="ps-n">0</span><small style="color:var(--sage)">з ${t} місць</small></span>
    <span class="sm" style="opacity:.75">${n < t ? `До наступного рівня ${nextAt - n} ${plural(nextAt - n, 'місце', 'місця', 'місць')}` : 'Усі місця відвідано'}</span></div>
    <div class="ring" style="--v:${Math.round(n / t * 100)}"><div><b style="font-size:22px">${Math.round(n / t * 100)}%</b></div></div></div>
    <div class="grid2" style="margin-top:18px"><div><b style="font-size:22px">${kmW(S.stats.km)}</b><p class="sm" style="opacity:.7">км у поїздках</p></div><div><b style="font-size:22px">${S.stats.trips}</b><p class="sm" style="opacity:.7">${plural(S.stats.trips, 'поїздка', 'поїздки', 'поїздок')}</p></div></div>`;
  countUp($('#ps-n'), n, x => Math.round(x));
  const tsx = trackStats(); const nNotes = S.notes.length; const nFav = S.favs.filter(id => getP(id)).length;
  $('#pass-dash').innerHTML = [
    ['track', 'Треки', `${kmW(tsx.all)} км`, `${S.tracks.length} ${plural(S.tracks.length, 'запис', 'записи', 'записів')}`, '#141414', 'map'],
    ['save', 'Журнал', `${nNotes}`, plural(nNotes, 'знахідка', 'знахідки', 'знахідок'), '#43511C', ''],
    ['heart', 'Хочу туди', `${nFav}`, plural(nFav, 'місце', 'місця', 'місць'), '#B8862B', 'ideas'],
    ['stamp', 'Штампи', `${nc0}/${t}`, 'з добірки', '#6F7F35', 'places']
  ].map(([ic, l, v, sub, g, go]) => `<button class="pd press" ${go ? `data-go="${go}"` : ''} style="--g:${g}"><span class="pd-ic">${I(ic, 2)}</span><span class="pd-l">${l}</span><b>${v}</b><span class="pd-s">${sub}</span></button>`).join('');
  const favs = S.favs.filter(id => getP(id));
  $('#favs').innerHTML = favs.length ? favs.map(id => placeItem(getP(id), regLabel(getP(id)))).join('') : `<div class="card empty">Натискай серце на місці, щоб зберегти його сюди.</div>`;
  $('#stamp-n').textContent = `${D.places.filter(p => S.visited[p.id]).length}/${t}`;
  $('#tracks').innerHTML = S.tracks.length ? S.tracks.map(tr => `<div class="swipe" data-tid="${tr.id}"><div class="del">${I('trash')} Видалити</div><div class="item"><span class="th" style="background:#2f6fd6">${I('track')}</span><span class="tx"><b>${tr.km.toFixed(2)} км · ${fmtDur(tr.dur)}</b><span class="m sm">${new Date(tr.date).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${tr.pts.length} точок</span></span><button class="go press" data-gpx="${tr.id}" aria-label="Зберегти GPX">${I('download')}</button></div></div>`).join('') + '<p class="hint">Свайп уліво, щоб видалити</p>' : '<div class="card empty">Запиши трек на мапі кнопкою «Записати трек».</div>';
  $$('#tracks [data-gpx]').forEach(b => b.onclick = e => { e.stopPropagation(); const tr = S.tracks.find(x => x.id === b.dataset.gpx); downloadText(trackGpx(tr), `trek-${new Date(tr.date).toISOString().slice(0, 10)}.gpx`); });
  $$('#tracks .swipe').forEach(w => swipeDelete(w, () => { const i = S.tracks.findIndex(x => x.id === w.dataset.tid); if (i < 0) return; const [tr] = S.tracks.splice(i, 1); save(); renderPassport(); toast('Трек видалено', { label: 'Повернути', fn: () => { S.tracks.splice(i, 0, tr); save(); renderPassport(); } }); }));
  const nc = {}; S.notes.forEach(x => nc[x.h] = (nc[x.h] || 0) + 1);
  $('#notes-sum').innerHTML = Object.keys(nc).length ? Object.entries(nc).map(([h, c]) => `<button class="chip hc press" style="--hc:${HCOL[h]}" data-hm="${h}">${I(HOB[h].icon)}${HOB[h].name}: ${c}</button>`).join('') : '<span class="m sm">Додавай знахідки й улов у розділі хобі на головній.</span>';
  $$('#notes-sum [data-hm]').forEach(b => b.onclick = () => openHobby(b.dataset.hm));
  $('#stamps').innerHTML = D.places.map(p => `<button class="stamp press ${S.visited[p.id] ? 'got' : ''} ${lastStamp === p.id ? 'new' : ''}" data-place="${p.id}"><span><span class="ic">${I(TYPE_ICON[p.type])}</span>${esc(p.name)}</span></button>`).join('');
  lastStamp = null;
  const diary = ids.map(id => ({ p: getP(id), v: S.visited[id] })).sort((a, b) => b.v.date - a.v.date);
  $('#diary').innerHTML = diary.length ? diary.map(({ p, v }) => `<button class="item press" data-place="${p.id}">${thumb(p)}<span class="tx"><b>${esc(p.name)}</b><span class="m sm">${new Date(v.date).toLocaleDateString('uk-UA')}${v.note ? ' · ' + esc(v.note.slice(0, 80)) : ''}</span></span></button>`).join('')
    : '<div class="card empty">Відкрий місце й натисни «Я тут був(-ла)», щоб отримати перший штамп.</div>';
  reveal($('#stamps'));
}

/* ---------- профіль ---------- */
function renderProfile() {
  $('#p-name').value = S.profile.name; $('#p-home').value = S.profile.home; $('#p-contact').value = S.profile.contact;
  $$('#p-mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pm === S.profile.mode)); knob($('#p-mode'));
  $('#p-homept').innerHTML = S.homePt ? `<p class="sm">Мітка дому стоїть на мапі.</p><div class="grid2"><button class="btn sm ln press" id="p-hmove">${I('home')} Перенести</button><button class="btn sm ln press" id="p-hdel">${I('trash')} Прибрати</button></div>` : `<p class="sm m">Мітки дому немає. Маршрути будуються від міста.</p><button class="btn sm ln press" id="p-hmove">${I('home')} Поставити на мапі</button>`;
  $('#p-hmove').onclick = () => { show('map'); setTimeout(setHomeMode, 400); };
  if ($('#p-hdel')) $('#p-hdel').onclick = () => { const old = S.homePt; S.homePt = null; F.from = S.profile.home; save(); renderProfile(); toast('Мітку дому прибрано', { label: 'Повернути', fn: () => { S.homePt = old; save(); renderProfile(); } }); };
  $('#p-hob').innerHTML = HMODE.map(h => `<button type="button" class="chip hc press" style="--hc:${HCOL[h.id]}" data-ph="${h.id}" aria-pressed="${S.hobbies.includes(h.id)}">${I(HOB[h.id].icon)}${h.title}</button>`).join('');
  $$('#p-hob [data-ph]').forEach(b => b.onclick = () => { const h = b.dataset.ph; const i = S.hobbies.indexOf(h); if (i >= 0) S.hobbies.splice(i, 1); else S.hobbies.push(h); b.setAttribute('aria-pressed', i < 0); save(); vib(); });
  $('#about').innerHTML = `<p><b>Уже працює:</b> планувальник за побажанням, 20 готових маршрутів у колекціях, помічник-чат, відстань дорогами, погода й дощ по годинах, світловий день, речі й калькулятор води, голосові підказки й дорога додому, запис треку, грибні місця, паспорт і нагороди, GPX.</p>
   <p class="m sm">Планувальник поки працює на правилах прямо в телефоні, без мовної моделі. Добірка: ${D.places.length} місць Волині, Рівненщини й Закарпаття, а довкола ще місця з OpenStreetMap. Частина координат орієнтовна. Твої дані зберігаються лише в цьому браузері.</p>
   <div class="grid2"><button class="btn sm ln press" id="p-ob">${I('spark')} Налаштування заново</button><button class="btn sm ln press" id="p-reset">${I('trash')} Стерти мої дані</button></div>`;
  $('#p-ob').onclick = () => onboarding();
  $('#p-reset').onclick = () => {
    const bak = JSON.stringify(S); S = fresh(); S.onboarded = true; save(); F.from = 'lutsk'; renderProfile();
    toast('Дані стерто', { label: 'Повернути', fn: () => { S = JSON.parse(bak); save(); renderProfile(); } });
  };
}
$('#p-name').addEventListener('input', () => { S.profile.name = $('#p-name').value.slice(0, 30); save(); });
$('#p-contact').addEventListener('input', () => { S.profile.contact = $('#p-contact').value.slice(0, 40); save(); });
$('#p-home').addEventListener('change', () => { S.profile.home = $('#p-home').value; F.from = S.profile.home; save(); toast('Місто збережено'); });
$('#q').addEventListener('input', () => { clearTimeout(window._qt); window._qt = setTimeout(renderPlaces, 120); });

/* ---------- режими хобі ---------- */
const HMODE = [
  { id: 'mushrooms', title: 'Гриби', log: 'Додати знахідку', what: ['Білі', 'Лисички', 'Опеньки', 'Маслюки', 'Підберезники', 'Підосичники', 'Сироїжки'],
    cal: [['Білі', [6, 7, 8, 9, 10]], ['Лисички', [6, 7, 8, 9]], ['Опеньки', [8, 9, 10, 11]], ['Маслюки', [6, 7, 8, 9, 10]]],
    tips: ['Збирай лише ті гриби, які знаєш напевно. Сумнівні краще лишити.', 'Ріж ножем біля землі, грибницю не розгрібай.', 'Позначай знахідки: наступного року знатимеш, куди їхати.'] },
  { id: 'fishing', title: 'Риба', log: 'Додати улов', what: ['Щука', 'Окунь', 'Короп', 'Карась', 'Плітка', 'Лящ', 'Судак', 'Форель'],
    cal: [['Щука', [1, 2, 3, 6, 7, 8, 9, 10, 11, 12]], ['Короп', [6, 7, 8, 9]], ['Окунь', [1, 2, 3, 6, 7, 8, 9, 10, 11, 12]], ['Форель', [6, 7, 8, 9]]],
    tips: ['Навесні діє нерестова заборона: дати щороку встановлює рибоохорона, уточнюй для своєї області.', 'На заповідних водоймах риболовля може бути заборонена.', 'Записуй улов, місце й погоду: так видно, де й коли клює.'] },
  { id: 'berries', title: 'Ягоди', log: 'Додати знахідку', what: ['Чорниця', 'Суниця', 'Брусниця', 'Журавлина', 'Малина', 'Ожина'],
    cal: [['Суниця', [6, 7]], ['Чорниця', [7, 8]], ['Брусниця', [8, 9]], ['Журавлина', [9, 10]]],
    tips: ['Не обривай кущі гребінками на заповідних територіях.', 'Журавлина росте на болотах: бери гумаки й не ходи сам.'] },
  { id: 'swim', title: 'Купання', tips: ['Купайся в облаштованих місцях і не заходь у воду після алкоголю.', 'Діти біля води завжди під наглядом дорослого.', 'Перевір, чи купання дозволене: на деяких озерах воно заборонене правилами.'] },
  { id: 'camp', title: 'Ночівля', tips: ['Ставай наметом там, де це дозволено, особливо в нацпарках.', 'Улітку часто діє заборона на вогнища: бери газовий пальник.', 'Забирай сміття з собою.'] },
  { id: 'stars', title: 'Зорі', tips: ['Найкраще небо далеко від міст і в ночі без Місяця.', 'Очі звикають до темряви 20–30 хвилин. Вмикай нічний режим, щоб екран не сліпив.', 'Бери теплий одяг навіть улітку.'] },
  { id: 'offroad', title: 'Вело лісом', tips: ['Увімкни шар «Ґрунтовки й стежки» на мапі, щоб бачити дороги для велосипеда.', 'Після дощу ґрунтовки розкисають: обирай щебінь і тверді дороги.', 'Записуй трек: потім його можна відкрити в будь-якому навігаторі.'] }
];
const WILD_T = { mushrooms: ['Fungi', 'Гриби, які тут знаходили'], fishing: ['Actinopterygii', 'Риба, яку тут бачили'], berries: ['Plantae', 'Рослини поруч'], offroad: ['Aves', 'Птахи на маршрутах'], camp: ['Mammalia', 'Звірі поруч'], swim: ['Aves', 'Птахи біля води'] };
const HSUB = { mushrooms: 'кошик, ліс, ґрунтовки', fishing: 'водойми поруч і журнал улову', berries: 'чорниця, суниця, журавлина', swim: 'озера й пляжі поруч', camp: 'де можна стати наметом', stars: 'темне небо й фаза Місяця', offroad: 'ґрунтовки й лісові стежки' };
const MONTHS_FROM = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
const hMonths = id => HSEASON[id] || (id === 'stars' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : id === 'fishing' ? [1, 2, 3, 6, 7, 8, 9, 10, 11, 12] : [4, 5, 6, 7, 8, 9, 10]);
function hobbySub(id) {
  if (!hIn(id)) { const ms = hMonths(id); let k = MONTH; for (let i = 0; i < 12; i++) { k = k % 12 + 1; if (ms.includes(k)) break; } return `сезон з ${MONTHS_FROM[k - 1]}`; }
  if (id === 'fishing' && [12, 1, 2].includes(MONTH)) return 'з льоду, обережно';
  if (id === 'stars' && [11, 12, 1, 2].includes(MONTH)) return 'довгі темні ночі';
  return HSUB[id] || 'зараз сезон';
}
function renderHobbyRow() {
  const el = $('#hobrow'); if (!el) return;
  const rank = h => (S.hobbies.includes(h.id) ? 2 : 0) + (hIn(h.id) ? 1 : 0);
  const order = HMODE.slice().sort((a, b) => rank(b) - rank(a));
  el.innerHTML = order.map((h, i) => {
    const on = hIn(h.id); const col = HCOL[h.id];
    if (i === 0) return `<button class="bt big press" data-hm="${h.id}"><svg class="bt-art" viewBox="0 0 180 244" aria-hidden="true"><g fill="none" stroke="rgba(188,195,136,.14)"><ellipse cx="120" cy="80" rx="30" ry="20"/><ellipse cx="120" cy="80" rx="58" ry="40"/><ellipse cx="120" cy="80" rx="86" ry="60"/></g><path d="M20 210 C40 150 90 170 100 120 S150 60 150 40" fill="none" stroke="#E8B04B" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><circle cx="150" cy="40" r="6" fill="#E8B04B"/></svg>
      <span class="bt-tag">${S.hobbies.includes(h.id) ? 'Головне' : on ? 'Зараз сезон' : 'Скоро'}</span><span class="bt-tx"><b>${h.title}</b><span>${esc(hobbySub(h.id))}</span></span></button>`;
    return `<button class="bt ${i === 3 ? 'wide' : ''} ${on ? '' : 'off'} press" data-hm="${h.id}" style="--hc:${col}"><span class="bt-ic">${I(HOB[h.id].icon, 2)}</span><span class="bt-tx"><b>${h.title}</b><span>${esc(hobbySub(h.id))}</span></span></button>`;
  }).join('') + `<button class="bt add press" data-go="profile"><span class="bt-ic">${I('plus', 2.2)}</span><span class="bt-tx"><b>Мої хобі</b><span>обрати в профілі</span></span></button>`;
  $$('#hobrow [data-hm]').forEach(b => b.onclick = () => { vib(); openHobby(b.dataset.hm); });
}
/* ---------- ідеї: сторіз зі свайпами ---------- */
let IDEAS = [], ideaI = 0, ideasLoading = false;
const GENERIC_NAME = /^(Ліс|Водойма|Місце для риболовлі|Місце для пікніка|Притулок|Джерело|Пам’ятка|Кемпінг|Пляж|Оглядовий майданчик|Вершина|Храм|Музей|Заповідна територія|Історична пам’ятка)$/;
function buildIdeas() {
  const home = homeRef(); const skip = S.skipIdeas || {}; const nowT = Date.now();
  const maxD = (S.profile.mode || 'bike') === 'bike' ? 60 : 160;
  IDEAS = allPlaces().filter(p => inSeason(p) && !S.favs.includes(p.id) && !(skip[p.id] && nowT - skip[p.id] < 14 * 864e5) && p.name && !GENERIC_NAME.test(p.name))
    .map(p => { const d = hav(home, p); return { p, d, sc: (p.score || 0) + (p.wiki ? 2 : 0) + (D.places.includes(p) ? 1.5 : 0) + (p.hobbies.some(h => S.hobbies.includes(h)) ? 2 : 0) - d / 35 }; })
    .filter(x => x.d < maxD).sort((a, b) => b.sc - a.sc).slice(0, 12);
  return IDEAS;
}
function renderIdeas() {
  if (!IDEAS.length || ideaI === 0) { buildIdeas(); ideaI = 0; }
  if (!ideasLoading && window.OSM) { ideasLoading = true; loadAround(homeRef(), 35).then(r => { if (r && cur === 'ideas' && ideaI === 0) { buildIdeas(); paintIdea(); } }); }
  paintIdea();
}
function paintIdea() {
  const st = $('#istage'); if (!st) return;
  if (ideaI >= IDEAS.length) {
    st.innerHTML = `<div class="icard done"><div class="ibody"><span class="it-c solo" style="background:#43511C">${I('stamp', 2)}</span><h1>${IDEAS.length ? 'На сьогодні ідеї закінчились' : 'Ідей поки немає'}</h1><p>${S.favs.length ? 'Збережене чекає в паспорті, у розділі «Хочу туди».' : 'Повертайся пізніше або склади маршрут сам.'}</p><div class="row" style="gap:8px"><button class="btn press" data-go="passport" style="flex:1">Хочу туди</button><button class="btn ghost press" id="i-again">Почати знову</button></div></div></div>`;
    $('#i-again').onclick = () => { S.skipIdeas = {}; save(); ideaI = 0; buildIdeas(); vib(); paintIdea(); };
    return;
  }
  const x = IDEAS[ideaI], nx = IDEAS[ideaI + 1]; const p = x.p; const home = homeRef();
  const prog = IDEAS.map((_, i) => `<i class="${i <= ideaI ? 'on' : ''}"></i>`).join('');
  st.innerHTML = (nx ? `<div class="icard back" style="background:${pinGrad(nx.p.type)}"></div>` : '') + `<div class="icard" id="icard">${photoBox(p, 0, '')}<div class="ishade"></div>
    <div class="iprog">${prog}</div><div class="icount">Ідея ${ideaI + 1} з ${IDEAS.length}</div>
    <div class="ibody"><div class="tags">${p.hobbies.slice(0, 3).map(h => `<span class="tag ich" style="--hc:${HCOL[h]}">${HOB[h].name}</span>`).join('')}</div>
      <h1>${esc(p.name)}</h1><p>${kmW(x.d * 1.3)} км від ${home.id === 'home' ? 'дому' : esc(home.gen)} · ${esc(regLabel(p))}${p.src === 'OpenStreetMap' ? ' · OpenStreetMap' : ''}</p>
      <div class="iacts"><button class="ia-x press" id="i-skip" aria-label="Пропустити">${I('x', 2.4)}</button><button class="ia-go press" id="i-go">Побудувати маршрут</button><button class="ia-h press" id="i-save" aria-label="Зберегти в «Хочу туди»">${I('heart', 2.2)}</button></div>
    </div><div class="istamp yes">Хочу</div><div class="istamp no">Далі</div></div>`;
  fillPhotos(st);
  const card = $('#icard');
  $('#i-skip').onclick = e => { e.stopPropagation(); ideaAct('skip'); };
  $('#i-save').onclick = e => { e.stopPropagation(); ideaAct('save'); };
  $('#i-go').onclick = e => { e.stopPropagation(); vib(); setForm({ hob: p.hobbies.slice(0, 2), wish: '', force: p.id, days: 1 }); show('plan'); runPlan(); };
  card.querySelector('.ibody h1').onclick = () => openPlace(p.id);
  let sx = 0, sy = 0, dx = 0, drag = false, lock = null;
  card.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; lock = null; sx = e.clientX; sy = e.clientY; dx = 0; card.style.transition = 'none'; try { card.setPointerCapture(e.pointerId); } catch (er) {} });
  card.addEventListener('pointermove', e => {
    if (!drag) return; const ddx = e.clientX - sx, ddy = e.clientY - sy;
    if (lock === null && (Math.abs(ddx) > 8 || Math.abs(ddy) > 8)) lock = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y';
    if (lock !== 'x') return; dx = ddx;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
    card.style.setProperty('--yes', Math.max(0, Math.min(1, dx / 110))); card.style.setProperty('--no', Math.max(0, Math.min(1, -dx / 110)));
  });
  const end = () => { if (!drag) return; drag = false; card.style.transition = ''; if (lock === 'x' && Math.abs(dx) > 95) ideaAct(dx > 0 ? 'save' : 'skip', dx); else { card.style.transform = ''; card.style.setProperty('--yes', 0); card.style.setProperty('--no', 0); } };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
function ideaAct(kind, dx) {
  const x = IDEAS[ideaI]; if (!x) return; const card = $('#icard'); const id = x.p.id;
  vib(kind === 'save' ? 20 : 8);
  if (kind === 'save') { if (!S.favs.includes(id)) S.favs.push(id); keepP(id); } else { S.skipIdeas = S.skipIdeas || {}; S.skipIdeas[id] = Date.now(); }
  save();
  const i0 = ideaI; ideaI++;
  const dir = (dx || (kind === 'save' ? 1 : -1)) > 0 ? 1 : -1;
  if (card && !RM) { card.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1), opacity .35s'; card.style.transform = `translateX(${dir * 520}px) rotate(${dir * 24}deg)`; card.style.opacity = '0'; setTimeout(paintIdea, 280); } else paintIdea();
  toast(kind === 'save' ? `«${x.p.name}» у «Хочу туди»` : 'Пропустив', { label: 'Повернути', fn: () => { if (kind === 'save') S.favs = S.favs.filter(f => f !== id); else if (S.skipIdeas) delete S.skipIdeas[id]; save(); ideaI = i0; paintIdea(); } });
}
function monthStrip(months, col) { return `<div class="mstrip">${MONTHS_S.map((m, i) => `<span class="${months.includes(i + 1) ? 'on' : ''} ${i + 1 === MONTH ? 'now' : ''}" style="--hc:${col}">${m.replace('.', '')}</span>`).join('')}</div>`; }
function openHobby(id) {
  const h = HMODE.find(x => x.id === id); const col = HCOL[id]; const home = homeRef();
  const seasonM = HSEASON[id] || (id === 'stars' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : id === 'fishing' ? [1, 2, 3, 6, 7, 8, 9, 10, 11, 12] : [4, 5, 6, 7, 8, 9, 10]);
  const notes = S.notes.filter(n => n.h === id);
  let extra = '';
  if (id === 'stars') {
    const wk = nextWeekend().sat;
    extra = `<div class="sec"><h2>Місяць на 14 днів</h2></div><div class="card"><div class="moon14">${Array.from({ length: 14 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); const il = moonIllum(d).illum; return `<div title="${d.getDate()} ${MONTHS[d.getMonth()]}: ${il}%"><i style="height:${Math.max(6, il)}%;background:${il < 35 ? col : '#cfcfc9'}"></i><span>${d.getDate()}</span></div>`; }).join('')}</div><p class="sm m" style="margin-top:8px">Темні стовпчики: Місяць слабкий, ніч добра для зір. У суботу ${moonIllum(wk).illum}%.</p>
      <button class="btn ln press" id="hm-night" style="margin-top:12px">${I('moon')} ${S.red ? 'Вимкнути' : 'Увімкнути'} червоне світло для зір</button><p class="sm m" style="margin:8px 2px 0">Червоний екран не збиває нічний зір, коли дивишся на небо.</p></div>`;
  }
  if (id === 'offroad') extra = `<div class="grid2" style="margin-top:12px"><button class="btn press" id="hm-rec"><span class="recdot"></span> Записати трек</button><button class="btn ln press" id="hm-trails">${I('track')} Стежки на мапі</button></div>`;
  const spawn = id === 'fishing' && [4, 5].includes(MONTH) ? `<div class="warn">${I('alert')}<div><b>Зараз нерестова заборона</b><p>Навесні лов риби обмежений. Точні дати й правила уточнюй у рибоохороні своєї області.</p></div></div>` : '';
  openSheet(`<div class="hhead" style="--hc:${col}"><span class="hi">${I(HOB[id].icon, 1.5)}</span><div><h2 style="color:#fff">${h.title}</h2><p class="sm" style="color:rgba(255,255,255,.8)">${hIn(id) ? 'Зараз сезон' : 'Зараз не сезон'} · ${esc(MONTHS_N[MONTH - 1])}</p></div></div>
   <div class="card" style="margin-top:12px">${monthStrip(seasonM, col)}${h.cal ? `<div class="stack" style="margin-top:14px;gap:8px">${h.cal.map(([n, ms]) => `<div class="row sp"><span class="sm" style="min-width:90px">${n}</span>${monthStrip(ms, col).replace('mstrip', 'mstrip mini')}</div>`).join('')}</div>` : ''}</div>
   ${spawn ? `<div style="margin-top:12px">${spawn}</div>` : ''}
   ${extra}
   ${h.log ? `<div class="sec"><h2>Мої записи</h2><span class="m sm">${notes.length}</span></div>
     <div class="card stack"><div class="chips" id="hm-what">${h.what.map(w => `<button type="button" class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>
     <input type="text" id="hm-whatx" placeholder="Що саме?" maxlength="40">
     <div class="grid2"><input type="text" id="hm-amt" placeholder="${id === 'fishing' ? 'Вага чи кількість' : 'Скільки'}" maxlength="30"><input type="text" id="hm-note" placeholder="Нотатка" maxlength="120"></div>
     <button class="btn press" id="hm-add" style="background:${col}">${I('pin')} ${h.log} тут</button><p class="sm m">Місце береться з GPS. Якщо GPS недоступний, запис прив’яжеться до дому.</p></div>
     <div class="stack" id="hm-list" style="margin-top:12px"></div>` : ''}
   <div class="sec"><h2>${home.id === "home" ? "Поруч із домом" : "Біля " + esc(home.gen)}</h2></div>
   <div class="stack" id="hm-near"><div class="skel" style="height:80px"></div></div>
   ${WILD_T[id] !== undefined ? `<div class="sec"><h2>${WILD_T[id][1]}</h2><span class="m sm">iNaturalist</span></div><div id="hm-wild"></div>` : ''}
   <div class="sec"><h2>Поради</h2></div>
   <div class="card stack">${h.tips.map(t => `<p class="sm">${esc(t)}</p>`).join('')}</div>
   <div class="sec"><h2>Поїхати</h2></div>
   <div class="card stack"><p class="sm m">Додай ще хобі, щоб поєднати в одній поїздці:</p><div class="chips" id="hm-combo">${HMODE.filter(x => x.id !== id).map(x => `<button type="button" class="chip hc" style="--hc:${HCOL[x.id]}" data-c="${x.id}" aria-pressed="false">${I(HOB[x.id].icon)}${x.title}</button>`).join('')}</div>
   <button class="btn press" id="hm-plan" style="background:${col}">${I('spark')} Спланувати поїздку</button></div>`);
  const combo = new Set([id]);
  $$('#hm-combo [data-c]').forEach(b => b.onclick = () => { const c = b.dataset.c; combo.has(c) ? combo.delete(c) : combo.add(c); b.setAttribute('aria-pressed', combo.has(c)); vib(); });
  $('#hm-plan').onclick = () => { closeSheet(); setForm({ hob: [...combo], wish: '', force: null, mode: id === 'offroad' ? 'bike' : F.mode, dirt: id === 'offroad' ? 80 : F.dirt }); show('plan'); runPlan(); };
  if ($('#hm-night')) $('#hm-night').onclick = () => { S.red = !S.red; document.documentElement.classList.toggle('red', S.red); save(); vib(); closeSheet(); toast(S.red ? 'Червоне світло увімкнено. Вимкнеш тут же, у режимі «Зорі»' : 'Червоне світло вимкнено'); };
  if ($('#hm-rec')) $('#hm-rec').onclick = () => { closeSheet(); show('map'); setTimeout(startRec, 300); };
  if ($('#hm-trails')) $('#hm-trails').onclick = () => { closeSheet(); showTracks = true; show('map'); setTimeout(() => { if (maps.all) { const hp = homeRef(); maps.all.setView([hp.lat, hp.lon], 13); } }, 300); };
  if (h.log) {
    let pick = '';
    $$('#hm-what [data-w]').forEach(b => b.onclick = () => { pick = b.dataset.w; $('#hm-whatx').value = pick; $$('#hm-what [data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); vib(); });
    $('#hm-add').onclick = async () => {
      const btn = $('#hm-add'); btn.disabled = true;
      const g = await getRaw(); const at = g || homeRef();
      const n = { id: 'n' + Date.now().toString(36), h: id, what: ($('#hm-whatx').value || '').trim().slice(0, 40) || HOB[id].name, amt: $('#hm-amt').value.trim().slice(0, 30), note: $('#hm-note').value.trim().slice(0, 120), lat: +at.lat.toFixed(6), lon: +at.lon.toFixed(6), acc: g ? g.acc : null, date: Date.now() };
      S.notes.unshift(n); save(); vib([15, 30, 15]); btn.disabled = false;
      $('#hm-whatx').value = ''; $('#hm-amt').value = ''; $('#hm-note').value = '';
      toast(g ? `Записано, точність ±${g.acc} м` : 'Записано біля дому: GPS недоступний'); renderNotes(id);
    };
    renderNotes(id);
  }
  if ($('#hm-wild')) wildBlock($('#hm-wild'), home.lat, home.lon, 25, WILD_T[id][0]);
  const R = id === 'offroad' ? 20 : 30;
  loadAround(home, R).then(res => {
    const box = $('#hm-near'); if (!box || !box.isConnected) return;
    const list = allPlaces().filter(p => p.hobbies.includes(id) && hav(home, p) <= R * 1.2).sort((a, b) => (a.generic ? 1 : 0) - (b.generic ? 1 : 0) || hav(home, a) - hav(home, b)).slice(0, 10);
    box.innerHTML = list.length ? list.map(p => placeItem(p, distLabel(hav(home, p), home))).join('') + `<p class="sm m">${res ? 'Дані OpenStreetMap' : 'OpenStreetMap недоступний, показую добірку'}</p>` : `<div class="card empty">Поруч нічого не знайшлося${res ? '' : '. OpenStreetMap зараз недоступний'}.</div>`;
    reveal(box);
  });
}
function renderNotes(id) {
  const box = $('#hm-list'); if (!box) return;
  const list = S.notes.filter(n => n.h === id);
  box.innerHTML = list.length ? list.map(n => `<div class="swipe" data-nid="${n.id}"><div class="del">${I('trash')} Видалити</div><div class="item"><span class="th" style="background:${HCOL[id]}">${I(HOB[id].icon)}</span><span class="tx"><b>${esc(n.what)}${n.amt ? ' · ' + esc(n.amt) : ''}</b><span class="m sm">${new Date(n.date).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}${n.acc ? ' · ±' + n.acc + ' м' : ''}${n.note ? ' · ' + esc(n.note) : ''}</span></span><a class="go" href="${gmapsPlace(n)}" target="_blank" rel="noopener" aria-label="Відкрити в Google Maps">${I('nav')}</a></div></div>`).join('') + '<p class="hint">Свайп уліво, щоб видалити</p>' : '<div class="card empty">Тут з’являться твої записи з точками на мапі.</div>';
  $$('#hm-list .swipe').forEach(w => swipeDelete(w, () => { const i = S.notes.findIndex(n => n.id === w.dataset.nid); if (i < 0) return; const [n] = S.notes.splice(i, 1); save(); renderNotes(id); toast('Запис видалено', { label: 'Повернути', fn: () => { S.notes.splice(i, 0, n); save(); renderNotes(id); } }); }));
}
function getRaw() {
  return new Promise(res => {
    if (!navigator.geolocation) return res(null);
    try { navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy) }), () => res(null), { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }); } catch (e) { res(null); }
  });
}

/* ---------- знайомство ---------- */
function onboarding() {
  const picked = new Set(S.hobbies.length ? S.hobbies : ['mushrooms', 'offroad']); let mode = S.profile.mode || 'bike';
  openSheet(`<div class="row sp" style="margin-bottom:8px"><span class="tag g">Швидке налаштування</span><button class="link" id="ob-skip">Пропустити</button></div>
   <div class="ob" id="ob">
   <section><div class="obart">${HILLS()}<div style="position:relative;text-align:center;padding:0 20px"><h2 style="color:#fff">Вихідні без пошуків</h2><p class="sm" style="color:#cfd3b6;margin-top:6px">Гриби, риба, озера, ліси й зорі поруч із тобою</p></div></div>
     <h3>Крок 1 з 3. Де твій дім?</h3><p class="m sm">Звідси будуватимуться маршрути. Точну мітку можна поставити потім на мапі.</p>
     <label class="f">Найближче місто<select id="ob-home">${D.starts.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label>
     <button class="btn ln press" id="ob-geo">${I('locate')} Визначити, де я</button>
     <button class="btn press" data-obn="1">Далі</button></section>
   <section><h2 style="margin-top:6px">Крок 2 з 3. Що любиш?</h2><p class="m sm">Обери кілька. Вони з’являться першими на головній.</p>
     <div class="obhob">${HMODE.map(h => `<button type="button" class="htile press ${picked.has(h.id) ? 'sel' : ''}" data-oh="${h.id}" style="--hc:${HCOL[h.id]};width:auto"><span class="hi">${I(HOB[h.id].icon)}</span><b>${h.title}</b></button>`).join('')}</div>
     <button class="btn press" data-obn="2">Далі</button></section>
   <section><h2 style="margin-top:6px">Крок 3 з 3. На чому їздиш?</h2>
     <div class="seg" id="ob-mode"><span class="knob"></span>${Object.entries(MODES).map(([k, m]) => `<button type="button" data-om="${k}" aria-pressed="${k === mode}">${I(m.icon)}<span>${m.name}</span></button>`).join('')}</div>
     <label class="f">Як до тебе звертатися (необов’язково)<input type="text" id="ob-name" maxlength="30" placeholder="Ім’я"></label>
     <p class="m sm">Усе це можна змінити в профілі.</p>
     <button class="btn glow press" id="ob-go">Почати</button></section></div>
   <div class="dots" id="obdots"><i class="on"></i><i></i><i></i></div>`);
  const ob = $('#ob'); let geoPt = null;
  ob.addEventListener('scroll', () => { const i = Math.round(ob.scrollLeft / ob.clientWidth); $$('#obdots i').forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
  $$('[data-obn]').forEach(b => b.onclick = () => { vib(); ob.scrollTo({ left: ob.clientWidth * +b.dataset.obn, behavior: RM ? 'auto' : 'smooth' }); });
  $('#ob-home').value = S.profile.home;
  $('#ob-geo').onclick = async () => { const b = $('#ob-geo'); b.disabled = true; const g = await getRaw(); b.disabled = false; if (!g) { toast('Не вдалося. Обери місто зі списку'); return; } geoPt = { lat: +g.lat.toFixed(5), lon: +g.lon.toFixed(5) }; $('#ob-home').value = nearestStartId(geoPt); b.innerHTML = `${I('home')} Дім позначено, ±${g.acc} м`; vib(20); };
  $$('[data-oh]').forEach(b => b.onclick = () => { const h = b.dataset.oh; picked.has(h) ? picked.delete(h) : picked.add(h); b.classList.toggle('sel', picked.has(h)); vib(); });
  $$('#ob-mode button').forEach(b => b.onclick = () => { mode = b.dataset.om; $$('#ob-mode button').forEach(x => x.setAttribute('aria-pressed', x === b)); knob($('#ob-mode')); vib(); });
  setTimeout(() => knob($('#ob-mode')), 60);
  const finish = save1 => {
    if (save1) { S.profile.name = $('#ob-name').value.trim().slice(0, 30); S.profile.home = $('#ob-home').value; S.profile.mode = mode; S.hobbies = [...picked]; if (geoPt) S.homePt = geoPt; }
    S.onboarded = true; save(); F.from = S.homePt ? 'home' : S.profile.home; F.mode = S.profile.mode; closeSheet(); vib(20); fillFrom(); syncForm(); renderHome();
  };
  $('#ob-go').onclick = () => finish(true);
  $('#ob-skip').onclick = () => finish(false);
}
$('#sheet .bd').addEventListener('click', () => { if (!S.onboarded && $('#ob')) { S.onboarded = true; save(); } });

/* ---------- старт ---------- */
if ($('#logo')) $('#logo').innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#E7EAD4" stroke-width="2" stroke-linecap="round"><path d="M6 19c0-6 4-8 6-8s4-2 4-7"/><circle cx="6" cy="19" r="1.6" fill="#E7EAD4"/><circle cx="16" cy="4" r="1.6" fill="#BCC388" stroke="#BCC388"/></svg>`;
$('#b-prof').innerHTML = I('user');
if (S.night) { S.dark = true; delete S.night; }
const applyTheme = () => { document.documentElement.classList.toggle('dark', !!S.dark); document.documentElement.classList.toggle('red', !!S.red); const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = S.dark ? '#0E0E0D' : '#EFEFEC'; };
applyTheme();
$('#b-night').onclick = () => { S.dark = !S.dark; applyTheme(); save(); vib(); $('#b-night').innerHTML = I(S.dark ? 'sun' : 'moon'); $('#b-night').classList.toggle('on', !!S.dark); $('#b-night').setAttribute('aria-label', S.dark ? 'Світла тема' : 'Темна тема'); toast(S.dark ? 'Темна тема' : 'Світла тема'); };
$('#b-back').innerHTML = I('back'); $('#b-back2').innerHTML = I('back');
$('#nav').innerHTML = '<span class="ind"></span>' + NAV.map(([v, n, ic]) => `<button data-v="${v}" aria-label="${n}" title="${n}">${I(ic)}<span class="lbl">${n}</span></button>`).join('');
$$('#nav button').forEach(b => b.onclick = () => { vib(); show(b.dataset.v); });
initForm();
$$('#p-mode button').forEach(b => b.onclick = () => { S.profile.mode = b.dataset.pm; F.mode = b.dataset.pm; save(); $$('#p-mode button').forEach(x => x.setAttribute('aria-pressed', x === b)); knob($('#p-mode')); vib(); syncForm(); });
window.__T = { plan, parseWish, timeOf, startOf, get F() { return F; } };
if (S.last) ROUTE = S.last;
show(location.hash.slice(1) || 'home', false);
if (!S.onboarded) setTimeout(onboarding, RM ? 0 : 450);
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) { addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); }); }
