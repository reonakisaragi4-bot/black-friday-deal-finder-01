// A deal finder: the list with search and filters, and a page for each deal,
// on hash routes. The deals live in data.js, so the site needs no network
// to show them; each deal links out to its store.
//
//   #/            the list, with search, category, store, discount and
//                 verdict filters, and sorting
//   #/deal/<id>   one deal, with its verdict and source
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from "./data.js";
import { dealPage, listPage, missingPage, percentOff, saveAmount } from "./views.js";

const app = document.getElementById("app");

const filters = { q: "", cat: "", store: "", minOff: 0, verdict: "", sort: "off" };

export function applyFilters(all, f) {
  const q = f.q.trim().toLowerCase();
  let shown = all.filter(
    (d) =>
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (f.cat === "" || d.category === f.cat) &&
      (f.store === "" || d.store === f.store) &&
      percentOff(d) >= f.minOff &&
      (f.verdict === "" || d.verdict === f.verdict),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saveAmount(b) - saveAmount(a),
    save: (a, b) => saveAmount(b) - saveAmount(a),
    low: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return [...shown].sort(by[f.sort] || by.off);
}

function renderList() {
  const shown = applyFilters(deals, filters);
  document.title = "Deal Scout — Black Friday & Cyber Monday 2026";
  app.innerHTML = listPage(deals, shown, { ...filters, categories: CATEGORIES, stores: STORES });
  const rerender = () => {
    // Re-render the whole list page but keep focus in the search box.
    const active = document.activeElement && document.activeElement.id;
    const qVal = document.getElementById("q") ? document.getElementById("q").value : filters.q;
    renderList();
    if (active === "q") {
      const q = document.getElementById("q");
      if (q) {
        q.value = qVal;
        q.focus();
        q.setSelectionRange(q.value.length, q.value.length);
      }
    }
  };
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const verdict = document.getElementById("verdict");
  const sort = document.getElementById("sort");
  const clear = document.getElementById("clear");
  if (q) q.addEventListener("input", () => { filters.q = q.value; rerender(); });
  if (cat) cat.addEventListener("change", () => { filters.cat = cat.value; rerender(); });
  if (store) store.addEventListener("change", () => { filters.store = store.value; rerender(); });
  if (minoff) minoff.addEventListener("change", () => { filters.minOff = Number(minoff.value); rerender(); });
  if (verdict) verdict.addEventListener("change", () => { filters.verdict = verdict.value; rerender(); });
  if (sort) sort.addEventListener("change", () => { filters.sort = sort.value; rerender(); });
  if (clear) clear.addEventListener("click", () => {
    Object.assign(filters, { q: "", cat: "", store: "", minOff: 0, verdict: "", sort: "off" });
    rerender();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Scout`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
