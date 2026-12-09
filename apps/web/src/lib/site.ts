// Where this build is served from. The usual build is a Next server at the
// domain root; the static one (scripts/pages.mjs) is a folder of files, which
// on GitHub Pages sits under the repository's name.

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://tradewindow.xyz";

/** True when there is no server behind the pages, so no chat routes. */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC === "1";

/** The address of a file in public/, or of a page for a plain link. */
export const asset = (path: string) => `${BASE_PATH}${path}`;

/** Room pages written out ahead of time by the static build; later rooms open through its 404 page. */
export const staticRooms = (count: number) => (STATIC_SITE ? Array.from({ length: count }, (_, i) => ({ id: String(i + 1) })) : []);
