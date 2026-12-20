import { loadMarkdown, renderMarkdown, enhanceContent } from "./content.js";

const cv = document.getElementById("cv");

document.getElementById("year").textContent = new Date().getFullYear();

document
  .getElementById("print")
  .addEventListener("click", () => window.print());

async function init() {
  try {
    const { body } = await loadMarkdown("content/cv.md");
    cv.innerHTML = renderMarkdown(body);
    enhanceContent(cv);
  } catch (error) {
    console.error(error);
    cv.innerHTML =
      '<p class="notice">Could not load CV. Read it at <a href="content/cv.md">content/cv.md</a>.</p>';
  }
}

init();
