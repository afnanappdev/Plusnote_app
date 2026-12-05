import { useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import type { AppSettings, CalculationNote } from '../types';
import { formatCurrencyAmount, formatNumber } from '../utils/calc';

interface NoteDetailViewProps {
  note: CalculationNote;
  settings: AppSettings;
  onBack: () => void;
  onUpdateTitle: (noteId: string, newTitle: string) => void;
  onUpdateLineItemLabel: (
    noteId: string,
    lineItemId: string,
    newLabel: string
  ) => void;
  onDeleteNote: (noteId: string) => void;
  onEditInCalculator: (note: CalculationNote) => void;
}

export function NoteDetailView({
  note,
  settings,
  onBack,
  onUpdateTitle,
  onUpdateLineItemLabel,
  onDeleteNote,
  onEditInCalculator,
}: NoteDetailViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const noteCurrency = note.currencyCode ?? settings.currency;
  const totalDisplay =
    note.customTotalDisplay ??
    formatCurrencyAmount(
      note.total,
      noteCurrency,
      settings.grouping,
      settings.precision
    );

  const entryCount = note.lineItems.length;

  const formatEntryAmount = (
    operator: '+' | '-' | '*' | '/',
    amount: number,
    rawToken?: string
  ) => {
    const opLabel =
      operator === '*' ? '×' : operator === '/' ? '÷' : operator === '-' ? '−' : '+';
    if (rawToken) {
      return `${opLabel} ${rawToken}`;
    }
    if (operator === '*' || operator === '/') {
      return `${opLabel} ${formatNumber(amount, settings.grouping, settings.precision)}`;
    }
    return `${opLabel} ${formatCurrencyAmount(
      amount,
      noteCurrency,
      settings.grouping,
      settings.precision
    )}`;
  };

  return (
    <div className="flex-1 flex flex-col gap-5 pb-20 lg:pb-6">
      {/* Contextual Detail Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Saved Notes"
            className="w-10 h-10 -ml-2 rounded-full inline-flex items-center justify-center text-on-surface hover:bg-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>
          <span className="font-display text-[22px] leading-[28px] tracking-[-0.2px] font-semibold text-on-background">
            Note detail
          </span>
        </div>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete note"
            className="w-10 h-10 -mr-2 rounded-full inline-flex items-center justify-center text-on-surface-secondary hover:text-error hover:bg-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Trash2 className="w-[22px] h-[22px]" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1.5 rounded-[12px] text-[12px] font-medium bg-surface text-on-surface-secondary hover:bg-surface-pressed transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDeleteNote(note.id)}
              className="px-3 py-1.5 rounded-[12px] text-[12px] font-medium bg-error text-on-error hover:opacity-90 transition-opacity"
            >
              Delete
            </button>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:items-start">
        {/* Note Summary Card */}
        <section aria-label="Note summary" className="lg:col-span-5">
          <article className="bg-surface rounded-[16px] p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2 border-b border-divider pb-3">
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <label
                  htmlFor="detail-title-input"
                  className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
                >
                  Note title
                </label>
                <input
                  id="detail-title-input"
                  type="text"
                  value={note.title}
                  onChange={(e) => onUpdateTitle(note.id, e.target.value)}
                  aria-label="Edit note title"
                  className="w-full bg-transparent border-0 p-0 text-[16px] leading-[24px] font-medium text-on-surface focus:outline-none focus:ring-0"
                />
              </div>
              <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary shrink-0">
                {note.timestampLabel}
              </span>
            </header>

            <div className="flex items-baseline justify-between gap-3 pt-1">
              <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                Total ({entryCount} {entryCount === 1 ? 'entry' : 'entries'})
              </span>
              <h1 className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-total tabular-nums text-right">
                {totalDisplay}
              </h1>
            </div>
          </article>
        </section>

        {/* Calculation Breakdown Card */}
        <section
          aria-label="Calculation breakdown"
          className="flex flex-col gap-2 lg:col-span-7"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
              Line items
            </h2>
            <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
              {noteCurrency}
            </span>
          </div>

          <article className="bg-surface rounded-[16px] flex flex-col divide-y divide-divider">
            {note.lineItems.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) =>
                      onUpdateLineItemLabel(note.id, item.id, e.target.value)
                    }
                    aria-label={`Label for entry ${idx + 1}`}
                    className="w-full bg-transparent border-0 p-0 text-[16px] leading-[24px] text-on-surface focus:outline-none focus:ring-0"
                  />
                  <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                    Entry {idx + 1}
                  </span>
                </div>
                <span className="text-[16px] leading-[24px] font-medium text-on-surface tabular-nums shrink-0">
                  {formatEntryAmount(item.operator, item.amount, item.rawToken)}
                </span>
              </div>
            ))}

            <footer className="p-4 flex items-center justify-between gap-3">
              <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
                {entryCount} {entryCount === 1 ? 'entry' : 'entries'} · Auto-saved
              </span>
              <button
                id="open-in-calc-btn"
                type="button"
                onClick={() => onEditInCalculator(note)}
                className="bg-accent text-on-accent text-[16px] leading-[24px] font-medium px-4 py-2 rounded-[20px] transition-opacity duration-100 ease-out hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background shrink-0 whitespace-nowrap"
              >
                Edit in Calculator
              </button>
            </footer>
          </article>
        </section>
      </div>
    </div>
  );
}
