import { buildSegments } from '../domain/segments';
import type { ParsedIdentifier } from '../domain/types';

interface ResultCardProps {
  item: ParsedIdentifier;
}

function getFields(item: ParsedIdentifier): Array<[string, string]> {
  if (!item.valid) return [];

  if (item.entityKind === 'Company') {
    const stateCode = item.segments?.stateCode;
    const typeCode = item.segments?.companyTypeCode;
    return [
      [
        'Listing status',
        item.listingStatus === 'Listed' ? 'Listed on a stock exchange' : 'Unlisted',
      ],
      ['Company or LLP', 'Company'],
      ['Industry code (NIC)', item.industryCode ?? ''],
      ['State', stateCode ? `${item.state} (${stateCode})` : item.state],
      ['Year of incorporation', item.yearOfIncorporation],
      ['Company type', typeCode ? `${item.companyType} (${typeCode})` : item.companyType],
      ['Registration number', item.registrationNumber ?? ''],
    ];
  }

  if (item.entityKind === 'LLP') {
    const [prefix = '', serial = ''] = item.normalized.split('-');
    return [
      ['Entity type', 'Limited Liability Partnership (LLP)'],
      ['LLP prefix', prefix],
      ['Serial number', serial],
    ];
  }

  return [];
}

export function ResultCard({ item }: ResultCardProps) {
  const ok = item.valid;
  const segments = buildSegments(item);
  const fields = getFields(item);
  const subtitle =
    item.entityKind === 'LLP'
      ? 'LLP Identification Number'
      : 'Corporate Identity Number';

  return (
    <article className={`result ${ok ? 'valid' : 'invalid'}`}>
      <div className="rhead">
        <div>
          <div className="code">{item.normalized}</div>
          <div className="kind-subtitle">{subtitle}</div>
        </div>
        <span className={`verdict ${ok ? 'valid' : 'invalid'}`}>
          {ok ? 'Valid format' : 'Invalid'}
        </span>
      </div>

      {segments && segments.length > 0 && (
        <div className="segs" role="img" aria-label={`Breakdown of ${item.normalized}`}>
          {segments.map((seg, idx) => (
            <div
              key={idx}
              className={`seg ${seg.cls ?? ''} ${seg.bad ? 'bad-seg' : ''}`.trim()}
            >
              {seg.text}
              <small>{seg.label}</small>
            </div>
          ))}
        </div>
      )}

      {fields.length > 0 && (
        <dl>
          {fields.map(([label, val]) => (
            <div key={label} style={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
      )}

      {!ok && (
        <div className="errors">
          {item.errors.map((err, idx) => (
            <div key={idx}>{err}</div>
          ))}
        </div>
      )}
    </article>
  );
}
