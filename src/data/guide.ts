import type { Locale } from "../i18n/index.ts";

// Business tools guide groups, in the order an owner meets them. Each group is a goal, not a product category.
export const guideGroups = [
  {
    id: "get-found",
    title: "Get found and win customers",
    description: "Tools for appearing in search results and letting customers book or buy.",
  },
  {
    id: "get-paid",
    title: "Get paid and keep the books",
    description:
      "Tools for taking payments, sending invoices, and tracking what you earn and spend.",
  },
  {
    id: "day-to-day",
    title: "Run the day to day",
    description: "Tools for customers, orders, files, and the team.",
  },
  {
    id: "save-time",
    title: "Save time",
    description: "Ways to have your apps copy and update information instead of your team.",
  },
  {
    id: "stay-safe",
    title: "Stay safe",
    description: "Steps that protect your accounts and make sure the business owns them.",
  },
  {
    id: "concepts",
    title: "Words worth knowing",
    description: "Short explanations of terms you’ll hear when you buy software.",
  },
] as const;

const guideGroupsEs: Record<
  (typeof guideGroups)[number]["id"],
  { title: string; description: string }
> = {
  "get-found": {
    title: "Cómo aparecer en búsquedas y conseguir clientes",
    description:
      "Herramientas para aparecer en los resultados de búsqueda y para que tus clientes puedan reservar o comprar.",
  },
  "get-paid": {
    title: "Cómo cobrar y llevar las cuentas",
    description:
      "Herramientas para cobrar, enviar facturas y registrar cuánto ganás y cuánto gastás.",
  },
  "day-to-day": {
    title: "Cómo organizar el día a día",
    description: "Herramientas para gestionar clientes, pedidos, archivos y el trabajo del equipo.",
  },
  "save-time": {
    title: "Cómo ahorrar tiempo",
    description:
      "Formas de copiar y actualizar datos de manera automática en tus aplicaciones, sin que tu equipo tenga que hacerlo.",
  },
  "stay-safe": {
    title: "Cómo proteger tus cuentas",
    description: "Pasos para proteger tus cuentas y asegurarte de que estén a nombre del negocio.",
  },
  concepts: {
    title: "Conceptos útiles",
    description: "Explicaciones breves de términos que vas a escuchar cuando compres software.",
  },
};

export const getGuideGroups = (locale: Locale) =>
  locale === "es" ? guideGroups.map(({ id }) => ({ id, ...guideGroupsEs[id] })) : guideGroups;

export const guideSections = {
  "what-it-is": { en: "What it is", es: "Qué es" },
  "when-you-need-it": { en: "When you need it", es: "Cuándo lo necesitás" },
  "popular-choices": { en: "Popular choices", es: "Opciones populares" },
  "what-to-watch-for": { en: "What to watch for", es: "Qué revisar" },
  "what-i-can-help-with": { en: "What I can help with", es: "En qué puedo ayudarte" },
  sources: { en: "Sources", es: "Fuentes" },
};

export const guideCopy = {
  en: {
    title: "Business tools guide",
    seoTitle: "Business tools guide for small businesses | Hanif Carroll",
    description:
      "Plain explanations of small-business tools, from booking and payments to passwords. Find your problem, compare options, and see what to watch for.",
    intro:
      "For owners of small businesses who want to know which tools they need and what to watch for. Find your problem in the list below, or browse the tools by what you want to do.",
    findProblem: "Find your problem",
    searchLabel: "Search problems or tools",
    searchPlaceholder: "Search problems or tools…",
    clearSearch: "Clear",
    allProblems: "All",
    browseByGoal: "Browse by goal",
    filterByGoal: "Filter problems by goal",
    noResults: "No matching problems or topics. Try another word, or tell me what’s going on.",
    onThisPage: "In this guide",
    or: " or ",
    contactBefore: "Don’t see yours? ",
    contactLink: "Tell me about a problem in your business",
    contactAfter: ", and I’ll suggest the simplest fix.",
    problems: "Problems this solves",
    spreadsheetBefore: "Outgrowing spreadsheets? ",
    spreadsheetLink: "Read when a growing business needs an internal tool",
    spreadsheetAfter: ".",
    allTopics: "All topics in the guide",
    pagination: "Previous and next entries",
    previous: "← Previous",
    next: "Next →",
    fallback: "",
  },
  es: {
    title: "Guía de herramientas para negocios",
    seoTitle: "Guía de herramientas para negocios chicos | Hanif Carroll",
    description:
      "Explicaciones simples de herramientas para negocios chicos, de turnos y cobros a contraseñas. Buscá tu problema, compará opciones y mirá qué revisar.",
    intro:
      "Para dueños de negocios chicos que quieren saber qué herramientas necesitan y qué revisar. Buscá tu problema en la lista de abajo o mirá las herramientas según lo que quieras hacer.",
    findProblem: "Buscá tu problema",
    searchLabel: "Buscar problemas o herramientas",
    searchPlaceholder: "Buscá un problema o herramienta…",
    clearSearch: "Limpiar",
    allProblems: "Todos",
    browseByGoal: "Explorá según tu objetivo",
    filterByGoal: "Filtrar problemas por objetivo",
    noResults:
      "No encontré problemas ni temas que coincidan. Probá con otra palabra o contame qué pasa.",
    onThisPage: "En esta guía",
    or: " o ",
    contactBefore: "¿No encontrás tu problema? ",
    contactLink: "Contame sobre un problema en tu negocio",
    contactAfter: " y te propongo la solución más simple.",
    problems: "Problemas que resuelve",
    spreadsheetBefore: "¿Las planillas ya te quedaron chicas? ",
    spreadsheetLink: "Leé cuándo un negocio en crecimiento necesita una herramienta interna",
    spreadsheetAfter: ".",
    allTopics: "Todos los temas de la guía",
    pagination: "Tema anterior y tema siguiente",
    previous: "← Anterior",
    next: "Siguiente →",
    fallback: " (en inglés)",
  },
};

/** Tool names are the bold labels in an entry's "Popular choices" list. */
export const guideTools = (body = "", locale: Locale = "en") =>
  [
    ...(
      body.split(`## ${guideSections["popular-choices"][locale]}`)[1]?.split("\n## ")[0] ?? ""
    ).matchAll(/^- \*\*(.+?)\*\*/gm),
  ].map((match) => match[1]);
