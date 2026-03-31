import { useRef, useEffect, useState, useCallback } from 'react';
import { EditorToolbar } from './EditorToolbar';
import { loadXMLIntoEditor } from './xmlParser';
import { serializeToXML } from './xmlSerializer';
import { wrapSelection, insertEmpty, wrapAbbreviation, unwrapSelection } from './editorActions';
import './EpiDocEditor.css';

interface EpiDocEditorProps {
  inscriptionId: number;
  xmlId: string;
  initialXml: string;
  onSave: (xml: string, plainText: string) => Promise<void>;
  teiExportUrl: string;
}

type EditorStatus = 'ready' | 'saving' | 'saved' | 'error' | 'dirty';

/**
 * Side-by-side EpiDoc editor: visual contenteditable on the left,
 * live-synced XML source on the right. Both are always visible and editable.
 */
export function EpiDocEditor({
  initialXml,
  onSave,
  teiExportUrl,
}: EpiDocEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [xmlSource, setXmlSource] = useState('');
  const [status, setStatus] = useState<EditorStatus>('ready');
  const [xmlParseError, setXmlParseError] = useState<string | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Guard to prevent sync loops: visual→xml→visual→xml...
  const syncingRef = useRef(false);
  const xmlSyncTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load initial XML
  useEffect(() => {
    if (editorRef.current && initialXml) {
      loadXMLIntoEditor(initialXml, editorRef.current);
    }
    setXmlSource(initialXml || '');
  }, [initialXml]);

  // ─── Visual → XML (instant) ─────────────────────
  const syncVisualToXml = useCallback(() => {
    if (syncingRef.current || !editorRef.current) return '';
    syncingRef.current = true;
    const xml = serializeToXML(editorRef.current);
    setXmlSource(xml);
    setXmlParseError(null);
    syncingRef.current = false;
    return xml;
  }, []);

  // ─── XML → Visual (debounced, with validation) ──
  const syncXmlToVisual = useCallback((xml: string) => {
    if (syncingRef.current || !editorRef.current) return;
    const doc = new DOMParser().parseFromString(
      `<ab xmlns="http://www.tei-c.org/ns/1.0">${xml}</ab>`,
      'application/xml'
    );
    const parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      setXmlParseError('XML parse error — visual editor not updated');
      return;
    }
    syncingRef.current = true;
    setXmlParseError(null);
    loadXMLIntoEditor(xml, editorRef.current);
    syncingRef.current = false;
  }, []);

  // ─── Save ───────────────────────────────────────
  const save = useCallback(async () => {
    // Always read from XML source (it's the live-synced source of truth)
    const xml = xmlSource || (editorRef.current ? serializeToXML(editorRef.current) : '');
    const plainText = editorRef.current?.textContent?.trim() || '';
    setStatus('saving');
    try {
      await onSave(xml, plainText);
      setStatus('saved');
      setTimeout(() => setStatus('ready'), 2000);
    } catch {
      setStatus('error');
    }
  }, [xmlSource, onSave]);

  // ─── Auto-save debounce ─────────────────────────
  const markDirtyAndAutoSave = useCallback(() => {
    setStatus('dirty');
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => save(), 5000);
  }, [save]);

  // ─── Visual editor input → sync to XML panel ───
  const handleVisualInput = useCallback(() => {
    syncVisualToXml();
    markDirtyAndAutoSave();
  }, [syncVisualToXml, markDirtyAndAutoSave]);

  // ─── XML textarea input → sync to visual (debounced 400ms) ──
  const handleXmlChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newXml = e.target.value;
    setXmlSource(newXml);
    setXmlParseError(null);
    markDirtyAndAutoSave();

    // Debounce the XML → visual sync to avoid thrashing while typing
    clearTimeout(xmlSyncTimerRef.current);
    xmlSyncTimerRef.current = setTimeout(() => {
      syncXmlToVisual(newXml);
    }, 400);
  }, [markDirtyAndAutoSave, syncXmlToVisual]);

  // ─── Keyboard shortcuts (visual panel) ──────────
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;

    const key = e.key.toLowerCase();
    let handled = true;

    switch (key) {
      case 's': save(); break;
      case 'l': wrapSelection('hi', { rend: 'ligature' }); syncVisualToXml(); break;
      case 't': wrapSelection('hi', { rend: 'titulus' }); syncVisualToXml(); break;
      case 'b': {
        const expansion = prompt('Expansion text:');
        if (expansion !== null) { wrapAbbreviation(expansion); syncVisualToXml(); }
        break;
      }
      case 'u': wrapSelection('supplied'); syncVisualToXml(); break;
      case ';': wrapSelection('unclear'); syncVisualToXml(); break;
      case 'w': wrapSelection('w'); syncVisualToXml(); break;
      case 'm': wrapSelection('num'); syncVisualToXml(); break;
      case 'k': wrapSelection('g', { type: 'unknown-mark' }); syncVisualToXml(); break;
      case 'd': wrapSelection('g', { type: 'decoration' }); syncVisualToXml(); break;
      case 'y': wrapSelection('g', { type: 'symbol' }); syncVisualToXml(); break;
      case 'g': insertEmpty('gap'); syncVisualToXml(); break;
      default: handled = false;
    }

    if (handled) {
      e.preventDefault();
      markDirtyAndAutoSave();
    }
  }, [save, syncVisualToXml, markDirtyAndAutoSave]);

  // Enter → insert lb
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      insertEmpty('lb');
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.insertNode(document.createElement('br'));
        range.collapse(false);
      }
      syncVisualToXml();
      markDirtyAndAutoSave();
    }
  }, [syncVisualToXml, markDirtyAndAutoSave]);

  // Ctrl+S in XML panel
  const handleXmlKeyDown = useCallback((e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      save();
    }
  }, [save]);

  // ─── Toolbar actions ────────────────────────────
  const handleToolbarAction = useCallback((action: string, attrs?: Record<string, string>) => {
    if (action === 'unwrap') {
      unwrapSelection();
    } else if (action === 'abbr') {
      const expansion = prompt('Expansion text:');
      if (expansion !== null) wrapAbbreviation(expansion);
    } else if (action.startsWith('wrap:')) {
      wrapSelection(action.slice(5), attrs);
    } else if (action.startsWith('insert:')) {
      const kind = action.slice(7);
      if (kind === 'gap') {
        const extent = prompt('Gap extent (number or "unknown"):', 'unknown');
        insertEmpty('gap', { reason: 'lost', unit: 'char', extent: extent || 'unknown' });
      } else if (kind === 'space') {
        const qty = prompt('Space extent (characters):', '1');
        insertEmpty('space', { extent: qty || '1' });
      } else if (kind === 'cb') {
        const n = prompt('Column number:', '2');
        insertEmpty('cb', { n: n || '2' });
      } else {
        insertEmpty(kind);
      }
    }
    syncVisualToXml();
    markDirtyAndAutoSave();
    editorRef.current?.focus();
  }, [syncVisualToXml, markDirtyAndAutoSave]);

  const handleExport = useCallback(() => {
    window.open(teiExportUrl, '_blank');
  }, [teiExportUrl]);

  // Warn on unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (status === 'dirty') { e.preventDefault(); }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [status]);

  return (
    <div className="epidoc-editor-container">
      {/* Toolbar */}
      <EditorToolbar
        onAction={handleToolbarAction}
        onSave={save}
        onExport={handleExport}
        status={status}
      />

      {/* Side-by-side panels */}
      <div className="editor-split">
        {/* Left: Visual editor */}
        <div className="editor-split-panel editor-split-visual">
          <div className="editor-panel-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Visual Editor
          </div>
          <div
            ref={editorRef}
            className="epidoc-editor-content"
            contentEditable
            spellCheck={false}
            onInput={handleVisualInput}
            onKeyDown={handleKeyDown}
            onKeyPress={handleKeyPress}
            suppressContentEditableWarning
          />
        </div>

        {/* Resize handle */}
        <div className="editor-split-divider" />

        {/* Right: XML source */}
        <div className="editor-split-panel editor-split-xml">
          <div className="editor-panel-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            TEI XML Source
            {xmlParseError && <span className="xml-error-badge" title={xmlParseError}>error</span>}
          </div>
          <textarea
            className="epidoc-xml-source editable"
            value={xmlSource}
            onChange={handleXmlChange}
            onKeyDown={handleXmlKeyDown}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
