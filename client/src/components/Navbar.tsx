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
        <div className="max-w-4xl mx-auto flex items-center justify-between pointer-events-auto bg-[#FFFDF9]/90 dark:bg-[#1E1814]/90 backdrop-blur-md border border-[#EADBCE] dark:border-[#3A3026] rounded-2xl px-4 py-2.5 shadow-[0_8px_30px_rgba(224,90,27,0.08)] transition-all duration-300">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#E05A1B] dark:bg-[#F97316] text-white flex items-center justify-center shadow-[0_2px_10px_rgba(224,90,27,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
              <Microphone weight="bold" className="w-4 h-4 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-[#1C1510] dark:text-[#FFF7F0] leading-none">
                General-ly
              </span>
              <span className="text-[10px] font-medium text-[#8D7A6C] dark:text-[#A89688] leading-none mt-1">
                {lang === 'hi' ? 'बोलो और मंगाओ' : 'Bolo Aur Mangao'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#725F53] dark:text-[#C7B5A6]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#E05A1B] dark:hover:text-[#F97316] transition-colors duration-200"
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
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold border border-[#EADBCE] dark:border-[#3A3026] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] text-[#3D3027] dark:text-[#EAD8C7] transition-colors duration-200 cursor-pointer"
              title="Switch language"
            >
              <Globe weight="bold" className="w-3.5 h-3.5 text-[#E05A1B] dark:text-[#F97316]" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-8 h-8 rounded-xl flex items-center justify-center border border-[#EADBCE] dark:border-[#3A3026] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] text-[#3D3027] dark:text-[#EAD8C7] transition-colors duration-200 cursor-pointer"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun weight="bold" className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon weight="bold" className="w-4 h-4 text-[#725F53]" />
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E05A1B] dark:bg-[#F97316] hover:bg-[#C84815] text-white px-3 py-1.5 text-xs font-semibold shadow-xs cursor-pointer transition-colors duration-200"
                >
                  <UserIcon weight="bold" className="w-3.5 h-3.5" />
                  <span>{user.name.split(' ')[0]}</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-8 h-8 rounded-xl flex items-center justify-center border border-[#EADBCE] dark:border-[#3A3026] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] text-[#725F53] dark:text-[#C7B5A6] hover:text-[#1C1510] dark:hover:text-white transition-colors duration-200 cursor-pointer"
                  title="Sign out"
                >
                  <SignOut weight="bold" className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/buyer/login"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#E05A1B] hover:bg-[#C84815] dark:bg-[#F97316] dark:hover:bg-[#EA580C] text-white px-3.5 py-1.5 text-xs font-semibold shadow-[0_2px_12px_rgba(224,90,27,0.3)] transition-colors duration-200"
              >
                <Sparkle weight="bold" className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'लॉगिन' : 'Sign in'}</span>
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 rounded-xl flex items-center justify-center border border-[#EADBCE] dark:border-[#3A3026] hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B] text-[#3D3027] dark:text-[#EAD8C7] transition-colors duration-200 cursor-pointer"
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
        <div className="fixed inset-0 z-30 bg-[#FAF4EE]/95 dark:bg-[#120F0D]/95 backdrop-blur-xl md:hidden pt-24 px-6 pb-8 flex flex-col justify-between font-['Geist',sans-serif]">
          <div className="space-y-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#E05A1B] dark:text-[#F97316]">
              {lang === 'hi' ? 'मेन्यू' : 'Menu'}
            </p>
            <nav className="flex flex-col gap-4 text-xl font-semibold text-[#1C1510] dark:text-[#FFF7F0]">
              {navLinks.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="py-1 hover:text-[#E05A1B] dark:hover:text-[#F97316] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-6 border-t border-[#EADBCE] dark:border-[#3A3026] space-y-3">
              <Link
                to="/buyer/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#E05A1B] hover:bg-[#C84815] text-white font-semibold py-3 text-sm shadow-[0_4px_16px_rgba(224,90,27,0.3)]"
              >
                <span>{lang === 'hi' ? 'खरीदार पोर्टल (ग्राहक)' : 'Buyer portal (customer)'}</span>
              </Link>
              <Link
                to="/shopkeeper/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#EADBCE] dark:border-[#3A3026] bg-[#FFFDF9] dark:bg-[#1E1814] text-[#1C1510] dark:text-[#FFF7F0] font-semibold py-3 text-sm hover:bg-[#F6EDE3] dark:hover:bg-[#2A211B]"
              >
                <span>{lang === 'hi' ? 'दुकानदार पार्टनर पोर्टल' : 'Shopkeeper partner portal'}</span>
              </Link>
            </div>
          </div>

          <div className="text-center text-xs text-[#8D7A6C] dark:text-[#A89688]">
            General-ly · Bolo Aur Mangao
          </div>
        </div>
      )}
    </>
  );
};
