{
const D = window.NAMSA, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${window.NAMSA_ICONS[n] || ''}</svg>`;
const on = (s, f) => { const e = $(s); if (e) f(e); }; /* run only on pages that have the element */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse = matchMedia('(hover:hover) and (min-width:861px)').matches;
document.documentElement.classList.add('js');

/* ---------- menu ---------- */
const burger = $('#burger'), menu = $('#menu'), drops = $$('.drop');
const shut = x => drops.forEach(d => { if (d !== x) { d.classList.remove('open'); d.firstElementChild.setAttribute('aria-expanded', false); } });
const setMenu = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) { setMenu(false); shut(); } };
drops.forEach(d => {
  const b = d.firstElementChild, set = o => { shut(d); d.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  b.onclick = () => set(mouse ? true : !d.classList.contains('open'));
  if (mouse) { d.onmouseenter = () => set(true); d.onmouseleave = () => set(false); d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) set(false); }); }
  if (d.querySelector('[aria-current]')) d.classList.add('here');
});
addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); shut(); } });

/* ---------- greeting in Malaysia's languages ---------- */
on('#greet', g => {
  const hi = ['Selamat datang', '欢迎', 'நல்வரவு', 'Welcome']; let k = 0;
  if (!calm) setInterval(() => { g.classList.add('out'); setTimeout(() => { g.textContent = hi[k = (k + 1) % hi.length]; g.classList.remove('out'); }, 420); }, 3200);
});

/* ---------- happening now + quick links ---------- */
const left = d => { const [y, m, a] = d.split('-').map(Number), n = new Date(); return Math.round((new Date(y, m - 1, a) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const when = d => { const n = left(d); return n === 0 ? 'Last day today' : n === 1 ? 'Closes tomorrow' : `Closes in ${n} days`; };
on('#now', e => e.innerHTML = D.now.filter(x => !x.until || left(x.until) >= 0).map(x => `<a href="${esc(x.url)}"><figure><img src="${esc(x.img)}" alt="${esc(x.alt)}">${x.until ? `<mark>${when(x.until)}</mark>` : ''}</figure><div><h3>${esc(x.title)}</h3><p>${esc(x.note)}</p><span class="go">${esc(x.cta)}</span></div></a>`).join(''));
on('#groups', e => {
  const draw = q => {
    const all = q ? [{ group: 'Happening now', items: D.now.filter(x => !x.until || left(x.until) >= 0).map(x => ({ t: x.title, url: x.url, icon: 'arrow-up-right' })) }, ...D.links] : D.links;
    const gs = all.map(k => ({ ...k, items: k.items.filter(i => (i.t + ' ' + k.group).toLowerCase().includes(q)) })).filter(k => k.items.length);
    e.innerHTML = gs.map(k => `<div><h4>${esc(k.group)}</h4>${k.items.map(i => `<a href="${esc(i.url)}">${icon(i.icon)}<span>${esc(i.t)}</span>${icon('arrow-up-right')}</a>`).join('')}</div>`).join('');
    $('#none').hidden = gs.length > 0;
  };
  draw(''); $('#find').oninput = x => draw(x.target.value.trim().toLowerCase());
});
$$('.docs a').forEach(a => a.insertAdjacentHTML('beforeend', icon('arrow-up-right')));

/* ---------- year recap film: plays silently while on screen, like a preview ---------- */
on('#film', v => {
  const b = $('#sound'); let mine = false;
  b.onclick = () => { mine = true; b.remove(); v.muted = false; v.loop = false; v.currentTime = 0; v.play(); v.focus(); };
  v.onvolumechange = () => { if (!v.muted) { mine = true; b.remove(); } };
  if (!calm && innerWidth > 680 && !navigator.connection?.saveData) new IntersectionObserver(l => { if (!mine) l[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .3 }).observe(v);
});

/* ---------- chapters: map and directory ---------- */
const R = { all: 'All regions', w: 'West Coast', m: 'Midwest', e: 'East Coast' }, C = { w: ['wcc', 'West Coast Council'], m: ['comms', 'Council of Midwest Malaysian Students'], e: ['epic', 'East Coast Presidential Council'] };
const W = 'AK AZ CA CO HI ID NV NM MT OR UT WY WA', Mi = 'IL IN IA KS MI MN MO NE ND OK SD WI';
const regionOf = c => { const s = c.city.slice(-2); return W.includes(s) ? 'w' : Mi.includes(s) ? 'm' : 'e'; };
const ig = c => c.ig ? `<a href="https://www.instagram.com/${esc(c.ig)}/">@${esc(c.ig)}</a>` : '';
const ask = c => `<a href="mailto:secretariat@mynamsa.org?subject=${encodeURIComponent('Connect me with my MASA: ' + c.name)}">${c.lead === undefined ? 'Ask about this campus' : 'Contact this MASA'}</a>`;
const who = c => c.lead.includes('(representative)') ? 'Representative: ' + esc(c.lead.replace(' (representative)', '')) : 'President: ' + esc(c.lead);
let mapTick = null;
on('#us', us => {
  const M = window.NAMSA_MAP, rad = Math.PI / 180, s1 = Math.sin(29.5 * rad), n = (s1 + Math.sin(45.5 * rad)) / 2, c0 = 1 + s1 * (2 * n - s1), r0 = Math.sqrt(c0) / n;
  const raw = (x, y) => { const r = Math.sqrt(c0 - 2 * n * Math.sin(y * rad)) / n; return [r * Math.sin(x * rad * n), r0 - r * Math.cos(x * rad * n)]; }, mid = raw(-.6, 38.7);
  const xy = ([lon, lat]) => { const p = raw(lon + 96, lat); return [480 + 1200 * (p[0] - mid[0]), 300 - 1200 * (p[1] - mid[1])]; };
  const U = [...D.chapters, ...D.others].map((c, i) => ({ ...c, id: i, r: regionOf(c), xy: xy(c.at) }));
  const near = (a, b) => Math.hypot(a.xy[0] - b.xy[0], a.xy[1] - b.xy[1]);
  /* campuses that share a city are nudged apart so each can be tapped */
  for (let k = 0; k < 80; k++) for (const a of U) for (const b of U) if (a !== b) { const d = near(a, b) || .1; if (d < 15) { const f = (15 - d) / 2 / d, x = (a.xy[0] - b.xy[0]) * f || .1, y = (a.xy[1] - b.xy[1]) * f || .1; a.xy = [a.xy[0] + x, a.xy[1] + y]; b.xy = [b.xy[0] - x, b.xy[1] - y]; } }
  const E = new Map(); U.forEach(a => U.filter(b => b !== a).sort((x, y) => near(a, x) - near(a, y)).slice(0, 2).forEach(b => E.set([a.id, b.id].sort().join(), [a, b])));
  [['Stanford U', 'Colorado School'], ['University of Washington', 'University of Colorado'], ['Arizona', 'Texas at Dallas'], ['Wichita', 'Missouri State'], ['Mount Mercy', 'University of Chicago'], ['Texas A', 'Auburn'], ['Wichita', 'Air Force'], ['Pittsburgh', 'Ohio State'], ['Minnesota', 'Madison']].forEach(p => { const l = p.map(t => U.find(u => (u.name + u.city).includes(t))); if (l[0] && l[1]) E.set(p.join(), l); });
  const lines = [...E.values()];
  us.innerHTML = Object.entries(M.states).map(([r, l]) => l.map(([n, d]) => `<path class="st on" data-r="${r}" d="${d}"><title>${n}, ${R[r]}</title></path>`).join('')).join('')
    + lines.map(([a, b]) => `<line data-a="${a.r}" data-b="${b.r}" x1="${a.xy[0]}" y1="${a.xy[1]}" x2="${b.xy[0]}" y2="${b.xy[1]}"/>`).join('')
    + '<circle class="pulse" r="4"/>'.repeat(4)
    + U.map(u => `<g class="dot${u.lead === undefined ? ' other' : ''}" data-id="${u.id}" data-r="${u.r}" tabindex="0" role="button" aria-label="${esc(u.name)}, ${esc(u.city)}" transform="translate(${u.xy})"><circle class="h" r="11"/><circle class="c" r="6"/></g>`).join('');
  let reg = 'all';
  const sel = $('#campus');
  sel.innerHTML = '<option value="">Choose a campus</option>' + [...U].sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, ''))).map(u => `<option value="${u.id}">${esc(u.name)}</option>`).join('');
  const card = (top, h, p, l) => $('#card').innerHTML = `<div class="lg">${top}</div><h3>${h}</h3><p>${p}</p><div class="ls">${l}</div>`;
  const pick = id => { const u = U[id]; sel.value = id; $$('.dot').forEach(d => d.classList.toggle('sel', +d.dataset.id === id)); card(u.logo ? `<img src="assets/uni/${esc(u.logo)}.webp" alt="">` : '<svg class="mk" aria-hidden="true"><use href="#mark"/></svg>', esc(u.name), `${esc(u.city)}${u.lead ? `<br>${who(u)}` : ''}`, ig(u) + ask(u)); };
  const region = r => {
    reg = r; $$('#regions button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === r));
    $$('#us .st').forEach(s => s.classList.toggle('on', r === 'all' || s.dataset.r === r));
    $$('.dot').forEach(s => { const off = r !== 'all' && s.dataset.r !== r; s.classList.toggle('off', off); s.classList.remove('sel'); s.tabIndex = off ? -1 : 0; });
    $$('#us line').forEach(s => s.classList.toggle('off', r !== 'all' && (s.dataset.a !== r || s.dataset.b !== r)));
    if (r === 'all') pick(D.chapters.findIndex(c => c.city === 'Berkeley, CA'));
    else { sel.value = ''; card(`<img src="assets/logos/${C[r][0]}.webp" alt="">`, C[r][1], `${D.chapters.filter(c => regionOf(c) === r).length} chapters across ${M.states[r].length} states`, '<a href="about.html">About the councils</a>'); }
  };
  sel.onchange = e => { if (e.target.value !== '') { const i = +e.target.value; region('all'); pick(i); } };
  $('#regions').innerHTML = Object.entries(R).map(([k, v]) => `<button data-r="${k}">${v}</button>`).join('');
  $('#regions').onclick = e => { const b = e.target.closest('button'); if (b) region(b.dataset.r); };
  us.onclick = e => { const d = e.target.closest('.dot'), s = e.target.closest('.st'); if (d) pick(+d.dataset.id); else if (s) region(s.dataset.r === reg ? 'all' : s.dataset.r); };
  us.onkeydown = e => { const d = e.target.closest('.dot'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+d.dataset.id); } };
  region('all');
  const pulses = $$('.pulse');
  mapTick = t => { const l = lines.filter(([a, b]) => reg === 'all' || (a.r === reg && b.r === reg)); pulses.forEach((p, i) => { const q = t * .45 + i * .29, [a, b] = l[(Math.floor(q) * 7 + i * 5) % l.length], k = q % 1; p.setAttribute('transform', `translate(${a.xy[0] + (b.xy[0] - a.xy[0]) * k},${a.xy[1] + (b.xy[1] - a.xy[1]) * k})`); }); };
});
on('#unis', e => { const l = [...D.chapters, ...D.others].filter(c => c.logo); e.innerHTML = [...l, ...l].map(u => `<img src="assets/uni/${esc(u.logo)}.webp" alt="" loading="lazy">`).join(''); });
on('#dir', e => {
  const l = [...D.chapters].sort((a, b) => a.name.replace(/^The /, '').localeCompare(b.name.replace(/^The /, '')));
  const draw = q => { const m = l.filter(c => `${c.name} ${c.city} ${c.lead} ${c.ig} ${R[regionOf(c)]}`.toLowerCase().includes(q)); e.innerHTML = m.map(c => `<article><h3>${esc(c.name)}</h3><p>${esc(c.city)}${c.lead ? `<br>${who(c)}` : ''}</p><div>${ig(c)}${ask(c)}</div></article>`).join(''); $('#dnone').hidden = m.length > 0; };
  draw(''); $('#dfind').oninput = x => draw(x.target.value.trim().toLowerCase());
});

on('#insta', e => e.innerHTML = D.masaOfMonth.map((u, i) => `<article><iframe title="MASA of the Month Instagram post ${i + 1}" loading="lazy" src="${esc(u)}embed/"></iframe><a href="${esc(u)}">View on Instagram</a></article>`).join(''));

/* ---------- team ---------- */
on('#people', e => {
  const names = ['Everyone', ...D.team.map(t => t.group)];
  $('#teams').innerHTML = names.map((n, i) => `<button data-i="${i}" aria-pressed="${!i}">${esc(n.replace(' Management Team', ' Management'))}</button>`).join('');
  e.innerHTML = D.team.map(t => `<section class="squad"><div class="mid"><h2>${esc(t.group)}</h2><p>${esc(t.note)}</p></div><div class="people">${t.people.map(p => `<article id="p-${esc(p.photo)}" tabindex="-1"><figure><img src="assets/team/${esc(p.photo)}.webp" alt="${esc(p.name)}" loading="lazy" width="480" height="600"><figcaption>Craving <b>${esc(p.craving)}</b></figcaption></figure><h3>${esc(p.name)}</h3><p><b>${esc(p.role)}</b><br>${esc(p.study)}<br>${esc(p.uni)}</p></article>`).join('')}</div></section>`).join('');
  $('#teams').onclick = x => { const b = x.target.closest('button'); if (!b) return; $$('#teams button').forEach(k => k.setAttribute('aria-pressed', k === b)); $$('.squad').forEach((s, i) => s.hidden = +b.dataset.i && +b.dataset.i !== i + 1); };
});

/* ---------- organizational chart, drawn from the team list ---------- */
on('#org', e => {
  const [top, ...teams] = D.team, [pres, ...vps] = top.people, W = 1160, H = 960, cx = W / 2, cy = H / 2 - 12;
  const at = (rx, ry, a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], R1 = [168, 158], R2 = [330, 276], R3 = [500, 428];
  const groups = vps.map(v => ({ v, t: teams.filter(t => t.under === v.photo) }));
  /* the advocacy side starts at the top; every team gets room for its own size */
  const order = [...groups.slice(1), ...groups.slice(0, 1)], w = t => Math.max(t.people.length - 1, 1.5) + .6;
  const unit = 2 * Math.PI / teams.reduce((s, t) => s + w(t), 0);
  let a = -Math.PI / 2 - order[0].t.reduce((s, t) => s + w(t), 0) * unit / 2, svg = '', dots = '';
  const dot = (p, [x, y], k, g) => dots += `<a class="node ${k}" href="#p-${esc(p.photo)}" data-g="${g}" style="left:${x / W * 100}%;top:${y / H * 100}%"><img src="assets/team/${esc(p.photo)}.webp" alt=""><b>${esc(p.name)}</b>${k === 'officer' ? '' : `<small>${esc(k === 'chief' && p.role === 'Director' ? D.team[g].group + ' Director' : p.role.replace('Vice President,', 'VP'))}</small>`}</a>`;
  const line = (p, q, g) => svg += `<line data-g="${g}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  const arc = (r, f, t, g) => { const p = at(...r, f), q = at(...r, t); svg += `<path data-g="${g}" d="M${p}A${r} 0 ${t - f > Math.PI ? 1 : 0} 1 ${q}"/>`; };
  dot(pres, [cx, cy], 'pres', 'all');
  order.forEach(({ v, t }) => {
    const a0 = a, mid = a0 + t.reduce((s, x) => s + w(x), 0) * unit / 2, ids = [], dirs = [];
    t.forEach(x => {
      const g = D.team.indexOf(x), span = w(x) * unit, m = a + span / 2, [d, ...off] = x.people; ids.push(g); dirs.push(m);
      const as = off.map((_, i) => m + (i - (off.length - 1) / 2) * unit);
      if (off.length) { line(at(...R2, m), at(...R3, m), g); if (off.length > 1) arc(R3, as[0], as[as.length - 1], g); }
      arc(R2, Math.min(m, mid), Math.max(m, mid), g);
      if (d) dot(d, at(...R2, m), 'chief', g); off.forEach((o, i) => dot(o, at(...R3, as[i]), 'officer', g)); a += span;
    });
    line(at(...R1, mid), at(...R2, mid), ids.join(' ')); dot(v, at(...R1, mid), 'vp', ids.join(' '));
  });
  const face = (p, r) => `<a class="chip" href="#p-${esc(p.photo)}"><img src="assets/team/${esc(p.photo)}.webp" alt=""><span><b>${esc(p.name)}</b>${r ? `<small>${esc(r)}</small>` : ''}</span></a>`;
  e.innerHTML = `<div class="rings"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><use href="#mark" x="${cx - 325}" y="${cy - 300}" width="650" height="600"/><ellipse cx="${cx}" cy="${cy}" rx="${R1[0]}" ry="${R1[1]}"/>${svg}</svg>${dots}</div>`
    + `<div class="tree">${face(pres, pres.role)}${order.map(({ v, t }) => `<section>${face(v, v.role)}${t.map(x => `<div><h3>${esc(x.group)}</h3>${x.people.map((p, i) => face(p, i ? '' : p.role)).join('')}</div>`).join('')}</section>`).join('')}</div>`;
  const has = (n, g) => n.dataset.g === 'all' || g.split(' ').some(x => n.dataset.g.split(' ').includes(x));
  const lit = g => e.querySelectorAll('[data-g]').forEach(n => n.classList.toggle('dim', !!g && g !== 'all' && !has(n, g)));
  e.onmouseover = x => { const n = x.target.closest('.node'); lit(n && n.dataset.g); }; e.onmouseleave = () => lit('');
  e.addEventListener('focusin', x => { const n = x.target.closest('.node'); lit(n && n.dataset.g); });
  e.addEventListener('focusout', () => lit(''));
  e.onclick = x => { const l = x.target.closest('a'); if (!l) return; x.preventDefault(); $('#teams button').click(); const c = $(l.getAttribute('href')); c.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' }); c.focus({ preventScroll: true }); c.classList.remove('found'); void c.offsetWidth; c.classList.add('found'); };
});

/* ---------- questions ---------- */
const link = s => esc(s).replace(/(https?:\/\/[^\s)]+[^\s).,]|\b(?:988lifeline\.org|alerts\.gov|i94\.cbp\.dhs\.gov|travel\.state\.gov)\b)/g, m => `<a href="${m.startsWith('http') ? m : 'https://' + m}">${m.replace(/^https?:\/\/(www\.)?/, '')}</a>`).replace(/secretariat@mynamsa\.org/g, '<a href="mailto:secretariat@mynamsa.org">$&</a>');
const answer = a => a.split('\n').map(l => l.startsWith('## ') ? `<h4>${esc(l.slice(3))}</h4>` : `<p>${link(l)}</p>`).join('');
const qas = (l, open) => l.map(([q, a]) => `<details${open ? ' open' : ''}><summary>${esc(q)}</summary><div>${answer(a)}</div></details>`).join('');
on('#faq', e => e.innerHTML = qas(D.homeFaq.map(i => D.faqs.general[i])));
on('#qa', e => {
  const T = { emergency: 'Emergencies', travel: 'Travel and documents', general: 'About NAMSA' }; let t = 'emergency';
  $('#qtabs').innerHTML = Object.entries(T).map(([k, v]) => `<button data-t="${k}">${v}</button>`).join('');
  const f = $('#qfind'), draw = () => {
    const q = f.value.trim().toLowerCase(), l = q ? Object.values(D.faqs).flat().filter(x => x.join(' ').toLowerCase().includes(q)).sort((a, b) => b[0].toLowerCase().includes(q) - a[0].toLowerCase().includes(q)) : D.faqs[t];
    $$('#qtabs button').forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.t === t)); e.innerHTML = qas(l, l.length === 1); $('#qnone').hidden = l.length > 0;
  };
  $('#qtabs').onclick = x => { const b = x.target.closest('button'); if (b) { t = b.dataset.t; f.value = ''; draw(); } };
  f.oninput = draw; draw();
});

/* ---------- flagship events ---------- */
on('#fan', fan => {
  fan.innerHTML = D.events.map((e, i) => `<article class="${i ? '' : 'open'}"><img src="${esc(e.img)}" alt="" loading="lazy"><button aria-label="Show ${esc(e.t)}">${esc(e.s)}</button><div class="in"><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p><a href="${esc(e.url)}">See the event</a></div></article>`).join('');
  const open = a => { if (a) [...fan.children].forEach(x => x.classList.toggle('open', x === a)); };
  fan.onclick = e => { if (e.target.closest('button')) { const a = e.target.closest('article'); open(a); a.querySelector('a').focus({ preventScroll: true }); } };
  if (matchMedia('(hover:hover) and (min-width:681px)').matches) [...fan.children].forEach(a => { let t; a.onmouseenter = () => t = setTimeout(open, 140, a); a.onmouseleave = () => clearTimeout(t); });
});
on('#pillars', e => e.innerHTML = D.pillars.map(p => `<article><img src="${esc(p.img)}" alt="" loading="lazy" style="object-position:${esc(p.pos)}"><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></article>`).join(''));
const logos = (id, l) => on(id, e => e.innerHTML = l.map(([f, n]) => `<div><img src="assets/partners/${esc(f)}.webp" alt="${esc(n)}" loading="lazy"></div>`).join(''));
logos('#partners', D.partners); logos('#sponsors', D.sponsors);
$('#social').innerHTML = [['brand-instagram', 'Instagram', 'https://instagram.com/namsaofficial'], ['brand-tiktok', 'TikTok', 'https://www.tiktok.com/@namsaofficial'], ['brand-linkedin', 'LinkedIn', 'https://www.linkedin.com/company/mynamsa/'], ['brand-facebook', 'Facebook', 'https://www.facebook.com/namsaofficial/'], ['brand-youtube', 'YouTube', 'https://www.youtube.com/@namsaofficial'], ['brand-substack', 'Substack', 'https://substack.com/@namsanews'], ['mail', 'Email', 'mailto:secretariat@mynamsa.org']].map(([i, n, u]) => `<a href="${u}" aria-label="${n}">${icon(i)}</a>`).join('');

/* ---------- funding helper ---------- */
on('#cost', cost => {
  const tiny = $('#tiny'), F = 'https://tinyurl.com/FundingReimbursement-Form';
  const route = () => {
    const v = +cost.value; $('#costv').textContent = '$' + v.toLocaleString('en-US') + (v === 2000 ? '+' : '');
    const x = tiny.checked ? ['Tunas Initiative', 'Micro-reimbursements and program planning advice for small and new associations.', 'Fill in the interest form', 'https://tinyurl.com/TUNAS-Interest-Form']
      : v > 300 ? ['Event Funding', 'For events above $300. Collaborate with NAMSA and receive funds for larger events and flagships.', 'Request funding', F]
      : v < 300 ? ['Event Reimbursement', 'For small and medium events below $300. Submit your receipts and get reimbursed.', 'Request reimbursement', F]
      : ['Ask the finance team', 'At exactly $300 you sit between two routes. The team will tell you which one fits.', 'Email finance', 'mailto:finance@mynamsa.org'];
    $('#route').innerHTML = `<h3>${x[0]}</h3><p>${x[1]}</p><a class="btn" href="${x[3]}">${x[2]}</a><small>Funding is subject to review and is not guaranteed.</small>`;
  };
  cost.oninput = tiny.onchange = route; route();
});

/* ---------- photo viewer ---------- */
if ($('.gallery')) {
  const box = document.createElement('dialog'); box.className = 'viewer'; box.setAttribute('aria-label', 'Photo');
  box.innerHTML = '<img alt=""><p></p><button data-k="-1" aria-label="Previous photo">‹</button><button data-k="1" aria-label="Next photo">›</button><button data-k="0" aria-label="Close">×</button>'; document.body.append(box);
  let set = [], i = 0;
  const show = k => { i = (k + set.length) % set.length; box.firstChild.src = set[i].src; box.firstChild.alt = set[i].alt; box.children[1].textContent = set[i].alt; };
  $$('.gallery').forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (!b) return; set = [...g.querySelectorAll('img')]; box.classList.toggle('solo', set.length < 2); show(set.indexOf(b.firstElementChild)); box.showModal(); });
  box.onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k !== '0') show(i + +b.dataset.k); else if (b || e.target === box) box.close(); };
  box.onkeydown = e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); };
}

/* outside links open in a new tab */
document.addEventListener('click', e => { const a = e.target.closest('a[href^="http"],a[href$=".pdf"]'); if (a) { a.target = '_blank'; a.rel = 'noopener'; } }, true);

/* ---------- entrance and counters ---------- */
$$('.head,.posters,.groups,.two>*,.stats,.mapgrid,.fan,.pillars,.steps,.stories>*,.logos,.facts,.gallery,.councils,.time,.support,.people,.more,.thanks,.crests').forEach(e => e.classList.add('rise'));
const seen = new IntersectionObserver(l => l.forEach(x => {
  if (!x.isIntersecting) return; seen.unobserve(x.target); x.target.classList.add('in');
  if (x.target.matches('.stats') && !calm) x.target.querySelectorAll('dd').forEach(d => { const n = +d.dataset.n, end = d.textContent, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1300); d.textContent = k < 1 ? Math.round(n * (1 - (1 - k) ** 4)).toLocaleString('en-US') : end; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}), { rootMargin: '0px 0px -6% 0px' });
$$('.rise').forEach(e => seen.observe(e));

/* ---------- brand waves + map pulses, only while on screen ---------- */
const live = new Set(), watch = new IntersectionObserver(l => l.forEach(x => { x.isIntersecting ? live.add(x.target) : live.delete(x.target); if (live.size) start(); }));
const wave = (c, t) => {
  const w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio, 2);
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
  const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); x.lineWidth = 1;
  for (let i = 0; i < 16; i++) {
    const k = i / 15; x.strokeStyle = `rgba(150,177,173,${.16 + .3 * k})`; x.beginPath();
    for (let px = -10; px <= w + 14; px += 14) { const u = px / w, y = h * (.8 - .42 * u) + Math.sin(u * 5 + t * .35 + k * 1.1) * h * .13 + (k - .5) * h * .3 * Math.sin(u * 4.2 + t * .22 + .5); px < 0 ? x.moveTo(px, y) : x.lineTo(px, y); }
    x.stroke();
  }
};
let run = false;
const tick = ms => { live.forEach(e => e.id === 'us' ? mapTick(ms / 1000) : wave(e, ms / 1000)); run = live.size > 0 && !calm; if (run) requestAnimationFrame(tick); };
const start = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
$$('.waves,#us').forEach(e => watch.observe(e));
addEventListener('resize', start);

/* content above may have grown after load: land on the section the link asked for */
if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
}
