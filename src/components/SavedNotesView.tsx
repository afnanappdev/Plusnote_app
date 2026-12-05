import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import type { AppSettings, CalculationNote } from '../types';
import {
  formatCurrencyAmount,
  formatDisplayExpression,
} from '../utils/calc';

interface SavedNotesViewProps {
  notes: CalculationNote[];
  settings: AppSettings;
  onSelectNote: (noteId: string) => void;
  onNewCalculation: () => void;
}

export function SavedNotesView({
  notes,
  settings,
  onSelectNote,
  onNewCalculation,
}: SavedNotesViewProps) {
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const clean = query.trim().toLowerCase().replace(/,/g, '');
    if (!clean) return notes;
    return notes.filter((note) => {
      const hay = [
        note.title,
        note.expression,
        String(note.total),
        note.customTotalDisplay ?? '',
        ...note.lineItems.map((li) => `${li.label} ${li.amount}`),
      ]
        .join(' ')
        .toLowerCase()
        .replace(/,/g, '');
      return hay.includes(clean);
    });
  }, [notes, query]);

  return (
    <div className="flex-1 flex flex-col gap-4 pb-20 lg:pb-6">
      {/* Search Bar */}
      <section aria-label="Search saved notes">
        <div className="bg-surface rounded-[16px] px-4 py-3 flex items-center gap-3 border border-divider focus-within:border-brand-highlight transition-colors duration-100">
          <Search
            className="w-5 h-5 text-on-surface-secondary shrink-0"
            aria-hidden="true"
          />
          <input
            id="notes-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes or amounts"
            aria-label="Search saved notes"
            className="w-full bg-transparent border-0 p-0 text-[16px] leading-[24px] text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:ring-0"
          />
        </div>
      </section>

      {/* Notes List */}
      <section aria-label="Saved calculation notes" className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h1 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            Recent calculations
          </h1>
          <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            {settings.currency}
          </span>
        </div>

        {filteredNotes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredNotes.map((note) => {
              const totalText =
                note.customTotalDisplay ??
                formatCurrencyAmount(
                  note.total,
                  note.currencyCode ?? settings.currency,
                  settings.grouping,
                  settings.precision
                );

              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => onSelectNote(note.id)}
                  className="bg-surface hover:bg-surface-pressed rounded-[16px] p-4 flex flex-col gap-2 text-left transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <header className="flex items-center justify-between gap-2 w-full">
                    <h2 className="text-[16px] leading-[24px] font-medium text-on-surface truncate">
                      {note.title}
                    </h2>
                    <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary shrink-0">
                      {note.timestampLabel}
                    </span>
                  </header>
                  <div className="flex items-baseline justify-between gap-3 w-full">
                    <p className="text-[16px] leading-[24px] text-on-surface-secondary tabular-nums truncate">
                      {note.customTotalDisplay
                        ? note.expression
                        : formatDisplayExpression(
                            note.expression,
                            settings.grouping
                          )}
                    </p>
                    <span className="text-[16px] leading-[24px] font-medium text-total tabular-nums shrink-0">
                      {totalText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="bg-surface rounded-[16px] p-6 text-center flex flex-col items-center gap-2">
            <SearchX
              className="w-7 h-7 text-on-surface-secondary"
              aria-hidden="true"
            />
            <p className="text-[16px] leading-[24px] text-on-surface">
              {notes.length === 0 ? 'No saved notes yet' : 'No matching notes'}
            </p>
            <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
              {notes.length === 0
                ? 'Start a new calculation to save it here'
                : 'Try another title or amount'}
            </span>
            {notes.length === 0 && (
              <button
                type="button"
                onClick={onNewCalculation}
                className="mt-2 bg-accent text-on-accent text-[14px] font-medium px-4 py-2 rounded-[20px] hover:opacity-90 transition-opacity"
              >
                New calculation
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
