(() => {
  const story = document.querySelector(".scroll-story");
  if (!story || !CSS.supports("position", "sticky")) return;

  const pin = story.querySelector(".story-pin");
  const header = document.querySelector(".site-header");
  const preference = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 440px)");
  const rail = document.createElement("div");
  rail.className = "story-anchors";
  rail.setAttribute("aria-hidden", "true");

  const scenes = Array.from(story.querySelectorAll(".story-scene"), (scene, index) => {
    const marker = document.createElement("span");
    marker.className = "story-anchor";
    marker.id = scene.id;
    marker.style.setProperty("--story-index", index);
    rail.append(marker);
    return {
      scene,
      marker,
      link: story.querySelector('.story-chapters [href="#' + scene.id + '"]')
    };
  });

  const end = scenes.length - 1;
  const length = end + 0.45;
  story.style.setProperty("--story-length", length);

  let pinned = false;
  let headerHeight = 0;
  let frame = 0;
  let current = -1;
  let lastPosition = -1;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function ease(start, finish, value) {
    const progress = clamp((value - start) / (finish - start), 0, 1);
    return progress * progress * (3 - 2 * progress);
  }

  function selectChapter(index) {
    scenes.forEach(({ scene, link }, i) => {
      const active = i === index;
      scene.inert = index !== -1 && !active;
      if (scene.inert) scene.setAttribute("aria-hidden", "true");
      else scene.removeAttribute("aria-hidden");

      if (active) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    current = index;
  }

  function render() {
    frame = 0;
    if (!pinned) return;

    const bounds = story.getBoundingClientRect();
    const step = (bounds.height - pin.offsetHeight) / length;
    if (step <= 0) return;

    const position = clamp((headerHeight - bounds.top) / step, 0, length);
    if (position === lastPosition) return;
    lastPosition = position;

    const playhead = Math.min(position, end);
    const from = Math.floor(playhead);
    const blend = ease(0.2, 0.8, playhead - from);
    const active = Math.round(playhead);

    scenes.forEach(({ scene }, index) => {
      const drift = clamp(playhead - index, -1, 1);
      const entering = index === from + 1;
      const leaving = index === from;

      scene.style.setProperty("--story-drift", drift);
      scene.style.setProperty("--story-background-alpha", leaving ? 1 : entering ? blend : 0);
      scene.style.setProperty("--story-object-alpha", leaving ? 1 - blend : entering ? blend : 0);
      scene.style.setProperty("--story-copy-alpha", index === active ? 1 - ease(0.16, 0.49, Math.abs(drift)) : 0);
    });

    pin.style.setProperty("--story-progress", position / length);
    if (active !== current) selectChapter(active);
  }

  function requestRender() {
    if (pinned && !frame) frame = requestAnimationFrame(render);
  }

  function updateSize() {
    headerHeight = header.offsetHeight;
    story.style.setProperty("--story-top", headerHeight + "px");
    requestRender();
  }

  function visibleChapter() {
    const bounds = story.getBoundingClientRect();
    if (bounds.bottom <= headerHeight || bounds.top >= window.innerHeight) return -1;
    if (pinned) return current;

    const midpoint = (headerHeight + window.innerHeight) / 2;
    return scenes.findIndex(({ scene }) => {
      const section = scene.getBoundingClientRect();
      return section.top <= midpoint && section.bottom > midpoint;
    });
  }

  function setMode(keepChapter) {
    if (pinned === preference.matches) return;
    const previous = keepChapter ? visibleChapter() : -1;
    pinned = preference.matches;
    lastPosition = -1;

    if (pinned) {
      scenes.forEach(({ scene }) => scene.removeAttribute("id"));
      story.append(rail);
      story.setAttribute("data-pinned", "");
      render();
    } else {
      rail.remove();
      scenes.forEach(({ scene, marker }) => { scene.id = marker.id; });
      story.removeAttribute("data-pinned");
      selectChapter(-1);
    }

    const initial = keepChapter ? previous : scenes.findIndex(({ marker }) => "#" + marker.id === window.location.hash);
    if (initial !== -1) {
      const target = pinned ? scenes[initial].marker : scenes[initial].scene;
      target.scrollIntoView({ behavior: "instant", block: "start" });
    }
    requestRender();
  }

  updateSize();
  setMode(false);
  preference.addEventListener("change", () => setMode(true));
  window.addEventListener("scroll", requestRender, { passive: true });
  window.addEventListener("resize", updateSize, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(updateSize).observe(header);
})();
