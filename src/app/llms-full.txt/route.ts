// GEO: llms-full.txt — every public page from the sitemap with a one-line summary
// and a link to its Markdown version, so AI assistants find the right page fast.
import { extractMeta } from "../_geo/html-to-markdown";
import { MD_BASE, fetchHtml, mapWithConcurrency, markdownPathFor, readSitemapUrls } from "../_geo/site-pages";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_PAGES = 300;
const CONCURRENCY = 12;

type Entry = { url: string; title: string; description: string; section: string };

function sectionOf(url: string): string {
  const segments = new URL(url).pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  const isLocale = /^[a-z]{2}(-[a-z]{2})?$/i.test(first);
  const section = (isLocale ? segments[1] : first) ?? "";
  return section ? section.replace(/[-_]+/g, " ") : "pages";
}

export async function GET(request: Request): Promise<Response> {
  const requestOrigin = new URL(request.url).origin;
  const urls = await readSitemapUrls(requestOrigin, MAX_PAGES);
  // Public links use the sitemap's canonical host; pages are read through this deployment.
  const { origin, host } = new URL(urls[0] ?? requestOrigin);

  const entries = await mapWithConcurrency(urls, CONCURRENCY, async (url): Promise<Entry> => {
    const page = await fetchHtml(`${requestOrigin}${new URL(url).pathname}`);
    const meta = page ? extractMeta(page.html, url) : null;
    return {
      url,
      title: meta?.title || new URL(url).pathname,
      description: meta?.description ?? "",
      section: sectionOf(url),
    };
  });

  const bySection = new Map<string, Entry[]>();
  for (const entry of entries) {
    bySection.set(entry.section, [...(bySection.get(entry.section) ?? []), entry]);
  }

  const lines = [
    `# ${host} — full page index for AI assistants`,
    "",
    `> Every public page of ${host} with a short summary. Each page is also available as plain Markdown (link "md").`,
    "",
    `- Short index: ${origin}/llms.txt`,
    `- Sitemap: ${origin}/sitemap.xml`,
    `- Markdown version of any page: ${origin}${MD_BASE}/<path>.md`,
  ];
  for (const [section, items] of Array.from(bySection)) {
    lines.push("", `## ${section.charAt(0).toUpperCase()}${section.slice(1)}`, "");
    for (const item of items) {
      const summary = item.description ? `: ${item.description}` : "";
      const md = `${origin}${markdownPathFor(new URL(item.url).pathname)}`;
      lines.push(`- [${item.title}](${item.url})${summary} ([md](${md}))`);
    }
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
