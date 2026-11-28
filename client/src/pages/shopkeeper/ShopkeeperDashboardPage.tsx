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
    <div className="min-h-screen bg-[#F5ECE5] dark:bg-[#140C07] text-[#231710] dark:text-[#FAF4EE] pb-16 font-['Geist',sans-serif] transition-colors duration-150">
      {/* Shopkeeper Navigation Bar (General-ly Partner Brown Theme) */}
      <header className="sticky top-0 z-30 bg-[#FAF6F0]/90 dark:bg-[#22160F]/90 backdrop-blur border-b border-[#DFCEBF] dark:border-[#3D281E]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] flex items-center justify-center shadow-sm">
              <Storefront weight="fill" className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE]">
                  General-ly Partner
                </h1>
                <span className="rounded-full bg-[#F1E3D7] dark:bg-[#382317] text-[#663B1E] dark:text-[#E6B58F] text-[11px] font-semibold px-2 py-0.5 border border-[#DFCEBF] dark:border-[#523321]">
                  {lang === 'hi' ? 'दुकानदार पोर्टल' : 'Shopkeeper portal'}
                </span>
              </div>
              <p className="text-xs text-[#765C4B] dark:text-[#B8A495] hidden sm:block">
                {lang === 'hi' ? 'दुकान का डिजिटल डैशबोर्ड' : 'Digital Kirana store control panel'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] px-2.5 py-1.5 text-xs font-medium text-[#231710] dark:text-[#FAF4EE] hover:bg-[#EDE2D7] dark:hover:bg-[#2C1D14] cursor-pointer transition-colors"
              title="Toggle language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE] hover:bg-[#EDE2D7] dark:hover:bg-[#2C1D14] cursor-pointer transition-colors"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-[#231710]" />
              )}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDE2D7] dark:bg-[#1A100B] border border-[#DFCEBF] dark:border-[#3D281E] px-3 py-1.5 text-xs font-medium text-[#231710] dark:text-[#FAF4EE]">
              <UserIcon weight="bold" className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] hover:bg-[#EDE2D7] dark:hover:bg-[#2C1D14] px-3 py-1.5 text-xs font-medium cursor-pointer text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-white transition-colors"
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
