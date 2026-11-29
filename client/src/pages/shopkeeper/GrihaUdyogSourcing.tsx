import React, { useCallback, useEffect, useState } from 'react';
import {
  Boxes,
  Truck,
  BookOpen,
  CheckCircle,
  Plus,
  Coins,
  ShieldCheck,
  Phone,
  Sparkle,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import {
  fetchGrihaUdyogMakers,
  fetchPapadListings,
  createPapadOrder,
  fetchPapadOrders,
  type GrihaUdyogMaker,
  type PapadListing,
  type PapadOrder,
} from '../../lib/api';
import type { UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  storeId: string;
  storeName: string;
  storeAddress: string;
  storePhone: string;
  onToast: (msg: string) => void;
}

export const GrihaUdyogSourcing: React.FC<Props> = ({
  lang,
  storeId,
  storeName,
  storeAddress,
  storePhone,
  onToast,
}) => {
  const [listings, setListings] = useState<PapadListing[]>([]);
  const [makers, setMakers] = useState<GrihaUdyogMaker[]>([]);
  const [orders, setOrders] = useState<PapadOrder[]>([]);
  const [loading, setLoading] = useState(false);

  // Procurement modal
  const [selectedListing, setSelectedListing] = useState<PapadListing | null>(null);
  const [procureQty, setProcureQty] = useState(20);
  const [paymentMethod, setPaymentMethod] = useState<'credit_khata' | 'cod'>('credit_khata');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [l, m, o] = await Promise.all([
        fetchPapadListings(),
        fetchGrihaUdyogMakers(),
        fetchPapadOrders(storeId).catch(() => []),
      ]);
      setListings(l);
      setMakers(m);
      setOrders(o);
    } catch (err) {
      console.error('Failed to load sourcing data:', err);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenProcureModal = (listing: PapadListing) => {
    setSelectedListing(listing);
    setProcureQty(listing.min_wholesale_qty || 20);
    setPaymentMethod('credit_khata');
  };

  const handleConfirmProcurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;
    setSubmitting(true);
    try {
      const res = await createPapadOrder({
        listing_id: selectedListing.id,
        order_type: 'shopkeeper_wholesale',
        quantity: procureQty,
        store_id: storeId,
        customer_name: storeName,
        customer_phone: storePhone,
        delivery_address: storeAddress,
        payment_method: paymentMethod,
        notes: `Bulk Kirana Procurement (${procureQty} pkts @ ₹${selectedListing.wholesale_price}/pkt)`,
      });
      onToast(res.message);
      setSelectedListing(null);
      await loadData();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalProcuredAmount = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  const totalPackets = orders.reduce((sum, o) => sum + (o.quantity || 0), 0);

  return (
    <div className="space-y-6">
      {/* Sourcing Banner */}
      <div className="bg-gradient-to-r from-[#2A180E] via-[#3B2214] to-[#25130B] text-[#FAF4EE] rounded-3xl p-6 sm:p-7 border border-[#C68A5E]/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#C68A5E]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C68A5E]/20 border border-[#C68A5E]/40 text-[#E5B58E] text-xs font-bold tracking-wide uppercase">
              <Sparkle className="w-3.5 h-3.5 text-amber-400" />
              <span>Direct Maker Sourcing · महिला गृह उद्योग थोक खरीद</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF4EE]">
              Procure Handmade Papads Directly for Your Kirana Store
            </h2>
            <p className="text-sm text-[#D7C3B3] leading-relaxed">
              Support local low-income housewives by purchasing wholesale bundles directly from their cottage kitchens. Eliminate distributor margins, enjoy up to 35% retail margins, and offer your neighbourhood customers genuine, preservative-free handmade taste.
            </p>
          </div>

          <div className="bg-[#FAF4EE]/10 border border-[#FAF4EE]/15 rounded-2xl p-4 text-center shrink-0 w-full sm:w-auto">
            <div className="text-2xl font-black text-amber-400">Up to 35%</div>
            <div className="text-xs font-semibold text-[#E3D0C3]">Shopkeeper Retail Margin</div>
            <div className="text-[11px] text-[#B8A495] mt-1">₹18-₹25 profit per packet</div>
          </div>
        </div>

        {/* Impact Bar */}
        <div className="mt-6 pt-5 border-t border-[#C68A5E]/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[#E3D0C3]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Zero Middlemen / Distributors</span>
          </div>
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Bulk Wholesale Rates</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Integrated Udhaar Khata</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Doorstep Store Delivery</span>
          </div>
        </div>
      </div>

      {/* Sourcing Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7A4C2E] dark:text-[#C68A5E]">
            Livelihood Generated
          </p>
          <div className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
            ₹{totalProcuredAmount.toLocaleString()}
          </div>
          <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">
            Direct income provided to local women
          </p>
        </div>

        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7A4C2E] dark:text-[#C68A5E]">
            Total Packets Procured
          </p>
          <div className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
            {totalPackets} packets
          </div>
          <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">
            Across {orders.length} bulk wholesale orders
          </p>
        </div>

        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7A4C2E] dark:text-[#C68A5E]">
            Verified Women Producers
          </p>
          <div className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
            {makers.length} Homemakers
          </div>
          <p className="text-[11px] text-[#765C4B] dark:text-[#B8A495] mt-0.5">
            Rolling fresh papads in your locality
          </p>
        </div>
      </div>

      {/* Sourcing Catalog Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
            <Boxes className="w-5 h-5 text-[#7A4C2E]" />
            <span>Available Wholesale Papad Bundles (थोक में उपलब्ध)</span>
          </h3>
          <span className="text-xs text-[#765C4B] dark:text-[#B8A495]">
            Min order: 15-20 packets per SKU
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-[#765C4B] dark:text-[#B8A495]">
            Loading wholesale catalog...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((l) => {
              const marginAmt = l.retail_price - l.wholesale_price;
              const marginPct = Math.round((marginAmt / l.retail_price) * 100);

              return (
                <div
                  key={l.id}
                  className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 flex flex-col justify-between hover:border-[#C68A5E] transition shadow-xs space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8DCCF] dark:bg-[#322016] text-[#7A4C2E] dark:text-[#C68A5E]">
                        {l.pack_weight_g}g packet · Min {l.min_wholesale_qty} pkts
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        {marginPct}% Profit Margin
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE] leading-snug">
                        {l.title}
                      </h4>
                      <p className="text-xs text-[#7A4C2E] dark:text-[#C68A5E] font-medium mt-0.5">
                        Maker: {l.maker_name} ({l.maker_locality})
                      </p>
                    </div>

                    <p className="text-xs text-[#765C4B] dark:text-[#B8A495] line-clamp-2">
                      {l.description}
                    </p>

                    {/* Price Breakdown */}
                    <div className="bg-[#F2EAE0] dark:bg-[#1A110B] p-3 rounded-2xl border border-[#DFCEBF]/60 dark:border-[#3D281E]/60 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[#765C4B] dark:text-[#B8A495]">Wholesale Cost:</span>
                        <strong className="text-emerald-600 dark:text-emerald-400 font-bold">
                          ₹{l.wholesale_price} / packet
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#765C4B] dark:text-[#B8A495]">Customer MRP:</span>
                        <span className="text-[#231710] dark:text-[#FAF4EE] font-semibold">
                          ₹{l.retail_price} / packet
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/40 font-bold">
                        <span className="text-[#7A4C2E] dark:text-[#C68A5E]">Your Margin:</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          +₹{marginAmt} per packet ({marginPct}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sourcing Action */}
                  <div className="pt-3 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60 flex items-center justify-between gap-2">
                    <div className="text-[11px] text-[#765C4B] dark:text-[#B8A495]">
                      Available: <strong>{l.stock_qty} pkts</strong>
                    </div>

                    <button
                      onClick={() => handleOpenProcureModal(l)}
                      className="px-4 py-2 rounded-xl bg-[#7A4C2E] hover:bg-[#603B23] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                    >
                      <span>Procure Bulk</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sourcing Procurement Order History */}
      <div className="space-y-4 pt-4 border-t border-[#DFCEBF] dark:border-[#3D281E]">
        <h3 className="text-base font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
          <Truck className="w-5 h-5 text-[#7A4C2E]" />
          <span>My Sourcing Orders with Homemakers ({orders.length})</span>
        </h3>

        {orders.length === 0 ? (
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-8 text-center text-xs text-[#765C4B] dark:text-[#B8A495]">
            No wholesale procurement orders placed yet. Select a bundle above to stock your store!
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#7A4C2E] dark:text-[#C68A5E]">
                      {o.order_number}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                      {o.order_status.toUpperCase()}
                    </span>
                    <span className="text-[#765C4B] dark:text-[#B8A495]">
                      · {new Date(o.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-[#231710] dark:text-[#FAF4EE]">
                    {o.quantity} packets · {o.listing_title}
                  </h4>
                  <p className="text-[#765C4B] dark:text-[#B8A495]">
                    Maker: <strong className="text-[#231710] dark:text-[#FAF4EE]">{o.maker_name}</strong> (Ph: {o.maker_phone})
                  </p>
                </div>

                <div className="text-right flex sm:flex-col justify-between items-center sm:items-end w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#DFCEBF] dark:border-[#3D281E]">
                  <div className="text-base font-extrabold text-[#231710] dark:text-[#FAF4EE]">
                    ₹{o.total_amount}
                  </div>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
                    {o.payment_method === 'credit_khata' ? '📖 Added to Udhaar Khata' : '💵 Cash on Delivery'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PROCUREMENT MODAL */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8DCCF] dark:bg-[#322016] text-[#7A4C2E] dark:text-[#C68A5E]">
                  Bulk Kirana Sourcing
                </span>
                <h3 className="text-lg font-bold text-[#231710] dark:text-[#FAF4EE] mt-1">
                  Procure {selectedListing.title}
                </h3>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                  Direct from homemaker: {selectedListing.maker_name}
                </p>
              </div>
              <button
                onClick={() => setSelectedListing(null)}
                className="w-8 h-8 rounded-full bg-[#EDE3D6] dark:bg-[#322016] flex items-center justify-center text-sm font-bold text-[#765C4B] hover:text-black dark:text-[#B8A495] dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmProcurement} className="space-y-4 text-xs">
              {/* Preset Bundles */}
              <div>
                <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1.5">
                  Choose Wholesale Bundle:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[20, 50, 100].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setProcureQty(qty)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        procureQty === qty
                          ? 'border-[#7A4C2E] bg-[#7A4C2E]/10 text-[#7A4C2E] dark:text-[#C68A5E] font-bold'
                          : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{qty} pkts</div>
                      <div className="text-[10px]">₹{qty * selectedListing.wholesale_price}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Quantity */}
              <div>
                <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                  Or Enter Custom Packets (Min {selectedListing.min_wholesale_qty}):
                </label>
                <input
                  type="number"
                  min={selectedListing.min_wholesale_qty || 15}
                  value={procureQty}
                  onChange={(e) => setProcureQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F2EAE0] dark:bg-[#1A110B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                />
              </div>

              {/* Cost & Margin Summary */}
              <div className="bg-[#EDE3D6] dark:bg-[#2C1A11] p-3.5 rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span>Total Wholesale Due:</span>
                  <strong className="text-base font-black text-[#231710] dark:text-[#FAF4EE]">
                    ₹{procureQty * selectedListing.wholesale_price}
                  </strong>
                </div>
                <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495] text-[11px]">
                  <span>Your Store Retail Earnings:</span>
                  <span>₹{procureQty * selectedListing.retail_price}</span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold text-xs pt-1 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60">
                  <span>Estimated Store Profit:</span>
                  <span>+₹{procureQty * (selectedListing.retail_price - selectedListing.wholesale_price)}</span>
                </div>
              </div>

              {/* Payment Mode */}
              <div>
                <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1.5">
                  Payment Sourcing Method:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('credit_khata')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      paymentMethod === 'credit_khata'
                        ? 'border-[#7A4C2E] bg-[#7A4C2E]/10 text-[#7A4C2E] dark:text-[#C68A5E]'
                        : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
                    }`}
                  >
                    📖 Add to Udhaar Khata
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      paymentMethod === 'cod'
                        ? 'border-[#7A4C2E] bg-[#7A4C2E]/10 text-[#7A4C2E] dark:text-[#C68A5E]'
                        : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
                    }`}
                  >
                    💵 Cash on Delivery
                  </button>
                </div>
                <p className="text-[10px] text-[#765C4B] dark:text-[#B8A495] mt-1">
                  {paymentMethod === 'credit_khata'
                    ? 'Records the supply amount into your Udhaar Khata under Supplier: Griha Udyog.'
                    : 'Pay cash when the maker delivers the cartons to your store.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedListing(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#EDE3D6] dark:bg-[#322016] text-[#765C4B] dark:text-[#B8A495] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#7A4C2E] hover:bg-[#603B23] text-white font-bold transition shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Placing Order...' : `Confirm Sourcing (${procureQty} pkts)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
