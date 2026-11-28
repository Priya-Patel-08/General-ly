import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Microphone,
  Globe,
  SignOut,
  MapPin,
  User as UserIcon,
  Sun,
  Moon,
} from '@phosphor-icons/react';
import { CustomerApp } from './CustomerApp';
import { logoutSession, type User } from '../../lib/api';
import { useTheme } from '../../lib/theme';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User;
  defaultAddress: string;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const BuyerDashboardPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  user,
  defaultAddress,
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
      {/* Buyer Portal Navigation Header */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 dark:bg-[#1E1814]/90 backdrop-blur border-b border-[#EADBCE] dark:border-[#3A3026]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E05A1B] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(224,90,27,0.3)]">
              <Microphone weight="fill" className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-[#1C1510] dark:text-[#FFF7F0]">
                  {t.appName}
                </h1>
                <span className="rounded-full bg-[#FDEEE3] dark:bg-[#362115] text-[#C84815] dark:text-[#F97316] text-[11px] font-bold px-2.5 py-0.5 border border-[#F6CBB3] dark:border-[#5A3720]">
                  {lang === 'hi' ? 'खरीदार पोर्टल' : 'Buyer portal'}
                </span>
              </div>
              <p className="text-xs text-[#8D7A6C] dark:text-[#A89688] hidden sm:block font-medium">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Delivery address snippet chip */}
            {defaultAddress && (
              <div className="hidden md:flex items-center gap-1.5 text-xs bg-[#FAF4EE] dark:bg-[#251D17] border border-[#EADBCE] dark:border-[#3A3026] px-3 py-1.5 rounded-xl text-[#725F53] dark:text-[#C7B5A6] max-w-[220px] truncate font-medium">
                <MapPin weight="fill" className="w-3.5 h-3.5 text-[#E05A1B] shrink-0" />
                <span className="truncate">{defaultAddress}</span>
              </div>
            )}

            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] px-2.5 py-1.5 text-xs font-semibold text-[#3D3027] dark:text-[#EAD8C7] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] cursor-pointer transition-colors"
              title="Toggle language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-[#E05A1B] dark:text-[#F97316]" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] text-[#725F53] dark:text-[#C7B5A6] hover:text-[#1C1510] dark:hover:text-[#FFF7F0] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] cursor-pointer transition-colors"
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-[#725F53]" />
              )}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF4EE] dark:bg-[#251D17] border border-[#EADBCE] dark:border-[#3A3026] px-3 py-1.5 text-xs font-bold text-[#1C1510] dark:text-[#FFF7F0]">
              <UserIcon weight="bold" className="w-3.5 h-3.5 text-[#E05A1B]" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EADBCE] dark:border-[#3A3026] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] px-3 py-1.5 text-xs font-semibold cursor-pointer text-[#725F53] dark:text-[#C7B5A6] hover:text-[#1C1510] dark:hover:text-[#FFF7F0] transition-colors"
              title="Logout"
            >
              <SignOut weight="bold" className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Buyer View */}
      <main className="max-w-5xl mx-auto px-4 pt-6">
        <CustomerApp
          lang={lang}
          user={user}
          defaultAddress={defaultAddress}
          onToast={onToast}
        />
      </main>
    </div>
  );
};
