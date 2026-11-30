/**
 * Ma'lumot qatlami kontraktlari (JSDoc). Ilova faqat shu interfeyslarga tayanadi (DIP),
 * shuning uchun namuna, "ishga tushish" va API manbalari bir-birining o'rnini bosadi.
 *
 * @typedef {Object} TravelPackage
 * @property {string} id            PKG-000004
 * @property {'umrah'|'tour'} cat
 * @property {string} title
 * @property {string} country
 * @property {string} cities
 * @property {string} from          jo'nash shahri
 * @property {string} dep           YYYY-MM-DD
 * @property {string} ret           YYYY-MM-DD
 * @property {number|''} days
 * @property {string} hotel  @property {number|''} stars  @property {string} flight
 * @property {string} transport  @property {string} meals  @property {string} visa
 * @property {number|''} price  @property {'USD'|'UZS'} cur
 * @property {'per_person'|'per_room'|'per_group'} basis
 * @property {string} valid         narx amal qiladigan oxirgi sana
 * @property {number|''} seats
 * @property {string} inc  @property {string} exc
 * @property {'draft'|'active'|'sold_out'|'archived'} status
 * @property {string} verified      tekshirgan xodim ID si yoki ''
 * @property {string|null} img      rasm URL (keyinroq)
 *
 * @typedef {Object} CustomerRepository  — mijoz ilovasi uchun
 * @property {boolean} canSubmit                       false: so'rov formasi o'rniga "bog'lanish" ko'rsatiladi
 * @property {() => Promise<TravelPackage[]>} listPackages   faqat mijozga ko'rinadiganlari
 * @property {() => Promise<{leads:Array, bookings:Array, tickets:Array}>} myRequests
 * @property {(payload:Object) => Promise<{leadId:string}>} submitInquiry
 * @property {(payload:Object) => Promise<{ticketId:string}>} submitTicket
 *
 * @typedef {Object} StaffRepository  — faqat xodimlar paneli uchun (Interface Segregation)
 * @property {() => Array} listLeads
 * @property {(id:string) => Object|null} getLead
 * @property {(id:string, status:string, reason?:string) => void} setLeadStatus
 * @property {(leadId:string) => void} verifyPayment
 * @property {() => TravelPackage[]} listAllPackages
 * @property {(id:string) => TravelPackage|null} getPackage
 * @property {(pkg:TravelPackage) => void} savePackage
 * @property {() => TravelPackage} newPackage
 */

/** Xatolar turlari — UI shu kodlarga qarab matn tanlaydi. */
export const DataError = Object.freeze({
  NETWORK: 'network',
  TIMEOUT: 'timeout',
  AUTH: 'auth',
  RATE: 'rate',
  SERVER: 'server',
  UNAVAILABLE: 'unavailable',
});

export class RepositoryError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'RepositoryError';
    this.code = code;
  }
}
