import React, { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import type { UiLanguage } from '../i18n/translations';

interface Props {
  lang: UiLanguage;
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  accent?: 'buyer' | 'shopkeeper';
}

const PRESET_PINS = [
  { label: 'Lajpat Nagar II', lat: 28.5677, lng: 77.2433 },
  { label: 'Amar Colony', lat: 28.5615, lng: 77.2495 },
  { label: 'East of Kailash', lat: 28.5562, lng: 77.2512 },
];

export const LocationPinPicker: React.FC<Props> = ({ lang, lat, lng, onChange, accent = 'buyer' }) => {
  const [locStatus, setLocStatus] = useState<string | null>(null);

  const detectGps = () => {
    if (!navigator.geolocation) {
      setLocStatus(lang === 'hi' ? 'GPS उपलब्ध नहीं है, पिन चुनें।' : 'GPS unavailable, pick a pin below.');
      return;
    }
    setLocStatus(lang === 'hi' ? 'लोकेशन खोजी जा रही है...' : 'Detecting GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(4));
        const nextLng = Number(pos.coords.longitude.toFixed(4));
        onChange(nextLat, nextLng);
        setLocStatus(`Pinned: ${nextLat}, ${nextLng}`);
      },
      () => {
        setLocStatus(lang === 'hi' ? 'लोकेशन अनुमति नहीं मिली।' : 'Location permission declined — select a preset pin.');
      }
    );
  };

  const btnCls =
    accent === 'shopkeeper'
      ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
      : 'border-teal-300 bg-teal-50 text-teal-800 hover:bg-teal-100';

  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-stone-700 inline-flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-rose-600" />
          {lang === 'hi' ? 'लोकेशन पिन' : 'Location Pin'}: {lat.toFixed(4)}, {lng.toFixed(4)}
        </span>
        <button
          type="button"
          onClick={detectGps}
          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${btnCls}`}
        >
          <Navigation className="w-3.5 h-3.5" /> {lang === 'hi' ? 'मेरी GPS लोकेशन' : 'Use GPS Pin'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESET_PINS.map((pin) => (
          <button
            key={pin.label}
            type="button"
            onClick={() => {
              onChange(pin.lat, pin.lng);
              setLocStatus(`Pinned to ${pin.label}`);
            }}
            className={`text-xs rounded-lg px-2.5 py-1 border font-medium cursor-pointer ${
              Math.abs(lat - pin.lat) < 0.001 && Math.abs(lng - pin.lng) < 0.001
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            📍 {pin.label}
          </button>
        ))}
      </div>

      {locStatus && <p className="text-[11px] font-medium text-stone-600">{locStatus}</p>}
    </div>
  );
};
