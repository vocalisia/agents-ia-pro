// GEO: serve "/any/page.md" as the Markdown mirror rendered by /md/[...path].
// The matcher only fires on *.md URLs, so normal page requests never run this.
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/md${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|md/).+\\.md)"],
};
