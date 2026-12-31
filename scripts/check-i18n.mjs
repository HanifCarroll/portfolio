import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "parse5";
import { atlasProblems, atlasSections } from "../src/data/atlas.ts";
import { dictionaries } from "../src/i18n/index.ts";
import { getPublicNotes } from "../src/lib/notes.ts";

const errors = [];

const pageInventory = ".astro/i18n-pages.json";
if (!existsSync(pageInventory) || !existsSync("dist/index.html")) {
  console.error("Build the site before running check:i18n.");
  process.exit(1);
}

const pages = new Map();
for (const pathname of JSON.parse(readFileSync(pageInventory, "utf8"))) {
  const route = `/${pathname}`.replace(/^\/+/, "/").replace(/\/?$/, "/");
  // Astro's directory build emits top-level error pages as status-code.html.
  const output = /^\/(404|500)\/$/.test(route)
    ? `${route.slice(1, -1)}.html`
    : `${route.slice(1)}index.html`;
  const file = join("dist", output);
  if (existsSync(join("public", output))) errors.push(`${route} is shadowed by public/${output}`);
  if (!existsSync(file)) {
    errors.push(`${route} has no generated HTML at ${file}`);
    continue;
  }
  pages.set(route, file);
}

function elements(node, test) {
  return [
    ...(test(node) ? [node] : []),
    ...(node.childNodes ?? []).flatMap((child) => elements(child, test)),
  ];
}
const attr = (node, name) => node?.attrs?.find((item) => item.name === name)?.value;
const meta = (doc, name, value) =>
  attr(
    elements(doc, (node) => node.tagName === "meta" && attr(node, name) === value)[0],
    "content",
  );
const title = (doc) => elements(doc, (node) => node.tagName === "title")[0]?.childNodes[0]?.value;

function* videoObjects(node) {
  if (!node || typeof node !== "object") return;
  const type = node["@type"];
  if (type === "VideoObject" || (Array.isArray(type) && type.includes("VideoObject"))) yield node;
  for (const child of Object.values(node)) yield* videoObjects(child);
}

const buenosAiresDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?-03:00$/;
let videosChecked = 0;
function checkVideoUploadDates(doc, path) {
  const scripts = elements(
    doc,
    (node) => node.tagName === "script" && attr(node, "type") === "application/ld+json",
  );
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.childNodes[0]?.value ?? "");
      for (const { uploadDate } of videoObjects(data)) {
        videosChecked++;
        if (
          typeof uploadDate !== "string" ||
          !buenosAiresDateTime.test(uploadDate) ||
          Number.isNaN(Date.parse(uploadDate))
        ) {
          errors.push(
            `${path} VideoObject.uploadDate needs an ISO 8601 datetime with -03:00; got ${JSON.stringify(uploadDate)}`,
          );
        }
      }
    } catch (error) {
      errors.push(`${path} has invalid JSON-LD: ${error.message}`);
    }
  }
}

for (const [route, file] of pages) {
  if (route.startsWith("/es/")) {
    errors.push(`${route} should not be generated (Spanish section is retired)`);
    continue;
  }
  const doc = parse(readFileSync(file, "utf8"));
  checkVideoUploadDates(doc, route);
  const [html] = elements(doc, (node) => node.tagName === "html");
  if (attr(html, "lang") !== "en") errors.push(`${route} needs html lang="en"`);
  if (meta(doc, "property", "og:locale") !== dictionaries.en.locale.openGraph) {
    errors.push(`${route} has the wrong og:locale`);
  }
  const alternates = elements(
    doc,
    (node) =>
      node.tagName === "link" && attr(node, "rel") === "alternate" && attr(node, "hreflang"),
  );
  if (alternates.length > 0) {
    errors.push(`${route} should not emit hreflang alternates`);
  }
  if (route !== "/404/") {
    const pageTitle = title(doc) ?? "";
    const pageDescription = meta(doc, "name", "description") ?? "";
    if (!pageTitle) errors.push(`${route} is missing a <title>`);
    if (pageTitle.length > 65) {
      errors.push(`${route} title is ${pageTitle.length} chars (max 65): ${pageTitle}`);
    }
    if (!pageDescription) errors.push(`${route} is missing a meta description`);
    if (pageDescription.length > 155) {
      errors.push(
        `${route} description is ${pageDescription.length} chars (max 155): ${pageDescription}`,
      );
    }
  }
}

// Verify Notes mobile contents menu matches the public notes list.
{
  const route = "/notes/";
  try {
    const notes = getPublicNotes("en");
    const doc = parse(readFileSync(pages.get(route), "utf8"));
    const text = (node) =>
      node.nodeName === "#text" ? node.value : (node.childNodes ?? []).map(text).join("");
    const [menu] = elements(doc, (node) => attr(node, "class") === "hc-notes-mobile-toc");
    const sectionTitles = menu
      ? elements(menu, (node) => node.tagName === "summary").map((node) => text(node).trim())
      : [];
    const entries = menu
      ? elements(menu, (node) => node.tagName === "a").map((node) => [
          attr(node, "href"),
          text(node).trim(),
        ])
      : [];
    if (
      JSON.stringify(sectionTitles) !== JSON.stringify(notes.map(({ title }) => title)) ||
      JSON.stringify(entries) !==
        JSON.stringify(
          notes.flatMap(({ entries }) => entries.map(({ id, title }) => [`#${id}`, title])),
        )
    ) {
      errors.push(`${route} has incorrect mobile contents titles or links`);
    }
  } catch (error) {
    errors.push(`${route}: ${error.message}`);
  }
}

// Verify Build Atlas catalog, menus, pagination, and prose links.
const atlasEntryPath = /^\/atlas\/[^/]+\/$/;
const atlasLinks = (node) =>
  elements(node, (el) => el.tagName === "a" && atlasEntryPath.test(attr(el, "href")));
const atlasProseLinks = (node) =>
  elements(node, (el) => attr(el, "class")?.split(/\s+/).includes("atlas-prose")).flatMap((prose) =>
    elements(prose, (el) => el.tagName === "a" && attr(el, "href")),
  );
const hrefs = (links) => links.map((link) => attr(link, "href"));
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const atlasPaths = [...pages.keys()].filter(
  (path) => path.startsWith("/atlas/") && atlasEntryPath.test(path),
);
const atlasDocument = (path) => parse(readFileSync(pages.get(path), "utf8"));

{
  const indexPath = "/atlas/";
  const index = atlasDocument(indexPath);
  const entries = atlasSections.flatMap(({ id }) =>
    elements(index, (el) => el.tagName === "section" && attr(el, "id") === id).flatMap(atlasLinks),
  );
  const order = hrefs(entries);
  const { atlas } = dictionaries.en;
  if (!sameList([...order].sort(), [...atlasPaths].sort())) {
    errors.push(`${indexPath} has incorrect catalog entries`);
  }
  const problemLinks = elements(
    index,
    (el) => attr(el, "aria-labelledby") === "problems-title",
  ).flatMap(atlasLinks);
  if (
    !sameList(
      hrefs(problemLinks),
      atlasProblems.flatMap(({ entries }) => entries.map((id) => `/atlas/${id}/`)),
    )
  ) {
    errors.push(`${indexPath} has incorrect problem links`);
  }
  for (const page of [indexPath, ...atlasPaths]) {
    if (!pages.has(page)) continue;
    const doc = page === indexPath ? index : atlasDocument(page);
    const menus = elements(doc, (el) => attr(el, "data-atlas-nav-root") !== undefined);
    if (menus.length !== 2) errors.push(`${page} needs a desktop and mobile Atlas menu`);
    for (const menu of menus) {
      const links = atlasLinks(menu);
      const current = links.filter((link) => attr(link, "aria-current") === "page");
      const [input] = elements(menu, (el) => el.tagName === "input");
      if (
        !sameList(hrefs(links), order) ||
        !sameList(hrefs(current), page === indexPath ? [] : [page]) ||
        attr(input, "placeholder") !== atlas.searchPlaceholder
      ) {
        errors.push(`${page} has incorrect Atlas navigation or search copy`);
      }
    }
    if (page === indexPath) continue;
    const [article] = elements(doc, (el) => el.tagName === "article");
    if (!article) {
      errors.push(`${page} needs an Atlas article`);
      continue;
    }
    const pagination = elements(
      article,
      (el) => el.tagName === "nav" && attr(el, "aria-label") === atlas.paginationLabel,
    ).flatMap(atlasLinks);
    const position = order.indexOf(page);
    if (
      !sameList(hrefs(pagination), [order[position - 1], order[position + 1]].filter(Boolean)) ||
      attr(article, "data-atlas-copy") !== atlas.copy ||
      attr(article, "data-atlas-copied") !== atlas.copied
    ) {
      errors.push(`${page} has incorrect Atlas pagination or copy-button labels`);
    }
    const proseLinks = atlasProseLinks(article);
    for (const link of proseLinks.filter((el) => atlasEntryPath.test(attr(el, "href")))) {
      const path = attr(link, "href");
      if (!pages.has(path)) errors.push(`${page} has a broken Atlas article link: ${path}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Site check: ${pages.size} English pages verified; no Spanish pages or hreflang emitted.`,
);
console.log(`JSON-LD: ${videosChecked} VideoObject upload dates use -03:00.`);
