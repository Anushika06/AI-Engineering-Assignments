// Starter ledger for the expense assistant. Fictional data, all amounts in INR.

export const CATEGORIES = ['groceries', 'transport', 'utilities', 'dining', 'subscriptions', 'medical'];

export const transactions = [
  { id: 'TX-1001', date: '2026-09-02', merchant: 'FreshBasket Market', category: 'groceries', amount: 2140.5, currency: 'INR' },
  { id: 'TX-1002', date: '2026-09-04', merchant: 'CityMetro Card Recharge', category: 'transport', amount: 800, currency: 'INR' },
  { id: 'TX-1003', date: '2026-09-07', merchant: 'Bright Power Electricity', category: 'utilities', amount: 1875, currency: 'INR' },
  { id: 'TX-1004', date: '2026-09-12', merchant: 'Saffron Table Restaurant', category: 'dining', amount: 1260, currency: 'INR' },
  { id: 'TX-1005', date: '2026-09-15', merchant: 'StreamBox Premium', category: 'subscriptions', amount: 649, currency: 'INR' },
  { id: 'TX-1006', date: '2026-09-23', merchant: 'WellCare Pharmacy', category: 'medical', amount: 940.75, currency: 'INR' },
  { id: 'TX-1007', date: '2026-10-01', merchant: 'FreshBasket Market', category: 'groceries', amount: 3205, currency: 'INR' },
  { id: 'TX-1008', date: '2026-10-05', merchant: 'QuickRide Cabs', category: 'transport', amount: 1450, currency: 'INR' },
  { id: 'TX-1009', date: '2026-10-08', merchant: 'AquaLine Water and Gas', category: 'utilities', amount: 1120, currency: 'INR' },
  { id: 'TX-1010', date: '2026-10-14', merchant: 'Spice Route Kitchen', category: 'dining', amount: 2380, currency: 'INR' },
  { id: 'TX-1011', date: '2026-10-15', merchant: 'StreamBox Premium', category: 'subscriptions', amount: 649, currency: 'INR' },
  { id: 'TX-1012', date: '2026-10-27', merchant: 'Dr. Mehta Dental Clinic', category: 'medical', amount: 2600, currency: 'INR' },
  { id: 'TX-1013', date: '2026-11-03', merchant: 'FreshBasket Market', category: 'groceries', amount: 4620.25, currency: 'INR' },
  { id: 'TX-1014', date: '2026-11-06', merchant: 'QuickRide Cabs', category: 'transport', amount: 2275, currency: 'INR' },
  { id: 'TX-1015', date: '2026-11-09', merchant: 'Bright Power Electricity', category: 'utilities', amount: 2390, currency: 'INR' },
  { id: 'TX-1016', date: '2026-11-15', merchant: 'StreamBox Premium', category: 'subscriptions', amount: 649, currency: 'INR' },
  { id: 'TX-1017', date: '2026-11-18', merchant: 'Saffron Table Restaurant', category: 'dining', amount: 3150, currency: 'INR' },
  { id: 'TX-1018', date: '2026-11-22', merchant: 'WellCare Pharmacy', category: 'medical', amount: 1180, currency: 'INR' },
];

/** Monthly budget per category, in INR. */
export const budgets = {
  groceries: 4500,
  transport: 2500,
  utilities: 3000,
  dining: 3000,
  subscriptions: 800,
  medical: 2500,
};

/**
 * Static demo exchange rates: how many INR one unit of each currency is worth.
 * These are NOT live rates.
 */
export const inrPerUnit = {
  INR: 1,
  USD: 84.2,
  EUR: 91.3,
  GBP: 107.4,
  AED: 22.9,
  SGD: 62.6,
  JPY: 0.56,
};

export const RATES_AS_OF = '2026-11-01 (static demo table)';
