# ArmEpiC Tagging Feedback — Backend Audit & Frontend Requirements

This document audits each of the 8 feedback items from the data-entry team against the backend and lists the specific frontend changes required in the `/Users/narekmeloyan/WebstormProjects/epigraphy-atlas` project.

**Legend**:
- ✅ Backend ready — no changes needed
- 🟡 Backend ready, frontend needs UX enhancement to surface the feature
- ❌ Backend has a bug that needs fixing

---

## 1. Dates in Edition Text — 🟡 Backend Ready, Frontend UX Missing

**Required output per guide:**
```xml
<date calendar="urn:armepic:calendar:armenian"
      datingMethod="urn:armepic:calendar:gregorian"
      when-custom="1443">
  <choice>
    <orig><num type="armenian" value="892">ՊՂԲ</num></orig>
    <reg>892 (<date calendar="urn:armepic:calendar:gregorian" when="1443">1443</date>)</reg>
  </choice>
</date>
```

**Backend status**: ✅ Fully supported.
- Renderer handles `<date>`, `<choice>`, `<orig>`, `<reg>`, `<num>`, nested `<date>`
- Stored XML in `edition_xml` preserves `calendar`, `datingMethod`, `when-custom`, `when`, `type`, `value` attributes
- Verified: ART0001 stored XML contains the full structure with all attributes intact

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **New toolbar button**: "Date in Text" (📅 icon) in the entities group
2. **New dialog component**: `DateInTextDialog.tsx` with three fields:
   - Armenian letters (text, e.g., "ՉԻ")
   - Armenian numeric value (integer, e.g., 720)
   - Gregorian year (integer, e.g., 1271)
3. **Template insertion**: On confirm, insert the full nested XML template into the editor at the current selection
4. **Round-trip preservation**: Update `xmlParser.ts` and `xmlSerializer.ts` to preserve `calendar`, `datingMethod`, `when-custom`, `when` attributes on `<date>` (currently only wraps with bare `<date>`)

**Frontend snippet** (template to insert):
```typescript
function dateInTextTemplate(armLetters: string, armValue: number, gregYear: number): string {
  return `<date calendar="urn:armepic:calendar:armenian" datingMethod="urn:armepic:calendar:gregorian" when-custom="${gregYear}">` +
    `<choice><orig><num type="armenian" value="${armValue}">${escape(armLetters)}</num></orig>` +
    `<reg>${armValue} (<date calendar="urn:armepic:calendar:gregorian" when="${gregYear}">${gregYear}</date>)</reg></choice></date>`;
}
```

---

## 2. Metadata Dates (origDate) — 🟡 Backend Ready, Frontend Form Missing

**Required output per guide:**

Pattern A (exact):
```xml
<origDate calendar="urn:armepic:calendar:armenian"
          datingMethod="urn:armepic:calendar:gregorian"
          when-custom="1443" evidence="internal-date">892 (1443)</origDate>
```

Pattern B (range):
```xml
<origDate datingMethod="urn:armepic:calendar:gregorian"
          notBefore-custom="1201" notAfter-custom="1400"
          precision="medium" evidence="lettering">13th–14th century</origDate>
```

**Backend status**: ✅ Fully supported.
- Model fields: `date_text`, `date_armenian`, `date_gregorian`, `date_gregorian_int`, `date_not_before`, `date_not_after`, `date_precision`, `date_evidence`
- Assembler auto-selects Pattern A or Pattern B based on which fields are populated:
  - If `date_not_before` + `date_not_after` → Pattern B with `notBefore-custom`/`notAfter-custom`/`precision`
  - Else if `date_gregorian_int` → Pattern A with `when-custom`
- Migration 0004 already applied

**Frontend change needed** (`src/admin/config/inscriptions.ts`):
1. Add form fields for `date_not_before` and `date_not_after` (integer, nullable)
2. Add `precision` field with dropdown: `exact`, `medium`, `low`, `high`
3. Add `evidence` field with dropdown: `internal-date`, `lettering`, `context`, `archaeological`
4. In the form UI, group these under a "Date Range" collapsible panel — only relevant when the date is approximate

These fields already come through the API (`InscriptionDetailSerializer` includes them).

---

## 3. Cross-Word Ligatures with `<join>` — 🟡 Backend Ready, Frontend Lossy

**Required output per guide:**
```xml
<w>եզ<hi rend="ligature" xml:id="lig3">ն</hi></w>
<w><hi rend="ligature" xml:id="lig4">ե</hi>ւ</w>
<join xml:id="j2" result="ligature" target="#lig3 #lig4"/>
```

**Backend status**: ✅ Fully supported.
- Stored XML preserves `xml:id` on `<hi>` and the full `<join>` element
- Renderer correctly treats `<join>` as metadata (no visual output)
- Assembler passes `<join>` through the edition_xml insertion

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **`xmlParser.ts`**: Capture `xml:id` on `<hi>` and convert `<join>` to a hidden span:
   ```typescript
   case 'hi': {
     // ... existing code ...
     if (el.getAttribute('xml:id')) span.dataset.xmlid = el.getAttribute('xml:id')!;
     break;
   }
   case 'join': {
     // Hidden span preserves metadata through edit cycle
     const joinSpan = document.createElement('span');
     joinSpan.setAttribute('data-epidoc', 'join');
     joinSpan.style.display = 'none';
     if (el.getAttribute('xml:id')) joinSpan.dataset.xmlid = el.getAttribute('xml:id')!;
     if (el.getAttribute('result')) joinSpan.dataset.result = el.getAttribute('result')!;
     if (el.getAttribute('target')) joinSpan.dataset.target = el.getAttribute('target')!;
     domParent.appendChild(joinSpan);
     continue;
   }
   ```
2. **`xmlSerializer.ts`**: Emit `xml:id` on `<hi>` and re-emit `<join>`
3. **Toolbar workflow** (optional but valuable): Add a "Connect Ligature" two-step action:
   - Step 1: User selects first fragment → click button → fragment gets `xml:id="lig{N}"`
   - Step 2: User selects second fragment → click button → fragment gets `xml:id="lig{N+1}"` and an invisible `<join>` is inserted after both

---

## 4. Person IDs (`p_Name` format) — ✅ Convention, Frontend ID Generator

**Required per guide**: `xml:id="p_Vardan"`, `xml:id="p_Liparit_theGreat"`, `xml:id="p_JalalDola"`

**Backend status**: ✅ Backend stores whatever `xml:id` the editor provides — no validation or rewriting.

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **Person dialog**: When wrapping a selection as `<persName>`, open a dialog with:
   - ID field: auto-suggested as `p_` + ASCII-transliterated first word of the selection (e.g., selecting "Վարդան" suggests `p_Vardan`)
   - Optional epithet field (appends `_theGreat`, `_Dola`, etc.)
2. **Validation**: Reject IDs that don't start with `p_` or contain spaces — warn the user
3. **Uniqueness check**: Scan the current document for existing `xml:id="p_*"` values and block duplicates
4. **Round-trip fix**: `xmlParser.ts` and `xmlSerializer.ts` must preserve `xml:id` on `<persName>` (currently lost)

**Recommended utility**:
```typescript
// src/admin/components/EpiDocEditor/idGenerator.ts
export function suggestPersonId(selectionText: string, epithet?: string): string {
  const base = transliterateToAscii(selectionText.trim().split(/\s+/)[0]);
  return epithet ? `p_${base}_${epithet}` : `p_${base}`;
}
```

---

## 5. Role/Title Full Structure — 🟡 Backend Ready, Frontend UX Missing

**Required output per guide:**
```xml
<w lemma="տեր" pos="n">
  <roleName type="honorific" corresp="#p_Yeghia">
    <emph rend="bold">
      <expan ana="urn:armepic:abbrtype:honorific">
        <abbr>Տր</abbr>
        <ex>Տեր</ex>
      </expan>
    </emph>
  </roleName>
</w>
```

**Backend status**: ✅ All elements supported. The renderer handles each of `<w>`, `<roleName>`, `<emph>`, `<expan>`, `<abbr>`, `<ex>` independently; arbitrary nesting works.

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **New toolbar button**: "Title/Role" in the entities group
2. **New dialog**: `RoleNameDialog.tsx` with fields:
   - `@type` dropdown: `honorific`, `ecclesiasticalOffice`, `secularTitle`, `royalTitle`, `sanctity`
   - `@corresp` field (with autocomplete from existing `p_*` IDs in the document)
   - Abbreviated form (text, e.g., "Տր")
   - Full expansion (text, e.g., "Տեր")
3. **Template insertion**: Build the full nested structure from dialog values and wrap the selection (typically a `<w>`)
4. **Round-trip fix**: `xmlParser.ts` must capture `@type` and `@corresp` on `<roleName>`; `xmlSerializer.ts` must emit them

**Template function**:
```typescript
function roleNameTemplate(
  type: RoleType, corresp: string, abbr: string, expansion: string
): string {
  return `<w><roleName type="${type}" corresp="${corresp}">` +
    `<emph rend="bold"><expan ana="urn:armepic:abbrtype:honorific">` +
    `<abbr>${escape(abbr)}</abbr><ex>${escape(expansion)}</ex></expan></emph>` +
    `</roleName></w>`;
}
```

---

## 6. Place URN Formats — ❌ Backend Bug (being fixed)

**Required per guide:**
- Monuments: `urn:armepic:artsakh:mon:MON####`
- SubMonuments: `urn:armepic:artsakh:mon:SUBMON####`
- Places: `urn:armepic:artsakh:place:PLC####`
- External: `#pl_ext_*`

**Backend status**: ❌ **BUG** — Assembler currently emits `urn:armepic:artsakh:{xml_id}` without the `mon:`/`place:` type discriminator.

**Backend fix in progress**: `build_place_urn()` helper function added to `core/tei/assembler.py` — awaiting user implementation (TODO marker in the file). All three call sites (`_build_ms_identifier`, `_build_history` origPlace, `_build_history` provenance) now use `_safe_urn()` wrapper that falls back to the old format until the function is implemented.

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **Place dialog**: When wrapping as `<placeName>`, offer two modes:
   - **Registered place**: Search API `GET /api/monuments/?search=...` or `GET /api/places/?search=...` and auto-fill `@ref` with the correct URN. Client-side URN builder matches backend logic:
     ```typescript
     function buildPlaceUrn(xmlId: string): string {
       if (xmlId.startsWith('MON_')) return `urn:armepic:artsakh:mon:${xmlId}`;
       if (xmlId.startsWith('SUB_')) return `urn:armepic:artsakh:mon:${xmlId.replace('SUB_', 'SUBMON_')}`;
       if (xmlId.startsWith('PLC_')) return `urn:armepic:artsakh:place:${xmlId}`;
       return xmlId;
     }
     ```
   - **External reference**: Free-text field for `#pl_ext_<name>` with a warning "This place will need to be added to ListPlace later"
2. **Context-aware output**:
   - In edition text: `<placeName ref="..."><w>{selected text}</w></placeName>`
   - In metadata form (if we surface one): `<placeName ref="..."><name xml:lang="en">...</name><name xml:lang="hy">...</name></placeName>`

---

## 7. Numeral Markers and Dots — 🟡 Backend Ready, Frontend UX Missing

**Required per guide:**
```xml
<g type="converter" subtype="vertical-dots" quantity="2">:</g>
<g type="converter" subtype="numeral-marker" quantity="2">:</g>
<g type="converter" subtype="vertical-dots" quantity="3">⋮</g>
```

**Backend status**: ✅ Fully supported.
- Renderer handles `<g>` with `type`, `subtype`, `quantity` attributes
- Stored XML preserves all three attributes

**Frontend change needed** (`src/admin/components/EpiDocEditor/EditorToolbar.tsx`):
1. **Replace generic "Unknown mark" button with a dropdown/menu**: Quick-insert buttons for common marks:
   - `: (2 dots)` → `<g type="converter" subtype="vertical-dots" quantity="2">:</g>`
   - `⋮ (3 dots)` → `<g type="converter" subtype="vertical-dots" quantity="3">⋮</g>`
   - `: (num marker)` → `<g type="converter" subtype="numeral-marker" quantity="2">:</g>`
   - `† (cross)` → `<g type="cross">†</g>`
2. **Round-trip fix**: `xmlParser.ts` already captures `subtype`; also capture `quantity` (currently missing). `xmlSerializer.ts` must emit `quantity`:
   ```typescript
   case 'g': {
     const gType = parts[1] || 'unknown-mark';
     const subtype = el.dataset.subtype ? ` subtype="${escapeAttr(el.dataset.subtype)}"` : '';
     const quantity = el.dataset.quantity ? ` quantity="${escapeAttr(el.dataset.quantity)}"` : '';
     return `<g type="${escapeAttr(gType)}"${subtype}${quantity}>${childrenXML(el)}</g>`;
   }
   ```

---

## 8. Abbreviations — 🟡 Backend Ready, Frontend Distinction Missing

**Required per guide:**

Honorific:
```xml
<emph rend="bold">
  <expan ana="urn:armepic:abbrtype:honorific">
    <abbr>Ս</abbr><ex>ՈՒՐ</ex><abbr>Բ</abbr>
  </expan>
</emph>
```

Graphic:
```xml
<expan ana="urn:armepic:abbrtype:graphic">
  <abbr>թվ</abbr><ex>ին</ex>
</expan>
```

Inside add:
```xml
<add place="above">
  <expan ana="urn:armepic:abbrtype:graphic"><abbr>Տ</abbr><ex>ր</ex></expan>
</add>
```

**Backend status**: ✅ Fully supported.
- Renderer handles `<expan>`, `<abbr>`, `<ex>`, `<emph rend="bold">`, `<add place="above">` all as independent elements
- Stored XML preserves `@ana` on `<expan>` and `@place` on `<add>`

**Frontend change needed** (`src/admin/components/EpiDocEditor/`):
1. **Enhance "Abbr" dialog** to ask for abbreviation type:
   - Radio: `Honorific (sacred names/titles)` → `@ana="urn:armepic:abbrtype:honorific"` + wrap in `<emph rend="bold">`
   - Radio: `Graphic (ordinary)` → `@ana="urn:armepic:abbrtype:graphic"` only
2. **New toolbar button**: "Above line" (superscript icon) → wraps selection in `<add place="above">`
3. **Round-trip fix**:
   - `xmlParser.ts`: Capture `@ana` on `<expan>` (currently lost), handle `<add>` element
   - `xmlSerializer.ts`: Emit `@ana` when present, emit `<add place="...">`
4. **CSS** (`EpiDocEditor.css`): Add style for `[data-epidoc="add"]` (small superscript text with dotted underline, similar to the backend's `.epidoc-add-above`)

---

## Backend Summary

| # | Topic | Backend | Note |
|---|-------|---------|------|
| 1 | Dates in edition text | ✅ | Full TEI structure supported |
| 2 | Metadata dates (origDate) | ✅ | Pattern A + Pattern B, all fields exist |
| 3 | Cross-word ligatures | ✅ | xml:id + `<join>` preserved |
| 4 | Person IDs (`p_Name`) | ✅ | Pass-through; no constraint |
| 5 | Role/title nested structure | ✅ | All elements supported independently |
| 6 | Place URNs with type discriminator | ❌ | **User to implement `build_place_urn()` in `core/tei/assembler.py`** |
| 7 | Numeral markers (`subtype`, `quantity`) | ✅ | All attributes preserved |
| 8 | Abbreviation types + `<add>` | ✅ | `@ana`, `@place` preserved |

## Frontend Summary

All 8 items need frontend work — the backend accepts and round-trips everything correctly, but the editor UI must **surface these capabilities through dialogs and templates**. Key frontend work:

| Priority | File | Change |
|----------|------|--------|
| **P0** | `xmlParser.ts` | Add `data-attrs` JSON blob capture for ALL element attributes (generic fix for attribute loss on save) |
| **P0** | `xmlSerializer.ts` | Emit stored `data-attrs` alongside explicit ones |
| P1 | `EditorToolbar.tsx` | Add buttons: Date-in-text, Role/Title, Above-line, Cross, Numeral-marker |
| P1 | New dialogs | `DateInTextDialog.tsx`, `RoleNameDialog.tsx`, `PlaceDialog.tsx` with API search |
| P1 | `inscriptions.ts` config | Add `date_not_before`/`date_not_after`/`precision`/`evidence` form fields |
| P2 | `idGenerator.ts` | Utility for `p_Name` suggestions |
| P2 | `xmlParser.ts` + `xmlSerializer.ts` | Handle `<join>`, `<add>`, `<forename>`, `<surname>`, `<addName>` |
