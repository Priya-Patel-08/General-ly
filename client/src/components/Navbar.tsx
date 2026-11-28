import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Microphone,
  Globe,
  Sun,
  Moon,
  List,
  X,
  User as UserIcon,
  SignOut,
  Sparkle,
} from '@phosphor-icons/react';
import { useTheme } from '../lib/theme';
import { logoutSession, type User } from '../lib/api';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User | null;
  onUserChange?: (u: User | null) => void;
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
    if (onUserChange) onUserChange(null);
    window.location.replace('/');
  };

  const navLinks = [
    { label: lang === 'hi' ? 'विशेषताएं' : 'Features', href: '#features' },
    { label: lang === 'hi' ? 'पोर्टल' : 'Portals', href: '#portals' },
    { label: lang === 'hi' ? 'कैसे काम करता है' : 'How it works', href: '#how-it-works' },
    { label: lang === 'hi' ? 'सामान्य प्रश्न' : 'FAQ', href: '#faq' },
  ];

  return (
    <>
      {/* Floating Header Bar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4 pointer-events-none">
        <div className="max-w-4xl mx-auto flex items-center justify-between pointer-events-auto bg-[#FAF6F0]/90 dark:bg-[#22160F]/90 backdrop-blur-md border border-[#DFCEBF] dark:border-[#3D281E] rounded-2xl px-4 py-2.5 shadow-[0_8px_30px_rgba(122,76,46,0.08)] transition-all duration-300">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] flex items-center justify-center shadow-[0_2px_10px_rgba(122,76,46,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              <Microphone weight="bold" className="w-4 h-4 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] leading-none">
                General-ly
              </span>
              <span className="text-[10px] font-medium text-[#765C4B] dark:text-[#B8A495] leading-none mt-1">
                {lang === 'hi' ? 'बोलो और मंगाओ' : 'Bolo Aur Mangao'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#765C4B] dark:text-[#B8A495]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors duration-200"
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
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-[#DFCEBF] dark:border-[#3D281E] hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16] text-[#231710] dark:text-[#FAF4EE] transition-colors duration-200 cursor-pointer"
              title="Switch language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-8 h-8 rounded-xl flex items-center justify-center border border-[#DFCEBF] dark:border-[#3D281E] hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16] text-[#231710] dark:text-[#FAF4EE] transition-colors duration-200 cursor-pointer"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-[#765C4B]" />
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] dark:bg-[#C68A5E] hover:bg-[#663C21] text-white dark:text-[#140C07] px-3 py-1.5 text-xs font-semibold shadow-xs cursor-pointer transition-colors duration-200"
                >
                  <UserIcon weight="bold" className="w-3.5 h-3.5" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-8 h-8 rounded-xl flex items-center justify-center border border-[#DFCEBF] dark:border-[#3D281E] hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16] text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-white transition-colors duration-200 cursor-pointer"
                  title="Sign out"
                >
                  <SignOut weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/buyer/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] px-3.5 py-1.5 text-xs font-semibold shadow-[0_2px_12px_rgba(122,76,46,0.3)] transition-colors duration-200"
              >
                <Sparkle weight="bold" className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'लॉगिन' : 'Sign in'}</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 rounded-xl flex items-center justify-center border border-[#DFCEBF] dark:border-[#3D281E] hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16] text-[#231710] dark:text-[#FAF4EE] transition-colors duration-200 cursor-pointer"
              aria-label="Open menu"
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

      {/* Full-height Mobile Drawer (B7) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#F5ECE5]/95 dark:bg-[#140C07]/95 backdrop-blur-xl md:hidden pt-24 px-6 pb-8 flex flex-col justify-between font-['Geist',sans-serif]">
          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A4C2E] dark:text-[#C68A5E]">
              {lang === 'hi' ? 'मेन्यू' : 'Menu'}
            </p>
            <nav className="flex flex-col gap-4 text-xl font-semibold text-[#231710] dark:text-[#FAF4EE]">
              {navLinks.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="py-1 hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-6 border-t border-[#DFCEBF] dark:border-[#3D281E] space-y-3">
              <Link
                to="/buyer/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#7A4C2E] hover:bg-[#663C21] text-white font-semibold py-3 text-sm shadow-[0_4px_16px_rgba(122,76,46,0.3)]"
              >
                <span>{lang === 'hi' ? 'खरीदार पोर्टल (ग्राहक)' : 'Buyer portal (customer)'}</span>
              </Link>
              <Link
                to="/shopkeeper/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] text-[#231710] dark:text-[#FAF4EE] font-semibold py-3 text-sm hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16]"
              >
                <span>{lang === 'hi' ? 'दुकानदार पार्टनर पोर्टल' : 'Shopkeeper partner portal'}</span>
              </Link>
            </div>
          </div>

          <div className="text-center text-xs text-[#765C4B] dark:text-[#B8A495]">
            General-ly · Bolo Aur Mangao
          </div>
        </div>
      )}
    </>
  );
};
