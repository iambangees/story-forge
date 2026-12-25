# StoryForge

Original tales, forged fresh — every chapter in **English, Hausa and Pidgin**.
Built 2026-12-26 from the owner's idea: since we write the stories ourselves,
there is no rights problem, and a future podcast reading them is possible.

## Launch catalogue (all original, no copied works/characters)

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

## Publish checklist (repo pending owner creation)

1. Owner creates empty GitHub repo **story-forge** (no README).
2. Push `main`, then `git subtree push --prefix site origin gh-pages`
   (inline `GIT_SSH_COMMAND` proxy per AGENTS.md).
3. Verify https://iambangees.github.io/story-forge/ live (title, SW, data.js).
4. Hub entry (new SVG icon in hub registry) — project count 41 → 42.
5. Services page count bump (both spots + test assertions + SW version).
6. Owner phone check: Hausa phrasing ear-test + read-aloud voice on device.
