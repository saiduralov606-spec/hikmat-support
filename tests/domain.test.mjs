import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isVisible, isPriceValid, publishChecks, canPublish, visibilityOf, durationDays } from '../app/src/domain/packages.js';
import { createInquiry, currentStep, next, skip, editStep, changeTravelers, toPayload } from '../app/src/domain/inquiry.js';

const TODAY = '2026-11-30';
const base = { id: 'PKG-1', cat: 'umrah', title: 'T', country: 'C', from: 'Toshkent', dep: '2027-03-10', ret: '2027-03-24', price: 1450, cur: 'USD', basis: 'per_person', valid: '2026-12-31', inc: 'a', exc: 'b', status: 'active', verified: 'MGR-1' };

test('paket: faqat faol va tekshirilgan paket mijozga koʻrinadi', () => {
  assert.equal(isVisible(base), true);
  assert.equal(isVisible({ ...base, status: 'draft' }), false);
  assert.equal(isVisible({ ...base, verified: '' }), false);
});

test('paket: muddati oʻtgan narx koʻrsatilmaydi', () => {
  assert.equal(isPriceValid(base, TODAY), true);
  assert.equal(isPriceValid({ ...base, valid: '2026-11-29' }, TODAY), false);
  assert.equal(isPriceValid({ ...base, valid: '' }, TODAY), false);
  assert.equal(visibilityOf(base, TODAY), 'live');
  assert.equal(visibilityOf({ ...base, valid: '2026-11-01' }, TODAY), 'no_price');
  assert.equal(visibilityOf({ ...base, status: 'draft' }, TODAY), 'hidden');
});

test('paket: nashr qilish shartlari', () => {
  assert.equal(canPublish(base, TODAY), true);
  const draft = { ...base, price: '', verified: '' };
  assert.deepEqual(publishChecks(draft, TODAY).map(([k, ok]) => `${k}:${ok}`), ['required:false', 'price_valid:true', 'verified:false']);
  assert.equal(canPublish(draft, TODAY), false);
  assert.equal(durationDays(base), 15);
});

test('soʻrov: paketli forma bosqichlari (yoʻnalish va sana soʻralmaydi)', () => {
  const f = createInquiry({ pkg: base, name: 'Aziz' });
  assert.deepEqual(f.steps, ['consent', 'name', 'phone', 'travelers', 'budget', 'special', 'review']);
  assert.equal(f.category, 'umrah');
});

test('soʻrov: individual forma — tekshiruvlar, oʻtkazib yuborish, tahrir, yuborish', () => {
  const f = createInquiry({ category: 'individual' });
  assert.equal(next(f), 'invalid');
  assert.equal(f.error, 'miniapp.form_consent_required');
  f.consent = true; assert.equal(next(f), 'next');
  f.name = 'A'; assert.equal(next(f), 'invalid'); assert.equal(f.error, 'flow.name_invalid');
  f.name = 'Aziz Karimov'; next(f);
  f.phone = '90 12'; assert.equal(next(f), 'invalid'); assert.equal(f.error, 'miniapp.form_phone_invalid');
  f.phone = '901234567'; next(f);
  assert.equal(f.phone, '+998 90 123 45 67');
  changeTravelers(f, -5); assert.equal(f.travelers, 1);
  changeTravelers(f, 2); next(f);
  f.destination = 'Malayziya'; next(f);
  assert.equal(skip(f), true);          // sana
  assert.equal(currentStep(f), 'budget');
  f.budget = '1 500'; f.currency = 'USD'; next(f);
  skip(f);                              // istaklar
  assert.equal(currentStep(f), 'review');
  assert.equal(editStep(f, 'name'), true);
  assert.equal(currentStep(f), 'name');
  next(f);
  assert.equal(currentStep(f), 'review', 'tahrirdan keyin tekshirishga qaytadi');
  assert.equal(next(f), 'submit');
  assert.deepEqual(toPayload(f, 'req-1'), {
    client_request_id: 'req-1', package_id: null, travel_category: 'individual', consent: true, full_name: 'Aziz Karimov',
    phone: '+998901234567', phone_verified: false, traveler_count: 3, destination: 'Malayziya', travel_date_text: null,
    budget_amount: 1500, budget_currency: 'USD', special_requirements: null,
  });
});

test('soʻrov: majburiy bosqichni oʻtkazib boʻlmaydi', () => {
  const f = createInquiry();
  assert.equal(skip(f), false);
  assert.equal(currentStep(f), 'consent');
});
