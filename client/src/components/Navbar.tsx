import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Microphone,
  Sun,
  Moon,
  Globe,
  List,
  X,
  ArrowRight,
  User as UserIcon,
  SignOut,
} from '@phosphor-icons/react';
import { useTheme } from '../lib/theme';
import { logoutSession, type User } from '../lib/api';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User | null;
  onUserChange: (u: User | null) => void;
}

export const Navbar: React.FC<Props> = ({
  lang,
  onToggleLang,
  user,
  onUserChange,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutSession();
    onUserChange(null);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { label: lang === 'hi' ? 'विशेषताएं' : 'Features', href: '#features' },
    { label: lang === 'hi' ? 'पोर्टल' : 'Portals', href: '#portals' },
    { label: lang === 'hi' ? 'कैसे काम करता है' : 'How it works', href: '#how-it-works' },
    { label: lang === 'hi' ? 'सवाल जवाब' : 'FAQ', href: '#faq' },
  ];

  return (
    <>
      {/* Floating Header Bar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-4xl mx-auto flex items-center justify-between pointer-events-auto bg-white/80 dark:bg-[#181818]/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2.5 shadow-sm transition-colors duration-300">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              <Microphone weight="bold" className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-none">
                Voice Kirana
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-none mt-1">
                {lang === 'hi' ? 'बोलो और मंगाओ' : 'Bolo Aur Mangao'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 transition-colors duration-300 cursor-pointer"
              title="Switch language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-8 h-8 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 transition-colors duration-300 cursor-pointer"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-zinc-600" />
              )}
            </button>

            {/* Authenticated user pill or sign in */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(user.role === 'shopkeeper' ? '/shopkeeper/dashboard' : '/buyer/dashboard')
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 px-3 py-2 text-xs font-semibold shadow-xs cursor-pointer transition-colors duration-300"
                >
                  <UserIcon weight="bold" className="w-3.5 h-3.5" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-8 h-8 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-300 cursor-pointer"
                  title="Sign out"
                >
                  <SignOut weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/buyer/login"
                className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 px-3 py-2 text-xs font-semibold shadow-xs cursor-pointer transition-colors duration-300"
              >
                <span>{lang === 'hi' ? 'लॉगिन करें' : 'Sign in'}</span>
                <ArrowRight weight="bold" className="w-3.5 h-3.5" />
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="md:hidden w-8 h-8 rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-300 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X weight="bold" className="w-4 h-4" />
              ) : (
                <List weight="bold" className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Menu Panel (B7) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 md:hidden bg-zinc-950/90 dark:bg-black/95 backdrop-blur-xl flex flex-col justify-between p-6 pt-24 text-white">
          <nav className="flex flex-col space-y-5">
            {navLinks.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  animationDelay: `${idx * 60}ms`,
                  animationFillMode: 'both',
                }}
                className="text-2xl font-semibold text-zinc-300 hover:text-white transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="space-y-3 pt-6 border-t border-zinc-800">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(user.role === 'shopkeeper' ? '/shopkeeper/dashboard' : '/buyer/dashboard');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xs"
                >
                  <UserIcon weight="bold" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'डैशबोर्ड पर जाएं' : 'Go to dashboard'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 hover:bg-zinc-900"
                >
                  <SignOut weight="bold" className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'लॉगआउट करें' : 'Sign out'}</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/buyer/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl bg-white text-zinc-900 px-4 py-3 text-sm font-semibold"
                >
                  {lang === 'hi' ? 'खरीदार लॉगिन' : 'Buyer sign in'}
                </Link>
                <Link
                  to="/shopkeeper/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-white px-4 py-3 text-sm font-semibold"
                >
                  {lang === 'hi' ? 'दुकानदार लॉगिन' : 'Shopkeeper sign in'}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
