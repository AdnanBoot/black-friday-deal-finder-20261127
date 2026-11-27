// FridayLedger application wiring: hash routing, search/filter/sort state, and DOM updates.

import { CATEGORIES, deals } from './data.js';
import { filterDeals, uniqueStores } from './filters.js';
import { detailView, listView, missingView, renderCards } from './views.js';

const app = document.getElementById('app');
const stores = uniqueStores(deals);

const state = {
  query: '',
  category: 'all',
  store: 'all',
  minDiscount: '0',
  sort: 'discount-desc',
};

function syncStateFromHash() {
  const qIndex = location.hash.indexOf('?');
  if (qIndex === -1) {
    state.query = '';
    state.category = 'all';
    state.store = 'all';
    state.minDiscount = '0';
    state.sort = 'discount-desc';
    return;
  }
  const params = new URLSearchParams(location.hash.slice(qIndex + 1));
  state.query = params.get('q') ?? '';
  state.category = params.get('category') ?? 'all';
  state.store = params.get('store') ?? 'all';
  state.minDiscount = params.get('minDiscount') ?? '0';
  state.sort = params.get('sort') ?? 'discount-desc';
}

function resetState() {
  state.query = '';
  state.category = 'all';
  state.store = 'all';
  state.minDiscount = '0';
  state.sort = 'discount-desc';
  if (location.hash.includes('?')) {
    history.replaceState(null, '', '#/');
  }
}

function updateGridOnly() {
  const filtered = filterDeals(deals, state);
  const grid = document.getElementById('deals-grid');
  const countEl = document.getElementById('results-count');
  if (grid) grid.innerHTML = renderCards(filtered);
  if (countEl) {
    countEl.innerHTML = `Showing <strong>${filtered.length}</strong> of ${deals.length} deals`;
  }
  const resultsBar = document.querySelector('.results-bar');
  if (resultsBar) {
    const existingClear = resultsBar.querySelector('.btn-clear');
    const hasFilter =
      state.query.trim() !== '' ||
      state.category !== 'all' ||
      state.store !== 'all' ||
      Number(state.minDiscount) > 0;
    if (hasFilter && !existingClear) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-clear';
      btn.dataset.action = 'reset-filters';
      btn.textContent = 'Clear filters';
      resultsBar.appendChild(btn);
    } else if (!hasFilter && existingClear) {
      existingClear.remove();
    }
  }
}

function bindListEvents() {
  const queryInput = document.getElementById('filter-query');
  const storeSelect = document.getElementById('filter-store');
  const discountSelect = document.getElementById('filter-discount');
  const sortSelect = document.getElementById('filter-sort');

  queryInput?.addEventListener('input', (e) => {
    state.query = e.target.value;
    updateGridOnly();
  });

  storeSelect?.addEventListener('change', (e) => {
    state.store = e.target.value;
    updateGridOnly();
  });

  discountSelect?.addEventListener('change', (e) => {
    state.minDiscount = e.target.value;
    updateGridOnly();
  });

  sortSelect?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    updateGridOnly();
  });

  app.addEventListener('click', (e) => {
    const catBtn = e.target.closest('.cat-btn');
    if (catBtn) {
      state.category = catBtn.dataset.category || 'all';
      app.querySelectorAll('.cat-btn').forEach((b) => {
        b.classList.toggle('active', b === catBtn);
      });
      updateGridOnly();
      return;
    }
    const resetBtn = e.target.closest('[data-action="reset-filters"]');
    if (resetBtn) {
      resetState();
      render();
    }
  });
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | FridayLedger`;
    app.innerHTML = found ? detailView(found, deals) : missingView();
  } else {
    syncStateFromHash();
    document.title = 'FridayLedger · Verified Black Friday 2026 Deals';
    const filtered = filterDeals(deals, state);
    app.innerHTML = listView(deals, filtered, stores, CATEGORIES, state);
    bindListEvents();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
