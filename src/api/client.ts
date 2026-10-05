/**
 * API Client for Armenian Epigraphy Atlas
 * Based on FRONTEND_INTEGRATION_GUIDE.md
 */

import type {
  PaginatedResponse,
  ApiInscriptionListItem,
  ApiInscriptionDetail,
  ApiInscriptionFilters,
  ApiInscriptionImage,
  ApiInscriptionDocument,
  ApiInscriptionBibliographyCitation,
  ApiCountry,
  ApiRegion,
  ApiPlaceType,
  ApiPlace,
  ApiPlaceListItem,
  ApiMonument,
  ApiMonumentListItem,
  ApiSubMonument,
  ApiObjectType,
  ApiSource,
  ApiMaterial,
  ApiScript,
  ApiTechnique,
  ApiInscriptionType,
  ApiCondition,
  ApiPeriod,
  ApiBibliography,
  ApiMapMonumentFeatureCollection,
  ApiPlaceHierarchyCountry,
  ApiStatistics,
  ApiVocabularies,
  ApiSearchResponse,
  ApiSearchSuggestion,
} from './types';

// Get API base URL from environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

/**
 * The editor's token. Reading the atlas needs nothing; every write carries this header, and
 * the backend refuses writes without a staff token. It lives in sessionStorage, so it is gone
 * when the tab closes and is never written into the bundle.
 */
const TOKEN_KEY = 'atlas_admin_token';

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private browsing: the session simply will not be remembered */
  }
}

/** Raised when the server no longer accepts our token, so the panel can ask for sign-in again. */
export const SIGNED_OUT_EVENT = 'atlas:signed-out';

function forgetSession() {
  if (!getAuthToken()) return;
  setAuthToken(null);
  try {
    window.dispatchEvent(new CustomEvent(SIGNED_OUT_EVENT));
  } catch {
    /* no window (tests, SSR) */
  }
}

function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Token ${token}` } : {};
}

/** A personal key for editing through the admin MCP server (backend core/mcp_keys.py). */
export interface McpKey {
  id: number;
  name: string;
  prefix: string;
  created_at: string;
  expires_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
  active: boolean;
  /** only in the answer to its creation, never again */
  key?: string;
}

export interface AdminUser {
  username: string;
  name: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export class ApiError extends Error {
  status: number;
  statusText: string;
  fieldErrors: Record<string, string[]>;

  constructor(message: string, status: number, statusText: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.fieldErrors = fieldErrors ?? {};
  }
}

class EpigraphyAPI {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        // the token expired or was withdrawn while the editor was working
        if (response.status === 401 && !endpoint.startsWith('/auth/login')) forgetSession();
        let errorMessage = `${response.status} ${response.statusText}`;
        let fieldErrors: Record<string, string[]> = {};
        try {
          const errorData = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (response.status === 400 && typeof errorData === 'object') {
            fieldErrors = errorData;
            errorMessage = 'Validation error';
          }
        } catch {
          // Ignore JSON parse errors
        }
        throw new ApiError(errorMessage, response.status, response.statusText, fieldErrors);
      }

      return response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof TypeError) {
        throw new ApiError('Network error: Unable to connect to API', 0, 'Network Error');
      }
      throw error;
    }
  }

  private buildQueryString(params: Record<string, unknown>): string {
    const filtered = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => [key, String(value)]);

    if (filtered.length === 0) return '';
    return '?' + new URLSearchParams(filtered).toString();
  }

  // ==================== Generic CRUD (for Admin panel) ====================

  /** Public request method for arbitrary endpoints */
  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.fetch<T>(endpoint, options);
  }

  /** POST JSON to create a new entity */
  async create<T>(endpoint: string, data: Record<string, unknown>): Promise<T> {
    return this.fetch<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /** PATCH JSON to partially update an entity */
  async update<T>(endpoint: string, id: number, data: Record<string, unknown>): Promise<T> {
    return this.fetch<T>(`${endpoint}${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /** DELETE an entity (returns 204 No Content) */
  async remove(endpoint: string, id: number): Promise<void> {
    const url = `${this.baseUrl}${endpoint}${id}/`;
    const response = await fetch(url, { method: 'DELETE', headers: authHeaders() });
    if (!response.ok) {
      if (response.status === 401) forgetSession();
      throw new ApiError(`Delete failed`, response.status, response.statusText);
    }
  }

  /** POST multipart/form-data for file uploads */
  async uploadFile<T>(endpoint: string, formData: FormData): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: authHeaders(),        // no Content-Type: the browser sets the multipart boundary
      body: formData,
    });
    if (!response.ok) {
      if (response.status === 401) forgetSession();
      let fieldErrors: Record<string, string[]> = {};
      try {
        const errorData = await response.json();
        if (response.status === 400) fieldErrors = errorData;
      } catch { /* ignore */ }
      throw new ApiError('Upload failed', response.status, response.statusText, fieldErrors);
    }
    return response.json();
  }

  // ==================== Signing in (admin) ====================

  /** Exchange a username and password for an editor's token. */
  async login(username: string, password: string): Promise<{ token: string; user: AdminUser }> {
    const result = await this.fetch<{ token: string; user: AdminUser }>('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAuthToken(result.token);
    return result;
  }

  /** Destroy the token on the server, then forget it here.
   *  forgetSession (not setAuthToken) so every part of the panel hears it, not just the
   *  component that called logout — each useAdminAuth() has its own state. */
  async logout(): Promise<void> {
    try {
      if (getAuthToken()) await this.fetch('/auth/logout/', { method: 'POST' });
    } finally {
      forgetSession();
    }
  }

  /** Who the stored token belongs to; throws if it is no longer valid. */
  // ==================== Editing through AI assistants ====================

  /** Where the editors' MCP server answers: the API's own host, /mcp/admin. */
  mcpAdminUrl(): string {
    return `${this.baseUrl.replace(/\/api\/?$/, '')}/mcp/admin`;
  }

  async getMcpKeys(): Promise<{ keys: McpKey[]; default_days: number; max_days: number }> {
    return this.fetch('/auth/mcp-keys/');
  }

  async createMcpKey(name: string, days: number): Promise<McpKey> {
    return this.fetch('/auth/mcp-keys/', { method: 'POST', body: JSON.stringify({ name, days }) });
  }

  async revokeMcpKey(id: number): Promise<void> {
    return this.remove('/auth/mcp-keys/', id);
  }

  async me(): Promise<{ user: AdminUser }> {
    return this.fetch<{ user: AdminUser }>('/auth/me/');
  }

  // ==================== Inscriptions ====================

  async getInscriptions(
    filters: ApiInscriptionFilters = {}
  ): Promise<PaginatedResponse<ApiInscriptionListItem>> {
    const queryString = this.buildQueryString(filters as Record<string, unknown>);
    return this.fetch(`/inscriptions/${queryString}`);
  }

  /** `id` is the permanent identifier (ART0042); numeric database ids still resolve. */
  async getInscription(id: number | string): Promise<ApiInscriptionDetail> {
    return this.fetch(`/inscriptions/${encodeURIComponent(String(id))}/`);
  }

  async getInscriptionImages(id: number | string): Promise<ApiInscriptionImage[]> {
    return this.fetch(`/inscriptions/${id}/images/`);
  }

  async getInscriptionDocuments(id: number | string): Promise<ApiInscriptionDocument[]> {
    return this.fetch(`/inscriptions/${id}/documents/`);
  }

  async getInscriptionRendered(id: number | string): Promise<{ html: string; xml_id: string; has_xml: boolean }> {
    return this.fetch(`/inscriptions/${id}/rendered/`);
  }

  getInscriptionTeiUrl(id: number | string): string {
    return `${this.baseUrl}/inscriptions/${encodeURIComponent(String(id))}/tei/`;
  }

  /** The published authority files: every controlled term, its definition, and its use. */
  async getVocabularies(): Promise<ApiVocabularies> {
    return this.fetch('/vocabularies/');
  }

  /** The API's own address, for pages that document it. */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /** The whole corpus as one zip of TEI files with a manifest (always current). */
  getTeiCorpusUrl(): string {
    return `${this.baseUrl}/inscriptions/tei-corpus/`;
  }

  // ==================== Map Data ====================

  async getMapMonuments(): Promise<ApiMapMonumentFeatureCollection> {
    return this.fetch('/map-monuments/');
  }

  // ==================== Statistics ====================

  async getStats(): Promise<ApiStatistics> {
    return this.fetch('/stats/');
  }

  // ==================== Geographic Hierarchy ====================

  async getCountries(): Promise<PaginatedResponse<ApiCountry>> {
    return this.fetch('/countries/');
  }

  async getCountry(id: number | string): Promise<ApiCountry> {
    return this.fetch(`/countries/${id}/`);
  }

  async getRegions(params?: { country?: number }): Promise<PaginatedResponse<ApiRegion>> {
    const queryString = params ? this.buildQueryString(params as Record<string, unknown>) : '';
    return this.fetch(`/regions/${queryString}`);
  }

  async getRegion(id: number | string): Promise<ApiRegion> {
    return this.fetch(`/regions/${id}/`);
  }

  async getPlaceTypes(): Promise<PaginatedResponse<ApiPlaceType>> {
    return this.fetch('/place-types/');
  }

  async getPlaces(params?: { inUse?: boolean }): Promise<PaginatedResponse<ApiPlaceListItem>> {
    return this.fetch(`/places/${params?.inUse ? '?in_use=true' : ''}`);
  }

  async getPlace(id: number | string): Promise<ApiPlace> {
    return this.fetch(`/places/${id}/`);
  }

  async getPlacesHierarchy(): Promise<ApiPlaceHierarchyCountry[]> {
    return this.fetch('/places/hierarchy/');
  }

  async getMonuments(params?: {
    place?: number;
    place__region?: number;
    search?: string;
    page_size?: number;
  }): Promise<PaginatedResponse<ApiMonumentListItem>> {
    const queryString = params ? this.buildQueryString(params as Record<string, unknown>) : '';
    return this.fetch(`/monuments/${queryString}`);
  }

  async getMonument(id: number | string): Promise<ApiMonument> {
    return this.fetch(`/monuments/${id}/`);
  }

  async getMonumentInscriptions(id: number | string): Promise<PaginatedResponse<ApiInscriptionListItem>> {
    return this.fetch(`/monuments/${id}/inscriptions/`);
  }

  async getMonumentSubMonuments(id: number | string): Promise<PaginatedResponse<ApiSubMonument>> {
    return this.fetch(`/monuments/${id}/submonuments/`);
  }

  async getSubMonuments(params?: { monument?: number }): Promise<PaginatedResponse<ApiSubMonument>> {
    const queryString = params ? this.buildQueryString(params as Record<string, unknown>) : '';
    return this.fetch(`/submonuments/${queryString}`);
  }

  // ==================== Authority Data ====================

  async getObjectTypes(params?: { inUse?: boolean }): Promise<PaginatedResponse<ApiObjectType>> {
    return this.fetch(`/object-types/${params?.inUse ? '?in_use=true' : ''}`);
  }

  async getObjectType(id: number | string): Promise<ApiObjectType> {
    return this.fetch(`/object-types/${id}/`);
  }

  async getSources(params?: { inUse?: boolean }): Promise<PaginatedResponse<ApiSource>> {
    return this.fetch(`/sources/${params?.inUse ? '?in_use=true' : ''}`);
  }

  async getMaterials(): Promise<PaginatedResponse<ApiMaterial>> {
    return this.fetch('/materials/');
  }

  async getMaterial(id: number | string): Promise<ApiMaterial> {
    return this.fetch(`/materials/${id}/`);
  }

  async getScripts(): Promise<PaginatedResponse<ApiScript>> {
    return this.fetch('/scripts/');
  }

  async getScript(id: number | string): Promise<ApiScript> {
    return this.fetch(`/scripts/${id}/`);
  }

  async getTechniques(): Promise<PaginatedResponse<ApiTechnique>> {
    return this.fetch('/techniques/');
  }

  async getTechnique(id: number | string): Promise<ApiTechnique> {
    return this.fetch(`/techniques/${id}/`);
  }

  async getInscriptionTypes(params?: { inUse?: boolean }): Promise<PaginatedResponse<ApiInscriptionType>> {
    return this.fetch(`/inscription-types/${params?.inUse ? '?in_use=true' : ''}`);
  }

  async getInscriptionType(id: number | string): Promise<ApiInscriptionType> {
    return this.fetch(`/inscription-types/${id}/`);
  }

  async getConditions(options?: { inUse?: boolean }): Promise<PaginatedResponse<ApiCondition>> {
    return this.fetch(`/conditions/${options?.inUse ? '?in_use=true' : ''}`);
  }

  async getPeriods(): Promise<PaginatedResponse<ApiPeriod>> {
    return this.fetch('/periods/');
  }

  async getBibliography(): Promise<PaginatedResponse<ApiBibliography>> {
    return this.fetch('/bibliography/');
  }

  async getBibliographyItem(id: number | string): Promise<ApiBibliography> {
    return this.fetch(`/bibliography/${id}/`);
  }

  // ==================== Search ====================

  /** One search over inscriptions, monuments, places, bibliography and vocabularies. The
   * parameters are passed through as the API names them (q, kind, in, place, year_from …). */
  async search(params: URLSearchParams | Record<string, string>): Promise<ApiSearchResponse> {
    const query = new URLSearchParams(params).toString();
    return this.fetch(`/search/${query ? `?${query}` : ''}`);
  }

  /** The API address of a search, for readers who want the results as data. */
  searchUrl(params: URLSearchParams | Record<string, string>): string {
    const query = new URLSearchParams(params).toString();
    return `${this.baseUrl}/search/${query ? `?${query}` : ''}`;
  }

  async suggest(q: string, limit = 8): Promise<{ results: ApiSearchSuggestion[] }> {
    return this.fetch(`/search/suggest/?${new URLSearchParams({ q, limit: String(limit) })}`);
  }

  async getInscriptionBibliography(params?: {
    inscription?: number;
  }): Promise<PaginatedResponse<ApiInscriptionBibliographyCitation>> {
    const queryString = params ? this.buildQueryString(params as Record<string, unknown>) : '';
    return this.fetch(`/inscription-bibliography/${queryString}`);
  }
}

// Export singleton instance
export const api = new EpigraphyAPI();

// Export class for custom instances
export { EpigraphyAPI };
