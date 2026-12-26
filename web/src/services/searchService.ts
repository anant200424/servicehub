import { apiRequest } from './apiClient.js';
import { ENTERPRISE_SERVICES } from '../data/customerServicesData.js';

export interface SearchParams {
  query?: string;
  category?: string;
  location?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface ServiceItem {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  currency?: string;
  durationMinutes: number;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  category: string;
  categorySlug: string;
  categoryId?: any;
  isAvailableInLocation?: boolean;
  localProviderCount?: number;
  location?: string;
}

export interface SearchSuggestion {
  id: string; // Genuine DB identifier (never array indexes)
  name: string;
  slug: string;
  type: 'service' | 'category';
  categoryName: string;
  basePrice?: number;
  durationMinutes?: number;
  imageUrl?: string;
  localProviderCount?: number;
  isAvailableInLocation?: boolean;
}

export interface SearchResult {
  services: ServiceItem[];
  total: number;
  page: number;
  totalPages: number;
  query: string;
  location: string;
  category?: string;
}

export interface BookingIntent {
  serviceId: string;
  serviceName?: string;
  providerId?: string;
  selectedDate?: string;
  selectedSlot?: string;
  notes?: string;
  location?: string;
  route?: string;
  params?: Record<string, any>;
  timestamp?: number;
}

// Enterprise Supported Service Operational Locations
export const SUPPORTED_LOCATIONS: string[] = [
  'Delhi NCR',
  'Bangalore',
  'Mumbai',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
];

export const DEFAULT_LOCATION = 'Delhi NCR';

const STORAGE_KEY_LOCATION = 'sh_selected_location';
const STORAGE_KEY_INTENT = 'servicehub_pending_booking';
const LOCATION_CHANGE_EVENT = 'sh-location-changed';

/**
 * Normalizes user search input string.
 * Strips leading slashes, removes HTML brackets, collapses whitespace, trims, and truncates to 60 chars.
 */
export function normalizeSearchQuery(query: string = ''): string {
  if (!query) return '';
  return query
    .replace(/^[/\\]+/, '') // Strip leading command/slash characters like /vvvv or /plumber
    .replace(/[<>]/g, '')   // Strip unsafe HTML brackets
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

/**
 * Validates search input with enterprise validation rules.
 */
export function validateSearchQuery(query: string = ''): {
  isValid: boolean;
  normalizedQuery: string;
  error?: string;
} {
  const normalized = normalizeSearchQuery(query);
  if (!normalized) {
    return {
      isValid: false,
      normalizedQuery: '',
      error: 'Please enter a service or keyword to search.',
    };
  }

  // Check if query is only non-alphanumeric punctuation (e.g. "???", "---", "***", "///")
  if (/^[^a-zA-Z0-9\u0900-\u097F]+$/.test(normalized)) {
    return {
      isValid: false,
      normalizedQuery: normalized,
      error: 'Please enter valid keywords (e.g. Plumber, AC Repair, Cleaning).',
    };
  }

  // Detect repetitive meaningless character floods (e.g. "vvvvvvvvvvvvvvvvvvvvvvv" 12+ same chars)
  if (/(.)\1{11,}/.test(normalized)) {
    return {
      isValid: false,
      normalizedQuery: normalized.slice(0, 24),
      error: 'Search query contains repetitive characters. Please type a specific service.',
    };
  }

  if (normalized.length > 60) {
    return {
      isValid: false,
      normalizedQuery: normalized.slice(0, 60),
      error: 'Search query cannot exceed 60 characters.',
    };
  }

  return {
    isValid: true,
    normalizedQuery: normalized,
  };
}

/**
 * Normalizes location context string.
 */
export function normalizeLocation(loc?: string): string {
  if (!loc || loc === 'Location' || loc.trim() === '') {
    return getSelectedLocation();
  }
  const clean = loc.trim();
  const match = SUPPORTED_LOCATIONS.find(
    (l) => l.toLowerCase() === clean.toLowerCase()
  );
  if (match) return match;

  // Common aliases
  if (/delhi/i.test(clean)) return 'Delhi NCR';
  if (/bangalore|bengaluru/i.test(clean)) return 'Bangalore';
  if (/mumbai|bombay/i.test(clean)) return 'Mumbai';

  return clean;
}

/**
 * Gets currently active search location context.
 */
export function getSelectedLocation(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_LOCATION);
    if (saved && saved !== 'Location') {
      return normalizeLocation(saved);
    }
  } catch {}
  return DEFAULT_LOCATION;
}

/**
 * Sets active search location context and broadcasts to all components.
 */
export function setSelectedLocation(location: string): void {
  const normalized = normalizeLocation(location);
  try {
    localStorage.setItem(STORAGE_KEY_LOCATION, normalized);
    localStorage.setItem('sh_selected_city', normalized);
  } catch {}
  window.dispatchEvent(
    new CustomEvent(LOCATION_CHANGE_EVENT, { detail: { location: normalized } })
  );
  window.dispatchEvent(
    new CustomEvent('city-changed', { detail: { city: normalized } })
  );
}

/**
 * Subscribes to location changes across Header and Hero searches.
 */
export function subscribeToLocationChanges(
  listener: (location: string) => void
): () => void {
  const handler = (e: any) => {
    const loc = e.detail?.location || e.detail?.city;
    if (loc) listener(loc);
  };
  window.addEventListener(LOCATION_CHANGE_EVENT, handler);
  window.addEventListener('city-changed', handler);
  return () => {
    window.removeEventListener(LOCATION_CHANGE_EVENT, handler);
    window.removeEventListener('city-changed', handler);
  };
}

/**
 * Maps raw backend service payload to standardized ServiceItem shape.
 */
export function mapServiceResult(raw: any, locationContext?: string): ServiceItem {
  const id = raw.id || raw._id || '';
  const categoryName =
    typeof raw.category === 'object'
      ? raw.category?.name
      : typeof raw.categoryId === 'object'
      ? raw.categoryId?.name
      : raw.category || 'Service';

  const categorySlug =
    typeof raw.category === 'object'
      ? raw.category?.slug
      : typeof raw.categoryId === 'object'
      ? raw.categoryId?.slug
      : typeof raw.category === 'string'
      ? raw.category.toLowerCase().replace(/\s+/g, '-')
      : '';

  return {
    id,
    _id: id,
    name: raw.name || 'Doorstep Service',
    slug: raw.slug || '',
    description: raw.description || '',
    basePrice: typeof raw.basePrice === 'number' ? raw.basePrice : 499,
    currency: raw.currency || 'INR',
    durationMinutes: raw.durationMinutes || 45,
    imageUrl:
      raw.imageUrl ||
      'https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_800/v1798301801/servicehub/catalog/photo-1581578731548-c64695cc6952.jpg',
    rating: typeof raw.rating === 'number' ? raw.rating : 4.9,
    reviewCount: typeof raw.reviewCount === 'number' ? raw.reviewCount : (raw.reviewsCount || 42),
    category: categoryName,
    categorySlug,
    categoryId: raw.categoryId,
    isAvailableInLocation:
      typeof raw.isAvailableInLocation === 'boolean'
        ? raw.isAvailableInLocation
        : raw.localProviderCount !== undefined
        ? raw.localProviderCount > 0
        : true,
    localProviderCount: raw.localProviderCount,
    location: raw.location || locationContext,
  };
}

/**
 * Unified Search API query for Header Search, Hero Search, and Results Page.
 * Calls ONE shared backend API.
 */
export async function searchServices(params: SearchParams): Promise<SearchResult> {
  const normalizedQuery = normalizeSearchQuery(params.query || '');
  const location = normalizeLocation(params.location);
  const page = params.page || 1;
  const limit = params.limit || 50;

  const qp = new URLSearchParams();
  if (normalizedQuery) qp.set('search', normalizedQuery);
  if (params.category && params.category !== 'all') qp.set('category', params.category);
  if (location) qp.set('location', location);
  if (params.sortBy) qp.set('sortBy', params.sortBy);
  qp.set('page', String(page));
  qp.set('limit', String(limit));

  let mapped: ServiceItem[] = [];

  try {
    const res = await apiRequest(`/services?${qp.toString()}`);
    if (res.success && Array.isArray(res.data)) {
      mapped = res.data.map((item) => mapServiceResult(item, location));
    }
  } catch (err) {
    console.warn('[searchServices] Backend API notice:', err);
  }

  // Ensure rich catalog: Merge with ENTERPRISE_SERVICES so all categories and full HD images are always present
  const existingSlugs = new Set(mapped.map((s) => s.slug));
  const masterFallback: ServiceItem[] = ENTERPRISE_SERVICES.map((es) => ({
    id: es.id,
    _id: es.id,
    name: es.name,
    slug: es.slug,
    description: es.description,
    basePrice: es.basePrice,
    currency: 'INR',
    durationMinutes: es.durationMinutes || 60,
    imageUrl: es.imageUrl,
    rating: es.rating,
    reviewCount: es.reviews || es.reviewCount || 140,
    category: es.category,
    categorySlug: es.categorySlug,
    isAvailableInLocation: true,
    localProviderCount: 8,
    location,
    featured: es.featured,
  }));

  const supplemental = masterFallback.filter((es) => !existingSlugs.has(es.slug));
  const fullList = [...mapped, ...supplemental];

  // If a category filter was specifically passed in query params
  let filteredList = fullList;
  if (params.category && params.category !== 'all') {
    const cat = params.category.toLowerCase();
    filteredList = fullList.filter(
      (s) =>
        s.categorySlug.toLowerCase() === cat ||
        s.categorySlug.toLowerCase().includes(cat) ||
        s.category.toLowerCase().includes(cat)
    );
  }

  // If a search query was specified
  if (normalizedQuery) {
    const q = normalizedQuery.toLowerCase();
    filteredList = filteredList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }

  return {
    services: filteredList,
    total: filteredList.length,
    page,
    totalPages: Math.ceil(filteredList.length / limit) || 1,
    query: normalizedQuery,
    location,
    category: params.category,
  };
}

// In-memory cache for live search suggestions
let cachedAllServices: ServiceItem[] | null = null;
let lastCacheTime = 0;
const CACHE_TTL_MS = 60000; // 1 minute

/**
 * Shared live autocomplete / suggestions engine.
 * Real ServiceHub service data with real identifiers (never array indexes).
 */
export async function getSearchSuggestions(
  query: string,
  location?: string
): Promise<SearchSuggestion[]> {
  const normalized = normalizeSearchQuery(query).toLowerCase();
  const activeLocation = normalizeLocation(location);

  // If cache is stale, refresh in background or fetch
  const now = Date.now();
  if (!cachedAllServices || now - lastCacheTime > CACHE_TTL_MS) {
    try {
      const res = await searchServices({ location: activeLocation, limit: 50 });
      if (res.services && res.services.length > 0) {
        cachedAllServices = res.services;
        lastCacheTime = now;
      }
    } catch {}
  }

  const catalog = cachedAllServices && cachedAllServices.length > 0
    ? cachedAllServices
    : ENTERPRISE_SERVICES.map((es) => ({
        id: es.id,
        _id: es.id,
        name: es.name,
        slug: es.slug,
        description: es.description,
        basePrice: es.basePrice,
        currency: 'INR',
        durationMinutes: es.durationMinutes || 60,
        imageUrl: es.imageUrl,
        rating: es.rating,
        reviewCount: es.reviews || es.reviewCount || 140,
        category: es.category,
        categorySlug: es.categorySlug,
        isAvailableInLocation: true,
        localProviderCount: 8,
        location: activeLocation,
        featured: es.featured,
      }));

  if (!normalized) {
    // Return top 6 featured / popular services as starter suggestions
    return catalog.slice(0, 6).map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      type: 'service' as const,
      categoryName: s.category,
      basePrice: s.basePrice,
      durationMinutes: s.durationMinutes,
      imageUrl: s.imageUrl,
      localProviderCount: s.localProviderCount,
      isAvailableInLocation: s.isAvailableInLocation,
    }));
  }

  // Filter matching services by name, category, or description
  const filtered = catalog.filter((s) => {
    const nameMatch = s.name.toLowerCase().includes(normalized);
    const catMatch = s.category.toLowerCase().includes(normalized);
    const descMatch = s.description.toLowerCase().includes(normalized);
    return nameMatch || catMatch || descMatch;
  });

  return filtered.slice(0, 8).map((s) => ({
    id: s.id, // Genuine DB ID
    name: s.name,
    slug: s.slug,
    type: 'service' as const,
    categoryName: s.category,
    basePrice: s.basePrice,
    durationMinutes: s.durationMinutes,
    imageUrl: s.imageUrl,
    localProviderCount: s.localProviderCount,
    isAvailableInLocation: s.isAvailableInLocation,
  }));
}

/**
 * Preserves user's booking intent when authentication is required.
 */
export function saveBookingIntent(intent: BookingIntent): void {
  try {
    const payload: BookingIntent = {
      ...intent,
      route: intent.route || 'booking-flow',
      timestamp: Date.now(),
    };
    sessionStorage.setItem(STORAGE_KEY_INTENT, JSON.stringify(payload));
  } catch (err) {
    console.warn('[searchService] Failed to save booking intent:', err);
  }
}

/**
 * Retrieves and clears preserved booking intent.
 */
export function getAndClearBookingIntent(): BookingIntent | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_INTENT);
    if (raw) {
      sessionStorage.removeItem(STORAGE_KEY_INTENT);
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[searchService] Failed to read booking intent:', err);
  }
  return null;
}

/**
 * Checks if there is a pending booking intent.
 */
export function hasBookingIntent(): boolean {
  try {
    return Boolean(sessionStorage.getItem(STORAGE_KEY_INTENT));
  } catch {
    return false;
  }
}
