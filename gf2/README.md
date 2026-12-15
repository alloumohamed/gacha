# Girls’ Frontline 2: Exilium for YukiBot

`/gfl`, `/gf2` and `/gfl2` open the same collection of 63 Dolls. The [source archive](ARCHIVE.md) includes the [character database](gfl.json) and all [386 original images](images). The pull cards use the [full illustrations](images/illustrations) and the inventory uses the [roster portraits](images/portraits).

© Sunborn Information Technology Co., Ltd. © HAOPLAY Limited All rights reserved.

This is an independent fan project. See the [artwork and font credits](CREDITS.txt) and the [official character directory](https://gf2.haoplay.com/en/roleinfo/allroles.html).

## Store and recruitment

`/gfl store` shows the player's balance, prices, base odds and both guarantee counters. The character on the banner is an illustration of a possible pull. The odds are the same for all characters in a tier.

![Recruitment store with Groza](previews/store.jpg)

Use `/gfl pull` to spend ¥12.80 on a card. `/gfl show 1001` opens Krolik's card if you own it. The Arabic example shows a locked card with one copy.

<img src="previews/pull.jpg" width="48%" alt="Krolik pull card"> <img src="previews/pull-ar.jpg" width="48%" alt="Arabic Nemesis Gnosis card">

[All 63 cards](previews/roster.jpg) · [Arabic store](previews/store-ar.jpg) · [Ten pulls](previews/bulk.jpg)

## Inventory

`/gfl inv` shows ten unique IDs per page, ordered by rarity. The number at the top left counts copies. The price beside the ID is for one copy. Total value includes locked cards.

![A 14-Doll collection, first page](previews/inventory.jpg)

![The last four Dolls, in Arabic](previews/short-page.jpg)

`/gfl lock 1017` protects every copy of Groza, including future pulls. `/gfl unlock 1017` removes protection. `/gfl sell 1017` sells one copy. `/gfl wipe cp 3,4` sells spare unlocked 3★ and 4★ copies and keeps one per ID. Omitting `cp` sells every unlocked copy in the selected tiers.

## YukiBot rules

| Rarity | Dolls | Base odds | Sale value |
| --- | ---: | ---: | ---: |
| 3★ | 33 | 80% | ¥8.80 |
| 4★ | 19 | 17% | ¥15.00 |
| 5★ | 11 | 3% | ¥45.00 |

Each 4★ or better resets the ten-pull guarantee. A 5★ is guaranteed within 60 pulls and resets both counters. Both carry over between `/gfl pull` and `/gfl bulk`. The default batch is ten, with a text report for batches of 11 to 1,000. Use `/gfl pity` to check progress and `/gfl worth` to check sale prices.

## Files and rendering

- [directory.json](directory.json) preserves the 63 official roster IDs, role numbers and class groups. [tiers.json](tiers.json) assigns YukiBot rarities. [dolls.json](dolls.json) joins them to the portrait paths.
- The source archive has 64 records. The extra `charolic` detail record has a [KROLIK nameplate](images/nameplates/charolic.png). Its inferred portrait duplicates Asteria. Card `1001` pairs the original Krolik roster portrait with the Charolic illustration. All archive entries are preserved.
- [card-crops.json](card-crops.json) stores face centers and crop widths in the 198-pixel reference frame used by [prepare-art.py](studio/prepare-art.py). The [runtime manifest](manifest.json) covers 63 transparent card layers, 63 portraits and the game logo.
- [design.js](studio/design.js) draws the layouts with Canvas. From `gf2/studio`, run `npm ci` and `npm start` to regenerate the previews using the bundled fonts. To rebuild the card layers, roster and manifest first, run `npm run prepare-art` with Python 3 and Pillow with WebP support. `node roster.js /path/to/allroles.html` rebuilds the reference index from a saved directory page.
