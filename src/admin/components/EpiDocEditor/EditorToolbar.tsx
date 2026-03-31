import './EpiDocEditor.css';

interface ToolbarProps {
  onAction: (action: string, attrs?: Record<string, string>) => void;
  onSave: () => void;
  onExport: () => void;
  status: 'ready' | 'saving' | 'saved' | 'error' | 'dirty';
}

interface ToolbarButton {
  label: string;
  action: string;
  attrs?: Record<string, string>;
  title: string;
  shortcut?: string;
  group: string;
}

const buttons: ToolbarButton[] = [
  // Text markup
  { label: 'Lig', action: 'wrap:hi', attrs: { rend: 'ligature' }, title: 'Ligature', shortcut: 'Ctrl+L', group: 'markup' },
  { label: 'T̄', action: 'wrap:hi', attrs: { rend: 'titulus' }, title: 'Honorific line (titulus)', shortcut: 'Ctrl+T', group: 'markup' },
  { label: 'Abbr', action: 'abbr', title: 'Abbreviation → expansion', shortcut: 'Ctrl+B', group: 'markup' },
  { label: '[…]', action: 'wrap:supplied', title: 'Supplied text', shortcut: 'Ctrl+U', group: 'markup' },
  { label: '?', action: 'wrap:unclear', title: 'Unclear text', shortcut: 'Ctrl+;', group: 'markup' },

  // Structural
  { label: 'W', action: 'wrap:w', title: 'Mark as word', shortcut: 'Ctrl+W', group: 'structure' },
  { label: '↵', action: 'insert:lb', title: 'Line break', group: 'structure' },
  { label: '‖', action: 'insert:cb', title: 'Column break', group: 'structure' },
  { label: '⌀', action: 'insert:gap', title: 'Lacuna / gap', shortcut: 'Ctrl+G', group: 'structure' },
  { label: '⎵', action: 'insert:space', title: 'Vacant space', group: 'structure' },

  // Named entities
  { label: 'Person', action: 'wrap:persName', title: 'Person name', group: 'entities' },
  { label: 'Place', action: 'wrap:placeName', title: 'Place name', group: 'entities' },
  { label: 'Date', action: 'wrap:date', title: 'Date', group: 'entities' },
  { label: '#', action: 'wrap:num', title: 'Numeral', shortcut: 'Ctrl+M', group: 'entities' },

  // Symbols
  { label: '✱', action: 'wrap:g', attrs: { type: 'unknown-mark' }, title: 'Unknown mark', shortcut: 'Ctrl+K', group: 'symbols' },
  { label: '❋', action: 'wrap:g', attrs: { type: 'decoration' }, title: 'Decoration', shortcut: 'Ctrl+D', group: 'symbols' },
  { label: '☆', action: 'wrap:g', attrs: { type: 'symbol' }, title: 'Symbol', shortcut: 'Ctrl+Y', group: 'symbols' },

  // Edit
  { label: '✕', action: 'unwrap', title: 'Remove annotation', group: 'edit' },
];

const groups = ['markup', 'structure', 'entities', 'symbols', 'edit'] as const;

const statusLabels: Record<string, string> = {
  ready: 'Ready',
  saving: 'Saving...',
  saved: 'Saved',
  error: 'Error saving',
  dirty: 'Unsaved changes',
};

const statusColors: Record<string, string> = {
  ready: 'var(--color-text-muted)',
  saving: 'var(--color-info)',
  saved: 'var(--color-success)',
  error: 'var(--color-error)',
  dirty: 'var(--color-warning)',
};

export function EditorToolbar({ onAction, onSave, onExport, status }: ToolbarProps) {
  return (
    <div className="editor-toolbar">
      <div className="toolbar-groups">
        {groups.map((group) => {
          const groupBtns = buttons.filter((b) => b.group === group);
          return (
            <div key={group} className="toolbar-group">
              {groupBtns.map((btn) => (
                <button
                  key={btn.action + JSON.stringify(btn.attrs)}
                  className="toolbar-btn"
                  title={`${btn.title}${btn.shortcut ? ` (${btn.shortcut})` : ''}`}
                  onMouseDown={(e) => {
                    e.preventDefault(); // Prevent losing selection
                    onAction(btn.action, btn.attrs);
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      <div className="toolbar-right">
        <span className="toolbar-status" style={{ color: statusColors[status] }}>
          {statusLabels[status]}
        </span>
        <button className="toolbar-save-btn" onMouseDown={(e) => { e.preventDefault(); onSave(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Save
        </button>
        <button className="toolbar-export-btn" onMouseDown={(e) => { e.preventDefault(); onExport(); }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          TEI
        </button>
      </div>
    </div>
  );
}
