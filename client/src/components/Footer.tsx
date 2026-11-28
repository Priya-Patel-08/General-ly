import React from 'react';
import { Link } from 'react-router-dom';
import { Microphone, ShieldCheck, Heart } from '@phosphor-icons/react';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
}

export const Footer: React.FC<Props> = ({ lang }) => {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#181818] text-zinc-600 dark:text-zinc-400 py-12 px-4 transition-colors duration-300">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <Microphone weight="bold" className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Voice Kirana
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 [text-wrap:pretty]">
              {lang === 'hi'
                ? 'बोलकर राशन मंगाएं और पड़ोस की किराना दुकान से सीधे पाएं।'
                : 'Speak your grocery list. Order directly from your neighbourhood Kirana stores.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a href="#features" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              {lang === 'hi' ? 'विशेषताएं' : 'Features'}
            </a>
            <a href="#portals" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              {lang === 'hi' ? 'पोर्टल' : 'Portals'}
            </a>
            <a href="#faq" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              {lang === 'hi' ? 'सामान्य प्रश्न' : 'FAQ'}
            </a>
            <Link to="/admin" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1">
              <ShieldCheck weight="bold" className="w-3.5 h-3.5 text-emerald-600" />
              <span>{lang === 'hi' ? 'एडमिन' : 'Admin'}</span>
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400 dark:text-zinc-500">
          <p>© 2026 Voice Kirana. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span className="hover:underline cursor-pointer">
              {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy policy'}
            </span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">
              {lang === 'hi' ? 'सेवा की शर्तें' : 'Terms of service'}
            </span>
            <span>·</span>
            <span className="hover:underline cursor-pointer">
              {lang === 'hi' ? 'दुकानदार समझौता' : 'Merchant agreement'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
