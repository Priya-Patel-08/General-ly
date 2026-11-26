import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, AlertTriangle, CheckCircle2, Store, WifiOff } from 'lucide-react';
import type { ParsedItem } from '../../lib/api';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  items: ParsedItem[];
  onChange: (items: ParsedItem[]) => void;
  onProceedToStores: () => void;
  budgetSummary?: string | null;
  loadingStores?: boolean;
}

const UNITS = ['kg', 'g', 'litre', 'ml', 'dozen', 'packet', 'piece', 'bottle', 'box'];

export const EditableList: React.FC<Props> = ({
  lang,
  items,
  onChange,
  onProceedToStores,
  budgetSummary,
  loadingStores,
}) => {
  const t = TRANSLATIONS[lang];
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newUnit, setNewUnit] = useState('kg');

  const updateItem = (idx: number, patch: Partial<ParsedItem>) => {
    const next = items.map((it, i) =>
      i === idx ? { ...it, ...patch, needs_confirmation: false, confidence: Math.max(it.confidence, 0.95) } : it
    );
    onChange(next);
  };

  const removeItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    onChange(copy);
  };

  const addManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const qty = Math.max(0.25, Number(newQty) || 1);
    onChange([
      ...items,
      {
        raw_text: `${qty} ${newUnit} ${newName.trim()}`,
        product_name_normalized: newName.trim().toLowerCase(),
        quantity: qty,
        unit: newUnit,
        brand_preference: null,
        confidence: 1,
        needs_confirmation: false,
      },
    ]);
    setNewName('');
    setNewQty('1');
  };

  const lowConfCount = items.filter((it) => it.needs_confirmation || it.confidence < 0.78).length;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            {t.yourList} ({items.length})
          </h2>
          <p className="text-xs text-stone-500 inline-flex items-center gap-1 mt-0.5">
            <WifiOff className="w-3.5 h-3.5" /> {t.offlineDraftSaved}
          </p>
        </div>

        {lowConfCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900">
            <AlertTriangle className="w-3.5 h-3.5" /> {lowConfCount} {t.confirmLowConf}
          </span>
        )}
      </div>

      {budgetSummary && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-950 font-medium">
          {budgetSummary}
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-8 text-stone-500 text-sm">
          Speak or add your grocery items above. Nothing is ordered until you review & confirm.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const isLowConf = item.needs_confirmation || item.confidence < 0.78;
            return (
              <div
                key={`${item.raw_text}-${idx}`}
                className={`rounded-2xl border p-3.5 transition ${
                  isLowConf ? 'bg-amber-50/70 border-amber-300' : 'bg-stone-50/70 border-stone-200'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={item.product_name_normalized}
                    onChange={(e) => updateItem(idx, { product_name_normalized: e.target.value })}
                    aria-label="Product name"
                    className="flex-1 min-w-[150px] rounded-xl border border-stone-300 bg-white px-3 py-2 text-base font-semibold text-stone-900 focus:border-teal-600 focus:outline-none"
                  />

                  <input
                    type="number"
                    step="0.25"
                    min="0.25"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, { quantity: Math.max(0.25, Number(e.target.value) || 1) })}
                    aria-label="Quantity"
                    className="w-20 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-base font-bold text-center text-stone-900 focus:border-teal-600 focus:outline-none"
                  />

                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(idx, { unit: e.target.value })}
                    aria-label="Unit"
                    className="rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-sm font-semibold text-stone-800 focus:border-teal-600 focus:outline-none"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="p-2 rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span>
                    Spoken: &ldquo;{item.raw_text}&rdquo;
                    {item.brand_preference ? ` · Brand: ${item.brand_preference}` : ''}
                    {item.estimated_price ? ` · Est. ₹${item.estimated_price}` : ''}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isLowConf ? 'text-amber-800' : 'text-emerald-700'
                    }`}
                  >
                    {isLowConf ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> Confidence {Math.round(item.confidence * 100)}% — Verify
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {Math.round(item.confidence * 100)}% confident
                      </>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick manual add */}
      <form onSubmit={addManualItem} className="flex flex-wrap gap-2 pt-2 border-t border-stone-200">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add item (e.g. paneer, poha, soap)"
          className="flex-1 min-w-[160px] rounded-xl border border-stone-300 px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
        />
        <input
          type="number"
          step="0.25"
          min="0.25"
          value={newQty}
          onChange={(e) => setNewQty(e.target.value)}
          className="w-20 rounded-xl border border-stone-300 px-2.5 py-2.5 text-sm text-center"
        />
        <select
          value={newUnit}
          onChange={(e) => setNewUnit(e.target.value)}
          className="rounded-xl border border-stone-300 px-2.5 py-2.5 text-sm"
        >
          {UNITS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-stone-900 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {t.addItem}
        </button>
      </form>

      {items.length > 0 && (
        <button
          type="button"
          onClick={onProceedToStores}
          disabled={loadingStores}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 px-6 py-4 text-lg font-extrabold text-stone-950 shadow-sm transition cursor-pointer disabled:opacity-50"
        >
          <Store className="w-5 h-5" />
          {t.findStores}
        </button>
      )}
    </div>
  );
};
