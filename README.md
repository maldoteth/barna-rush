# Barca

The whole of Barcelona in the browser: ride a bike, drive a car, walk, or fly as a pigeon. Built for the [Riftn Arcade](https://riftn.com/arcade). The 3D city needs a desktop or laptop with hardware graphics.

`npm ci && npm run build` writes the site to `dist/`. `npm run dev` serves it while you work.

## One-way ticket

The adult story opens on a new desktop save. Choose **Stay in free roam** to skip it. Existing saves keep their current mode. Press **0** or choose **Story** to return. Start as Karl or Jinny, follow the gold flag to Hostal Duna and use **Z** to walk up to the door. Press **0** again to check in. Use **M** for the map and **N** for a car.

Choose a contact in the notebook. Each has five chapters and a repeatable shift. Switch contacts to pause a job at its current stop. The couple share one wallet. Choose **Home & free roam** to move house, take a break or return to your original character.

### Shops, training and ownership

After checking in, press **0** and choose **Shops & training**. Pick a business for directions. Arrive on foot and press **0** within twelve metres of its marker. Walk through the sliding doors with **WASD** or the arrow keys. Press **E** at a chair, clothes rail, training station or counter. Use **Esc** to close the menu. Walk back out or press **Esc** again to return to the same street. Hold **Q** inside to look back towards the street. Release it to return to the follow camera.

* Visit Tall Barbers at MACBA or Gema Studio in Gràcia for a cut or colour. Try frames at Llum Òptica near Arc de Triomf.
* Find clothes at Fil de Nit in El Born or Drap Atelier on Diagonal. Dos Passos sells shoes on La Rambla. Use the mirror arrows to see each side, or switch between a full outfit and a close-up. Try a look before paying and switch back for free in **My wardrobe**.
* Train at Club Llevant by Barceloneta beach for longer sprints or at Ferro Yard in Poblenou for faster recovery. Hit the green band three times. Only completed sessions cost money.
* Meet Mara at Crema Alta in Sant Antoni, a licensed cannabis coffeeshop for adult members in the fictional city. Earn a share through her story.
* Buy any of the other ten locations, including Lluna Gelat at Port Olímpic and Hotel Claror at Plaça d’Espanya. Both partners earn a share on every finished job. Expansion doubles that location’s payout. Owners get a quarter off its stock.

Karl and Jinny keep separate clothes, hair and training levels. Leaving Story restores your free-roam look. Choose a paused contact again to resume the job.

The story includes adult themes, fictional crime, drug dealing and off-screen escort work. Free roam remains available without starting the story.

Explore the six locations in **Postcards for two** to read Karl and Jinny’s notes. Select a missing postcard to get directions. The collection stays in your notebook and earns €75 when complete.

## Checks

The build checks chapter progression, earning, route switching, street markers and Arcade checkpoints. The separate browser check in `tools/story-frame.mjs` uses installed Chrome and a sandboxed frame with simulated street positions. It plays all five Crema Alta chapters, reloads after a membership sale, runs a dinner service and buys both homes. The compiled game check in `tools/story-city.mjs` loads the light city, places the player by the hostel and tests movement, check-in, navigation and the save sent to the Arcade. It visits Gema Studio, buys a hair colour and walks out. The other ten rooms reuse that pavement to check each entrance, animated shopkeeper and service menu.

## Where it comes from

Built on [Volta](https://github.com/jcllobet/volta) by Joan Cabezas and the Volta contributors, commit `f8b8a6b`, itself a fork of [Boris Bikes](https://github.com/terminum-labs/boris-bikes) by Altan Tutar and contributors. Both are MIT, see [LICENSE](LICENSE). Neither has checked or endorsed this version. Map data © OpenStreetMap contributors, ODbL 1.0. All other sources are in the game under Credits, in `public/licences.txt` and in `docs/licences`.

## What is different

- A light city for laptops: 9 pieces of town round the player instead of 25, a smaller picture, streets near the start first (`src/lite.js`, `src/cells.js`). The menu has a switch.
- Own name. No logos of shops, bike companies or car makers, no job interviews, no recorded speech. Chain shops show their trade instead (`public/data/chains.json`).
- Runs in a closed frame (`src/arcade/boot.js`): saves and the way out go to the Arcade by message under the name `barca`.
- Asks no outside service while you play.

The site must send `Access-Control-Allow-Origin: *` (`public/_headers`), or the closed frame cannot load it.
