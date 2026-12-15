import { getCollection } from "astro:content";
import type { Locale } from "../i18n";

export type BlogAudience = "small-businesses" | "agencies" | "startups";

export async function getPublishedBlogPosts() {
  return (await getCollection("blog", ({ data }) => !data.hidden)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export async function getBlogCatalog(_locale: Locale = "en") {
  const posts = await getPublishedBlogPosts();
  return posts.map((entry) => {
    const slug = entry.id;
    const href = `/blog/${slug}/`;
    const { title, description } = entry.data;
    return { slug, entry, href, fallback: false, title, description };
  });
}

export async function getBlogStaticPaths(_locale: Locale = "en") {
  return (await getBlogCatalog("en")).map(({ slug, entry }) => ({
    params: { slug },
    props: { entry, slug },
  }));
}
