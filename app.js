const $ = id => document.getElementById(id);
const root = document.documentElement;
const PAGE = 'https://panagiotagrosdouli.github.io/radio/';
const audio = $('audio');
const clock = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* ---------- The hour: sky, show, dial and list ---------- */
let live = -1, picked = null, followed = -1, song = '', art = {};
const local = new Date();
// How far the visitor's clock is from Athens, in minutes, kept within half a day.
const gap = ((local.getHours() * 60 + local.getMinutes() - athensMinutes(local) + 2160) % 1440) - 720;
const about = s => (lang === 'el' && s.el ? s.el : [s.detail, s.sound]);

SHOWS.forEach((s, i) => {
  const li = el('li'), b = el('button');
  b.type = 'button';
  b.append(el('span', '', clock(s.start * 60)), el('strong', '', s.title));
  b.addEventListener('click', () => { picked = i === live ? null : i; paint(); });
  li.append(b); $('dial').append(li);
});
function posters() {
  $('zone').textContent = gap ? W.zoneGap : W.zone;
  $('posters').replaceChildren(...SHOWS.map((s, i) => {
    const end = SHOWS[(i + 1) % SHOWS.length].start * 60, [detail, sound] = about(s);
    const card = el('li', 'poster'), text = el('div'), bell = el('button', 'bell', W.remind);
    card.dataset.show = i;
    card.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${POSTERS[i]}</svg>`);
    text.append(el('p', 'hours', W.range(clock(s.start * 60), clock(end))), el('h3', '', s.title), el('p', '', detail + '.'), el('p', 'sound', sound));
    if (gap) text.append(el('p', 'yours', W.yours(clock((s.start * 60 + gap + 1440) % 1440))));
    bell.type = 'button'; bell.setAttribute('aria-label', W.remindOf(s.title));
    bell.addEventListener('click', () => remind(s, end));
    text.append(bell, el('p', 'mark', W.onAir));
    card.append(text);
    return card;
  }));
}
// Drag along the dial with the mouse to run through the day.
let sliding = false;
const slide = e => { const r = $('dial').getBoundingClientRect(), i = showAt(Math.min(1439, Math.max(0, (e.clientX - r.left) / r.width * 1440))); picked = i === live ? null : i; paint(); };
$('dial').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) sliding = e.clientX; });
addEventListener('pointermove', e => { if (sliding !== false && Math.abs(e.clientX - sliding) > 6) { sliding = -99; slide(e); } });
addEventListener('pointerup', () => { sliding = false; });
// A daily calendar entry, ten minutes ahead of the show.
function remind(s, end) {
  const two = n => String(n).padStart(2, '0');
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens' }).format(new Date()).replaceAll('-', '');
  const at = m => `${day}T${two(Math.floor(m / 60))}${two(m % 60)}00`;
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Radio Live//Shows//EN', 'BEGIN:VEVENT',
    `UID:show-${s.start}@radio-live`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=Europe/Athens:${at(s.start * 60)}`, `DURATION:PT${((end - s.start * 60) + 1440) % 1440 || 1440}M`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${W.onRadio(s.title)}`, `DESCRIPTION:${about(s)[0]}`, `URL:${PAGE}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${W.starts(s.title)}`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  a.download = s.title.toLowerCase().replace(/\W+/g, '-') + '.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const needle = el('li', 'needle'); needle.setAttribute('aria-hidden', 'true'); $('dial').append(needle);

const wait = min => W.hm(Math.floor(min / 60), min % 60);
function paint() {
  const now = athensMinutes(), was = live;
  live = showAt(now);
  if (picked === live) picked = null;
  const i = picked ?? live, s = SHOWS[i];
  if (root.dataset.show !== String(i) || was < 0) { root.dataset.show = i; Sky.dress(); }
  $('show-title').textContent = s.title;
  [$('show-detail').textContent, $('show-sound').textContent] = about(s);
  const next = SHOWS[(live + 1) % SHOWS.length];
  const until = ((s.start * 60 - now) + 1440) % 1440;
  $('when').textContent = picked === null
    ? W.until(clock(next.start * 60))
    : W.later(clock(s.start * 60), wait(until));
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
  $('left').textContent = W.left(wait(length - (now - begun)));
  $('n1-when').textContent = W.next(clock(next.start * 60)); $('n1').textContent = next.title; $('n1-text').textContent = about(next)[1];
  $('n2-when').textContent = W.then(clock(later.start * 60)); $('n2').textContent = later.title; $('n2-text').textContent = about(later)[1];
  needle.style.left = now / 14.4 + '%';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  labels(); climate();
  // The shelf goes with the show on screen, until the visitor opens another one.
  if (followed !== i) { followed = i; shelf(i); }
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
function set(s) { state = s; root.dataset.player = s; Sky.state.playing = s === 'playing'; labels(); media(); }
function labels() {
  const [label, message] = W[state];
  document.querySelectorAll('[data-play-label]').forEach(x => { x.textContent = label; });
  if ($('status').textContent !== message) $('status').textContent = message;
  const [artist, title] = split(song), show = SHOWS[live] ? SHOWS[live].title : 'Radio Live';
  $('bar-title').textContent = title || show;
  $('bar-sub').textContent = song ? artist || show : W.fromAthens;
  document.title = state === 'playing' && title ? `${title}${artist ? ', ' + artist : ''} | Radio Live` : lang === 'el' ? 'Radio Live, ραδιόφωνο από την Αθήνα' : 'Radio Live, online radio from Athens';
}
// The rays follow a copy of the sound, on computers. The sound itself always goes straight to the speakers.
const ears = { may: matchMedia('(hover: hover) and (pointer: fine)').matches && !!window.AudioContext && 'captureStream' in HTMLMediaElement.prototype && !Sky.still, ctx: null };
async function tune() {
  if (!ears.may) return;
  if (ears.ctx) { ears.ctx.close(); ears.ctx = null; }
  try {
    const ctx = new AudioContext();
    await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]);
    if (ctx.state !== 'running' || !wanted) { ctx.close(); return; }
    const from = ctx.createMediaStreamSource(new MediaStream(audio.captureStream().getAudioTracks())), meter = ctx.createAnalyser();
    meter.fftSize = 2048; meter.smoothingTimeConstant = .78; meter.minDecibels = -82; meter.maxDecibels = -18;
    from.connect(meter); ears.ctx = ctx;
    const raw = new Uint8Array(meter.frequencyBinCount), bands = new Float32Array(48), hz = ctx.sampleRate / 2048;
    const edge = Array.from({ length: 49 }, (_, i) => Math.max(1, Math.round(45 * 2 ** (i / 48 * 8.2) / hz)));
    let beat = 0, quiet = 0;
    Sky.state.read = dt => {
      if (state !== 'playing') { Sky.state.bands = null; $('disc').style.scale = ''; return; }
      meter.getByteFrequencyData(raw);
      for (let i = 0; i < 48; i++) { let top = 0; for (let k = edge[i]; k <= Math.max(edge[i], edge[i + 1] - 1); k++) top = Math.max(top, raw[k]); const v = Math.pow(top / 255, 1.7); bands[i] += (v - bands[i]) * Math.min(1, dt * (v > bands[i] ? 26 : 9)); }
      // Nothing to follow: move gently instead of standing still.
      quiet = raw.some(v => v > 0) ? 0 : quiet + dt;
      Sky.state.bands = quiet > 1.5 ? null : bands;
      const low = (bands[1] + bands[2] + bands[3] + bands[4]) / 4; beat += (low - beat) * Math.min(1, dt * 14);
      $('disc').style.scale = (1 + beat * .035).toFixed(4);
    };
  } catch { ears.may = false; Sky.state.read = null; Sky.state.bands = null; }
}
function connect() {
  clearTimeout(retryTimer); clearTimeout(slowTimer);
  set('loading');
  // A fresh address each time, so that play always joins the live moment and not an old buffer.
  if (ears.may) audio.crossOrigin = 'anonymous'; else audio.removeAttribute('crossorigin');
  audio.src = STREAM + '?t=' + Date.now();
  slowTimer = setTimeout(lost, 20000);
  audio.play().catch(e => {
    if (!wanted || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError') stop(); else lost();
  });
}
function lost() {
  if (!wanted) return;
  // The first refusal may only mean that the stream can't be read by the page: play it plainly, without the dancing rays.
  if (ears.may && !ears.ok) { ears.may = false; clearTimeout(slowTimer); connect(); return; }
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
audio.addEventListener('playing', () => { if (!wanted) return; tries = 0; clearTimeout(slowTimer); ears.ok = true; set('playing'); tune(); });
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
    const where = el('span', 'where', W.spotify);
    a.append(frame, el('strong', '', title), el('span', '', artist), where);
    li.append(a, el('time', '', clock(athensMinutes(new Date(t.on)))), heart(t.song));
    cover(t.song).then(c => {
      if (!c.small) return;
      const img = el('img'); img.src = c.small; img.alt = ''; img.width = img.height = 300; img.loading = 'lazy';
      frame.append(img); a.href = c.page; where.textContent = W.apple;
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
  song = next; art = {}; if (song) onAir(song);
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
  $('song-link').textContent = art.page ? W.apple : W.spotify;
  $('song-art').hidden = !art.small;
  if (art.small) $('song-art').src = art.small;
  $('bar-art').src = art.small || 'favicon.svg';
  $('heart').hidden = !artist; hearts();
  $('disc-wave').style.display = art.big ? 'none' : '';
  art.big ? $('disc-art').setAttribute('href', art.big) : $('disc-art').removeAttribute('href');
}

/* ---------- My songs, kept on this device ---------- */
let kept = [];
try { kept = JSON.parse(recall('radio-live-kept') || '[]').filter(x => typeof x === 'string').slice(0, 200); } catch { /* start fresh */ }
const HEART = $('heart').innerHTML;
function keep(s) {
  const had = kept.includes(s);
  kept = had ? kept.filter(x => x !== s) : [s, ...kept];
  remember('radio-live-kept', JSON.stringify(kept)); mine(); hearts();
}
function heart(s) { const b = el('button', 'heart'); b.type = 'button'; b.innerHTML = HEART; b.dataset.song = s; b.addEventListener('click', () => keep(s)); mark(b); return b; }
function mark(b) { const s = b.dataset.song, on = kept.includes(s), t = split(s)[1]; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? W.drop(t) : W.keep(t)); }
function hearts() { $('heart').dataset.song = song; document.querySelectorAll('.heart').forEach(mark); }
$('heart').addEventListener('click', () => keep(song));
function mine() {
  $('mine').hidden = !kept.length; $('copy-list').textContent = W.copyList;
  $('kept').replaceChildren(...kept.map(s => {
    const li = el('li'), [artist, title] = split(s), a = el('a'), img = el('img');
    img.src = 'favicon.svg'; img.alt = ''; img.width = img.height = 300;
    a.href = spotify(s); a.target = '_blank'; a.rel = 'noopener'; a.append(img, el('strong', '', title), el('span', '', artist));
    cover(s).then(c => { if (c.small) { img.src = c.small; a.href = c.page; } });
    li.append(a, heart(s)); return li;
  }));
}
$('copy-list').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(kept.join('\n')); e.target.textContent = W.listCopied; } catch { e.target.textContent = W.noCopy; }
  setTimeout(() => { e.target.textContent = W.copyList; }, 2500);
});
try {
  const feed = new EventSource(STREAM.replace('stream.zeno.fm', 'api.zeno.fm/mounts/metadata/subscribe'));
  feed.onmessage = e => { try { heard(JSON.parse(e.data).streamTitle); } catch { /* not a title */ } };
} catch { /* the page works without titles */ }

/* ---------- New songs: recent songs in English for each show, from today's iTunes charts ---------- */
const taste = new Audio();
let tasting = null, wasLive = false, row = false;
taste.preload = 'none';
// Stops the 30 seconds and, if the radio was on before them, brings it back.
function hush(resume = true) {
  row = false; if ($('all')) $('all').textContent = W.all;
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
taste.addEventListener('ended', () => {
  const next = row && tasting && tasting.closest('li').nextElementSibling?.querySelector('button.frame');
  if (!next) { hush(); return; }
  tasting.setAttribute('aria-pressed', 'false'); tasting = next; next.setAttribute('aria-pressed', 'true');
  taste.src = next.dataset.sample; taste.play().catch(() => hush());
});
$('all').addEventListener('click', () => {
  if (row) { hush(); return; }
  const first = $('new-songs').querySelector('button.frame');
  if (!first) return;
  if (tasting !== first) first.click();
  row = true; $('all').textContent = W.stopAll;
});

// The charts don't say which language a song is in, so other alphabets, accents and common foreign words are left out.
const FOREIGN = /\b(el|los|las|que|del|mi|tu|te|yo|con|por|para|una|amor|coraz[oó]n|sin|noche|vida|je|les|des|une|est|mon|ma|und|ich|nicht|der|das|ein|di|che|per|sei|il|meu|voc[eê]|n[aã]o|mou|sou|tha|den|kai|gia|agapi|ole)\b/i;
const EXTRA = /\b(karaoke|instrumental|tribute|sped up|slowed|white noise|sleep music|made famous|originally performed|remaster(ed)?|christmas|xmas|santa|jingle|noel)\b/i;
const ELSEWHERE = /latin|world|k-pop|j-pop|indian|french|german|arabic|turkish|brazil|african|holiday|christmas|children|comedy|spoken/i;
const TAKEN = SHOWS.map(s => s.chart.split('/')[1]).filter(Boolean);
const same = (title, artist) => plain(title.replace(/\s*[([].*/, '') + ' ' + artist.split(/,| & | feat/i)[0]);
let aired = [];
try { aired = JSON.parse(recall('radio-live-aired') || '[]').filter(x => typeof x === 'string'); } catch { /* start fresh */ }
// What this visitor has already heard on air is no longer new.
function onAir(s) {
  const [artist, title] = split(s), key = artist && same(title, artist);
  if (key && !aired.includes(key)) { aired = [key, ...aired].slice(0, 400); remember('radio-live-aired', JSON.stringify(aired)); }
}
const shelves = new Map();
function chart(i) {
  if (shelves.has(i)) return shelves.get(i);
  const job = (async () => {
    const [country, kind] = SHOWS[i].chart.split('/');
    // Shows that share a kind of chart never share a song.
    const earlier = kind ? [] : await Promise.all(SHOWS.map((s, n) => (n < i && (!s.chart.includes('/') || s.chart.endsWith('/14')) ? chart(n).catch(() => []) : [])));
    const got = await fetch(`https://itunes.apple.com/${country}/rss/topsongs/limit=100/${kind ? `genre=${kind}/` : ''}json`);
    if (!got.ok) throw new Error(got.status);
    const seen = new Set([...earlier.flat().map(s => s.key), ...aired]), names = new Map();
    const songs = [].concat((await got.json()).feed.entry || []).map(e => {
      const links = [].concat(e.link).map(l => l.attributes), title = e['im:name'].label, artist = e['im:artist'].label;
      return {
        title, artist, key: same(title, artist), on: new Date(e['im:releaseDate'].label), genre: e.category.attributes,
        art: [].concat(e['im:image']).at(-1).label.replace(/\/\d+x\d+bb/, '/300x300bb'),
        page: links.find(l => l.type === 'text/html')?.href || '', sample: links.find(l => l.rel === 'enclosure')?.href || ''
      };
    }).filter(s => {
      const name = plain(s.artist.split(/,| & /)[0]), many = names.get(name) || 0;
      if (seen.has(s.key) || !(s.on < Date.now()) || /[^\u0020-\u007e‘’“”–…]/.test(s.title) || /[\u0370-\u1fff\u3000-\ud7af]/.test(s.artist)
        || FOREIGN.test(s.title) || EXTRA.test(s.title) || ELSEWHERE.test(s.genre.term) || (!kind && TAKEN.includes(s.genre['im:id']) && s.genre['im:id'] !== '14') || many > 1
        || !/^https:\/\/music\.apple\.com\//.test(s.page) || !/^https:\/\/[\w.-]+\.mzstatic\.com\//.test(s.art)) return false;
      seen.add(s.key); names.set(name, many + 1); return true;
    });
    const since = days => songs.filter(s => Date.now() - s.on < days * 86400000);
    const best = since(365).length >= 12 ? since(365) : since(730);
    if (!best.length) throw new Error('empty');
    return best.slice(0, 12);
  })();
  shelves.set(i, job); job.catch(() => shelves.delete(i));
  return job;
}
let shelfFor = -1, turn = 0;
SHOWS.forEach((s, i) => {
  const b = el('button', '', s.title); b.type = 'button';
  b.addEventListener('click', () => shelf(i)); $('tabs').append(b);
});
async function shelf(i = shelfFor) {
  const mine = ++turn; shelfFor = i; hush();
  $('fresh-title').textContent = W.freshTitle(SHOWS[i].title); $('all').textContent = W.all;
  $('fresh-note').textContent = W.freshNote(SHOWS[i].chart.slice(0, 2));
  [...$('tabs').children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  let newest;
  try { newest = await chart(i); } catch {
    if (mine !== turn) return;
    $('fresh-note').textContent = W.freshFail; $('all').hidden = true;
    const li = el('li'), a = el('a', '', W.charts);
    a.href = 'https://music.apple.com/gb/charts/songs'; li.append(a); $('new-songs').replaceChildren(li); return;
  }
  if (mine !== turn) return;
  $('all').hidden = false;
  $('new-songs').replaceChildren(...newest.map(s => {
    const li = el('li'), img = el('img'), link = el('a', 'where', W.apple);
    const can = /^https:\/\/[\w.-]+\.apple\.com\//.test(s.sample), frame = el(can ? 'button' : 'span', 'frame');
    img.src = s.art; img.alt = ''; img.width = img.height = 300; img.loading = 'lazy';
    frame.append(img);
    if (can) {
      frame.type = 'button'; frame.setAttribute('aria-pressed', 'false'); frame.setAttribute('aria-label', W.taste(s.title));
      frame.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4.5v15l12.500-7.500z"/><path class="halt" d="M6.500 4.500h4v15h-4zM13.500 4.500h4v15h-4z"/></svg>');
      frame.dataset.sample = s.sample;
      frame.addEventListener('click', () => hear(frame, s.sample));
    }
    link.href = s.page; link.target = '_blank'; link.rel = 'noopener'; link.setAttribute('aria-label', W.appleOf(s.title));
    li.append(frame, el('strong', '', s.title), el('span', '', s.artist),
      el('span', 'out', s.on.toLocaleDateString(W.date, { day: 'numeric', month: 'long', year: 'numeric' })), link, heart(tidy(`${s.artist} - ${s.title}`)));
    return li;
  }));
}
/* ---------- Small things ---------- */
$('copy').addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(STREAM); e.target.textContent = W.copied; }
  catch { getSelection().selectAllChildren($('stream-url')); e.target.textContent = W.select; }
  setTimeout(() => { e.target.textContent = W.copy; }, 2500);
});
$('share').addEventListener('click', async e => {
  const show = SHOWS[live].title, text = song ? W.listening(split(song)[1]) : W.isOn(show);
  try {
    if (navigator.share) { await navigator.share({ title: 'Radio Live', text, url: PAGE }); return; }
    await navigator.clipboard.writeText(PAGE); e.target.textContent = W.linkCopied;
  } catch (x) { if (x.name === 'AbortError') return; e.target.textContent = W.noCopy; }
  setTimeout(() => { e.target.textContent = W.share; }, 2500);
});
/* ---------- The weather over Athens ---------- */
let air = null;
const kind = c => (c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 51 ? 'rain' : c === 45 || c === 48 ? 'fog' : c === 3 ? 'cloud' : 'clear');
async function forecast() {
  try {
    const old = JSON.parse(recall('radio-live-air') || 'null');
    if (old && Date.now() - old.at < 30 * 60000) air = old;
    else {
      const got = await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.98&longitude=23.73&current=temperature_2m,weather_code,cloud_cover,precipitation&timezone=Europe%2FAthens');
      if (!got.ok) return;
      const c = (await got.json()).current;
      air = { at: Date.now(), t: Math.round(c.temperature_2m), code: c.weather_code, cover: c.cloud_cover / 100, rain: c.precipitation };
      if (!Number.isFinite(air.t) || !Number.isFinite(air.cover)) { air = null; return; }
      remember('radio-live-air', JSON.stringify(air));
    }
    climate();
  } catch { /* the sky is fine without it */ }
}
// The real weather shows on the show that is on air. Other hours keep a quiet sky.
function climate() {
  const now = picked === null && air, k = now ? kind(air.code) : 'clear', s = Sky.state;
  s.cover = now ? Math.max(air.cover, k === 'fog' ? .9 : 0) : .25; s.snow = k === 'snow'; s.storm = k === 'storm';
  s.wet = k === 'rain' || k === 'snow' || k === 'storm' ? Math.min(1, .35 + (air.rain || 0) * .3) : 0;
  $('weather').textContent = air ? `, ${air.t}° ${W.sky[kind(air.code)]}` : '';
}
forecast(); setInterval(forecast, 10 * 60000);

/* ---------- New Year in Athens ---------- */
const trial = new URLSearchParams(location.search).has('newyear');
const seconds = date => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(date), n = t => Number(p.find(x => x.type === t).value); return { y: n('year'), m: n('month'), d: n('day'), s: n('hour') * 3600 + n('minute') * 60 + n('second') }; };
function year() {
  const n = seconds(new Date()), eve = n.m === 12 && n.d === 31, day = n.m === 1 && n.d === 1;
  $('year').hidden = !(eve || day || trial);
  Sky.state.party = !Sky.still && (trial || (day && n.s < 2 * 3600));
  if (!eve && !day && !trial) return;
  if (eve && !trial) {
    const left = 86400 - n.s, two = x => String(x).padStart(2, '0');
    $('year-text').textContent = W.ny(n.y + 1); $('year-count').textContent = `${two(left / 3600 | 0)}:${two((left / 60 | 0) % 60)}:${two(left % 60)}`;
  } else { $('year-text').textContent = ''; $('year-count').textContent = W.nyNow(day ? n.y : n.y + 1); }
}
year(); setInterval(year, 1000);

/* ---------- Full screen, for a shop, a kitchen or a television ---------- */
const stage = $('live'); let awake = null, rest;
if (stage.requestFullscreen) {
  $('full').hidden = false;
  $('full').addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => {}));
  document.addEventListener('fullscreenchange', async () => {
    const on = document.fullscreenElement === stage; root.classList.toggle('wide-open', on); $('full-text').textContent = on ? W.unfull : W.full;
    if (on) { stir(); try { awake = await navigator.wakeLock.request('screen'); } catch { /* the screen may dim */ } } else { clearTimeout(rest); stage.classList.remove('resting'); awake?.release(); awake = null; }
  });
  const stir = () => { stage.classList.remove('resting'); clearTimeout(rest); if (document.fullscreenElement) rest = setTimeout(() => stage.classList.add('resting'), 4000); };
  ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(k => stage.addEventListener(k, stir));
}

/* ---------- App and speakers ---------- */
let ask = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; $('install').hidden = true; });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (!ears.may) {
  if (audio.webkitShowPlaybackTargetPicker) {
    audio.addEventListener('webkitplaybacktargetavailabilitychanged', e => { $('speaker').hidden = e.availability !== 'available'; });
    $('speaker').addEventListener('click', () => audio.webkitShowPlaybackTargetPicker());
  } else if (audio.remote) {
    audio.remote.watchAvailability(on => { $('speaker').hidden = !on; }).catch(() => {});
    $('speaker').addEventListener('click', () => audio.remote.prompt().catch(() => {}));
  }
}
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,select,button,a,textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
});

/* ---------- Language ---------- */
const PAGE_EN = {}; document.querySelectorAll('[data-t]').forEach(x => { PAGE_EN[x.dataset.t] = x.textContent; });
document.querySelectorAll('[data-label]').forEach(x => { PAGE_EN[x.dataset.label] = x.getAttribute('aria-label'); });
function speak() {
  W = WORDS[lang]; root.lang = lang; const P = lang === 'el' ? PAGE_EL : PAGE_EN;
  document.querySelectorAll('[data-t]').forEach(x => { x.textContent = P[x.dataset.t]; });
  document.querySelectorAll('[data-label]').forEach(x => { x.setAttribute('aria-label', P[x.dataset.label]); });
  $('lang').textContent = lang === 'el' ? 'English' : 'Ελληνικά'; $('lang').lang = lang === 'el' ? 'en' : 'el';
  $('clock-in').textContent = W.clockIn; $('copy').textContent = W.copy; $('share').textContent = W.share; $('install').textContent = W.install; $('speaker').textContent = W.speaker;
  $('full-text').textContent = document.fullscreenElement ? W.unfull : W.full; $('fresh-note').textContent = W.freshNote;
  [...$('sleep').options].forEach(o => { o.textContent = { '': W.never, 60: W.hour, 90: W.hours }[o.value] || W.min(o.value); });
  posters(); paint(); list(); mine(); if (shelfFor >= 0) shelf(); dress(); year(); media();
}
$('lang').addEventListener('click', () => { lang = lang === 'el' ? 'en' : 'el'; remember('radio-live-lang', lang); speak(); });
set('idle');
speak();
