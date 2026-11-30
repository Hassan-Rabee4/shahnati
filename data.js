/**
 * شحنتي — نموذج أولي
 * data.js: بيانات تجريبية إضافية للوحة التاجر:
 *   سجل شحنات الأشهر الماضية، المستودعات، المنتجات، التذاكر، الإشعارات، قواعد الأتمتة.
 *
 * في النسخة الفعلية كل هذا يأتي من الخادم (انظر database/schema.sql).
 */

const TODAY = '2026-11-29';
const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** "2026-11-26" ← "26 نوفمبر" */
const formatDate = iso => {
  const [, month, day] = iso.split('-').map(Number);
  return `${day} ${AR_MONTHS[month - 1]}`;
};

const daysBetween = (fromIso, toIso) =>
  Math.round((new Date(toIso) - new Date(fromIso)) / 86400000);

const isoDaysAgo = days => {
  const date = new Date(TODAY);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};

/* =====================================================================
 * المستودعات (نقاط استلام المندوب)
 * ===================================================================== */

// prettier-ignore
const warehouses = [
  { id: 'wh1', name: 'مستودع مكة الرئيسي', city: 'مكة المكرمة', district: 'حي العوالي', shortAddress: 'MAWA4471', contact: '0500000000', pickup: 'يومياً 10ص – 4م', isDefault: true },
  { id: 'wh2', name: 'مستودع الرياض',      city: 'الرياض',      district: 'حي السلي',   shortAddress: 'RSLA2208', contact: '0511111111', pickup: 'الأحد – الخميس 9ص – 1م', isDefault: false },
];

const warehouseName = id => warehouses.find(w => w.id === id)?.name || '—';

/* =====================================================================
 * إثراء الطلبات والشحنات الحالية بالحقول الجديدة
 * ===================================================================== */

const PAYMENT_COD = 'الدفع عند الاستلام';
const PAYMENT_PREPAID = 'مدفوع إلكترونياً';
const paymentMethod = item => (item.cod ? PAYMENT_COD : PAYMENT_PREPAID);

[2, 1, 1, 0, 0, 0].forEach((daysAgo, i) => {
  if (!orders[i]) return;
  orders[i].createdAt ??= isoDaysAgo(daysAgo);
  orders[i].warehouse ??= i % 3 === 2 ? 'wh2' : 'wh1';
});

const SAMPLE_DATES = { SH7020413: 3, SH7020398: 5, SH7020377: 6, SH7020351: 2 };
shipments.forEach(s => {
  s.createdAt ??= isoDaysAgo(SAMPLE_DATES[s.awb] ?? 0);
  s.warehouse ??= 'wh1';
});

/* =====================================================================
 * سجل الأشهر الماضية (مولّد بثبات حتى تظهر نفس الأرقام في كل مرة)
 * ===================================================================== */

(() => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = list => list[Math.floor(random() * list.length)];

  const names = [
    'أحمد الغامدي',
    'نوف الحربي',
    'سلطان العتيبي',
    'شهد القرني',
    'يزيد الشمري',
    'جود الزهراني',
    'رنا المطيري',
    'فيصل العمري',
    'لين السبيعي',
    'ماجد الدوسري',
    'هند العنزي',
    'تركي الشهري',
  ];
  const cities = [
    'الرياض',
    'جدة',
    'مكة المكرمة',
    'الدمام',
    'المدينة المنورة',
    'الطائف',
    'أبها',
    'تبوك',
    'الخبر',
    'جازان',
  ];
  const carrierIds = ['smsa', 'smsa', 'aramex', 'jt', 'jt', 'naqel', 'spl'];

  for (let i = 0; i < 64; i++) {
    const daysAgo = 7 + Math.floor(random() * 145); // من بداية يوليو تقريباً
    const carrier = findCarrier(pick(carrierIds));
    const city = pick(cities);
    const weight = pick([0.5, 1, 1, 1.5, 2, 3]);
    const cod = random() < 0.4 ? Math.round(80 + random() * 400) : 0;
    const roll = random();

    shipments.push({
      awb: 'SH' + (7019000 + i * 7),
      customer: pick(names),
      phone: '05' + Math.floor(10000000 + random() * 89999999),
      city,
      carrierId: carrier.id,
      status: DELIVERED,
      price: quotePrice(carrier, { weight, city }).sell,
      margin: carrier.margin,
      cod,
      createdAt: isoDaysAgo(daysAgo),
      date: formatDate(isoDaysAgo(daysAgo)),
      warehouse: random() < 0.7 ? 'wh1' : 'wh2',
      returned: roll > 0.9,
      cancelled: roll > 0.86 && roll <= 0.9,
      rejected: roll > 0.83 && roll <= 0.86,
    });
  }
})();

/* =====================================================================
 * حالة موحّدة للطلب أو الشحنة (لتبويبات صفحة الشحنات والعرض السريع)
 * ===================================================================== */

// prettier-ignore
const STATUS_GROUPS = [
  { key: 'processing', label: 'قيد التنفيذ',        color: '#0e9f6e', icon: 'clock' },
  { key: 'awaiting',   label: 'في انتظار الاستلام', color: '#3b82f6', icon: 'clock' },
  { key: 'transit',    label: 'جاري شحنها',        color: '#06b6d4', icon: 'truck' },
  { key: 'on_hold',    label: 'المعلقة',           color: '#a855f7', icon: 'alert' },
  { key: 'delivered',  label: 'تم توصيلها',        color: '#22c55e', icon: 'check' },
  { key: 'returned',   label: 'مرتجعات',           color: '#f59e0b', icon: 'return' },
  { key: 'rejected',   label: 'المرفوضة',          color: '#ef4444', icon: 'x' },
  { key: 'cancelled',  label: 'الملغاة',           color: '#64748b', icon: 'x' },
];

/** يحدد مجموعة الحالة لأي صف (طلب لم يُشحن أو شحنة) */
function statusGroup(row) {
  if (row.kind === 'order') return hasAddressIssues(row) ? 'on_hold' : 'processing';
  if (row.cancelled) return 'cancelled';
  if (row.rejected) return 'rejected';
  if (row.returned) return 'returned';
  if (row.status === DELIVERED) return 'delivered';
  if (row.status === 0) return 'awaiting';
  return 'transit';
}

/** الطلبات والشحنات معاً في قائمة واحدة، الأحدث أولاً */
const allRows = () =>
  [
    ...orders.map(order => ({ ...order, kind: 'order' })),
    ...shipments.map(shipment => ({ ...shipment, kind: 'shipment', id: shipment.awb })),
  ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

/* =====================================================================
 * المنتجات والمخزون
 * ===================================================================== */

// prettier-ignore
const products = [
  { sku: 'RH-OUD-100',  name: 'عطر عود ملكي 100 مل',       warehouse: 'wh1', qty: 42, min: 10, price: 320 },
  { sku: 'RH-MSK-50',   name: 'مسك أبيض 50 مل',            warehouse: 'wh1', qty: 8,  min: 10, price: 145 },
  { sku: 'RH-BKH-250',  name: 'بخور معطر 250 جم',          warehouse: 'wh2', qty: 64, min: 15, price: 95 },
  { sku: 'RH-GFT-SET',  name: 'طقم هدايا فاخر',            warehouse: 'wh1', qty: 3,  min: 5,  price: 540 },
  { sku: 'RH-OIL-12',   name: 'دهن عود 12 مل',             warehouse: 'wh2', qty: 27, min: 8,  price: 410 },
];

// prettier-ignore
const stockMovements = [
  { date: '28 نوفمبر', sku: 'RH-OUD-100', type: 'out', qty: 2,  note: 'طلب #10483' },
  { date: '27 نوفمبر', sku: 'RH-MSK-50',  type: 'out', qty: 4,  note: 'طلبات سلة' },
  { date: '25 نوفمبر', sku: 'RH-BKH-250', type: 'in',  qty: 30, note: 'توريد من المورد' },
  { date: '24 نوفمبر', sku: 'RH-GFT-SET', type: 'out', qty: 2,  note: 'طلب #10471' },
];

/* =====================================================================
 * تذاكر الدعم
 * ===================================================================== */

const tickets = [
  {
    id: 'TK-1042',
    subject: 'تأخر شحنة إلى أبها',
    category: 'تأخير شحنة',
    awb: 'SH7020351',
    status: 'open',
    createdAt: '27 نوفمبر',
    messages: [
      {
        from: 'merchant',
        text: 'الشحنة متأخرة يومين عن الموعد المتوقع، أرجو المتابعة.',
        at: '27 نوفمبر 10:12',
      },
      {
        from: 'support',
        text: 'تواصلنا مع شركة الشحن، والشحنة في مركز الفرز وستخرج للتوصيل غداً بإذن الله.',
        at: '27 نوفمبر 11:40',
      },
    ],
  },
  {
    id: 'TK-1031',
    subject: 'استفسار عن الفاتورة الضريبية',
    category: 'المالية والفواتير',
    awb: '',
    status: 'closed',
    createdAt: '18 نوفمبر',
    messages: [
      { from: 'merchant', text: 'كيف أحصل على فاتورة شهر أكتوبر؟', at: '18 نوفمبر 09:05' },
      {
        from: 'support',
        text: 'تجدها في المالية ← الفواتير، ويمكنك طباعتها أو حفظها PDF.',
        at: '18 نوفمبر 09:30',
      },
    ],
  },
];

/* =====================================================================
 * الإشعارات والمكافآت
 * ===================================================================== */

const notifications = [
  { id: 1, icon: 'truck', text: 'الشحنة SH7020413 خرجت للتوصيل', time: 'قبل ساعة', read: false },
  {
    id: 2,
    icon: 'alert',
    text: 'طلبان بعنوان ناقص يحتاجان تصحيحاً',
    time: 'قبل 3 ساعات',
    read: false,
  },
  {
    id: 3,
    icon: 'wallet',
    text: 'أُضيفت تسوية الدفع عند الاستلام 342.50 ر.س',
    time: 'أمس',
    read: false,
  },
  { id: 4, icon: 'box', text: 'مخزون «طقم هدايا فاخر» منخفض (3 قطع)', time: 'أمس', read: true },
];

const rewards = { points: 120, referralCode: 'SHAHNATI-RH50' };
const POINTS_PER_SHIPMENT = 5;
const POINT_VALUE = 0.1; // كل 10 نقاط = 1 ريال

/* =====================================================================
 * قواعد الأتمتة
 * ===================================================================== */

const automations = [
  {
    id: 'auto-best',
    title: 'اختيار الشركة الأنسب تلقائياً',
    text: 'لكل طلب جديد يُحدَّد له تلقائياً الخيار الذي يوصي به الذكاء الاصطناعي.',
    on: true,
  },
  {
    id: 'auto-label',
    title: 'إصدار البوليصة للطلبات المدفوعة',
    text: 'الطلبات المدفوعة إلكترونياً وعنوانها سليم تُشحن فور وصولها.',
    on: false,
  },
  {
    id: 'auto-wa',
    title: 'رسائل واتساب للعميل',
    text: 'رسالة تلقائية عند كل تغيير في حالة الشحنة.',
    on: true,
  },
  {
    id: 'auto-stock',
    title: 'تنبيه انخفاض المخزون',
    text: 'إشعار عندما تقل كمية منتج عن الحد الأدنى.',
    on: true,
  },
  {
    id: 'auto-hold',
    title: 'تعليق الطلبات ذات العنوان الناقص',
    text: 'لا تُشحن حتى يُصحّح العنوان أو يؤكده العميل.',
    on: true,
  },
];

const customRules = [
  {
    id: 'r1',
    field: 'city',
    op: 'in',
    value: 'أبها، تبوك، جازان',
    action: 'carrier',
    target: 'smsa',
    on: true,
  },
  {
    id: 'r2',
    field: 'cod',
    op: 'gt',
    value: '500',
    action: 'notify',
    target: 'تأكيد الطلب هاتفياً قبل الشحن',
    on: true,
  },
];
