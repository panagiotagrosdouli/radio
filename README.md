# Radio Live

Radio Live is an online radio station from Athens. The public website is the `site/` folder: plain HTML, CSS and JavaScript with no build step. A push to `main` puts that folder on GitHub Pages.

- `site/shows.js`: the shows, their hours and texts, and the stream address. Edit this file to change the schedule.
- `site/style.css`: the eight skies are at the top, one line of colours for each show.
- `site/posters.js`: one drawing for each show, in the same order.
- `site/app.js`: the player, the clock, reminders and song titles. Titles come live from Zeno’s metadata feed, and covers from Apple’s public search, so each cover links to Apple Music.
- `site/fonts/`: Geologica, under the SIL Open Font License.

Preview: `python3 -m http.server 8000 -d site`, then open http://localhost:8000.

## The earlier app

Everything outside `site/` is the earlier Vinext app. GitHub Pages no longer uses it.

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
