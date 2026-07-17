"use strict";
const CACHE_NAME = "csalasvedelem-6915584da719";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./library.html",
  "./app.css",
  "./app.js",
  "./manifest.webmanifest",
  "./search-index.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./documents/readme.html",
  "./documents/plan.html",
  "./documents/mobile-pwa.html",
  "./documents/00-project-overview.html",
  "./documents/01-problem-and-social-impact.html",
  "./documents/02-user-groups-and-use-cases.html",
  "./documents/03-product-requirements.html",
  "./documents/04-mvp-scope.html",
  "./documents/05-risk-scoring.html",
  "./documents/06-system-architecture-options.html",
  "./documents/07-recommended-architecture.html",
  "./documents/08-data-flow.html",
  "./documents/09-threat-model.html",
  "./documents/10-data-protection.html",
  "./documents/11-external-services.html",
  "./documents/12-official-domain-database.html",
  "./documents/13-ai-usage-and-fallback.html",
  "./documents/14-test-data-workflow.html",
  "./documents/15-testing-and-quality.html",
  "./documents/16-accessibility-and-ux.html",
  "./documents/17-legal-checklist.html",
  "./documents/18-crowdfunding-plan.html",
  "./documents/19-marketing-workflow.html",
  "./documents/20-sustainability-model.html",
  "./documents/21-development-roadmap.html",
  "./documents/22-operational-model.html",
  "./documents/23-incident-response.html",
  "./documents/24-risk-register.html",
  "./documents/25-critical-review.html",
  "./documents/26-open-questions.html",
  "./documents/27-next-session-handoff.html",
  "./documents/28-post-mvp-backlog.html",
  "./documents/29-emergency-guidance-content.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("csalasvedelem-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: request.mode === "navigate" }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => request.mode === "navigate" ? caches.match("./index.html") : Response.error());
    })
  );
});
