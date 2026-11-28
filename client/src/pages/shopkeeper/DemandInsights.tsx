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
    return <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 text-[#765C4B] dark:text-[#B8A495]">Loading demand insights...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Today&apos;s Orders
          </p>
          <p className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">{data.daily_summary.orders_today}</p>
        </div>
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Today&apos;s Revenue
          </p>
          <p className="text-2xl font-black text-[#7A4C2E] dark:text-[#C68A5E] mt-1">₹{Math.round(data.daily_summary.revenue_today)}</p>
        </div>
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> 7-Day Orders
          </p>
          <p className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">{data.weekly_summary.orders_week}</p>
        </div>
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> 7-Day Revenue
          </p>
          <p className="text-2xl font-black text-[#7A4C2E] dark:text-[#C68A5E] mt-1">₹{Math.round(data.weekly_summary.revenue_week)}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 space-y-3 shadow-xs">
          <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Top-Selling Items
          </h3>
          {data.top_selling.length === 0 ? (
            <p className="text-sm text-[#765C4B] dark:text-[#B8A495]">No completed sales yet.</p>
          ) : (
            <div className="space-y-2">
              {data.top_selling.map((item) => (
                <div key={item.item_name} className="flex items-center justify-between text-sm bg-[#F5ECE5] dark:bg-[#1A100B] rounded-xl px-3 py-2 border border-[#DFCEBF]/50 dark:border-[#3D281E]/60">
                  <div>
                    <p className="font-semibold text-[#231710] dark:text-[#FAF4EE]">{item.item_name}</p>
                    <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">{item.order_count} orders · {item.total_qty} units</p>
                  </div>
                  <span className="font-bold text-[#7A4C2E] dark:text-[#C68A5E]">₹{Math.round(item.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 space-y-3 shadow-xs">
          <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Missed Demand (Out-of-Stock Requests)
          </h3>
          {data.out_of_stock_requests.length === 0 ? (
            <p className="text-sm text-[#765C4B] dark:text-[#B8A495]">Great! No out-of-stock requests logged yet.</p>
          ) : (
            <div className="space-y-2">
              {data.out_of_stock_requests.map((item) => (
                <div key={item.item_name} className="flex items-center justify-between text-sm bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
                  <div>
                    <p className="font-semibold text-amber-950 dark:text-amber-200 capitalize">{item.item_name}</p>
                    <p className="text-xs text-amber-800 dark:text-amber-400">Requested {item.request_count} times ({item.total_requested_qty} units)</p>
                  </div>
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-200 bg-[#FAF6F0] dark:bg-[#22160F] px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800">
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
