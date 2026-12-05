import { useEffect, useState } from 'react';
import { BookmarkPlus, Delete } from 'lucide-react';
import type { AppSettings, CalculationNote } from '../types';
import {
  evaluateExpression,
  formatCurrencyAmount,
  formatDisplayExpression,
} from '../utils/calc';

interface CalculatorViewProps {
  title: string;
  expression: string;
  dateLabel: string;
  saveStatus: string;
  settings: AppSettings;
  recentNotes: CalculationNote[];
  onTitleChange: (title: string) => void;
  onExpressionChange: (expr: string) => void;
  onEvaluateEqual: () => void;
  onSaveNote: (customTitle?: string) => void;
  onOpenNote: (noteId: string) => void;
  onViewAllNotes: () => void;
}

export function CalculatorView({
  title,
  expression,
  dateLabel,
  saveStatus,
  settings,
  recentNotes,
  onTitleChange,
  onExpressionChange,
  onEvaluateEqual,
  onSaveNote,
  onOpenNote,
  onViewAllNotes,
}: CalculatorViewProps) {
  const [showTitlePrompt, setShowTitlePrompt] = useState(false);
  const [promptTitle, setPromptTitle] = useState('');

  const total = evaluateExpression(expression);
  const displayExpr = expression
    ? formatDisplayExpression(expression, settings.grouping)
    : '0';
  const displayTotal = formatCurrencyAmount(
    total,
    settings.currency,
    settings.grouping,
    settings.precision
  );

  const triggerFeedback = () => {
    if (settings.keyTapFeedback && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(8);
    }
  };

  const handleKey = (key: string) => {
    triggerFeedback();
    if (key === 'clear') {
      if (
        settings.promptForTitleOnClear &&
        expression.trim() !== '' &&
        saveStatus === 'Unsaved changes'
      ) {
        setPromptTitle(title.trim() || 'Untitled note');
        setShowTitlePrompt(true);
        return;
      }
      onExpressionChange('');
      return;
    }

    if (key === 'backspace') {
      onExpressionChange(expression.slice(0, -1));
      return;
    }

    if (key === '=') {
      onEvaluateEqual();
      return;
    }

    if (['+', '-', '*', '/', '%'].includes(key)) {
      if (expression && !/[+\-*/]$/.test(expression)) {
        if (key === '%' && expression.endsWith('%')) return;
        onExpressionChange(expression + key);
      }
      return;
    }

    if (key === '.') {
      const segments = expression.split(/[+\-*/%]/);
      const lastSeg = segments[segments.length - 1] ?? '';
      if (lastSeg.includes('.')) return;
      onExpressionChange(expression + (lastSeg === '' ? '0.' : '.'));
      return;
    }

    if (key === '00' && (!expression || /[+\-*/%]$/.test(expression))) {
      onExpressionChange(expression + '0');
      return;
    }

    onExpressionChange(expression + key);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (showTitlePrompt) return;

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKey(e.key);
      } else if (['+', '-', '*', '/', '%', '.'].includes(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleKey('=');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('backspace');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleKey('clear');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isBright = settings.theme === 'bright';

  const secondaryUtilityClass = isBright
    ? 'bg-navy text-on-navy hover:opacity-90 active:opacity-80'
    : 'bg-surface text-on-surface-secondary hover:bg-surface-pressed active:bg-surface-pressed';

  const mathOperatorClass = isBright
    ? 'bg-navy text-on-navy hover:opacity-90 active:opacity-80'
    : 'bg-surface text-accent hover:bg-surface-pressed active:bg-surface-pressed';

  const digitClass =
    'bg-surface text-on-surface hover:bg-surface-pressed active:bg-surface-pressed';

  return (
    <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
      {/* Primary Calculator Column */}
      <div className="flex-1 flex flex-col justify-between gap-6 lg:col-span-7 lg:w-full">
        {/* Calculation Note Display Card */}
        <section aria-label="Active calculation note" className="relative">
          <article className="bg-surface rounded-[16px] p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2 border-b border-divider pb-3">
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <label
                  htmlFor="note-title-input"
                  className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary"
                >
                  Note title
                </label>
                <input
                  id="note-title-input"
                  type="text"
                  value={title}
                  placeholder="Untitled note"
                  onChange={(e) => onTitleChange(e.target.value)}
                  aria-label="Note title"
                  className="w-full bg-transparent border-0 p-0 text-[16px] leading-[24px] font-medium text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:ring-0"
                />
              </div>
              <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary shrink-0">
                {dateLabel}
              </span>
            </header>

            <div className="flex flex-col items-end gap-2 pt-1 pb-4">
              <p
                id="calc-expression"
                className="text-[16px] leading-[24px] text-on-surface-secondary tabular-nums text-right w-full break-words"
              >
                {displayExpr}
              </p>
              <h1
                id="calc-total"
                className="font-display text-[32px] leading-[36px] tracking-[-0.5px] font-bold text-total tabular-nums text-right w-full"
              >
                {displayTotal}
              </h1>
            </div>
          </article>

          {/* Floating Action Button (Save Calculation) */}
          <button
            id="fab-save-note"
            type="button"
            onClick={() => {
              triggerFeedback();
              onSaveNote();
            }}
            aria-label="Save calculation as note"
            className="bg-accent text-on-accent w-14 h-14 rounded-full inline-flex items-center justify-center absolute -bottom-7 right-4 z-10 ring-4 ring-background transition-all duration-100 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background"
          >
            <BookmarkPlus className="w-6 h-6" aria-hidden="true" />
          </button>
        </section>

        {/* Calculator Keypad */}
        <section aria-label="Calculator keypad" className="pt-3 pb-2">
          <div className="grid grid-cols-4 gap-3">
            {/* Row 1 */}
            <button
              type="button"
              onClick={() => handleKey('clear')}
              className={`${secondaryUtilityClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              C
            </button>
            <button
              type="button"
              onClick={() => handleKey('backspace')}
              aria-label="Backspace"
              className={`${secondaryUtilityClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] inline-flex items-center justify-center transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              <Delete className="w-[22px] h-[22px]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleKey('%')}
              className={`${secondaryUtilityClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              %
            </button>
            <button
              type="button"
              onClick={() => handleKey('/')}
              aria-label="Divide"
              className={`${mathOperatorClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              ÷
            </button>

            {/* Row 2 */}
            {['7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKey(digit)}
                className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] tabular-nums transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleKey('*')}
              aria-label="Multiply"
              className={`${mathOperatorClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              ×
            </button>

            {/* Row 3 */}
            {['4', '5', '6'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKey(digit)}
                className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] tabular-nums transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleKey('-')}
              aria-label="Subtract"
              className={`${mathOperatorClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              −
            </button>

            {/* Row 4 */}
            {['1', '2', '3'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleKey(digit)}
                className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] tabular-nums transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleKey('+')}
              aria-label="Add"
              className="bg-accent text-on-accent font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background"
            >
              +
            </button>

            {/* Row 5 */}
            <button
              type="button"
              onClick={() => handleKey('00')}
              className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] tabular-nums transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              00
            </button>
            <button
              type="button"
              onClick={() => handleKey('0')}
              className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] tabular-nums transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleKey('.')}
              className={`${digitClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              .
            </button>
            <button
              type="button"
              onClick={() => handleKey('=')}
              aria-label="Equals"
              className={`${mathOperatorClass} font-display text-[22px] leading-[28px] font-semibold min-h-[60px] rounded-[20px] transition-all duration-100 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
            >
              =
            </button>
          </div>
        </section>
      </div>

      {/* Desktop Side Panel: Quick Access to Recent Saved Notes */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary">
            Recent notes
          </h2>
          <button
            type="button"
            onClick={onViewAllNotes}
            className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-brand-highlight hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[6px] px-1"
          >
            View all ({recentNotes.length})
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {recentNotes.slice(0, 4).map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => onOpenNote(note.id)}
              className="bg-surface hover:bg-surface-pressed rounded-[16px] p-4 flex flex-col gap-2 text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-[16px] leading-[24px] font-medium text-on-surface truncate">
                  {note.title}
                </span>
                <span className="text-[12px] leading-[16px] font-medium text-on-surface-secondary shrink-0">
                  {note.timestampLabel}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 w-full">
                <span className="text-[14px] leading-[20px] text-on-surface-secondary tabular-nums truncate">
                  {formatDisplayExpression(note.expression, settings.grouping)}
                </span>
                <span className="text-[16px] leading-[24px] font-medium text-total tabular-nums shrink-0">
                  {note.customTotalDisplay ??
                    formatCurrencyAmount(
                      note.total,
                      note.currencyCode ?? settings.currency,
                      settings.grouping,
                      settings.precision
                    )}
                </span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Prompt for Note Title on Clear Modal */}
      {showTitlePrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-title-heading"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-surface rounded-[16px] p-5 flex flex-col gap-4 border border-divider">
            <div className="flex flex-col gap-1">
              <h2
                id="prompt-title-heading"
                className="font-display text-[18px] font-semibold text-on-surface"
              >
                Save before clearing?
              </h2>
              <p className="text-[14px] text-on-surface-secondary">
                Name this calculation to keep it in Notes before starting fresh.
              </p>
            </div>
            <input
              type="text"
              value={promptTitle}
              onChange={(e) => setPromptTitle(e.target.value)}
              placeholder="Note title"
              className="w-full bg-background border border-divider rounded-[12px] px-3 py-2.5 text-[15px] text-on-surface focus:outline-none focus:border-accent"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowTitlePrompt(false);
                  onExpressionChange('');
                }}
                className="px-4 py-2 rounded-[12px] text-[14px] font-medium text-on-surface-secondary hover:bg-surface-pressed transition-colors"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveNote(promptTitle.trim() || 'Untitled note');
                  setShowTitlePrompt(false);
                  onExpressionChange('');
                }}
                className="px-4 py-2 rounded-[12px] text-[14px] font-medium bg-accent text-on-accent hover:opacity-90 transition-opacity"
              >
                Save & clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
