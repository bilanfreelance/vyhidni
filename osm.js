// Реальні місця з OpenStreetMap через Overpass API (безкоштовно, без ключа).
// Дані © учасники OpenStreetMap, ліцензія ODbL.
window.OSM = (() => {
  const EP = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  const CK = 'vyhidni.osm.v2';
  const TTL = 24 * 3600e3;
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { cache = {}; }
  const persist = () => {
    try {
      const keys = Object.keys(cache).sort((a, b) => cache[b].t - cache[a].t);
      keys.slice(14).forEach(k => delete cache[k]);
      localStorage.setItem(CK, JSON.stringify(cache));
    } catch (e) { try { const k = Object.keys(cache); k.slice(0, Math.ceil(k.length / 2)).forEach(x => delete cache[x]); localStorage.setItem(CK, JSON.stringify(cache)); } catch (e2) {} }
  };

  // Приблизна лінія кордону (для попередження «можливо, прикордонна зона»)
  const BORDER = [
    [51.95, 27.5], [51.92, 26.6], [51.9, 25.9], [51.9, 25.3], [51.85, 24.8], [51.7, 24.35], [51.6, 23.95], [51.55, 23.62],
    [51.2, 23.72], [50.85, 24.08], [50.55, 24.1], [50.38, 23.9], [50.25, 23.55], [50.1, 23.2], [49.9, 22.95], [49.6, 22.72], [49.3, 22.7], [49.08, 22.6],
    [48.9, 22.45], [48.7, 22.28], [48.55, 22.15], [48.4, 22.15], [48.25, 22.35], [48.1, 22.6], [48.05, 22.9], [47.97, 23.2], [47.95, 23.6], [47.96, 24.0], [47.92, 24.4], [47.95, 24.8], [48.0, 25.2]
  ];
  const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180; const dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  function borderKm(lat, lon) {
    let best = 1e9;
    for (let i = 1; i < BORDER.length; i++) {
      const a = BORDER[i - 1], b = BORDER[i];
      for (let k = 0; k <= 8; k++) { const t = k / 8; best = Math.min(best, hav([lat, lon], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); }
    }
    return best;
  }

  const RULES = [
    // [перевірка тегів, тип, хобі, назва без імені, перебування, під'їзд]
    [t => t.tourism === 'camp_site', 'camp', ['camp', 'stars'], 'Кемпінг', 4, 'gravel'],
    [t => t.amenity === 'shelter' || t.tourism === 'wilderness_hut' || t.tourism === 'alpine_hut', 'shelter', ['hike', 'camp'], 'Притулок', 1, 'dirt'],
    [t => t.tourism === 'picnic_site' || t.leisure === 'picnic_table' || t.leisure === 'firepit', 'picnic', ['views', 'hike'], 'Місце для пікніка', 1.5, 'gravel'],
    [t => t.tourism === 'viewpoint', 'viewpoint', ['views', 'stars'], 'Оглядовий майданчик', 0.75, 'gravel'],
    [t => t.waterway === 'waterfall' || t.natural === 'waterfall', 'water', ['views', 'hike'], 'Водоспад', 1, 'dirt'],
    [t => t.natural === 'peak', 'mountain', ['hike', 'views', 'stars'], 'Вершина', 4, 'foot'],
    [t => t.natural === 'hot_spring' || t.leisure === 'water_park' || t.amenity === 'public_bath', 'spa', ['warm', 'swim'], 'Термальні води', 3, 'asphalt'],
    [t => t.natural === 'spring', 'spring', ['hike'], 'Джерело', 0.5, 'dirt'],
    [t => t.natural === 'beach' || t.leisure === 'bathing_place' || t.leisure === 'beach_resort', 'beach', ['swim'], 'Пляж', 3, 'gravel'],
    [t => t.leisure === 'fishing', 'fishing', ['fishing'], 'Місце для риболовлі', 4, 'gravel'],
    [t => t.landuse === 'winter_sports' || t.sport === 'skiing', 'ski', ['ski', 'views'], 'Гірськолижний схил', 5, 'asphalt'],
    [t => /^(castle|fort|ruins|manor|archaeological_site|monastery|city_gate|tower)$/.test(t.historic || ''), 'castle', ['history', 'views'], 'Історичне місце', 1.5, 'asphalt'],
    [t => t.tourism === 'museum', 'museum', ['history'], 'Музей', 1.5, 'asphalt'],
    [t => t.historic === 'church' || (t.amenity === 'place_of_worship' && (t.heritage || t.historic || t.wikipedia)), 'church', ['history'], 'Храм', 1, 'asphalt'],
    [t => t.historic === 'monument' || t.tourism === 'artwork' && t.name, 'monument', ['history'], 'Пам’ятка', 0.5, 'asphalt'],
    [t => t.tourism === 'attraction', 'sight', ['views', 'history'], 'Пам’ятка', 1, 'asphalt'],
    [t => t.leisure === 'nature_reserve' || (t.boundary === 'protected_area'), 'reserve', ['views', 'hike', 'mushrooms'], 'Заповідна територія', 3, 'dirt'],
    [t => t.natural === 'water' && t.water !== 'river' && t.water !== 'canal' && t.water !== 'wastewater', 'lake', ['swim', 'fishing', 'views'], 'Водойма', 3, 'gravel'],
    [t => t.landuse === 'forest' || t.natural === 'wood', 'forest', ['mushrooms', 'berries', 'offroad', 'hike'], 'Ліс', 4, 'dirt']
  ];
  const ALLM = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const MONTHS_BY = { camp: [5, 6, 7, 8, 9], beach: [6, 7, 8, 9], lake: [4, 5, 6, 7, 8, 9, 10], forest: [5, 6, 7, 8, 9, 10, 11], ski: [12, 1, 2, 3], shelter: [4, 5, 6, 7, 8, 9, 10], picnic: [4, 5, 6, 7, 8, 9, 10], fishing: ALLM, reserve: [4, 5, 6, 7, 8, 9, 10] };

  function normalize(el) {
    const t = el.tags || {};
    if (/^(private|no)$/.test(t.access || '')) return null;
    if (t.disused || t.abandoned === 'yes' && !t.historic) return null;
    const rule = RULES.find(r => r[0](t)); if (!rule) return null;
    const [, type, hobbies, generic, stay, access0] = rule;
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null) return null;
    const name = t['name:uk'] || t.name || '';
    if (!name && /^(forest|lake|reserve|monument|church|museum|sight)$/.test(type)) return null;
    const legal = [];
    if (type === 'reserve' || t.protect_class || t.leisure === 'nature_reserve') legal.push('reserve');
    if (t.fee === 'yes') legal.push('fee');
    if (type === 'forest' || type === 'camp' || type === 'picnic') legal.push('fire');
    if (type === 'forest') legal.push('forest');
    if (type === 'lake' && t.water !== 'reservoir') { /* купання */ }
    if (/^(no|unofficial)$/.test(t.swimming || '') || t.leisure === 'nature_reserve') { const i = hobbies.indexOf('swim'); }
    const bk = borderKm(lat, lon); if (bk < 15) legal.push('border');
    let hob = hobbies.slice();
    if (t.swimming === 'no') hob = hob.filter(h => h !== 'swim');
    if (t.fishing === 'no') hob = hob.filter(h => h !== 'fishing');
    if (t.drinking_water === 'yes' && type === 'spring') hob = hob.concat([]);
    const bits = [];
    if (t.description) bits.push(t.description.slice(0, 220));
    if (t.ele) bits.push(`Висота ${Math.round(+t.ele) || t.ele} м.`);
    if (type === 'spring') bits.push(t.drinking_water === 'yes' ? 'Позначене як питне джерело.' : t.drinking_water === 'no' ? 'Позначене як непитне.' : 'Чи питна вода, не позначено: перевір на місці.');
    if (t.opening_hours) bits.push(`Години роботи в OSM: ${t.opening_hours}.`);
    if (t.capacity) bits.push(`Місткість: ${t.capacity}.`);
    if (t.toilets === 'yes') bits.push('Є туалет.');
    if (t.fireplace === 'yes' || t.leisure === 'firepit') bits.push('Є місце для вогнища.');
    if (t.drinking_water === 'yes' && type !== 'spring') bits.push('Є питна вода.');
    if (t.surface) bits.push(`Покриття: ${t.surface}.`);
    const id = 'osm-' + el.type[0] + el.id;
    return {
      id, osm: el.type + '/' + el.id, name: name || generic, generic: !name, lat: +lat.toFixed(5), lon: +lon.toFixed(5), type, hobbies: hob.length ? hob : hobbies,
      access: access0, months: MONTHS_BY[type] || ALLM, stay, legal,
      fact: bits.join(' ') || `${generic} з бази OpenStreetMap.`,
      tip: t.fee === 'yes' ? 'Вхід платний, за даними OSM.' : t.fee === 'no' ? 'Вхід безкоштовний, за даними OSM.' : 'Деталі на місці можуть відрізнятися від мапи.',
      wiki: t.wikipedia && t.wikipedia.startsWith('uk:') ? t.wikipedia.slice(3) : null,
      wikiL: t.wikipedia && !t.wikipedia.startsWith('uk:') ? t.wikipedia : null, wd: t.wikidata || null, wc: t.wikimedia_commons || t.image && /commons\.wikimedia/.test(t.image) && 'File:' + decodeURIComponent(t.image.split('/').pop()) || null,
      score: (name ? 1 : 0) + (t.wikipedia || t.wikidata ? 1.5 : 0) + (t.tourism ? .5 : 0),
      src: 'OpenStreetMap'
    };
  }

  const FILTER = `
 nwr["tourism"~"^(camp_site|picnic_site|viewpoint|museum|attraction|wilderness_hut|alpine_hut)$"](A);
 nwr["amenity"="shelter"](A);
 node["natural"~"^(peak|spring|hot_spring)$"](A);
 nwr["waterway"="waterfall"](A);
 nwr["natural"="beach"](A);
 nwr["leisure"~"^(bathing_place|fishing|water_park|nature_reserve|firepit)$"](A);
 way["natural"="water"]["name"](A);
 relation["natural"="water"]["name"](A);
 way["landuse"="forest"]["name"](A);
 way["natural"="wood"]["name"](A);
 nwr["historic"~"^(castle|ruins|fort|manor|archaeological_site|monastery|church|city_gate)$"](A);
 nwr["landuse"="winter_sports"](A);`;

  async function query(q, ms) {
    let lastErr;
    for (const ep of EP) {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), ms || 25000);
      try {
        const res = await fetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctl.signal });
        clearTimeout(to);
        if (!res.ok) { lastErr = new Error('HTTP ' + res.status); continue; }
        const j = await res.json();
        // зайнятий сервер відповідає 200 з помилкою в remark і без даних: пробуємо наступне дзеркало, не кешуємо
        if ((!j.elements || !j.elements.length) && j.remark && /error/i.test(j.remark)) { lastErr = new Error('busy'); continue; }
        return j;
      } catch (e) { clearTimeout(to); lastErr = e; }
    }
    throw lastErr || new Error('overpass');
  }
  function dedupe(list) {
    const out = [], seen = new Set();
    list.forEach(p => { if (!p) return; const k = p.name.toLowerCase() + '|' + p.type + '|' + p.lat.toFixed(2) + p.lon.toFixed(2); if (seen.has(k) || seen.has(p.id)) return; seen.add(k); seen.add(p.id); out.push(p); });
    return out;
  }
  async function around(lat, lon, km) {
    const R = Math.round(Math.min(km, 90) * 1000 / 5000) * 5000 || 5000;
    const key = `a|${lat.toFixed(2)}|${lon.toFixed(2)}|${R}`;
    const c = cache[key]; if (c && Date.now() - c.t < TTL) return { places: c.p, at: c.t, cached: true };
    const q = `[out:json][timeout:25];(${FILTER.replace(/\(A\)/g, `(around:${R},${lat},${lon})`)});out center tags 900;`;
    const j = await query(q);
    const places = dedupe((j.elements || []).map(normalize));
    cache[key] = { t: Date.now(), p: places }; persist();
    return { places, at: Date.now(), cached: false, stamp: j.osm3s && j.osm3s.timestamp_osm_base };
  }
  async function bbox(s, w, n, e) {
    const r = x => Math.round(x * 20) / 20;
    const key = `b|${r(s)}|${r(w)}|${r(n)}|${r(e)}`;
    const c = cache[key]; if (c && Date.now() - c.t < TTL) return { places: c.p, at: c.t, cached: true };
    const q = `[out:json][timeout:25];(${FILTER.replace(/\(A\)/g, `(${r(s)},${r(w)},${r(n)},${r(e)})`)});out center tags 900;`;
    const j = await query(q);
    const places = dedupe((j.elements || []).map(normalize));
    cache[key] = { t: Date.now(), p: places }; persist();
    return { places, at: Date.now(), cached: false, stamp: j.osm3s && j.osm3s.timestamp_osm_base };
  }
  // Ґрунтовки й стежки для вело (тільки невелика ділянка мапи)
  const tcache = {};
  async function tracks(s, w, n, e) {
    const key = [s, w, n, e].map(x => x.toFixed(3)).join('|');
    if (tcache[key]) return tcache[key];
    const q = `[out:json][timeout:25];way["highway"~"^(track|path|bridleway|cycleway)$"](${s},${w},${n},${e});out geom tags 1500;`;
    const j = await query(q);
    const ways = (j.elements || []).filter(x => x.geometry).map(x => ({ hw: x.tags.highway, grade: x.tags.tracktype || '', surface: x.tags.surface || '', bicycle: x.tags.bicycle || '', pts: x.geometry.map(g => [g.lat, g.lon]) }));
    tcache[key] = ways; return ways;
  }
  return { around, bbox, tracks, borderKm, normalize };
})();
