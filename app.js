/* ================= CONFIG (edit these yourself) ================= */
// SHA-256 of the entry password. The password itself is not stored in this file.
const PW_HASH = '2ce5a18e8be0dfa57ee4ff5bfe4faa4ff687e210ab63b477fad996bee1409324';
// Birthday letters. Use your own words. Each letter can have an optional date "on" (YYYY-MM-DD) to open later; leave it out to open any time.
// The texts below are TEMPLATES written by the developer, not letters from anyone. Replace them.
const LETTERS = [
  { id:'l1', title:'A letter for a quiet moment', text:'[Template. Replace with your own words.]\n\nWhen the day feels long, come back to this page. It is yours, and it will keep growing with you.' },
  { id:'l2', title:'A letter for your birthday', on:'2026-02-11', text:'[Template. Replace with your own words.]\n\nHappy birthday, Hamida. Take a moment today just for yourself.' }
];

/* ================= HELPERS ================= */
if ((navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2) document.documentElement.classList.add('lite');
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseIso = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
const daysBetween = (a, b) => Math.round((b - a) / 864e5);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.classList.add('gone'), 2800); setTimeout(() => t.remove(), 3400); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

const I = {
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2-4-6-4-6-1s6 1 6 1zM12 8c2-4 6-4 6-1s-6 1-6 1z"/>',
  moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  back:'<path d="M15 18l-6-6 6-6"/>',
  music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
  dots:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  volume:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mute:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
  letter:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  leaf:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19l8-8"/>',
  cloud:'<path d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 18 18z"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ================= LOCK ================= */
const lock = $('#lock');
async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('');
}
$('#lockForm').onsubmit = async e => {
  e.preventDefault();
  let ok = false;
  try { ok = (await sha256($('#pw').value)) === PW_HASH; }
  catch { $('#lockErr').textContent = 'This browser cannot check passwords. Open ZOODLE over HTTPS in a current browser.'; return; }
  if (ok) {
    if ($('#remember').checked) localStorage.setItem('zoodle.unlocked', '1'); else sessionStorage.setItem('zoodle.session', '1');
    $('#lockErr').textContent = ''; lock.classList.add('out'); setTimeout(maybeBirthdayReveal, 900); toast('Welcome back, Hamida'); 
  } else {
    $('#lockErr').textContent = 'That password is not right. Try again.';
    const card = lock.querySelector('.lockCard'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    $('#pw').select();
  }
};
$('#lockBtn').onclick = () => { localStorage.removeItem('zoodle.unlocked'); sessionStorage.removeItem('zoodle.session'); lock.classList.remove('out'); $('#pw').value = ''; $('#pw').focus(); };
if (localStorage.getItem('zoodle.unlocked') === '1' || sessionStorage.getItem('zoodle.session') === '1') lock.classList.add('out');
$('#lockBtn').innerHTML = ic('lock');

/* ================= THEME ================= */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('#theme').innerHTML = t === 'dark' ? ic('sun') : ic('moon');
  $('#theme').setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
}
applyTheme(localStorage.getItem('zoodle.theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('zoodle.theme', t); } catch {} applyTheme(t); };

/* ================= NAV & ROUTING (with back stack) ================= */
const NAV = [{r:'home',l:'Home',i:'home'},{r:'music',l:'Music',i:'music'},{r:'discover',l:'Discover',i:'compass'},{r:'library',l:'Library',i:'book'},{r:'learn',l:'Learn',i:'cap'},{r:'more',l:'More',i:'dots'}];
const navHtml = NAV.map(n => `<button data-route="${n.r}">${ic(n.i)}<span>${n.l}</span></button>`).join('');
$('#nav').innerHTML = navHtml;
$('#tabbar').innerHTML = navHtml;
const ROUTES = ['home','music','discover','library','more','calendar','surprises','learn','arcade','reader'];
const stack = [];
function route() {
  const r = ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  if (stack[stack.length-1] !== r) stack.push(r);
  $$('[data-view]').forEach(v => v.hidden = v.id !== r);
  $$('[data-route]').forEach(b => b.setAttribute('aria-current', b.dataset.route === r ? 'page' : 'false'));
  const el = document.getElementById(r);
  el.classList.remove('view'); void el.offsetWidth; el.classList.add('view');
  window.scrollTo(0, 0);
  if (r === 'home') renderHome();
  if (r === 'calendar') renderCalendar();
  if (r === 'surprises') renderSurprises();
  if (r === 'discover') { renderSaved(); loadFeatured(); onThisDay(); loadApod(); loadWeather(); }
  if (r === 'library') renderLib();
  if (r === 'arcade' && !deck.length) memNew();
}
function go(to) { if (to) location.hash = to; }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-route],[data-home],[data-back]');
  if (!t) return;
  if (t.dataset.home !== undefined) return go('home');
  if (t.dataset.back !== undefined) {
    stack.pop();                    // drop current screen
    const prev = stack.pop() || 'home';
    return go(prev);
  }
  go(t.dataset.route);
});
window.addEventListener('hashchange', () => document.startViewTransition ? document.startViewTransition(route) : route());

/* ================= TODAY (Asia/Kolkata calendar date) ================= */
const todayKolkata = () => parseIso(new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date()));
let T0 = todayKolkata();
function partOfDay() {
  const h = Number(new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'2-digit', hour12:false}).format(new Date())) % 24;
  return h >= 5 && h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
}
const PART = {
  morning:['Good morning, Hamida','Morning light helps set your body clock. Start with something small.'],
  afternoon:['Good afternoon, Hamida','A short walk or a glass of water can lift afternoon focus.'],
  evening:['Good evening, Hamida','Dimming the lights gently helps the evening wind down.'],
  night:['Time to wind down, Hamida','Bright screens late at night can delay sleep. Try the breathing exercise.']
};

/* ================= BIRTHDAY (whole 11 February, Asia/Kolkata) ================= */
let bdayOverride = null;
const isBdayDate = d => d.getMonth() === 1 && d.getDate() === 11;
const birthdayUnlocked = () => bdayOverride ?? isBdayDate(T0);
function daysToBirthday() {
  let target = new Date(T0.getFullYear(), 1, 11);
  if (T0 >= target) target = new Date(T0.getFullYear()+1, 1, 11);
  return daysBetween(T0, target);
}
function confetti() {
  for (let i = 0; i < 36; i++) {
    const c = document.createElement('span');
    c.className = 'cf';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = ['#F5C542','#D99D24','#FFE27A','#FFFFFF','#F28C8C'][i % 5];
    c.style.animationDuration = (2 + Math.random() * 2) + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.append(c);
    setTimeout(() => c.remove(), 4800);
  }
}
function renderBirthday() {
  const c = $('#bdayCard');
  if (birthdayUnlocked()) {
    c.className = 'card bday-on';
    c.innerHTML = `<p class="kicker">11 February</p><h2>Happy Birthday, Hamida</h2><p>Today is your day. A letter is waiting for you in Surprises.</p>`;
    const key = 'zoodle.confetti.' + T0.getFullYear();
    if (!localStorage.getItem(key)) { localStorage.setItem(key, '1'); confetti(); SFX.chime(); }
  } else {
    c.className = 'card';
    c.innerHTML = `<p class="kicker">Birthday countdown</p><div class="countdown">${daysToBirthday()}</div><p class="muted">days until 11 February</p>`;
  }
}

/* ================= EVENTS ================= */
let events = load('zoodle.events.v1', []);
const occursOn = (e, d) => {
  const s = parseIso(e.date);
  if (d < s) return false;
  switch (e.repeat) {
    case 'daily': return true;
    case 'weekly': return d.getDay() === s.getDay();
    case 'monthly': return d.getDate() === s.getDate();
    case 'yearly': return d.getMonth() === s.getMonth() && d.getDate() === s.getDate();
    default: return iso(d) === e.date;
  }
};
const timeLabel = e => (e.allDay || !e.time) ? 'All day' : e.time;
const eventsOn = d => events.filter(e => occursOn(e, d)).sort((a,b) => timeLabel(a).localeCompare(timeLabel(b)));

/* ================= FESTIVALS ================= */
const GROUPS = {national:{n:'National', cls:'nat'}, islamic:{n:'Islamic (est.)', cls:'isl'}, christian:{n:'Christian', cls:'chr'}};
let fGroups = new Set(['national','islamic','christian']);
function easter(y) { // Anonymous Gregorian algorithm
  const a = y % 19, b = Math.floor(y/100), c = y % 100, d = Math.floor(b/4), e = b % 4, f = Math.floor((b+8)/25),
    g = Math.floor((b-f+1)/3), h = (19*a+b-d-g+15) % 30, i = Math.floor(c/4), k = c % 4, l = (32+2*e+2*i-h-k) % 7,
    m = Math.floor((a+11*h+22*l)/451), month = Math.floor((h+l-7*m+114)/31), day = ((h+l-7*m+114) % 31) + 1;
  return new Date(y, month-1, day);
}
const festCache = {};
function festivalsForYear(y) {
  if (festCache[y]) return festCache[y];
  const out = [];
  const add = (d, title, group, note) => out.push({id:'f'+iso(d)+title.replace(/\W/g,''), title, date:iso(d), group, note, allDay:true, system:true});
  [[1,1,"New Year's Day",'national','Fixed date'],[1,26,'Republic Day','national','Fixed date'],[4,14,'Ambedkar Jayanti','national','Fixed date'],
   [8,15,'Independence Day','national','Fixed date'],[10,2,'Gandhi Jayanti','national','Fixed date'],[12,25,'Christmas Day','christian','Fixed date']]
    .forEach(([m,d,n,g,note]) => add(new Date(y,m-1,d), n, g, note));
  const e = easter(y);
  add(addDays(e,-2), 'Good Friday', 'christian', 'Calculated');
  add(e, 'Easter Sunday', 'christian', 'Calculated');
  // Islamic dates found by scanning the Umm al-Qura Hijri calendar. Estimates only.
  const ISL = {'9-1':'First day of Ramadan','10-1':'Eid al-Fitr','12-9':'Day of Arafah','12-10':'Eid al-Adha','1-1':'Islamic New Year','1-10':'Ashura','3-12':'Milad un-Nabi'};
  let fmt = null;
  try { fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {month:'numeric', day:'numeric'}); } catch {}
  if (fmt) for (let i = 0; i < 366; i++) {
    const d = new Date(y, 0, 1+i); if (d.getFullYear() !== y) break;
    const p = fmt.formatToParts(d);
    const k = p.find(x => x.type === 'month').value + '-' + p.find(x => x.type === 'day').value;
    if (ISL[k]) add(d, ISL[k], 'islamic', 'Estimated (Umm al-Qura)');
  }
  out.sort((a,b) => a.date.localeCompare(b.date));
  return festCache[y] = out;
}
const festOn = d => festivalsForYear(d.getFullYear()).filter(f => f.date === iso(d) && fGroups.has(f.group));
const hijri = d => { try { return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {day:'numeric', month:'long', year:'numeric'}).format(d); } catch { return 'not shown in this browser'; } };

/* ================= ICS EXPORT ================= */
const icsText = s => String(s).replace(/\\/g,'\\\\').replace(/[,;]/g, m => '\\'+m).replace(/\n/g,'\\n');
function exportIcs(items, name) {
  const stamp = iso(new Date()).replace(/-/g,'') + 'T000000Z';
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ZOODLE//EN'];
  items.forEach(e => {
    const d = e.date.replace(/-/g,'');
    L.push('BEGIN:VEVENT', `UID:${e.id}-${d}@zoodle`, `DTSTAMP:${stamp}`);
    L.push(timeLabel(e) === 'All day' ? `DTSTART;VALUE=DATE:${d}` : `DTSTART:${d}T${e.time.replace(':','')}00`);
    L.push(`SUMMARY:${icsText(e.title)}`);
    if (e.note || e.notes) L.push('DESCRIPTION:' + icsText(e.note || e.notes));
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([L.join('\r\n')], {type:'text/calendar'}));
  a.download = name + '.ics'; a.click();
  toast(items.length ? 'Calendar file saved' : 'Nothing to save for this period');
}
// Expands repeating events into single dated items for a date range.
function itemsBetween(start, end, withFests = true) {
  const out = [];
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    eventsOn(d).forEach(e => out.push({id:e.id, title:e.title, date:iso(d), time:e.time, allDay:e.allDay, notes:e.notes}));
    if (withFests) festOn(d).forEach(f => out.push(f));
  }
  return out;
}

/* ================= CALENDAR ================= */
let cur = new Date(T0.getFullYear(), T0.getMonth(), 1), sel = T0, tab = 'month';
function setTab(t) {
  tab = t;
  $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'));
  $('#pMonth').hidden = t !== 'month';
  $('#pAgenda').hidden = t !== 'agenda';
  $('#pFest').hidden = t !== 'fest';
  renderCalendar();
}
function renderCalendar() {
  $('#calTitle').textContent = cur.toLocaleDateString(undefined, {month:'long', year:'numeric'});
  const first = new Date(cur.getFullYear(), cur.getMonth(), 1);
  const start = addDays(first, -first.getDay());
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), ev = eventsOn(d), fs = festOn(d);
    const cls = ['day'];
    if (d.getMonth() !== cur.getMonth()) cls.push('out');
    if (iso(d) === iso(T0)) cls.push('today');
    if (iso(d) === iso(sel)) cls.push('sel');
    if (isBdayDate(d)) cls.push('bday');
    const dots = [...fs.map(f => `<i class="${GROUPS[f.group]?.cls || ''}"></i>`), ...ev.slice(0, 2).map(() => '<i></i>')].slice(0,3).join('');
    cells += `<button class="${cls.join(' ')}" data-d="${iso(d)}" aria-label="${iso(d)}">${d.getDate()}<span class="dots">${dots}</span></button>`;
  }
  $('#calGrid').innerHTML = cells;
  renderDayPanel();
  renderAgenda();
  renderFestTab();
}
function renderDayPanel() {
  const ev = eventsOn(sel), fs = festOn(sel);
  const fRows = fs.map(f => `<div class="item"><span>${esc(f.title)} <span class="tag ${GROUPS[f.group]?.cls||''}">${esc(GROUPS[f.group]?.n||f.group)}</span></span><span class="muted">${esc(f.note)}</span></div>`).join('');
  const eRows = ev.map(e => `<div class="item"><div><strong>${esc(e.title)}</strong><div class="muted">${esc(timeLabel(e))} · ${esc(e.category||'')}${e.repeat && e.repeat!=='none' ? ' · repeats '+esc(e.repeat) : ''}</div></div><button data-edit="${esc(e.id)}">Edit</button></div>`).join('');
  $('#dayPanel').innerHTML = `
    <p class="kicker">Selected day</p>
    <h2>${sel.toLocaleDateString(undefined, {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</h2>
    <p class="muted">Hijri (estimated): ${esc(hijri(sel))}</p>
    <div class="row" style="margin:12px 0"><button class="primary" data-add="${iso(sel)}">${ic('cal')} Add event</button><button data-dayics>Save day (.ics)</button></div>
    ${fRows || ''}${eRows || (fs.length ? '' : '<p class="muted">Nothing planned. A quiet day is a good day.</p>')}`;
}
function renderAgenda() {
  if (tab !== 'agenda') return;
  const q = $('#q').value.trim().toLowerCase();
  let html = '';
  if (q) {
    html = events.filter(e => (e.title + ' ' + (e.notes||'')).toLowerCase().includes(q)).sort((a,b) => a.date.localeCompare(b.date))
      .map(e => `<div class="item"><div><strong>${esc(e.title)}</strong><div class="muted">${esc(e.date)} · ${esc(timeLabel(e))}</div></div><button data-edit="${esc(e.id)}">Edit</button></div>`).join('')
      || '<p class="muted">No matching events.</p>';
  } else {
    for (let i = 0; i < 60; i++) {
      const d = addDays(T0, i), ev = eventsOn(d), fs = festOn(d);
      if (!ev.length && !fs.length) continue;
      html += `<div class="dayhead">${d.toLocaleDateString(undefined,{weekday:'short', day:'numeric', month:'short'})}</div>`
        + fs.map(f => `<div class="item"><span>${esc(f.title)}</span><span class="tag ${GROUPS[f.group]?.cls||''}">${esc(GROUPS[f.group]?.n||'')}</span></div>`).join('')
        + ev.map(e => `<div class="item"><div><strong>${esc(e.title)}</strong><div class="muted">${esc(timeLabel(e))}</div></div><button data-edit="${esc(e.id)}">Edit</button></div>`).join('');
    }
    if (!html) html = '<p class="muted">Nothing in the next 60 days.</p>';
  }
  $('#agenda').innerHTML = html;
}
function renderFestTab() {
  if (tab !== 'fest') return;
  $('#groupChips').innerHTML = Object.entries(GROUPS).map(([k,g]) => `<button data-group="${k}" class="${fGroups.has(k)?'on':'off'}" aria-pressed="${fGroups.has(k)}"><span class="tag ${g.cls}" style="margin:0">&nbsp;</span>${g.n}</button>`).join('');
  const list = festivalsForYear(cur.getFullYear()).filter(f => fGroups.has(f.group));
  let html = '', lastMonth = '';
  list.forEach(f => {
    const m = parseIso(f.date).toLocaleDateString(undefined, {month:'long', year:'numeric'});
    if (m !== lastMonth) { html += `<div class="dayhead">${m}</div>`; lastMonth = m; }
    html += `<div class="item"><div><strong>${esc(f.title)}</strong><div class="muted">${esc(parseIso(f.date).toLocaleDateString(undefined,{weekday:'short', day:'numeric', month:'short'}))} · ${esc(f.note)}</div></div><span class="tag ${GROUPS[f.group]?.cls||''}">${esc(GROUPS[f.group]?.n||'')}</span></div>`;
  });
  $('#festList').innerHTML = html || '<p class="muted">No festivals selected for this year.</p>';
}
$('#q').addEventListener('input', renderAgenda);

const dlg = $('#evDlg'), form = $('#evForm'), f = form.elements;
function openEvent(e, dateStr) {
  form.reset();
  form.dataset.id = e ? e.id : '';
  $('#evTitle').textContent = e ? 'Edit event' : 'New event';
  f.title.value = e?.title || '';
  f.date.value = e?.date || dateStr || iso(sel);
  f.allDay.checked = e ? (e.allDay || !e.time) : false;
  f.time.value = e?.time || '';
  f.category.value = e?.category || 'personal';
  f.repeat.value = e?.repeat || 'none';
  f.notes.value = e?.notes || '';
  $('#evDel').hidden = !e;
  dlg.showModal();
}
form.onsubmit = ev => {
  ev.preventDefault();
  const data = { title: f.title.value.trim(), date: f.date.value, allDay: f.allDay.checked, time: f.allDay.checked ? '' : f.time.value, category: f.category.value, repeat: f.repeat.value, notes: f.notes.value.trim() };
  if (!data.title || !data.date) return;
  if (form.dataset.id) events = events.map(x => x.id === form.dataset.id ? {...x, ...data} : x);
  else { events.push({id: uid(), ...data}); toast('Event saved'); }
  save('zoodle.events.v1', events);
  sel = parseIso(data.date); cur = new Date(sel.getFullYear(), sel.getMonth(), 1);
  dlg.close(); renderCalendar(); renderHome();
};
$('#evCancel').onclick = () => dlg.close();
$('#evDel').onclick = () => {
  if (!form.dataset.id || !confirm('Delete this event?')) return;
  events = events.filter(x => x.id !== form.dataset.id);
  save('zoodle.events.v1', events); dlg.close(); renderCalendar(); renderHome(); toast('Event deleted');
};

$('#calendar').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.tab) return setTab(t.dataset.tab);
  if (t.dataset.d) { sel = parseIso(t.dataset.d); cur = new Date(sel.getFullYear(), sel.getMonth(), 1); }
  else if (t.id === 'prev') cur = new Date(cur.getFullYear(), cur.getMonth()-1, 1);
  else if (t.id === 'next') cur = new Date(cur.getFullYear(), cur.getMonth()+1, 1);
  else if (t.id === 'todayBtn') { sel = T0; cur = new Date(T0.getFullYear(), T0.getMonth(), 1); }
  else if (t.id === 'addBtn') return openEvent(null);
  else if (t.dataset.add) return openEvent(null, t.dataset.add);
  else if (t.dataset.edit) return openEvent(events.find(x => x.id === t.dataset.edit));
  else if (t.dataset.dayics !== undefined) return exportIcs(itemsBetween(sel, sel), 'zoodle-' + iso(sel));
  else if (t.id === 'monthIcs') { const s = new Date(cur.getFullYear(), cur.getMonth(), 1), en = new Date(cur.getFullYear(), cur.getMonth()+1, 0); return exportIcs(itemsBetween(s, en), 'zoodle-' + iso(s).slice(0,7)); }
  else if (t.id === 'yearIcs') { const y = cur.getFullYear(); return exportIcs(festivalsForYear(y).filter(f => fGroups.has(f.group)), 'zoodle-festivals-' + y); }
  else if (t.dataset.group) { fGroups.has(t.dataset.group) ? fGroups.delete(t.dataset.group) : fGroups.add(t.dataset.group); }
  else return;
  renderCalendar();
});

/* ================= SURPRISES ================= */
const LKEY = 'zoodle.letters.opened';
let justOpened = null;
function renderLetters() {
  const opened = load(LKEY, []);
  $('#letters').innerHTML = LETTERS.map(l => {
    const unlocked = !l.on || birthdayOverride === true || (birthdayOverride === null && iso(T0) >= l.on);
    const isOpen = opened.includes(l.id) && unlocked;
    const status = !unlocked
      ? 'Opens ' + esc(parseIso(l.on).toLocaleDateString(undefined, {day:'numeric', month:'long', year:'numeric'}))
      : isOpen ? 'Opened' : 'Tap to open';
    const cls = ['env', unlocked ? '' : 'lockd', isOpen ? 'opened' : '', justOpened === l.id ? 'opening' : ''].join(' ');
    return `<div class="lwrap">
      <button class="${cls}" data-letter="${l.id}" ${unlocked ? '' : 'disabled'} aria-expanded="${isOpen}">
        <span class="eico">${ic(unlocked ? 'letter' : 'lock')}</span>
        <span><strong>${esc(l.title)}</strong><br><span class="muted" style="color:inherit;opacity:.8">${status}</span></span>
      </button>
      ${isOpen ? `<div class="letter"><p>${esc(l.text)}</p></div>` : ''}
    </div>`;
  }).join('');
  justOpened = null;
}
$('#letters').addEventListener('click', e => {
  const t = e.target.closest('[data-letter]'); if (!t) return;
  const opened = load(LKEY, []);
  if (!opened.includes(t.dataset.letter)) { opened.push(t.dataset.letter); save(LKEY, opened); confetti(); justOpened = t.dataset.letter; SFX.celebrate(); }
  renderLetters();
});

let wishes = load('zoodle.wishes.v1', []);
function renderWishes() {
  $('#wishes').innerHTML = wishes.map((w, i) => `<div class="item"><span>${esc(w.t)}</span><button data-wish="${i}" aria-label="Remove wish">Remove</button></div>`).join('') || '<p class="muted">Write a wish and drop it in the jar.</p>';
}
$('#wishForm').onsubmit = e => { e.preventDefault(); const v = $('#wishIn').value.trim(); if (!v) return; wishes.push({t:v}); save('zoodle.wishes.v1', wishes); $('#wishIn').value = ''; renderWishes(); toast('Wish added to the jar'); };
$('#wishes').addEventListener('click', e => { const t = e.target.closest('[data-wish]'); if (!t) return; wishes.splice(+t.dataset.wish, 1); save('zoodle.wishes.v1', wishes); renderWishes(); });
$('#pickWish').onclick = () => {
  if (!wishes.length) { $('#wishPick').textContent = 'The jar is empty. Add a wish first.'; return; }
  const p = $('#wishPick'); let n = 0;
  const spin = setInterval(() => { p.textContent = wishes[Math.floor(Math.random()*wishes.length)].t; if (++n > 10) { clearInterval(spin); p.textContent = wishes[Math.floor(Math.random()*wishes.length)].t; } }, 90);
};

let countdowns = load('zoodle.countdowns.v1', []);
function renderCountdowns() {
  $('#countdowns').innerHTML = countdowns.map((c, i) => {
    const n = daysBetween(T0, parseIso(c.d));
    const label = n > 0 ? `${n} day${n===1?'':'s'} to go` : n === 0 ? 'Today!' : `${-n} day${n===-1?'':'s'} ago`;
    return `<div class="item"><div><strong>${esc(c.n)}</strong><div class="muted">${esc(parseIso(c.d).toLocaleDateString(undefined,{day:'numeric', month:'short', year:'numeric'}))}</div></div><div class="row"><span class="countdown" style="font-size:1.4rem">${esc(label)}</span><button data-cd="${i}" aria-label="Remove countdown">Remove</button></div></div>`;
  }).join('') || '<p class="muted">Add a date you are looking forward to.</p>';
}
$('#cdForm').onsubmit = e => { e.preventDefault(); const n = $('#cdName').value.trim(), d = $('#cdDate').value; if (!n || !d) return; countdowns.push({n, d}); save('zoodle.countdowns.v1', countdowns); $('#cdName').value = ''; $('#cdDate').value = ''; renderCountdowns(); };
$('#countdowns').addEventListener('click', e => { const t = e.target.closest('[data-cd]'); if (!t) return; countdowns.splice(+t.dataset.cd, 1); save('zoodle.countdowns.v1', countdowns); renderCountdowns(); });
function renderSurprises() { renderLetters(); renderWishes(); renderCountdowns(); }

/* ================= WELLBEING ================= */
const C = 2 * Math.PI * 52;
function makeTimer(root, phases) {
  let p = 0, left = phases[0].s, timer = null;
  root.innerHTML = `<div class="tring"><svg viewBox="0 0 120 120"><circle class="trk" cx="60" cy="60" r="52"/><circle class="prg" cx="60" cy="60" r="52" stroke-dasharray="${C}"/></svg><div class="tt"></div></div>
    <p class="tl muted"></p><div class="row center"><button class="primary tb">Start</button><button class="tr">Reset</button></div>`;
  const $t = root.querySelector('.tt'), $l = root.querySelector('.tl'), $p = root.querySelector('.prg'), $b = root.querySelector('.tb');
  const draw = () => { $t.textContent = `${pad(Math.floor(left/60))}:${pad(left%60)}`; $l.textContent = phases[p].l; $p.style.strokeDashoffset = C * (1 - left / phases[p].s); };
  const tick = () => { if (--left <= 0) { p = (p+1) % phases.length; left = phases[p].s; toast(phases[p].msg); } draw(); };
  $b.onclick = () => { if (timer) { clearInterval(timer); timer = null; $b.textContent = 'Start'; } else { timer = setInterval(tick, 1000); $b.textContent = 'Pause'; } };
  root.querySelector('.tr').onclick = () => { clearInterval(timer); timer = null; $b.textContent = 'Start'; p = 0; left = phases[0].s; draw(); };
  draw();
}
makeTimer($('#focusT'), [{l:'Focus', s:1500, msg:'Break time. Stand up and stretch.'}, {l:'Rest', s:300, msg:'Back to focus.'}]);
makeTimer($('#eyeT'), [{l:'Screen time', s:1200, msg:'Look 20 feet away for 20 seconds.'}, {l:'Look far away', s:20, msg:'Back to your screen. Blink slowly.'}]);
const BREATH = [['Breathe in',4,'big'],['Hold',4,'big'],['Breathe out',4,'small'],['Hold',4,'small']];
let bTimer = null, bStep = 0;
const orb = $('#orb');
function breathTick() { const [l, s, c] = BREATH[bStep]; orb.style.transitionDuration = s + 's'; orb.className = 'orb ' + c; $('#bText').textContent = l; bStep = (bStep + 1) % 4; }
$('#bBtn').onclick = () => {
  if (bTimer) { clearInterval(bTimer); bTimer = null; bStep = 0; orb.className = 'orb'; $('#bText').textContent = 'Paused. Press start when ready.'; $('#bBtn').textContent = 'Start'; }
  else { breathTick(); bTimer = setInterval(breathTick, 4000); $('#bBtn').textContent = 'Stop'; }
};

/* ================= DISCOVER ================= */
let results = [];
const FINDS = () => load('zoodle.finds.v1', []);
function saveFind(title, url) {
  if (!/^https:\/\/en\.wikipedia\.org\//.test(url)) return;
  const list = FINDS();
  if (list.some(x => x.url === url)) return toast('Already saved');
  list.push({title, url}); save('zoodle.finds.v1', list); renderSaved(); renderHome(); toast('Saved to your finds');
}
function renderSaved() {
  const list = FINDS().slice().reverse();
  $('#savedList').innerHTML = list.map((x,i) => `<div class="item"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a><button data-remove="${list.length-1-i}">Remove</button></div>`).join('') || '<p class="muted">Nothing saved yet. Save an article you love.</p>';
}
async function doSearch(q) {
  if (!q) return;
  const r = $('#results'); r.innerHTML = '<p class="muted">Searching…</p>';
  try {
    const sj = await (await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=8&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=300&exintro=1&explaintext=1&exchars=170&format=json&origin=*`)).json();
    const pages = Object.values(sj.query?.pages || {}).sort((a, b) => a.index - b.index);
    const titles = pages.map(p => p.title), descs = pages.map(p => p.extract || ''), urls = pages.map(p => 'https://en.wikipedia.org/wiki/' + p.title.replace(/ /g, '_')), thumbs = pages.map(p => p.thumbnail?.source || '');
    results = titles.map((t,i) => ({title:t, desc:descs[i], url:urls[i], thumb:thumbs[i]}));
    r.innerHTML = results.map((x,i) => `<div class="item resItem">${x.thumb ? `<img class="thumb" src="${esc(x.thumb)}" alt="" loading="lazy">` : ''}<div style="flex:1;min-width:0"><a href="#" data-read="${esc(x.title)}"><strong>${esc(x.title)}</strong></a><div class="muted">${esc(x.desc)}</div><div class="row" style="margin-top:8px"><button class="primary" data-read="${esc(x.title)}">Read full article</button></div></div><button data-save="${i}">Save</button></div>`).join('') || '<p class="muted">No articles found. Try another word.</p>';
  } catch { r.innerHTML = '<p class="muted">Could not reach Wikipedia. Check your connection and try again.</p>'; }
}
async function wikiFeed(d) {
  const r = await fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())}`);
  if (!r.ok) throw new Error('feed'); return r.json();
}
async function loadFeatured() {
  try {
    let j; try { j = await wikiFeed(T0); if (!j.tfa) throw 0; } catch { j = await wikiFeed(addDays(T0, -1)); }
    const a = j.tfa, url = a.content_urls.desktop.page;
    $('#featured').innerHTML = `${a.thumbnail ? `<img src="${esc(a.thumbnail.source)}" alt="" loading="lazy" style="width:100%;height:180px;object-fit:cover;border-radius:16px;margin-bottom:8px">` : ''}<h3>${esc(a.title)}</h3><p>${esc(a.extract)}</p><button class="primary" data-read="${esc(a.title)}">Read full article</button><div class="row"><a href="${esc(url)}" target="_blank" rel="noopener">Read on Wikipedia</a><button data-save-title="${esc(a.title)}" data-save-url="${esc(url)}">Save</button></div>`;
    $('#mostRead').innerHTML = (j.mostread?.articles ?? []).slice(0,6).map(x => `<div class="item"><a href="${esc(x.content_urls.desktop.page)}" target="_blank" rel="noopener">${esc(x.title)}</a><span class="muted">${Number(x.views).toLocaleString()} views</span></div>`).join('');
  } catch { $('#featured').textContent = 'Could not load today\'s featured article.'; $('#mostRead').textContent = 'Could not load the most-read list.'; }
}
async function randomArticle() {
  const el = $('#random'); el.textContent = 'Finding something interesting…';
  try {
    const j = await (await fetch('https://en.wikipedia.org/api/rest_v1/page/random/summary')).json();
    const url = j.content_urls?.desktop?.page || '';
    el.innerHTML = `${j.thumbnail ? `<img src="${esc(j.thumbnail.source)}" alt="" loading="lazy" style="width:100%;height:180px;object-fit:cover;border-radius:16px;margin-bottom:8px">` : ''}<h3>${esc(j.title)}</h3><p>${esc(j.extract || '')}</p><button class="primary" data-read="${esc(j.title)}">Read full article</button><div class="row"><a href="${esc(url)}" target="_blank" rel="noopener">Read on Wikipedia</a><button data-save-title="${esc(j.title)}" data-save-url="${esc(url)}">Save</button></div>`;
  } catch { el.textContent = 'Could not load a random article. Check your connection.'; }
}
async function onThisDay() {
  const el = $('#onThisDay');
  try {
    const j = await (await fetch(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${pad(T0.getMonth()+1)}/${pad(T0.getDate())}`)).json();
    el.innerHTML = (j.events || []).slice(0,8).map(ev => { const url = ev.pages?.[0]?.content_urls?.desktop?.page || ''; return `<div class="item"><div><strong>${esc(ev.year)}</strong> · ${esc(ev.text)}</div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Source</a>` : ''}</div>`; }).join('') || '<p class="muted">Nothing listed for today.</p>';
  } catch { el.textContent = 'Could not load On This Day. Check your connection.'; }
}
$('#chips').innerHTML = ['Countries','Science','Art','Films','Animals','Cuisine','Astronomy','Literature'].map(t => `<button data-topic="${t}">${t}</button>`).join('');
$('#wikiForm').onsubmit = e => { e.preventDefault(); doSearch($('#wq').value.trim()); };
$('#bookForm').onsubmit = async e => {
  e.preventDefault(); const q = $('#bq').value.trim(); if (!q) return;
  const o = $('#books'); o.textContent = 'Searching…';
  try {
    const j = await (await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6&fields=title,author_name,first_publish_year,key`)).json();
    o.innerHTML = j.docs.map(b => `<div class="item"><div><a href="https://openlibrary.org${esc(b.key)}" target="_blank" rel="noopener">${esc(b.title)}</a><div class="muted">${esc((b.author_name||[]).slice(0,2).join(', '))}${b.first_publish_year ? ' · ' + b.first_publish_year : ''}</div></div></div>`).join('') || 'No books found.';
  } catch { o.textContent = 'Could not reach Open Library.'; }
};
$('#randBtn').onclick = randomArticle;
$('#discover').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.topic) { $('#wq').value = t.dataset.topic; doSearch(t.dataset.topic); }
  else if (t.dataset.save !== undefined) { const x = results[+t.dataset.save]; saveFind(x.title, x.url); }
  else if (t.dataset.saveUrl) saveFind(t.dataset.saveTitle, t.dataset.saveUrl);
  else if (t.dataset.remove !== undefined) { const list = FINDS(); list.splice(+t.dataset.remove, 1); save('zoodle.finds.v1', list); renderSaved(); renderHome(); }
});

/* ================= LEARN ================= */
const EDU = [
  ['Karnataka SSLC','Karnataka State Board Class 10, English medium.'],['School Studies','Core school subjects by class.'],
  ['Languages','English, Kannada and Hindi learning.'],['Mathematics','Arithmetic to trigonometry.'],['Science','Physics, chemistry and biology.'],
  ['Social Studies','History, geography, civics and economics.'],['Competitive Exams','Aptitude, reasoning and general awareness.'],
  ['Practical Knowledge','Financial, digital and internet literacy.'],['Study Skills','Note-taking, revision and time management.'],['General Knowledge','Geography, world history and current affairs.']
];
$('#eduCats').innerHTML = EDU.map(([t,d],i) => `<button class="card tile" data-edu="${i}" style="--i:${i}"><h3>${esc(t)}</h3><span class="muted">${esc(d)}</span></button>`).join('');
const SSLC = ['English (First Language)','Kannada','Hindi','Mathematics','Science','Social Science'];
/* ================= KARNATAKA SSLC (chapters from the 2026–27 list) ================= */
const SSLC_YEAR = '2026–27';
const SYLLABUS = [
  {id:'eng', name:'English — First Language', code:'14E', note:'Prescribed lessons. Preliminary list; check against the official textbook.', parts:[
    {name:'Part 1: Prose and Poetry', items:["A Wrong Man in Workers' Paradise","To a Pair of Sarus Cranes","The Elixir of Life","Abraham Lincoln's Letter","The Gift of the Magi","Vachana","Louis Pasteur, Conqueror of Disease","Lochinvar","What is Moral Action?","A Poison Tree"]},
    {name:'Part 2: Prose and Poetry', items:["The Eyes are not Here","Sonnet 73","The Girl who was Anne Frank","The Stolen Boat","A Village Cricket Match","Mending Wall","Consumerist Culture","Buttoo","The Pie and the Tart","C.L.M."]},
    {name:'Non-detail reading', items:["Treasure Island","Karna","Ulysses and the Cyclops"]}
  ]},
  {id:'kan', name:'Kannada — Second Language', code:'33K', note:'Lesson titles for 33K are not in the list yet. Use the YouTube search below, and check against the official 33K textbook.', parts:[]},
  {id:'hin', name:'Hindi — Third Language', code:'61H', note:'12 of the 21 chapter titles are listed here. Use the YouTube search below for the other chapters.', parts:[
    {name:'Chapters', items:["मातृभूमि","कश्मीरी सेब","गिल्लू","अभिनव मनुष्य","मेरा बचपन","बसंत की सच्चाई","तुलसी के दोहे","इंटरनेट क्रांति","दुनिया में पहला मकान","समय की पहचान","रोबोट","महिला की साहस गाथा"]}
  ]},
  {id:'mat', name:'Mathematics — English Medium', code:'81E', note:'Preliminary list; check against the official textbook.', parts:[
    {name:'Part 1', items:["Real Numbers","Polynomials","Pair of Linear Equations in Two Variables","Quadratic Equations","Arithmetic Progressions","Triangles","Coordinate Geometry","Proofs in Mathematics"]},
    {name:'Part 2', items:["Introduction to Trigonometry","Some Applications of Trigonometry","Circles","Areas Related to Circles","Surface Areas and Volumes","Statistics","Probability","Mathematical Modelling"]}
  ]},
  {id:'sci', name:'Science — English Medium', code:'83E', note:'Preliminary list; check against the official textbook.', parts:[
    {name:'Part 1', items:["Chemical Reactions and Equations","Acids, Bases and Salts","Life Processes","Control and Coordination","Electricity","Magnetic Effects of Electric Current"]},
    {name:'Part 2', items:["Metals and Non-metals","Carbon and its Compounds","How do Organisms Reproduce?","Heredity","Light — Reflection and Refraction","The Human Eye and the Colourful World","Our Environment"]}
  ]},
  {id:'soc', name:'Social Science — English Medium', code:'85E', note:'Preliminary list; check against the official textbook.', parts:[
    {name:'History', items:["The Advent of Europeans to India","The Extension of the British Rule","The Impact of the British Rule in India","Opposition to British Rule in Karnataka and Wodeyars of Mysore","Social and Religious Reform Movements","The First War of Indian Independence (1857)","The Freedom Struggle","India After Independence","World Wars and India's Role"]},
    {name:'Political Science', items:["Public Administration — An Introduction","Challenges of India and their Remedies","India's Foreign Policy and Global Challenges","World Organisations"]},
    {name:'Sociology', items:["Social Stratification","Work and Economic Life","Collective Behaviour and Protests","Social Challenges"]},
    {name:'Geography', items:["India — Geographical Position and Physical Features","India — Seasons","India — Soils","India — Forest Resources","India — Water Resources","India — Land Use and Agriculture","India — Mineral and Power Resources","India — Transport and Communication","India — Major Industries","India — Natural Disasters"]},
    {name:'Economics', items:["Economy and Government","Rural Development","Public Finance and Budget"]},
    {name:'Business Studies', items:["Bank Transactions","Entrepreneurship","Consumer Education and Protection"]}
  ]}
];
// Paste verified YouTube links here, keyed like 'mat-1' (subject id + chapter number).
// Example: 'mat-1': { full: 'https://www.youtube.com/watch?v=XXXX', revision: 'https://www.youtube.com/watch?v=YYYY' }
const VIDEO_LINKS = {};
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
function renderSSLC(det) {
  det.hidden = false;
  const sections = SYLLABUS.map((s, si) => {
    let c = 0;
    const parts = s.parts.map(p => {
      const rows = p.items.map(t => {
        c++;
        const v = VIDEO_LINKS[s.id + '-' + c] || {};
        const full = v.full || ytSearch(`Karnataka class 10 ${s.name} ${t} explanation Hindi`);
        const rev = v.revision || ytSearch(`Karnataka class 10 ${s.name} ${t} revision Hindi`);
        return `<div class="item"><div><strong>${c}. ${esc(t)}</strong><div class="muted">${v.full ? 'Verified video link' : 'YouTube search'}</div></div>
          <div class="row"><a class="btn" href="${esc(full)}" target="_blank" rel="noopener">Explanation</a><a class="btn" href="${esc(rev)}" target="_blank" rel="noopener">Revision</a></div></div>`;
      }).join('');
      return p.items.length ? `<h3 style="margin-top:14px">${esc(p.name)}</h3>${rows}` : '';
    }).join('');
    return `<div class="card" style="--i:${si}"><h2>${esc(s.name)} <span class="tag evt">${esc(s.code)}</span></h2><p class="muted">${esc(s.note)}</p>${parts}<div class="row" style="margin-top:12px"><a class="btn" href="${esc(ytSearch('Karnataka class 10 ' + s.name + ' lessons'))}" target="_blank" rel="noopener">Search YouTube for ${esc(s.name)}</a></div></div>`;
  }).join('');
  det.innerHTML = `<p class="kicker">Karnataka SSLC · Academic year ${SSLC_YEAR} · English medium</p>
    <h2>Subjects and chapters</h2>
    <p class="muted">Chapter names come from your list. Check them against the official ${SSLC_YEAR} textbook before relying on them. Video buttons open YouTube results until verified links are added.</p>
    <div style="margin-top:12px;display:grid;gap:16px">${sections}</div>
    <p class="muted">Official board site: <a href="https://kseab.karnataka.gov.in" target="_blank" rel="noopener">kseab.karnataka.gov.in</a>. Please confirm this link.</p>`;
  det.scrollIntoView({behavior:'smooth', block:'start'});
}
$('#learn').addEventListener('click', e => {
  const t = e.target.closest('button[data-edu]');
  if (!t || +t.dataset.edu !== 0) return;
  e.stopImmediatePropagation();
  renderSSLC($('#eduDetail'));
}, true);
$('#learn').addEventListener('click', e => {
  const t = e.target.closest('button[data-edu]'); if (!t) return;
  const det = $('#eduDetail'); det.hidden = false;
  if (+t.dataset.edu === 0) {
    det.innerHTML = `<p class="kicker">Karnataka SSLC</p><h2>Subjects</h2><p class="muted">Academic year to be confirmed against current KSEAB and Karnataka Textbook Society publications. Chapter lists are added only after verification.</p>
      <div class="grid" style="margin-top:12px">${SSLC.map((s,i) => `<div class="card" style="--i:${i}"><h3>${esc(s)}</h3><p class="muted">Search YouTube for each chapter below.</p></div>`).join('')}</div>
      <p class="muted">Official board site: <a href="https://kseab.karnataka.gov.in" target="_blank" rel="noopener">kseab.karnataka.gov.in</a>. Please confirm this link before relying on it.</p>`;
  } else {
    renderTopics(det, +t.dataset.edu);
  }
  det.scrollIntoView({behavior:'smooth', block:'start'});
});

/* ================= HOME ================= */
function renderHome() {
  const part = partOfDay();
  document.body.dataset.time = part;
  $('#greet').textContent = PART[part][0];
  $('#tip').textContent = PART[part][1];
  renderBirthday(); renderTicker();
  let h = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(T0, i);
    [...eventsOn(d), ...festOn(d)].forEach(e => h += `<div class="item"><span>${esc(e.title)}</span><span class="muted">${i===0 ? 'Today' : d.toLocaleDateString(undefined,{weekday:'short', day:'numeric', month:'short'})}</span></div>`);
  }
  $('#upcoming').innerHTML = h || '<p class="muted">Nothing in the next 7 days. Enjoy the space.</p>';
  $('#recentFinds').innerHTML = FINDS().slice(-3).reverse().map(x => `<div class="item"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></div>`).join('') || '<p class="muted">Nothing saved yet. Save an article from Discover.</p>';
}

/* ================= DEVELOPER PREVIEW ================= */
function setPreview(v) {
  bdayOverride = v;
  ['bpAuto','bpLocked','bpUnlocked'].forEach(id => $('#'+id).classList.remove('on'));
  $(v === null ? '#bpAuto' : v ? '#bpUnlocked' : '#bpLocked').classList.add('on');
  renderHome(); if (v === true) maybeBirthdayReveal(true); if (location.hash === '#surprises') renderSurprises();
}
$('footer').addEventListener('click', e => { const t = e.target.closest('button[data-bp]'); if (!t) return; setPreview(t.dataset.bp === 'auto' ? null : t.dataset.bp === 'unlocked'); if (t.dataset.bp === 'unlocked') maybeBirthdayReveal(true); });

/* ================= SOUND (off until you turn it on) ================= */
let soundOn = localStorage.getItem('zoodle.sound') === '1';
let audioCtx = null;
const ac = () => audioCtx || (audioCtx = new (window.AudioContext || window.webkitAudioContext)());
function tone(freq, dur = 0.25, type = 'sine', vol = 0.07, when = 0) {
  if (!soundOn) return;
  const c = ac(), t0 = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
const SFX = {
  click: () => tone(660, 0.08, 'triangle', 0.04),
  pop: () => tone(900, 0.12, 'sine', 0.05),
  ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.4, 'sine', 0.06, i * 0.08)),
  chime: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.9, 'sine', 0.05, i * 0.12)),
  celebrate: () => { for (let i = 0; i < 10; i++) tone(480 + Math.random() * 900, 0.35, 'triangle', 0.035, i * 0.08); }
};
const paintSound = () => {
  $('#sndBtn').innerHTML = ic(soundOn ? 'volume' : 'mute');
  $('#sndBtn').setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
};
$('#sndBtn').onclick = () => {
  soundOn = !soundOn;
  try { localStorage.setItem('zoodle.sound', soundOn ? '1' : '0'); } catch {}
  if (soundOn) { ac().resume(); SFX.ok(); toast('Sound on'); } else toast('Sound off');
  paintSound();
};
paintSound();
document.addEventListener('click', e => { if (soundOn && e.target.closest('button')) SFX.click(); }, true);

/* ================= LIVE CLOCK (12-hour, Asia/Kolkata) ================= */
const fmtT = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kolkata', hour:'numeric', minute:'2-digit', second:'2-digit', hour12:true});
const fmtD = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kolkata', weekday:'long', day:'numeric', month:'short', year:'numeric'});
function tickClock() { const n = new Date(); $('#clkT').textContent = fmtT.format(n); $('#clkD').textContent = fmtD.format(n) + ' · IST'; }
tickClock(); setInterval(tickClock, 1000);

/* ================= ANIMATED BACKGROUND ================= */
const fx = $('#fx'), fc = fx.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pts = [];
function sizeFx() {
  fx.width = innerWidth; fx.height = innerHeight;
  pts = Array.from({length: document.documentElement.classList.contains('lite') ? 0 : (innerWidth < 600 ? 18 : 30)}, () => ({x: Math.random()*fx.width, y: Math.random()*fx.height, r: 1.5 + Math.random()*3.5, v: .1 + Math.random()*.3, a: Math.random()*6.28}));
}
sizeFx(); addEventListener('resize', sizeFx);
function drawFx() {
  fc.clearRect(0, 0, fx.width, fx.height);
  const rgb = document.documentElement.dataset.theme === 'dark' ? '255,226,122' : '217,157,36';
  for (const p of pts) {
    p.y -= p.v; p.a += .01; p.x += Math.sin(p.a) * .25;
    if (p.y < -8) { p.y = fx.height + 8; p.x = Math.random() * fx.width; }
    fc.globalAlpha = .25 + .3 * Math.abs(Math.sin(p.a * 1.7));
    fc.fillStyle = `rgb(${rgb})`; fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 6.283); fc.fill();
  }
  fc.globalAlpha = 1;
  requestAnimationFrame(drawFx);
}
if (!reduceMotion && !document.documentElement.classList.contains('lite')) drawFx();
// Cards tilt gently toward the pointer (mouse and trackpad only)
document.addEventListener('pointermove', e => {
  const t = e.target.closest('.tile');
  if (!t || matchMedia('(hover: none)').matches) return;
  const r = t.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  t.style.transform = `perspective(700px) rotateX(${-y*6}deg) rotateY(${x*8}deg) translateY(-3px)`;
});
document.addEventListener('pointerout', e => { const t = e.target.closest?.('.tile'); if (t && !t.contains(e.relatedTarget)) t.style.transform = ''; });

/* ================= SURPRISE ME (Home) ================= */
$('#surpriseMe').onclick = () => { SFX.celebrate(); confetti(); location.hash = 'discover'; setTimeout(randomArticle, 450); };

/* ================= MUSIC: ambient tones and your own files ================= */
let amb = null;
function startAmbient() {
  const c = ac(), master = c.createGain();
  master.gain.value = 0; master.connect(c.destination);
  master.gain.linearRampToValueAtTime(0.03, c.currentTime + 2);
  const chords = [[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
  const oscs = chords[0].map(f => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(master); o.start(); return o; });
  let i = 0;
  const timer = setInterval(() => { i = (i + 1) % chords.length; oscs.forEach((o, k) => o.frequency.setTargetAtTime(chords[i][k], c.currentTime, 1.2)); }, 4000);
  amb = {master, oscs, timer, c};
}
function stopAmbient() {
  if (!amb) return;
  clearInterval(amb.timer);
  amb.master.gain.setTargetAtTime(0, amb.c.currentTime, .5);
  const a = amb; setTimeout(() => a.oscs.forEach(o => o.stop()), 2000); amb = null;
}
$('#ambBtn').onclick = () => {
  if (amb) { stopAmbient(); $('#ambBtn').textContent = 'Play ambient'; }
  else { startAmbient(); $('#ambBtn').textContent = 'Stop ambient'; }
};
let queue = [];
$('#filePick').onchange = e => {
  [...e.target.files].forEach(f => queue.push({n: f.name, u: URL.createObjectURL(f)}));
  $('#playlist').innerHTML = queue.map((q, i) => `<div class="item"><span>${esc(q.n)}</span><button data-play="${i}">Play</button></div>`).join('');
};
$('#playlist').addEventListener('click', e => {
  const t = e.target.closest('[data-play]'); if (!t) return;
  const p = $('#player'); p.src = queue[+t.dataset.play].u; p.play().catch(() => toast('Press play on the player to start.'));
});

/* ================= LIBRARY ================= */
const STATUS = ['Want to watch', 'Watching', 'Finished'];
let watch = load('zoodle.watch.v1', []);
function renderLib() {
  $('#libFinds').innerHTML = FINDS().slice().reverse().map(x => `<div class="item"><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></div>`).join('') || '<p class="muted">Articles you save in Discover appear here.</p>';
  renderWatch();
}
function renderWatch() {
  $('#watchList').innerHTML = watch.map((w, i) => `<div class="item"><strong>${esc(w.t)}</strong><div class="row"><select data-wst="${i}" aria-label="Status">${STATUS.map(s => `<option${s === w.s ? ' selected' : ''}>${s}</option>`).join('')}</select><button data-wdel="${i}">Remove</button></div></div>`).join('') || '<p class="muted">Add a K-drama or film you want to watch.</p>';
}
$('#watchForm').onsubmit = e => {
  e.preventDefault(); const t = $('#watchIn').value.trim(); if (!t) return;
  watch.push({t, s: STATUS[0]}); save('zoodle.watch.v1', watch); $('#watchIn').value = ''; renderWatch(); SFX.pop();
};
$('#watchList').addEventListener('click', e => { const t = e.target.closest('[data-wdel]'); if (!t) return; watch.splice(+t.dataset.wdel, 1); save('zoodle.watch.v1', watch); renderWatch(); });
$('#watchList').addEventListener('change', e => { const t = e.target.closest('[data-wst]'); if (!t) return; watch[+t.dataset.wst].s = t.value; save('zoodle.watch.v1', watch); });

/* ================= ARCADE: memory match ================= */
const MEM = ['star','heart','moon','sun','leaf','cloud'];
let deck = [], openIdx = [], moves = 0, matched = 0, lockBoard = false;
function memNew() {
  deck = [...MEM, ...MEM].sort(() => Math.random() - .5).map(s => ({s, up: false, done: false}));
  openIdx = []; moves = 0; matched = 0; lockBoard = false; memDraw();
}
function memDraw() {
  $('#memGrid').innerHTML = deck.map((c, i) => `<button class="mc ${c.up || c.done ? 'up' : ''} ${c.done ? 'done' : ''}" data-mc="${i}" aria-label="Card ${i+1}">${c.up || c.done ? ic(c.s) : ''}</button>`).join('');
  $('#memInfo').textContent = `Moves: ${moves} · Pairs found: ${matched} of 6`;
}
function memFlip(i) {
  if (lockBoard || deck[i].up || deck[i].done) return;
  deck[i].up = true; openIdx.push(i); SFX.pop(); memDraw();
  if (openIdx.length === 2) {
    moves++;
    const [a, b] = openIdx;
    if (deck[a].s === deck[b].s) {
      deck[a].done = deck[b].done = true; matched++; openIdx = []; SFX.ok(); memDraw();
      if (matched === 6) { toast(`Finished in ${moves} moves`); confetti(); SFX.celebrate(); }
    } else {
      lockBoard = true;
      setTimeout(() => { deck[a].up = deck[b].up = false; openIdx = []; lockBoard = false; memDraw(); }, 800);
    }
  }
}
$('#memGrid').addEventListener('click', e => { const t = e.target.closest('[data-mc]'); if (t) memFlip(+t.dataset.mc); });
$('#memNew').onclick = memNew;

/* ================= INTERNET: space picture and weather ================= */
async function loadApod() {
  const el = $('#apod');
  try {
    const j = await (await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY')).json();
    if (!j.title) throw new Error('no picture today');
    if (j.media_type !== 'image') { el.innerHTML = `<p>${esc(j.title)}</p><a href="${esc(j.url)}" target="_blank" rel="noopener">Open today's NASA picture</a>`; return; }
    el.innerHTML = `<img src="${esc(j.url)}" alt="${esc(j.title)}" loading="lazy" style="width:100%;border-radius:16px;margin-bottom:8px"><h3>${esc(j.title)}</h3><p class="muted">${esc((j.explanation || '').slice(0, 240))}…</p><a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener">Source: NASA Astronomy Picture of the Day</a>`;
  } catch { el.textContent = 'Could not load today\'s space picture. Check your connection.'; }
}
async function loadWeather() {
  const el = $('#weather');
  try {
    const j = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=22.57&longitude=88.36&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=Asia%2FKolkata')).json();
    const c = j.current, u = j.current_units;
    el.innerHTML = `<p class="kicker">Kolkata right now</p><div class="countdown">${Math.round(c.temperature_2m)}${u.temperature_2m}</div><p class="muted">Humidity ${c.relative_humidity_2m}${u.relative_humidity_2m} · Wind ${c.wind_speed_10m} ${u.wind_speed_10m}</p>`;
  } catch { el.textContent = 'Could not load the weather. Check your connection.'; }
}

/* ================= UPCOMING TICKER ================= */
function renderTicker() {
  const to = addDays(T0, 90);
  const fests = [...festivalsForYear(T0.getFullYear()), ...festivalsForYear(T0.getFullYear() + 1)]
    .filter(f => parseIso(f.date) >= T0 && parseIso(f.date) <= to && fGroups.has(f.group))
    .map(f => ({title: f.title, date: f.date, kind: GROUPS[f.group]?.n || 'Festival'}));
  const evs = [];
  for (let d = new Date(T0); d <= to; d = addDays(d, 1)) eventsOn(d).forEach(e => evs.push({title: e.title, date: iso(d), kind: 'Your event'}));
  const items = [...fests, ...evs].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 12);
  const one = items.length ? items.map(i => `<span class="tkItem">${esc(i.title)} · ${esc(parseIso(i.date).toLocaleDateString(undefined, {day:'numeric', month:'short'}))}<em>${esc(i.kind)}</em></span>`).join('') : '<span class="tkItem">No festivals or events in the next 90 days.</span>';
  $('#tkTrack').innerHTML = one + one;
}

/* ================= FULL ARTICLE READER (Wikipedia text and photos) ================= */
async function openArticle(title) {
  location.hash = 'reader';
  const body = $('#readBody');
  body.innerHTML = '<p class="muted">Loading the full article…</p>';
  window.scrollTo(0, 0);
  try {
    const slug = encodeURIComponent(title.replace(/ /g, '_'));
    const [sum, html] = await Promise.all([
      fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`).then(r => { if (!r.ok) throw new Error('summary'); return r.json(); }),
      fetch(`https://en.wikipedia.org/api/rest_v1/page/mobile-html/${slug}`).then(r => { if (!r.ok) throw new Error('html'); return r.text(); })
    ]);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,.mw-editsection,.navbox,.hatnote,.reflist,.reference,.mw-references-wrap,.mw-empty-elt,.sistersitebox').forEach(n => n.remove());
    doc.querySelectorAll('*').forEach(el => [...el.attributes].forEach(a => { if (/^on/i.test(a.name) || /^javascript:/i.test(a.value.trim())) el.removeAttribute(a.name); }));
    doc.querySelectorAll('img').forEach(img => { img.loading = 'lazy'; img.removeAttribute('srcset'); const s = img.getAttribute('src') || ''; if (s.startsWith('//')) img.setAttribute('src', 'https:' + s); });
    doc.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || ''; if (h.startsWith('./')) a.setAttribute('href', 'https://en.wikipedia.org/wiki/' + h.slice(2)); else if (h.startsWith('//')) a.setAttribute('href', 'https:' + h); a.target = '_blank'; a.rel = 'noopener'; });
    const pic = sum.originalimage?.source || sum.thumbnail?.source;
    const page = sum.content_urls?.desktop?.page || ('https://en.wikipedia.org/wiki/' + slug);
    body.innerHTML = `<h2>${esc(sum.title)}</h2>${pic ? `<img class="readImg" src="${esc(pic)}" alt="${esc(sum.title)}" loading="lazy">` : ''}<p class="muted">${esc(sum.description || '')}</p><div class="article">${doc.body.innerHTML}</div><p class="muted">Text and images from Wikipedia, under CC BY-SA unless an image says otherwise. <a href="${esc(page)}" target="_blank" rel="noopener">Open on Wikipedia</a></p>`;
    $('#readSave').onclick = () => saveFind(sum.title, page);
  } catch {
    body.innerHTML = '<p class="muted">Could not load this article. Check your connection and try again.</p>';
  }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-read]');
  if (!t) return;
  e.preventDefault();
  openArticle(t.dataset.read);
});

/* ================= LEARN TOPICS (YouTube search for every topic) ================= */
const LEARN_TOPICS = {
  1: ['Study tips for school students', 'Time table and planning for students', 'Subject revision for Classes 9 and 10'],
  2: ['English grammar tenses', 'English vocabulary builder', 'Kannada language basics', 'Hindi grammar basics', 'Reading comprehension practice'],
  3: ['Arithmetic basics', 'Algebra basics', 'Geometry basics', 'Trigonometry basics', 'Statistics basics', 'Everyday maths'],
  4: ['Physics basics for students', 'Chemistry basics for students', 'Biology basics for students', 'Scientific method'],
  5: ['History of India for students', 'Geography basics', 'Civics for students', 'Economics basics'],
  6: ['General aptitude practice', 'Logical reasoning practice', 'General awareness for exams'],
  7: ['Personal finance basics', 'Digital literacy basics', 'Internet safety for students', 'Communication skills', 'Media literacy'],
  8: ['Note taking methods', 'Revision techniques', 'Time management for students', 'Memory techniques', 'Exam preparation tips'],
  9: ['World geography basics', 'World history basics', 'Science discoveries', 'Current affairs']
};
function renderTopics(det, idx) {
  const title = EDU[idx][0];
  const items = (LEARN_TOPICS[idx] || []).map(t => `<div class="item"><strong>${esc(t)}</strong><div class="row"><a class="btn" href="${esc(ytSearch(t + ' explanation'))}" target="_blank" rel="noopener">Explanation</a><a class="btn" href="${esc(ytSearch(t + ' revision'))}" target="_blank" rel="noopener">Revision</a></div></div>`).join('');
  det.hidden = false;
  det.innerHTML = `<p class="kicker">${esc(title)}</p><h2>Topics</h2><p class="muted">Each topic opens YouTube search results for explanation and revision videos.</p><div style="margin-top:8px">${items}</div><div class="row" style="margin-top:12px"><a class="btn" href="${esc(ytSearch(title + ' for students'))}" target="_blank" rel="noopener">Search all ${esc(title)} on YouTube</a></div>`;
  det.scrollIntoView({behavior:'smooth', block:'start'});
}

/* ================= BIRTHDAY LETTER (opens by itself once, on 11 February) ================= */
function showBirthdayLetter(force) {
  const key = 'zoodle.bdayLetter.' + T0.getFullYear();
  if (!force && (localStorage.getItem(key) || !birthdayUnlocked())) return;
  const l = LETTERS.find(x => x.on) || LETTERS[0];
  if (!l) return;
  try { localStorage.setItem(key, '1'); } catch {}
  $('#bdayTitle').textContent = l.title;
  $('#bdayText').innerHTML = `<p style="white-space:pre-wrap">${esc(l.text)}</p>`;
  $('#bdayOver').hidden = false;
  confetti(); SFX.celebrate();
  setTimeout(() => $('#bdayGo').focus(), 60);
}
$('#bdayClose').onclick = () => { $('#bdayOver').hidden = true; };
$('#bdayGo').onclick = () => { $('#bdayOver').hidden = true; location.hash = 'surprises'; };

/* ================= BIRTHDAY LETTER REVEAL (opens once on 11 February, after the password) ================= */
// Edit these words yourself. The defaults are neutral and do not claim to be a personal letter.
const BIRTHDAY_REVEAL = { title: 'Happy Birthday, Hamida', text: 'Today is your day.' };
function maybeBirthdayReveal(force) {
  if (force !== true) {
    if (!birthdayUnlocked() || !lock.classList.contains('out')) return;
    const key = 'zoodle.bdayReveal.' + T0.getFullYear();
    if (localStorage.getItem(key)) return;
    try { localStorage.setItem(key, '1'); } catch {}
  }
  
  $('#bdayOvTitle').textContent = BIRTHDAY_REVEAL.title;
  const w = wishes.length ? wishes[Math.floor(Math.random() * wishes.length)].t : '';
  $('#bdayOvBody').innerHTML = `<p style="white-space:pre-wrap">${esc(BIRTHDAY_REVEAL.text)}</p>${w ? `<p class="muted">From your wish jar: ${esc(w)}</p>` : ''}`;
  $('#bdayOv').hidden = false;
  confetti(); SFX.chime();
}
$('#bdayOvClose').onclick = () => { $('#bdayOv').hidden = true; };
$('#bdayOvOpen').onclick = () => { $('#bdayOv').hidden = true; location.hash = 'surprises'; };

/* ================= INIT ================= */
$('#lockNow').onclick = () => $('#lockBtn').click();
setTimeout(maybeBirthdayReveal, 1200);

setPreview(null);
route();
setInterval(() => {
  const now = todayKolkata();
  if (now.getTime() !== T0.getTime()) { const wasSel = sel.getTime() === T0.getTime(); T0 = now; if (wasSel) sel = T0; }
  renderHome();
  if (location.hash === '#calendar') renderCalendar();
  if (location.hash === '#surprises') renderSurprises();
  if (lock.classList.contains('out')) maybeBirthdayReveal();
}, 60000);
