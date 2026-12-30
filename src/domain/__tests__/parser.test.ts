import { describe, expect, it } from 'vitest';
import { parseBatch, parseLine } from '../parseBatch';
import { parseCin } from '../parseCin';
import { parseLlpin } from '../parseLlpin';

describe('parseCin', () => {
  it('parses a valid listed public company CIN', () => {
    const res = parseCin('L17110MH1973PLC019786', 1);
    expect(res.valid).toBe(true);
    expect(res.entityKind).toBe('Company');
    expect(res.listingStatus).toBe('Listed');
    expect(res.state).toBe('Maharashtra');
    expect(res.yearOfIncorporation).toBe('1973');
    expect(res.companyType).toBe('Public Limited Company');
    expect(res.errors).toEqual([]);
  });

  it('parses OPC, GOI, SGC, and NPL company types', () => {
    expect(parseCin('U74999DL2019OPC345678', 1).companyType).toBe('One Person Company');
    expect(parseCin('U40100MH1956GOI009876', 1).companyType).toBe(
      'Government of India Company (Central Govt)',
    );
    expect(parseCin('U99999TN2012SGC084321', 1).companyType).toBe('State Government Company');
    expect(parseCin('U85100GJ2018NPL101234', 1).companyType).toBe(
      'Not-for-Profit / Section 8 Company',
    );
  });

  it('handles legacy state codes with a helpful warning', () => {
    const res = parseCin('U12345TG2015PTC098765', 1);
    expect(res.valid).toBe(true);
    expect(res.state).toBe('Telangana');
    expect(res.warnings.some((w) => w.includes('Legacy state code'))).toBe(true);
  });

  it('reports exact length mismatch when CIN is too short or too long', () => {
    const shortRes = parseCin('L17110MH1973PLC01978', 1);
    expect(shortRes.valid).toBe(false);
    expect(shortRes.errors[0]).toContain('Expected 21 characters');
    expect(shortRes.errors[0]).toContain('missing 1 character');

    const longRes = parseCin('L17110MH1973PLC0197869', 1);
    expect(longRes.valid).toBe(false);
    expect(longRes.errors[0]).toContain('1 extra character');
  });

  it('collects multiple segment errors at once and flags O/I lookalikes', () => {
    const res = parseCin('X1711OMZ2099XYZ000000', 1);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(5);
    expect(res.errors.some((e) => e.includes('Position 1'))).toBe(true);
    expect(res.errors.some((e) => e.includes('O/0 or I/1'))).toBe(true);
    expect(res.errors.some((e) => e.includes('outside valid range'))).toBe(true);
    expect(res.errors.some((e) => e.includes('Unrecognized MCA company type'))).toBe(true);
    expect(res.errors.some((e) => e.includes('cannot be all zeros'))).toBe(true);
  });
});

describe('parseLlpin', () => {
  it('parses a valid LLPIN and marks metadata as not encoded', () => {
    const res = parseLlpin('AAA-1234', 1);
    expect(res.valid).toBe(true);
    expect(res.entityKind).toBe('LLP');
    expect(res.listingStatus).toBe('N/A');
    expect(res.state).toBe('Not encoded in LLPIN');
    expect(res.yearOfIncorporation).toBe('Not encoded in LLPIN');
    expect(res.errors).toEqual([]);
  });

  it('catches missing hyphen in LLPIN', () => {
    const res = parseLlpin('AAA1234', 1);
    expect(res.valid).toBe(false);
    expect(res.errors[0]).toContain('Missing hyphen separator');
    expect(res.errors[0]).toContain('AAA-1234');
  });

  it('catches invalid prefix or suffix in LLPIN', () => {
    const res = parseLlpin('A1A-12AB', 1);
    expect(res.valid).toBe(false);
    expect(res.errors).toHaveLength(2);
  });
});

describe('parseBatch', () => {
  it('skips blank lines, preserves line numbers, and flags duplicates', () => {
    const input = [
      'L17110MH1973PLC019786',
      '',
      '  aaa-1234  ',
      'l17110mh1973plc019786',
      'BADINPUT',
    ].join('\n');

    const { results, summary } = parseBatch(input);
    expect(summary).toEqual({
      total: 4,
      valid: 3,
      invalid: 1,
      companies: 2,
      llps: 2,
      duplicates: 1,
    });
    expect(results[0].lineNumber).toBe(1);
    expect(results[1].lineNumber).toBe(3);
    expect(results[2].isDuplicate).toBe(true);
  });

  it('handles 2,000 lines quickly without error', () => {
    const lines = Array.from({ length: 2000 }, (_, idx) =>
      idx % 2 === 0 ? 'L17110MH1973PLC019786' : 'AAA-1234',
    ).join('\n');
    const { results, summary } = parseBatch(lines);
    expect(results).toHaveLength(2000);
    expect(summary.valid).toBe(2000);
  });

  it('routes short vs 21-char tokens cleanly', () => {
    expect(parseLine('U72900KA2015PTC082123', 1).entityKind).toBe('Company');
    expect(parseLine('AAB-5678', 1).entityKind).toBe('LLP');
  });
});
