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
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#000000] text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
      {/* Floating Navigation */}
      <Navbar
        lang={lang}
        onToggleLang={onToggleLang}
        user={user}
        onUserChange={onUserChange}
      />

      {/* Main Container */}
      <main className="pt-28 pb-16 space-y-24">
        {/* SECTION 1: HERO (Above the fold) */}
        <section className="px-4 max-w-5xl mx-auto text-center space-y-8">
          {/* Active Session Notice if logged in */}
          {user && (
            <div className="max-w-md mx-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-3 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
              <span className="text-zinc-600 dark:text-zinc-400">
                {lang === 'hi' ? 'सक्रिय खाता:' : 'Signed in as'}{' '}
                <strong className="text-zinc-900 dark:text-zinc-100">{user.name}</strong>
              </span>
              <button
                type="button"
                onClick={() =>
                  navigate(user.role === 'shopkeeper' ? '/shopkeeper/dashboard' : '/buyer/dashboard')
                }
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'डैशबोर्ड खोलें →' : 'Open dashboard →'}
              </button>
            </div>
          )}

          {/* Category Pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] px-3.5 py-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300 shadow-xs">
            <Sparkle weight="bold" className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'hi' ? 'आवाज़ आधारित पड़ोस की किराना' : 'Voice first neighborhood grocery network'}</span>
          </div>

          {/* Headline (B5 Left to Right Text Gradient, capped at 680px, meaningful line breaks) */}
          <h1 className="max-w-[680px] mx-auto text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] [text-wrap:balance]">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#000000] to-[#666666] dark:from-[#FFFFFF] dark:to-[#9B9B9B]">
              {lang === 'hi'
                ? 'बोलकर राशन मंगाएं अपने पड़ोस की किराना दुकान से'
                : 'Speak your grocery list to trusted neighborhood stores'}
            </span>
          </h1>

          {/* Subheadline (Max width 680px) */}
          <p className="max-w-[680px] mx-auto text-base sm:text-lg text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed [text-wrap:pretty]">
            {lang === 'hi'
              ? 'हिंदी, हिंग्लिश या अंग्रेज़ी में बोलें। सेकंडों में पास की दुकानों के सटीक दाम जांचें और 15 मिनट में डिलीवरी पाएं।'
              : 'Speak naturally in Hindi, Hinglish, or English. Compare verified store quotes in seconds and get doorstep delivery in fifteen minutes.'}
          </p>

          {/* Primary CTA and Secondary Link */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/buyer/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-base px-5 py-3 shadow-sm transition-colors duration-300 cursor-pointer"
            >
              <Microphone weight="bold" className="w-5 h-5" />
              <span>{lang === 'hi' ? 'बोलकर ऑर्डर शुरू करें' : 'Start voice order'}</span>
              <ArrowRight weight="bold" className="w-4 h-4" />
            </Link>
            <Link
              to="/shopkeeper/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-800 dark:text-zinc-200 font-semibold text-base px-5 py-3 transition-colors duration-300 cursor-pointer"
            >
              <Storefront weight="bold" className="w-5 h-5 text-indigo-500" />
              <span>{lang === 'hi' ? 'किराना पार्टनर लॉगिन' : 'Kirana store partner login'}</span>
            </Link>
          </div>

          {/* Proof signal */}
          <div className="pt-2 text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-2">
            <ShieldCheck weight="fill" className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>
              {lang === 'hi'
                ? 'लाजपत नगर और अमर कॉलोनी के 500 से अधिक परिवारों द्वारा विश्वसनीय'
                : 'Trusted by 500 plus households across Lajpat Nagar and Amar Colony'}
            </span>
          </div>

          {/* Hero Visual: Interactive Voice to Quote Simulation */}
          <div className="pt-6">
            <HeroPreview lang={lang} />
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
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
              {lang === 'hi' ? 'अपना पोर्टल चुनें' : 'Choose your portal'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
              {lang === 'hi'
                ? 'चाहे आप घर के लिए राशन मंगा रहे हों या दुकान का ऑर्डर संभाल रहे हों, दोनों के लिए समर्पित इंटरफ़ेस।'
                : 'Dedicated portals built specifically for everyday household buyers and local Kirana store owners.'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Buyer Portal Card */}
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-emerald-500/60 transition-colors duration-300">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
                  <Microphone weight="bold" className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-emerald-600 dark:text-emerald-400">
                    {lang === 'hi' ? 'ग्राहक पोर्टल' : 'Customer portal'}
                  </span>
                  <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
                    {lang === 'hi' ? 'मैं खरीदार हूँ' : 'I am a buyer'}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed [text-wrap:pretty]">
                    {lang === 'hi'
                      ? 'अपनी भाषा में राशन बोलें, पास की 3 किराना दुकानों के दाम जांचें और डिलीवरी पाएं।'
                      : 'Speak your grocery list in Hindi, Hinglish, or English and compare live quotes from nearby stores.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  to="/buyer/login"
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-4 py-2.5 shadow-xs transition-colors duration-300"
                >
                  <span>{lang === 'hi' ? 'लॉगिन करें' : 'Sign in as buyer'}</span>
                  <ArrowRight weight="bold" className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/buyer/signup"
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold text-sm px-4 py-2.5 transition-colors duration-300"
                >
                  {lang === 'hi' ? 'नया खाता बनाएं' : 'Create buyer account'}
                </Link>
              </div>
            </div>

            {/* Shopkeeper Portal Card */}
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-sm hover:border-indigo-500/60 transition-colors duration-300">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
                  <Storefront weight="bold" className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider font-semibold text-indigo-600 dark:text-indigo-400">
                    {lang === 'hi' ? 'दुकानदार पार्टनर पोर्टल' : 'Store partner portal'}
                  </span>
                  <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
                    {lang === 'hi' ? 'मैं दुकानदार हूँ' : 'I am a shopkeeper'}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed [text-wrap:pretty]">
                    {lang === 'hi'
                      ? 'पड़ोस के खरीदारों से सीधे डिजिटल ऑर्डर प्राप्त करें, स्टॉक संभालें और पक्का बिल भेजें।'
                      : 'Receive real time voice orders from local residents, review stock, and send confirmed bills.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  to="/shopkeeper/login"
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-4 py-2.5 shadow-xs transition-colors duration-300"
                >
                  <span>{lang === 'hi' ? 'लॉगिन करें' : 'Sign in as partner'}</span>
                  <ArrowRight weight="bold" className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/shopkeeper/signup"
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold text-sm px-4 py-2.5 transition-colors duration-300"
                >
                  {lang === 'hi' ? 'स्टोर पंजीकृत करें' : 'Register kirana store'}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: PROBLEM TO SOLUTION */}
        <section className="px-4 max-w-5xl mx-auto">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 sm:p-10 space-y-6">
            <span className="text-xs uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400">
              {lang === 'hi' ? 'समस्या का समाधान' : 'The problem we solve'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 max-w-[680px] [text-wrap:balance]">
              {lang === 'hi'
                ? 'मोबाइल पर राशन का सामान टाइप करना कठिन है। अपनी भाषा में बोलना आसान और त्वरित है।'
                : 'Typing grocery items on a small screen is tedious. Speaking them in your everyday voice takes five seconds.'}
            </h2>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-rose-200 dark:border-rose-950 bg-rose-50/40 dark:bg-rose-950/20 p-5 space-y-2">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                  {lang === 'hi' ? 'पारंपरिक ऐप्स' : 'Generic grocery apps'}
                </span>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed [text-wrap:pretty]">
                  Endless searching, complex spelling, dark warehouses, substitute surprises, and minimum order penalties.
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Voice Kirana
                </span>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed [text-wrap:pretty]">
                  Speak in Hindi, Hinglish, or English. Instant matching with your trusted local Kirana, confirmed bill, and 15 minute delivery.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: BENEFITS BENTO (A2 #7) */}
        <section id="features" className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
              {lang === 'hi' ? 'पड़ोस की खरीदारी के फायदे' : 'Built for neighborhood convenience'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
              {lang === 'hi'
                ? 'विश्वसनीय स्थानीय किराना नेटवर्क के साथ आधुनिक डिजिटल तकनीक।'
                : 'Combining the trust of local merchants with immediate voice technology.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Microphone weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'प्राकृतिक बहुभाषी आवाज़' : 'Natural multilingual speech'}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                Speak naturally in Hindi, English, or mixed Hinglish. Automatic unit parsing normalizes kilos, grams, and packets.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Receipt weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'लाइव स्टोर कोटेशन' : 'Live multi store quotes'}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                Compare exact pricing, availability, and substitute items across 3 nearby stores before dispatching your order.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <CheckCircle weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'दुकानदार द्वारा पक्का बिल' : 'Guaranteed confirmed bill'}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                The merchant confirms physical stock on hand and locks the bill before you pay. No unexpected missing items.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Truck weight="bold" className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? '15 मिनट में डिलीवरी' : 'Delivery in fifteen minutes'}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                Fulfilled directly by Kiranas within two kilometers. Quick home delivery or direct pickup whenever you are ready.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 6: HOW IT WORKS (A2 #8) */}
        <section id="how-it-works" className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
              {lang === 'hi' ? 'यह कैसे काम करता है' : 'How it works'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
              Three simple steps to order fresh grocery from your neighborhood.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-4">
              <span className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400">01</span>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'अपनी आवाज़ में बोलें' : 'Speak your grocery list'}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                Tap the microphone and list your ration naturally. Voice Kirana converts spoken words into an organized, editable basket.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-4">
              <span className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400">02</span>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'लाइव कोटेशन तुलना करें' : 'Compare live store quotes'}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                Review stock and prices across verified neighborhood Kiranas. Choose the shop that best fits your preference.
              </p>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 space-y-4">
              <span className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400">03</span>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {lang === 'hi' ? 'बिल कन्फर्मेशन और डिलीवरी' : 'Confirm bill and receive'}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed [text-wrap:pretty]">
                The merchant confirms your final bill. Pay by UPI or Cash on Delivery, and your bag arrives in fifteen minutes.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 7: SOCIAL PROOF (A2 #9) */}
        <section className="px-4 max-w-5xl mx-auto space-y-8">
          <div className="text-center max-w-[680px] mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
              {lang === 'hi' ? 'पड़ोसियों और दुकानदारों की राय' : 'What our community says'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
              Real feedback from household buyers and local Kirana partners.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                ★★★★★
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed italic [text-wrap:pretty]">
                &ldquo;My mother does not like typing on smartphone keyboards. With Voice Kirana, she simply speaks in Hindi and Gupta Ji packs her exact order in 15 minutes.&rdquo;
              </p>
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Priya Verma</p>
                <p className="text-xs text-zinc-500">Resident · Lajpat Nagar II, New Delhi</p>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-1 text-amber-500 text-sm">
                ★★★★★
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed italic [text-wrap:pretty]">
                &ldquo;Earlier we lost orders to dark store apps. Now neighborhood families send voice lists directly to my tablet, and our monthly sales have grown by 30 percent.&rdquo;
              </p>
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Ramesh Gupta</p>
                <p className="text-xs text-zinc-500">Owner · Gupta Kirana and General Store</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: FAQ (A2 #10) */}
        <section id="faq" className="px-4 max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
              {lang === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently asked questions'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
              Everything you need to know about ordering and partnering.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer gap-4"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <CaretUp weight="bold" className="w-4 h-4 shrink-0 text-zinc-400" />
                    ) : (
                      <CaretDown weight="bold" className="w-4 h-4 shrink-0 text-zinc-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-800/80 pt-3 [text-wrap:pretty]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 9: RISK REVERSAL & FINAL CTA (A2 #11, #12) */}
        <section className="px-4 max-w-5xl mx-auto text-center space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181818] p-8 sm:p-12 space-y-6 shadow-sm">
            <div className="space-y-2 max-w-[680px] mx-auto">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight [text-wrap:balance]">
                {lang === 'hi' ? 'आज ही अपनी पहली आवाज़ से ऑर्डर करें' : 'Ready to speak your grocery list?'}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 [text-wrap:pretty]">
                {lang === 'hi'
                  ? 'कोई ऐप डाउनलोड करने की आवश्यकता नहीं है। ब्राउज़र में सीधे बोलकर शुरू करें।'
                  : 'Start in seconds directly in your mobile browser. Experience neighborhood Kirana grocery ordering by voice.'}
              </p>
            </div>

            <div className="pt-2">
              <Link
                to="/buyer/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-base px-6 py-3.5 shadow-sm transition-colors duration-300 cursor-pointer"
              >
                <Microphone weight="bold" className="w-5 h-5" />
                <span>{lang === 'hi' ? 'बोलकर ऑर्डर शुरू करें' : 'Start voice order'}</span>
                <ArrowRight weight="bold" className="w-4 h-4" />
              </Link>
            </div>

            {/* Risk Reversal (A4) */}
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Zero setup fee · No credit card required · Free delivery on your first order
            </p>
          </div>
        </section>
      </main>

      {/* Footer (B10) */}
      <Footer lang={lang} />
    </div>
  );
};
