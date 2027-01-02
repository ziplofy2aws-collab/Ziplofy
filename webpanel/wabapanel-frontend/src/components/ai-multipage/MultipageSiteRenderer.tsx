'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Filter,
  Heart,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import type {
  MultipageCollectionItem,
  MultipageKey,
  MultipageSiteData,
} from '@/lib/ai-multipage';

type Props = {
  site: MultipageSiteData;
  activePage: MultipageKey;
  onNavigate: (page: MultipageKey, itemId?: string) => void;
  selectedItemId: string;
  mobile?: boolean;
};

export default function MultipageSiteRenderer({
  site,
  activePage,
  onNavigate,
  selectedItemId,
  mobile = false,
}: Props) {
  const p = site.palette;
  const items = site.collection.items || [];
  const activeItem: MultipageCollectionItem | undefined =
    items.find((it) => it.id === selectedItemId) || items[0];

  // Collection filters
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(site.collection.maxPrice || 1000);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [wishlist, setWishlist] = useState<string[]>([]);

  // Booking page state
  const [bookingTab, setBookingTab] = useState<'overview' | 'details' | 'includes' | 'reviews'>('overview');
  const [selectedSlot, setSelectedSlot] = useState<string>(site.booking.timeSlots?.[0] || '');
  const [bookingDate, setBookingDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [quantity, setQuantity] = useState<number>(1);
  const [bookingSubmitted, setBookingSubmitted] = useState<boolean>(false);

  // Enquiry page state
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    queryType: site.enquiry.queryTypes?.[0] || '',
    message: '',
  });
  const [enquirySent, setEnquirySent] = useState(false);

  // Customer Login page state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleType = (t: string) => {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const filteredItems = useMemo(() => {
    const out = items.filter((it) => {
      if (selectedCategory !== 'ALL' && it.category !== selectedCategory) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(it.type)) return false;
      if (it.price > maxPrice) return false;
      return true;
    });
    if (sortBy === 'price-asc') return [...out].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...out].sort((a, b) => b.price - a.price);
    return out;
  }, [items, selectedCategory, selectedTypes, maxPrice, sortBy]);

  const navLinks: { key: MultipageKey; label: string }[] = [
    { key: 'main', label: 'Home' },
    { key: 'collection', label: 'Collection' },
    { key: 'booking', label: site.booking.mode === 'purchase' ? 'Product & Order' : 'Booking' },
    { key: 'enquiry', label: 'Enquiry' },
    { key: 'login', label: 'Customer Login' },
  ];

  const openItemBooking = (id: string) => {
    setBookingSubmitted(false);
    setBookingTab('overview');
    onNavigate('booking', id);
  };

  const savePercent =
    activeItem && activeItem.originalPrice > activeItem.price
      ? Math.round(((activeItem.originalPrice - activeItem.price) / activeItem.originalPrice) * 100)
      : 0;

  return (
    <div
      className={`min-h-full w-full transition-all ${mobile ? 'mx-auto max-w-[400px] shadow-2xl' : ''}`}
      style={{ backgroundColor: p.pageBg, color: p.text }}
    >
      {/* Sticky Top Navbar */}
      <header
        className="sticky top-0 z-30 border-b border-white/10"
        style={{ backgroundColor: p.navBg, color: p.navText }}
      >
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-5 py-3.5">
          <button
            type="button"
            onClick={() => onNavigate('main')}
            className="inline-flex items-center gap-2 text-left text-[15px] font-semibold tracking-[0.2em] uppercase"
          >
            <Sparkles className="h-4 w-4" style={{ color: p.accent }} />
            <span>{site.brandName}</span>
          </button>

          {!mobile && (
            <nav className="hidden items-center gap-6 md:flex">
              {navLinks.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => onNavigate(n.key)}
                  className={`text-[13.5px] font-medium transition ${
                    activePage === n.key ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={activePage === n.key ? { color: p.accent } : undefined}
                >
                  {n.label}
                </button>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {!mobile && (
              <button
                type="button"
                onClick={() => onNavigate('collection')}
                aria-label="Browse collection"
                className="rounded-full p-2 opacity-80 transition hover:bg-white/10 hover:opacity-100"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-[13px] font-medium transition hover:bg-white/10"
            >
              <span>{site.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" style={{ color: p.accent }} />
            </button>
          </div>
        </div>
      </header>

      {/* PAGE 1: MAIN PAGE */}
      {activePage === 'main' && (
        <div>
          <section className="mx-auto max-w-[1220px] px-6 py-16 md:py-20">
            <div className={`grid items-center gap-10 ${mobile ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
              <div className={mobile ? '' : 'lg:col-span-4'}>
                <p
                  className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                  style={{ color: p.accent }}
                >
                  {site.main.eyebrow}
                </p>
                <h1 className="mt-3 font-serif text-[38px] font-semibold leading-[1.12] tracking-tight md:text-[46px]">
                  {site.main.headline}
                </h1>
                <p className="mt-4 text-[15px] leading-relaxed" style={{ color: p.muted }}>
                  {site.main.subheadline}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('collection')}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-900/20 bg-white px-6 py-2.5 text-[13.5px] font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow"
                  >
                    {site.main.primaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('booking')}
                    className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] font-semibold transition hover:opacity-95"
                    style={{ backgroundColor: p.buttonBg, color: p.buttonText }}
                  >
                    {site.main.secondaryCta}
                  </button>
                </div>
              </div>

              <div className={mobile ? '' : 'lg:col-span-8'}>
                <div className={`grid gap-3.5 ${mobile ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'}`}>
                  {site.main.featuredCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => openItemBooking(card.id)}
                      className="group relative h-[240px] overflow-hidden rounded-2xl text-left shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold">{card.title}</p>
                          <p className="truncate text-[11px] text-white/80">{card.subtitle}</p>
                        </div>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition group-hover:bg-white group-hover:text-slate-900">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Stats Band */}
          <section className="mx-auto max-w-[1220px] px-6 pb-16">
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:grid-cols-4">
              {site.main.stats.map((st, idx) => (
                <div key={idx} className="text-center">
                  <p className="font-serif text-[28px] font-bold" style={{ color: p.navBg }}>
                    {st.value}
                  </p>
                  <p className="mt-1 text-[12.5px] font-medium" style={{ color: p.muted }}>
                    {st.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Platform Actions */}
          <section className="mx-auto max-w-[1220px] px-6 pb-20">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: p.accent }}>
                  01 • Browse
                </p>
                <h3 className="mt-2 font-serif text-[20px] font-semibold">{site.collection.title}</h3>
                <p className="mt-1.5 text-[13.5px]" style={{ color: p.muted }}>
                  Filter by category, type, and budget to find the right option fast.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('collection')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold"
                  style={{ color: p.accent }}
                >
                  Open Collection <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: p.accent }}>
                  02 • Book or Buy
                </p>
                <h3 className="mt-2 font-serif text-[20px] font-semibold">Instant {site.actionLabel}</h3>
                <p className="mt-1.5 text-[13.5px]" style={{ color: p.muted }}>
                  Compare full details, schedules, inclusions, and confirm online in seconds.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold"
                  style={{ color: p.accent }}
                >
                  Go to Booking <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <p className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: p.accent }}>
                  03 • Support & Account
                </p>
                <h3 className="mt-2 font-serif text-[20px] font-semibold">Enquiry & Customer Portal</h3>
                <p className="mt-1.5 text-[13.5px]" style={{ color: p.muted }}>
                  Send a direct enquiry or sign in to manage bookings and orders.
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('enquiry')}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold"
                    style={{ color: p.accent }}
                  >
                    Enquiry <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-slate-700 hover:underline"
                  >
                    Customer Login
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* PAGE 2: COLLECTION PAGE */}
      {activePage === 'collection' && (
        <section className="mx-auto max-w-[1220px] px-6 py-10">
          <div className={`grid gap-8 ${mobile ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
            {/* Filter Sidebar */}
            <aside className={mobile ? '' : 'lg:col-span-3'}>
              <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${p.accent}1f`, color: p.accent }}
                  >
                    <Filter className="h-4 w-4" />
                  </span>
                  <h2 className="text-[15px] font-semibold">{site.collection.filterTitle}</h2>
                </div>

                {/* Category Radio */}
                <div className="mt-5">
                  <p className="text-[12.5px] font-semibold text-slate-800">
                    {site.collection.categoryLabel}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-600">
                      <input
                        type="radio"
                        name="mp-cat"
                        checked={selectedCategory === 'ALL'}
                        onChange={() => setSelectedCategory('ALL')}
                        style={{ accentColor: p.accent }}
                      />
                      <span>All Categories</span>
                    </label>
                    {site.collection.categories.map((cat) => (
                      <label
                        key={cat}
                        className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-600"
                      >
                        <input
                          type="radio"
                          name="mp-cat"
                          checked={selectedCategory === cat}
                          onChange={() => setSelectedCategory(cat)}
                          style={{ accentColor: p.accent }}
                        />
                        <span>{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Type Checkboxes */}
                <div className="mt-6">
                  <p className="text-[12.5px] font-semibold text-slate-800">
                    {site.collection.typeLabel}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {site.collection.types.map((t) => (
                      <label
                        key={t}
                        className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-600"
                      >
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(t)}
                          onChange={() => toggleType(t)}
                          style={{ accentColor: p.accent }}
                        />
                        <span>{t}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-[12.5px] font-semibold text-slate-800">
                    <span>Price Range</span>
                    <span style={{ color: p.accent }}>${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={site.collection.maxPrice || 1000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="mt-2 w-full"
                    style={{ accentColor: p.accent }}
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                    <span>$0</span>
                    <span>${site.collection.maxPrice || 1000}+</span>
                  </div>
                </div>

                {(selectedCategory !== 'ALL' || selectedTypes.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setSelectedTypes([]);
                      setMaxPrice(site.collection.maxPrice || 1000);
                    }}
                    className="mt-5 w-full rounded-xl border border-slate-200 py-2 text-[12.5px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </aside>

            {/* Right Grid */}
            <div className={mobile ? '' : 'lg:col-span-9'}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-serif text-[34px] font-semibold tracking-tight">
                    {site.collection.title}
                  </h1>
                  <p className="mt-1 text-[14px]" style={{ color: p.muted }}>
                    {site.collection.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[13px]">
                  <span style={{ color: p.muted }}>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')}
                    className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-800 outline-none"
                  >
                    <option value="popular">Popular First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              <div className={`mt-7 grid gap-5 ${mobile ? 'grid-cols-1' : 'sm:grid-cols-2 xl:grid-cols-3'}`}>
                {filteredItems.map((it) => {
                  const liked = wishlist.includes(it.id);
                  return (
                    <article
                      key={it.id}
                      className="group overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="relative h-[200px] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={it.imageUrl}
                          alt={it.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm">
                          {it.badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(it.id)}
                          aria-label="Toggle wishlist"
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:scale-105"
                        >
                          <Heart
                            className={`h-4 w-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`}
                          />
                        </button>
                      </div>

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[15px] font-semibold leading-snug text-slate-900">
                            {it.title}
                          </h3>
                          <div className="shrink-0 text-right">
                            <p className="text-[17px] font-bold text-slate-900">${it.price}</p>
                            <p className="text-[10.5px] text-slate-400">{it.priceUnit}</p>
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" style={{ color: p.accent }} />
                            {it.location}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" style={{ color: p.accent }} />
                            {it.duration}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                          <div className="flex items-center gap-1 text-[12.5px]">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <span className="font-semibold text-slate-900">{it.rating}</span>
                            <span className="text-slate-400">({it.reviewsCount})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => openItemBooking(it.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-[12px] font-semibold text-slate-800 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                          >
                            View Details <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PAGE 3: BOOKING / DETAIL PAGE */}
      {activePage === 'booking' && activeItem && (
        <section className="mx-auto max-w-[1220px] px-6 py-10">
          <div className={`grid gap-8 ${mobile ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
            {/* Left Gallery + Tabs */}
            <div className={mobile ? '' : 'lg:col-span-8'}>
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-12 overflow-hidden rounded-2xl sm:col-span-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeItem.gallery?.[0] || activeItem.imageUrl}
                    alt={activeItem.title}
                    className="h-[320px] w-full object-cover sm:h-[380px]"
                  />
                </div>
                <div className="col-span-12 grid grid-cols-3 gap-3 sm:col-span-4 sm:grid-cols-1">
                  {(activeItem.gallery?.slice(1, 4) || [activeItem.imageUrl]).map((img, i) => (
                    <div key={i} className="overflow-hidden rounded-2xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt=""
                        className="h-[96px] w-full object-cover sm:h-[118px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Pill Tabs */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                {(
                  [
                    ['overview', 'Overview'],
                    ['details', site.booking.tabDetailsLabel],
                    ['includes', 'Includes'],
                    ['reviews', 'Reviews'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBookingTab(key)}
                    className={`rounded-full border px-4 py-1.5 text-[13px] font-medium transition ${
                      bookingTab === key
                        ? 'border-transparent text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                    style={bookingTab === key ? { backgroundColor: p.navBg } : undefined}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Tab Body */}
              <div className="mt-8">
                {bookingTab === 'overview' && (
                  <div className="grid gap-6 md:grid-cols-12">
                    <div className="md:col-span-7">
                      <p
                        className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                        style={{ color: p.accent }}
                      >
                        OVERVIEW
                      </p>
                      <h2 className="mt-2 font-serif text-[30px] font-semibold leading-tight">
                        {activeItem.title}
                      </h2>
                      <p className="mt-3 text-[14.5px] leading-relaxed" style={{ color: p.muted }}>
                        {activeItem.overview}
                      </p>
                    </div>
                    <div className="space-y-3 md:col-span-5">
                      {activeItem.highlights.map((h, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white p-3.5 shadow-sm"
                        >
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: `${p.accent}1f`, color: p.accent }}
                          >
                            <Check className="h-4 w-4" />
                          </span>
                          <span className="text-[13.5px] font-medium text-slate-800">{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {bookingTab === 'details' && (
                  <div className="space-y-3">
                    {activeItem.schedule.map((step, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"
                      >
                        <p className="text-[14.5px] font-semibold text-slate-900">{step.title}</p>
                        <p className="mt-1 text-[13.5px]" style={{ color: p.muted }}>
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {bookingTab === 'includes' && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {activeItem.includes.map((inc, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm"
                      >
                        <Check className="h-4 w-4" style={{ color: p.accent }} />
                        <span className="text-[13.5px] font-medium text-slate-800">{inc}</span>
                      </div>
                    ))}
                  </div>
                )}

                {bookingTab === 'reviews' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {activeItem.reviews.map((rev, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-center gap-1 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-400" />
                          ))}
                        </div>
                        <p className="mt-2.5 text-[13.5px] text-slate-700">&ldquo;{rev.comment}&rdquo;</p>
                        <p className="mt-2 text-[12px] font-semibold text-slate-900">{rev.author}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sticky Booking / Order Card */}
            <div className={mobile ? '' : 'lg:col-span-4'}>
              <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold text-white"
                  style={{ backgroundColor: p.accent }}
                >
                  ★ {activeItem.badge}
                </span>

                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-[32px] font-bold text-slate-900">
                      ${activeItem.price * quantity}
                    </span>
                    {activeItem.originalPrice > activeItem.price && (
                      <span className="ml-2 text-[15px] text-slate-400 line-through">
                        ${activeItem.originalPrice * quantity}
                      </span>
                    )}
                    <p className="text-[12px] text-slate-500">{activeItem.priceUnit}</p>
                  </div>
                  {savePercent > 0 && (
                    <span
                      className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-white"
                      style={{ backgroundColor: p.accent }}
                    >
                      Save {savePercent}%
                    </span>
                  )}
                </div>

                {/* Includes Row */}
                <div className="mt-5 grid grid-cols-3 gap-2 border-y border-slate-100 py-4 text-center">
                  {activeItem.includes.slice(0, 3).map((inc, idx) => (
                    <div key={idx} className="text-[11px] font-medium text-slate-600">
                      <Check className="mx-auto mb-1 h-4 w-4" style={{ color: p.accent }} />
                      {inc}
                    </div>
                  ))}
                </div>

                {/* Interactive Date/Slot or Quantity */}
                <div className="mt-4 space-y-3">
                  {site.booking.mode !== 'purchase' ? (
                    <>
                      <div>
                        <label className="block text-[11.5px] font-semibold text-slate-600">
                          Preferred Date
                        </label>
                        <div className="relative mt-1">
                          <Calendar className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-[13px] outline-none focus:border-slate-400"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11.5px] font-semibold text-slate-600">
                          Select Slot / Batch
                        </label>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {site.booking.timeSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition ${
                                selectedSlot === slot
                                  ? 'border-transparent text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                              style={selectedSlot === slot ? { backgroundColor: p.navBg } : undefined}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2">
                      <span className="text-[13px] font-medium text-slate-700">Quantity</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="h-7 w-7 rounded-full border border-slate-200 text-sm font-semibold"
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-[14px] font-semibold">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                          className="h-7 w-7 rounded-full border border-slate-200 text-sm font-semibold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {bookingSubmitted ? (
                  <div className="mt-5 rounded-xl bg-emerald-50 p-4 text-center text-[13px] text-emerald-800">
                    <p className="font-semibold">
                      {site.booking.mode === 'purchase' ? 'Order Confirmed!' : 'Booking Confirmed!'}
                    </p>
                    <p className="mt-1 text-[12px]">
                      {activeItem.title}
                      {site.booking.mode !== 'purchase' ? ` • ${bookingDate} (${selectedSlot})` : ` × ${quantity}`}
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBookingSubmitted(true)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold transition hover:opacity-95"
                    style={{ backgroundColor: p.buttonBg, color: p.buttonText }}
                  >
                    <span>{site.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist(activeItem.id)}
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 py-2.5 text-[13.5px] font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Heart
                    className={`h-4 w-4 ${wishlist.includes(activeItem.id) ? 'fill-rose-500 text-rose-500' : ''}`}
                  />
                  {wishlist.includes(activeItem.id) ? 'Saved in Wishlist' : 'Add to Wishlist'}
                </button>

                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  <div className="flex -space-x-2">
                    {['AK', 'PR', 'MS', 'VN'].map((initials, idx) => (
                      <span
                        key={idx}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white"
                        style={{ backgroundColor: idx % 2 === 0 ? p.navBg : p.accent }}
                      >
                        {initials}
                      </span>
                    ))}
                  </div>
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-900">
                      {site.booking.socialProofCount}
                    </p>
                    <p className="text-[11px] text-slate-500">{site.booking.socialProofSub}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* PAGE 4: ENQUIRY PAGE */}
      {activePage === 'enquiry' && (
        <section className="mx-auto max-w-[1140px] px-6 py-10">
          {/* Contact Strip */}
          <div className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-md sm:grid-cols-2 lg:grid-cols-4">
            {site.enquiry.contactStrip.map((c, i) => {
              const Icon = i === 0 ? Phone : i === 1 ? Mail : i === 2 ? Clock : MapPin;
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 sm:border-r sm:border-slate-100 sm:pr-4 last:border-r-0"
                >
                  <Icon className="h-5 w-5 shrink-0" style={{ color: p.accent }} />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-slate-900">{c.label}</p>
                    <p className="truncate text-[12.5px] text-slate-500">{c.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Split Visual + Enquiry Form */}
          <div className={`mt-10 grid items-center gap-10 ${mobile ? 'grid-cols-1' : 'lg:grid-cols-12'}`}>
            <div className={mobile ? '' : 'lg:col-span-5'}>
              <div className="relative overflow-hidden rounded-3xl shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={site.enquiry.imageUrl}
                  alt={site.enquiry.headline}
                  className="h-[380px] w-full object-cover md:h-[460px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <p className="absolute bottom-6 left-6 right-6 font-serif text-[24px] italic leading-snug text-white">
                  {site.enquiry.imageCaption}
                </p>
              </div>
            </div>

            <div className={mobile ? '' : 'lg:col-span-7'}>
              <p
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: p.accent }}
              >
                {site.enquiry.eyebrow}
              </p>
              <h1 className="mt-2 font-serif text-[36px] font-semibold tracking-tight">
                {site.enquiry.headline}
              </h1>
              <p className="mt-2 text-[14.5px]" style={{ color: p.muted }}>
                {site.enquiry.subtitle}
              </p>

              {enquirySent ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
                  <p className="text-[16px] font-semibold">Enquiry Received!</p>
                  <p className="mt-1 text-[13.5px]">
                    Thank you, {enquiryForm.name || 'friend'}. Our team will contact you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquirySent(false)}
                    className="mt-4 text-[13px] font-semibold underline"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setEnquirySent(true);
                  }}
                  className="mt-7 space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Your Name *"
                      className="w-full rounded-xl border border-slate-200 bg-[#f4efe4]/60 px-4 py-3 text-[14px] outline-none focus:border-slate-400 focus:bg-white"
                    />
                    <input
                      required
                      type="email"
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="Your Email *"
                      className="w-full rounded-xl border border-slate-200 bg-[#f4efe4]/60 px-4 py-3 text-[14px] outline-none focus:border-slate-400 focus:bg-white"
                    />
                    <input
                      required
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="Phone Number *"
                      className="w-full rounded-xl border border-slate-200 bg-[#f4efe4]/60 px-4 py-3 text-[14px] outline-none focus:border-slate-400 focus:bg-white"
                    />
                    <select
                      value={enquiryForm.queryType}
                      onChange={(e) => setEnquiryForm((f) => ({ ...f, queryType: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-[#f4efe4]/60 px-4 py-3 text-[14px] outline-none focus:border-slate-400 focus:bg-white"
                    >
                      {site.enquiry.queryTypes.map((qt) => (
                        <option key={qt} value={qt}>
                          {qt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={4}
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Your Message *"
                    className="w-full rounded-xl border border-slate-200 bg-[#f4efe4]/60 px-4 py-3 text-[14px] outline-none focus:border-slate-400 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-[14px] font-semibold transition hover:opacity-95"
                    style={{ backgroundColor: p.buttonBg, color: p.buttonText }}
                  >
                    <span>Send Message</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      {/* PAGE 5: CUSTOMER LOGIN PAGE */}
      {activePage === 'login' && (
        <section className="mx-auto max-w-[980px] px-6 py-14">
          <div className="grid overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl md:grid-cols-12">
            <div
              className="flex flex-col justify-between p-8 text-white md:col-span-5"
              style={{ backgroundColor: p.navBg }}
            >
              <div>
                <p
                  className="text-[11px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: p.accent }}
                >
                  {site.brandName}
                </p>
                <h1 className="mt-3 font-serif text-[30px] font-semibold leading-tight">
                  {site.login.title}
                </h1>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/75">
                  {site.login.subtitle}
                </p>
              </div>
              <ul className="mt-8 space-y-3">
                {site.login.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[13px] text-white/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-8 md:col-span-7">
              {loggedInUser ? (
                <div className="py-8 text-center">
                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: p.accent }}
                  >
                    <User className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 font-serif text-[24px] font-semibold">
                    Welcome back, {loggedInUser}
                  </h2>
                  <p className="mt-1.5 text-[13.5px]" style={{ color: p.muted }}>
                    You are signed into your {site.brandName} customer portal.
                  </p>
                  <div className="mt-6 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('collection')}
                      className="rounded-full px-5 py-2 text-[13px] font-semibold"
                      style={{ backgroundColor: p.buttonBg, color: p.buttonText }}
                    >
                      Browse Collection
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoggedInUser(null)}
                      className="rounded-full border border-slate-200 px-5 py-2 text-[13px] font-medium text-slate-700"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="inline-flex rounded-full bg-slate-100 p-1 text-[13px] font-medium">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`rounded-full px-5 py-1.5 transition ${
                        authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className={`rounded-full px-5 py-1.5 transition ${
                        authMode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setLoggedInUser(authName || authEmail.split('@')[0] || 'Customer');
                    }}
                    className="mt-6 space-y-4"
                  >
                    {authMode === 'signup' && (
                      <div>
                        <label className="block text-[12px] font-semibold text-slate-700">
                          Full Name
                        </label>
                        <input
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="Enter your full name"
                          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-[14px] outline-none focus:border-slate-400"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-700">
                        Email Address
                      </label>
                      <div className="relative mt-1">
                        <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          required
                          type="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-slate-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-slate-700">
                        Password
                      </label>
                      <div className="relative mt-1">
                        <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          required
                          type="password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-[14px] outline-none focus:border-slate-400"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14px] font-semibold transition hover:opacity-95"
                      style={{ backgroundColor: p.buttonBg, color: p.buttonText }}
                    >
                      <span>{authMode === 'login' ? 'Sign In' : 'Create Customer Account'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer
        className="mt-10 border-t border-white/10 py-10"
        style={{ backgroundColor: p.navBg, color: p.navText }}
      >
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-6 px-6">
          <div>
            <p className="text-[14px] font-semibold tracking-[0.2em] uppercase">{site.brandName}</p>
            <p className="mt-1 text-[12.5px] text-white/65">{site.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-5 text-[12.5px] text-white/75">
            {navLinks.map((n) => (
              <button
                key={n.key}
                type="button"
                onClick={() => onNavigate(n.key)}
                className="hover:text-white"
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
