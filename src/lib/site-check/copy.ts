import type { CheckId, CheckStatus, SiteAnalysis, SiteCheckItemAnalysis } from "./analyzer.ts";

export type SiteCheckLocale = "en" | "es";

export interface FormattedCheckItem {
  id: CheckId;
  status: CheckStatus;
  statusLabel: string;
  label: string;
  finding: string;
  fix: string;
}

export interface SiteCheckReport {
  finalUrl: string;
  host: string;
  passCount: number;
  warnCount: number;
  failCount: number;
  totalChecks: number;
  summaryHeadline: string;
  summaryBody: string;
  preview: SiteAnalysis["preview"];
  topFixes: Array<{ id: CheckId; label: string; fix: string; status: CheckStatus }>;
  checks: FormattedCheckItem[];
}

function formatSignals(signals: string[], locale: SiteCheckLocale): string {
  const labels: Record<string, { en: string; es: string }> = {
    email: { en: "direct email link", es: "enlace de correo" },
    phone: { en: "tap-to-call phone link", es: "enlace de teléfono" },
    whatsapp: { en: "WhatsApp link", es: "enlace de WhatsApp" },
    booking: { en: "booking link", es: "enlace de reservas" },
    form: { en: "on-page form", es: "formulario en la página" },
    contact_link: { en: "contact page link", es: "enlace a la página de contacto" },
  };
  return signals.map((s) => labels[s]?.[locale] ?? s).join(", ");
}

function formatCheck(item: SiteCheckItemAnalysis, locale: SiteCheckLocale): FormattedCheckItem {
  const isEs = locale === "es";
  const statusLabel =
    item.status === "pass"
      ? isEs
        ? "Bien"
        : "Good"
      : item.status === "warn"
        ? isEs
          ? "Para mejorar"
          : "Needs attention"
        : isEs
          ? "Falta corregir"
          : "Fix first";

  const m = item.metrics;

  switch (item.id) {
    case "crawler_access": {
      const noindex = Boolean(m.noindex);
      const googleBlocked = Boolean(m.googleBlocked);
      const blockedBots = Array.isArray(m.aiCrawlersBlocked) ? m.aiCrawlersBlocked : [];
      if (noindex || googleBlocked) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Acceso para Google y ChatGPT" : "Google and ChatGPT access",
          finding: noindex
            ? isEs
              ? "Esta página tiene una etiqueta noindex, así que Google tiene instrucciones de no mostrarla en los resultados."
              : "This page has a noindex directive telling Google not to show it in search results."
            : isEs
              ? "El archivo robots.txt bloquea a Googlebot en esta dirección."
              : "Your robots.txt file blocks Googlebot from reading this address.",
          fix: isEs
            ? "Sacá la etiqueta noindex y permití a Googlebot y OAI-SearchBot en robots.txt si querés que esta página aparezca en búsquedas."
            : "Remove the noindex directive and allow Googlebot and OAI-SearchBot in robots.txt if you want this page to appear in search.",
        };
      }
      if (blockedBots.length > 0) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Acceso para Google y ChatGPT" : "Google and ChatGPT access",
          finding: isEs
            ? `Google puede leer esta página, pero robots.txt bloquea a: ${blockedBots.join(", ")}.`
            : `Google can read this page, but robots.txt blocks: ${blockedBots.join(", ")}.`,
          fix: isEs
            ? "Si querés que ChatGPT o Perplexity citen tu sitio cuando alguien busca tus servicios, permití OAI-SearchBot y ChatGPT-User en robots.txt."
            : "If you want ChatGPT or Perplexity to cite your business in search answers, allow OAI-SearchBot and ChatGPT-User in robots.txt.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Acceso para Google y ChatGPT" : "Google and ChatGPT access",
        finding: isEs
          ? "Ni noindex ni robots.txt bloquean a Google ni a los buscadores de IA en esta página."
          : "Neither noindex nor robots.txt blocks Google or AI search crawlers on this page.",
        fix: "",
      };
    }

    case "title_and_snippet": {
      const hasTitle = Boolean(m.hasTitle);
      const titleLength = Number(m.titleLength ?? 0);
      const titleGeneric = Boolean(m.titleGeneric);
      const hasDescription = Boolean(m.hasDescription);
      const descriptionLength = Number(m.descriptionLength ?? 0);
      if (!hasTitle || titleGeneric) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Título y descripción en Google" : "Page title and search description",
          finding: !hasTitle
            ? isEs
              ? "Falta la etiqueta <title>, que es el enlace principal que aparece en Google."
              : "This page has no <title> tag, which is the main blue link people see on Google."
            : isEs
              ? `El título de la página es demasiado corto o genérico (${titleLength} caracteres) y no dice qué ofrecés.`
              : `Your page title is too short or generic (${titleLength} characters) and does not explain what you offer.`,
          fix: isEs
            ? "Escribí un título claro de 45 a 60 caracteres con tu servicio principal, tu ciudad o público y el nombre de tu negocio."
            : "Write a clear 45 to 60 character title naming your main service, who or where you serve, and your business name.",
        };
      }
      const titleTooLong = titleLength > 68;
      const descMissingOrShort = !hasDescription || descriptionLength < 40;
      const descTooLong = descriptionLength > 165;
      if (titleTooLong || descMissingOrShort || descTooLong) {
        if (titleTooLong && (descMissingOrShort || descTooLong)) {
          return {
            id: item.id,
            status: item.status,
            statusLabel,
            label: isEs ? "Título y descripción en Google" : "Page title and search description",
            finding: isEs
              ? `El título tiene ${titleLength} caracteres (Google suele cortarlo después de 60) y la meta descripción ${!hasDescription ? "falta" : descTooLong ? `tiene ${descriptionLength} caracteres` : `es muy corta (${descriptionLength} caracteres)`}.`
              : `Your page title is ${titleLength} characters (Google often cuts titles past 60) and your meta description ${!hasDescription ? "is missing" : descTooLong ? `is ${descriptionLength} characters` : `is very short (${descriptionLength} characters)`}.`,
            fix: isEs
              ? "Acortá el título a entre 45 y 60 caracteres y escribí una meta descripción clara de 120 a 155 caracteres que diga qué hacés, para quién y cuál es el primer paso."
              : "Shorten the page title to 45 to 60 characters and write a clear 120 to 155 character meta description explaining what you do, who it is for, and the first step.",
          };
        }
        if (titleTooLong) {
          return {
            id: item.id,
            status: item.status,
            statusLabel,
            label: isEs ? "Título y descripción en Google" : "Page title and search description",
            finding: isEs
              ? `El título tiene ${titleLength} caracteres y Google probablemente lo corte en los resultados.`
              : `Your page title is ${titleLength} characters, so Google will likely cut off the end.`,
            fix: isEs
              ? "Acortá el título de la página a entre 45 y 60 caracteres, poniendo primero tu servicio principal y al final el nombre de tu negocio."
              : "Shorten the page title to 45 to 60 characters, putting your main service first and your business name at the end.",
          };
        }
        if (descTooLong) {
          return {
            id: item.id,
            status: item.status,
            statusLabel,
            label: isEs ? "Título y descripción en Google" : "Page title and search description",
            finding: isEs
              ? `La meta descripción tiene ${descriptionLength} caracteres y Google probablemente la corte en los resultados.`
              : `Your meta description is ${descriptionLength} characters, so Google will likely cut off the end.`,
            fix: isEs
              ? "Acortá la meta descripción a entre 120 y 155 caracteres para que el resumen completo entre en Google."
              : "Tighten the meta description to 120 to 155 characters so the full summary fits in Google results.",
          };
        }
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Título y descripción en Google" : "Page title and search description",
          finding: !hasDescription
            ? isEs
              ? "Tenés un buen título, pero falta la meta descripción, así que Google inventa un fragmento al azar."
              : "You have a usable page title, but the meta description is missing, so Google pulls a random snippet from the page."
            : isEs
              ? `La meta descripción es muy corta (${descriptionLength} caracteres).`
              : `Your meta description is very short (${descriptionLength} characters).`,
          fix: isEs
            ? "Agregá una descripción en una o dos frases claras (120 a 155 caracteres) que diga qué resolvés y cuál es el primer paso."
            : "Add a clear 120 to 155 character meta description explaining what you do, who it is for, and the first step.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Título y descripción en Google" : "Page title and search description",
        finding: isEs
          ? `Título (${titleLength} caracteres) y meta descripción (${descriptionLength} caracteres) presentes y descriptivos.`
          : `Both your page title (${titleLength} characters) and meta description (${descriptionLength} characters) are present and descriptive.`,
        fix: "",
      };
    }

    case "five_second_headline": {
      const h1Count = Number(m.h1Count ?? 0);
      const h1WordCount = Number(m.h1WordCount ?? 0);
      const h1Generic = Boolean(m.h1Generic);
      if (h1Count === 0) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs
            ? "Titular principal (prueba de 5 segundos)"
            : "Main headline (5-second test)",
          finding: isEs
            ? "No encontramos un titular principal <h1> en la página."
            : "No main <h1> headline appeared in the page HTML.",
          fix: isEs
            ? "Agregá un único <h1> visible arriba de todo que diga en palabras simples qué hacés y para quién."
            : "Add one clear <h1> near the top of the page stating what you do and who you help in plain words.",
        };
      }
      if (h1Generic || h1Count > 2) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs
            ? "Titular principal (prueba de 5 segundos)"
            : "Main headline (5-second test)",
          finding: h1Generic
            ? isEs
              ? `El titular principal tiene solo ${h1WordCount} palabras o es un saludo genérico, así que alguien nuevo no entiende de inmediato qué hacés.`
              : `Your main headline is only ${h1WordCount} words or uses a generic greeting, so a first-time visitor cannot tell what you offer in 5 seconds.`
            : isEs
              ? `La página tiene ${h1Count} etiquetas <h1>, lo que diluye cuál es el mensaje principal.`
              : `This page uses ${h1Count} separate <h1> tags, which makes the main topic less clear.`,
          fix: isEs
            ? "Usá un solo <h1> concreto con esta estructura: qué ofrecés + para quién + qué resultado concreto consigue."
            : "Use one specific <h1> covering what you offer, who it is for, and the concrete outcome.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Titular principal (prueba de 5 segundos)" : "Main headline (5-second test)",
        finding: isEs
          ? `Titular principal claro (${h1WordCount} palabras) que Google y ChatGPT leen como tema central.`
          : `Clear main headline (${h1WordCount} words) that tells both visitors and search engines what the page is about.`,
        fix: "",
      };
    }

    case "readable_text": {
      const wordCount = Number(m.wordCount ?? 0);
      const imageCount = Number(m.imageCount ?? 0);
      const missingAltCount = Number(m.missingAltCount ?? 0);
      if (wordCount < 100) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Texto legible frente a imágenes" : "Readable text vs. images",
          finding: isEs
            ? `El HTML inicial solo contiene unas ${wordCount} palabras legibles. Eso pasa cuando el texto está dentro de imágenes o cuando la página depende por completo de JavaScript para cargar.`
            : `The initial HTML only contains about ${wordCount} readable words. This usually happens when key copy sits inside images or loads only after heavy client-side JavaScript.`,
          fix: isEs
            ? "Escribí tus servicios, tu zona de trabajo, precios de referencia y preguntas frecuentes como texto real en la página, no solo en gráficos o PDF."
            : "Write your services, service area, starting prices, and common questions as real page text instead of locking them inside images or PDFs.",
        };
      }
      if (wordCount < 220 || missingAltCount > 0) {
        const altNote =
          missingAltCount > 0
            ? isEs
              ? ` Además, ${missingAltCount} de ${imageCount} imágenes no tienen texto alternativo (alt).`
              : ` Also, ${missingAltCount} of ${imageCount} images are missing alt text.`
            : "";
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Texto legible frente a imágenes" : "Readable text vs. images",
          finding: isEs
            ? `Encontramos unas ${wordCount} palabras legibles.${altNote}`
            : `Found about ${wordCount} readable words.${altNote}`,
          fix: isEs
            ? "Sumá párrafos cortos con tus servicios concretos y preguntas de clientes, y agregá texto alternativo descriptivo a tus imágenes importantes."
            : "Add short plain-text sections covering your specific services and customer questions, and add descriptive alt text to key images.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Texto legible frente a imágenes" : "Readable text vs. images",
        finding: isEs
          ? `La página entrega unas ${wordCount} palabras de texto real que los buscadores y la IA pueden leer sin adivinar.`
          : `The page delivers about ${wordCount} words of real text that Google and AI assistants can read directly.`,
        fix: "",
      };
    }

    case "structured_info": {
      const h2Count = Number(m.h2Count ?? 0);
      const schemaTypes = Array.isArray(m.schemaTypes) ? m.schemaTypes : [];
      if (item.status === "fail") {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Estructura y datos del negocio" : "Page structure and business info",
          finding: isEs
            ? "No encontramos subtítulos <h2> claros ni datos estructurados JSON-LD del negocio."
            : "No clear <h2> section headings and no structured JSON-LD business data appeared on this page.",
          fix: isEs
            ? "Dividí la página en secciones con subtítulos claros (Servicios, Cómo trabajo, Preguntas frecuentes) y agregá datos básicos de LocalBusiness u Organization."
            : "Break the page into clear <h2> sections (Services, How it works, Common questions) and add basic LocalBusiness or Organization JSON-LD.",
        };
      }
      if (item.status === "warn") {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Estructura y datos del negocio" : "Page structure and business info",
          finding:
            schemaTypes.length === 0
              ? isEs
                ? `La página tiene ${h2Count} subtítulos <h2>, pero no tiene datos estructurados JSON-LD que identifiquen al negocio.`
                : `The page has ${h2Count} section headings, but no JSON-LD structured data identifying your business.`
              : isEs
                ? `Encontramos datos estructurados (${schemaTypes.join(", ")}), pero menos de 2 subtítulos <h2> para ordenar el contenido.`
                : `Found structured data (${schemaTypes.join(", ")}), but fewer than 2 <h2> section headings to organize the page.`,
          fix:
            schemaTypes.length === 0
              ? isEs
                ? "Agregá un bloque JSON-LD de LocalBusiness, Person u Organization con nombre, descripción, zona y contacto."
                : "Add a small JSON-LD block (LocalBusiness, Person, or Organization) listing your name, services, location, and contact details."
              : isEs
                ? "Sumá subtítulos <h2> claros para cada servicio y para las preguntas que más hacen tus clientes."
                : "Add clear <h2> headings for each service and the questions customers ask most often.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Estructura y datos del negocio" : "Page structure and business info",
        finding: isEs
          ? `Buena estructura: ${h2Count} subtítulos <h2> y datos estructurados (${schemaTypes.join(", ")}).`
          : `Solid structure: ${h2Count} section headings and structured data (${schemaTypes.join(", ")}).`,
        fix: "",
      };
    }

    case "mobile_and_https": {
      const https = Boolean(m.https);
      const hasViewport = Boolean(m.hasViewport);
      const hasCanonical = Boolean(m.hasCanonical);
      if (!https || !hasViewport) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Celular y seguridad (HTTPS)" : "Mobile setup and HTTPS",
          finding: !https
            ? isEs
              ? "La dirección final abrió por HTTP sin cifrado en lugar de HTTPS."
              : "The final address loaded over plain HTTP instead of HTTPS."
            : isEs
              ? "Falta la etiqueta viewport para celulares, así que el sitio puede verse minúsculo en un teléfono."
              : "The mobile viewport meta tag is missing, which causes phones to shrink the desktop page down.",
          fix: !https
            ? isEs
              ? "Activá HTTPS y redirigí todo el tráfico HTTP y con/sin www a una sola dirección principal."
              : "Turn on HTTPS and redirect HTTP and duplicate www/non-www addresses to one main URL."
            : isEs
              ? 'Agregá <meta name="viewport" content="width=device-width, initial-scale=1"> en el encabezado del sitio.'
              : 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to your site head.',
        };
      }
      if (!hasCanonical) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Celular y seguridad (HTTPS)" : "Mobile setup and HTTPS",
          finding: isEs
            ? "HTTPS y la configuración móvil están bien, pero falta el enlace canonical que le confirma a Google cuál es la dirección oficial."
            : "HTTPS and mobile viewport are set, but there is no canonical link confirming the official URL to Google.",
          fix: isEs
            ? 'Agregá una etiqueta <link rel="canonical"> para evitar que Google divida la autoridad entre versiones con y sin www o parámetros.'
            : 'Add a <link rel="canonical"> tag so Google does not split search credit across duplicate URL versions.',
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Celular y seguridad (HTTPS)" : "Mobile setup and HTTPS",
        finding: isEs
          ? "HTTPS activo, configuración móvil presente y dirección canonical definida."
          : "HTTPS is active, the mobile viewport is set, and the canonical URL is declared.",
        fix: "",
      };
    }

    case "contact_path": {
      const signals = Array.isArray(m.contactSignals) ? m.contactSignals : [];
      if (signals.length === 0) {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Próximo paso claro para contactarte" : "Obvious way to contact or book",
          finding: isEs
            ? "No detectamos un formulario, correo, teléfono, WhatsApp ni enlace de reserva en esta página."
            : "No form, email link, phone link, WhatsApp link, or booking link appeared on this page.",
          fix: isEs
            ? "Poné un botón principal claro (agendar llamada, pedir presupuesto o escribir por correo/WhatsApp) arriba y al final de la página."
            : "Place one clear action button (book a call, request a quote, email, or WhatsApp) near the top and again at the bottom.",
        };
      }
      if (item.status === "warn") {
        return {
          id: item.id,
          status: item.status,
          statusLabel,
          label: isEs ? "Próximo paso claro para contactarte" : "Obvious way to contact or book",
          finding: isEs
            ? "Solo encontramos un enlace a una página de contacto, sin correo directo, teléfono ni formulario a la vista."
            : "Only a link to a separate contact page appeared, with no direct email, phone, booking link, or form on this page.",
          fix: isEs
            ? "Dejá una forma directa de escribirte o reservar visible desde el celular con un solo toque."
            : "Give visitors a direct one-tap way to email, call, message, or book without hunting through extra pages.",
        };
      }
      return {
        id: item.id,
        status: item.status,
        statusLabel,
        label: isEs ? "Próximo paso claro para contactarte" : "Obvious way to contact or book",
        finding: isEs
          ? `Encontramos caminos directos de contacto: ${formatSignals(signals, locale)}.`
          : `Found direct contact paths: ${formatSignals(signals, locale)}.`,
        fix: "",
      };
    }
  }
}

export function formatSiteCheckReport(
  analysis: SiteAnalysis,
  locale: SiteCheckLocale,
): SiteCheckReport {
  const isEs = locale === "es";
  const checks = analysis.checks.map((item) => formatCheck(item, locale));
  const byPriority = [...analysis.checks]
    .filter((item) => item.status !== "pass")
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);

  const formattedById = new Map(checks.map((item) => [item.id, item]));
  const topFixes = byPriority.map((item) => {
    const formatted = formattedById.get(item.id)!;
    return {
      id: item.id,
      label: formatted.label,
      fix: formatted.fix,
      status: item.status,
    };
  });

  let summaryHeadline: string;
  let summaryBody: string;

  if (analysis.failCount === 0 && analysis.warnCount === 0) {
    summaryHeadline = isEs
      ? `${analysis.passCount} de ${analysis.totalChecks} controles aprobados`
      : `${analysis.passCount} of ${analysis.totalChecks} checks passing`;
    summaryBody = isEs
      ? "La base técnica y la claridad principal están sólidas. Tu siguiente palanca suele estar en páginas específicas por servicio y preguntas frecuentes."
      : "Your core basics are in good shape. The next gain usually comes from dedicated service pages and real customer Q&A pages.";
  } else if (analysis.failCount === 0) {
    summaryHeadline = isEs
      ? `${analysis.passCount} de ${analysis.totalChecks} aprobados, ${analysis.warnCount} para mejorar`
      : `${analysis.passCount} of ${analysis.totalChecks} passing, ${analysis.warnCount} to tighten up`;
    summaryBody = isEs
      ? "No hay bloqueos graves, pero ajustar estos detalles ayuda a que más personas hagan clic desde Google y entiendan qué ofrecés."
      : "Nothing is severely blocked, and tightening these details makes it easier for Google, ChatGPT, and visitors to understand what you offer.";
  } else {
    summaryHeadline = isEs
      ? `${analysis.passCount} de ${analysis.totalChecks} aprobados — empezá por las ${topFixes.length} correcciones principales`
      : `${analysis.passCount} of ${analysis.totalChecks} passing — start with the top ${topFixes.length} fixes`;
    summaryBody = isEs
      ? "Estos son los puntos que hoy frenan que Google y ChatGPT muestren tu sitio o que un visitante te escriba."
      : "These are the main items keeping Google and ChatGPT from understanding your site or keeping visitors from reaching out.";
  }

  return {
    finalUrl: analysis.finalUrl,
    host: analysis.host,
    passCount: analysis.passCount,
    warnCount: analysis.warnCount,
    failCount: analysis.failCount,
    totalChecks: analysis.totalChecks,
    summaryHeadline,
    summaryBody,
    preview: analysis.preview,
    topFixes,
    checks,
  };
}
