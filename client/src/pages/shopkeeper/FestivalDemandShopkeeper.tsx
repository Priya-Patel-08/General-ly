import React, { useEffect, useState, useMemo } from 'react';
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Clock,
  Package,
  Calendar,
  CheckCircle2,
  Boxes,
  PlusCircle,
  Percent,
  X,
  Store,
  DollarSign,
  Info,
} from 'lucide-react';
import {
  fetchFestivals,
  fetchFestiveDemandItems,
  procureFestiveLot,
  fetchStoreFestiveProcurements,
  type Festival,
  type FestiveDemandItem,
  type FestiveDemandSummary,
} from '../../lib/api';
import type { UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  storeId: string;
  storeName?: string;
  onToast: (msg: string) => void;
}

export const FestivalDemandShopkeeper: React.FC<Props> = ({
  lang,
  storeId,
  storeName,
  onToast,
}) => {
  const [festivals, setFestivals] = useState<Festival[]>([]);
  const [items, setItems] = useState<FestiveDemandItem[]>([]);
  const [summary, setSummary] = useState<FestiveDemandSummary | null>(null);
  const [procurements, setProcurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFestival, setSelectedFestival] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'high_margin' | 'short_shelf' | 'safe_bulk' | 'procured'>('all');

  // Procurement Modal State
  const [modalItem, setModalItem] = useState<FestiveDemandItem | null>(null);
  const [lotMultiplier, setLotMultiplier] = useState<number>(1);
  const [procuring, setProcuring] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [festList, demandData, storeProcurements] = await Promise.all([
        fetchFestivals(),
        fetchFestiveDemandItems(storeId, selectedFestival),
        fetchStoreFestiveProcurements(storeId),
      ]);
      setFestivals(festList);
      setItems(demandData.items);
      setSummary(demandData.summary);
      setProcurements(storeProcurements);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [storeId, selectedFestival]);

  const handleOpenProcureModal = (item: FestiveDemandItem) => {
    setModalItem(item);
    setLotMultiplier(1);
  };

  const handleConfirmProcurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalItem) return;

    setProcuring(true);
    try {
      const totalUnits = (modalItem.supplier_min_lot || 10) * lotMultiplier;
      const res = await procureFestiveLot({
        store_id: storeId,
        festive_item_id: modalItem.id,
        quantity: totalUnits,
        supplier_name: modalItem.supplier_name,
        cost_per_unit: modalItem.wholesale_cost,
        selling_price: modalItem.retail_price,
      });

      onToast(res.message);
      setModalItem(null);
      await loadData();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setProcuring(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterSeverity === 'high_margin') return item.expected_margin_pct >= 38.0;
      if (filterSeverity === 'short_shelf') return item.shelf_life_severity === 'high_risk';
      if (filterSeverity === 'safe_bulk') return item.shelf_life_severity === 'safe';
      if (filterSeverity === 'procured') return item.is_procured;
      return true;
    });
  }, [items, filterSeverity]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-linear-to-r from-amber-800 via-orange-800 to-amber-900 dark:from-stone-900 dark:via-amber-950 dark:to-stone-900 p-6 sm:p-7 text-white shadow-md border border-amber-600/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-200 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Festival Demand & Margin Maximizer (त्योहार मांग व मुनाफा)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Seasonal High-Margin Stock & Shelf-Life Planning
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
              Earn <strong className="text-amber-300">30% to 42% profit margins</strong> on sweets and festive specialties during festival months. Carefully balance supplier procurement with limited store space and low shelf-life warnings to prevent unsold deadstock.
            </p>
          </div>

          <div className="bg-black/30 backdrop-blur-md border border-amber-400/30 p-3.5 rounded-2xl text-center shrink-0">
            <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Festive Margin Window</p>
            <p className="text-2xl sm:text-3xl font-black text-white">30% – 42%</p>
            <p className="text-[11px] text-amber-200/80 mt-0.5">Industry Sweets & Delights Standard</p>
          </div>
        </div>
      </div>

      {/* Top Summary Metrics Row */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
            <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
              <Percent className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Average Profit Margin
            </p>
            <p className="text-xl font-extrabold text-[#231710] dark:text-[#FAF4EE] mt-1 text-emerald-600 dark:text-emerald-400">
              {summary.average_margin_pct}%
            </p>
            <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">Range: 30% to 42% ROI</p>
          </div>

          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
            <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Lot Profit Potential
            </p>
            <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
              ₹{summary.total_lot_profit_potential.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">Across {summary.total_seasonal_items} seasonal SKUs</p>
          </div>

          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
            <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> Low Shelf-Life Alert
            </p>
            <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
              {summary.short_shelf_life_count} Items
            </p>
            <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">Order just 2-3 days before fest</p>
          </div>

          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
            <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
              <Boxes className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" /> Active Procured Lots
            </p>
            <p className="text-xl font-extrabold text-[#231710] dark:text-[#FAF4EE] mt-1">
              {procurements.length} Lots
            </p>
            <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">Live on store shelves</p>
          </div>
        </div>
      )}

      {/* Festival Navigation Tabs */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#765C4B] dark:text-[#B8A495] px-1">
          Select Festive Season (मौसम व त्योहार चुनें)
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
              <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-black/10 dark:bg-white/10">
                {fest.upcoming_month}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Strategic Recommendation Alert Box */}
      <div className="bg-amber-50/80 dark:bg-amber-950/40 rounded-3xl border border-amber-300 dark:border-amber-800 p-4 sm:p-5 flex items-start gap-3.5 text-xs text-amber-950 dark:text-amber-200">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-extrabold text-sm text-amber-900 dark:text-amber-100">
            Kirana Space & Spoilage Prevention Rule:
          </p>
          <p className="leading-relaxed">
            Because sweets like <strong>Mawa Gujiya (6 days)</strong> and <strong>Desi Ghee Ghewar (4 days)</strong> have limited shelf life and store inventory space is finite, do not stock them more than 2-3 days before the festival. For long shelf-life goods like <strong>Clay Diyas (365 days)</strong> and <strong>Tinned Sweets/Soan Papdi (90 days)</strong>, lock in supplier wholesale lots 2 weeks early to enjoy higher bulk margins!
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        <button
          type="button"
          onClick={() => setFilterSeverity('all')}
          className={`shrink-0 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
            filterSeverity === 'all'
              ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
              : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E]'
          }`}
        >
          All Seasonal SKUs ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterSeverity('high_margin')}
          className={`shrink-0 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
            filterSeverity === 'high_margin'
              ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
              : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E]'
          }`}
        >
          🔥 Top Margins (&gt;38% Profit)
        </button>
        <button
          type="button"
          onClick={() => setFilterSeverity('short_shelf')}
          className={`shrink-0 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
            filterSeverity === 'short_shelf'
              ? 'bg-rose-600 text-white'
              : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E]'
          }`}
        >
          ⚠️ Short Shelf-Life (&lt;7 Days)
        </button>
        <button
          type="button"
          onClick={() => setFilterSeverity('safe_bulk')}
          className={`shrink-0 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
            filterSeverity === 'safe_bulk'
              ? 'bg-emerald-600 text-white'
              : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E]'
          }`}
        >
          🛡️ Safe Bulk (30-90+ Days)
        </button>
        <button
          type="button"
          onClick={() => setFilterSeverity('procured')}
          className={`shrink-0 px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
            filterSeverity === 'procured'
              ? 'bg-indigo-600 text-white'
              : 'bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] border border-[#DFCEBF] dark:border-[#3D281E]'
          }`}
        >
          📦 In My Store Stock ({procurements.length})
        </button>
      </div>

      {/* Item Cards Grid */}
      {loading ? (
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-12 text-center text-[#765C4B] dark:text-[#B8A495]">
          Loading seasonal demand and profit analytics...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-12 text-center space-y-2">
          <p className="font-bold text-[#231710] dark:text-[#FAF4EE]">No seasonal items match your filter</p>
          <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">Try resetting filter chips to view all festive opportunities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 flex flex-col justify-between space-y-4 shadow-xs hover:border-amber-500/70 transition"
            >
              <div className="space-y-3">
                {/* Header row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200">
                    <span>{item.festival_emoji}</span>
                    <span>{item.festival_name.split('-')[0].trim()}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    {item.expected_margin_pct}% Margin 🔥
                  </span>
                </div>

                {/* Title & Emojis */}
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-2xl shrink-0">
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

                {/* Demand surge & supplier */}
                <div className="space-y-1.5 text-xs text-[#765C4B] dark:text-[#B8A495]">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Demand: {item.expected_demand_spike}</span>
                  </p>
                  <p>
                    Supplier: <strong className="text-[#231710] dark:text-[#FAF4EE]">{item.supplier_name}</strong>
                  </p>
                </div>

                {/* Shelf-Life Alert Box */}
                {item.shelf_life_severity === 'high_risk' ? (
                  <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-900 dark:text-rose-200 space-y-1">
                    <p className="font-bold flex items-center gap-1 text-[11px] text-rose-700 dark:text-rose-300">
                      <Clock className="w-3.5 h-3.5" /> Short Shelf Life: {item.typical_shelf_life_days} Days Only
                    </p>
                    <p className="text-[11px] leading-tight text-rose-800 dark:text-rose-300/90">
                      {item.shelf_life_warning}
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Shelf Life: {item.typical_shelf_life_days} days (Low spoilage risk)</span>
                  </div>
                )}

                {/* Unit Cost & Profit Breakdown */}
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[#F5ECE5] dark:bg-[#1A100B] text-center border border-[#DFCEBF]/40 dark:border-[#3D281E]/40">
                  <div>
                    <p className="text-[10px] text-[#765C4B] dark:text-[#B8A495]">Buy Cost</p>
                    <p className="font-bold text-[#231710] dark:text-[#FAF4EE] text-xs">₹{item.wholesale_cost}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#765C4B] dark:text-[#B8A495]">Sell Price</p>
                    <p className="font-bold text-[#231710] dark:text-[#FAF4EE] text-xs">₹{item.retail_price}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">Unit Profit</p>
                    <p className="font-black text-emerald-700 dark:text-emerald-400 text-xs">
                      +₹{item.profit_per_unit}
                    </p>
                  </div>
                </div>

                {/* Standard Lot Economics */}
                <div className="text-[11px] text-[#765C4B] dark:text-[#B8A495] flex items-center justify-between">
                  <span>Standard Lot: <strong>{item.supplier_min_lot} {item.unit}s</strong></span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    Est. Profit: +₹{item.profit_per_lot}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60">
                <button
                  type="button"
                  onClick={() => handleOpenProcureModal(item)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] hover:bg-[#633D24] dark:hover:bg-[#B3784F] cursor-pointer transition shadow-xs"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Procure & Add to My Store Inventory</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Procurement Modal */}
      {modalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200">
                  {modalItem.festival_name}
                </span>
                <h3 className="text-lg font-extrabold text-[#231710] dark:text-[#FAF4EE] mt-1">
                  Procure {modalItem.name}
                </h3>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                  Supplier: {modalItem.supplier_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="p-1 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 text-[#765C4B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Shelf life warning in modal */}
            {modalItem.shelf_life_severity === 'high_risk' && (
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Perishable Item Shelf-Life Alert ({modalItem.typical_shelf_life_days} Days)</p>
                  <p>{modalItem.shelf_life_warning}</p>
                </div>
              </div>
            )}

            {/* Multiplier / Lot Selector */}
            <div className="space-y-3 bg-[#F5ECE5] dark:bg-[#1A100B] p-4 rounded-2xl border border-[#DFCEBF]/60 dark:border-[#3D281E]/60">
              <label className="text-xs font-bold text-[#231710] dark:text-[#FAF4EE] block">
                Select Lot Size:
              </label>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((mult) => {
                  const units = (modalItem.supplier_min_lot || 10) * mult;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setLotMultiplier(mult)}
                      className={`p-3 rounded-xl border text-center transition cursor-pointer ${
                        lotMultiplier === mult
                          ? 'border-[#7A4C2E] dark:border-[#C68A5E] bg-[#FAF6F0] dark:bg-[#22160F] shadow-xs'
                          : 'border-transparent bg-stone-200/50 dark:bg-stone-900/50 text-[#765C4B]'
                      }`}
                    >
                      <p className="font-black text-sm text-[#231710] dark:text-[#FAF4EE]">
                        {units} {modalItem.unit}s
                      </p>
                      <p className="text-[10px] text-[#765C4B] dark:text-[#B8A495]">
                        {mult} Lot{mult > 1 ? 's' : ''}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Summary of this order */}
              <div className="pt-2 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/40 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495]">
                  <span>Wholesale Purchase Cost:</span>
                  <span className="font-bold text-[#231710] dark:text-[#FAF4EE]">
                    ₹{modalItem.wholesale_cost * (modalItem.supplier_min_lot || 10) * lotMultiplier}
                  </span>
                </div>
                <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495]">
                  <span>Expected Retail Revenue:</span>
                  <span className="font-bold text-[#231710] dark:text-[#FAF4EE]">
                    ₹{modalItem.retail_price * (modalItem.supplier_min_lot || 10) * lotMultiplier}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-extrabold pt-1 border-t border-[#DFCEBF]/30">
                  <span>Guaranteed Profit ({modalItem.expected_margin_pct}% Margin):</span>
                  <span>
                    +₹{modalItem.profit_per_lot * lotMultiplier}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] text-xs font-bold text-[#765C4B] hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmProcurement}
                disabled={procuring}
                className="flex-2 py-2.5 rounded-xl bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] text-xs font-bold hover:bg-[#633D24] disabled:opacity-50 cursor-pointer transition shadow-xs"
              >
                {procuring ? 'Procuring Lot...' : `Confirm & Add to Store Stock`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Procured Lots Section */}
      {procurements.length > 0 && (
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
              <Boxes className="w-5 h-5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>Currently Stocked Festive Lots in Your Store</span>
            </h3>
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full">
              {procurements.length} Active SKUs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {procurements.map((proc: any) => (
              <div
                key={proc.id}
                className="p-3.5 bg-[#F5ECE5] dark:bg-[#1A100B] rounded-2xl border border-[#DFCEBF]/60 dark:border-[#3D281E]/60 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <span className="text-xl">{proc.image_emoji || '🪔'}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                    Live in Store
                  </span>
                </div>
                <div>
                  <p className="font-bold text-xs text-[#231710] dark:text-[#FAF4EE] leading-tight">
                    {proc.item_name}
                  </p>
                  <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495]">
                    Stock: {proc.quantity_procured} {proc.unit}s
                  </p>
                </div>
                <div className="pt-1.5 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/40 flex justify-between text-[11px]">
                  <span className="text-[#765C4B] dark:text-[#B8A495]">Profit Target:</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">+₹{proc.projected_profit}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-amber-800 dark:text-amber-400">
                  <Calendar className="w-3 h-3" />
                  <span>Expiry: {proc.expiry_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default FestivalDemandShopkeeper;
