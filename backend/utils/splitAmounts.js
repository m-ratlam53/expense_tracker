// Money is added up in paise (whole numbers) to avoid decimal rounding errors.
export const toPaise = (rupees) => Math.round(Number(rupees) * 100);

// Splits an amount equally. Leftover paise go to the first members, so the
// shares always add up to the total.
export const splitEqually = (amount, count) => {
  const total = toPaise(amount);
  const base = Math.floor(total / count);
  const leftover = total - base * count;
  return Array.from({ length: count }, (_, i) => (base + (i < leftover ? 1 : 0)) / 100);
};

// Returns an error message, or null if the shares are valid for the amount.
export const checkCustomShares = (amount, shares) => {
  if (shares.some((share) => !Number.isFinite(share) || share < 0)) {
    return "Each share must be zero or more";
  }
  const total = shares.reduce((sum, share) => sum + toPaise(share), 0);
  return total === toPaise(amount) ? null : "Shares must add up to the total amount";
};
