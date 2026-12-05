// Shared Tailwind class strings for the Modern Sans + Warm Gold system, used across Astro, MDX, and React.
// The /app-rescue and homepage (src/styles/home.css) design system is the reference these follow.

/** Page content box. Matches the header and footer rows so the edges line up. */
export const shellClass = "mx-auto w-full max-w-page px-6 md:px-12";

/** Page title (h1). */
export const pageTitleClass =
  "m-0 font-display text-[clamp(2.35rem,5vw,3.75rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-ink text-balance";

/** Title of a long-form article, which can run to several lines. */
export const articleTitleClass =
  "m-0 font-display text-[clamp(2rem,4.2vw,3.1rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink text-balance";

/** Section heading (h2). */
export const sectionHeadingClass =
  "m-0 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.03em] text-ink text-balance";

/** Card, row, and list item title. */
export const itemTitleClass =
  "m-0 font-display text-[clamp(1.1875rem,1.6vw,1.375rem)] font-bold leading-[1.3] tracking-[-0.015em] text-ink";

/** Lead paragraph under a page title. */
export const deckClass =
  "mb-0 max-w-[40rem] text-[clamp(1.0625rem,1.6vw,1.1875rem)] leading-[1.65] text-ink-muted text-pretty";

/** Small tracked uppercase label. Use sparingly. */
export const metaClass =
  "m-0 text-[0.8125rem] font-semibold uppercase leading-[1.3] tracking-[0.12em] text-ink-subtle";

/** Underline for text links on white: dark gold at rest, yellow on hover. */
export const underlineClass =
  "underline decoration-accent-ink decoration-2 underline-offset-[0.2em] hover:decoration-accent focus-visible:decoration-accent";

/** Solid ink button, the one primary action. */
export const buttonClass = () =>
  "inline-flex min-h-[3.15rem] items-center justify-center gap-2 rounded-lg bg-ink px-[1.625rem] py-3 text-center text-base font-semibold leading-[1.2] text-canvas no-underline transition-colors duration-150 ease-out-soft hover:bg-[#1f2937] focus-visible:bg-[#1f2937] disabled:opacity-60";

/** Header links, including the language switch in the interactive HUD. */
export const headerLinkClass =
  "relative inline-flex min-h-11 items-center whitespace-nowrap py-2 text-[0.96875rem] font-medium text-ink-muted no-underline transition-colors duration-150 hover:text-ink focus-visible:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:bg-accent-ink after:opacity-0 after:transition-opacity aria-[current=page]:after:opacity-100";

/** Underlined text link that sits beside a button. */
export const textLinkClass = `inline-flex min-h-11 items-center gap-[0.4rem] text-base font-medium text-ink ${underlineClass}`;

/** Screenshot used by case-study image plates. It sits on the canvas with no frame. */
export const imagePlateClass = "mx-0 mt-1 mb-0";
export const imagePlateImageClass = "block h-auto w-full";

/** Link row inside case-study copy. */
export const resourceLinksClass =
  "mt-5 flex flex-wrap gap-x-6 gap-y-[0.8rem] font-sans [&_a]:text-base! [&_a]:font-medium!";

/** Put on a title inside a link with `group`: the title takes the dark-gold/yellow underline on hover. */
export const titleHoverClass =
  "decoration-accent-ink decoration-2 underline-offset-[0.2em] group-hover:underline group-hover:decoration-accent group-focus-visible:underline group-focus-visible:decoration-accent";

/** A title shown as a heading drops its closing period; metadata keeps the original. */
export const headingText = (title: string) => title.replace(/\.$/, "");

// Clean light closing band. PageClosingCta and the callouts that end a page share these.
export const closingClass = "bg-surface-tint pt-20 pb-20 text-center text-ink lg:pt-28 lg:pb-28";
export const closingTitleClass =
  "m-0 font-display text-[clamp(1.9rem,3.6vw,2.75rem)] font-extrabold leading-[1.14] tracking-[-0.03em] text-ink text-balance";
export const closingBodyClass =
  "mx-auto mt-5 mb-0 max-w-[38rem] text-[1.0625rem] leading-[1.65] text-ink-muted text-balance";
export const closingActionsClass =
  "mt-8 flex items-center justify-center gap-x-6 gap-y-3 max-sm:flex-col max-sm:items-stretch";
export const closingButtonClass =
  "inline-flex min-h-[3.15rem] items-center justify-center rounded-lg bg-ink px-[1.625rem] py-3 text-base font-semibold text-canvas no-underline transition-colors hover:bg-[#1f2937] focus-visible:bg-[#1f2937]";
/** Dark gold reads clearly on light surfaces; warm gold highlights on hover. */
export const closingUnderlineClass =
  "underline decoration-accent-ink decoration-2 underline-offset-[0.2em] hover:decoration-accent focus-visible:decoration-accent";
export const closingLinkClass = `inline-flex min-h-11 items-center self-center text-base font-medium text-ink ${closingUnderlineClass}`;
