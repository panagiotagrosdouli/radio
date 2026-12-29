const $ = id => document.getElementById(id);
const root = document.documentElement;
const PAGE = 'https://panagiotagrosdouli.github.io/radio/';
const audio = $('audio');
const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- The hour: sky, show, dial and list ---------- */
let live = -1, picked = null, song = '', art = {};
const local = new Date();
// How far the visitor's clock is from Athens, in minutes, kept within half a day.
const gap = ((local.getHours() * 60 + local.getMinutes() - athensMinutes(local) + 2160) % 1440) - 720;
if (gap) $('zone').textContent = 'Every show is on daily. Times are Athens time, with yours below.';

SHOWS.forEach((s, i) => {
  const li = el('li'), b = el('button');
  b.type = 'button';
  b.append(el('span', '', clock(s.start * 60)), el('strong', '', s.title));
  b.addEventListener('click', () => { picked = i === live ? null : i; paint(); });
  li.append(b); $('dial').append(li);

  const end = SHOWS[(i + 1) % SHOWS.length].start * 60;
  const card = el('li', 'poster'), text = el('div'), bell = el('a', 'bell', 'Remind me');
  card.dataset.show = i;
  card.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${POSTERS[i]}</svg>`);
  text.append(el('p', 'hours', `${clock(s.start * 60)} to ${clock(end)}`), el('h3', '', s.title), el('p', '', s.detail + '.'), el('p', 'sound', s.sound));
  if (gap) text.append(el('p', 'yours', `${clock((s.start * 60 + gap + 1440) % 1440)} your time`));
  bell.href = '#'; bell.setAttribute('aria-label', `Remind me about ${s.title}`);
  bell.addEventListener('click', e => { e.preventDefault(); remind(s, end); });
  text.append(bell, el('p', 'mark', 'On air now'));
  card.append(text);
  $('posters').append(card);
});
// A daily calendar entry, ten minutes ahead of the show.
function remind(s, end) {
  const two = n => String(n).padStart(2, '0');
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens' }).format(new Date()).replaceAll('-', '');
  const at = m => `${day}T${two(Math.floor(m / 60))}${two(m % 60)}00`;
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Radio Live//Shows//EN', 'BEGIN:VEVENT',
    `UID:show-${s.start}@radio-live`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=Europe/Athens:${at(s.start * 60)}`, `DURATION:PT${((end - s.start * 60) + 1440) % 1440 || 1440}M`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${s.title} on Radio Live`, `DESCRIPTION:${s.detail}`, `URL:${PAGE}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${s.title} starts soon`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = s.title.toLowerCase().replace(/\W+/g, '-') + '.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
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
  $('song').hidden = !song || picked !== null;
  [...$('dial').querySelectorAll('button')].forEach((b, n) => {
    b.setAttribute('aria-pressed', String(n === i));
    b.classList.toggle('live', n === live);
  });
  [...$('posters').children].forEach((r, n) => { r.classList.toggle('live', n === live); n === live ? r.setAttribute('aria-current', 'true') : r.removeAttribute('aria-current'); });
  const begun = SHOWS[live].start * 60, length = ((next.start * 60 - begun) + 1440) % 1440, later = SHOWS[(live + 2) % SHOWS.length];
  $('clock').textContent = clock(now);
  $('n0').textContent = SHOWS[live].title;
  $('progress').style.width = (now - begun) / length * 100 + '%';
  $('left').textContent = wait(length - (now - begun)) + ' left';
  $('n1-when').textContent = `Next, at ${clock(next.start * 60)}`; $('n1').textContent = next.title; $('n1-text').textContent = next.sound;
  $('n2-when').textContent = `Then, at ${clock(later.start * 60)}`; $('n2').textContent = later.title; $('n2-text').textContent = later.sound;
  needle.style.left = now / 14.4 + '%';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  labels();
  if (was !== live) {
    const box = $('dial').parentElement;
    box.scrollLeft = $('dial').children[live].offsetLeft - box.clientWidth / 2 + $('dial').children[live].clientWidth / 2;
  }
}
$('back').addEventListener('click', () => { picked = null; paint(); document.querySelector('.now [data-play]').focus(); });
setInterval(paint, 5000);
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
  const [artist, title] = split(song), show = SHOWS[live] ? SHOWS[live].title : 'Radio Live';
  $('bar-title').textContent = title || show;
  $('bar-sub').textContent = song ? artist || show : 'Live from Athens';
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
function start() { hush(false); wanted = true; tries = 0; connect(); }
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
    artwork: [art.big ? { src: art.big, sizes: '600x600' } : { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }]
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
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const covers = new Map();
let calls = 0;
// Cover art and the song's page from Apple's public search. Apple asks sites to load it this way, as a script.
function cover(s) {
  if (covers.has(s)) return covers.get(s);
  const [artist, title] = split(s);
  const answer = !artist || !title ? Promise.resolve({}) : new Promise(done => {
    const name = 'apple' + ++calls, tag = el('script');
    const end = x => { clearTimeout(limit); tag.remove(); window[name] = () => {}; done(x); };
    const limit = setTimeout(() => end({}), 8000);
    window[name] = data => {
      const first = plain(artist).split(' ')[0], word = plain(title.replace(/\s*[([].*/, '') || title);
      // Only a clear match counts: a wrong cover is worse than none.
      const hit = (data.results || []).find(x => plain(x.artistName || '').includes(first) && (plain(x.trackName || '').startsWith(word) || word.startsWith(plain(x.trackName || '~'))));
      const url = hit && /^https:\/\/[\w.-]+\.mzstatic\.com\//.test(hit.artworkUrl100) ? hit.artworkUrl100 : '';
      end(url && /^https:\/\/(music|itunes)\.apple\.com\//.test(hit.trackViewUrl) ? { small: url.replace('100x100', '300x300'), big: url.replace('100x100', '600x600'), page: hit.trackViewUrl } : {});
    };
    tag.onerror = () => end({});
    tag.src = 'https://itunes.apple.com/search?' + new URLSearchParams({ term: `${artist} ${title}`, media: 'music', entity: 'song', country: 'GR', limit: 5, callback: name });
    document.head.append(tag);
  });
  covers.set(s, answer);
  return answer;
}
const spotify = s => 'https://open.spotify.com/search/' + encodeURIComponent(s.replace(' - ', ' '));
// Files often carry video-site notes such as "(Lyrics)" or "[Official Video]". Listeners don't need them.
const NOTE = /\b(lyrics?|official|audio|video|videoclip|visuali[sz]er|hd|hq|4k|mv|clip|στίχοι)\b/i;
const tidy = raw => String(raw || '')
  .replace(/&amp;?/gi, '&').replace(/&(#0?39|apos);?/gi, '’').replace(/&quot;?/gi, '"')
  .replace(/\s*[([][^)\]]*[)\]]/g, x => (NOTE.test(x) || /στίχοι/i.test(x) ? '' : x))
  .replace(/\s+[-|]\s+(official\s.*|lyrics?( video)?)$/i, '')
  .replace(/\s+/g, ' ').trim();
let tracks = [];
try { tracks = JSON.parse(recall('radio-live-played') || '[]').filter(t => Date.now() - t.on < 6 * 3600000 && typeof t.song === 'string').map(t => ({ ...t, song: tidy(t.song) })); } catch { /* start fresh */ }

async function list() {
  $('played').hidden = !tracks.length;
  $('tracks').replaceChildren(...tracks.slice(0, 6).map(t => {
    const li = el('li'), [artist, title] = split(t.song), a = el('a'), frame = el('span', 'frame');
    a.target = '_blank'; a.rel = 'noopener'; a.href = spotify(t.song);
    const where = el('span', 'where', 'Find it on Spotify');
    a.append(frame, el('strong', '', title), el('span', '', artist), where);
    li.append(a, el('time', '', clock(athensMinutes(new Date(t.on)))));
    cover(t.song).then(c => {
      if (!c.small) return;
      const img = el('img'); img.src = c.small; img.alt = ''; img.width = img.height = 300; img.loading = 'lazy';
      frame.append(img); a.href = c.page; where.textContent = 'Listen on Apple Music';
    });
    return li;
  }));
}
function heard(raw) {
  const next = tidy(raw);
  if (next === song) return;
  if (song && (!tracks[0] || tracks[0].song !== song)) {
    tracks = [{ song, on: Date.now() }, ...tracks].slice(0, 12);
    remember('radio-live-played', JSON.stringify(tracks));
  }
  song = next; art = {};
  if (tracks[0] && tracks[0].song === song) tracks.shift(); // back on the page while the same song plays
  list(); dress(); labels(); media();
  if (song) cover(song).then(c => { if (song === next) { art = c; dress(); media(); } });
}
function dress() {
  const [artist, title] = split(song);
  $('song').hidden = !song || picked !== null;
  $('song-title').textContent = title;
  $('song-artist').textContent = artist;
  $('song-link').href = art.page || spotify(song);
  $('song-link').textContent = art.page ? 'Listen on Apple Music' : 'Find it on Spotify';
  $('song-art').hidden = !art.small;
  if (art.small) $('song-art').src = art.small;
  $('bar-art').src = art.small || 'favicon.svg';
  $('disc-wave').style.display = art.big ? 'none' : '';
  art.big ? $('disc-art').setAttribute('href', art.big) : $('disc-art').removeAttribute('href');
}
list();
try {
  const feed = new EventSource(STREAM.replace('stream.zeno.fm', 'api.zeno.fm/mounts/metadata/subscribe'));
  feed.onmessage = e => { try { heard(JSON.parse(e.data).streamTitle); } catch { /* not a title */ } };
} catch { /* the page works without titles */ }

/* ---------- New songs: recent releases on today's iTunes chart in Greece ---------- */
const taste = new Audio();
let tasting = null, wasLive = false;
taste.preload = 'none';
// Stops the 30 seconds and, if the radio was on before them, brings it back.
function hush(resume = true) {
  if (!tasting) return;
  tasting.setAttribute('aria-pressed', 'false'); tasting = null;
  taste.pause(); taste.removeAttribute('src');
  const back = resume && wasLive; wasLive = false;
  if (back) start();
}
function hear(button, url) {
  if (tasting === button) { hush(); return; }
  const live = wanted || wasLive;
  hush(false);
  if (wanted) stop();
  wasLive = live; tasting = button;
  button.setAttribute('aria-pressed', 'true');
  taste.src = url; taste.volume = audio.volume;
  taste.play().catch(e => { if (tasting === button && e.name !== 'AbortError') hush(); });
}
taste.addEventListener('ended', () => hush());

async function fresh() {
  const got = await fetch('https://itunes.apple.com/gr/rss/topsongs/limit=100/json');
  if (!got.ok) throw new Error(got.status);
  const year = Date.now() - 365 * 86400000, seen = new Set();
  const songs = (await got.json()).feed.entry.map(e => {
    const links = [].concat(e.link).map(l => l.attributes);
    return {
      title: e['im:name'].label, artist: e['im:artist'].label,
      on: new Date(e['im:releaseDate'].label),
      art: e['im:image'].at(-1).label.replace(/\/\d+x\d+bb/, '/300x300bb'),
      page: links.find(l => l.type === 'text/html')?.href || '',
      sample: links.find(l => l.rel === 'enclosure')?.href || ''
    };
  }).filter(s => {
    const key = plain(s.title.replace(/\s*[([].*/, '') + ' ' + s.artist);
    if (seen.has(key) || !(s.on > year) || s.on > Date.now() || !/^https:\/\/music\.apple\.com\//.test(s.page) || !/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(s.art)) return false;
    return seen.add(key);
  }).slice(0, 12);
  if (!songs.length) throw new Error('empty');
  $('new-songs').replaceChildren(...songs.map(s => {
    const li = el('li'), img = el('img'), link = el('a', 'where', 'Listen on Apple Music');
    const can = /^https:\/\/[\w.-]+\.apple\.com\//.test(s.sample), frame = el(can ? 'button' : 'span', 'frame');
    img.src = s.art; img.alt = ''; img.width = img.height = 300; img.loading = 'lazy';
    frame.append(img);
    if (can) {
      frame.type = 'button'; frame.setAttribute('aria-pressed', 'false'); frame.setAttribute('aria-label', `Play 30 seconds of ${s.title}`);
      frame.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4.5v15l12.500-7.500z"/><path class="halt" d="M6.500 4.500h4v15h-4zM13.500 4.500h4v15h-4z"/></svg>');
      frame.addEventListener('click', () => hear(frame, s.sample));
    }
    link.href = s.page; link.target = '_blank'; link.rel = 'noopener'; link.setAttribute('aria-label', `Listen to ${s.title} on Apple Music`);
    li.append(frame, el('strong', '', s.title), el('span', '', s.artist),
      el('span', 'out', s.on.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })), link);
    return li;
  }));
}
fresh().catch(() => {
  $('fresh-note').textContent = 'Today’s list didn’t load. You can still open the chart on Apple Music.';
  const li = el('li'), a = el('a', '', 'See the charts on Apple Music');
  a.href = 'https://music.apple.com/gr/charts/songs'; li.append(a); $('new-songs').replaceChildren(li);
});

/* ---------- Small things ---------- */
$('copy').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(STREAM); e.target.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('stream-url')); e.target.textContent = 'Selected, now copy it'; }
  setTimeout(() => { e.target.textContent = 'Copy address'; }, 2500);
});
$('share').addEventListener('click', async e => {
  const show = SHOWS[live].title, text = song ? `Listening to ${split(song)[1]} on Radio Live` : `${show} is on Radio Live`;
  try {
    if (navigator.share) { await navigator.share({ title: 'Radio Live', text, url: PAGE }); return; }
    await navigator.clipboard.writeText(PAGE); e.target.textContent = 'Link copied';
  } catch (x) { if (x.name === 'AbortError') return; e.target.textContent = 'Couldn’t copy'; }
  setTimeout(() => { e.target.textContent = 'Share'; }, 2500);
});
set('idle');
paint();
