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
    <div className="min-h-screen bg-[#FAF4EE] dark:bg-[#120F0D] text-[#1C1510] dark:text-[#FFF7F0] pb-16 font-['Geist',sans-serif] transition-colors duration-150">
      {/* Shopkeeper Navigation Bar (Distinct Business Slate/Indigo Theme) */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 dark:bg-[#1E1814]/90 backdrop-blur border-b border-[#EADBCE] dark:border-[#3A3026]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Storefront weight="fill" className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-[#1C1510] dark:text-[#FFF7F0]">
                  General-ly Partner
                </h1>
                <span className="rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-[11px] font-semibold px-2 py-0.5 border border-indigo-200 dark:border-indigo-800">
                  {lang === 'hi' ? 'दुकानदार पोर्टल' : 'Shopkeeper portal'}
                </span>
              </div>
              <p className="text-xs text-[#7C6859] dark:text-[#A8988B] hidden sm:block">
                {lang === 'hi' ? 'दुकान का डिजिटल डैशबोर्ड' : 'Digital Kirana store control panel'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FFFDF9] dark:bg-[#1E1814] px-2.5 py-1.5 text-xs font-medium text-[#1C1510] dark:text-[#FFF7F0] hover:bg-[#F4E9DC] dark:hover:bg-[#2A221C] cursor-pointer transition-colors"
              title="Toggle language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FFFDF9] dark:bg-[#1E1814] text-[#7C6859] dark:text-[#A8988B] hover:text-[#1C1510] dark:hover:text-[#FFF7F0] hover:bg-[#F4E9DC] dark:hover:bg-[#2A221C] cursor-pointer transition-colors"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-[#1C1510]" />
              )}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4E9DC] dark:bg-[#2A221C] border border-[#EADBCE] dark:border-[#3A3026] px-3 py-1.5 text-xs font-medium text-[#1C1510] dark:text-[#FFF7F0]">
              <UserIcon weight="bold" className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FFFDF9] dark:bg-[#1E1814] hover:bg-[#F4E9DC] dark:hover:bg-[#2A221C] px-3 py-1.5 text-xs font-medium cursor-pointer text-[#7C6859] dark:text-[#A8988B] hover:text-[#1C1510] dark:hover:text-white transition-colors"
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
