import React from 'react';

export interface FilterState {
  searchQuery: string;
  selectedCategory: string; // 'all' or slug
  priceBucket: string; // 'any', 'under_500', '500_1500', '1500_plus', 'custom'
  minPrice: number;
  maxPrice: number;
  minRating: number; // 0, 4.0, 4.5, 4.8
  guarantees: string[]; // 'escrow', 'warranty', 'police_verified', 'insurance'
  dispatchSpeed: string[]; // 'instant_60', 'same_day', 'weekend', 'evening'
  amenities: string[]; // ids of amenities selected
  sortBy: string; // 'recommended', 'price_asc', 'price_desc', 'rating_desc', 'duration'
}

export const INITIAL_FILTER_STATE: FilterState = {
  searchQuery: '',
  selectedCategory: 'all',
  priceBucket: 'any',
  minPrice: 0,
  maxPrice: 5000,
  minRating: 0,
  guarantees: [],
  dispatchSpeed: [],
  amenities: [],
  sortBy: 'recommended',
};

export interface AmenityDefinition {
  id: string;
  label: string;
  labelHi: string;
  category: 'trust' | 'speed' | 'equipment';
  icon?: string;
  popular?: boolean;
}

export const ENTERPRISE_AMENITIES_CATALOG: AmenityDefinition[] = [
  // 1. Trust, Escrow & Guarantees (Column 1)
  {
    id: 'escrow',
    label: 'ServiceHub Escrow Payment Protection',
    labelHi: 'सर्विसहब एस्क्रो सुरक्षा (सुरक्षित भुगतान)',
    category: 'trust',
    popular: true,
  },
  {
    id: 'warranty',
    label: '30-Day Doorstep Service Warranty',
    labelHi: '30-दिन की डोरस्टेप सेवा वारंटी',
    category: 'trust',
    popular: true,
  },
  {
    id: 'police_verified',
    label: 'Police Background Verified Specialists',
    labelHi: 'पुलिस सत्यापन प्राप्त विशेषज्ञ',
    category: 'trust',
    popular: true,
  },
  {
    id: 'damage_insurance',
    label: '₹10,000 In-Home Damage Protection',
    labelHi: '₹10,000 घरेलू क्षति सुरक्षा कवर',
    category: 'trust',
  },
  {
    id: 'uniform_id',
    label: 'Company ID Badge & Uniform Verified',
    labelHi: 'आईडी कार्ड एवं आधिकारिक पोशाक',
    category: 'trust',
  },
  {
    id: 'fixed_rate',
    label: 'Fixed Transparent Rate Card (No Surprises)',
    labelHi: 'पारदर्शी निश्चित दर सूची',
    category: 'trust',
    popular: true,
  },

  // 2. Arrival Speed & Scheduling (Column 2)
  {
    id: 'instant_60',
    label: '60-Minute Instant Doorstep Dispatch',
    labelHi: '60 मिनट में तत्काल आगमन',
    category: 'speed',
    popular: true,
  },
  {
    id: 'same_day',
    label: 'Guaranteed Same-Day Arrival Slot',
    labelHi: 'उसी दिन की गारंटीकृत स्लॉट',
    category: 'speed',
    popular: true,
  },
  {
    id: 'weekend',
    label: 'Saturday & Sunday Weekend Slots',
    labelHi: 'शनिवार और रविवार स्लॉट उपलब्ध',
    category: 'speed',
  },
  {
    id: 'evening',
    label: 'Late Evening Slots (After 7:00 PM)',
    labelHi: 'शाम के स्लॉट (7:00 PM के बाद)',
    category: 'speed',
  },
  {
    id: 'early_morning',
    label: 'Early Morning Slots (7:00 AM - 9:00 AM)',
    labelHi: 'सुबह के स्लॉट (7:00 AM - 9:00 AM)',
    category: 'speed',
  },
  {
    id: 'digital_gst_bill',
    label: 'Instant Digital GST Tax Invoice',
    labelHi: 'तुरंत डिजिटल जीएसटी टैक्स इनवॉइस',
    category: 'speed',
  },

  // 3. Equipment, Supplies & Inclusions (Column 3)
  {
    id: 'oem_parts',
    label: '100% Genuine OEM Spare Parts with Warranty',
    labelHi: '100% असली स्पेयर पार्ट्स वारंटी सहित',
    category: 'equipment',
    popular: true,
  },
  {
    id: 'free_inspection',
    label: 'Free 15-Minute Diagnostic Health Check',
    labelHi: 'मुफ्त 15-मिनट डायग्नोस्टिक जांच',
    category: 'equipment',
    popular: true,
  },
  {
    id: 'post_cleanup',
    label: 'Post-Service Deep Vacuum & Mess Cleanup',
    labelHi: 'काम के बाद वैक्यूम सफाई और कचरा निष्कासन',
    category: 'equipment',
    popular: true,
  },
  {
    id: 'eco_friendly',
    label: 'Eco-Friendly, Non-Toxic Sanitizing Agents',
    labelHi: 'पर्यावरण-अनुकूल और गैर-विषैले केमिकल',
    category: 'equipment',
  },
  {
    id: 'pro_heavy_tools',
    label: 'Specialist Brings High-Pressure Jet & Ladders',
    labelHi: 'विशेषज्ञ सभी भारी औजार व सीढ़ी स्वयं लाते हैं',
    category: 'equipment',
  },
  {
    id: 'thermal_scan',
    label: 'Infrared Thermal & Gas Leak Detector Used',
    labelHi: 'थर्मल और गैस रिसाव डिटेक्टर से जांच',
    category: 'equipment',
  },
];
