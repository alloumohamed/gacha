# Night Relay · YukiBot `/gf2`

Collect 63 original couriers. The [official Girls’ Frontline 2 directory](https://gf2.haoplay.com/en/roleinfo/allroles.html) supplies the IDs and class groups for this set. The [source index](directory.json) records the 63 directory entries in page order. `role` is the number in the profile link, while `id` is the four-digit number in the directory filename. The [playable roster](pilots.json) gives each ID a Night Relay callsign and a YukiBot rarity. The artwork, callsigns, odds and prices are original to this collection.

| Class | Pilots |
| --- | ---: |
| Sentinel | 26 |
| Vanguard | 11 |
| Support | 20 |
| Bulwark | 6 |

## Pull and show

`/gf2 pull` draws a card for ¥12.80. `/gf2 show 1017` displays a card you own, including the number of copies. Both use a 1080 × 1440 card with its class, stars, ID, sale price and collector name.

<img src="previews/pull.jpg" alt="Vesper, a five-star Bulwark, number 1017" width="405">

| Stars | Pilots | Base chance | Sale price |
| --- | ---: | ---: | ---: |
| 3★ | 33 | 80% | ¥8.80 |
| 4★ | 19 | 17% | ¥15.00 |
| 5★ | 11 | 3% | ¥45.00 |

`/gf2 bulk` draws ten cards. A 4★ or better is guaranteed within ten draws and a 5★ within sixty. Both counters carry over between single and bulk pulls. `/gf2 pity` shows the remaining draws. Batches above ten return a text report.

![Ten pulls with an Arabic results panel](previews/bulk.jpg)

## Inventory

`/gf2 inv` groups copies under each ID and shows ten pilots per page, highest rarity first. The footer counts all copies, unique pilots and total sale value across all pages. `/gf2 lock 1017` protects every copy of that ID. `/gf2 wipe cp 3,4` sells unlocked extra 3★ and 4★ copies and keeps one per ID.

![Inventory with stacked copies and a locked pilot](previews/inventory.jpg)

![Short inventory page with three larger portraits and Arabic labels](previews/short-page.jpg)

## Assets and rendering

- [Card art](cards) contains 63 illustrations at 960 × 1200. [Inventory portraits](portraits) contains 63 matching crops at 432 × 432. [See all pilots](previews/roster.jpg).
- [Manifest](manifest.json) records byte lengths and SHA-256 digests for all 126 images. YukiBot pins its copy to a particular commit.
- [Studio](studio) contains the editable artwork, renderer, examples and the Barlow Condensed, JetBrains Mono and Readex Pro fonts with their licenses.

With Node.js and npm installed, run the following from `gf2/studio` to regenerate the previews from the committed images.

```sh
npm ci
npm start
```

`npm run illustrate` rebuilds the images, contact sheet and manifest using Canvas with SVG support. `node roster.js /path/to/allroles.html` rebuilds the source index and roster from a saved directory page. Update the callsign table and expected counts first if the source directory changes.
