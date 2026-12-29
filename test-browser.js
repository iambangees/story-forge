/* StoryForge browser test — puppeteer, local static server. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("/home/hatch/workspace/demo-video/node_modules/puppeteer");

const root = path.join(__dirname, "site");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const file = path.join(root, p);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "text/plain" });
    res.end(data);
  });
});

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log("ok -", msg); } else { fail++; console.error("FAIL:", msg); } }

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.setViewport({ width: 420, height: 900 });
  await page.goto(url, { waitUntil: "networkidle0" });

  ok(await page.$eval(".brand-text", el => el.textContent.includes("StoryForge")), "brand renders");
  ok((await page.$$(".card")).length === 3, "3 story cards in library");
  ok(await page.$(".daily") !== null, "daily story panel");
  const emojiInDom = await page.evaluate(() => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.body.innerText));
  ok(!emojiInDom, "zero emoji in rendered DOM");

  // genre filter
  await page.evaluate(() => [...document.querySelectorAll("[data-genre]")].find(b => b.dataset.genre === "Thriller").click());
  ok((await page.$$(".card")).length === 1, "genre filter narrows to 1");
  await page.evaluate(() => [...document.querySelectorAll("[data-genre]")].find(b => b.dataset.genre === "All").click());

  // search
  await page.type("#searchInput", "zzzznope");
  await page.waitForSelector(".empty");
  ok(true, "search empty state");
  await page.evaluate(() => { const i = document.getElementById("searchInput"); i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.waitForSelector(".card");

  // open first story -> story page -> reader chapter 1
  await page.evaluate(() => document.querySelector(".card").click());
  await page.waitForSelector(".chapter-row");
  ok((await page.$$(".chapter-row")).length === 4, "Ember Crown page lists 4 chapters");
  await page.evaluate(() => document.querySelector("[data-chapter='0']").click());
  await page.waitForSelector(".page p");
  const enFirst = await page.$eval(".page p", el => el.textContent);
  ok(enFirst.length > 40, "reader chapter 1 English text");

  // language switch preserves chapter, changes text
  await page.evaluate(() => document.querySelector('[data-lang="ha"]').click());
  await page.waitForSelector(".page p");
  const haFirst = await page.$eval(".page p", el => el.textContent);
  ok(haFirst !== enFirst && haFirst.length > 40, "Hausa switch changes chapter text in place");
  ok(await page.evaluate(() => location.hash.includes("/read/") && location.hash.endsWith("/1")), "still chapter 1 after language switch");
  await page.evaluate(() => document.querySelector('[data-lang="pcm"]').click());
  const pcmFirst = await page.$eval(".page p", el => el.textContent);
  ok(pcmFirst !== haFirst && pcmFirst !== enFirst, "Pidgin switch changes text");
  await page.evaluate(() => document.querySelector('[data-lang="en"]').click());

  // bookmark persists
  await page.click("#bookmarkBtn");
  ok(await page.evaluate(() => (JSON.parse(localStorage.getItem("sf-bookmarks") || "[]")).length === 1), "bookmark saved");

  // theme + font size
  await page.evaluate(() => document.querySelector('[data-theme="dark"]').click());
  ok(await page.$eval(".page", el => el.classList.contains("dark")), "dark theme applies");
  await page.click("#fontPlus");
  const size = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--reader-size"));
  ok(size.trim() === "20px", "font size grows to 20px, got " + size);

  // next chapter marks progress
  await page.click("#nextBtn");
  await page.waitForSelector(".page p");
  ok(await page.evaluate(() => location.hash.endsWith("/2")), "next chapter navigates");
  ok(await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("sf-progress") || "{}")).some(v => v >= 0)), "progress recorded");

  // listen button exists (TTS may be unavailable headless — just presence + no crash)
  ok(await page.$("#listenBtn") !== null, "listen button present");
  await page.click("#listenBtn");
  await new Promise(r => setTimeout(r, 400));

  // 360px no horizontal overflow
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(url, { waitUntil: "networkidle0" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(overflow <= 1, "no horizontal overflow at 360px (" + overflow + ")");

  await page.setViewport({ width: 420, height: 900 });
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-home.png"), fullPage: false });
  // reader screenshot
  await page.evaluate(() => document.querySelector(".card").click());
  await page.waitForSelector("#ctaBtn");
  await page.click("#ctaBtn");
  await page.waitForSelector(".page p");
  await page.screenshot({ path: path.join(__dirname, "test-screenshot-reader.png"), fullPage: false });

  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join("; ") : ""));
  await browser.close();
  server.close();
  console.log(`browser: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
