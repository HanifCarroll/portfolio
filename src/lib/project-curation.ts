export type ProjectAudience = "agencies" | "startups" | "small-businesses";

// These groups control archive discovery without changing any direct routes.
export const PROJECT_ARCHIVE_GROUPS = [
  {
    id: "client-product-work",
    slugs: ["genrupt", "palabruno", "callout-flows", "mucho-hangouts"],
  },
  {
    id: "products-systems",
    slugs: [
      "casamo",
      "ba-eventos",
      "neden",
      "process-scribe",
      "switchboard",
      "product-usage-scoring-routing",
    ],
  },
  {
    id: "small-business-work",
    slugs: [
      "desarmadero-la-torre",
      "online-store-conversion-review",
      "casa-elaria",
      "sales-funnel-solo-coach",
    ],
  },
] as const;

export const PROJECT_ARCHIVE_COMPACT_GROUPS = [
  {
    id: "developer-ai-tools",
    slugs: [
      "codex-telegram-bridge",
      "agent-recall",
      "one-tuesday",
      "acquire",
      "vox-prismatic",
      "apartment-finder",
    ],
  },
  {
    id: "concepts-earlier-sites",
    slugs: [
      "tidal-spa-concierge",
      "riowell",
      "language-exchange",
      "maximo-interiorismo",
      "redwriter-comics",
    ],
  },
] as const;

export const PROJECT_AUDIENCES: Record<string, readonly ProjectAudience[]> = {
  genrupt: ["agencies", "startups"],
  palabruno: ["agencies", "startups"],
  "callout-flows": ["agencies", "startups"],
  "mucho-hangouts": ["agencies", "startups"],
  casamo: ["startups", "agencies"],
  "ba-eventos": ["startups", "agencies"],
  neden: ["startups"],
  "process-scribe": ["startups", "agencies"],
  switchboard: ["startups", "agencies"],
  "product-usage-scoring-routing": ["startups"],
  "desarmadero-la-torre": ["small-businesses"],
  "online-store-conversion-review": ["small-businesses", "agencies"],
  "casa-elaria": ["small-businesses"],
  "sales-funnel-solo-coach": ["small-businesses"],
  "codex-telegram-bridge": ["startups", "agencies"],
  "agent-recall": ["startups"],
  "one-tuesday": ["small-businesses", "startups"],
  acquire: ["startups", "small-businesses"],
  "vox-prismatic": ["startups", "small-businesses"],
  "apartment-finder": ["startups"],
  "tidal-spa-concierge": ["small-businesses", "agencies"],
  riowell: ["small-businesses", "agencies"],
  "language-exchange": ["startups"],
  "maximo-interiorismo": ["small-businesses", "agencies"],
  "redwriter-comics": ["small-businesses"],
};

export const DELISTED_PROJECT_SLUGS = ["linkedin-tools", "job-application-assistant"] as const;

// The detailed prototype is reached from the combined client story rather than
// appearing as a second client on the archive.
export const NESTED_PROJECT_SLUGS = ["desarmadero-operations-prototype"] as const;
