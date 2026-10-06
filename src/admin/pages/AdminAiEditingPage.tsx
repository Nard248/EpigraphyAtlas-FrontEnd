import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api';
import type { McpKey } from '../../api';
import './AdminAiEditingPage.css';

const EXPIRY_CHOICES = [30, 90, 180, 365];

function when(value: string | null) {
  return value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
}

function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="ai-copy">
      <code aria-label={label}>{value}</code>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          } catch {
            /* clipboard refused: the value stays selectable */
          }
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/**
 * Editing through an AI assistant: each editor makes a personal key here and adds the editors' MCP
 * server to Claude with it. The key is shown once; it only edits inscriptions (no deleting, no
 * identifier changes), every change is recorded under the editor's name and can be reverted.
 */
export default function AdminAiEditingPage() {
  const queryClient = useQueryClient();
  const keysQuery = useQuery({ queryKey: ['admin', 'mcp-keys'], queryFn: () => api.getMcpKeys() });
  const keys: McpKey[] = keysQuery.data?.keys ?? [];
  const [actionError, setError] = useState<string | null>(null);
  const error = actionError ?? (keysQuery.error ? keysQuery.error.message : null);
  const [name, setName] = useState('Claude');
  const [days, setDays] = useState(90);
  const [created, setCreated] = useState<McpKey | null>(null);
  const [confirming, setConfirming] = useState<number | null>(null);
  const url = api.mcpAdminUrl();

  const load = () => queryClient.invalidateQueries({ queryKey: ['admin', 'mcp-keys'] });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreated(await api.createMcpKey(name.trim() || 'Claude', days));
      setError(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The key could not be made.');
    }
  };

  const revoke = async (id: number) => {
    try {
      await api.revokeMcpKey(id);
      setConfirming(null);
      if (created?.id === id) setCreated(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The key could not be revoked.');
    }
  };

  return (
    <div className="ai-editing">
      <header className="ai-editing__header">
        <h1>AI editing</h1>
        <p>
          Edit inscriptions by talking to Claude. Every change is checked (the edition must stay valid EpiDoc),
          saved and published at once, and recorded in the record's history under your name — any change can be
          reverted. Keys can only edit inscriptions: they cannot delete records, change identifiers or reach the
          rest of the admin.
        </p>
      </header>

      {error && <p className="ai-editing__error" role="alert">{error}</p>}

      <section className="ai-editing__section">
        <h2>1. Make your key</h2>
        <form className="ai-editing__form" onSubmit={create}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="e.g. Claude on my laptop" />
          </label>
          <label>
            Expires after
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {EXPIRY_CHOICES.map((d) => <option key={d} value={d}>{d} days</option>)}
            </select>
          </label>
          <button type="submit" className="ai-editing__primary">Make a key</button>
        </form>
        {created?.key && (
          <div className="ai-editing__new-key" role="status">
            <strong>Your new key — copy it now, it will not be shown again:</strong>
            <CopyField value={created.key} label="New editing key" />
          </div>
        )}
      </section>

      <section className="ai-editing__section">
        <h2>2. Add the editors' connector to Claude</h2>
        <ol className="ai-editing__steps">
          <li>In Claude (claude.ai or the desktop app): <em>Settings → Connectors → Add custom connector</em>.</li>
          <li>Name it, e.g. <q>Epigraphy (editing)</q>, and use this address:<CopyField value={url} label="Editors' MCP address" /></li>
          <li>
            Authentication: choose <strong>No sign-in</strong> (Claude may have pre-selected <em>Sign in now</em>; the orange
            warning that follows can be ignored — the key below takes the place of a sign-in).
          </li>
          <li>
            Under <em>Request headers</em> → <em>Add header</em>: pick <code>x-api-key</code> from the list of header names and
            paste your key as its value. (Claude accepts only the names in its list; a custom name is refused.)
          </li>
          <li>Add it, switch it on in a chat, and ask — e.g. <q>Correct the English translation of ART0004: …</q>.</li>
        </ol>
        <p className="ai-editing__note">
          Claude shows each edit before saving it and asks you to confirm. Claude Code:{' '}
          <code>claude mcp add --transport http atlas-editing {url} --header "x-api-key: amk_…"</code>
        </p>
      </section>

      <section className="ai-editing__section">
        <h2>Your keys</h2>
        {keys.length === 0 ? (
          <p className="ai-editing__note">You have no keys yet.</p>
        ) : (
          <table className="ai-editing__keys">
            <thead>
              <tr><th>Name</th><th>Key</th><th>Made</th><th>Expires</th><th>Last used</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id} className={k.active ? undefined : 'is-inactive'}>
                  <td>{k.name}</td>
                  <td><code>{k.prefix}…</code></td>
                  <td>{when(k.created_at)}</td>
                  <td>{when(k.expires_at)}</td>
                  <td>{when(k.last_used_at)}</td>
                  <td>{k.revoked_at ? 'Revoked' : k.active ? 'Active' : 'Expired'}</td>
                  <td>
                    {k.active && (confirming === k.id ? (
                      <span className="ai-editing__confirm">
                        <button type="button" className="ai-editing__danger" onClick={() => revoke(k.id)}>Revoke now</button>
                        <button type="button" onClick={() => setConfirming(null)}>Keep</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirming(k.id)}>Revoke</button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="ai-editing__note">Revoke a key at once if a device is lost; make a new one when it expires.</p>
      </section>
    </div>
  );
}
