// Pure filtering, sorting, and price math helpers for FridayLedger.

export function percentOff(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarsSaved(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function uniqueStores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort((a, b) => a.localeCompare(b));
}

export function filterDeals(deals, state) {
  const q = (state.query || '').trim().toLowerCase();
  const minDisc = Number(state.minDiscount || 0);

  const filtered = deals.filter((d) => {
    if (state.category && state.category !== 'all' && d.category !== state.category) return false;
    if (state.store && state.store !== 'all' && d.store !== state.store) return false;
    if (minDisc > 0 && percentOff(d) < minDisc) return false;
    if (q !== '') {
      const hay = `${d.title} ${d.store} ${d.category} ${d.signal} ${d.source} ${d.evidence}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (state.sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'savings-desc':
      sorted.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
      break;
    case 'discount-desc':
    default:
      sorted.sort((a, b) => percentOff(b) - percentOff(a) || dollarsSaved(b) - dollarsSaved(a));
      break;
  }
  return sorted;
}
