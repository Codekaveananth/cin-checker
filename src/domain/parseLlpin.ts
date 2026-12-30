import type { ParsedIdentifier } from './types';

export function parseLlpin(
  raw: string,
  lineNumber: number,
  isDuplicate = false,
): ParsedIdentifier {
  const trimmed = raw.trim();
  const normalized = trimmed.toUpperCase();
  const errors: string[] = [];
  const warnings: string[] = [];

  if (trimmed !== normalized) {
    warnings.push('Lowercase letters were normalized to uppercase.');
  }

  if (/\s/.test(normalized)) {
    errors.push('Contains internal whitespace; expected format AAA-1234.');
  }

  if (/^[A-Z]{3}\d{4}$/.test(normalized)) {
    errors.push(
      `Missing hyphen separator; expected '${normalized.slice(0, 3)}-${normalized.slice(3)}' (format AAA-1234).`,
    );
  } else if (!/^[A-Z]{3}-\d{4}$/.test(normalized)) {
    const parts = normalized.split('-');
    if (parts.length !== 2) {
      errors.push(
        `Invalid LLPIN format ('${normalized}'). Expected 3 letters, a hyphen, and 4 digits (e.g. AAA-1234).`,
      );
    } else {
      const [prefix, suffix] = parts;
      if (!/^[A-Z]{3}$/.test(prefix)) {
        errors.push(
          `LLPIN prefix ('${prefix}') must be exactly 3 letters (A–Z).`,
        );
      }
      if (!/^\d{4}$/.test(suffix)) {
        errors.push(
          `LLPIN number ('${suffix}') must be exactly 4 digits (0–9).`,
        );
      }
    }
  }

  const valid = errors.length === 0;

  return {
    lineNumber,
    raw,
    normalized,
    valid,
    entityKind: 'LLP',
    listingStatus: 'N/A',
    state: 'Not encoded in LLPIN',
    yearOfIncorporation: 'Not encoded in LLPIN',
    companyType: 'Limited Liability Partnership (LLP)',
    errors,
    warnings,
    isDuplicate,
  };
}
