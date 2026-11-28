import React, { useState } from 'react';
import {
  MapPin,
  Star,
  Truck,
  ShoppingBag,
  CheckSquare,
  Square,
  ArrowRight,
  ArrowsClockwise,
  WarningCircle,
} from '@phosphor-icons/react';
import type { NearbyStore, QuotationResult } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  stores: NearbyStore[];
  selectedStoreIds: string[];
  onToggleStore: (storeId: string) => void;
  onRequestLocation: () => void;
  locationStatus: string;
  quotations: QuotationResult[];
  onCompareQuotes: () => Promise<void>;
  onSendOrder: (quote: QuotationResult, fulfillmentType: 'delivery' | 'pickup', address: string, note: string) => Promise<void>;
  onSwapAlternative: (requestedName: string, newSkuName: string) => void;
  loading: boolean;
  defaultAddress: string;
}

export const StoreQuotesView: React.FC<Props> = ({
  lang,
  stores,
  selectedStoreIds,
  onToggleStore,
  onRequestLocation,
  locationStatus,
  quotations,
  onCompareQuotes,
  onSendOrder,
  onSwapAlternative,
  loading,
  defaultAddress,
}) => {
  const t = TRANSLATIONS[lang];
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState(defaultAddress);
  const [note, setNote] = useState('');

  return (
    <div className="space-y-6 font-['Geist',sans-serif]">
      {/* Store Discovery */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl shadow-[0_12px_36px_rgba(122,76,46,0.08)] border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#DFCEBF]/60 dark:border-[#3D281E]/70">
          <div>
            <h2 className="text-xl font-bold text-[#231710] dark:text-[#FAF4EE]">Nearby Kirana Stores</h2>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495] font-medium">{locationStatus}</p>
          </div>
          <button
            type="button"
            onClick={onRequestLocation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#523524] bg-[#F1E3D7] dark:bg-[#382317] px-3.5 py-2 text-xs font-bold text-[#663B1E] dark:text-[#E6B58F] hover:bg-[#E8D6C6] cursor-pointer transition-colors"
          >
            <MapPin weight="fill" className="w-4 h-4 text-[#7A4C2E] dark:text-[#C68A5E]" />
            <span>Use My GPS Pin</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => {
            const selected = selectedStoreIds.includes(store.id);
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => onToggleStore(store.id)}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  selected
                    ? 'border-[#7A4C2E] dark:border-[#C68A5E] bg-[#F1E3D7]/60 dark:bg-[#382317]/50 ring-2 ring-[#7A4C2E]/20 shadow-xs'
                    : 'border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5]/50 dark:bg-[#1A100B]/50 hover:border-[#7A4C2E]/50 dark:hover:border-[#C68A5E]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#231710] dark:text-[#FAF4EE] text-base">{store.name}</p>
                    <p className="text-xs text-[#765C4B] dark:text-[#B8A495] mt-0.5">{store.address}</p>
                  </div>
                  {selected ? (
                    <CheckSquare weight="fill" className="w-5 h-5 text-[#7A4C2E] dark:text-[#C68A5E] shrink-0" />
                  ) : (
                    <Square weight="bold" className="w-5 h-5 text-[#765C4B] shrink-0" />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                    <Star weight="fill" className="w-3.5 h-3.5 text-amber-500" /> {store.rating}
                  </span>
                  <span className="text-[#765C4B] dark:text-[#B8A495]">{store.distance_km} km</span>
                  <span className={store.is_open ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-rose-600 font-semibold'}>
                    {store.is_open ? '● Open' : '● Closed'}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[#765C4B] dark:text-[#B8A495]">
                  {store.delivery_available === 1 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] px-2 py-0.5 font-medium">
                      <Truck weight="bold" className="w-3 h-3 text-[#7A4C2E] dark:text-[#C68A5E]" /> Delivery ₹{store.delivery_fee}
                    </span>
                  )}
                  {store.pickup_available === 1 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] px-2 py-0.5 font-medium">
                      <ShoppingBag weight="bold" className="w-3 h-3 text-[#7A4C2E] dark:text-[#C68A5E]" /> Free Pickup
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onCompareQuotes}
          disabled={loading || selectedStoreIds.length === 0}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] px-6 py-3.5 text-sm sm:text-base font-bold text-white dark:text-[#140C07] shadow-[0_4px_16px_rgba(122,76,46,0.3)] disabled:opacity-50 cursor-pointer transition-all"
        >
          <ArrowsClockwise weight="bold" className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{t.compareQuotes} ({selectedStoreIds.length})</span>
        </button>
      </div>

      {/* Real-Time Side-by-Side Quotation Comparison */}
      {quotations.length > 0 && (
        <div className="space-y-4">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  fulfillment === 'delivery'
                    ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                    : 'bg-[#EDE2D7] dark:bg-[#1A100B] text-[#765C4B] dark:text-[#B8A495]'
                }`}
              >
                <Truck weight="bold" className="w-4 h-4" /> {t.delivery}
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  fulfillment === 'pickup'
                    ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                    : 'bg-[#EDE2D7] dark:bg-[#1A100B] text-[#765C4B] dark:text-[#B8A495]'
                }`}
              >
                <ShoppingBag weight="bold" className="w-4 h-4" /> {t.pickup}
              </button>
            </div>
            {fulfillment === 'delivery' && (
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                className="flex-1 min-w-[200px] rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-3.5 py-2 text-xs sm:text-sm text-[#231710] dark:text-[#FAF4EE] focus:border-[#7A4C2E] dark:focus:border-[#C68A5E] focus:outline-none"
              />
            )}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note for shopkeeper (optional)"
              className="flex-1 min-w-[180px] rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-3.5 py-2 text-xs sm:text-sm text-[#231710] dark:text-[#FAF4EE] focus:border-[#7A4C2E] dark:focus:border-[#C68A5E] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {quotations.map((q) => {
              const displayDelivery = fulfillment === 'delivery' ? q.delivery_fee : 0;
              const displayTotal = Number((q.subtotal + q.tax_amount + displayDelivery).toFixed(2));
              return (
                <div
                  key={q.quotation_id}
                  className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl shadow-[0_12px_36px_rgba(122,76,46,0.08)] border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 border-b border-[#DFCEBF]/60 dark:border-[#3D281E]/70 pb-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#231710] dark:text-[#FAF4EE]">{q.store.name}</h3>
                        <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                          {q.store.distance_km !== undefined ? `${q.store.distance_km} km away · ` : ''}
                          ★ {q.store.rating}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-[#7A4C2E] dark:text-[#C68A5E]">₹{displayTotal}</p>
                        <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] font-medium">
                          {q.available_count} avail · {q.partial_count} partial · {q.unavailable_count} OOS
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {q.items.map((item) => (
                        <div key={item.id} className="rounded-xl bg-[#F5ECE5] dark:bg-[#1A100B] p-3 text-xs sm:text-sm space-y-1.5 border border-[#DFCEBF]/50 dark:border-[#3D281E]/60">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#231710] dark:text-[#FAF4EE]">
                                {item.matched_name || item.requested_name}
                              </p>
                              <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                                Asked: {item.requested_qty} {item.requested_unit}
                                {item.match_status !== 'unavailable' &&
                                  ` · Matched: ${item.fulfilled_qty} × ₹${item.unit_price}`}
                              </p>
                            </div>
                            <div className="text-right shrink-0 space-y-1">
                              <StatusBadge status={item.match_status} />
                              <p className="font-bold text-[#231710] dark:text-[#FAF4EE]">
                                {item.match_status === 'unavailable' ? '—' : `₹${item.line_total}`}
                              </p>
                            </div>
                          </div>

                          {item.alternatives.length > 0 && (
                            <div className="pt-1 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60">
                              <p className="text-[11px] font-bold text-[#663B1E] dark:text-[#E6B58F] inline-flex items-center gap-1 mb-1">
                                <WarningCircle weight="bold" className="w-3.5 h-3.5" /> Suggested Alternatives (tap to swap):
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {item.alternatives.map((alt) => (
                                  <button
                                    key={alt.inventory_id}
                                    type="button"
                                    onClick={() => onSwapAlternative(item.requested_name, alt.sku_name)}
                                    className="text-xs rounded-lg bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] hover:bg-[#F1E3D7] dark:hover:bg-[#382317] px-2.5 py-1 font-semibold text-[#231710] dark:text-[#FAF4EE] cursor-pointer"
                                  >
                                    Use {alt.sku_name} (₹{alt.price})
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/70 space-y-3">
                    <div className="text-xs text-[#765C4B] dark:text-[#B8A495] flex justify-between">
                      <span>Subtotal ₹{q.subtotal} + Tax ₹{q.tax_amount} + {fulfillment === 'delivery' ? `Delivery ₹${displayDelivery}` : 'Free Pickup'}</span>
                      <span className="font-bold text-[#231710] dark:text-[#FAF4EE]">Est. ₹{displayTotal}</span>
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => onSendOrder(q, fulfillment, address, note)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] px-5 py-3.5 text-base font-bold text-white dark:text-[#140C07] shadow-[0_6px_20px_rgba(122,76,46,0.35)] cursor-pointer disabled:opacity-50 transition-all hover:scale-[1.01]"
                    >
                      <span>{t.sendOrder}</span>
                      <ArrowRight weight="bold" className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
