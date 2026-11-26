import React, { useEffect, useState } from 'react';
import { TrendingUp, AlertTriangle, Calendar, IndianRupee } from 'lucide-react';
import { apiFetch } from '../../lib/api';

interface InsightsData {
  top_selling: Array<{ item_name: string; total_qty: number; order_count: number; revenue: number }>;
  out_of_stock_requests: Array<{ item_name: string; request_count: number; total_requested_qty: number }>;
  daily_summary: { orders_today: number; revenue_today: number };
  weekly_summary: { orders_week: number; revenue_week: number };
  daily_trend: Array<{ day: string; orders_count: number; revenue: number }>;
}

export const DemandInsights: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [data, setData] = useState<InsightsData | null>(null);

  useEffect(() => {
    apiFetch<InsightsData>(`/api/stores/${storeId}/insights`)
      .then(setData)
      .catch(() => setData(null));
  }, [storeId]);

  if (!data) {
    return <div className="bg-white rounded-3xl border border-stone-200 p-6 text-stone-500">Loading demand insights...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-xs font-semibold text-stone-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Today&apos;s Orders
          </p>
          <p className="text-2xl font-black text-stone-900 mt-1">{data.daily_summary.orders_today}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-xs font-semibold text-stone-500 flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5" /> Today&apos;s Revenue
          </p>
          <p className="text-2xl font-black text-teal-800 mt-1">₹{Math.round(data.daily_summary.revenue_today)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-xs font-semibold text-stone-500 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> 7-Day Orders
          </p>
          <p className="text-2xl font-black text-stone-900 mt-1">{data.weekly_summary.orders_week}</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-4">
          <p className="text-xs font-semibold text-stone-500 flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5" /> 7-Day Revenue
          </p>
          <p className="text-2xl font-black text-teal-800 mt-1">₹{Math.round(data.weekly_summary.revenue_week)}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-extrabold text-stone-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-700" /> Top-Selling Items
          </h3>
          {data.top_selling.length === 0 ? (
            <p className="text-sm text-stone-500">No completed sales yet.</p>
          ) : (
            <div className="space-y-2">
              {data.top_selling.map((item) => (
                <div key={item.item_name} className="flex items-center justify-between text-sm bg-stone-50 rounded-xl px-3 py-2">
                  <div>
                    <p className="font-semibold text-stone-900">{item.item_name}</p>
                    <p className="text-xs text-stone-500">{item.order_count} orders · {item.total_qty} units</p>
                  </div>
                  <span className="font-bold text-teal-800">₹{Math.round(item.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-extrabold text-stone-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Missed Demand (Out-of-Stock Requests)
          </h3>
          {data.out_of_stock_requests.length === 0 ? (
            <p className="text-sm text-stone-500">Great! No out-of-stock requests logged yet.</p>
          ) : (
            <div className="space-y-2">
              {data.out_of_stock_requests.map((item) => (
                <div key={item.item_name} className="flex items-center justify-between text-sm bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  <div>
                    <p className="font-semibold text-amber-950 capitalize">{item.item_name}</p>
                    <p className="text-xs text-amber-800">Requested {item.request_count} times ({item.total_requested_qty} units)</p>
                  </div>
                  <span className="text-xs font-bold text-amber-900 bg-white px-2.5 py-1 rounded-lg border border-amber-300">
                    Restock Soon
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
