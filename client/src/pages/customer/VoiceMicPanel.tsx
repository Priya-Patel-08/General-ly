import React, { useEffect, useRef, useState } from 'react';
import {
  Microphone,
  MicrophoneSlash,
  Sparkle,
  Wallet,
  Waveform,
  CircleNotch,
} from '@phosphor-icons/react';
import { createSpeechController } from '../../lib/speech';
import { TRANSLATIONS, type UiLanguage } from '../../i18n/translations';

interface Props {
  lang: UiLanguage;
  transcript: string;
  onTranscriptChange: (val: string) => void;
  onParseTranscript: (text: string) => Promise<void>;
  onBuildBudgetPlan: (prompt: string) => Promise<void>;
  loading: boolean;
}

const SAMPLE_CLIPS = [
  {
    label: 'Hinglish Weekly',
    text: '2 kilo aata, 1 litre tel, paanch sau gram cheeni aur 6 ande chahiye',
  },
  {
    label: 'हिंदी चाय-नाश्ता',
    text: 'एक लीटर दूध, 2 पैकेट ब्रेड, 250 ग्राम चाय पत्ती और 100 ग्राम मक्खन',
  },
  {
    label: 'Branded List',
    text: 'Ek packet Tata namak, aadha kilo toor dal, 2 packet Maggi aur 1 kilo Surf Excel',
  },
];

export const VoiceMicPanel: React.FC<Props> = ({
  lang,
  transcript,
  onTranscriptChange,
  onParseTranscript,
  onBuildBudgetPlan,
  loading,
}) => {
  const t = TRANSLATIONS[lang];
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'listening' | 'transcribing'>('idle');
  const [speechMode, setSpeechMode] = useState<'web-speech' | 'local-recorder'>('web-speech');
  const [seconds, setSeconds] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [speechLang, setSpeechLang] = useState<'hi' | 'en'>(lang);
  const [budgetMode, setBudgetMode] = useState(false);
  const speechRef = useRef(createSpeechController());

  useEffect(() => {
    if (speechStatus !== 'listening') {
      setSeconds(0);
      return;
    }
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [speechStatus]);

  const triggerParseForText = (text: string) => {
    if (!text.trim()) return;
    if (
      budgetMode ||
      (/\b(rs|inr|₹|budget|mein|rashan)\b/i.test(text) &&
        /\d{3,5}/.test(text) &&
        !/\b(kilo|kg|gram|litre|packet)\b/i.test(text))
    ) {
      void onBuildBudgetPlan(text.trim());
    } else {
      void onParseTranscript(text.trim());
    }
  };

  const toggleMic = () => {
    setSpeechError(null);
    if (speechStatus === 'listening') {
      speechRef.current.stop();
      if (speechMode === 'web-speech' && transcript.trim()) {
        triggerParseForText(transcript.trim());
      }
      return;
    }
    if (speechStatus === 'transcribing') return;

    speechRef.current.start(speechLang, {
      onModeChange: (mode) => setSpeechMode(mode),
      onStatus: (status) => setSpeechStatus(status),
      onTranscript: (liveText, isFinal) => {
        onTranscriptChange(liveText);
        if (isFinal && speechMode === 'local-recorder') {
          triggerParseForText(liveText);
        }
      },
      onError: (err) => setSpeechError(err),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerParseForText(transcript);
  };

  const listening = speechStatus === 'listening';
  const transcribing = speechStatus === 'transcribing';

  return (
    <div className="bg-[#FAF6F0] dark:bg-[#22160F] rounded-3xl shadow-[0_12px_36px_rgba(122,76,46,0.08)] border border-[#DFCEBF] dark:border-[#3D281E] p-5 sm:p-7 space-y-6 font-['Geist',sans-serif] transition-colors">
      {/* Mode + Speech Language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-[#EDE2D7] dark:bg-[#1A100B] p-1 border border-[#DFCEBF]/50 dark:border-[#3D281E]">
          <button
            type="button"
            onClick={() => setBudgetMode(false)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              !budgetMode
                ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                : 'text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Waveform weight="bold" className="w-3.5 h-3.5" /> Voice list
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBudgetMode(true);
              if (!transcript) onTranscriptChange('Rs 1500 mein mahine ka rashan');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              budgetMode
                ? 'bg-[#7A4C2E] dark:bg-[#C68A5E] text-white dark:text-[#140C07] shadow-xs'
                : 'text-[#765C4B] dark:text-[#B8A495] hover:text-[#231710] dark:hover:text-[#FAF4EE]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Wallet weight="bold" className="w-3.5 h-3.5" /> Budget rashan
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-[#765C4B] dark:text-[#B8A495] font-medium">Mic:</span>
          <button
            type="button"
            onClick={() => setSpeechLang('hi')}
            className={`px-2.5 py-1 rounded-xl font-semibold border transition-colors cursor-pointer ${
              speechLang === 'hi'
                ? 'bg-[#F1E3D7] dark:bg-[#382317] border-[#DFCEBF] dark:border-[#523524] text-[#663B1E] dark:text-[#E6B58F]'
                : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
            }`}
          >
            हिंदी / Hinglish
          </button>
          <button
            type="button"
            onClick={() => setSpeechLang('en')}
            className={`px-2.5 py-1 rounded-xl font-semibold border transition-colors cursor-pointer ${
              speechLang === 'en'
                ? 'bg-[#F1E3D7] dark:bg-[#382317] border-[#DFCEBF] dark:border-[#523524] text-[#663B1E] dark:text-[#E6B58F]'
                : 'border-[#DFCEBF] dark:border-[#3D281E] text-[#765C4B] dark:text-[#B8A495]'
            }`}
          >
            English (IN)
          </button>
        </div>
      </div>

      {/* Prominent Circular Mic Button (Picture 1 style with Acoustic Pulsing Rings) */}
      <div className="flex flex-col items-center text-center py-2 space-y-4">
        <div className="relative">
          <button
            type="button"
            onClick={toggleMic}
            disabled={transcribing}
            aria-label={listening ? t.listening : t.tapToSpeak}
            className={`w-28 h-28 rounded-full flex items-center justify-center text-white dark:text-[#140C07] shadow-[0_12px_32px_rgba(122,76,46,0.35)] dark:shadow-[0_12px_32px_rgba(198,138,94,0.35)] transition-all active:scale-95 cursor-pointer disabled:opacity-70 relative z-10 ${
              transcribing
                ? 'bg-amber-600 text-white'
                : listening
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F]'
            }`}
          >
            {transcribing ? (
              <CircleNotch weight="bold" className="w-12 h-12 animate-spin" />
            ) : listening ? (
              <MicrophoneSlash weight="fill" className="w-12 h-12" />
            ) : (
              <Microphone weight="fill" className="w-12 h-12" />
            )}
          </button>

          {/* Animated acoustic radar wave ripples when listening */}
          {listening && (
            <>
              <div className="absolute inset-0 rounded-full border-4 border-rose-500 acoustic-ring-1 pointer-events-none" />
              <div className="absolute inset-0 rounded-full border-4 border-rose-500 acoustic-ring-2 pointer-events-none" />
            </>
          )}

          {!listening && !transcribing && (
            <div className="absolute inset-0 rounded-full border-2 border-[#7A4C2E]/40 dark:border-[#C68A5E]/40 acoustic-ring-1 pointer-events-none" />
          )}
        </div>

        <div className="space-y-1">
          <p className="text-xl font-bold text-[#231710] dark:text-[#FAF4EE]">
            {transcribing
              ? 'Transcribing with local Whisper...'
              : listening
              ? `${t.listening} (${seconds}s)`
              : t.tapToSpeak}
          </p>
          <p className="text-xs sm:text-sm text-[#765C4B] dark:text-[#B8A495] max-w-md mx-auto [text-wrap:pretty]">
            {listening && speechMode === 'local-recorder'
              ? 'Recording locally on your mic. Tap the red button when done speaking'
              : t.speakHint}
          </p>

          {/* Soundwave bars indicator when listening */}
          {listening && (
            <div className="flex items-center justify-center gap-1 h-5 pt-1">
              <div className="w-1 bg-rose-500 rounded-full animate-wave-1" />
              <div className="w-1 bg-rose-500 rounded-full animate-wave-2" />
              <div className="w-1 bg-rose-500 rounded-full animate-wave-3" />
              <div className="w-1 bg-rose-500 rounded-full animate-wave-4" />
              <div className="w-1 bg-rose-500 rounded-full animate-wave-2" />
              <div className="w-1 bg-rose-500 rounded-full animate-wave-1" />
            </div>
          )}
        </div>
      </div>

      {speechError && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-4 py-3 text-xs font-semibold text-amber-900 dark:text-amber-200">
          {speechError}
        </div>
      )}

      {/* Live Transcript / Typing Input */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#765C4B] dark:text-[#B8A495]">
          {budgetMode ? 'Budget prompt in rupees' : 'Live transcript or type grocery list'}
        </label>
        <textarea
          rows={3}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder={budgetMode ? 'e.g. Rs 1500 mein mahine ka rashan' : t.orTypeList}
          className="w-full rounded-2xl border border-[#DFCEBF] dark:border-[#3D281E] bg-[#F5ECE5] dark:bg-[#1A100B] px-4 py-3 text-sm font-medium text-[#231710] dark:text-[#FAF4EE] focus:border-[#7A4C2E] dark:focus:border-[#C68A5E] focus:bg-[#FAF6F0] dark:focus:bg-[#22160F] focus:outline-none transition-colors"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={loading || !transcript.trim()}
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7A4C2E] hover:bg-[#663C21] dark:bg-[#C68A5E] dark:hover:bg-[#B87B4F] px-5 py-3.5 text-sm font-bold text-white dark:text-[#140C07] shadow-[0_4px_16px_rgba(122,76,46,0.3)] disabled:opacity-50 cursor-pointer transition-all"
          >
            {loading ? (
              <CircleNotch weight="bold" className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkle weight="bold" className="w-5 h-5" />
            )}
            <span>{budgetMode ? t.budgetModeBtn : t.parseBtn}</span>
          </button>

          {!budgetMode && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                const p =
                  transcript.trim() && /\d{3,5}/.test(transcript)
                    ? transcript.trim()
                    : 'Rs 1500 mein mahine ka rashan';
                onTranscriptChange(p);
                onBuildBudgetPlan(p);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DFCEBF] dark:border-[#523524] bg-[#F1E3D7] dark:bg-[#382317] px-4 py-3.5 text-xs font-bold text-[#663B1E] dark:text-[#E6B58F] hover:bg-[#E8D6C6] dark:hover:bg-[#472D1E] cursor-pointer transition-colors"
            >
              <Wallet weight="bold" className="w-4 h-4" />
              <span>₹1500 rashan</span>
            </button>
          )}
        </div>
      </form>

      {/* One-tap Demo Sample Prompts */}
      <div className="pt-1">
        <p className="text-xs font-semibold text-[#765C4B] dark:text-[#B8A495] mb-2">{t.samplePrompts}</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_CLIPS.map((clip) => (
            <button
              key={clip.label}
              type="button"
              onClick={() => {
                setBudgetMode(false);
                onTranscriptChange(clip.text);
                onParseTranscript(clip.text);
              }}
              className="text-xs font-semibold rounded-xl bg-[#EDE2D7] dark:bg-[#1A100B] hover:bg-[#F1E3D7] dark:hover:bg-[#382317] text-[#765C4B] dark:text-[#B8A495] hover:text-[#7A4C2E] dark:hover:text-[#C68A5E] border border-[#DFCEBF] dark:border-[#3D281E] px-3 py-1.5 transition-colors cursor-pointer"
            >
              🎙️ {clip.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
