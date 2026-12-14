# Blue Archive cards for YukiBot

The [roster](students.json) covers 144 students. Each has a transparent [pull illustration](cards), a separate [inventory portrait](portraits) and a small [profile picture](thumbs) for the tilted panel on the card.

## Pull and show

![Yuuka at two stars and Ui at three stars](card-preview.jpg)

The card is 1024 × 1424 pixels. The lower panel identifies the student and edition. The footer shows the collector number and card value in yen.

## Inventory

Each 1920 × 1200 page shows up to ten copies. The row positions stay fixed on short pages. Each card shows its value at the top left, stars at the top right and an ID below its name.

![Nine cards including three copies each of Nonomi and Yuuka](inventory-preview.jpg)

![Five cards on the first row](short-page.jpg)

## Bond editions

Ui starts at 3★ with the ID `165`. Her 4★, 5★ and 6★ editions use `165U1`, `165U2` and `165U3`. The card colors change from violet to turquoise, rose and prismatic gold.

![Ui from three to six stars](bond-preview.jpg)

Thirty-three students with a 1★ or 2★ base also have a recruitable 3★ edition inspired by an alternate version on the wiki. For these students `U1` is the 3★ edition and `U4` is the 6★ edition. Each student’s editions share a source illustration and have their own star count, frame color, value and ID.

![Ten cards showing the six star levels and alternate IDs](bond-inventory.jpg)

## Local rendering

From [canvasCode](canvasCode), run `npm ci` followed by `npm start` to generate the samples in `output/`. The module exports `pull('165', 324)` and `inventory(['034U1', '174'], { owner: 'Nova' })`. Both return a promise for a Canvas. [editions.json](canvasCode/editions.json) maps each full ID to a pair of numbers giving the star count and worth in hundredths of a yen.

## Sources and framing

- [Blue Archive Wiki](https://bluearchive.wiki/wiki/Characters) provides the student list, starting rarities, positions, types and alternate versions. The roster links to individual pages.
- The source portraits and thumbnails are from the [archived student artwork](../shared/gacha) originally sourced from [SchaleDB](https://schaledb.com/). The roster records illustrator credits and SHA-256 digests of the source files. The three-digit numbers are local collection IDs.
- [Crop settings](crops.json) record the original width and height and two rectangles in source pixels. The four numbers are the left edge, top edge, width and height. Negative offsets leave transparent space around the pose.
- [The manifest](manifest.json) records the byte length and SHA-256 digest of all 432 images used by the bot.

Blue Archive and its artwork belong to NEXON Games, NEXON, Yostar and the respective rights holders. This is a fan-made collection. Be Vietnam Pro, Readex Pro and JetBrains Mono are bundled with their [font licenses](canvasCode/fonts).
