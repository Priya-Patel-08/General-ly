import React, { useEffect, useRef, useState } from 'react';
import {
  Microphone,
  MicrophoneSlash,
  Plus,
  Minus,
  Trash,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  DownloadSimple,
  Printer,
  Sparkle,
  ArrowClockwise,
  X,
  CreditCard,
  BookOpen,
  Money,
  CircleNotch,
  Receipt,
  User as UserIcon,
  Phone,
  Warning,
  PlusCircle,
} from '@phosphor-icons/react';
import { createSpeechController } from '../../lib/speech';
import {
  apiFetch,
  createWalkInOrder,
  type Order,
  type ParsedItem,
} from '../../lib/api';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  storeId: string;
  storeName?: string;
  onOrderCreated: (order: Order) => void;
  onBackToQueue?: () => void;
  onToast: (msg: string) => void;
}

interface InventoryStoreItem {
  id: string;
  sku_name: string;
  category: string;
  price: number;
  stock_qty: number;
  unit: string;
  pack_size?: number;
  aliases_text?: string;
}

export interface WalkInItem extends ParsedItem {
  unit_price: number;
  inventory_id?: string | null;
  matched_sku_name?: string | null;
  stock_qty?: number;
  pack_size?: number;
  inventory_unit?: string;
}

export function calculateLineTotal(
  qty: number,
  unit: string,
  unitPrice: number,
  packSize?: number,
  inventoryUnit?: string
): number {
  const rUnit = unit.toLowerCase();
  const iUnit = (inventoryUnit || unit).toLowerCase();
  const safePack = packSize && packSize > 0 ? packSize : 1;

  if (inventoryUnit) {
    if (rUnit === iUnit) {
      const packs = Math.ceil(qty / safePack);
      return Number((packs * unitPrice).toFixed(2));
    }
    if (rUnit === 'g' && iUnit === 'kg') {
      const qtyInKg = qty / 1000;
      const packs = Math.max(0.1, qtyInKg / safePack);
      return Number((packs * unitPrice).toFixed(2));
    }
    if (rUnit === 'kg' && iUnit === 'g') {
      const qtyInG = qty * 1000;
      const packs = Math.ceil(qtyInG / safePack);
      return Number((packs * unitPrice).toFixed(2));
    }
    if (rUnit === 'ml' && iUnit === 'litre') {
      const qtyInL = qty / 1000;
      const packs = Math.max(0.1, qtyInL / safePack);
      return Number((packs * unitPrice).toFixed(2));
    }
    if (rUnit === 'litre' && iUnit === 'ml') {
      const qtyInMl = qty * 1000;
      const packs = Math.ceil(qtyInMl / safePack);
      return Number((packs * unitPrice).toFixed(2));
    }
  }

  // Fallback for unlinked or generic items
  if (rUnit === 'g' && qty >= 10) {
    return Number(((qty / 1000) * unitPrice).toFixed(2));
  }
  if (rUnit === 'ml' && qty >= 10) {
    return Number(((qty / 1000) * unitPrice).toFixed(2));
  }

  return Number((qty * unitPrice).toFixed(2));
}

const UNITS = ['kg', 'g', 'litre', 'ml', 'dozen', 'packet', 'piece', 'bottle', 'box'];

function getItemEmoji(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('aata') || n.includes('atta') || n.includes('flour') || n.includes('maida') || n.includes('suji')) return '🌾';
  if (n.includes('tel') || n.includes('oil') || n.includes('ghee') || n.includes('mustard')) return '🧈';
  if (n.includes('doodh') || n.includes('milk') || n.includes('paneer') || n.includes('curd') || n.includes('dahi')) return '🥛';
  if (n.includes('chai') || n.includes('tea') || n.includes('coffee')) return '☕';
  if (n.includes('cheeni') || n.includes('sugar') || n.includes('gur') || n.includes('jaggery')) return '🍯';
  if (n.includes('dal') || n.includes('daal') || n.includes('chana') || n.includes('rajma') || n.includes('lentil')) return '🍲';
  if (n.includes('namak') || n.includes('salt') || n.includes('mirch') || n.includes('haldi') || n.includes('masala')) return '🧂';
  if (n.includes('anda') || n.includes('egg') || n.includes('bread')) return '🥚';
  if (n.includes('biscuit') || n.includes('maggi') || n.includes('noodle') || n.includes('snack')) return '🍪';
  if (n.includes('sabzi') || n.includes('aloo') || n.includes('onion') || n.includes('tomato')) return '🥔';
  return '📦';
}

const SAMPLE_WALKIN_PROMPTS = [
  {
    label: 'Rush Hour Basket',
    text: '2 kilo gehu aata, 1 litre mustard oil, 500 gram toor dal aur 6 ande',
  },
  {
    label: 'Morning Essentials',
    text: '1 litre Amul doodh, 2 packet bread, 100 gram butter aur 250 gram chai patti',
  },
  {
    label: 'Snacks & Spices',
    text: '2 packet Maggi, 1 packet Good Day biscuit, 100 gram haldi aur 1 packet namak',
  },
];

export const WalkInVoiceOrderView: React.FC<Props> = ({
  lang,
  storeId,
  storeName,
  onOrderCreated,
  onBackToQueue,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'listening' | 'transcribing'>('idle');
  const [speechMode, setSpeechMode] = useState<'web-speech' | 'local-recorder'>('web-speech');
  const [speechLang, setSpeechLang] = useState<'hi' | 'en'>(lang);
  const [seconds, setSeconds] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [appendMode, setAppendMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Structured list of items for the walk-in order
  const [items, setItems] = useState<WalkInItem[]>([]);
  const [inventory, setInventory] = useState<InventoryStoreItem[]>([]);

  // Manual entry fields
  const [manualName, setManualName] = useState('');
  const [manualQty, setManualQty] = useState('1');
  const [manualUnit, setManualUnit] = useState('kg');
  const [manualRate, setManualRate] = useState('50');

  // Customer info & payment
  const [customerName, setCustomerName] = useState('Counter Walk-in');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'udhaar'>('cash');
  const [customerNote, setCustomerNote] = useState('');

  // Confirmed order state
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const speechRef = useRef(createSpeechController());

  // Load store inventory to match items against real store prices
  useEffect(() => {
    let mounted = true;
    const loadInventory = async () => {
      try {
        const res = await apiFetch<{ items: InventoryStoreItem[] }>(`/api/stores/${storeId}/inventory`);
        if (mounted) {
          setInventory(res.items || []);
        }
      } catch {
        // inventory fetch failure gracefully ignored
      }
    };
    if (storeId) {
      loadInventory();
    }
    return () => {
      mounted = false;
    };
  }, [storeId]);

  // Timer for speech recording
  useEffect(() => {
    if (speechStatus !== 'listening') {
      setSeconds(0);
      return;
    }
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [speechStatus]);

  // Match parsed product against store inventory
  const matchWithInventory = (
    normalizedName: string,
    requestedUnit: string
  ): {
    unit_price: number;
    inventory_id?: string;
    matched_sku_name?: string;
    stock_qty?: number;
    pack_size?: number;
    inventory_unit?: string;
  } => {
    const norm = normalizedName.toLowerCase().trim();
    if (!inventory || inventory.length === 0) return { unit_price: 50 };

    // 1. Direct or alias match
    const found = inventory.find((inv) => {
      const sku = inv.sku_name.toLowerCase();
      const aliases = (inv.aliases_text || '').toLowerCase();
      return sku.includes(norm) || norm.includes(sku) || aliases.includes(norm);
    });

    if (found) {
      return {
        unit_price: found.price,
        inventory_id: found.id,
        matched_sku_name: found.sku_name,
        stock_qty: found.stock_qty,
        pack_size: found.pack_size,
        inventory_unit: found.unit,
      };
    }

    return { unit_price: 50 };
  };

  const [lastParsedText, setLastParsedText] = useState('');

  // Parse speech transcript to structured items
  const handleParseTranscript = async (text: string) => {
    if (!text.trim()) return;
    if (text.trim() === lastParsedText.trim()) {
      onToast('Transcript already converted to order list');
      return;
    }
    setLoading(true);
    setSpeechError(null);
    setLastParsedText(text.trim());
    try {
      const data = await apiFetch<{ items: ParsedItem[]; provider: string }>('/api/voice/parse', {
        method: 'POST',
        body: JSON.stringify({ transcript: text }),
      });

      if (!data.items || data.items.length === 0) {
        onToast('Could not extract items from voice. Please try speaking clearly with quantities.');
        return;
      }

      const enriched: WalkInItem[] = data.items.map((it) => {
        const match = matchWithInventory(it.product_name_normalized, it.unit);
        return {
          ...it,
          unit_price: match.unit_price,
          inventory_id: match.inventory_id || null,
          matched_sku_name: match.matched_sku_name || null,
          stock_qty: match.stock_qty,
          pack_size: match.pack_size,
          inventory_unit: match.inventory_unit,
        };
      });

      if (appendMode && items.length > 0) {
        // Rush-hour continuous order: append or merge without wiping
        const merged = [...items];
        for (const newItem of enriched) {
          const idx = merged.findIndex(
            (m) =>
              m.product_name_normalized.toLowerCase() === newItem.product_name_normalized.toLowerCase() &&
              m.unit.toLowerCase() === newItem.unit.toLowerCase()
          );
          if (idx >= 0) {
            merged[idx] = {
              ...merged[idx],
              quantity: Number((merged[idx].quantity + newItem.quantity).toFixed(2)),
              raw_text: `${merged[idx].raw_text} + ${newItem.raw_text}`,
            };
          } else {
            merged.push(newItem);
          }
        }
        setItems(merged);
        onToast(`Added ${enriched.length} items to walk-in order (Total: ${merged.length} items)`);
      } else {
        setItems(enriched);
        onToast(`Extracted ${enriched.length} items from voice`);
      }
    } catch (err) {
      const msg = (err as Error).message || 'Failed to parse voice transcript';
      setSpeechError(msg);
      onToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    setSpeechError(null);
    if (speechStatus === 'listening') {
      speechRef.current.stop();
      if (speechMode === 'web-speech' && transcript.trim()) {
        void handleParseTranscript(transcript.trim());
      }
      return;
    }
    if (speechStatus === 'transcribing') return;

    speechRef.current.start(speechLang, {
      onModeChange: (mode) => setSpeechMode(mode),
      onStatus: (status) => setSpeechStatus(status),
      onTranscript: (liveText, isFinal) => {
        setTranscript(liveText);
        if (isFinal && speechMode === 'local-recorder') {
          void handleParseTranscript(liveText);
        }
      },
      onError: (err) => {
        setSpeechError(err);
        onToast(err);
      },
    });
  };

  const handleUpdateItem = (idx: number, patch: Partial<WalkInItem>) => {
    setItems((prev) =>
      prev.map((it, i) =>
        i === idx
          ? {
              ...it,
              ...patch,
              needs_confirmation: false,
              confidence: Math.max(it.confidence, 0.95),
            }
          : it
      )
    );
  };

  const handleRemoveItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMoveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setItems(copy);
  };

  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    const qty = Math.max(0.25, Number(manualQty) || 1);
    const rate = Math.max(0, Number(manualRate) || 0);
    const match = matchWithInventory(manualName.trim(), manualUnit);

    const newItem: WalkInItem = {
      raw_text: `${qty} ${manualUnit} ${manualName.trim()}`,
      product_name_normalized: manualName.trim().toLowerCase(),
      quantity: qty,
      unit: manualUnit,
      unit_price: rate > 0 ? rate : match.unit_price,
      inventory_id: match.inventory_id || null,
      matched_sku_name: match.matched_sku_name || null,
      stock_qty: match.stock_qty,
      pack_size: match.pack_size,
      inventory_unit: match.inventory_unit,
      brand_preference: null,
      confidence: 1,
      needs_confirmation: false,
    };

    setItems((prev) => [...prev, newItem]);
    setManualName('');
    setManualQty('1');
    setManualRate('50');
    onToast(`Added "${manualName.trim()}" to order`);
  };

  // Totals
  const subtotal = Number(
    items
      .reduce(
        (acc, it) =>
          acc + calculateLineTotal(it.quantity, it.unit, it.unit_price || 0, it.pack_size, it.inventory_unit),
        0
      )
      .toFixed(2)
  );
  const taxAmount = Number((subtotal * 0.025).toFixed(2));
  const finalTotal = Number((subtotal + taxAmount).toFixed(2));

  // Submit Walk-in Order to Backend
  const handleSubmitWalkInOrder = async () => {
    if (items.length === 0) {
      onToast('Please add at least one item to the order');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createWalkInOrder({
        store_id: storeId,
        customer_name: customerName.trim() || 'Counter Walk-in',
        customer_phone: customerPhone.trim() || undefined,
        payment_method: paymentMethod,
        customer_note: customerNote.trim() || undefined,
        items: items.map((it) => ({
          inventory_id: it.inventory_id || null,
          item_name: it.matched_sku_name || it.product_name_normalized,
          requested_qty: it.quantity,
          confirmed_qty: it.quantity,
          unit: it.unit,
          unit_price: it.unit_price || 0,
          line_total: calculateLineTotal(it.quantity, it.unit, it.unit_price || 0, it.pack_size, it.inventory_unit),
          status: 'available',
        })),
      });

      setCreatedOrder(res.order);
      onOrderCreated(res.order);
      onToast(`Walk-in order ${res.order.order_number} confirmed! ₹${res.order.final_total} collected.`);
    } catch (err) {
      onToast((err as Error).message || 'Failed to create walk-in order');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForNextCustomer = () => {
    setItems([]);
    setTranscript('');
    setCreatedOrder(null);
    setCustomerName('Counter Walk-in');
    setCustomerPhone('');
    setCustomerNote('');
    setPaymentMethod('cash');
  };

  const listening = speechStatus === 'listening';
  const transcribing = speechStatus === 'transcribing';

  // Confirmed Receipt State
  if (createdOrder) {
    return (
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-6 sm:p-8 space-y-6 shadow-xs font-['Geist',sans-serif]">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle weight="fill" className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Bill Confirmed & Stock Deducted
            </span>
            <h2 className="text-2xl font-black text-[#231710] dark:text-[#FAF4EE] mt-0.5">
              Order {createdOrder.order_number}
            </h2>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495] mt-1">
              Customer: {createdOrder.customer_name} · Store: {storeName} · Payment:{' '}
              <span className="font-bold text-[#7A4C2E] dark:text-[#C68A5E]">
                {createdOrder.payment_method?.toUpperCase()} (₹{createdOrder.final_total})
              </span>
            </p>
          </div>
        </div>

        {/* Bill Summary Card */}
        <div className="rounded-2xl bg-[#F5ECE5] dark:bg-[#1A100B] border border-[#DFCEBF] dark:border-[#3D281E] p-4 space-y-3">
          <div className="flex justify-between text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] pb-2 border-b border-[#DFCEBF]/50 dark:border-[#3D281E]">
            <span>Item & Qty</span>
            <span>Rate / Amount</span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {createdOrder.items.map((it) => (
              <div key={it.id} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span>{getItemEmoji(it.item_name)}</span>
                  <span className="font-bold text-[#231710] dark:text-[#FAF4EE]">{it.item_name}</span>
                  <span className="text-[#765C4B] dark:text-[#B8A495]">× {it.confirmed_qty} {it.unit}</span>
                </div>
                <span className="font-bold text-[#231710] dark:text-[#FAF4EE]">₹{it.line_total}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-[#DFCEBF]/50 dark:border-[#3D281E] flex justify-between items-center">
            <span className="text-xs font-bold text-[#765C4B] dark:text-[#B8A495]">Final Paid Total:</span>
            <span className="text-lg font-black text-[#7A4C2E] dark:text-[#C68A5E]">₹{createdOrder.final_total}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={`/api/orders/${createdOrder.id}/invoice.pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] px-4 py-2.5 text-xs font-bold transition-all shadow-xs"
          >
            <DownloadSimple weight="bold" className="w-4 h-4" />
            <span>Download PDF Bill</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] hover:bg-[#F1E3D7] dark:hover:bg-[#2C1D14] text-[#231710] dark:text-[#FAF4EE] px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
          >
            <Printer weight="bold" className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={handleResetForNextCustomer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <PlusCircle weight="bold" className="w-4 h-4" />
            <span>+ Take Next Walk-in Order (अगला ग्राहक)</span>
          </button>
          {onBackToQueue && (
            <button
              type="button"
              onClick={onBackToQueue}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] px-4 py-2.5 text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
            >
              <span>Back to Order Queue</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-['Geist',sans-serif]">
      {/* Top Banner & Mode Strip */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#F1E3D7] dark:bg-[#382317] text-[#663B1E] dark:text-[#E6B58F] text-xs font-bold px-2.5 py-0.5 border border-[#DFCEBF] dark:border-[#523524]">
              Walk-in & Counter Billing · काउंटर बोलकर आर्डर
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              ● Store Active
            </span>
          </div>
          <h2 className="text-xl font-black text-[#231710] dark:text-[#FAF4EE] mt-1">
            Voice Order for Walk-in Customers
          </h2>
          <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
            Speak customer grocery lists continuously during rush-hour. Quantities and prices will automatically populate below.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Append Mode Toggle */}
          <button
            type="button"
            onClick={() => setAppendMode(!appendMode)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
              appendMode
                ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                : 'bg-[#F5ECE5] dark:bg-[#1A100B] border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
            }`}
            title="When active, speaking multiple times accumulates items without clearing previous items"
          >
            <span>{appendMode ? '✓ Rush-Hour Append ON' : 'Overwrite Mode'}</span>
          </button>

          {onBackToQueue && (
            <button
              type="button"
              onClick={onBackToQueue}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] px-3 py-1.5 text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
            >
              <X weight="bold" className="w-3.5 h-3.5" />
              <span>Back to Queue</span>
            </button>
          )}
        </div>
      </div>

      {/* Voice Mic Section (Replicating Customer Portal exact UX) */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-7 space-y-6 shadow-xs">
        {/* Language selector & Mode Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#765C4B] dark:text-[#B8A495]">
              Speech Language:
            </span>
            <div className="inline-flex rounded-xl bg-[#EDE2D7] dark:bg-[#1A100B] p-1 border border-[#DFCEBF]/50 dark:border-[#3D281E]">
              <button
                type="button"
                onClick={() => setSpeechLang('hi')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  speechLang === 'hi'
                    ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                    : 'text-[#765C4B] dark:text-[#B8A495]'
                }`}
              >
                हिंदी / Hinglish
              </button>
              <button
                type="button"
                onClick={() => setSpeechLang('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  speechLang === 'en'
                    ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                    : 'text-[#765C4B] dark:text-[#B8A495]'
                }`}
              >
                English (IN)
              </button>
            </div>
          </div>

          <span className="text-xs text-[#765C4B] dark:text-[#B8A495] font-medium">
            Mic Mode: <span className="font-bold text-[#7A4C2E] dark:text-[#C68A5E]">{speechMode === 'web-speech' ? 'Continuous Web Speech' : 'Local Whisper AI'}</span>
          </span>
        </div>

        {/* Circular Mic Button with Pulsing Wave Rings */}
        <div className="flex flex-col items-center text-center py-2 space-y-4">
          <div className="relative">
            <button
              type="button"
              onClick={toggleMic}
              disabled={transcribing}
              aria-label={listening ? t.listening : t.tapToSpeak}
              className={`w-28 h-28 rounded-full flex items-center justify-center text-white dark:text-[#140C07] shadow-[0_12px_32px_rgba(122,76,46,0.35)] dark:shadow-[0_12px_32px_rgba(198,138,94,0.35)] transition-all active:scale-95 cursor-pointer disabled:opacity-70 relative z-10 ${
                transcribing
                  ? 'bg-amber-600 text-white'
                  : listening
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F]'
              }`}
            >
              {transcribing ? (
                <CircleNotch weight="bold" className="w-12 h-12 animate-spin" />
              ) : listening ? (
                <MicrophoneSlash weight="fill" className="w-12 h-12" />
              ) : (
                <Microphone weight="fill" className="w-12 h-12" />
              )}
            </button>

            {/* Acoustic ripple wave rings when listening */}
            {listening && (
              <>
                <div className="absolute inset-0 rounded-full border-4 border-rose-500 acoustic-ring-1 pointer-events-none" />
                <div className="absolute inset-0 rounded-full border-4 border-rose-500 acoustic-ring-2 pointer-events-none" />
              </>
            )}

            {!listening && !transcribing && (
              <div className="absolute inset-0 rounded-full border-2 border-[#7A4C2E]/40 dark:border-[#C68A5E]/40 acoustic-ring-1 pointer-events-none" />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xl font-bold text-[#231710] dark:text-[#FAF4EE]">
              {transcribing
                ? 'Parsing with Whisper STT...'
                : listening
                ? `Listening to walk-in customer... (${seconds}s) Tap to Stop`
                : 'Tap to Speak Customer Order (ग्राहक का सामान बोलें)'}
            </p>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495] max-w-md mx-auto">
              Speak multiple items together: "2 kilo gehu aata, 1 litre sarso tel, 500 gram toor dal, 6 ande aur ek packet bread"
            </p>

            {/* Soundwave bars indicator */}
            {listening && (
              <div className="flex items-center justify-center gap-1 h-5 pt-1">
                <div className="w-1 bg-rose-500 rounded-full animate-wave-1" />
                <div className="w-1 bg-rose-500 rounded-full animate-wave-2" />
                <div className="w-1 bg-rose-500 rounded-full animate-wave-3" />
                <div className="w-1 bg-rose-500 rounded-full animate-wave-4" />
                <div className="w-1 bg-rose-500 rounded-full animate-wave-2" />
                <div className="w-1 bg-rose-500 rounded-full animate-wave-1" />
              </div>
            )}
          </div>
        </div>

        {/* Speech Error Banner */}
        {speechError && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-4 py-3 text-xs font-semibold text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
            <span>{speechError}</span>
            <button
              type="button"
              onClick={() => setSpeechError(null)}
              className="text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Live Transcript / Edit Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-bold uppercase tracking-wider text-[#765C4B] dark:text-[#B8A495]">
              Live Transcript & Speech Preview
            </label>
            {transcript && (
              <button
                type="button"
                onClick={() => setTranscript('')}
                className="text-rose-700 dark:text-rose-400 font-semibold hover:underline cursor-pointer"
              >
                Clear text
              </button>
            )}
          </div>
          <textarea
            rows={2}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Live speech appears here... You can also type or paste customer orders."
            className="w-full rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] p-3 text-sm text-[#231710] dark:text-[#FAF4EE] focus:outline-none focus:border-[#7A4C2E] dark:focus:border-[#C68A5E]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#765C4B] dark:text-[#B8A495]">
              <span className="font-bold">Sample clips:</span>
              {SAMPLE_WALKIN_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTranscript(p.text);
                    void handleParseTranscript(p.text);
                  }}
                  className="rounded-lg border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] px-2 py-0.5 hover:bg-[#F1E3D7] dark:hover:bg-[#382317] text-[#231710] dark:text-[#FAF4EE] cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loading || !transcript.trim()}
              onClick={() => void handleParseTranscript(transcript.trim())}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {loading ? (
                <>
                  <CircleNotch weight="bold" className="w-3.5 h-3.5 animate-spin" />
                  <span>Extracting Items...</span>
                </>
              ) : (
                <>
                  <Sparkle weight="fill" className="w-3.5 h-3.5 text-amber-300" />
                  <span>Convert to Order List</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Structured Order List (Matching Customer Portal exact structure) */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#DFCEBF]/60 dark:border-[#3D281E]">
          <div>
            <h3 className="text-lg font-black text-[#231710] dark:text-[#FAF4EE]">
              Review Walk-in Items ({items.length})
            </h3>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">
              Verify quantities and rates before confirming. All rates sync with your store catalog.
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setItems([])}
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <Trash weight="bold" className="w-3.5 h-3.5" />
              <span>Clear List</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-8 text-center text-[#765C4B] dark:text-[#B8A495] space-y-2">
            <Receipt className="w-10 h-10 mx-auto text-[#DFCEBF] dark:text-[#523524]" />
            <p className="text-sm font-semibold">No items added yet</p>
            <p className="text-xs">
              Tap the microphone above and speak customer items, or add items manually using the form below.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((it, idx) => {
              const lineTotal = calculateLineTotal(
                it.quantity,
                it.unit,
                it.unit_price || 0,
                it.pack_size,
                it.inventory_unit
              ).toFixed(2);
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3.5 transition-all space-y-2.5 ${
                    it.needs_confirmation
                      ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700'
                      : 'bg-[#F5ECE5] dark:bg-[#1A100B] border-[#DFCEBF] dark:border-[#3D281E]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{getItemEmoji(it.product_name_normalized)}</span>
                      <div className="min-w-0">
                        <input
                          type="text"
                          value={it.product_name_normalized}
                          onChange={(e) => handleUpdateItem(idx, { product_name_normalized: e.target.value })}
                          className="font-bold text-sm text-[#231710] dark:text-[#FAF4EE] bg-transparent border-b border-transparent hover:border-[#DFCEBF] focus:border-[#7A4C2E] dark:focus:border-[#C68A5E] focus:outline-none"
                        />
                        {it.matched_sku_name && (
                          <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium truncate">
                            ✓ {it.matched_sku_name} {it.stock_qty !== undefined ? `(Stock: ${it.stock_qty})` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-[#7A4C2E] dark:text-[#C68A5E]">
                        ₹{lineTotal}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveItem(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded text-[#765C4B] hover:text-[#231710] dark:hover:text-[#FAF4EE] disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp weight="bold" className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          className="p-1 rounded text-[#765C4B] hover:text-[#231710] dark:hover:text-[#FAF4EE] disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown weight="bold" className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 rounded text-rose-600 hover:text-rose-800 dark:hover:text-rose-400 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash weight="bold" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quantity and Rate Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/60 text-xs">
                    {/* Stepper */}
                    <div className="inline-flex items-center rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F]">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateItem(idx, {
                            quantity: Math.max(0.25, Number((it.quantity - (it.quantity > 1 ? 1 : 0.25)).toFixed(2))),
                          })
                        }
                        className="px-2 py-1 text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
                      >
                        <Minus weight="bold" className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={it.quantity}
                        onChange={(e) => handleUpdateItem(idx, { quantity: Math.max(0.25, Number(e.target.value) || 1) })}
                        className="w-14 text-center font-bold text-xs bg-transparent text-[#231710] dark:text-[#FAF4EE] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateItem(idx, {
                            quantity: Number((it.quantity + (it.quantity >= 1 ? 1 : 0.25)).toFixed(2)),
                          })
                        }
                        className="px-2 py-1 text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE] cursor-pointer"
                      >
                        <Plus weight="bold" className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Unit Dropdown */}
                    <select
                      value={it.unit}
                      onChange={(e) => handleUpdateItem(idx, { unit: e.target.value })}
                      className="rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#231710] dark:text-[#FAF4EE] px-2 py-1 font-semibold focus:outline-none"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>

                    {/* Rate Input */}
                    <div className="flex items-center gap-1">
                      <span className="text-[#765C4B] dark:text-[#B8A495]">Rate ₹:</span>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        value={it.unit_price}
                        onChange={(e) => handleUpdateItem(idx, { unit_price: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-18 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#231710] dark:text-[#FAF4EE] px-2 py-1 text-center font-bold focus:outline-none"
                      />
                    </div>

                    {it.needs_confirmation && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                        <Warning weight="fill" className="w-3.5 h-3.5 text-amber-600" />
                        Please check quantity
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Manual Item Entry Form */}
        <form
          onSubmit={handleAddManualItem}
          className="pt-3 border-t border-[#DFCEBF]/60 dark:border-[#3D281E] flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="Type extra item (e.g. Amul Milk, Sugar)..."
            className="flex-1 min-w-[150px] rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-3 py-2 text-xs text-[#231710] dark:text-[#FAF4EE] focus:outline-none focus:border-[#7A4C2E] dark:focus:border-[#C68A5E]"
          />
          <input
            type="number"
            step="0.25"
            min="0.25"
            value={manualQty}
            onChange={(e) => setManualQty(e.target.value)}
            className="w-16 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-2 py-2 text-center text-xs font-bold text-[#231710] dark:text-[#FAF4EE] focus:outline-none"
          />
          <select
            value={manualUnit}
            onChange={(e) => setManualUnit(e.target.value)}
            className="rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] text-[#231710] dark:text-[#FAF4EE] px-2.5 py-2 text-xs font-semibold focus:outline-none"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="1"
            min="0"
            value={manualRate}
            onChange={(e) => setManualRate(e.target.value)}
            placeholder="Rate ₹"
            className="w-20 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-2 py-2 text-center text-xs font-bold text-[#231710] dark:text-[#FAF4EE] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#EDE2D7] hover:bg-[#DFCEBF] dark:bg-[#2C1D14] dark:hover:bg-[#3D281E] text-[#231710] dark:text-[#FAF4EE] px-3.5 py-2 text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus weight="bold" className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </form>
      </div>

      {/* Customer Information & Billing Summary */}
      <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-6 space-y-5 shadow-xs">
        <h3 className="text-base font-black text-[#231710] dark:text-[#FAF4EE]">
          Counter Customer & Payment
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#765C4B] dark:text-[#B8A495] mb-1">
              Customer Name / Identifier
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-3 py-2">
              <UserIcon weight="bold" className="w-4 h-4 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Customer (or Sharma Ji, etc.)"
                className="w-full text-xs font-semibold bg-transparent text-[#231710] dark:text-[#FAF4EE] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#765C4B] dark:text-[#B8A495] mb-1">
              Customer Phone (Optional for Udhaar / SMS Bill)
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-3 py-2">
              <Phone weight="bold" className="w-4 h-4 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full text-xs font-semibold bg-transparent text-[#231710] dark:text-[#FAF4EE] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Payment Method Selector */}
        <div>
          <label className="block text-xs font-bold text-[#765C4B] dark:text-[#B8A495] mb-1.5">
            Payment Mode (भुगतान का प्रकार)
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                paymentMethod === 'cash'
                  ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] border-[#7A4C2E] dark:border-[#C68A5E] shadow-xs'
                  : 'bg-[#F5ECE5] dark:bg-[#1A100B] border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              <Money weight="bold" className="w-4 h-4" />
              <span>Cash (नकद)</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                paymentMethod === 'upi'
                  ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] border-[#7A4C2E] dark:border-[#C68A5E] shadow-xs'
                  : 'bg-[#F5ECE5] dark:bg-[#1A100B] border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              <CreditCard weight="bold" className="w-4 h-4" />
              <span>UPI / QR</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('udhaar')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                paymentMethod === 'udhaar'
                  ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] border-[#7A4C2E] dark:border-[#C68A5E] shadow-xs'
                  : 'bg-[#F5ECE5] dark:bg-[#1A100B] border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
              }`}
            >
              <BookOpen weight="bold" className="w-4 h-4" />
              <span>Udhaar (खाता)</span>
            </button>
          </div>
        </div>

        {/* Bill Calculations & Submit */}
        <div className="pt-3 border-t border-[#DFCEBF]/60 dark:border-[#3D281E] space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495]">
              <span>Items Subtotal ({items.length} items):</span>
              <span className="font-semibold text-[#231710] dark:text-[#FAF4EE]">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-[#765C4B] dark:text-[#B8A495]">
              <span>Estimated Tax (2.5% GST):</span>
              <span className="font-semibold text-[#231710] dark:text-[#FAF4EE]">₹{taxAmount}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-black pt-1 border-t border-[#DFCEBF]/40 dark:border-[#3D281E]/40">
              <span className="text-[#231710] dark:text-[#FAF4EE]">Total Bill Amount:</span>
              <span className="text-xl text-[#7A4C2E] dark:text-[#C68A5E]">₹{finalTotal}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || items.length === 0}
            onClick={handleSubmitWalkInOrder}
            className="w-full py-3.5 rounded-2xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] text-sm font-black transition-all shadow-md disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <CircleNotch weight="bold" className="w-4 h-4 animate-spin" />
                <span>Generating Final Bill...</span>
              </>
            ) : (
              <>
                <CheckCircle weight="fill" className="w-5 h-5" />
                <span>Confirm & Generate Bill (पक्का बिल बनाएं · ₹{finalTotal})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
