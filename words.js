// Every text that the script writes, in both languages. The page opens in the visitor's language.
const WORDS = {
  en: {
    clockIn: 'Athens', until: t => `On air now, until ${t} in Athens`, later: (t, w) => `On at ${t} in Athens, in ${w}`,
    hm: (h, m) => (h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`), left: w => `${w} left`, next: t => `Next, at ${t}`, then: t => `Then, at ${t}`,
    range: (a, b) => `${a} to ${b}`, yours: t => `${t} your time`, remind: 'Remind me', remindOf: s => `Remind me about ${s}`, onAir: 'On air now',
    zone: 'Every show is on daily. Times are Athens time.', zoneGap: 'Every show is on daily. Times are Athens time, with yours below.',
    idle: ['Listen live', ''], loading: ['Tuning in', 'Finding the signal…'], playing: ['Pause', ''],
    away: ['Try again', 'The signal isn’t coming through. Check your connection, then try again.'], fromAthens: 'Live from Athens',
    apple: 'Listen on Apple Music', spotify: 'Find it on Spotify', appleOf: s => `Listen to ${s} on Apple Music`, taste: s => `Play 30 seconds of ${s}`,
    freshNote: c => `Recent songs in English, picked from today’s ${c === 'us' ? 'US' : 'UK'} iTunes chart to suit the hour. Press a cover to hear 30 seconds.`,
    freshTitle: s => `New songs for ${s}`, all: 'Hear them all', stopAll: 'Stop',
    freshFail: 'Today’s list didn’t load. You can still open the chart on Apple Music.', charts: 'See the charts on Apple Music',
    copy: 'Copy address', copied: 'Copied', select: 'Selected, now copy it', share: 'Share', linkCopied: 'Link copied', noCopy: 'Couldn’t copy',
    listening: s => `Listening to ${s} on Radio Live`, isOn: s => `${s} is on Radio Live`, starts: s => `${s} starts soon`, onRadio: s => `${s} on Radio Live`,
    keep: s => `Keep ${s}`, drop: s => `Remove ${s} from my songs`, listCopied: 'List copied', copyList: 'Copy the list',
    never: 'Never', min: n => `${n} min`, hour: '1 hour', hours: '1½ hours', full: 'Full screen', unfull: 'Leave full screen',
    ny: y => `${y} reaches Athens in`, nyNow: y => `Happy ${y} from Athens`, install: 'Install the app', speaker: 'Play on a speaker',
    sky: { clear: 'clear', cloud: 'cloudy', fog: 'foggy', rain: 'raining', snow: 'snowing', storm: 'stormy' }, date: 'en-GB'
  },
  el: {
    clockIn: 'Αθήνα', until: t => `Στον αέρα τώρα, ως τις ${t}`, later: (t, w) => `Στις ${t} ώρα Αθήνας, σε ${w}`,
    hm: (h, m) => (h && m ? `${h} ώ. ${m} λ.` : h ? `${h} ώ.` : `${m} λ.`), left: w => `Μένουν ${w}`, next: t => `Μετά, στις ${t}`, then: t => `Ύστερα, στις ${t}`,
    range: (a, b) => `${a} έως ${b}`, yours: t => `${t} στη δική σου ώρα`, remind: 'Θύμισέ μου', remindOf: s => `Θύμισέ μου το ${s}`, onAir: 'Στον αέρα τώρα',
    zone: 'Κάθε εκπομπή, κάθε μέρα. Οι ώρες είναι ώρες Αθήνας.', zoneGap: 'Κάθε εκπομπή, κάθε μέρα. Οι ώρες είναι ώρες Αθήνας, με τη δική σου από κάτω.',
    idle: ['Άκου ζωντανά', ''], loading: ['Συντονίζεται', 'Ψάχνουμε το σήμα…'], playing: ['Παύση', ''],
    away: ['Ξαναδοκίμασε', 'Το σήμα δεν έρχεται. Έλεγξε τη σύνδεσή σου και ξαναδοκίμασε.'], fromAthens: 'Ζωντανά από την Αθήνα',
    apple: 'Άκουσέ το στο Apple Music', spotify: 'Βρες το στο Spotify', appleOf: s => `Άκουσε το ${s} στο Apple Music`, taste: s => `Άκου 30 δευτερόλεπτα από το ${s}`,
    freshNote: c => `Πρόσφατα τραγούδια στα αγγλικά, από το σημερινό chart του iTunes ${c === 'us' ? 'στην Αμερική' : 'στη Βρετανία'}, διαλεγμένα για την ώρα. Πάτα ένα εξώφυλλο για να ακούσεις 30 δευτερόλεπτα.`,
    freshTitle: s => `Νέα τραγούδια για το ${s}`, all: 'Άκουσέ τα όλα', stopAll: 'Σταμάτα',
    freshFail: 'Η σημερινή λίστα δεν φόρτωσε. Μπορείς να ανοίξεις το chart στο Apple Music.', charts: 'Δες τα charts στο Apple Music',
    copy: 'Αντιγραφή διεύθυνσης', copied: 'Αντιγράφηκε', select: 'Επιλέχθηκε, αντίγραψέ το', share: 'Κοινοποίηση', linkCopied: 'Το link αντιγράφηκε', noCopy: 'Δεν αντιγράφηκε',
    listening: s => `Ακούω ${s} στο Radio Live`, isOn: s => `${s}, τώρα στο Radio Live`, starts: s => `Το ${s} αρχίζει σε λίγο`, onRadio: s => `${s} στο Radio Live`,
    keep: s => `Κράτησε το ${s}`, drop: s => `Βγάλε το ${s} από τα τραγούδια μου`, listCopied: 'Η λίστα αντιγράφηκε', copyList: 'Αντιγραφή λίστας',
    never: 'Ποτέ', min: n => `${n} λεπτά`, hour: '1 ώρα', hours: '1½ ώρα', full: 'Πλήρης οθόνη', unfull: 'Έξοδος από πλήρη οθόνη',
    ny: y => `Το ${y} φτάνει στην Αθήνα σε`, nyNow: y => `Καλή χρονιά! Ευτυχισμένο το ${y}`, install: 'Εγκατάσταση εφαρμογής', speaker: 'Παίξε σε ηχείο',
    sky: { clear: 'καθαρός ουρανός', cloud: 'συννεφιά', fog: 'ομίχλη', rain: 'βροχή', snow: 'χιόνι', storm: 'καταιγίδα' }, date: 'el-GR'
  }
};
// Texts that stand in the page. The English ones are in index.html.
const PAGE_EL = {
  skip: 'Πήγαινε στο περιεχόμενο', navNew: 'Νέα τραγούδια', navShows: 'Εκπομπές', navAbout: 'Ο σταθμός', navAny: 'Άκου παντού',
  playingNow: 'Παίζει τώρα', back: 'Πίσω στο τώρα', dial: 'Δες μια άλλη ώρα', hours: 'Νέα τραγούδια ανά εκπομπή', nowNext: 'Τώρα και μετά', now: 'Τώρα', played: 'Μόλις έπαιξαν', mine: 'Τα τραγούδια μου',
  mineNote: 'Μένουν σε αυτή τη συσκευή.', shows: 'Οκτώ εκπομπές, μία μέρα',
  about: 'Ένας καλός σταθμός κάνει τη μέρα να νιώθει πως έχει soundtrack.',
  about1: 'Από την Αθήνα ως εκεί που βρίσκεσαι, το Radio Live φέρνει μαζί ελληνικές φωνές, νέες ανακαλύψεις και τραγούδια που έχουν κερδίσει τη θέση τους στη ζωή σου. Η διάθεση αλλάζει με την ώρα, μα η αίσθηση μένει: έχεις καλή παρέα.',
  about2: 'Πιστεύουμε ότι η καλύτερη ακρόαση αφήνει χώρο για την έκπληξη. Βολέψου, άσε μας να παίζουμε, και το επόμενο τραγούδι θα σε βρει.',
  any: 'Άκου παντού', phone: 'Στο κινητό σου', phoneText: 'Άνοιξε αυτή τη σελίδα και διάλεξε «Προσθήκη στην οθόνη Αφετηρίας» από το μενού του browser. Το Radio Live ανοίγει μετά σαν εφαρμογή, με ένα πάτημα.',
  player: 'Σε άλλο player', playerText: 'Βάλε τη διεύθυνση του σήματος στο VLC ή σε όποιο internet ραδιόφωνο δέχεται διεύθυνση.',
  between: 'Ανάμεσα στα τραγούδια', betweenText: 'Για μουσικά νέα, δες:', foot: 'Radio Live, Αθήνα', weatherBy: 'Καιρός: Open-Meteo', top: 'Πίσω στην κορυφή',
  volume: 'Ένταση', stopAfter: 'Σταμάτα σε', bar: 'Player'
};
let lang = (() => { try { const s = localStorage.getItem('radio-live-lang'); if (s === 'el' || s === 'en') return s; } catch { /* no memory */ } return /^el\b/i.test(navigator.language || '') ? 'el' : 'en'; })();
let W = WORDS[lang];
document.documentElement.lang = lang;
