import type { ParsedIdentifier } from '../domain/types';

function getKindLabel(item: ParsedIdentifier): string {
  if (item.entityKind === 'LLP') return 'LLPIN';
  if (item.entityKind === 'Company') return 'CIN';
  return 'Unknown';
}

export function formatPlainTextResults(results: ParsedIdentifier[]): string {
  return results
    .map((item) => {
      const status = item.valid ? 'VALID' : `INVALID: ${item.errors.join(' ')}`;
      return `${item.normalized} | ${getKindLabel(item)} | ${status}`;
    })
    .join('\n');
}

export function downloadResultsCsv(results: ParsedIdentifier[]): void {
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows: string[][] = [
    ['Input', 'Type', 'Status', 'Problems'],
    ...results.map((item) => [
      item.normalized,
      getKindLabel(item),
      item.valid ? 'Valid' : 'Invalid',
      item.errors.join(' '),
    ]),
  ];

  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cin-check-results.csv';
  link.click();
  URL.revokeObjectURL(url);
}
