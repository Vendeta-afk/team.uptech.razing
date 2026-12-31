/* Standalone PWA Bootstrapper for Uptech Razing (Android + iOS) */
(() => {
  const CACHE_VERSION = "v5";
  const CACHE_NAME = `uptech-razing-${CACHE_VERSION}`;
  const LOGO_URL = `./uptech_razing_logo.dvg?${CACHE_VERSION}`;

  function applyManifestAndIcons() {
    const appleIcon = document.getElementById("appleTouchIcon");
    if (appleIcon) appleIcon.href = LOGO_URL;

    const appleIcon120 = document.getElementById("appleTouchIcon120");
    if (appleIcon120) appleIcon120.href = LOGO_URL;

    const favicon = document.getElementById("faviconSvg");
    if (favicon) favicon.href = LOGO_URL;

    const manifestLink = document.getElementById("shortcutManifest");
    if (manifestLink) {
      const manifest = {
        name: "Uptech Razing",
        short_name: "Uptech Razing",
        description: "Uptech Razing motorcycle parts inventory, barcode scanner, and service appointments.",
        start_url: "./",
        scope: "./",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait-primary",
        background_color: "#0c0e12",
        theme_color: "#0c0e12",
        categories: ["shopping", "automotive", "utilities"],
        icons: [
          { src: LOGO_URL, sizes: "120x120", type: "image/svg+xml", purpose: "any" },
          { src: LOGO_URL, sizes: "192x192", type: "image/svg+xml", purpose: "any" },
          { src: LOGO_URL, sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" }
        ]
      };
      manifestLink.href = `data:application/manifest+json;charset=UTF-8,${encodeURIComponent(JSON.stringify(manifest))}`;
    }
  }

  async function purgeOldCaches() {
    try {
      if (!("caches" in window)) return;
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    } catch {}
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    navigator.serviceWorker
      .register(`./sw.js?v=${CACHE_VERSION}`, { scope: "./" })
      .then(reg => reg.update().catch(() => {}))
      .catch(() => {});
  }

  applyManifestAndIcons().finally(() => {
    purgeOldCaches();
    registerServiceWorker();
  });
})();