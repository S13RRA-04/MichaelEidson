import { readFile } from "node:fs/promises";

const host = "michaeleidson.com";
const key = "57b227d114f04940a8db55c2b518b3fa";
const keyLocation = `https://${host}/${key}.txt`;
const sitemapPath = new URL("../author-site/dist/sitemap.xml", import.meta.url);
const sitemap = await readFile(sitemapPath, "utf8");
const urlList = [...sitemap.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map((match) => match[1]);

if (urlList.length === 0 || urlList.some((url) => new URL(url).hostname !== host)) {
  throw new Error("Sitemap contains no valid URLs or includes a different host.");
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation, urlList })
});

if (!response.ok) {
  throw new Error(`IndexNow submission failed with HTTP ${response.status}: ${await response.text()}`);
}

console.log(`IndexNow accepted ${urlList.length} canonical URLs.`);
