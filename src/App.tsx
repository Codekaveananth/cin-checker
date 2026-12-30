import { useState, type KeyboardEvent } from 'react';
import { Header } from './components/Header';
import { ResultCard } from './components/ResultCard';
import { SAMPLE_IDENTIFIERS } from './data/samples';
import { parseBatch } from './domain/parseBatch';
import type { ParsedIdentifier } from './domain/types';
import { downloadResultsCsv, formatPlainTextResults } from './utils/exportCsv';

const MAX_LINES = 200;

interface CheckedBatch {
  items: ParsedIdentifier[];
  truncated: boolean;
  total: number;
}

function cleanAndParse(text: string): CheckedBatch | null {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/["',;]/g, '').replace(/\s+/g, '').toUpperCase())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const truncated = lines.length > MAX_LINES;
  const { results } = parseBatch(lines.slice(0, MAX_LINES).join('\n'));
  return {
    items: results,
    truncated,
    total: lines.length,
  };
}

export function App() {
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState<CheckedBatch | null>(null);
  const [copyLabel, setCopyLabel] = useState('Copy results');

  const runCheck = (text = input) => {
    setChecked(cleanAndParse(text));
  };

  const handleLoadSample = () => {
    setInput(SAMPLE_IDENTIFIERS);
    runCheck(SAMPLE_IDENTIFIERS);
  };

  const handleClear = () => {
    setInput('');
    setChecked(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      runCheck();
    }
  };

  const handleCopy = async () => {
    if (!checked) return;
    try {
      await navigator.clipboard.writeText(formatPlainTextResults(checked.items));
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy failed');
    }
    setTimeout(() => setCopyLabel('Copy results'), 1500);
  };

  const validCount = checked ? checked.items.filter((item) => item.valid).length : 0;
  const invalidCount = checked ? checked.items.length - validCount : 0;

  return (
    <div className="wrap">
      <Header />

      <div className="grid">
        <section className="panel" aria-labelledby="inlabel">
          <label id="inlabel" htmlFor="input">
            Paste CINs or LLPINs
          </label>
          <textarea
            id="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            placeholder={'L17110MH1973PLC019786\nAAA-1234'}
          />
          <p className="hint">
            One per line. Spaces, commas and quotes are ignored. Press Ctrl+Enter to check.
          </p>
          <div className="actions">
            <button id="check" type="button" onClick={() => runCheck()}>
              Check
            </button>
            <button
              id="sample"
              className="ghost"
              type="button"
              onClick={handleLoadSample}
            >
              Load sample
            </button>
            <button id="clear" className="ghost" type="button" onClick={handleClear}>
              Clear
            </button>
          </div>
        </section>

        <section className="panel" aria-live="polite" aria-label="Results">
          <div id="summary" className="summary">
            {checked && (
              <>
                <span className="pill">{checked.items.length} checked</span>
                <span className="pill ok">{validCount} valid</span>
                <span className="pill bad">{invalidCount} invalid</span>
              </>
            )}
          </div>

          <div id="notice" className="notice">
            {checked?.truncated
              ? `Only the first ${MAX_LINES} of ${checked.total} lines were checked. Split the list to check the rest.`
              : ''}
          </div>

          <div id="results">
            {!checked ? (
              <div className="empty">
                <strong>Nothing to check yet</strong>
                Paste one or more numbers on the left, or load the sample to see how results
                look.
              </div>
            ) : (
              checked.items.map((item) => (
                <ResultCard key={`${item.lineNumber}-${item.raw}`} item={item} />
              ))
            )}
          </div>

          <div className="actions" id="exportRow" hidden={!checked}>
            <button id="copy" className="ghost" type="button" onClick={handleCopy}>
              {copyLabel}
            </button>
            <button
              id="csv"
              className="ghost"
              type="button"
              onClick={() => checked && downloadResultsCsv(checked.items)}
            >
              Download CSV
            </button>
          </div>
        </section>
      </div>

      <footer>
        This tool checks format and structure only. It does not confirm that a company or LLP
        exists or is active. For that, check the MCA portal or filesure.in.
      </footer>
    </div>
  );
}

export default App;
