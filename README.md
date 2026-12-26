# StoryForge

**Live: https://iambangees.github.io/story-forge/**

Original tales, forged fresh — every chapter in **English, Hausa and Pidgin**.
Every story is written for StoryForge, so the catalogue is free of
third-party rights issues.

## Catalogue (all original, no copied works/characters)

| Story | Genre | Chapters | Languages |
|---|---|---|---|
| The Ember Crown / Kambin Garwashi / Di Crown Wey Dey Burn | Fantasy | 3 | EN · HA · Pidgin |
| The Last Train / Jirgin Ƙarshe / Di Last Train | Thriller | 3 | EN · HA · Pidgin |
| The River Bride / Amaryar Kogi / Di River Bride | Folk Romance | 3 | EN · HA · Pidgin |

~4,300 English words, fully translated chapter-by-chapter (paragraph-aligned).
Hausa is standard Latin-script Hausa; the site footer labels translations
honestly and invites corrections.

## Features

- Library with genre filter, search (all three languages), Story of the Day
- Story page with chapter list, progress, continue/resume
- Reader: language switch mid-chapter (chapter preserved), light/sepia/dark
  page themes, font size, bookmarks, progress — all stored on-device
- Read-aloud (device TTS, `en-NG` / `ha-NG` / `pcm-NG` tags; honest note that
  Hausa/Pidgin voices are rare on phones and may fall back to English accent)
- Share chapter (Web Share / clipboard link with deep link `#/read/<id>/<n>`)
- Generated SVG cover art per story, custom SVG icon set, zero emoji UI
- PWA, network-first service worker (`storyforge-v1`), offline fallback

## Develop

```bash
python3 build-data.py   # data-src/story-*.json -> site/data.js
node test-unit.js       # catalogue completeness, 3 langs, no-emoji, no media refs
node test-browser.js    # puppeteer: filter/search/reader/lang-switch/bookmark/theme
```

Add a story: drop a new JSON in `data-src/` (same schema), add its filename
to `build-data.py` order list, rebuild, re-run tests.

## Run locally

```bash
python3 -m http.server -d site 8080
# open http://localhost:8080
```

## Attribution

All stories and translations in the catalogue are original works
published with StoryForge.
