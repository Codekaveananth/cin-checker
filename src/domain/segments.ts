import {
  COMPANY_TYPE_CODES,
  LISTING_STATUS_CODES,
  MCA_STATE_CODES,
  MIN_INCORPORATION_YEAR,
  getMaxIncorporationYear,
} from './constants';
import type { ParsedIdentifier } from './types';

export interface SegmentItem {
  label: string;
  text: string;
  cls?: string;
  bad?: boolean;
}

const CIN_SEGMENT_DEFS = [
  { len: 1, label: 'Listing', cls: 's0' },
  { len: 5, label: 'NIC code', cls: 's1' },
  { len: 2, label: 'State', cls: 's2' },
  { len: 4, label: 'Year', cls: 's3' },
  { len: 3, label: 'Type', cls: 's4' },
  { len: 6, label: 'Reg. no.', cls: 's5' },
] as const;

const LLPIN_SEGMENT_DEFS = [
  { len: 3, label: 'Prefix', cls: 's0' },
  { len: 1, label: 'Hyphen', cls: 's1' },
  { len: 4, label: 'Serial', cls: 's5' },
] as const;

function sliceIntoSegments(
  raw: string,
  defs: readonly { len: number; label: string; cls: string }[],
): SegmentItem[] | null {
  if (raw.length > 100) return null;
  let pos = 0;
  const items: SegmentItem[] = defs.map((def) => {
    const chunk = raw.slice(pos, pos + def.len);
    pos += def.len;
    return {
      label: def.label,
      cls: def.cls,
      text: chunk || '—',
      bad: chunk.length !== def.len,
    };
  });
  if (raw.length > pos) {
    items.push({
      label: 'Extra',
      text: `+${raw.length - pos}`,
      bad: true,
    });
  }
  return items;
}

export function buildSegments(item: ParsedIdentifier): SegmentItem[] | null {
  const raw = item.normalized;

  if (item.entityKind === 'LLP') {
    if (/^[A-Z]{3}\d{4}$/.test(raw)) {
      return [
        { label: 'Prefix', text: raw.slice(0, 3), cls: 's0' },
        { label: 'Hyphen', text: '?', cls: 's1', bad: true },
        { label: 'Serial', text: raw.slice(3), cls: 's5' },
      ];
    }
    if (raw.length === 8) {
      const prefix = raw.slice(0, 3);
      const dash = raw[3];
      const serial = raw.slice(4);
      return [
        { label: 'Prefix', text: prefix, cls: 's0', bad: !/^[A-Z]{3}$/.test(prefix) },
        { label: 'Hyphen', text: dash, cls: 's1', bad: dash !== '-' },
        { label: 'Serial', text: serial, cls: 's5', bad: !/^\d{4}$/.test(serial) },
      ];
    }
    return sliceIntoSegments(raw, LLPIN_SEGMENT_DEFS);
  }

  if (item.entityKind === 'Company') {
    if (raw.length === 21 && item.segments) {
      const maxYear = getMaxIncorporationYear();
      const {
        listingCode,
        industryCode,
        stateCode,
        year,
        companyTypeCode,
        registrationNumber,
      } = item.segments;
      const yearNum = Number(year);
      const yearValid =
        /^\d{4}$/.test(year) && yearNum >= MIN_INCORPORATION_YEAR && yearNum <= maxYear;

      return [
        {
          label: 'Listing',
          text: listingCode,
          cls: 's0',
          bad: !LISTING_STATUS_CODES[listingCode],
        },
        {
          label: 'NIC code',
          text: industryCode,
          cls: 's1',
          bad: !/^\d{5}$/.test(industryCode),
        },
        {
          label: 'State',
          text: stateCode,
          cls: 's2',
          bad: !/^[A-Z]{2}$/.test(stateCode) || !MCA_STATE_CODES[stateCode],
        },
        {
          label: 'Year',
          text: year,
          cls: 's3',
          bad: !yearValid,
        },
        {
          label: 'Type',
          text: companyTypeCode,
          cls: 's4',
          bad: !/^[A-Z]{3}$/.test(companyTypeCode) || !COMPANY_TYPE_CODES[companyTypeCode],
        },
        {
          label: 'Reg. no.',
          text: registrationNumber,
          cls: 's5',
          bad: !/^\d{6}$/.test(registrationNumber) || registrationNumber === '000000',
        },
      ];
    }
    return sliceIntoSegments(raw, CIN_SEGMENT_DEFS);
  }

  return null;
}
