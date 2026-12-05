import { useEffect, useState } from 'react';
import {
  Calculator as CalculatorIcon,
  FileText,
  Moon,
  Plus,
  Settings as SettingsIcon,
  Sun,
  Wrench,
} from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { CalculatorView } from './components/CalculatorView';
import { NoteDetailView } from './components/NoteDetailView';
import { SavedNotesView } from './components/SavedNotesView';
import { SettingsView } from './components/SettingsView';
import { SplashView } from './components/SplashView';
import { ToolsView } from './components/ToolsView';
import { UnitConverterView } from './components/UnitConverterView';
import { DEFAULT_SETTINGS, SEED_NOTES } from './data/seed';
import type {
  AppSettings,
  AppTab,
  CalculationNote,
  CurrencyCode,
  UnitCategoryId,
} from './types';
import {
  evaluateExpression,
  formatNumber,
  formatTimeStampNow,
  parseLineItemsFromExpression,
} from './utils/calc';

const STORAGE_NOTES_KEY = 'plusnote_notes_v1';
const STORAGE_SETTINGS_KEY = 'plusnote_settings_v1';

function loadInitialNotes(): CalculationNote[] {
  try {
    const raw = localStorage.getItem(STORAGE_NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return SEED_NOTES;
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [notes, setNotes] = useState<CalculationNote[]>(loadInitialNotes);
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);

  const [activeTab, setActiveTab] = useState<AppTab>('calculator');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [selectedUnitCategory, setSelectedUnitCategory] =
    useState<UnitCategoryId | null>(null);
  const [showSplash, setShowSplash] = useState(false);

  // Active Calculator Workspace State (initialized to Note 1 from design)
  const [activeCalcNoteId, setActiveCalcNoteId] = useState<string | null>(
    'note-december-expenses'
  );
  const [calcTitle, setCalcTitle] = useState('December expenses');
  const [calcExpression, setCalcExpression] = useState('25000+12500+7500');
  const [calcDateLabel, setCalcDateLabel] = useState('Today');
  const [calcStatus, setCalcStatus] = useState('Saved to Notes');

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist notes and settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const upsertCalculatorNote = (
    overrideTitle?: string,
    overrideExpr?: string
  ): CalculationNote => {
    const finalTitle = (overrideTitle ?? calcTitle).trim() || 'Untitled note';
    const finalExpr = overrideExpr ?? calcExpression;
    const total = evaluateExpression(finalExpr);
    const nowLabel = formatTimeStampNow();
    const existing = activeCalcNoteId
      ? notes.find((n) => n.id === activeCalcNoteId)
      : undefined;

    if (existing) {
      const updated: CalculationNote = {
        ...existing,
        title: finalTitle,
        expression: finalExpr || '0',
        total,
        timestampLabel: nowLabel,
        updatedAt: Date.now(),
        lineItems: parseLineItemsFromExpression(
          finalExpr || '0',
          existing.lineItems
        ),
      };
      setNotes((prev) => [
        updated,
        ...prev.filter((n) => n.id !== existing.id),
      ]);
      setCalcTitle(finalTitle);
      setCalcDateLabel('Today');
      setCalcStatus('Saved to Notes');
      return updated;
    }

    const created: CalculationNote = {
      id: `note-${Date.now()}`,
      title: finalTitle,
      expression: finalExpr || '0',
      total,
      timestampLabel: nowLabel,
      updatedAt: Date.now(),
      lineItems: parseLineItemsFromExpression(finalExpr || '0'),
    };
    setNotes((prev) => [created, ...prev]);
    setActiveCalcNoteId(created.id);
    setCalcTitle(finalTitle);
    setCalcDateLabel('Today');
    setCalcStatus('Saved to Notes');
    return created;
  };

  const handleEvaluateEqual = () => {
    const rawTotal = evaluateExpression(calcExpression);
    const factor = Math.pow(10, settings.precision);
    const rounded = Math.round(rawTotal * factor) / factor;
    const resultExpr = String(rounded);

    if (settings.autoSave && calcExpression.trim() !== '') {
      upsertCalculatorNote(calcTitle, calcExpression);
      setCalcExpression(resultExpr);
    } else {
      setCalcExpression(resultExpr);
      setCalcStatus('Unsaved changes');
    }
  };

  const handleStartNewCalculation = () => {
    setActiveCalcNoteId(null);
    setCalcTitle('');
    setCalcExpression('');
    setCalcDateLabel('Today');
    setCalcStatus('New calculation');
    setSelectedNoteId(null);
    setSelectedUnitCategory(null);
    setActiveTab('calculator');
  };

  const handleEditNoteInCalculator = (note: CalculationNote) => {
    setActiveCalcNoteId(note.id);
    setCalcTitle(note.title);
    setCalcExpression(note.expression);
    setCalcDateLabel(note.timestampLabel);
    setCalcStatus('Saved to Notes');
    setSelectedNoteId(null);
    setActiveTab('calculator');
  };

  const handleOpenNoteDetail = (noteId: string) => {
    setSelectedNoteId(noteId);
    setSelectedUnitCategory(null);
    setActiveTab('notes');
  };

  const handleUpdateNoteTitle = (noteId: string, newTitle: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, title: newTitle } : n))
    );
    if (activeCalcNoteId === noteId) {
      setCalcTitle(newTitle);
    }
  };

  const handleUpdateLineItemLabel = (
    noteId: string,
    lineItemId: string,
    newLabel: string
  ) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              lineItems: n.lineItems.map((li) =>
                li.id === lineItemId ? { ...li, label: newLabel } : li
              ),
            }
          : n
      )
    );
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    if (activeCalcNoteId === noteId) {
      setActiveCalcNoteId(null);
    }
    setSelectedNoteId(null);
  };

  const handleSaveCurrencyConversion = ({
    pkrAmount,
    targetCurrency,
    convertedAmount,
  }: {
    pkrAmount: number;
    targetCurrency: CurrencyCode;
    convertedAmount: number;
  }) => {
    const formattedIn = formatNumber(pkrAmount, settings.grouping, 0);
    const formattedOut = convertedAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const newNote: CalculationNote = {
      id: `note-${Date.now()}`,
      title: `PKR to ${targetCurrency} conversion`,
      expression: `Rs ${formattedIn} → ${targetCurrency}`,
      total: convertedAmount,
      currencyCode: targetCurrency,
      customTotalDisplay: `${targetCurrency} ${formattedOut}`,
      timestampLabel: formatTimeStampNow(),
      updatedAt: Date.now(),
      lineItems: [
        {
          id: 'li-1',
          label: `Pakistani rupee (PKR)`,
          operator: '+',
          amount: pkrAmount,
          rawToken: `Rs ${formattedIn}`,
        },
        {
          id: 'li-2',
          label: `Converted (${targetCurrency})`,
          operator: '+',
          amount: convertedAmount,
          rawToken: `${targetCurrency} ${formattedOut}`,
        },
      ],
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleSaveUnitConversion = ({
    categoryTitle,
    inputValue,
    fromShort,
    outputValue,
    toShort,
  }: {
    categoryTitle: string;
    inputValue: number;
    fromShort: string;
    outputValue: number;
    toShort: string;
  }) => {
    const formattedIn = formatNumber(
      inputValue,
      settings.grouping,
      settings.precision
    );
    const formattedOut = formatNumber(
      outputValue,
      settings.grouping,
      settings.precision
    );
    const newNote: CalculationNote = {
      id: `note-${Date.now()}`,
      title: `${categoryTitle}: ${formattedIn} ${fromShort}`,
      expression: `${formattedIn} ${fromShort} → ${toShort}`,
      total: outputValue,
      customTotalDisplay: `${formattedOut} ${toShort}`,
      timestampLabel: formatTimeStampNow(),
      updatedAt: Date.now(),
      lineItems: [
        {
          id: 'li-1',
          label: `Input (${fromShort})`,
          operator: '+',
          amount: inputValue,
          rawToken: `${formattedIn} ${fromShort}`,
        },
        {
          id: 'li-2',
          label: `Result (${toShort})`,
          operator: '+',
          amount: outputValue,
          rawToken: `${formattedOut} ${toShort}`,
        },
      ],
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleBackupNow = () => {
    const timestamp = `Last saved ${formatTimeStampNow().toLowerCase()}`;
    updateSettings({ lastBackupLabel: timestamp });
    try {
      const blob = new Blob(
        [JSON.stringify({ exportedAt: new Date().toISOString(), notes, settings }, null, 2)],
        { type: 'application/json' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'plusnote-backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore download errors in headless previews
    }
  };

  if (showSplash) {
    return (
      <SplashView
        theme={settings.theme}
        currency={settings.currency}
        onContinue={() => setShowSplash(false)}
      />
    );
  }

  const activeDetailNote =
    activeTab === 'notes' && selectedNoteId
      ? notes.find((n) => n.id === selectedNoteId) ?? null
      : null;

  const isContextualSubscreen =
    Boolean(activeDetailNote) ||
    (activeTab === 'tools' && Boolean(selectedUnitCategory));

  const headerRightLabel = (() => {
    if (activeTab === 'calculator') return calcStatus;
    if (activeTab === 'notes') {
      return notes.length === 1 ? '1 saved note' : `${notes.length} saved notes`;
    }
    if (activeTab === 'tools') return 'Converters';
    return 'Preferences';
  })();

  const isBright = settings.theme === 'bright';

  const navItems: Array<{
    id: AppTab;
    label: string;
    Icon: typeof CalculatorIcon;
  }> = [
    { id: 'calculator', label: 'Calculator', Icon: CalculatorIcon },
    { id: 'notes', label: 'Notes', Icon: FileText },
    { id: 'tools', label: 'Tools', Icon: Wrench },
    { id: 'settings', label: 'Settings', Icon: SettingsIcon },
  ];

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab !== 'notes') setSelectedNoteId(null);
    if (tab !== 'tools') setSelectedUnitCategory(null);
  };

  return (
    <div className="min-h-screen w-full bg-background text-on-background flex flex-col justify-between selection:bg-accent selection:text-on-accent">
      <div className="w-full max-w-md lg:max-w-5xl mx-auto flex-1 flex flex-col justify-between relative">
        {/* Top App Header (hidden on contextual detail sub-screens on mobile, always shown as desktop nav on lg) */}
        <header
          className={`px-4 lg:px-6 pt-4 pb-2 flex items-center justify-between gap-4 ${
            isContextualSubscreen ? 'hidden lg:flex' : 'flex'
          } lg:border-b lg:border-divider lg:pb-4`}
        >
          <BrandMark
            theme={settings.theme}
            onClick={() => handleSelectTab('calculator')}
          />

          {/* Desktop Navigation Tabs (hidden on mobile where bottom tab bar renders) */}
          <nav
            aria-label="Desktop navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {navItems.map(({ id, label }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  className={`text-[15px] font-medium whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? 'border-accent text-on-background'
                      : 'border-transparent text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <span
              id="save-status"
              className="text-[12px] leading-[16px] tracking-[0.2px] font-medium text-on-surface-secondary tabular-nums whitespace-nowrap"
            >
              {headerRightLabel}
            </span>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  theme: settings.theme === 'dark' ? 'bright' : 'dark',
                })
              }
              aria-label={`Switch to ${
                settings.theme === 'dark' ? 'Bright' : 'Dark'
              } theme`}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface-secondary hover:text-on-surface hover:bg-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Main Screen Content */}
        <main
          className={`flex-1 px-4 lg:px-6 ${
            isContextualSubscreen ? 'pt-4 lg:pt-6' : 'pt-2 lg:pt-6'
          } pb-2 flex flex-col`}
        >
          {activeTab === 'calculator' && (
            <CalculatorView
              title={calcTitle}
              expression={calcExpression}
              dateLabel={calcDateLabel}
              saveStatus={calcStatus}
              settings={settings}
              recentNotes={notes}
              onTitleChange={(nextTitle) => {
                setCalcTitle(nextTitle);
                setCalcStatus('Unsaved changes');
              }}
              onExpressionChange={(nextExpr) => {
                setCalcExpression(nextExpr);
                setCalcStatus('Unsaved changes');
              }}
              onEvaluateEqual={handleEvaluateEqual}
              onSaveNote={(customTitle) => {
                upsertCalculatorNote(customTitle);
              }}
              onOpenNote={handleOpenNoteDetail}
              onViewAllNotes={() => handleSelectTab('notes')}
            />
          )}

          {activeTab === 'notes' && !activeDetailNote && (
            <SavedNotesView
              notes={notes}
              settings={settings}
              onSelectNote={(id) => setSelectedNoteId(id)}
              onNewCalculation={handleStartNewCalculation}
            />
          )}

          {activeTab === 'notes' && activeDetailNote && (
            <NoteDetailView
              note={activeDetailNote}
              settings={settings}
              onBack={() => setSelectedNoteId(null)}
              onUpdateTitle={handleUpdateNoteTitle}
              onUpdateLineItemLabel={handleUpdateLineItemLabel}
              onDeleteNote={handleDeleteNote}
              onEditInCalculator={handleEditNoteInCalculator}
            />
          )}

          {activeTab === 'tools' && !selectedUnitCategory && (
            <ToolsView
              settings={settings}
              onSelectUnitCategory={(cat) => setSelectedUnitCategory(cat)}
              onSaveCurrencyConversion={handleSaveCurrencyConversion}
            />
          )}

          {activeTab === 'tools' && selectedUnitCategory && (
            <UnitConverterView
              category={selectedUnitCategory}
              settings={settings}
              onBack={() => setSelectedUnitCategory(null)}
              onSaveUnitConversion={handleSaveUnitConversion}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              notesCount={notes.length}
              onUpdateSettings={updateSettings}
              onBackupNow={handleBackupNow}
              onClearAllNotes={() => {
                setNotes([]);
                setActiveCalcNoteId(null);
              }}
              onRestoreSampleNotes={() => setNotes(SEED_NOTES)}
              onShowSplash={() => setShowSplash(true)}
            />
          )}
        </main>

        {/* Floating Action Button (New Calculation) on non-calculator screens */}
        {activeTab !== 'calculator' && (
          <button
            id="fab-new-note"
            type="button"
            onClick={handleStartNewCalculation}
            aria-label="New calculation note"
            className="bg-accent text-on-accent w-14 h-14 rounded-full inline-flex items-center justify-center fixed bottom-20 lg:bottom-8 right-4 lg:right-8 z-20 transition-all duration-100 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-background shadow-lg shadow-black/20"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        {/* Mobile Bottom Navigation Bar (4 Tabs matching Dark & Bright Stitch designs) */}
        <nav
          aria-label="Primary navigation"
          className="lg:hidden w-full bg-background border-t border-divider pt-2 pb-3 sticky bottom-0 z-10"
        >
          <div role="tablist" aria-label="App sections" className="grid grid-cols-4">
            {navItems.map(({ id, label, Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    selected
                      ? isBright
                        ? 'text-on-background'
                        : 'text-accent'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  {isBright ? (
                    <span
                      className={`inline-flex items-center justify-center ${
                        selected
                          ? 'px-3 py-1 rounded-full bg-accent text-on-accent'
                          : 'py-1'
                      }`}
                    >
                      <Icon
                        className={selected ? 'w-5 h-5' : 'w-[22px] h-[22px]'}
                        aria-hidden="true"
                      />
                    </span>
                  ) : (
                    <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
                  )}
                  <span className="text-[12px] leading-[16px] tracking-[0.2px] font-medium whitespace-nowrap">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
