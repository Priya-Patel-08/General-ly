import React, { useState } from 'react';
import { CreditCard, Download, RotateCcw, Truck, ShoppingBag, CheckCircle2, Clock } from 'lucide-react';
import { apiFetch, getAuthToken, type Order } from '../../lib/api';
import { StatusBadge } from '../../components/StatusBadge';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  orders: Order[];
  onRefresh: () => Promise<void>;
  onRepeatOrder: (orderId: string) => Promise<void>;
  onToast: (msg: string) => void;
}

const TIMELINE_STEPS = [
  { key: 'new', label: 'Sent' },
  { key: 'accepted', label: 'Bill Confirmed' },
  { key: 'packed', label: 'Packed' },
  { key: 'out_for_delivery', label: 'On the Way / Ready' },
  { key: 'completed', label: 'Completed' },
];

export const OrderTrackingView: React.FC<Props> = ({
  lang,
  orders,
  onRefresh,
  onRepeatOrder,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [upiVpa, setUpiVpa] = useState('priya@okaxis');

  const handleUpiPay = async (order: Order) => {
    setPayingOrderId(order.id);
    try {
      const intentRes = await apiFetch<{
        payment_id: string;
        intent: { provider_order_id: string; upi_intent_uri: string };
      }>('/api/payments/upi/intent', {
        method: 'POST',
        body: JSON.stringify({ order_id: order.id, fulfillment_type: order.fulfillment_type }),
      });

      await apiFetch('/api/payments/upi/verify', {
        method: 'POST',
        body: JSON.stringify({
          payment_id: intentRes.payment_id,
          provider_order_id: intentRes.intent.provider_order_id,
          upi_vpa: upiVpa,
        }),
      });

      onToast(`UPI payment of ₹${order.final_total} captured for ${order.order_number}!`);
      await onRefresh();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleOfflinePay = async (order: Order, method: 'cod' | 'pay_at_pickup') => {
    setPayingOrderId(order.id);
    try {
      await apiFetch('/api/payments/offline', {
        method: 'POST',
        body: JSON.stringify({
          order_id: order.id,
          method,
          fulfillment_type: method === 'pay_at_pickup' ? 'pickup' : 'delivery',
        }),
      });
      onToast(`Confirmed ${method === 'cod' ? 'Cash on Delivery' : 'Pay at Pickup'} for ${order.order_number}`);
      await onRefresh();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setPayingOrderId(null);
    }
  };

  const handleSwitchFulfillment = async (order: Order, fulfillmentType: 'delivery' | 'pickup') => {
    try {
      await apiFetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: order.status, fulfillment_type: fulfillmentType }),
      });
      await onRefresh();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const downloadPdf = async (order: Order) => {
    const token = getAuthToken();
    const resp = await fetch(`/api/orders/${order.id}/invoice.pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!resp.ok) {
      onToast('Could not download PDF invoice.');
      return;
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.order_number}-invoice.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
        No orders yet. Speak your grocery list and request a store quote to place your first order!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const activeIdx =
          order.status === 'ready_for_pickup'
            ? 3
            : TIMELINE_STEPS.findIndex((s) => s.key === order.status);
        const canPay =
          order.bill_confirmed === 1 &&
          order.payment_status === 'pending' &&
          order.status !== 'rejected' &&
          order.status !== 'cancelled';

        return (
          <div key={order.id} className="bg-white rounded-3xl shadow-sm border border-stone-200 p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-stone-900">{order.order_number}</h3>
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.payment_status} label={`Pay: ${order.payment_status.replace(/_/g, ' ')}`} />
                </div>
                <p className="text-sm font-semibold text-teal-800 mt-0.5">{order.store_name}</p>
                <p className="text-xs text-stone-500">{order.store_address}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-stone-900">₹{order.final_total}</p>
                <p className="text-xs text-stone-500">
                  {order.fulfillment_type === 'pickup' ? 'Store Pickup' : 'Home Delivery'}
                </p>
              </div>
            </div>

            {/* Live Progress Stepper */}
            {order.status !== 'rejected' && order.status !== 'cancelled' && (
              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {TIMELINE_STEPS.map((step, i) => {
                  const done = activeIdx >= i;
                  return (
                    <div key={step.key} className="text-center">
                      <div className={`h-2 rounded-full ${done ? 'bg-teal-600' : 'bg-stone-200'}`} />
                      <p className={`text-[11px] mt-1 font-semibold ${done ? 'text-teal-800' : 'text-stone-400'}`}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {order.status === 'new' && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 flex items-center gap-2">
                <Clock className="w-4 h-4 shrink-0" />
                Waiting for {order.store_name} to check stock and confirm your final bill.
              </div>
            )}

            {order.shopkeeper_note && (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-2.5 text-sm text-sky-900">
                <strong>Shopkeeper note:</strong> {order.shopkeeper_note}
              </div>
            )}

            {/* Itemized Bill */}
            <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 space-y-2 text-sm">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-stone-900">{it.item_name}</span>
                    <span className="text-xs text-stone-500 ml-2">
                      {it.confirmed_qty} {it.unit} × ₹{it.unit_price}
                    </span>
                    {it.alternative_suggestion && (
                      <p className="text-xs text-indigo-700">Alt: {it.alternative_suggestion}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={it.status} />
                    <span className="font-bold text-stone-900 w-16 text-right">₹{it.line_total}</span>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t border-stone-200 flex justify-between text-xs text-stone-600">
                <span>Subtotal ₹{order.subtotal} · Tax ₹{order.tax_amount} · Delivery ₹{order.delivery_fee}</span>
                <span className="font-bold text-stone-900">Final: ₹{order.final_total}</span>
              </div>
            </div>

            {/* Payment & Fulfillment Choice once Shopkeeper confirms bill */}
            {canPay && (
              <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-teal-950 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" /> Final Bill Confirmed! Choose delivery & pay:
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSwitchFulfillment(order, 'delivery')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                        order.fulfillment_type === 'delivery' ? 'bg-teal-700 text-white' : 'bg-white border border-stone-300'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" /> Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchFulfillment(order, 'pickup')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                        order.fulfillment_type === 'pickup' ? 'bg-teal-700 text-white' : 'bg-white border border-stone-300'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Pickup
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    placeholder="yourname@okicici"
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm w-44"
                  />
                  <button
                    type="button"
                    disabled={payingOrderId === order.id}
                    onClick={() => handleUpiPay(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-bold text-white cursor-pointer disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" /> {t.payNowUpi}
                  </button>
                  <button
                    type="button"
                    disabled={payingOrderId === order.id}
                    onClick={() =>
                      handleOfflinePay(order, order.fulfillment_type === 'pickup' ? 'pay_at_pickup' : 'cod')
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 px-4 py-2.5 text-sm font-bold text-stone-800 cursor-pointer"
                  >
                    {order.fulfillment_type === 'pickup' ? t.payPickup : t.payCod}
                  </button>
                </div>
              </div>
            )}

            {/* Actions: PDF Invoice & 1-Tap Repeat */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => downloadPdf(order)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-800 cursor-pointer"
              >
                <Download className="w-4 h-4" /> {t.downloadInvoice}
              </button>
              <button
                type="button"
                onClick={() => onRepeatOrder(order.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> {t.repeatOrder}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
