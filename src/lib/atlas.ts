import { getCollection } from "astro:content";
import { atlasProblems, atlasSections, atlasTools } from "../data/atlas";
import type { Locale } from "../i18n";

export const getAtlasSections = (_locale: Locale = "en") => atlasSections;

export async function getAtlasCatalog(_locale: Locale = "en") {
  const collection = await getCollection("atlas");
  const entries = collection
    .map((entry) => {
      const id = entry.id;
      const href = `/atlas/${id}/`;
      const { title, summary } = entry.data;
      if (!title.trim() || !summary.trim()) {
        throw new Error(`Atlas copy is missing title or summary for ${id}`);
      }
      return {
        id,
        entry,
        href,
        title,
        linkTitle: title,
        summary,
        tools: atlasTools(entry.body),
        hreflang: undefined as "en" | undefined,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  const catalog = new Map(entries.map((entry) => [entry.id, entry]));
  const problems = atlasProblems.map((problem) => ({
    title: problem.title,
    entries: problem.entries.map((id) => {
      const item = catalog.get(id);
      if (!item) throw new Error(`Unknown Build Atlas entry in atlasProblems: ${id}`);
      return item;
    }),
  }));

  return {
    sections: atlasSections.map((section) => ({
      ...section,
      entries: entries.filter(({ entry }) => entry.data.section === section.id),
    })),
    problems,
  };
}

export type AtlasTopic = Awaited<
  ReturnType<typeof getAtlasCatalog>
>["sections"][number]["entries"][number];

export async function getAtlasStaticPaths(_locale: Locale = "en") {
  const { sections } = await getAtlasCatalog("en");
  const entries = sections.flatMap(({ entries }) => entries);
  return entries.map((topic, index) => ({
    params: { slug: topic.id },
    props: { topic, prev: entries[index - 1], next: entries[index + 1] },
  }));
}
