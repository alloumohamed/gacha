# Arknights portraits for YukiBot

The [roster](arkn.json) contains 181 operators. Each operator has two images, both named by ID.

- `arkn inv` uses the 4∶5 [inventory portraits](portraits). Courier, Bubble, Catherine and Luo Xiaohei use a separate crop of the wider artwork to frame their poses.
- `arkn pull` and `arkn show` use [wider card artwork](cards) framed to include more of the pose and the items in hand. The [standalone Canvas renderer](canvasCode) draws the textured faction panel, name ribbon and identifier over the card background.

The [faction emblems](factions) and [interface graphics](ui) are separate.

## Elite 2

The [elite roster](elite.json) adds 150 Elite 2 forms, covering every 4★–6★ operator in the base roster. Each variant uses its base ID followed by `E2`; the base form and elite form remain separate collection entries. The [elite cards](elite/cards) and [inventory portraits](elite/portraits) preserve the scenery in the original Elite 2 illustration. Transparent edges use a plain neutral backing. These images use JPEG at 900 × 1105 and 400 × 500 respectively.

`arkn bond BASEID` combines five unlocked copies of an eligible base operator into one Elite 2 copy, costing ¥25 for 4★, ¥50 for 5★ or ¥100 for 6★. Each pull of an eligible operator independently has a 5% Elite 2 chance after the normal rarity and operator selection. Elite forms keep their base star level and sell for three times the base value. They can be shown, locked, sold and traded by their own ID.

[Elite crop coordinates and source hashes](elite-crops.json) record the original illustration and both crop rectangles. The source artwork is pinned to revision `37fea2c1be8dc6a6d0fbcccd2bc955e8f2871fa4` of [ArknightsGameResource](https://github.com/yuanyan3060/ArknightsGameResource). The original artwork belongs to Hypergryph and the respective rights holders.

![Virtuosa Elite 2 with her original illustrated scenery](elite-card-preview.jpg)

![A fictional collection containing separate base and Elite 2 operators](elite-inventory-preview.jpg)

## Inventory

The [inventory renderer](canvasCode/inv.js) draws five columns and two rows at 1920 × 1341. The highlighted number is the current page. The muted number to its left is the total page count. These previews show both pages of Nova’s fictional 14-operator collection.

![Nova’s first page with ten operators](inventory-preview.jpg)

![Nova’s second page with four operators and room for the second row](inventory-page-2.jpg)

## Pull and show

![Durin and Virtuosa as rendered by YukiBot on the pull and show cards](card-preview.jpg)

## Roster and framing

| Rarity | Operators |
| --- | ---: |
| 6★ | 60 |
| 5★ | 50 |
| 4★ | 40 |
| 3★ | 17 |
| 2★ | 5 |
| 1★ | 9 |

[Inventory crop coordinates](portrait-crops.json) and [card crop coordinates](card-crops.json) give the source image and a hand-adjusted rectangle for each operator. The rectangle uses pixel offsets from the top left followed by width and height. Transparent padding preserves headroom at the edges of the source. The export keeps the original resolution up to 800 × 1000 pixels for portraits and 900 pixels wide for cards.

The card file also records the square thumbnail, optional foreground placement, backdrop color and ribbon adjustments in the 720 × 884 artwork area. Thumbnails normally use the wide card. Virtuosa pairs her concert artwork with a crop of her transparent portrait so the pattern shows behind her thumbnail.

The optional `inventoryPlacement` field gives the left offset, top offset and width of the wide PNG relative to an inventory tile at 640 × 447. The inventory renderer scales these values by three and preserves the image aspect ratio.

[The manifest](manifest.json) records the size and SHA-256 digest of each image. When updating portraits, refresh the manifest and the matching revision in YukiBot.

## Credits

Arknights artwork belongs to Hypergryph, Studio Montagne and the respective rights holders. The roster includes illustrator credits from the original catalog. Source images come from [YukiBot's Arknights dataset](https://huggingface.co/datasets/PotetoAlu/yukibot-arkn-assets), [Terra Research Commission on the Arknights Wiki](https://arknights.wiki.gg/images/Terra_Research_Commission.png) and [YukiBot's interface assets](https://huggingface.co/datasets/PotetoAlu/yukibot-assets).
