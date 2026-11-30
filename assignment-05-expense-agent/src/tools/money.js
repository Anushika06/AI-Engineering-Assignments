// Money helpers. Amounts are added as integer paise so floating-point drift
// never shows up in totals (0.1 + 0.2 style errors).

const toPaise = (rupees) => Math.round(rupees * 100);

export const fromPaise = (paise) => paise / 100;

export const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function sumRupees(values) {
  return fromPaise(values.reduce((total, value) => total + toPaise(value), 0));
}

/** "2026-11-18" -> "2026-11" */
export const monthOf = (isoDate) => isoDate.slice(0, 7);
