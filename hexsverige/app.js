/* HexSverige — SCB Nyckeltal hex tile map + Earth Monitor live status. No dependencies, no tracking. */
(() => {
'use strict';
const D = window.HEXSE;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};
const S3 = Math.sqrt(3);

// ------------------------------------------------------------------ i18n
const T = {
  sv: {
    tagline: 'SCB Nyckeltal · hexkarta', kommuner: 'Kommuner', lan: 'Län', classes: 'Klassning', quantile: 'Kvantiler', jenks: 'Jenks (naturliga brytpunkter)',
    palette: 'Palett', searchInd: 'Sök nyckeltal…', year: 'År', play: 'Spela upp', liveTitle: 'Live-status', showBadges: 'Visa statusmärken på hexagoner',
    refresh: 'Uppdatera', myLoc: '📍 Min plats',
    kbdHint: '←↑→↓ flytta · Enter fäst · Esc rensa',
    ranking: 'Rankning', top10: 'Topp 10', bottom10: 'Botten 10', export: 'Exportera', compare: 'Jämför',
    compareHint: 'Klicka på upp till 4 hexagoner för att fästa dem', radar: 'Avvikelse från riket (z-värde)',
    credit: 'Källa: SCB (PxWebApi v2), bearbetad data.', creditLive: 'Live: NOAA SWPC, Open-Meteo/CAMS, Copernicus GDO, SMHI (väderobservationer, branddetektioner).',
    privacy: 'Inga cookies, ingen spårning.', built: 'Byggd', nodata: 'Ingen data', riket: 'Riket', median: 'Median', rank: 'Rank',
    vsRiket: 'mot riket', clickPin: 'Klick: fäst för jämförelse', live: 'Live (Earth)', now: 'nu', yearsOf: 'år',
    bef: 'Befolkning', ark: 'Arbete & ekonomi', nar: 'Näringsliv', boe: 'Boende & välfärd',
    loading: 'hämtar…', cached: 'cache', stale: 'äldre data', waiting: 'väntar', quota: 'dagsgräns nådd · åter', points: 'punkter', off: 'av', hazard: 'Varning', aurora: 'Norrsken',
    lv: ['Normal', 'Notis', 'Varning', 'Larm'], alerts: 'Hexagoner med status', here: 'Du är här', notSweden: 'utanför Sverige',
    maxPins: 'Max 4 regioner', lanOf: 'län', liveNoYear: 'Live-data visar nuläget', mean: 'medel',
  },
  en: {
    tagline: 'SCB key figures · hex map', kommuner: 'Municipalities', lan: 'Counties', classes: 'Classes', quantile: 'Quantiles', jenks: 'Jenks natural breaks',
    palette: 'Palette', searchInd: 'Search indicators…', year: 'Year', play: 'Play', liveTitle: 'Live status', showBadges: 'Show status badges on hexagons',
    refresh: 'Refresh', myLoc: '📍 My location',
    kbdHint: '←↑→↓ move · Enter pin · Esc clear',
    ranking: 'Ranking', top10: 'Top 10', bottom10: 'Bottom 10', export: 'Export', compare: 'Compare',
    compareHint: 'Click up to 4 hexagons to pin them', radar: 'Deviation from national level (z-score)',
    credit: 'Source: Statistics Sweden (SCB, PxWebApi v2), processed data.', creditLive: 'Live: NOAA SWPC, Open-Meteo/CAMS, Copernicus GDO, SMHI (weather observations, fire detections).',
    privacy: 'No cookies, no tracking.', built: 'Built', nodata: 'No data', riket: 'Sweden', median: 'Median', rank: 'Rank',
    vsRiket: 'vs Sweden', clickPin: 'Click: pin for comparison', live: 'Live (Earth)', now: 'now', yearsOf: 'years',
    bef: 'Population', ark: 'Labour & economy', nar: 'Business', boe: 'Housing & welfare',
    loading: 'loading…', cached: 'cache', stale: 'older data', waiting: 'waiting', quota: 'daily limit reached · back', points: 'points', off: 'off', hazard: 'Alert', aurora: 'Aurora',
    lv: ['Normal', 'Notice', 'Warning', 'Alert'], alerts: 'Hexagons with status', here: 'You are here', notSweden: 'outside Sweden',
    maxPins: 'Max 4 regions', lanOf: 'county', liveNoYear: 'Live data shows current conditions', mean: 'mean',
  },
  ko: {
    tagline: 'SCB 핵심지표 · 육각 타일맵', kommuner: '코뮌(시·군)', lan: '렌(주)', classes: '단계 구분', quantile: '분위수', jenks: 'Jenks 자연 구분',
    palette: '팔레트', searchInd: '지표 검색…', year: '연도', play: '재생', liveTitle: '실시간 상태', showBadges: '육각형에 상태 배지 표시',
    refresh: '새로고침', myLoc: '📍 내 위치',
    kbdHint: '←↑→↓ 이동 · Enter 고정 · Esc 해제',
    ranking: '랭킹', top10: '상위 10', bottom10: '하위 10', export: '내보내기', compare: '비교',
    compareHint: '육각형을 최대 4개까지 클릭해 고정하세요', radar: '전국 대비 편차 (z 점수)',
    credit: '출처: SCB 스웨덴 통계청 (PxWebApi v2), 가공 데이터.', creditLive: '실시간: NOAA SWPC, Open-Meteo/CAMS, Copernicus GDO, SMHI (기상 관측, 위성 화재 감지).',
    privacy: '쿠키·추적 없음.', built: '빌드', nodata: '데이터 없음', riket: '스웨덴 전국', median: '중앙값', rank: '순위',
    vsRiket: '전국 대비', clickPin: '클릭: 비교용으로 고정', live: '실시간 (Earth)', now: '현재', yearsOf: '년',
    bef: '인구', ark: '경제·고용', nar: '산업·기업', boe: '주거·복지',
    loading: '불러오는 중…', cached: '캐시', stale: '이전 데이터', waiting: '대기 중', quota: '일일 한도 초과 · 재개', points: '지점', off: '꺼짐', hazard: '경보', aurora: '오로라',
    lv: ['정상', '주의', '경고', '경보'], alerts: '상태 표시 육각형', here: '현재 위치', notSweden: '스웨덴 밖',
    maxPins: '최대 4개 지역', lanOf: '렌', liveNoYear: '실시간 데이터는 현재 상태입니다', mean: '평균',
  },
};

// ------------------------------------------------------------------ indicators
const IND = [
  { id: 'pop', cat: 'bef', tab: 'TAB6574', unit: 'inv', dec: 0, sv: 'Folkmängd', en: 'Population', ko: '총인구' },
  { id: 'popchg', cat: 'bef', tab: 'TAB6574', unit: '%', dec: 2, sv: 'Befolkningsförändring', en: 'Population change', ko: '인구증감률' },
  { id: 'age', cat: 'bef', tab: 'TAB637', unit: 'år', dec: 1, sv: 'Medelålder', en: 'Mean age', ko: '평균연령' },
  { id: 'old65', cat: 'bef', tab: 'TAB6574', unit: '%', dec: 1, sv: 'Andel 65 år och äldre', en: 'Share aged 65+', ko: '고령화율 (65세 이상)' },
  { id: 'births', cat: 'bef', tab: 'TAB5169/TAB6481', unit: '‰', dec: 1, sv: 'Födda per 1 000 invånare', en: 'Births per 1,000', ko: '출생률 (천 명당)' },
  { id: 'netmig', cat: 'bef', tab: 'TAB5169/TAB6481', unit: '‰', dec: 1, sv: 'Flyttnetto per 1 000 invånare', en: 'Net migration per 1,000', ko: '순이동률 (천 명당)' },
  { id: 'emp', cat: 'ark', tab: 'TAB3200', unit: '%', dec: 1, sv: 'Sysselsättningsgrad 20–64 år', en: 'Employment rate 20–64', ko: '고용률 (20–64세)' },
  { id: 'unemp', cat: 'ark', tab: 'TAB3200', unit: '%', dec: 1, sv: 'Arbetslöshet 20–64 år', en: 'Unemployment 20–64', ko: '실업률 (20–64세)' },
  { id: 'income', cat: 'ark', tab: 'TAB3554', unit: 'tkr', dec: 1, sv: 'Medianinkomst 20–64 år', en: 'Median income 20–64', ko: '중위소득 (20–64세)' },
  { id: 'tax', cat: 'ark', tab: 'TAB2017', unit: '%', dec: 2, sv: 'Kommunalskatt (total)', en: 'Municipal tax rate', ko: '지방소득세율' },
  { id: 'jobs', cat: 'nar', tab: 'TAB1828', unit: '×', dec: 2, sv: 'Arbetsplatskvot', en: 'Jobs per employed resident', ko: '일자리 비율 (직장/거주 취업자)', kOnly: true },
  { id: 'incomm', cat: 'nar', tab: 'TAB1828', unit: '%', dec: 1, sv: 'Andel inpendlare', en: 'In-commuter share of jobs', ko: '유입 통근자 비율', kOnly: true },
  { id: 'house', cat: 'boe', tab: 'TAB1169', unit: 'tkr', dec: 0, sv: 'Småhuspris, medel', en: 'Avg. house price', ko: '단독주택 평균 매매가' },
  { id: 'edu', cat: 'boe', tab: 'TAB4320', unit: '%', dec: 1, sv: 'Eftergymnasial ≥3 år, 25–64', en: 'Tertiary ≥3 yrs, age 25–64', ko: '고등교육 이수율 (3년 이상, 25–64세)' },
  { id: 'eldercare', cat: 'boe', tab: 'TAB4980', unit: 'kr', dec: 0, sv: 'Äldreomsorg per invånare 65+', en: 'Elderly care cost per 65+', ko: '65세 이상 1인당 노인돌봄 지출' },
  // live layers — same sources as Earth Monitor
  { id: 'aurora', cat: 'live', src: 'NOAA SWPC OVATION', unit: '%', dec: 0, breaks: [3, 10, 25, 50, 75], colors: ['#0d1a2b', '#123b3a', '#17614d', '#1f9a63', '#3ee6a0', '#b6ffd9'], sv: 'Norrskenssannolikhet', en: 'Aurora probability', ko: '오로라 확률' },
  { id: 'eaqi', cat: 'live', src: 'Open-Meteo / CAMS', unit: 'EAQI', dec: 0, breaks: [20, 40, 60, 80, 100], colors: ['#50f0e6', '#50ccaa', '#f0e641', '#ff5050', '#960032', '#7d2181'], sv: 'Luftkvalitet (EAQI)', en: 'Air quality (EAQI)', ko: '대기질 (유럽 AQI)' },
  { id: 'no2', cat: 'live', src: 'Open-Meteo / CAMS', unit: 'µg/m³', dec: 1, breaks: [5, 10, 20, 40, 100], sv: 'Kvävedioxid NO₂', en: 'Nitrogen dioxide NO₂', ko: '이산화질소 NO₂' },
  { id: 'pm25', cat: 'live', src: 'Open-Meteo / CAMS', unit: 'µg/m³', dec: 1, breaks: [2, 5, 10, 15, 25], sv: 'Partiklar PM2.5', en: 'Particulates PM2.5', ko: '초미세먼지 PM2.5' },
  { id: 'clouds', cat: 'live', src: 'SMHI metobs', unit: '%', dec: 0, breaks: [15, 35, 55, 75, 90], colors: ['#0b2545', '#1d3e6b', '#3f5f8f', '#7088ad', '#a5b4cc', '#dfe6f0'], sv: 'Molntäcke', en: 'Cloud cover', ko: '구름량' },
  { id: 'temp', cat: 'live', src: 'SMHI metobs', unit: '°C', dec: 1, breaks: [-20, -10, -5, 0, 5, 15], colors: ['#3a0ca3', '#4361ee', '#4895ef', '#90e0ef', '#f1faee', '#ffb703', '#e63946'], sv: 'Temperatur', en: 'Temperature', ko: '기온' },
  { id: 'drought', cat: 'live', src: 'Copernicus GDO', unit: 'σ', dec: 2, breaks: [-2, -1.5, -1, 1, 1.5, 2], colors: ['#b35806', '#f1a340', '#fee0b6', '#f3f3f3', '#d1e5f0', '#67a9cf', '#2166ac'], sv: 'Markfuktighetsanomali', en: 'Soil-moisture anomaly', ko: '토양수분 이상 (가뭄)' },
  { id: 'fires', cat: 'live', src: 'SMHI (VIIRS)', unit: 'st', dec: 0, breaks: [1, 2, 5, 10], colors: ['#2a3550', '#ffba08', '#f48c06', '#dc2f02', '#9d0208'], sv: 'Branddetektioner (7 dygn)', en: 'Fire detections (7 days)', ko: '화재 감지 (최근 7일)' },
];
const INDM = Object.fromEntries(IND.map((d) => [d.id, d]));
const CATS = ['bef', 'ark', 'nar', 'boe', 'live'];
const RADAR = ['popchg', 'old65', 'births', 'netmig', 'emp', 'unemp', 'income', 'tax', 'house', 'edu'];
const PALETTES = {
  game: ['#1b3a5c', '#1f6f8b', '#2aa198', '#8fc93a', '#ffd166', '#f4845f', '#e5383b'],
  viridis: ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'],
  cividis: ['#00224e', '#35456c', '#666970', '#948e77', '#c8b866', '#fee838'],
  magma: ['#000004', '#3b0f70', '#8c2981', '#de4968', '#fe9f6d', '#fcfdbf'],
};
const NODATA = '#3a4560';
const PINC = ['#ff6b6b', '#4cc9f0', '#ffd166', '#c77dff'];
const LVC = ['#3ee6a0', '#f5c542', '#f08a24', '#e5383b'];

// ------------------------------------------------------------------ state
const LS = 'hexse.prefs';
const prefs = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } })();
const st = {
  lang: prefs.lang || (navigator.language || 'sv').slice(0, 2).replace(/^(?!sv|en|ko).*/, 'sv'),
  level: prefs.level || 2, ind: prefs.ind || 'income', cat: null, yi: D.years.length - 1,
  classing: prefs.classing || 'quantile', palette: prefs.palette || 'game', rank: 'top', badges: prefs.badges !== false,
  pins: [], focus: null, here: null, playing: null,
  live: {}, liveLv: {}, src: {}, srcT: {}, srcTry: {}, srcBlock: {}, liveBusy: false,
};
st.cat = INDM[st.ind]?.cat || 'ark';
const savePrefs = () => { try { localStorage.setItem(LS, JSON.stringify({ lang: st.lang, level: st.level, ind: st.ind, classing: st.classing, palette: st.palette, badges: st.badges })); } catch { /* private mode */ } };
const t = (k) => T[st.lang][k] ?? T.sv[k] ?? k;
const iname = (d) => d[st.lang] || d.sv;
const rname = (c) => D.regions[c]?.[0] ?? c;
const shortLan = (n) => n.replace(/s län$| län$/, '');
const locale = () => ({ sv: 'sv-SE', en: 'en-GB', ko: 'ko-KR' })[st.lang];
const fmt = (v, dec = 1) => v == null || Number.isNaN(v) ? '—' : new Intl.NumberFormat(locale(), { maximumFractionDigits: dec, minimumFractionDigits: dec > 2 ? 0 : Math.min(dec, 1) }).format(v);
const unitTxt = (d) => ({ inv: { sv: 'inv.', en: 'people', ko: '명' }, år: { sv: 'år', en: 'yrs', ko: '세' }, tkr: { sv: 'tkr', en: 'kSEK', ko: '천 SEK' }, kr: { sv: 'kr', en: 'SEK', ko: 'SEK' }, st: { sv: 'st', en: '', ko: '건' } })[d.unit]?.[st.lang] ?? d.unit;
const isLive = (d) => d.cat === 'live';

// ------------------------------------------------------------------ data access
const codesOf = (lv) => Object.keys(lv === 2 ? D.hexK : D.hexL);
function value(ind, code, yi = st.yi) {
  const d = INDM[ind];
  if (isLive(d)) return st.live[ind]?.[code] ?? null;
  return D.v[ind]?.[code]?.[yi] ?? null;
}
function yearsWithData(ind) {
  const m = D.v[ind]; if (!m) return [];
  const out = [];
  D.years.forEach((y, i) => { if (Object.values(m).some((a) => a[i] != null)) out.push(i); });
  return out;
}
function valuesNow(ind = st.ind, lv = st.level) {
  return codesOf(lv).map((c) => [c, value(ind, c)]).filter(([, v]) => v != null);
}

// ------------------------------------------------------------------ classification
function quantileBreaks(vals, k) {
  const s = [...vals].sort((a, b) => a - b);
  const br = [];
  for (let i = 1; i < k; i++) br.push(s[Math.min(s.length - 1, Math.floor((i / k) * s.length))]);
  return [...new Set(br)];
}
function jenksBreaks(vals, k) {
  const data = [...vals].sort((a, b) => a - b), n = data.length;
  if (n <= k) return data.slice(1);
  const lower = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(0));
  const vari = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(Infinity));
  for (let i = 1; i <= k; i++) { lower[1][i] = 1; vari[1][i] = 0; }
  for (let l = 2; l <= n; l++) {
    let s1 = 0, s2 = 0, w = 0, v = 0;
    for (let m = 1; m <= l; m++) {
      const i3 = l - m + 1, val = data[i3 - 1];
      s2 += val * val; s1 += val; w++;
      v = s2 - (s1 * s1) / w;
      const i4 = i3 - 1;
      if (i4 !== 0) for (let j = 2; j <= k; j++) {
        if (vari[l][j] >= v + vari[i4][j - 1]) { lower[l][j] = i3; vari[l][j] = v + vari[i4][j - 1]; }
      }
    }
    lower[l][1] = 1; vari[l][1] = v;
  }
  const br = []; let kk = n;
  for (let j = k; j >= 2; j--) { const id = lower[kk][j] - 2; br.unshift(data[Math.max(0, id + 1)]); kk = lower[kk][j] - 1; }
  return [...new Set(br)];
}
function lerpColor(stops, x) {
  const p = x * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), f = p - i;
  const a = parseInt(stops[i].slice(1), 16), b = parseInt(stops[i + 1].slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
let scale = null;
function buildScale() {
  const d = INDM[st.ind];
  const vals = valuesNow().map(([, v]) => v);
  let breaks, colors;
  if (d.breaks) {
    breaks = d.breaks;
    colors = d.colors || Array.from({ length: breaks.length + 1 }, (_, i) => lerpColor(PALETTES[st.palette], i / breaks.length));
  } else {
    const k = Math.min(7, Math.max(2, new Set(vals).size));
    breaks = vals.length ? (st.classing === 'jenks' ? jenksBreaks(vals, k) : quantileBreaks(vals, k)) : [];
    colors = Array.from({ length: breaks.length + 1 }, (_, i) => lerpColor(PALETTES[st.palette], breaks.length ? i / breaks.length : 0.5));
  }
  const min = vals.length ? Math.min(...vals) : 0, max = vals.length ? Math.max(...vals) : 1;
  scale = {
    breaks, colors, min, max,
    cls: (v) => { let i = 0; while (i < breaks.length && v >= breaks[i]) i++; return i; },
  };
  scale.color = (v) => (v == null ? NODATA : colors[scale.cls(v)]);
  scale.t = (v) => (v == null ? 0 : breaks.length ? scale.cls(v) / breaks.length : 0.5);
}

// ------------------------------------------------------------------ map geometry
const svg = $('#map'), mini = $('#minimap');
const R = { 2: 10, 1: 30 };
const hexPts = (r) => Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 180) * (60 * i - 30);
  return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
}).join(' ');
const centerOf = (code, lv = st.level) => {
  const [q, r] = (lv === 2 ? D.hexK : D.hexL)[code];
  const s = R[lv];
  return [s * S3 * (q + r / 2), s * 1.5 * r];
};
let tiles = {}, base = null, view = null, layers = {};

function buildMap() {
  svg.innerHTML = '';
  tiles = {}; lifted = null;
  const lv = st.level, s = R[lv], pts = hexPts(s * 0.97);
  svg.classList.toggle('lan', lv === 1);
  const defs = el('defs', {}, svg);
  const grad = el('radialGradient', { id: 'gloss', cx: '35%', cy: '30%', r: '75%' }, defs);
  el('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '.22' }, grad);
  el('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '0' }, grad);
  layers.world = el('g', { id: 'world' }, svg);
  layers.tiles = el('g', {}, layers.world);
  layers.lift = el('g', {}, layers.world);
  const codes = codesOf(lv).sort((a, b) => {
    const A = (lv === 2 ? D.hexK : D.hexL)[a], B = (lv === 2 ? D.hexK : D.hexL)[b];
    return A[1] - B[1] || A[0] - B[0];
  });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of codes) {
    const [x, y] = centerOf(c);
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    const g = el('g', { class: 'tile', id: 't' + c, transform: `translate(${x.toFixed(2)},${y.toFixed(2)})`, 'data-c': c }, layers.tiles);
    const side = el('polygon', { class: 'side', points: pts }, g);
    const up = el('g', { class: 'up' }, g);
    const top = el('polygon', { class: 'top', points: pts }, up);
    el('polygon', { points: pts, fill: 'url(#gloss)', 'pointer-events': 'none' }, up);
    const name = lv === 2 ? rname(c) : shortLan(rname(c));
    const lbl = el('text', { class: 'lbl', y: lv === 2 ? 2 : 4 }, up);
    const parts = lv === 1 && name.includes(' ') ? name.split(' ') : [name];
    const longest = Math.max(...parts.map((p) => p.length));
    lbl.style.fontSize = (lv === 2 ? Math.min(6.2, 16.5 / (longest * 0.56)) : Math.min(12, 48 / (longest * 0.6))).toFixed(2) + 'px';
    if (parts.length > 1) parts.forEach((p, i) => { const ts = el('tspan', { x: 0, dy: i ? '1.1em' : `${-0.55 * (parts.length - 1)}em` }, lbl); ts.textContent = p; });
    else lbl.textContent = name;
    const pin = el('polygon', { class: 'pinring', points: hexPts(s * 0.86), display: 'none' }, up);
    const focus = el('polygon', { class: 'focusring', points: hexPts(s * 1.05), display: 'none' }, up);
    const badge = el('g', { class: 'badge' }, up);
    tiles[c] = { g, side, up, top, pin, focus, badge, h: 0 };
  }
  const m = s * 2.2;
  base = { x: x0 - m, y: y0 - m - s, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m + s };
  view = { ...base };
  // minimap
  mini.innerHTML = '';
  mini.setAttribute('viewBox', `${base.x} ${base.y} ${base.w} ${base.h}`);
  mini.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  layers.mini = el('g', {}, mini);
  for (const c of codes) {
    const [x, y] = centerOf(c);
    tiles[c].mini = el('polygon', { points: hexPts(s), transform: `translate(${x},${y})` }, layers.mini);
  }
  layers.vp = el('rect', { class: 'vp' }, mini);
  applyView();
  paint();
}

// ------------------------------------------------------------------ painting
function paint() {
  buildScale();
  const d = INDM[st.ind], s = R[st.level];
  for (const [c, tl] of Object.entries(tiles)) {
    const v = value(st.ind, c);
    const col = scale.color(v);
    const h = v == null ? s * 0.08 : s * (0.14 + 0.5 * scale.t(v));
    tl.top.setAttribute('fill', col);
    tl.side.setAttribute('fill', shade(col, -0.45));
    tl.up.setAttribute('transform', `translate(0,${(-h).toFixed(2)})`);
    tl.h = h;
    tl.mini.setAttribute('fill', col);
    tl.g.setAttribute('aria-label', `${rname(c)}: ${fmt(v, d.dec)} ${unitTxt(d)}`);
    const pi = st.pins.indexOf(c);
    tl.pin.setAttribute('display', pi >= 0 ? '' : 'none');
    if (pi >= 0) tl.pin.setAttribute('stroke', PINC[pi]);
    tl.focus.setAttribute('display', st.focus === c ? '' : 'none');
  }
  paintBadges();
  renderLegend();
  renderRanking();
  renderInfo();
  renderCharts();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [16, 8, 0].map((s) => { const v = (n >> s) & 255; return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); });
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------ live status (Earth Monitor sources)
const LIVE_LV = {
  eaqi: (v) => (v >= 80 ? 3 : v >= 60 ? 2 : v >= 40 ? 1 : 0),
  no2: (v) => (v >= 200 ? 3 : v >= 100 ? 2 : v >= 40 ? 1 : 0),
  pm25: (v) => (v >= 50 ? 3 : v >= 25 ? 2 : v >= 15 ? 1 : 0),
  drought: (v) => (v <= -2 ? 3 : v <= -1.5 ? 2 : v <= -1 ? 1 : 0),
  fires: (v) => (v >= 5 ? 3 : v >= 1 ? 2 : 0),
  temp: (v) => (v <= -30 || v >= 33 ? 2 : v <= -20 || v >= 30 ? 1 : 0),
};
const GLYPH = { eaqi: '≋', no2: 'N', pm25: 'P', drought: '◐', fires: '▲', temp: '❄' };
const auroraLv = (v) => (v >= 50 ? 3 : v >= 25 ? 2 : v >= 10 ? 1 : 0);
function liveStatus(code) {
  let lvl = 0, key = null;
  for (const k in LIVE_LV) {
    const v = st.live[k]?.[code];
    if (v == null) continue;
    const l = LIVE_LV[k](v);
    if (l > lvl) { lvl = l; key = k; }
  }
  const a = st.live.aurora?.[code];
  return { lvl, key, aurora: a == null ? 0 : auroraLv(a) };
}
function paintBadges() {
  svg.classList.toggle('nobadge', !st.badges);
  const s = R[st.level];
  for (const [c, tl] of Object.entries(tiles)) {
    tl.badge.innerHTML = '';
    const ls = liveStatus(c);
    if (ls.lvl > 0) {
      const g = el('g', { transform: `translate(${(s * 0.5).toFixed(2)},${(-s * 0.48).toFixed(2)})` }, tl.badge);
      el('circle', { r: s * 0.27, fill: LVC[ls.lvl] }, g);
      const tx = el('text', { fill: '#111' }, g);
      tx.textContent = ls.key === 'temp' && st.live.temp[c] > 0 ? '☀' : GLYPH[ls.key];
    }
    if (ls.aurora > 0) {
      const g = el('g', { transform: `translate(${(-s * 0.5).toFixed(2)},${(-s * 0.48).toFixed(2)})`, opacity: 0.45 + 0.18 * ls.aurora }, tl.badge);
      el('circle', { r: s * 0.27, fill: '#0b3' + (ls.aurora > 1 ? 'a6' : '66') }, g);
      const tx = el('text', { fill: '#b6ffd9' }, g);
      tx.textContent = '✦';
    }
    if (st.here === c) {
      const g = el('g', { transform: `translate(0,${(s * 0.5).toFixed(2)})` }, tl.badge);
      el('circle', { r: s * 0.22, fill: '#fff', stroke: '#e5383b', 'stroke-width': s * 0.08 }, g);
    }
  }
}

const AGG = { fires: 'sum' };
function aggregateLan() {
  for (const k of Object.keys(st.live)) {
    const acc = {};
    for (const [c, v] of Object.entries(st.live[k])) {
      if (c.length !== 4 || v == null) continue;
      const l = c.slice(0, 2);
      (acc[l] ||= []).push(v);
    }
    for (const [l, xs] of Object.entries(acc)) {
      st.live[k][l] = AGG[k] === 'sum' ? xs.reduce((a, b) => a + b, 0) : k === 'drought' ? Math.min(...xs) : xs.reduce((a, b) => a + b, 0) / xs.length;
    }
  }
}

const SOURCES = [
  { id: 'aurora', label: { sv: 'NOAA SWPC — norrsken', en: 'NOAA SWPC — aurora', ko: 'NOAA SWPC — 오로라' }, ind: 'aurora' },
  { id: 'air', label: { sv: 'CAMS — luft (EAQI, NO₂, PM2.5)', en: 'CAMS — air (EAQI, NO₂, PM2.5)', ko: 'CAMS — 대기 (AQI, NO₂, PM2.5)' }, ind: 'eaqi' },
  { id: 'wx', label: { sv: 'SMHI — moln, temp (observationer)', en: 'SMHI — clouds, temp (observations)', ko: 'SMHI — 구름, 기온 (관측)' }, ind: 'clouds' },
  { id: 'drought', label: { sv: 'Copernicus GDO — torka', en: 'Copernicus GDO — drought', ko: 'Copernicus GDO — 가뭄' }, ind: 'drought' },
  { id: 'fires', label: { sv: 'SMHI — branddetektioner', en: 'SMHI — fire detections', ko: 'SMHI — 위성 화재 감지' }, ind: 'fires' },
  { id: 'loc', label: { sv: 'GeoJS — min plats', en: 'GeoJS — my location', ko: 'GeoJS — 내 위치' }, ind: null },
];
function srcStatus(id, state, text = '') {
  if (state === 'loading') st.srcTry[id] = Date.now();
  if (state === 'ok') st.srcT[id] = Date.now();
  // A failed refresh keeps the previous values on the map: say so instead of a bare error.
  if (state === 'err' && text && text.until) {
    st.srcBlock[id] = text.until;
    const hm = new Date(text.until).toTimeString().slice(0, 5);
    text = () => `${t('quota')} ${hm}`;
    if (st.srcT[id]) { const old = text, o = new Date(st.srcT[id]).toTimeString().slice(0, 5); text = () => `${old()} · ${t('stale')} ${o}`; }
    state = st.srcT[id] ? 'warn' : 'err';
  } else if (state === 'err' && st.srcT[id]) {
    const hm = new Date(st.srcT[id]).toTimeString().slice(0, 5);
    state = 'warn'; const msg = text; text = () => `${msg} · ${t('stale')} ${hm}`;
  }
  st.src[id] = [state, text];
  renderSources();
}
function renderSources() {
  const ul = $('#sources');
  ul.innerHTML = '';
  for (const s of SOURCES) {
    const [state, text] = st.src[s.id] || ['off', t('off')];
    const li = document.createElement('li');
    li.innerHTML = `<span class="nm"></span><span class="st ${state}"></span>`;
    li.firstChild.textContent = s.label[st.lang] || s.label.sv;
    li.lastChild.textContent = typeof text === 'function' ? text() : text;
    if (s.ind) li.onclick = () => selectInd(s.ind);
    ul.appendChild(li);
  }
}

const kommuner = () => Object.keys(D.hexK);
async function getJSON(url, timeout = 25000, onWait = null) {
  // HTTP 429 (Open-Meteo: 600 locations/min per IP) → wait and retry twice before giving up.
  for (let attempt = 0; ; attempt++) {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (r.status === 429) {
        const ra = +r.headers.get('retry-after') || 0;
        // Daily/hourly quota (Retry-After in hours): waiting is pointless, report when it opens again.
        if (ra > 90 || attempt >= 2) { const e = new Error('HTTP 429'); e.until = ra > 90 ? Date.now() + ra * 1000 : 0; throw e; }
        const wait = ra * 1000 || 30000 * (attempt + 1);
        if (onWait) onWait(wait);
        await new Promise((res) => setTimeout(res, wait));
        continue;
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(tm); }
  }
}

const LIVE_TTL = 15 * 60e3;
const LIVE_KEY = 'hexse.live3'; // v3: weather from SMHI (drops the Open-Meteo weather quota block cached by v2)
const LIVE_JOBS = { aurora: () => liveAurora(), air: () => liveCams(), wx: () => liveSmhiWx(), drought: () => liveDrought(), fires: () => liveFires() };
// Per-source cache: a source is refetched only when it is older than LIVE_TTL or its last try failed,
// so a reload does not spend another ~140 Open-Meteo calls on data that is still fresh.
async function loadLive(force = false) {
  try { localStorage.removeItem('hexse.live'); localStorage.removeItem('hexse.live2'); } catch { /* old cache formats */ }
  if (!force && !Object.keys(st.srcT).length) {
    try {
      const hit = JSON.parse(localStorage.getItem(LIVE_KEY));
      if (hit && hit.v === 3) {
        st.live = hit.live || {}; st.srcT = hit.srcT || {}; st.srcBlock = hit.srcBlock || {};
        for (const [k, [s, x]] of Object.entries(hit.src || {})) st.src[k] = [s, s === 'ok' ? x + ' · ' + t('cached') : x];
        renderSources(); paint();
      }
    } catch { /* ignore */ }
  }
  if (st.liveBusy) return;
  // Fresh 'ok' → skip; a failure is retried after 5 min (not every minute) unless the user presses Uppdatera.
  const due = (id) => Date.now() >= (st.srcBlock[id] || 0) && (force || (st.src[id]?.[0] === 'ok'
    ? !(Date.now() - (st.srcT[id] || 0) < (id === 'air' ? 60 * 60e3 : LIVE_TTL))
    : !(Date.now() - (st.srcTry[id] || 0) < 5 * 60e3)));
  const jobs = Object.entries(LIVE_JOBS).filter(([id, f]) => f && due(id)).map(([, f]) => f());
  if (!jobs.length) return;
  st.liveBusy = true;
  await Promise.allSettled(jobs);
  st.liveBusy = false;
  aggregateLan();
  const src = {};
  for (const [k, [s, x]] of Object.entries(st.src)) if (k !== 'loc') src[k] = [s, String(typeof x === 'function' ? x() : x).replace(/ · (cache|캐시)$/, '')];
  try { localStorage.setItem(LIVE_KEY, JSON.stringify({ v: 3, live: st.live, srcT: st.srcT, srcBlock: st.srcBlock, src })); } catch { /* quota */ }
  paint();
}

async function liveAurora() {
  srcStatus('aurora', 'loading', 'OVATION');
  try {
    const j = await getJSON('https://services.swpc.noaa.gov/json/ovation_aurora_latest.json');
    const grid = new Map();
    for (const [lo, la, p] of j.coordinates) if (la >= 50 && la <= 75 && (lo <= 30 || lo >= 355)) grid.set(lo + ',' + la, p);
    const at = (lo, la) => grid.get(((lo + 360) % 360) + ',' + la) ?? 0;
    const out = {};
    for (const c of kommuner()) {
      const [lat, lon] = D.cent[c];
      const x0 = Math.floor(lon), y0 = Math.floor(lat), fx = lon - x0, fy = lat - y0;
      out[c] = at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy) + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy;
    }
    st.live.aurora = out;
    srcStatus('aurora', 'ok', 'NOAA ' + (j['Forecast Time'] || '').slice(11, 16) + 'Z');
  } catch (e) { srcStatus('aurora', 'err', e.message); }
}

async function liveCams() {
  // CAMS air quality via Open-Meteo: one sample per ~30 km cluster of kommuner (D.samp, built offline),
  // ~140 calls/hour — Open-Meteo allows 10 000 per day per IP.
  const pts = D.samp._pts, B = 100;
  srcStatus('air', 'loading', 'CAMS');
  const air = { eaqi: {}, no2: {}, pm25: {} };
  const q = (b) => `latitude=${b.map((p) => p[0]).join(',')}&longitude=${b.map((p) => p[1]).join(',')}`;
  try {
    const res = [];
    for (let i = 0; i < pts.length; i += B) {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${q(pts.slice(i, i + B))}&current=european_aqi,nitrogen_dioxide,pm2_5`;
      let j = await getJSON(url, 25000, (ms) => srcStatus('air', 'loading', () => `429 · ${t('waiting')} ${Math.round(ms / 1000)} s`));
      if (!Array.isArray(j)) j = [j];
      res.push(...j.map((r) => r.current || {}));
    }
    for (const c of kommuner()) {
      const cur = res[D.samp[c]] || {};
      air.eaqi[c] = cur.european_aqi; air.no2[c] = cur.nitrogen_dioxide; air.pm25[c] = cur.pm2_5;
    }
    Object.assign(st.live, air);
    srcStatus('air', 'ok', `CAMS · ${pts.length} ${t('points')}`);
  } catch (e) { srcStatus('air', 'err', e.until ? e : e.message); }
}

async function liveSmhiWx() {
  // SMHI observations: one call per parameter returns every station's latest hour (1 = air temperature, 16 = total cloud cover).
  // Each kommun takes its nearest station that reported in the last 3 hours.
  srcStatus('wx', 'loading', 'SMHI');
  try {
    const get = async (p) => {
      const j = await getJSON(`https://opendata-download-metobs.smhi.se/api/version/1.0/parameter/${p}/station-set/all/period/latest-hour/data.json`);
      const old = Date.now() - 3 * 3600e3;
      return (j.station || []).flatMap((s) => {
        const v = (s.value || []).at(-1);
        return v && v.value !== '' && v.date >= old && Number.isFinite(+v.value) ? [[s.latitude, s.longitude, +v.value]] : [];
      });
    };
    const [tmp, cld] = await Promise.all([get(1), get(16)]);
    if (!tmp.length && !cld.length) throw new Error('no data');
    const near = (obs, [la, lo]) => {
      let best = null, bd = Infinity;
      for (const o of obs) { const d = (o[0] - la) ** 2 + ((o[1] - lo) * 0.5) ** 2; if (d < bd) { bd = d; best = o[2]; } }
      return best;
    };
    const wx = { clouds: {}, temp: {} };
    for (const c of kommuner()) { wx.temp[c] = near(tmp, D.cent[c]); wx.clouds[c] = near(cld, D.cent[c]); }
    Object.assign(st.live, wx);
    srcStatus('wx', 'ok', `SMHI · ${tmp.length}/${cld.length} st.`);
  } catch (e) { srcStatus('wx', 'err', e.message); }
}

// Copernicus GDO soil-moisture anomaly WMS: palette PNG → anomaly class (legend of layer "smang")
const GDO = [['#2166ac', 2.5], ['#67a9cf', 1.75], ['#d1e5f0', 1.25], ['#ffffff', 0], ['#fee0b6', -1.25], ['#f1a340', -1.75], ['#b35806', -2.5]]
  .map(([h, v]) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), v]);
async function liveDrought() {
  srcStatus('drought', 'loading', 'GDO');
  try {
    const W = 600, H = 600, bb = [10, 55, 25, 70];
    const url = 'https://drought.emergency.copernicus.eu/api/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=smang'
      + `&SRS=EPSG:4326&BBOX=${bb.join(',')}&WIDTH=${W}&HEIGHT=${H}&STYLES=&FORMAT=image/png&TRANSPARENT=true`;
    const img = await new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = url; });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, W, H).data;
    const out = {}; let n = 0;
    for (const c of kommuner()) {
      const [lat, lon] = D.cent[c];
      const X = Math.round(((lon - bb[0]) / (bb[2] - bb[0])) * W), Y = Math.round(((bb[3] - lat) / (bb[3] - bb[1])) * H);
      const votes = [];
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const o = ((Y + dy) * W + (X + dx)) * 4;
        if (px[o + 3] < 128) continue;
        let best = null, bd = 1e9;
        for (const g of GDO) { const d = (g[0] - px[o]) ** 2 + (g[1] - px[o + 1]) ** 2 + (g[2] - px[o + 2]) ** 2; if (d < bd) { bd = d; best = g[3]; } }
        if (bd < 2500) votes.push(best);
      }
      if (votes.length) { votes.sort((a, b) => a - b); out[c] = votes[Math.floor(votes.length / 2)]; n++; }
    }
    st.live.drought = out;
    srcStatus('drought', n ? 'ok' : 'warn', `Copernicus GDO ${n}/290`);
  } catch (e) { srcStatus('drought', 'err', e.message); }
}

async function liveFires() {
  // SMHI satellite fire detections (VIIRS, keyless GeoJSON per month). Count the last 7 days per kommun.
  srcStatus('fires', 'loading', 'SMHI');
  try {
    const now = new Date(), since = now.getTime() - 7 * 864e5, months = [];
    for (const d of [now, new Date(since)]) {
      const k = `${d.getUTCFullYear()}/month/${d.getUTCMonth() + 1}`;
      if (!months.includes(k)) months.push(k);
    }
    const feats = [];
    for (const m of months) {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 30000);
      const r = await fetch(`https://opendata-download-satellite.smhi.se/api/category/firedetections/version/1/year/${m}/data.json`, { signal: ctl.signal });
      if (r.status === 404) continue;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      feats.push(...((await r.json()).features || []));
    }
    const out = Object.fromEntries(kommuner().map((c) => [c, 0]));
    let n = 0;
    for (const f of feats) {
      const t0 = Date.parse((f.properties?.observation_time || '') + 'Z');
      if (!(t0 >= since)) continue;
      const [lo, la] = f.geometry?.coordinates || [];
      let best = null, bd = Infinity;
      for (const c of kommuner()) { const [a, b] = D.cent[c]; const d = (a - la) ** 2 + ((b - lo) * 0.5) ** 2; if (d < bd) { bd = d; best = c; } }
      if (bd < 0.35 ** 2) { out[best]++; n++; }
    }
    st.live.fires = out;
    srcStatus('fires', 'ok', `SMHI ${n}`);
  } catch (e) { srcStatus('fires', 'err', e.message); }
}

async function locateMe() {
  srcStatus('loc', 'loading', () => t('loading'));
  try {
    const j = await getJSON('https://get.geojs.io/v1/ip/geo.json', 10000);
    const la = +j.latitude, lo = +j.longitude;
    let best = null, bd = Infinity;
    for (const c of kommuner()) { const [a, b] = D.cent[c]; const d = (a - la) ** 2 + ((b - lo) * 0.5) ** 2; if (d < bd) { bd = d; best = c; } }
    if (bd > 1) { st.here = null; srcStatus('loc', 'warn', () => t('notSweden')); paintBadges(); return; }
    st.here = best;
    srcStatus('loc', 'ok', rname(best));
    if (st.level === 1) setLevel(2);
    paintBadges();
    focusTile(best, true);
  } catch (e) { srcStatus('loc', 'err', e.message); }
}

// ------------------------------------------------------------------ view / zoom / pan
function applyView() {
  svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
  layers.vp?.setAttribute('x', view.x); layers.vp?.setAttribute('y', view.y);
  layers.vp?.setAttribute('width', view.w); layers.vp?.setAttribute('height', view.h);
  svg.classList.toggle('zoomed', base.w / view.w > 1.7);
}
function clampView() {
  const k = base.w / view.w;
  if (k < 0.8) { const f = view.w / (base.w / 0.8); zoomAt(view.x + view.w / 2, view.y + view.h / 2, 1 / f, false); }
  if (k > 10) { const f = view.w / (base.w / 10); zoomAt(view.x + view.w / 2, view.y + view.h / 2, 1 / f, false); }
  view.x = Math.min(Math.max(view.x, base.x - view.w * 0.6), base.x + base.w - view.w * 0.4);
  view.y = Math.min(Math.max(view.y, base.y - view.h * 0.6), base.y + base.h - view.h * 0.4);
}
function zoomAt(px, py, f, clamp = true) {
  view.x = px - (px - view.x) / f; view.y = py - (py - view.y) / f;
  view.w /= f; view.h /= f;
  if (clamp) clampView();
  applyView();
}
function toSvg(cx, cy) {
  const p = svg.createSVGPoint(); p.x = cx; p.y = cy;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}
let anim = null;
function animateTo(target, ms = 450) {
  cancelAnimationFrame(anim);
  const from = { ...view }, t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
    for (const p of ['x', 'y', 'w', 'h']) view[p] = from[p] + (target[p] - from[p]) * e;
    applyView();
    if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
function focusTile(code, zoom = false) {
  if (!tiles[code]) return;
  st.focus = code;
  for (const [c, tl] of Object.entries(tiles)) tl.focus.setAttribute('display', c === code ? '' : 'none');
  const [x, y] = centerOf(code);
  const z = zoom ? Math.max(2.6, base.w / view.w) : base.w / view.w;
  const w = base.w / z, h = base.h / z;
  animateTo({ x: x - w / 2, y: y - h / 2, w, h });
  const g = tiles[code].g;
  g.classList.remove('flash'); void g.getBoundingClientRect(); g.classList.add('flash');
  setTimeout(() => showTip(code, null), 470);
}

const ptrs = new Map(); let drag = null, pinch = null;
svg.addEventListener('pointerdown', (e) => {
  svg.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, target: e.target.closest('.tile') };
  if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: view.w };
    drag = null;
  }
});
svg.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) { hover(e); return; }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const m = toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    zoomAt(m.x, m.y, (view.w / pinch.w) * (d / pinch.d) / 1, true);
    pinch.w = view.w; pinch.d = d;
    return;
  }
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 4) { drag.moved = true; svg.classList.add('drag'); hideTip(); }
  if (drag.moved) {
    const k = svg.getScreenCTM().a;
    view.x = drag.vx - dx / k; view.y = drag.vy - dy / k;
    clampView(); applyView();
  }
});
const endPtr = (e) => {
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch = null;
  if (drag && !drag.moved && drag.target && e.type === 'pointerup') togglePin(drag.target.dataset.c);
  if (ptrs.size === 0) { drag = null; svg.classList.remove('drag'); }
};
svg.addEventListener('pointerup', endPtr);
svg.addEventListener('pointercancel', endPtr);
svg.addEventListener('pointerleave', () => { if (!drag) { hideTip(); unlift(); } });
svg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const p = toSvg(e.clientX, e.clientY);
  zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.0015));
}, { passive: false });
$('#zoomIn').onclick = () => zoomAt(view.x + view.w / 2, view.y + view.h / 2, 1.4);
$('#zoomOut').onclick = () => zoomAt(view.x + view.w / 2, view.y + view.h / 2, 1 / 1.4);
$('#zoomReset').onclick = () => animateTo({ ...base });
mini.addEventListener('click', (e) => {
  const p = mini.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(mini.getScreenCTM().inverse());
  animateTo({ x: q.x - view.w / 2, y: q.y - view.h / 2, w: view.w, h: view.h }, 300);
});

// hover → lift + tooltip
// hovered tile is moved to a top layer (and put back in its draw order afterwards)
let lifted = null;
function lift(code) {
  if (lifted?.code === code || !tiles[code]) return;
  unlift();
  const g = tiles[code].g;
  lifted = { code, g, next: g.nextSibling };
  layers.lift.appendChild(g);
  g.classList.add('lifted');
}
function unlift() {
  if (!lifted) return;
  const { g, next } = lifted;
  g.classList.remove('lifted');
  if (g.parentNode === layers.lift) layers.tiles.insertBefore(g, next && next.parentNode === layers.tiles ? next : null);
  lifted = null;
}
function hover(e) {
  const tile = e.target.closest?.('.tile');
  if (!tile) { hideTip(); unlift(); return; }
  lift(tile.dataset.c);
  showTip(tile.dataset.c, e);
}

const tip = $('#tooltip');
function hideTip() { tip.hidden = true; }
function showTip(code, e) {
  const d = INDM[st.ind];
  const v = value(st.ind, code);
  const lvl = code.length === 4 ? 2 : 1;
  const all = valuesNow(st.ind, lvl).sort((a, b) => b[1] - a[1]);
  const rk = all.findIndex(([c]) => c === code);
  const rik = value(st.ind, '00');
  const yr = isLive(d) ? t('now') : D.years[st.yi];
  let html = `<h4></h4><div class="sub">${lvl === 2 ? esc(rname(code.slice(0, 2))) : esc(t('lan'))} · ${code}</div>`;
  html += `<div><span class="big">${fmt(v, d.dec)}</span> ${esc(unitTxt(d))} <span class="sub">(${yr})</span></div>`;
  html += `<div class="sub">${esc(iname(d))}${rk >= 0 ? ` · ${t('rank')} ${rk + 1}/${all.length}` : ''}`;
  if (rik != null && v != null && d.id !== 'pop') html += ` · ${fmt(v - rik, d.dec)} ${t('vsRiket')}`;
  html += '</div>';
  if (!isLive(d)) html += spark(d.id, code);
  // live table
  const rows = [];
  const add = (k, label, lvFn) => {
    const x = st.live[k]?.[code];
    if (x == null) return;
    const l = lvFn ? lvFn(x) : 0;
    rows.push(`<tr><td>${esc(label)}</td><td class="${k === 'aurora' && l ? 'au' : l ? 'lv' + l : ''}">${fmt(x, INDM[k].dec)} ${esc(INDM[k].unit)}${l ? ' · ' + esc(t('lv')[l]) : ''}</td></tr>`);
  };
  add('aurora', iname(INDM.aurora), auroraLv);
  add('eaqi', 'EAQI', LIVE_LV.eaqi);
  add('no2', 'NO₂', LIVE_LV.no2);
  add('pm25', 'PM2.5', LIVE_LV.pm25);
  add('clouds', iname(INDM.clouds));
  add('temp', iname(INDM.temp), LIVE_LV.temp);
  add('drought', iname(INDM.drought), LIVE_LV.drought);
  add('fires', iname(INDM.fires), LIVE_LV.fires);
  if (rows.length) html += `<table>${rows.join('')}</table>`;
  if (st.here === code) html += `<div class="sub">📍 ${esc(t('here'))}</div>`;
  html += `<div class="tip">${esc(t('clickPin'))}</div>`;
  tip.innerHTML = html;
  tip.querySelector('h4').textContent = rname(code);
  tip.hidden = false;
  const wrap = $('#mapwrap').getBoundingClientRect();
  let x, y;
  if (e) { x = e.clientX - wrap.left + 16; y = e.clientY - wrap.top + 16; }
  else { const b = tiles[code].top.getBoundingClientRect(); x = b.right - wrap.left + 8; y = b.top - wrap.top; }
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  if (x + tw > wrap.width - 8) x = Math.max(8, x - tw - 32);
  if (y + th > wrap.height - 8) y = Math.max(8, wrap.height - th - 8);
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function spark(ind, code) {
  const a = D.v[ind]?.[code]; if (!a) return '';
  const pts = a.map((v, i) => [i, v]).filter(([, v]) => v != null);
  if (pts.length < 2) return '';
  const vs = pts.map((p) => p[1]), lo = Math.min(...vs), hi = Math.max(...vs) || 1;
  const X = (i) => 4 + (i / (D.years.length - 1)) * 200, Y = (v) => 26 - ((v - lo) / (hi - lo || 1)) * 22;
  const line = pts.map(([i, v]) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const cur = a[st.yi] != null ? `<circle cx="${X(st.yi)}" cy="${Y(a[st.yi])}" r="2.6" fill="#ffd166"/>` : '';
  return `<svg viewBox="0 0 208 30" style="width:100%;height:30px;margin-top:4px"><polyline points="${line}" fill="none" stroke="#4cc9f0" stroke-width="1.5"/>${cur}</svg>`;
}

// keyboard navigation across hexes
svg.addEventListener('keydown', (e) => {
  const dirs = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (dirs[e.key]) {
    e.preventDefault();
    const cur = st.focus && tiles[st.focus] ? st.focus : nearestToCenter();
    if (!st.focus) { focusTile(cur); return; }
    const [x, y] = centerOf(cur), [dx, dy] = dirs[e.key];
    let best = null, bs = Infinity;
    for (const c of Object.keys(tiles)) {
      if (c === cur) continue;
      const [x2, y2] = centerOf(c), vx = x2 - x, vy = y2 - y, dist = Math.hypot(vx, vy);
      const cos = (vx * dx + vy * dy) / dist;
      if (cos < 0.45) continue;
      const score = dist * (2 - cos);
      if (score < bs) { bs = score; best = c; }
    }
    if (best) {
      st.focus = best;
      for (const [c, tl] of Object.entries(tiles)) tl.focus.setAttribute('display', c === best ? '' : 'none');
      const [bx, by] = centerOf(best);
      if (bx < view.x + view.w * 0.1 || bx > view.x + view.w * 0.9 || by < view.y + view.h * 0.1 || by > view.y + view.h * 0.9) {
        animateTo({ ...view, x: bx - view.w / 2, y: by - view.h / 2 }, 250);
        setTimeout(() => showTip(best, null), 260);
      } else showTip(best, null);
      lift(best);
    }
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (st.focus) togglePin(st.focus);
  } else if (e.key === 'Escape') {
    st.pins = []; st.focus = null; hideTip(); unlift(); paint();
  } else if (e.key === '+' || e.key === '=') $('#zoomIn').click();
  else if (e.key === '-') $('#zoomOut').click();
});
function nearestToCenter() {
  const cx = view.x + view.w / 2, cy = view.y + view.h / 2;
  let best = null, bd = Infinity;
  for (const c of Object.keys(tiles)) { const [x, y] = centerOf(c); const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < bd) { bd = d; best = c; } }
  return best;
}

// ------------------------------------------------------------------ pins & compare
function togglePin(code) {
  const i = st.pins.indexOf(code);
  if (i >= 0) st.pins.splice(i, 1);
  else { if (st.pins.length >= 4) st.pins.shift(); st.pins.push(code); }
  paint();
  if (!tip.hidden) requestAnimationFrame(() => showTip(code, null));
}
function renderChips() {
  const box = $('#chips'); box.innerHTML = '';
  st.pins.forEach((c, i) => {
    const s = document.createElement('span');
    s.className = 'chip'; s.style.borderColor = PINC[i]; s.style.color = PINC[i];
    s.innerHTML = '<span></span><button aria-label="x">×</button>';
    s.firstChild.textContent = rname(c);
    s.firstChild.style.cursor = 'pointer';
    s.firstChild.onclick = () => { if ((c.length === 4 ? 2 : 1) !== st.level) setLevel(c.length === 4 ? 2 : 1); focusTile(c, true); };
    s.lastChild.onclick = () => togglePin(c);
    box.appendChild(s);
  });
  $('#tray').classList.toggle('has', st.pins.length > 0);
}
function latestIdx(ind, code, upto = st.yi) {
  const a = D.v[ind]?.[code]; if (!a) return -1;
  for (let i = Math.min(upto, a.length - 1); i >= 0; i--) if (a[i] != null) return i;
  for (let i = upto + 1; i < a.length; i++) if (a[i] != null) return i;
  return -1;
}
function renderCharts() {
  renderChips();
  if (!st.pins.length) return;
  // radar: z-score vs riket using the spread across regions of the same level
  const rad = $('#radar'); rad.innerHTML = '';
  const cx = 150, cy = 112, RM = 80, N = RADAR.length;
  const ang = (i) => -Math.PI / 2 + (i / N) * 2 * Math.PI;
  const P = (i, z) => { const r = ((Math.max(-2.5, Math.min(2.5, z)) + 2.5) / 5) * RM; return [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))]; };
  for (const z of [-2, -1, 0, 1, 2]) {
    el('polygon', { points: RADAR.map((_, i) => P(i, z).join(',')).join(' '), fill: 'none', stroke: z === 0 ? '#ffd166' : '#26385a', 'stroke-dasharray': z === 0 ? '4 3' : '', 'stroke-width': z === 0 ? 1.2 : 0.8 }, rad);
  }
  RADAR.forEach((id, i) => {
    const [x, y] = P(i, 2.5);
    el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: '#26385a', 'stroke-width': 0.8 }, rad);
    const [lx, ly] = P(i, 3.3);
    const tx = el('text', { x: lx, y: ly, 'text-anchor': Math.abs(lx - cx) < 10 ? 'middle' : lx > cx ? 'start' : 'end', 'dominant-baseline': 'middle' }, rad);
    tx.textContent = shortInd(INDM[id]);
  });
  const sdCache = {};
  const zOf = (id, code) => {
    const lv = code.length === 4 ? 2 : 1;
    const yi = latestIdx(id, code);
    if (yi < 0) return null;
    const key = id + lv + yi;
    if (!sdCache[key]) {
      const xs = codesOf(lv).map((c) => D.v[id]?.[c]?.[yi]).filter((x) => x != null);
      const m = xs.reduce((a, b) => a + b, 0) / xs.length;
      sdCache[key] = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length) || 1;
    }
    const v = D.v[id][code][yi], r = D.v[id]['00']?.[yi];
    return r == null ? null : (v - r) / sdCache[key];
  };
  st.pins.forEach((code, pi) => {
    const pts = RADAR.map((id, i) => { const z = zOf(id, code); return P(i, z ?? 0); });
    el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: PINC[pi], 'fill-opacity': 0.13, stroke: PINC[pi], 'stroke-width': 1.8 }, rad);
    pts.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.2, fill: PINC[pi] }, rad));
  });
  const lg = el('text', { x: cx, y: cy + RM + 30, 'text-anchor': 'middle', fill: '#ffd166' }, rad);
  lg.textContent = `– – ${t('riket')} (z = 0)`;

  // line chart for the current indicator (or bars for live layers)
  const d = INDM[st.ind];
  const ln = $('#line'); ln.innerHTML = '';
  $('#lineTitle').textContent = `${iname(d)} (${unitTxt(d)})`;
  const W = 560, H = 220, L = 52, Rr = 100, Tp = 12, B = 26;
  if (isLive(d)) {
    const vals = st.pins.map((c) => value(d.id, c));
    const mx = Math.max(1e-9, ...vals.map((v) => Math.abs(v ?? 0)));
    st.pins.forEach((c, i) => {
      const y = Tp + i * 44, v = vals[i];
      el('rect', { x: 150, y, width: v == null ? 0 : (Math.abs(v) / mx) * 300, height: 26, rx: 4, fill: PINC[i] }, ln);
      const a = el('text', { x: 144, y: y + 17, 'text-anchor': 'end' }, ln); a.textContent = rname(c);
      const b = el('text', { x: 156 + (v == null ? 0 : (Math.abs(v) / mx) * 300), y: y + 17, fill: '#e8eef8' }, ln); b.textContent = `${fmt(v, d.dec)} ${d.unit}`;
    });
    return;
  }
  const series = [...st.pins.map((c, i) => ({ c, col: PINC[i], a: D.v[d.id]?.[c] || [] })), { c: '00', col: '#ffd166', a: D.v[d.id]?.['00'] || [], dash: true }];
  const idx = D.years.map((_, i) => i).filter((i) => series.some((s) => s.a[i] != null));
  if (!idx.length) { const tx = el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle' }, ln); tx.textContent = t('nodata'); return; }
  const all = series.flatMap((s) => idx.map((i) => s.a[i]).filter((v) => v != null));
  let lo = Math.min(...all), hi = Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const X = (i) => L + ((i - idx[0]) / Math.max(1, idx[idx.length - 1] - idx[0])) * (W - L - Rr);
  const Y = (v) => Tp + (1 - (v - lo) / (hi - lo)) * (H - Tp - B);
  for (let k = 0; k <= 4; k++) {
    const v = lo + ((hi - lo) * k) / 4, y = Y(v);
    el('line', { x1: L, x2: W - Rr, y1: y, y2: y, stroke: '#1f2e4b' }, ln);
    const tx = el('text', { x: L - 6, y: y + 3, 'text-anchor': 'end' }, ln); tx.textContent = fmt(v, Math.abs(hi - lo) < 10 ? 1 : 0);
  }
  for (const i of idx) { const tx = el('text', { x: X(i), y: H - 8, 'text-anchor': 'middle' }, ln); tx.textContent = String(D.years[i]).slice(2); }
  el('line', { x1: X(st.yi), x2: X(st.yi), y1: Tp, y2: H - B, stroke: '#ffd16655', 'stroke-width': 6 }, ln);
  for (const s of series) {
    const pts = idx.filter((i) => s.a[i] != null).map((i) => [X(i), Y(s.a[i])]);
    if (!pts.length) continue;
    el('polyline', { points: pts.map((p) => p.join(',')).join(' '), fill: 'none', stroke: s.col, 'stroke-width': s.dash ? 1.5 : 2.2, 'stroke-dasharray': s.dash ? '5 4' : '' }, ln);
    pts.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.2, fill: s.col }, ln));
    const [ex, ey] = pts[pts.length - 1];
    const tx = el('text', { x: ex + 6, y: ey + 3, fill: s.col }, ln);
    tx.textContent = (s.c === '00' ? t('riket') : rname(s.c)).slice(0, 16);
  }
}
const shortInd = (d) => ({
  popchg: { sv: 'Bef.förändr.', en: 'Pop. change', ko: '인구증감' }, old65: { sv: '65+', en: '65+', ko: '고령화' },
  births: { sv: 'Födda', en: 'Births', ko: '출생률' }, netmig: { sv: 'Flyttnetto', en: 'Net migr.', ko: '순이동' },
  emp: { sv: 'Syssels.', en: 'Employment', ko: '고용률' }, unemp: { sv: 'Arbetslösa', en: 'Unemploym.', ko: '실업률' },
  income: { sv: 'Inkomst', en: 'Income', ko: '중위소득' }, tax: { sv: 'Skatt', en: 'Tax', ko: '세율' },
  house: { sv: 'Huspris', en: 'House price', ko: '주택가격' }, edu: { sv: 'Högutb.', en: 'Tertiary', ko: '고등교육' },
})[d.id]?.[st.lang] || iname(d);

// ------------------------------------------------------------------ side panels
function renderTabs() {
  const box = $('#catTabs'); box.innerHTML = '';
  for (const c of CATS) {
    const b = document.createElement('button');
    b.textContent = c === 'live' ? t('live') : t(c);
    b.className = (c === st.cat ? 'on ' : '') + (c === 'live' ? 'live' : '');
    b.onclick = () => { st.cat = c; renderTabs(); renderIndList(); };
    box.appendChild(b);
  }
}
let kbIdx = -1;
function renderIndList() {
  const q = $('#indSearch').value.trim().toLowerCase();
  const ul = $('#indList'); ul.innerHTML = '';
  const list = IND.filter((d) => (q ? [d.sv, d.en, d.ko, d.id, d.tab || '', d.src || ''].join(' ').toLowerCase().includes(q) : d.cat === st.cat));
  list.forEach((d, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.className = (d.id === st.ind ? 'on' : '') + (i === kbIdx ? ' kb' : '');
    li.innerHTML = '<span></span><small></small>';
    li.firstChild.textContent = iname(d);
    li.lastChild.textContent = (st.lang !== 'sv' ? d.sv + ' · ' : '') + (d.tab ? 'SCB ' + d.tab : d.src) + (d.kOnly ? ' · ' + t('kommuner') : '');
    li.onclick = () => selectInd(d.id);
    ul.appendChild(li);
  });
  return list;
}
$('#indSearch').addEventListener('input', () => { kbIdx = -1; renderIndList(); });
$('#indSearch').addEventListener('keydown', (e) => {
  const list = renderIndList();
  if (e.key === 'ArrowDown') { kbIdx = Math.min(list.length - 1, kbIdx + 1); renderIndList(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { kbIdx = Math.max(0, kbIdx - 1); renderIndList(); e.preventDefault(); }
  else if (e.key === 'Enter' && list.length) { selectInd(list[Math.max(0, kbIdx)].id); $('#indSearch').value = ''; kbIdx = -1; renderIndList(); }
});
function selectInd(id) {
  st.ind = id; st.cat = INDM[id].cat;
  const d = INDM[id];
  if (!isLive(d)) {
    const ys = yearsWithData(id);
    if (!ys.includes(st.yi)) st.yi = ys.filter((i) => i <= st.yi).pop() ?? ys[ys.length - 1];
  }
  savePrefs(); renderTabs(); renderIndList(); syncYear(); paint();
}
function renderInfo() {
  const d = INDM[st.ind];
  const ys = yearsWithData(d.id);
  const span = ys.length ? `${D.years[ys[0]]}–${D.years[ys[ys.length - 1]]}` : '';
  $('#indInfo').innerHTML = `<b></b><br>${d.tab ? 'SCB ' + d.tab + ' · ' + esc(d.sv) : esc(d.src) + ' · ' + esc(t('liveNoYear'))}${span ? ' · ' + span : ''}${d.kOnly && st.level === 1 ? ' · ' + esc(t('kommuner')) + ' only' : ''}`;
  $('#indInfo b').textContent = `${iname(d)} (${unitTxt(d)})`;
}
function renderLegend() {
  const d = INDM[st.ind], box = $('#legend');
  const labs = [scale.min, ...scale.breaks, scale.max];
  box.innerHTML = `<div class="bar">${scale.colors.map((c) => `<span style="background:${c}"></span>`).join('')}</div>`
    + `<div class="lab">${(d.breaks ? ['', ...scale.breaks, ''] : labs).map((v) => `<span>${v === '' ? '' : fmt(v, d.dec > 1 ? 1 : d.dec)}</span>`).join('')}</div>`
    + `<div class="nodata"><i></i> ${esc(t('nodata'))} · ${esc(st.classing === 'jenks' && !d.breaks ? t('jenks') : d.breaks ? 'fixed' : t('quantile'))}</div>`;
}
function renderRanking() {
  const d = INDM[st.ind];
  const vals = valuesNow().sort((a, b) => (st.rank === 'top' ? b[1] - a[1] : a[1] - b[1]));
  const list = vals.slice(0, 10);
  const mx = Math.max(...vals.map(([, v]) => Math.abs(v)), 1e-9);
  const ol = $('#rankList'); ol.innerHTML = '';
  list.forEach(([c, v], i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="n">${st.rank === 'top' ? i + 1 : vals.length - i}</span><span class="nm"></span><span class="v">${fmt(v, d.dec)}</span><span class="bar"><i style="width:${((Math.abs(v) / mx) * 100).toFixed(1)}%;background:${scale.color(v)}"></i></span>`;
    li.querySelector('.nm').textContent = st.level === 1 ? shortLan(rname(c)) : rname(c);
    li.onclick = () => focusTile(c, true);
    ol.appendChild(li);
  });
  const rb = $('#riketBox');
  if (isLive(d)) {
    const counts = [0, 0, 0, 0]; let au = 0;
    for (const c of Object.keys(tiles)) { const s = liveStatus(c); counts[s.lvl]++; if (s.aurora) au++; }
    rb.innerHTML = `${esc(t('alerts'))}:<br>${[1, 2, 3].map((l) => `<span style="color:${LVC[l]}">●</span> ${esc(t('lv')[l])} <b>${counts[l]}</b>`).join(' · ')}<br><span style="color:#3ee6a0">✦</span> ${esc(t('aurora'))} <b>${au}</b>`;
  } else {
    const r = value(st.ind, '00');
    const xs = vals.map(([, v]) => v).sort((a, b) => a - b);
    const med = xs.length ? xs[Math.floor(xs.length / 2)] : null;
    rb.innerHTML = `${esc(t('riket'))}: <b>${fmt(r, d.dec)}</b> ${esc(unitTxt(d))}<br>${esc(t('median'))} (${esc(st.level === 2 ? t('kommuner') : t('lan'))}): <b>${fmt(med, d.dec)}</b>`;
  }
}
$$('#rankSeg button').forEach((b) => (b.onclick = () => { st.rank = b.dataset.rank; $$('#rankSeg button').forEach((x) => x.classList.toggle('on', x === b)); renderRanking(); }));

// year slider + play
const slider = $('#yearSlider');
slider.max = D.years.length - 1;
$('#yearTicks').innerHTML = D.years.map((y, i) => `<span>${i % 2 === 0 || i === D.years.length - 1 ? String(y).slice(2) : ''}</span>`).join('');
function syncYear() {
  const live = isLive(INDM[st.ind]);
  $('.year').classList.toggle('disabled', live);
  slider.value = st.yi;
  const has = yearsWithData(st.ind).includes(st.yi);
  $('#yearOut').textContent = live ? t('now') : D.years[st.yi] + (has ? '' : ' · ' + t('nodata'));
}
slider.addEventListener('input', () => { st.yi = +slider.value; syncYear(); paint(); if (st.focus && !tip.hidden) showTip(st.focus, null); });
$('#playBtn').onclick = () => {
  if (st.playing) { clearInterval(st.playing); st.playing = null; $('#playBtn').textContent = '▶'; return; }
  const ys = yearsWithData(st.ind); if (ys.length < 2) return;
  $('#playBtn').textContent = '❚❚';
  let k = ys.indexOf(st.yi); if (k < 0 || k === ys.length - 1) k = -1;
  st.playing = setInterval(() => {
    k++;
    if (k >= ys.length) { clearInterval(st.playing); st.playing = null; $('#playBtn').textContent = '▶'; return; }
    st.yi = ys[k]; syncYear(); paint();
  }, 900);
};

// level / language / palette / classing
function setLevel(lv) {
  st.level = lv; st.focus = null; hideTip(); savePrefs();
  $$('#levelSeg button').forEach((b) => b.classList.toggle('on', +b.dataset.level === lv));
  buildMap(); renderInfo();
}
$$('#levelSeg button').forEach((b) => (b.onclick = () => setLevel(+b.dataset.level)));
$$('#langSeg button').forEach((b) => (b.onclick = () => { st.lang = b.dataset.lang; savePrefs(); applyLang(); }));
$('#palette').onchange = (e) => { st.palette = e.target.value; savePrefs(); paint(); };
$('#classing').onchange = (e) => { st.classing = e.target.value; savePrefs(); paint(); };
$('#badgeToggle').onchange = (e) => { st.badges = e.target.checked; savePrefs(); paintBadges(); };
$('#liveRefresh').onclick = () => loadLive(true);
$('#locBtn').onclick = locateMe;
function applyLang() {
  document.documentElement.lang = st.lang;
  $$('[data-i18n]').forEach((e) => (e.textContent = t(e.dataset.i18n)));
  $$('[data-i18n-ph]').forEach((e) => (e.placeholder = t(e.dataset.i18nPh)));
  $$('[data-i18n-title]').forEach((e) => (e.title = t(e.dataset.i18nTitle)));
  $$('#langSeg button').forEach((b) => b.classList.toggle('on', b.dataset.lang === st.lang));
  $('#builtOut').textContent = `${t('built')} ${D.built}`;
  renderTabs(); renderIndList(); renderSources(); syncYear();
  if (svg.querySelector('.tile')) paint();
}

// ------------------------------------------------------------------ export
$$('.exp button').forEach((b) => (b.onclick = () => exportData(b.dataset.exp)));
function exportData(kind) {
  const d = INDM[st.ind], codes = codesOf(st.level).sort();
  const live = isLive(d);
  const ys = live ? [] : yearsWithData(d.id);
  const rows = codes.map((c) => ({
    code: c, name: rname(c), level: st.level === 2 ? 'kommun' : 'lan', lan: c.slice(0, 2),
    values: live ? { now: value(d.id, c) } : Object.fromEntries(ys.map((i) => [D.years[i], D.v[d.id]?.[c]?.[i] ?? null])),
    ...(live ? { status: t('lv')[liveStatus(c).lvl] } : {}),
  }));
  const meta = { indicator: d.id, name_sv: d.sv, name: iname(d), unit: d.unit, source: d.tab ? 'SCB ' + d.tab + ' (PxWebApi v2)' : d.src, note: 'Källa: SCB — bearbetad data', exported: new Date().toISOString() };
  let text, mime;
  if (kind === 'json') { text = JSON.stringify({ meta, regions: rows }, null, 1); mime = 'application/json'; }
  else if (kind === 'csv') {
    const cols = live ? ['now', 'status'] : ys.map((i) => String(D.years[i]));
    const q = (s) => /[",\n;]/.test(String(s)) ? `"${String(s).replace(/"/g, '""')}"` : String(s);
    text = ['code,name,level,lan,' + cols.join(','), ...rows.map((r) => [r.code, r.name, r.level, r.lan, ...(live ? [r.values.now ?? '', r.status] : cols.map((y) => r.values[y] ?? ''))].map(q).join(','))].join('\n');
    text = `# ${meta.name_sv} (${d.unit}) — ${meta.source}\n` + text;
    mime = 'text/csv';
  } else {
    const s = (v) => JSON.stringify(String(v));
    const out = ['[meta]', ...Object.entries(meta).map(([k, v]) => `${k} = ${s(v)}`), ''];
    for (const r of rows) {
      out.push('[[region]]', `code = ${s(r.code)}`, `name = ${s(r.name)}`, `level = ${s(r.level)}`, `lan = ${s(r.lan)}`);
      if (r.status) out.push(`status = ${s(r.status)}`);
      const kv = Object.entries(r.values).filter(([, v]) => v != null).map(([k, v]) => `"${k}" = ${v}`);
      out.push(`values = { ${kv.join(', ')} }`, '');
    }
    text = out.join('\n'); mime = 'application/toml';
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  a.download = `hexsverige_${d.id}_${st.level === 2 ? 'kommun' : 'lan'}${live ? '_live' : ''}.${kind}`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
window.__hexse = { st, exportData, paint, setLevel, selectInd, focusTile, togglePin, loadLive };

// ------------------------------------------------------------------ boot
$('#palette').value = st.palette; $('#classing').value = st.classing; $('#badgeToggle').checked = st.badges;
$$('#levelSeg button').forEach((b) => b.classList.toggle('on', +b.dataset.level === st.level));
if (!yearsWithData(st.ind).includes(st.yi) && !isLive(INDM[st.ind])) st.yi = yearsWithData(st.ind).pop();
applyLang();
buildMap();
renderSources();
loadLive();
setInterval(() => { if (!document.hidden) loadLive(); }, 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadLive(); });
window.addEventListener('resize', () => applyView());
})();
