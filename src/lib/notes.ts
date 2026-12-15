import sections, { noteEntryId } from "../data/notes.ts";
import type { Locale } from "../i18n/index.ts";

export function getPublicNotes(_locale: Locale = "en") {
  return sections
    .filter(({ slug }) => !["systems-and-attention", "health-and-training"].includes(slug))
    .map(({ slug, title, entries }) => {
      const visibleEntries = entries
        .filter((entry) => !("hidden" in entry && entry.hidden))
        .map((entry) => {
          const id = noteEntryId(slug, entry);
          return { id, title: entry.title, body: entry.body };
        });
      return { slug, title, entries: visibleEntries };
    });
}
