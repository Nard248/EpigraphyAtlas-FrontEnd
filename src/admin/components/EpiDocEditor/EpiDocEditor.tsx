import { useRef, useEffect, useState, useCallback } from 'react';
import { EditorToolbar } from './EditorToolbar';
import { loadXMLIntoEditor } from './xmlParser';
import { serializeToXML } from './xmlSerializer';
import {
  wrapSelection,
  insertEmpty,
  wrapAbbreviation,
  unwrapSelection,
  insertXMLFragment,
  wrapLigatureFragment,
  insertJoinNode,
  nextXmlIdNumber,
} from './editorActions';
import { parseXMLFragmentToDOM } from './xmlParser';
import { PlacePickerDialog } from './PlacePickerDialog';

const escXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string) => escXml(s).replace(/"/g, '&quot;');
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
  const [pendingLigId, setPendingLigId] = useState<string | null>(null);
  const [placePickerOpen, setPlacePickerOpen] = useState(false);
  // Selection stashed when opening an async modal (the contenteditable loses focus)
  const stashedRangeRef = useRef<Range | null>(null);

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
    } else if (action === 'lig-connect') {
      if (!editorRef.current) return;
      const n = nextXmlIdNumber(editorRef.current, 'lig');
      const newId = `lig${n}`;
      const span = wrapLigatureFragment(newId);
      if (!span) {
        alert('Select a ligature fragment first, then click Link.');
        return;
      }
      if (pendingLigId === null) {
        setPendingLigId(newId);
      } else {
        const joinN = nextXmlIdNumber(editorRef.current, 'j');
        insertJoinNode(editorRef.current, `j${joinN}`, [pendingLigId, newId], 'ligature');
        setPendingLigId(null);
      }
    } else if (action === 'abbr') {
      const expansion = prompt('Expansion text:');
      if (expansion === null) return;
      const kindRaw = prompt(
        'Abbreviation kind:\n• h = honorific (wraps in <emph rend="bold">)\n• g = graphic (plain)\n• (empty) = no @ana',
        'g'
      );
      if (kindRaw === null) return;
      const kind = kindRaw.trim().toLowerCase();
      let ana: string | undefined;
      if (kind === 'h' || kind === 'honorific') ana = 'urn:armepic:abbrtype:honorific';
      else if (kind === 'g' || kind === 'graphic') ana = 'urn:armepic:abbrtype:graphic';
      wrapAbbreviation(expansion, ana);

      // Honorific → wrap the just-inserted <abbr> span in <strong> (serializes to <emph rend="bold">)
      if (ana === 'urn:armepic:abbrtype:honorific') {
        const sel = window.getSelection();
        if (sel && sel.anchorNode) {
          // Find the most recently inserted abbr span (the one containing the caret's previous sibling)
          let cursor: Node | null = sel.anchorNode;
          while (cursor && !(cursor instanceof HTMLElement && cursor.getAttribute('data-epidoc') === 'abbr')) {
            cursor = cursor.previousSibling || cursor.parentNode;
            if (cursor === editorRef.current) { cursor = null; break; }
          }
          if (cursor instanceof HTMLElement) {
            const strong = document.createElement('strong');
            cursor.parentNode?.insertBefore(strong, cursor);
            strong.appendChild(cursor);
          }
        }
      }
    } else if (action.startsWith('dialog:')) {
      // Dialog-based actions for elements needing extra input
      const dialogType = action.slice(7);
      handleDialog(dialogType);
    } else if (action.startsWith('wrap:')) {
      wrapSelection(action.slice(5), attrs);
    } else if (action.startsWith('insert:')) {
      const kind = action.slice(7);
      if (kind === 'gap') {
        const extent = prompt('Gap extent (number or "unknown"):', 'unknown');
        if (extent === null) return;
        insertEmpty('gap', { reason: 'lost', unit: 'char', extent: extent || 'unknown' });
      } else if (kind === 'space') {
        const qty = prompt('Space extent (characters):', '1');
        if (qty === null) return;
        insertEmpty('space', { extent: qty || '1' });
      } else if (kind === 'cb') {
        const n = prompt('Column number:', '2');
        if (n === null) return;
        insertEmpty('cb', { n: n || '2' });
      } else {
        insertEmpty(kind);
      }
    }
    syncVisualToXml();
    markDirtyAndAutoSave();
    editorRef.current?.focus();
  }, [syncVisualToXml, markDirtyAndAutoSave, pendingLigId]);

  // Dialog handlers for complex elements
  const handleDialog = useCallback((dialogType: string) => {
    switch (dialogType) {
      case 'placeName': {
        // Stash current range so we can restore after modal interaction
        const sel = window.getSelection();
        stashedRangeRef.current =
          sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
        setPlacePickerOpen(true);
        break;
      }
      case 'roleName': {
        // Build the full ArmEpiC role/title structure:
        //   <w [lemma=...]><roleName type=X corresp=#Y>[<emph rend="bold">]
        //     <expan ana=...><abbr>A</abbr><ex>E</ex></expan>
        //   [</emph>]</roleName></w>
        const type = prompt(
          'Role type:\n• honorific\n• ecclesiasticalOffice\n• secularTitle\n• royalTitle\n• sanctity',
          'honorific'
        );
        if (type === null) return;
        const corresp = prompt('Person reference (xml:id, e.g. p_Yeghia — without "#"; blank for none):', '');
        if (corresp === null) return;
        const abbr = prompt('Abbreviated form (e.g. Տր). Leave blank if the word is not abbreviated:', '');
        if (abbr === null) return;
        const ex = abbr
          ? prompt('Expansion (e.g. Տեր):', '') ?? ''
          : '';
        const lemma = prompt('Lemma (dictionary form, optional — e.g. տեր):', '') ?? '';

        const isHonorific = type === 'honorific';
        const anaUrn = `urn:armepic:abbrtype:${isHonorific ? 'honorific' : 'graphic'}`;
        const correspAttr = corresp.trim()
          ? ` corresp="${escAttr(corresp.trim().startsWith('#') ? corresp.trim() : '#' + corresp.trim())}"`
          : '';
        const typeAttr = type.trim() ? ` type="${escAttr(type.trim())}"` : '';
        const lemmaAttr = lemma.trim() ? ` lemma="${escAttr(lemma.trim())}"` : '';

        // Inner content: either an abbreviation or the literal selection
        let inner: string;
        if (abbr.trim()) {
          inner = `<expan ana="${escAttr(anaUrn)}">` +
            `<abbr>${escXml(abbr)}</abbr><ex>${escXml(ex)}</ex>` +
            `</expan>`;
          if (isHonorific) inner = `<emph rend="bold">${inner}</emph>`;
        } else {
          // No abbreviation — honorific still gets emph around the selection's text
          const selText = window.getSelection()?.toString() || '';
          inner = escXml(selText || '…');
          if (isHonorific) inner = `<emph rend="bold">${inner}</emph>`;
        }

        const xml =
          `<w${lemmaAttr} pos="n">` +
            `<roleName${typeAttr}${correspAttr}>${inner}</roleName>` +
          `</w>`;

        insertXMLFragment(parseXMLFragmentToDOM(xml));
        break;
      }
      case 'addName': {
        const type = prompt('Name type:\n• epithet\n• toponymic', 'epithet');
        if (type === null) return;
        wrapSelection('addName', type ? { type } : {});
        break;
      }
      case 'date': {
        // ArmEpiC date-in-text: full nested <date><choice><orig><num/></orig><reg>...</reg></choice></date>
        const letters = prompt('Armenian letters (e.g. ՊՂԲ):', '');
        if (letters === null) return;
        const armValueStr = prompt('Armenian numeric value (e.g. 892):', '');
        if (armValueStr === null) return;
        const gregStr = prompt('Gregorian year (e.g. 1443):', '');
        if (gregStr === null) return;

        const armValue = armValueStr.trim();
        const greg = gregStr.trim();
        const esc = (s: string) =>
          s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const escAttr = (s: string) =>
          esc(s).replace(/"/g, '&quot;');

        // If user only supplied letters (no numeric/Gregorian), fall back to a plain <date>
        const xml = (armValue && greg)
          ? (
              `<date calendar="urn:armepic:calendar:armenian"` +
              ` datingMethod="urn:armepic:calendar:gregorian"` +
              ` when-custom="${escAttr(greg)}">` +
              `<choice>` +
                `<orig><num type="armenian" value="${escAttr(armValue)}">${esc(letters)}</num></orig>` +
                `<reg>${esc(armValue)} (<date calendar="urn:armepic:calendar:gregorian" when="${escAttr(greg)}">${esc(greg)}</date>)</reg>` +
              `</choice>` +
              `</date>`
            )
          : `<date>${esc(letters)}</date>`;

        insertXMLFragment(parseXMLFragmentToDOM(xml));
        break;
      }
    }
  }, []);

  const handleExport = useCallback(() => {
    window.open(teiExportUrl, '_blank');
  }, [teiExportUrl]);

  // ─── Place picker result handler ────────────────
  const handlePlacePicked = useCallback((ref: string, _label: string) => {
    // Restore the selection that was active when the modal opened
    if (stashedRangeRef.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(stashedRangeRef.current);
      }
    }

    const range = window.getSelection()?.getRangeAt(0);
    if (!range) return;

    const selText = range.toString();
    if (selText) {
      // Wrap selection as <placeName ref="URN"><w>TEXT</w></placeName>
      const xml = `<placeName ref="${escAttr(ref)}"><w>${escXml(selText)}</w></placeName>`;
      range.deleteContents();
      insertXMLFragment(parseXMLFragmentToDOM(xml));
    } else {
      // Empty selection — insert placeholder the user can fill
      const xml = `<placeName ref="${escAttr(ref)}"><w>…</w></placeName>`;
      insertXMLFragment(parseXMLFragmentToDOM(xml));
    }
    syncVisualToXml();
    markDirtyAndAutoSave();
    editorRef.current?.focus();
  }, [syncVisualToXml, markDirtyAndAutoSave]);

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
        ligaturePending={pendingLigId !== null}
      />

      <PlacePickerDialog
        isOpen={placePickerOpen}
        onClose={() => setPlacePickerOpen(false)}
        onPick={handlePlacePicked}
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
