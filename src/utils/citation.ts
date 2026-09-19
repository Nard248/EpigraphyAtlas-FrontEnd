/** "19 September 2026": the form citation styles expect, unambiguous in every locale. */
export function longDate(value: Date | string | undefined | null): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** The backend's suggested citation plus the reader's access date. */
export function citationWithAccessDate(citation: string, accessed: Date): string {
  return `${citation.trim()} (accessed ${longDate(accessed)}).`;
}
