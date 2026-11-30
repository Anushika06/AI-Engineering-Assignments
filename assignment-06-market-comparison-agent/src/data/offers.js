// Active GadgetHub store offers (demo data). Expiry dates are rolling (relative to
// when the server starts) so the demo never ends up with only expired campaigns.

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

/**
 * kind: bank_discount | exchange_bonus | coupon | bundle_gift
 * Exactly one of flatINR / percent is set. `capINR` limits percentage discounts.
 * Gift offers have no price effect (giftValueINR is informational).
 */
export const offers = [
  {
    offerId: 'OF-2201', sku: 'GH-PH-101', kind: 'bank_discount',
    description: 'INR 3,000 instant discount with HDFC Credit Cards (min. order INR 30,000)',
    flatINR: 3000, validTill: daysFromNow(12), conditions: 'HDFC Bank credit card, full payment or no-cost EMI',
  },
  {
    offerId: 'OF-2202', sku: 'GH-PH-101', kind: 'exchange_bonus',
    description: 'Extra INR 4,000 exchange bonus on any working smartphone',
    flatINR: 4000, validTill: daysFromNow(20), conditions: 'Old phone must pass the in-store diagnostic test',
  },
  {
    offerId: 'OF-2203', sku: 'GH-PH-102', kind: 'coupon',
    description: 'Coupon GHNOTE5: 5% off up to INR 1,500',
    percent: 5, capINR: 1500, validTill: daysFromNow(9), conditions: 'One use per customer',
  },
  {
    offerId: 'OF-2204', sku: 'GH-PH-104', kind: 'bank_discount',
    description: 'INR 2,500 instant cashback with SBI Cards',
    flatINR: 2500, validTill: daysFromNow(15), conditions: 'SBI credit card, min. order INR 25,000',
  },
  {
    offerId: 'OF-2205', sku: 'GH-PH-104', kind: 'bundle_gift',
    description: 'Free 25W charger worth INR 1,299 with every Galaxy A56',
    giftValueINR: 1299, validTill: daysFromNow(15), conditions: 'While gift stock lasts',
  },
  {
    offerId: 'OF-2206', sku: 'GH-WT-201', kind: 'coupon',
    description: 'Coupon GHWATCH: INR 1,000 off on Apple Watch SE',
    flatINR: 1000, validTill: daysFromNow(7), conditions: 'Online orders only',
  },
  {
    offerId: 'OF-2207', sku: 'GH-WT-202', kind: 'exchange_bonus',
    description: 'INR 3,500 exchange bonus on any old smartwatch',
    flatINR: 3500, validTill: daysFromNow(18), conditions: 'Old watch must power on',
  },
  {
    offerId: 'OF-2208', sku: 'GH-EB-301', kind: 'bank_discount',
    description: '10% off up to INR 1,000 with ICICI Debit and Credit Cards',
    percent: 10, capINR: 1000, validTill: daysFromNow(11), conditions: 'ICICI Bank cards only',
  },
  {
    offerId: 'OF-2209', sku: 'GH-EB-302', kind: 'coupon',
    description: 'Coupon GHBUDS: INR 500 off on OnePlus Buds 3',
    flatINR: 500, validTill: daysFromNow(14), conditions: 'Cannot be combined with other coupons',
  },
  {
    offerId: 'OF-2210', sku: 'GH-TB-401', kind: 'bundle_gift',
    description: 'Free Xiaomi Pad 7 folio cover worth INR 2,499',
    giftValueINR: 2499, validTill: daysFromNow(10), conditions: 'While gift stock lasts',
  },
  {
    offerId: 'OF-2211', sku: 'GH-TB-402', kind: 'bank_discount',
    description: 'INR 4,000 instant discount with Axis Bank cards',
    flatINR: 4000, validTill: daysFromNow(16), conditions: 'Axis Bank credit or debit card',
  },
];
