/* Standalone PWA Bootstrapper for Uptech Razing (Android + iOS) */
(() => {
  const CACHE_VERSION = "v4";
  const CACHE_NAME = `uptech-razing-${CACHE_VERSION}`;

  const SVG_LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120"><defs><linearGradient id="badgeBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#171b24"/><stop offset="100%" stop-color="#0c0e12"/></linearGradient><linearGradient id="racingAccent" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff6b42"/><stop offset="100%" stop-color="#ee4d2d"/></linearGradient></defs><rect x="6" y="6" width="108" height="108" rx="26" fill="url(#badgeBg)" stroke="#ff4d2d" stroke-opacity="0.65" stroke-width="3"/><g transform="translate(14, 21) scale(3.05)"><path d="M8.5 23L6.5 17.5L8.5 15.5L10.5 17.5L8.5 23Z" fill="url(#racingAccent)"/><path d="M8.5 18V3.5M8.5 3.5L2.5 11.5L7.5 9.5L8.5 3.5ZM8.5 3.5L14.5 11.5L9.5 9.5L8.5 3.5Z" fill="url(#racingAccent)" stroke="url(#racingAccent)" stroke-width="1.6" stroke-linejoin="round"/><g transform="skewX(-14) translate(6, 0)"><rect x="13" y="4" width="3.2" height="3.2" fill="#ffffff"/><rect x="19.4" y="4" width="3.2" height="3.2" fill="#ffffff"/><rect x="16.2" y="7.2" width="3.2" height="3.2" fill="#ff5a2a"/><rect x="22.6" y="7.2" width="3.2" height="3.2" fill="#ff5a2a"/><rect x="13" y="10.4" width="3.2" height="3.2" fill="#ff5a2a"/><rect x="19.4" y="10.4" width="3.2" height="3.2" fill="#ff5a2a"/><rect x="13" y="16.8" width="3.2" height="3.2" fill="#ffffff"/><rect x="19.4" y="16.8" width="3.2" height="3.2" fill="#ffffff"/></g></g></svg>`;

  function rasterizeSvgToPngDataUrl(svgMarkup, size) {
    return new Promise(resolve => {
      const svgUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgMarkup)}`;
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            ctx.clearRect(0, 0, size, size);
            ctx.drawImage(img, 0, 0, size, size);
            resolve(canvas.toDataURL("image/png"));
          } catch {
            resolve(svgUrl);
          }
        };
        img.onerror = () => resolve(svgUrl);
        img.src = svgUrl;
      } catch {
        resolve(svgUrl);
      }
    });
  }

  async function applyManifestAndIcons() {
    const svgUri = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(SVG_LOGO)}`;
    const [png192, png512] = await Promise.all([
      rasterizeSvgToPngDataUrl(SVG_LOGO, 192),
      rasterizeSvgToPngDataUrl(SVG_LOGO, 512)
    ]);

    const appleIcon = document.getElementById("appleTouchIcon");
    if (appleIcon) appleIcon.href = `./uptech-razing-logo.svg?${CACHE_VERSION}`;

    const appleIcon120 = document.getElementById("appleTouchIcon120");
    if (appleIcon120) appleIcon120.href = `./uptech-razing-logo.svg?${CACHE_VERSION}`;

    const favicon = document.getElementById("faviconSvg");
    if (favicon) favicon.href = `./uptech-razing-logo.svg?${CACHE_VERSION}`;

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
          { src: svgUri, sizes: "120x120", type: "image/svg+xml", purpose: "any" },
          { src: png192 || svgUri, sizes: "192x192", type: "image/png", purpose: "any" },
          { src: png512 || svgUri, sizes: "512x512", type: "image/png", purpose: "any maskable" }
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