import type { ParsedIdentifier } from '../domain/types';

const REPORT_FIELDS = [
  'Listing status',
  'Industry code (NIC)',
  'State',
  'Year of incorporation',
  'Company type',
  'Registration number',
  'LLP prefix',
  'Serial number',
] as const;

function sanitizeCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  return /^[=+@-]/.test(str) ? `'${str}` : str;
}

function getKindLabel(item: ParsedIdentifier): string {
  if (item.entityKind === 'Company') return 'CIN';
  if (item.entityKind === 'LLP') return 'LLPIN';
  return 'Unknown';
}

function buildFieldMap(item: ParsedIdentifier): Record<string, string> {
  if (!item.valid) return {};
  if (item.entityKind === 'Company') {
    const stateCode = item.segments?.stateCode;
    const typeCode = item.segments?.companyTypeCode;
    return {
      'Listing status':
        item.listingStatus === 'Listed' ? 'Listed on a stock exchange' : 'Unlisted',
      'Industry code (NIC)': item.industryCode ?? '',
      State: stateCode ? `${item.state} (${stateCode})` : item.state,
      'Year of incorporation': item.yearOfIncorporation,
      'Company type': typeCode ? `${item.companyType} (${typeCode})` : item.companyType,
      'Registration number': item.registrationNumber ?? '',
    };
  }
  if (item.entityKind === 'LLP') {
    const [prefix = '', serial = ''] = item.normalized.split('-');
    return {
      'LLP prefix': prefix,
      'Serial number': serial,
    };
  }
  return {};
}

export function buildReportRows(results: ParsedIdentifier[]): string[][] {
  const header = [
    'Line',
    'Input',
    'Identifier',
    'Kind',
    'Format',
    ...REPORT_FIELDS,
    'Problems',
    'Repeat of line',
  ];

  const rows = results.map((item) => {
    const fieldMap = buildFieldMap(item);
    return [
      item.lineNumber,
      item.raw,
      item.normalized,
      getKindLabel(item),
      item.valid ? 'Valid' : 'Invalid',
      ...REPORT_FIELDS.map((key) => fieldMap[key] ?? ''),
      item.errors.join(' '),
      item.duplicateOfLine ?? '',
    ].map(sanitizeCell);
  });

  return [header.map(sanitizeCell), ...rows];
}

export function downloadResultsCsv(results: ParsedIdentifier[]): void {
  const csv = buildReportRows(results)
    .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cin-llpin-results.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function formatResultsTsv(results: ParsedIdentifier[]): string {
  return buildReportRows(results)
    .map((row) => row.map((cell) => cell.replaceAll('\t', ' ')).join('\t'))
    .join('\n');
}
