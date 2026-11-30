/**
 * شحنتي — نموذج أولي
 * site.js: محتوى الموقع التعريفي (الشعارات، المزايا، الباقات، التراخيص) وصفحة حاسبة الأسعار.
 */

/* =====================================================================
 * الشعارات
 * ===================================================================== */

const LOGOS = {
  سمسا: 'smsa.png',
  أرامكس: 'aramex.png',
  'J&T': 'jt.png',
  سبل: 'spl.png',
  ناقل: 'naqel.png',
  'ريد بوكس': 'redbox.png',
  سلة: 'salla.png',
  زد: 'zid.png',
  Shopify: 'shopify.png',
  WooCommerce: 'woocommerce.png',
  OpenCart: 'opencart.png',
};

const PLATFORMS = ['سلة', 'زد', 'Shopify', 'WooCommerce', 'OpenCart'];

/** شعار شركة الشحن، أو مربع ملون بأول حروف الاسم إن لم يتوفر الشعار */
function carrierLogo(carrier) {
  const logo = LOGOS[carrier.name];
  if (logo) {
    return `<div class="logoC lw"><img src="${logo}" alt="${carrier.name}"></div>`;
  }
  return `<div class="logoC" style="background:${carrier.color}">${carrier.name.slice(0, 3)}</div>`;
}

/** أيقونة SVG بخطوط (المسارات تُمرَّر كنص) */
const svgIcon = (paths, size = 26) => `
  <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

/* =====================================================================
 * المحتوى
 * ===================================================================== */

const CITIES = [
  'مكة المكرمة',
  'الرياض',
  'جدة',
  'المدينة المنورة',
  'الدمام',
  'الخبر',
  'الطائف',
  'أبها',
  'تبوك',
  'نجران',
  'جازان',
];

const PLANS = [
  {
    name: 'مجاني',
    price: '0 ر.س',
    note: 'ادفع لكل شحنة فقط',
    features: ['كل شركات الشحن', 'ربط متجر واحد', 'صفحة تتبع للعميل'],
  },
  {
    name: 'احترافي',
    price: '99 ر.س / شهرياً',
    yearlyPrice: '82 ر.س / شهرياً',
    yearlyNote: 'تُدفع سنوياً 990 ر.س',
    note: 'للمتاجر النامية',
    features: ['خصم 1 ريال على كل شحنة', 'ربط عدة متاجر', 'تقارير وتحليلات', 'دعم أولوية'],
    highlighted: true,
  },
  {
    name: 'مؤسسات',
    price: 'حسب الاتفاق',
    note: 'للشركات والجملة',
    features: ['أسعار خاصة', 'ربط API مباشر', 'مدير حساب', 'استلام يومي مجدول'],
    cta: 'تواصل معنا',
  },
];

const FEATURES = [
  {
    title: 'مقارنة أسعار لحظية',
    text: 'كل الشركات وأسعارها ومددها في قائمة واحدة لكل طلب.',
    icon: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  },
  {
    title: 'بوليصة بضغطة',
    text: 'أصدر بوليصة طلب واحد أو مئة طلب دفعة واحدة وجاهزة للطباعة.',
    icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8v8M11 8v8M14 8v8M17 8v8"/>',
  },
  {
    title: 'الدفع عند الاستلام',
    text: 'تحصيل المبالغ من العملاء وتحويلها لمحفظتك تلقائياً.',
    icon: '<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 10v5M18 10v5"/>',
  },
  {
    title: 'إدارة المرتجعات',
    text: 'أنشئ طلب مرتجع وجدول استلام المندوب من نفس اللوحة.',
    icon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  },
  {
    title: 'تتبع بهوية متجرك',
    text: 'صفحة تتبع باسم متجرك ورسائل تلقائية لعميلك.',
    icon: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  },
  {
    title: 'تقارير وتحليلات',
    text: 'تكلفة الشحن ونسب التوصيل وأداء كل شركة بالأرقام.',
    icon: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  },
];

/**
 * التراخيص: عبّئ number عند صدور كل شهادة،
 * وأضف logo (مسار صورة) إن توفر إذن استخدام شعار الجهة.
 */
const LICENSES = [
  {
    title: 'السجل التجاري',
    text: 'صادر من وزارة التجارة باسم المنشأة المالكة للمنصة.',
    label: 'رقم السجل',
    number: '',
    icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  },
  {
    title: 'توثيق التجارة الإلكترونية',
    text: 'شهادة توثيق المتجر الإلكتروني من المركز السعودي للأعمال.',
    label: 'رقم التوثيق',
    number: '',
    icon: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  },
  {
    title: 'شهادة ضريبة القيمة المضافة',
    text: 'تسجيل ضريبي لدى هيئة الزكاة والضريبة والجمارك وفواتير إلكترونية متوافقة.',
    label: 'الرقم الضريبي',
    number: '',
    icon: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  },
  {
    title: 'العنوان الوطني',
    text: 'عنوان وطني مسجل للمنشأة لدى البريد السعودي.',
    label: 'العنوان المختصر',
    number: '',
    icon: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  },
];

/** شعارات الجهات — عرض تجريبي، لا تُستخدم رسمياً قبل الحصول على الاعتماد */
const ACCREDITATIONS = [
  { name: 'وزارة التجارة', src: 'moc.webp' },
  { name: 'وزارة الاتصالات وتقنية المعلومات', src: 'mcit.webp' },
  { name: 'مجلس التجارة الإلكترونية', src: 'ecc.webp' },
  { name: 'معروف', src: 'maroof.webp' },
  { name: 'رؤية المملكة 2030', src: 'v2030.webp' },
];

/* =====================================================================
 * رسم أقسام الصفحة الرئيسية الثابتة
 * ===================================================================== */

function renderMarquee() {
  const names = [...CARRIERS.map(carrier => carrier.name), ...PLATFORMS].filter(
    name => LOGOS[name]
  );
  const items = names.map(name => `<span><img src="${LOGOS[name]}" alt="${name}"></span>`).join('');
  const track = $('#marq');
  // نصف الشريط يجب أن يغطي عرض الشاشة كاملاً حتى لا يظهر فراغ على الشاشات العريضة
  const setWidth = names.length * 166; // عرض البطاقة 150 + هامش 16
  const screenWidth = Math.max(window.innerWidth, screen.width || 0);
  const copies = Math.max(1, Math.ceil(screenWidth / setWidth));
  const half = items.repeat(copies);
  track.innerHTML = half + half; // نصفان متطابقان يدوران بلا انقطاع
  track.style.animationDuration = `${copies * 45}s`; // نفس السرعة مهما زاد الطول
}

let marqueeTimer;
window.addEventListener('resize', () => {
  clearTimeout(marqueeTimer);
  marqueeTimer = setTimeout(renderMarquee, 300);
});

function renderFeatures() {
  $('#feat').innerHTML = FEATURES.map(
    feature => `
      <div class="fc">
        <div class="ic">${svgIcon(feature.icon)}</div>
        <h3>${feature.title}</h3>
        <p>${feature.text}</p>
      </div>`
  ).join('');
}

function renderLicenses() {
  $('#lic').innerHTML = LICENSES.map(
    license => `
      <div class="lc">
        ${
          license.logo
            ? `<img src="${license.logo}" alt="" style="height:56px;object-fit:contain">`
            : `<span class="li">${svgIcon(license.icon, 28)}</span>`
        }
        <h3>${license.title}</h3>
        <p>${license.text}</p>
        <div class="num">
          <span class="note">${license.label}</span>
          ${
            license.number
              ? `<b>${escapeHtml(license.number)}</b>`
              : '<span class="pend">يُضاف عند الإصدار</span>'
          }
        </div>
      </div>`
  ).join('');
}

function renderHomeContent() {
  renderMarquee();
  renderFeatures();
  renderLicenses();
  if (!$('#heroBc').innerHTML) $('#heroBc').innerHTML = barcode('SH7020501');
}

/* =====================================================================
 * صفحة حاسبة الأسعار (#calc)
 * ===================================================================== */

const SAME_CITY_DISCOUNT = 2;

function renderCalculator() {
  const from = $('#cFrom');
  const to = $('#cTo');

  // تعبئة قوائم المدن أول مرة فقط
  if (!from.options.length) {
    from.innerHTML = CITIES.map(city => `<option>${city}</option>`).join('');
    to.innerHTML = CITIES.map(
      (city, i) => `<option ${i === 2 ? 'selected' : ''}>${city}</option>`
    ).join('');
  }

  const weight = Math.max(0.5, parseFloat($('#cW').value) || 1);
  const needsCod = $('#cCod').checked;
  const discount = from.value === to.value ? SAME_CITY_DISCOUNT : 0;

  const rows = CARRIERS.filter(carrier => carrier.active && (!needsCod || carrier.supportsCod))
    .map(carrier => ({
      carrier,
      price: quotePrice(carrier, { weight, city: to.value }).sell - discount,
    }))
    .sort((a, b) => a.price - b.price);

  if (!rows.length) {
    $('#cRes').innerHTML = '<div class="empty">لا توجد شركة تطابق الخيارات</div>';
    return;
  }

  $('#cRes').innerHTML = `
    <div class="offers">
      ${rows
        .map(
          ({ carrier, price }, i) => `
        <div class="offer" style="cursor:default">
          ${carrierLogo(carrier)}
          <div>
            <b>${carrier.name}</b>${i === 0 ? '<span class="badge">الأرخص</span>' : ''}
            <small>${carrier.minDays}–${carrier.maxDays} أيام</small>
          </div>
          <div class="p">${formatSar(price)}</div>
        </div>`
        )
        .join('')}
    </div>
    <a class="btn pri" href="#register" style="margin-top:12px;width:100%">سجّل واشحن بهذه الأسعار</a>`;
}

['cFrom', 'cTo', 'cW', 'cCod'].forEach(id =>
  $('#' + id).addEventListener('input', renderCalculator)
);
