(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const iconSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
  const grid = $("products-grid");
  const chips = $("chips");
  const searchInput = $("q");
  const empty = $("empty");
  const clearButton = $("clear");

  if (!grid || !chips || !searchInput || !empty || !clearButton) return;

  let site;
  let data;
  let activeType = "all";
  let query = "";
  let firstRender = true;

  function setState(state) {
    grid.dataset.state = state;
    grid.setAttribute("aria-busy", String(state === "loading"));
    searchInput.disabled = state !== "ready";
    if (state !== "ready") empty.hidden = true;
    if (state === "loading") grid.innerHTML = '<div class="skeleton"></div>'.repeat(6);
    if (state === "error") {
      grid.innerHTML = '<div class="catalogue-error" role="alert"><p>The catalogue didn\'t load. Check your connection.</p><button type="button" class="button button-primary">Try again</button></div>';
      grid.querySelector("button").addEventListener("click", init);
    }
  }

  function syncUrl() {
    const url = new URL(location.href);
    activeType === "all" ? url.searchParams.delete("type") : url.searchParams.set("type", activeType);
    query ? url.searchParams.set("q", query) : url.searchParams.delete("q");
    history.replaceState(history.state, "", url);
  }

  function productId(product) {
    return product.id || (product.title || "product")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function createProductCard(product, index, types) {
    const anchor = document.createElement("a");
    anchor.className = "product-card";
    anchor.href = "product.html?id=" + encodeURIComponent(productId(product));
    anchor.setAttribute("aria-label", "View details for " + (product.title || "product"));
    if (firstRender) anchor.dataset.reveal = "up";
    anchor.style.setProperty("--card-index", String(index % 10));

    const header = document.createElement("div");
    header.className = "card-head";

    const icon = document.createElement("div");
    icon.className = "product-icon";

    const iconPath = typeof product.icon === "string" ? product.icon.trim() : "";
    if (iconPath && (iconPath.startsWith("https://") || iconPath.startsWith("http://") || iconPath.startsWith("assets/") || iconPath.startsWith("./"))) {
      const image = document.createElement("img");
      image.src = iconPath;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.width = 60;
      image.height = 60;
      image.addEventListener("error", () => { image.src = "assets/favicon-192.png"; }, { once: true });
      icon.append(image);
    } else {
      icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5zM4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';
    }
    header.append(icon);

    const badgeText = Object.prototype.hasOwnProperty.call(product, "badge")
      ? (typeof product.badge === "string" ? product.badge.trim() : "")
      : (product.new ? "Just launched" : "");
    if (badgeText) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = badgeText;
      header.append(badge);
    }

    const title = document.createElement("h3");
    title.textContent = product.title || "Untitled";

    const description = document.createElement("p");
    description.textContent = product.description || "A project from The Fullstack Failures.";

    const meta = document.createElement("div");
    meta.className = "meta";
    const type = types[product.type] || {};
    [product.price, product.version, product.size, type.platform]
      .filter((value) => typeof value === "string" && value.trim())
      .forEach((value) => {
        const item = document.createElement("span");
        item.textContent = value;
        meta.append(item);
      });

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";
    const category = document.createElement("span");
    category.className = "category";
    category.textContent = type.label || "More";

    const cta = document.createElement("span");
    cta.className = "card-cta";
    const customButton = typeof product.button === "string" ? product.button.trim() : "";
    cta.append(document.createTextNode(customButton || type.action || "Open"));
    cta.insertAdjacentHTML("beforeend", iconSvg);

    bottom.append(category, cta);
    anchor.append(header, title, description, meta, bottom);
    return anchor;
  }

  function render() {
    chips.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.key === activeType));
    });

    const products = Array.isArray(data.products) ? data.products : [];
    const types = data.types || {};
    const shown = products.filter((product) => {
      const matchesType = activeType === "all" || product.type === activeType;
      const searchable = [
        product.title,
        product.description,
        product.type,
        (product.tags || []).join(" ")
      ].join(" ").toLowerCase();
      return matchesType && (!query || searchable.includes(query));
    });

    grid.replaceChildren(...shown.map((product, index) => createProductCard(product, index, types)));
    empty.hidden = shown.length > 0;

    const count = $("collection-count");
    if (count) count.textContent = String(products.length).padStart(2, "0");
    const heroCount = $("project-count");
    if (heroCount) heroCount.textContent = String(products.length).padStart(2, "0");

    firstRender = false;
    syncUrl();
    if (window.siteExperience?.observe) window.siteExperience.observe(grid);
  }

  async function init() {
    setState("loading");
    try {
      const responses = await Promise.all([
        fetch("data/site.json", { cache: "no-cache" }),
        fetch("data/products.json", { cache: "no-cache" })
      ]);
      if (!responses[0].ok || !responses[1].ok) throw new Error("Product catalogue request failed");
      [site, data] = await Promise.all(responses.map((response) => response.json()));
    } catch (error) {
      console.error("Could not load product catalogue:", error);
      setState("error");
      return;
    }

    document.title = (site.name || "The Fullstack Failures") + " — Independent Build Studio";
    const footer = $("footer");
    if (footer && site.footer) {
      const footerCopy = footer.querySelector("#footer");
      if (footerCopy) footerCopy.textContent = site.footer;
    }

    const products = Array.isArray(data.products) ? data.products : [];
    const types = data.types || {};
    const allTypes = [...new Set(products.map((product) => product.type || "other"))];

    const createFilter = (key, label) => {
      const button = document.createElement("button");
      button.className = "chip";
      button.type = "button";
      button.dataset.key = key;
      button.textContent = label;
      
      button.addEventListener("click", () => {
        activeType = key;
        render();
      });
      chips.append(button);
    };

    chips.replaceChildren();
    chips.setAttribute("role", "group");
    createFilter("all", "All builds");
    allTypes.forEach((key) => createFilter(key, (types[key] || {}).label || key));

    searchInput.addEventListener("input", (event) => {
      query = event.target.value.trim().toLowerCase();
      render();
    });

    clearButton.addEventListener("click", () => {
      query = "";
      activeType = "all";
      searchInput.value = "";
      render();
      searchInput.focus();
    });

    const params = new URLSearchParams(location.search);
    activeType = allTypes.includes(params.get("type")) ? params.get("type") : "all";
    query = (params.get("q") || "").trim().toLowerCase();
    searchInput.value = query;
    setState("ready");
    render();
  }

  init();
})();