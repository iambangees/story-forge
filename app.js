/* StoryForge app — original tales in English / Hausa / Pidgin. */
(function () {
  "use strict";
  var STORIES = window.SF_STORIES || [];
  var icon = window.SFIcons.icon;
  var LANGS = { en: "English", ha: "Hausa", pcm: "Pidgin" };
  var TTS_LANG = { en: "en-NG", ha: "ha-NG", pcm: "pcm-NG" };
  var UI = {
    en: { tagline: "Original tales, forged fresh — every chapter in <em>three languages</em>.",
      sub: "Fantasy, thriller and folk romance, written from scratch. Pick a story, switch language mid-chapter, or press play and listen.",
      original: "100% original", threeLang: "English · Hausa · Pidgin", listen: "Read-aloud built in",
      search: "Search stories…", all: "All stories", daily: "Story of the day", library: "The library",
      chapters: "chapters", minRead: "min read", start: "Start reading", continue: "Continue",
      readAgain: "Read again", chapter: "Chapter", backLibrary: "Library", bookmark: "Bookmark",
      bookmarked: "Bookmarked", share: "Share chapter", listenBtn: "Listen", pause: "Pause",
      resume: "Resume", stop: "Stop", prev: "Previous chapter", next: "Next chapter",
      end: "— End of chapter —", finished: "Finished", empty: "No story matches that search yet. Try another word.",
      copied: "Link copied — share the tale.", ttsNote: "Read-aloud uses your device voice. Hausa and Pidgin voices are rare on phones, so the device may read with an English accent — the words are still the chapter's own.",
      progress: "read" },
    ha: { tagline: "Labarai na asali, an ƙirƙire su sababbi — kowane babi cikin <em>harsuna uku</em>.",
      sub: "Fantasy, mai ban tsoro da labarin soyayya na gargajiya, an rubuta su daga farko. Zaɓi labari, canza harshe a tsakiyar babi, ko danna sauraro.",
      original: "Na asali 100%", threeLang: "Turanci · Hausa · Pidgin", listen: "Ana iya sauraro",
      search: "Nemi labarai…", all: "Dukan labarai", daily: "Labarin yau", library: "Laburare",
      chapters: "babi", minRead: "minti na karatu", start: "Fara karatu", continue: "Ci gaba",
      readAgain: "Karanta kuma", chapter: "Babi", backLibrary: "Laburare", bookmark: "Ajiye",
      bookmarked: "An ajiye", share: "Raba babi", listenBtn: "Sauraro", pause: "Tsaya",
      resume: "Ci gaba", stop: "Dakata", prev: "Babi na baya", next: "Babi na gaba",
      end: "— Ƙarshen babi —", finished: "An gama", empty: "Babu labarin da ya dace da wannan nema tukuna. Gwada wata kalma.",
      copied: "An kwafi hanyar haɗi — raba labarin.", ttsNote: "Sauraro na amfani da muryar na'urarka. Muryoyin Hausa da Pidgin ba kasafai ake samun su a waya ba, don haka na'urar na iya karantawa da sautin Turanci — amma kalmomin na babin ne.",
      progress: "an karanta" },
    pcm: { tagline: "Original tori, fresh from the forge — every chapter for <em>three languages</em>.",
      sub: "Fantasy, thriller and folk romance, wey we write from scratch. Pick one tori, switch language for middle of chapter, or press play make you listen.",
      original: "100% original", threeLang: "English · Hausa · Pidgin", listen: "Read-aloud dey inside",
      search: "Search tori…", all: "All tori", daily: "Tori of today", library: "The library",
      chapters: "chapters", minRead: "min read", start: "Start to read", continue: "Continue",
      readAgain: "Read am again", chapter: "Chapter", backLibrary: "Library", bookmark: "Bookmark",
      bookmarked: "Bookmarked", share: "Share chapter", listenBtn: "Listen", pause: "Pause",
      resume: "Continue", stop: "Stop", prev: "Chapter before", next: "Next chapter",
      end: "— Chapter don finish —", finished: "Don finish", empty: "No tori match that search yet. Try another word.",
      copied: "Link don copy — share the tori.", ttsNote: "Read-aloud dey use your phone voice. Hausa and Pidgin voice no too dey for phone, so e fit read with English accent — but na the chapter words be that.",
      progress: "read" }
  };

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("sf-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("sf-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var state = {
    lang: store.get("lang", "en"),
    genre: "All", query: "",
    theme: store.get("theme", "sepia"),
    fontSize: store.get("fontSize", 19),
    progress: store.get("progress", {}),      // storyId -> highest chapter index finished (0-based) or -1
    bookmarks: store.get("bookmarks", []),     // "storyId:chapterIdx"
    lastPos: store.get("lastPos", {})          // storyId -> chapterIdx
  };
  if (!LANGS[state.lang]) state.lang = "en";
  var route = { view: "library", storyId: null, chapter: 0 };

  function t() { return UI[state.lang]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function loc(obj) { return (obj && (obj[state.lang] || obj.en)) || ""; }
  function storyById(id) { return STORIES.filter(function (s) { return s.id === id; })[0] || null; }
  function words(story, lang) {
    return story.chapters.reduce(function (n, ch) {
      return n + (ch.body[lang] || []).join(" ").split(/\s+/).filter(Boolean).length;
    }, 0);
  }
  function readMins(story) { return Math.max(1, Math.round(words(story, "en") / 180)); }
  function finishedCount(story) {
    var p = state.progress[story.id];
    return p == null ? 0 : Math.min(story.chapters.length, p + 1);
  }
  function dailyStory() {
    var d = new Date();
    var seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    return STORIES[seed % STORIES.length];
  }

  /* Generated SVG cover art per story — no external images. */
  function coverSVG(story) {
    var a = story.accent || "#ffb347";
    var motifs = {
      "Fantasy": '<path d="M200 78l14 34 36 3-27 24 9 35-32-20-32 20 9-35-27-24 36-3z" fill="' + a + '" opacity=".92"/><circle cx="86" cy="70" r="4" fill="#fff" opacity=".8"/><circle cx="320" cy="52" r="3" fill="#fff" opacity=".7"/><circle cx="345" cy="120" r="4.5" fill="#fff" opacity=".55"/><path d="M0 210 Q100 160 200 205 T400 195 V250 H0z" fill="#120b26" opacity=".85"/><path d="M0 232 Q120 190 230 228 T400 222 V250 H0z" fill="#0b0618"/>',
      "Thriller": '<circle cx="318" cy="62" r="30" fill="#f4efff" opacity=".9"/><circle cx="306" cy="54" r="26" fill="#1a1233"/><path d="M40 250V120h44v130zM96 250V88h52v162zM160 250V140h40v110zM252 250V104h48v146zM312 250V150h46v100z" fill="#0d0820"/><g fill="' + a + '"><rect x="54" y="138" width="9" height="12"/><rect x="112" y="108" width="9" height="12" opacity=".85"/><rect x="122" y="150" width="9" height="12" opacity=".6"/><rect x="268" y="126" width="9" height="12"/><rect x="326" y="172" width="9" height="12" opacity=".8"/></g><path d="M0 250h400" stroke="' + a + '" stroke-width="3"/>',
      "Folk Romance": '<circle cx="200" cy="96" r="42" fill="' + a + '" opacity=".95"/><path d="M0 190 Q70 150 140 185 T280 180 T400 175 V250 H0z" fill="#123524" opacity=".9"/><path d="M0 218 Q90 188 180 214 T400 208 V250 H0z" fill="#0a2417"/><path d="M60 84q10-12 22 0M96 66q9-11 20 0M292 74q10-12 22 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M200 250c-6-30 6-44 0-66" stroke="#7fd4ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>'
    };
    var motif = motifs[story.genre] || motifs["Fantasy"];
    return '<svg viewBox="0 0 400 250" role="img" aria-label="' + esc(loc(story.title)) + ' cover art">' +
      '<defs><linearGradient id="g-' + story.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#2c2060"/><stop offset=".55" stop-color="#1d1533"/><stop offset="1" stop-color="#120b26"/></linearGradient></defs>' +
      '<rect width="400" height="250" fill="url(#g-' + story.id + ')"/>' + motif + "</svg>";
  }

  var app = document.getElementById("app");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  function syncLangButtons() {
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.lang === state.lang);
      b.setAttribute("aria-pressed", b.dataset.lang === state.lang ? "true" : "false");
    });
    document.documentElement.lang = state.lang === "pcm" ? "en" : state.lang;
  }
  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      state.lang = b.dataset.lang;
      store.set("lang", state.lang);
      stopTTS();
      syncLangButtons(); render();
    });
  });
  document.getElementById("brandMark").innerHTML = icon("flame", 22);
  document.getElementById("brandBtn").addEventListener("click", function () { go({ view: "library" }); });

  function go(r) {
    stopTTS();
    route = r;
    var hash = r.view === "library" ? "#/" :
      r.view === "story" ? "#/story/" + r.storyId :
      "#/read/" + r.storyId + "/" + (r.chapter + 1);
    if (location.hash !== hash) history.pushState(null, "", hash);
    render();
    window.scrollTo({ top: 0 });
  }
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    if (parts[0] === "story" && storyById(parts[1])) return { view: "story", storyId: parts[1], chapter: 0 };
    if (parts[0] === "read" && storyById(parts[1])) {
      var s = storyById(parts[1]);
      var idx = Math.min(s.chapters.length - 1, Math.max(0, (parseInt(parts[2], 10) || 1) - 1));
      return { view: "reader", storyId: parts[1], chapter: idx };
    }
    return { view: "library", storyId: null, chapter: 0 };
  }
  window.addEventListener("popstate", function () { stopTTS(); route = parseHash(); render(); });

  /* ---------- Library ---------- */
  function genres() {
    var seen = [];
    STORIES.forEach(function (s) { if (seen.indexOf(s.genre) < 0) seen.push(s.genre); });
    return seen;
  }
  function matches(story) {
    if (state.genre !== "All" && story.genre !== state.genre) return false;
    if (!state.query) return true;
    var q = state.query.toLowerCase();
    var hay = [story.genre,
      story.title.en, story.title.ha, story.title.pcm,
      story.logline.en, story.logline.ha, story.logline.pcm].join(" ").toLowerCase();
    return hay.indexOf(q) >= 0;
  }
  function cardHTML(story) {
    var done = finishedCount(story);
    var pct = Math.round(done / story.chapters.length * 100);
    return '<button class="card" data-open="' + story.id + '">' +
      '<span class="cover">' + coverSVG(story) +
      '<span class="genre-tag">' + esc(story.genre) + "</span>" +
      (done === story.chapters.length ? '<span class="done-tag">' + icon("check", 13) + esc(t().finished) + "</span>" : "") +
      "</span>" +
      '<span class="card-body"><h3>' + esc(loc(story.title)) + "</h3><p>" + esc(loc(story.logline)) + "</p>" +
      '<span class="meta"><span>' + icon("layers", 14) + story.chapters.length + " " + esc(t().chapters) + "</span>" +
      "<span>" + icon("clock", 14) + readMins(story) + " " + esc(t().minRead) + "</span>" +
      "<span>" + icon("globe", 14) + "EN · HA · Pidgin</span></span>" +
      (done > 0 ? '<span class="progress"><i style="width:' + pct + '%"></i></span>' : "") +
      "</span></button>";
  }
  function renderLibrary() {
    var daily = dailyStory();
    var list = STORIES.filter(matches);
    var genreIcons = { "Fantasy": "sparkles", "Thriller": "eye", "Folk Romance": "heart" };
    app.innerHTML =
      '<section class="hero"><h1>' + t().tagline + "</h1><p>" + esc(t().sub) + "</p>" +
      '<div class="hero-badges"><span class="badge">' + icon("feather", 15) + esc(t().original) + "</span>" +
      '<span class="badge">' + icon("globe", 15) + esc(t().threeLang) + "</span>" +
      '<span class="badge">' + icon("volume", 15) + esc(t().listen) + "</span></div></section>" +
      '<div class="controls"><label class="search">' + icon("search", 18) +
      '<input id="searchInput" type="search" placeholder="' + esc(t().search) + '" value="' + esc(state.query) + '" aria-label="' + esc(t().search) + '"></label>' +
      '<div class="chips"><button class="chip' + (state.genre === "All" ? " active" : "") + '" data-genre="All">' + icon("book", 15) + esc(t().all) + "</button>" +
      genres().map(function (g) {
        return '<button class="chip' + (state.genre === g ? " active" : "") + '" data-genre="' + esc(g) + '">' + icon(genreIcons[g] || "book", 15) + esc(g) + "</button>";
      }).join("") + "</div></div>" +
      '<h2 class="section-title">' + icon("sun", 20) + esc(t().daily) + "</h2>" +
      '<section class="daily"><div class="cover" style="border-radius:16px">' + coverSVG(daily) + "</div><div>" +
      '<div class="kicker">' + esc(daily.genre) + "</div><h2>" + esc(loc(daily.title)) + "</h2><p>" + esc(loc(daily.logline)) + "</p>" +
      '<button class="btn" data-open="' + daily.id + '">' + icon("book", 17) +
      esc(finishedCount(daily) > 0 ? t().continue : t().start) + "</button></div></section>" +
      '<h2 class="section-title">' + icon("layers", 20) + esc(t().library) + "</h2>" +
      (list.length ? '<div class="grid">' + list.map(cardHTML).join("") + "</div>"
                   : '<p class="empty">' + esc(t().empty) + "</p>");
    var input = document.getElementById("searchInput");
    input.addEventListener("input", function () {
      state.query = input.value;
      var pos = input.selectionStart;
      renderLibrary();
      var again = document.getElementById("searchInput");
      again.focus(); again.setSelectionRange(pos, pos);
    });
    app.querySelectorAll("[data-genre]").forEach(function (b) {
      b.addEventListener("click", function () { state.genre = b.dataset.genre; renderLibrary(); });
    });
    bindOpen();
  }
  function bindOpen() {
    app.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () { go({ view: "story", storyId: b.dataset.open, chapter: 0 }); });
    });
  }

  /* ---------- Story page ---------- */
  function renderStory(story) {
    var done = finishedCount(story);
    var resumeAt = Math.min(story.chapters.length - 1, state.lastPos[story.id] || 0);
    var cta = done === story.chapters.length ? t().readAgain : done > 0 || resumeAt > 0 ? t().continue : t().start;
    app.innerHTML =
      '<button class="icon-btn" id="backBtn">' + icon("back", 16) + esc(t().backLibrary) + "</button>" +
      '<section class="story-head"><div class="cover">' + coverSVG(story) + "</div><div>" +
      '<div class="kicker" style="font-family:system-ui,sans-serif;text-transform:uppercase;letter-spacing:.14em;font-size:11.5px;color:var(--amber);font-weight:700">' + esc(story.genre) + "</div>" +
      "<h1>" + esc(loc(story.title)) + "</h1>" +
      '<p class="logline">' + esc(loc(story.logline)) + "</p>" +
      '<div class="meta"><span>' + icon("layers", 14) + story.chapters.length + " " + esc(t().chapters) + "</span>" +
      "<span>" + icon("clock", 14) + readMins(story) + " " + esc(t().minRead) + "</span>" +
      "<span>" + icon("globe", 14) + "English · Hausa · Pidgin</span>" +
      (done > 0 ? "<span>" + icon("check", 14) + done + "/" + story.chapters.length + " " + esc(t().progress) + "</span>" : "") + "</div>" +
      '<div class="story-actions"><button class="btn" id="ctaBtn">' + icon("book", 17) + esc(cta) + "</button>" +
      '<button class="btn ghost" id="shareStoryBtn">' + icon("share", 16) + esc(t().share) + "</button></div>" +
      "</div></section>" +
      '<h2 class="section-title">' + icon("layers", 20) + esc(t().chapters) + "</h2>" +
      '<div class="chapter-list">' + story.chapters.map(function (ch, i) {
        var read = i < done;
        var marked = state.bookmarks.indexOf(story.id + ":" + i) >= 0;
        return '<button class="chapter-row" data-chapter="' + i + '">' +
          '<span class="chapter-num">' + (i + 1) + '</span><span class="grow"><h4>' + esc(loc(ch.title)) + "</h4>" +
          "<small>" + esc(t().chapter) + " " + (i + 1) + " · " + Math.max(1, Math.round((ch.body.en || []).join(" ").split(/\s+/).length / 180)) + " " + esc(t().minRead) + "</small></span>" +
          (marked ? '<span style="color:var(--amber)">' + icon("bookmarkFill", 18) + "</span>" : "") +
          (read ? '<span class="read-mark">' + icon("check", 18) + "</span>" : "") +
          icon("next", 18) + "</button>";
      }).join("") + "</div>";
    document.getElementById("backBtn").addEventListener("click", function () { go({ view: "library" }); });
    document.getElementById("ctaBtn").addEventListener("click", function () {
      go({ view: "reader", storyId: story.id, chapter: done === story.chapters.length ? 0 : resumeAt });
    });
    document.getElementById("shareStoryBtn").addEventListener("click", function () { shareChapter(story, resumeAt); });
    app.querySelectorAll("[data-chapter]").forEach(function (b) {
      b.addEventListener("click", function () { go({ view: "reader", storyId: story.id, chapter: parseInt(b.dataset.chapter, 10) }); });
    });
  }

  /* ---------- Reader ---------- */
  var tts = { speaking: false, paused: false };
  function stopTTS() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    tts.speaking = false; tts.paused = false;
  }
  function speakChapter(story, idx) {
    if (!("speechSynthesis" in window)) { toast(t().ttsNote); return; }
    if (tts.speaking && !tts.paused) { speechSynthesis.pause(); tts.paused = true; render(); return; }
    if (tts.speaking && tts.paused) { speechSynthesis.resume(); tts.paused = false; render(); return; }
    stopTTS();
    var ch = story.chapters[idx];
    var paras = ch.body[state.lang] || ch.body.en;
    var chunks = [loc(ch.title)].concat(paras);
    var voices = speechSynthesis.getVoices();
    var want = TTS_LANG[state.lang].toLowerCase();
    var voice = voices.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(want.split("-")[0]) === 0; })[0] || null;
    chunks.forEach(function (text, i) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = TTS_LANG[state.lang];
      if (voice) u.voice = voice;
      u.rate = 0.96;
      if (i === chunks.length - 1) u.onend = function () { tts.speaking = false; tts.paused = false; render(); };
      speechSynthesis.speak(u);
    });
    tts.speaking = true; tts.paused = false;
    render();
  }
  function shareChapter(story, idx) {
    var url = location.origin + location.pathname + "#/read/" + story.id + "/" + (idx + 1);
    var text = loc(story.title) + " — " + t().chapter + " " + (idx + 1) + ": " + loc(story.chapters[idx].title) + " | StoryForge";
    if (navigator.share) {
      navigator.share({ title: "StoryForge", text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + " " + url).then(function () { toast(t().copied); });
    } else {
      toast(url);
    }
  }
  function renderReader(story, idx) {
    var ch = story.chapters[idx];
    var paras = ch.body[state.lang] || ch.body.en;
    var marked = state.bookmarks.indexOf(story.id + ":" + idx) >= 0;
    state.lastPos[story.id] = idx; store.set("lastPos", state.lastPos);
    document.documentElement.style.setProperty("--reader-size", state.fontSize + "px");
    var themes = [["light", "sun"], ["sepia", "coffee"], ["dark", "moon"]];
    app.innerHTML =
      '<div class="reader-wrap">' +
      '<div class="reader-bar">' +
      '<button class="icon-btn" id="backBtn">' + icon("back", 16) + esc(loc(story.title)) + "</button>" +
      '<span class="spacer"></span>' +
      '<button class="icon-btn" id="listenBtn">' + icon(tts.speaking && !tts.paused ? "pause" : "play", 16) +
        esc(tts.speaking ? (tts.paused ? t().resume : t().pause) : t().listenBtn) + "</button>" +
      (tts.speaking ? '<button class="icon-btn" id="stopBtn">' + icon("stop", 14) + esc(t().stop) + "</button>" : "") +
      '<button class="icon-btn' + (marked ? " marked" : "") + '" id="bookmarkBtn" aria-pressed="' + marked + '">' +
        icon(marked ? "bookmarkFill" : "bookmark", 16) + esc(marked ? t().bookmarked : t().bookmark) + "</button>" +
      '<button class="icon-btn" id="shareBtn">' + icon("share", 16) + esc(t().share) + "</button>" +
      '<span class="theme-group" role="group" aria-label="Page theme">' + themes.map(function (th) {
        return '<button class="icon-btn' + (state.theme === th[0] ? " active" : "") + '" data-theme="' + th[0] + '" aria-label="' + th[0] + ' theme">' + icon(th[1], 16) + "</button>";
      }).join("") + "</span>" +
      '<button class="icon-btn" id="fontMinus" aria-label="Smaller text">' + icon("type", 14) + icon("minus", 12) + "</button>" +
      '<button class="icon-btn" id="fontPlus" aria-label="Larger text">' + icon("type", 17) + icon("plus", 12) + "</button>" +
      "</div>" +
      '<article class="page ' + state.theme + '">' +
      '<div class="story-kicker">' + esc(loc(story.title)) + "</div>" +
      "<h1>" + esc(loc(ch.title)) + "</h1>" +
      '<div class="chapter-label">' + esc(t().chapter) + " " + (idx + 1) + " / " + story.chapters.length + " · " + LANGS[state.lang] + "</div>" +
      '<div class="ornament">' + icon("flame", 20) + "</div>" +
      paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      '<div class="end-mark">' + esc(t().end) + "</div></article>" +
      '<p class="tts-note">' + esc(t().ttsNote) + "</p>" +
      '<nav class="reader-nav">' +
      (idx > 0 ? '<button class="btn ghost" id="prevBtn">' + icon("back", 16) + esc(t().prev) + "</button>" : "<span></span>") +
      (idx < story.chapters.length - 1
        ? '<button class="btn" id="nextBtn">' + esc(t().next) + icon("next", 16) + "</button>"
        : '<button class="btn" id="finishBtn">' + icon("check", 16) + esc(t().finished) + "</button>") +
      "</nav></div>";

    document.getElementById("backBtn").addEventListener("click", function () { go({ view: "story", storyId: story.id, chapter: 0 }); });
    document.getElementById("listenBtn").addEventListener("click", function () { speakChapter(story, idx); });
    var stopBtn = document.getElementById("stopBtn");
    if (stopBtn) stopBtn.addEventListener("click", function () { stopTTS(); render(); });
    document.getElementById("bookmarkBtn").addEventListener("click", function () {
      var key = story.id + ":" + idx;
      var at = state.bookmarks.indexOf(key);
      if (at >= 0) state.bookmarks.splice(at, 1); else state.bookmarks.push(key);
      store.set("bookmarks", state.bookmarks); render();
    });
    document.getElementById("shareBtn").addEventListener("click", function () { shareChapter(story, idx); });
    app.querySelectorAll("[data-theme]").forEach(function (b) {
      b.addEventListener("click", function () { state.theme = b.dataset.theme; store.set("theme", state.theme); render(); });
    });
    document.getElementById("fontMinus").addEventListener("click", function () {
      state.fontSize = Math.max(15, state.fontSize - 1); store.set("fontSize", state.fontSize); render();
    });
    document.getElementById("fontPlus").addEventListener("click", function () {
      state.fontSize = Math.min(26, state.fontSize + 1); store.set("fontSize", state.fontSize); render();
    });
    function markRead(upto) {
      var cur = state.progress[story.id];
      if (cur == null || upto > cur) { state.progress[story.id] = upto; store.set("progress", state.progress); }
    }
    var prev = document.getElementById("prevBtn");
    if (prev) prev.addEventListener("click", function () { go({ view: "reader", storyId: story.id, chapter: idx - 1 }); });
    var next = document.getElementById("nextBtn");
    if (next) next.addEventListener("click", function () { markRead(idx); go({ view: "reader", storyId: story.id, chapter: idx + 1 }); });
    var finish = document.getElementById("finishBtn");
    if (finish) finish.addEventListener("click", function () { markRead(idx); go({ view: "story", storyId: story.id, chapter: 0 }); });
  }

  function render() {
    if (route.view === "story") renderStory(storyById(route.storyId));
    else if (route.view === "reader") renderReader(storyById(route.storyId), route.chapter);
    else renderLibrary();
  }

  syncLangButtons();
  route = parseHash();
  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) {
      reg.update();
      var reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (reloading) return; reloading = true; location.reload();
      });
    }).catch(function () {});
  }
})();
