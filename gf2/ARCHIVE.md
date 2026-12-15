# Girls' Frontline 2: Exilium — Character Archive

Character data and artwork scraped from the official global site:

- Roster: https://gf2.haoplay.com/en/roleinfo/allroles.html
- Character details: https://gf2.haoplay.com/en/roleinfo/

## Contents

```
gfl2/
├── gfl.json                  # all character data + image paths
├── README.md
└── images/
    ├── logo/                 # game logo, character-list title, footer logo
    ├── classes/              # Sentinel / Vanguard / Support / Bulwark badges
    ├── portraits/            # roster card art (1 per character)
    ├── full/                 # full-body art, desktop + mobile (transparent PNG)
    ├── illustrations/        # large illustration artwork
    ├── nameplates/           # transparent character-name logos
    └── heads/                # round head icons
```

## Stats

- **64 characters** (63 on the roster page + Charolic from the detail page)
- **386 image files**, ~130 MB
- 63 bios, 63 sets of voice actors, 63 illustrations
- Classes: 26 Sentinel, 20 Support, 12 Vanguard, 6 Bulwark

## gfl.json schema

```jsonc
{
  "title": "...",
  "source": "...",
  "detail_source": "...",
  "scraped_at": "2026-12-15",
  "counts": { "total_characters": 64, "by_class": { "...": 0 } },
  "site": {
    "name": "...", "url": "...",
    "logo": "images/logo/gfl2-exilium-logo.png",
    "roster_title": "images/logo/character-list-title.png",
    "footer_logo": "images/logo/gfl2-footer-logo.png"
  },
  "classes": [
    { "id": 1, "name": "Sentinel", "name_cn": "火力", "image": "images/classes/sentinel.png" }
  ],
  "characters": [
    {
      "id": 0,                         // role id used by the official site
      "name": "Suomi",                 // English name from the roster page
      "slug": "suomi",
      "class": "Support",
      "class_cn": "支援",
      "description": "...",            // official English bio
      "voice_actors": { "korean": "...", "japanese": "...", "chinese": "..." },
      "voice_clips": { "korean": "https://...", "japanese": "https://...", "chinese": "https://..." },
      "video": "https://www.youtube.com/embed/...",
      "images": {
        "portrait": "images/portraits/suomi.png",
        "full": "images/full/suomi.png",
        "full_mobile": "images/full/suomi-mobile.png",
        "illustration": "images/illustrations/suomi.png",
        "nameplate": "images/nameplates/suomi.png",
        "head": "images/heads/suomi.png"
      },
      "source_url": "https://gf2.haoplay.com/en/roleinfo/?role=0",
      "roster_listed": true
    }
  ]
}
```

Image paths are relative to this folder. `null` means the official site does not
provide that asset.

## Notes

- **KROLIK** is on the roster page but was removed from the official detail page,
  so only her roster portrait is available (no bio/full art on the site).
- **Charolic** is on the detail page but missing from `allroles.html`; her roster
  portrait is the next unused CDN asset (`allroles-roles-1080.png`). Her `id` (63)
  is inferred and flagged with `"id_inferred": true`.
- `name_detail` is the name as displayed on the detail page. The English page
  shows Japanese names for some characters (e.g. `NEMESIS` → `ネメシス`); the
  canonical English name is always in `name`.

All assets © Sunborn Network Technology / HAOPLAY. This is an unofficial fan
archive for personal/reference use.
