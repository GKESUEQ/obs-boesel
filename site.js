/* ================= OBS Bösel – shared page behaviour ================= */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAGES = [
  ['index.html', 'Start'],
  ['ueber-uns.html', 'Über uns'],
  ['schulleben.html', 'Schulleben'],
  ['lernen.html', 'Lernen'],
  ['zukunft.html', 'Zukunft'],
  ['hilfe.html', 'Hilfe'],
  ['partner.html', 'Partner'],
  ['service.html', 'Service'],
  ['kontakt.html', 'Kontakt'],
];
const here = (location.pathname.split('/').pop() || 'index.html');
const LOGO = 'https://www.obs-boesel.de/wp-content/uploads/2022/09/neues_Logo22_23-removebg-preview.png';

const roll = t => `<span class="roll"><span data-t="${t}">${t}</span></span>`;
window.__roll = roll;

/* ---------- nav, mobile menu, HUD, footer, wipe ---------- */
document.body.insertAdjacentHTML('afterbegin', `
<canvas id="gl"></canvas>
<nav class="nav">
  <a href="index.html" class="cell brand"><span class="lg"><img src="${LOGO}" alt="OBS Bösel"></span></a>
  <div class="links">${PAGES.map(([h, n], i) => `<a href="${h}" class="cell ${h === here ? 'act' : ''}">${roll(n)}<sup>0${i + 1}</sup></a>`).join('')}</div>
  <a class="cell iserv" href="https://boeschu.de/iserv/login" target="_blank" rel="noopener">${roll('IServ')}<b>↗</b></a>
  <button class="cell burger" aria-label="Menü">${roll('Menü')}<i></i></button>
</nav>
<div class="menu xw">${PAGES.map(([h, n], i) => `<a href="${h}"><small>0${i + 1}</small>${n}</a>`).join('')}</div>
<div class="hud mono"><span id="secNum">01</span><span class="bar"><b id="prog"></b></span><span id="secName">Start</span></div>
<a class="tag-unoff mono" href="https://www.obs-boesel.de/" target="_blank" rel="noopener" title="Die offizielle Website ist obs-boesel.de"><i></i><span>Inoffizielles Schülerprojekt</span><span class="long"> · Offizielle Seite: obs-boesel.de ↗</span></a>
<div class="wipe xw" id="wipe"></div>`);

if (!document.body.dataset.nofoot) document.querySelector('main').insertAdjacentHTML('beforeend', `
<footer class="foot" data-theme="dark" data-tint="#50dcff" data-name="Kontakt" id="kontakt">
  <div class="label mono"><span>Kontakt</span><span>Wir freuen uns auf dich</span></div>
  <div class="fw xw fit split">KOMM VORBEI.</div>
  <div class="cols">
    <div><small class="mono">Adresse</small><span>Oberschule Bösel<br>Auf dem Rahe 2<br>26219 Bösel</span></div>
    <div><small class="mono">Kontakt</small><a href="tel:+494494919613">04494 / 919 613</a><a href="mailto:obs-boesel@obs-boesel.de">obs-boesel@obs-boesel.de</a><a href="kontakt.html#anfahrt">Anfahrt →</a><a href="hilfe.html#notfall">Hilfe & Notfall →</a></div>
    <div><small class="mono">Seiten</small>${PAGES.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</div>
    <div><small class="mono">Online</small><a href="https://www.instagram.com/obs.boesel/" target="_blank" rel="noopener">Instagram ↗</a><a href="https://boeschu.de/iserv/login" target="_blank" rel="noopener">IServ ↗</a><a href="https://www.obs-boesel.de/" target="_blank" rel="noopener">Alte Website ↗</a></div>
  </div>
  <div class="base mono"><span>Inoffizielles Schülerprojekt – Redesign-Konzept, nicht von der Schule veröffentlicht</span><span>Inhalte und Bilder: <a href="https://www.obs-boesel.de/" target="_blank" rel="noopener" style="text-decoration:underline">obs-boesel.de</a> · verbindlich ist nur die offizielle Website</span></div>
</footer>`);

/* ---------- buttons: rolling label + separate arrow box ---------- */
document.querySelectorAll('.btn').forEach(b => {
  const href = b.getAttribute('href') || '';
  let t = b.textContent.trim();
  const m = t.match(/\s*([↓→↗])$/); if (m) t = t.slice(0, -m[0].length);
  const ar = m ? m[1] : (b.target === '_blank' ? '↗' : href.startsWith('#') ? '↓' : href.startsWith('tel') || href.startsWith('mailto') ? '↗' : '→');
  b.innerHTML = roll(t) + `<span class="ar">${ar}</span>`;
});

document.querySelector('.burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));

/* ---------- page transitions ---------- */
const wipe = document.getElementById('wipe');
if (!reduce) { wipe.classList.add('out'); }
// safety net: if a device skips the CSS animation (power saving, old TV browser), never leave the page covered
setTimeout(() => wipe.classList.remove('out'), 1200);
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  const href = a.getAttribute('href');
  if (!href || a.target === '_blank' || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel') || /^https?:/.test(href)) return;
  if (reduce) return;
  e.preventDefault();
  const name = (PAGES.find(p => p[0] === href.split('#')[0]) || [, ''])[1];
  wipe.textContent = name;
  wipe.style.fontSize = 'clamp(40px,10vw,160px)';
  wipe.classList.remove('out'); void wipe.offsetWidth; wipe.classList.add('in');
  setTimeout(() => location.href = href, 560);
});
addEventListener('pageshow', e => { if (e.persisted) { wipe.classList.remove('in'); wipe.classList.add('out'); } });

/* ---------- letters rise + fit-to-width ---------- */
document.querySelectorAll('.split').forEach(el => {
  el.innerHTML = '<span class="mask">' + [...el.textContent].map((c, i) =>
    `<span class="ch" style="animation-delay:${.15 + i * .05}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('') + '</span>';
  if (el.closest('.foot')) { // footer word animates when visible
    el.querySelectorAll('.ch').forEach(c => c.style.animationPlayState = 'paused');
    new IntersectionObserver((es, o) => es.forEach(x => { if (x.isIntersecting) { el.querySelectorAll('.ch').forEach(c => c.style.animationPlayState = 'running'); o.disconnect(); } }), {threshold:.3}).observe(el);
  }
});
function fit() {
  document.querySelectorAll('.fit').forEach(el => {
    if (!el.firstElementChild) el.innerHTML = `<span class="mask">${el.innerHTML}</span>`;
    el.style.fontSize = '100px';
    const w = el.firstElementChild.getBoundingClientRect().width;
    el.style.fontSize = (100 * el.clientWidth * .995 / w) + 'px';
  });
}
document.fonts.ready.then(fit); addEventListener('resize', fit); fit();

/* ---------- reveals ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12});
window.observeReveal = el => io.observe(el);
document.querySelectorAll('.rv,.rl').forEach(el => io.observe(el));

/* ---------- counters ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length, t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1600), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec).replace('.', ','); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), {threshold:.4});
document.querySelectorAll('.count').forEach(el => cio.observe(el));

/* ---------- 3D tilt ---------- */
document.querySelectorAll('.tilt').forEach(c => {
  c.addEventListener('pointermove', e => { if (reduce) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`; });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});

/* ---------- section theme + HUD + stacking cards + timeline ---------- */
window.__tint = '#ffffff';
const secNum = document.getElementById('secNum'), secName = document.getElementById('secName'), prog = document.getElementById('prog');
function onScroll() {
  const sections = [...document.querySelectorAll('[data-theme]')];
  const mid = innerHeight * .5;
  let cur = sections[0];
  for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { cur = s; break; } }
  if (cur) {
    document.body.classList.toggle('dark', cur.dataset.theme === 'dark');
    window.__tint = cur.dataset.tint || '#ffffff';
    secNum.textContent = String(sections.indexOf(cur) + 1).padStart(2, '0');
    secName.textContent = cur.dataset.name || '';
  }
  prog.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;

  // stacking cards: each card tips back in 3D as the next one slides over it
  const cards = [...document.querySelectorAll('.sc')];
  cards.forEach((c, i) => {
    const next = cards[i + 1]; if (!next || reduce) return;
    const top = c.getBoundingClientRect().top, nt = next.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, 1 - (nt - top) / (innerHeight * .8)));
    c.style.transform = `scale(${1 - p * .08}) rotateX(${p * 10}deg) translateY(${-p * 20}px)`;
    c.querySelector('.shade').style.opacity = p * .55;
  });

  // timeline progress line
  document.querySelectorAll('.tl').forEach(tl => {
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    tl.querySelector('.prog').style.height = (p * 100) + '%';
  });
}
addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll);
window.addEventListener('load', onScroll); onScroll();
})();
