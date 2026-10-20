// GEO: plain-Markdown mirror of any public page, for LLM crawlers and agents.
// /md/fr/guide.md -> Markdown of /fr/guide (the ".md" suffix keeps i18n middlewares out of the way).
import { extractMeta, htmlToMarkdown } from "../../_geo/html-to-markdown";
import { GEO_FETCH_HEADER, fetchHtml, isFetchablePath, pagePathFromMarkdown } from "../../_geo/site-pages";

export const dynamic = "force-dynamic";

const CACHE_CONTROL = "public, s-maxage=86400, stale-while-revalidate=604800";

function notFound(): Response {
  return new Response("Not found\n", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
  });
}

export async function GET(request: Request): Promise<Response> {
  if (request.headers.get(GEO_FETCH_HEADER)) return notFound();

  const { origin, pathname } = new URL(request.url);
  const target = pagePathFromMarkdown(pathname);
  if (target.includes("//") || !isFetchablePath(target)) return notFound();

  const page = await fetchHtml(`${origin}${target}`);
  if (!page) return notFound();

  const meta = extractMeta(page.html, page.url);
  const body = htmlToMarkdown(page.html, page.url);
  const header = [
    `# ${meta.title || target}`,
    meta.description ? `\n> ${meta.description}` : "",
    `\nSource: ${meta.canonical}`,
    meta.lang ? `Language: ${meta.lang}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return new Response(`${header}\n\n---\n\n${body}\n`, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": CACHE_CONTROL,
      "x-robots-tag": "noindex, follow",
      link: `<${meta.canonical}>; rel="canonical"`,
    },
  });
}
