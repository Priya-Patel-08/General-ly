import React, { useState } from 'react';
import { MapPin, Star, Truck, ShoppingBag, CheckSquare, Square, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';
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
    <div className="space-y-5">
      {/* Store Discovery */}
      <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Nearby Kirana Stores</h2>
            <p className="text-xs text-stone-500">{locationStatus}</p>
          </div>
          <button
            type="button"
            onClick={onRequestLocation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
          >
            <MapPin className="w-4 h-4" /> Use My GPS Location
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
                className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                  selected
                    ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20'
                    : 'border-stone-200 bg-stone-50/60 hover:border-stone-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-stone-900 text-base">{store.name}</p>
                    <p className="text-xs text-stone-500 mt-0.5">{store.address}</p>
                  </div>
                  {selected ? (
                    <CheckSquare className="w-5 h-5 text-teal-700 shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-stone-400 shrink-0" />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="inline-flex items-center gap-1 text-amber-700 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {store.rating}
                  </span>
                  <span className="text-stone-600">{store.distance_km} km</span>
                  <span className={store.is_open ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                    {store.is_open ? '● Open' : '● Closed'}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-stone-600">
                  {store.delivery_available === 1 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white border border-stone-200 px-2 py-0.5">
                      <Truck className="w-3 h-3" /> Delivery ₹{store.delivery_fee}
                    </span>
                  )}
                  {store.pickup_available === 1 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white border border-stone-200 px-2 py-0.5">
                      <ShoppingBag className="w-3 h-3" /> Free Pickup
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
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 hover:bg-teal-800 px-6 py-3.5 text-base font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {t.compareQuotes} ({selectedStoreIds.length})
        </button>
      </div>

      {/* Real-Time Side-by-Side Quotation Comparison */}
      {quotations.length > 0 && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFulfillment('delivery')}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  fulfillment === 'delivery' ? 'bg-teal-700 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                <Truck className="w-4 h-4" /> {t.delivery}
              </button>
              <button
                type="button"
                onClick={() => setFulfillment('pickup')}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  fulfillment === 'pickup' ? 'bg-teal-700 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                <ShoppingBag className="w-4 h-4" /> {t.pickup}
              </button>
            </div>
            {fulfillment === 'delivery' && (
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                className="flex-1 min-w-[220px] rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            )}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note for shopkeeper (optional)"
              className="flex-1 min-w-[180px] rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {quotations.map((q) => {
              const displayDelivery = fulfillment === 'delivery' ? q.delivery_fee : 0;
              const displayTotal = Number((q.subtotal + q.tax_amount + displayDelivery).toFixed(2));
              return (
                <div
                  key={q.quotation_id}
                  className="bg-white rounded-3xl shadow-sm border border-stone-200 p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <h3 className="text-lg font-extrabold text-stone-900">{q.store.name}</h3>
                        <p className="text-xs text-stone-500">
                          {q.store.distance_km !== undefined ? `${q.store.distance_km} km away · ` : ''}
                          ★ {q.store.rating}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-teal-800">₹{displayTotal}</p>
                        <p className="text-[11px] text-stone-500">
                          {q.available_count} avail · {q.partial_count} partial · {q.unavailable_count} OOS
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {q.items.map((item) => (
                        <div key={item.id} className="rounded-xl bg-stone-50 p-3 text-sm space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-stone-900">
                                {item.matched_name || item.requested_name}
                              </p>
                              <p className="text-xs text-stone-500">
                                Asked: {item.requested_qty} {item.requested_unit}
                                {item.match_status !== 'unavailable' &&
                                  ` · Matched: ${item.fulfilled_qty} × ₹${item.unit_price}`}
                              </p>
                            </div>
                            <div className="text-right shrink-0 space-y-1">
                              <StatusBadge status={item.match_status} />
                              <p className="font-bold text-stone-900">
                                {item.match_status === 'unavailable' ? '—' : `₹${item.line_total}`}
                              </p>
                            </div>
                          </div>

                          {item.alternatives.length > 0 && (
                            <div className="pt-1 border-t border-stone-200/80">
                              <p className="text-[11px] font-bold text-amber-800 inline-flex items-center gap-1 mb-1">
                                <AlertCircle className="w-3 h-3" /> Suggested Alternatives (tap to swap):
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {item.alternatives.map((alt) => (
                                  <button
                                    key={alt.inventory_id}
                                    type="button"
                                    onClick={() => onSwapAlternative(item.requested_name, alt.sku_name)}
                                    className="text-xs rounded-lg bg-white border border-amber-300 hover:bg-amber-50 px-2.5 py-1 font-medium text-stone-800 cursor-pointer"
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

                  <div className="pt-3 border-t border-stone-100 space-y-3">
                    <div className="text-xs text-stone-600 flex justify-between">
                      <span>Subtotal ₹{q.subtotal} + Tax ₹{q.tax_amount} + {fulfillment === 'delivery' ? `Delivery ₹${displayDelivery}` : 'Free Pickup'}</span>
                      <span className="font-bold text-stone-900">Est. ₹{displayTotal}</span>
                    </div>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => onSendOrder(q, fulfillment, address, note)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 px-5 py-3.5 text-base font-extrabold text-stone-950 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {t.sendOrder} <ArrowRight className="w-5 h-5" />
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
