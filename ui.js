/* Evolui — interface */
'use strict';
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 16L16 4l4 4L8 20z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/></svg>',
  muscle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18c3 2 10 2 14-2 2-2 2-6-1-7-2-1-4 0-5 2-1-3 0-6 2-7l-2-1-3 2c-2 3-2 6-1 9-2 0-3 2-4 4z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
  gym: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  walk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l2-4 4 2 2 3M11 8l-3 2-1 3"/></svg>'
};
const avatar = k => `<span class="avatar" style="background:${TEAM[k].color}">${ICON[TEAM[k].icon]}</span>`;

/* ---------- estado da interface ---------- */
const VIEWS = ['hoje', 'treino', 'comer', 'evolucao', 'equipa'];
let view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'hoje';
let mode = 'app'; // welcome | lock | wizard | building | app
let lockTarget = null, pinBuf = '', pinMsg = '', pinFails = 0, pinWaitUntil = 0;
let selDay = null, evoTab = 'resumo', metric = 'peso', cmp = {a: null, b: null, pose: 'Frente', mode: 'lado'};
let recFilter = {cat: 'todas', q: '', fit: true}, eatFav = false;
let onConfirm = null, ctx = {}, postSave = null;

function decideMode() {
  if (!profiles.list.length) return 'welcome';
  const p = curProfile();
  if (!p) return 'lock';
  if (lockTarget || (p.pin && unlocked !== p.id)) return 'lock';
  if (!S.onboarded) return 'wizard';
  return 'app';
}
function go(v) { if (!VIEWS.includes(v)) return; view = v; try { history.replaceState(null, '', '#' + v); } catch {} render(); window.scrollTo(0, 0); }
function render() {
  if (mode !== 'building') mode = decideMode();
  const app = mode === 'app';
  $('#tabs').hidden = !app; $('#setBtn').hidden = !app;
  $$('nav.tabs a').forEach(a => a.dataset.v === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const TT = {hoje: 'Evolui', treino: 'Treino', comer: 'Alimentação', evolucao: 'Evolução', equipa: 'A tua equipa'};
  $('#hTitle').textContent = app ? TT[view] : 'Evolui';
  $('#hSub').textContent = app ? (view === 'hoje' ? `${S.profile.name ? 'Olá, ' + S.profile.name + ' · ' : ''}${fmtD(dkey(), {weekday: 'long', day: 'numeric', month: 'long'})}` : '') : 'Treino, alimentação e avaliação';
  const m = $('#main');
  if (mode === 'welcome') m.innerHTML = vWelcome();
  else if (mode === 'lock') m.innerHTML = vLock();
  else if (mode === 'wizard') m.innerHTML = vWizard();
  else if (mode === 'building') m.innerHTML = vBuilding();
  else m.innerHTML = ({hoje: vHoje, treino: vTreino, comer: vComer, evolucao: vEvolucao, equipa: vEquipa})[view]();
}

/* ---------- utilidades de interface ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2800); }
function openSheet(html) { $('#sheet').innerHTML = `<div class="grab"></div>${html}`; $('#scrim').hidden = false; $('#sheet').scrollTop = 0; }
function closeSheet() { $('#scrim').hidden = true; $('#sheet').innerHTML = ''; }
function confirmBox(msg, yes, fn, kind = 'danger') { onConfirm = fn; openSheet(`<h2>${esc(msg)}</h2><div class="grid2"><button class="btn" data-a="close">Cancelar</button><button class="btn ${kind}" data-a="confirmYes">${esc(yes)}</button></div>`); }
const fv = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
const fnum = id => { const v = fv(id).replace(',', '.'); return v === '' ? null : +v; };
function flip(ex, cls = 'flip') {
  const im = (ex && ex.images) || [];
  if (!im.length) return `<div class="${cls}" style="background:var(--s2)"><div class="noimg">${ICON.dumbbell.replace('<svg', '<svg width="40%" height="40%" style="max-width:56px;color:var(--acc2)"')}</div></div>`;
  return `<div class="${cls}"><img src="${imgSrc(im[0])}" alt="${esc(ex.name)} – posição inicial" loading="lazy">${im[1] ? `<img class="b" src="${imgSrc(im[1])}" alt="" loading="lazy">` : ''}</div>`;
}
function plateSvg(name) { let h = 0; for (const c of name || '') h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<svg viewBox="0 0 200 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="140" fill="hsl(${h} 30% 16%)"/><ellipse cx="100" cy="76" rx="70" ry="44" fill="#1d2128" stroke="#2f3540" stroke-width="2"/><ellipse cx="100" cy="74" rx="50" ry="30" fill="hsl(${h} 55% 45%)" opacity=".7"/><circle cx="82" cy="68" r="10" fill="hsl(${(h + 60) % 360} 60% 55%)"/><circle cx="114" cy="80" r="12" fill="hsl(${(h + 120) % 360} 50% 50%)"/></svg>`; }
function recipeImg(o) { const r = RECM[o.rid] || o; const im = r.image;
  return im && im.url ? `<img src="${esc(im.url)}" alt="${esc(r.name)}" loading="lazy" onerror="this.outerHTML=window.__plate(${JSON.stringify(r.name).replace(/"/g, '&quot;')})">` : plateSvg(r.name); }
window.__plate = n => plateSvg(n);
function credit(r) { const im = r && r.image; if (!im || !im.url) return ''; return `<p class="credit">Foto: ${esc(im.author || 'autor')} · ${esc(im.license || '')}${im.source ? ` · <a href="${esc(im.source)}" target="_blank" rel="noopener">fonte</a>` : ''}</p>`; }
const findEx = id => { for (const d of S.days) { const e = d.exercises.find(x => x.id === id); if (e) return {d, e}; } return {}; };
const findOpt = id => { for (const m of S.meals) { const o = m.options.find(x => x.id === id); if (o) return {m, o}; } return {}; };
const dayById = id => S.days.find(d => d.id === id);
function lastSets(id) { for (let i = S.sessions.length - 1; i >= 0; i--) { const s = S.sessions[i].sets?.[id]; if (s && s.some(x => x && (x.kg || x.reps))) return {sets: s, date: S.sessions[i].date}; } return null; }
function weekSessions() { const t = dkey(), st = addDays(t, -(todayWd() - 1)); return S.sessions.filter(s => s.date >= st).length; }
const sortedMeasures = () => [...S.measures].sort((a, b) => a.date.localeCompare(b.date));
const isDeload = () => S.profile.deloadUntil && S.profile.deloadUntil >= dkey();
const setsOf = e => isDeload() && !e.finisher ? Math.max(1, Math.ceil(e.sets / 2)) : e.sets;

/* ---------- boas-vindas e PIN ---------- */
function vWelcome() {
  const pics = EX.filter(e => e.images.length).map(e => e.images[0]);
  const pick = [3, 19, 35].map(i => pics[i % pics.length]);
  return `<section class="welcome">
    <div class="mosaic" aria-hidden="true">${pick.map(p => `<img src="${imgSrc(p)}" alt="">`).join('')}</div>
    <span class="eyebrow" style="color:var(--acc2)">Treino · Alimentação · Avaliação</span>
    <h1>O teu plano.<br><em>A tua evolução.</em></h1>
    <p class="muted" style="margin:0;font-size:1.05rem">Responde a umas perguntas rápidas. Uma equipa virtual de quatro especialistas monta o teu treino e as tuas refeições, com quantidades à tua medida, e revê tudo contigo de 15 em 15 dias.</p>
    <div class="row wrap">${Object.keys(TEAM).map(k => `<span class="pill" style="background:color-mix(in srgb,${TEAM[k].color} 18%,transparent);color:${TEAM[k].color}">${TEAM[k].short}</span>`).join('')}</div>
    <button class="btn primary block" data-a="startNew" style="min-height:56px;font-size:1.05rem">Começar a minha avaliação</button>
    <p class="small muted" style="margin:0;text-align:center">Grátis, sem conta. Os teus dados ficam só neste telemóvel, protegidos por PIN.</p>
  </section>`;
}
function vLock() {
  const tid = lockTarget || profiles.cur || profiles.list[0]?.id, t = profiles.list.find(x => x.id === tid) || profiles.list[0];
  const wait = Math.max(0, Math.ceil((pinWaitUntil - Date.now()) / 1000));
  const key = v => `<button class="pinkey" data-a="pinKey" data-v="${v}" ${wait ? 'disabled' : ''} aria-label="${v}">${v}</button>`;
  return `<section style="display:flex;flex-direction:column;align-items:center;gap:18px;padding-top:10px">
    <div class="chips wrap" style="justify-content:center">${profiles.list.map(p => `<button class="chip" aria-pressed="${p.id === t.id}" data-a="lockPick" data-id="${p.id}">${esc(p.name || 'Sem nome')}</button>`).join('')}</div>
    <h2 style="text-align:center">${t.pin ? `Olá${t.name ? ', ' + esc(t.name) : ''}! Introduz o teu PIN` : 'Este perfil não tem PIN'}</h2>
    ${t.pin ? `<div class="pindots" aria-label="${pinBuf.length} de 4 dígitos">${[0, 1, 2, 3].map(i => `<i class="${i < pinBuf.length ? 'on' : ''}"></i>`).join('')}</div>
      <p class="small" style="margin:0;min-height:1.4em;color:var(--bad)" aria-live="assertive">${wait ? `Demasiadas tentativas. Espera ${wait} s.` : esc(pinMsg)}</p>
      <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join('')}<span></span>${key(0)}<button class="pinkey" data-a="pinDel" aria-label="Apagar dígito">⌫</button></div>
      <button class="btn ghost sm" data-a="pinForgot">Esqueci-me do PIN</button>`
      : `<button class="btn primary" data-a="lockOpen" data-id="${t.id}">Entrar</button>`}
    <button class="btn ghost" data-a="startNew">${ICON.plus} Novo perfil</button>
  </section>`;
}
function switchProfile(id) {
  profiles.cur = id; saveProfiles(); S = loadProfile(id); photosLoaded = false; photos = [];
  selDay = (S.days.find(d => d.weekday === todayWd()) || S.days[0] || {}).id; closeSheet(); view = 'hoje'; render(); loadPhotos().then(() => view === 'evolucao' && render());
}

/* ---------- avaliação inicial passo a passo ---------- */
const optionBtn = (name, val, cur, title, sub, icon) => `<button type="button" class="option" data-a="wizPick" data-k="${name}" data-v="${esc(val)}" aria-pressed="${String(cur) === String(val)}">${icon ? `<span class="ic">${ICON[icon] || ''}</span>` : ''}<span><b>${esc(title)}</b>${sub ? `<span class="small muted">${esc(sub)}</span>` : ''}</span></button>`;
const foodChip = (id, st) => `<button type="button" class="chip food ${st}" data-a="foodPick" data-id="${id}" aria-label="${esc(foodShort(id))}${st === 'like' ? ', gosto' : st === 'no' ? ', não como' : ''}">${st === 'like' ? '✓ ' : st === 'no' ? '✕ ' : ''}${esc(foodShort(id))}</button>`;
const chk = (name, val, label, on) => `<label class="chip"><input type="checkbox" name="${name}" value="${val}" ${on ? 'checked' : ''}>${label}</label>`;
const STEPS = [
  {id: 'nome', title: 'Como te chamas?', sub: 'E escolhe um PIN de 4 números para proteger o teu perfil neste telemóvel.',
    html: P => `<div class="field"><label for="w_name">Nome</label><input id="w_name" autocomplete="given-name" value="${esc(P.name)}" required></div>
      ${curProfile()?.pin ? '<p class="small muted">PIN já definido.</p>' : `<div class="grid2"><div class="field"><label for="w_pin">PIN</label><input id="w_pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div><div class="field"><label for="w_pin2">Repetir PIN</label><input id="w_pin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div></div>`}`,
    read: async P => { P.name = fv('w_name'); if (!P.name) return 'Escreve o teu nome.';
      if (!curProfile()?.pin) { const a = fv('w_pin'); if (!/^\d{4}$/.test(a)) return 'O PIN tem de ter 4 números.'; if (a !== fv('w_pin2')) return 'Os dois PIN não são iguais.'; await setPin(profiles.cur, a); setUnlocked(profiles.cur); } }},
  {id: 'corpo', title: 'Sobre o teu corpo', sub: 'Serve para calcular o teu metabolismo e as calorias.',
    html: P => `<div class="grid2">${optionBtn('sex', 'Homem', P.sex, 'Homem')}${optionBtn('sex', 'Mulher', P.sex, 'Mulher')}</div>
      <div class="grid3"><div class="field"><label for="w_age">Idade</label><input id="w_age" inputmode="numeric" value="${P.age ?? ''}"></div>
      <div class="field"><label for="w_h">Altura (cm)</label><input id="w_h" inputmode="numeric" value="${P.height ?? ''}"></div>
      <div class="field"><label for="w_w">Peso (kg)</label><input id="w_w" inputmode="decimal" value="${P.weight ?? ''}"></div></div>`,
    read: P => { P.age = fnum('w_age'); P.height = fnum('w_h'); P.weight = fnum('w_w');
      if (!P.sex) return 'Escolhe o sexo.'; if (!(P.age >= 14 && P.age <= 95)) return 'Indica uma idade válida.'; if (!(P.height >= 120 && P.height <= 230)) return 'Indica a altura em centímetros.'; if (!(P.weight >= 35 && P.weight <= 300)) return 'Indica o peso em kg.'; }},
  {id: 'medidas', title: 'Medidas com fita métrica', sub: 'Opcional, mas permite estimar a gordura corporal. Mede de manhã, em jejum.',
    html: P => { const mm = id => AS.measurements.find(x => x.id === id); const w = ctx.wiz || {};
      return ['cintura', 'anca', 'pescoco'].map(id => `<div class="field"><label for="w_${id}">${esc(mm(id)?.name || id)} (cm)</label><input id="w_${id}" inputmode="decimal" value="${w[id] ?? ''}"><span class="small muted">${esc(mm(id)?.how || '')}</span></div>`).join(''); },
    read: () => { ctx.wiz = ctx.wiz || {}; ['cintura', 'anca', 'pescoco'].forEach(id => ctx.wiz[id] = fnum('w_' + id)); }},
  {id: 'objetivo', title: 'Qual é o teu objetivo?', sub: 'Podes escolher mais do que um. O primeiro que escolheres é o principal e define as calorias e o tipo de treino.',
    html: P => { const L = goalList(P); return GOALS.map(([g, d, ic]) => { const i = L.indexOf(g); return `<button type="button" class="option" data-a="wizGoal" data-v="${esc(g)}" aria-pressed="${i >= 0}"><span class="ic">${ICON[ic] || ''}</span><span><b>${esc(g)}${i === 0 && L.length > 1 ? ' <span class="pill acc" style="margin-left:6px;vertical-align:middle">Principal</span>' : ''}</b><span class="small muted">${esc(d)}</span></span></button>`; }).join(''); },
    read: P => { P.goals = goalList(P); if (!P.goals.length) return 'Escolhe pelo menos um objetivo.'; P.goal = P.goals[0]; }},
  {id: 'experiencia', title: 'Experiência de treino', html: P => LEVEL_OPTS.map(([l, mo, d]) => optionBtn('level', l, P.level, l, d, 'dumbbell')).join(''),
    read: P => { if (!P.level) return 'Escolhe uma opção.'; P.trainMonths = LEVEL_OPTS.find(x => x[0] === P.level)[1]; }},
  {id: 'local', title: 'Onde vais treinar?', html: P => PLACES.map(([p, k, d]) => optionBtn('place', p, P.place, p, d, k === 'ginasio' ? 'gym' : 'home')).join(''), read: P => { if (!P.place) return 'Escolhe onde treinas.'; }},
  {id: 'agenda', title: 'Quanto tempo tens?', sub: 'Sê realista: é melhor cumprir 3 treinos do que falhar 5.',
    html: P => `<span class="flabel">Treinos por semana</span><div class="chips wrap">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="chip" data-a="wizPick" data-k="days" data-v="${n}" aria-pressed="${+P.days === n}">${n} dias</button>`).join('')}</div>
      <span class="flabel">Minutos por treino</span><div class="chips wrap">${[20, 30, 45, 60].map(n => `<button type="button" class="chip" data-a="wizPick" data-k="minutes" data-v="${n}" aria-pressed="${+P.minutes === n}">${n} min</button>`).join('')}</div>`,
    read: () => {}},
  {id: 'limites', title: 'Tens dores ou limitações?', sub: 'O personal trainer troca os exercícios que podem agravar.',
    html: P => `<div class="chips wrap">${LIMITS.map(([k, l]) => chk('lim', k, l, (P.limits || []).includes(k))).join('')}</div><p class="small muted">Se não tens nenhuma, avança.</p>`,
    read: P => { P.limits = $$('input[name=lim]:checked').map(x => x.value); }},
  {id: 'saude', title: 'Questionário de saúde', sub: 'Responde com honestidade. Serve para treinares em segurança.',
    html: P => AS.screening.map(q => `<div class="card" style="padding:12px"><span>${esc(q.text)}</span><div class="grid2">${['Não', 'Sim'].map(a => `<button type="button" class="chip" style="justify-content:center" data-a="wizScreen" data-q="${q.id}" data-v="${a === 'Sim'}" aria-pressed="${(P.screening || {})[q.id] === (a === 'Sim')}">${a}</button>`).join('')}</div></div>`).join(''),
    read: P => { const s = P.screening || {}; if (AS.screening.some(q => s[q.id] === undefined)) return 'Responde a todas as perguntas.'; P.flagged = AS.screening.some(q => s[q.id]); }},
  {id: 'alimentacao', title: 'Como comes?', sub: 'Nada de dietas restritivas: vais comer de tudo, nas quantidades certas para ti.', html: P => DIETS.map(([d, s]) => optionBtn('diet', d, P.diet, d, s, 'leaf')).join('') + `<span class="flabel">Refeições por dia</span><div class="chips wrap">${[3, 4, 5, 6].map(n => `<button type="button" class="chip" data-a="wizPick" data-k="mealsPerDay" data-v="${n}" aria-pressed="${+P.mealsPerDay === n}">${n}</button>`).join('')}</div>
    <span class="flabel">Queres sugestões de suplementos?</span><div class="grid2">${optionBtn('supps', 'false', String(!!P.supps), 'Não, obrigado')}${optionBtn('supps', 'true', String(!!P.supps), 'Sim, opcional')}</div>`, read: P => { P.supps = P.supps === true || P.supps === 'true'; }},
  {id: 'intolerancias', title: 'Intolerâncias e alergias', sub: 'A nutricionista exclui todas as receitas com estes ingredientes.',
    html: P => `<div class="chips wrap">${INTOL.map(([k, l]) => chk('intol', k, l, (P.intol || []).includes(k))).join('')}</div>`, read: P => { P.intol = $$('input[name=intol]:checked').map(x => x.value); }},
  {id: 'gostos', title: 'Do que gostas e o que não comes?', sub: 'Toca uma vez num alimento se gostas (fica verde e aparece mais vezes). Toca outra vez se não comes (fica vermelho e sai do plano). Toca de novo para limpar.',
    html: P => { const L = new Set(P.foodLikes || []), N = new Set(P.foodNo || []);
      return foodGroups().map(([t, ids]) => `<span class="flabel">${esc(t)}</span><div class="chips wrap">${ids.map(id => foodChip(id, L.has(id) ? 'like' : N.has(id) ? 'no' : '')).join('')}</div>`).join('') +
      `<div class="field"><label for="w_lk">Outros alimentos de que gostas</label><input id="w_lk" placeholder="Ex.: robalo, camarão, cabrito" value="${esc(P.likesText || '')}"></div>
      <div class="field"><label for="w_dis">Outros alimentos que não comes (separados por vírgulas)</label><input id="w_dis" placeholder="Ex.: cogumelos, coentros, picante" value="${esc(P.dislikes || '')}"></div>`; },
    read: P => { P.likesText = fv('w_lk'); P.dislikes = fv('w_dis'); }},
  {id: 'testes', title: 'Testes físicos (opcional)', sub: 'Mostram a tua condição física e afinam o nível do treino. Podes fazê-los agora ou na próxima avaliação.',
    html: P => testsForm(P, ctx.wiz?.tests || {}), read: () => { ctx.wiz = ctx.wiz || {}; ctx.wiz.tests = readTests(); }}
];
function testsForm(P, vals) {
  return AS.tests.filter(t => !(t.skip_if_screening_flagged && P.flagged)).map(t => `<details class="card" style="padding:12px"><summary style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer"><b>${esc(t.name)}</b><span class="pill">${esc(t.unit)}</span></summary>
    <ol class="small" style="margin:8px 0 0;padding-left:20px">${(t.how || []).map(h => `<li>${esc(h)}</li>`).join('')}</ol>${t.variant_note ? `<p class="small muted" style="margin:6px 0 0">${esc(t.variant_note)}</p>` : ''}</details>
    <div class="field" style="margin-top:-6px"><label for="t_${t.id}">Resultado: ${esc(t.name.split(' (')[0])}</label><input id="t_${t.id}" inputmode="decimal" placeholder="${esc(t.unit)}" value="${vals[t.id] ?? ''}"></div>`).join('');
}
function readTests() { const o = {}; AS.tests.forEach(t => { const v = fnum('t_' + t.id); if (v != null && !isNaN(v)) o[t.id] = v; }); return o; }
function vWizard() {
  const i = clamp(S.step || 0, 0, STEPS.length - 1), st = STEPS[i], P = S.profile;
  return `<div class="wiz-top">${i ? `<button class="iconbtn" data-a="wizBack" aria-label="Voltar">‹</button>` : ''}<div class="bar"><i style="width:${(i + 1) / STEPS.length * 100}%"></i></div><span class="small muted">${i + 1}/${STEPS.length}</span></div>
  <span class="eyebrow" style="color:var(--acc2)">Avaliação inicial</span><h2 style="font-size:2rem">${esc(st.title)}</h2>${st.sub ? `<p class="muted" style="margin:0">${esc(st.sub)}</p>` : ''}
  <form data-form="wiz" style="display:flex;flex-direction:column;gap:12px">${st.html(P)}
    <button class="btn primary block" type="submit">${i === STEPS.length - 1 ? 'Criar o meu plano' : 'Continuar'}</button>
    ${st.id === 'testes' ? '<button class="btn ghost block" type="submit" data-skip="1">Saltar, faço na próxima avaliação</button>' : ''}</form>`;
}
let buildStep = 0;
function vBuilding() {
  const items = [['aval', 'A analisar a tua avaliação'], ['nutri', 'A calcular calorias e a escolher receitas'], ['pt', 'A montar o teu plano de treino'], ['coach', 'A preparar recomendações']];
  return `<section class="building"><span class="eyebrow" style="color:var(--acc2)">A tua equipa está a trabalhar</span><h2 style="font-size:2rem">A preparar o teu plano…</h2>
    ${items.map(([k, t], i) => `<div class="li ${i < buildStep ? 'on' : ''}">${avatar(k)}<div class="grow"><b>${TEAM[k].name}</b><span class="small muted">${t}</span></div>${i < buildStep ? `<span class="pill good">Feito</span>` : ''}</div>`).join('')}</section>`;
}
async function finishWizard() {
  const P = S.profile, w = ctx.wiz || {}, t = dkey();
  P.startDate = P.startDate || t;
  const m = {id: gid(), date: t, peso: P.weight, cintura: w.cintura, anca: w.anca, pescoco: w.pescoco, tests: w.tests || {}};
  S.measures = S.measures.filter(x => x.date !== t); S.measures.push(m);
  P.level = levelFrom(P, m); applyPlan();
  const rep = evaluate(m, {initial: true}); S.onboarded = true; S.step = 0; save();
  selDay = (S.days.find(d => d.weekday === todayWd()) || S.days[0] || {}).id;
  mode = 'building'; buildStep = 0; render();
  for (let i = 1; i <= 4; i++) { await new Promise(r => setTimeout(r, 650)); buildStep = i; render(); }
  await new Promise(r => setTimeout(r, 400)); mode = 'app'; view = 'hoje'; render(); reportSheet(rep.id);
}

/* ---------- HOJE ---------- */
function vHoje() {
  const P = S.profile, t = dkey(), d = S.days.find(x => x.weekday === todayWd()), act = S.active ? dayById(S.active.dayId) : null;
  const due = P.nextEval && P.nextEval <= t, inDays = P.nextEval ? daysBetween(t, P.nextEval) : null;
  const log = S.mealLog[t] || {}, eaten = S.meals.filter(m => log[m.id]).length;
  const hab = S.habits[t] || {}, HL = habitsList(), hDone = HL.filter(h => hab[h.id]).length;
  const rec = recommendations(null, 1)[0];
  const tip = CO.weekly_tips[Math.floor(daysBetween('2026-01-05', t) / 7) % CO.weekly_tips.length];
  const c = coachCtx(); const firstEx = (act || d)?.exercises?.[0]; const exImg = firstEx && EXM[firstEx.xid]?.images?.[0];
  return `
  ${due ? `<section class="card" style="border-color:var(--acc);background:color-mix(in srgb,var(--acc) 10%,var(--s1))"><span class="eyebrow" style="color:var(--acc2)">Avaliação quinzenal</span><h3>Está na hora da tua avaliação</h3><p class="small muted" style="margin:0">Regista peso e medidas: a equipa revê o teu plano e ajusta o que for preciso.</p><button class="btn primary" data-a="newEval">Fazer avaliação agora</button></section>` : ''}
  <section class="hero">${exImg ? `<img class="bg" src="${imgSrc(exImg)}" alt="">` : ''}
    ${act ? `<span class="eyebrow" style="color:var(--acc2)">Treino a decorrer</span><h1>${esc(act.title)}</h1><span class="muted"><span id="elapsed">${fmtSec(Math.floor((Date.now() - S.active.start) / 1000))}</span> · ${Object.keys(S.active.done).length}/${act.exercises.length} exercícios</span><button class="btn primary" data-a="goDay" data-id="${act.id}">Continuar treino</button>`
    : d ? `<span class="eyebrow" style="color:var(--acc2)">Treino de hoje · ${WD[todayWd() - 1]}</span><h1>${esc(d.title)}</h1><span class="muted">${d.exercises.length} exercícios · ${d.duration} min${isDeload() ? ' · semana leve' : ''}</span><button class="btn primary" data-a="startDay" data-id="${d.id}">${ICON.play} Começar treino</button>`
    : `<span class="eyebrow" style="color:var(--acc2)">Hoje · ${WD[todayWd() - 1]}</span><h1>Dia de descanso</h1><span class="muted">Uma caminhada de 30 minutos conta muito.</span><button class="btn" data-a="walks">${ICON.walk} Caminhar perto de mim</button>`}
  </section>
  <div class="stats">
    <div class="stat"><span class="eyebrow">Série</span><span class="big">${c.streak_days}</span><span class="small muted">dias ativos</span></div>
    <div class="stat"><span class="eyebrow">Semana</span><span class="big">${weekSessions()}/${P.days}</span><span class="small muted">treinos</span></div>
    <div class="stat"><span class="eyebrow">Avaliação</span><span class="big">${due ? 'Já' : inDays ?? '—'}</span><span class="small muted">${due ? 'pendente' : 'dias'}</span></div>
  </div>
  <section class="card"><div class="row between"><span class="eyebrow">Hábitos de hoje</span><span class="small muted">${hDone}/${HL.length}</span></div>
    <div class="grid2">${HL.map(h => habitBtn(h, hab)).join('')}</div></section>
  <section class="card"><div class="row between"><span class="eyebrow">Refeições de hoje</span><a class="small" href="#comer">Ver plano</a></div>
    ${S.targets ? `<div class="row between small"><span>${eaten}/${S.meals.length} registadas</span><span class="muted">Meta ${S.targets.kcal} kcal</span></div>` : ''}
    <div class="list">${S.meals.map(m => { const o = log[m.id] ? findOpt(log[m.id]).o : null; return `<div class="li"><button class="check" role="checkbox" aria-checked="${!!o}" aria-label="${esc(m.name)}" data-a="quickMeal" data-id="${m.id}">${ICON.check}</button><div class="grow"><b>${esc(m.name)}</b><span class="small muted">${o ? esc(o.name) : 'Toca para marcar o que comeste'}</span></div></div>`; }).join('')}</div></section>
  ${rec ? `<section class="spec" style="--c:${TEAM.coach.color}"><div class="row">${avatar('coach')}<div><span class="eyebrow">Recomendação do coach</span><h3>${esc(rec.title)}</h3></div></div><p style="margin:0">${esc(rec.text)}</p></section>` : ''}
  ${tip ? `<section class="card"><span class="eyebrow">Dica da semana</span><h3>${esc(tip.title)}</h3><p class="small muted" style="margin:0">${esc(tip.text)}</p></section>` : ''}
  ${curProfile()?.pin ? '' : `<section class="card" style="border-color:var(--warn)"><span class="eyebrow" style="color:var(--warn)">Perfil sem PIN</span><button class="btn" data-a="changePin">Definir PIN</button></section>`}`;
}
function habitsList() { const P = S.profile; return CO.habits.concat(P.supps ? SUPPS.filter(s => (P.suppsTaken || []).includes(s.id)).map(s => ({id: 'sup_' + s.id, name: s.name.split(' (')[0], target: '', unit: ''})) : []); }
function habitBtn(h, hab) { const tg = habitTarget(h); return `<button class="habit" data-a="habit" data-id="${h.id}" aria-pressed="${!!hab[h.id]}" title="${esc(h.hint || '')}"><span class="hk">${ICON.check}</span><span class="small"><b>${esc(h.name)}</b>${tg && !/refei/.test(h.unit || '') ? `<span class="muted">${esc(String(typeof tg === 'number' ? nf.format(tg) : tg))} ${esc(h.unit || '')}</span>` : ''}</span></button>`; }

/* ---------- TREINO ---------- */
function vTreino() {
  if (!S.days.length) return `<div class="empty">Ainda não tens plano de treino.<button class="btn primary" data-a="redo">Fazer avaliação</button></div>`;
  const d = dayById(selDay) || S.days.find(x => x.weekday === todayWd()) || S.days[0]; selDay = d.id;
  const act = S.active && S.active.dayId === d.id ? S.active : null, doneN = act ? Object.keys(act.done).length : 0;
  const cfg = PR.goals[S.profile.goal] || {};
  return `<div class="days">${S.days.map((x, i) => `<button class="day ${x.weekday === todayWd() ? 'isToday' : ''}" aria-pressed="${x.id === d.id}" data-a="selDay" data-id="${x.id}">${i + 1}<small>${x.weekday ? WD[x.weekday - 1].slice(0, 3) : '—'}</small></button>`).join('')}</div>
  <section class="card"><div class="row between" style="align-items:flex-start"><div><h2>${esc(d.title)}</h2><span class="small muted">${d.weekday ? WD[d.weekday - 1] : 'Sem dia fixo'} · ${d.duration} min · ${esc(S.profile.level)}</span></div>${isDeload() ? '<span class="pill warn">Semana leve</span>' : ''}</div>
    ${act ? `<div class="bar"><i style="width:${d.exercises.length ? doneN / d.exercises.length * 100 : 0}%"></i></div><div class="row between small"><span>${doneN}/${d.exercises.length} feitos</span><span>Tempo <b id="elapsed">${fmtSec(Math.floor((Date.now() - act.start) / 1000))}</b></span></div>
      <div class="grid2"><button class="btn primary" data-a="finish">Terminar treino</button><button class="btn ghost" data-a="cancelSession">Descartar</button></div>`
    : `<button class="btn primary block" data-a="startDay" data-id="${d.id}">${ICON.play} Começar treino</button>`}
    <p class="small muted" style="margin:0">${esc(cfg.reps ? `Séries de ${cfg.reps} repetições, ${cfg.rest_s} s de descanso.` : '')} Toca num exercício para ver as fotos, o vídeo e como se faz.</p></section>
  ${S.active && S.active.dayId !== d.id ? `<p class="small muted" style="margin:0">Tens outro treino a decorrer.</p>` : ''}
  <details class="card"><summary style="cursor:pointer;font-weight:800">Aquecimento · 5 min</summary><div class="list">${PR.warmup.map(id => EXM[id]).filter(Boolean).map(e => `<button class="li" style="background:none;border-left:0;border-right:0;border-top:0;color:var(--ink);text-align:left;width:100%" data-a="openLib" data-id="${e.id}"><span class="grow"><b>${esc(e.name)}</b><span class="small muted">${esc(e.default_reps || '')}</span></span></button>`).join('')}</div></details>
  <div style="display:flex;flex-direction:column;gap:10px">${d.exercises.map((x, i) => { const e = EXM[x.xid] || {}; const done = act && act.done[x.id]; const ls = lastSets(x.id);
    return `<div class="ex ${done ? 'done' : ''}"><button class="check" role="checkbox" aria-checked="${!!done}" aria-label="Feito: ${esc(e.name)}" data-a="toggleEx" data-id="${x.id}">${ICON.check}</button>
      <button class="grow" data-a="openEx" data-id="${x.id}"><b>${esc(e.name)}</b><span class="small muted">${x.finisher ? 'Final · ' : ''}${setsOf(x)} × ${esc(x.reps)}${x.rest ? ` · ${x.rest} s` : ''}</span>${ls ? `<span class="small" style="display:block;color:var(--acc2)">Última: ${esc(ls.sets.filter(Boolean).map(s => `${s.kg ? s.kg + 'kg×' : ''}${s.reps || '—'}`).join(' '))}</span>` : ''}</button>
      <button class="th" data-a="openEx" data-id="${x.id}" aria-label="Ver ${esc(e.name)}" style="border:none;padding:0">${flip(e, 'flip flipmini" style="aspect-ratio:auto;height:100%;border-radius:12px')}</button></div>`; }).join('')}</div>
  <details class="card"><summary style="cursor:pointer;font-weight:800">Retorno à calma · alongamentos</summary><div class="list">${PR.cooldown.map(id => EXM[id]).filter(Boolean).map(e => `<button class="li" style="background:none;border-left:0;border-right:0;border-top:0;color:var(--ink);text-align:left;width:100%" data-a="openLib" data-id="${e.id}"><span class="grow"><b>${esc(e.name)}</b><span class="small muted">${esc(e.default_reps || '')}</span></span></button>`).join('')}</div></details>
  <section class="card"><span class="eyebrow">Regras do personal trainer</span><ul class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px">${PR.progression_rules.slice(0, 4).map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>
  <button class="btn block" data-a="walks">${ICON.walk} Caminhar ou correr perto de mim</button>`;
}
function exDetail(e) {
  const yt = e.youtube ? e.youtube : null;
  const ytSearch = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.name + ' exercício técnica');
  return `${flip(e)}
    <div class="row wrap"><span class="pill">${esc(GROUP_NAME[e.group] || e.group)}</span>${e.equipment ? `<span class="pill">${esc(e.equipment)}</span>` : ''}<span class="pill">${LVL_NAME[(e.level || 1) - 1]}</span></div>
    ${e.muscles ? `<p class="small muted" style="margin:0">Músculos: ${esc(e.muscles)}</p>` : ''}
    <div id="vidBox">${yt ? `<button class="btn block" data-a="video" data-id="${esc(yt)}">${ICON.play} Ver vídeo de técnica</button>` : `<a class="btn block" href="${ytSearch}" target="_blank" rel="noopener">${ICON.play} Procurar vídeo no YouTube</a>`}</div>
    ${e.steps?.length ? `<div><span class="eyebrow">Como fazer</span><ol style="margin:6px 0 0;padding-left:22px;display:flex;flex-direction:column;gap:6px">${e.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
    ${e.cues?.length ? `<div class="card" style="padding:12px;border-color:color-mix(in srgb,var(--good) 40%,var(--line))"><span class="eyebrow" style="color:var(--good)">Dicas</span><ul class="small" style="margin:0;padding-left:18px">${e.cues.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${e.mistakes?.length ? `<div class="card" style="padding:12px;border-color:color-mix(in srgb,var(--bad) 40%,var(--line))"><span class="eyebrow" style="color:var(--bad)">Erros comuns</span><ul class="small" style="margin:0;padding-left:18px">${e.mistakes.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${e.images?.length ? `<p class="credit">Fotos: free-exercise-db (domínio público).</p>` : ''}`;
}
function exSheet(id) {
  const {d, e: x} = findEx(id); if (!x) return; const e = EXM[x.xid] || {name: x.name};
  const act = S.active && S.active.dayId === d.id ? S.active : null, cur = act?.sets[x.id] || [], last = lastSets(x.id)?.sets || [];
  ctx.exId = x.id; ctx.dayId = d.id;
  const n = setsOf(x);
  openSheet(`<span class="eyebrow">${esc(d.title)}</span><h2>${esc(e.name)}</h2>
    <div class="row wrap"><span class="pill acc">${n} × ${esc(x.reps)}</span>${x.rest ? `<span class="pill">${x.rest} s descanso</span>` : ''}</div>
    ${exDetail(e)}
    ${x.finisher ? '' : `<div><span class="eyebrow">Regista as tuas séries</span><div class="setrow small muted" style="margin:6px 0"><span></span><span style="text-align:center">kg</span><span style="text-align:center">reps</span><span></span></div>
    ${Array.from({length: n}, (_, i) => `<div class="setrow" style="margin-bottom:8px"><span class="lbl">${i + 1}</span><input inputmode="decimal" data-set="${i}" data-f="kg" value="${esc(cur[i]?.kg ?? '')}" placeholder="${esc(last[i]?.kg ?? '')}" aria-label="Série ${i + 1} kg"><input inputmode="numeric" data-set="${i}" data-f="reps" value="${esc(cur[i]?.reps ?? '')}" placeholder="${esc(last[i]?.reps ?? '')}" aria-label="Série ${i + 1} repetições"><button class="iconbtn" data-a="rest" data-s="${x.rest || 60}" aria-label="Descanso">${ICON.clock}</button></div>`).join('')}
    ${last.length ? '<p class="small muted" style="margin:0">A cinzento: o que fizeste da última vez. Tenta igualar ou superar.</p>' : ''}</div>`}
    <button class="btn primary block" data-a="exDone" data-id="${x.id}">${act?.done[x.id] ? 'Marcar como não feito' : 'Exercício feito'}</button>
    <button class="btn block" data-a="swapEx" data-id="${x.id}">Trocar por outro exercício</button>`);
}
function libSheet(id) { const e = EXM[id]; if (!e) return; openSheet(`<h2>${esc(e.name)}</h2><span class="pill acc" style="align-self:flex-start">${esc(e.default_reps || '')}</span>${exDetail(e)}`); }

/* ---------- COMER ---------- */
function vComer() {
  const T = S.targets; if (!T) return `<div class="empty">Ainda não tens plano alimentar.<button class="btn primary" data-a="redo">Fazer avaliação</button></div>`;
  const t = dkey(), log = S.mealLog[t] || {}; let k = 0, p = 0, c = 0, f = 0;
  S.meals.forEach(m => { const o = log[m.id] && findOpt(log[m.id]).o; if (o) { k += o.kcal; p += o.prot; c += o.carb; f += o.fat; } });
  const pend = S.shopping.filter(x => !x.done).length;
  const mac = (lab, v, tg, u) => `<div class="macro"><span class="eyebrow">${lab}</span><b>${v}<span class="small muted">/${tg}${u}</span></b><div class="bar"><i style="width:${Math.min(100, v / tg * 100)}%"></i></div></div>`;
  return `<section class="card"><div class="row between"><span class="eyebrow">Hoje</span><span class="small muted">Marca o que comes</span></div>
    <div class="macros">${mac('kcal', k, T.kcal, '')}${mac('Proteína', p, T.prot, 'g')}${mac('Hidratos', c, T.carb, 'g')}${mac('Gordura', f, T.fat, 'g')}</div></section>
  <section class="card"><div class="row between"><span class="eyebrow">Sem dietas malucas</span><button class="btn ghost sm" data-a="homeGuide">Medir sem balança</button></div>
    <p class="small" style="margin:0">Comes de tudo, nas quantidades certas. Sopa de legumes e salada à vontade ao almoço e ao jantar. Tens ainda uma <b>margem livre de ≈ ${T.free} kcal</b> por dia para o que te apetecer: 2 quadrados de chocolate, um café com açúcar, uma bolacha, ou junta vários dias para uma refeição fora.</p></section>
  ${S.profile.supps ? suppCard() : ''}
  <div class="row"><button class="btn" style="flex:1" data-a="recipes">${ICON.search} Todas as receitas</button><button class="iconbtn" data-a="shopping" aria-label="Lista de compras" style="position:relative">${ICON.cart}${pend ? `<span class="pill" style="position:absolute;top:-8px;right:-8px;padding:1px 7px;background:var(--acc);color:#fff">${pend}</span>` : ''}</button><button class="btn" data-a="nutriGuide">Guia</button></div>
  <div class="chips"><button class="chip" aria-pressed="${!eatFav}" data-a="eatFav" data-v="0">Plano</button><button class="chip" aria-pressed="${eatFav}" data-a="eatFav" data-v="1">Favoritas</button></div>
  ${S.meals.map(m => { let opts = m.options; if (eatFav) opts = opts.filter(o => o.fav); if (eatFav && !opts.length) return '';
    return `<section style="display:flex;flex-direction:column;gap:10px"><div class="section-h"><div><h2>${esc(m.name)}</h2><span class="small muted">≈ ${m.kcalTarget} kcal${m.cat === 'prato' ? ' · sopa de legumes e salada à vontade' : ''}</span></div></div>
    <div class="hscroll">${opts.map((o, i) => `<div class="rcard ${log[m.id] === o.id ? 'today' : ''}"><button class="fav" aria-pressed="${!!o.fav}" aria-label="Favorita" data-a="fav" data-id="${o.id}">${ICON.star}</button>
      <button style="all:unset;cursor:pointer;display:flex;flex-direction:column;flex:1" data-a="openOpt" data-id="${o.id}"><div class="ph">${recipeImg(o)}</div><div class="bd"><span class="nm">${esc(o.name)}</span><span class="small muted">${o.kcal} kcal · ${o.prot} g prot. · ${o.time || '?'} min</span>${log[m.id] === o.id ? '<span class="pill good">Comida hoje</span>' : ''}</div></button></div>`).join('')}
      <button class="rcard" style="width:120px;align-items:center;justify-content:center;color:var(--muted);border-style:dashed" data-a="recipes" data-meal="${m.id}">${ICON.plus}<span class="small">Outra receita</span></button></div></section>`; }).join('')}`;
}
function suppCard() {
  const P = S.profile, list = suppList(P), taken = P.suppsTaken || [];
  return `<section class="card"><div class="row between"><span class="eyebrow">Suplementos (opcional)</span><button class="btn ghost sm" data-a="supps">Ver todos</button></div>
    <p class="small muted" style="margin:0">Não são obrigatórios: primeiro a comida. Marca os que tomas e aparecem nos hábitos do dia.</p>
    <div class="list">${list.map(s => `<div class="li"><div class="grow"><b>${esc(s.name)}${s.must ? ' <span class="pill warn">recomendado</span>' : ''}</b><span class="small muted">${esc(s.dose)}</span></div><button class="chip" aria-pressed="${taken.includes(s.id)}" data-a="suppTake" data-id="${s.id}">${taken.includes(s.id) ? 'Tomo' : 'Não tomo'}</button></div>`).join('')}</div></section>`;
}
function suppSheet() {
  const P = S.profile;
  openSheet(`<div class="row">${avatar('nutri')}<div><span class="eyebrow">Nutricionista</span><h2>Suplementos</h2></div></div>
    <p style="margin:0">Só fazem sentido como complemento de uma boa alimentação. Grávidas, quem amamenta, quem tem doenças ou toma medicação deve falar primeiro com o médico ou farmacêutico.</p>
    ${SUPPS.map(s => `<section class="card"><div class="row between"><b>${esc(s.name)}</b>${s.fits(P, S.targets) ? '<span class="pill good">Faz sentido para ti</span>' : '<span class="pill">Opcional</span>'}</div>
      <span class="small"><b>Dose:</b> ${esc(s.dose)}</span><span class="small"><b>Quando:</b> ${esc(s.when)}</span><span class="small muted">${esc(s.why)}</span>${s.warn ? `<span class="small" style="color:var(--warn)">${esc(s.warn)}</span>` : ''}
      <button class="chip" style="align-self:flex-start" aria-pressed="${(P.suppsTaken || []).includes(s.id)}" data-a="suppTake" data-id="${s.id}">${(P.suppsTaken || []).includes(s.id) ? 'Tomo' : 'Não tomo'}</button></section>`).join('')}`);
}
function optSheet(id) {
  const {m, o} = findOpt(id); if (!o) return; const r = RECM[o.rid] || {}; const chosen = (S.mealLog[dkey()] || {})[m.id] === o.id;
  openSheet(`<div style="height:220px;border-radius:18px;overflow:hidden;background:var(--s2)">${recipeImg(o)}</div>${credit(r)}
    <span class="eyebrow">${esc(m.name)}</span><h2>${esc(o.name)}</h2>
    <div class="row wrap"><span class="pill acc">${o.kcal} kcal</span><span class="pill">${o.prot} g proteína</span><span class="pill">${o.carb} g hidratos</span><span class="pill">${o.fat} g gordura</span>${o.time ? `<span class="pill">${o.time} min</span>` : ''}</div>
    ${ingList(o, 'Ingredientes para ti')}
    <div><span class="eyebrow">Preparação</span><ol style="margin:6px 0 0;padding-left:22px;display:flex;flex-direction:column;gap:6px">${(o.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    ${o.tips ? `<p class="small muted" style="margin:0">Dica: ${esc(o.tips)}</p>` : ''}
    <button class="btn ${chosen ? '' : 'primary'} block" data-a="eatToday" data-id="${o.id}">${chosen ? 'Desmarcar de hoje' : 'Comi esta hoje'}</button>
    <div class="grid2"><button class="btn" data-a="toShop" data-id="${o.id}">${ICON.cart} Para a lista</button><button class="btn" data-a="recipes" data-meal="${m.id}" data-swap="${o.id}">Trocar receita</button></div>`);
}
function ingList(o, title) {
  return `<section class="card" style="padding:12px 16px"><div class="row between"><span class="eyebrow">${esc(title)}</span><button class="btn ghost sm" data-a="homeGuide">Sem balança?</button></div><div class="list">${o.ingredients.map(x => `<div class="li" style="padding:9px 0;align-items:flex-start"><span class="grow">${esc(x.name)}${x.home ? `<span class="small" style="display:block;color:var(--acc2)">≈ ${esc(x.home)}</span>` : ''}</span><b style="font-variant-numeric:tabular-nums;white-space:nowrap">${esc(x.qty)}</b></div>`).join('')}</div></section>`;
}
function homeGuide() {
  openSheet(`<div class="row">${avatar('nutri')}<div><span class="eyebrow">Nutricionista</span><h2>Medir sem balança</h2></div></div>
    <p style="margin:0">Não precisas de pesar tudo. Usa as tuas mãos e utensílios de cozinha: em cada ingrediente vês a medida caseira a laranja.</p>
    <section class="card"><span class="eyebrow">A tua mão é a medida</span><div class="list">
      <div class="li"><span class="pill acc">Palma</span><span class="grow small"><b>Proteína</b>Carne, peixe ou tofu do tamanho e grossura da palma da mão (sem dedos) ≈ 100 g cru.</span></div>
      <div class="li"><span class="pill acc">Punho</span><span class="grow small"><b>Hidratos</b>Arroz, massa ou batata já cozidos do tamanho do teu punho fechado ≈ 1 chávena.</span></div>
      <div class="li"><span class="pill acc">2 mãos</span><span class="grow small"><b>Legumes e salada</b>Duas mãos-cheias ou mais. À vontade.</span></div>
      <div class="li"><span class="pill acc">Polegar</span><span class="grow small"><b>Gordura</b>Azeite, manteiga de amendoim ou frutos secos: o tamanho do polegar ≈ 1 colher de sopa.</span></div></div></section>
    <section class="card"><span class="eyebrow">Utensílios</span><div class="list small">
      <div class="li"><span class="grow">1 colher de sopa (c. sopa)</span><b>15 ml · ≈ 13 g de azeite · ≈ 8 g de aveia · ≈ 13 g de arroz cru</b></div>
      <div class="li"><span class="grow">1 colher de chá (c. chá)</span><b>5 ml · ≈ 4,5 g de azeite</b></div>
      <div class="li"><span class="grow">1 chávena</span><b>250 ml · ≈ 80 g de aveia · ≈ 150 g de arroz cozido</b></div>
      <div class="li"><span class="grow">1 copo</span><b>200 ml</b></div>
      <div class="li"><span class="grow">1 mão-cheia</span><b>≈ 30 g de frutos secos · ≈ 40 g de legumes</b></div></div></section>
    <p class="small muted" style="margin:0">As medidas caseiras são aproximadas. Se quiseres afinar, pesa durante uma semana: depois o olho já aprendeu.</p>`);
}
function recipesSheet() {
  const P = S.profile, f = recFilter, q = f.q.trim().toLowerCase();
  const list = RECIPES.filter(r => (f.cat === 'todas' || r.cat === f.cat) && (!f.fit || recipeOK(r, P)) && (!q || (r.name + ' ' + r.ingredients.map(i => FOODS[i.food]?.name || '').join(' ')).toLowerCase().includes(q)));
  const target = ctx.mealId ? S.meals.find(m => m.id === ctx.mealId) : null;
  openSheet(`<h2>${target ? (ctx.swapId ? 'Trocar receita' : 'Adicionar a ' + esc(target.name)) : 'Receitas'}</h2>
    <label class="search">${ICON.search}<input id="recQ" type="search" placeholder="Procurar receita ou ingrediente" value="${esc(f.q)}" aria-label="Procurar"></label>
    <div class="chips">${[['todas', 'Todas'], ...Object.entries(CAT_NAME)].map(([k, l]) => `<button class="chip" aria-pressed="${f.cat === k}" data-a="recCat" data-v="${k}">${l}</button>`).join('')}</div>
    <label class="row small"><input type="checkbox" id="recFit" ${f.fit ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--acc)"> Só as que respeitam o meu perfil</label>
    <div class="grid2">${list.map(r => `<button class="rcard" style="width:auto" data-a="pickRec" data-id="${r.id}"><div class="ph" style="height:110px">${recipeImg({rid: r.id})}</div><div class="bd"><span class="nm small">${esc(r.name)}</span><span class="small muted">${CAT_NAME[r.cat]} · ${r.kcal} kcal</span></div></button>`).join('') || '<div class="empty" style="grid-column:1/-1">Nenhuma receita encontrada.</div>'}</div>`);
}
function recSheet(rid) {
  const r = RECM[rid]; if (!r) return; const target = ctx.mealId ? S.meals.find(m => m.id === ctx.mealId) : S.meals.find(m => m.cat === r.cat);
  const o = scaleRecipe(r, target?.kcalTarget || r.kcal);
  openSheet(`<div style="height:200px;border-radius:18px;overflow:hidden;background:var(--s2)">${recipeImg(o)}</div>${credit(r)}
    <span class="eyebrow">${CAT_NAME[r.cat]}</span><h2>${esc(r.name)}</h2>
    <div class="row wrap"><span class="pill acc">${o.kcal} kcal</span><span class="pill">${o.prot} g proteína</span>${recipeOK(r, S.profile) ? '' : '<span class="pill bad">Não respeita o teu perfil</span>'}</div>
    ${ingList(o, 'Ingredientes' + (target ? ' (ajustados a ' + target.name + ')' : ''))}
    <div><span class="eyebrow">Preparação</span><ol style="margin:6px 0 0;padding-left:22px;display:flex;flex-direction:column;gap:6px">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    ${S.meals.length ? `<div class="field"><label for="recSlot">${ctx.swapId ? 'Substituir na refeição' : 'Adicionar ao plano em'}</label><select id="recSlot">${S.meals.map(m => `<option value="${m.id}" ${target && m.id === target.id ? 'selected' : ''}>${esc(m.name)} (≈ ${m.kcalTarget} kcal)</option>`).join('')}</select></div>
    <button class="btn primary block" data-a="addRec" data-id="${r.id}">${ctx.swapId ? 'Trocar' : 'Adicionar ao plano'}</button>` : ''}
    <button class="btn ghost block" data-a="recipes">Voltar às receitas</button>`);
}
function shoppingSheet() {
  openSheet(`<div class="row between"><h2>Lista de compras</h2><span class="muted small">${S.shopping.filter(x => !x.done).length} por comprar</span></div>
    <form data-form="shop" class="row"><div class="field" style="flex:1"><input id="shopIn" placeholder="Adicionar artigo" aria-label="Artigo"></div><button class="btn primary" type="submit" aria-label="Adicionar">${ICON.plus}</button></form>
    <div class="list">${S.shopping.map(x => `<div class="li"><button class="check" role="checkbox" aria-checked="${x.done}" data-a="shopToggle" data-id="${x.id}" aria-label="${esc(x.text)}">${ICON.check}</button><div class="grow" style="${x.done ? 'text-decoration:line-through;opacity:.5' : ''}">${esc(x.text)}</div><button class="btn ghost sm" data-a="shopDel" data-id="${x.id}" aria-label="Remover">×</button></div>`).join('') || '<div class="empty">Lista vazia. Abre uma receita e toca em “Para a lista”.</div>'}</div>
    ${S.shopping.length ? `<div class="grid2"><button class="btn" data-a="shopCopy">Copiar lista</button><button class="btn" data-a="shopClear">Limpar comprados</button></div>` : ''}`);
}
function nutriGuide() {
  const R = NU.rules;
  openSheet(`<div class="row">${avatar('nutri')}<div><span class="eyebrow">Nutricionista</span><h2>Guia de alimentação</h2></div></div>
    ${S.targets ? `<div class="row wrap"><span class="pill acc">${S.targets.kcal} kcal</span><span class="pill">${S.targets.prot} g proteína</span><span class="pill">${S.targets.carb} g hidratos</span><span class="pill">${S.targets.fat} g gordura</span><span class="pill">${nf.format(S.targets.water)} L água</span></div>` : ''}
    <section class="card"><span class="eyebrow">Regras práticas</span><ul class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px">${(R.advice || []).map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>
    <section class="card"><span class="eyebrow">Equivalências (trocas)</span><div class="list">${(R.equivalents || []).map(e => `<div class="li small"><span class="grow"><b>${esc(e.group || '')}</b>${esc(e.text || '')}</span></div>`).join('')}</div></section>`);
}

/* ---------- EVOLUÇÃO ---------- */
const METRICS = {peso: ['Peso', 'kg'], cintura: ['Cintura', 'cm'], anca: ['Anca', 'cm'], peito: ['Peito', 'cm'], braco: ['Braço', 'cm'], coxa: ['Coxa', 'cm'], gordura: ['Gordura estimada', '%']};
function metricVal(m, k) { return k === 'gordura' ? bodyFat(S.profile, m) : m[k]; }
function chartSvg(key) {
  const pts = sortedMeasures().map(m => ({d: m.date, v: metricVal(m, key)})).filter(p => p.v != null && p.v !== '' && !isNaN(p.v));
  if (pts.length < 2) return `<div class="empty">${pts.length ? 'Na próxima avaliação aparece o gráfico.' : 'Sem registos de ' + METRICS[key][0].toLowerCase() + '.'}</div>`;
  const W = 340, H = 180, L = 36, R = 14, T = 14, B = 26, xs = pts.map(p => parseKey(p.d).getTime()), ys = pts.map(p => +p.v);
  let lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo < 1) { hi += .5; lo -= .5; } const py = (hi - lo) * .15; lo -= py; hi += py;
  const x0 = xs[0], x1 = xs[xs.length - 1] === x0 ? x0 + 1 : xs[xs.length - 1];
  const X = t => L + (t - x0) / (x1 - x0) * (W - L - R), Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)},${Y(ys[i]).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução de ${METRICS[key][0]}"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5A36" stop-opacity=".35"/><stop offset="1" stop-color="#FF5A36" stop-opacity="0"/></linearGradient></defs>
    ${[0, .5, 1].map(f => { const v = lo + (hi - lo) * f; return `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2A303A"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${nf.format(v)}</text>`; }).join('')}
    <path d="${line}L${X(xs[xs.length - 1])},${H - B}L${X(x0)},${H - B}Z" fill="url(#gA)"/><path d="${line}" fill="none" stroke="#FF7A3C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${X(xs[i])}" cy="${Y(ys[i])}" r="3.5" fill="#0A0C0F" stroke="#FF7A3C" stroke-width="2"/>`).join('')}<circle cx="${X(xs[xs.length - 1])}" cy="${Y(ys[ys.length - 1])}" r="6" fill="#FFA23A"/>
    <text x="${L}" y="${H - 6}">${fmtD(pts[0].d)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtD(pts[pts.length - 1].d)}</text></svg>`;
}
function vEvolucao() {
  const P = S.profile, t = dkey(), due = P.nextEval && P.nextEval <= t;
  const tabs = `<div class="tabsbar" role="tablist">${[['resumo', 'Resumo'], ['relatorios', 'Relatórios'], ['fotos', 'Fotos'], ['treinos', 'Treinos']].map(([k, l]) => `<button role="tab" aria-selected="${evoTab === k}" data-a="evoTab" data-v="${k}">${l}</button>`).join('')}</div>`;
  const head = `<section class="card" style="${due ? 'border-color:var(--acc)' : ''}"><div class="row between"><div><span class="eyebrow">Próxima avaliação</span><h3>${P.nextEval ? (due ? 'Hoje: está na hora!' : fmtD(P.nextEval, {weekday: 'long', day: 'numeric', month: 'long'})) : '—'}</h3></div><span class="pill ${due ? 'acc' : ''}">de ${P.evalEvery} em ${P.evalEvery} dias</span></div>
    <button class="btn ${due ? 'primary' : ''} block" data-a="newEval">Registar avaliação ${due ? '' : 'antecipada'}</button></section>`;
  if (evoTab === 'resumo') {
    const ms = sortedMeasures(), last = ms[ms.length - 1], first = ms[0], mc = last ? metricsOf(last, P) : {};
    return `${tabs}${head}
    ${last ? `<div class="stats"><div class="stat"><span class="eyebrow">Peso</span><span class="big">${nf.format(last.peso || P.weight)}</span><span class="small muted">${first && first !== last && first.peso ? `${last.peso - first.peso > 0 ? '+' : ''}${nf.format(r1(last.peso - first.peso))} kg` : 'kg'}</span></div>
      <div class="stat"><span class="eyebrow">IMC</span><span class="big">${mc.bmi ? nf.format(mc.bmi) : '—'}</span><span class="small muted">${esc(mc.bmiBand || '')}</span></div>
      <div class="stat"><span class="eyebrow">Gordura</span><span class="big">${mc.bf ? nf.format(mc.bf) + '%' : '—'}</span><span class="small muted">${esc(mc.bfBand || 'mede cintura e pescoço')}</span></div></div>` : ''}
    <div class="chips">${Object.entries(METRICS).map(([k, [l]]) => `<button class="chip" aria-pressed="${metric === k}" data-a="metric" data-v="${k}">${l}</button>`).join('')}</div>
    <section class="card chart"><span class="eyebrow">${METRICS[metric][0]} (${METRICS[metric][1]})</span>${chartSvg(metric)}</section>
    ${ms.length > 1 ? `<section class="card"><span class="eyebrow">Evolução por zona do corpo</span><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums">
      <thead><tr class="small muted"><th style="text-align:left;padding:6px 0">Medida</th><th style="text-align:right">Início</th><th style="text-align:right">Última</th><th style="text-align:right">Total</th></tr></thead><tbody>
      ${Object.entries(METRICS).map(([k, [l, u]]) => { const v = ms.map(m => metricVal(m, k)).filter(x => x != null && x !== ''); if (v.length < 2) return ''; const dl = v[v.length - 1] - v[0]; const goodDir = ['braco', 'peito'].includes(k) ? dl > 0 : dl < 0;
        return `<tr style="border-top:1px solid var(--line)"><td style="padding:9px 0;font-weight:700">${l} <span class="muted small">${u}</span></td><td style="text-align:right">${nf.format(v[0])}</td><td style="text-align:right;font-weight:800">${nf.format(v[v.length - 1])}</td><td style="text-align:right;font-weight:800;color:${dl === 0 ? 'var(--muted)' : goodDir ? 'var(--good)' : 'var(--acc2)'}">${dl > 0 ? '+' : ''}${nf.format(r1(dl))}</td></tr>`; }).join('')}</tbody></table></div></section>` : ''}`;
  }
  if (evoTab === 'relatorios') {
    const rs = [...S.reports].reverse();
    return `${tabs}${head}${rs.length ? rs.map(r => `<button class="card" style="text-align:left;color:var(--ink)" data-a="report" data-id="${r.id}"><div class="row between"><b>${r.initial ? 'Avaliação inicial' : 'Avaliação quinzenal'}</b><span class="small muted">${fmtD(r.date, {day: 'numeric', month: 'long', year: 'numeric'})}</span></div>
      <span class="small muted">${r.metrics?.peso ? nf.format(r.metrics.peso) + ' kg · ' : ''}${r.metrics?.bmiBand || ''}${r.changes?.length ? ' · ' + esc(r.changes[0]) : ''}</span></button>`).join('') : '<div class="empty">Ainda sem relatórios.</div>'}`;
  }
  if (evoTab === 'fotos') {
    if (!photosLoaded) { loadPhotos().then(render); return `${tabs}<p class="muted">A carregar fotos…</p>`; }
    const dates = [...new Set(photos.map(p => p.date))].sort();
    if (!cmp.a || !dates.includes(cmp.a)) cmp.a = dates[0] || null; if (!cmp.b || !dates.includes(cmp.b)) cmp.b = dates[dates.length - 1] || null;
    const pick = d => photos.find(p => p.date === d && p.pose === cmp.pose), A = pick(cmp.a), B = pick(cmp.b);
    const sel = k => `<select id="cmp_${k}" data-cmp="${k}">${dates.map(d => `<option value="${d}" ${cmp[k] === d ? 'selected' : ''}>${fmtD(d, {day: 'numeric', month: 'short', year: 'numeric'})}</option>`).join('')}</select>`;
    return `${tabs}<p class="small muted" style="margin:0">${esc((AS.photo_protocol || [])[0] || '')} As fotos ficam só neste telemóvel.</p>
    ${dates.length ? `<section class="card"><span class="eyebrow">Antes e depois</span><div class="grid2"><div class="field"><label for="cmp_a">Antes</label>${sel('a')}</div><div class="field"><label for="cmp_b">Depois</label>${sel('b')}</div></div>
      <div class="chips">${['Frente', 'Lado', 'Costas'].map(p => `<button class="chip" aria-pressed="${cmp.pose === p}" data-a="pose" data-v="${p}">${p}</button>`).join('')}<button class="chip" aria-pressed="${cmp.mode === 'sobrepor'}" data-a="cmpMode">Sobrepor</button></div>
      ${cmp.mode === 'sobrepor' && A && B ? `<div class="overlay"><img src="${A.img}" alt="Antes"><img id="ovB" src="${B.img}" alt="Depois" style="clip-path:inset(0 0 0 50%)"><span class="tag">Antes</span><span class="tag r">Depois</span></div><input type="range" min="0" max="100" value="50" id="ovRange" aria-label="Deslizar">`
      : `<div class="compare"><figure>${A ? `<img src="${A.img}" alt="Antes">` : '<div class="noimg" style="font-size:1rem">Sem foto</div>'}<span class="tag">Antes</span></figure><figure>${B ? `<img src="${B.img}" alt="Depois">` : '<div class="noimg" style="font-size:1rem">Sem foto</div>'}<span class="tag">Depois</span></figure></div>`}</section>` : ''}
    <button class="btn primary block" data-a="newPhoto">${ICON.plus} Adicionar fotos</button>
    ${dates.length ? [...dates].reverse().map(d => `<span class="eyebrow">${fmtD(d, {day: 'numeric', month: 'long', year: 'numeric'})}</span><div class="photos">${photos.filter(p => p.date === d).map(p => `<figure><img src="${p.img}" alt="${esc(p.pose)}"><figcaption>${esc(p.pose)}</figcaption><button class="del" data-a="delPhoto" data-id="${p.id}" aria-label="Apagar">×</button></figure>`).join('')}</div>`).join('')
      : `<div class="empty">${(AS.photo_protocol || []).map(esc).join('<br>')}</div>`}`;
  }
  const ss = [...S.sessions].reverse(), wk = [...(S.walks || [])].reverse();
  return `${tabs}<div class="stats"><div class="stat"><span class="eyebrow">Total</span><span class="big">${S.sessions.length}</span><span class="small muted">treinos</span></div><div class="stat"><span class="eyebrow">Semana</span><span class="big">${weekSessions()}</span><span class="small muted">treinos</span></div><div class="stat"><span class="eyebrow">Caminhadas</span><span class="big">${nf.format(r1((S.walks || []).reduce((a, w) => a + w.km, 0)))}</span><span class="small muted">km</span></div></div>
  ${ss.length || wk.length ? `<section class="card"><div class="list">${[...ss.map(s => ({d: s.date, h: `<b>${esc(s.title)}</b><span class="small muted">${fmtD(s.date, {weekday: 'short', day: 'numeric', month: 'short'})} · ${s.durationMin} min · ${s.done.length} exercícios</span>`})), ...wk.map(w => ({d: w.date, h: `<b>${esc(w.type)}</b><span class="small muted">${fmtD(w.date, {weekday: 'short', day: 'numeric', month: 'short'})} · ${nf.format(w.km)} km · ${w.min} min</span>`}))].sort((a, b) => b.d.localeCompare(a.d)).map(x => `<div class="li"><div class="grow">${x.h}</div></div>`).join('')}</div></section>` : '<div class="empty">Quando terminares um treino, fica aqui registado.</div>'}`;
}
function evalSheet() {
  const P = S.profile, last = sortedMeasures().slice(-1)[0] || {};
  openSheet(`<div class="row">${avatar('aval')}<div><span class="eyebrow">Avaliador físico</span><h2>Avaliação de ${fmtD(dkey(), {day: 'numeric', month: 'long'})}</h2></div></div>
    <p class="small muted" style="margin:0">${esc((AS.measurement_tips || [])[0] || 'Mede de manhã, em jejum, sempre nas mesmas condições.')}</p>
    <form data-form="eval" style="display:flex;flex-direction:column;gap:12px">
      <div class="grid2">${['peso', 'cintura', 'anca', 'pescoco', 'peito', 'braco', 'coxa', 'fc_repouso'].map(id => { const mm = AS.measurements.find(x => x.id === id) || {name: id, unit: ''};
        return `<div class="field"><label for="e_${id}">${esc(mm.name)} (${esc(mm.unit)})</label><input id="e_${id}" inputmode="decimal" placeholder="${last[id] ?? ''}" ${id === 'peso' ? 'required' : ''}></div>`; }).join('')}</div>
      <details><summary style="cursor:pointer;font-weight:800;padding:8px 0">Testes físicos (recomendado)</summary><div style="display:flex;flex-direction:column;gap:12px">${testsForm(P, {})}</div></details>
      <button class="btn primary block" type="submit">Enviar à equipa</button></form>`);
}
function reportSheet(id) {
  const r = S.reports.find(x => x.id === id); if (!r) return; const m = r.metrics || {};
  openSheet(`<span class="eyebrow" style="color:var(--acc2)">${r.initial ? 'Avaliação inicial' : 'Avaliação quinzenal'} · ${fmtD(r.date, {day: 'numeric', month: 'long', year: 'numeric'})}</span>
    <h2 style="font-size:2rem">${r.initial ? `${esc(S.profile.name || '')}, aqui está o teu plano` : 'O que a equipa achou'}</h2>
    <div class="stats"><div class="stat"><span class="eyebrow">Peso</span><span class="big">${m.peso ? nf.format(m.peso) : '—'}</span><span class="small muted">kg</span></div>
      <div class="stat"><span class="eyebrow">IMC</span><span class="big">${m.bmi ? nf.format(m.bmi) : '—'}</span><span class="small muted">${esc(m.bmiBand || '')}</span></div>
      <div class="stat"><span class="eyebrow">Meta</span><span class="big">${S.targets?.kcal || '—'}</span><span class="small muted">kcal/dia</span></div></div>
    ${r.changes?.length && !r.initial ? `<section class="card" style="border-color:var(--acc)"><span class="eyebrow" style="color:var(--acc2)">Alterações ao plano</span><ul style="margin:0;padding-left:18px">${r.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>` : ''}
    ${Object.keys(TEAM).map(k => (r.comments[k] || []).filter(Boolean).length ? `<section class="spec" style="--c:${TEAM[k].color}"><div class="row">${avatar(k)}<b>${TEAM[k].name}</b></div><ul>${r.comments[k].filter(Boolean).map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>` : '').join('')}
    <p class="small muted" style="margin:0">${esc(AS.disclaimer || 'Estimativas para orientação. Não substituem um profissional de saúde.')}</p>
    <button class="btn primary block" data-a="close">Ver o meu plano</button>`);
}

/* ---------- EQUIPA ---------- */
function vEquipa() {
  const c = coachCtx(), recs = recommendations(c, 6), lastRep = [...S.reports].reverse()[0];
  const t = dkey(), hab = S.habits[t] || {};
  return `<section class="card"><span class="eyebrow">A tua equipa virtual</span><p class="small muted" style="margin:0">Quatro especialistas que trabalham com os teus dados. As regras deles seguem orientações da OMS, do ACSM e de nutrição clínica, mas não substituem um profissional.</p>
    <div class="list">${Object.keys(TEAM).map(k => `<div class="li">${avatar(k)}<div class="grow"><b>${TEAM[k].name}</b><span class="small muted">${TEAM[k].does}</span>${lastRep?.comments?.[k]?.[0] ? `<span class="small" style="display:block;margin-top:4px">“${esc(lastRep.comments[k].filter(Boolean)[0].slice(0, 140))}${lastRep.comments[k][0].length > 140 ? '…' : ''}”</span>` : ''}</div></div>`).join('')}</div>
    ${lastRep ? `<button class="btn block" data-a="report" data-id="${lastRep.id}">Ver último relatório</button>` : ''}</section>
  <section class="card"><span class="eyebrow">Recomendações para ti</span><div class="list">${recs.map(r => `<div class="li" style="align-items:flex-start"><span class="pill ${r.priority === 1 ? 'acc' : ''}" style="margin-top:2px">${r.priority === 1 ? 'Importante' : esc(r.area)}</span><div class="grow"><b>${esc(r.title)}</b><span class="small muted">${esc(r.text)}</span></div></div>`).join('') || '<p class="muted">Sem recomendações por agora.</p>'}</div></section>
  <section class="card"><div class="row between"><span class="eyebrow">Hábitos de hoje</span></div><div class="grid2">${habitsList().map(h => habitBtn(h, hab)).join('')}</div></section>
  <button class="card" style="text-align:left;color:var(--ink);border-color:color-mix(in srgb,var(--good) 40%,var(--line))" data-a="walks"><div class="row">${ICON.walk.replace('<svg', '<svg width="34" height="34" style="color:var(--good)"')}<div><b>Caminhar ou correr perto de ti</b><span class="small muted" style="display:block">Parques e percursos próximos, com a sessão certa para o teu nível. Regista distância e tempo.</span></div></div></button>
  ${c.plateau_weeks >= 3 ? `<section class="card"><span class="eyebrow">Peso parado há ${c.plateau_weeks} semanas</span><ol class="small" style="margin:0;padding-left:20px">${CO.plateau_protocol.map(p => `<li>${esc(typeof p === 'string' ? p : p.text || '')}</li>`).join('')}</ol></section>` : ''}
  <section class="card"><span class="eyebrow">Motivação</span><p style="margin:0;font-family:var(--display);font-size:1.4rem;font-weight:800">“${esc(CO.motivation[new Date().getDate() % CO.motivation.length])}”</p></section>`;
}

/* ---------- caminhadas e corridas por localização ---------- */
let walkState = null;
function walkPlan() {
  const P = S.profile, lv = LVL[P.level] || 1, bmi = S.targets?.bmi || 25, joelho = (P.limits || []).includes('joelho');
  if (P.flagged || bmi >= 35 || joelho) return {type: 'Caminhada', title: 'Caminhada a ritmo moderado', text: '30 a 40 minutos a um ritmo em que consigas falar mas não cantar. Terreno plano.', km: 2.5};
  if (lv === 1) return hasGoal(P, 'Ganhar condição física') ? {type: 'Caminhada e corrida', title: 'Intervalos caminhada e corrida', text: '5 min a andar, depois 8 vezes: 1 min a correr devagar + 2 min a andar. Termina com 5 min a andar.', km: 3} : {type: 'Caminhada', title: 'Caminhada rápida', text: '30 a 45 minutos em passo rápido. Se te sentires bem, faz 3 subidas curtas.', km: 3.5};
  if (lv === 2) return {type: 'Corrida', title: 'Corrida leve', text: '5 min a aquecer a andar, 20 a 25 min de corrida leve (consegues falar frases curtas), 5 min a andar.', km: 4};
  return {type: 'Corrida', title: 'Corrida com mudanças de ritmo', text: '10 min leve, 6 vezes 1 min rápido + 2 min leve, 10 min leve.', km: 6};
}
function walksSheet() {
  const w = walkPlan(), st = walkState;
  openSheet(`<div class="row">${avatar('coach')}<div><span class="eyebrow">Sessão sugerida para ti</span><h2>${esc(w.title)}</h2></div></div>
    <p style="margin:0">${esc(w.text)}</p><span class="pill acc" style="align-self:flex-start">Objetivo: cerca de ${nf.format(w.km)} km</span>
    ${st?.tracking ? `<section class="card" style="border-color:var(--good)"><span class="eyebrow" style="color:var(--good)">A registar…</span><div class="stats"><div class="stat"><span class="eyebrow">Distância</span><span class="big" id="wkKm">${nf.format(r1(st.km))}</span><span class="small muted">km</span></div><div class="stat"><span class="eyebrow">Tempo</span><span class="big" id="wkT">${fmtSec(Math.floor((Date.now() - st.start) / 1000))}</span><span class="small muted">min</span></div><div class="stat"><span class="eyebrow">Ritmo</span><span class="big" id="wkP">—</span><span class="small muted">min/km</span></div></div><button class="btn primary block" data-a="walkStop">Terminar e guardar</button></section>`
      : `<button class="btn primary block" data-a="walkStart">${ICON.play} Começar a registar com GPS</button>`}
    <section class="card"><div class="row between"><span class="eyebrow">Sítios perto de ti</span><button class="btn sm" data-a="walkFind">${ICON.map} Procurar</button></div>
      <div id="walkList">${st?.places ? placesHtml(st.places) : '<p class="small muted" style="margin:0">Toca em Procurar. O telemóvel pede autorização para usar a localização; ela não sai do teu telemóvel exceto para pedir o mapa ao OpenStreetMap.</p>'}</div></section>
    <p class="credit">Mapas e locais: © colaboradores do OpenStreetMap.</p>`);
}
function placesHtml(list) {
  if (!list.length) return '<p class="small muted" style="margin:0">Não encontrei parques ou percursos com nome perto de ti. Experimenta uma volta ao quarteirão ou uma zona pedonal.</p>';
  return `<div class="list">${list.slice(0, 12).map(p => `<div class="li"><span class="pill ${p.kind === 'Parque' ? 'good' : ''}">${esc(p.kind)}</span><div class="grow"><b>${esc(p.name)}</b><span class="small muted">a ${p.dist < 1 ? Math.round(p.dist * 1000) + ' m' : nf.format(r1(p.dist)) + ' km'}</span></div><a class="btn sm" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking" target="_blank" rel="noopener">Ir</a></div>`).join('')}</div>`;
}
const hav = (a, b, c, d) => { const R = 6371, t = x => x * Math.PI / 180, dl = t(c - a), dn = t(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
function getPos() { return new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('Sem GPS')); navigator.geolocation.getCurrentPosition(p => res(p.coords), rej, {enableHighAccuracy: true, timeout: 15000, maximumAge: 60000}); }); }
async function findPlaces() {
  const box = $('#walkList'); if (box) box.innerHTML = '<p class="small muted" style="margin:0">A procurar…</p>';
  try {
    const c = await getPos(), lat = c.latitude, lon = c.longitude;
    const q = `[out:json][timeout:20];(way["leisure"="park"]["name"](around:3000,${lat},${lon});relation["leisure"="park"]["name"](around:3000,${lat},${lon});way["leisure"="track"](around:3000,${lat},${lon});way["highway"~"footway|path|pedestrian|cycleway"]["name"](around:2000,${lat},${lon});relation["route"~"hiking|foot|running|fitness_trail"]["name"](around:6000,${lat},${lon});node["leisure"="fitness_station"](around:2500,${lat},${lon}););out center tags 80;`;
    const r = await fetch('https://overpass-api.de/api/interpreter', {method: 'POST', body: 'data=' + encodeURIComponent(q), headers: {'Content-Type': 'application/x-www-form-urlencoded'}});
    const j = await r.json(); const seen = new Set();
    const list = (j.elements || []).map(e => { const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, t = e.tags || {};
      const kind = t.leisure === 'park' ? 'Parque' : t.leisure === 'track' ? 'Pista' : t.route ? 'Percurso' : t.leisure === 'fitness_station' ? 'Máquinas ao ar livre' : t.highway === 'cycleway' ? 'Ciclovia' : 'Caminho';
      return {name: t.name || (kind === 'Pista' ? 'Pista de atletismo' : kind === 'Máquinas ao ar livre' ? 'Parque de exercício' : ''), kind, lat: la, lon: lo, dist: hav(lat, lon, la, lo)}; })
      .filter(p => p.name && p.lat && !seen.has(p.name + p.kind) && seen.add(p.name + p.kind)).sort((a, b) => a.dist - b.dist);
    walkState = Object.assign(walkState || {}, {places: list}); if (box) box.innerHTML = placesHtml(list);
  } catch (e) { if (box) box.innerHTML = `<p class="small" style="margin:0;color:var(--bad)">${e && e.code === 1 ? 'Não deste autorização para usar a localização. Ativa-a nas definições do browser.' : 'Não foi possível obter a localização ou o mapa. Confirma que tens internet e o GPS ligado.'}</p>`; }
}
function walkStart() {
  if (!navigator.geolocation) return toast('Este telemóvel não tem GPS disponível no browser.');
  walkState = Object.assign(walkState || {}, {tracking: true, start: Date.now(), km: 0, last: null});
  walkState.watch = navigator.geolocation.watchPosition(p => { const c = p.coords; if (c.accuracy > 40) return; const st = walkState; if (st.last) { const d = hav(st.last.latitude, st.last.longitude, c.latitude, c.longitude); if (d > .003 && d < .2) st.km += d; } st.last = c; }, () => toast('Sinal de GPS fraco.'), {enableHighAccuracy: true, maximumAge: 2000});
  walkState.iv = setInterval(() => { const st = walkState; if (!st?.tracking) return; const s = Math.floor((Date.now() - st.start) / 1000); const k = $('#wkKm'), tt = $('#wkT'), pp = $('#wkP'); if (k) k.textContent = nf.format(r1(st.km)); if (tt) tt.textContent = fmtSec(s); if (pp && st.km > .1) { const pace = s / 60 / st.km; pp.textContent = `${Math.floor(pace)}:${pad(Math.round(pace % 1 * 60))}`; } }, 1000);
  walksSheet(); toast('A registar. Mantém o ecrã ligado.');
}
function walkStop() {
  const st = walkState; if (!st) return; try { navigator.geolocation.clearWatch(st.watch); } catch {} clearInterval(st.iv);
  const min = Math.max(1, Math.round((Date.now() - st.start) / 60000)); S.walks = S.walks || []; S.walks.push({id: gid(), date: dkey(), km: r1(st.km), min, type: walkPlan().type});
  const h = S.habits[dkey()] = S.habits[dkey()] || {}; h.passos = true; save(); walkState = {places: st.places}; closeSheet(); render(); toast(`Guardado: ${nf.format(r1(st.km))} km em ${min} min`);
}

/* ---------- temporizador ---------- */
let rest = {end: 0, iv: null}, actx = null;
function beep() { try { if (!actx) return; [0, .25].forEach(t => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + t + .2); o.start(actx.currentTime + t); o.stop(actx.currentTime + t + .22); }); } catch {} }
function startRest(sec) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume && actx.resume(); } catch {} rest.end = Date.now() + sec * 1000; clearInterval(rest.iv); rest.iv = setInterval(tickRest, 250); tickRest(); }
function tickRest() { const left = Math.ceil((rest.end - Date.now()) / 1000), p = $('#restPill'); if (left <= 0) { clearInterval(rest.iv); p.hidden = true; beep(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {} toast('Descanso terminado. Próxima série!'); return; } p.hidden = false; p.querySelector('b').textContent = fmtSec(left); }
setInterval(() => { const el = $('#elapsed'); if (el && S.active) el.textContent = fmtSec(Math.floor((Date.now() - S.active.start) / 1000)); }, 1000);
function ensureActive(dayId) { if (S.active && S.active.dayId === dayId) return false; if (S.active) return null; S.active = {dayId, start: Date.now(), done: {}, sets: {}}; return true; }
function finishSession() { const a = S.active, d = dayById(a.dayId); S.sessions.push({id: gid(), date: dkey(new Date(a.start)), dayId: a.dayId, title: d?.title || 'Treino', durationMin: Math.max(1, Math.round((Date.now() - a.start) / 60000)), done: Object.keys(a.done), sets: a.sets});
  const h = S.habits[dkey()] = S.habits[dkey()] || {}; h.treino = true; S.active = null; save(); render(); toast('Treino registado. Grande trabalho!'); }

/* ---------- definições ---------- */
function settingsSheet() {
  openSheet(`<h2>Definições</h2>
    <section class="card"><span class="eyebrow">Perfis neste telemóvel</span><div class="list">${profiles.list.map(p => `<div class="li"><span class="avatar" style="background:var(--s3);color:var(--ink);font-weight:800">${esc((p.name || '?')[0].toUpperCase())}</span><div class="grow"><b>${esc(p.name || 'Sem nome')}</b>${p.id === profiles.cur ? '<span class="small muted">Perfil atual</span>' : ''}</div>${p.id === profiles.cur ? '' : `<button class="btn sm" data-a="switchProfile" data-id="${p.id}">Abrir</button>`}</div>`).join('')}</div>
      <button class="btn block" data-a="startNew">${ICON.plus} Novo perfil (outra pessoa)</button></section>
    <div class="grid2"><button class="btn" data-a="changePin">${ICON.lock} ${curProfile()?.pin ? 'Mudar PIN' : 'Definir PIN'}</button><button class="btn" data-a="lockNow">Bloquear</button></div>
    <form data-form="settings" class="grid2" style="align-items:end"><div class="field"><label for="s_every">Avaliar a cada</label><select id="s_every">${[7, 14, 15, 21, 28].map(n => `<option value="${n}" ${+S.profile.evalEvery === n ? 'selected' : ''}>${n} dias</option>`).join('')}</select></div><button class="btn" type="submit">Guardar</button></form>
    <button class="btn block" data-a="toggleSupps">${S.profile.supps ? 'Esconder' : 'Mostrar'} suplementos (opcional)</button>
    <button class="btn block" data-a="redo">Refazer avaliação inicial</button>
    <section class="card"><span class="eyebrow">Cópias e partilha</span>
      <button class="btn block" data-a="sharePlan">Enviar o meu plano a outra pessoa</button>
      <div class="grid2"><button class="btn" data-a="exportFile">Guardar cópia</button><label class="btn" for="impFile">Abrir ficheiro</label></div><input id="impFile" type="file" accept="application/json,.json" hidden>
      <p class="small muted" style="margin:0">Os dados ficam só neste telemóvel. Guarda uma cópia de vez em quando (as fotos não entram).</p></section>
    <button class="btn danger" data-a="wipe">Apagar este perfil</button>
    <p class="credit">Evolui · fotos de exercícios: free-exercise-db (domínio público) · fotos de pratos: Pexels/Unsplash (créditos em cada receita) · mapas: OpenStreetMap.</p>`);
}
async function shareOrDownload(name, text, title) {
  const blob = new Blob([text], {type: 'application/json'});
  try { const f = new File([blob], name, {type: 'application/json'}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title}); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Ficheiro guardado'); } catch { toast('Não foi possível guardar o ficheiro.'); }
}
function importJson(txt) {
  try { const o = JSON.parse(txt);
    if (o.type === 'evolui-plano' && Array.isArray(o.days)) return confirmBox('Usar este plano de treino e refeições no teu perfil?', 'Usar plano', () => { S.days = o.days; S.meals = o.meals || S.meals; save(); render(); toast('Plano importado'); }, 'primary');
    if (o.profile && Array.isArray(o.days)) return confirmBox('Substituir os dados deste perfil pela cópia?', 'Substituir', () => { S = normalize(o); save(); render(); toast('Cópia restaurada'); }, 'primary');
    throw 0;
  } catch { toast('Este ficheiro não é uma cópia da Evolui.'); }
}
async function deleteProfile(id) {
  try { localStorage.removeItem(keyOf(id)); } catch {} try { for (const p of (await idbAll()).filter(p => p.pid === id)) await idbDel(p.id); } catch {}
  profiles.list = profiles.list.filter(p => p.id !== id); profiles.cur = profiles.list[0]?.id || null; saveProfiles(); setUnlocked(null);
  S = profiles.cur ? loadProfile(profiles.cur) : blank(); lockTarget = null; closeSheet(); render(); toast('Perfil apagado');
}

/* ---------- ações ---------- */
const A = {
  close: closeSheet,
  confirmYes: () => { const f = onConfirm; onConfirm = null; closeSheet(); f && f(); },
  settings: settingsSheet,
  startNew: () => { closeSheet(); setUnlocked(null); lockTarget = null; const id = newProfileId(); setUnlocked(id); ctx.wiz = {}; save(); render(); window.scrollTo(0, 0); },
  lockPick: ds => { lockTarget = ds.id; pinBuf = ''; pinMsg = ''; render(); },
  lockOpen: ds => { lockTarget = null; setUnlocked(ds.id); switchProfile(ds.id); },
  lockNow: () => { closeSheet(); setUnlocked(null); lockTarget = profiles.cur; pinBuf = ''; render(); },
  switchProfile: ds => { const t = profiles.list.find(x => x.id === ds.id); closeSheet(); if (t && t.pin) { setUnlocked(null); lockTarget = ds.id; pinBuf = ''; pinMsg = ''; render(); } else { setUnlocked(ds.id); switchProfile(ds.id); } },
  pinDel: () => { pinBuf = pinBuf.slice(0, -1); render(); },
  pinKey: async ds => {
    if (Date.now() < pinWaitUntil || pinBuf.length >= 4) return; pinBuf += ds.v; pinMsg = ''; render(); if (pinBuf.length < 4) return;
    const tid = lockTarget || profiles.cur || profiles.list[0].id, t = profiles.list.find(x => x.id === tid);
    if (t && (await hashPin(pinBuf, t.salt)) === t.pin) { pinFails = 0; pinBuf = ''; lockTarget = null; setUnlocked(tid); switchProfile(tid); return; }
    pinFails++; pinBuf = ''; pinMsg = 'PIN errado. Tenta de novo.'; try { navigator.vibrate && navigator.vibrate(150); } catch {}
    if (pinFails >= 5) { pinWaitUntil = Date.now() + 30000 * (pinFails - 4); const iv = setInterval(() => { render(); if (Date.now() >= pinWaitUntil) clearInterval(iv); }, 1000); }
    render();
  },
  pinForgot: () => { const tid = lockTarget || profiles.cur; openSheet(`<h2>Esqueceste-te do PIN?</h2><p style="margin:0">Por segurança, o PIN não pode ser recuperado. Se este perfil for teu, podes apagá-lo e criar um novo. Os dados deste perfil perdem-se.</p><div class="grid2"><button class="btn" data-a="close">Voltar</button><button class="btn danger" data-a="pinWipe" data-id="${tid}">Apagar perfil</button></div>`); },
  pinWipe: ds => deleteProfile(ds.id),
  changePin: () => openSheet(`<h2>${curProfile()?.pin ? 'Mudar PIN' : 'Definir PIN'}</h2><form data-form="pin" style="display:flex;flex-direction:column;gap:12px">${curProfile()?.pin ? '<div class="field"><label for="pin_old">PIN atual</label><input id="pin_old" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' : ''}<div class="grid2"><div class="field"><label for="pin_new">Novo PIN</label><input id="pin_new" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div><div class="field"><label for="pin_new2">Repetir</label><input id="pin_new2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div></div><button class="btn primary" type="submit">Guardar PIN</button></form>`),
  wizPick: (ds, el) => { const P = S.profile; P[ds.k] = /^\d+$/.test(ds.v) ? +ds.v : ds.v; el.parentElement.querySelectorAll(`[data-k="${ds.k}"]`).forEach(b => b.setAttribute('aria-pressed', String(b === el))); save(); },
  foodPick: (ds, el) => { const P = S.profile, id = ds.id, L = new Set(P.foodLikes || []), N = new Set(P.foodNo || []);
    let st = L.has(id) ? 'no' : N.has(id) ? '' : 'like'; L.delete(id); N.delete(id); if (st === 'like') L.add(id); if (st === 'no') N.add(id);
    P.foodLikes = [...L]; P.foodNo = [...N]; save(); el.outerHTML = foodChip(id, st); },
  wizGoal: ds => { const P = S.profile, L = goalList(P).slice(), i = L.indexOf(ds.v); if (i >= 0) L.splice(i, 1); else L.push(ds.v); P.goals = L; P.goal = L[0] || ''; save(); render(); },
  wizScreen: (ds, el) => { S.profile.screening = S.profile.screening || {}; S.profile.screening[ds.q] = ds.v === 'true'; el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); save(); },
  wizBack: () => { S.step = Math.max(0, (S.step || 0) - 1); save(); render(); window.scrollTo(0, 0); },
  redo: () => { closeSheet(); S.onboarded = false; S.step = 1; ctx.wiz = {}; save(); render(); window.scrollTo(0, 0); },
  goDay: ds => { selDay = ds.id; go('treino'); },
  selDay: ds => { selDay = ds.id; render(); },
  startDay: ds => { if (S.active && S.active.dayId !== ds.id) { toast('Termina primeiro o treino que está a decorrer.'); selDay = S.active.dayId; return go('treino'); } ensureActive(ds.id); selDay = ds.id; save(); go('treino'); },
  toggleEx: ds => { const r = ensureActive(selDay); if (r === null) return toast('Tens outro treino a decorrer.'); if (r) toast('Treino iniciado');
    S.active.done[ds.id] ? delete S.active.done[ds.id] : (S.active.done[ds.id] = true); const d = dayById(selDay); save(); render();
    if (d && d.exercises.every(e => S.active.done[e.id])) confirmBox('Fizeste tudo! Terminar o treino?', 'Terminar', finishSession, 'primary');
    else if (S.active.done[ds.id]) { const x = findEx(ds.id).e; x && x.rest && startRest(x.rest); } },
  openEx: ds => exSheet(ds.id), openLib: ds => libSheet(ds.id),
  exDone: ds => { closeSheet(); A.toggleEx(ds); },
  video: (ds, el) => { const box = $('#vidBox'); if (box) box.innerHTML = `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ds.id)}?rel=0&modestbranding=1&playsinline=1&autoplay=1" title="Vídeo" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div><a class="small" href="https://www.youtube.com/watch?v=${encodeURIComponent(ds.id)}" target="_blank" rel="noopener">Abrir no YouTube</a>`; },
  swapEx: ds => { const {d, e: x} = findEx(ds.id); const cur = EXM[x.xid]; const alts = exCandidates(cur.group, S.profile, 3).filter(e => e.id !== cur.id);
    openSheet(`<h2>Trocar ${esc(cur.name)}</h2><p class="small muted" style="margin:0">Alternativas para ${esc(GROUP_NAME[cur.group])} adequadas ao teu local e limitações.</p><div style="display:flex;flex-direction:column;gap:10px">${alts.map(e => `<button class="ex" style="color:var(--ink);text-align:left" data-a="doSwap" data-id="${x.id}" data-x="${e.id}"><span class="th">${flip(e, 'flip flipmini" style="aspect-ratio:auto;height:100%')}</span><span class="grow"><b>${esc(e.name)}</b><span class="small muted">${LVL_NAME[e.level - 1]} · ${esc(e.equipment || '')}</span></span></button>`).join('')}</div>`); },
  doSwap: ds => { const {e: x} = findEx(ds.id); const ne = EXM[ds.x]; x.xid = ds.x; if (ne.is_timed) x.reps = ne.default_reps; save(); closeSheet(); render(); toast('Exercício trocado'); },
  rest: ds => startRest(+ds.s || 60), restAdd: () => { rest.end += 15000; tickRest(); }, restStop: () => { clearInterval(rest.iv); $('#restPill').hidden = true; },
  finish: () => confirmBox('Terminar e guardar o treino?', 'Terminar', finishSession, 'primary'),
  cancelSession: () => confirmBox('Descartar este treino? As cargas registadas perdem-se.', 'Descartar', () => { S.active = null; save(); render(); }),
  habit: ds => { const t = dkey(); const h = S.habits[t] = S.habits[t] || {}; h[ds.id] = !h[ds.id]; save(); render(); if (h[ds.id]) { const all = habitsList().every(x => h[x.id]); if (all) toast('Todos os hábitos de hoje feitos!'); } },
  quickMeal: ds => { const m = S.meals.find(x => x.id === ds.id), t = dkey(); if ((S.mealLog[t] || {})[m.id]) { delete S.mealLog[t][m.id]; save(); return render(); }
    openSheet(`<h2>${esc(m.name)}: o que comeste?</h2><div style="display:flex;flex-direction:column;gap:8px">${m.options.map(o => `<button class="option" data-a="eatToday" data-id="${o.id}"><span class="ic" style="overflow:hidden;padding:0">${recipeImg(o)}</span><span><b>${esc(o.name)}</b><span class="small muted">${o.kcal} kcal</span></span></button>`).join('')}</div>`); },
  eatToday: ds => { const {m, o} = findOpt(ds.id), t = dkey(); S.mealLog[t] = S.mealLog[t] || {}; if (S.mealLog[t][m.id] === o.id) delete S.mealLog[t][m.id]; else S.mealLog[t][m.id] = o.id; save(); closeSheet(); render(); },
  eatFav: ds => { eatFav = ds.v === '1'; render(); },
  fav: ds => { const {o} = findOpt(ds.id); o.fav = !o.fav; save(); render(); },
  openOpt: ds => optSheet(ds.id),
  toShop: ds => { const {o} = findOpt(ds.id); const have = new Set(S.shopping.filter(x => !x.done).map(x => x.text.toLowerCase())); let n = 0; o.ingredients.filter(i => i.qty !== 'q.b.').forEach(i => { const t = `${i.name} — ${i.qty}${i.home ? ' (≈ ' + i.home + ')' : ''}`; if (!have.has(t.toLowerCase())) { S.shopping.push({id: gid(), text: t, done: false}); n++; } }); save(); closeSheet(); render(); toast(n ? `${n} artigos na lista de compras` : 'Já estava tudo na lista'); },
  recipes: ds => { ctx.mealId = ds.meal || null; ctx.swapId = ds.swap || null; recipesSheet(); },
  recCat: ds => { recFilter.cat = ds.v; recipesSheet(); },
  pickRec: ds => recSheet(ds.id),
  addRec: ds => { const r = RECM[ds.id], m = S.meals.find(x => x.id === fv('recSlot')); if (!r || !m) return; const o = scaleRecipe(r, m.kcalTarget);
    if (ctx.swapId && m.options.some(x => x.id === ctx.swapId)) m.options = m.options.map(x => x.id === ctx.swapId ? o : x); else m.options.push(o);
    const sw = !!ctx.swapId; ctx.swapId = null; save(); closeSheet(); render(); toast(sw ? 'Receita trocada' : `Adicionada a ${m.name}`); },
  shopping: shoppingSheet, nutriGuide, homeGuide, supps: suppSheet,
  suppTake: (ds, el) => { const P = S.profile; P.suppsTaken = P.suppsTaken || []; P.suppsTaken = P.suppsTaken.includes(ds.id) ? P.suppsTaken.filter(x => x !== ds.id) : P.suppsTaken.concat(ds.id); save(); const on = P.suppsTaken.includes(ds.id); el.setAttribute('aria-pressed', on); el.textContent = on ? 'Tomo' : 'Não tomo'; if ($('#scrim').hidden) render(); },
  toggleSupps: () => { S.profile.supps = !S.profile.supps; save(); closeSheet(); render(); toast(S.profile.supps ? 'Suplementos visíveis em Comer' : 'Suplementos escondidos'); },
  shopToggle: ds => { const x = S.shopping.find(i => i.id === ds.id); x.done = !x.done; save(); shoppingSheet(); render(); },
  shopDel: ds => { S.shopping = S.shopping.filter(i => i.id !== ds.id); save(); shoppingSheet(); render(); },
  shopClear: () => { S.shopping = S.shopping.filter(i => !i.done); save(); shoppingSheet(); render(); },
  shopCopy: async () => { try { await navigator.clipboard.writeText(S.shopping.filter(x => !x.done).map(x => '• ' + x.text).join('\n')); toast('Lista copiada'); } catch { toast('Não foi possível copiar'); } },
  evoTab: ds => { evoTab = ds.v; render(); }, metric: ds => { metric = ds.v; render(); },
  newEval: evalSheet, report: ds => reportSheet(ds.id),
  pose: ds => { cmp.pose = ds.v; render(); }, cmpMode: () => { cmp.mode = cmp.mode === 'sobrepor' ? 'lado' : 'sobrepor'; render(); },
  newPhoto: () => openSheet(`<h2>Adicionar fotos</h2><ul class="small muted" style="margin:0;padding-left:18px">${(AS.photo_protocol || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul><form data-form="photo" style="display:flex;flex-direction:column;gap:12px"><div class="grid2"><div class="field"><label for="p_date">Data</label><input id="p_date" type="date" value="${dkey()}"></div><div class="field"><label for="p_pose">Posição</label><select id="p_pose"><option>Frente</option><option>Lado</option><option>Costas</option></select></div></div><div class="field"><label for="p_file">Fotografia</label><input id="p_file" type="file" accept="image/*" required></div><button class="btn primary" type="submit">Guardar foto</button></form>`),
  delPhoto: ds => confirmBox('Apagar esta foto?', 'Apagar', async () => { await idbDel(ds.id); photos = photos.filter(p => p.id !== ds.id); render(); }),
  walks: walksSheet, walkFind: findPlaces, walkStart, walkStop,
  sharePlan: () => shareOrDownload(`plano-${(S.profile.name || 'evolui').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`, JSON.stringify({type: 'evolui-plano', days: S.days, meals: S.meals}), 'Plano Evolui'),
  exportFile: () => shareOrDownload(`evolui-${(S.profile.name || 'perfil').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${dkey()}.json`, JSON.stringify(S), 'Cópia Evolui'),
  wipe: () => confirmBox('Apagar este perfil e todos os seus dados? Não dá para desfazer.', 'Apagar perfil', () => deleteProfile(profiles.cur))
};

document.addEventListener('click', e => {
  const lk = e.target.closest('a[href^="#"]');
  if (lk && VIEWS.includes(lk.getAttribute('href').slice(1))) { e.preventDefault(); if (lk.dataset.a && A[lk.dataset.a]) A[lk.dataset.a](lk.dataset, lk, e); else go(lk.getAttribute('href').slice(1)); return; }
  const el = e.target.closest('[data-a]'); if (!el) return; const fn = A[el.dataset.a]; if (!fn) return;
  if (el.tagName !== 'A' && el.tagName !== 'LABEL') e.preventDefault(); fn(el.dataset, el, e);
});
$('#scrim').addEventListener('click', e => { if (e.target.id === 'scrim') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#scrim').hidden) closeSheet(); });
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v) && v !== view) { view = v; render(); } });
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const k = f.dataset.form;
  if (k === 'wiz') {
    const st = STEPS[S.step || 0]; const skip = e.submitter?.dataset.skip;
    const err = skip ? null : await st.read(S.profile); if (err) return toast(err);
    if (skip && ctx.wiz) ctx.wiz.tests = {};
    save(); if ((S.step || 0) >= STEPS.length - 1) return finishWizard();
    S.step = (S.step || 0) + 1; save(); render(); window.scrollTo(0, 0); return;
  }
  if (k === 'eval') {
    const m = {id: gid(), date: dkey(), tests: readTests()};
    ['peso', 'cintura', 'anca', 'pescoco', 'peito', 'braco', 'coxa', 'fc_repouso'].forEach(id => { const v = fnum('e_' + id); if (v != null && !isNaN(v)) m[id] = v; });
    if (!m.peso) return toast('Indica pelo menos o peso.');
    S.measures = S.measures.filter(x => x.date !== m.date); S.measures.push(m);
    const rep = evaluate(m); save(); closeSheet(); evoTab = 'relatorios'; render(); reportSheet(rep.id); return;
  }
  if (k === 'pin') { const p = curProfile(); if (p.pin && (await hashPin(fv('pin_old'), p.salt)) !== p.pin) return toast('PIN atual errado.'); const a = fv('pin_new'); if (!/^\d{4}$/.test(a)) return toast('O PIN tem de ter 4 números.'); if (a !== fv('pin_new2')) return toast('Os dois PIN não são iguais.'); await setPin(p.id, a); setUnlocked(p.id); closeSheet(); render(); return toast('PIN guardado'); }
  if (k === 'settings') { S.profile.evalEvery = +fv('s_every') || 14; const last = sortedMeasures().slice(-1)[0]; if (last) S.profile.nextEval = addDays(last.date, S.profile.evalEvery); save(); closeSheet(); render(); return toast('Guardado'); }
  if (k === 'shop') { const t = fv('shopIn'); if (t) { S.shopping.push({id: gid(), text: t, done: false}); save(); shoppingSheet(); render(); } return; }
  if (k === 'photo') { const file = $('#p_file').files[0]; if (!file) return; const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'A guardar…';
    try { const img = await shrink(file); const rec = {id: gid(), pid: profiles.cur, date: fv('p_date') || dkey(), pose: fv('p_pose'), img}; await idbPut(rec); photos.push(rec); photos.sort((a, c) => a.date.localeCompare(c.date)); cmp.b = rec.date; closeSheet(); render(); toast('Foto guardada'); }
    catch { b.disabled = false; b.textContent = 'Guardar foto'; toast('Não foi possível guardar a foto.'); } }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'recQ') { recFilter.q = t.value; const pos = t.selectionStart; recipesSheet(); const n = $('#recQ'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }
  else if (t.id === 'ovRange') { const b = $('#ovB'); if (b) b.style.clipPath = `inset(0 0 0 ${t.value}%)`; }
  else if (t.dataset.set !== undefined && ctx.exId) { const r = ensureActive(ctx.dayId); if (r === null) return toast('Tens outro treino a decorrer.'); const arr = S.active.sets[ctx.exId] = S.active.sets[ctx.exId] || []; const i = +t.dataset.set; arr[i] = arr[i] || {}; arr[i][t.dataset.f] = t.value.replace(',', '.'); save(); if (r) toast('Treino iniciado'); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.cmp) { cmp[t.dataset.cmp] = t.value; render(); }
  else if (t.id === 'recFit') { recFilter.fit = t.checked; recipesSheet(); }
  else if (t.id === 'impFile' && t.files[0]) { const r = new FileReader(); r.onload = () => importJson(r.result); r.readAsText(t.files[0]); }
  else if (t.dataset.set !== undefined && view === 'treino') render();
});

/* ---------- arranque ---------- */
(async () => {
  try { await loadData(); } catch (err) { $('#main').innerHTML = '<div class="empty">Não foi possível carregar os dados da app. Verifica a ligação à internet e volta a abrir.</div>'; return; }
  if (profiles.cur && !profiles.list.some(p => p.id === profiles.cur)) profiles.cur = profiles.list[0]?.id || null;
  if (profiles.cur) S = loadProfile(profiles.cur);
  selDay = (S.days.find(d => d.weekday === todayWd()) || S.days[0] || {}).id;
  render(); loadPhotos();
})();
