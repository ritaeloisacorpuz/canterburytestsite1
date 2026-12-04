(function () {
  const TARGET_STYLESHEET = "styles.css";

  function ensureStylesheetLoaded() {
    const existing = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).some(
      (link) => (link.getAttribute("href") || "").includes(TARGET_STYLESHEET)
    );

    if (!existing) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = TARGET_STYLESHEET;
      document.head.appendChild(link);
    }
  }

  function applyThemeSync(container, componentName) {
    if (!container) return;
    container.setAttribute("data-modular-component", componentName);
    container.setAttribute("data-theme-source", TARGET_STYLESHEET);
  }

  async function injectComponent(placeholderId, url, componentName) {
    const placeholder = document.getElementById(placeholderId);
    if (!placeholder) return;

    applyThemeSync(placeholder, componentName);

    try {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`Failed to load ${url}: ${response.status}`);
      }
      const html = await response.text();
      placeholder.innerHTML = html;
      applyThemeSync(placeholder, componentName);
    } catch (error) {
      console.warn(`[include.js] Could not load ${url}:`, error);
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    ensureStylesheetLoaded();
    applyThemeSync(document.body, "page");

    await Promise.all([
      injectComponent("header-placeholder", "header.html", "header"),
      injectComponent("footer-placeholder", "footer.html", "footer")
    ]);
  });
})();
