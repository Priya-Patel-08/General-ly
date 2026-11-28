import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Store, ArrowRight, ShieldAlert, Sparkles, Phone, Lock, Mail, Globe, ArrowLeft, Building2 } from 'lucide-react';
import { apiFetch, setAuthToken, type User } from '../../lib/api';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  onLoginSuccess: (user: User) => void;
  onToast: (msg: string) => void;
}

export const ShopkeeperLoginPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  onLoginSuccess,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();
  const location = useLocation();

  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp');
  const [phone, setPhone] = useState('+919811111111');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [rememberMe, setRememberMe] = useState(true);

  // Email + password fallback state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ en: string; hi?: string; code?: string } | null>(null);

  // Resend countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phone || phone.trim().length < 10) {
      setError({
        en: 'Please enter a valid 10-digit mobile number',
        hi: 'कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें',
      });
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; dev_otp?: string }>('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          role: 'shopkeeper',
          mode: 'login',
          preferred_language: lang,
        }),
      });
      setOtpSent(true);
      setCountdown(30);
      if (res.dev_otp) {
        setDevOtpHint(res.dev_otp);
        setOtp(res.dev_otp);
      }
      onToast(lang === 'hi' ? 'दुकानदार OTP भेज दिया गया है' : 'Shopkeeper OTP sent successfully');
    } catch (err: any) {
      setError({
        en: err.message || 'Failed to send OTP',
        hi: err.errorHi || err.message,
        code: err.code,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      setError({
        en: 'Please enter the 6-digit OTP',
        hi: 'कृपया 6 अंकों का OTP दर्ज करें',
      });
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: User;
      }>('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otp.trim(),
          role: 'shopkeeper',
          remember_me: rememberMe,
        }),
      });
      setAuthToken(res.token);
      onLoginSuccess(res.user);
      onToast(lang === 'hi' ? `नमस्ते ${res.user.name} (किराना पार्टनर)!` : `Welcome, ${res.user.name}!`);

      const from = (location.state as any)?.from?.pathname || '/shopkeeper/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      setError({
        en: err.message || 'OTP verification failed',
        hi: err.errorHi || err.message,
        code: err.code,
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: User;
      }>('/api/auth/login-password', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
          role: 'shopkeeper',
          remember_me: rememberMe,
        }),
      });
      setAuthToken(res.token);
      onLoginSuccess(res.user);
      onToast(lang === 'hi' ? `नमस्ते ${res.user.name}!` : `Welcome, ${res.user.name}!`);
      const from = (location.state as any)?.from?.pathname || '/shopkeeper/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      setError({
        en: err.message || 'Login failed',
        hi: err.errorHi || err.message,
        code: err.code,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoPhone: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: User;
      }>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role: 'shopkeeper', phone: demoPhone }),
      });
      setAuthToken(res.token);
      onLoginSuccess(res.user);
      onToast(`Demo Login as ${res.user.name}`);
      const from = (location.state as any)?.from?.pathname || '/shopkeeper/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      setError({ en: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-300 hover:text-white font-bold text-sm">
            <ArrowLeft className="w-4 h-4" /> {lang === 'hi' ? 'वापस' : 'Home'}
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-block rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-extrabold px-2.5 py-0.5">
              {lang === 'hi' ? 'दुकानदार पोर्टल' : 'Shopkeeper Partner Portal'}
            </span>
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" /> {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 space-y-6">
        {/* Branding header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {lang === 'hi' ? 'किराना पार्टनर लॉगिन' : 'Shopkeeper Sign In'}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'hi'
              ? 'आने वाले ऑर्डर संभालें, स्टॉक अपडेट करें और बिल की पुष्टि करें'
              : 'Manage live orders, inventory catalog, and customer bill confirmations'}
          </p>
        </div>

        {/* Error / Wrong Portal Alert Banner */}
        {error && (
          <div
            className={`rounded-2xl p-4 border text-sm font-medium space-y-2 ${
              error.code === 'WRONG_PORTAL'
                ? 'bg-amber-950/80 border-amber-600/60 text-amber-200'
                : 'bg-rose-950/80 border-rose-600/60 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
              <div className="space-y-1">
                <p className="font-bold">{error.en}</p>
                {error.hi && <p className="text-xs opacity-90">{error.hi}</p>}
              </div>
            </div>

            {error.code === 'WRONG_PORTAL' && (
              <div className="pt-2">
                <Link
                  to="/buyer/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs px-3.5 py-2 shadow-xs"
                >
                  {lang === 'hi' ? 'खरीदार लॉगिन पर जाएं' : 'Switch to Buyer Login'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Login Card */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl p-6 space-y-5">
          {/* Auth Method Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-2xl text-xs font-bold text-slate-400">
            <button
              type="button"
              onClick={() => {
                setAuthMode('otp');
                setError(null);
              }}
              className={`py-2 rounded-xl transition cursor-pointer ${
                authMode === 'otp' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:text-white'
              }`}
            >
              {lang === 'hi' ? 'फ़ोन + OTP' : 'Phone OTP'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setError(null);
              }}
              className={`py-2 rounded-xl transition cursor-pointer ${
                authMode === 'password' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:text-white'
              }`}
            >
              {lang === 'hi' ? 'ईमेल पासवर्ड' : 'Email Password'}
            </button>
          </div>

          {authMode === 'otp' ? (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  {lang === 'hi' ? 'रजिस्टर्ड मोबाइल नंबर' : 'Registered Mobile Number'}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98111 11111"
                      className="w-full pl-9 pr-3 py-3 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500 placeholder-slate-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={loading || countdown > 0}
                    className="rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-extrabold text-xs px-4 py-3 shrink-0 cursor-pointer shadow-xs"
                  >
                    {countdown > 0 ? `${countdown}s` : otpSent ? t.resendOtp : t.sendOtp}
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-2.5">
                  <input
                    id="shopRemember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700 focus:ring-indigo-500"
                  />
                  <label htmlFor="shopRemember" className="text-xs font-semibold text-slate-300 cursor-pointer">
                    {t.rememberMe}
                  </label>
                </div>
              </div>

              {otpSent && (
                <form onSubmit={handleVerifyOtp} className="space-y-4 pt-1">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-300">
                        {lang === 'hi' ? '6-अंकों का OTP कोड' : '6-Digit OTP Code'}
                      </label>
                      {devOtpHint && (
                        <span className="text-[11px] font-bold text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded-lg border border-indigo-700/60">
                          Demo OTP: {devOtpHint}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="w-full text-center tracking-widest text-lg font-black py-3 rounded-2xl border border-indigo-500/60 bg-slate-950 text-white focus:outline-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-md cursor-pointer"
                  >
                    {loading ? 'Verifying...' : t.verifyOtp} <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'ईमेल' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="gupta@voicekirana.in"
                    className="w-full pl-9 pr-3 py-3 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500 placeholder-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'पासवर्ड' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-3 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500 placeholder-slate-600"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  id="shopRememberPw"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700 focus:ring-indigo-500"
                />
                <label htmlFor="shopRememberPw" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  {t.rememberMe}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-md cursor-pointer"
              >
                {loading ? 'Signing in...' : t.loginBtn} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 1-Click Quick Demo Sign In */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block text-center">
              {lang === 'hi' ? '1-क्लिक डेमो स्टोर लॉगिन' : '1-Click Demo Stores'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('+919811111111')}
                className="rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800/80 p-2 text-left cursor-pointer transition"
              >
                <p className="text-xs font-bold text-indigo-300 flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" /> Gupta Kirana
                </p>
                <p className="text-[10px] text-slate-400">Ramesh Gupta · Lajpat Ngr</p>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('+919822222222')}
                className="rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-800/80 p-2 text-left cursor-pointer transition"
              >
                <p className="text-xs font-bold text-indigo-300 flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" /> Bansal Kirana
                </p>
                <p className="text-[10px] text-slate-400">Suresh Bansal · Amar Clny</p>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="text-center space-y-3 pt-2">
          <p className="text-sm text-slate-400">
            {lang === 'hi' ? 'नई किराना दुकान जोड़ना चाहते हैं? ' : 'New Kirana Store owner? '}
            <Link to="/shopkeeper/signup" className="font-extrabold text-indigo-400 hover:text-indigo-300 hover:underline">
              {lang === 'hi' ? 'दुकानदार साइन अप' : 'Register Store Partner'}
            </Link>
          </p>
          <div className="pt-1">
            <Link
              to="/buyer/login"
              className="text-xs font-bold text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
            >
              {t.wrongPortalShopkeeper}
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-[11px] text-slate-500">
        Voice Kirana Partner Network · डिजिटल किराना क्रांति
      </footer>
    </div>
  );
};
