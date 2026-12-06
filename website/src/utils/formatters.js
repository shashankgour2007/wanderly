export function formatMoney(amountInr, currency = 'INR', usdPerInr = 0.0119) {
  const safeInr = Math.round(Number(amountInr) || 0);
  if (currency === 'USD') {
    const usd = Math.round(safeInr * usdPerInr);
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `₹${safeInr.toLocaleString('en-IN')}`;
}

export function formatDurationHours(hours) {
  if (hours == null) return 'N/A';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
