const motionAllowed = window.matchMedia("(prefers-reduced-motion: no-preference)");
trackCurrentSection();

if (motionAllowed.matches && "IntersectionObserver" in window) {
  const featured = document.querySelector(".featured-card");
  const metrics = document.querySelector(".metrics");

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      if (entry.target === featured) {
        featured.classList.add("in-view");
      } else {
        animateMetrics(metrics.querySelectorAll("[data-count]"));
      }

      observer.unobserve(entry.target);
    }
  }, { threshold: 0.25 });

  observer.observe(featured);
  observer.observe(metrics);
}

function animateMetrics(counters) {
  const start = performance.now();
  const duration = 650;

  function render(now) {
    const progress = Math.min((now - start) / duration, 1);
    const easedProgress = 1 - (1 - progress) ** 3;

    for (const counter of counters) {
      const target = Number(counter.dataset.count);
      counter.textContent = String(Math.round(target * easedProgress)).padStart(
        counter.dataset.count.length,
        "0"
      );
    }

    if (progress < 1) requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

function trackCurrentSection() {
  const sections = Array.from(document.querySelectorAll('.site-header nav a[href^="#"]'), (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(({ section }) => section);
  if (!sections.length) return;

  let activeLink = null;
  let frame = 0;

  function update() {
    frame = 0;
    const viewportHeight = window.innerHeight;
    const scrollMargin = parseFloat(getComputedStyle(sections[0].section).scrollMarginTop) || 0;
    const activationLine = Math.max(scrollMargin + 1, Math.min(viewportHeight * 0.25, 220));
    const maxScroll = document.documentElement.scrollHeight - viewportHeight;
    let nextLink = null;

    for (const { link, section } of sections) {
      if (section.getBoundingClientRect().top > activationLine) break;
      nextLink = link;
    }

    if (maxScroll > 1 && window.scrollY >= maxScroll - 2) {
      nextLink = sections[sections.length - 1].link;
    }

    if (activeLink === nextLink) return;
    if (activeLink) activeLink.removeAttribute("aria-current");
    if (nextLink) nextLink.setAttribute("aria-current", "location");
    activeLink = nextLink;
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  if ("ResizeObserver" in window) new ResizeObserver(scheduleUpdate).observe(document.querySelector("main"));
  update();
}
