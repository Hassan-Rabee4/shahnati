/**
 * شحنتي — نموذج أولي
 * dashboard.js: لوحات التحكم الثلاث (التاجر، الإدارة، شركة الشحن)،
 * ونافذة مقارنة الأسعار، وإصدار البوليصة.
 *
 * كل لوحة مقسمة إلى تبويبات (PANELS)، وكل تبويب دالة ترجع HTML.
 * الرابط يحدد اللوحة والتبويب: #merchant-orders = لوحة التاجر ← تبويب الطلبات.
 */

/* =====================================================================
 * أدوات الرسم
 * ===================================================================== */

/** باركود SVG يُولَّد من رقم الشحنة (شكلي للعرض، وفي النسخة الفعلية Code128) */
function barcode(text) {
  let x = 0;
  let bars = '';
  for (const char of text + text) {
    const code = char.charCodeAt(0);
    for (let bit = 0; bit < 3; bit++) {
      const width = 1 + ((code >> bit) & 1) * 2;
      bars += `<rect x="${x}" y="0" width="${width}" height="70" fill="#0c1a14"/>`;
      x += width + 1 + ((code >> (bit + 3)) & 1);
    }
  }
  return `<svg viewBox="0 0 ${x} 70" preserveAspectRatio="none">${bars}</svg>`;
}

const ICONS = {
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  truck:
    '<path d="M2 6h12v10H2zM14 9h4l4 4v3h-8"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
  return: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  store: '<path d="M3 9l1.5-5h15L21 9v11H3zM3 9h18"/><path d="M9 20v-6h6v6"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
  wallet:
    '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6V4h12v2"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
  database:
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  calc: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"/>',
  report: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h7M9 17h7M9 9h2"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  handshake:
    '<path d="m11 17 2 2a1.5 1.5 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.5 1.5 0 0 0 2-2L15 11l-3 1-2-2 4-3 5 2 3-1M2 10l3-1 5 2"/><path d="M2 10v7l4 1 5 4"/>',
  warehouse: '<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-8h10v8M7 17h10"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  ticket:
    '<path d="M3 8a2 2 0 0 0 0 4v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4a2 2 0 0 1 0-4V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M14 4v16" stroke-dasharray="2 2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  collapse: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18M9 10l-2 2 2 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  alert:
    '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  check: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>',
  sync: '<path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 21v-5h5M21 3v5h-5"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  columns: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5.1A8 8 0 1 1 21 12z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  more: '<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',
  print:
    '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
};
const icon = (name, size = 20) => svgIcon(ICONS[name], size);

const pageHeader = (title, subtitle, actions = '') => `
  <div class="ph">
    <div>
      <h1>${title}</h1>
      ${subtitle ? `<p class="sub">${subtitle}</p>` : ''}
    </div>
    ${actions}
  </div>`;

/** صف مؤشرات: [[نمط, القيمة, الوصف], ...] */
const kpiCards = items => `
  <div class="kpis">
    ${items
      .map(
        ([style, value, label]) => `
      <div class="kpi ${style}"><b>${value}</b><span>${label}</span></div>`
      )
      .join('')}
  </div>`;

const emptyState = message => `<div class="empty">${message}</div>`;

const card = (title, link, body) => `
  <div class="card">
    <div class="ch"><h2>${title}</h2>${link ? `<a href="${link[0]}">${link[1]}</a>` : ''}</div>
    ${body}
  </div>`;

/* =====================================================================
 * صفوف القوائم
 * ===================================================================== */

/**
 * صف شحنة
 * @param actions  أزرار تظهر أسفل الصف (اختياري)
 * @param priceOf  السعر المعروض: للتاجر سعر البيع، ولشركة الشحن التكلفة فقط
 */
function shipmentRow(shipment, actions = '', priceOf = s => s.price) {
  return `
    <div class="it">
      ${carrierLogo(findCarrier(shipment.carrierId))}
      <div>
        <div class="t n">${shipment.awb}</div>
        <div class="m">${escapeHtml(shipment.customer)} · ${shipment.city} · ${shipment.date}</div>
      </div>
      <div class="r">
        ${statusTag(shipment)}
        ${delayTag(shipment)}
        <span class="pr n">${formatSar(priceOf(shipment))}</span>
      </div>
      ${actions ? `<div class="acts">${actions}</div>` : ''}
    </div>`;
}

const carrierCost = shipment => shipment.price - shipment.margin;

function carrierShipmentRow(shipment) {
  const actions = isActive(shipment)
    ? `<span class="m">من متجر ريحانة للعطور، مكة${shipment.cod ? ' · تحصيل ' + formatSar(shipment.cod) : ''}</span>
       <button class="pri" data-advance="${shipment.awb}">تحديث: ${STATUS_STEPS[shipment.status + 1]}</button>`
    : '';
  return shipmentRow(shipment, actions, carrierCost);
}

/* =====================================================================
 * حالة اللوحة
 * ===================================================================== */

const dashboardState = {
  role: '',
  tab: '',
  collapsed: false,
  filters: { source: '', search: '', carrierView: 'active', sort: 'smart' },
};

/** تبويبات لوحة التاجر تُعرّف في merchant.js وpages.js وwallet.js */
const merchantPanels = {};

/* =====================================================================
 * لوحة الإدارة
 * ===================================================================== */

const adminPanels = {
  // تبويب الرئيسية '' معرّف في analytics.js

  carriers: () =>
    pageHeader('شركات الشحن والهوامش', 'عدّل هامشك على كل شركة ويتغير سعر البيع للتاجر فوراً.') +
    `<div class="cgrid">
      ${CARRIERS.map(
        carrier => `
        <div class="ccard ${carrier.active ? '' : 'off'}">
          <div class="ch" style="margin:0">
            ${carrierLogo(carrier)}
            <button class="sw" role="switch" aria-checked="${carrier.active}"
                    data-toggle-carrier="${carrier.id}" aria-label="تفعيل ${carrier.name}"><i></i></button>
          </div>
          <b>${carrier.name}</b>
          <div class="kv">
            <span>التكلفة المتفق عليها</span><b class="n">${formatSar(carrier.cost)}</b>
            <span>هامشك</span>
            <input class="mg" type="number" min="0" step="0.5" value="${carrier.margin}"
                   data-margin="${carrier.id}" aria-label="هامش ${carrier.name}">
            <span>سعر البيع للتاجر</span><b class="n sell">${formatSar(carrier.cost + carrier.margin)}</b>
            <span>كل كجم إضافي</span><b class="n">${formatSar(carrier.extraKgPrice)}</b>
          </div>
        </div>`
      ).join('')}
    </div>`,

  merchants: () =>
    pageHeader('التجار', merchants.length + ' تاجر مسجل') +
    `<div class="list">
      ${merchants
        .map(
          merchant => `
        <div class="it">
          <span class="av2">${escapeHtml(merchant.name.trim()[0])}</span>
          <div>
            <div class="t">${escapeHtml(merchant.name)}</div>
            <div class="m">${escapeHtml(merchant.channels)}</div>
          </div>
          <div class="r">
            <span class="tag">${merchant.plan}</span>
            <span class="m n">${merchant.monthlyShipments} شحنة/شهر</span>
          </div>
        </div>`
        )
        .join('')}
    </div>`,

  users: () => {
    const permissions = {
      admin: 'يرى كل شيء: الشركات والهوامش والتجار',
      carrier: 'يرى شحناته فقط وتكلفته دون هامش المنصة',
      merchant: 'يرى طلباته وشحناته فقط',
    };
    return (
      pageHeader('الحسابات والصلاحيات', 'كل حساب يرى لوحته فقط.') +
      `<div class="list">
        ${USERS.map(
          user => `
          <div class="it">
            <span class="av2">${escapeHtml(user.name.trim()[0])}</span>
            <div>
              <div class="t">${escapeHtml(user.name)}</div>
              <div class="m" dir="ltr" style="text-align:right">${escapeHtml(user.email)}</div>
            </div>
            <div class="r"><span class="tag">${ROLE_NAMES[user.role]}</span></div>
            <div class="acts"><span class="m">${permissions[user.role]}</span></div>
          </div>`
        ).join('')}
      </div>`
    );
  },
};

/* =====================================================================
 * قاعدة البيانات (لوحة الإدارة ← البيانات)
 * كل جدول: عنوانه، ومصدر صفوفه، وأعمدته [العنوان، دالة القيمة]
 * ===================================================================== */

const DATA_TABLES = [
  {
    title: 'الحسابات',
    rows: () => USERS,
    columns: [
      ['البريد', u => u.email],
      ['الاسم', u => u.name],
      ['الدور', u => ROLE_NAMES[u.role]],
      ['شركة الشحن', u => (u.carrierId ? findCarrier(u.carrierId).name : '—')],
      ['كلمة المرور', () => '••••••'],
    ],
  },
  {
    title: 'التجار',
    rows: () => merchants,
    columns: [
      ['الاسم', m => m.name],
      ['الباقة', m => m.plan],
      ['القنوات', m => m.channels],
      ['شحنات / شهر', m => m.monthlyShipments],
    ],
  },
  {
    title: 'الطلبات بانتظار الشحن',
    rows: () => orders,
    columns: [
      ['رقم الطلب', o => o.id],
      ['العميل', o => o.customer],
      ['المدينة', o => o.city],
      ['الوزن', o => o.weight + ' كجم'],
      ['الدفع عند الاستلام', o => (o.cod ? formatSar(o.cod) : '—')],
      ['المصدر', o => o.source],
    ],
  },
  {
    title: 'الشحنات',
    rows: () => shipments,
    columns: [
      ['رقم التتبع', s => s.awb],
      ['العميل', s => s.customer],
      ['المدينة', s => s.city],
      ['الشركة', s => findCarrier(s.carrierId).name],
      ['الحالة', s => (s.returned ? 'مرتجع' : STATUS_STEPS[s.status])],
      ['سعر البيع', s => formatSar(s.price)],
      ['التكلفة', s => formatSar(carrierCost(s))],
      ['الهامش', s => formatSar(s.margin)],
      ['التاريخ', s => s.date],
    ],
  },
  {
    title: 'شركات الشحن',
    rows: () => CARRIERS,
    columns: [
      ['الشركة', c => c.name],
      ['التكلفة', c => formatSar(c.cost)],
      ['الهامش', c => formatSar(c.margin)],
      ['سعر البيع', c => formatSar(c.cost + c.margin)],
      ['الدفع عند الاستلام', c => (c.supportsCod ? 'نعم' : 'لا')],
      ['الحالة', c => (c.active ? 'مفعّلة' : 'معطّلة')],
    ],
  },
  {
    title: 'المتاجر المربوطة',
    rows: () => STORES,
    columns: [
      ['المنصة', s => s.name],
      ['الحالة', s => (s.connected ? 'مربوط' : 'غير مربوط')],
    ],
  },
];

function dataTable({ title, rows, columns }, index) {
  const items = rows();
  const head = columns.map(([label]) => `<th>${label}</th>`).join('');
  const body = items
    .map(
      row => `<tr>${columns.map(([, value]) => `<td>${escapeHtml(value(row))}</td>`).join('')}</tr>`
    )
    .join('');

  return `
    <details class="dbx" ${index < 4 ? 'open' : ''}>
      <summary>${title} <span class="tag">${items.length} سجل</span></summary>
      <div class="scroll">
        ${
          items.length
            ? `<table class="dbt"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`
            : emptyState('لا توجد سجلات')
        }
      </div>
    </details>`;
}

adminPanels.data = () => {
  const savedText = lastSavedAt
    ? 'آخر حفظ: ' +
      new Date(lastSavedAt).toLocaleString('ar-SA-u-nu-latn', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'لم يُحفظ شيء بعد، تُعرض البيانات التجريبية';

  const actions = `
    <div class="dbact">
      <button class="pri" id="downloadData">تنزيل JSON</button>
      <button id="copyData">نسخ</button>
      <button id="resetData">إعادة الضبط</button>
    </div>`;

  const summary = DATA_TABLES.map(
    table => `<span class="dbchip"><b>${table.rows().length}</b>${table.title}</span>`
  ).join('');

  return (
    pageHeader(
      'قاعدة البيانات',
      'كل ما سُجّل في المنصة: الحسابات، الطلبات، الشحنات، والإعدادات.',
      actions
    ) +
    `<p class="dbnote">${savedText} · البيانات محفوظة في هذا المتصفح فقط</p>
     <div class="dbsum">${summary}</div>
     ${DATA_TABLES.map(dataTable).join('')}`
  );
};

/* =====================================================================
 * لوحة شركة الشحن
 * ===================================================================== */

const carrierPanels = {
  '': () => {
    const carrier = findCarrier(currentUser.carrierId);
    const mine = shipments.filter(s => s.carrierId === carrier.id);
    return (
      pageHeader('لوحة ' + carrier.name, 'الشحنات المسندة إليكم عبر شحنتي.', carrierLogo(carrier)) +
      kpiCards([
        ['hl', mine.filter(s => s.status === 0).length, 'بانتظار الاستلام'],
        ['', mine.filter(s => s.status > 0 && s.status < DELIVERED).length, 'قيد التوصيل'],
        ['', mine.filter(s => s.status === DELIVERED).length, 'تم التوصيل'],
        ['', formatSar(mine.reduce((sum, s) => sum + carrierCost(s), 0)), 'مستحقاتكم'],
      ]) +
      card(
        'تحتاج إجراء',
        ['#carrier-ships', 'كل الشحنات'],
        `<div class="list">${mine.filter(isActive).slice(0, 4).map(carrierShipmentRow).join('') || emptyState('لا توجد شحنات نشطة')}</div>`
      )
    );
  },

  ships: () => {
    const view = dashboardState.filters.carrierView;
    const mine = shipments.filter(s => s.carrierId === currentUser.carrierId);
    const visible = mine.filter(s =>
      view === 'active' ? isActive(s) : view === 'delivered' ? s.status === DELIVERED : true
    );
    const options = [
      ['active', 'النشطة'],
      ['delivered', 'المسلّمة'],
      ['all', 'الكل'],
    ]
      .map(
        ([value, label]) =>
          `<option value="${value}" ${view === value ? 'selected' : ''}>${label}</option>`
      )
      .join('');

    return (
      pageHeader(
        'الشحنات المسندة',
        'حدّثوا الحالة لتصل للتاجر والعميل فوراً.',
        `<select id="cF" aria-label="تصفية">${options}</select>`
      ) +
      `<div class="list">${visible.map(carrierShipmentRow).join('') || emptyState('لا توجد شحنات في هذا التصنيف')}</div>
       <p class="note" style="margin-top:14px">تظهر لكم تكلفتكم المتفق عليها فقط، ولا يظهر هامش المنصة.</p>`
    );
  },
};

/* =====================================================================
 * هيكل اللوحة: القائمة الجانبية والشريط العلوي
 * ===================================================================== */

// prettier-ignore
const DASHBOARD_MENU = {
  merchant: [
    { key: '',           label: 'الرئيسية',      icon: 'home' },
    { key: 'shipments',  label: 'الشحنات',       icon: 'truck' },
    { key: 'calculator', label: 'حاسبة الأسعار', icon: 'calc' },
    { key: 'reports',    label: 'التقارير',      icon: 'report' },
    { key: 'channels',   label: 'قنوات البيع',   icon: 'globe' },
    { key: 'partners',   label: 'شركاء الشحن',   icon: 'handshake' },
    { key: 'warehouses', label: 'المستودعات',    icon: 'warehouse' },
    { label: 'المخزون', icon: 'box', children: [
      { key: 'inventory', label: 'المنتجات' },
      { key: 'stock',     label: 'حركة المخزون' },
    ] },
    { key: 'automation', label: 'الأتمتة',       icon: 'bolt' },
    { label: 'المالية', icon: 'wallet', children: [
      { key: 'wallet',   label: 'المحفظة' },
      { key: 'invoices', label: 'الفواتير' },
      { key: 'cod',      label: 'التحصيلات' },
    ] },
    { key: 'tickets',    label: 'التذاكر',       icon: 'ticket' },
    { key: 'settings',   label: 'الإعدادات',     icon: 'gear' },
  ],
  admin: [
    { key: '',          label: 'الرئيسية',    icon: 'home' },
    { key: 'carriers',  label: 'الشركات',     icon: 'truck' },
    { key: 'merchants', label: 'التجار',      icon: 'store' },
    { key: 'profit',    label: 'الأرباح',     icon: 'chart' },
    { key: 'users',     label: 'الحسابات',    icon: 'key' },
    { key: 'data',      label: 'البيانات',    icon: 'database' },
  ],
  carrier: [
    { key: '',      label: 'الرئيسية', icon: 'home' },
    { key: 'ships', label: 'الشحنات',  icon: 'truck' },
  ],
};

/** روابط قديمة تبقى تعمل */
const TAB_ALIASES = {
  orders: 'shipments',
  ships: 'shipments',
  returns: 'shipments',
  stores: 'channels',
};

/** كل مفاتيح التبويبات لدور معيّن (مع القوائم الفرعية) */
const menuKeys = role =>
  DASHBOARD_MENU[role].flatMap(item =>
    item.children ? item.children.map(child => child.key) : [item.key]
  );

const PANELS = { merchant: merchantPanels, admin: adminPanels, carrier: carrierPanels };

const initials = name =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('');

function sidebarHtml(role, tab) {
  const badges = {
    shipments: role === 'merchant' ? orders.length : 0,
    ships:
      role === 'carrier'
        ? shipments.filter(s => s.carrierId === currentUser.carrierId && isActive(s)).length
        : 0,
    tickets: role === 'merchant' ? tickets.filter(t => t.status === 'open').length : 0,
  };

  const link = (item, isChild = false) => `
    <a href="#${role}${item.key ? '-' + item.key : ''}" class="${isChild ? 'sublink' : ''}"
       ${item.key === tab ? 'aria-current="page"' : ''} title="${item.label}">
      ${isChild ? '<i class="subdot"></i>' : icon(item.icon)}
      <span>${item.label}</span>
      ${badges[item.key] ? `<b class="bdg">${badges[item.key]}</b>` : ''}
    </a>`;

  const items = DASHBOARD_MENU[role]
    .map(item => {
      if (!item.children) return link(item);
      const open = item.children.some(child => child.key === tab);
      return `
      <details class="grp" ${open ? 'open' : ''}>
        <summary title="${item.label}">${icon(item.icon)}<span>${item.label}</span><b class="chev">${icon('chevron', 16)}</b></summary>
        ${item.children.map(child => link(child, true)).join('')}
      </details>`;
    })
    .join('');

  return `
    <div class="sb-head">
      <a class="sb-logo" href="#home">
        <i>${svgIcon('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>', 20)}</i>
        <span>شحنتي</span>
      </a>
      <button class="sb-collapse" id="sbCollapse" aria-label="طي القائمة">${icon('collapse', 18)}</button>
    </div>
    <nav class="sb-nav" aria-label="قائمة اللوحة">${items}</nav>
    <div class="sb-user">
      <span class="av">${escapeHtml(initials(currentUser.name))}</span>
      <div class="sb-who">
        <b>${escapeHtml(currentUser.name)}</b>
        <small dir="ltr">${escapeHtml(currentUser.email)}</small>
      </div>
      <button class="sb-out" id="logout" title="تسجيل الخروج" aria-label="تسجيل الخروج">${icon('logout', 18)}</button>
    </div>`;
}

function topbarHtml(role) {
  const unread = notifications.filter(n => !n.read).length;
  const merchantTools =
    role === 'merchant'
      ? `
      <button class="tb-btn pri" id="topupOpen">${icon('plus', 16)}<span>شحن الحساب</span></button>
      <span class="tb-chip" title="رصيد المحفظة">${icon('wallet', 16)}<b class="n">${formatSar(walletBalance())}</b></span>
      <button class="tb-chip gold" id="rewardsOpen" title="رصيد المكافآت">${icon('star', 16)}<span>المكافآت</span><b class="n">${formatSar(rewards.points * POINT_VALUE)}</b></button>
      <button class="tb-ic gift" id="giftOpen" aria-label="ادعُ تاجراً">${icon('gift', 20)}</button>`
      : '';

  const notificationItems =
    notifications.length && role === 'merchant'
      ? notifications
          .map(
            n => `
        <div class="nt ${n.read ? '' : 'new'}">
          <span class="nt-ic">${icon(n.icon, 18)}</span>
          <div><p>${n.text}</p><small>${n.time}</small></div>
        </div>`
          )
          .join('')
      : '<p class="note center" style="padding:18px">لا توجد إشعارات جديدة</p>';

  return `
    <button class="tb-ic tb-menu" id="sbOpen" aria-label="فتح القائمة">${icon('menu', 22)}</button>
    <div class="tb-tools">
      ${merchantTools}
      ${languageButton()}
      <div class="pop-wrap">
        <button class="tb-ic" id="bellBtn" aria-label="الإشعارات" aria-expanded="false">
          ${icon('bell', 20)}${unread && role === 'merchant' ? `<i class="dot">${unread}</i>` : ''}
        </button>
        <div class="pop bell-pop" id="bellPop" hidden>
          <div class="pop-h"><b>الإشعارات</b>${unread ? '<button class="linkbtn" id="markRead">تحديد الكل كمقروء</button>' : ''}</div>
          ${notificationItems}
        </div>
      </div>
      <span class="tb-av" title="${escapeHtml(currentUser.name)}">${escapeHtml(initials(currentUser.name))}</span>
    </div>`;
}

function renderDashboard(role, tab) {
  dashboardState.role = role;
  dashboardState.tab = tab;

  const shell = $('#shell');
  shell.classList.toggle('collapsed', dashboardState.collapsed);
  shell.classList.remove('open');
  $('#side').innerHTML = sidebarHtml(role, tab);
  $('#topbar').innerHTML = topbarHtml(role);

  dashboardState.afterRender = null; // يضبطه التبويب إن احتاج رسماً بعد الإظهار (مثل الرسوم البيانية)
  $('#pane').innerHTML = PANELS[role][tab]();
  dashboardState.afterRender?.();
}

const refreshDashboard = () => renderDashboard(dashboardState.role, dashboardState.tab);

/* =====================================================================
 * أدوات الشريط العلوي: الإشعارات، المكافآت، الهدية، شحن الحساب
 * ===================================================================== */

function toggleCollapse() {
  dashboardState.collapsed = !dashboardState.collapsed;
  $('#shell').classList.toggle('collapsed', dashboardState.collapsed);
}

function toggleBell() {
  const pop = $('#bellPop');
  pop.hidden = !pop.hidden;
  $('#bellBtn').setAttribute('aria-expanded', !pop.hidden);
}

function markNotificationsRead() {
  notifications.forEach(n => (n.read = true));
  refreshDashboard();
}

function showRewards() {
  const value = rewards.points * POINT_VALUE;
  $('#mbody').innerHTML = `
    <div class="ch"><h2>رصيد المكافآت</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <div class="reward-hero">
      <span>${icon('star', 30)}</span>
      <b class="n">${rewards.points} نقطة</b>
      <small>تساوي ${formatSar(value)}</small>
    </div>
    <ul class="ticks">
      <li>تحصل على ${POINTS_PER_SHIPMENT} نقاط مع كل شحنة</li>
      <li>كل 10 نقاط = 1 ريال يُضاف لمحفظتك</li>
      <li>50 ريالاً لك ولكل تاجر تدعوه</li>
    </ul>
    <button class="pri big" id="redeemPoints" ${rewards.points < 10 ? 'disabled' : ''}>تحويل ${formatSar(value)} إلى المحفظة</button>`;
  openModal();
}

function redeemPoints() {
  const value = rewards.points * POINT_VALUE;
  addLedgerEntry('topup', 'تحويل نقاط المكافآت', value);
  rewards.points = 0;
  closeModal();
  refreshDashboard();
  toast(`أُضيف ${formatSar(value)} إلى محفظتك`);
}

function showGift() {
  $('#mbody').innerHTML = `
    <div class="ch"><h2>ادعُ تاجراً واربح</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <div class="reward-hero gift">
      <span>${icon('gift', 30)}</span>
      <b>50 ر.س لك و50 ر.س له</b>
      <small>بعد أول 10 شحنات للتاجر الذي تدعوه</small>
    </div>
    <label class="lab">رمز الدعوة الخاص بك</label>
    <div class="copybox"><code dir="ltr">${rewards.referralCode}</code><button data-copy="${rewards.referralCode}">نسخ</button></div>
    <label class="lab" style="margin-top:12px">أو أرسل الرابط</label>
    <div class="copybox"><code dir="ltr">shahnati.sa/r/${rewards.referralCode}</code><button data-copy="https://shahnati.sa/r/${rewards.referralCode}">نسخ</button></div>`;
  openModal();
}

function showTopupPicker() {
  $('#mbody').innerHTML = `
    <div class="ch"><h2>شحن الحساب</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <p class="note" style="margin:0 0 12px">رصيدك الحالي: <b>${formatSar(walletBalance())}</b></p>
    <div class="amounts">${TOPUP_AMOUNTS.map(a => `<button data-topup="${a}"><b class="n">${a}</b><small>ر.س</small></button>`).join('')}</div>
    <label class="lab" for="customAmount">أو أدخل مبلغاً آخر</label>
    <div class="copybox"><input id="customAmount" type="number" min="50" step="50" placeholder="مثلاً 750" dir="ltr"><button class="pri" id="customTopup">متابعة</button></div>`;
  openModal();
}

function customTopup() {
  const amount = Number($('#customAmount').value);
  if (!amount || amount < 50) return toast('أقل مبلغ للشحن 50 ر.س');
  showTopup(amount);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('تم النسخ');
  } catch {
    toast('المتصفح منع النسخ');
  }
}

/* =====================================================================
 * نافذة مقارنة الأسعار وإصدار البوليصة
 * ===================================================================== */

const openModal = () => $('#modal').classList.add('open');
const closeModal = () => $('#modal').classList.remove('open');

function renderRateSheet() {
  const selected = getSelectedOrders();
  const needsCod = selected.some(order => order.cod > 0);
  const withIssues = selected.filter(hasAddressIssues).length;
  const sortBy = dashboardState.filters.sort;

  const offers = CARRIERS.filter(
    carrier => carrier.active && !disabledCarriers.has(carrier.id)
  ).map(carrier => ({
    carrier,
    total: selected.reduce((sum, order) => sum + quotePrice(carrier, order).sell, 0),
    available: !needsCod || carrier.supportsCod,
  }));

  // تقييم الذكاء الاصطناعي لكل شركة
  const scores = scoreOffers(offers, selected);
  const byScore = (a, b) => (scores[b.carrier.id]?.score || 0) - (scores[a.carrier.id]?.score || 0);
  const comparators = {
    smart: byScore,
    price: (a, b) => a.total - b.total,
    speed: (a, b) => a.carrier.minDays - b.carrier.minDays || a.total - b.total,
  };
  offers.sort((a, b) => b.available - a.available || comparators[sortBy](a, b));

  const available = offers.filter(o => o.available);
  const cheapest = Math.min(...available.map(o => o.total));
  const recommendedId = [...available].sort(byScore)[0]?.carrier.id;

  if (pickedCarrierId && !available.some(o => o.carrier.id === pickedCarrierId))
    pickedCarrierId = null;

  const offersHtml = offers
    .map(({ carrier, total, available }) => {
      const badges = [
        available && carrier.id === recommendedId ? '<span class="badge ai">✨ الأنسب</span>' : '',
        available && total === cheapest ? '<span class="badge">الأرخص</span>' : '',
      ].join('');
      const details = available
        ? `${carrier.minDays}–${carrier.maxDays} أيام · نجاح التوصيل ${scores[carrier.id].success}%`
        : `${carrier.minDays}–${carrier.maxDays} أيام · لا يدعم الدفع عند الاستلام`;
      return `
      <div class="offer ${available ? '' : 'dis'}" role="radio" tabindex="${available ? 0 : -1}"
           data-carrier="${carrier.id}" aria-checked="${pickedCarrierId === carrier.id}" aria-disabled="${!available}">
        ${carrierLogo(carrier)}
        <div><b>${carrier.name}</b>${badges}<small>${details}</small></div>
        <div class="p">${formatSar(total)}</div>
      </div>`;
    })
    .join('');

  const sortButtons = [
    ['smart', '✨ الأنسب'],
    ['price', 'الأرخص'],
    ['speed', 'الأسرع'],
  ]
    .map(
      ([value, label]) =>
        `<button data-sort="${value}" aria-pressed="${sortBy === value}">${label}</button>`
    )
    .join('');

  const issueLabel = pickedCarrierId
    ? `إصدار ${selected.length > 1 ? selected.length + ' بوالص' : 'البوليصة'} مع ${findCarrier(pickedCarrierId).name}`
    : 'اختر شركة الشحن';

  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>اختر شركة الشحن</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <p class="note" style="margin:0">${selected.length} طلب محدد${needsCod ? ' · يتطلب الدفع عند الاستلام' : ''}</p>
    ${
      withIssues
        ? `<div class="warn">⚠ ${withIssues} من الطلبات المحددة عنوانها ناقص، وقد تتأخر أو يفشل توصيلها. صحّحها من صفحة الطلبات أولاً.</div>`
        : ''
    }
    <div class="seg">${sortButtons}</div>
    <p class="ai-note">✨ «الأنسب» يختاره النموذج بموازنة: السعر ${SCORE_WEIGHTS.price * 100}% · السرعة ${SCORE_WEIGHTS.speed * 100}% · نسبة نجاح التوصيل في مدينة العميل ${SCORE_WEIGHTS.success * 100}%</p>
    <div class="offers" role="radiogroup">${offersHtml}</div>
    <button class="pri" id="issue" style="width:100%;margin-top:14px;min-height:50px" ${pickedCarrierId ? '' : 'disabled'}>
      ${issueLabel}
    </button>`;
}

function showLabel(awb) {
  const shipment = shipments.find(s => s.awb === awb);
  const carrier = findCarrier(shipment.carrierId);

  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>بوليصة الشحن</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <div class="label">
      <div class="lh"><span>شحنتي</span>${carrierLogo(carrier)}</div>
      ${barcode(shipment.awb)}
      <div class="awb">${shipment.awb}</div>
      <dl>
        <dt>من</dt><dd>متجر ريحانة للعطور، مكة المكرمة</dd>
        <dt>إلى</dt><dd>${escapeHtml(shipment.customer)}، ${shipment.city}</dd>
        <dt>التاريخ</dt><dd>${shipment.date}</dd>
        <dt>الدفع</dt><dd>${shipment.cod ? 'عند الاستلام ' + formatSar(shipment.cod) : 'مدفوع مسبقاً'}</dd>
      </dl>
    </div>
    <button class="pri" data-print="${shipment.awb}" style="width:100%;margin-top:12px">🖨 طباعة / حفظ PDF بمقاس A6</button>
    <p class="note">من نافذة الطباعة اختر «حفظ كـ PDF» أو الطابعة الحرارية مباشرة.</p>`;
  openModal();
}

/** إنشاء الشحنات للطلبات المحددة مع الشركة المختارة */
function issueShipments() {
  const carrier = findCarrier(pickedCarrierId);
  const selected = getSelectedOrders();
  let lastAwb;

  selected.forEach(order => {
    lastAwb = 'SH' + ++awbSequence;
    shipments.unshift({
      awb: lastAwb,
      customer: order.customer,
      city: order.city,
      carrierId: carrier.id,
      status: 0,
      price: quotePrice(carrier, order).sell,
      margin: carrier.margin, // يُحفظ الهامش وقت الإصدار
      createdAt: TODAY,
      warehouse: order.warehouse || 'wh1',
      addressIssue: hasAddressIssues(order),
      phone: order.phone,
      cod: order.cod,
      date: formatDate(TODAY),
    });
  });

  // خصم قيمة الشحنات من المحفظة
  shipments
    .slice(0, selected.length)
    .forEach(s => addLedgerEntry('charge', `شحنة ${s.awb} · ${carrier.name}`, -s.price));

  rewards.points += POINTS_PER_SHIPMENT * selected.length; // نقاط المكافآت
  orders = orders.filter(order => !selectedOrderIds.has(order.id));
  selectedOrderIds.clear();
  pickedCarrierId = null;
  closeModal();
  refreshDashboard();
  toast(`صدرت ${selected.length} بوليصة وأُرسلت البيانات إلى ${carrier.name}`);
  if (selected.length === 1) showLabel(lastAwb);
}
