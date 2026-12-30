import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { FormatGuide } from './components/FormatGuide';
import { Header } from './components/Header';
import { ResultCard } from './components/ResultCard';
import { SAMPLE_IDENTIFIERS } from './data/samples';
import { parseBatch } from './domain/parseBatch';
import type { ParsedIdentifier } from './domain/types';
import { downloadResultsCsv, formatResultsTsv } from './utils/exportCsv';

const MAX_LINES = 200;

type FilterTab = 'all' | 'invalid' | 'valid';

interface CheckedState {
  rows: ParsedIdentifier[];
  overLimit: boolean;
}

function countNonEmptyEntries(text: string): { count: number; over: boolean; first200Text: string } {
  const lines = text.split(/\r?\n/);
  let count = 0;
  const keptLines: string[] = [];

  for (const line of lines) {
    if (line.trim()) {
      count++;
      if (count <= MAX_LINES) {
        keptLines.push(line);
      } else {
        return { count, over: true, first200Text: keptLines.join('\n') };
      }
    } else if (count < MAX_LINES) {
      keptLines.push(line);
    }
  }

  return { count, over: false, first200Text: text };
}

export function App() {
  const [input, setInput] = useState('');
  const [checked, setChecked] = useState<CheckedState | null>(null);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [emptyNotice, setEmptyNotice] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'blocked'>('idle');

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const numbersRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const entryInfo = useMemo(() => countNonEmptyEntries(input), [input]);

  const lineNumbers = useMemo(() => {
    const lineCount = input.split('\n', 10000).length;
    return Array.from({ length: Math.max(8, lineCount) }, (_, i) => i + 1).join('\n');
  }, [input]);

  const syncScroll = () => {
    if (numbersRef.current && inputRef.current) {
      numbersRef.current.scrollTop = inputRef.current.scrollTop;
    }
  };

  const runCheck = (textToCheck = input) => {
    const info = countNonEmptyEntries(textToCheck);
    if (info.count === 0) {
      setEmptyNotice(true);
      inputRef.current?.focus();
      return;
    }
    setEmptyNotice(false);
    const { results } = parseBatch(info.first200Text);
    setChecked({ rows: results, overLimit: info.over });
    setFilter('all');

    requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
      if (window.innerWidth <= 760) {
        panelRef.current?.scrollIntoView();
      }
    });
  };

  const handleInputChange = (nextValue: string) => {
    setInput(nextValue);
    setChecked(null);
    setEmptyNotice(false);
  };

  const handleLoadSample = () => {
    setInput(SAMPLE_IDENTIFIERS);
    setEmptyNotice(false);
    runCheck(SAMPLE_IDENTIFIERS);
  };

  const handleClear = () => {
    setInput('');
    setChecked(null);
    setEmptyNotice(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCheck();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      runCheck();
    }
  };

  const handleEditLine = (lineNumber: number) => {
    const textarea = inputRef.current;
    if (!textarea) return;
    const lines = input.split('\n');
    const start = lines.slice(0, lineNumber - 1).reduce((sum, l) => sum + l.length + 1, 0);
    const end = start + (lines[lineNumber - 1]?.length ?? 0);
    textarea.focus();
    textarea.setSelectionRange(start, end);
    textarea.scrollTop = Math.max(0, (lineNumber - 2) * 32);
  };

  const visibleRows = useMemo(() => {
    if (!checked) return [];
    if (filter === 'invalid') return checked.rows.filter((r) => !r.valid);
    if (filter === 'valid') return checked.rows.filter((r) => r.valid);
    return checked.rows;
  }, [checked, filter]);

  const validCount = useMemo(
    () => (checked ? checked.rows.filter((r) => r.valid).length : 0),
    [checked],
  );

  const handleCopy = async () => {
    const text = formatResultsTsv(visibleRows);
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.top = '0';
      document.body.append(temp);
      temp.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      temp.remove();
    }
    setCopyStatus(ok ? 'copied' : 'blocked');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const noticeText = entryInfo.over
    ? 'Only the first 200 non-empty lines will be checked and exported. Split the rest into another batch.'
    : emptyNotice
      ? 'Enter at least one CIN or LLPIN, or load the sample.'
      : '';

  const copyLabel =
    copyStatus === 'copied'
      ? 'Copied ✓'
      : copyStatus === 'blocked'
        ? 'Copy blocked'
        : 'Copy results';

  return (
    <>
      <Header />
      <main>
        <form onSubmit={handleSubmit}>
          <div className="row">
            <h2>
              <label htmlFor="input">Your list</label>
            </h2>
            <button
              type="button"
              id="sample"
              hidden={entryInfo.count > 0}
              onClick={handleLoadSample}
            >
              Load sample
            </button>
          </div>
          <p id="hint">Paste one CIN or LLPIN per line. Blank lines are skipped.</p>
          <div className="editor">
            <div id="numbers" ref={numbersRef} aria-hidden="true">
              {lineNumbers}
            </div>
            <textarea
              id="input"
              ref={inputRef}
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              onScroll={syncScroll}
              onKeyDown={handleKeyDown}
              wrap="off"
              spellCheck={false}
              autoComplete="off"
              aria-describedby="hint counter notice"
              placeholder={'L17110MH1973PLC019786\nAAA-1234'}
            />
          </div>
          <div className="row">
            <span id="counter">
              {entryInfo.over ? '200+' : entryInfo.count} / 200 entries
            </span>
            <button
              type="button"
              id="clear"
              disabled={!input}
              onClick={handleClear}
            >
              Clear list
            </button>
          </div>
          <div role="alert" id="notice">
            {noticeText}
          </div>
          <div className="row actions">
            <button type="submit" id="check">
              Check numbers &nbsp; →
            </button>
            <small>Ctrl / ⌘ + Enter</small>
          </div>
        </form>

        <section tabIndex={-1} id="panel" ref={panelRef}>
          <div className="row">
            <h2 id="title">{checked ? 'Results' : 'Format guide'}</h2>
            <div id="exportRow" hidden={!checked}>
              <button type="button" id="copy" onClick={handleCopy}>
                {copyLabel}
              </button>
              <button
                type="button"
                id="csv"
                onClick={() => downloadResultsCsv(visibleRows)}
              >
                Export CSV ↓
              </button>
            </div>
          </div>

          <div id="summary" role="status">
            {checked
              ? `${checked.rows.length} checked · ${validCount} valid · ${
                  checked.rows.length - validCount
                } invalid${
                  checked.overLimit ? ' · Limit reached. Remaining entries skipped.' : ''
                }`
              : 'CIN · Corporate Identity Number · 21 characters'}
          </div>

          <nav id="filters" aria-label="Filter results" hidden={!checked}>
            <button
              type="button"
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              aria-pressed={filter === 'invalid'}
              disabled={checked ? validCount === checked.rows.length : false}
              onClick={() => setFilter('invalid')}
            >
              Invalid
            </button>
            <button
              type="button"
              aria-pressed={filter === 'valid'}
              disabled={checked ? validCount === 0 : false}
              onClick={() => setFilter('valid')}
            >
              Valid
            </button>
          </nav>

          {!checked ? (
            <FormatGuide />
          ) : (
            <div id="results">
              {visibleRows.map((item) => (
                <ResultCard
                  key={`${item.lineNumber}-${item.raw}`}
                  item={item}
                  onEditLine={handleEditLine}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <footer className="row">
        <small>Checks run on this device. Your list stays in the browser.</small>
        <small>Up to 200 entries per check</small>
      </footer>
    </>
  );
}

export default App;
