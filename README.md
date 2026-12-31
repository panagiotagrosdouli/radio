# Radio Live

Radio Live is an online radio station from Athens. The public website is `index.html` and the files beside it: plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the root folder of `main`, so a push to `main` updates the site. Keep it as the only deployment: a second one from a workflow would race with it.

- `shows.js`: the shows, their hours and texts, and the stream address. Edit this file to change the schedule.
- `style.css`: the eight skies are at the top, one line of colours for each show.
- `posters.js`: one drawing for each show, in the same order.
- `app.js`: the player, the clock, reminders and song titles. Titles come live from Zeno’s metadata feed, and covers from Apple’s public search, so each cover links to Apple Music. The new songs are the recent releases on the day's iTunes chart in Greece, with Apple's 30-second samples.
- `fonts/`: Geologica, under the SIL Open Font License.

After changing a `.js` or `.css` file, raise its `?v=` number in `index.html`, so that browsers fetch the new one.

Preview: `python3 -m http.server 8000`, then open http://localhost:8000.

## The earlier app

The `app/`, `components/`, `hooks/`, `lib/`, `public/` and `worker/` folders and their settings files are the earlier Vinext app. The website no longer uses them.

### Run locally

Requires Node.js `>=22.13.0`.

```sh
npm ci
npm run dev
```

The live player uses the station stream URL in `lib/radio-config.ts`. To use a different public stream, set `NEXT_PUBLIC_RADIO_STREAM_URL` at build time.

### Validate and build

```sh
npm test
npm run build
```

The project uses Vinext and the Sites build integration in `build/sites-vite-plugin.ts`. `.openai/hosting.json` keeps the existing Radio Live Site project identity.

## The living page

- `words.js`: every text in English and Greek. The page opens in the visitor's language.
- `sky.js`: stars, clouds, rain, birds, windows, fireworks and the rays round the record.
- Weather over Athens comes from Open-Meteo (free for non-commercial sites; the footer credits it). If it doesn't answer, the page simply leaves it out.
- The rays follow the real sound on computers. On phones they move gently, so that the radio keeps playing with the screen off.
- Each 31 December the page counts down to midnight in Athens. To see the fireworks on any day, add `?newyear` to the address.
- `sw.js` keeps a copy for when there is no connection.
- After a change to a script or style, raise the `?v=` numbers in `index.html`.
- New songs: each show has its own shelf, set by `chart` in `shows.js`. The list renews itself from the day's iTunes charts. `FOREIGN`, `EXTRA` and `ELSEWHERE` in `app.js` keep it to English songs.
