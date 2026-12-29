const $ = id => document.getElementById(id);
const root = document.documentElement;
const audio = $('audio');
const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- The hour: sky, show, dial and list ---------- */
let live = -1, picked = null, song = '';
const local = new Date();
// How far the visitor's clock is from Athens, in minutes, kept within half a day.
const gap = ((local.getHours() * 60 + local.getMinutes() - athensMinutes(local) + 2160) % 1440) - 720;
if (gap) $('zone').textContent = 'Large times are Athens time. Yours are beside them.';

SHOWS.forEach((s, i) => {
  const li = el('li'), b = el('button', '', '');
  b.type = 'button';
  b.append(el('span', '', clock(s.start * 60)), el('strong', '', s.title));
  b.addEventListener('click', () => { picked = i === live ? null : i; paint(); });
  li.append(b); $('dial').append(li);

  const row = el('li'), time = el('time', '', clock(s.start * 60)), text = el('div');
  time.dateTime = clock(s.start * 60);
  text.append(el('h3', '', s.title), el('p', '', s.detail));
  row.append(time, text, el('p', 'sound', s.sound));
  if (gap) row.append(el('p', 'yours', clock((s.start * 60 + gap + 1440) % 1440) + ' your time'));
  row.append(el('p', 'mark', 'On air'));
  $('rows').append(row);
});
const needle = el('li', 'needle'); needle.setAttribute('aria-hidden', 'true'); $('dial').append(needle);

function wait(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
}
function paint() {
  const now = athensMinutes(), was = live;
  live = showAt(now);
  if (picked === live) picked = null;
  const i = picked ?? live, s = SHOWS[i];
  root.dataset.show = i;
  $('show-title').textContent = s.title;
  $('show-detail').textContent = s.detail;
  $('show-sound').textContent = s.sound;
  const next = SHOWS[(live + 1) % SHOWS.length];
  const until = ((s.start * 60 - now) + 1440) % 1440;
  $('when').textContent = picked === null
    ? `On air now, until ${clock(next.start * 60)} in Athens`
    : `On at ${clock(s.start * 60)} in Athens, in ${wait(until)}`;
  $('back').hidden = picked === null;
  [...$('dial').querySelectorAll('button')].forEach((b, n) => {
    b.setAttribute('aria-pressed', String(n === i));
    b.classList.toggle('live', n === live);
  });
  [...$('rows').children].forEach((r, n) => { r.classList.toggle('live', n === live); n === live ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'); });
  needle.style.left = now / 14.4 + '%';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  labels();
  if (was !== live) {
    const box = $('dial').parentElement;
    box.scrollLeft = $('dial').children[live].offsetLeft - box.clientWidth / 2 + $('dial').children[live].clientWidth / 2;
  }
}
$('back').addEventListener('click', () => { picked = null; paint(); document.querySelector('.now [data-play]').focus(); });
setInterval(paint, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) paint(); });

/* ---------- Player ---------- */
// state: idle, loading, playing, away
let state = 'idle', wanted = false, tries = 0, retryTimer, slowTimer;
const words = {
  idle: ['Listen live', ''],
  loading: ['Tuning in', 'Finding the signal…'],
  playing: ['Pause', ''],
  away: ['Try again', 'The signal isn’t coming through. Check your connection, then try again.']
};
function set(s) { state = s; root.dataset.player = s; labels(); media(); }
function labels() {
  const [label, message] = words[state];
  document.querySelectorAll('[data-play-label]').forEach(x => { x.textContent = label; });
  if ($('status').textContent !== message) $('status').textContent = message;
  $('bar-title').textContent = (song && neat(song)) || (SHOWS[live] ? SHOWS[live].title : 'Radio Live');
  $('bar-sub').textContent = song && SHOWS[live] ? SHOWS[live].title : 'Live from Athens';
}
function connect() {
  clearTimeout(retryTimer); clearTimeout(slowTimer);
  set('loading');
  // A fresh address each time, so that play always joins the live moment and not an old buffer.
  audio.src = STREAM + '?t=' + Date.now();
  slowTimer = setTimeout(lost, 20000);
  audio.play().catch(e => {
    if (!wanted || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError') stop(); else lost();
  });
}
function lost() {
  if (!wanted) return;
  clearTimeout(retryTimer); clearTimeout(slowTimer);
  if (++tries > 4) { wanted = false; release(); set('away'); return; }
  set('loading');
  retryTimer = setTimeout(connect, tries * 1500);
}
function release() { audio.pause(); audio.removeAttribute('src'); audio.load(); }
function start() { wanted = true; tries = 0; connect(); }
function stop() { wanted = false; clearTimeout(retryTimer); clearTimeout(slowTimer); release(); set('idle'); }
const toggle = () => (wanted ? stop() : start());
document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', toggle));
$('disc').addEventListener('click', toggle);
audio.addEventListener('playing', () => { if (!wanted) return; tries = 0; clearTimeout(slowTimer); set('playing'); });
audio.addEventListener('waiting', () => { if (!wanted) return; set('loading'); clearTimeout(slowTimer); slowTimer = setTimeout(lost, 12000); });
audio.addEventListener('error', () => { if (audio.getAttribute('src')) lost(); });
audio.addEventListener('ended', lost);
audio.addEventListener('pause', () => { if (wanted && state === 'playing' && audio.getAttribute('src')) stop(); }); // headphones unplugged, a call
addEventListener('online', () => { if (wanted) { tries = 0; connect(); } });

const remember = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const recall = k => { try { return localStorage.getItem(k); } catch { return null; } };
const saved = Number(recall('radio-live-volume') ?? 0.8);
audio.volume = saved >= 0 && saved <= 1 ? saved : 0.8;
if (Math.abs(audio.volume - (saved >= 0 && saved <= 1 ? saved : 0.8)) > 0.01) $('volume-wrap').hidden = true; // iPhones use their own buttons
$('volume').value = Math.round(audio.volume * 100);
$('volume').addEventListener('input', e => { audio.volume = e.target.value / 100; remember('radio-live-volume', audio.volume); });

let sleepTimer;
$('sleep').addEventListener('change', e => {
  clearTimeout(sleepTimer);
  if (e.target.value) sleepTimer = setTimeout(() => { if (wanted) stop(); $('sleep').value = ''; }, e.target.value * 60000);
});

function media() {
  if (!('mediaSession' in navigator)) return;
  const [artist, title] = split(song);
  navigator.mediaSession.metadata = new MediaMetadata({
    title: title || (SHOWS[live] ? SHOWS[live].title : 'Radio Live'), artist: artist || 'Radio Live', album: 'Radio Live, Athens',
    artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }]
  });
  navigator.mediaSession.playbackState = wanted ? 'playing' : 'paused';
}
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', start);
  navigator.mediaSession.setActionHandler('pause', stop);
  navigator.mediaSession.setActionHandler('stop', stop);
}

/* ---------- Song titles, live from Zeno ---------- */
const split = s => { const i = s.indexOf(' - '); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 3).trim()] : ['', s]; };
const neat = s => { const [artist, title] = split(s); return artist ? `${title}, ${artist}` : title; };
const search = s => 'https://open.spotify.com/search/' + encodeURIComponent(s.replace(' - ', ' '));
let tracks = [];
function heard(raw) {
  const next = String(raw || '').trim();
  if (next === song) return;
  if (song) {
    tracks = [{ song, at: athensMinutes() }, ...tracks].slice(0, 8);
    $('played').hidden = false;
    $('tracks').replaceChildren(...tracks.map(t => {
      const li = el('li'), [artist, title] = split(t.song), a = el('a', '', title);
      a.href = search(t.song); a.target = '_blank'; a.rel = 'noopener';
      li.append(el('span', 'until', clock(t.at)), a, el('span', '', artist));
      return li;
    }));
  }
  song = next;
  $('song').hidden = !song;
  if (song) {
    $('song-title').textContent = neat(song);
    $('song-link').href = search(song);
  }
  labels(); media();
}
try {
  const feed = new EventSource(STREAM.replace('stream.zeno.fm', 'api.zeno.fm/mounts/metadata/subscribe'));
  feed.onmessage = e => { try { heard(JSON.parse(e.data).streamTitle); } catch { /* not a title */ } };
} catch { /* the page works without titles */ }

/* ---------- Small things ---------- */
$('copy').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(STREAM); e.target.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('stream-url')); e.target.textContent = 'Selected, now copy it'; }
  setTimeout(() => { e.target.textContent = 'Copy address'; }, 2500);
});
new IntersectionObserver(([x]) => { $('bar').classList.toggle('up', !x.isIntersecting); $('bar').inert = x.isIntersecting; }).observe($('hero-controls'));
set('idle');
paint();
