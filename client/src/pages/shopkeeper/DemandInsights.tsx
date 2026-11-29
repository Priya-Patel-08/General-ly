import React, { useCallback, useEffect, useState } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Calendar,
  IndianRupee,
  PackageX,
  Boxes,
  ShieldAlert,
  ArrowDownRight,
  Tag,
  CheckCircle2,
  Ban,
  Sparkles,
  Info,
  Clock,
  Filter,
} from 'lucide-react';
import {
  apiFetch,
  toggleDoNotReorder,
  applyClearanceDiscount,
  type DeadStockItem,
  type DeadStockSummary,
} from '../../lib/api';

interface InsightsData {
  top_selling: Array<{ item_name: string; total_qty: number; order_count: number; revenue: number }>;
  dead_stock: DeadStockItem[];
  dead_stock_summary: DeadStockSummary;
  out_of_stock_requests: Array<{ item_name: string; request_count: number; total_requested_qty: number }>;
  daily_summary: { orders_today: number; revenue_today: number };
  weekly_summary: { orders_week: number; revenue_week: number };
  daily_trend: Array<{ day: string; orders_count: number; revenue: number }>;
}

export const DemandInsights: React.FC<{ storeId: string; onToast?: (msg: string) => void }> = ({
  storeId,
  onToast,
}) => {
  const [data, setData] = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'high' | 'zero_only' | 'flagged'>('all');
  const [discountModalItem, setDiscountModalItem] = useState<DeadStockItem | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [processingAction, setProcessingAction] = useState(false);

  const loadInsights = useCallback(async () => {
    try {
      const res = await apiFetch<InsightsData>(`/api/stores/${storeId}/insights`);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const handleToggleReorder = async (item: DeadStockItem) => {
    try {
      const res = await toggleDoNotReorder(storeId, item.id);
      if (onToast) onToast(res.message);
      await loadInsights();
    } catch (err) {
      if (onToast) onToast((err as Error).message);
    }
  };

  const handleApplyClearance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountModalItem) return;
    setProcessingAction(true);
    try {
      const res = await applyClearanceDiscount(storeId, discountModalItem.id, discountPercent);
      if (onToast) onToast(res.message);
      setDiscountModalItem(null);
      await loadInsights();
    } catch (err) {
      if (onToast) onToast((err as Error).message);
    } finally {
      setProcessingAction(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-8 text-center text-[#765C4B] dark:text-[#B8A495]">
        Loading demand insights and inventory monitoring...
      </div>
    );
  }

  const deadStockList = data.dead_stock || [];
  const deadStockSummary = data.dead_stock_summary || {
    total_dead_stock_items: deadStockList.length,
    zero_sales_items: deadStockList.filter((i) => i.total_sold_qty === 0).length,
    total_tied_up_capital: deadStockList.reduce((acc, i) => acc + (i.tied_up_capital || 0), 0),
    total_unsold_units: deadStockList.reduce((acc, i) => acc + (i.stock_qty || 0), 0),
    high_capital_locked_items: deadStockList.filter((i) => i.severity === 'high').length,
  };

  const filteredDeadStock = deadStockList.filter((it) => {
    if (filterSeverity === 'high') return it.severity === 'high';
    if (filterSeverity === 'zero_only') return it.total_sold_qty === 0;
    if (filterSeverity === 'flagged') return it.do_not_reorder === 1;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Overview KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" /> Today&apos;s Orders
          </p>
          <p className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">{data.daily_summary.orders_today}</p>
        </div>

        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" /> Today&apos;s Revenue
          </p>
          <p className="text-2xl font-black text-[#7A4C2E] dark:text-[#C68A5E] mt-1">
            ₹{Math.round(data.daily_summary.revenue_today)}
          </p>
        </div>

        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" /> 7-Day Revenue
          </p>
          <p className="text-2xl font-black text-[#7A4C2E] dark:text-[#C68A5E] mt-1">
            ₹{Math.round(data.weekly_summary.revenue_week)}
          </p>
        </div>

        {/* DeadStock Tied Capital KPI */}
        <div className="bg-gradient-to-br from-rose-50 to-amber-50 dark:from-rose-950/40 dark:to-amber-950/30 rounded-2xl border border-rose-200 dark:border-rose-900/50 p-4 shadow-xs">
          <p className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" /> DeadStock Tied Capital
          </p>
          <p className="text-2xl font-black text-rose-700 dark:text-rose-300 mt-1">
            ₹{deadStockSummary.total_tied_up_capital.toLocaleString()}
          </p>
          <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-0.5">
            Locked in 7-day unsold inventory
          </p>
        </div>

        {/* DeadStock SKUs Count */}
        <div className="col-span-2 sm:col-span-1 bg-[#FAF6F0] dark:bg-[#22160F] rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] flex items-center gap-1">
            <PackageX className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Unsold Items (7 Days)
          </p>
          <p className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
            {deadStockSummary.total_dead_stock_items} SKUs
          </p>
          <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-0.5">
            {deadStockSummary.zero_sales_items} with 0 sales
          </p>
        </div>
      </div>

      {/* PRIMARY SIDE-BY-SIDE COMPARISON: Top-Selling Items VS DeadStock Inventory */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* LEFT COLUMN: Top-Selling Items (Frequently Bought) */}
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Top-Selling Items (Frequently Bought)</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                High Turnover · Reorder Priority
              </span>
            </div>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
              These staples generate your steady customer footfall and sales. Always keep healthy stock buffer for these items.
            </p>

            {data.top_selling.length === 0 ? (
              <p className="text-sm text-[#765C4B] dark:text-[#B8A495] py-6 text-center">No completed sales yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.top_selling.map((item, idx) => (
                  <div
                    key={item.item_name}
                    className="flex items-center justify-between text-sm bg-[#F5ECE5] dark:bg-[#1A100B] rounded-2xl px-3.5 py-2.5 border border-[#DFCEBF]/50 dark:border-[#3D281E]/60 hover:border-emerald-500/40 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="font-bold text-[#231710] dark:text-[#FAF4EE]">{item.item_name}</p>
                        <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                          {item.order_count} orders · {item.total_qty} units sold
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-400 block">
                        ₹{Math.round(item.revenue)}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-500">
                        ✓ Fast Mover
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>Procurement Tip:</strong> Allocate 70% of your supplier budget to these top-selling lines to prevent stock-outs.
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: DeadStock Inventory (Less Frequently Bought Items) */}
        <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-rose-300/70 dark:border-rose-900/70 p-5 space-y-4 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
                <PackageX className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span>DeadStock Inventory (Less Frequently Bought)</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300">
                0 Sales in 7 Days · Do Not Reorder
              </span>
            </div>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
              Monitored for a full week with zero sales. Avoid reordering these lots from suppliers to protect working capital.
            </p>

            {deadStockList.length === 0 ? (
              <p className="text-sm text-[#765C4B] dark:text-[#B8A495] py-6 text-center">
                Outstanding! No deadstock items detected. Every inventory item had sales this week!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {deadStockList.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-[#F5ECE5] dark:bg-[#1A100B] rounded-2xl border border-rose-200/60 dark:border-rose-900/40 space-y-2 hover:border-rose-400 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#231710] dark:text-[#FAF4EE] text-sm">
                            {item.sku_name}
                          </span>
                          {item.do_not_reorder === 1 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-200 flex items-center gap-1">
                              <Ban className="w-3 h-3" /> Do Not Reorder
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                          {item.category} {item.supplier_name ? `· Supplier: ${item.supplier_name}` : ''}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block">
                          ₹{item.tied_up_capital} locked
                        </span>
                        <span className="text-[10px] text-[#765C4B] dark:text-[#B8A495]">
                          {item.stock_qty} {item.unit} unsold
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/40">
                      <div className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.days_in_inventory} days on shelf · 0 sales</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleReorder(item)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-bold transition ${
                            item.do_not_reorder === 1
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710]'
                          }`}
                          title="Mark item as Do Not Reorder to notify staff not to buy from supplier"
                        >
                          {item.do_not_reorder === 1 ? 'Flagged: Avoid' : '+ Flag Do Not Reorder'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDiscountModalItem(item);
                            setDiscountPercent(10);
                          }}
                          className="px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition flex items-center gap-1"
                        >
                          <Tag className="w-3 h-3" />
                          <span>Clearance</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-rose-50/70 dark:bg-rose-950/30 p-3 rounded-2xl border border-rose-200 dark:border-rose-900/50 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              <strong>DeadStock Alert:</strong> {deadStockSummary.total_dead_stock_items} items have not moved this week. Discontinue restocking these from suppliers to stop money from being trapped on shelves.
            </span>
          </div>
        </div>
      </div>

      {/* SUB-SECTION: DETAILED DEADSTOCK INVENTORY MONITORING & PROCUREMENT PRIORITISATION */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300">
                <PackageX className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-black text-[#231710] dark:text-[#FAF4EE]">
                DeadStock Inventory Monitor (कम बिकने वाला सामान)
              </h3>
            </div>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495] mt-1">
              Monitors supplier lots received in inventory over a 7-day period. Flags non-moving lots so you don&apos;t buy them next time.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setFilterSeverity('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterSeverity === 'all'
                  ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
                  : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              All DeadStock ({deadStockList.length})
            </button>
            <button
              onClick={() => setFilterSeverity('high')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterSeverity === 'high'
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              High Capital Risk (&gt;₹3,000)
            </button>
            <button
              onClick={() => setFilterSeverity('flagged')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterSeverity === 'flagged'
                  ? 'bg-rose-700 text-white'
                  : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              Flagged: Do Not Reorder ({deadStockList.filter((i) => i.do_not_reorder === 1).length})
            </button>
          </div>
        </div>

        {/* Detailed Items Table / Cards */}
        {filteredDeadStock.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#765C4B] dark:text-[#B8A495] bg-[#F5ECE5] dark:bg-[#1A100B] rounded-2xl">
            No items match this filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredDeadStock.map((it) => (
              <div
                key={it.id}
                className="bg-[#F5ECE5] dark:bg-[#1A100B] rounded-2xl border border-[#DFCEBF]/70 dark:border-[#3D281E]/70 p-4 space-y-3 flex flex-col justify-between hover:border-rose-400 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200">
                      {it.flag}
                    </span>
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                      ₹{it.tied_up_capital} locked
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-[#231710] dark:text-[#FAF4EE] text-sm leading-snug">
                      {it.sku_name}
                    </h4>
                    <p className="text-xs text-[#765C4B] dark:text-[#B8A495] mt-0.5">
                      {it.brand || it.category} · Stock: <strong>{it.stock_qty} {it.unit}</strong> (@ ₹{it.price})
                    </p>
                  </div>

                  {it.supplier_name && (
                    <div className="text-[11px] bg-[#FAF6F0] dark:bg-[#22160F] p-2 rounded-xl border border-[#DFCEBF]/50 dark:border-[#3D281E]/50 text-[#765C4B] dark:text-[#B8A495]">
                      <span className="font-semibold text-[#231710] dark:text-[#FAF4EE]">Supplier: </span>
                      {it.supplier_name} {it.lot_number ? `(${it.lot_number})` : ''}
                    </div>
                  )}

                  <p className="text-[11px] text-rose-700 dark:text-rose-300 italic leading-relaxed">
                    &ldquo;{it.recommendation}&rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/60 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleReorder(it)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex-1 text-center ${
                      it.do_not_reorder === 1
                        ? 'bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-100 font-extrabold'
                        : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710]'
                    }`}
                  >
                    {it.do_not_reorder === 1 ? '🛑 Avoid Buying' : 'Flag Do Not Reorder'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDiscountModalItem(it);
                      setDiscountPercent(10);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center gap-1 shrink-0"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Clearance %</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MISSED DEMAND SECTION (Preserved from existing functionality) */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 space-y-3 shadow-xs">
        <h3 className="font-extrabold text-[#231710] dark:text-[#FAF4EE] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" /> Missed Demand (Out-of-Stock Requests)
        </h3>
        {data.out_of_stock_requests.length === 0 ? (
          <p className="text-sm text-[#765C4B] dark:text-[#B8A495]">Great! No out-of-stock requests logged yet.</p>
        ) : (
          <div className="space-y-2">
            {data.out_of_stock_requests.map((item) => (
              <div
                key={item.item_name}
                className="flex items-center justify-between text-sm bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2"
              >
                <div>
                  <p className="font-semibold text-amber-950 dark:text-amber-200 capitalize">{item.item_name}</p>
                  <p className="text-xs text-amber-800 dark:text-amber-400">
                    Requested {item.request_count} times ({item.total_requested_qty} units)
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-900 dark:text-amber-200 bg-[#FAF6F0] dark:bg-[#22160F] px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-800">
                  Restock Soon
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CLEARANCE DISCOUNT MODAL */}
      {discountModalItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200">
                  DeadStock Clearance Sale
                </span>
                <h3 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE] mt-1">
                  Run Discount on {discountModalItem.sku_name}
                </h3>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                  Current Price: <strong>₹{discountModalItem.price}</strong> · Stock:{' '}
                  <strong>{discountModalItem.stock_qty} {discountModalItem.unit}</strong>
                </p>
              </div>
              <button
                onClick={() => setDiscountModalItem(null)}
                className="w-7 h-7 rounded-full bg-[#EDE3D6] dark:bg-[#322016] flex items-center justify-center text-sm font-bold text-[#765C4B]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplyClearance} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1.5">
                  Choose Clearance Discount:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPercent(pct)}
                      className={`p-2.5 rounded-xl border text-center transition ${
                        discountPercent === pct
                          ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-bold'
                          : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{pct}% OFF</div>
                      <div className="text-[10px]">
                        ₹{Math.round(discountModalItem.price * (1 - pct / 100))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#EDE3D6] dark:bg-[#2C1A11] p-3 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] text-xs space-y-1">
                <div className="flex justify-between">
                  <span>New Selling Price:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 font-extrabold text-sm">
                    ₹{Math.round(discountModalItem.price * (1 - discountPercent / 100))}
                  </strong>
                </div>
                <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495]">
                  <span>Customer Savings:</span>
                  <span>₹{Math.round(discountModalItem.price * (discountPercent / 100))} per unit</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDiscountModalItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#EDE3D6] dark:bg-[#322016] text-[#765C4B] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingAction}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-xs disabled:opacity-50"
                >
                  {processingAction ? 'Updating...' : `Apply ${discountPercent}% Discount`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
