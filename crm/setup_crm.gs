/**
 * HIKMAT TRAVEL — Phase 2: Google Sheets CRM setup (schema v1.1)
 *
 * Nima qiladi:
 *   1. HIKMAT_CRM_<ENV> va HIKMAT_LOGS_<ENV> fayllarini yaratadi.
 *   2. 13 ta varaq, ustunlar, formatlar, dropdown validatsiya, himoyalangan header.
 *   3. Settings varag'ini boshlang'ich qiymatlar bilan to'ldiradi.
 *   4. testIdMethod() — qator raqamidan ID olish usulini sinaydi (KI-02).
 *
 * Ishga tushirish tartibi: docs/PHASE2_GUIDE.md
 * Bu faylda hech qanday token yoki parol yo'q va bo'lmasligi kerak.
 */

const ENV = 'TEST';            // PROD fayllar Phase 17'da shu skript bilan ENV = 'PROD' qilib yaratiladi
const SCHEMA_VERSION = '1.1';
const TZ = 'Asia/Tashkent';
const DATA_ROWS = 5000;        // validatsiya va format qo'llanadigan qatorlar soni

// ---------- Ustun turlari ----------
// text | id | date | datetime | json  -> Plain text (@), ISO matn sifatida saqlanadi
// int | dec                           -> son
// bool                                -> checkbox (WF-10 JSON true/false yuboradi)
// ['enum', [...]]                     -> dropdown
const STD = [['record_uuid', 'id'], ['created_at', 'datetime'], ['updated_at', 'datetime']];
const STD_APPEND_ONLY = [['record_uuid', 'id'], ['created_at', 'datetime']];

const SOURCES = ['telegram_organic', 'telegram_deeplink', 'telegram_miniapp', 'instagram_ad', 'facebook_ad', 'referral', 'manual'];
const CURRENCY = ['USD', 'UZS'];

const CRM_SHEETS = {
  Customers: [
    ['customer_id', 'id'], ['telegram_id', 'id'], ['telegram_username', 'text'], ['telegram_first_name', 'text'],
    ['full_name', 'text'], ['phone', 'id'], ['phone_verified', 'bool'],
    ['preferred_language', ['enum', ['uz', 'ru', 'en']]], ['preferred_script', ['enum', ['latn', 'cyrl']]],
    ['pd_consent', 'bool'], ['pd_consent_at', 'datetime'],
    ['first_source', ['enum', SOURCES]], ['first_campaign_id', 'id'],
    ['marketing_opt_in', 'bool'], ['is_blocked_bot', 'bool'],
    ['status', ['enum', ['active', 'archived']]], ['notes', 'text'], ['last_interaction_at', 'datetime'],
    ...STD,
  ],
  Leads: [
    ['lead_id', 'id'], ['customer_id', 'id'], ['conversation_id', 'id'],
    ['full_name', 'text'], ['phone', 'id'], ['telegram_id', 'id'],
    ['travel_category', ['enum', ['umrah', 'tour', 'individual', 'other']]],
    ['destination', 'text'], ['package_id', 'id'], ['travel_date', 'date'], ['travel_date_text', 'text'],
    ['traveler_count', 'int'], ['budget_amount', 'dec'], ['budget_currency', ['enum', CURRENCY]],
    ['special_requirements', 'text'], ['lead_source', ['enum', SOURCES]], ['campaign_id', 'id'],
    ['meta_lead_id', 'id'], ['meta_adset_id', 'id'], ['meta_ad_id', 'id'],
    ['lead_status', ['enum', ['new', 'contacted', 'qualified', 'consultation', 'offer_sent', 'negotiation', 'converted', 'lost']]],
    ['lead_priority', ['enum', ['cold', 'warm', 'hot']]], ['lead_score', 'int'], ['score_reasons', 'text'],
    ['assigned_manager_id', 'id'], ['assigned_at', 'datetime'], ['first_contacted_at', 'datetime'],
    ['lost_reason', ['enum', ['no_response', 'price_too_high', 'chose_competitor', 'dates_unavailable', 'changed_plans', 'duplicate', 'other']]],
    ['lost_reason_note', 'text'], ['status_changed_at', 'datetime'], ['last_interaction_at', 'datetime'],
    ...STD,
  ],
  Travel_Packages: [
    ['package_id', 'id'], ['package_group', 'id'], ['category', ['enum', ['umrah', 'tour']]],
    ['title_uz', 'text'], ['short_description_uz', 'text'], ['image_url', 'text'], ['sort_order', 'int'],
    ['destination_country', 'text'], ['destination_cities', 'text'], ['departure_city', 'text'],
    ['departure_date', 'date'], ['return_date', 'date'], ['duration_days', 'int'],
    ['hotel_info_uz', 'text'], ['hotel_stars', 'int'],
    ['room_type', ['enum', ['single', 'double', 'triple', 'quad', 'mixed']]],
    ['flight_info_uz', 'text'], ['transport_info_uz', 'text'], ['meals_uz', 'text'],
    ['price_amount', 'dec'], ['price_currency', ['enum', CURRENCY]],
    ['price_basis', ['enum', ['per_person', 'per_room', 'per_group']]], ['price_valid_until', 'date'],
    ['seats_total', 'int'], ['seats_available', 'int'],
    ['included_uz', 'text'], ['excluded_uz', 'text'], ['visa_info_uz', 'text'],
    ['status', ['enum', ['draft', 'active', 'sold_out', 'archived']]],
    ['verified_by', 'id'], ['verified_at', 'datetime'],
    ...STD,
  ],
  Conversations: [
    ['conversation_id', 'id'], ['customer_id', 'id'], ['telegram_chat_id', 'id'],
    ['status', ['enum', ['active', 'waiting_customer', 'handover', 'closed']]],
    ['bot_mode', ['enum', ['ai', 'human', 'paused']]],
    ['current_flow', ['enum', ['none', 'registration', 'package_browse', 'lead_capture', 'support', 'handover']]],
    ['flow_step', 'text'], ['context_json', 'json'], ['recent_messages_json', 'json'], ['summary', 'text'],
    ['active_lead_id', 'id'], ['active_ticket_id', 'id'], ['assigned_manager_id', 'id'],
    ['handover_status', ['enum', ['none', 'requested', 'assigned', 'accepted', 'released']]],
    ['handover_requested_at', 'datetime'], ['handover_accepted_at', 'datetime'],
    ['inbound_count', 'int'], ['ai_calls_date', 'date'], ['ai_calls_today', 'int'],
    ['started_at', 'datetime'], ['last_interaction_at', 'datetime'], ['closed_at', 'datetime'],
    ...STD,
  ],
  Sales: [
    ['sale_id', 'id'], ['lead_id', 'id'], ['customer_id', 'id'], ['package_id', 'id'],
    ['traveler_count', 'int'], ['total_amount', 'dec'], ['currency', ['enum', CURRENCY]], ['paid_amount', 'dec'],
    ['payment_status', ['enum', ['pending', 'partially_paid', 'paid', 'refunded', 'cancelled']]],
    ['payment_method', ['enum', ['cash', 'bank_transfer', 'card_terminal', 'other']]],
    ['payment_reference', 'text'], ['payment_verified_by', 'id'], ['payment_verified_at', 'datetime'],
    ['booking_status', ['enum', ['pending', 'confirmed', 'cancelled', 'completed']]],
    ['booking_reference', 'text'], ['manager_id', 'id'], ['sale_date', 'date'], ['notes', 'text'],
    ...STD,
  ],
  Managers: [
    ['manager_id', 'id'], ['telegram_id', 'id'], ['full_name', 'text'],
    ['role', ['enum', ['super_admin', 'admin', 'sales_manager', 'sales_agent', 'support_agent']]],
    ['specializations', 'text'], ['is_active', 'bool'], ['is_available', 'bool'],
    ['max_open_leads', 'int'], ['working_hours', 'text'], ['phone_internal', 'id'], ['last_assigned_at', 'datetime'],
    ...STD,
  ],
  Follow_ups: [
    ['followup_id', 'id'], ['customer_id', 'id'], ['lead_id', 'id'], ['ticket_id', 'id'],
    ['scenario', ['enum', ['registration_incomplete', 'price_no_reply', 'offer_sent', 'callback_requested', 'booking_incomplete', 'manager_no_contact']]],
    ['target', ['enum', ['customer', 'manager']]], ['sequence_step', 'int'], ['is_promotional', 'bool'],
    ['template_key', 'id'], ['scheduled_at', 'datetime'],
    ['status', ['enum', ['scheduled', 'sent', 'skipped', 'cancelled', 'failed']]],
    ['skip_reason', ['enum', ['customer_replied', 'opted_out', 'blocked', 'max_reached', 'lead_closed']]],
    ['sent_at', 'datetime'], ['telegram_message_id', 'id'], ['customer_responded', 'bool'], ['responded_at', 'datetime'],
    ...STD,
  ],
  Support_Tickets: [
    ['ticket_id', 'id'], ['customer_id', 'id'], ['conversation_id', 'id'], ['sale_id', 'id'],
    ['category', ['enum', ['booking_question', 'travel_documents', 'complaint', 'refund_inquiry', 'schedule_change', 'general']]],
    ['description', 'text'], ['priority', ['enum', ['low', 'normal', 'high', 'urgent']]],
    ['status', ['enum', ['new', 'categorized', 'assigned', 'investigating', 'resolved', 'closed']]],
    ['assigned_manager_id', 'id'], ['resolution', 'text'],
    ['first_response_at', 'datetime'], ['resolved_at', 'datetime'], ['closed_at', 'datetime'],
    ...STD,
  ],
  Campaigns: [
    ['campaign_id', 'id'], ['platform', ['enum', ['instagram', 'facebook', 'telegram', 'offline', 'other']]],
    ['campaign_name', 'text'], ['start_param', 'id'], ['deep_link_url', 'text'], ['miniapp_link_url', 'text'],
    ['meta_campaign_id', 'id'], ['start_date', 'date'], ['end_date', 'date'],
    ['budget_amount', 'dec'], ['spend_amount', 'dec'], ['currency', ['enum', CURRENCY]],
    ['status', ['enum', ['planned', 'active', 'paused', 'ended']]],
    ...STD,
  ],
  FAQs: [
    ['faq_id', 'id'],
    ['category', ['enum', ['company_info', 'contact', 'umrah', 'tour', 'visa', 'documents', 'payment', 'policy', 'general']]],
    ['question_uz', 'text'], ['answer_uz', 'text'], ['keywords', 'text'], ['priority', 'int'],
    ['is_active', 'bool'], ['approved_by', 'id'], ['approved_at', 'datetime'],
    ...STD,
  ],
  Settings: [
    ['key', 'id'], ['value', 'text'], ['value_type', ['enum', ['string', 'integer', 'decimal', 'boolean', 'json']]],
    ['description', 'text'], ['updated_by', 'id'], ['updated_at', 'datetime'],
    ...STD_APPEND_ONLY,
  ],
};

const LOG_SHEETS = {
  Messages: [
    ['message_id', 'id'], ['conversation_id', 'id'], ['customer_id', 'id'],
    ['direction', ['enum', ['inbound', 'outbound']]],
    ['sender_type', ['enum', ['customer', 'bot_ai', 'bot_system', 'manager']]],
    ['sender_manager_id', 'id'], ['channel', ['enum', ['chat', 'miniapp']]],
    ['telegram_update_id', 'id'], ['telegram_message_id', 'id'],
    ['message_type', ['enum', ['text', 'callback', 'contact', 'photo', 'document', 'voice', 'miniapp_action', 'other']]],
    ['text', 'text'], ['detected_intent', 'id'], ['intent_confidence', 'dec'],
    ['ai_model', 'id'], ['tokens_in', 'int'], ['tokens_out', 'int'],
    ...STD_APPEND_ONLY,
  ],
  System_Logs: [
    ['log_id', 'id'], ['level', ['enum', ['info', 'warn', 'error', 'critical']]],
    ['workflow_id', 'id'], ['execution_id', 'id'], ['node_name', 'text'],
    ['event_type', ['enum', ['workflow_error', 'api_error', 'validation_failed', 'rate_limited', 'access_denied', 'admin_action', 'status_change', 'ai_guard_blocked', 'auth_failed']]],
    ['actor_type', ['enum', ['system', 'customer', 'staff']]], ['actor_id', 'id'],
    ['entity_type', 'id'], ['entity_id', 'id'], ['message', 'text'], ['details_json', 'json'],
    ...STD_APPEND_ONLY,
  ],
};

// [key, value, value_type, description]. Bo'sh qiymatlar keyingi Phase'larda to'ldiriladi.
const SETTINGS_SEED = [
  ['environment', ENV.toLowerCase(), 'string', 'Muhit: test yoki prod'],
  ['schema_version', SCHEMA_VERSION, 'string', 'CRM sxema versiyasi'],
  ['staff_group_chat_id', '', 'string', 'Xodimlar guruhining chat ID si (Phase 9)'],
  ['admin_alert_chat_id', '', 'string', 'Admin ogohlantirishlari uchun chat ID'],
  ['rr_last_manager_id', '', 'string', 'Round-robin: oxirgi tayinlangan menejer'],
  ['conversation_timeout_days', '14', 'integer', 'Shuncha kun jim qolsa yangi suhbat ochiladi'],
  ['followup_quiet_start', '21:00', 'string', 'Eslatma yuborilmaydigan vaqt boshlanishi'],
  ['followup_quiet_end', '09:00', 'string', 'Eslatma yuborilmaydigan vaqt tugashi'],
  ['followup_max_per_lead', '3', 'integer', 'Bitta lead uchun eslatmalar chegarasi'],
  ['handover_accept_timeout_min', '15', 'integer', 'Menejer shu daqiqada qabul qilmasa qayta tayinlanadi'],
  ['ai_daily_limit_per_customer', '40', 'integer', 'Mijoz uchun kunlik AI chaqiruvlar chegarasi'],
  ['msg_rate_limit_per_min', '20', 'integer', 'Mijoz uchun daqiqasiga xabarlar chegarasi'],
  ['lead_hot_threshold', '70', 'integer', 'Hot uchun minimal ball'],
  ['lead_warm_threshold', '40', 'integer', 'Warm uchun minimal ball'],
  ['lead_phone_ask_threshold', '55', 'integer', 'Telefon so\'rash uchun minimal ball (telefonsiz)'],
  ['lead_score_weights', '{"phone_verified":15,"phone_manual":8,"destination":10,"date_60d":15,"date_180d":8,"travelers":10,"budget":10,"intent_high":10,"intent_medium":4,"msgs_3plus":10,"booking_request":20}', 'json', 'Lead scoring og\'irliklari (yig\'indi max 100)'],
  ['message_retention_months', '12', 'integer', 'Messages matni shuncha oydan keyin tozalanadi (D8)'],
  ['default_display_currency', '', 'string', 'Narx valyutasi: USD, UZS yoki both (D5 kutilmoqda)'],
  ['miniapp_url', '', 'string', 'Mini App HTTPS manzili (Phase 8)'],
  ['miniapp_initdata_max_age_sec', '86400', 'integer', 'Mini App initData amal qilish muddati'],
  ['catalog_cache_ttl_sec', '300', 'integer', 'Paketlar va FAQ keshi muddati'],
];

// ======================= ASOSIY FUNKSIYA =======================
function setupAll() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('CRM_ID')) {
    throw new Error('Fayllar allaqachon yaratilgan: ' + props.getProperty('CRM_URL') +
      '\nQayta yaratish kerak bo\'lsa, avval resetScriptState() ni ishga tushiring.');
  }
  const crm = createSpreadsheet_('HIKMAT_CRM_' + ENV, CRM_SHEETS);
  const logs = createSpreadsheet_('HIKMAT_LOGS_' + ENV, LOG_SHEETS);
  seedSettings_(crm.getSheetByName('Settings'));

  props.setProperties({
    CRM_ID: crm.getId(), CRM_URL: crm.getUrl(),
    LOGS_ID: logs.getId(), LOGS_URL: logs.getUrl(),
  });
  Logger.log('✅ Tayyor.\nHIKMAT_CRM_%s: %s\nHIKMAT_LOGS_%s: %s', ENV, crm.getUrl(), ENV, logs.getUrl());
  Logger.log('Keyingi qadam: testIdMethod() ni ishga tushiring.');
}

function createSpreadsheet_(name, sheetDefs) {
  const ss = SpreadsheetApp.create(name);
  ss.setSpreadsheetTimeZone(TZ);
  ss.setSpreadsheetLocale('en_US'); // o'nlik ajratuvchi nuqta bo'lishi uchun
  const names = Object.keys(sheetDefs);
  names.forEach((sheetName, i) => {
    const sh = i === 0 ? ss.getSheets()[0].setName(sheetName) : ss.insertSheet(sheetName);
    buildSheet_(sh, sheetDefs[sheetName]);
  });
  return ss;
}

function buildSheet_(sh, cols) {
  const n = cols.length;
  // Hajm: DATA_ROWS + header, ustunlar aniq soni
  if (sh.getMaxRows() < DATA_ROWS + 1) sh.insertRowsAfter(sh.getMaxRows(), DATA_ROWS + 1 - sh.getMaxRows());
  if (sh.getMaxColumns() > n) sh.deleteColumns(n + 1, sh.getMaxColumns() - n);
  else if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());

  const header = sh.getRange(1, 1, 1, n);
  header.setValues([cols.map(c => c[0])])
    .setFontWeight('bold').setBackground('#1f3a5f').setFontColor('#ffffff')
    .setNumberFormat('@');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(1);

  cols.forEach(([, type], idx) => {
    const col = idx + 1;
    const range = sh.getRange(2, col, DATA_ROWS, 1);
    if (Array.isArray(type)) {
      range.setNumberFormat('@').setDataValidation(
        SpreadsheetApp.newDataValidation().requireValueInList(type[1], true)
          .setAllowInvalid(true) // UI'da ogohlantirish; asosiy tekshiruv WF-10'da
          .setHelpText('Ruxsat etilgan: ' + type[1].join(', ')).build());
    } else if (type === 'bool') {
      range.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().setAllowInvalid(true).build());
    } else if (type === 'int') {
      range.setNumberFormat('0');
    } else if (type === 'dec') {
      range.setNumberFormat('0.00');
    } else {
      range.setNumberFormat('@'); // id, text, date, datetime, json — matn sifatida
    }
  });

  sh.autoResizeColumns(1, n);
  for (let c = 1; c <= n; c++) {
    if (sh.getColumnWidth(c) > 280) sh.setColumnWidth(c, 280);
  }

  // Header'ni himoyalash: faqat fayl egasi o'zgartira oladi
  const p = header.protect().setDescription('Ustun nomlari — o\'zgartirilmaydi (workflow\'lar nom bo\'yicha bog\'langan)');
  p.removeEditors(p.getEditors());
  if (p.canDomainEdit()) p.setDomainEdit(false);
}

function seedSettings_(sh) {
  const now = nowIso_();
  const rows = SETTINGS_SEED.map(([k, v, t, d]) => [k, v, t, d, '', now, Utilities.getUuid(), now]);
  sh.getRange(2, 1, rows.length, rows[0].length).setNumberFormat('@').setValues(rows);
}

// ======================= ID USULI TESTI (KI-02) =======================
// Talab: Services -> Google Sheets API (v4) qo'shilgan bo'lishi kerak (appsscript.json'da bor).
function testIdMethod() {
  const crmId = PropertiesService.getScriptProperties().getProperty('CRM_ID');
  if (!crmId) throw new Error('Avval setupAll() ni ishga tushiring.');
  const ss = SpreadsheetApp.openById(crmId);
  const old = ss.getSheetByName('_id_test');
  if (old) ss.deleteSheet(old);
  const sh = ss.insertSheet('_id_test');
  sh.getRange(1, 1, 1, 3).setValues([['test_id', 'record_uuid', 'created_at']]);
  // MUHIM: SpreadsheetApp yozuvlarni bufer qiladi. Sheets API (Values.append) bu buferni ko'rmaydi.
  // flush() qilinmasa, append bo'sh varaqni ko'radi va 1-qatorga yozadi, keyin header uni ustidan bosadi.
  SpreadsheetApp.flush();

  const seen = {};
  const log = [];
  try {
    for (let i = 0; i < 10; i++) {
      const uuid = Utilities.getUuid();
      const res = Sheets.Spreadsheets.Values.append(
        { values: [['', uuid, nowIso_()]] }, crmId, "'_id_test'!A1",
        { valueInputOption: 'RAW', insertDataOption: 'INSERT_ROWS' });
      const range = res.updates.updatedRange;               // masalan: '_id_test'!A2:C2
      const m = range.match(/![A-Z]+(\d+)/);
      if (!m) throw new Error('updatedRange o\'qilmadi: ' + range);
      const row = Number(m[1]);
      const bizId = 'TST-' + String(row - 1).padStart(6, '0');
      if (row < 2) throw new Error('Append header qatoriga yozdi (' + range + '). Header API uchun ko\'rinmayapti.');
      const got = sh.getRange(row, 2).getValue();
      if (got !== uuid) {
        throw new Error('record_uuid mos emas: qator ' + row + ', updatedRange=' + range +
          ', kutilgan=' + uuid + ', topilgan=' + got);
      }
      if (seen[bizId]) throw new Error('Takroriy ID: ' + bizId);
      seen[bizId] = true;
      sh.getRange(row, 1).setValue(bizId);
      SpreadsheetApp.flush(); // keyingi append'dan oldin ID ustuni ham API uchun ko'rinsin
      log.push(range + ' -> ' + bizId);
    }
    Logger.log('✅ ID usuli ishladi (10/10 noyob):\n' + log.join('\n'));
    Logger.log('Eslatma: parallel (bir vaqtdagi) test Phase 4 da n8n orqali qilinadi.');
  } finally {
    ss.deleteSheet(sh);
  }
}

// ======================= YORDAMCHI =======================
function nowIso_() {
  return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

/** Faqat fayllarni qo'lda o'chirib, qaytadan yaratmoqchi bo'lsangiz. Fayllarning o'zini o'chirmaydi. */
function resetScriptState() {
  PropertiesService.getScriptProperties().deleteAllProperties();
  Logger.log('Skript holati tozalandi. Eski fayllarni Drive\'dan o\'zingiz o\'chiring yoki qayta nomlang.');
}

/** Sxemani tekshiradi: varaqlardagi header'lar shu fayldagi ta'rif bilan mosmi. */
function verifySchema() {
  const props = PropertiesService.getScriptProperties();
  const pairs = [[props.getProperty('CRM_ID'), CRM_SHEETS], [props.getProperty('LOGS_ID'), LOG_SHEETS]];
  const problems = [];
  pairs.forEach(([id, defs]) => {
    const ss = SpreadsheetApp.openById(id);
    Object.keys(defs).forEach(name => {
      const sh = ss.getSheetByName(name);
      if (!sh) { problems.push(name + ': varaq yo\'q'); return; }
      const expected = defs[name].map(c => c[0]);
      const actual = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      if (expected.join('|') !== actual.join('|')) problems.push(name + ': header mos emas');
    });
  });
  Logger.log(problems.length ? '❌ ' + problems.join('\n') : '✅ 13 ta varaq sxemaga mos.');
}
