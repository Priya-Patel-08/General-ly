import React, { useCallback, useEffect, useState } from 'react';
import { Mic, Store, Shield, Globe, PhoneCall } from 'lucide-react';
import { apiFetch, setAuthToken, type User } from './lib/api';
import { TRANSLATIONS, type UiLanguage } from './i18n/translations';
import { CustomerApp } from './pages/customer/CustomerApp';
import { ShopkeeperApp } from './pages/shopkeeper/ShopkeeperApp';
import { AdminPanel } from './pages/admin/AdminPanel';

export function App() {
  const [lang, setLang] = useState<UiLanguage>('en');
  const [user, setUser] = useState<User | null>(null);
  const [defaultAddress, setDefaultAddress] = useState('B-42, Lajpat Nagar II, New Delhi');
  const [toast, setToast] = useState<string | null>(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpPhone, setOtpPhone] = useState('+919876543210');
  const [otpCode, setOtpCode] = useState('123456');
  const [otpSentHint, setOtpSentHint] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4500);
  }, []);

  const switchRoleDemo = useCallback(async (role: 'customer' | 'shopkeeper' | 'admin') => {
    try {
      const res = await apiFetch<{
        token: string;
        user: User;
        addresses: Array<{ address_line: string }>;
      }>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setAuthToken(res.token);
      setUser(res.user);
      if (res.addresses?.[0]?.address_line) {
        setDefaultAddress(res.addresses[0].address_line);
      }
    } catch (err) {
      showToast((err as Error).message);
    }
  }, [showToast]);

  useEffect(() => {
    // Boot into Customer mode cleanly via /api/auth/me or demo customer login
    apiFetch<{ user: User; addresses: Array<{ address_line: string }> }>('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        if (res.addresses?.[0]?.address_line) setDefaultAddress(res.addresses[0].address_line);
      })
      .catch(() => {
        switchRoleDemo('customer');
      });
  }, [switchRoleDemo]);

  const handleRequestOtp = async () => {
    try {
      const res = await apiFetch<{ dev_otp?: string }>('/api/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ phone: otpPhone, role: user?.role || 'customer' }),
      });
      setOtpSentHint(res.dev_otp ? `Demo OTP: ${res.dev_otp}` : 'OTP sent via SMS');
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string; user: User }>('/api/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ phone: otpPhone, otp: otpCode }),
      });
      setAuthToken(res.token);
      setUser(res.user);
      setShowOtpModal(false);
      showToast(`Signed in as ${res.user.name} (${res.user.phone})`);
    } catch (err) {
      showToast((err as Error).message);
    }
  };

  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-stone-50 pb-14">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-teal-800 text-white shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-teal-950 flex items-center justify-center shadow-xs">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-black leading-tight tracking-tight">{t.appName}</h1>
              <p className="text-[11px] text-teal-100 hidden sm:block">{t.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Role Switcher */}
            <div className="inline-flex rounded-xl bg-teal-900/80 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => switchRoleDemo('customer')}
                className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                  user?.role === 'customer' ? 'bg-amber-400 text-teal-950' : 'text-teal-100 hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" /> {t.customerRole}
              </button>
              <button
                type="button"
                onClick={() => switchRoleDemo('shopkeeper')}
                className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                  user?.role === 'shopkeeper' ? 'bg-amber-400 text-teal-950' : 'text-teal-100 hover:text-white'
                }`}
              >
                <Store className="w-3.5 h-3.5" /> {t.shopkeeperRole}
              </button>
              <button
                type="button"
                onClick={() => switchRoleDemo('admin')}
                className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                  user?.role === 'admin' ? 'bg-amber-400 text-teal-950' : 'text-teal-100 hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" /> {t.adminRole}
              </button>
            </div>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-700 hover:bg-teal-600 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" /> {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setShowOtpModal(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-teal-500 px-2.5 py-1.5 text-xs font-semibold hover:bg-teal-700 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5" /> {user ? user.name.split(' ')[0] : 'Login'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
        {!user ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center text-stone-500">
            Connecting to Voice Kirana...
          </div>
        ) : user.role === 'customer' ? (
          <CustomerApp lang={lang} user={user} defaultAddress={defaultAddress} onToast={showToast} />
        ) : user.role === 'shopkeeper' ? (
          <ShopkeeperApp lang={lang} userId={user.id} onToast={showToast} />
        ) : (
          <AdminPanel onToast={showToast} />
        )}
      </main>

      {/* Toast Banner */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold max-w-md text-center">
          {toast}
        </div>
      )}

      {/* Phone OTP Auth Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleVerifyOtp} className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-extrabold text-stone-900">Phone OTP Sign-In</h3>
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-600 block">Phone Number</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={otpPhone}
                  onChange={(e) => setOtpPhone(e.target.value)}
                  className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleRequestOtp}
                  className="rounded-xl bg-stone-800 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Send OTP
                </button>
              </div>
              {otpSentHint && <p className="text-xs font-bold text-teal-700">{otpSentHint}</p>}
            </div>
            <div>
              <label className="text-xs font-bold text-stone-600 block">6-Digit OTP</label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white cursor-pointer"
              >
                Verify & Sign In
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
