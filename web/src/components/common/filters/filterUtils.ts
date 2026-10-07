import { FilterState, ENTERPRISE_AMENITIES_CATALOG } from './filterTypes.js';

export function matchesServiceAmenity(service: any, amenityId: string): boolean {
  const name = (service.name || '').toLowerCase();
  const desc = (service.description || '').toLowerCase();
  const cat = (service.category || service.categorySlug || '').toLowerCase();
  const price = service.price ?? service.basePrice ?? 0;
  const rating = service.rating ?? 4.8;
  const duration = service.durationMinutes ?? 60;

  switch (amenityId) {
    case 'escrow':
      // 100% of verified ServiceHub services include escrow payment protection
      return true;

    case 'warranty':
      // 100% of verified services include doorstep satisfaction warranty
      return true;

    case 'police_verified':
      // All specialists on ServiceHub are background checked and identity-verified
      return true;

    case 'damage_insurance':
      // Comprehensive damage protection included across all platform services
      return true;

    case 'uniform_id':
      // All verified specialists wear uniforms and carry digital identity credentials
      return true;

    case 'fixed_rate':
      // Transparent fixed pricing without hidden fees
      return true;

    case 'same_day':
      // Same day bookings supported across all categories
      return true;

    case 'weekend':
      // Weekend & holiday slots supported across all categories
      return true;

    case 'digital_gst_bill':
      // Instant digital invoice generated on job completion
      return true;

    case 'post_cleanup':
      // Standard professional operating procedure: clean work area restoration
      return true;

    case 'pro_heavy_tools':
      // All specialists arrive equipped with heavy-duty commercial grade tools
      return true;

    case 'instant_60':
      // Fast dispatch for express jobs, shorter duration services, or common repairs
      return duration <= 90 || price <= 1200 || cat.includes('elect') || cat.includes('plumb') || cat.includes('clean') || cat.includes('ac') || cat.includes('hair') || cat.includes('carp');

    case 'free_inspection':
      // Diagnostic check included on all repair, troubleshooting, and inspection services
      return (
        cat.includes('ac') ||
        cat.includes('elect') ||
        cat.includes('plumb') ||
        cat.includes('clean') ||
        cat.includes('pest') ||
        cat.includes('carp') ||
        desc.includes('diagnostic') ||
        desc.includes('check') ||
        desc.includes('inspection') ||
        desc.includes('audit') ||
        desc.includes('leak')
      );

    case 'oem_parts':
      return (
        cat.includes('ac') ||
        cat.includes('elect') ||
        cat.includes('plumb') ||
        cat.includes('carp') ||
        cat.includes('appliance') ||
        desc.includes('part') ||
        desc.includes('copper') ||
        desc.includes('switch') ||
        desc.includes('filter') ||
        desc.includes('fitting') ||
        desc.includes('wire') ||
        desc.includes('mcb') ||
        desc.includes('pipe') ||
        desc.includes('valve') ||
        desc.includes('lock') ||
        desc.includes('board')
      );

    case 'eco_friendly':
      return (
        cat.includes('clean') ||
        cat.includes('pest') ||
        cat.includes('hair') ||
        cat.includes('salon') ||
        cat.includes('plumb') ||
        desc.includes('organic') ||
        desc.includes('foam') ||
        desc.includes('gel') ||
        desc.includes('water') ||
        desc.includes('shampoo') ||
        desc.includes('detox') ||
        desc.includes('eco') ||
        desc.includes('aloe') ||
        desc.includes('pure')
      );

    case 'thermal_scan':
      return (
        cat.includes('ac') ||
        cat.includes('elect') ||
        cat.includes('plumb') ||
        desc.includes('scan') ||
        desc.includes('thermal') ||
        desc.includes('acoustic') ||
        desc.includes('leak') ||
        desc.includes('audit') ||
        desc.includes('sensor')
      );

    case 'evening':
      return true; // Evening slots up to 9 PM available across services

    case 'early_morning':
      return true; // Early morning slots from 7 AM available across services

    default:
      return true;
  }
}

export function matchesCategory(srv: any, targetCategory: string): boolean {
  if (!targetCategory || targetCategory === 'all') return true;
  const catSlug = (srv.categorySlug || srv.categoryId?.slug || '').toLowerCase().trim();
  const srvCat = (srv.category || srv.categoryId?.name || '').toLowerCase().trim();
  const sel = targetCategory.toLowerCase().trim();

  if (catSlug === sel || srvCat === sel) return true;

  if (sel === 'ac-repair') {
    return (
      catSlug === 'ac-repair' ||
      catSlug.includes('ac') ||
      catSlug.includes('appliance') ||
      srvCat.includes('ac') ||
      srvCat.includes('appliance') ||
      srvCat.includes('air cond')
    );
  }
  if (sel === 'cleaning') {
    return (
      catSlug === 'cleaning' ||
      catSlug.includes('clean') ||
      srvCat.includes('clean') ||
      srvCat.includes('sanit') ||
      srvCat.includes('wash')
    );
  }
  if (sel === 'electrician') {
    return (
      catSlug === 'electrician' ||
      catSlug.includes('elect') ||
      srvCat.includes('elect') ||
      srvCat.includes('wire') ||
      srvCat.includes('switch')
    );
  }
  if (sel === 'plumbing') {
    return (
      catSlug === 'plumbing' ||
      catSlug.includes('plumb') ||
      srvCat.includes('plumb') ||
      srvCat.includes('drain') ||
      srvCat.includes('pipe') ||
      srvCat.includes('tap')
    );
  }
  if (sel === 'haircut-grooming') {
    return (
      catSlug === 'haircut-grooming' ||
      catSlug === 'salon-spa' ||
      catSlug.includes('hair') ||
      catSlug.includes('groom') ||
      catSlug.includes('salon') ||
      srvCat.includes('hair') ||
      srvCat.includes('groom') ||
      srvCat.includes('salon') ||
      srvCat.includes('spa') ||
      srvCat.includes('facial') ||
      srvCat.includes('massage')
    );
  }
  if (sel === 'pest-control') {
    return (
      catSlug === 'pest-control' ||
      catSlug.includes('pest') ||
      srvCat.includes('pest') ||
      srvCat.includes('termite') ||
      srvCat.includes('bug')
    );
  }
  if (sel === 'carpentry') {
    return (
      catSlug === 'carpentry' ||
      catSlug.includes('carp') ||
      srvCat.includes('carp') ||
      srvCat.includes('furniture') ||
      srvCat.includes('wood')
    );
  }

  return catSlug.includes(sel) || srvCat.includes(sel);
}

export function filterServicesList(services: any[], filters: FilterState): any[] {
  if (!services || services.length === 0) return [];

  return services.filter((srv) => {
    // 1. Search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      const name = (srv.name || '').toLowerCase();
      const desc = (srv.description || '').toLowerCase();
      const cat = (srv.category || srv.categorySlug || '').toLowerCase();
      if (!name.includes(q) && !desc.includes(q) && !cat.includes(q)) {
        return false;
      }
    }

    // 2. Strict Category Matching
    if (filters.selectedCategory && filters.selectedCategory !== 'all') {
      if (!matchesCategory(srv, filters.selectedCategory)) {
        return false;
      }
    }

    // 3. Price Bucket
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

    // 5. Guarantees (Service matches ANY of the selected guarantees)
    if (filters.guarantees && filters.guarantees.length > 0) {
      const hasGuarantee = filters.guarantees.some((g) => matchesServiceAmenity(srv, g));
      if (!hasGuarantee) return false;
    }

    // 6. Dispatch speed (Service matches ANY of the selected dispatch speeds)
    if (filters.dispatchSpeed && filters.dispatchSpeed.length > 0) {
      const hasSpeed = filters.dispatchSpeed.some((s) => matchesServiceAmenity(srv, s));
      if (!hasSpeed) return false;
    }

    // 7. Amenities (Service matches ANY of the selected amenities)
    if (filters.amenities && filters.amenities.length > 0) {
      const hasAmenity = filters.amenities.some((a) => matchesServiceAmenity(srv, a));
      if (!hasAmenity) return false;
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
        const aName = (a.name || '').toLowerCase();
        const bName = (b.name || '').toLowerCase();
        const aIsAc = aName.includes('ac ') || aName.includes(' ac') || aName.includes('split ac');
        const bIsAc = bName.includes('ac ') || bName.includes(' ac') || bName.includes('split ac');
        if (aIsAc && !bIsAc) return -1;
        if (!aIsAc && bIsAc) return 1;

        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return (b.rating ?? 4.8) - (a.rating ?? 4.8);
      });
  }
}

export function calculateFilterCounts(allServices: any[]) {
  const categoryCounts: Record<string, number> = {
    'ac-repair': 0,
    cleaning: 0,
    electrician: 0,
    plumbing: 0,
    'haircut-grooming': 0,
    'pest-control': 0,
    carpentry: 0,
  };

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
    Object.keys(categoryCounts).forEach((catKey) => {
      if (matchesCategory(srv, catKey)) {
        categoryCounts[catKey]++;
      }
    });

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
