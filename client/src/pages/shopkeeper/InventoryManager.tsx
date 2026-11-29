import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Upload,
  Download,
  PackagePlus,
  Boxes,
  Ban,
  Clock,
  ShieldAlert,
  Tag,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import {
  apiFetch,
  getAuthToken,
  receiveSupplierStockLot,
  toggleDoNotReorder,
} from '../../lib/api';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface InventoryItem {
  id: string;
  sku_name: string;
  brand: string | null;
  category: string;
  pack_size: number;
  unit: string;
  price: number;
  stock_qty: number;
  in_stock: number;
  aliases_text: string;
  supplier_name?: string | null;
  supplier_id?: string | null;
  lot_number?: string | null;
  purchase_cost?: number;
  do_not_reorder?: number;
  last_stocked_at?: string | null;
}

interface Props {
  lang: UiLanguage;
  storeId: string;
  onToast: (msg: string) => void;
}

export const InventoryManager: React.FC<Props> = ({ lang, storeId, onToast }) => {
  const t = TRANSLATIONS[lang];
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'in_stock' | 'low_stock' | 'dead_stock'>('all');

  // Single product state
  const [newSku, setNewSku] = useState({
    sku_name: '',
    brand: '',
    category: 'Groceries',
    pack_size: '1',
    unit: 'kg',
    price: '',
    stock_qty: '20',
  });

  // Supplier Lot Intake modal state
  const [showLotModal, setShowLotModal] = useState(false);
  const [lotForm, setLotForm] = useState({
    sku_name: '',
    supplier_name: 'Aashirvaad & ITC Staples Hub',
    quantity_received: 24,
    unit: 'packet',
    purchase_cost: 35,
    selling_price: 45,
    category: 'Groceries',
    brand: '',
    notes: '',
  });
  const [submittingLot, setSubmittingLot] = useState(false);

  const loadInventory = useCallback(async () => {
    try {
      const data = await apiFetch<{ items: InventoryItem[] }>(
        `/api/stores/${storeId}/inventory?q=${encodeURIComponent(search)}`
      );
      setItems(data.items);
    } catch (err) {
      onToast((err as Error).message);
    }
  }, [storeId, search, onToast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSku.sku_name.trim() || !newSku.price) return;
    try {
      await apiFetch(`/api/stores/${storeId}/inventory`, {
        method: 'POST',
        body: JSON.stringify({
          sku_name: newSku.sku_name.trim(),
          brand: newSku.brand.trim() || null,
          category: newSku.category,
          pack_size: Number(newSku.pack_size) || 1,
          unit: newSku.unit,
          price: Number(newSku.price),
          stock_qty: Number(newSku.stock_qty) || 0,
          in_stock: true,
        }),
      });
      setNewSku({ sku_name: '', brand: '', category: 'Groceries', pack_size: '1', unit: 'kg', price: '', stock_qty: '20' });
      onToast('Product added to inventory');
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleReceiveLot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotForm.sku_name.trim() || !lotForm.supplier_name.trim()) {
      onToast('Please enter both SKU and Supplier name');
      return;
    }
    setSubmittingLot(true);
    try {
      const res = await receiveSupplierStockLot(storeId, {
        sku_name: lotForm.sku_name.trim(),
        supplier_name: lotForm.supplier_name.trim(),
        quantity_received: Number(lotForm.quantity_received),
        unit: lotForm.unit,
        purchase_cost: Number(lotForm.purchase_cost) || 0,
        selling_price: Number(lotForm.selling_price),
        category: lotForm.category,
        brand: lotForm.brand.trim() || null,
        notes: lotForm.notes,
      });
      onToast(res.message);
      setShowLotModal(false);
      setLotForm({
        sku_name: '',
        supplier_name: 'Aashirvaad & ITC Staples Hub',
        quantity_received: 24,
        unit: 'packet',
        purchase_cost: 35,
        selling_price: 45,
        category: 'Groceries',
        brand: '',
        notes: '',
      });
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      setSubmittingLot(false);
    }
  };

  const handleToggleDoNotReorder = async (item: InventoryItem) => {
    try {
      const res = await toggleDoNotReorder(storeId, item.id);
      onToast(res.message);
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleUpdate = async (item: InventoryItem, patch: Partial<{ price: number; stock_qty: number; in_stock: boolean }>) => {
    try {
      await apiFetch(`/api/stores/${storeId}/inventory/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      await apiFetch(`/api/stores/${storeId}/inventory/${itemId}`, { method: 'DELETE' });
      onToast('Product removed');
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const token = getAuthToken();
      const resp = await fetch(`/api/stores/${storeId}/inventory/bulk-upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Upload failed');
      onToast(`Uploaded ${data.total_rows} rows: ${data.inserted} added, ${data.updated} updated`);
      await loadInventory();
    } catch (err) {
      onToast((err as Error).message);
    } finally {
      e.target.value = '';
    }
  };

  const downloadSampleCsv = () => {
    const csv = [
      'sku_name,brand,category,pack_size,unit,price,stock_qty,aliases',
      'Fortune Chakki Atta,Fortune,Flours & Grains,5,kg,215,12,aata atta wheat flour',
      'Tata Tea Gold,Tata,Beverages,250,g,148,20,chai patti tea leaves',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kirana-inventory-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter items
  const filteredItems = items.filter((it) => {
    if (filterMode === 'in_stock') return it.in_stock === 1 && it.stock_qty > 0;
    if (filterMode === 'low_stock') return it.stock_qty > 0 && it.stock_qty < 10;
    if (filterMode === 'dead_stock') return it.do_not_reorder === 1 || (it.lot_number && it.stock_qty > 20);
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Action Bar: Search, Receive Lot, Bulk CSV */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#765C4B] dark:text-[#B8A495] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, brand or Hindi alias (e.g. aata, tel, cheeni)..."
            className="w-full rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] pl-9 pr-3 py-2 text-sm focus:border-[#7A4C2E] dark:focus:border-[#C68A5E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Receive Supplier Stock Lot Button */}
          <button
            type="button"
            onClick={() => setShowLotModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 text-xs font-bold cursor-pointer shadow-xs transition-colors"
          >
            <Truck className="w-4 h-4" />
            <span>+ Receive Supplier Lot (माल आया)</span>
          </button>

          <button
            type="button"
            onClick={downloadSampleCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] hover:bg-[#EDE2D7] dark:hover:bg-[#2C1D14] px-3 py-2 text-xs font-bold text-[#231710] dark:text-[#FAF4EE] cursor-pointer"
          >
            <Download className="w-4 h-4" /> Sample CSV
          </button>

          <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] px-3.5 py-2 text-xs font-bold text-white dark:text-[#140C07] cursor-pointer shadow-xs transition-colors">
            <Upload className="w-4 h-4" /> {t.bulkUpload}
            <input type="file" accept=".csv,.xlsx,.xls" onChange={handleBulkUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Add single product */}
      <form onSubmit={handleAdd} className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-4 sm:p-5 space-y-3 shadow-xs">
        <p className="text-sm font-bold text-[#231710] dark:text-[#FAF4EE]">Add Single Product</p>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          <input
            type="text"
            required
            value={newSku.sku_name}
            onChange={(e) => setNewSku({ ...newSku, sku_name: e.target.value })}
            placeholder="Product name"
            className="col-span-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={newSku.brand}
            onChange={(e) => setNewSku({ ...newSku, brand: e.target.value })}
            placeholder="Brand"
            className="rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min="1"
            value={newSku.price}
            onChange={(e) => setNewSku({ ...newSku, price: e.target.value })}
            placeholder="Price ₹"
            className="rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            value={newSku.stock_qty}
            onChange={(e) => setNewSku({ ...newSku, stock_qty: e.target.value })}
            placeholder="Stock"
            className="rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] px-3 py-2 text-sm font-bold text-white dark:text-[#140C07] cursor-pointer shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </form>

      {/* Inventory Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilterMode('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            filterMode === 'all'
              ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
              : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
          }`}
        >
          All Items ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('in_stock')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            filterMode === 'in_stock'
              ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
              : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
          }`}
        >
          In Stock ({items.filter((i) => i.in_stock === 1 && i.stock_qty > 0).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('low_stock')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            filterMode === 'low_stock'
              ? 'bg-[#7A4C2E] text-white dark:bg-[#C68A5E] dark:text-[#140C07]'
              : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]'
          }`}
        >
          Low Stock &lt;10 ({items.filter((i) => i.stock_qty > 0 && i.stock_qty < 10).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterMode('dead_stock')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
            filterMode === 'dead_stock'
              ? 'bg-rose-700 text-white'
              : 'bg-[#EDE3D6] dark:bg-[#2C1A11] text-rose-800 dark:text-rose-300'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>⚠️ DeadStock / Less Frequently Bought ({items.filter((i) => i.do_not_reorder === 1 || (i.lot_number && i.stock_qty > 20)).length})</span>
        </button>
      </div>

      {/* Inventory Table/Cards */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] overflow-hidden shadow-xs">
        <div className="px-5 py-3 bg-[#EDE2D7] dark:bg-[#1A100B] border-b border-[#DFCEBF] dark:border-[#3D281E] flex justify-between text-xs font-bold text-[#765C4B] dark:text-[#B8A495] uppercase">
          <span>{filteredItems.length} Products in View</span>
          <span>Tap Price / Stock to Edit · Monitored for DeadStock</span>
        </div>
        <div className="divide-y divide-[#DFCEBF]/50 dark:divide-[#3D281E]/60 max-h-[560px] overflow-y-auto">
          {filteredItems.map((item) => (
            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F5ECE5]/70 dark:hover:bg-[#1A100B]/60">
              <div className="min-w-[200px] flex-1 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-[#231710] dark:text-[#FAF4EE] text-sm">{item.sku_name}</p>
                  {item.do_not_reorder === 1 && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-200 dark:bg-rose-950 text-rose-800 dark:text-rose-200 flex items-center gap-1">
                      <Ban className="w-3 h-3" /> Do Not Reorder
                    </span>
                  )}
                  {item.lot_number && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#EDE3D6] dark:bg-[#2C1A11] text-[#765C4B] dark:text-[#B8A495]">
                      Lot: {item.lot_number}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                  {item.brand || 'Local'} · {item.category} · Pack: {item.pack_size} {item.unit}
                  {item.supplier_name ? ` · Supplier: ${item.supplier_name}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <label className="flex items-center gap-1 text-xs text-[#765C4B] dark:text-[#B8A495]">
                  ₹
                  <input
                    type="number"
                    defaultValue={item.price}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== item.price) handleUpdate(item, { price: val });
                    }}
                    className="w-16 rounded-lg border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#231710] dark:text-[#FAF4EE] px-2 py-1 text-right font-bold"
                  />
                </label>

                <label className="flex items-center gap-1 text-xs text-[#765C4B] dark:text-[#B8A495]">
                  Qty
                  <input
                    type="number"
                    defaultValue={item.stock_qty}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== item.stock_qty) {
                        handleUpdate(item, { stock_qty: val, in_stock: val > 0 });
                      }
                    }}
                    className="w-16 rounded-lg border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#231710] dark:text-[#FAF4EE] px-2 py-1 text-right font-bold"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleUpdate(item, { in_stock: item.in_stock === 0 })}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    item.in_stock === 1
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                  }`}
                >
                  {item.in_stock === 1 ? 'In Stock' : 'Out of Stock'}
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleDoNotReorder(item)}
                  className={`p-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                    item.do_not_reorder === 1
                      ? 'text-rose-600 bg-rose-100 dark:bg-rose-950/60'
                      : 'text-[#765C4B] dark:text-[#B8A495] hover:bg-[#EDE3D6] dark:hover:bg-[#2C1A11]'
                  }`}
                  title={item.do_not_reorder === 1 ? 'Remove Do Not Reorder flag' : 'Flag as Do Not Reorder'}
                >
                  <Ban className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                  title="Delete SKU"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL: RECEIVE SUPPLIER STOCK LOT */}
      {showLotModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200">
                  Supplier Delivery Intake
                </span>
                <h3 className="text-lg font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
                  Receive Supplier Stock Lot (सप्लायर से माल जोड़ें)
                </h3>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
                  Stock adds up immediately in inventory and starts being monitored for 7-day sales.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLotModal(false)}
                className="w-8 h-8 rounded-full bg-[#EDE3D6] dark:bg-[#322016] flex items-center justify-center text-sm font-bold text-[#765C4B]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReceiveLot} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Supplier Name (सप्लायर का नाम):
                  </label>
                  <input
                    type="text"
                    required
                    list="suppliers-list"
                    value={lotForm.supplier_name}
                    onChange={(e) => setLotForm({ ...lotForm, supplier_name: e.target.value })}
                    placeholder="e.g. Aashirvaad & ITC Staples Hub"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                  />
                  <datalist id="suppliers-list">
                    <option value="Aashirvaad & ITC Staples Hub" />
                    <option value="Fortune Oil & Spices Depot" />
                    <option value="Amul Dairy & Ice Cream Agency" />
                    <option value="Shanta Ben Griha Udyog" />
                    <option value="Local Produce Mandi" />
                  </datalist>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Product SKU Name (सामान का नाम):
                  </label>
                  <input
                    type="text"
                    required
                    value={lotForm.sku_name}
                    onChange={(e) => setLotForm({ ...lotForm, sku_name: e.target.value })}
                    placeholder="e.g. Brooke Bond Red Label Tea or Maggi Noodles"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Quantity Received (कितना माल आया):
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={lotForm.quantity_received}
                    onChange={(e) => setLotForm({ ...lotForm, quantity_received: Math.max(1, Number(e.target.value)) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Unit (इकाई):
                  </label>
                  <select
                    value={lotForm.unit}
                    onChange={(e) => setLotForm({ ...lotForm, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                  >
                    <option value="packet">packet (पैकेट)</option>
                    <option value="kg">kg (किलो)</option>
                    <option value="g">g (ग्राम)</option>
                    <option value="litre">litre (लीटर)</option>
                    <option value="bottle">bottle (बोतल)</option>
                    <option value="piece">piece (पीस)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Purchase Cost / Rate ₹ (लागत):
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={lotForm.purchase_cost}
                    onChange={(e) => setLotForm({ ...lotForm, purchase_cost: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#231710] dark:text-[#FAF4EE] mb-1">
                    Selling Price ₹ (बिक्री दाम):
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={lotForm.selling_price}
                    onChange={(e) => setLotForm({ ...lotForm, selling_price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] focus:outline-hidden font-bold"
                  />
                </div>
              </div>

              {/* Lot Summary Box */}
              <div className="bg-[#EDE3D6] dark:bg-[#2C1A11] p-3 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Total Lot Value:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    ₹{Number(lotForm.quantity_received) * Number(lotForm.selling_price)}
                  </strong>
                </div>
                <p className="text-[10px] text-[#765C4B] dark:text-[#B8A495]">
                  * This quantity will be added to existing inventory stock. If zero units are sold in 7 days, it will appear under DeadStock Inventory in Demand Insights.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLotModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#EDE3D6] dark:bg-[#322016] text-[#765C4B] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingLot}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition shadow-xs disabled:opacity-50"
                >
                  {submittingLot ? 'Adding Lot...' : `Confirm & Add ${lotForm.quantity_received} Units`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
