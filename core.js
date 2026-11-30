/**
 * شحنتي — نموذج أولي
 * core.js: الدوال المساعدة المشتركة، والبيانات التجريبية، ومحرك التسعير.
 *
 * يُحمَّل أولاً لأن كل الملفات الأخرى تعتمد عليه.
 * في النسخة الفعلية تأتي هذه البيانات من الخادم (API) بدلاً من المصفوفات هنا.
 */

/* =====================================================================
 * دوال مساعدة
 * ===================================================================== */

/** اختصار لـ document.querySelector */
const $ = selector => document.querySelector(selector);

/** تنظيف النص قبل إدخاله في HTML لمنع هجمات XSS */
const escapeHtml = value =>
  String(value).replace(
    /[&<>"']/g,
    char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

/** تنسيق المبلغ بالريال: 19 → "19 ر.س" ، 33.5 → "33.50 ر.س" ، 142601 → "142,601 ر.س" */
const formatSar = amount => {
  const rounded = Math.round(amount * 100) / 100;
  const decimals = Number.isInteger(rounded) ? 0 : 2;
  return (
    rounded.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: 2 }) +
    ' ر.س'
  );
};

/** رسالة قصيرة تظهر أسفل الشاشة ثم تختفي */
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* =====================================================================
 * شركات الشحن
 * cost: التكلفة المتفق عليها لأول كجم · margin: هامش المنصة · extraKgPrice: كل كجم إضافي
 * ===================================================================== */

// prettier-ignore
const CARRIERS = [
  { id: 'smsa',   name: 'سمسا',     color: '#1d4ed8', cost: 15, margin: 4, extraKgPrice: 2,   minDays: 1, maxDays: 2, supportsCod: true,  active: true },
  { id: 'aramex', name: 'أرامكس',   color: '#dc2626', cost: 17, margin: 4, extraKgPrice: 2.5, minDays: 1, maxDays: 3, supportsCod: true,  active: true },
  { id: 'jt',     name: 'J&T',      color: '#b91c1c', cost: 13, margin: 3, extraKgPrice: 2,   minDays: 2, maxDays: 4, supportsCod: true,  active: true },
  { id: 'spl',    name: 'سبل',      color: '#0f766e', cost: 12, margin: 3, extraKgPrice: 1.5, minDays: 3, maxDays: 5, supportsCod: false, active: true },
  { id: 'naqel',  name: 'ناقل',     color: '#7c3aed', cost: 16, margin: 4, extraKgPrice: 2,   minDays: 1, maxDays: 3, supportsCod: true,  active: true },
  { id: 'redbox', name: 'ريد بوكس', color: '#e11d48', cost: 11, margin: 3, extraKgPrice: 1,   minDays: 2, maxDays: 3, supportsCod: false, active: false },
];

/** مدن تُضاف عليها رسوم مناطق بعيدة */
const REMOTE_CITIES = ['أبها', 'تبوك', 'نجران', 'جازان'];
const REMOTE_FEE = 5;

/** البحث عن شركة شحن برقمها */
const findCarrier = id => CARRIERS.find(carrier => carrier.id === id);

/**
 * محرك التسعير
 * التكلفة = سعر أول كجم + (عدد الكيلوات الإضافية × سعر الكجم) + رسوم المنطقة البعيدة
 * سعر البيع للتاجر = التكلفة + هامش المنصة
 */
function quotePrice(carrier, { weight, city }) {
  const extraKgs = Math.max(0, Math.ceil(weight - 1));
  const remoteFee = REMOTE_CITIES.includes(city) ? REMOTE_FEE : 0;
  const cost = carrier.cost + extraKgs * carrier.extraKgPrice + remoteFee;
  return { cost, sell: cost + carrier.margin };
}

/* =====================================================================
 * حالات الشحنة (الترتيب مهم: رقم الحالة = موقعها في المصفوفة)
 * ===================================================================== */

const STATUS_STEPS = [
  'تم إنشاء البوليصة',
  'استلمها المندوب من المتجر',
  'في مركز الفرز',
  'خرجت للتوصيل',
  'تم التوصيل',
];
const DELIVERED = STATUS_STEPS.length - 1;
const OUT_FOR_DELIVERY = 3;

const isActive = shipment => shipment.status < DELIVERED && !shipment.returned;

/** شارة الحالة الملونة */
function statusTag(shipment) {
  if (shipment.returned) return '<span class="tag r">مرتجع</span>';
  if (shipment.status === DELIVERED) return '<span class="tag">تم التوصيل</span>';
  return `<span class="tag w">${STATUS_STEPS[shipment.status]}</span>`;
}

/* =====================================================================
 * بيانات تجريبية
 * ===================================================================== */

// prettier-ignore
const STORES = [
  { name: 'سلة',         connected: true },
  { name: 'زد',          connected: true },
  { name: 'Shopify',     connected: false },
  { name: 'WooCommerce', connected: false },
  { name: 'Trendyol',    connected: false },
  { name: 'OpenCart',    connected: false },
];

// prettier-ignore
let orders = [
  { id: '#10482', customer: 'نورة العتيبي',     phone: '0551234567', city: 'الرياض',      address: 'حي النرجس، شارع الثمامة، RNRA3721',  weight: 1,   cod: 0,   source: 'سلة' },
  { id: '#10483', customer: 'فهد القحطاني',     phone: '0569876543', city: 'جدة',         address: 'حي الروضة، شارع الأمير سلطان، JRDA4412', weight: 2.5, cod: 240, source: 'سلة' },
  { id: '#10484', customer: 'سارة الشهري',      phone: '0534455667', city: 'أبها',        address: 'قرب دوار المفتاحة',                      weight: 1.5, cod: 0,   source: 'زد' },
  { id: '#10485', customer: 'محمد الحربي',      phone: '0541122334', city: 'مكة المكرمة', address: 'حي العزيزية، شارع العزيزية العام، MAZA2290', weight: 3, cod: 410, source: 'زد' },
  { id: '#10486', customer: 'ريم الدوسري',      phone: '0507788990', city: 'الدمام',      address: 'حي الفيصلية، DFSA8143',                   weight: 1,   cod: 0,   source: 'سلة' },
  { id: '#10487', customer: 'عبدالله الزهراني', phone: '0598877665', city: 'تبوك',        address: 'تبوك',                                   weight: 4,   cod: 180, source: 'زد' },
];

// prettier-ignore
const shipments = [
  { awb: 'SH7020413', phone: '0553344112', customer: 'خالد المالكي', city: 'المدينة المنورة', carrierId: 'smsa',   status: 3, price: 19, margin: 4, cod: 0, date: '26 نوفمبر' },
  { awb: 'SH7020398', phone: '0561237788', customer: 'هيا السبيعي',  city: 'الرياض',          carrierId: 'jt',     status: 4, price: 16, margin: 3, cod: 0, date: '24 نوفمبر' },
  { awb: 'SH7020377', phone: '0549988771', customer: 'ماجد الغامدي', city: 'الطائف',          carrierId: 'aramex', status: 4, price: 21, margin: 4, cod: 0, date: '23 نوفمبر', returned: true },
  { awb: 'SH7020351', phone: '0503322119', customer: 'لمى العنزي',   city: 'الخبر',           carrierId: 'naqel',  status: 2, price: 20, margin: 4, cod: 0, date: '27 نوفمبر' },
];

// prettier-ignore
const merchants = [
  { name: 'متجر ريحانة للعطور',           plan: 'احترافي', channels: 'سلة، زد',   monthlyShipments: 148 },
  { name: 'بيت القهوة المختصة',           plan: 'مجاني',   channels: 'سلة',       monthlyShipments: 37 },
  { name: 'أزياء لُجين',                   plan: 'احترافي', channels: 'Shopify',   monthlyShipments: 96 },
  { name: 'مؤسسة الرواد للجملة',          plan: 'مؤسسات',  channels: 'API مباشر', monthlyShipments: 1240 },
  { name: 'حلويات أم سعود (مشروع منزلي)', plan: 'مجاني',   channels: 'زد',        monthlyShipments: 22 },
];

/* =====================================================================
 * حالة الشحن الحالية للتاجر
 * ===================================================================== */

const selectedOrderIds = new Set();
let pickedCarrierId = null;
let awbSequence = 7020500;

const getSelectedOrders = () => orders.filter(order => selectedOrderIds.has(order.id));
