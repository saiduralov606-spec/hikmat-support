// n8n WF-22 API manbai (Phase D da ulanadi). Arxitektura: docs/PHASE_AB_AUDIT_ARCHITECTURE.md §2.4
import { DataError, RepositoryError } from './contracts.js';

/**
 * @param {Object} options
 * @param {string} options.baseUrl           WF-22 webhook manzili
 * @param {() => string} options.getInitData Telegram initData (yoki bo'sh satr)
 * @param {typeof fetch} [options.fetchImpl]
 * @param {number} [options.timeoutMs]
 */
export function createApiRepository({ baseUrl, getInitData, fetchImpl = globalThis.fetch, timeoutMs = 10000 }) {
  async function call(action, body = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetchImpl(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `tma ${getInitData() || ''}` },
        body: JSON.stringify({ action, ...body }),
        signal: controller.signal,
      });
    } catch (error) {
      throw new RepositoryError(error && error.name === 'AbortError' ? DataError.TIMEOUT : DataError.NETWORK);
    } finally {
      clearTimeout(timer);
    }
    if (response.status === 401 || response.status === 403) throw new RepositoryError(DataError.AUTH);
    if (response.status === 429) throw new RepositoryError(DataError.RATE);
    if (!response.ok) throw new RepositoryError(DataError.SERVER);
    const json = await response.json().catch(() => null);
    if (!json || json.ok !== true) throw new RepositoryError(DataError.SERVER, json && json.error_code);
    return json.data;
  }

  return {
    canSubmit: true,
    listPackages: () => call('catalog').then((d) => d.packages || []),
    myRequests: () => call('my_requests'),
    submitInquiry: (payload) => call(payload.package_id ? 'inquiry' : 'individual', payload).then((d) => ({ leadId: d.lead_id })),
    submitTicket: (payload) => call('ticket', payload).then((d) => ({ ticketId: d.ticket_id })),
  };
}
