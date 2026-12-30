export interface StateInfo {
  name: string;
  legacyNote?: string;
}

export const MCA_STATE_CODES: Record<string, StateInfo> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CG: { name: 'Chhattisgarh', legacyNote: "Alternate code for Chhattisgarh (standard: 'CT')" },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  DD: { name: 'Daman and Diu' },
  DH: { name: 'Dadra and Nagar Haveli and Daman and Diu' },
  DL: { name: 'Delhi' },
  DN: { name: 'Dadra and Nagar Haveli' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LA: { name: 'Ladakh' },
  LD: { name: 'Lakshadweep' },
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OD: { name: 'Odisha' },
  OR: { name: 'Odisha', legacyNote: "Legacy state code for Odisha (modern code: 'OD')" },
  PB: { name: 'Punjab' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TG: { name: 'Telangana', legacyNote: "Legacy state code for Telangana (modern code: 'TS')" },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  TS: { name: 'Telangana' },
  UP: { name: 'Uttar Pradesh' },
  UR: { name: 'Uttarakhand', legacyNote: "Legacy state code for Uttarakhand (modern code: 'UT')" },
  UT: { name: 'Uttarakhand' },
  WB: { name: 'West Bengal' },
};

export const COMPANY_TYPE_CODES: Record<string, string> = {
  PTC: 'Private Limited Company',
  PLC: 'Public Limited Company',
  OPC: 'One Person Company',
  GOI: 'Government of India Company (Central Govt)',
  SGC: 'State Government Company',
  NPL: 'Not-for-Profit / Section 8 Company',
  FTC: 'Subsidiary of a Foreign Company',
  FLC: 'Financial Lease Company (Public Limited)',
  ULL: 'Unlimited Liability Company (Public)',
  ULT: 'Unlimited Liability Company (Private)',
  GAP: 'Public Company Limited by Guarantee',
  GAT: 'Private Company Limited by Guarantee',
};

export const LISTING_STATUS_CODES: Record<string, 'Listed' | 'Unlisted'> = {
  L: 'Listed',
  U: 'Unlisted',
};

export const MIN_INCORPORATION_YEAR = 1850;

export function getMaxIncorporationYear(): number {
  return new Date().getFullYear();
}
