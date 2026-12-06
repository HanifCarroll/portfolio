export interface RobotsAnalysis {
  hasRobotsTxt: boolean;
  googleBlocked: boolean;
  chatgptSearchBlocked: boolean;
  aiCrawlersBlocked: string[];
}

interface Rule {
  type: "allow" | "disallow";
  pattern: string;
}

interface Group {
  agents: string[];
  rules: Rule[];
}

function parseGroups(content: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let seenRule = false;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (field === "user-agent") {
      if (!current || seenRule) {
        current = { agents: [], rules: [] };
        groups.push(current);
        seenRule = false;
      }
      if (value) current.agents.push(value.toLowerCase());
    } else if ((field === "disallow" || field === "allow") && current) {
      seenRule = true;
      current.rules.push({ type: field, pattern: value });
    }
  }

  return groups;
}

function matchesPattern(pathname: string, pattern: string): boolean {
  if (!pattern) return false;
  const anchoredEnd = pattern.endsWith("$");
  const core = anchoredEnd ? pattern.slice(0, -1) : pattern;
  const escaped = core.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  const regex = new RegExp(`^${escaped}${anchoredEnd ? "$" : ""}`);
  return regex.test(pathname);
}

function isPathAllowedForAgent(groups: Group[], agentName: string, pathname: string): boolean {
  const target = agentName.toLowerCase();
  const specific = groups.filter((g) => g.agents.includes(target));
  const applicable = specific.length > 0 ? specific : groups.filter((g) => g.agents.includes("*"));
  if (applicable.length === 0) return true;

  let bestLength = -1;
  let allowed = true;

  for (const group of applicable) {
    for (const rule of group.rules) {
      if (rule.type === "disallow" && rule.pattern === "") continue;
      if (!matchesPattern(pathname, rule.pattern)) continue;
      const len = rule.pattern.length;
      if (len > bestLength || (len === bestLength && rule.type === "allow")) {
        bestLength = len;
        allowed = rule.type === "allow";
      }
    }
  }

  return allowed;
}

const AI_CRAWLERS = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot"] as const;

export function analyzeRobotsTxt(content: string | null, pathname: string): RobotsAnalysis {
  if (!content || !content.trim()) {
    return {
      hasRobotsTxt: false,
      googleBlocked: false,
      chatgptSearchBlocked: false,
      aiCrawlersBlocked: [],
    };
  }

  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const groups = parseGroups(content);
  const googleBlocked = !isPathAllowedForAgent(groups, "Googlebot", normalizedPath);
  const aiCrawlersBlocked = AI_CRAWLERS.filter(
    (bot) => !isPathAllowedForAgent(groups, bot, normalizedPath),
  );
  const chatgptSearchBlocked =
    aiCrawlersBlocked.includes("OAI-SearchBot") || aiCrawlersBlocked.includes("ChatGPT-User");

  return {
    hasRobotsTxt: true,
    googleBlocked,
    chatgptSearchBlocked,
    aiCrawlersBlocked: [...aiCrawlersBlocked],
  };
}
