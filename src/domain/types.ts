export type EntityKind = 'Company' | 'LLP' | 'Unknown';

export type ListingStatus = 'Listed' | 'Unlisted' | 'N/A';

export interface CinSegments {
  listingCode: string;
  industryCode: string;
  stateCode: string;
  year: string;
  companyTypeCode: string;
  registrationNumber: string;
}

export interface ParsedIdentifier {
  lineNumber: number;
  raw: string;
  normalized: string;
  valid: boolean;
  entityKind: EntityKind;
  listingStatus: ListingStatus;
  state: string;
  yearOfIncorporation: string;
  companyType: string;
  industryCode?: string;
  registrationNumber?: string;
  segments?: CinSegments;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
  duplicateOfLine?: number;
}

export interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  duplicates: number;
}
