import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Boxes, BarChart3, Settings } from 'lucide-react';
import { apiFetch, type Order } from '../../lib/api';
import { playOrderChime, useRealtimeSocket } from '../../lib/ws';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';
import { OrderQueue } from './OrderQueue';
import { InventoryManager } from './InventoryManager';
import { DemandInsights } from './DemandInsights';

interface StoreProfile {
  id: string;
  name: string;
  address: string;
  phone: string;
  opening_hours: string;
  is_open: number;
  delivery_available: number;
  pickup_available: number;
  delivery_radius_km: number;
  delivery_fee: number;
  approval_status: string;
}

interface Props {
  lang: UiLanguage;
  userId: string;
  onToast: (msg: string) => void;
}

export const ShopkeeperApp: React.FC<Props> = ({ lang, userId, onToast }) => {
  const t = TRANSLATIONS[lang];
  const [tab, setTab] = useState<'orders' | 'inventory' | 'insights' | 'profile'>('orders');
  const [stores, setStores] = useState<StoreProfile[]>([]);
  const [activeStoreId, setActiveStoreId] = useState<string>('');
  const [orders, setOrders] = useState<Order[]>([]);

  const loadStores = useCallback(async () => {
    try {
      const data = await apiFetch<{ stores: StoreProfile[] }>('/api/stores/my');
      setStores(data.stores);
      if (data.stores.length > 0 && !activeStoreId) {
        setActiveStoreId(data.stores[0].id);
      }
    } catch (err) {
      onToast((err as Error).message);
    }
  }, [activeStoreId, onToast]);

  const loadOrders = useCallback(async () => {
    try {
      const data = await apiFetch<{ orders: Order[] }>('/api/orders');
      setOrders(data.orders);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadStores();
    loadOrders();
  }, [loadStores, loadOrders]);

  useRealtimeSocket({ userId, storeId: activeStoreId || undefined }, (ev) => {
    if (ev.type === 'order:new') {
      playOrderChime();
      onToast('New Kirana order received!');
      loadOrders();
    } else if (ev.type === 'order:updated' || ev.type === 'order:paid') {
      loadOrders();
    }
  });

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0];
  const storeOrders = activeStore ? orders.filter((o) => o.store_id === activeStore.id) : orders;

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeStore) return;
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch(`/api/stores/${activeStore.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: String(fd.get('name')),
          address: String(fd.get('address')),
          opening_hours: String(fd.get('opening_hours')),
          delivery_radius_km: Number(fd.get('delivery_radius_km')),
          delivery_fee: Number(fd.get('delivery_fee')),
          is_open: fd.get('is_open') === 'on',
        }),
      });
      onToast('Store profile updated');
      await loadStores();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  if (!activeStore) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-600">
        Loading your Kirana store dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Store Header Banner */}
      <div className="bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Shopkeeper Dashboard</p>
          <h2 className="text-xl font-extrabold text-stone-900">{activeStore.name}</h2>
          <p className="text-xs text-stone-500">
            {activeStore.address} · Status: {activeStore.approval_status.toUpperCase()}
          </p>
        </div>

        <button
          type="button"
          onClick={async () => {
            await apiFetch(`/api/stores/${activeStore.id}`, {
              method: 'PUT',
              body: JSON.stringify({ is_open: activeStore.is_open === 0 }),
            });
            loadStores();
          }}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            activeStore.is_open === 1
              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
              : 'bg-rose-100 text-rose-900 border border-rose-300'
          }`}
        >
          {activeStore.is_open === 1 ? '● Store Open' : '● Store Closed'}
        </button>
      </div>

      {/* Dashboard Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'orders' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Bell className="w-4 h-4" /> {t.shopQueue} ({storeOrders.filter((o) => o.status === 'new').length})
        </button>
        <button
          type="button"
          onClick={() => setTab('inventory')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'inventory' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Boxes className="w-4 h-4" /> {t.inventory}
        </button>
        <button
          type="button"
          onClick={() => setTab('insights')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'insights' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> {t.insights}
        </button>
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'profile' ? 'bg-teal-700 text-white' : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Settings className="w-4 h-4" /> {t.storeProfile}
        </button>
      </div>

      {tab === 'orders' && <OrderQueue lang={lang} orders={storeOrders} onRefresh={loadOrders} onToast={onToast} />}
      {tab === 'inventory' && <InventoryManager lang={lang} storeId={activeStore.id} onToast={onToast} />}
      {tab === 'insights' && <DemandInsights storeId={activeStore.id} />}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4">
          <h3 className="text-lg font-extrabold text-stone-900">Store Profile Settings</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-stone-700">
              Store Name
              <input name="name" defaultValue={activeStore.name} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
            </label>
            <label className="text-sm font-semibold text-stone-700">
              Opening Hours
              <input name="opening_hours" defaultValue={activeStore.opening_hours} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
            </label>
            <label className="text-sm font-semibold text-stone-700 sm:col-span-2">
              Address
              <input name="address" defaultValue={activeStore.address} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
            </label>
            <label className="text-sm font-semibold text-stone-700">
              Delivery Radius (km)
              <input name="delivery_radius_km" type="number" step="0.5" defaultValue={activeStore.delivery_radius_km} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
            </label>
            <label className="text-sm font-semibold text-stone-700">
              Delivery Fee (₹)
              <input name="delivery_fee" type="number" defaultValue={activeStore.delivery_fee} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2" />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-stone-700">
            <input type="checkbox" name="is_open" defaultChecked={activeStore.is_open === 1} /> Store currently open for orders
          </label>
          <div>
            <button type="submit" className="rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-bold text-white cursor-pointer">
              Save Store Profile
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
