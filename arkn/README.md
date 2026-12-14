# Arknights portraits for YukiBot

The [roster](arkn.json) contains 181 operators. Each ID maps to a transparent 4∶5 PNG under [portraits](portraits). YukiBot uses the same portrait for the pull card, inventory and thumbnail. [Faction emblems](factions) and [card graphics](ui) are separate.

| Rarity | Operators |
| --- | ---: |
| 6★ | 60 |
| 5★ | 50 |
| 4★ | 40 |
| 3★ | 17 |
| 2★ | 5 |
| 1★ | 9 |

[Crop coordinates](portrait-crops.json) give the original image and a hand-adjusted rectangle for each operator. The rectangle uses pixel offsets from the top left, followed by width and height. Transparent padding preserves the headroom where the source ends at the edge of the artwork. The export keeps the original resolution up to 800 × 1000 pixels.

[The manifest](manifest.json) records the size and SHA-256 digest of every PNG. When updating portraits, refresh the manifest and the matching revision in YukiBot.

## Credits

Arknights artwork belongs to Hypergryph, Studio Montagne and the respective rights holders. The roster includes illustrator credits from the original catalog. Source images come from [YukiBot's Arknights dataset](https://huggingface.co/datasets/PotetoAlu/yukibot-arkn-assets), [Terra Research Commission on the Arknights Wiki](https://arknights.wiki.gg/images/Terra_Research_Commission.png) and [YukiBot's interface assets](https://huggingface.co/datasets/PotetoAlu/yukibot-assets).
