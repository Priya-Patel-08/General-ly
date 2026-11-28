import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, ArrowRight, ShieldAlert, ArrowLeft, Globe, User, Phone, MapPin, Mail } from 'lucide-react';
import { apiFetch, setAuthToken, type User as ApiUser } from '../../lib/api';
import { LocationPinPicker } from '../../components/LocationPinPicker';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  onLoginSuccess: (user: ApiUser, defaultAddress?: string) => void;
  onToast: (msg: string) => void;
}

export const BuyerSignupPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  onLoginSuccess,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [prefLang, setPrefLang] = useState('hi-en');
  const [addressLine, setAddressLine] = useState('');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(28.5677);
  const [lng, setLng] = useState(77.2433);
  const [rememberMe, setRememberMe] = useState(true);

  // OTP step
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ en: string; hi?: string; code?: string } | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError({ en: 'Please enter your full name', hi: 'कृपया अपना पूरा नाम लिखें' });
      return;
    }
    if (!phone || phone.trim().length < 10) {
      setError({ en: 'Please enter a valid 10-digit mobile number', hi: 'कृपया मान्य 10 अंकों का मोबाइल नंबर दर्ज करें' });
      return;
    }
    if (!addressLine.trim()) {
      setError({ en: 'Please enter your delivery address', hi: 'कृपया अपना डिलीवरी पता लिखें' });
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; dev_otp?: string }>('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          role: 'buyer',
          mode: 'signup',
          preferred_language: prefLang,
        }),
      });
      setStep('otp');
      setCountdown(30);
      if (res.dev_otp) {
        setDevOtpHint(res.dev_otp);
        setOtp(res.dev_otp);
      }
      onToast(lang === 'hi' ? 'OTP भेज दिया गया है' : 'OTP sent to your phone');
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

  const handleVerifyOtpAndSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      setError({ en: 'Please enter the 6-digit OTP', hi: 'कृपया 6 अंकों का OTP दर्ज करें' });
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: ApiUser;
        buyer_profile?: { default_address_line?: string };
        addresses?: Array<{ address_line: string }>;
      }>('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otp.trim(),
          role: 'buyer',
          name: name.trim(),
          email: email.trim() || undefined,
          preferred_language: prefLang,
          remember_me: rememberMe,
          buyer_profile: {
            default_address_line: addressLine.trim(),
            landmark: landmark.trim() || undefined,
            lat,
            lng,
          },
        }),
      });

      setAuthToken(res.token);
      onLoginSuccess(res.user, addressLine.trim());
      onToast(lang === 'hi' ? 'खाता सफलतापूर्वक बन गया!' : 'Account created successfully!');
      navigate('/buyer/dashboard', { replace: true });
    } catch (err: any) {
      setError({
        en: err.message || 'Signup failed',
        hi: err.errorHi || err.message,
        code: err.code,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-between">
      {/* Top Header */}
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-stone-700 hover:text-stone-900 font-bold text-sm">
            <ArrowLeft className="w-4 h-4" /> {lang === 'hi' ? 'वापस' : 'Home'}
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-block rounded-full bg-teal-100 text-teal-800 text-[11px] font-extrabold px-2.5 py-0.5">
              {lang === 'hi' ? 'खरीदार पोर्टल' : 'Buyer Portal'}
            </span>
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-2.5 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-teal-700" /> {lang === 'en' ? 'हिंदी' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-1">
          <div className="w-14 h-14 rounded-2xl bg-teal-700 text-amber-300 mx-auto flex items-center justify-center shadow-md">
            <Mic className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-stone-900 tracking-tight">
            {lang === 'hi' ? 'नया खरीदार खाता बनाएं' : 'Create Buyer Account'}
          </h1>
          <p className="text-xs text-stone-600">
            {lang === 'hi'
              ? 'आसानी से बोलकर किराना मंगाने के लिए विवरण भरें'
              : 'Register to start ordering with voice from neighbourhood stores'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            className={`rounded-2xl p-4 border text-sm font-medium space-y-2 ${
              error.code === 'WRONG_PORTAL'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">{error.en}</p>
                {error.hi && <p className="text-xs opacity-90">{error.hi}</p>}
              </div>
            </div>
            {error.code === 'ACCOUNT_EXISTS' && (
              <div className="pt-2">
                <Link
                  to="/buyer/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-3.5 py-2 shadow-xs"
                >
                  {lang === 'hi' ? 'लॉगिन करें' : 'Login Instead'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
            {error.code === 'WRONG_PORTAL' && (
              <div className="pt-2">
                <Link
                  to="/shopkeeper/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 shadow-xs"
                >
                  {lang === 'hi' ? 'दुकानदार लॉगिन पर जाएं' : 'Switch to Shopkeeper Login'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Signup Card */}
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 space-y-4">
          {step === 'details' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Verma"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Phone Number *'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'पसंदीदा भाषा' : 'Preferred Language'}
                </label>
                <select
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600 bg-white"
                >
                  <option value="hi-en">Hinglish / हिंग्लिश</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="en">English (India)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'डिफ़ॉल्ट डिलीवरी पता *' : 'Default Delivery Address *'}
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <textarea
                    required
                    rows={2}
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="e.g. Flat 402, Block B, Lajpat Nagar II, New Delhi"
                    className="w-full pl-9 pr-3 py-2 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'लैंडमार्क (वैकल्पिक)' : 'Nearby Landmark (Optional)'}
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Near Mother Dairy Booth"
                  className="w-full px-3 py-2 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600"
                />
              </div>

              {/* Location Pin Picker */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700 block">
                  {lang === 'hi' ? 'लोकेशन पिन (दुकान खोज के लिए)' : 'Map Location Pin (for finding nearby stores)'}
                </label>
                <LocationPinPicker
                  lang={lang}
                  lat={lat}
                  lng={lng}
                  onChange={(nLat, nLng) => {
                    setLat(nLat);
                    setLng(nLng);
                  }}
                  accent="buyer"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email Address (Optional)'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-stone-300 text-sm font-semibold focus:outline-teal-600"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="buyerRemember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600"
                />
                <label htmlFor="buyerRemember" className="text-xs font-semibold text-stone-700 cursor-pointer">
                  {t.rememberMe}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-xs cursor-pointer"
              >
                {loading ? 'Sending OTP...' : lang === 'hi' ? 'OTP भेजें और आगे बढ़ें' : 'Send OTP to Verify'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtpAndSignup} className="space-y-4">
              <div className="rounded-2xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900 font-medium">
                {lang === 'hi'
                  ? `OTP ${phone} पर भेजा गया है।`
                  : `OTP code was sent to ${phone}.`}
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="ml-2 font-bold underline cursor-pointer"
                >
                  {lang === 'hi' ? 'बदलें' : 'Change'}
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-stone-700">
                    {lang === 'hi' ? '6-अंकों का OTP कोड' : '6-Digit OTP Code'}
                  </label>
                  {devOtpHint && (
                    <span className="text-[11px] font-bold text-teal-800 bg-teal-100/80 px-2 py-0.5 rounded-lg border border-teal-300">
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
                  className="w-full text-center tracking-widest text-lg font-black py-3 rounded-2xl border border-teal-400 focus:outline-teal-600 bg-teal-50/20"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500">
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Did not receive code?'}
                </span>
                <button
                  type="button"
                  disabled={countdown > 0 || loading}
                  onClick={(e) => handleSendOtp(e)}
                  className="font-bold text-teal-700 hover:text-teal-900 disabled:opacity-50 cursor-pointer"
                >
                  {t.resendOtp}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-xs cursor-pointer"
              >
                {loading ? 'Verifying...' : lang === 'hi' ? 'खाता बनाएं और शुरू करें' : 'Complete Registration'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="text-center space-y-3 pt-2">
          <p className="text-sm text-stone-600">
            {lang === 'hi' ? 'पहले से खाता है? ' : 'Already have an account? '}
            <Link to="/buyer/login" className="font-extrabold text-teal-800 hover:underline">
              {lang === 'hi' ? 'खरीदार लॉगिन' : 'Buyer Login'}
            </Link>
          </p>
          <div className="pt-1">
            <Link
              to="/shopkeeper/signup"
              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1"
            >
              {lang === 'hi' ? 'दुकानदार हैं? किराना स्टोर पंजीकृत करें →' : 'Are you a shopkeeper? Register Kirana Store →'}
            </Link>
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-[11px] text-stone-400">
        Voice Kirana · बोलो और मंगाओ
      </footer>
    </div>
  );
};
