import { getCollection, type CollectionEntry } from "astro:content";
import { guideGroups, guideTools } from "../data/guide";
import type { Locale } from "../i18n";

type GuideEntry = CollectionEntry<"guide">;

export interface GuideTopic {
  slug: string;
  entry: GuideEntry;
  title: string;
  summary: string;
  tools: string[];
  href: string;
  hreflang?: "en";
}

export async function getGuideCatalog(_locale: Locale = "en"): Promise<GuideTopic[]> {
  const entries = await getCollection("guide");
  return entries
    .sort((a, b) => a.data.title.localeCompare(b.data.title))
    .map((entry) => {
      const slug = entry.id;
      return {
        slug,
        entry,
        title: entry.data.title,
        summary: entry.data.summary,
        tools: guideTools(entry.body, "en"),
        href: `/guide/${slug}/`,
      };
    });
}

export async function getGuideStaticPaths(_locale: Locale = "en") {
  const groupOrder = guideGroups.map(({ id }) => id);
  const catalog = (await getGuideCatalog("en")).sort(
    (a, b) => groupOrder.indexOf(a.entry.data.group) - groupOrder.indexOf(b.entry.data.group),
  );
  return catalog.map((topic, index) => ({
    params: { slug: topic.slug },
    props: { topic, prev: catalog[index - 1], next: catalog[index + 1] },
  }));
}
