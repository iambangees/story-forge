/* StoryForge icons — custom inline SVG, 24px grid, 1.8 stroke, currentColor. Zero emoji UI. */
(function (g) {
  "use strict";
  var P = {
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7z"/><path d="M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5z"/>',
    flame: '<path d="M12 3c1 3.5 5 5.4 5 9.5A5 5 0 0 1 7 12.5C7 9.8 8.6 8.3 9.8 6.6c.4 1.3 1.1 2.2 2.2 2.9C11.6 7.4 11.7 5.2 12 3z"/><path d="M12 21a2.8 2.8 0 0 1-2.8-2.8c0-1.8 1.4-2.7 2.8-4.2 1.4 1.5 2.8 2.4 2.8 4.2A2.8 2.8 0 0 1 12 21z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    bookmark: '<path d="M7 3.5h10V21l-5-3.6L7 21z"/>',
    bookmarkFill: '<path d="M7 3.5h10V21l-5-3.6L7 21z" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    volume: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 13v6.5A1.5 1.5 0 0 0 6.5 21h11A1.5 1.5 0 0 0 19 19.5V13"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    coffee: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.8a2.7 2.7 0 0 1 0 5.4H16M8.5 3.5c0 1.4-1 1.8-1 3M12.5 3.5c0 1.4-1 1.8-1 3"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    sparkles: '<path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8z"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    feather: '<path d="M20 4c-6 .5-12 4.5-13.5 12L5 20.5 9 19C16.5 17.5 19.5 11 20 4z"/><path d="M5 20C8 14 12.5 9.5 18 6"/>',
    layers: '<path d="M12 3.5L21 8l-9 4.5L3 8z"/><path d="M3.5 12.5L12 16.7l8.5-4.2M3.5 16.5L12 20.7l8.5-4.2"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.3-9C1.4 7.7 3.4 4.5 6.7 4.5c2 0 3.9 1.1 5.3 3 1.4-1.9 3.3-3 5.3-3 3.3 0 5.3 3.2 4 6.5C19.5 15.4 12 20 12 20z"/>',
    bolt: '<path d="M13 2.5L4.5 13.5H11L9.8 21.5L18.5 10H12z"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
    type: '<path d="M5 6V4.5h14V6M12 4.5V20M9 20h6"/>'
  };
  function icon(name, size) {
    var s = size || 20;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || P.book) + "</svg>";
  }
  g.SFIcons = { icon: icon, names: Object.keys(P) };
})(typeof window !== "undefined" ? window : globalThis);
