// Branch menu for the site header. The publish workflow adds this file to
// every branch's build and writes branches.json at the site root.
(function () {
  var here = new URL(".", document.currentScript.src).href; // this build's root
  var siteRoot = here.replace(/preview\/[^\/]+\/$/, "");
  var current = here.slice(siteRoot.length); // "" for main, "preview/<slug>/" otherwise
  var branches = null;

  fetch(siteRoot + "branches.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) { branches = list; ensure(); })
    .catch(function () {});

  function ensure() {
    if (!branches || branches.length < 2 || document.getElementById("branch-switcher")) return;

    var select = document.createElement("select");
    select.id = "branch-switcher";
    select.title = "Switch branch";
    select.setAttribute("aria-label", "Switch branch");
    addStyle();
    branches.forEach(function (b) {
      var opt = document.createElement("option");
      opt.value = b.path;
      opt.textContent = b.name;
      if (b.path === current) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () { go(select.value); });

    var header = document.querySelector(".md-header__inner");
    if (header) {
      var before = header.querySelector(".md-search, .md-header__source");
      header.insertBefore(select, before || null);
    } else {
      select.style.cssText = "position:fixed;right:1rem;bottom:1rem;z-index:10";
      document.body.appendChild(select);
    }
  }

  // The menu uses the page's own text and background colors (from the
  // theme), so it reads the same in light and dark mode in every browser.
  function addStyle() {
    if (document.getElementById("branch-switcher-style")) return;
    var css = document.createElement("style");
    css.id = "branch-switcher-style";
    css.textContent =
      "#branch-switcher,#branch-switcher option{" +
      "color:var(--md-default-fg-color,#000);background-color:var(--md-default-bg-color,#fff)}" +
      "#branch-switcher{margin:0 .6rem;padding:.15rem .3rem;font:inherit;font-size:.7rem;" +
      "border:0;border-radius:.2rem;cursor:pointer;max-width:10rem}" +
      "[data-md-color-scheme=slate] #branch-switcher{color-scheme:dark}";
    document.head.appendChild(css);
  }

  // Open the same page on the other branch, or that branch's home page
  // if the page isn't there.
  function go(path) {
    var target = siteRoot + path;
    var page = location.href.split("#")[0].split("?")[0].slice(here.length);
    if (!page) { location.href = target; return; }
    fetch(target + page, { method: "HEAD" })
      .then(function (r) { location.href = r.ok ? target + page : target; })
      .catch(function () { location.href = target; });
  }

  // The theme swaps page content without a full reload, so put the menu
  // back whenever the header is redrawn.
  new MutationObserver(ensure).observe(document.documentElement, { childList: true, subtree: true });
})();
