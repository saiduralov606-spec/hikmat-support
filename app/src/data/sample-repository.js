// NAMUNA ma'lumotlar — faqat prototip va dizaynni ko'rib chiqish uchun. Productionda ishlatilmaydi.
import { isVisible, durationDays } from '../domain/packages.js';

const SAMPLE_PACKAGES = [
  { id: 'PKG-000005', cat: 'umrah', title: 'Umra — Fevral, Standart', country: 'Saudiya Arabistoni', cities: 'Makka, Madina', from: 'Toshkent', dep: '2027-02-12', ret: '2027-02-26', days: 15,
    hotel: '[mehmonxona nomi] · Haramgacha [masofa]', stars: 4, flight: '[aviakompaniya], toʻgʻridan-toʻgʻri', transport: 'Aeroport transferi', meals: 'Nonushta', visa: '[tasdiqlangan viza maʼlumoti]',
    price: 1890, cur: 'USD', basis: 'per_person', valid: '2026-12-31', seats: 4, inc: 'Viza, aviabilet, mehmonxona, transfer', exc: 'Shaxsiy xarajatlar', status: 'active', verified: 'MGR-000001', img: null },
  { id: 'PKG-000004', cat: 'umrah', title: 'Umra — Mart, Ekonom', country: 'Saudiya Arabistoni', cities: 'Makka, Madina', from: 'Toshkent', dep: '2027-03-10', ret: '2027-03-24', days: 15,
    hotel: '[mehmonxona nomi] · Haramgacha [masofa]', stars: 3, flight: '[aviakompaniya], toʻgʻridan-toʻgʻri', transport: 'Aeroport transferi', meals: 'Nonushta', visa: '[tasdiqlangan viza maʼlumoti]',
    price: 1450, cur: 'USD', basis: 'per_person', valid: '2026-12-31', seats: 12, inc: 'Viza, aviabilet, mehmonxona, transfer', exc: 'Shaxsiy xarajatlar', status: 'active', verified: 'MGR-000001', img: null },
  { id: 'PKG-000006', cat: 'umrah', title: 'Umra — Aprel, Premium', country: 'Saudiya Arabistoni', cities: 'Makka, Madina', from: 'Toshkent', dep: '2027-04-05', ret: '2027-04-19', days: 15,
    hotel: '[mehmonxona nomi] · Haramga yaqin', stars: 5, flight: '[aviakompaniya], toʻgʻridan-toʻgʻri', transport: 'Shaxsiy transfer', meals: 'Nonushta va kechki ovqat', visa: '[tasdiqlangan viza maʼlumoti]',
    price: 2650, cur: 'USD', basis: 'per_person', valid: '2027-01-15', seats: 20, inc: 'Viza, aviabilet, mehmonxona, transfer, ziyorat', exc: 'Shaxsiy xarajatlar', status: 'active', verified: 'MGR-000001', img: null },
  { id: 'PKG-000011', cat: 'tour', title: 'Turkiya — Istanbul va Kapadokya', country: 'Turkiya', cities: 'Istanbul, Kapadokya', from: 'Toshkent', dep: '2027-01-15', ret: '2027-01-22', days: 8,
    hotel: '[mehmonxona nomi]', stars: 4, flight: '[aviakompaniya]', transport: 'Ekskursiya transporti', meals: 'Nonushta', visa: '',
    price: 890, cur: 'USD', basis: 'per_person', valid: '2026-12-20', seats: 9, inc: 'Aviabilet, mehmonxona, ekskursiyalar', exc: 'Muzey chiptalari', status: 'active', verified: 'MGR-000001', img: null },
  { id: 'PKG-000012', cat: 'tour', title: 'BAA — Dubay, 7 kun', country: 'BAA', cities: 'Dubay', from: 'Toshkent', dep: '2027-03-02', ret: '2027-03-08', days: 7,
    hotel: '[mehmonxona nomi]', stars: 4, flight: '[aviakompaniya]', transport: '', meals: 'Nonushta', visa: '',
    price: 760, cur: 'USD', basis: 'per_person', valid: '2026-11-20', seats: 15, inc: 'Aviabilet, mehmonxona', exc: 'Viza toʻlovi, ekskursiyalar', status: 'active', verified: 'MGR-000001', img: null },
  { id: 'PKG-000013', cat: 'umrah', title: 'Umra — May, Standart', country: 'Saudiya Arabistoni', cities: 'Makka, Madina', from: 'Toshkent', dep: '2027-05-08', ret: '2027-05-22', days: 15,
    hotel: '', stars: '', flight: '', transport: '', meals: '', visa: '',
    price: '', cur: 'USD', basis: 'per_person', valid: '', seats: '', inc: '', exc: '', status: 'draft', verified: '', img: null },
];

const SAMPLE_LEADS = [
  { id: 'LEAD-000032', name: 'Aziz Karimov', cat: 'umrah', dest: 'Makka, Madina', date: 'mart boshida', tc: 3, budget: '1 500 USD', special: 'Haramga yaqin mehmonxona', prio: 'hot', score: 82, status: 'offer_sent', mine: true, phone: '+998 90 123 45 67', src: 'instagram_ad',
    sale: { id: 'SALE-000005', paid: 2000, total: 4350, cur: 'USD', method: 'bank_transfer', ref: 'KV-2026-118', verified: false } },
  { id: 'LEAD-000035', name: 'Dilshod Rahimov', cat: 'tour', dest: 'Istanbul', date: 'yanvar oʻrtasi', tc: 2, budget: '', special: '', prio: 'warm', score: 55, status: 'contacted', mine: true, phone: '+998 90 000 00 02', src: 'telegram_organic' },
  { id: 'LEAD-000029', name: 'Jasur Toshmatov', cat: 'umrah', dest: 'Makka', date: 'aprel', tc: 6, budget: '', special: 'Katta guruh', prio: 'warm', score: 64, status: 'negotiation', mine: false, owner: 'Dilnoza R.', phone: '+998 90 000 00 03', src: 'telegram_deeplink' },
  { id: 'LEAD-000036', name: 'Madina Saidova', cat: 'individual', dest: 'Malayziya', date: 'yozda', tc: 4, budget: '', special: '', prio: 'cold', score: 30, status: 'new', mine: false, owner: '—', phone: '+998 90 000 00 04', src: 'telegram_miniapp' },
];

const clone = (x) => JSON.parse(JSON.stringify(x));
const pad = (n) => String(n).padStart(6, '0');

export function createSampleRepository() {
  const packages = clone(SAMPLE_PACKAGES);
  const leads = clone(SAMPLE_LEADS);
  const mine = {
    leads: [{ id: 'LEAD-000032', title: 'Umra — Mart, Ekonom', status: 'offer_sent', dates: ['28-noyabr', '28-noyabr', '29-noyabr', '29-noyabr', '29-noyabr'] }],
    bookings: [{ id: 'SALE-000005', title: 'Umra — Fevral, Standart', pay: 'partially_paid', book: 'pending', paid: 2000, total: 4350, cur: 'USD' }],
    tickets: [{ id: 'TICKET-000003', cat: 'schedule_change', status: 'investigating' }],
  };
  let leadSeq = 37;
  let ticketSeq = 4;

  const customer = {
    canSubmit: true,
    listPackages: async () => clone(packages.filter(isVisible)),
    myRequests: async () => clone(mine),
    async submitInquiry(payload) {
      const leadId = `LEAD-${pad(leadSeq++)}`;
      const pkg = packages.find((p) => p.id === payload.package_id);
      mine.leads.unshift({ id: leadId, title: pkg ? pkg.title : payload.destination || 'Individual sayohat', status: 'new', dates: ['30-noyabr'] });
      return { leadId };
    },
    async submitTicket(payload) {
      const ticketId = `TICKET-${pad(ticketSeq++)}`;
      mine.tickets.unshift({ id: ticketId, cat: payload.category, status: 'new' });
      return { ticketId };
    },
  };

  const staff = {
    listLeads: () => leads,
    getLead: (id) => leads.find((l) => l.id === id) || null,
    setLeadStatus(id, status) { const lead = staff.getLead(id); if (lead) lead.status = status; },
    verifyPayment(id) { const lead = staff.getLead(id); if (lead && lead.sale) lead.sale.verified = true; },
    listAllPackages: () => packages,
    getPackage: (id) => packages.find((p) => p.id === id) || null,
    savePackage(pkg) {
      const saved = { ...pkg, days: durationDays(pkg) || pkg.days };
      const index = packages.findIndex((p) => p.id === pkg.id);
      if (index >= 0) packages[index] = saved; else packages.push(saved);
    },
    newPackage: () => ({ id: `PKG-${pad(14 + packages.length - SAMPLE_PACKAGES.length)}`, cat: 'umrah', title: '', country: '', cities: '', from: 'Toshkent', dep: '', ret: '', days: '',
      hotel: '', stars: '', flight: '', transport: '', meals: '', visa: '', price: '', cur: 'USD', basis: 'per_person', valid: '', seats: '', inc: '', exc: '', status: 'draft', verified: '', img: null }),
  };

  return { customer, staff };
}
