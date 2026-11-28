import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Globe, LogOut, User as UserIcon } from 'lucide-react';
import { ShopkeeperApp } from './ShopkeeperApp';
import { logoutSession, type User } from '../../lib/api';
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
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutSession();
    onLogout();
    window.location.replace('/');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-14">
      {/* Shopkeeper Navigation Bar (Distinct Business Slate/Indigo Theme) */}
      <header className="sticky top-0 z-30 bg-slate-950 border-b border-slate-800 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-white leading-tight tracking-tight">Voice Kirana Partner</h1>
                <span className="rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-extrabold px-2 py-0.5">
                  {lang === 'hi' ? 'दुकानदार पोर्टल' : 'Shopkeeper Portal'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {lang === 'hi' ? 'दुकान का डिजिटल डैशबोर्ड' : 'Digital Kirana Store Control Panel'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" /> {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            {/* User Chip */}
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-200">
              <UserIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold cursor-pointer text-slate-300 hover:text-white"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.logoutBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Shopkeeper App */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
        <ShopkeeperApp lang={lang} userId={user.id} onToast={onToast} />
      </main>
    </div>
  );
};
