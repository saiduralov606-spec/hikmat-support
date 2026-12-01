// «Ҳамроҳ» — ochiq sozlamalar (maxfiy narsa yo'q).
// Supabase: Project Settings → API → «Project URL» va «Publishable key» (yoki eski nomi «anon public»).
// Bu ikkisi brauzer uchun mo'ljallangan, ochiq bo'lishi xavfsiz: himoya — bazadagi RLS va RPC tekshiruvlari.
// DIQQAT: bu yerga hech qachon «service_role» yoki «secret» kalit qo'yilmaydi.
// Bo'sh bo'lsa — ilova sinov (mashq) rejimida ochiladi. «?demo» — har doim sinov rejimi.
export const HAMROH_CONFIG = Object.freeze({
  supabaseUrl: '',
  supabaseKey: '',
});

export const isConfigured = (c = HAMROH_CONFIG) => Boolean(c.supabaseUrl && c.supabaseKey);
