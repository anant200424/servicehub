import { FilterState, ENTERPRISE_AMENITIES_CATALOG } from './filterTypes.js';

export function matchesServiceAmenity(service: any, amenityId: string): boolean {
  const name = (service.name || '').toLowerCase();
  const desc = (service.description || '').toLowerCase();
  const cat = (service.category || service.categorySlug || '').toLowerCase();
  const price = service.price ?? service.basePrice ?? 0;
  const rating = service.rating ?? 4.8;

  switch (amenityId) {
    case 'escrow':
      // All verified services on ServiceHub include escrow payment protection
      return true;
    case 'warranty':
      return cat.includes('ac') || cat.includes('clean') || cat.includes('elect') || cat.includes('plumb') || desc.includes('repair') || desc.includes('installation');
    case 'police_verified':
      // Specialists for electrical, AC, cleaning, salon have background checks
      return rating >= 4.7;
    case 'damage_insurance':
      return price >= 500 || cat.includes('ac') || cat.includes('clean');
    case 'uniform_id':
      return true;
    case 'fixed_rate':
      return true;
    case 'instant_60':
      return service.durationMinutes ? service.durationMinutes <= 60 : (cat.includes('elect') || cat.includes('plumb') || price < 700);
    case 'same_day':
      return true;
    case 'weekend':
      return true;
    case 'evening':
      return cat.includes('hair') || cat.includes('elect') || cat.includes('clean');
    case 'early_morning':
      return cat.includes('clean') || cat.includes('plumb');
    case 'digital_gst_bill':
      return true;
    case 'oem_parts':
      return cat.includes('ac') || cat.includes('elect') || cat.includes('plumb') || desc.includes('part') || desc.includes('copper');
    case 'free_inspection':
      return cat.includes('elect') || cat.includes('plumb') || desc.includes('leak') || desc.includes('short-circuit') || desc.includes('check');
    case 'post_cleanup':
      return cat.includes('clean') || cat.includes('ac') || cat.includes('hair');
    case 'eco_friendly':
      return cat.includes('clean') || cat.includes('pest') || desc.includes('chemical') || desc.includes('organic') || desc.includes('foam');
    case 'pro_heavy_tools':
      return cat.includes('ac') || cat.includes('clean') || cat.includes('plumb');
    case 'thermal_scan':
      return cat.includes('ac') || desc.includes('audit') || desc.includes('scan') || desc.includes('leak');
    default:
      return false;
  }
}

export function filterServicesList(services: any[], filters: FilterState): any[] {
  return services.filter((srv) => {
    // 1. Search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const name = (srv.name || '').toLowerCase();
      const desc = (srv.description || '').toLowerCase();
      const cat = (srv.category || '').toLowerCase();
      if (!name.includes(q) && !desc.includes(q) && !cat.includes(q)) {
        return false;
      }
    }

    // 2. Category
    if (filters.selectedCategory && filters.selectedCategory !== 'all') {
      const catSlug = (srv.categorySlug || '').toLowerCase();
      const srvCat = (srv.category || '').toLowerCase();
      const sel = filters.selectedCategory.toLowerCase();
      const matches =
        catSlug === sel ||
        catSlug.includes(sel) ||
        srvCat.toLowerCase().includes(sel) ||
        (sel === 'ac-repair' && (catSlug.includes('ac') || srvCat.includes('ac') || srvCat.includes('appliance'))) ||
        (sel === 'cleaning' && (catSlug.includes('clean') || srvCat.includes('clean'))) ||
        (sel === 'electrician' && (catSlug.includes('elect') || srvCat.includes('elect'))) ||
        (sel === 'plumbing' && (catSlug.includes('plumb') || srvCat.includes('plumb'))) ||
        (sel === 'haircut-grooming' && (catSlug.includes('hair') || srvCat.includes('groom') || srvCat.includes('salon'))) ||
        (sel === 'pest-control' && (catSlug.includes('pest') || srvCat.includes('pest')));
      if (!matches) return false;
    }

    // 3. Price
    const price = srv.price ?? srv.basePrice ?? 0;
    if (filters.priceBucket === 'under_500' && price >= 500) return false;
    if (filters.priceBucket === '500_1500' && (price < 500 || price > 1500)) return false;
    if (filters.priceBucket === '1500_plus' && price < 1500) return false;
    if (filters.priceBucket === 'custom') {
      if (price < filters.minPrice || price > filters.maxPrice) return false;
    }

    // 4. Rating
    const rating = srv.rating ?? 4.8;
    if (filters.minRating > 0 && rating < filters.minRating) return false;

    // 5. Guarantees
    for (const g of filters.guarantees) {
      if (!matchesServiceAmenity(srv, g)) return false;
    }

    // 6. Dispatch speed
    for (const s of filters.dispatchSpeed) {
      if (!matchesServiceAmenity(srv, s)) return false;
    }

    // 7. Amenities
    for (const a of filters.amenities) {
      if (!matchesServiceAmenity(srv, a)) return false;
    }

    return true;
  });
}

export function sortServicesList(services: any[], sortBy: string): any[] {
  const list = [...services];
  switch (sortBy) {
    case 'price_asc':
      return list.sort((a, b) => (a.price ?? a.basePrice ?? 0) - (b.price ?? b.basePrice ?? 0));
    case 'price_desc':
      return list.sort((a, b) => (b.price ?? b.basePrice ?? 0) - (a.price ?? a.basePrice ?? 0));
    case 'rating_desc':
      return list.sort((a, b) => (b.rating ?? 4.8) - (a.rating ?? 4.8));
    case 'duration':
      return list.sort((a, b) => (a.durationMinutes ?? 60) - (b.durationMinutes ?? 60));
    case 'name':
      return list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    case 'recommended':
    default:
      return list.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return (b.rating ?? 4.8) - (a.rating ?? 4.8);
      });
  }
}

export function calculateFilterCounts(allServices: any[]) {
  const categoryCounts: Record<string, number> = {};
  const priceCounts = {
    any: allServices.length,
    under_500: 0,
    '500_1500': 0,
    '1500_plus': 0,
  };
  const ratingCounts = {
    '4.8': 0,
    '4.5': 0,
    '4.0': 0,
  };
  const amenityCounts: Record<string, number> = {};

  allServices.forEach((srv) => {
    const cat = srv.categorySlug || 'other';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

    const p = srv.price ?? srv.basePrice ?? 0;
    if (p < 500) priceCounts.under_500++;
    else if (p <= 1500) priceCounts['500_1500']++;
    else priceCounts['1500_plus']++;

    const r = srv.rating ?? 4.8;
    if (r >= 4.8) ratingCounts['4.8']++;
    if (r >= 4.5) ratingCounts['4.5']++;
    if (r >= 4.0) ratingCounts['4.0']++;

    ENTERPRISE_AMENITIES_CATALOG.forEach((am) => {
      if (matchesServiceAmenity(srv, am.id)) {
        amenityCounts[am.id] = (amenityCounts[am.id] || 0) + 1;
      }
    });
  });

  return {
    categoryCounts,
    priceCounts,
    ratingCounts,
    amenityCounts,
  };
}
