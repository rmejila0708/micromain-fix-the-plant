// Fix the plant. No libraries: two pictures, CSS and this file.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const game = $('#game'), stage = $('#stage'), pan = $('#pan'), card = $('#card'), win = $('#win');
const spots = $$('.spot'), lits = $$('.lit:not(#all)'), glows = $$('.glow'), segs = $$('#bar i');
const calm = matchMedia('(prefers-reduced-motion: reduce)'), swipe = matchMedia('(max-aspect-ratio: 14/10)');
const fixed = new Set(), ours = new Set(); let now = -1, busy = false, timers = [];
const later = (f, ms) => timers.push(setTimeout(f, calm.matches ? 0 : ms));

// the "fixed" picture loads after the first one is on screen, so the page opens fast
const after = `plant-after-${innerWidth * (devicePixelRatio || 1) > 1700 && !swipe.matches ? 2560 : 1600}.webp`;
const warm = new Image(); const paint = () => $$('.lit').forEach((e) => { e.style.backgroundImage = `url(${after})`; });
const load = () => { if (!warm.src) { warm.onload = paint; warm.src = after; } };
addEventListener('load', load); setTimeout(load, 2500);

// a little sound, off until someone asks for it
let ac, on = false; const snd = $('#snd');
snd.onclick = () => { on = !on; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); snd.textContent = on ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', on); if (on) note(440, 0, 0.12); };
const note = (f, t, d, type = 'triangle', v = 0.16) => { if (!on) return; const T = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.001, T + d); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d); };
const clunk = () => { note(95, 0, 0.18, 'square', 0.12); const k = fixed.size; [0, 4, 7].forEach((s, i) => note(262 * 2 ** ((s + k * 2) / 12), 0.1 + i * 0.07, 0.35)); };

function sparks(x, y) {
  if (calm.matches) return;
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('i'), a = Math.random() * 6.28, r = 5 + Math.random() * 8; s.className = 'spark'; s.style.left = x + '%'; s.style.top = y + '%'; stage.append(s);
    s.animate([{ transform: 'translate(0,0) scale(1.6)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}cqw,${Math.sin(a) * r * 0.7 - 2}cqw) scale(1)`, opacity: 1, offset: 0.45 }, { transform: `translate(${Math.cos(a) * r * 1.25}cqw,${Math.sin(a) * r * 0.7 + 7}cqw) scale(.2)`, opacity: 0 }], { duration: 650 + Math.random() * 450, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove();
  }
}
function look(i) { // move in on one machine, and leave room for the card
  if (swipe.matches) { if (i >= 0) pan.scrollTo({ left: DATA[i].c[0] / 100 * stage.offsetWidth - innerWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  if (i < 0) { stage.style.transform = ''; return; }
  const [x, y] = DATA[i].c, z = 1.5, W = stage.offsetWidth, H = stage.offsetHeight, L = stage.offsetLeft, T = stage.offsetTop, toX = innerWidth * (x < 55 ? 0.32 : 0.68), toY = game.offsetHeight * 0.5;
  const tx = Math.min(-L, Math.max(innerWidth - L - W * z, toX - L - x / 100 * W * z)), ty = Math.min(-T, Math.max(game.offsetHeight - T - H * z, toY - T - y / 100 * H * z));
  stage.style.transform = `translate(${tx}px,${ty}px) scale(${z})`;
}
function close(focus = true) {
  timers.forEach(clearTimeout); timers = []; const was = now; card.classList.remove('on'); win.classList.remove('on'); game.classList.remove('open'); look(-1); now = -1; busy = false;
  if (focus && was >= 0) spots[was].focus({ preventScroll: true });
}
function mark(i) {
  fixed.add(i); lits[i].classList.add('on'); glows[i].classList.add('off'); spots[i].classList.add('ok');
  if (i === 4) game.classList.add('run'); segs.forEach((s, k) => s.classList.toggle('on', k < fixed.size)); $('#count').textContent = `${fixed.size} of 6 fixed`;
}
function open(i) {
  if (busy) return; timers.forEach(clearTimeout); timers = []; win.classList.remove('on'); card.classList.remove('on'); busy = true; now = i; const d = DATA[i], fresh = !fixed.has(i);
  if (!warm.src) load(); else if (warm.complete) paint();
  game.classList.add('open'); look(i);
  later(() => { if (fresh) { mark(i); sparks(...d.c); clunk(); } }, 380);
  later(() => {
    $('.was', card).textContent = d.q; $('h2', card).textContent = d.h; const a = $('.feat a', card); a.textContent = d.f; a.href = d.u;
    $('ul', card).replaceChildren(...d.t.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    us(); $('.next', card).textContent = fixed.size === 6 ? 'See the plant running' : 'Fix the next one';
    card.classList.remove('l', 'r'); card.classList.add(d.c[0] < 55 ? 'r' : 'l'); card.classList.add('on'); card.scrollTop = 0; card.focus({ preventScroll: true }); busy = false;
  }, fresh ? (swipe.matches ? 1500 : 820) : 320);
}
const us = () => { const b = $('.us', card), y = ours.has(now); b.setAttribute('aria-pressed', y); b.textContent = y ? 'Added to my list' : 'This happens to us'; };
$('.us', card).onclick = () => { ours.has(now) ? ours.delete(now) : ours.add(now); note(660, 0, 0.12); us(); };
$('.next', card).onclick = () => { if (fixed.size === 6) return finish(); let n = now; do n = (n + 1) % 6; while (fixed.has(n)); open(n); };
function finish() {
  card.classList.remove('on'); look(-1); now = -1; game.classList.add('won', 'open'); [0, 4, 7, 12, 16].forEach((s, i) => note(262 * 2 ** (s / 12), i * 0.11, 0.6));
  const pick = ours.size ? [...ours].sort() : DATA.map((_, i) => i);
  $('.lead', win).textContent = ours.size ? 'This is what you said happens at your plant, and what fixes it:' : 'You fixed all six problems. Here is what did it:';
  $('ul', win).replaceChildren(...pick.map((i) => { const li = document.createElement('li'), b = document.createElement('strong'); b.textContent = DATA[i].q + '. '; li.append(b, DATA[i].f); return li; }));
  $('#copy').textContent = 'Copy my list'; later(() => { win.classList.add('on'); win.focus({ preventScroll: true }); }, 900);
}
$('#copy').onclick = async (e) => { const pick = ours.size ? [...ours].sort() : DATA.map((_, i) => i), t = 'What slows our plant down:\n' + pick.map((i) => `- ${DATA[i].q} (${DATA[i].f})`).join('\n'); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copy blocked by browser'; } };
$('#again').onclick = () => { fixed.clear(); ours.clear(); game.classList.remove('won', 'run'); lits.forEach((l) => l.classList.remove('on')); glows.forEach((g) => g.classList.remove('off')); spots.forEach((s) => s.classList.remove('ok')); segs.forEach((s) => s.classList.remove('on')); $('#count').textContent = '0 of 6 fixed'; close(false); spots[0].focus({ preventScroll: true }); };
spots.forEach((s, i) => { s.onclick = () => open(i); }); $$('.x').forEach((b) => { b.onclick = () => close(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && game.classList.contains('open')) close(); });
pan.addEventListener('click', (e) => { if (!busy && game.classList.contains('open') && !e.target.closest('.spot')) close(false); });
addEventListener('resize', () => { if (now >= 0) look(now); });
// nothing moves while the game is off screen
new IntersectionObserver(([e]) => game.classList.toggle('idle', !e.isIntersecting)).observe(game);
if (swipe.matches) pan.scrollLeft = stage.offsetWidth * 0.5 - innerWidth / 2;
}
