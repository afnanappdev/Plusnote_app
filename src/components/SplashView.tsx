import { useState } from 'react';
import type { CurrencyCode, ThemeMode } from '../types';

interface SplashViewProps {
  theme: ThemeMode;
  currency: CurrencyCode;
  onContinue: () => void;
}

const SPLASH_ICON_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCxJQR4V11Tt7WTDAqLvBjSsvxZGpHnaGV438a_8MFBq-tX280Kos9UyWkJL9WMuF4AvcEXnDS4GPmoO0_f0iant_Otk7qeJgJTSAYCE4KOH4LIrx25eOxWqp6rQ3bOwx-4mgAfOg9n5-iQuKz8HL_eHKP4Vv2ogsktApptSmXmYgZSdqOG4VgAuTVY1Z5H15-T3m-91PibupazFlD2OAbPjvuxvlLWaPNMHhVSlmyZ4-JoJMOAY81qqhs';

export function SplashView({ theme, currency, onContinue }: SplashViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main
      onClick={onContinue}
      className="min-h-screen w-full bg-background text-on-background px-4 py-8 flex flex-col items-center justify-between cursor-pointer select-none"
    >
      <div aria-hidden="true" className="h-6" />

      {/* Center Brand Lockup */}
      <section
        aria-label="Plusnote brand"
        className="flex flex-col items-center text-center gap-4"
      >
        <div
          className={`w-28 h-28 rounded-[20px] overflow-hidden ${
            theme === 'bright'
              ? 'bg-on-background'
              : 'bg-background border border-divider'
          }`}
        >
          {!imgFailed ? (
            <img
              src={SPLASH_ICON_URL}
              alt="Plusnote app icon"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <svg
              viewBox="0 0 112 112"
              className="w-full h-full"
              aria-label="Plusnote app icon"
            >
              <rect width="112" height="112" rx="20" fill="#14213D" />
              <rect x="22" y="22" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="46" y="22" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="70" y="22" width="20" height="20" rx="6" fill="#FCA311" />
              <rect x="22" y="46" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="46" y="46" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="70" y="46" width="20" height="20" rx="6" fill="#FCA311" />
              <rect x="22" y="70" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="46" y="70" width="20" height="20" rx="6" fill="#FFFFFF" />
              <rect x="70" y="70" width="20" height="20" rx="6" fill="#FCA311" />
            </svg>
          )}
        </div>

        <div className="flex flex-col items-center gap-1">
          <h1 className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-on-background">
            Plusnote
          </h1>
          <p className="text-[16px] leading-[24px] text-on-surface-secondary">
            Named, searchable calculations
          </p>
        </div>

        <div aria-hidden="true" className="w-12 h-1 rounded-full bg-accent" />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onContinue();
          }}
          className="mt-2 px-5 py-2 rounded-[20px] bg-accent text-on-accent text-[14px] font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background"
        >
          Open Calculator
        </button>
      </section>

      {/* Bottom Metadata */}
      <footer className="flex flex-col items-center gap-1">
        <span
          className={`text-[12px] leading-[16px] tracking-[0.2px] font-medium ${
            theme === 'bright' ? 'text-navy' : 'text-on-surface-secondary'
          }`}
        >
          {currency} · Offline ready
        </span>
      </footer>
    </main>
  );
}
