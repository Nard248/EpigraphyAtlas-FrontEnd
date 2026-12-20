# Artsakh Epigraphy Atlas — website

The React frontend of the Artsakh Epigraphy Atlas (https://armenianepigraphy.com). `npm run build` builds the app and prerenders a static page, TEI file and metadata for every record from the live API; `npx vitest run` runs the tests.

## How to cite

Cite the dataset as: Meloyan N., Tamrazyan H., Harutyunyan A., Sarvazyan N. *Artsakh Epigraphy Atlas* (2026), https://armenianepigraphy.com, licensed CC BY-NC-SA 4.0. Cite each record by its permanent address, `https://armenianepigraphy.com/inscriptions/<identifier>` (for example `/inscriptions/ART0042`); every record page gives a suggested citation. See also `CITATION.cff`.

## Access

- The website: https://armenianepigraphy.com
- The public JSON API, the OAI-PMH endpoint (https://armenianepigraphy.com/oai) and the read-only MCP server for AI assistants are all listed in https://armenianepigraphy.com/llms.txt.
- Each record is also published as TEI/EpiDoc XML at `https://armenianepigraphy.com/inscriptions/<identifier>.xml`.
- The backend, the MCP server and the code behind the paper's measurements: https://github.com/Nard248/EpigraphyAtlas

## Licence

The code is released under the MIT licence (`LICENSE`). The texts, editions, translations and metadata of the Atlas are licensed CC BY-NC-SA 4.0; images remain the property of their photographers (`NOTICE`).


