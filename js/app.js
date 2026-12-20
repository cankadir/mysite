import { loadMarkdown, renderMarkdown, enhanceContent } from "./content.js";

const grid = document.getElementById("work");
const panel = document.getElementById("project-panel");
const projectTitle = document.getElementById("project-title");
const projectText = document.getElementById("project-text");
const projectPhotos = document.getElementById("project-photos");
const projectFacts = document.getElementById("project-facts");
const closeButton = panel.querySelector(".project-close");
const photo = panel.querySelector(".photo");
const baseTitle = document.title;

const FACT_FIELDS = [
  ["Year", "year"],
  ["Collaborator", "team"],
  ["Client / Partner", "client"],
];

let projects = [];
let lastTrigger = null;
let closeTimer = null;
let scrollTimer = null;

function currentSlug() {
  return new URLSearchParams(location.search).get("p");
}

function urlFor(slug) {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  if (slug) url.searchParams.set("p", slug);
  return url.pathname + url.search;
}

async function loadProject(file) {
  const { data, body } = await loadMarkdown(`content/projects/${file}`);
  return { ...data, body, file, slug: data.slug || file.replace(/\.md$/, "") };
}

function makeCard(project) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "grid-cell";
  card.dataset.slug = project.slug;
  card.setAttribute("aria-controls", "project-panel");
  card.setAttribute("aria-expanded", "false");

  const image = document.createElement("span");
  image.className = "grid-image";
  image.style.backgroundImage = `url("${project.thumb}")`;

  const back = document.createElement("span");
  back.className = "back";

  const cellText = document.createElement("span");
  cellText.className = "cell-text";

  const title = document.createElement("span");
  title.className = "cell-title";
  title.textContent = project.card_title || project.title;

  const subtitle = document.createElement("span");
  subtitle.className = "sub-title";
  subtitle.textContent = project.subtitle || "";

  cellText.append(title, subtitle);
  back.append(cellText);
  card.append(image, back);
  card.addEventListener("click", () => openProject(project, card));
  return card;
}

function addFact(label, value) {
  const fact = document.createElement("div");
  fact.className = "fact";

  const name = document.createElement("p");
  name.className = "fact-label";
  name.textContent = label;

  const text = document.createElement("p");
  text.className = "project-item";
  text.textContent = value;

  fact.append(name, text);
  projectFacts.append(fact);
}

function addLinks(project, extraLinks) {
  const links = [];
  if (project.link) {
    links.push({
      href: project.link,
      label: project.link_label || "View project",
    });
  }
  for (const link of extraLinks) {
    links.push({ href: link.href, label: link.textContent.trim() });
  }
  if (!links.length) return;

  const fact = document.createElement("div");
  fact.className = "fact";

  const name = document.createElement("p");
  name.className = "fact-label";
  name.textContent = "Links";

  const list = document.createElement("ul");
  list.className = "project-links";
  for (const item of links) {
    const entry = document.createElement("li");
    const link = document.createElement("a");
    link.href = item.href;
    link.textContent = item.label;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    entry.append(link);
    list.append(entry);
  }

  fact.append(name, list);
  projectFacts.append(fact);
}

function renderProjectText(project) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = renderMarkdown(project.body);
  enhanceContent(wrapper);

  const images = [...wrapper.querySelectorAll("img")];
  for (const img of images) {
    const paragraph = img.closest("p");
    img.remove();
    if (paragraph && !paragraph.textContent.trim()) paragraph.remove();
  }

  const extraLinks = [];
  const linksHeading = [...wrapper.querySelectorAll("h2")].find(
    (heading) => heading.textContent.trim().toLowerCase() === "links",
  );
  if (linksHeading) {
    const list = linksHeading.nextElementSibling;
    if (list?.tagName === "UL") {
      extraLinks.push(...list.querySelectorAll("a"));
      list.remove();
    }
    linksHeading.remove();
  }

  projectText.replaceChildren(...wrapper.childNodes);
  return { images, extraLinks };
}

function setPhotoRatio(frame, img) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  frame.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
  updateCarouselHeight();
}

function slideCenterLeft(slide) {
  const trackRect = projectPhotos.getBoundingClientRect();
  const slideRect = slide.getBoundingClientRect();
  const slideLeft = slideRect.left - trackRect.left + projectPhotos.scrollLeft;
  const target =
    slideLeft + slideRect.width / 2 - projectPhotos.clientWidth / 2;
  const maxLeft = projectPhotos.scrollWidth - projectPhotos.clientWidth;
  return Math.min(Math.max(target, 0), maxLeft);
}

function activeSlideIndex() {
  const slides = [...projectPhotos.children];
  if (!slides.length) return 0;
  let closest = 0;
  let distance = Infinity;
  slides.forEach((slide, index) => {
    const offset = Math.abs(
      slideCenterLeft(slide) - projectPhotos.scrollLeft,
    );
    if (offset < distance) {
      distance = offset;
      closest = index;
    }
  });
  return closest;
}

let currentRealIndex = 0;

function updateCarouselHeight() {
  if (photo.hidden || !projectPhotos.clientWidth) return;
  const slide = projectPhotos.children[activeSlideIndex()];
  if (!slide) return;
  const height = slide.offsetHeight;
  if (height) photo.style.height = `${height}px`;
}

function resetCarousel() {
  const slides = projectPhotos.children;
  currentRealIndex = 0;
  projectPhotos.scrollLeft =
    slides.length > 2 ? slideCenterLeft(slides[1]) : 0;
  updateCarouselHeight();
}

function makePhotoSlide(image) {
  const slide = document.createElement("div");
  slide.className = "photo-slide";
  const frame = document.createElement("span");
  frame.className = "photo-frame";
  const img = document.createElement("img");
  img.src = image.getAttribute("src");
  img.alt = image.alt;
  img.loading = "lazy";
  img.decoding = "async";
  img.addEventListener("load", () => setPhotoRatio(frame, img), {
    once: true,
  });
  if (img.complete) setPhotoRatio(frame, img);
  frame.append(img);
  slide.append(frame);
  return slide;
}

function renderPhotos(images) {
  const slides = images.map(makePhotoSlide);
  const children =
    slides.length > 1
      ? [makePhotoSlide(images[images.length - 1]), ...slides, makePhotoSlide(images[0])]
      : slides;
  projectPhotos.replaceChildren(...children);
  projectPhotos.scrollLeft = 0;
  currentRealIndex = 0;
  photo.classList.toggle("single", images.length < 2);
  photo.hidden = images.length === 0;
  updateCarouselHeight();
}

function placePanel(card) {
  const cards = [...grid.querySelectorAll(".grid-cell")];
  if (!card) {
    grid.prepend(panel);
    return;
  }

  const rowTop = card.getBoundingClientRect().top;
  const row = cards.filter(
    (item) => Math.abs(item.getBoundingClientRect().top - rowTop) < 2,
  );
  (row[row.length - 1] || card).after(panel);
}

function scrollToPanel() {
  const top = window.scrollY + panel.getBoundingClientRect().top;
  window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
}

function openProject(project, trigger, { push = true, initial = false } = {}) {
  const wasOpen = !panel.hidden && panel.classList.contains("is-open");
  clearTimeout(closeTimer);
  const card =
    trigger ||
    [...grid.querySelectorAll(".grid-cell")].find(
      (item) => item.dataset.slug === project.slug,
    );

  if (trigger) {
    lastTrigger?.classList.remove("is-active");
    lastTrigger?.setAttribute("aria-expanded", "false");
    lastTrigger = trigger;
    lastTrigger.classList.add("is-active");
    lastTrigger.setAttribute("aria-expanded", "true");
  }

  projectTitle.textContent = project.title;
  const { images, extraLinks } = renderProjectText(project);

  projectFacts.replaceChildren();
  for (const [label, key] of FACT_FIELDS) {
    if (project[key]) addFact(label, project[key]);
  }
  addLinks(project, extraLinks);
  renderPhotos(images);

  panel.hidden = false;
  if (!wasOpen) panel.classList.remove("is-open");
  placePanel(card);
  if (!wasOpen) {
    void panel.offsetHeight;
    panel.classList.add("is-open");
  }
  clearTimeout(scrollSettleTimer);
  resetCarousel();
  requestAnimationFrame(updateCarouselHeight);
  document.title = `${project.title} — Can Sucuoğlu`;

  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(scrollToPanel, wasOpen ? 80 : 380);

  if (initial) {
    history.replaceState(
      { project: project.slug, initial: true },
      "",
      urlFor(project.slug),
    );
  } else if (push && currentSlug() !== project.slug) {
    if (wasOpen) {
      const state = history.state?.initial
        ? { project: project.slug, initial: true }
        : { project: project.slug };
      history.replaceState(state, "", urlFor(project.slug));
    } else {
      history.pushState({ project: project.slug }, "", urlFor(project.slug));
    }
  }
}

function closeProject() {
  if (panel.hidden) return;

  clearTimeout(scrollTimer);
  panel.classList.remove("is-open");
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    panel.hidden = true;
  }, 380);

  document.title = baseTitle;
  lastTrigger?.classList.remove("is-active");
  lastTrigger?.setAttribute("aria-expanded", "false");

  if (lastTrigger?.isConnected) {
    lastTrigger.focus({ preventScroll: true });
  }
}

function requestClose() {
  if (history.state?.initial) {
    history.replaceState({}, "", urlFor(null));
    closeProject();
  } else if (history.state?.project) {
    history.back();
  } else {
    closeProject();
  }
}

async function initAbout() {
  const heading = document.getElementById("about-heading");
  const copy = document.getElementById("about-copy");
  const side = document.getElementById("about-side");

  try {
    const { body } = await loadMarkdown("content/about.md");
    const wrapper = document.createElement("div");
    wrapper.innerHTML = renderMarkdown(body);
    enhanceContent(wrapper);

    const nodes = [...wrapper.childNodes];
    const firstHeading = nodes.findIndex(
      (node) => node.nodeType === 1 && node.tagName === "H2",
    );
    const introEnd = firstHeading < 0 ? nodes.length : firstHeading;
    const introNodes = nodes.slice(0, introEnd);
    const h1Index = introNodes.findIndex(
      (node) => node.nodeType === 1 && node.tagName === "H1",
    );
    if (h1Index >= 0) {
      const [h1] = introNodes.splice(h1Index, 1);
      heading.replaceChildren(h1);
    }
    copy.replaceChildren(...introNodes);

    if (firstHeading < 0) return;

    let section = null;
    for (const node of nodes.slice(firstHeading)) {
      if (node.nodeType === 1 && node.tagName === "H2") {
        section = document.createElement("section");
        section.className = "side-section";

        const sectionHeading = document.createElement("h5");
        sectionHeading.textContent = node.textContent;
        section.append(sectionHeading);
        side.append(section);
      } else if (section) {
        section.append(node);
      }
    }
  } catch (error) {
    console.error(error);
    copy.innerHTML =
      '<p class="notice">The introduction could not be loaded.</p>';
  }
}

async function initProjects() {
  try {
    const res = await fetch("content/projects.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`projects.json: ${res.status}`);
    const files = await res.json();

    const loaded = await Promise.allSettled(files.map(loadProject));
    projects = loaded.flatMap((result) => {
      if (result.status === "fulfilled") return [result.value];
      console.warn(result.reason);
      return [];
    });

    grid.replaceChildren(...projects.map(makeCard));

    const project = projects.find((item) => item.slug === currentSlug());
    if (project) openProject(project, null, { push: false, initial: true });
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="notice">Work could not be loaded.</p>';
  }
}

function scrollPhotos(direction) {
  if (photo.classList.contains("single")) return;
  const slides = projectPhotos.children;
  if (slides.length <= 2) return;

  const rawIndex = activeSlideIndex();
  const realCount = slides.length - 2;
  const realIndex =
    rawIndex === 0
      ? realCount - 1
      : rawIndex === slides.length - 1
        ? 0
        : rawIndex - 1;
  const nextReal = (realIndex + direction + realCount) % realCount;
  currentRealIndex = nextReal;
  let childIndex = nextReal + 1;

  if (realIndex === realCount - 1 && nextReal === 0) {
    childIndex = slides.length - 1;
  } else if (realIndex === 0 && nextReal === realCount - 1) {
    childIndex = 0;
  }

  projectPhotos.scrollTo({
    left: slideCenterLeft(slides[childIndex]),
    behavior: "smooth",
  });
  scrollCarouselIntoView(slides[childIndex]);
}

function scrollCarouselIntoView(slide) {
  const rect = photo.getBoundingClientRect();
  const height = slide?.offsetHeight || rect.height;
  const center = rect.top + height / 2;
  const top = window.scrollY + center - window.innerHeight / 2;
  window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
}

function normalizeLoop() {
  const slides = projectPhotos.children;
  if (slides.length <= 2) return;
  const index = activeSlideIndex();
  if (index === 0 || index === slides.length - 1) {
    const target = index === 0 ? slides.length - 2 : 1;
    currentRealIndex = index === 0 ? slides.length - 3 : 0;
    projectPhotos.scrollLeft = slideCenterLeft(slides[target]);
    updateCarouselHeight();
  } else {
    currentRealIndex = index - 1;
  }
}

let heightFrame = 0;
let scrollSettleTimer = 0;
projectPhotos.addEventListener(
  "scroll",
  () => {
    cancelAnimationFrame(heightFrame);
    heightFrame = requestAnimationFrame(updateCarouselHeight);
    clearTimeout(scrollSettleTimer);
    scrollSettleTimer = setTimeout(normalizeLoop, 140);
  },
  { passive: true },
);

function recenterCarousel() {
  const slides = projectPhotos.children;
  if (!slides.length || photo.hidden) {
    updateCarouselHeight();
    return;
  }
  const childIndex =
    slides.length > 2
      ? Math.min(Math.max(currentRealIndex + 1, 1), slides.length - 2)
      : 0;
  projectPhotos.scrollLeft = slideCenterLeft(slides[childIndex]);
  updateCarouselHeight();
}

window.addEventListener("resize", recenterCarousel);

if ("ResizeObserver" in window) {
  new ResizeObserver(updateCarouselHeight).observe(projectPhotos);
}

closeButton.addEventListener("click", requestClose);

for (const arrow of panel.querySelectorAll(".custom-arrow")) {
  arrow.addEventListener("click", () => {
    scrollPhotos(arrow.classList.contains("custom-arrow-next") ? 1 : -1);
  });
}

window.addEventListener("keydown", (event) => {
  if (panel.hidden || !panel.classList.contains("is-open")) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (photo.classList.contains("single")) return;
  if (
    event.target instanceof Element &&
    event.target.closest("input, textarea, select, [contenteditable='true']")
  ) {
    return;
  }
  event.preventDefault();
  scrollPhotos(event.key === "ArrowRight" ? 1 : -1);
});

window.addEventListener("popstate", () => {
  const project = projects.find((item) => item.slug === currentSlug());
  if (project) openProject(project, null, { push: false });
  else closeProject();
});

document.querySelector(".brand-circle").addEventListener("click", (event) => {
  if (
    location.pathname.endsWith("/") ||
    location.pathname.endsWith("/index.html")
  ) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
initAbout();
initProjects();
