import { CategoryModel } from '../models/Category.js';
import { ServiceModel } from '../models/Service.js';
import { ProviderModel } from '../models/Provider.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import mongoose from 'mongoose';
import { redisService } from './redisService.js';

export class CatalogService {
  private static readonly CATEGORIES_CACHE_KEY = 'catalog:categories';
  private static readonly SERVICE_CACHE_PREFIX = 'catalog:service:';

  public static async getCategories() {
    const cached = await redisService.getJson<any[]>(this.CATEGORIES_CACHE_KEY);
    if (Array.isArray(cached) && cached.length > 0) {
      return cached;
    }
    const categories = await CategoryModel.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
    await redisService.setJson(this.CATEGORIES_CACHE_KEY, categories, 300);
    return categories;
  }

  public static async createCategory(data: any) {
    const category = await CategoryModel.create(data);
    await redisService.del(this.CATEGORIES_CACHE_KEY);
    return category;
  }

  public static async getServices(query: {
    category?: string;
    search?: string;
    location?: string;
    city?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
  }) {
    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const filter: any = { isActive: true };

    if (query.category) {
      // Find category by slug or id
      let categoryDoc = null;
      if (mongoose.Types.ObjectId.isValid(query.category)) {
        categoryDoc = await CategoryModel.findById(query.category);
      } else {
        const catKey = query.category.toLowerCase().trim();
        categoryDoc = await CategoryModel.findOne({ slug: catKey });

        // Intelligent alias & stem resolution if exact slug was not matched
        if (!categoryDoc) {
          if (/hair|haircut|barber|groom|salon/i.test(catKey)) {
            categoryDoc = await CategoryModel.findOne({ slug: 'haircut-grooming' }) || await CategoryModel.findOne({ slug: 'salon-spa' });
          } else if (/ac|air\s*condition|cooling|appliance/i.test(catKey)) {
            categoryDoc = await CategoryModel.findOne({ slug: 'ac-repair' });
          } else if (/plumb/i.test(catKey)) {
            categoryDoc = await CategoryModel.findOne({ slug: 'plumbing' });
          } else if (/clean/i.test(catKey)) {
            categoryDoc = await CategoryModel.findOne({ slug: 'cleaning' });
          } else if (/electr/i.test(catKey)) {
            categoryDoc = await CategoryModel.findOne({ slug: 'electrician' });
          }
        }
      }

      if (categoryDoc) {
        filter.categoryId = categoryDoc._id;
      } else {
        // Explicit category requested was not found - return empty results immediately
        return {
          services: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }
    }

    if (query.search) {
      const rawSearch = query.search.trim();
      const escapedQuery = rawSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      // Tokenize search terms while omitting common noise/action words
      const stopWords = new Set(['book', 'booking', 'order', 'chahiye', 'karo', 'karwa', 'service', 'services', 'the', 'a', 'an', 'for', 'in', 'at']);
      const tokens = rawSearch
        .toLowerCase()
        .split(/\s+/)
        .filter(t => t.length > 1 && !stopWords.has(t));

      // Expand synonyms: if user typed "hair cutting" or "hair cut", also match "haircut", "styling"
      const expandedTokens = [...tokens];
      if (/hair\s*cut|cutting/i.test(rawSearch) && !expandedTokens.includes('haircut')) {
        expandedTokens.push('haircut');
      }
      if (/salon|barber/i.test(rawSearch) && !expandedTokens.includes('haircut')) {
        expandedTokens.push('haircut');
      }

      // Build category conditions matching full search or tokens
      const catRegexes = [
        { name: { $regex: escapedQuery, $options: 'i' } },
        { slug: { $regex: escapedQuery, $options: 'i' } },
        ...expandedTokens.map(tok => ({ name: { $regex: tok, $options: 'i' } })),
        ...expandedTokens.map(tok => ({ slug: { $regex: tok, $options: 'i' } }))
      ];

      const matchingCats = await CategoryModel.find({ $or: catRegexes }).select('_id');
      const matchingCatIds = matchingCats.map(c => c._id);

      // If the search query specifically matches categories that don't include the active category filter, remove the restrictive filter
      if (matchingCatIds.length > 0 && filter.categoryId && !matchingCatIds.some(id => id.toString() === filter.categoryId.toString())) {
        delete filter.categoryId;
      }

      const serviceOrConditions: any[] = [
        { name: { $regex: escapedQuery, $options: 'i' } },
        { description: { $regex: escapedQuery, $options: 'i' } },
      ];

      if (/hair\s*cut|cutting/i.test(rawSearch)) {
        serviceOrConditions.push(
          { name: { $regex: 'hair\\s*cut', $options: 'i' } },
          { description: { $regex: 'hair\\s*cut', $options: 'i' } }
        );
      }

      for (const tok of expandedTokens) {
        const escapedTok = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        serviceOrConditions.push(
          { name: { $regex: escapedTok, $options: 'i' } },
          { description: { $regex: escapedTok, $options: 'i' } }
        );
      }

      if (matchingCatIds.length > 0) {
        serviceOrConditions.push({ categoryId: { $in: matchingCatIds } });
      }

      filter.$or = serviceOrConditions;
    }

    // Resolve real provider availability in user's selected location (Delhi NCR, Bengaluru, Mumbai, etc.)
    const targetLocation = (query.location || query.city)?.trim();
    const localProviderCountMap = new Map<string, number>();

    if (targetLocation && targetLocation.toLowerCase() !== 'location') {
      let cityPattern = targetLocation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (/delhi/i.test(targetLocation)) {
        cityPattern = 'Delhi|New Delhi|Delhi NCR';
      } else if (/bengaluru|bangalore/i.test(targetLocation)) {
        cityPattern = 'Bengaluru|Bangalore';
      }

      try {
        const approvedProviders = await ProviderModel.find({
          city: { $regex: cityPattern, $options: 'i' },
          approvalStatus: 'APPROVED',
        }).select('_id serviceIds');

        approvedProviders.forEach((p) => {
          if (Array.isArray(p.serviceIds)) {
            p.serviceIds.forEach((sId) => {
              const strId = sId.toString();
              localProviderCountMap.set(strId, (localProviderCountMap.get(strId) || 0) + 1);
            });
          }
        });
      } catch (err) {
        console.warn('[CatalogService] Provider location check notice:', err);
      }
    }

    let sortOption: any = { createdAt: 1 };
    if (query.sortBy === 'price_asc') sortOption = { basePrice: 1 };
    else if (query.sortBy === 'price_desc') sortOption = { basePrice: -1 };
    else if (query.sortBy === 'name') sortOption = { name: 1 };
    else if (query.sortBy === 'duration') sortOption = { durationMinutes: 1 };

    const [services, total] = await Promise.all([
      ServiceModel.find(filter)
        .populate('categoryId', 'name slug icon')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      ServiceModel.countDocuments(filter),
    ]);

    let mappedServices = services.map((s) => {
      const sObj = (s.toJSON ? s.toJSON() : s) as Record<string, unknown> & { _id?: unknown; id?: unknown };
      const idStr = (sObj._id || sObj.id)?.toString() || '';
      const localCount = localProviderCountMap.get(idStr) || 0;
      return {
        ...sObj,
        location: targetLocation || undefined,
        localProviderCount: localCount,
        isAvailableInLocation: targetLocation ? localCount > 0 : undefined,
      };
    });

    // If default sorting (no explicit price or duration sort) and a location context is given,
    // prioritize services with verified available specialists in that location
    if (!query.sortBy && targetLocation && localProviderCountMap.size > 0) {
      mappedServices.sort((a, b) => {
        const aCount = a.localProviderCount || 0;
        const bCount = b.localProviderCount || 0;
        if (aCount > 0 && bCount === 0) return -1;
        if (bCount > 0 && aCount === 0) return 1;
        return 0;
      });
    }

    return {
      services: mappedServices,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getServiceById(idOrSlug: string) {
    const cacheKey = `${this.SERVICE_CACHE_PREFIX}${String(idOrSlug || '').toLowerCase()}`;
    const cached = await redisService.getJson<any>(cacheKey);
    if (cached && cached.service) {
      return cached;
    }

    let service: any = null;
    if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
      service = await ServiceModel.findById(idOrSlug).populate('categoryId', 'name slug icon');
    }
    if (!service && idOrSlug) {
      service = await ServiceModel.findOne({ slug: idOrSlug.toLowerCase() }).populate('categoryId', 'name slug icon');
    }
    if (!service && idOrSlug && idOrSlug.startsWith('srv-')) {
      const cleanSlug = idOrSlug.replace(/^srv-/, '');
      service = await ServiceModel.findOne({
        $or: [
          { slug: { $regex: cleanSlug, $options: 'i' } },
          { name: { $regex: cleanSlug.replace(/-/g, ' '), $options: 'i' } },
        ],
      }).populate('categoryId', 'name slug icon');
    }
    if (!service) {
      service = await ServiceModel.findOne({ isActive: true }).populate('categoryId', 'name slug icon');
    }
    if (!service) {
      const err: any = new Error('Service not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    // Find providers offering this service
    const providers = await ProviderModel.find({
      serviceIds: service._id,
      approvalStatus: 'APPROVED',
    })
      .populate('userId', 'firstName lastName avatarUrl')
      .sort({ rating: -1 });

    const result = {
      service,
      providers,
    };
    try {
      await redisService.setJson(cacheKey, JSON.parse(JSON.stringify(result)), 120);
    } catch {
      // Cache population is best-effort
    }
    return result;
  }

  public static async createService(data: any) {
    const service = await ServiceModel.create(data);
    await redisService.delByPrefix('catalog:');
    return service;
  }

  public static async updateService(id: string, data: any) {
    const service = await ServiceModel.findByIdAndUpdate(id, data, { new: true });
    if (!service) {
      const err: any = new Error('Service not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }
    await redisService.delByPrefix('catalog:');
    return service;
  }
}
