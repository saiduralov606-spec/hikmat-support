// So'rov formasi: bosqichlar, tekshiruv va server uchun yuk (payload). DOM'siz, to'liq test qilinadi.
import { normalizePhone, isValidName, isValidTravelers, parseAmount } from '../core/validate.js';
import { fmtPhone } from '../core/format.js';

const OPTIONAL_STEPS = new Set(['travelers', 'destination', 'date', 'budget', 'special']);

export function createInquiry({ pkg = null, category = '', name = '' } = {}) {
  const steps = ['consent', 'name', 'phone', 'travelers', ...(pkg ? [] : ['destination', 'date']), 'budget', 'special', 'review'];
  return {
    pkg, category: category || (pkg ? pkg.cat : 'individual'), steps, i: 0,
    consent: false, name, phone: '', phoneVerified: false,
    travelers: 1, travelersSkipped: false, destination: '', dateText: '',
    budget: '', currency: 'USD', special: '',
    error: null, submitting: false, done: false, leadId: null, returnTo: null,
  };
}

export const currentStep = (form) => form.steps[form.i];
export const isOptional = (step) => OPTIONAL_STEPS.has(step);

/** Joriy bosqich xatosi (lug'at kaliti) yoki null. */
export function validateStep(form) {
  switch (currentStep(form)) {
    case 'consent': return form.consent ? null : 'miniapp.form_consent_required';
    case 'name': return isValidName(form.name) ? null : 'flow.name_invalid';
    case 'phone': return normalizePhone(form.phone) ? null : 'miniapp.form_phone_invalid';
    case 'travelers': return form.travelersSkipped || isValidTravelers(form.travelers) ? null : 'flow.traveler_count_invalid';
    default: return null;
  }
}

function advance(form) {
  if (form.returnTo != null) { form.i = form.returnTo; form.returnTo = null; } else { form.i += 1; }
}

/** Keyingi bosqich. Natija: 'invalid' | 'next' | 'submit' */
export function next(form) {
  form.error = validateStep(form);
  if (form.error) return 'invalid';
  if (currentStep(form) === 'phone' && !form.phoneVerified) form.phone = fmtPhone(normalizePhone(form.phone));
  if (currentStep(form) === 'review') return 'submit';
  advance(form);
  return 'next';
}

export function skip(form) {
  const step = currentStep(form);
  if (!isOptional(step)) return false;
  if (step === 'travelers') form.travelersSkipped = true;
  if (step === 'destination') form.destination = '';
  if (step === 'date') form.dateText = '';
  if (step === 'budget') form.budget = '';
  if (step === 'special') form.special = '';
  form.error = null;
  advance(form);
  return true;
}

/** Tekshirish ekranidan bitta bosqichga qaytib, keyin yana tekshirishga. */
export function editStep(form, step) {
  const index = form.steps.indexOf(step);
  if (index < 0) return false;
  form.returnTo = form.steps.indexOf('review');
  form.i = index;
  form.error = null;
  return true;
}

export function changeTravelers(form, delta) {
  form.travelers = Math.min(100, Math.max(1, form.travelers + delta));
  form.travelersSkipped = false;
}

/** Server (WF-22 `inquiry` / `individual`) uchun yuk. */
export function toPayload(form, clientRequestId) {
  const budget = parseAmount(form.budget);
  return {
    client_request_id: clientRequestId,
    package_id: form.pkg ? form.pkg.id : null,
    travel_category: form.category,
    consent: form.consent,
    full_name: form.name.trim(),
    phone: normalizePhone(form.phone),
    phone_verified: form.phoneVerified,
    traveler_count: form.travelersSkipped ? null : form.travelers,
    destination: form.pkg ? null : form.destination.trim() || null,
    travel_date_text: form.pkg ? null : form.dateText.trim() || null,
    budget_amount: budget,
    budget_currency: budget ? form.currency : null,
    special_requirements: form.special.trim() || null,
  };
}
