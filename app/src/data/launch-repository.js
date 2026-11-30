// "Ishga tushish kuni" manbai: haqiqiy paketlar va server ulanguncha.
// Hech qanday soxta narx yoki paket ko'rsatmaydi; so'rovlar o'rniga mijoz menejer bilan bog'lanadi.
import { DataError, RepositoryError } from './contracts.js';

export function createLaunchRepository() {
  const unavailable = () => Promise.reject(new RepositoryError(DataError.UNAVAILABLE));
  return {
    canSubmit: false,
    listPackages: async () => [],
    myRequests: async () => ({ leads: [], bookings: [], tickets: [] }),
    submitInquiry: unavailable,
    submitTicket: unavailable,
  };
}
