export interface ProjectImages {
  hero: string;
  feature: string;
  [key: string]: string;
}

export interface ProjectProofScreen {
  image: string;
  label: string;
  title: string;
  caption: string;
  frame?: "desktop" | "mobile";
}

/** Landscape launch video shown below the case study hero. Paths are root-relative under public/. */
export interface ProjectVideo {
  src: string;
  poster: string;
  /** Length in whole seconds. */
  duration: number;
  /** Publication datetime for JSON-LD in ISO 8601 with a -03:00 offset. */
  uploadDate?: string;
}

export interface ProjectRelatedLink {
  href: string;
  label: string;
}

export type ProjectTrack =
  | "mvp_build"
  | "mvp_validation"
  | "workflow_automation"
  | "ai_systems"
  | "launch_site";

export type ProjectTrackGroup = "supporting_product_proof" | "mvp_and_validation" | "launch_sites";

export type ProjectDetailVariant = "product" | "workflow" | "launch_site";

/** Rendered copy can be translated without duplicating URLs, technologies, or assets. */
export type ProjectTranslation = Pick<Project, "title" | "description"> &
  Partial<
    Pick<
      Project,
      | "seoTitle"
      | "seoDescription"
      | "client"
      | "service"
      | "role"
      | "heroAlt"
      | "liveCtaLabel"
      | "liveStatusLabel"
      | "repositoryCtaLabel"
      | "video"
    >
  >;

export interface Project {
  slug: string;
  title: string;
  description: string;
  /** True when the project has a hand-built page instead of an MDX collection entry. */
  customPage?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  client: string;
  proofType: "client" | "founder" | "experiment";
  /** Reader-facing proof label when the standard client/independent labels are too broad. */
  cardLabel?: string;
  service: string;
  track: ProjectTrack;
  detailVariant: ProjectDetailVariant;
  category?: "product" | "marketing-site";
  year?: string;
  technologies: string[];
  liveUrl?: string;
  liveCtaLabel?: string;
  liveStatusLabel?: string;
  problem: string | string[];
  solution: string | string[];
  result: string | string[];
  heroAlt?: string;
  images: ProjectImages;
  // Optional fields for richer case studies (when available)
  role?: string;
  teamSize?: string;
  timeline?: string;
  constraints?: string[];
  outcomes?: string[]; // metrics or qualitative outcomes
  deliveryHighlights?: string[];
  proofIntro?: string;
  proofScreens?: ProjectProofScreen[];
  repository?: string;
  repositoryCtaLabel?: string;
  architectureImage?: string;
  relatedLinks?: ProjectRelatedLink[];
  video?: ProjectVideo;
}
