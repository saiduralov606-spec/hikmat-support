// Supabase bilan ishlash — kutubxonasiz, oddiy fetch (PLAN 11). Faqat ochiq (publishable/anon) kalit ishlatiladi:
// u brauzer uchun mo'ljallangan, himoya — bazadagi RLS va RPC tekshiruvlarida. Maxfiy (service_role/secret) kalit
// hech qachon ilovaga qo'yilmaydi.
//
//   Auth:  POST /auth/v1/signup (anonim), POST /auth/v1/token?grant_type=password | refresh_token
//   REST:  POST /rest/v1/rpc/<fn>, GET|POST|PATCH|DELETE /rest/v1/<jadval>?<filtr>

const SESSION_KEY = 'hamroh.session';
const EARLY_REFRESH_S = 60;

export class ApiError extends Error {
  constructor(message, { status = 0, code = '', offline = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.offline = offline;
  }
}

/**
 * @param {Object} o
 * @param {string} o.url        https://<loyiha>.supabase.co
 * @param {string} o.key        publishable (anon) kalit
 * @param {Function} [o.fetch]
 * @param {Storage|null} [o.storage]
 * @param {() => number} [o.now]   ms
 * @param {number} [o.timeoutMs]
 */
export function createSupabaseApi(o) {
  const base = String(o.url || '').replace(/\/+$/, '');
  const doFetch = o.fetch || ((...args) => globalThis.fetch(...args));
  const now = o.now || (() => Date.now());
  const timeoutMs = o.timeoutMs || 10000;
  let session = load();
  let refreshing = null;

  function load() {
    try { return JSON.parse((o.storage && o.storage.getItem(SESSION_KEY)) || 'null'); } catch { return null; }
  }
  function save(value) {
    session = value;
    try {
      if (!o.storage) return;
      if (value) o.storage.setItem(SESSION_KEY, JSON.stringify(value)); else o.storage.removeItem(SESSION_KEY);
    } catch { /* xotirada qoladi */ }
  }
  function keep(data) {
    if (!data || !data.access_token) throw new ApiError('bad_session');
    const expiresAt = data.expires_at || Math.floor(now() / 1000) + (data.expires_in || 3600);
    save({ access_token: data.access_token, refresh_token: data.refresh_token, expires_at: expiresAt, user_id: data.user && data.user.id });
    return session;
  }

  async function raw(path, { method = 'POST', body, token, headers = {} } = {}) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    let res;
    try {
      res = await doFetch(`${base}${path}`, {
        method,
        headers: { apikey: o.key, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: ctrl ? ctrl.signal : undefined,
      });
    } catch (e) {
      throw new ApiError('offline', { offline: true });
    } finally {
      if (timer) clearTimeout(timer);
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const message = (data && (data.message || data.msg || data.error_description || data.error)) || `http_${res.status}`;
      throw new ApiError(String(message), { status: res.status, code: (data && (data.code || data.error_code)) || '' });
    }
    return data;
  }

  async function refresh() {
    if (!session || !session.refresh_token) return null;
    if (!refreshing) {
      refreshing = raw('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: session.refresh_token } })
        .then(keep)
        .catch((e) => { if (!e.offline && e.status >= 400 && e.status < 500) save(null); throw e; })
        .finally(() => { refreshing = null; });
    }
    return refreshing;
  }

  /** Amaldagi token; muddati tugayotgan bo'lsa — yangilaydi. */
  async function token() {
    if (!session) return null;
    if (session.expires_at - EARLY_REFRESH_S <= now() / 1000) await refresh();
    return session ? session.access_token : null;
  }

  async function authed(path, opts = {}) {
    const t = await token();
    try {
      return await raw(path, { ...opts, token: t });
    } catch (e) {
      // Token server tomonida eskirgan bo'lsa — bir marta yangilab, qayta urinish
      if (e.status === 401 && session && session.refresh_token) {
        await refresh();
        return raw(path, { ...opts, token: session && session.access_token });
      }
      throw e;
    }
  }

  const qs = (params) => Object.entries(params || {}).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');

  return {
    get session() { return session; },
    hasSession: () => Boolean(session && session.access_token),
    async signInAnonymously() { return keep(await raw('/auth/v1/signup', { body: { data: {} } })); },
    async signInWithPassword(email, password) { return keep(await raw('/auth/v1/token?grant_type=password', { body: { email, password } })); },
    async signOut() {
      const t = session && session.access_token;
      save(null);
      if (t) { try { await raw('/auth/v1/logout', { token: t }); } catch { /* baribir chiqildi */ } }
    },
    refresh,
    rpc: (fn, args = {}) => authed(`/rest/v1/rpc/${fn}`, { body: args }),
    select: (table, params = {}) => authed(`/rest/v1/${table}?${qs(params)}`, { method: 'GET' }),
    insert: (table, rows, { upsert = false } = {}) => authed(`/rest/v1/${table}`, {
      body: rows, headers: { Prefer: `return=representation${upsert ? ',resolution=merge-duplicates' : ''}` },
    }),
    update: (table, filter, patch) => authed(`/rest/v1/${table}?${qs(filter)}`, { method: 'PATCH', body: patch, headers: { Prefer: 'return=representation' } }),
    remove: (table, filter) => authed(`/rest/v1/${table}?${qs(filter)}`, { method: 'DELETE' }),
  };
}
