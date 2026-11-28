// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page.

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saveAmount = (d) => d.was - d.price;
export const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

const VERDICTS = {
  "new-low": { label: "New low", cls: "v-low", hint: "Lowest price reported this season" },
  strong: { label: "Strong price", cls: "v-strong", hint: "A large cut on a real usual price" },
  modest: { label: "Modest deal", cls: "v-modest", hint: "A real cut, but small or bundle-only value" },
};

export function verdictChip(d) {
  const v = VERDICTS[d.verdict] || VERDICTS.modest;
  return `<span class="verdict ${v.cls}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saveAmount(d))}</p>
  <p class="verdict-row">${verdictChip(d)}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="links"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">Deal details</a> <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deal matches those filters. Clear the search or widen a filter.</p>';
  }
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

export function statsBar(all, shown) {
  const totalSave = all.reduce((s, d) => s + saveAmount(d), 0);
  const best = Math.max(...all.map(percentOff));
  const lows = all.filter((d) => d.verdict === "new-low").length;
  return `<p class="stats"><strong>${shown.length}</strong> of <strong>${all.length}</strong> deals shown &middot; <strong>${lows}</strong> new lows &middot; best cut <strong>${best}% off</strong> &middot; total savings if you bought them all <strong>${usd(Math.round(totalSave))}</strong></p>`;
}

export function listPage(all, shown, filters) {
  return `<h1>Black Friday &amp; Cyber Monday deals</h1>
<p class="lede">33 real deals, checked by hand on 28 Nov 2026 at Amazon, Best Buy, Walmart and Target. Every price names its store and the source that reported it &mdash; and every deal carries an honest verdict on whether it is really a deal.</p>
<form class="filters" id="filters" onsubmit="return false">
  <label>Search <input type="search" id="q" value="${escape(filters.q)}" placeholder="AirPods, TV, LEGO&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${filters.categories.map((c) => `<option${c === filters.cat ? " selected" : ""}>${escape(c)}</option>`).join("")}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${filters.stores.map((s) => `<option${s === filters.store ? " selected" : ""}>${escape(s)}</option>`).join("")}</select></label>
  <label>At least <select id="minoff"><option value="0"${filters.minOff === 0 ? " selected" : ""}>Any discount</option><option value="25"${filters.minOff === 25 ? " selected" : ""}>25% off</option><option value="40"${filters.minOff === 40 ? " selected" : ""}>40% off</option><option value="50"${filters.minOff === 50 ? " selected" : ""}>50% off</option></select></label>
  <label>Verdict <select id="verdict"><option value="">Any verdict</option><option value="new-low"${filters.verdict === "new-low" ? " selected" : ""}>New low only</option><option value="strong"${filters.verdict === "strong" ? " selected" : ""}>Strong price only</option><option value="modest"${filters.verdict === "modest" ? " selected" : ""}>Modest deal only</option></select></label>
  <label>Sort by <select id="sort"><option value="off"${filters.sort === "off" ? " selected" : ""}>Biggest discount</option><option value="save"${filters.sort === "save" ? " selected" : ""}>Biggest saving ($)</option><option value="low"${filters.sort === "low" ? " selected" : ""}>Lowest price</option><option value="az"${filters.sort === "az" ? " selected" : ""}>Name A&ndash;Z</option></select></label>
  <button type="button" id="clear">Clear filters</button>
</form>
<div id="stats">${statsBar(all, shown)}</div>
<div id="results">${dealRows(shown)}</div>`;
}

export function dealPage(d, siblings) {
  const v = VERDICTS[d.verdict] || VERDICTS.modest;
  const same = siblings.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="price-row big"><span class="price">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save big">You save ${usd(saveAmount(d))} off the usual price of ${usd(d.was)}.</p>
  <p class="verdict-block">${verdictChip(d)} <strong>${escape(v.label)}.</strong> ${escape(d.verdictNote)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off &mdash; save ${usd(saveAmount(d))}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
  <p class="note">Prices change fast during Black Friday weekend and stock runs out. The store link opens the product search at ${escape(d.store)} &mdash; confirm the live price there before buying.</p>
</article>
${same.length ? `<h2>More ${escape(d.category)} deals</h2><div class="grid">${same.map(dealCard).join("")}</div>` : ""}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
