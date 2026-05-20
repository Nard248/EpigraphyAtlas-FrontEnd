/**
 * Build an ArmEpiC place URN from an xml_id produced by the backend.
 *
 * Backend format (per tagging guide):
 *   Monument     MON####     → urn:armepic:artsakh:mon:MON####
 *   SubMonument  SUB_####    → urn:armepic:artsakh:mon:SUBMON_####
 *   Place        PLC_####    → urn:armepic:artsakh:place:PLC_####
 *   External     (already a #fragment like "#pl_ext_foo") → returned as-is
 *   Anything else → returned unchanged (caller may want to surface a warning)
 *
 * Must match core/tei/assembler.build_place_urn() on the backend.
 */
export function buildPlaceUrn(xmlId: string): string {
  const id = xmlId.trim();
  if (!id) return '';
  if (id.startsWith('#') || id.startsWith('urn:')) return id;

  if (id.startsWith('MON_') || id.startsWith('MON')) {
    return `urn:armepic:artsakh:mon:${id}`;
  }
  if (id.startsWith('SUB_')) {
    return `urn:armepic:artsakh:mon:${id.replace(/^SUB_/, 'SUBMON_')}`;
  }
  if (id.startsWith('SUBMON')) {
    return `urn:armepic:artsakh:mon:${id}`;
  }
  if (id.startsWith('PLC_') || id.startsWith('PLC')) {
    return `urn:armepic:artsakh:place:${id}`;
  }
  return id;
}

/** Heuristic: true if the id looks like an external (unregistered) reference. */
export function isExternalPlaceRef(xmlId: string): boolean {
  return xmlId.trim().startsWith('#pl_ext_');
}
