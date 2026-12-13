/* Evolui — núcleo: utilidades, dados, armazenamento e motores dos especialistas */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const gid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const fmtD = (k, o = {day: 'numeric', month: 'short'}) => { try { return new Intl.DateTimeFormat('pt-PT', o).format(parseKey(k)); } catch { return k; } };
const nf = new Intl.NumberFormat('pt-PT', {maximumFractionDigits: 1});
const r1 = x => Math.round(x * 10) / 10;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WD = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
const todayWd = () => ((new Date().getDay() + 6) % 7) + 1;
const fmtSec = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;

/* ---------- dados dos especialistas ---------- */
let D = null, EX = [], EXM = {}, FOODS = {}, RECIPES = [], RECM = {}, AS = null, CO = null, PR = null, NU = null;
async function loadData() {
  if (window.EVOLUI_DATA) D = window.EVOLUI_DATA;
  else {
    const get = n => fetch(`data/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
    const [trainer, nutrition, assessment, coach] = await Promise.all(['trainer', 'nutrition', 'assessment', 'coach'].map(get));
    D = {trainer, nutrition, assessment, coach};
  }
  EX = D.trainer.exercises; EX.forEach(e => EXM[e.id] = e); PR = D.trainer.programs;
  NU = D.nutrition; NU.foods.forEach(f => FOODS[f.id] = f); RECIPES = NU.recipes; RECIPES.forEach(r => RECM[r.id] = r);
  AS = D.assessment; CO = D.coach;
}
const imgSrc = p => (window.EVOLUI_IMG && window.EVOLUI_IMG[p]) || p;

/* ---------- vocabulário ---------- */
const GOALS = [
  ['Perder gordura', 'Baixar a percentagem de gordura e a cintura, mantendo o músculo.', 'flame'],
  ['Ganhar massa muscular', 'Ficar mais forte e com mais músculo.', 'muscle'],
  ['Tonificar e manter', 'Definir o corpo e manter o peso.', 'spark'],
  ['Ganhar condição física', 'Mais fôlego, energia e resistência.', 'heart']];
const goalList = P => (P.goals && P.goals.length) ? P.goals : (P.goal ? [P.goal] : []);
const hasGoal = (P, g) => goalList(P).includes(g);
const LEVEL_OPTS = [['Iniciante', 0, 'Nunca treinei ou treino há menos de 3 meses'], ['Intermédio', 6, 'Treino com alguma regularidade há 3 a 12 meses'], ['Avançado', 18, 'Treino com regularidade há mais de 1 ano']];
const PLACES = [['Em casa (halteres)', 'casa_halteres', 'Halteres, uma cadeira ou banco'], ['Em casa (sem material)', 'casa_sem', 'Só o peso do corpo'], ['Ginásio', 'ginasio', 'Máquinas, barras e halteres']];
const PLACE_KEY = Object.fromEntries(PLACES.map(p => [p[0], p[1]]));
const LIMITS = [['joelho', 'Joelhos'], ['costas', 'Costas / lombar'], ['ombro', 'Ombros'], ['punho', 'Punhos'], ['anca', 'Anca']];
const DIETS = [['Como de tudo', 'Carne, peixe, ovos e lacticínios'], ['Vegetariano', 'Sem carne nem peixe'], ['Vegano', 'Nada de origem animal']];
const INTOL = [['lact', 'Lactose'], ['glut', 'Glúten'], ['egg', 'Ovo'], ['nuts', 'Frutos secos'], ['fish', 'Peixe'], ['shellfish', 'Marisco'], ['soy', 'Soja']];
const FOOD_GROUPS_FIXED = [
  ['Carne', ['peito_frango', 'coxa_frango', 'peito_peru', 'pato', 'carne_vaca_magra', 'carne_picada_magra', 'lombo_porco', 'chourico', 'fiambre_peru']],
  ['Peixe e marisco', ['pescada', 'bacalhau_demolhado', 'salmao', 'dourada', 'sardinha', 'carapau', 'atum_lata', 'polvo', 'ameijoa']],
  ['Ovos', ['ovo', 'clara_ovo']],
  ['Leite e iogurtes', ['leite_meio_gordo', 'leite_magro', 'iogurte_natural', 'iogurte_magro', 'iogurte_grego_magro', 'kefir', 'iogurte_soja', 'bebida_soja', 'bebida_amendoa', 'bebida_aveia']],
  ['Queijos', ['queijo_fresco_magro', 'requeijao', 'queijo_flamengo_light', 'queijo_feta', 'mozzarella_light']]];
const FOOD_GROUP_NAMES = {hidratos: 'Pão, cereais, arroz, massa e batata', leguminosas: 'Leguminosas e tofu', legumes: 'Legumes', fruta: 'Fruta', gordura: 'Frutos secos, azeite e gorduras', outros: 'Outros'};
function foodGroups() {
  const fixed = new Set(FOOD_GROUPS_FIXED.flatMap(g => g[1])), out = FOOD_GROUPS_FIXED.map(([t, ids]) => [t, ids.filter(id => FOODS[id])]);
  for (const [k, t] of Object.entries(FOOD_GROUP_NAMES)) out.push([t, NU.foods.filter(f => !fixed.has(f.id) && f.id !== 'whey' && (f.group === k || (k === 'leguminosas' && f.id === 'tofu'))).map(f => f.id)]);
  return out.filter(g => g[1].length);
}
const foodShort = id => (FOODS[id]?.name || id).replace(/ \((cru|crua|crus|cruas|cozido|escorrido|congeladas|congelados|secas|parte edível|lata|polpa|miolo|pó)[^)]*\)/gi, '');
const LIKES = [['frango', 'Frango e peru'], ['carne', 'Carne'], ['peixe', 'Peixe'], ['ovos', 'Ovos'], ['laticinios', 'Iogurte e queijo'], ['aveia', 'Aveia'], ['pao', 'Pão'], ['arroz', 'Arroz'], ['massa', 'Massa'], ['batata', 'Batata'], ['leguminosas', 'Grão e feijão'], ['legumes', 'Legumes'], ['fruta', 'Fruta'], ['sopa', 'Sopa'], ['tofu', 'Tofu']];
const LVL = {Iniciante: 1, 'Intermédio': 2, 'Avançado': 3};
const LVL_NAME = ['Iniciante', 'Intermédio', 'Avançado'];
const CAT_NAME = {pa: 'Pequeno-almoço', lanche: 'Lanche', prato: 'Almoço e jantar', ceia: 'Ceia'};
const GROUP_NAME = {peito: 'Peito', costas: 'Costas', ombro: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', quad: 'Pernas (quadríceps)', post: 'Glúteos e posteriores', core: 'Core', cardio: 'Cardio', mobilidade: 'Mobilidade'};
const TEAM = {
  aval: {name: 'Avaliador físico', short: 'Avaliador', color: '#5AB0FF', icon: 'ruler', does: 'Mede o ponto de partida e a evolução de 15 em 15 dias.'},
  nutri: {name: 'Nutricionista', short: 'Nutrição', color: '#3DDC97', icon: 'leaf', does: 'Calcula as tuas calorias e monta as refeições com quantidades.'},
  pt: {name: 'Personal trainer', short: 'Treino', color: '#FF6A3D', icon: 'dumbbell', does: 'Escolhe os exercícios, as séries e a progressão.'},
  coach: {name: 'Coach de hábitos', short: 'Coach', color: '#C792FF', icon: 'spark', does: 'Ajuda-te com sono, água, passos e motivação.'}
};

/* ---------- armazenamento local e perfis ---------- */
const PK = 'evolui.perfis', keyOf = id => 'evolui.p.' + id;
function blank() {
  return {v: 3, updatedAt: 0, onboarded: false, step: 0,
    profile: {name: '', sex: '', age: null, height: null, weight: null, goal: '', level: '', trainMonths: 0, place: '', days: 3, minutes: 30, limits: [], screening: {}, flagged: false,
      diet: 'Como de tudo', mealsPerDay: 5, supps: false, suppsTaken: [], intol: [], likes: [], dislikes: '', evalEvery: 14, nextEval: '', kcalAdj: 0, deloadUntil: '', lowImpact: false, startDate: ''},
    targets: null, days: [], meals: [], mealLog: {}, habits: {}, shopping: [], sessions: [], active: null, measures: [], reports: [], walks: []};
}
function normalize(o) { const b = blank(); const s = Object.assign(b, o || {}); s.profile = Object.assign(blank().profile, (o || {}).profile || {}); return s; }
let profiles = null;
try { profiles = JSON.parse(localStorage.getItem(PK) || 'null'); } catch {}
function saveProfiles() { try { localStorage.setItem(PK, JSON.stringify(profiles)); } catch {} }
if (!profiles || !Array.isArray(profiles.list)) { profiles = {list: [], cur: null}; }
function loadProfile(id) { let o = null; try { o = JSON.parse(localStorage.getItem(keyOf(id)) || 'null'); } catch {} return o ? normalize(o) : blank(); }
let S = profiles.cur ? loadProfile(profiles.cur) : blank();
function save() {
  if (!profiles.cur) return;
  S.updatedAt = Date.now(); if (S.sessions.length > 500) S.sessions = S.sessions.slice(-500);
  try { localStorage.setItem(keyOf(profiles.cur), JSON.stringify(S)); } catch { toast('Sem espaço no telemóvel. Guarda uma cópia e apaga dados antigos.'); }
  const p = profiles.list.find(x => x.id === profiles.cur); if (p && p.name !== S.profile.name) { p.name = S.profile.name; saveProfiles(); }
}
function newProfileId() { const id = gid(); profiles.list.push({id, name: ''}); profiles.cur = id; saveProfiles(); S = blank(); return id; }

/* PIN */
async function hashPin(pin, salt) {
  const data = new TextEncoder().encode(salt + ':' + pin);
  try { const b = await crypto.subtle.digest('SHA-256', data); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch { let h = 7; for (const c of salt + ':' + pin) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h; }
}
let unlocked = null; try { unlocked = sessionStorage.getItem('evolui.unlocked'); } catch {}
function setUnlocked(id) { unlocked = id; try { id ? sessionStorage.setItem('evolui.unlocked', id) : sessionStorage.removeItem('evolui.unlocked'); } catch {} }
async function setPin(id, pin) { const p = profiles.list.find(x => x.id === id); p.salt = gid() + gid(); p.pin = await hashPin(pin, p.salt); saveProfiles(); }
const curProfile = () => profiles.list.find(x => x.id === profiles.cur);

/* fotos de progresso (IndexedDB, por perfil) */
let photos = [], photosLoaded = false;
function idb() { return new Promise((res, rej) => { try { const r = indexedDB.open('evolui', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', {keyPath: 'id'}); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); }
async function idbAll() { const d = await idb(); return new Promise(res => { const q = d.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); }
async function idbPut(rec) { const d = await idb(); return new Promise(res => { const t = d.transaction('photos', 'readwrite'); t.objectStore('photos').put(rec); t.oncomplete = res; t.onerror = res; }); }
async function idbDel(id) { const d = await idb(); return new Promise(res => { const t = d.transaction('photos', 'readwrite'); t.objectStore('photos').delete(id); t.oncomplete = res; t.onerror = res; }); }
async function loadPhotos() { let l = []; try { l = await idbAll(); } catch {} photos = l.filter(p => p.pid === profiles.cur).sort((a, b) => a.date.localeCompare(b.date)); photosLoaded = true; }
function shrink(file) {
  return new Promise((res, rej) => { const url = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .8)); };
    im.onerror = () => rej(new Error('img')); im.src = url; });
}

/* ---------- AVALIADOR ---------- */
const band = (bands, v) => { let lab = bands[0][1]; for (const [m, l] of bands) if (v >= m) lab = l; return lab; };
function bodyFat(P, m) {
  const h = +P.height, w = +m.cintura, n = +m.pescoco, hip = +m.anca;
  if (!h || !w || !n) return null;
  let v;
  if (P.sex === 'Mulher') { if (!hip || w + hip - n <= 0) return null; v = 495 / (1.29579 - 0.35004 * Math.log10(w + hip - n) + 0.221 * Math.log10(h)) - 450; }
  else { if (w - n <= 0) return null; v = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450; }
  return isFinite(v) && v > 2 && v < 70 ? r1(v) : null;
}
function testDef(id) { return AS.tests.find(t => t.id === id); }
function classifyTest(id, v, P) {
  const t = testDef(id); if (!t || v == null || v === '' || isNaN(v)) return null;
  const arr = t.norms[P.sex] || t.norms.Homem; const age = +P.age || 30;
  const n = arr.find(x => age >= x.age_min && age <= (x.age_max ?? 200)) || (age < arr[0].age_min ? arr[0] : arr[arr.length - 1]);
  const label = band(n.bands, +v); return {label, score: t.score_map[label] || 3};
}
function testsScore(m, P) { const sc = Object.entries(m.tests || {}).map(([id, v]) => classifyTest(id, v, P)).filter(Boolean).map(x => x.score); return sc.length ? {avg: sc.reduce((a, b) => a + b, 0) / sc.length, n: sc.length} : null; }
function metricsOf(m, P) {
  const h = +P.height, w = +m.peso || +P.weight;
  const bmi = h && w ? r1(w / Math.pow(h / 100, 2)) : null;
  const whr = h && m.cintura ? Math.round(m.cintura / h * 100) / 100 : null;
  const bf = bodyFat(P, m);
  const F = AS.formulas;
  return {peso: w, bmi, bmiBand: bmi ? band(F.bmi.bands, bmi) : null, whr, whrBand: whr ? band(F.waist_height_ratio.bands, whr) : null,
    waistBand: m.cintura ? band(F.waist_risk[P.sex] || F.waist_risk.Homem, +m.cintura) : null, bf, bfBand: bf ? band(F.body_fat_bands[P.sex] || F.body_fat_bands.Homem, bf) : null,
    tests: testsScore(m, P)};
}
function levelFrom(P, m) {
  let lv = LVL[P.level] || 1;
  const ts = m && testsScore(m, P);
  if (ts && ts.n >= 3) lv = ts.avg > 3.7 ? 3 : ts.avg >= 2.5 ? 2 : 1;
  if (P.flagged || (+P.trainMonths || 0) < 3) lv = Math.min(lv, 1);
  else if ((+P.trainMonths || 0) < 12) lv = Math.min(lv, 2);
  return LVL_NAME[lv - 1];
}

/* ---------- NUTRICIONISTA ---------- */
function calcTargets(P) {
  const F = AS.formulas, w = +P.weight || 70, h = +P.height || 170, a = +P.age || 35;
  const bmr = 10 * w + 6.25 * h - 5 * a + (P.sex === 'Mulher' ? -161 : 5);
  const tdee = bmr * (F.activity_factors[String(P.days)] || 1.45);
  const adj = Math.max(-0.15, F.goal_adjust[P.goal] ?? 0);   // défice moderado: nunca mais de 15%
  const base = tdee * (1 + adj) + (+P.kcalAdj || 0);
  const kcal = Math.max(F.min_kcal[P.sex] || 1500, Math.round(bmr / 10) * 10, Math.round(base / 10) * 10);   // nunca abaixo do metabolismo basal
  const bmi = w / Math.pow(h / 100, 2), refW = bmi > 30 ? 25 * Math.pow(h / 100, 2) : w;
  const ms = NU.rules.macro_split[P.goal] || NU.rules.macro_split['Tonificar e manter'];
  const prot = Math.round(refW * ms.prot_g_per_kg), fat = Math.round(kcal * ms.fat_pct / 9), carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const free = Math.round(kcal * 0.08 / 10) * 10;
  return {kcal, prot, fat, carb, free, bmr: Math.round(bmr), tdee: Math.round(tdee), bmi: r1(bmi), water: r1(w * 0.035)};
}
function dislikeWords(P) { return String(P.dislikes || '').toLowerCase().split(/[,;\n]| e /).map(s => s.trim()).filter(s => s.length >= 3); }
function recipeOK(r, P) {
  if ((r.allergens || []).some(a => (P.intol || []).includes(a))) return false;
  if (P.diet === 'Vegetariano' && !r.diet.includes('vegetariano')) return false;
  if (P.diet === 'Vegano' && !r.diet.includes('vegano')) return false;
  if ((P.foodNo || []).length && r.ingredients.some(i => P.foodNo.includes(i.food))) return false;
  const dw = dislikeWords(P); if (!dw.length) return true;
  const txt = (r.name + ' ' + r.ingredients.map(i => FOODS[i.food]?.name || i.food).join(' ')).toLowerCase();
  return !dw.some(d => txt.includes(d));
}
function scaleRecipe(r, target, keep = {}) {
  const f = target ? clamp(target / r.kcal, .6, 1.8) : 1;
  let kcal = 0, prot = 0, carb = 0, fat = 0;
  const ingredients = r.ingredients.map(i => {
    const fd = FOODS[i.food] || {name: i.food, kcal: 0, prot: 0, carb: 0, fat: 0};
    let g = i.g * f, qty;
    if (i.display === 'q.b.') { qty = 'q.b.'; g = i.g; }
    else if (fd.unit_g && /un|fatia|pão|lata|iogurte|pacote|clara|dose/i.test(i.display)) {
      const whole = fd.group !== 'fruta' && fd.group !== 'gordura' && fd.unit_name !== 'pão';
      const u = whole ? Math.max(1, Math.round(g / fd.unit_g)) : Math.max(.5, Math.round(g / fd.unit_g * 2) / 2); g = u * fd.unit_g;
      const un = fd.unit_name || 'un', pl = u > 1 ? ({fatia: 'fatias', 'pão': 'pães', clara: 'claras', lata: 'latas', dose: 'doses'}[un] || un) : un;
      qty = `${frac(u)} ${pl} (${Math.round(g)} g)`; }
    else { g = Math.max(5, Math.round(g / 5) * 5); qty = /ml/.test(i.display) ? `${g} ml` : `${g} g`; }
    const home = qty === 'q.b.' || /\(\d+ g\)/.test(qty) && !HOME[i.food] ? '' : homeMeasure(i.food, g);
    kcal += fd.kcal * g / 100; prot += fd.prot * g / 100; carb += fd.carb * g / 100; fat += fd.fat * g / 100;
    return {name: fd.name, qty, home, g: Math.round(g)};
  });
  return {id: keep.id || gid(), rid: r.id, cat: r.cat, name: r.name, ingredients, steps: r.steps, tips: r.tips || '', time: r.time_min,
    kcal: Math.round(kcal), prot: Math.round(prot), carb: Math.round(carb), fat: Math.round(fat), fav: !!keep.fav};
}
function buildMeals(P, T) {
  const likes = new Set(P.likes || []);
  const split = NU.rules.meal_split[String(P.mealsPerDay)] || NU.rules.meal_split['5'];
  const used = {};
  return split.map(([label, time, cat, frac], idx) => {
    let pool = RECIPES.filter(r => r.cat === cat && recipeOK(r, P));
    if (pool.length < 2) pool = RECIPES.filter(r => r.cat === cat && !(r.allergens || []).some(a => (P.intol || []).includes(a)));
    const fl = new Set(P.foodLikes || []), lw = String(P.likesText || '').toLowerCase().split(/[,;\n]| e /).map(s => s.trim()).filter(s => s.length >= 3);
    const rtxt = r => (r.name + ' ' + r.ingredients.map(i => FOODS[i.food]?.name || i.food).join(' ')).toLowerCase();
    pool = pool.map((r, i) => ({r, s: (r.likes || []).filter(l => likes.has(l)).length * 10 + r.ingredients.filter(x => fl.has(x.food)).length * 6 + lw.filter(w => rtxt(r).includes(w)).length * 6 + (r.image ? 3 : 0) - i * .01})).sort((a, b) => b.s - a.s).map(x => x.r);
    used[cat] = used[cat] || 0; const target = Math.round((T.kcal - (T.free || 0)) * frac); const n = Math.min(3, pool.length);
    const opts = []; for (let k = 0; k < n; k++) opts.push(scaleRecipe(pool[(used[cat] + k) % pool.length], target));
    used[cat] += n;
    return {id: gid(), name: label, cat, frac, kcalTarget: target, options: opts};
  });
}
function rescaleMeals() {
  const T = S.targets; S.meals.forEach(m => { if (!m.frac) return; m.kcalTarget = Math.round((T.kcal - (T.free || 0)) * m.frac);
    m.options = m.options.map(o => RECM[o.rid] ? scaleRecipe(RECM[o.rid], m.kcalTarget, o) : o); });
}


/* ---------- medidas caseiras (sem balança) ---------- */
const PALMA = [['palma da mão', 100]], LEG = [['mão-cheia', 40], ['chávena', 90]], LIQ = [['c. sopa', 15], ['copo', 200], ['chávena', 250]];
const HOME = {
  peito_frango: PALMA, coxa_frango: PALMA, peito_peru: PALMA, pato: PALMA, carne_vaca_magra: PALMA, carne_picada_magra: PALMA, lombo_porco: PALMA,
  pescada: PALMA, bacalhau_demolhado: PALMA, salmao: PALMA, dourada: PALMA, carapau: PALMA, polvo: PALMA, tofu: PALMA,
  sardinha: [['sardinha', 50, 1]], ameijoa: [['mão-cheia', 40]], chourico: [['rodela fina', 5, 1]], whey: [['medida', 30]],
  leite_meio_gordo: LIQ, leite_magro: LIQ, kefir: LIQ, bebida_soja: LIQ, bebida_amendoa: LIQ, bebida_aveia: LIQ, leite_coco_light: [['c. sopa', 15], ['chávena', 250]],
  queijo_fresco_magro: [['c. sopa', 30]], requeijao: [['c. sopa', 30]], queijo_feta: [['c. sopa (esfarelado)', 15]], mozzarella_light: [['c. sopa (ralada)', 10], ['fatia', 20]],
  aveia: [['c. sopa', 8], ['chávena', 80]], arroz: [['c. sopa (cru)', 13]], arroz_integral: [['c. sopa (cru)', 13]], massa: [['c. sopa (crua)', 10], ['chávena (crua)', 100]],
  massa_integral: [['c. sopa (crua)', 10], ['chávena (crua)', 100]], cuscuz: [['c. sopa (cru)', 12]], quinoa: [['c. sopa (crua)', 12]],
  batata: [['batata média (do tamanho de um punho)', 150]], batata_doce: [['batata-doce média', 200]],
  grao_cozido: [['c. sopa', 25], ['chávena', 165]], feijao_encarnado_cozido: [['c. sopa', 25], ['chávena', 165]], feijao_frade_cozido: [['c. sopa', 25], ['chávena', 165]],
  lentilhas_secas: [['c. sopa (secas)', 12]], ervilhas: [['c. sopa', 15], ['chávena', 140]], humus: [['c. sopa', 15]],
  azeite: [['c. chá', 4.5], ['c. sopa', 13]], manteiga: [['c. chá', 5], ['c. sopa', 14]], manteiga_amendoim: [['c. chá', 5], ['c. sopa', 16]],
  amendoas: [['amêndoa', 1.2, 1]], nozes: [['metade de noz', 2.5, 1]], sementes_chia: [['c. sopa', 10]], azeitonas: [['azeitona', 4, 1]],
  morangos: [['chávena', 150]], mirtilos: [['mão-cheia', 70], ['chávena', 140]], frutos_vermelhos: [['mão-cheia', 70], ['chávena', 140]],
  ananas: [['chávena (aos cubos)', 160]], manga: [['chávena (aos cubos)', 160]], sumo_limao: [['c. sopa', 15]],
  brocolos: LEG, espinafres: LEG, alface: LEG, pepino: LEG, pimento: LEG, courgette: LEG, cogumelos: LEG, couve: LEG, feijao_verde: LEG, abobora: LEG, alho_frances: LEG,
  cenoura: [['cenoura média', 80]], tomate: [['tomate médio', 120]], tomate_pelado: [['c. sopa', 20], ['chávena', 240]], cebola: [['cebola média', 110]], alho: [['dente', 5, 1]],
  mel: [['c. chá', 7], ['c. sopa', 21]], canela: [['c. chá', 3]], cacau_po: [['c. chá', 3], ['c. sopa', 8]], chocolate_negro: [['quadrado', 5, 1]],
  abacate: [['abacate médio', 150]], molho_soja: [['c. sopa', 15]], doce_fruta: [['c. chá', 7], ['c. sopa', 20]]
};
const COOKED = {arroz: 2.7, arroz_integral: 2.6, massa: 2.3, massa_integral: 2.3, cuscuz: 2.5, quinoa: 2.8};
const PLURAL = {'palma da mão': 'palmas da mão', 'mão-cheia': 'mãos-cheias', 'chávena': 'chávenas', 'copo': 'copos', 'fatia': 'fatias', 'medida': 'medidas', 'sardinha': 'sardinhas',
  'rodela fina': 'rodelas finas', 'amêndoa': 'amêndoas', 'metade de noz': 'metades de noz', 'azeitona': 'azeitonas', 'cenoura média': 'cenouras médias', 'tomate médio': 'tomates médios',
  'cebola média': 'cebolas médias', 'dente': 'dentes', 'quadrado': 'quadrados', 'batata-doce média': 'batatas-doces médias', 'abacate médio': 'abacates médios', 'batata média (do tamanho de um punho)': 'batatas médias (do tamanho de um punho)'};
const frac = x => { const w = Math.floor(x), h = x - w >= .5; return (w ? w : '') + (h ? '½' : '') || '0'; };
function homeMeasure(foodId, g) {
  const c = HOME[foodId]; if (!c || !g) return '';
  let best = null;
  c.forEach(([u, cg, countable], k) => { if (best) return; const n = g / cg, max = countable ? 30 : (k < c.length - 1 ? 3 : 6.5); if (n >= (countable ? .75 : .4) && n <= max) best = [u, n, countable]; });
  if (!best) { const [u, cg, countable] = c[c.length - 1]; best = [u, g / cg, countable]; }
  let [u, n, countable] = best; n = countable ? Math.max(1, Math.round(n)) : Math.max(.5, Math.round(n * 2) / 2);
  const base = u.replace(/ \(.*\)$/, ''), extra = u.slice(base.length);
  const name = n > 1 && !/^c\. /.test(u) ? (PLURAL[u] || (PLURAL[base] ? PLURAL[base] + extra : u)) : u;
  let s = `${frac(n)} ${name}`;
  if (COOKED[foodId]) { const ck = g * COOKED[foodId] / 150; s += ` ≈ ${frac(Math.max(.5, Math.round(ck * 2) / 2))} ${ck > 1.25 ? 'chávenas' : 'chávena'} depois de cozido`; }
  return s;
}

/* ---------- suplementos (opcional) ---------- */
const SUPPS = [
  {id: 'proteina', name: 'Proteína em pó (whey ou vegetal)', dose: '1 medida (cerca de 30 g de pó, 20 a 25 g de proteína)', when: 'No lanche ou depois do treino, com água ou leite.',
    why: 'Só faz falta se não chegas à tua proteína diária com comida. Com intolerância à lactose, escolhe whey isolada ou proteína vegetal (ervilha, soja).',
    fits: (P, T) => hasGoal(P, 'Ganhar massa muscular') || hasGoal(P, 'Perder gordura') || P.diet === 'Vegano'},
  {id: 'creatina', name: 'Creatina monohidratada', dose: '3 a 5 g por dia (1 colher de chá rasa)', when: 'Todos os dias, a qualquer hora, também nos dias sem treino. Não precisa de fase de carga.',
    why: 'É o suplemento com mais estudos para força e massa muscular. Pode subir 1 a 2 kg na balança por reter água no músculo; não é gordura.',
    warn: 'Não tomes se tiveres doença renal; com medicação ou doenças crónicas, fala primeiro com o médico.',
    fits: (P) => hasGoal(P, 'Ganhar massa muscular') || (LVL[P.level] || 1) >= 2 || hasGoal(P, 'Tonificar e manter')},
  {id: 'vitd', name: 'Vitamina D', dose: 'A dose deve ser indicada pelo médico, de preferência com análises.', when: 'Sobretudo de outubro a março, quando há pouco sol.',
    why: 'Em Portugal muitas pessoas têm valores baixos no inverno, sobretudo quem passa o dia dentro de portas.', fits: () => true},
  {id: 'omega3', name: 'Ómega-3 (EPA e DHA)', dose: '250 a 500 mg de EPA + DHA por dia', when: 'Com uma refeição.',
    why: 'Útil se comes peixe gordo (salmão, sardinha, carapau) menos de 2 vezes por semana. Vegetarianos e veganos: óleo de algas.',
    fits: (P) => (P.intol || []).includes('fish') || P.diet !== 'Como de tudo' || !(P.likes || []).includes('peixe')},
  {id: 'b12', name: 'Vitamina B12', dose: 'Conforme indicação do médico ou farmacêutico.', when: 'Regularmente, todas as semanas.',
    why: 'Numa alimentação vegana é indispensável: a B12 só existe de forma fiável em alimentos de origem animal.', fits: (P) => P.diet === 'Vegano', must: true},
  {id: 'cafeina', name: 'Café antes do treino', dose: '1 café expresso', when: '30 a 60 minutos antes do treino. Evita depois das 16 h para não estragar o sono.',
    why: 'Ajuda a render mais no treino. Não precisas de pré-treinos caros.', warn: 'Evita se tiveres tensão alta não controlada, arritmias ou estiveres grávida.', fits: () => true}
];
function suppList(P) { return SUPPS.filter(s => s.fits(P, S.targets)); }

/* ---------- PERSONAL TRAINER ---------- */
const WEEK = {2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6]};
function exOK(e, P) { return !(e.avoid_if || []).some(a => (P.limits || []).includes(a)); }
function exCandidates(group, P, lv) {
  const pk = PLACE_KEY[P.place] || 'casa_halteres';
  let c = EX.filter(e => e.group === group && e.places.includes(pk) && e.level <= lv);
  if (!c.length) c = EX.filter(e => e.group === group && e.places.includes(pk));
  const safe = c.filter(e => exOK(e, P)); return safe.length ? safe : c;
}
// no ginásio e em casa com halteres, dar prioridade a exercícios com equipamento (máquinas, polias, barras, halteres) em vez de peso do corpo
const eqScore = (e, P) => PLACE_KEY[P.place] !== 'casa_sem' && !e.places.includes('casa_sem') ? 1 : 0;
const gymOnly = (e, P) => PLACE_KEY[P.place] === 'ginasio' && e.places.length === 1 && e.places[0] === 'ginasio' ? 1 : 0;
function buildDays(P) {
  const nd = clamp(+P.days || 3, 2, 6), split = PR.splits[String(nd)], lv = LVL[P.level] || 1;
  const cfg = PR.goals[P.goal] || PR.goals['Tonificar e manter'];
  const mins = Object.keys(PR.exercises_per_minutes).map(Number).sort((a, b) => a - b);
  const count = PR.exercises_per_minutes[String(mins.filter(m => m <= (+P.minutes || 30)).pop() || mins[0])];
  const usage = {};
  return split.map((d, di) => {
    const dayUsed = new Set(), exs = [];
    for (const g of d.slots) {
      if (exs.length >= count) break;
      const cands = exCandidates(g, P, lv).filter(e => !dayUsed.has(e.id)); if (!cands.length) continue;
      cands.sort((a, b) => eqScore(b, P) - eqScore(a, P) || (usage[a.id] || 0) - (usage[b.id] || 0) || gymOnly(b, P) - gymOnly(a, P) || (b.images.length > 0) - (a.images.length > 0) || b.level - a.level);
      const e = cands[0]; dayUsed.add(e.id); usage[e.id] = (usage[e.id] || 0) + 1;
      exs.push({id: gid(), xid: e.id, sets: cfg.sets_by_level[lv - 1], reps: e.is_timed ? e.default_reps : cfg.reps, rest: cfg.rest_s});
    }
    if (cfg.cardio_min_per_session) {
      let cc = exCandidates('cardio', P, lv).filter(e => !/escalador|mountain|burpee|prancha/i.test(e.name));
      if (P.lowImpact || (P.limits || []).includes('joelho') || lv === 1) cc = cc.filter(e => !/salt|polichinelo|corrida|jump|skip/i.test(e.name));
      if (!cc.length) cc = EX.filter(e => e.group === 'cardio' && /marcha|caminh|bicicleta|step/i.test(e.name));
      if (PLACE_KEY[P.place] === 'ginasio') { const mc = cc.filter(e => !e.places.includes('casa_sem')); if (mc.length) cc = mc; }
      const e = cc[di % Math.max(1, cc.length)]; if (e) exs.push({id: gid(), xid: e.id, sets: 1, reps: `${cfg.cardio_min_per_session} min`, rest: 0, finisher: true});
    }
    return {id: gid(), title: d.title, weekday: WEEK[nd][di], duration: +P.minutes || 30, exercises: exs};
  });
}
const exName = x => EXM[x.xid]?.name || x.name || 'Exercício';

/* ---------- plano completo ---------- */
function applyPlan() {
  const P = S.profile; S.targets = calcTargets(P); S.days = buildDays(P); S.meals = buildMeals(P, S.targets);
}

/* ---------- avaliação quinzenal: regras e comentários ---------- */
function sessionsBetween(a, b) { return S.sessions.filter(s => s.date > a && s.date <= b).length; }
function mealDaysBetween(a, b) { return Object.entries(S.mealLog).filter(([k, v]) => k > a && k <= b && Object.keys(v || {}).length >= Math.ceil(S.meals.length / 2)).length; }
function habitRate(id, a, b) { const days = Math.max(1, daysBetween(a, b)); let n = 0; for (const [k, v] of Object.entries(S.habits)) if (k > a && k <= b && v && v[id]) n++; return n / days; }
function ruleMatch(w, c) {
  const chk = (key, fn) => c[key] != null && fn(c[key]);
  for (const [k, v] of Object.entries(w)) {
    let ok = true;
    if (k === 'goal') ok = c.goal === v || (c.goals || []).includes(v);
    else if (k === 'weight_change_pct_per_week_lt') ok = chk('wpct', x => x < v);
    else if (k === 'weight_change_pct_per_week_gt') ok = chk('wpct', x => x > v);
    else if (k === 'waist_change_cm_lt') ok = chk('waistD', x => x < v);
    else if (k === 'waist_change_cm_gt') ok = chk('waistD', x => x > v);
    else if (k === 'adherence_lt') ok = chk('adh', x => x < v);
    else if (k === 'adherence_gte') ok = chk('adh', x => x >= v);
    else if (k === 'tests_improved') ok = !!c.testsUp === v;
    else if (k === 'tests_worsened') ok = !!c.testsDown === v;
    else if (k === 'bmi_gte') ok = chk('bmi', x => x >= v);
    else if (k === 'screening_flagged') ok = !!c.flagged === v;
    if (!ok) return false;
  }
  return true;
}
function coachCtx(extra = {}) {
  const P = S.profile, ms = [...S.measures].sort((a, b) => a.date.localeCompare(b.date)), last = ms[ms.length - 1] || {}, prev = ms[ms.length - 2];
  const t = dkey(), from = addDays(t, -14);
  const met = last.date ? metricsOf(last, P) : {};
  const lastW = [...S.sessions].sort((a, b) => a.date.localeCompare(b.date)).pop();
  let streak = 0; for (let i = 0; i < 60; i++) { const k = addDays(t, -i); const act = S.sessions.some(s => s.date === k) || Object.values(S.habits[k] || {}).filter(Boolean).length >= 3; if (act) streak++; else if (i > 0) break; }
  const weeks = P.startDate ? Math.floor(daysBetween(P.startDate, t) / 7) : 0;
  let wpct = null, waistD = null, plateau = 0;
  if (prev && last.peso && prev.peso) { const dd = Math.max(1, daysBetween(prev.date, last.date)); wpct = (last.peso - prev.peso) / prev.peso * 100 / (dd / 7); if (last.cintura && prev.cintura) waistD = last.cintura - prev.cintura; }
  for (let i = ms.length - 1; i > 0; i--) { if (ms[i].peso && ms[i - 1].peso && Math.abs(ms[i].peso - ms[i - 1].peso) < .3) plateau += daysBetween(ms[i - 1].date, ms[i].date) / 7; else break; }
  return Object.assign({bmi: met.bmi, whr: met.whr, bodyfat: met.bf, age: +P.age, sex: P.sex, goal: P.goal, goals: goalList(P), level: P.level, place: P.place, days_per_week: +P.days,
    adherence_14d: Math.min(1, sessionsBetween(from, t) / Math.max(1, (+P.days || 3) * 2)), sessions_14d: sessionsBetween(from, t),
    weight_change_pct_per_week: wpct, waist_change_cm_14d: waistD, days_since_last_workout: lastW ? daysBetween(lastW.date, t) : (weeks ? 99 : 0), streak_days: streak,
    habit_agua_rate: habitRate('agua', from, t), habit_sono_rate: habitRate('sono', from, t), habit_passos_rate: habitRate('passos', from, t), habit_proteina_rate: habitRate('proteina', from, t),
    limits_has_joelho: (P.limits || []).includes('joelho'), limits_has_costas: (P.limits || []).includes('costas'), limits_has_ombro: (P.limits || []).includes('ombro'),
    screening_flagged: !!P.flagged, weeks_in_program: weeks, plateau_weeks: Math.round(plateau), intol_count: (P.intol || []).length, diet: P.diet}, extra);
}
function condOK(w, c) {
  if (!w || (!w.all && !w.any)) return true;
  const one = x => { if (x.all || x.any) return condOK(x, c); const v = c[x.k]; if (v === undefined || v === null || (typeof v === 'number' && isNaN(v))) return false;
    switch (x.op) { case '==': return v === x.v; case '!=': return v !== x.v; case '>': return v > x.v; case '>=': return v >= x.v; case '<': return v < x.v; case '<=': return v <= x.v; case 'in': return (x.v || []).includes(v); default: return false; } };
  if (w.all) return w.all.every(one);
  return w.any.some(one);
}
function recommendations(ctx, n = 5) {
  const c = ctx || coachCtx();
  return CO.rules.filter(r => condOK(r.when, c)).sort((a, b) => a.priority - b.priority).slice(0, n);
}
function habitTarget(h) {
  const P = S.profile;
  if (!/[a-z]/i.test(h.target || '') || /–/.test(h.target)) return h.target;
  try { return new Function('weight', 'age', 'goal', 'sex', 'round', `return (${h.target});`)(+P.weight || 70, +P.age || 35, P.goal, P.sex, (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d); } catch { return h.target; }
}

/* avaliação: compara com a anterior, aplica regras e escreve os comentários de cada especialista */
function evaluate(cur, opts = {}) {
  const P = S.profile, ms = [...S.measures].filter(m => m.id !== cur.id).sort((a, b) => a.date.localeCompare(b.date));
  const prev = [...ms].reverse().find(m => m.date < cur.date) || null;
  const mc = metricsOf(cur, P), mp = prev ? metricsOf(prev, P) : null;
  const comments = {aval: [], nutri: [], pt: [], coach: []}, changes = [], rules = [];
  const RT = AS.report_texts.per_band || {};
  const initial = !prev || opts.initial;
  const fmtDelta = (d, u) => `${d > 0 ? '+' : ''}${nf.format(r1(d))} ${u}`;

  // Avaliador
  if (initial) comments.aval.push(AS.report_texts.intro);
  if (mc.bmi) comments.aval.push(`IMC ${nf.format(mc.bmi)} (${mc.bmiBand}). ${RT[mc.bmiBand] || ''}`);
  if (mc.whr) comments.aval.push(`Cintura/altura ${mc.whr.toFixed(2).replace('.', ',')} (${mc.whrBand}). ${RT[mc.whrBand] || ''}`);
  if (mc.bf) comments.aval.push(`Gordura corporal estimada ${nf.format(mc.bf)}% (${mc.bfBand}). ${RT[mc.bfBand] || ''}`);
  if (cur.fc_repouso && AS.report_texts.fc_repouso) { const b = band(AS.report_texts.fc_repouso.bands, +cur.fc_repouso); comments.aval.push(`Frequência cardíaca em repouso ${cur.fc_repouso} bpm (${b}). ${AS.report_texts.fc_repouso.texts[b] || ''}`); }
  const tests = Object.entries(cur.tests || {}).map(([id, v]) => ({id, v, c: classifyTest(id, v, P), t: testDef(id)})).filter(x => x.c);
  if (tests.length) comments.aval.push('Testes: ' + tests.map(x => `${x.t.name.split(' (')[0].split(' até')[0]} ${x.v} ${x.t.unit} (${x.c.label})`).join(' · ') + '.');
  let ctx = {goal: P.goal, flagged: P.flagged, bmi: mc.bmi};
  if (prev) {
    const dd = Math.max(1, daysBetween(prev.date, cur.date));
    if (cur.peso && prev.peso) { ctx.wpct = (cur.peso - prev.peso) / prev.peso * 100 / (dd / 7); comments.aval.push(`Em ${dd} dias: peso ${fmtDelta(cur.peso - prev.peso, 'kg')} (${nf.format(r1(ctx.wpct))}% por semana).`); }
    if (cur.cintura && prev.cintura) { ctx.waistD = cur.cintura - prev.cintura; comments.aval.push(`Cintura ${fmtDelta(ctx.waistD, 'cm')}.`); }
    if (mc.bf && mp.bf) comments.aval.push(`Gordura estimada ${fmtDelta(mc.bf - mp.bf, 'pontos')}.`);
    const planned = Math.max(1, (+P.days || 3) * dd / 7), done = sessionsBetween(prev.date, cur.date);
    ctx.adh = Math.min(1, done / planned);
    if (mc.tests && mp.tests) { ctx.testsUp = mc.tests.avg - mp.tests.avg >= .3; ctx.testsDown = mp.tests.avg - mc.tests.avg >= .3; }
    // PT
    comments.pt.push(`Fizeste ${done} de ${Math.round(planned)} treinos planeados (${Math.round(ctx.adh * 100)}%).`);
    // Nutricionista
    const md = mealDaysBetween(prev.date, cur.date);
    comments.nutri.push(md ? `Registaste as refeições em ${md} de ${dd} dias.` : 'Não registaste refeições nesta quinzena: marcar o que comes ajuda-me a afinar o plano.');
  }
  // regras de reavaliação
  let kcalDone = false, before = {kcal: S.targets?.kcal, days: P.days, level: P.level};
  const rulesOrdered = [...AS.reassessment_rules].sort((a, b) => (a.id === 'cintura_desce_peso_estavel' ? -1 : 0) - (b.id === 'cintura_desce_peso_estavel' ? -1 : 0));
  for (const r of rulesOrdered) {
    if (initial && r.id !== 'rastreio_positivo' && r.id !== 'imc_elevado') continue;
    if (!ruleMatch(r.when, ctx)) continue;
    const a = r.action || {}; let applied = false;
    if (a.kcal_delta !== undefined) { if (kcalDone) continue; kcalDone = true; if (a.kcal_delta) { P.kcalAdj = (+P.kcalAdj || 0) + a.kcal_delta; applied = true; } }
    if (a.training_days_delta) { const nd = clamp((+P.days || 3) + a.training_days_delta, 2, 6); if (nd !== +P.days) { P.days = nd; applied = true; } }
    if (a.level_up) { const lv = Math.min(3, (LVL[P.level] || 1) + 1); const cap = levelFrom({...P, level: LVL_NAME[lv - 1]}, null); if (LVL[cap] > (LVL[P.level] || 1)) { P.level = cap; applied = true; } }
    if (a.level_cap && (LVL[P.level] || 1) > (LVL[a.level_cap] || 1)) { P.level = a.level_cap; applied = true; }
    if (a.deload) { P.deloadUntil = addDays(cur.date, 7); applied = true; }
    if (a.low_impact && !P.lowImpact) { P.lowImpact = true; applied = true; }
    rules.push(r.id);
    const who = a.kcal_delta !== undefined ? 'nutri' : 'pt';
    comments[who].push(r.message);
    if (a.suggest_professional) comments.aval.push('Recomendo acompanhamento de um médico ou nutricionista.');
  }
  if (cur.peso) P.weight = cur.peso;
  if (initial) P.level = levelFrom(P, cur);
  const oldDays = JSON.stringify(S.days.map(d => d.exercises.map(e => e.xid)));
  const T = calcTargets(P);
  const needDays = initial || before.days !== P.days || before.level !== P.level || !S.days.length || opts.rebuild;
  S.targets = T;
  if (initial || !S.meals.length) S.meals = buildMeals(P, T); else rescaleMeals();
  if (needDays) { const nd = buildDays(P); if (JSON.stringify(nd.map(d => d.exercises.map(e => e.xid))) !== oldDays) S.days = nd; }
  if (!initial) {
    if (before.kcal && T.kcal !== before.kcal) changes.push(`Calorias: ${before.kcal} → ${T.kcal} kcal por dia (as quantidades das receitas foram ajustadas).`);
    if (before.days !== P.days) changes.push(`Treinos por semana: ${before.days} → ${P.days}.`);
    if (before.level !== P.level) changes.push(`Nível do treino: ${before.level} → ${P.level}.`);
    if (P.deloadUntil && P.deloadUntil > cur.date && rules.includes('testes_pioram')) changes.push('Semana de recuperação: menos séries durante 7 dias.');
    if (!changes.length) changes.push('O plano mantém-se: está a resultar, continua.');
  }
  // comentários fixos
  comments.nutri.unshift(`Meta diária: ${T.kcal} kcal, ${T.prot} g de proteína, ${T.carb} g de hidratos e ${T.fat} g de gordura. Água: ${nf.format(T.water)} L.`);
  comments.pt.unshift(`Plano de ${P.days} treinos por semana, ${P.minutes} min cada, nível ${P.level}, ${P.place.toLowerCase()}.`);
  if (P.limits?.length) comments.pt.push(`Adaptei os exercícios por causa de: ${P.limits.map(l => LIMITS.find(x => x[0] === l)?.[1].toLowerCase()).join(', ')}.`);
  if (initial) comments.pt.push(PR.goals[P.goal]?.notes || '');
  const recs = recommendations(coachCtx(), 3);
  recs.forEach(r => comments.coach.push(`${r.title}: ${r.text}`));
  if (initial && P.flagged) comments.coach.unshift(AS.screening_message);
  P.nextEval = addDays(cur.date, +P.evalEvery || 14);
  const rep = {id: gid(), date: cur.date, measureId: cur.id, initial, metrics: mc, comments, changes, rules};
  S.reports.push(rep);
  return rep;
}
