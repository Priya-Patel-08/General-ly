import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, ArrowRight, ShieldAlert, ArrowLeft, Globe, User, Phone, MapPin, Clock, Truck, ShieldCheck, Mail, Camera } from 'lucide-react';
import { apiFetch, setAuthToken, type User as ApiUser } from '../../lib/api';
import { LocationPinPicker } from '../../components/LocationPinPicker';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  onLoginSuccess: (user: ApiUser) => void;
  onToast: (msg: string) => void;
}

export const ShopkeeperSignupPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  onLoginSuccess,
  onToast,
}) => {
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();

  // Shop & Owner info
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [lat, setLat] = useState(28.5677);
  const [lng, setLng] = useState(77.2433);
  const [openingHours, setOpeningHours] = useState('07:00 - 22:30');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState(3.5);
  const [deliveryFee, setDeliveryFee] = useState(15);
  const [languages, setLanguages] = useState<string[]>(['hi', 'en', 'hi-en']);
  const [gstNumber, setGstNumber] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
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
    if (!ownerName.trim()) {
      setError({ en: 'Please enter the store owner name', hi: 'कृपया दुकानदार / मालिक का नाम लिखें' });
      return;
    }
    if (!phone || phone.trim().length < 10) {
      setError({ en: 'Please enter a valid 10-digit mobile number', hi: 'कृपया मान्य 10 अंकों का मोबाइल नंबर दर्ज करें' });
      return;
    }
    if (!storeName.trim()) {
      setError({ en: 'Please enter the Kirana store name', hi: 'कृपया दुकान का नाम लिखें' });
      return;
    }
    if (!storeAddress.trim()) {
      setError({ en: 'Please enter the store address', hi: 'कृपया दुकान का पूरा पता लिखें' });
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
          mode: 'signup',
          preferred_language: lang,
        }),
      });
      setStep('otp');
      setCountdown(30);
      if (res.dev_otp) {
        setDevOtpHint(res.dev_otp);
        setOtp(res.dev_otp);
      }
      onToast(lang === 'hi' ? 'दुकानदार OTP भेज दिया गया है' : 'Shopkeeper OTP sent to phone');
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
        shopkeeper_profile?: { verification_status?: string };
        stores?: Array<{ id: string; name: string }>;
      }>('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otp.trim(),
          role: 'shopkeeper',
          name: ownerName.trim(),
          email: email.trim() || undefined,
          preferred_language: lang,
          remember_me: rememberMe,
          shopkeeper_profile: {
            store_name: storeName.trim(),
            store_address: storeAddress.trim(),
            lat,
            lng,
            opening_hours: openingHours.trim(),
            delivery_available: deliveryAvailable,
            pickup_available: pickupAvailable,
            delivery_radius_km: deliveryRadiusKm,
            delivery_fee: deliveryFee,
            languages,
            gst_number: gstNumber.trim() || undefined,
            photo_url: photoUrl.trim() || undefined,
          },
        }),
      });

      setAuthToken(res.token);
      onLoginSuccess(res.user);
      onToast(
        lang === 'hi'
          ? 'किराना स्टोर सफलतापूर्वक पंजीकृत हो गया!'
          : 'Kirana Store registered successfully!'
      );
      navigate('/shopkeeper/dashboard', { replace: true });
    } catch (err: any) {
      setError({
        en: err.message || 'Registration failed',
        hi: err.errorHi || err.message,
        code: err.code,
      });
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
              {lang === 'hi' ? 'दुकानदार पार्टनर' : 'Shopkeeper Partner'}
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
        <div className="text-center space-y-1">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {lang === 'hi' ? 'किराना पार्टनर रजिस्ट्रेशन' : 'Register Kirana Store'}
          </h1>
          <p className="text-xs text-slate-400">
            {lang === 'hi'
              ? 'आस-पड़ोस के ग्राहकों से डिजिटल ऑर्डर पाने के लिए स्टोर जोड़ें'
              : 'Join Voice Kirana network to receive voice orders from nearby residents'}
          </p>
        </div>

        {/* Error Alert */}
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
            {error.code === 'ACCOUNT_EXISTS' && (
              <div className="pt-2">
                <Link
                  to="/shopkeeper/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3.5 py-2 shadow-xs"
                >
                  {lang === 'hi' ? 'लॉगिन करें' : 'Login Instead'} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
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

        {/* Signup Card */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl p-6 space-y-4">
          {step === 'details' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'मालिक का पूरा नाम *' : 'Owner Name *'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Ramesh Gupta"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'मोबाइल नंबर (WhatsApp/SMS) *' : 'Mobile Phone Number *'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98111 11111"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'किराना दुकान का नाम *' : 'Store / Kirana Name *'}
                </label>
                <div className="relative">
                  <Store className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Gupta Kirana & General Store"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {lang === 'hi' ? 'दुकान का पूरा पता *' : 'Store Physical Address *'}
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <textarea
                    required
                    rows={2}
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    placeholder="Shop 14, Block C Market, Lajpat Nagar II, New Delhi"
                    className="w-full pl-9 pr-3 py-2 rounded-2xl border border-slate-700 bg-slate-950 text-white text-sm font-semibold focus:outline-indigo-500"
                  />
                </div>
              </div>

              {/* Location Pin Picker */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">
                  {lang === 'hi' ? 'स्टोर मैप लोकेशन पिन' : 'Store Location Pin (for radius calculation)'}
                </label>
                <LocationPinPicker
                  lang={lang}
                  lat={lat}
                  lng={lng}
                  onChange={(nLat, nLng) => {
                    setLat(nLat);
                    setLng(nLng);
                  }}
                  accent="shopkeeper"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {lang === 'hi' ? 'दुकान के समय' : 'Store Hours'}
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      value={openingHours}
                      onChange={(e) => setOpeningHours(e.target.value)}
                      placeholder="07:00 - 22:30"
                      className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-xs font-semibold focus:outline-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {lang === 'hi' ? 'डिलीवरी दायरा (KM)' : 'Delivery Radius'}
                  </label>
                  <div className="relative">
                    <Truck className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="15"
                      value={deliveryRadiusKm}
                      onChange={(e) => setDeliveryRadiusKm(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-xs font-semibold focus:outline-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Fulfillment Options */}
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deliveryAvailable}
                    onChange={(e) => setDeliveryAvailable(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700"
                  />
                  {lang === 'hi' ? 'होम डिलीवरी उपलब्ध है' : 'Home Delivery Available'}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pickupAvailable}
                    onChange={(e) => setPickupAvailable(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700"
                  />
                  {lang === 'hi' ? 'स्टोर पिकअप उपलब्ध है' : 'Store Pickup Available'}
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {lang === 'hi' ? 'GST नंबर (वैकल्पिक)' : 'GSTIN (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="07AABCU9603R1Z2"
                    className="w-full px-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-xs font-semibold focus:outline-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {lang === 'hi' ? 'दुकानदार ईमेल' : 'Email (Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="store@kirana.in"
                    className="w-full px-3 py-2.5 rounded-2xl border border-slate-700 bg-slate-950 text-white text-xs font-semibold focus:outline-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="shopSignupRemember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700"
                />
                <label htmlFor="shopSignupRemember" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  {t.rememberMe}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-md cursor-pointer"
              >
                {loading ? 'Sending OTP...' : lang === 'hi' ? 'OTP भेजें और आगे बढ़ें' : 'Send OTP to Verify Partner'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtpAndSignup} className="space-y-4">
              <div className="rounded-2xl bg-indigo-950/80 border border-indigo-700/60 p-3.5 text-xs text-indigo-200 font-medium">
                {lang === 'hi'
                  ? `किराना पार्टनर OTP ${phone} पर भेजा गया है।`
                  : `Partner OTP code was sent to ${phone}.`}
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="ml-2 font-bold underline cursor-pointer text-indigo-400"
                >
                  {lang === 'hi' ? 'बदलें' : 'Change'}
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    {lang === 'hi' ? '6-अंकों का OTP कोड' : '6-Digit OTP Code'}
                  </label>
                  {devOtpHint && (
                    <span className="text-[11px] font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded-lg border border-indigo-700/60">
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
                  className="w-full text-center tracking-widest text-lg font-black py-3 rounded-2xl border border-indigo-500 bg-slate-950 text-white focus:outline-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Did not receive code?'}
                </span>
                <button
                  type="button"
                  disabled={countdown > 0 || loading}
                  onClick={(e) => handleSendOtp(e)}
                  className="font-bold text-indigo-400 hover:text-indigo-300 disabled:opacity-50 cursor-pointer"
                >
                  {t.resendOtp}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-base py-3.5 shadow-md cursor-pointer"
              >
                {loading ? 'Verifying...' : lang === 'hi' ? 'पंजीकरण पूरा करें' : 'Complete Partner Registration'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="text-center space-y-3 pt-2">
          <p className="text-sm text-slate-400">
            {lang === 'hi' ? 'पहले से पार्टनर खाता है? ' : 'Already registered your store? '}
            <Link to="/shopkeeper/login" className="font-extrabold text-indigo-400 hover:text-indigo-300 hover:underline">
              {lang === 'hi' ? 'दुकानदार लॉगिन' : 'Shopkeeper Login'}
            </Link>
          </p>
          <div className="pt-1">
            <Link
              to="/buyer/signup"
              className="text-xs font-bold text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
            >
              {lang === 'hi' ? 'ग्राहक हैं? खरीदार साइन अप करें →' : 'Are you a customer? Register as Buyer →'}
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
