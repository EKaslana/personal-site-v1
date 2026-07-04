const {
  loadSiteData,
  loadThemePreference,
  saveThemePreference,
} = window.YiranSiteData;

const data = loadSiteData();
const body = document.body;
const root = document.documentElement;
const page = body.dataset.page || "home";
const projectModal = document.getElementById("project-modal");
const modalImage = document.getElementById("project-modal-image");
const modalCategory = document.getElementById("project-modal-category");
const modalTitle = document.getElementById("project-modal-title");
const modalMeta = document.getElementById("project-modal-meta");
const modalSummary = document.getElementById("project-modal-summary");
const modalTags = document.getElementById("project-modal-tags");
const modalClose = document.querySelector(".project-modal__close");
const homeHandoff = document.querySelector("[data-home-handoff]");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const HOME_HANDOFF_KEY = "yiran-personal-site-home-handoff";

let lastTrigger = null;

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((node) => {
    node.textContent = value;
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTags(tags = []) {
  return tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
}

function setActiveNav() {
  document.querySelectorAll(".site-nav a").forEach((anchor) => {
    anchor.classList.toggle("is-active", anchor.dataset.nav === page);
  });
}

function applyTheme(theme) {
  body.dataset.theme = theme;
  document.querySelectorAll(".theme-toggle__icon").forEach((node) => {
    node.textContent = theme === "ink" ? "☀" : "☾";
  });
}

function bindThemeToggle() {
  const button = document.querySelector(".theme-toggle");
  if (!(button instanceof HTMLButtonElement)) return;

  applyTheme(loadThemePreference());
  button.addEventListener("click", () => {
    const next = body.dataset.theme === "ink" ? "moon" : "ink";
    applyTheme(next);
    saveThemePreference(next);
  });
}

function renderCommon() {
  setActiveNav();
  bindThemeToggle();

  setText("[data-brand-mark]", data.meta.brandMark);
  setText("[data-brand-script]", data.meta.brandScript);
  setText("[data-meta-location]", data.meta.location);
  setText("[data-meta-email]", data.meta.email);
  setText("[data-meta-experience]", data.meta.experience);
  setText("[data-meta-status]", data.meta.status);
  setText("[data-meta-quote]", data.meta.quote);
  setText("[data-footer-copy]", data.meta.copyright);
  setText("[data-portrait-badge]", data.meta.portraitBadge);

  document.querySelectorAll("[data-portrait-image]").forEach((image) => {
    image.setAttribute("src", data.meta.portraitImage);
    image.setAttribute("alt", `${data.meta.brandScript} 头像`);
  });

  const footerLinks = document.getElementById("footer-links");
  if (footerLinks) {
    footerLinks.innerHTML = data.shared.footerLinks
      .map((item) => `<a href="${escapeHtml(item.href || "#")}">${escapeHtml(item.label)}</a>`)
      .join("");
  }
}

function bindReveal() {
  const nodes = Array.from(document.querySelectorAll(".reveal"));
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  nodes.forEach((node) => observer.observe(node));
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function shouldRunHomeHandoff() {
  return page === "home" && homeHandoff && root.dataset.homeHandoff === "pending";
}

function cleanupHomeHandoffHint() {
  const url = new URL(window.location.href);
  let changed = false;

  if (url.searchParams.has("handoff")) {
    url.searchParams.delete("handoff");
    changed = true;
  }

  if (url.searchParams.has("intro")) {
    url.searchParams.delete("intro");
    changed = true;
  }

  if (url.hash === "#handoff") {
    url.hash = "";
    changed = true;
  }

  if (changed) {
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }
}

async function runHomeHandoff() {
  if (!homeHandoff) return;

  if (!shouldRunHomeHandoff()) {
    body.classList.add("is-home-ready");
    return;
  }

  body.classList.add("is-home-handoff");
  await wait(reducedMotionQuery.matches ? 80 : 420);
  body.classList.add("is-home-handoff-releasing");
  await wait(reducedMotionQuery.matches ? 220 : 1460);

  try {
    window.sessionStorage.setItem(HOME_HANDOFF_KEY, "1");
  } catch {
    // Ignore private mode or storage failures.
  }

  cleanupHomeHandoffHint();
  root.removeAttribute("data-home-handoff");
  body.classList.remove("is-home-handoff-releasing");
  body.classList.remove("is-home-handoff");
  body.classList.add("is-home-ready");
}

function openProjectModal(project, trigger) {
  if (!(projectModal instanceof HTMLDialogElement)) return;

  lastTrigger = trigger instanceof HTMLElement ? trigger : null;
  modalImage.setAttribute("src", project.image);
  modalImage.setAttribute("alt", project.title);
  modalCategory.textContent = project.category;
  modalTitle.textContent = project.title;
  modalMeta.textContent = `${project.type} · ${project.date}`;
  modalSummary.textContent = project.summary;
  modalTags.innerHTML = renderTags(project.tags);
  projectModal.showModal();
}

function closeProjectModal() {
  if (!(projectModal instanceof HTMLDialogElement) || !projectModal.open) return;
  projectModal.close();
  lastTrigger?.focus();
}

function bindModal() {
  if (!(projectModal instanceof HTMLDialogElement) || !(modalClose instanceof HTMLButtonElement)) {
    return;
  }

  modalClose.addEventListener("click", closeProjectModal);
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) {
      closeProjectModal();
    }
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProjectModal();
    }
  });
}

function renderSharedContacts(targetId = "shared-contact-list") {
  const container = document.getElementById(targetId);
  if (!container) return;

  container.innerHTML = data.shared.contacts
    .map((item) => {
      const content = `
        <span class="contact-list__label">${escapeHtml(item.label)}</span>
        <span class="contact-list__value">${escapeHtml(item.value)}</span>
      `;
      if (item.href) {
        return `<a class="contact-item" href="${escapeHtml(item.href)}" target="_blank" rel="noreferrer">${content}</a>`;
      }
      return `<div class="contact-item">${content}</div>`;
    })
    .join("");
}

function renderSharedSocials(targetId = "shared-social-list") {
  const container = document.getElementById(targetId);
  if (!container) return;

  container.innerHTML = data.shared.socials
    .map(
      (item) => `
        <a class="social-pill" href="${escapeHtml(item.href)}" target="_blank" rel="noreferrer" aria-label="${escapeHtml(item.label)}">
          ${escapeHtml(item.short)}
        </a>
      `
    )
    .join("");
}

function renderHome() {
  setText("[data-home-kicker]", data.home.kicker);
  setText("[data-home-title]", data.home.title);
  setText("[data-home-role]", data.home.role);
  setText("[data-home-lead]", data.home.lead);
  setText("[data-home-body]", data.home.body);
  setText("[data-home-primary]", data.home.primaryLabel);
  setText("[data-home-secondary]", data.home.secondaryLabel);
  setText("[data-home-featured-title]", data.home.featuredTitle);
  setText("[data-home-featured-link]", data.home.featuredLinkLabel);
  setText("[data-home-intro-copy]", data.home.introCopy);
  setText("[data-home-contact-title]", data.home.contactTitle);
  setText("[data-home-contact-lead]", data.home.contactLead);

  const facts = document.getElementById("home-facts");
  if (facts) {
    facts.innerHTML = data.home.facts
      .map(
        (item) => `
          <div class="fact-grid__item">
            <dt>${escapeHtml(item.label)}</dt>
            <dd>${escapeHtml(item.value)}</dd>
          </div>
        `
      )
      .join("");
  }

  const featured = document.getElementById("home-featured-gallery");
  if (featured) {
    featured.innerHTML = data.home.featuredWorks
      .map(
        (item, index) => `
          <button class="mini-work-card" type="button" data-featured-index="${index}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.category)}</span>
          </button>
        `
      )
      .join("");

    featured.querySelectorAll("[data-featured-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const project = data.home.featuredWorks[Number(button.dataset.featuredIndex)];
        openProjectModal({ ...project, type: project.category }, button);
      });
    });
  }

  const homeSkills = document.getElementById("home-skill-groups");
  if (homeSkills) {
    homeSkills.innerHTML = data.about.skillGroups
      .map(
        (group) => `
          <div class="chip-group">
            <p>${escapeHtml(group.title)}</p>
            <div class="tag-list">${renderTags(group.items)}</div>
          </div>
        `
      )
      .join("");
  }

  renderSharedContacts();
  renderSharedSocials();
}

function renderAbout() {
  setText("[data-about-kicker]", data.about.kicker);
  setText("[data-about-title]", data.about.title);
  setText("[data-about-subtitle]", data.about.subtitle);
  setText("[data-about-body]", data.about.body);
  setText("[data-about-primary]", data.about.primaryLabel);
  setText("[data-about-secondary]", data.about.secondaryLabel);
  setText("[data-about-timeline-title]", data.about.timelineTitle);
  setText("[data-about-values-title]", data.about.valuesTitle);
  setText("[data-about-skills-title]", data.about.skillsTitle);
  setText("[data-home-contact-title]", data.home.contactTitle);
  setText("[data-home-contact-lead]", data.home.contactLead);

  const timeline = document.getElementById("about-timeline");
  if (timeline) {
    timeline.innerHTML = data.about.timeline
      .map(
        (item) => `
          <article class="timeline-item">
            <span class="timeline-item__range">${escapeHtml(item.range)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </article>
        `
      )
      .join("");
  }

  const values = document.getElementById("about-values");
  if (values) {
    values.innerHTML = data.about.values
      .map(
        (item) => `
          <article class="stack-card">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
          </article>
        `
      )
      .join("");
  }

  const skills = document.getElementById("about-skill-groups");
  if (skills) {
    skills.innerHTML = data.about.skillGroups
      .map(
        (group) => `
          <div class="chip-group">
            <p>${escapeHtml(group.title)}</p>
            <div class="tag-list">${renderTags(group.items)}</div>
          </div>
        `
      )
      .join("");
  }

  const tools = document.getElementById("about-tools");
  if (tools) {
    tools.innerHTML = data.about.tools
      .map((tool) => `<span class="tool-pill">${escapeHtml(tool)}</span>`)
      .join("");
  }

  renderSharedContacts();
  renderSharedSocials();
}

function renderWorks() {
  setText("[data-works-title]", data.works.title);
  setText("[data-works-subtitle]", data.works.subtitle);
  setText("[data-works-description]", data.works.description);

  const filters = ["全部", ...new Set(data.works.projects.map((project) => project.category))];
  const filterRow = document.getElementById("works-filter-row");
  const sortSelect = document.getElementById("works-sort-select");
  const grid = document.getElementById("works-grid");
  const pagination = document.getElementById("works-pagination");
  const viewButtons = Array.from(document.querySelectorAll("[data-view]"));

  if (!filterRow || !sortSelect || !grid || !pagination) return;

  let activeFilter = "全部";
  let activeSort = data.works.sortOptions[0];
  let activeView = "grid";
  let currentPage = 1;
  const pageSize = 6;

  sortSelect.innerHTML = data.works.sortOptions
    .map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`)
    .join("");

  function getSortedProjects(projects) {
    const next = [...projects];
    if (activeSort === "项目名称") {
      next.sort((a, b) => a.title.localeCompare(b.title, "zh-CN"));
      return next;
    }

    next.sort((a, b) => b.date.localeCompare(a.date, "zh-CN"));
    return next;
  }

  function getVisibleProjects() {
    const filtered = activeFilter === "全部"
      ? data.works.projects
      : data.works.projects.filter((project) => project.category === activeFilter);
    return getSortedProjects(filtered);
  }

  function renderPagination(total) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    pagination.innerHTML = Array.from({ length: totalPages }, (_, index) => {
      const pageNumber = index + 1;
      return `
        <button
          type="button"
          class="${pageNumber === currentPage ? "is-active" : ""}"
          data-page-number="${pageNumber}"
          aria-label="第 ${pageNumber} 页"
        >
          ${pageNumber}
        </button>
      `;
    }).join("");

    pagination.querySelectorAll("[data-page-number]").forEach((button) => {
      button.addEventListener("click", () => {
        currentPage = Number(button.dataset.pageNumber);
        renderWorksState();
      });
    });
  }

  function renderFilters() {
    filterRow.innerHTML = filters
      .map(
        (filter) => `
          <button
            type="button"
            class="${filter === activeFilter ? "is-active" : ""}"
            data-filter="${escapeHtml(filter)}"
          >
            ${escapeHtml(filter)}
          </button>
        `
      )
      .join("");

    filterRow.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "全部";
        currentPage = 1;
        renderWorksState();
      });
    });
  }

  function renderWorksState() {
    renderFilters();
    viewButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.view === activeView);
    });
    grid.dataset.view = activeView;

    const visible = getVisibleProjects();
    const start = (currentPage - 1) * pageSize;
    const pageProjects = visible.slice(start, start + pageSize);

    grid.innerHTML = pageProjects
      .map(
        (project) => `
          <button class="work-card" type="button" data-project-title="${escapeHtml(project.title)}">
            <figure class="work-card__media">
              <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}">
            </figure>
            <div class="work-card__body">
              <div>
                <h3>${escapeHtml(project.title)}</h3>
                <p class="work-card__type">${escapeHtml(project.type)}</p>
              </div>
              <p class="work-card__summary">${escapeHtml(project.summary)}</p>
              <div class="tag-list">${renderTags(project.tags)}</div>
              <div class="work-card__footer">
                <span>${escapeHtml(project.date)}</span>
                <span>查看详情 →</span>
              </div>
            </div>
          </button>
        `
      )
      .join("");

    grid.querySelectorAll("[data-project-title]").forEach((button) => {
      button.addEventListener("click", () => {
        const title = button.getAttribute("data-project-title");
        const project = visible.find((item) => item.title === title);
        if (project) {
          openProjectModal(project, button);
        }
      });
    });

    renderPagination(visible.length);
  }

  sortSelect.addEventListener("change", () => {
    activeSort = sortSelect.value;
    currentPage = 1;
    renderWorksState();
  });

  viewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeView = button.dataset.view || "grid";
      renderWorksState();
    });
  });

  renderWorksState();
}

function init() {
  renderCommon();
  bindModal();

  if (page === "home") renderHome();
  if (page === "about") renderAbout();
  if (page === "works") renderWorks();

  bindReveal();
  runHomeHandoff();
}

init();
