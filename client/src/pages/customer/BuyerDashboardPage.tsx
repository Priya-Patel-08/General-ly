import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Globe, LogOut, MapPin, User as UserIcon } from 'lucide-react';
import { CustomerApp } from './CustomerApp';
import { logoutSession, type User } from '../../lib/api';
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
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutSession();
    onLogout();
    window.location.replace('/');
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-14">
      {/* Buyer Portal Navigation Header */}
      <header className="sticky top-0 z-30 bg-teal-800 text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-teal-950 flex items-center justify-center shadow-xs">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black leading-tight tracking-tight">{t.appName}</h1>
                <span className="rounded-full bg-teal-700/90 text-amber-300 text-[10px] font-extrabold px-2 py-0.5 border border-teal-600">
                  {lang === 'hi' ? 'खरीदार पोर्टल' : 'Buyer Portal'}
                </span>
              </div>
              <p className="text-[11px] text-teal-100 hidden sm:block">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Delivery address snippet chip */}
            {defaultAddress && (
              <div className="hidden md:flex items-center gap-1 text-xs bg-teal-900/80 px-2.5 py-1.5 rounded-xl text-teal-100 max-w-[220px] truncate">
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">{defaultAddress}</span>
              </div>
            )}

            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 hover:bg-teal-600 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" /> {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-teal-900 px-2.5 py-1.5 text-xs font-semibold text-teal-100">
              <UserIcon className="w-3.5 h-3.5 text-amber-300" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-teal-600 hover:bg-teal-700 px-2.5 py-1.5 text-xs font-semibold cursor-pointer text-teal-100"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Buyer View */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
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
