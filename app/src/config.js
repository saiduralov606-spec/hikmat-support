// Ilova konfiguratsiyasi. Bu yerda maxfiy narsa YO'Q va bo'lmasligi kerak: faqat ochiq manzillar va kontaktlar.
export const CONFIG = Object.freeze({
  appName: 'HIKMAT TRAVEL',
  version: '0.4.0',
  assetBase: 'assets/',
  /** n8n WF-22 manzili. Bo'sh bo'lsa — "ishga tushish kuni" rejimi (soxta ma'lumotsiz). Phase D da to'ldiriladi. */
  apiBase: '',
  /** Egasi bergan kontaktlar (2026-11-30). Phase 6 da rasmiyligi tasdiqlanadi — bot/company_info.draft.json */
  contacts: Object.freeze({
    phone: '+998936550923',
    telegram: 'rizq17',
    hours: '',
    address: '',
  }),
});

/** t.me/<bot>?startapp=pkg_PKG-000004 → paket sahifasi */
export function parseStartParam(param) {
  const m = /^pkg_(PKG-\d{6})$/.exec(param || '');
  return m ? { id: 'package', params: { id: m[1] } } : null;
}
