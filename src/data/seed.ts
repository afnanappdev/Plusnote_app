import type { AppSettings, CalculationNote } from '../types';

export const SEED_NOTES: CalculationNote[] = [
  {
    id: 'note-december-expenses',
    title: 'December expenses',
    expression: '25000+12500+7500',
    total: 45000,
    timestampLabel: 'Today, 12:40 PM',
    updatedAt: 1764938400000,
    lineItems: [
      { id: 'li-1', label: 'Groceries & market', operator: '+', amount: 25000 },
      { id: 'li-2', label: 'Utility bills', operator: '+', amount: 12500 },
      { id: 'li-3', label: 'Fuel & transport', operator: '+', amount: 7500 },
    ],
  },
  {
    id: 'note-shop-order-14',
    title: 'Shop order 14',
    expression: '18400+9600',
    total: 28000,
    timestampLabel: 'Yesterday',
    updatedAt: 1764852000000,
    lineItems: [
      { id: 'li-1', label: 'Inventory restock', operator: '+', amount: 18400 },
      { id: 'li-2', label: 'Packaging & delivery', operator: '+', amount: 9600 },
    ],
  },
  {
    id: 'note-car-loan',
    title: 'Car loan',
    expression: '120000*12',
    total: 1440000,
    timestampLabel: 'Dec 2',
    updatedAt: 1764679200000,
    lineItems: [
      { id: 'li-1', label: 'Monthly installment', operator: '+', amount: 120000 },
      { id: 'li-2', label: '12 months term', operator: '*', amount: 12 },
    ],
  },
  {
    id: 'note-home-utilities',
    title: 'Home utilities',
    expression: '9200+3450+2200',
    total: 14850,
    timestampLabel: 'Nov 29',
    updatedAt: 1764420000000,
    lineItems: [
      { id: 'li-1', label: 'Electricity bill', operator: '+', amount: 9200 },
      { id: 'li-2', label: 'Fiber internet', operator: '+', amount: 3450 },
      { id: 'li-3', label: 'Water & gas', operator: '+', amount: 2200 },
    ],
  },
  {
    id: 'note-office-supplies',
    title: 'Office supplies',
    expression: '5400+3800',
    total: 9200,
    timestampLabel: 'Nov 24',
    updatedAt: 1763988000000,
    lineItems: [
      { id: 'li-1', label: 'Printer paper & ink', operator: '+', amount: 5400 },
      { id: 'li-2', label: 'Desk accessories', operator: '+', amount: 3800 },
    ],
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  currency: 'PKR',
  grouping: 'international',
  precision: 2,
  autoSave: true,
  keyTapFeedback: true,
  promptForTitleOnClear: false,
  lastBackupLabel: 'Last saved today, 12:40 PM',
};
