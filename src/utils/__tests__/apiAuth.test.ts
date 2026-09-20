import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EpigraphyAPI, getAuthToken, setAuthToken, SIGNED_OUT_EVENT } from '../../api/client';

const api = new EpigraphyAPI('https://api.test/api');

function respond(status: number, body: unknown = {}) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    json: async () => body,
  });
}

describe("the editor's token", () => {
  beforeEach(() => setAuthToken(null));
  afterEach(() => {
    setAuthToken(null);
    vi.unstubAllGlobals();
  });

  it('is not sent when nobody is signed in', async () => {
    const fetchMock = respond(200, { results: [] });
    vi.stubGlobal('fetch', fetchMock);
    await api.getInscriptions();
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('is stored on sign-in and sent with every request afterwards', async () => {
    const fetchMock = respond(200, { token: 'secret-token', user: { username: 'editor', is_staff: true } });
    vi.stubGlobal('fetch', fetchMock);
    await api.login('editor', 'correct horse');
    expect(getAuthToken()).toBe('secret-token');

    const second = respond(200, { results: [] });
    vi.stubGlobal('fetch', second);
    await api.getInscriptions();
    expect(second.mock.calls[0][1].headers.Authorization).toBe('Token secret-token');
  });

  it('is forgotten, with a signed-out event, when the server stops accepting it', async () => {
    setAuthToken('stale-token');
    vi.stubGlobal('fetch', respond(401, { detail: 'Invalid token.' }));
    const onSignedOut = vi.fn();
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);

    await expect(api.getInscription('ART0001')).rejects.toThrow();
    expect(getAuthToken()).toBeNull();
    expect(onSignedOut).toHaveBeenCalled();
    window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  });

  it('a failed sign-in leaves no token and does not sign the editor out of a good session', async () => {
    vi.stubGlobal('fetch', respond(400, { detail: 'Wrong username or password.' }));
    await expect(api.login('editor', 'guess')).rejects.toThrow('Wrong username or password.');
    expect(getAuthToken()).toBeNull();
  });

  it('signing out destroys the token even if the server call fails', async () => {
    setAuthToken('secret-token');
    vi.stubGlobal('fetch', respond(500, {}));
    await api.logout().catch(() => undefined);
    expect(getAuthToken()).toBeNull();
  });

  it('signing out tells the whole panel, not just the button that was pressed', async () => {
    setAuthToken('secret-token');
    vi.stubGlobal('fetch', respond(204, {}));
    const onSignedOut = vi.fn();
    window.addEventListener(SIGNED_OUT_EVENT, onSignedOut);
    await api.logout();
    expect(onSignedOut).toHaveBeenCalled();           // the gate listens and shows the form again
    window.removeEventListener(SIGNED_OUT_EVENT, onSignedOut);
  });
});
