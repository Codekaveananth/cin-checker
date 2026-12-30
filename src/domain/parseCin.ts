import {
  COMPANY_TYPE_CODES,
  LISTING_STATUS_CODES,
  MCA_STATE_CODES,
  MIN_INCORPORATION_YEAR,
  getMaxIncorporationYear,
} from './constants';
import type { ParsedIdentifier } from './types';

function hasLookalikeDigits(value: string): boolean {
  return /[OIl]/.test(value);
}

export function parseCin(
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
    errors.push('Contains internal whitespace; a CIN must be 21 contiguous characters.');
  }

  if (normalized.length !== 21) {
    const diff = 21 - normalized.length;
    const hint =
      diff > 0
        ? `missing ${diff} character${diff === 1 ? '' : 's'}`
        : `${Math.abs(diff)} extra character${Math.abs(diff) === 1 ? '' : 's'}`;
    errors.push(`Expected 21 characters for a CIN, got ${normalized.length} (${hint}).`);

    return {
      lineNumber,
      raw,
      normalized,
      valid: false,
      entityKind: 'Company',
      listingStatus: 'N/A',
      state: 'Unknown',
      yearOfIncorporation: 'Unknown',
      companyType: 'Unknown',
      errors,
      warnings,
      isDuplicate,
    };
  }

  const listingCode = normalized.slice(0, 1);
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const companyTypeCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  const listingStatus = LISTING_STATUS_CODES[listingCode] ?? 'N/A';
  if (!LISTING_STATUS_CODES[listingCode]) {
    errors.push(
      `Position 1 ('${listingCode}'): Invalid listing status. Expected 'L' (Listed) or 'U' (Unlisted).`,
    );
  }

  if (!/^\d{5}$/.test(industryCode)) {
    const lookalike = hasLookalikeDigits(industryCode)
      ? ' (check for O/0 or I/1 confusion)'
      : '';
    errors.push(
      `Positions 2–6 ('${industryCode}'): NIC industry code must be 5 digits${lookalike}.`,
    );
  }

  const stateInfo = MCA_STATE_CODES[stateCode];
  let state = 'Unknown';
  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push(
      `Positions 7–8 ('${stateCode}'): State code must be 2 letters.`,
    );
  } else if (!stateInfo) {
    errors.push(
      `Positions 7–8 ('${stateCode}'): Unrecognized MCA state/UT code.`,
    );
  } else {
    state = stateInfo.name;
    if (stateInfo.legacyNote) {
      warnings.push(stateInfo.legacyNote);
    }
  }

  let yearOfIncorporation = 'Unknown';
  const maxYear = getMaxIncorporationYear();
  if (!/^\d{4}$/.test(yearStr)) {
    const lookalike = hasLookalikeDigits(yearStr)
      ? ' (check for O/0 or I/1 confusion)'
      : '';
    errors.push(
      `Positions 9–12 ('${yearStr}'): Incorporation year must be 4 digits${lookalike}.`,
    );
  } else {
    const yearNum = Number(yearStr);
    if (yearNum < MIN_INCORPORATION_YEAR || yearNum > maxYear) {
      errors.push(
        `Positions 9–12 ('${yearStr}'): Year ${yearStr} is outside valid range (${MIN_INCORPORATION_YEAR}–${maxYear}).`,
      );
    } else {
      yearOfIncorporation = yearStr;
    }
  }

  const companyType = COMPANY_TYPE_CODES[companyTypeCode] ?? 'Unknown';
  if (!/^[A-Z]{3}$/.test(companyTypeCode)) {
    errors.push(
      `Positions 13–15 ('${companyTypeCode}'): Company type code must be 3 letters.`,
    );
  } else if (!COMPANY_TYPE_CODES[companyTypeCode]) {
    errors.push(
      `Positions 13–15 ('${companyTypeCode}'): Unrecognized MCA company type code.`,
    );
  }

  if (!/^\d{6}$/.test(registrationNumber)) {
    const lookalike = hasLookalikeDigits(registrationNumber)
      ? ' (check for O/0 or I/1 confusion)'
      : '';
    errors.push(
      `Positions 16–21 ('${registrationNumber}'): ROC registration number must be 6 digits${lookalike}.`,
    );
  } else if (registrationNumber === '000000') {
    errors.push(
      `Positions 16–21 ('000000'): ROC registration number cannot be all zeros.`,
    );
  }

  return {
    lineNumber,
    raw,
    normalized,
    valid: errors.length === 0,
    entityKind: 'Company',
    listingStatus,
    state,
    yearOfIncorporation,
    companyType,
    industryCode,
    registrationNumber,
    segments: {
      listingCode,
      industryCode,
      stateCode,
      year: yearStr,
      companyTypeCode,
      registrationNumber,
    },
    errors,
    warnings,
    isDuplicate,
  };
}
