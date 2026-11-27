const MONTHS_IN_INDONESIAN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return 'Tanggal tidak valid';
  }

  return `${date.getDate()} ${MONTHS_IN_INDONESIAN[date.getMonth()]} ${date.getFullYear()}, ${pad(
    date.getHours(),
  )}.${pad(date.getMinutes())}`;
}

export function formatPercentage(cf: number | null): string {
  if (cf === null || !Number.isFinite(cf)) {
    return '—';
  }

  const clamped = Math.min(1, Math.max(0, cf));
  return `${(clamped * 100).toFixed(1).replace('.', ',')}%`;
}

export function formatCf(cf: number | null): string {
  if (cf === null || !Number.isFinite(cf)) {
    return '—';
  }

  return cf.toFixed(3).replace('.', ',');
}
