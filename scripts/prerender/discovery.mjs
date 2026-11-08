// The MCP server card: a small JSON file that lets an AI client discover the atlas's read-only MCP
// server from the website itself. Shape after the MCP Server Cards proposal (SEP-2127: identity +
// transport endpoints, primitives not listed); the tool and workflow names go in namespaced _meta.
// Served at /.well-known/mcp/server-card.json and /.well-known/mcp.json (both paths are in use while
// the convention settles). Only the public server is advertised; the editors' server needs a key.
import { SITE_NAME } from './pages.mjs';

const TOOLS = ['search_atlas', 'resolve_name', 'list_values', 'get_inscription', 'get_inscription_tei', 'get_record'];
const PROMPTS = ['study_inscription', 'survey_place', 'trace_name', 'compare_with_source', 'check_record'];

export function mcpServerCard({ site, api }) {
  return {
    name: 'com.armenianepigraphy/atlas',
    title: SITE_NAME,
    version: '0.1.0',
    description: 'Read-only access to the Artsakh Epigraphy Atlas: search Armenian inscriptions, monuments, '
      + 'places and publications in any spelling or script, read records and their TEI/EpiDoc editions, '
      + 'and cite every record by its permanent address. No account needed.',
    websiteUrl: site,
    remotes: [{ type: 'streamable-http', url: `${api.replace(/\/api$/, '')}/mcp` }],
    _meta: {
      'com.armenianepigraphy/atlas': {
        authentication: 'none',
        tools: TOOLS,
        prompts: PROMPTS,
        licence: 'CC BY-NC-SA 4.0 (texts and data); images remain their photographers’',
        documentation: `${site}/llms.txt`,
      },
    },
  };
}
