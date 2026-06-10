function toLocalDateString(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function today(): string {
  return toLocalDateString(new Date());
}

export function firstDayOfMonth(): string {
  const d = new Date();
  d.setDate(1);
  return toLocalDateString(d);
}

export function lastDayOfMonth(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  d.setDate(0);
  return toLocalDateString(d);
}
