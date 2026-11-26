import React, { useCallback, useEffect, useState } from 'react';
import { Mic, Store, PackageCheck } from 'lucide-react';
import {
  apiFetch,
  loadOfflineDraft,
  saveOfflineDraft,
  type NearbyStore,
  type Order,
  type ParsedItem,
  type QuotationResult,
  type User,
} from '../../lib/api';
import { useRealtimeSocket } from '../../lib/ws';
import type { UiLanguage } from '../../i18n/translations';
import { VoiceMicPanel } from './VoiceMicPanel';
import { EditableList } from './EditableList';
import { StoreQuotesView } from './StoreQuotesView';
import { OrderTrackingView } from './OrderTrackingView';

interface Props {
  lang: UiLanguage;
  user: User;
  defaultAddress: string;
  onToast: (msg: string) => void;
}

export const CustomerApp: React.FC<Props> = ({ lang, user, defaultAddress, onToast }) => {
  const [tab, setTab] = useState<'voice' | 'stores' | 'orders'>('voice');
  const [transcript, setTranscript] = useState(() => loadOfflineDraft()?.transcript || '');
  const [items, setItems] = useState<ParsedItem[]>(() => loadOfflineDraft()?.items || []);
  const [budgetSummary, setBudgetSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [coords, setCoords] = useState({ lat: 28.5677, lng: 77.2433 });
  const [locationStatus, setLocationStatus] = useState('Using Lajpat Nagar II, New Delhi (demo location)');
  const [stores, setStores] = useState<NearbyStore[]>([]);
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([]);
  const [quotations, setQuotations] = useState<QuotationResult[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Persist offline draft on every edit
  useEffect(() => {
    saveOfflineDraft({ transcript, items });
  }, [transcript, items]);

  const fetchOrders = useCallback(async () => {
    try {
      const data = await apiFetch<{ orders: Order[] }>('/api/orders');
      setOrders(data.orders);
    } catch {
      // ignore offline
    }
  }, []);

  const fetchNearbyStores = useCallback(async (lat: number, lng: number) => {
    setLoading(true);
    try {
      const data = await apiFetch<{ stores: NearbyStore[] }>(
        `/api/stores/nearby?lat=${lat}&lng=${lng}&radius_km=8`
      );
      setStores(data.stores);
      setSelectedStoreIds((prev) =>
        prev.length > 0 ? prev : data.stores.slice(0, 2).map((s) => s.id)
      );
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    fetchOrders();
    fetchNearbyStores(coords.lat, coords.lng);
  }, [fetchOrders, fetchNearbyStores, coords.lat, coords.lng]);

  useRealtimeSocket({ userId: user.id }, (ev) => {
    if (ev.type === 'order:updated' || ev.type === 'order:paid' || ev.type === 'notification') {
      fetchOrders();
      if (ev.type === 'notification') {
        const p = ev.payload as { title?: string; body?: string };
        onToast(`${p.title}: ${p.body}`);
      }
    }
  });

  const handleParseTranscript = async (text: string) => {
    setLoading(true);
    setBudgetSummary(null);
    try {
      const data = await apiFetch<{ items: ParsedItem[]; provider: string }>('/api/voice/parse', {
        method: 'POST',
        body: JSON.stringify({ transcript: text }),
      });
      setItems(data.items);
      onToast(`Extracted ${data.items.length} items (${data.provider})`);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleBuildBudgetPlan = async (prompt: string) => {
    setLoading(true);
    try {
      const data = await apiFetch<{
        summary: string;
        items: ParsedItem[];
      }>('/api/voice/budget-plan', {
        method: 'POST',
        body: JSON.stringify({ prompt }),
      });
      setItems(data.items);
      setBudgetSummary(data.summary);
      onToast('Budget-friendly grocery list ready!');
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      onToast('Geolocation not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setCoords({ lat, lng });
        setLocationStatus(`GPS active (${lat}, ${lng})`);
        fetchNearbyStores(lat, lng);
      },
      () => {
        onToast('Location permission declined — keeping demo neighbourhood coordinates.');
      }
    );
  };

  const handleCompareQuotes = async () => {
    if (items.length === 0 || selectedStoreIds.length === 0) return;
    setLoading(true);
    try {
      const listRes = await apiFetch<{ list: { id: string } }>('/api/lists', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Voice Grocery Order',
          source_transcript: transcript,
          items,
        }),
      });

      const quoteRes = await apiFetch<{ quotations: QuotationResult[] }>('/api/quotes/compare', {
        method: 'POST',
        body: JSON.stringify({
          list_id: listRes.list.id,
          store_ids: selectedStoreIds,
          lat: coords.lat,
          lng: coords.lng,
        }),
      });
      setQuotations(quoteRes.quotations);
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToStores = async () => {
    setTab('stores');
    await handleCompareQuotes();
  };

  const handleSwapAlternative = (requestedName: string, newSkuName: string) => {
    const next = items.map((it) =>
      it.product_name_normalized === requestedName
        ? { ...it, product_name_normalized: newSkuName, confidence: 1, needs_confirmation: false }
        : it
    );
    setItems(next);
    onToast(`Swapped "${requestedName}" → "${newSkuName}". Tap Compare Quotes to refresh prices!`);
  };

  const handleSendOrder = async (
    quote: QuotationResult,
    fulfillmentType: 'delivery' | 'pickup',
    address: string,
    note: string
  ) => {
    setLoading(true);
    try {
      const res = await apiFetch<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          store_id: quote.store.id,
          quotation_id: quote.quotation_id,
          fulfillment_type: fulfillmentType,
          delivery_address: fulfillmentType === 'delivery' ? address : null,
          customer_note: note || undefined,
        }),
      });
      onToast(`Order ${res.order.order_number} sent to ${quote.store.name}!`);
      await fetchOrders();
      setTab('orders');
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRepeatOrder = async (orderId: string) => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        list: { items: Array<{ raw_text: string; product_name_normalized: string; quantity: number; unit: string; confidence: number }> };
      }>(`/api/orders/${orderId}/repeat`, { method: 'POST' });
      setItems(
        res.list.items.map((it) => ({
          raw_text: it.raw_text,
          product_name_normalized: it.product_name_normalized,
          quantity: it.quantity,
          unit: it.unit,
          brand_preference: null,
          confidence: it.confidence,
          needs_confirmation: false,
        }))
      );
      setTab('voice');
      onToast('Loaded previous order into your editable list! Review and compare current store prices.');
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Mobile-first 3-step Navigation Pills */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs">
        <button
          type="button"
          onClick={() => setTab('voice')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold transition cursor-pointer ${
            tab === 'voice' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Mic className="w-4 h-4" /> 1. Speak & List
        </button>
        <button
          type="button"
          onClick={() => setTab('stores')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold transition cursor-pointer ${
            tab === 'stores' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Store className="w-4 h-4" /> 2. Stores & Quote
        </button>
        <button
          type="button"
          onClick={() => {
            fetchOrders();
            setTab('orders');
          }}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold transition cursor-pointer ${
            tab === 'orders' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <PackageCheck className="w-4 h-4" /> 3. Orders ({orders.length})
        </button>
      </div>

      {tab === 'voice' && (
        <div className="space-y-5">
          <VoiceMicPanel
            lang={lang}
            transcript={transcript}
            onTranscriptChange={setTranscript}
            onParseTranscript={handleParseTranscript}
            onBuildBudgetPlan={handleBuildBudgetPlan}
            loading={loading}
          />
          <EditableList
            lang={lang}
            items={items}
            onChange={setItems}
            onProceedToStores={handleProceedToStores}
            budgetSummary={budgetSummary}
            loadingStores={loading}
          />
        </div>
      )}

      {tab === 'stores' && (
        <StoreQuotesView
          lang={lang}
          stores={stores}
          selectedStoreIds={selectedStoreIds}
          onToggleStore={(id) =>
            setSelectedStoreIds((prev) =>
              prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            )
          }
          onRequestLocation={handleRequestLocation}
          locationStatus={locationStatus}
          quotations={quotations}
          onCompareQuotes={handleCompareQuotes}
          onSendOrder={handleSendOrder}
          onSwapAlternative={handleSwapAlternative}
          loading={loading}
          defaultAddress={defaultAddress}
        />
      )}

      {tab === 'orders' && (
        <OrderTrackingView
          lang={lang}
          orders={orders}
          onRefresh={fetchOrders}
          onRepeatOrder={handleRepeatOrder}
          onToast={onToast}
        />
      )}
    </div>
  );
};
