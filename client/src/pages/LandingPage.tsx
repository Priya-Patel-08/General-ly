import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Microphone,
  Storefront,
  ArrowRight,
  CheckCircle,
  Clock,
  ShieldCheck,
  Sparkle,
  ChatCircleText,
  CaretDown,
  CaretUp,
  Truck,
  Receipt,
  CurrencyInr,
  Waveform,
  TrendDown,
  Star,
  MapPin,
} from '@phosphor-icons/react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { HeroPreview } from '../components/HeroPreview';
import { TaglineReveal } from '../components/TaglineReveal';
import type { UiLanguage } from '../i18n/translations';
import type { User } from '../lib/api';

interface Props {
  lang: UiLanguage;
  onToggleLang: () => void;
  user: User | null;
  onUserChange: (u: User | null) => void;
}

const GROCERY_MARQUEE = [
  { emoji: '🌾', name: 'Fortune Chakki Atta', qty: '5 kg', price: '₹215' },
  { emoji: '🧈', name: 'Amul Pure Ghee', qty: '1 L', price: '₹610' },
  { emoji: '🥛', name: 'Amul Taaza Milk', qty: '1 L', price: '₹54' },
  { emoji: '☕', name: 'Tata Tea Gold', qty: '250 g', price: '₹148' },
  { emoji: '🧂', name: 'Tata Iodized Salt', qty: '1 kg', price: '₹28' },
  { emoji: '🍲', name: 'Toor Dal Unpolished', qty: '1 kg', price: '₹165' },
  { emoji: '🍜', name: 'Maggi Masala Noodles', qty: '4 pack', price: '₹56' },
  { emoji: '🌰', name: 'California Almonds', qty: '250 g', price: '₹240' },
];

export const LandingPage: React.FC<Props> = ({
  lang,
  onToggleLang,
  user,
  onUserChange,
}) => {
  const navigate = useNavigate();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((cur) => (cur === idx ? null : idx));
  };

  const faqs = [
    {
      q: lang === 'hi' ? 'क्या मुझे सामान टाइप करना होगा?' : 'Do I need to type out grocery names?',
      a: lang === 'hi'
        ? 'बिल्कुल नहीं। आप माइक बटन दबाकर हिंदी, हिंग्लिश या अंग्रेज़ी में बोल सकते हैं। ऐप आपकी आवाज़ को स्वचालित रूप से मात्रा और इकाई के साथ स्मार्ट लिस्ट में बदल देता है।'
        : 'Not at all. Simply tap the microphone and speak in Hindi, Hinglish, or English. The platform normalizes units, brands, and quantities into a structured smart list automatically.',
    },
    {
      q: lang === 'hi' ? 'दाम और स्टॉक की जानकारी कितनी ताज़ा होती है?' : 'How fresh are the prices and stock details?',
      a: lang === 'hi'
        ? 'दुकानदार सीधे अपने डिजिटल डैशबोर्ड से स्टॉक और दाम अपडेट करते हैं। ऑर्डर भेजने पर दुकानदार उपलब्धता जांच कर पक्का बिल कन्फर्म करता है।'
        : 'All prices and inventory are synchronized in real time with nearby Kirana store catalogs. The shopkeeper confirms stock before finalizing your bill.',
    },
    {
      q: lang === 'hi' ? 'डिलीवरी में कितना समय लगता है?' : 'How fast is neighborhood delivery?',
      a: lang === 'hi'
        ? 'ऑर्डर आपके घर से 2 किलोमीटर के भीतर स्थित दुकानों से आते हैं, इसलिए डिलीवरी आमतौर पर 15 से 25 मिनट के भीतर पूरी हो जाती है।'
        : 'Orders are fulfilled by verified stores located within two kilometers of your address, so delivery typically arrives within 15 to 25 minutes.',
    },
    {
      q: lang === 'hi' ? 'भुगतान के कौन से विकल्प उपलब्ध हैं?' : 'What payment methods are supported?',
      a: lang === 'hi'
        ? 'आप UPI (Google Pay, PhonePe, Paytm), कैश ऑन डिलीवरी (COD), या दुकान पर पिकअप के समय भुगतान कर सकते हैं।'
        : 'You can pay instantly via UPI (Google Pay, PhonePe, Paytm), Cash on Delivery, or pay in person when choosing store pickup.',
    },
    {
      q: lang === 'hi' ? 'किराना दुकानदार कैसे जुड़ सकते हैं?' : 'How can Kirana store owners register?',
      a: lang === 'hi'
        ? 'दुकानदार पोर्टल पर जाएं, अपना मोबाइल नंबर, दुकान का नाम, पता और डिलीवरी दायरा दर्ज करें। 2 मिनट में आपका स्टोर डिजिटल हो जाएगा।'
        : 'Click on the Kirana Partner portal, submit your phone number, store details, address, and delivery radius. Onboarding takes under two minutes.',
    },
    {
      q: lang === 'hi' ? 'क्या कोई न्यूनतम ऑर्डर सीमा है?' : 'Is there a minimum order requirement?',
      a: lang === 'hi'
        ? 'प्रत्येक दुकान अपनी न्यूनतम सीमा (आमतौर पर ₹80 से ₹150) तय करती है। आप पिकअप के लिए बिना किसी न्यूनतम सीमा के ऑर्डर कर सकते हैं।'
        : 'Each neighborhood store sets their own modest threshold, usually between 80 and 150 rupees, with zero minimum for store pickup.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5ECE5] dark:bg-[#140C07] text-[#231710] dark:text-[#FAF4EE] transition-colors duration-300 font-['Geist',sans-serif]">
      {/* Floating Navigation */}
      <Navbar
        lang={lang}
        onToggleLang={onToggleLang}
        user={user}
        onUserChange={onUserChange}
      />

      {/* Main Container */}
      <main className="pt-28 pb-16 space-y-20">
        {/* SECTION 1: HERO (Above the fold) */}
        <section className="px-4 max-w-5xl mx-auto text-center space-y-7 relative">
          {/* Subtle Ambient Warm Glow Orbs behind Hero */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[500px] h-[340px] bg-[#7A4C2E]/10 dark:bg-[#C68A5E]/10 rounded-full blur-3xl pointer-events-none -z-10" />

          {/* Active Session Notice if logged in */}
          {user && (
            <div className="max-w-md mx-auto rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-3 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
              <span className="text-[#765C4B] dark:text-[#B8A495]">
                {lang === 'hi' ? 'सक्रिय खाता:' : 'Signed in as'}{' '}
                <strong className="text-[#231710] dark:text-[#FAF4EE]">{user.name}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  navigate(user.role === 'shopkeeper' ? '/shopkeeper/dashboard' : '/buyer/dashboard')
                }
                className="text-[#7A4C2E] dark:text-[#C68A5E] font-bold hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'डैशबोर्ड खोलें →' : 'Open dashboard →'}
              </button>
            </div>
          )}

          {/* Category Pill with Soundwave animation */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFCEBF] dark:border-[#523423] bg-[#F1E3D7] dark:bg-[#382317] px-4 py-1.5 text-xs font-bold text-[#663B1E] dark:text-[#E6B58F] shadow-xs">
            <Sparkle weight="fill" className="w-3.5 h-3.5 text-amber-600 animate-spin" style={{ animationDuration: '6s' }} />
            <span>{lang === 'hi' ? 'आवाज़ आधारित पड़ोस की किराना' : 'Voice first neighborhood grocery network'}</span>
            <div className="flex items-end gap-0.5 h-3 px-1 py-0.5 bg-[#DFCEBF]/60 dark:bg-[#523423] rounded">
              <div className="w-0.5 bg-[#7A4C2E] dark:bg-[#C68A5E] rounded-full animate-wave-1" />
              <div className="w-0.5 bg-[#7A4C2E] dark:bg-[#C68A5E] rounded-full animate-wave-2" />
              <div className="w-0.5 bg-[#7A4C2E] dark:bg-[#C68A5E] rounded-full animate-wave-3" />
            </div>
          </div>

          {/* Headline (B5 Left to Right Text Gradient, capped at 680px, meaningful line breaks) */}
          <h1 className="max-w-[680px] mx-auto text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] [text-wrap:balance]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#231710] via-[#7A4C2E] to-[#765C4B] dark:from-[#FAF4EE] dark:via-[#C68A5E] dark:to-[#B8A495]">
              {lang === 'hi'
                ? 'बोलकर राशन मंगाएं अपने पड़ोस की किराना दुकान से'
                : 'Speak your grocery list to trusted neighborhood stores'}
            </span>
          </h1>

          {/* Subheadline (Max width 680px) */}
          <p className="max-w-[680px] mx-auto text-base sm:text-lg text-[#765C4B] dark:text-[#B8A495] font-medium leading-relaxed [text-wrap:pretty]">
            {lang === 'hi'
              ? 'हिंदी, हिंग्लिश या अंग्रेज़ी में बोलें। सेकंडों में पास की दुकानों के सटीक दाम जांचें और 15 मिनट में डिलीवरी पाएं।'
              : 'Speak naturally in Hindi, Hinglish, or English. Compare verified store quotes in seconds and get doorstep delivery in fifteen minutes.'}
          </p>

          {/* Floating Feature Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495] shadow-xs animate-float">
              <Microphone weight="bold" className="w-3.5 h-3.5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>Hinglish Speech</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495] shadow-xs animate-float-delayed">
              <Clock weight="bold" className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>15 Min Delivery</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495] shadow-xs animate-float">
              <TrendDown weight="bold" className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Multi Store Quotes</span>
            </div>
          </div>

          {/* Primary CTA and Secondary Link */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/buyer/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#7A4C2E] dark:bg-[#C68A5E] hover:bg-[#663C21] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] font-bold text-base px-6 py-3.5 shadow-[0_8px_25px_rgba(122,76,46,0.35)] transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            >
              <Microphone weight="fill" className="w-5 h-5 animate-pulse" />
              <span>{lang === 'hi' ? 'बोलकर ऑर्डर शुरू करें' : 'Start voice order'}</span>
              <ArrowRight weight="bold" className="w-4 h-4" />
            </Link>
            <Link
              to="/shopkeeper/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] hover:bg-[#EFE5DB] dark:hover:bg-[#2E1F16] text-[#231710] dark:text-[#FAF4EE] font-semibold text-base px-6 py-3.5 transition-all duration-300 cursor-pointer shadow-xs"
            >
              <Storefront weight="bold" className="w-5 h-5 text-[#7A4C2E] dark:text-[#C68A5E]" />
              <span>{lang === 'hi' ? 'किराना पार्टनर लॉगिन' : 'Kirana store partner login'}</span>
            </Link>
          </div>

          {/* Proof signal */}
          <div className="pt-2 text-xs text-[#765C4B] dark:text-[#B8A495] flex items-center justify-center gap-2">
            <ShieldCheck weight="fill" className="w-4 h-4 text-[#7A4C2E] dark:text-[#C68A5E]" />
            <span>
              {lang === 'hi'
                ? 'लाजपत नगर और अमर कॉलोनी के 500 से अधिक परिवारों द्वारा विश्वसनीय'
                : 'Trusted by 500 plus households across Lajpat Nagar and Amar Colony'}
            </span>
          </div>

          {/* Hero Visual: Interactive Voice to Quote Simulation */}
          <div className="pt-4">
            <HeroPreview lang={lang} />
          </div>
        </section>

        {/* SECTION 1.5: POPULAR GROCERY ANIMATED MARQUEE */}
        <section className="overflow-hidden border-y border-[#DFCEBF]/70 dark:border-[#3D281E]/70 bg-[#EFE5DB]/40 dark:bg-[#18110B]/60 py-3.5">
          <div className="animate-marquee flex items-center gap-4">
            {[...GROCERY_MARQUEE, ...GROCERY_MARQUEE].map((g, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF6F0] dark:bg-[#22160F] border border-[#DFCEBF] dark:border-[#3D281E] text-xs font-semibold shadow-xs whitespace-nowrap"
              >
                <span>{g.emoji}</span>
                <span className="text-[#231710] dark:text-[#FAF4EE]">{g.name}</span>
                <span className="text-[#765C4B] dark:text-[#B8A495]">({g.qty})</span>
                <span className="text-[#7A4C2E] dark:text-[#C68A5E] font-mono font-bold">{g.price}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: MANDATORY TAGLINE REVEAL (B11) */}
        <TaglineReveal
          tagline={lang === 'hi' ? 'आसान खरीदारी · पक्का बिल' : 'Direct neighborhood fulfillment'}
          text={
            lang === 'hi'
              ? 'बिना टाइप किए अपनी आवाज़ में किराना मंगाएं और अपने पास की दुकान से सटीक बिल पाएं।'
              : 'Order daily fresh grocery by speaking in Hindi or English and receive your bill in fifteen minutes from trusted neighborhood Kirana stores.'
          }
        />

        {/* SECTION 3: DUAL ENTRY PORTALS (Intake Requirement) */}
        <section id="portals" className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
              {lang === 'hi' ? 'अपना पोर्टल चुनें' : 'Choose your portal'}
            </h2>
            <p className="text-sm sm:text-base text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              {lang === 'hi'
                ? 'चाहे आप घर के लिए राशन मंगा रहे हों या दुकान का ऑर्डर संभाल रहे हों, दोनों के लिए समर्पित इंटरफ़ेस।'
                : 'Dedicated portals built specifically for everyday household buyers and local Kirana store owners.'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Buyer Portal Card */}
            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-[#7A4C2E] dark:hover:border-[#C68A5E] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(122,76,46,0.12)]">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F1E3D7] dark:bg-[#382317] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center border border-[#DFCEBF] dark:border-[#523423] shadow-xs">
                  <Microphone weight="bold" className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-[#7A4C2E] dark:text-[#C68A5E]">
                    {lang === 'hi' ? 'ग्राहक पोर्टल' : 'Customer portal'}
                  </span>
                  <h3 className="text-2xl font-bold text-[#231710] dark:text-[#FAF4EE] mt-1">
                    {lang === 'hi' ? 'मैं खरीदार हूँ' : 'I am a buyer'}
                  </h3>
                  <p className="text-sm text-[#765C4B] dark:text-[#B8A495] mt-2 leading-relaxed [text-wrap:pretty]">
                    {lang === 'hi'
                      ? 'अपनी भाषा में राशन बोलें, पास की 3 किराना दुकानों के दाम जांचें और डिलीवरी पाएं।'
                      : 'Speak your grocery list in Hindi, Hinglish, or English and compare live quotes from nearby stores.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  to="/buyer/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A4C2E] dark:bg-[#C68A5E] hover:bg-[#663C21] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] font-bold text-xs px-4 py-2.5 shadow-sm transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'खरीदार लॉगिन' : 'Buyer login'}</span>
                  <ArrowRight weight="bold" className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/buyer/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#281A12] hover:bg-[#EFE5DB] text-[#231710] dark:text-[#FAF4EE] font-semibold text-xs px-4 py-2.5 transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'नया खाता बनाएं' : 'Create account'}</span>
                </Link>
              </div>
            </div>

            {/* Shopkeeper Portal Card */}
            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-[#8C5E43] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(140,94,67,0.12)]">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EFE5DB] dark:bg-[#352319] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center border border-[#DFCEBF] dark:border-[#523423] shadow-xs">
                  <Storefront weight="bold" className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-[#7A4C2E] dark:text-[#C68A5E]">
                    {lang === 'hi' ? 'दुकानदार पार्टनर' : 'Kirana merchant partner'}
                  </span>
                  <h3 className="text-2xl font-bold text-[#231710] dark:text-[#FAF4EE] mt-1">
                    {lang === 'hi' ? 'मैं दुकानदार हूँ' : 'I am a shopkeeper'}
                  </h3>
                  <p className="text-sm text-[#765C4B] dark:text-[#B8A495] mt-2 leading-relaxed [text-wrap:pretty]">
                    {lang === 'hi'
                      ? 'पड़ोस के खरीदारों से डिजिटल ऑर्डर पाएं, स्टॉक मैनेज करें और बिना किसी कमीशन के कमाई बढ़ाएं।'
                      : 'Receive digital orders from local buyers, manage stock catalog, and confirm orders with zero platform commission.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  to="/shopkeeper/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#8C5E43] hover:bg-[#724B35] text-white font-bold text-xs px-4 py-2.5 shadow-sm transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'दुकानदार लॉगिन' : 'Shopkeeper login'}</span>
                  <ArrowRight weight="bold" className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/shopkeeper/signup"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#281A12] hover:bg-[#EFE5DB] text-[#231710] dark:text-[#FAF4EE] font-semibold text-xs px-4 py-2.5 transition-colors cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'दुकान पंजीकृत करें' : 'Register Kirana store'}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: PROBLEM / SOLUTION (A2 #6) */}
        <section id="features" className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 sm:p-10 space-y-6 shadow-sm">
            <div className="max-w-[680px] space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7A4C2E] dark:text-[#C68A5E]">
                {lang === 'hi' ? 'समस्या और समाधान' : 'The local difference'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
                {lang === 'hi'
                  ? 'कॉर्पोरेट डिलीवरी बनाम आपका भरोसेमंद किराना'
                  : 'Dark warehouse apps versus your trusted neighborhood store'}
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-rose-200 dark:border-rose-950 bg-rose-50/40 dark:bg-rose-950/20 p-5 space-y-2">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                  {lang === 'hi' ? 'पारंपरिक ऐप्स' : 'Generic grocery apps'}
                </span>
                <p className="text-sm text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                  Endless searching, complex spelling, dark warehouses, substitute surprises, and minimum order penalties.
                </p>
              </div>

              <div className="rounded-2xl border border-[#DFCEBF] dark:border-[#523423] bg-[#F1E3D7]/50 dark:bg-[#382317]/40 p-5 space-y-2">
                <span className="text-xs font-bold text-[#7A4C2E] dark:text-[#C68A5E] uppercase tracking-wider">
                  General-ly
                </span>
                <p className="text-sm text-[#231710] dark:text-[#FAF4EE] leading-relaxed [text-wrap:pretty]">
                  Speak in Hindi, Hinglish, or English. Instant matching with your trusted local Kirana, confirmed bill, and 15 minute delivery.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: BENEFITS BENTO (A2 #7) */}
        <section className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
              {lang === 'hi' ? 'हर परिवार के लिए आसान सुविधा' : 'Designed for every Indian household'}
            </h2>
            <p className="text-sm sm:text-base text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              Built ground up with Indian speech patterns, regional languages, and local market trust.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-5 space-y-3 shadow-xs hover:border-[#7A4C2E] dark:hover:border-[#C68A5E] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#F1E3D7] dark:bg-[#382317] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center">
                <Microphone weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'सहज बहुभाषी आवाज़' : 'Natural multilingual speech'}
              </h3>
              <p className="text-xs text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                Speak naturally in conversational Hindi, Hinglish, or English without strict keywords.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-5 space-y-3 shadow-xs hover:border-[#7A4C2E] dark:hover:border-[#C68A5E] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#F1E3D7] dark:bg-[#382317] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center">
                <Storefront weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'लाइव बहु-दुकान कोट' : 'Live multi store quotes'}
              </h3>
              <p className="text-xs text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                See prices and availability from 2 to 3 neighboring stores side by side before ordering.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-5 space-y-3 shadow-xs hover:border-[#7A4C2E] dark:hover:border-[#C68A5E] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#F1E3D7] dark:bg-[#382317] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center">
                <Receipt weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'सटीक कन्फर्म बिल' : 'Guaranteed confirmed bill'}
              </h3>
              <p className="text-xs text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                The merchant confirms all weights and prices so there are zero surprise replacements.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-5 space-y-3 shadow-xs hover:border-[#7A4C2E] dark:hover:border-[#C68A5E] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#F1E3D7] dark:bg-[#382317] text-[#7A4C2E] dark:text-[#C68A5E] flex items-center justify-center">
                <Truck weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? '15 मिनट में डिलीवरी' : 'Delivery in fifteen minutes'}
              </h3>
              <p className="text-xs text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                Your neighborhood store runner delivers directly to your door in minutes.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 6: HOW IT WORKS (A2 #8) with Journey Tracer */}
        <section id="how-it-works" className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
              {lang === 'hi' ? 'तीन आसान चरणों में ऑर्डर' : 'How General-ly works'}
            </h2>
            <p className="text-sm sm:text-base text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              From spoken word to your kitchen shelf in three simple steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 space-y-4 shadow-xs">
              <span className="text-2xl font-mono font-bold text-[#7A4C2E] dark:text-[#C68A5E]">01</span>
              <h3 className="text-lg font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'अपनी आवाज़ में बोलें' : 'Speak your grocery list'}
              </h3>
              <p className="text-sm text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                Tap the microphone and list your ration naturally. General-ly converts spoken words into an organized, editable basket.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 space-y-4 shadow-xs">
              <span className="text-2xl font-mono font-bold text-[#7A4C2E] dark:text-[#C68A5E]">02</span>
              <h3 className="text-lg font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'लाइव कोटेशन तुलना करें' : 'Compare live store quotes'}
              </h3>
              <p className="text-sm text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                Review stock and prices across verified neighborhood Kiranas. Choose the shop that best fits your preference.
              </p>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 space-y-4 shadow-xs">
              <span className="text-2xl font-mono font-bold text-[#7A4C2E] dark:text-[#C68A5E]">03</span>
              <h3 className="text-lg font-bold text-[#231710] dark:text-[#FAF4EE]">
                {lang === 'hi' ? 'बिल कन्फर्मेशन और डिलीवरी' : 'Confirm bill and receive'}
              </h3>
              <p className="text-sm text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                The merchant confirms your final bill. Pay by UPI or Cash on Delivery, and your bag arrives in fifteen minutes.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 7: SOCIAL PROOF (A2 #9) */}
        <section className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
              {lang === 'hi' ? 'पड़ोसियों और दुकानदारों की राय' : 'What our community says'}
            </h2>
            <p className="text-sm sm:text-base text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              Real feedback from household buyers and local Kirana partners.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 sm:p-8 space-y-4 shadow-xs">
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                ★★★★★
              </div>
              <p className="text-sm text-[#231710] dark:text-[#FAF4EE] leading-relaxed [text-wrap:pretty]">
                &ldquo;My mother does not like typing on smartphone keyboards. With General-ly, she simply speaks in Hindi and Gupta Ji packs her exact order in 15 minutes.&rdquo;
              </p>
              <div className="pt-2 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/80">
                <p className="text-sm font-bold text-[#231710] dark:text-[#FAF4EE]">Priya Verma</p>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">Resident · Lajpat Nagar II, New Delhi</p>
              </div>
            </div>

            <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] p-6 sm:p-8 space-y-4 shadow-xs">
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                ★★★★★
              </div>
              <p className="text-sm text-[#231710] dark:text-[#FAF4EE] leading-relaxed [text-wrap:pretty]">
                &ldquo;Earlier, orders arrived on WhatsApp in confusing audio notes. Now General-ly gives me an itemized list with prices and let me confirm bills digitally.&rdquo;
              </p>
              <div className="pt-2 border-t border-[#DFCEBF]/60 dark:border-[#3D281E]/80">
                <p className="text-sm font-bold text-[#231710] dark:text-[#FAF4EE]">Ramesh Gupta</p>
                <p className="text-xs text-[#765C4B] dark:text-[#B8A495]">Owner · Gupta Kirana and General Store</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: ACCORDION FAQ (A2 #10) */}
        <section id="faq" className="px-4 max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE]">
              {lang === 'hi' ? 'सामान्य प्रश्न' : 'Frequently asked questions'}
            </h2>
            <p className="text-sm text-[#765C4B] dark:text-[#B8A495]">
              {lang === 'hi' ? 'अक्सर पूछे जाने वाले सवाल और उनके स्पष्ट उत्तर' : 'Clear answers to help you get started'}
            </p>
          </div>

          <div className="divide-y divide-[#DFCEBF]/70 dark:divide-[#3D281E]/70 rounded-3xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#FAF6F0] dark:bg-[#22160F] overflow-hidden shadow-xs">
            {faqs.map((faq, idx) => (
              <div key={idx} className="transition-colors">
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#231710] dark:text-[#FAF4EE] hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] transition-colors cursor-pointer"
                >
                  <span className="[text-wrap:balance]">{faq.q}</span>
                  {openFaqIndex === idx ? (
                    <CaretUp weight="bold" className="w-4 h-4 text-[#7A4C2E] dark:text-[#C68A5E] shrink-0" />
                  ) : (
                    <CaretDown weight="bold" className="w-4 h-4 text-[#765C4B] shrink-0" />
                  )}
                </button>
                {openFaqIndex === idx && (
                  <div className="px-6 pb-4 text-xs sm:text-sm text-[#765C4B] dark:text-[#B8A495] leading-relaxed [text-wrap:pretty]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 9: RISK REVERSAL & FINAL CTA (A2 #11 & #12) */}
        <section className="px-4 max-w-5xl mx-auto text-center space-y-6">
          <div className="rounded-3xl border border-[#DFCEBF] dark:border-[#523423] bg-gradient-to-b from-[#FAF6F0] to-[#F1E3D7] dark:from-[#22160F] dark:to-[#311E13] p-8 sm:p-12 space-y-6 shadow-[0_16px_40px_rgba(122,76,46,0.12)]">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#231710] dark:text-[#FAF4EE] [text-wrap:balance]">
              {lang === 'hi' ? 'तैयार हैं बोलकर राशन मंगाने के लिए?' : 'Ready to speak your grocery list?'}
            </h2>
            <p className="max-w-xl mx-auto text-sm sm:text-base text-[#765C4B] dark:text-[#B8A495] [text-wrap:pretty]">
              {lang === 'hi'
                ? 'कोई छुपा शुल्क नहीं। पास की दुकान का पक्का बिल, घर पर डिलीवरी।'
                : 'Zero service surcharge. Pay exact store counter rates with guaranteed fast neighborhood delivery.'}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/buyer/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7A4C2E] dark:bg-[#C68A5E] hover:bg-[#663C21] dark:hover:bg-[#B87B4F] text-white dark:text-[#140C07] font-bold text-base px-6 py-3.5 shadow-[0_6px_24px_rgba(122,76,46,0.35)] transition-all hover:scale-[1.02] cursor-pointer"
              >
                <Microphone weight="fill" className="w-5 h-5 animate-pulse" />
                <span>{lang === 'hi' ? 'बोलकर ऑर्डर शुरू करें' : 'Start voice order'}</span>
                <ArrowRight weight="bold" className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Semantic Footer (B10) */}
      <Footer lang={lang} />
    </div>
  );
};
