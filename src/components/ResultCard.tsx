import { buildSegments } from '../domain/segments';
import type { ParsedIdentifier } from '../domain/types';

interface ResultCardProps {
  item: ParsedIdentifier;
  onEditLine: (lineNumber: number) => void;
}

function getKindHeader(item: ParsedIdentifier): string {
  if (item.entityKind === 'Company') return 'Company · CIN';
  if (item.entityKind === 'LLP') return 'Limited liability partnership · LLPIN';
  return 'Unknown identifier';
}

function getDisplayFields(item: ParsedIdentifier): Array<[string, string]> {
  if (item.entityKind === 'Company') {
    const stateCode = item.segments?.stateCode;
    const typeCode = item.segments?.companyTypeCode;
    return [
      [
        'Listing status',
        item.listingStatus === 'Listed' ? 'Listed on a stock exchange' : 'Unlisted',
      ],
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
      ['LLP prefix', prefix],
      ['Serial number', serial],
    ];
  }

  return [];
}

export function ResultCard({ item, onEditLine }: ResultCardProps) {
  const ok = item.valid;
  const displayValue =
    item.normalized.length > 70
      ? `${item.normalized.slice(0, 52)}… (${item.normalized.length} characters)`
      : item.normalized;
  const segments = buildSegments(item);
  const fields = ok ? getDisplayFields(item) : [];

  return (
    <article className={`result ${ok ? 'valid' : 'invalid'}`}>
      <div className="rhead">
        <div>
          <small>
            Line {item.lineNumber} · {getKindHeader(item)}
            {item.duplicateOfLine ? ` · Repeat of line ${item.duplicateOfLine}` : ''}
          </small>
          <div className="code">{displayValue}</div>
        </div>
        <span className="verdict">{ok ? '✓ Valid format' : '× Invalid'}</span>
      </div>

      {segments && segments.length > 0 && (
        <div className="segs">
          {segments.map((seg, idx) => (
            <div
              key={idx}
              className={`seg ${seg.cls ?? ''} ${seg.bad ? 'bad-seg' : ''}`.trim()}
            >
              {seg.text}
              <small>
                {seg.bad ? '! ' : ''}
                {seg.label}
              </small>
            </div>
          ))}
        </div>
      )}

      {ok ? (
        <>
          <dl>
            {fields.map(([label, val]) => (
              <div key={label} style={{ display: 'contents' }}>
                <dt>{label}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          {item.entityKind === 'LLP' && (
            <p>
              LLPINs do not encode listing status, industry, state, incorporation year or
              company type.
            </p>
          )}
        </>
      ) : (
        <>
          <div className="errors">
            {item.errors.map((err, idx) => (
              <div key={idx}>{err}</div>
            ))}
          </div>
          <button type="button" onClick={() => onEditLine(item.lineNumber)}>
            Edit line {item.lineNumber}
          </button>
        </>
      )}
    </article>
  );
}
