import { parseLine } from '../domain/parseBatch';
import { buildSegments } from '../domain/segments';

const EXAMPLE_ITEM = parseLine('L17110MH1973PLC019786', 1);
const EXAMPLE_SEGMENTS = buildSegments(EXAMPLE_ITEM) ?? [];

export function FormatGuide() {
  const stateCode = EXAMPLE_ITEM.segments?.stateCode;
  const typeCode = EXAMPLE_ITEM.segments?.companyTypeCode;

  const fields: Array<[string, string]> = [
    [
      'Listing status',
      EXAMPLE_ITEM.listingStatus === 'Listed' ? 'Listed on a stock exchange' : 'Unlisted',
    ],
    ['Industry code (NIC)', EXAMPLE_ITEM.industryCode ?? ''],
    ['State', stateCode ? `${EXAMPLE_ITEM.state} (${stateCode})` : EXAMPLE_ITEM.state],
    ['Year of incorporation', EXAMPLE_ITEM.yearOfIncorporation],
    [
      'Company type',
      typeCode ? `${EXAMPLE_ITEM.companyType} (${typeCode})` : EXAMPLE_ITEM.companyType,
    ],
    ['Registration number', EXAMPLE_ITEM.registrationNumber ?? ''],
  ];

  return (
    <div id="guide">
      <div id="example">
        <div className="segs">
          {EXAMPLE_SEGMENTS.map((seg, idx) => (
            <div key={idx} className={`seg ${seg.cls ?? ''}`}>
              {seg.text}
              <small>{seg.label}</small>
            </div>
          ))}
        </div>
        <dl>
          {fields.map(([label, value]) => (
            <div key={label} style={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <h3>LLPIN · Limited liability partnership</h3>
      <p>
        <code>AAA-1234</code>Three letters, a hyphen and four digits.
      </p>
      <p>LLPINs don’t encode a state, incorporation year or listing status.</p>
    </div>
  );
}
