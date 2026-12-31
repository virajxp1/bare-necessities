import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

// Check the exported tags that sharing crawlers receive.
// Next.js also exports non-indexable error documents; these are not share targets.
async function pages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) =>
    entry.isDirectory() ? (["404", "_not-found"].includes(entry.name) ? [] :
      pages(join(directory, entry.name))) :
      entry.name === "index.html" ? [join(directory, entry.name)] : []));
  return nested.flat();
}

function decode(value) {
  return value.replace(/&(amp|quot|apos|lt|gt|#x[\da-f]+|#\d+);/gi, (entity, code) => {
    const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };
    if (code in named) return named[code];
    return String.fromCodePoint(code.startsWith("#x") ?
      parseInt(code.slice(2), 16) : Number(code.slice(1)));
  });
}

for (const file of await pages("out")) {
  test(`${file} has page-specific sharing metadata`, async () => {
    const html = await readFile(file, "utf8");
    const tags = [...html.matchAll(/<(?:meta|link)\s[^>]*>/g)].map(([tag]) =>
      Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)]
        .map(([, key, value]) => [key, decode(value)])));
    const meta = (name) => tags.find((tag) => tag.property === name || tag.name === name)?.content;
    const title = decode(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? "");
    const description = meta("description");
    const canonical = tags.find((tag) => tag.rel === "canonical")?.href;
    assert.ok(title);
    assert.ok(description);
    assert.ok(canonical);
    assert.equal(meta("og:title"), title);
    assert.equal(meta("og:description"), description);
    assert.equal(meta("og:url"), canonical);
    assert.equal(meta("og:type"), "website");
    assert.equal(meta("twitter:card"), "summary");
    assert.equal(meta("twitter:title"), title);
    assert.equal(meta("twitter:description"), description);
    assert.equal(meta("og:image"), undefined);
    assert.equal(meta("twitter:image"), undefined);
  });
}
