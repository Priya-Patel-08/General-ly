import React, { useState } from 'react';
import {
  CreditCard,
  DownloadSimple,
  ArrowCounterClockwise,
  Truck,
  ShoppingBag,
  CheckCircle,
  Clock,
} from '@phosphor-icons/react';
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
  { key: 'out_for_delivery', label: 'On Way / Ready' },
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
      <div className="bg-[#FFFDF9] dark:bg-[#1E1814] rounded-3xl border border-[#EADBCE] dark:border-[#3A3026] p-8 text-center text-[#8D7A6C] dark:text-[#A89688] font-['Geist',sans-serif] space-y-2">
        <p className="text-base font-bold text-[#1C1510] dark:text-[#FFF7F0]">No orders placed yet</p>
        <p className="text-xs">Speak your grocery list and compare store quotes to place your first local order</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 font-['Geist',sans-serif]">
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
          <div
            key={order.id}
            className="bg-[#FFFDF9] dark:bg-[#1E1814] rounded-3xl shadow-[0_12px_36px_rgba(224,90,27,0.08)] border border-[#EADBCE] dark:border-[#3A3026] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-[#EADBCE]/60 dark:border-[#3A3026]/70">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-[#1C1510] dark:text-[#FFF7F0]">{order.order_number}</h3>
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.payment_status} label={`Pay: ${order.payment_status.replace(/_/g, ' ')}`} />
                </div>
                <p className="text-sm font-bold text-[#E05A1B] dark:text-[#F97316] mt-0.5">{order.store_name}</p>
                <p className="text-xs text-[#8D7A6C] dark:text-[#A89688]">{order.store_address}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-[#1C1510] dark:text-[#FFF7F0]">₹{order.final_total}</p>
                <p className="text-xs text-[#8D7A6C] dark:text-[#A89688] font-medium">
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
                    <div key={step.key} className="text-center space-y-1">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          done ? 'bg-[#E05A1B]' : 'bg-[#EADBCE] dark:bg-[#3A3026]'
                        }`}
                      />
                      <span
                        className={`text-[10px] block font-semibold ${
                          done ? 'text-[#E05A1B] dark:text-[#F97316]' : 'text-[#8D7A6C] dark:text-[#A89688]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Items summary */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#725F53] dark:text-[#C7B5A6]">Items ({order.items.length}):</p>
              <div className="divide-y divide-[#EADBCE]/50 dark:divide-[#3A3026]/60 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FAF4EE]/60 dark:bg-[#251D17]/60 overflow-hidden text-xs">
                {order.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between p-2.5 px-3">
                    <span className="font-semibold text-[#1C1510] dark:text-[#FFF7F0]">
                      {it.item_name} · {it.confirmed_qty || it.requested_qty} {it.unit}
                    </span>
                    <span className="font-mono font-bold text-[#1C1510] dark:text-[#FFF7F0]">₹{it.line_total}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons: Pay, Invoice, Repeat */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadPdf(order)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FAF4EE] dark:bg-[#251D17] hover:bg-[#F6EDE3] px-3.5 py-2 text-xs font-bold text-[#1C1510] dark:text-[#FFF7F0] cursor-pointer transition-colors"
                >
                  <DownloadSimple weight="bold" className="w-3.5 h-3.5 text-[#E05A1B]" />
                  <span>Invoice PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRepeatOrder(order.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FAF4EE] dark:bg-[#251D17] hover:bg-[#F6EDE3] px-3.5 py-2 text-xs font-bold text-[#1C1510] dark:text-[#FFF7F0] cursor-pointer transition-colors"
                >
                  <ArrowCounterClockwise weight="bold" className="w-3.5 h-3.5 text-[#E05A1B]" />
                  <span>{t.repeatOrder}</span>
                </button>
              </div>

              {canPay && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={payingOrderId === order.id}
                    onClick={() => handleUpiPay(order)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E05A1B] hover:bg-[#C84815] text-white px-4 py-2 text-xs font-bold shadow-[0_4px_16px_rgba(224,90,27,0.3)] cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    <CreditCard weight="bold" className="w-3.5 h-3.5" />
                    <span>Pay with UPI (₹{order.final_total})</span>
                  </button>
                  <button
                    type="button"
                    disabled={payingOrderId === order.id}
                    onClick={() => handleOfflinePay(order, order.fulfillment_type === 'pickup' ? 'pay_at_pickup' : 'cod')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F6CBB3] dark:border-[#5A3720] bg-[#FDEEE3] dark:bg-[#362115] text-[#C84815] dark:text-[#F97316] hover:bg-[#FCD8C1] px-3.5 py-2 text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    <span>{order.fulfillment_type === 'pickup' ? 'Pay at Pickup' : 'Cash on Delivery'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
