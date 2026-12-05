import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type {
  AppSettings,
  CurrencyCode,
  DecimalPrecision,
  NumberGroupingStyle,
  ThemeMode,
} from '../types';
import { CURRENCY_META } from '../utils/calc';

interface SettingsViewProps {
  settings: AppSettings;
  notesCount: number;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onBackupNow: () => void;
  onClearAllNotes: () => void;
  onRestoreSampleNotes: () => void;
  onShowSplash: () => void;
}

function SettingSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`w-12 h-7 rounded-full p-1 flex items-center transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 shrink-0 ${
        checked
          ? 'bg-accent justify-end focus-visible:ring-on-background'
          : 'bg-background justify-start focus-visible:ring-accent'
      }`}
    >
      <span
        className={`w-5 h-5 rounded-full transition-colors ${
          checked ? 'bg-on-accent' : 'bg-on-surface-secondary'
        }`}
      />
    </button>
  );
}

export function SettingsView({
  settings,
  notesCount,
  onUpdateSettings,
  onBackupNow,
  onClearAllNotes,
  onRestoreSampleNotes,
  onShowSplash,
}: SettingsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="flex-1 flex flex-col gap-5 pb-20 lg:pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:items-start">
        {/* Formatting & Currency */}
        <section
          aria-label="Formatting and currency"
          className="flex flex-col gap-2"
        >
          <h1 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary px-1">
            Formatting &amp; currency
          </h1>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="setting-currency"
                  className="text-[16px] leading-[24px] text-on-surface"
                >
                  Default currency
                </label>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Shown on totals and notes
                </span>
              </div>
              <select
                id="setting-currency"
                value={settings.currency}
                onChange={(e) =>
                  onUpdateSettings({ currency: e.target.value as CurrencyCode })
                }
                className="bg-transparent border-0 p-0 text-right text-[16px] leading-[24px] font-medium text-brand-highlight focus:outline-none focus:ring-0 cursor-pointer shrink-0"
              >
                {Object.values(CURRENCY_META).map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    className="bg-background text-on-background"
                  >
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="setting-grouping"
                  className="text-[16px] leading-[24px] text-on-surface"
                >
                  Number grouping
                </label>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Comma separator style
                </span>
              </div>
              <select
                id="setting-grouping"
                value={settings.grouping}
                onChange={(e) =>
                  onUpdateSettings({
                    grouping: e.target.value as NumberGroupingStyle,
                  })
                }
                className="bg-transparent border-0 p-0 text-right text-[16px] leading-[24px] font-medium text-on-surface tabular-nums focus:outline-none focus:ring-0 cursor-pointer shrink-0"
              >
                <option
                  value="international"
                  className="bg-background text-on-background"
                >
                  1,234,567
                </option>
                <option
                  value="south_asian"
                  className="bg-background text-on-background"
                >
                  12,34,567
                </option>
                <option value="space" className="bg-background text-on-background">
                  1 234 567
                </option>
              </select>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="setting-precision"
                  className="text-[16px] leading-[24px] text-on-surface"
                >
                  Decimal precision
                </label>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Rounding for division and tax
                </span>
              </div>
              <select
                id="setting-precision"
                value={settings.precision}
                onChange={(e) =>
                  onUpdateSettings({
                    precision: Number(e.target.value) as DecimalPrecision,
                  })
                }
                className="bg-transparent border-0 p-0 text-right text-[16px] leading-[24px] font-medium text-on-surface focus:outline-none focus:ring-0 cursor-pointer shrink-0"
              >
                <option value={0} className="bg-background text-on-background">
                  0 digits
                </option>
                <option value={2} className="bg-background text-on-background">
                  2 digits
                </option>
                <option value={4} className="bg-background text-on-background">
                  4 digits
                </option>
              </select>
            </div>
          </article>
        </section>

        {/* Calculator & Notes Behavior */}
        <section
          aria-label="Calculator and notes behavior"
          className="flex flex-col gap-2"
        >
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary px-1">
            Calculator &amp; notes
          </h2>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Auto-save calculations
                </span>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Save every total to Notes
                </span>
              </div>
              <SettingSwitch
                checked={settings.autoSave}
                label="Auto-save calculations"
                onToggle={() =>
                  onUpdateSettings({ autoSave: !settings.autoSave })
                }
              />
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Key tap feedback
                </span>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Light vibration on key press
                </span>
              </div>
              <SettingSwitch
                checked={settings.keyTapFeedback}
                label="Key tap feedback"
                onToggle={() =>
                  onUpdateSettings({ keyTapFeedback: !settings.keyTapFeedback })
                }
              />
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Prompt for note title
                </span>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Ask to name note on clear
                </span>
              </div>
              <SettingSwitch
                checked={settings.promptForTitleOnClear}
                label="Prompt for note title"
                onToggle={() =>
                  onUpdateSettings({
                    promptForTitleOnClear: !settings.promptForTitleOnClear,
                  })
                }
              />
            </div>
          </article>
        </section>

        {/* Appearance */}
        <section aria-label="Appearance" className="flex flex-col gap-2">
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary px-1">
            Appearance
          </h2>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Color theme
                </span>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Switch between Dark and Bright
                </span>
              </div>
              <div
                role="group"
                aria-label="Color theme"
                className="flex items-center gap-1 p-1 bg-background rounded-[12px] shrink-0"
              >
                {(['dark', 'bright'] as ThemeMode[]).map((mode) => {
                  const active = settings.theme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateSettings({ theme: mode })}
                      className={`px-3 py-1.5 text-[12px] leading-[16px] font-medium rounded-[8px] transition-colors duration-100 whitespace-nowrap ${
                        active
                          ? 'bg-accent text-on-accent'
                          : 'text-on-surface-secondary hover:text-on-surface'
                      }`}
                    >
                      {mode === 'dark' ? 'Dark' : 'Bright'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Splash screen
                </span>
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Preview launch screen in active theme
                </span>
              </div>
              <button
                type="button"
                onClick={onShowSplash}
                className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-brand-highlight hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px] px-2 py-1 shrink-0 whitespace-nowrap"
              >
                Preview
              </button>
            </div>
          </article>
        </section>

        {/* Data & Backup */}
        <section aria-label="Data and backup" className="flex flex-col gap-2">
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary px-1">
            Data &amp; backup
          </h2>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[16px] leading-[24px] text-on-surface">
                  Local backup
                </span>
                <span
                  id="backup-status"
                  className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
                >
                  {settings.lastBackupLabel}
                </span>
              </div>
              <button
                id="backup-now-btn"
                type="button"
                onClick={onBackupNow}
                className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-brand-highlight hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px] px-2 py-1 shrink-0 whitespace-nowrap"
              >
                Back up now
              </button>
            </div>

            {notesCount > 0 ? (
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[16px] leading-[24px] text-error">
                    Clear all saved notes
                  </span>
                  <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                    Remove every calculation from history
                  </span>
                </div>
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    aria-label="Clear all saved notes"
                    className="w-10 h-10 -mr-2 rounded-full inline-flex items-center justify-center text-error hover:bg-surface-pressed transition-colors shrink-0"
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                ) : (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-3 py-1.5 rounded-[10px] text-[12px] font-medium bg-background text-on-surface-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllNotes();
                        setConfirmClear(false);
                      }}
                      className="px-3 py-1.5 rounded-[10px] text-[12px] font-medium bg-error text-on-error"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[16px] leading-[24px] text-on-surface">
                    Restore sample notes
                  </span>
                  <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                    Load the 5 starter calculations
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onRestoreSampleNotes}
                  className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-brand-highlight hover:opacity-80 transition-opacity px-2 py-1 shrink-0 whitespace-nowrap"
                >
                  Restore
                </button>
              </div>
            )}
          </article>
        </section>
      </div>
    </div>
  );
}
