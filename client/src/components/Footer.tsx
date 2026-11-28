import React from 'react';
import { Link } from 'react-router-dom';
import { Microphone, ShieldCheck, Heart } from '@phosphor-icons/react';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
}

export const Footer: React.FC<Props> = ({ lang }) => {
  return (
    <footer className="border-t border-[#DFCEBF] dark:border-[#3D281E] bg-[#EFE5DB]/60 dark:bg-[#18110B] text-[#765C4B] dark:text-[#B8A495] py-12 px-4 transition-colors duration-300 font-['Geist',sans-serif]">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] flex items-center justify-center shadow-xs">
                <Microphone weight="bold" className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE]">
                General-ly
              </span>
            </div>
            <p className="text-xs text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              {lang === 'hi'
                ? 'बोलकर राशन मंगाएं और पड़ोस की किराना दुकान से सीधे पाएं।'
                : 'Speak your grocery list. Order directly from your neighbourhood Kirana stores.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold">
            <a href="#features" className="hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors">
              {lang === 'hi' ? 'विशेषताएं' : 'Features'}
            </a>
            <a href="#portals" className="hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors">
              {lang === 'hi' ? 'पोर्टल' : 'Portals'}
            </a>
            <a href="#faq" className="hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors">
              {lang === 'hi' ? 'सामान्य प्रश्न' : 'FAQ'}
            </a>
            <Link to="/admin" className="hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors flex items-center gap-1">
              <ShieldCheck weight="bold" className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>{lang === 'hi' ? 'एडमिन' : 'Admin'}</span>
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-[#DFCEBF] dark:border-[#3D281E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#765C4B] dark:text-[#A59182]">
          <p>© 2026 General-ly. All rights reserved.</p>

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
              {lang === 'hi' ? 'मर्चेंट अनुबंध' : 'Merchant agreement'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px]">
            <span>Crafted for Bharat with</span>
            <Heart weight="fill" className="w-3 h-3 text-[#7A4C2E] dark:text-[#C68A5E]" />
          </div>
        </div>
      </div>
    </footer>
  );
};
