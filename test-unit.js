/* StoryForge unit tests — catalogue completeness + no-emoji UI source scan. */
const fs = require("fs");
const path = require("path");
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; console.error("FAIL:", msg); } }

global.window = {};
require("./site/data.js");
const stories = global.window.SF_STORIES;
ok(Array.isArray(stories), "SF_STORIES is an array");
ok(stories.length === 3, "exactly 3 launch stories, got " + stories.length);
const genres = stories.map(s => s.genre);
ok(new Set(genres).size === 3, "3 different genres: " + genres.join(", "));
ok(new Set(stories.map(s => s.id)).size === 3, "unique story ids");

const LANGS = ["en", "ha", "pcm"];
for (const s of stories) {
  ok(/^[a-z0-9-]+$/.test(s.id), s.id + " id slug");
  for (const lang of LANGS) {
    ok(s.title[lang] && s.title[lang].trim().length > 2, s.id + " title " + lang);
    ok(s.logline[lang] && s.logline[lang].trim().length > 20, s.id + " logline " + lang);
  }
  ok(s.chapters.length >= 3, s.id + " has at least 3 chapters, got " + s.chapters.length);
  s.chapters.forEach((ch, i) => {
    for (const lang of LANGS) {
      ok(ch.title[lang] && ch.title[lang].trim().length > 2, `${s.id} ch${i + 1} title ${lang}`);
      const paras = ch.body[lang];
      ok(Array.isArray(paras) && paras.length >= 8, `${s.id} ch${i + 1} ${lang} >=8 paragraphs (${paras && paras.length})`);
      ok(paras.every(p => typeof p === "string" && p.trim().length > 40), `${s.id} ch${i + 1} ${lang} no empty/short paragraphs`);
      const words = paras.join(" ").split(/\s+/).filter(Boolean).length;
      ok(words >= 250, `${s.id} ch${i + 1} ${lang} substantial (${words} words)`);
    }
    // translations should be comparable length, not stubs
    const en = ch.body.en.join(" ").length;
    for (const lang of ["ha", "pcm"]) {
      const ratio = ch.body[lang].join(" ").length / en;
      ok(ratio > 0.55 && ratio < 1.8, `${s.id} ch${i + 1} ${lang}/en length ratio ${ratio.toFixed(2)}`);
    }
  });
}

// No emoji in UI source (data.js story text excluded — content, not chrome)
const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
for (const f of ["site/index.html", "site/app.js", "site/icons.js", "site/style.css"]) {
  const src = fs.readFileSync(path.join(__dirname, f), "utf8");
  ok(!emojiRe.test(src), f + " has zero emoji");
}
// No external media / copyrighted asset references in catalogue
const dataSrc = fs.readFileSync(path.join(__dirname, "site/data.js"), "utf8");
ok(!/https?:\/\//.test(dataSrc), "catalogue contains no external URLs");
ok(!/\.(mp3|mp4|gif|jpg|png|webp)/i.test(dataSrc), "catalogue references no media files");

console.log(`unit: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
