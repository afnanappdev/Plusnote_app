export type ThemeMode = 'dark' | 'bright';

export type AppTab = 'calculator' | 'notes' | 'tools' | 'settings';

export type CurrencyCode = 'PKR' | 'USD' | 'AED' | 'SAR' | 'GBP' | 'EUR';

export type NumberGroupingStyle = 'international' | 'south_asian' | 'space';

export type DecimalPrecision = 0 | 2 | 4;

export type UnitCategoryId = 'length' | 'weight' | 'area' | 'temperature';

export interface NoteLineItem {
  id: string;
  label: string;
  operator: '+' | '-' | '*' | '/';
  amount: number;
  rawToken?: string;
}

export interface CalculationNote {
  id: string;
  title: string;
  expression: string;
  total: number;
  timestampLabel: string;
  updatedAt: number;
  currencyCode?: CurrencyCode;
  customTotalDisplay?: string;
  lineItems: NoteLineItem[];
}

export interface AppSettings {
  theme: ThemeMode;
  currency: CurrencyCode;
  grouping: NumberGroupingStyle;
  precision: DecimalPrecision;
  autoSave: boolean;
  keyTapFeedback: boolean;
  promptForTitleOnClear: boolean;
  lastBackupLabel: string;
}
