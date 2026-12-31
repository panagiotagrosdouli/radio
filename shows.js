// The day at Radio Live. Edit names, texts and start hours here (Athens time, in order, first one at 0).
// `el` holds the Greek detail and sound. `chart` is where the show's new songs come from: an iTunes country (gb, us) and,
// after the slash, a kind of music (7 electronic, 10 singer-songwriter, 14 pop, 15 R&B and soul, 17 dance, 18 hip-hop, 20 alternative, 21 rock).
const STREAM = 'https://stream.zeno.fm/0eptqs75m5zuv';
const SHOWS = [
  { start: 0, title: 'Night Shift', detail: 'Soft edges for the small hours', sound: 'Chill and electronica', el: ['Απαλές άκρες για τις μικρές ώρες', 'Chill και electronica'], chart: 'gb/7' },
  { start: 3, title: 'No Alarm', detail: 'An easy drift toward morning', sound: 'Downtempo and soul', el: ['Ήρεμα, ως το πρωί', 'Downtempo και soul'], chart: 'gb/10' },
  { start: 6, title: 'First Coffee', detail: 'A brighter start, one song at a time', sound: 'Pop and Greek picks', el: ['Πιο φωτεινό ξεκίνημα, ένα τραγούδι τη φορά', 'Pop και ελληνικές επιλογές'], chart: 'gb/14' },
  { start: 9, title: 'The Lift', detail: 'New releases beside familiar voices', sound: 'New music and pop', el: ['Νέες κυκλοφορίες δίπλα σε γνώριμες φωνές', 'Νέα μουσική και pop'], chart: 'gb' },
  { start: 12, title: 'Side B', detail: 'Stories and sounds for your break', sound: 'Soul and R&B', el: ['Ιστορίες και ήχοι για το διάλειμμά σου', 'Soul και R&B'], chart: 'gb/15' },
  { start: 15, title: 'The Long Way Home', detail: 'A little more rhythm for the road', sound: 'Indie and alternative', el: ['Λίγος παραπάνω ρυθμός για τον δρόμο', 'Indie και alternative'], chart: 'gb/20' },
  { start: 18, title: 'Greek Wave', detail: 'Modern sounds and all-time favourites', sound: 'Made in Greece', el: ['Σύγχρονοι ήχοι και αγαπημένα όλων των εποχών', 'Made in Greece'], chart: 'us' },
  { start: 21, title: 'Afterglow', detail: 'Deeper selections after dark', sound: 'Electronic and late night', el: ['Πιο βαθιές επιλογές όταν νυχτώνει', 'Electronic, αργά το βράδυ'], chart: 'gb/17' }
];
// Minutes since midnight in Athens.
function athensMinutes(date = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const n = t => Number(p.find(x => x.type === t).value);
  return n('hour') * 60 + n('minute');
}
const showAt = min => SHOWS.reduce((a, s, i) => (s.start * 60 <= min ? i : a), 0);
document.documentElement.dataset.show = showAt(athensMinutes()); // paint the right sky before the page draws
