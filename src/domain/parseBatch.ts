import { parseCin } from './parseCin';
import { parseLlpin } from './parseLlpin';
import type { BatchSummary, ParsedIdentifier } from './types';

function looksLikeLlpin(normalized: string): boolean {
  if (normalized.includes('-')) return true;
  if (/^[A-Z]{3}\d{4}$/.test(normalized)) return true;
  if (normalized.length <= 10 && !/^[LU]\d/.test(normalized)) return true;
  return false;
}

export function parseLine(
  raw: string,
  lineNumber: number,
  isDuplicate = false,
  duplicateOfLine?: number,
): ParsedIdentifier {
  const normalized = raw.trim().toUpperCase();
  const parsed = looksLikeLlpin(normalized)
    ? parseLlpin(raw, lineNumber, isDuplicate)
    : parseCin(raw, lineNumber, isDuplicate);
  if (duplicateOfLine !== undefined) {
    parsed.duplicateOfLine = duplicateOfLine;
  }
  return parsed;
}

export function parseBatch(input: string): {
  results: ParsedIdentifier[];
  summary: BatchSummary;
} {
  const lines = input.split(/\r?\n/);
  const seen = new Map<string, number>();
  const results: ParsedIdentifier[] = [];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const lineNumber = i + 1;
    const normalized = trimmed.toUpperCase();
    const firstLine = seen.get(normalized);
    const isDuplicate = firstLine !== undefined;
    if (!isDuplicate) {
      seen.set(normalized, lineNumber);
    }

    results.push(parseLine(trimmed, lineNumber, isDuplicate, firstLine));
  }

  const summary: BatchSummary = {
    total: results.length,
    valid: results.filter((r) => r.valid).length,
    invalid: results.filter((r) => !r.valid).length,
    companies: results.filter((r) => r.entityKind === 'Company').length,
    llps: results.filter((r) => r.entityKind === 'LLP').length,
    duplicates: results.filter((r) => r.isDuplicate).length,
  };

  return { results, summary };
}
