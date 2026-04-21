const state = {
  site: null,
  portfolio: [],
  videos: [],
  testimonials: [],
  category: "all",
  query: "",
};

const elements = {
  menuToggle: document.querySelector("#menuToggle"),
  siteNav: document.querySelector("#siteNav"),
  heroKicker: document.querySelector("#heroKicker"),
  heroTitle: document.querySelector("#heroTitle"),
  heroDescription: document.querySelector("#heroDescription"),
  brandName: document.querySelector("#brandName"),
  footerBrand: document.querySelector("#footerBrand"),
  statsGrid: document.querySelector("#statsGrid"),
  availabilityGrid: document.querySelector("#availabilityGrid"),
  signalTrack: document.querySelector("#signalTrack"),
  featureGrid: document.querySelector("#featureGrid"),
  serviceGrid: document.querySelector("#serviceGrid"),
  videoGrid: document.querySelector("#videoGrid"),
  testimonialGrid: document.querySelector("#testimonialGrid"),
  faqGrid: document.querySelector("#faqGrid"),
  contactLinks: document.querySelector("#contactLinks"),
  newsletterTitle: document.querySelector("#newsletterTitle"),
  newsletterDescription: document.querySelector("#newsletterDescription"),
  filterBar: document.querySelector("#filterBar"),
  portfolioSearch: document.querySelector("#portfolioSearch"),
  portfolioGrid: document.querySelector("#portfolioGrid"),
  visionForm: document.querySelector("#visionForm"),
  visionResult: document.querySelector("#visionResult"),
  estimateForm: document.querySelector("#estimateForm"),
  estimateResult: document.querySelector("#estimateResult"),
  subscribeForm: document.querySelector("#subscribeForm"),
  subscribeStatus: document.querySelector("#subscribeStatus"),
  contactForm: document.querySelector("#contactForm"),
  contactStatus: document.querySelector("#contactStatus"),
  year: document.querySelector("#year"),
  modal: document.querySelector("#portfolioModal"),
  modalClose: document.querySelector("#modalClose"),
  modalImage: document.querySelector("#modalImage"),
  modalCategory: document.querySelector("#modalCategory"),
  modalTitle: document.querySelector("#modalTitle"),
  modalSummary: document.querySelector("#modalSummary"),
  modalTags: document.querySelector("#modalTags"),
};

const revealElements = document.querySelectorAll(".reveal");

async function requestJson(url, options) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload;
}

function renderSiteData(site) {
  elements.heroKicker.textContent = site.hero.kicker;
  elements.heroTitle.textContent = site.hero.title;
  elements.heroDescription.textContent = site.hero.description;
  elements.brandName.textContent = site.brand;
  elements.footerBrand.textContent = site.brand;
  elements.newsletterTitle.textContent = site.newsletter.title;
  elements.newsletterDescription.textContent = site.newsletter.description;

  elements.statsGrid.innerHTML = site.stats
    .map(
      (item) => `
        <article class="stat-card">
          <strong>${item.value}</strong>
          <span>${item.label}</span>
        </article>
      `
    )
    .join("");

  elements.availabilityGrid.innerHTML = site.availability
    .map(
      (item) => `
        <article class="availability-card">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </article>
      `
    )
    .join("");

  const signalMarkup = [...site.signals, ...site.signals]
    .map((item) => `<span class="signal-pill">${item}</span>`)
    .join("");
  elements.signalTrack.innerHTML = signalMarkup;

  elements.featureGrid.innerHTML = site.features
    .map(
      (item) => `
        <article class="feature-card">
          <span class="meta-label">${item.tag}</span>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `
    )
    .join("");

  elements.serviceGrid.innerHTML = site.services
    .map(
      (item) => `
        <article class="service-card">
          <span class="meta-label">Service</span>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `
    )
    .join("");

  elements.faqGrid.innerHTML = site.faqs
    .map(
      (item) => `
        <details class="faq-item">
          <summary>${item.question}</summary>
          <p>${item.answer}</p>
        </details>
      `
    )
    .join("");

  elements.contactLinks.innerHTML = `
    <a href="mailto:${site.contact.email}">${site.contact.email}</a>
    <a href="${site.contact.instagramUrl}" target="_blank" rel="noreferrer">${site.contact.instagramLabel}</a>
    <a href="${site.contact.behanceUrl}" target="_blank" rel="noreferrer">${site.contact.behanceLabel}</a>
  `;
}

function renderTestimonials(items) {
  elements.testimonialGrid.innerHTML = items
    .map(
      (item) => `
        <article class="testimonial-card">
          <p class="quote">"${item.quote}"</p>
          <strong>${item.name}</strong>
          <span>${item.role}</span>
        </article>
      `
    )
    .join("");
}

function renderVideos(items) {
  elements.videoGrid.innerHTML = items
    .map(
      (item) => `
        <article class="video-card">
          <div class="video-frame">
            <iframe
              src="${item.embedUrl}"
              title="${item.title}"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>
          <div class="video-copy">
            <span class="meta-label">${item.tag}</span>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            <a href="${item.watchUrl}" target="_blank" rel="noreferrer">Watch on YouTube</a>
          </div>
        </article>
      `
    )
    .join("");
}

function matchesPortfolio(item) {
  const matchesCategory =
    state.category === "all" || item.category === state.category;

  const haystack = [
    item.title,
    item.summary,
    ...(item.tags || []),
    item.category,
  ]
    .join(" ")
    .toLowerCase();

  const matchesQuery = haystack.includes(state.query.toLowerCase());
  return matchesCategory && matchesQuery;
}

function renderPortfolio() {
  const filtered = state.portfolio.filter(matchesPortfolio);

  if (filtered.length === 0) {
    elements.portfolioGrid.innerHTML = `
      <article class="empty-state">
        <p class="meta-label">No result</p>
        <h3>Nothing matches that search yet.</h3>
        <p>Try another keyword or switch the active category.</p>
      </article>
    `;
    return;
  }

  elements.portfolioGrid.innerHTML = filtered
    .map(
      (item) => `
        <article class="portfolio-card" data-id="${item.id}" tabindex="0">
          <div class="portfolio-image" style="background-image: linear-gradient(rgba(8, 10, 18, 0.18), rgba(8, 10, 18, 0.48)), url('${item.image}')"></div>
          <div class="portfolio-copy">
            <span class="meta-label">${item.category}</span>
            <h3>${item.title}</h3>
            <p>${item.summary}</p>
            <div class="tag-row">
              ${(item.tags || []).map((tag) => `<span>${tag}</span>`).join("")}
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function openPortfolioModal(itemId) {
  const item = state.portfolio.find((entry) => entry.id === itemId);
  if (!item || !elements.modal) {
    return;
  }

  elements.modalImage.style.backgroundImage = `linear-gradient(rgba(8, 10, 18, 0.18), rgba(8, 10, 18, 0.48)), url('${item.image}')`;
  elements.modalCategory.textContent = `${item.category} • ${item.year}`;
  elements.modalTitle.textContent = item.title;
  elements.modalSummary.textContent = item.summary;
  elements.modalTags.innerHTML = (item.tags || [])
    .map((tag) => `<span>${tag}</span>`)
    .join("");
  elements.modal.hidden = false;
  document.body.classList.add("modal-open");
}

function closePortfolioModal() {
  if (!elements.modal) {
    return;
  }

  elements.modal.hidden = true;
  document.body.classList.remove("modal-open");
}

function bindNavigation() {
  if (!elements.menuToggle || !elements.siteNav) {
    return;
  }

  elements.menuToggle.addEventListener("click", () => {
    const isOpen = elements.siteNav.classList.toggle("is-open");
    elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  elements.siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      elements.siteNav.classList.remove("is-open");
      elements.menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function bindPortfolioControls() {
  elements.filterBar.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) {
      return;
    }

    state.category = button.dataset.category;
    elements.filterBar.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip === button);
    });

    renderPortfolio();
  });

  elements.portfolioSearch.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    renderPortfolio();
  });

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const isTypingField =
      active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement ||
      active instanceof HTMLSelectElement;

    if (event.key === "/" && !isTypingField) {
      event.preventDefault();
      elements.portfolioSearch.focus();
    }

    if (event.key === "Escape") {
      closePortfolioModal();
    }
  });

  elements.portfolioGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-id]");
    if (card) {
      openPortfolioModal(card.dataset.id);
    }
  });

  elements.portfolioGrid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    const card = event.target.closest("[data-id]");
    if (!card) {
      return;
    }

    event.preventDefault();
    openPortfolioModal(card.dataset.id);
  });

  elements.modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close='true']") || event.target === elements.modalClose) {
      closePortfolioModal();
    }
  });
}

function bindReveal() {
  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => observer.observe(element));
}

function bindForms() {
  elements.visionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = Object.fromEntries(new FormData(elements.visionForm));

    try {
      const result = await requestJson("/api/vision-brief", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      elements.visionResult.innerHTML = `
        <p class="result-title">${result.headline}</p>
        <p class="result-text">${result.prompt}</p>
        <div class="result-block">
          <strong>Direction</strong>
          <ul>${result.direction.map((item) => `<li>${item}</li>`).join("")}</ul>
        </div>
        <div class="tag-row">
          ${result.checklist.map((item) => `<span>${item}</span>`).join("")}
        </div>
      `;
    } catch (error) {
      elements.visionResult.innerHTML = `
        <p class="result-title">Request failed</p>
        <p class="result-text">${error.message}</p>
      `;
    }
  });

  elements.estimateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(elements.estimateForm));

    try {
      const result = await requestJson("/api/estimate", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      elements.estimateResult.innerHTML = `
        <p class="result-title">Estimated range</p>
        <p class="price-range">${result.range}</p>
        <p class="result-text">Timeline: ${result.timeline}</p>
        <p class="micro-note">${result.note}</p>
      `;
    } catch (error) {
      elements.estimateResult.innerHTML = `
        <p class="result-title">Estimate unavailable</p>
        <p class="result-text">${error.message}</p>
      `;
    }
  });

  elements.subscribeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!elements.subscribeForm.reportValidity()) {
      return;
    }

    const payload = {
      email: new FormData(elements.subscribeForm).get("email"),
      consent: new FormData(elements.subscribeForm).get("consent") === "on",
    };

    try {
      const result = await requestJson("/api/subscribe", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      elements.subscribeStatus.textContent = `${result.message} Total subscribers: ${result.totalSubscribers}.`;
      elements.subscribeForm.reset();
    } catch (error) {
      elements.subscribeStatus.textContent = error.message;
    }
  });

  elements.contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!elements.contactForm.reportValidity()) {
      elements.contactStatus.textContent = "Please complete the required fields first.";
      return;
    }

    const formData = new FormData(elements.contactForm);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company"),
      projectType: formData.get("projectType"),
      budget: formData.get("budget"),
      message: formData.get("message"),
      consent: formData.get("consent") === "on",
    };

    try {
      const result = await requestJson("/api/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      elements.contactStatus.textContent = `Inquiry sent successfully. Ticket: ${result.ticketId}`;
      elements.contactForm.reset();
    } catch (error) {
      elements.contactStatus.textContent = error.message;
    }
  });
}

async function loadData() {
  const [site, portfolio, videos, testimonials] = await Promise.all([
    requestJson("/api/site"),
    requestJson("/api/portfolio"),
    requestJson("/api/videos"),
    requestJson("/api/testimonials"),
  ]);

  state.site = site;
  state.portfolio = portfolio;
  state.videos = videos;
  state.testimonials = testimonials;

  renderSiteData(site);
  renderPortfolio();
  renderVideos(videos);
  renderTestimonials(testimonials);
}

async function init() {
  bindNavigation();
  bindReveal();
  bindPortfolioControls();
  bindForms();

  if (elements.year) {
    elements.year.textContent = new Date().getFullYear();
  }

  try {
    await loadData();
  } catch (error) {
    elements.portfolioGrid.innerHTML = `
      <article class="empty-state">
        <p class="meta-label">Connection issue</p>
        <h3>Content failed to load.</h3>
        <p>${error.message}</p>
      </article>
    `;
  }
}

init();
