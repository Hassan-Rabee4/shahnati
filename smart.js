/**
 * شحنتي — نموذج أولي
 * smart.js: ميزات الذكاء الاصطناعي:
 *   1) الشركة الأنسب لكل شحنة (توازن بين السعر والسرعة ونسبة نجاح التوصيل)
 *   2) مدقق العناوين الذكي واقتراح التصحيح
 *   3) توقع تأخير الشحنة
 *
 * في النموذج: قواعد وأوزان وبيانات أداء تجريبية تحاكي مخرجات النموذج.
 * في النسخة الفعلية: نموذج تعلم آلي يتدرّب على سجل الشحنات الحقيقي،
 * ونموذج لغوي مربوط بقاعدة العنوان الوطني لتصحيح العناوين.
 */

/* =====================================================================
 * أداء شركات الشحن (عينة تحاكي سجل آخر 90 يوماً)
 * success: نسبة التوصيل الناجح من أول محاولة · onTime: نسبة الوصول في الموعد
 * ===================================================================== */

// prettier-ignore
const CARRIER_PERFORMANCE = {
  smsa:   { success: 96, onTime: 92 },
  aramex: { success: 94, onTime: 90 },
  jt:     { success: 91, onTime: 84 },
  spl:    { success: 89, onTime: 80 },
  naqel:  { success: 93, onTime: 88 },
  redbox: { success: 97, onTime: 94 },
};

/** فروقات الأداء في المدن البعيدة (موجب = أفضل من المعتاد) */
const CITY_PERFORMANCE_ADJUSTMENTS = {
  أبها: { jt: -6, spl: 2 },
  تبوك: { jt: -5, aramex: -3 },
  نجران: { jt: -7 },
  جازان: { jt: -6, naqel: -3 },
};

function successRate(carrier, city) {
  const adjustment = CITY_PERFORMANCE_ADJUSTMENTS[city]?.[carrier.id] || 0;
  return CARRIER_PERFORMANCE[carrier.id].success + adjustment;
}

/* =====================================================================
 * 1) الشركة الأنسب
 * ===================================================================== */

const SCORE_WEIGHTS = { price: 0.4, speed: 0.3, success: 0.3 };

/** تحويل قيمة إلى درجة بين 0 و 1 (lowerIsBetter للسعر والمدة) */
function normalize(value, min, max, lowerIsBetter) {
  if (max === min) return 1;
  const ratio = (value - min) / (max - min);
  return lowerIsBetter ? 1 - ratio : ratio;
}

/**
 * يقيّم كل عرض ويرجع { [carrierId]: { score, success } }
 * offers: [{ carrier, total, available }] · selectedOrders: الطلبات المراد شحنها
 */
function scoreOffers(offers, selectedOrders) {
  const pool = offers.filter(offer => offer.available);
  if (!pool.length) return {};

  const withMetrics = pool.map(offer => {
    const days = (offer.carrier.minDays + offer.carrier.maxDays) / 2;
    const success =
      selectedOrders.reduce((sum, order) => sum + successRate(offer.carrier, order.city), 0) /
      selectedOrders.length;
    return { ...offer, days, success };
  });

  const range = key => [
    Math.min(...withMetrics.map(o => o[key])),
    Math.max(...withMetrics.map(o => o[key])),
  ];
  const [minPrice, maxPrice] = range('total');
  const [minDays, maxDays] = range('days');
  const [minSuccess, maxSuccess] = range('success');

  return Object.fromEntries(
    withMetrics.map(offer => {
      const score =
        SCORE_WEIGHTS.price * normalize(offer.total, minPrice, maxPrice, true) +
        SCORE_WEIGHTS.speed * normalize(offer.days, minDays, maxDays, true) +
        SCORE_WEIGHTS.success * normalize(offer.success, minSuccess, maxSuccess, false);
      return [offer.carrier.id, { score, success: Math.round(offer.success) }];
    })
  );
}

/* =====================================================================
 * 2) مدقق العناوين الذكي
 * ===================================================================== */

const SHORT_ADDRESS_PATTERN = /[A-Z]{4}\d{4}/; // العنوان المختصر: 4 حروف + 4 أرقام
const MOBILE_PATTERN = /^05\d{8}$/;

/** يرجع قائمة المشاكل في بيانات الطلب (فارغة = سليم) */
function validateOrderAddress(order) {
  const issues = [];
  if (!MOBILE_PATTERN.test(order.phone || '')) issues.push('رقم الجوال غير صحيح');
  if (!/حي/.test(order.address || '')) issues.push('اسم الحي غير موجود');
  if (!SHORT_ADDRESS_PATTERN.test(order.address || ''))
    issues.push('العنوان المختصر (الوطني) غير موجود');
  return issues;
}

const hasAddressIssues = order => validateOrderAddress(order).length > 0;

/** اقتراحات النموذج (عينة): العنوان المصحح ونسبة الثقة وسبب الاقتراح */
const ADDRESS_SUGGESTIONS = {
  '#10484': {
    address: 'حي المفتاحة، شارع الملك فيصل، ABMA5521',
    confidence: 92,
    reason:
      'تعرّف النموذج على «دوار المفتاحة» كمعلم معروف داخل حي المفتاحة في أبها، وطابقه مع قاعدة العنوان الوطني.',
  },
};

/* =====================================================================
 * 3) توقع التأخير
 * ===================================================================== */

/**
 * يقدّر احتمال تأخر الشحنة عن موعدها
 * يرجع { probability: 0-100, expected: نص الموعد المتوقع } أو null للشحنات المنتهية
 */
function predictDelay(shipment) {
  if (!isActive(shipment)) return null;
  const carrier = findCarrier(shipment.carrierId);

  let risk = (100 - CARRIER_PERFORMANCE[carrier.id].onTime) / 100; // أداء الشركة
  if (REMOTE_CITIES.includes(shipment.city)) risk += 0.25; // منطقة بعيدة
  if (shipment.cod) risk += 0.08; // الدفع عند الاستلام يزيد المحاولات الفاشلة
  if (shipment.addressIssue) risk += 0.3; // عنوان ناقص
  if (shipment.status >= OUT_FOR_DELIVERY) risk *= 0.4; // قريبة من الوصول
  const probability = Math.round(Math.min(0.95, risk) * 100);

  const remainingDays =
    Math.max(0, carrier.maxDays - shipment.status) + (probability >= 50 ? 1 : 0);
  const expected =
    shipment.status >= OUT_FOR_DELIVERY
      ? 'اليوم'
      : remainingDays <= 1
        ? 'غداً'
        : `خلال ${remainingDays} أيام`;

  return { probability, expected };
}

/** شارة التأخير تظهر فقط عند الاحتمال المرتفع */
function delayTag(shipment) {
  const prediction = predictDelay(shipment);
  if (!prediction || prediction.probability < 35) return '';
  return `<span class="tag ai" title="توقع النموذج بناءً على الشركة والمدينة والعنوان">⏱ احتمال تأخير ${prediction.probability}%</span>`;
}

/* =====================================================================
 * واجهة التصحيح الذكي (نافذة)
 * ===================================================================== */

function showAddressFix(orderId) {
  const order = orders.find(o => o.id === orderId);
  const issues = validateOrderAddress(order);
  const suggestion = ADDRESS_SUGGESTIONS[order.id];

  const suggestionHtml = suggestion
    ? `
      <div class="fix-box ok">
        <div class="fix-head">✨ اقتراح النموذج <span class="tag">ثقة ${suggestion.confidence}%</span></div>
        <b>${escapeHtml(suggestion.address)}</b>
        <p class="note">${suggestion.reason}</p>
      </div>
      <button class="pri" data-apply-fix="${order.id}" style="width:100%">تطبيق الاقتراح</button>`
    : `
      <div class="fix-box">
        <div class="fix-head">✨ لم يجد النموذج معلومات كافية للتصحيح</div>
        <p class="note">نرسل للعميل رسالة واتساب يؤكد فيها موقعه ويرسل عنوانه الوطني.</p>
      </div>`;

  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>التصحيح الذكي للعنوان</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <p class="note" style="margin:0 0 10px">${order.id} · ${escapeHtml(order.customer)} · ${order.city}</p>
    <div class="fix-box bad">
      <div class="fix-head">العنوان الحالي</div>
      <b>${escapeHtml(order.address || '—')}</b>
      <ul>${issues.map(issue => `<li>${issue}</li>`).join('')}</ul>
    </div>
    ${suggestionHtml}
    <button data-request-location="${order.id}" style="width:100%;margin-top:8px">طلب تأكيد الموقع من العميل</button>
    <p class="note">في النسخة الفعلية: نموذج لغوي يقرأ العنوان المكتوب ويطابقه مع قاعدة العنوان الوطني.</p>`;
  openModal();
}

function applyAddressFix(orderId) {
  const order = orders.find(o => o.id === orderId);
  order.address = ADDRESS_SUGGESTIONS[orderId].address;
  closeModal();
  refreshDashboard();
  toast('صُحّح العنوان ' + order.id);
}

function requestCustomerLocation(orderId) {
  const order = orders.find(o => o.id === orderId);
  order.locationRequested = true;
  refreshDashboard();
  showWhatsAppPreview(
    order,
    `مرحباً ${order.customer} 👋\nطلبك ${order.id} من متجر ريحانة للعطور جاهز للشحن.\nفضلاً أكّد موقعك وعنوانك الوطني من الرابط التالي حتى يصلك بدون تأخير:\nhttps://shahnati.sa/l/${order.id.slice(1)}`,
    'طلب تأكيد الموقع'
  );
}
