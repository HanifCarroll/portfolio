import { en } from "./en.ts";

export const dictionaries = { en };
export type Locale = "en";

export const getLocale = (_value?: unknown): Locale => "en";
export const getDictionary = (_value?: unknown) => en;

export const collectionRoutes = {
  "case-studies": "projects",
  blog: "blog",
  atlas: "atlas",
  guide: "guide",
} as const;

export function englishPath(pathname: string): string {
  const unprefixed = pathname.replace(/^\/es(?=\/|$)/, "") || "/";
  return unprefixed.endsWith("/") ? unprefixed : `${unprefixed}/`;
}

export function localizedPath(pathname: string, _locale: Locale = "en"): string {
  return englishPath(pathname);
}
