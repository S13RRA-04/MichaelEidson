import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const homePath = new URL("../author-site/dist/index.html", import.meta.url);
const lorePath = new URL("../author-site/dist/lore/index.html", import.meta.url);
const eladriaPath = new URL("../author-site/dist/eladria/index.html", import.meta.url);
const eladriaScriptPath = new URL("../author-site/dist/eladria/eladria.js", import.meta.url);
const stylesPath = new URL("../author-site/dist/styles.css", import.meta.url);
const robotsPath = new URL("../author-site/dist/robots.txt", import.meta.url);
const sitemapPath = new URL("../author-site/dist/sitemap.xml", import.meta.url);
const llmsPath = new URL("../author-site/dist/llms.txt", import.meta.url);
const bookPath = new URL("../author-site/dist/books/the-mercy-of-ruin/index.html", import.meta.url);
const goodreadsUrl = "https://www.goodreads.com/author/show/74128750.Michael_Eidson";

test("homepage exposes the real contact address and lore journey", async () => {
  const html = await readFile(homePath, "utf8");

  assert.match(html, /mailto:contact@michaeleidson\.com/);
  assert.match(html, /href="\/lore\/"/);
  assert.match(html, /href="\/eladria\/"/);
  assert.match(html, /href="https:\/\/www\.patreon\.com\/MichaelEidson"/);
  assert.match(html, /Join me on Patreon/);
  assert.match(html, /The Ruin of Nations/);
  assert.match(html, /tentatively titled/i);
  assert.doesNotMatch(html, /newsletter|mailing list|subscribe/i);
});

test("every reader-facing page links the verified Goodreads author profile", async () => {
  const pages = await Promise.all([homePath, bookPath, lorePath, eladriaPath].map((path) => readFile(path, "utf8")));

  for (const html of pages) {
    assert.ok(html.includes(`href="${goodreadsUrl}"`));
    assert.match(html, />Goodreads<\/a>/);
  }
  assert.match(pages[0], new RegExp(`"${goodreadsUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  assert.match(pages[0], /rel="me noopener">Goodreads/);
});

test("every reader-facing page uses optimized derivatives of the canonical mark", async () => {
  const [pages, mark, navMark, favicon, touchIcon] = await Promise.all([
    Promise.all([homePath, bookPath, lorePath, eladriaPath].map((path) => readFile(path, "utf8"))),
    readFile(new URL("../author-site/dist/eightfold-covenant-mark.png", import.meta.url)),
    readFile(new URL("../author-site/dist/eightfold-covenant-mark-nav.png", import.meta.url)),
    readFile(new URL("../author-site/dist/favicon-32.png", import.meta.url)),
    readFile(new URL("../author-site/dist/apple-touch-icon.png", import.meta.url))
  ]);

  for (const html of pages) {
    assert.match(html, /favicon-32\.png/);
    assert.match(html, /apple-touch-icon\.png/);
  }
  assert.match(pages[0], /eightfold-covenant-mark-nav\.png/);
  assert.match(pages[0], /eightfold-covenant-mark\.png/);
  assert.ok(mark.byteLength > 1_000_000);
  assert.equal(navMark.readUInt32BE(16), 128);
  assert.equal(navMark.readUInt32BE(20), 128);
  assert.equal(favicon.readUInt32BE(16), 32);
  assert.equal(favicon.readUInt32BE(20), 32);
  assert.equal(touchIcon.readUInt32BE(16), 180);
  assert.equal(touchIcon.readUInt32BE(20), 180);
  assert.ok(navMark.byteLength < mark.byteLength / 20);
});

test("homepage and book page credit and link the verified external review", async () => {
  const [home, book] = await Promise.all([
    readFile(homePath, "utf8"),
    readFile(bookPath, "utf8")
  ]);
  const reviewUrl = "https://authoranthonyavina.com/2026/11/30/the-mercy-of-ruin-by-michael-eidson-review/";

  for (const html of [home, book]) {
    assert.match(html, /id="reviews"/);
    assert.match(html, /This is a visceral, compelling epic fantasy novel/);
    assert.match(html, /Anthony Avina/);
    assert.match(html, /10\/10 · November 30, 2026/);
    assert.match(html, /receiving a free copy in exchange for a fair and honest review/);
    assert.ok(html.includes(reviewUrl));
  }
  assert.match(book, /"@type": "Review"/);
  assert.match(book, /"ratingValue": 10/);
  assert.match(book, /"datePublished": "2026-11-30"/);
});

test("search and AI discovery signals describe the author, book, and canonical pages", async () => {
  const [home, book, lore, eladria, robots, sitemap, llms] = await Promise.all([
    readFile(homePath, "utf8"),
    readFile(bookPath, "utf8"),
    readFile(lorePath, "utf8"),
    readFile(eladriaPath, "utf8"),
    readFile(robotsPath, "utf8"),
    readFile(sitemapPath, "utf8"),
    readFile(llmsPath, "utf8")
  ]);

  for (const html of [home, book, lore, eladria]) {
    assert.match(html, /name="robots" content="index, follow, max-image-preview:large/);
    assert.match(html, /type="application\/ld\+json"/);
    assert.match(html, /https:\/\/michaeleidson\.com\/#author/);
  }
  assert.match(book, /"@id": "https:\/\/michaeleidson\.com\/books\/the-mercy-of-ruin\/#book"/);
  assert.match(book, /"datePublished": "2026-10-29"/);
  assert.match(book, /"propertyID": "ASIN"/);
  assert.doesNotMatch(book, /"isbn"|"publisher"/i);
  assert.match(home, /"@type": "BookSeries"/);
  assert.match(home, /"@type": "ReadAction"/);
  assert.match(home, /adult epic fantasy novel with a frontier setting/i);
  assert.match(robots, /User-agent: OAI-SearchBot[\s\S]*Allow: \/[\s\S]*Sitemap: https:\/\/michaeleidson\.com\/sitemap\.xml/);
  for (const url of ["https://michaeleidson.com/", "https://michaeleidson.com/books/the-mercy-of-ruin/", "https://michaeleidson.com/eladria/", "https://michaeleidson.com/lore/"]) {
    assert.match(sitemap, new RegExp(`<loc>${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</loc>`));
  }
  assert.match(llms, /The Mercy of Ruin/);
  assert.match(llms, /emotion-powered magic system called Emonancy/);
});

test("IndexNow ownership key and submission script stay aligned", async () => {
  const [keyFile, script, packageJson] = await Promise.all([
    readFile(new URL("../author-site/dist/57b227d114f04940a8db55c2b518b3fa.txt", import.meta.url), "utf8"),
    readFile(new URL("../scripts/submit-indexnow.mjs", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8")
  ]);
  assert.equal(keyFile.trim(), "57b227d114f04940a8db55c2b518b3fa");
  assert.match(script, /https:\/\/api\.indexnow\.org\/indexnow/);
  assert.match(script, /const key = "57b227d114f04940a8db55c2b518b3fa"/);
  assert.match(packageJson, /wrangler deploy && npm run indexnow/);
});

test("Eladria explorer exposes an interactive map, artifacts, and spoiler-light characters", async () => {
  const [html, script, styles] = await Promise.all([
    readFile(eladriaPath, "utf8"),
    readFile(eladriaScriptPath, "utf8"),
    readFile(stylesPath, "utf8")
  ]);

  assert.match(html, /eladria-map\.jpg/);
  assert.doesNotMatch(html, /eladria-map\.png/);
  assert.match(html, /zions-vale\.png/);
  assert.match(script, /havenbrook\.jpg/);
  assert.match(script, /Havenbrook beside its river, rail depot, civic square, and mountain roads/);
  assert.match(script, /south of Brima Bastia and north of Zion's Vale/);
  assert.match(script, /respus\.jpg/);
  assert.match(script, /Respus, a pilgrim town above an abandoned mountain quarry with travelers, stables, and a stream/);
  assert.match(script, /Aperito's terraced vineyards, busy river quays, stone bridges, and hilltop citadel/);
  assert.match(script, /image: "\.\/aperito\.jpg"/);
  assert.match(script, /brima-bastia\.jpg/);
  assert.match(script, /Brima Bastia's mountain fortress, walled capital, military gate, and red-and-gold banners/);
  assert.match(script, /dreamers-oasis\.jpg/);
  assert.match(script, /The Dreamer's Oasis, a green sanctuary and turquoise lake enclosed by snowy mountain peaks/);
  assert.match(script, /trivera\.jpg/);
  assert.match(script, /Trivera's domed Tribunal overlooking the Unity Garden and the crowded neutral city/);
  assert.match(script, /verimere\.jpg/);
  assert.match(script, /Verimere's treetop libraries, glass halls, bridges, and waterfalls beneath an immense forest canopy/);
  assert.match(script, /divinae\.jpg/);
  assert.match(script, /Divinae's gilded domed sanctuary overlooking a ceremonial square in Sanctaria/);
  assert.match(html, /data-location="zions-vale"/);
  assert.match(html, /Southeastern Valorra/);
  assert.match(html, /frontier settlement south of Havenbrook/);
  assert.match(html, /--x:58\.15%;--y:66\.07%/);
  assert.match(html, /Select a location symbol/);
  assert.match(html, /--x:43\.11%;--y:41\.16%/);
  assert.match(html, /--x:23\.35%;--y:38\.59%/);
  assert.match(html, /--x:24\.87%;--y:19\.41%/);
  assert.match(html, /--x:54\.48%;--y:21\.65%/);
  assert.match(html, /--x:24\.71%;--y:25\.36%/);
  assert.match(html, /--x:18\.83%;--y:40\.19%/);
  assert.match(html, /--x:59\.45%;--y:61\.78%/);
  assert.match(html, /--x:25\.86%;--y:70\.95%/);
  assert.match(html, /--x:69\.58%;--y:79\.56%/);
  assert.match(html, /--x:74\.79%;--y:86\.02%/);
  assert.equal((html.match(/class="map-pin(?: active)?"/g) || []).length, 13);
  for (const location of ["respus", "divinae", "aperito", "marinport", "havenbrook", "wardengate", "uigeschan", "ceolpurt"]) {
    assert.match(html, new RegExp(`data-location="${location}"`));
    assert.match(script, new RegExp(`\\b${location}:`));
  }
  assert.match(html, /--x:58\.56%;--y:52\.13%/);
  assert.match(html, /--x:16\.94%;--y:9\.17%/);
  assert.doesNotMatch(html, /legend-dot/);
  assert.match(html, /data-artifact="wellstone"/);
  for (const character of ["Jovan Ga'al", "Eazra Horama", "Rhyse Zetema", "Lorcan", "Sela"]) {
    assert.match(html, new RegExp(character));
  }
  assert.match(html, /\.\/jovan-gaal\.jpg/);
  assert.match(html, /alt="Jovan Ga'al in his frontier Ranger coat, broad-brimmed hat, and weathered armor"/);
  assert.match(html, /\.\/eazra-horama\.jpg/);
  assert.match(html, /alt="Eazra Horama in layered Dreamer robes and a warm umber cloak"/);
  assert.match(html, /\.\/rhyse-zetema\.jpg/);
  assert.match(html, /alt="Rhyse Zetema seated in his weathered Ranger coat with his hat and decorated bracer"/);
  assert.match(html, /\.\/lorcan\.jpg/);
  assert.match(html, /alt="Lorcan carrying a travel staff and book, dressed in layered robes and an orange scarf"/);
  assert.match(html, /Five lives enter the story/);
  assert.match(html, /Lorcans?[^<]*Uhuran half-sister|Lorcan's Uhuran half-sister/);
  assert.match(html, /\.\/sela\.jpg/);
  assert.match(html, /alt="Sela seated watchfully in the dark uniform and traveling coat of a veteran soldier"/);
  assert.match(styles, /\.character-portrait\{[^}]*aspect-ratio:5\/6/);
  assert.match(styles, /\.character-portrait img\{[^}]*object-position:center top/);
  assert.match(html, /class="atlas-index"/);
  assert.match(html, /id="chronicle"/);
  assert.match(html, /Enter Eladria by era and book/);
  assert.match(html, /data-era-filter="era-1"/);
  assert.match(html, /data-book-filter="book-1"/);
  assert.match(html, /Book Two/);
  assert.match(html, /The Ruin of Nations/);
  assert.match(html, /25 locations available/);
  assert.match(script, /const currentChronicle = \{ era: "era-1"/);
  assert.match(script, /applyChronicleFilter/);
  assert.match(script, /pin\.dataset\.book/);
  assert.match(html, /Fourteen marked locations/);
  assert.match(script, /"dom-mendacium"/);
  assert.match(script, /20\.35%/);
  assert.match(script, /13\.32%/);
  assert.match(script, /\.\/dom-mendacium\.jpg/);
  assert.match(script, /Dom'Mendacium, a ruined fortress beyond twin bridges/);
  assert.match(script, /between the Oasis and Respus in the frozen northwestern heights/);
  assert.equal((script.match(/index: "\d{2} \/ 14"/g) || []).length, 14);
  assert.ok(html.indexOf('id="map"') < html.indexOf('id="characters"'));
  assert.ok(html.indexOf('id="characters"') < html.indexOf('id="artifacts"'));
  assert.ok(html.indexOf('id="artifacts"') < html.indexOf('id="attunement"'));
  assert.match(html, /Spoiler-light/);
  assert.match(html, /href="https:\/\/www\.patreon\.com\/MichaelEidson"/);
  assert.match(script, /mapScale/);
  assert.match(script, /const setMapScale/);
  assert.match(script, /requestAnimationFrame\(\(\) => setMapScale\(1\.25\)\)/);
  assert.match(html, /id="map-zoom" aria-live="polite">125%/);
  assert.match(script, /Math\.min\(3, Math\.max\(1/);
  assert.match(script, /addEventListener\("wheel"/);
  assert.match(script, /const activePointers = new Map\(\)/);
  assert.match(script, /Math\.hypot/);
  assert.match(script, /pinchStart\.scale \* distance \/ pinchStart\.distance/);
  assert.match(script, /addEventListener\("pointermove"/);
  assert.match(script, /mapViewport\.scrollBy\(\{ left:/);
  assert.match(script, /addEventListener\("keydown"/);
  assert.match(html, /Drag to pan the map/);
  assert.match(html, /Mouse wheel, pinch, or \+ \/ &minus; to zoom/);
  assert.match(styles, /\.map-viewport\{[^}]*touch-action:none/);
  assert.match(script, /artifact-description/);
  assert.match(script, /imageWrap\.hidden/);
  assert.match(html, /id="attunement"/);
  assert.match(html, /id="quiz-wellstone"/);
  assert.match(html, /Touch the wellstone/);
  assert.equal((script.match(/colorName:/g) || []).length, 8);
  for (const branch of ["joy", "trust", "fear", "surprise", "sadness", "disgust", "anger", "anticipation"]) {
    assert.match(script, new RegExp(`\\b${branch}: \\{ name:`));
  }
  assert.equal((script.match(/scenario:/g) || []).length, 6);
  assert.match(script, /quizWellstone\.classList\.add\("attuned"\)/);
  assert.match(script, /Attunement complete/);
});

test("Eladria shares the editorial theme without loading the legacy page script", async () => {
  const html = await readFile(eladriaPath, "utf8");
  const theme = await readFile(new URL("../author-site/dist/eladria/eladria-theme.css", import.meta.url), "utf8");

  assert.match(html, /href="\.\.\/editorial\.css"/);
  assert.match(html, /href="\.\/eladria-theme\.css"/);
  assert.match(html, /class="site-nav"/);
  assert.match(html, /aria-current="page">Eladria/);
  assert.doesNotMatch(html, /src="\.\.\/script\.js"/);
  assert.match(html, /src="\.\/eladria\.js"/);
  assert.match(theme, /\.map-pin:hover/);
  assert.match(theme, /\.attunement-section/);
  assert.match(theme, /\.character-card/);
});

test("Eladria exposes the Mapwright Ruin of Nations atlas as Book Two", async () => {
  const [html, script, bookTwo] = await Promise.all([
    readFile(eladriaPath, "utf8"),
    readFile(eladriaScriptPath, "utf8"),
    readFile(new URL("../author-site/dist/eladria/mapwright-book2.js", import.meta.url), "utf8")
  ]);

  assert.match(html, /data-book-filter="book-2"/);
  assert.doesNotMatch(html, /data-book-filter="book-2"[^>]*disabled/);
  assert.match(html, /mapwright-book2\.js/);
  assert.match(bookTwo, /eladria-ruin-of-nations\.png/);
  assert.match(script, /map-pin-book-two/);
  assert.match(bookTwo, /"atlas": "The Ruin of Nations"/);
  assert.match(bookTwo, /"name": "Northcross"/);
  assert.match(bookTwo, /"name": "Havenbrook"/);
});

test("lore page contains published canon and no newsletter placeholder", async () => {
  const html = await readFile(lorePath, "utf8");

  assert.match(html, /href="https:\/\/www\.patreon\.com\/MichaelEidson"/);

  for (const term of ["Valorra", "Cognitia", "Sanctaria", "Trivera", "Wellstone", "The Raiment"]) {
    assert.match(html, new RegExp(term));
  }
  assert.match(html, /Safe for new readers/);
  assert.match(html, /Valorra[\s\S]*South and east of Trivera/);
  assert.match(html, /Cognitia[\s\S]*West of Trivera/);
  assert.match(html, /Sanctaria[\s\S]*North and east of Trivera/);
  assert.match(html, /Trivera[\s\S]*Between the three nations/);
  assert.match(html, /Dreamer's Oasis[\s\S]*Far northwest, beyond the Frostmyr/);
  assert.doesNotMatch(html, /Valorra<\/h3><p class="entry__sub">The north and east/);
  assert.doesNotMatch(html, /Sanctaria<\/h3><p class="entry__sub">The south/);
  assert.doesNotMatch(html, /newsletter|mailing list|subscribe/i);
});

const editorialStylesPath = new URL("../author-site/dist/editorial.css", import.meta.url);
const homeStylesPath = new URL("../author-site/dist/home.css", import.meta.url);
const siteThemeStylesPath = new URL("../author-site/dist/site-theme.css", import.meta.url);

test("editorial pages load the shared cinematic theme without the legacy script", async () => {
  const [home, lore, css] = await Promise.all([
    readFile(homePath, "utf8"),
    readFile(lorePath, "utf8"),
    readFile(editorialStylesPath, "utf8")
  ]);

  assert.match(home, /href="\.\/editorial\.css"/);
  assert.match(home, /href="\.\/home\.css"/);
  assert.match(lore, /href="\.\.\/editorial\.css"/);
  assert.match(lore, /href="\.\.\/site-theme\.css"/);
  // script.js expects legacy markup (#year, .nav-toggle) and throws without it.
  for (const html of [home, lore]) {
    assert.doesNotMatch(html, /script\.js/);
    assert.doesNotMatch(html, /styles\.css/);
    assert.match(html, /class="skip-link" href="#main"/);
    assert.match(html, /<main id="main">/);
  }
  assert.match(css, /\[hidden\] \{ display: none !important; \}/);
});

test("every class used by the editorial pages is defined in their stylesheets", async () => {
  const [home, lore, editorialCss, homeCss, siteThemeCss] = await Promise.all([
    readFile(homePath, "utf8"),
    readFile(lorePath, "utf8"),
    readFile(editorialStylesPath, "utf8"),
    readFile(homeStylesPath, "utf8"),
    readFile(siteThemeStylesPath, "utf8")
  ]);
  const css = `${editorialCss}\n${homeCss}\n${siteThemeCss}`;
  const used = new Set();
  for (const html of [home, lore]) {
    for (const [, list] of html.matchAll(/class="([^"]+)"/g)) {
      list.split(/\s+/).forEach((name) => used.add(name));
    }
  }
  // Modifiers that only exist to be selected by a parent rule.
  const allowed = new Set(["primary", "status"]);
  const missing = [...used].filter((name) => !allowed.has(name) && !css.includes(`.${name}`));
  assert.deepEqual(missing, []);
});
