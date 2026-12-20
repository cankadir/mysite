import { marked } from "./vendor/marked.esm.js";
import { parseFrontmatter } from "./frontmatter.js";

export async function loadMarkdown(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return parseFrontmatter(await res.text());
}

export function renderMarkdown(markdown) {
  return marked.parse(markdown, { gfm: true });
}

export function enhanceContent(root) {
  for (const link of root.querySelectorAll("a[href]")) {
    const url = new URL(link.getAttribute("href"), location.href);
    if (url.origin !== location.origin) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }

  for (const img of root.querySelectorAll("img")) {
    img.loading = "lazy";
    img.decoding = "async";
    if (!img.alt) img.alt = "";
  }
}

export function escapeHtml(value = "") {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}
