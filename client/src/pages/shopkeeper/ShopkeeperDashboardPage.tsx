import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Storefront,
  Globe,
  SignOut,
  User as UserIcon,
  Sun,
  Moon,
} from '@phosphor-icons/react';
import { ShopkeeperApp } from './ShopkeeperApp';
import { logoutSession, type User } from '../../lib/api';
import { useTheme } from '../../lib/theme';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const ShopkeeperDashboardPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  user,
  onLogout,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutSession();
    onLogout();
    window.location.replace('/');
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#000000] text-zinc-900 dark:text-zinc-100 pb-16 font-['Geist',sans-serif] transition-colors duration-150">
      {/* Shopkeeper Navigation Bar (Distinct Business Slate/Indigo Theme) */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#000000]/90 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center border border-zinc-800 dark:border-zinc-200 shadow-sm">
              <Storefront weight="fill" className="w-5 h-5 text-indigo-500 dark:text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                  Voice Kirana Partner
                </h1>
                <span className="rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-[11px] font-semibold px-2 py-0.5 border border-indigo-200 dark:border-indigo-800">
                  {lang === 'hi' ? 'दुकानदार पोर्टल' : 'Shopkeeper portal'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:block">
                {lang === 'hi' ? 'दुकान का डिजिटल डैशबोर्ड' : 'Digital Kirana store control panel'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#181818] cursor-pointer transition-colors"
              title="Toggle language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#181818] cursor-pointer transition-colors"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-zinc-700" />
              )}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 dark:bg-[#181818] border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
              <UserIcon weight="bold" className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-[#181818] px-3 py-1.5 text-xs font-medium cursor-pointer text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
              title="Logout"
            >
              <SignOut weight="bold" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Shopkeeper App */}
      <main className="max-w-5xl mx-auto px-4 pt-6">
        <ShopkeeperApp lang={lang} userId={user.id} onToast={onToast} />
      </main>
    </div>
  );
};
