import { describe, it, expect } from 'vitest';
import { buildRoleNameXml } from '../fragments';

describe('buildRoleNameXml', () => {
  // ── Issue 7: roleName wraps the word token, not vice versa ──
  it('wraps <w> inside <roleName> (issue 7)', () => {
    const xml = buildRoleNameXml({ type: 'ecclesiasticalOffice', lemma: 'կաթողիկոս', selectionText: 'Կաթողիկէս' });
    expect(xml).toBe(
      '<roleName type="ecclesiasticalOffice"><w lemma="կաթողիկոս" pos="n">Կաթողիկէս</w></roleName>'
    );
    // the inverse nesting must NOT appear
    expect(xml).not.toMatch(/<w[^>]*>\s*<roleName/);
  });

  // ── Issue 5b: honorific never wrapped in <emph> ──
  it('does not emit <emph> for a honorific role (issue 5b)', () => {
    const xml = buildRoleNameXml({ type: 'honorific', abbr: 'Տր', ex: 'Տեր', lemma: 'տեր' });
    expect(xml).not.toContain('<emph');
    expect(xml).toContain('<expan ana="urn:armepic:abbrtype:honorific"><abbr>Տր</abbr><ex>Տեր</ex></expan>');
    expect(xml).toMatch(/^<roleName type="honorific"><w lemma="տեր" pos="n"><expan/);
  });

  it('adds a # to a bare person corresp', () => {
    const xml = buildRoleNameXml({ type: 'honorific', corresp: 'p_Ghazar', selectionText: 'տեր' });
    expect(xml).toContain('corresp="#p_Ghazar"');
  });
});
