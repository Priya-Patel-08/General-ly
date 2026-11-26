import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles, Wallet, Volume2, Loader2 } from 'lucide-react';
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
    <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-5 sm:p-6 space-y-5">
      {/* Mode + Speech Language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setBudgetMode(false)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
              !budgetMode ? 'bg-white text-teal-800 shadow-xs' : 'text-stone-600'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Voice List
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBudgetMode(true);
              if (!transcript) onTranscriptChange('Rs 1500 mein mahine ka rashan');
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
              budgetMode ? 'bg-amber-500 text-white shadow-xs' : 'text-stone-600'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="w-4 h-4" /> Budget Rashan
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-stone-500">Mic Lang:</span>
          <button
            type="button"
            onClick={() => setSpeechLang('hi')}
            className={`px-2.5 py-1 rounded-lg font-medium border ${
              speechLang === 'hi' ? 'bg-teal-50 border-teal-600 text-teal-800' : 'border-stone-200 text-stone-600'
            }`}
          >
            हिंदी / Hinglish
          </button>
          <button
            type="button"
            onClick={() => setSpeechLang('en')}
            className={`px-2.5 py-1 rounded-lg font-medium border ${
              speechLang === 'en' ? 'bg-teal-50 border-teal-600 text-teal-800' : 'border-stone-200 text-stone-600'
            }`}
          >
            English (IN)
          </button>
        </div>
      </div>

      {/* Big Accessible Mic Button */}
      <div className="flex flex-col items-center text-center py-2 space-y-3">
        <button
          type="button"
          onClick={toggleMic}
          disabled={transcribing}
          aria-label={listening ? t.listening : t.tapToSpeak}
          className={`w-28 h-28 rounded-full flex items-center justify-center text-white shadow-lg transition active:scale-95 cursor-pointer disabled:opacity-70 ${
            transcribing
              ? 'bg-amber-600'
              : listening
                ? 'bg-rose-600 hover:bg-rose-700 mic-pulse'
                : 'bg-teal-700 hover:bg-teal-800'
          }`}
        >
          {transcribing ? (
            <Loader2 className="w-12 h-12 animate-spin" />
          ) : listening ? (
            <MicOff className="w-12 h-12" />
          ) : (
            <Mic className="w-12 h-12" />
          )}
        </button>
        <div>
          <p className="text-lg font-bold text-stone-900">
            {transcribing
              ? 'Transcribing with local Whisper...'
              : listening
                ? `${t.listening} (${seconds}s)`
                : t.tapToSpeak}
          </p>
          <p className="text-sm text-stone-500 max-w-md">
            {listening && speechMode === 'local-recorder'
              ? 'Recording locally on your mic — tap the red button when done speaking.'
              : t.speakHint}
          </p>
        </div>
      </div>

      {speechError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
          {speechError}
        </div>
      )}

      {/* Live Transcript / Typing Input */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
          {budgetMode ? 'Budget Prompt (₹)' : 'Live Transcript / Text Input'}
        </label>
        <textarea
          rows={3}
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          placeholder={budgetMode ? 'e.g. Rs 1500 mein mahine ka rashan' : t.orTypeList}
          className="w-full rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-base text-stone-900 focus:border-teal-600 focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={loading || !transcript.trim()}
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {budgetMode ? t.budgetModeBtn : t.parseBtn}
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
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              <Wallet className="w-4 h-4" />
              ₹1500 Rashan
            </button>
          )}
        </div>
      </form>

      {/* One-tap Demo Sample Prompts */}
      <div className="pt-1">
        <p className="text-xs font-semibold text-stone-500 mb-2">{t.samplePrompts}</p>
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
              className="text-xs font-medium rounded-full bg-stone-100 hover:bg-teal-50 hover:text-teal-800 border border-stone-200 px-3 py-1.5 transition cursor-pointer"
            >
              ▶ {clip.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
