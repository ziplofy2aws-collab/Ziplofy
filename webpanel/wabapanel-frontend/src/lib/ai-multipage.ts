import api from './api';

export type MultipageKey = 'main' | 'collection' | 'booking' | 'enquiry' | 'login';

export type MultipagePalette = {
  navBg: string;
  navText: string;
  pageBg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  buttonBg: string;
  buttonText: string;
};

export type MultipageCollectionItem = {
  id: string;
  title: string;
  badge: string;
  price: number;
  originalPrice: number;
  priceUnit: string;
  category: string;
  type: string;
  duration: string;
  location: string;
  rating: number;
  reviewsCount: string;
  imageUrl: string;
  gallery: string[];
  overview: string;
  highlights: string[];
  includes: string[];
  schedule: { title: string; detail: string }[];
  reviews: { author: string; rating: number; comment: string }[];
};

export type MultipageSiteData = {
  brandName: string;
  tagline: string;
  category: string;
  engagement: string[];
  palette: MultipagePalette;
  ctaLabel: string;
  actionLabel: string;
  main: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    featuredTitle: string;
    featuredCards: {
      id: string;
      title: string;
      subtitle: string;
      imageUrl: string;
    }[];
    stats: { value: string; label: string }[];
  };
  collection: {
    title: string;
    subtitle: string;
    filterTitle: string;
    categoryLabel: string;
    typeLabel: string;
    categories: string[];
    types: string[];
    maxPrice: number;
    items: MultipageCollectionItem[];
  };
  booking: {
    mode: 'purchase' | 'appointment' | 'enrollment';
    badgeText: string;
    tabDetailsLabel: string;
    socialProofCount: string;
    socialProofSub: string;
    timeSlots: string[];
  };
  enquiry: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    imageUrl: string;
    imageCaption: string;
    contactStrip: { label: string; value: string }[];
    queryTypes: string[];
  };
  login: {
    title: string;
    subtitle: string;
    benefits: string[];
  };
};

export type SavedMultipageSite = {
  _id: string;
  businessName: string;
  category: string;
  engagement: string[];
  description?: string;
  status: 'draft' | 'published';
  siteData: MultipageSiteData;
  updatedAt: string;
};

export async function generateMultipageSite(payload: {
  category: string;
  businessName: string;
  engagement: string[];
  description?: string;
  paletteId?: string;
  prompt?: string;
}): Promise<{ siteData: MultipageSiteData; ai: boolean }> {
  const res = await api.post('/ai-multipage/generate', payload, { timeout: 120000 });
  const data = res.data?.data ?? {};
  return { siteData: data.siteData, ai: Boolean(data.ai) };
}

export async function refineMultipageSite(payload: {
  siteData: MultipageSiteData;
  instruction: string;
  activePage: MultipageKey;
}): Promise<{ siteData: MultipageSiteData; ai: boolean; note?: string }> {
  const res = await api.post('/ai-multipage/refine', payload, { timeout: 120000 });
  const data = res.data?.data ?? {};
  return { siteData: data.siteData, ai: Boolean(data.ai), note: data.note };
}

export async function listMultipageSites(): Promise<SavedMultipageSite[]> {
  const res = await api.get('/ai-multipage/sites');
  return Array.isArray(res.data?.data) ? res.data.data : [];
}

export async function saveMultipageSite(payload: {
  id?: string;
  businessName: string;
  category: string;
  engagement: string[];
  description?: string;
  status?: 'draft' | 'published';
  siteData: MultipageSiteData;
}): Promise<SavedMultipageSite> {
  const res = await api.post('/ai-multipage/sites', payload);
  return res.data?.data;
}

export async function deleteMultipageSite(id: string): Promise<void> {
  await api.delete(`/ai-multipage/sites/${id}`);
}
