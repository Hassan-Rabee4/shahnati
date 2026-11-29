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

/** تنبيه العنوان الناقص وزر التصحيح الذكي */
function addressWarning(order) {
  const issues = validateOrderAddress(order);
  if (!issues.length) return '';
  const action = order.locationRequested
    ? '<span class="tag">بانتظار تأكيد العميل</span>'
    : `<button class="ai-btn" data-fix="${order.id}">✨ تصحيح ذكي</button>`;
  return `
    <div class="acts">
      <span class="tag w">⚠ ${issues.length === 1 ? issues[0] : 'العنوان ناقص'}</span>
      ${action}
    </div>`;
}

function orderRow(order, selectable) {
  const leading = selectable
    ? `<input type="checkbox" data-order="${order.id}" ${selectedOrderIds.has(order.id) ? 'checked' : ''}
         aria-label="اختيار ${order.id}">`
    : `<span class="oi">${icon('box', 18)}</span>`;

  const payment = order.cod
    ? `<span class="tag w">عند الاستلام</span><span class="m n">${formatSar(order.cod)}</span>`
    : '<span class="tag">مدفوع</span>';

  return `
    <label class="it">
      ${leading}
      <div>
        <div class="t">${escapeHtml(order.customer)}</div>
        <div class="m">${order.city} · ${order.weight} كجم · ${order.id} · ${order.source}</div>
      </div>
      <div class="r">${payment}</div>
      ${addressWarning(order)}
    </label>`;
}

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
 * لوحة التاجر
 * ===================================================================== */

const dashboardState = {
  role: '',
  tab: '',
  filters: { source: '', search: '', carrierView: 'active', sort: 'smart' },
};

const merchantPanels = {
  '': () => {
    const active = shipments.filter(isActive).length;
    const delivered = shipments.filter(s => s.status === DELIVERED).length;
    return (
      pageHeader(
        'أهلاً، ' + escapeHtml(currentUser.name),
        'ملخص شحناتك اليوم.',
        '<a class="btn pri" href="#merchant-orders">اشحن الطلبات</a>'
      ) +
      kpiCards([
        ['hl', orders.length, 'طلبات بانتظار الشحن'],
        ['', active, 'قيد التوصيل'],
        ['', delivered, 'تم التوصيل'],
        ['', formatSar(walletBalance()), 'رصيد المحفظة'],
      ]) +
      `<div class="grid2">
        ${card(
          'طلبات جديدة',
          ['#merchant-orders', 'عرض الكل'],
          `<div class="list">${
            orders
              .slice(0, 3)
              .map(o => orderRow(o, false))
              .join('') || emptyState('لا توجد طلبات جديدة')
          }</div>`
        )}
        ${card(
          'آخر الشحنات',
          ['#merchant-ships', 'عرض الكل'],
          `<div class="list">${shipments
            .slice(0, 3)
            .map(s => shipmentRow(s))
            .join('')}</div>`
        )}
      </div>`
    );
  },

  orders: () => {
    const { source } = dashboardState.filters;
    const visible = orders.filter(order => !source || order.source === source);
    const allSelected = visible.length && visible.every(order => selectedOrderIds.has(order.id));

    const sourceFilter = `
      <select id="srcF" aria-label="تصفية حسب المتجر">
        <option value="">كل المتاجر</option>
        ${['سلة', 'زد', 'Shopify'].map(s => `<option ${source === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>`;

    const list = visible.length
      ? `<div class="selall">
           <label><input type="checkbox" id="allO" ${allSelected ? 'checked' : ''}> تحديد الكل (${visible.length})</label>
         </div>
         <div class="list">${visible.map(order => orderRow(order, true)).join('')}</div>`
      : emptyState('لا توجد طلبات جديدة. ستظهر هنا تلقائياً عند وصولها من متجرك.');

    const actionBar = `
      <div class="abar" ${selectedOrderIds.size ? '' : 'hidden'}>
        <span><b>${selectedOrderIds.size}</b> طلب محدد</span>
        <button id="cmp">قارن الأسعار واشحن</button>
      </div>`;

    const headerActions = `<div class="dbact"><button id="importBtn">⬆ رفع Excel</button>${sourceFilter}</div>`;
    return (
      pageHeader('الطلبات', 'حدد الطلبات ثم قارن أسعار الشحن.', headerActions) + list + actionBar
    );
  },

  ships: () => {
    const query = dashboardState.filters.search;
    const visible = shipments.filter(
      s => !query || s.awb.includes(query.toUpperCase()) || s.customer.includes(query)
    );
    const actions = s => `
      <button data-label="${s.awb}">البوليصة</button>
      <button data-track="${s.awb}">تتبع</button>
      <button data-message="${s.awb}">رسالة العميل</button>
      ${s.status === DELIVERED && !s.returned ? `<button data-return="${s.awb}">إنشاء مرتجع</button>` : ''}`;

    return (
      pageHeader(
        'الشحنات',
        'كل شحناتك من كل الشركات في مكان واحد.',
        '<button id="printToday">🖨 طباعة بوالص اليوم</button>'
      ) +
      `<input id="shQ" class="srch" placeholder="ابحث برقم التتبع أو اسم العميل"
              value="${escapeHtml(query)}" aria-label="بحث">
       <div class="list">
         ${visible.map(s => shipmentRow(s, actions(s))).join('') || emptyState('لا توجد شحنات مطابقة')}
       </div>`
    );
  },

  returns: () =>
    pageHeader(
      'المرتجعات',
      'أنشئ المرتجع من صفحة الشحنات بعد التوصيل، ونجدول استلام المندوب من العميل.'
    ) +
    `<div class="list">
      ${
        shipments
          .filter(s => s.returned)
          .map(s => shipmentRow(s))
          .join('') || emptyState('لا توجد مرتجعات')
      }
    </div>`,

  stores: () =>
    pageHeader('المتاجر المربوطة', 'تُسحب الطلبات من متاجرك تلقائياً كل 5 دقائق.') +
    `<div class="sgrid">
      ${STORES.map(
        (store, i) => `
        <div class="scard">
          ${LOGOS[store.name] ? `<img src="${LOGOS[store.name]}" alt="${store.name}">` : `<b>${store.name}</b>`}
          <span class="tag ${store.connected ? '' : 'w'}">${store.connected ? 'مربوط' : 'غير مربوط'}</span>
          ${
            store.connected
              ? '<span class="note">آخر مزامنة قبل دقيقتين</span>'
              : `<button class="pri" data-store="${i}">ربط ${store.name}</button>`
          }
        </div>`
      ).join('')}
    </div>`,
};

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
 * القوائم والرسم
 * ===================================================================== */

/** التبويبات لكل دور: [رابط التبويب، الاسم، الأيقونة] */
// prettier-ignore
const DASHBOARD_MENU = {
  merchant: [['', 'الرئيسية', 'home'], ['orders', 'الطلبات', 'box'], ['ships', 'الشحنات', 'truck'], ['returns', 'المرتجعات', 'return'], ['wallet', 'المحفظة', 'wallet'], ['stores', 'المتاجر', 'store']],
  admin:    [['', 'الرئيسية', 'home'], ['carriers', 'الشركات', 'truck'], ['merchants', 'التجار', 'store'], ['profit', 'الأرباح', 'chart'], ['users', 'الحسابات', 'key'], ['data', 'البيانات', 'database']],
  carrier:  [['', 'الرئيسية', 'home'], ['ships', 'الشحنات', 'truck']],
};

const PANELS = { merchant: merchantPanels, admin: adminPanels, carrier: carrierPanels };

function renderDashboard(role, tab) {
  dashboardState.role = role;
  dashboardState.tab = tab;

  // أرقام صغيرة بجانب التبويبات
  const badges = {
    orders: role === 'merchant' ? orders.length : 0,
    ships:
      role === 'carrier'
        ? shipments.filter(s => s.carrierId === currentUser.carrierId && isActive(s)).length
        : 0,
  };

  $('#side').innerHTML = DASHBOARD_MENU[role]
    .map(
      ([key, label, iconName]) => `
    <a href="#${role}${key ? '-' + key : ''}" ${key === tab ? 'aria-current="page"' : ''}>
      ${icon(iconName)}<span>${label}</span>${badges[key] ? `<i>${badges[key]}</i>` : ''}
    </a>`
    )
    .join('');

  dashboardState.afterRender = null; // يضبطه التبويب إن احتاج رسماً بعد الإظهار (مثل الرسوم البيانية)
  $('#pane').innerHTML = PANELS[role][tab]();
  dashboardState.afterRender?.();
}

const refreshDashboard = () => renderDashboard(dashboardState.role, dashboardState.tab);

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

  const offers = CARRIERS.filter(carrier => carrier.active).map(carrier => ({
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
      addressIssue: hasAddressIssues(order),
      phone: order.phone,
      cod: order.cod,
      date: '28 نوفمبر',
    });
  });

  // خصم قيمة الشحنات من المحفظة
  shipments
    .slice(0, selected.length)
    .forEach(s => addLedgerEntry('charge', `شحنة ${s.awb} · ${carrier.name}`, -s.price));

  orders = orders.filter(order => !selectedOrderIds.has(order.id));
  selectedOrderIds.clear();
  pickedCarrierId = null;
  closeModal();
  refreshDashboard();
  toast(`صدرت ${selected.length} بوليصة وأُرسلت البيانات إلى ${carrier.name}`);
  if (selected.length === 1) showLabel(lastAwb);
}
