export type AssetType = 'app' | 'veh' | 'card' | 'fin';
export type Category = 'Home' | 'Vehicle' | 'Finance' | 'Other';
export type LeadDays = 3 | 7 | 14;
export type SnoozeDays = 1 | 3 | 7;
export type FinKind = 'EMI' | 'FD';
export type IconName = 'plug' | 'car' | 'card' | 'bank';

/** Every field any asset type can hold. Dates are local ISO strings: YYYY-MM-DD.
 *  PRIVACY: ORBIT never stores full card numbers, CVVs, PINs or bank passwords.
 *  Cards hold only a nickname, issuer and the last four digits. */
export interface AssetFields {
  name: string;
  // Appliance
  brand?: string;
  svc?: string; // next service date (also used by vehicles)
  int?: number; // service interval in months
  war?: string; // warranty expiry
  amc?: string; // AMC renewal
  flt?: string; // filter replacement date
  // Vehicle
  reg?: string;
  odo?: number;
  ins?: string; // insurance expiry
  puc?: string; // PUC expiry
  // Credit card
  iss?: string;
  l4?: string; // exactly 4 digits
  due?: string; // next bill due (card) or next EMI / maturity (fin)
  amt?: number; // bill amount (card) or EMI / deposit amount (fin)
  fee?: number; // annual fee
  feed?: string; // annual fee date
  // EMI or deposit
  kind?: FinKind;
}

export interface Asset {
  id: string;
  type: AssetType;
  fields: AssetFields;
}

export interface Reminder {
  id: string;
  assetId?: string;
  /** Source field key on the asset (svc, war, due...). 'x' means a manual reminder. */
  key: string;
  title: string;
  date: string;
  amount: number;
  done: boolean;
  doneAt?: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string;
  assetId?: string;
}

export interface Activity {
  id: string;
  text: string;
  assetId?: string;
  /** Full ISO timestamp. */
  at: string;
}

export interface NotifToggles {
  due: boolean;
  war: boolean;
  pay: boolean;
}

export type FieldKind = 'text' | 'number' | 'date' | 'last4' | 'select';

export interface FieldDef {
  key: keyof AssetFields;
  label: string;
  kind: FieldKind;
  required?: boolean;
  /** When set, a date in this field creates and keeps in sync a reminder with this title prefix. */
  reminderTitle?: string;
  options?: { value: string; label: string }[];
}

export interface AssetSchema {
  label: string;
  icon: IconName;
  group: Category;
  fields: FieldDef[];
}

export const ASSET_SCHEMA: Record<AssetType, AssetSchema> = {
  app: {
    label: 'Appliance',
    icon: 'plug',
    group: 'Home',
    fields: [
      { key: 'name', label: 'Name', kind: 'text', required: true },
      { key: 'brand', label: 'Brand, model and room', kind: 'text' },
      { key: 'svc', label: 'Next service date', kind: 'date', required: true, reminderTitle: 'Service due' },
      { key: 'int', label: 'Service interval (months)', kind: 'number' },
      { key: 'war', label: 'Warranty expiry', kind: 'date', reminderTitle: 'Warranty expires' },
      { key: 'amc', label: 'AMC renewal', kind: 'date', reminderTitle: 'AMC renewal' },
      { key: 'flt', label: 'Filter replacement date', kind: 'date', reminderTitle: 'Filter replacement' },
    ],
  },
  veh: {
    label: 'Vehicle',
    icon: 'car',
    group: 'Vehicle',
    fields: [
      { key: 'name', label: 'Vehicle', kind: 'text', required: true },
      { key: 'reg', label: 'Registration number', kind: 'text' },
      { key: 'odo', label: 'Odometer (km)', kind: 'number' },
      { key: 'svc', label: 'Next service date', kind: 'date', required: true, reminderTitle: 'Service due' },
      { key: 'ins', label: 'Insurance expiry', kind: 'date', reminderTitle: 'Insurance renewal' },
      { key: 'puc', label: 'PUC expiry', kind: 'date', reminderTitle: 'PUC renewal' },
    ],
  },
  card: {
    label: 'Credit card',
    icon: 'card',
    group: 'Finance',
    fields: [
      { key: 'name', label: 'Card nickname', kind: 'text', required: true },
      { key: 'iss', label: 'Issuer', kind: 'text', required: true },
      { key: 'l4', label: 'Last 4 digits', kind: 'last4', required: true },
      { key: 'due', label: 'Next bill due date', kind: 'date', required: true, reminderTitle: 'Card bill due' },
      { key: 'amt', label: 'Bill amount (₹)', kind: 'number' },
      { key: 'fee', label: 'Annual fee (₹)', kind: 'number' },
      { key: 'feed', label: 'Annual fee date', kind: 'date', reminderTitle: 'Annual fee' },
    ],
  },
  fin: {
    label: 'EMI or deposit',
    icon: 'bank',
    group: 'Finance',
    fields: [
      { key: 'name', label: 'Name', kind: 'text', required: true },
      {
        key: 'kind',
        label: 'Type',
        kind: 'select',
        required: true,
        options: [
          { value: 'EMI', label: 'EMI' },
          { value: 'FD', label: 'Fixed deposit' },
        ],
      },
      { key: 'amt', label: 'Amount (₹)', kind: 'number' },
      { key: 'due', label: 'Next EMI or maturity date', kind: 'date', required: true, reminderTitle: 'Payment due' },
    ],
  },
};

/** Labels used on the asset detail screen. */
export const FIELD_LABELS: Partial<Record<keyof AssetFields, string>> = {
  brand: 'Details',
  svc: 'Next service',
  int: 'Service interval',
  war: 'Warranty expiry',
  amc: 'AMC renewal',
  flt: 'Filter replacement',
  reg: 'Registration',
  odo: 'Odometer',
  ins: 'Insurance expiry',
  puc: 'PUC expiry',
  iss: 'Issuer',
  l4: 'Card',
  due: 'Next due',
  amt: 'Amount',
  fee: 'Annual fee',
  feed: 'Annual fee date',
  kind: 'Type',
};

export const CATEGORIES: Category[] = ['Home', 'Vehicle', 'Finance', 'Other'];
export const LEAD_OPTIONS: LeadDays[] = [3, 7, 14];
export const SNOOZE_OPTIONS: SnoozeDays[] = [1, 3, 7];
