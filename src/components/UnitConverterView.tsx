import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpDown } from 'lucide-react';
import type { AppSettings, UnitCategoryId } from '../types';
import { UNIT_CATEGORIES } from '../utils/converters';

interface UnitConverterViewProps {
  category: UnitCategoryId;
  settings: AppSettings;
  onBack: () => void;
  onSaveUnitConversion: (params: {
    categoryTitle: string;
    inputValue: number;
    fromShort: string;
    outputValue: number;
    toShort: string;
  }) => void;
}

export function UnitConverterView({
  category,
  settings,
  onBack,
  onSaveUnitConversion,
}: UnitConverterViewProps) {
  const config = UNIT_CATEGORIES[category];
  const [rawInput, setRawInput] = useState(config.defaultValue);
  const [fromUnit, setFromUnit] = useState(config.defaultFrom);
  const [toUnit, setToUnit] = useState(config.defaultTo);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setRawInput(config.defaultValue);
    setFromUnit(config.defaultFrom);
    setToUnit(config.defaultTo);
    setSavedNotice(false);
  }, [category, config]);

  const numericValue = parseFloat(rawInput.replace(/,/g, '')) || 0;
  const convertedValue = config.convert(numericValue, fromUnit, toUnit);
  const toUnitMeta = config.units.find((u) => u.id === toUnit) ?? config.units[0];
  const fromUnitMeta =
    config.units.find((u) => u.id === fromUnit) ?? config.units[0];

  const fmt = (n: number) =>
    n.toLocaleString('en-US', {
      maximumFractionDigits: settings.precision,
    });

  const ratioLabel = savedNotice
    ? 'Saved to Notes'
    : config.describeRatio(fromUnit, toUnit);

  return (
    <div className="flex-1 flex flex-col gap-5 pb-20 lg:pb-6">
      {/* Contextual Detail Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Tools"
            className="w-10 h-10 -ml-2 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>
          <span className="font-display text-[22px] leading-[28px] tracking-[-0.2px] font-semibold text-on-background">
            {config.title}
          </span>
        </div>

        <button
          id="swap-units-btn"
          type="button"
          onClick={() => {
            setFromUnit(toUnit);
            setToUnit(fromUnit);
            setSavedNotice(false);
          }}
          aria-label="Swap units"
          className="w-10 h-10 -mr-2 rounded-full inline-flex items-center justify-center text-brand-highlight hover:bg-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowUpDown className="w-[22px] h-[22px]" aria-hidden="true" />
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-start">
        {/* Converter Card */}
        <section aria-label={config.title} className="lg:col-span-7">
          <article className="bg-surface rounded-[16px] p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3 border-b border-divider pb-3">
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <label
                  htmlFor="unit-input"
                  className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
                >
                  From value
                </label>
                <input
                  id="unit-input"
                  type="text"
                  inputMode="decimal"
                  value={rawInput}
                  onChange={(e) => {
                    setRawInput(e.target.value);
                    setSavedNotice(false);
                  }}
                  aria-label="Input value"
                  className="w-full bg-transparent border-0 p-0 font-display text-[22px] leading-[28px] tracking-[-0.2px] font-semibold text-on-surface tabular-nums focus:outline-none focus:ring-0"
                />
              </div>
              <select
                id="from-unit"
                value={fromUnit}
                onChange={(e) => {
                  setFromUnit(e.target.value);
                  setSavedNotice(false);
                }}
                aria-label="From unit"
                className="bg-background border border-divider rounded-[8px] px-3 py-2 text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface focus:outline-none focus:border-brand-highlight focus-visible:ring-2 focus-visible:ring-accent shrink-0"
              >
                {config.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  Converted result
                </span>
                <h1
                  id="unit-output"
                  className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-total tabular-nums break-words"
                >
                  {fmt(convertedValue)} {toUnitMeta.short}
                </h1>
              </div>
              <select
                id="to-unit"
                value={toUnit}
                onChange={(e) => {
                  setToUnit(e.target.value);
                  setSavedNotice(false);
                }}
                aria-label="To unit"
                className="bg-background border border-divider rounded-[8px] px-3 py-2 text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface focus:outline-none focus:border-brand-highlight focus-visible:ring-2 focus-visible:ring-accent shrink-0"
              >
                {config.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <footer className="pt-2 border-t border-divider flex items-center justify-between gap-3">
              <span
                id="unit-save-status"
                className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary tabular-nums"
              >
                {ratioLabel}
              </span>
              <button
                id="save-unit-btn"
                type="button"
                onClick={() => {
                  onSaveUnitConversion({
                    categoryTitle: config.title.replace(' converter', ''),
                    inputValue: numericValue,
                    fromShort: fromUnitMeta.short,
                    outputValue: convertedValue,
                    toShort: toUnitMeta.short,
                  });
                  setSavedNotice(true);
                }}
                className="bg-accent text-on-accent text-[16px] leading-[24px] font-medium px-4 py-2 rounded-[20px] transition-opacity duration-100 ease-out hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background shrink-0 whitespace-nowrap"
              >
                Save note
              </button>
            </footer>
          </article>
        </section>

        {/* Quick Equivalents */}
        <section
          aria-label="Equivalent measurements"
          className="flex flex-col gap-2 lg:col-span-5"
        >
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary px-1">
            Quick equivalents
          </h2>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            {config.units.map((u) => {
              const eqVal = config.convert(numericValue, fromUnit, u.id);
              const cleanLabel = u.label.replace(/\s*\([^)]*\)/, '');
              return (
                <div
                  key={u.id}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <span className="text-[16px] leading-[24px] text-on-surface-secondary">
                    {cleanLabel}
                  </span>
                  <span className="text-[16px] leading-[24px] font-medium text-on-surface tabular-nums">
                    {fmt(eqVal)} {u.short}
                  </span>
                </div>
              );
            })}
          </article>
        </section>
      </div>
    </div>
  );
}
