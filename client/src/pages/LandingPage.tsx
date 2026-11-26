import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, Store, ArrowRight, Globe, Shield, LogOut } from 'lucide-react';
import { TRANSLATIONS, type UiLanguage } from '../i18n/translations';
import { logoutSession, type User } from '../lib/api';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User | null;
  onUserChange: (u: User | null) => void;
}

export const LandingPage: React.FC<Props> = ({ lang, onToggleLang, user, onUserChange }) => {
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutSession();
    onUserChange(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-amber-50/30 to-stone-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-700 text-amber-300 flex items-center justify-center shadow-xs">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black text-stone-900 tracking-tight">{t.appName}</h1>
              <p className="text-xs text-stone-500 hidden sm:block">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-bold text-stone-800 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-teal-700" />
              {lang === 'en' ? 'हिंदी' : 'English'}
            </button>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
            >
              <Shield className="w-3.5 h-3.5" /> {t.adminRole}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 sm:py-12 space-y-8">
        {/* Active Session Shortcut Banner */}
        {user && (
          <div className="rounded-2xl bg-white border border-teal-200 shadow-xs px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="text-stone-500">{lang === 'hi' ? 'लॉगिन है:' : 'Signed in as'} </span>
              <strong className="text-stone-900">{user.name}</strong>{' '}
              <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-bold uppercase text-stone-700">
                {user.role}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    user.role === 'shopkeeper'
                      ? '/shopkeeper/dashboard'
                      : user.role === 'admin'
                        ? '/admin'
                        : '/buyer/dashboard'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                {lang === 'hi' ? 'डैशबोर्ड पर जाएं' : 'Go to Dashboard'} <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> {t.logoutBtn}
              </button>
            </div>
          </div>
        )}

        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="inline-block rounded-full bg-teal-100 text-teal-900 px-3.5 py-1 text-xs font-bold">
            {lang === 'hi' ? 'बोलो और मंगाओ · पड़ोस की किराना' : 'Voice-First Neighbourhood Grocery'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-stone-900 tracking-tight">
            {lang === 'hi' ? 'अपना पोर्टल चुनें' : 'Choose Your Portal'}
          </h2>
          <p className="text-base text-stone-600">{t.tagline}</p>
        </div>

        {/* Two Entry Cards: Buyer & Shopkeeper */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Buyer Entry Card (Friendly Light Theme) */}
          <div className="rounded-3xl bg-white border-2 border-teal-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-teal-500 transition">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <Mic className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
                  {lang === 'hi' ? 'ग्राहक पोर्टल' : 'Customer Portal'}
                </span>
                <h3 className="text-2xl font-black text-stone-900 mt-1">{t.buyerCardTitle}</h3>
                <p className="text-stone-600 mt-2 text-base leading-relaxed">{t.buyerCardDesc}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/buyer/login"
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 hover:bg-teal-800 px-5 py-4 text-base font-extrabold text-white shadow-xs"
              >
                {t.loginBtn} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/buyer/signup"
                className="flex-1 min-w-[130px] inline-flex items-center justify-center rounded-2xl border-2 border-teal-700 bg-teal-50 hover:bg-teal-100 px-5 py-4 text-base font-extrabold text-teal-900"
              >
                {t.signupBtn}
              </Link>
            </div>
          </div>

          {/* Shopkeeper Entry Card (Distinct Business Slate/Indigo Theme) */}
          <div className="rounded-3xl bg-slate-900 text-white border-2 border-indigo-500/40 shadow-md p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-indigo-400 transition">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 flex items-center justify-center">
                <Store className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                  {lang === 'hi' ? 'व्यापार पोर्टल' : 'Kirana Partner Portal'}
                </span>
                <h3 className="text-2xl font-black text-white mt-1">{t.shopkeeperCardTitle}</h3>
                <p className="text-slate-300 mt-2 text-base leading-relaxed">{t.shopkeeperCardDesc}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/shopkeeper/login"
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 px-5 py-4 text-base font-extrabold text-white shadow-xs"
              >
                {t.loginBtn} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shopkeeper/signup"
                className="flex-1 min-w-[130px] inline-flex items-center justify-center rounded-2xl border-2 border-indigo-400/60 bg-slate-800 hover:bg-slate-700 px-5 py-4 text-base font-extrabold text-indigo-100"
              >
                {t.signupBtn}
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
