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
    select.style.cssText =
      "margin:0 .6rem;padding:.15rem .3rem;font:inherit;font-size:.7rem;" +
      "color:inherit;background:transparent;border:1px solid currentColor;" +
      "border-radius:.2rem;cursor:pointer;max-width:10rem";
    branches.forEach(function (b) {
      var opt = document.createElement("option");
      opt.value = b.path;
      opt.textContent = b.name;
      opt.style.color = "#000";
      if (b.path === current) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () { go(select.value); });

    var header = document.querySelector(".md-header__inner");
    if (header) {
      var before = header.querySelector(".md-search, .md-header__source");
      header.insertBefore(select, before || null);
    } else {
      select.style.cssText += ";position:fixed;right:1rem;bottom:1rem;z-index:10;background:#fff;color:#000";
      document.body.appendChild(select);
    }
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
