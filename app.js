(() => {
  "use strict";

  let installPrompt = null;
  const installButtons = [...document.querySelectorAll("[data-install]")];
  const installDialog = document.getElementById("install-help");
  const status = document.querySelector("[data-connectivity]");
  const alreadyInstalled = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  if (alreadyInstalled) installButtons.forEach((button) => { button.hidden = true; });

  const updateConnectivity = () => {
    if (!status) return;
    const offline = !navigator.onLine;
    status.dataset.offline = String(offline);
    status.textContent = offline ? "Offline – minden dokumentum elérhető" : "Online – offline mód készen áll";
  };

  window.addEventListener("online", updateConnectivity);
  window.addEventListener("offline", updateConnectivity);
  updateConnectivity();

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButtons.forEach((button) => {
      button.hidden = false;
      button.textContent = "Telepítés";
    });
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButtons.forEach((button) => { button.hidden = true; });
  });

  installButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      if (installPrompt) {
        await installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        return;
      }
      if (installDialog?.showModal) installDialog.showModal();
    });
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => installDialog?.close());
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      const rootPrefix = document.documentElement.dataset.pwaRoot || "./";
      const serviceWorkerUrl = new URL(`${rootPrefix}sw.js`, document.baseURI);
      const serviceWorkerScope = new URL(rootPrefix, document.baseURI).pathname;
      navigator.serviceWorker.register(serviceWorkerUrl, { scope: serviceWorkerScope })
        .catch((error) => console.error("A service worker nem indult el:", error));
    });
  }

  const searchInput = document.querySelector("[data-search-input]");
  const resultList = document.querySelector("[data-search-results]");
  const resultCount = document.querySelector("[data-result-count]");

  if (searchInput && resultList && resultCount) {
    const normalize = (value) => value.toLocaleLowerCase("hu-HU").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[character]));
    const highlight = (value, terms) => {
      let output = escapeHtml(value);
      terms.filter(Boolean).forEach((term) => {
        const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        output = output.replace(new RegExp(`(${safe})`, "gi"), "<mark>$1</mark>");
      });
      return output;
    };

    let documents = [];

    const renderResults = () => {
      const rawQuery = searchInput.value.trim();
      const terms = normalize(rawQuery).split(/\s+/).filter(Boolean);
      const ranked = documents.map((document) => {
        const title = normalize(document.title);
        const text = normalize(document.text);
        const matches = terms.every((term) => title.includes(term) || text.includes(term));
        const score = terms.reduce((total, term) => total + (title.includes(term) ? 5 : 0) + (text.includes(term) ? 1 : 0), 0);
        return { ...document, matches, score };
      }).filter((document) => document.matches).sort((a, b) => b.score - a.score || a.order - b.order);

      const visible = rawQuery ? ranked : documents;
      resultCount.textContent = `${visible.length} dokumentum`;
      resultList.innerHTML = visible.map((document) => `
        <a class="pwa-result" href="${document.url}">
          <h2>${highlight(document.title, rawQuery ? rawQuery.split(/\s+/) : [])}</h2>
          <p>${highlight(document.excerpt, rawQuery ? rawQuery.split(/\s+/) : [])}</p>
        </a>`).join("");
    };

    fetch("search-index.json")
      .then((response) => response.json())
      .then((data) => {
        documents = data;
        renderResults();
        searchInput.disabled = false;
      })
      .catch(() => {
        resultCount.textContent = "A keresőindex nem tölthető be.";
      });

    searchInput.addEventListener("input", renderResults);
    const query = new URLSearchParams(location.search).get("q");
    if (query) searchInput.value = query;
  }
})();
