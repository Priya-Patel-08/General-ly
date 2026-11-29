import React, { useEffect, useState, useMemo } from 'react';
import {
  Sparkle,
  Gift,
  ShoppingBag,
  MagnifyingGlass,
  CheckCircle,
  Tag,
  ShieldCheck,
  Clock,
  ArrowRight,
  Flame,
} from '@phosphor-icons/react';
import {
  fetchFestivals,
  fetchFestiveDelightItems,
  type Festival,
  type FestiveDelightItem,
  type ParsedItem,
} from '../../lib/api';
import type { UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onAddItemToList: (item: ParsedItem) => void;
  onProceedToStores: () => void;
  onToast: (msg: string) => void;
  cartItemCount: number;
}

export const FestivalDelightBuyer: React.FC<Props> = ({
  lang,
  onAddItemToList,
  onProceedToStores,
  onToast,
  cartItemCount,
}) => {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [items, setItems] = useState<FestiveDelightItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFestival, setSelectedFestival] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedItemIds, setAddedItemIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [festList, itemList] = await Promise.all([
          fetchFestivals(),
          fetchFestiveDelightItems(selectedFestival, selectedCategory, searchQuery),
        ]);
        setFestivals(festList);
        setItems(itemList);
      } catch (err) {
        onToast((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedFestival, selectedCategory, searchQuery, onToast]);

  const handleQuantityChange = (itemId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[itemId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const handleAddToCart = (item: FestiveDelightItem) => {
    const qty = quantities[item.id] || 1;
    const parsedItem: ParsedItem = {
      id: `fest-${item.id}-${Date.now()}`,
      raw_text: `${item.name} (${qty} ${item.unit})`,
      product_name_normalized: item.name,
      quantity: qty,
      unit: item.unit,
      brand_preference: item.is_pure_desi_ghee ? 'Pure Desi Ghee' : null,
      confidence: 1,
      estimated_price: item.retail_price,
    };

    onAddItemToList(parsedItem);

    setAddedItemIds((prev) => new Set([...prev, item.id]));
    setTimeout(() => {
      setAddedItemIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }, 2000);

    onToast(
      lang === 'hi'
        ? `${item.name_hi || item.name} (${qty} ${item.unit}) आपकी लिस्ट में जोड़ दिया गया!`
        : `Added ${item.name} (${qty} ${item.unit}) to your grocery list!`
    );
  };

  const categories = [
    { id: 'all', label: 'All Delights', label_hi: 'सभी पकवान', emoji: '🌟' },
    { id: 'sweets', label: 'Mithai & Sweets', label_hi: 'मिठाई व मिष्ठान', emoji: '🍯' },
    { id: 'snacks', label: 'Festive Snacks', label_hi: 'नमकीन व पकवान', emoji: '🥨' },
    { id: 'puja_items', label: 'Puja & Rituals', label_hi: 'पूजा सामग्री व दीये', emoji: '🪔' },
    { id: 'gifts', label: 'Gift Packs', label_hi: 'त्योहारी उपहार', emoji: '🎁' },
    { id: 'beverages', label: 'Traditional Drinks', label_hi: 'ठंडाई व पेय', emoji: '🥛' },
  ];

  return (
    <div className="space-y-6">
      {/* Festive Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-amber-600 via-rose-600 to-amber-700 dark:from-amber-900 dark:via-rose-950 dark:to-stone-900 p-6 sm:p-8 text-white shadow-lg border border-amber-400/40">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-bold uppercase tracking-wider">
            <Sparkle weight="fill" className="w-4 h-4 text-amber-300" />
            <span>Festival Delight · त्योहार डिलाइट</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm">
            Authentic Festive Delights from Local Kiranas
          </h2>
          <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed">
            {lang === 'hi'
              ? 'होली की गुजिया, दीवाली की काजू कतली, क्रिसमस का प्लम केक और मकर संक्रांति के तिल-गुड़ — शुद्ध सामग्री व किफायती दामों में अपनी नज़दीकी किराना से ऑर्डर करें।'
              : 'From Holi Gujiya & Diwali Kaju Katli to Christmas Plum Cakes & Winter Gajak — enjoy pure, traditional sweets delivered fresh from your trusted neighbourhood kiranas at great prices.'}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-bold text-amber-200">
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
              <ShieldCheck weight="bold" className="w-4 h-4 text-emerald-300" /> 100% Purity Guarantee
            </span>
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
              <Tag weight="bold" className="w-4 h-4 text-amber-300" /> 10-25% Less than Malls
            </span>
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
              <Flame weight="fill" className="w-4 h-4 text-rose-300" /> Fresh Batches
            </span>
          </div>
        </div>

        {/* Decorative background shapes */}
        <div className="absolute -right-8 -bottom-8 opacity-20 pointer-events-none text-9xl">
          🪔
        </div>
      </div>

      {/* Festival Selector Tabs */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#765C4B] dark:text-[#B8A495] px-1">
          Select Festival / Season (त्योहार चुनें)
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedFestival('all')}
            className={`shrink-0 flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              selectedFestival === 'all'
                ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-sm'
                : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E] hover:border-[#7A4C2E]'
            }`}
          >
            <span>✨</span>
            <span>All Festivals ({festivals.length})</span>
          </button>

          {festivals.map((fest) => (
            <button
              key={fest.id}
              type="button"
              onClick={() => setSelectedFestival(fest.id)}
              className={`shrink-0 flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                selectedFestival === fest.id
                  ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-sm'
                  : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E] hover:border-[#7A4C2E]'
              }`}
            >
              <span className="text-base">{fest.emoji}</span>
              <span>{fest.name.split('-')[0].trim()}</span>
              {fest.status === 'active' && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Category Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#765C4B] dark:text-[#B8A495]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Gujiya, Kaju Katli, Diye, Plum Cake..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-sm text-[#231710] dark:text-[#FAF4EE] placeholder:text-[#A89280] focus:outline-hidden focus:border-[#7A4C2E]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === c.id
                  ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                  : 'bg-[#FAF6F0]/60 dark:bg-[#22160F]/60 text-[#765C4B] dark:text-[#B8A495] hover:bg-[#FAF6F0] dark:hover:bg-[#22160F]'
              }`}
            >
              <span className="mr-1">{c.emoji}</span>
              {lang === 'hi' ? c.label_hi : c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-12 text-center text-[#765C4B] dark:text-[#B8A495]">
          Loading festive delicacies and treats...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-12 text-center space-y-3">
          <p className="text-3xl">🪔</p>
          <p className="font-bold text-[#231710] dark:text-[#FAF4EE]">No festive items found</p>
          <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
            Try switching festival tabs or searching for other delicacies like Gujiya, Ladoo, or Diye.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const qty = quantities[item.id] || 1;
            const isAdded = addedItemIds.has(item.id);

            return (
              <div
                key={item.id}
                className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 flex flex-col justify-between space-y-4 shadow-xs hover:border-amber-500/60 transition group"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200">
                      <span>{item.festival_emoji}</span>
                      <span>{item.festival_name.split('-')[0].trim()}</span>
                    </span>

                    {item.is_pure_desi_ghee === 1 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                        ✨ Desi Ghee
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                        {item.category.toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform">
                      {item.image_emoji || '🪔'}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] text-base leading-snug">
                        {item.name}
                      </h3>
                      {item.name_hi && (
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                          {item.name_hi}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[#765C4B] dark:text-[#B8A495] line-clamp-2">
                    {item.description}
                  </p>

                  {/* Shelf Life Notice */}
                  {item.typical_shelf_life_days <= 6 ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 text-[11px] font-medium border border-rose-200/60 dark:border-rose-900/60">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-rose-600" />
                      <span>{item.shelf_life_warning || 'Fresh sweet · Eat within 5-6 days'}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#765C4B] dark:text-[#B8A495]">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Shelf life: {item.typical_shelf_life_days} days</span>
                    </div>
                  )}

                  {/* Available Stores Indicator */}
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle weight="fill" className="w-3.5 h-3.5 shrink-0" />
                    <span>In-Stock at Neighbourhood Kiranas (e.g. Gupta Kirana)</span>
                  </div>
                </div>

                {/* Pricing & Add to Cart Section */}
                <div className="pt-3 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xl font-black text-[#231710] dark:text-[#FAF4EE]">
                        ₹{item.retail_price}
                      </span>
                      <span className="text-xs text-[#765C4B] dark:text-[#B8A495] ml-1">
                        / {item.unit}
                      </span>
                      {item.market_mrp > item.retail_price && (
                        <span className="text-xs text-[#A89280] line-through ml-2">
                          ₹{item.market_mrp}
                        </span>
                      )}
                    </div>

                    {item.savings_amount > 0 && (
                      <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                        Save ₹{item.savings_amount} ({item.discount_pct}% OFF)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Stepper */}
                    <div className="flex items-center border border-[#DFCEBF] dark:border-[#3D281E] rounded-xl bg-white dark:bg-[#1A100B]">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, -1)}
                        className="px-2.5 py-1 text-sm font-bold text-[#765C4B] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2 text-xs font-bold text-[#231710] dark:text-[#FAF4EE]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, 1)}
                        className="px-2.5 py-1 text-sm font-bold text-[#765C4B] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* Add to Basket Button */}
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] hover:bg-[#633D24] dark:hover:bg-[#B3784F] shadow-xs'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <CheckCircle weight="bold" className="w-4 h-4" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag weight="bold" className="w-4 h-4" />
                          <span>+ Add to List</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Prompt when Items Added */}
      {cartItemCount > 0 && (
        <div className="sticky bottom-4 z-20 flex items-center justify-between p-4 bg-[#231710] dark:bg-[#FAF4EE] text-[#FAF4EE] dark:text-[#231710] rounded-2xl shadow-xl border border-amber-500/30">
          <div>
            <p className="font-extrabold text-sm">
              {cartItemCount} item{cartItemCount > 1 ? 's' : ''} in your Grocery List
            </p>
            <p className="text-xs text-amber-200 dark:text-amber-800">
              Ready to compare live quotations from your neighbourhood Kiranas?
            </p>
          </div>
          <button
            type="button"
            onClick={onProceedToStores}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-900 font-bold text-xs cursor-pointer transition shadow-md"
          >
            <span>Proceed to Kirana Quotes</span>
            <ArrowRight weight="bold" className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
export default FestivalDelightBuyer;
