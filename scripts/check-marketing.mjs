// Run from the repository root after a production build (Node 22.18+).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import ts from "typescript";
import sharp from "sharp";
import { featureGroups } from "../src/data/features.ts";
import { solutionAudiences } from "../src/data/solutions.ts";

const read = (file) => readFileSync(file, "utf8");
const locales = ["ar", "en"];
const root = ".next/server/app";
const unique = (values) => assert.equal(new Set(values).size, values.length, "Duplicate IDs");
const anchors = featureGroups.map((group) => group.anchor);
const cards = featureGroups.flatMap((group) => group.capabilities);
unique(featureGroups.map((group) => group.id));
unique([...anchors, ...cards.map((item) => item.id)]);
for (const audience of solutionAudiences) {
  for (const anchor of audience.relatedFeatureAnchors) assert(anchors.includes(anchor), anchor);
}

function keys(file) {
  const paths = new Set();
  function visit(node, path) {
    if (ts.isObjectLiteralExpression(node)) {
      for (const prop of node.properties) visit(prop.initializer, path + "." + prop.name.text);
    } else {
      assert(!paths.has(path), "Repeated translation " + path);
      paths.add(path);
    }
  }
  visit(ts.parseJsonText(file, read(file)).statements[0].expression, "");
  return [...paths].sort();
}
assert.deepEqual(...locales.map((locale) => keys("src/messages/" + locale + ".json")));

for (const locale of locales) {
  const messages = JSON.parse(read("src/messages/" + locale + ".json"));
  const page = read(root + "/" + locale + "/features.html");
  for (const item of [...featureGroups, ...cards]) {
    const id = item.anchor ?? item.id;
    assert(page.includes('id="' + id + '"'), id);
    for (const [field, key] of Object.entries(item)) {
      if (!field.endsWith("Key") || field.endsWith("ScreenshotKey") || field === "screenshotKey") continue;
      const text = key.split(".").reduce((o, k) => o?.[k], messages.Features);
      assert(typeof text === "string" && text.trim(), locale + " " + key);
    }
  }
  const media = read("src/lib/product-media.ts");
  const files = [...media.matchAll(/file: "([^"]+)", ar: (\[.*?\]), en: (\[.*?\])/g)];
  assert(files.length > 0, "No screenshot definitions found");
  for (const [, file, ar, en] of files) {
    const { width, height } = await sharp("public/images/screenshots/" + locale + "/" + file).metadata();
    assert.deepEqual([width, height], JSON.parse(locale === "ar" ? ar : en), file);
  }
  const faq = read(root + "/" + locale + "/faq.html");
  const schema = [...faq.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1])).find((data) => data["@type"] === "FAQPage");
  const questions = Object.values(messages.Faq.items);
  unique(schema.mainEntity.map((entry) => entry.name));
  assert.equal(schema.mainEntity.length, questions.length);
  for (const entry of schema.mainEntity) {
    assert(questions.some((q) => q.question === entry.name && q.answer === entry.acceptedAnswer.text), entry.name);
  }
}

const urls = [...read(root + "/sitemap.xml.body").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
unique(urls.map((url) => url.pathname));
if (!urls.length) console.warn("Set NEXT_PUBLIC_SITE_URL at build time for sitemap and link checks.");
const pages = new Map(urls.map((url) => [url.pathname, read(root + url.pathname + ".html")]));
let checked = 0;
for (const url of urls) {
  const html = pages.get(url.pathname);
  unique([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  assert(html.includes('rel="canonical" href="' + url.href + '"'), url.href);
  for (const lang of locales) assert(html.includes('hrefLang="' + lang + '"') || html.includes('hreflang="' + lang + '"'), url.href);
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const target = new URL(href, url);
    if (target.origin !== url.origin) continue;
    const dest = pages.get(target.pathname);
    assert(dest || existsSync("public" + target.pathname), url.pathname + " → " + href);
    if (target.hash) assert(dest?.includes('id="' + decodeURIComponent(target.hash.slice(1)) + '"'), href);
    checked++;
  }
}
console.log(featureGroups.length, "groups,", cards.length, "cards,", pages.size, "URLs,", checked, "internal links");
