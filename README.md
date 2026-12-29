# Barna Rush

The whole of Barcelona in the browser: ride a bike, drive a car, walk, or fly as a pigeon. Played in the [Riftn Arcade](https://riftn.com/arcade/barna-rush).

`npm ci && npm run build` writes the site to `dist/`. `npm run dev` serves it while you work.

## Where it comes from

Built on [Volta](https://github.com/jcllobet/volta) by Joan Cabezas and the Volta contributors, commit `f8b8a6b`, itself a fork of [Boris Bikes](https://github.com/terminum-labs/boris-bikes) by Altan Tutar and contributors. Both are MIT, see [LICENSE](LICENSE). Neither has checked or endorsed this version. Map data © OpenStreetMap contributors, ODbL 1.0. All other sources are in the game under Credits, in `public/licences.txt` and in `docs/licences`.

## What is different

- A light city for laptops: 9 pieces of town round the player instead of 25, a smaller picture, streets near the start first (`src/lite.js`, `src/cells.js`). The menu has a switch.
- Own name. No logos of shops, bike companies or car makers, no job interviews, no recorded speech. Chain shops show their trade instead (`public/data/chains.json`).
- Runs in a closed frame (`src/arcade/boot.js`): saves and the way out go to the Arcade by message under the name `barna-rush`.
- Asks no outside service while you play.

The site must send `Access-Control-Allow-Origin: *` (`public/_headers`), or the closed frame cannot load it.
