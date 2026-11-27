// HTML rendering for the deal finder list, filter bar, cards, and deal detail view.

import { dollarsSaved, percentOff } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  n % 1 === 0
    ? `$${n.toLocaleString('en-US')}`
    : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const SIGNAL_CLASS = {
  'New low': 'signal-new-low',
  'Strong deal': 'signal-strong',
  'Routine sale': 'signal-routine',
  Inflated: 'signal-inflated',
};

const CAT_LABELS = {
  all: 'All categories',
  tech: 'Tech',
  gaming: 'Gaming',
  home: 'Home',
  appliances: 'Appliances',
  toys: 'Toys',
  fashion: 'Fashion',
  beauty: 'Beauty',
};

function signalBadge(signal) {
  const cls = SIGNAL_CLASS[signal] || 'signal-routine';
  return `<span class="signal-badge ${cls}">${escape(signal)}</span>`;
}

export function dealCard(d) {
  const off = percentOff(d);
  const saved = dollarsSaved(d);
  return `<article class="deal-card">
  <div class="card-top">
    <span class="cat-pill">${escape(CAT_LABELS[d.category] || d.category)}</span>
    ${signalBadge(d.signal)}
  </div>
  <h2 class="card-title"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="card-store-row">
    <span class="store-name">${escape(d.store)}</span>
    <a class="store-ext" href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">View at ${escape(d.store)} &#8599;</a>
  </div>
  <div class="price-row">
    <span class="price-now">${usd(d.price)}</span>
    <s class="price-was">${usd(d.was)}</s>
    <span class="discount-pill">${off}% off</span>
  </div>
  <p class="card-evidence">${escape(d.evidence)}</p>
  <div class="card-meta">
    <span>Save ${usd(saved)}</span>
    <span>${escape(d.source)} &middot; ${escape(d.checked)}</span>
  </div>
</article>`;
}

export function renderCards(deals) {
  if (deals.length === 0) {
    return `<div class="empty-state">
      <h2>No deals match your filters</h2>
      <p>Try clearing the search query or lowering the minimum discount threshold.</p>
      <button type="button" class="btn-reset" data-action="reset-filters">Reset all filters</button>
    </div>`;
  }
  return deals.map(dealCard).join('');
}

export function listView(allDeals, filteredDeals, stores, categories, state) {
  const newLows = allDeals.filter((d) => d.signal === 'New low').length;
  const maxOff = Math.max(...allDeals.map(percentOff));
  const hasFilter =
    state.query.trim() !== '' ||
    state.category !== 'all' ||
    state.store !== 'all' ||
    Number(state.minDiscount) > 0;

  return `<section class="hero-strip">
  <div>
    <h1>Verified Black Friday Deals</h1>
    <p class="hero-sub">Live prices checked Nov 27, 2026 (WIB) across ${stores.length} major US retailers with honest price-history signals.</p>
  </div>
  <div class="hero-stats" aria-label="Dataset summary">
    <div class="stat-box"><strong>${allDeals.length}</strong><span>Verified deals</span></div>
    <div class="stat-box"><strong>${newLows}</strong><span>New lows</span></div>
    <div class="stat-box"><strong>${maxOff}%</strong><span>Top discount</span></div>
  </div>
</section>

<section class="controls-panel" aria-label="Search and filter deals">
  <div class="controls-row">
    <label class="control-search">
      <span class="sr-only">Search deals</span>
      <input id="filter-query" type="search" placeholder="Search product, store, or signal..." value="${escape(state.query)}">
    </label>
    <label class="control-select">
      <span>Store</span>
      <select id="filter-store">
        <option value="all"${state.store === 'all' ? ' selected' : ''}>All stores</option>
        ${stores.map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('')}
      </select>
    </label>
    <label class="control-select">
      <span>Min off</span>
      <select id="filter-discount">
        <option value="0"${Number(state.minDiscount) === 0 ? ' selected' : ''}>Any %</option>
        <option value="20"${Number(state.minDiscount) === 20 ? ' selected' : ''}>20%+ off</option>
        <option value="30"${Number(state.minDiscount) === 30 ? ' selected' : ''}>30%+ off</option>
        <option value="40"${Number(state.minDiscount) === 40 ? ' selected' : ''}>40%+ off</option>
        <option value="50"${Number(state.minDiscount) === 50 ? ' selected' : ''}>50%+ off</option>
      </select>
    </label>
    <label class="control-select">
      <span>Sort</span>
      <select id="filter-sort">
        <option value="discount-desc"${state.sort === 'discount-desc' ? ' selected' : ''}>Highest % off</option>
        <option value="savings-desc"${state.sort === 'savings-desc' ? ' selected' : ''}>Biggest $ saved</option>
        <option value="price-asc"${state.sort === 'price-asc' ? ' selected' : ''}>Lowest price</option>
        <option value="price-desc"${state.sort === 'price-desc' ? ' selected' : ''}>Highest price</option>
      </select>
    </label>
  </div>
  <div class="cat-bar" role="tablist" aria-label="Filter by category">
    <button type="button" class="cat-btn${state.category === 'all' ? ' active' : ''}" data-category="all">All (${allDeals.length})</button>
    ${categories
      .map((c) => {
        const count = allDeals.filter((d) => d.category === c).length;
        return `<button type="button" class="cat-btn${state.category === c ? ' active' : ''}" data-category="${escape(c)}">${escape(CAT_LABELS[c] || c)} (${count})</button>`;
      })
      .join('')}
  </div>
</section>

<div class="results-bar">
  <span id="results-count">Showing <strong>${filteredDeals.length}</strong> of ${allDeals.length} deals</span>
  ${hasFilter ? '<button type="button" class="btn-clear" data-action="reset-filters">Clear filters</button>' : ''}
</div>

<section class="deals-grid" id="deals-grid">${renderCards(filteredDeals)}</section>`;
}

export function detailView(d, allDeals) {
  const off = percentOff(d);
  const saved = dollarsSaved(d);
  const related = allDeals.filter((item) => item.category === d.category && item.id !== d.id).slice(0, 3);

  return `<nav class="breadcrumb"><a href="#/">&larr; Back to all deals</a></nav>
<article class="detail-card">
  <div class="detail-header">
    <div class="detail-badges">
      <span class="cat-pill">${escape(CAT_LABELS[d.category] || d.category)}</span>
      ${signalBadge(d.signal)}
    </div>
    <h1>${escape(d.title)}</h1>
    <p class="detail-store-line">Sold at <strong>${escape(d.store)}</strong> &middot; Verified ${escape(d.checked)}</p>
  </div>

  <div class="detail-price-panel">
    <div class="detail-price-main">
      <span class="detail-now">${usd(d.price)}</span>
      <s class="detail-was">Usual ${usd(d.was)}</s>
    </div>
    <div class="detail-savings">
      <span class="discount-pill large">${off}% OFF</span>
      <span class="saved-text">You save ${usd(saved)}</span>
    </div>
  </div>

  <div class="signal-callout ${SIGNAL_CLASS[d.signal] || 'signal-routine'}">
    <strong>Deal Signal: ${escape(d.signal)}</strong>
    <p>${escape(d.evidence)}</p>
  </div>

  <dl class="detail-specs">
    <dt>Retailer</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(CAT_LABELS[d.category] || d.category)}</dd>
    <dt>Check time</dt><dd>${escape(d.checked)}</dd>
    <dt>Source read</dt><dd>${escape(d.source)}</dd>
    <dt>Store URL</dt><dd class="url-dd">${escape(d.url)}</dd>
  </dl>

  <div class="detail-actions">
    <a class="btn-primary" href="${escape(d.url)}" target="_blank" rel="noopener noreferrer">Open deal at ${escape(d.store)} &#8599;</a>
    <a class="btn-secondary" href="#/">Browse more deals</a>
  </div>
</article>

${
  related.length > 0
    ? `<section class="related-section">
  <h2>More in ${escape(CAT_LABELS[d.category] || d.category)}</h2>
  <div class="deals-grid">${related.map(dealCard).join('')}</div>
</section>`
    : ''
}`;
}

export function missingView() {
  return `<div class="empty-state">
    <h1>Deal not found</h1>
    <p>That deal link does not match any verified Black Friday entry.</p>
    <a class="btn-primary" href="#/">See all verified deals</a>
  </div>`;
}
