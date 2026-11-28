import React, { useState } from 'react';
import {
  Microphone,
  Storefront,
  CheckCircle,
  Clock,
  Sparkle,
  ArrowRight,
  Receipt,
  ShoppingCart,
} from '@phosphor-icons/react';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
}

export const HeroPreview: React.FC<Props> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<'voice' | 'quotes'>('voice');

  const parsedItems = [
    { name: 'Wheat flour (आटा)', qty: '2 kg', price: '₹90.00', status: 'available' },
    { name: 'Cooking oil (तेल)', qty: '1 litre', price: '₹140.00', status: 'available' },
    { name: 'Sugar (चीनी)', qty: '500 g', price: '₹22.00', status: 'available' },
    { name: 'Farm eggs (अंडे)', qty: '6 pieces', price: '₹42.00', status: 'available' },
  ];

  const nearbyStores = [
    {
      name: 'Gupta Kirana and General Store',
      address: 'Lajpat Nagar II',
      distance: '0.4 km',
      total: '₹294.00',
      time: '12 mins',
      match: '4 of 4 available',
      rating: '4.8 ★',
      badge: 'Best match',
    },
    {
      name: 'Bansal Super Kirana Mart',
      address: 'Amar Colony',
      distance: '0.9 km',
      total: '₹282.00',
      time: '18 mins',
      match: '3 of 4 available (1 substitute)',
      rating: '4.6 ★',
      badge: 'Lowest price',
    },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-4 sm:p-6 shadow-xl transition-colors duration-300">
      {/* Top Card Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800/80 gap-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="text-xs font-mono font-medium text-zinc-500 dark:text-zinc-400 ml-2">
            voice kirana simulation
          </span>
        </div>

        <div className="flex p-0.5 rounded-xl bg-zinc-100 dark:bg-[#272727] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('voice')}
            className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-white dark:bg-[#181818] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {lang === 'hi' ? '1. आवाज़ से लिस्ट' : '1. Voice to list'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quotes')}
            className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'quotes'
                ? 'bg-white dark:bg-[#181818] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            {lang === 'hi' ? '2. लाइव स्टोर कोट' : '2. Live store quotes'}
          </button>
        </div>
      </div>

      {activeTab === 'voice' ? (
        <div className="pt-4 space-y-4">
          {/* Simulated Speech Wave & Prompt */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#1F1F1F] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <Microphone weight="fill" className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  {lang === 'hi' ? 'लाइव आवाज़ इनपुट' : 'Live speech transcription'}
                </span>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 italic">
                  &ldquo;2 kilo aata, 1 litre tel, 500 gram cheeni aur 6 ande chahiye&rdquo;
                </p>
              </div>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-200/60 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
              <Sparkle weight="bold" className="w-3 h-3 text-amber-500" />
              98% confidence
            </span>
          </div>

          {/* Normalized Basket Table */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 px-1">
              <span>{lang === 'hi' ? 'पहचाने गए सामान (4)' : 'Parsed smart basket (4 items)'}</span>
              <span>{lang === 'hi' ? 'अनुमानित दर' : 'Est. rate'}</span>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#1F1F1F]/60 overflow-hidden text-xs">
              {parsedItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 px-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle weight="fill" className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.name}</span>
                    <span className="text-zinc-400 dark:text-zinc-500">· {item.qty}</span>
                  </div>
                  <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Total estimated basket: <strong className="text-zinc-900 dark:text-zinc-100">₹294.00</strong>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('quotes')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <span>{lang === 'hi' ? 'दुकानों के दाम देखें' : 'Compare nearby store quotes'}</span>
              <ArrowRight weight="bold" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-4 space-y-3">
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 px-1">
            {lang === 'hi' ? 'पास की किराना दुकानों के लाइव दाम' : 'Live real time quotes from nearby stores'}
          </div>

          <div className="space-y-2.5">
            {nearbyStores.map((store, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#1F1F1F] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Storefront weight="fill" className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {store.name}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {store.address} · {store.distance} away · {store.rating}
                    </p>
                  </div>

                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    {store.badge}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-zinc-200/60 dark:border-zinc-800/80 text-xs">
                  <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                    <Clock weight="bold" className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Delivery in {store.time}</span>
                    <span>·</span>
                    <span>{store.match}</span>
                  </div>

                  <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {store.total}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 text-center pt-1">
            {lang === 'hi'
              ? 'दुकानदार उपलब्धता की जांच कर पक्का बिल भेजता है।'
              : 'Merchant reviews stock and confirms final bill before delivery.'}
          </p>
        </div>
      )}
    </div>
  );
};
