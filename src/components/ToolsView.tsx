import { useState } from 'react';
import { Ruler, Scale, SquareDashed, Thermometer } from 'lucide-react';
import type { AppSettings, CurrencyCode, UnitCategoryId } from '../types';
import { CURRENCY_META, formatNumber } from '../utils/calc';

interface ToolsViewProps {
  settings: AppSettings;
  onSelectUnitCategory: (category: UnitCategoryId) => void;
  onSaveCurrencyConversion: (params: {
    pkrAmount: number;
    targetCurrency: CurrencyCode;
    convertedAmount: number;
  }) => void;
}

const TARGET_CURRENCIES: CurrencyCode[] = ['USD', 'AED', 'SAR', 'GBP', 'EUR'];

export function ToolsView({
  settings,
  onSelectUnitCategory,
  onSaveCurrencyConversion,
}: ToolsViewProps) {
  const [rawAmount, setRawAmount] = useState('45,000');
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode>('USD');
  const [status, setStatus] = useState<'Ready to save' | 'Saved to Notes'>(
    'Ready to save'
  );

  const numericAmount = parseFloat(rawAmount.replace(/,/g, '')) || 0;
  const rate = CURRENCY_META[targetCurrency]?.pkrRate ?? 278.0;
  const converted = rate > 0 ? numericAmount / rate : 0;
  const formattedConverted = `${targetCurrency} ${converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const isBright = settings.theme === 'bright';

  const unitTools: Array<{
    id: UnitCategoryId;
    title: string;
    subtitle: string;
    Icon: typeof Ruler;
  }> = [
    { id: 'length', title: 'Length', subtitle: 'km, m, cm, ft', Icon: Ruler },
    { id: 'weight', title: 'Weight', subtitle: 'kg, g, lb, oz', Icon: Scale },
    {
      id: 'area',
      title: 'Area',
      subtitle: 'sq ft, sq m, acre',
      Icon: SquareDashed,
    },
    {
      id: 'temperature',
      title: 'Temperature',
      subtitle: '°C, °F, K',
      Icon: Thermometer,
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-5 pb-20 lg:pb-6 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
      {/* Currency Converter Card */}
      <section
        aria-label="Currency converter"
        className="flex flex-col gap-2 lg:col-span-6"
      >
        <div className="flex items-center justify-between px-1">
          <h1 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            Currency converter
          </h1>
          <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary tabular-nums">
            1 {targetCurrency} = Rs {formatNumber(rate, settings.grouping, 2, true)}
          </span>
        </div>

        <article className="bg-surface rounded-[16px] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 border-b border-divider pb-3">
            <div className="flex flex-col gap-1 flex-1 min-w-0">
              <label
                htmlFor="pkr-amount-input"
                className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
              >
                From Pakistani rupee (Rs)
              </label>
              <input
                id="pkr-amount-input"
                type="text"
                inputMode="decimal"
                value={rawAmount}
                onChange={(e) => {
                  setRawAmount(e.target.value);
                  setStatus('Ready to save');
                }}
                aria-label="Amount in Pakistani rupees"
                className="w-full bg-transparent border-0 p-0 font-display text-[22px] leading-[28px] tracking-[-0.2px] font-semibold text-on-surface tabular-nums focus:outline-none focus:ring-0"
              />
            </div>
            <span
              className={`px-3 py-1 rounded-[8px] text-[12px] leading-[16px] tracking-[0.2px] font-medium shrink-0 ${
                isBright
                  ? 'bg-navy text-on-navy'
                  : 'bg-background text-on-surface'
              }`}
            >
              PKR
            </span>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <label
                htmlFor="target-currency-select"
                className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
              >
                Converted total
              </label>
              <p
                id="converted-amount"
                className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-total tabular-nums break-all"
              >
                {formattedConverted}
              </p>
            </div>
            <select
              id="target-currency-select"
              value={targetCurrency}
              onChange={(e) => {
                setTargetCurrency(e.target.value as CurrencyCode);
                setStatus('Ready to save');
              }}
              aria-label="Target currency"
              className="bg-background border border-divider rounded-[8px] px-3 py-2 text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface focus:outline-none focus:border-brand-highlight focus-visible:ring-2 focus-visible:ring-accent shrink-0"
            >
              {TARGET_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <footer className="pt-2 border-t border-divider flex items-center justify-between gap-3">
            <span
              id="conversion-status"
              className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
            >
              {status}
            </span>
            <button
              id="save-conversion-btn"
              type="button"
              onClick={() => {
                onSaveCurrencyConversion({
                  pkrAmount: numericAmount,
                  targetCurrency,
                  convertedAmount: converted,
                });
                setStatus('Saved to Notes');
              }}
              className="bg-accent text-on-accent text-[16px] leading-[24px] font-medium px-4 py-2 rounded-[20px] transition-opacity duration-100 ease-out hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background shrink-0 whitespace-nowrap"
            >
              Save note
            </button>
          </footer>
        </article>
      </section>

      {/* Unit Conversion Options */}
      <section
        aria-label="Unit conversion options"
        className="flex flex-col gap-2 lg:col-span-6"
      >
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            Unit converters
          </h2>
          <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            4 tools
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 items-stretch">
          {unitTools.map(({ id, title, subtitle, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectUnitCategory(id)}
              className="h-full bg-surface hover:bg-surface-pressed rounded-[16px] p-4 flex flex-col justify-between gap-3 text-left transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon
                className="w-6 h-6 text-brand-highlight"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <h3 className="text-[16px] leading-[24px] font-medium text-on-surface">
                  {title}
                </h3>
                <p className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                  {subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
