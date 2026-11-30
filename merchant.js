/**
 * شحنتي — نموذج أولي
 * merchant.js: صفحات التاجر الأساسية:
 *   - الرئيسية: إجراءات سريعة، قائمة البداية، العرض السريع للحالات، العروض، الدعم
 *   - الشحنات: جدول موحّد للطلبات والشحنات بتبويبات وبحث وفلاتر وأعمدة وترقيم
 *   - حاسبة الأسعار: الوزن الحجمي وتوصية الذكاء الاصطناعي
 *   - إضافة طلب يدوي، مزامنة الطلبات، حجز موعد
 */

const PERIODS = [
  { key: 'today', label: 'اليوم', days: 0 },
  { key: 'week', label: 'هذا الأسبوع', days: 7 },
  { key: 'month', label: 'هذا الشهر', days: 30 },
  { key: 'half', label: 'هذا النصف', days: 183 },
  { key: 'year', label: 'هذه السنة', days: 365 },
];
const inPeriod = (iso, periodKey) =>
  daysBetween(iso, TODAY) <= PERIODS.find(p => p.key === periodKey).days;

const merchantState = {
  period: 'half',
  status: 'processing',
  city: '',
  payment: '',
  carrier: '',
  page: 1,
  perPage: 10,
  hiddenColumns: new Set(['address']),
  selectedShipments: new Set(),
  onboardingHidden: false,
  promoTimer: 0,
};

const countByGroup = rows =>
  rows.reduce(
    (counts, row) => ((counts[statusGroup(row)] = (counts[statusGroup(row)] || 0) + 1), counts),
    {}
  );

/* =====================================================================
 * الرئيسية
 * ===================================================================== */

const QUICK_ACTIONS = [
  {
    title: 'إنشاء شحنة',
    text: 'أضف طلباً جديداً واشحنه بسرعة وكفاءة.',
    icon: 'plus',
    tone: 'blue',
    action: 'id="addOrder"',
  },
  {
    title: 'ربط متجرك',
    text: 'اربط سلة أو زد أو Shopify لتصلك الطلبات تلقائياً.',
    icon: 'link',
    tone: 'green',
    action: 'data-go="channels"',
  },
  {
    title: 'أسعار الشحن والعروض',
    text: 'قارن الأسعار وابحث عن أفضل العروض.',
    icon: 'calc',
    tone: 'amber',
    action: 'data-go="calculator"',
  },
];

const PROMOS = [
  {
    title: 'الباقة الاحترافية',
    text: 'خصم ريال على كل شحنة وربط عدة متاجر',
    cta: 'اعرف أكثر',
    go: 'settings',
    tone: 'p1',
  },
  {
    title: '✨ جديد: التصحيح الذكي',
    text: 'الذكاء الاصطناعي يصحح العناوين الناقصة قبل الشحن',
    cta: 'جرّبه الآن',
    go: 'shipments',
    tone: 'p2',
  },
  {
    title: 'ادعُ تاجراً واربح 50 ر.س',
    text: 'لك ولصديقك بعد أول 10 شحنات',
    cta: 'رمز الدعوة',
    gift: true,
    tone: 'p3',
  },
];

function onboardingSteps() {
  const connected = STORES.some(store => store.connected);
  const toppedUp = ledger.some(entry => entry.type === 'topup');
  const shipped = shipments.some(s => s.createdAt === TODAY);
  return [
    { done: currentUser.verified, label: 'تأكيد البريد الإلكتروني' },
    { done: connected, label: 'ربط متجرك الإلكتروني', go: 'channels' },
    { done: warehouses.length > 0, label: 'إضافة مستودع الاستلام', go: 'warehouses' },
    { done: toppedUp, label: 'شحن رصيد المحفظة', topup: true },
    { done: shipped, label: 'إصدار أول شحنة', go: 'shipments' },
  ];
}

function onboardingCard() {
  if (!currentUser.onboarding || merchantState.onboardingHidden) return '';
  const steps = onboardingSteps();
  const done = steps.filter(step => step.done).length;
  return `
    <div class="card onb">
      <div class="ch">
        <h2>ابدأ مع شحنتي</h2>
        <button class="linkbtn" id="hideOnboarding">إخفاء</button>
      </div>
      <div class="onb-bar"><i style="width:${(done / steps.length) * 100}%"></i></div>
      <p class="note">${done} من ${steps.length} خطوات مكتملة</p>
      <ol class="onb-steps">${steps
        .map(
          step => `
        <li class="${step.done ? 'done' : ''}">
          <span>${step.done ? '✓' : ''}</span>${step.label}
          ${!step.done && step.go ? `<button class="linkbtn" data-go="${step.go}">ابدأ</button>` : ''}
          ${!step.done && step.topup ? '<button class="linkbtn" id="topupOpen">اشحن</button>' : ''}
        </li>`
        )
        .join('')}
      </ol>
    </div>`;
}

function quickView() {
  const rows = allRows().filter(row => inPeriod(row.createdAt, merchantState.period));
  const counts = countByGroup(rows);
  const cards = [
    ...STATUS_GROUPS,
    { key: 'all', label: 'جميع الطلبات', color: '#f97316', icon: 'box' },
  ]
    .map(
      group => `
      <button class="qv" style="--c:${group.color}" data-status-link="${group.key}">
        <span class="qv-tag">${group.label}</span>
        <span class="qv-ic">${icon(group.icon, 26)}</span>
        <b class="n">${group.key === 'all' ? rows.length : counts[group.key] || 0}</b>
        <small>عرض التفاصيل ←</small>
      </button>`
    )
    .join('');

  return `
    <div class="card">
      <div class="ch">
        <h2>عرض سريع</h2>
        <select id="periodSelect" aria-label="الفترة">
          ${PERIODS.map(p => `<option value="${p.key}" ${p.key === merchantState.period ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>
      </div>
      <div class="qv-grid">${cards}</div>
    </div>`;
}

function promoCarousel() {
  return `
    <div class="promo" id="promo">
      <div class="promo-track">${PROMOS.map(
        promo => `
        <div class="promo-slide ${promo.tone}">
          <b>${promo.title}</b>
          <p>${promo.text}</p>
          <button class="btn lime sm" ${promo.gift ? 'id="giftOpen"' : `data-go="${promo.go}"`}>${promo.cta}</button>
        </div>`
      ).join('')}
      </div>
      <div class="promo-dots">${PROMOS.map((_, i) => `<button data-promo="${i}" aria-label="عرض ${i + 1}"></button>`).join('')}</div>
    </div>`;
}

function startPromo() {
  clearInterval(merchantState.promoTimer);
  let index = 0;
  const show = i => {
    const track = document.querySelector('.promo-track');
    if (!track) return clearInterval(merchantState.promoTimer);
    index = i;
    track.style.transform = `translateX(${(document.dir === 'ltr' ? -100 : 100) * i}%)`;
    document
      .querySelectorAll('.promo-dots button')
      .forEach((dot, d) => dot.classList.toggle('on', d === i));
  };
  show(0);
  merchantState.showPromo = show;
  if (!REDUCED_MOTION)
    merchantState.promoTimer = setInterval(() => show((index + 1) % PROMOS.length), 5000);
}

function aiInsight() {
  const issues = orders.filter(hasAddressIssues).length;
  const risky = shipments.filter(s => (predictDelay(s)?.probability || 0) >= 35).length;
  return `
    <div class="card ai-card">
      <div class="ch"><h2>✨ مساعدك الذكي</h2></div>
      <ul class="ai-list">
        ${issues ? `<li><b>${issues}</b> طلبات بعنوان ناقص <button class="linkbtn" data-status-link="on_hold">صحّحها</button></li>` : ''}
        ${risky ? `<li><b>${risky}</b> شحنات قد تتأخر <button class="linkbtn" data-status-link="transit">تابعها</button></li>` : ''}
        <li>شركة <b>${findCarrier('smsa').name}</b> الأعلى نجاحاً في مدن عملائك هذا الشهر</li>
      </ul>
    </div>`;
}

merchantPanels[''] = () => {
  dashboardState.afterRender = startPromo;
  const name = currentUser.firstName || currentUser.name;

  return `
    <div class="welcome">
      <div>
        <h1>مرحباً ${escapeHtml(name)} 👋</h1>
        <p class="sub">شحن سلس في لمحة واحدة — تابع عملياتك وأدرها بسهولة من مكان واحد.</p>
      </div>
    </div>
    <div class="qa-grid">${QUICK_ACTIONS.map(
      action => `
      <button class="qa ${action.tone}" ${action.action}>
        <span class="qa-ic">${icon(action.icon, 26)}</span>
        <b>${action.title}</b>
        <small>${action.text}</small>
      </button>`
    ).join('')}
    </div>
    ${onboardingCard()}
    <div class="home-grid">
      <div>${quickView()}</div>
      <div class="home-side">${promoCarousel()}${aiInsight()}</div>
    </div>
    <div class="help-grid">
      <div class="help">
        <span class="help-ic">${icon('chat', 26)}</span>
        <b>إرسال رسالة</b>
        <p>راسل فريق الدعم عبر واتساب.</p>
        <a class="btn pri sm" href="https://wa.me/966500000000" target="_blank" rel="noopener">تواصل معنا فوراً</a>
      </div>
      <div class="help">
        <span class="help-ic">${icon('calendar', 26)}</span>
        <b>احجز موعداً</b>
        <p>حدد موعداً مع فريقنا للإعداد والتدريب.</p>
        <button class="btn pri sm" id="bookDemo">احجز موعداً</button>
      </div>
    </div>`;
};

/* =====================================================================
 * الشحنات: جدول موحّد
 * ===================================================================== */

const short = row => (row.address || '').match(SHORT_ADDRESS_PATTERN)?.[0] || '—';

function statusChip(row) {
  const group = STATUS_GROUPS.find(g => g.key === statusGroup(row));
  return `<span class="schip" style="--c:${group.color}">${group.label}</span>`;
}

function rowActions(row) {
  if (row.kind === 'order') {
    return `
      <button class="ib" data-ship-one="${row.id}" title="شحن">${icon('truck', 17)}</button>
      ${hasAddressIssues(row) ? `<button class="ib warn" data-fix="${row.id}" title="تصحيح العنوان">✨</button>` : ''}
      <button class="ib" data-cancel-order="${row.id}" title="إلغاء الطلب">${icon('x', 17)}</button>`;
  }
  return `
    <button class="ib" data-label="${row.awb}" title="البوليصة">${icon('print', 17)}</button>
    <button class="ib" data-track="${row.awb}" title="تتبع">${icon('search', 17)}</button>
    <button class="ib" data-message="${row.awb}" title="رسالة العميل">${icon('chat', 17)}</button>
    ${row.status === DELIVERED && !row.returned && !row.cancelled ? `<button class="ib" data-return="${row.awb}" title="إنشاء مرتجع">${icon('return', 17)}</button>` : ''}
    ${row.status === 0 && !row.cancelled ? `<button class="ib" data-cancel-ship="${row.awb}" title="إلغاء الشحنة">${icon('x', 17)}</button>` : ''}`;
}

// prettier-ignore
const SHIPMENT_COLUMNS = [
  { key: 'id',        label: 'رقم الطلب',        render: r => `<b class="n">${r.id}</b>` },
  { key: 'errors',    label: 'الأخطاء',          render: r => (r.kind === 'order' && hasAddressIssues(r) ? `<button class="schip warnc" data-fix="${r.id}">⚠ ${validateOrderAddress(r).length}</button>` : '<span class="muted">—</span>') },
  { key: 'warehouse', label: 'المستودع',         render: r => warehouseName(r.warehouse) },
  { key: 'customer',  label: 'اسم العميل',       render: r => `<b>${escapeHtml(r.customer)}</b>` },
  { key: 'address',   label: 'عنوان العميل',     render: r => escapeHtml(r.address || '—') },
  { key: 'city',      label: 'المدينة',          render: r => r.city },
  { key: 'phone',     label: 'هاتف العميل',      render: r => `<span dir="ltr">${escapeHtml(r.phone || '—')}</span>` },
  { key: 'short',     label: 'العنوان المختصر',  render: r => `<span dir="ltr">${short(r)}</span>` },
  { key: 'date',      label: 'تاريخ الطلب',      render: r => formatDate(r.createdAt) },
  { key: 'payment',   label: 'طريقة الدفع',      render: r => (r.cod ? `${PAYMENT_COD}<br><small class="n">${formatSar(r.cod)}</small>` : PAYMENT_PREPAID) },
  { key: 'carrier',   label: 'شركة الشحن',       render: r => (r.carrierId ? findCarrier(r.carrierId).name : '<span class="muted">لم تُشحن</span>') },
  { key: 'status',    label: 'الحالة',           render: r => statusChip(r) },
  { key: 'actions',   label: 'إجراء',            render: r => `<div class="ibs">${rowActions(r)}</div>` },
];

function filteredRows() {
  const { status, city, payment, carrier } = merchantState;
  const query = dashboardState.filters.search.trim();
  return allRows().filter(row => {
    if (status !== 'all' && statusGroup(row) !== status) return false;
    if (city && row.city !== city) return false;
    if (payment && paymentMethod(row) !== payment) return false;
    if (carrier && row.carrierId !== carrier) return false;
    if (
      query &&
      ![row.id, row.customer, row.phone, row.city].some(v => String(v || '').includes(query))
    )
      return false;
    return true;
  });
}

const EMPTY_ILLUSTRATION = `
  <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden="true">
    <ellipse cx="75" cy="108" rx="52" ry="7" fill="currentColor" opacity=".08"/>
    <path d="M38 52 75 36l37 16v40L75 108 38 92z" fill="#e7f7ef" stroke="#0e9f6e" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M38 52 75 68l37-16M75 68v40" fill="none" stroke="#0e9f6e" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M38 52 26 38l37-16 12 14M112 52l12-14-37-16-12 14" fill="#b8f36b" stroke="#0e9f6e" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="118" cy="20" r="4" fill="#b8f36b"/><circle cx="30" cy="16" r="3" fill="#0e9f6e"/>
  </svg>`;

function filtersPop() {
  const cities = [...new Set(allRows().map(r => r.city))];
  const option = (value, label, current) =>
    `<option value="${value}" ${value === current ? 'selected' : ''}>${label}</option>`;
  return `
    <div class="pop filter-pop" id="filterPop" hidden>
      <label class="lab">المدينة
        <select data-filter="city">${option('', 'كل المدن', merchantState.city)}${cities.map(c => option(c, c, merchantState.city)).join('')}</select>
      </label>
      <label class="lab">طريقة الدفع
        <select data-filter="payment">${option('', 'الكل', merchantState.payment)}${option(PAYMENT_COD, PAYMENT_COD, merchantState.payment)}${option(PAYMENT_PREPAID, PAYMENT_PREPAID, merchantState.payment)}</select>
      </label>
      <label class="lab">شركة الشحن
        <select data-filter="carrier">${option('', 'كل الشركات', merchantState.carrier)}${CARRIERS.map(c => option(c.id, c.name, merchantState.carrier)).join('')}</select>
      </label>
      <button class="linkbtn" id="clearFilters">مسح الفلاتر</button>
    </div>`;
}

function columnsPop() {
  return `
    <div class="pop cols-pop" id="colsPop" hidden>
      ${SHIPMENT_COLUMNS.filter(c => c.key !== 'actions')
        .map(
          column => `
        <label><input type="checkbox" data-column="${column.key}" ${merchantState.hiddenColumns.has(column.key) ? '' : 'checked'}> ${column.label}</label>`
        )
        .join('')}
    </div>`;
}

merchantPanels.shipments = () => {
  const all = allRows();
  const counts = countByGroup(all);
  const rows = filteredRows();
  const pages = Math.max(1, Math.ceil(rows.length / merchantState.perPage));
  merchantState.page = Math.min(merchantState.page, pages);
  const start = (merchantState.page - 1) * merchantState.perPage;
  const pageRows = rows.slice(start, start + merchantState.perPage);
  const columns = SHIPMENT_COLUMNS.filter(c => !merchantState.hiddenColumns.has(c.key));
  const activeFilters = ['city', 'payment', 'carrier'].filter(key => merchantState[key]).length;

  const tabs = [...STATUS_GROUPS, { key: 'all', label: 'جميع الطلبات', color: '#f97316' }]
    .map(
      group => `
      <button class="stab ${merchantState.status === group.key ? 'on' : ''}" style="--c:${group.color}" data-status-tab="${group.key}">
        <i></i>${group.label}<b class="n">${group.key === 'all' ? all.length : counts[group.key] || 0}</b>
      </button>`
    )
    .join('');

  const pageOrderIds = pageRows.filter(r => r.kind === 'order').map(r => r.id);
  const allChecked = pageOrderIds.length && pageOrderIds.every(id => selectedOrderIds.has(id));

  const table = pageRows.length
    ? `
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr>
            <th class="chk"><input type="checkbox" id="selAll" ${allChecked ? 'checked' : ''} aria-label="تحديد الكل"></th>
            ${columns.map(c => `<th>${c.label}</th>`).join('')}
          </tr></thead>
          <tbody>${pageRows
            .map(row => {
              const checked =
                row.kind === 'order'
                  ? selectedOrderIds.has(row.id)
                  : merchantState.selectedShipments.has(row.awb);
              const attr =
                row.kind === 'order' ? `data-order="${row.id}"` : `data-ship-select="${row.awb}"`;
              return `
              <tr class="${checked ? 'sel' : ''}">
                <td class="chk"><input type="checkbox" ${attr} ${checked ? 'checked' : ''} aria-label="تحديد ${row.id}"></td>
                ${columns.map(c => `<td data-col="${c.key}">${c.render(row)}</td>`).join('')}
              </tr>`;
            })
            .join('')}
          </tbody>
        </table>
      </div>
      <div class="pager">
        <span class="note">عرض ${start + 1} إلى ${Math.min(start + merchantState.perPage, rows.length)} من ${rows.length} نتيجة</span>
        <label class="perpage">لكل صفحة
          <select id="perPage">${[10, 25, 50].map(n => `<option ${n === merchantState.perPage ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </label>
        <div class="pages">
          <button data-page="${merchantState.page - 1}" ${merchantState.page === 1 ? 'disabled' : ''} aria-label="السابق">›</button>
          ${Array.from({ length: pages }, (_, i) => i + 1)
            .filter(p => p === 1 || p === pages || Math.abs(p - merchantState.page) <= 1)
            .map(
              p =>
                `<button data-page="${p}" class="${p === merchantState.page ? 'on' : ''}">${p}</button>`
            )
            .join('')}
          <button data-page="${merchantState.page + 1}" ${merchantState.page === pages ? 'disabled' : ''} aria-label="التالي">‹</button>
        </div>
      </div>`
    : `<div class="empty-ill">${EMPTY_ILLUSTRATION}<b>لا توجد طلبات</b><p>مستعد لإنشاء شحنة؟</p><button class="btn pri sm" id="addOrder">${icon('plus', 16)} أضف طلباً</button></div>`;

  const selectedOrders = selectedOrderIds.size;
  const selectedShips = merchantState.selectedShipments.size;
  const bulkBar =
    selectedOrders || selectedShips
      ? `<div class="abar">
           <span><b>${selectedOrders + selectedShips}</b> محدد</span>
           <div class="dbact">
             ${selectedOrders ? `<button id="cmp">قارن الأسعار واشحن (${selectedOrders})</button>` : ''}
             ${selectedShips ? `<button id="printSelected">${icon('print', 16)} طباعة البوالص (${selectedShips})</button>` : ''}
             <button class="ghost-w" id="clearSelection">إلغاء التحديد</button>
           </div>
         </div>`
      : '';

  return `
    <div class="ph">
      <div><h1>الشحنات</h1><p class="sub">كل طلباتك وشحناتك من كل المتاجر والشركات في جدول واحد.</p></div>
      <div class="dbact">
        <button id="syncOrders">${icon('sync', 16)} مزامنة الطلبات</button>
        <button id="importBtn">${icon('upload', 16)} رفع طلبات</button>
        <button class="pri" id="addOrder">${icon('plus', 16)} أضف طلب</button>
      </div>
    </div>
    <div class="sttabs">${tabs}</div>
    <div class="card tbl-card">
      <div class="tbl-tools">
        <div class="search">${icon('search', 18)}<input id="shQ" placeholder="ابحث في الطلبات برقم الطلب أو العميل أو الجوال..." value="${escapeHtml(dashboardState.filters.search)}" aria-label="بحث"></div>
        <div class="pop-wrap"><button class="tool ${activeFilters ? 'on' : ''}" id="filterBtn">${icon('filter', 16)} تصفية${activeFilters ? ` <b>${activeFilters}</b>` : ''}</button>${filtersPop()}</div>
        <div class="pop-wrap"><button class="tool" id="colsBtn">${icon('columns', 16)} إظهار الأعمدة</button>${columnsPop()}</div>
      </div>
      ${table}
    </div>
    ${bulkBar}`;
};

/* =====================================================================
 * حاسبة الأسعار داخل اللوحة
 * ===================================================================== */

const calcForm = {
  warehouse: 'wh1',
  city: 'جدة',
  weight: 1,
  length: 30,
  width: 20,
  height: 15,
  cod: 0,
};
const VOLUMETRIC_DIVISOR = 5000;

function renderCalcResults() {
  const actual = Number(calcForm.weight) || 0.5;
  const volumetric = (calcForm.length * calcForm.width * calcForm.height) / VOLUMETRIC_DIVISOR;
  const chargeable = Math.max(actual, Math.ceil(volumetric * 2) / 2);
  const order = { weight: chargeable, city: calcForm.city, cod: Number(calcForm.cod) };

  const offers = CARRIERS.filter(c => c.active).map(carrier => ({
    carrier,
    total: quotePrice(carrier, order).sell,
    available: !order.cod || carrier.supportsCod,
  }));
  const scores = scoreOffers(offers, [order]);
  const available = offers
    .filter(o => o.available)
    .sort((a, b) => scores[b.carrier.id].score - scores[a.carrier.id].score);
  const cheapest = Math.min(...available.map(o => o.total));
  const best = available[0]?.carrier.id;

  $('#calcWeights').innerHTML = `
    <span>الوزن الفعلي <b class="n">${actual} كجم</b></span>
    <span>الوزن الحجمي <b class="n">${volumetric.toFixed(1)} كجم</b></span>
    <span class="hl">الوزن المحتسب <b class="n">${chargeable} كجم</b></span>`;

  $('#calcOut').innerHTML = [...available, ...offers.filter(o => !o.available)]
    .map(
      ({ carrier, total, available: ok }) => `
    <div class="offer ${ok ? '' : 'dis'}" style="cursor:default">
      ${carrierLogo(carrier)}
      <div>
        <b>${carrier.name}</b>
        ${ok && carrier.id === best ? '<span class="badge ai">✨ الأنسب</span>' : ''}
        ${ok && total === cheapest ? '<span class="badge">الأرخص</span>' : ''}
        <small>${carrier.minDays}–${carrier.maxDays} أيام${ok ? ` · نجاح التوصيل ${scores[carrier.id].success}%` : ' · لا يدعم الدفع عند الاستلام'}</small>
      </div>
      <div class="p">${formatSar(total)}</div>
    </div>`
    )
    .join('');
}

merchantPanels.calculator = () => {
  dashboardState.afterRender = renderCalcResults;
  const input = (key, label, attrs) =>
    `<label class="fl">${label}<input data-calc="${key}" value="${calcForm[key]}" ${attrs}></label>`;
  return `
    ${pageHeader('حاسبة الأسعار', 'احسب تكلفة الشحن قبل إنشاء الطلب، مع الوزن الحجمي وتوصية الذكاء الاصطناعي.')}
    <div class="grid2">
      <div class="card">
        <label class="fl">من المستودع
          <select data-calc="warehouse">${warehouses.map(w => `<option value="${w.id}" ${w.id === calcForm.warehouse ? 'selected' : ''}>${w.name}</option>`).join('')}</select>
        </label>
        <label class="fl">إلى مدينة
          <select data-calc="city">${CITIES.map(c => `<option ${c === calcForm.city ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </label>
        ${input('weight', 'الوزن الفعلي (كجم)', 'type="number" min="0.5" step="0.5"')}
        <span class="lab">الأبعاد (سم): الطول × العرض × الارتفاع</span>
        <div class="dims">
          <input data-calc="length" value="${calcForm.length}" type="number" min="1" aria-label="الطول">
          <input data-calc="width" value="${calcForm.width}" type="number" min="1" aria-label="العرض">
          <input data-calc="height" value="${calcForm.height}" type="number" min="1" aria-label="الارتفاع">
        </div>
        ${input('cod', 'مبلغ الدفع عند الاستلام (0 إن كان مدفوعاً)', 'type="number" min="0" step="10"')}
      </div>
      <div class="card">
        <h2>الأسعار المتاحة</h2>
        <div class="weights" id="calcWeights"></div>
        <div class="offers" id="calcOut"></div>
        <button class="pri big" id="addOrder" style="margin-top:14px">إنشاء طلب بهذه البيانات</button>
      </div>
    </div>
    <p class="note">الوزن الحجمي = الطول × العرض × الارتفاع ÷ ${VOLUMETRIC_DIVISOR}. شركات الشحن تحاسب على الأكبر بين الوزن الفعلي والحجمي.</p>`;
};

/* =====================================================================
 * إضافة طلب يدوي
 * ===================================================================== */

function showOrderForm() {
  const prefill = dashboardState.tab === 'calculator' ? calcForm : {};
  $('#mbody').innerHTML = `
    <div class="ch"><h2>إضافة طلب جديد</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <form id="orderForm" novalidate>
      <div class="frow">
        <label class="fl">اسم العميل<input name="customer" required></label>
        <label class="fl">جوال العميل<input name="phone" type="tel" dir="ltr" placeholder="05XXXXXXXX" required></label>
      </div>
      <div class="frow">
        <label class="fl">المدينة<select name="city">${CITIES.map(c => `<option ${c === prefill.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <label class="fl">المستودع<select name="warehouse">${warehouses.map(w => `<option value="${w.id}">${w.name}</option>`).join('')}</select></label>
      </div>
      <label class="fl">العنوان (الحي، الشارع، العنوان المختصر)<input name="address" placeholder="حي الروضة، شارع الأمير سلطان، JRDA4412"></label>
      <div class="frow">
        <label class="fl">الوزن (كجم)<input name="weight" type="number" min="0.5" step="0.5" value="${prefill.weight || 1}"></label>
        <label class="fl">الدفع عند الاستلام (ر.س)<input name="cod" type="number" min="0" step="10" value="${prefill.cod || 0}"></label>
      </div>
      <p class="ferr" id="orderError" role="alert"></p>
      <button class="pri big" type="submit">إضافة الطلب</button>
    </form>`;
  openModal();
}

function handleOrderForm(form) {
  const data = Object.fromEntries(new FormData(form));
  if (!data.customer.trim()) return ($('#orderError').textContent = 'اسم العميل مطلوب');
  if (!MOBILE_PATTERN.test(data.phone.trim()))
    return ($('#orderError').textContent = 'رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام');

  const order = {
    id: '#' + (10500 + orders.length + shipments.length),
    customer: data.customer.trim(),
    phone: data.phone.trim(),
    city: data.city,
    address: data.address.trim(),
    weight: Number(data.weight) || 1,
    cod: Number(data.cod) || 0,
    source: 'يدوي',
    warehouse: data.warehouse,
    createdAt: TODAY,
  };
  orders.unshift(order);
  closeModal();
  merchantState.status = hasAddressIssues(order) ? 'on_hold' : 'processing';
  merchantState.page = 1;
  goToTab('shipments');
  toast(
    hasAddressIssues(order)
      ? `أُضيف الطلب ${order.id}، وعنوانه يحتاج تصحيحاً`
      : `أُضيف الطلب ${order.id}`
  );
  saveData();
}

/* =====================================================================
 * مزامنة الطلبات من المتاجر المربوطة
 * ===================================================================== */

const SYNC_SAMPLES = [
  {
    customer: 'عبير المالكي',
    phone: '0552223344',
    city: 'الرياض',
    address: 'حي الياسمين، شارع الثمامة، RYSA5512',
    weight: 1,
    cod: 0,
  },
  {
    customer: 'خالد الشهراني',
    phone: '0563334455',
    city: 'أبها',
    address: 'حي المنسك، ABMN2231',
    weight: 2,
    cod: 260,
  },
  {
    customer: 'منى الحارثي',
    phone: '0544445566',
    city: 'جدة',
    address: 'حي الصفا، JSFA7781',
    weight: 0.5,
    cod: 0,
  },
];

function syncOrders(button) {
  const connected = STORES.filter(store => store.connected);
  if (!connected.length) return toast('اربط متجرك أولاً من قنوات البيع');

  button.disabled = true;
  button.classList.add('spinning');
  setTimeout(() => {
    const sample = SYNC_SAMPLES[orders.length % SYNC_SAMPLES.length];
    const order = {
      ...sample,
      id: '#' + (10600 + orders.length + shipments.length),
      source: connected[0].name,
      warehouse: 'wh1',
      createdAt: TODAY,
    };
    orders.unshift(order);
    notifications.unshift({
      id: Date.now(),
      icon: 'box',
      text: `طلب جديد ${order.id} من ${order.source}`,
      time: 'الآن',
      read: false,
    });
    merchantState.status = 'processing';
    refreshDashboard();
    toast(`سُحب طلب جديد من ${order.source}`);
    saveData();
  }, 1200);
}

/* =====================================================================
 * حجز موعد مع الفريق
 * ===================================================================== */

const BOOKING_TIMES = ['10:00 ص', '11:30 ص', '1:00 م', '3:30 م', '7:00 م'];

function showBooking() {
  const days = Array.from({ length: 5 }, (_, i) => isoDaysAgo(-(i + 1)));
  $('#mbody').innerHTML = `
    <div class="ch"><h2>احجز موعداً مع الفريق</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <p class="note" style="margin:0 0 12px">جلسة 30 دقيقة عبر Google Meet لإعداد حسابك وتدريبك على المنصة.</p>
    <span class="lab">اليوم</span>
    <div class="slots" data-slot-group="day">${days.map((d, i) => `<button class="slot ${i ? '' : 'on'}" data-slot="${d}">${formatDate(d)}</button>`).join('')}</div>
    <span class="lab">الوقت</span>
    <div class="slots" data-slot-group="time">${BOOKING_TIMES.map((t, i) => `<button class="slot ${i === 1 ? 'on' : ''}" data-slot="${t}">${t}</button>`).join('')}</div>
    <button class="pri big" id="confirmBooking">تأكيد الحجز</button>`;
  openModal();
}

function confirmBooking() {
  const [day, time] = ['day', 'time'].map(
    group => document.querySelector(`[data-slot-group="${group}"] .slot.on`)?.dataset.slot
  );
  closeModal();
  notifications.unshift({
    id: Date.now(),
    icon: 'calendar',
    text: `موعدك مع فريق شحنتي: ${formatDate(day)} الساعة ${time}`,
    time: 'الآن',
    read: false,
  });
  refreshDashboard();
  toast(`تم الحجز: ${formatDate(day)} الساعة ${time}، وأرسلنا التفاصيل لبريدك`);
}

/* =====================================================================
 * الأحداث
 * ===================================================================== */

function goToTab(tab) {
  navigate('merchant' + (tab ? '-' + tab : ''));
}

const MERCHANT_CLICKS_BY_ID = {
  addOrder: showOrderForm,
  bookDemo: showBooking,
  confirmBooking,
  hideOnboarding: () => {
    merchantState.onboardingHidden = true;
    refreshDashboard();
  },
  filterBtn: () => togglePop('filterPop'),
  colsBtn: () => togglePop('colsPop'),
  clearFilters: () => {
    Object.assign(merchantState, { city: '', payment: '', carrier: '', page: 1 });
    refreshDashboard();
  },
  printSelected: () => printLabels([...merchantState.selectedShipments]),
  clearSelection: () => {
    selectedOrderIds.clear();
    merchantState.selectedShipments.clear();
    refreshDashboard();
  },
};

function togglePop(id) {
  const pop = document.getElementById(id);
  const wasHidden = pop.hidden;
  document.querySelectorAll('.pop').forEach(p => (p.hidden = true));
  pop.hidden = !wasHidden;
}

document.addEventListener('click', event => {
  // إغلاق القوائم المنبثقة عند الضغط خارجها
  if (!event.target.closest('.pop-wrap'))
    document.querySelectorAll('.pop').forEach(p => (p.hidden = true));

  const target = event.target.closest('button, a[data-go]');
  if (!target || dashboardState.role !== 'merchant') return;
  const data = target.dataset;

  if (MERCHANT_CLICKS_BY_ID[target.id]) MERCHANT_CLICKS_BY_ID[target.id]();
  else if (target.id === 'syncOrders') syncOrders(target);
  else if (data.go !== undefined) goToTab(data.go);
  else if (data.statusLink) {
    merchantState.status = data.statusLink;
    merchantState.page = 1;
    goToTab('shipments');
  } else if (data.statusTab) {
    merchantState.status = data.statusTab;
    merchantState.page = 1;
    refreshDashboard();
  } else if (data.page) {
    merchantState.page = Number(data.page);
    refreshDashboard();
  } else if (data.shipOne) {
    selectedOrderIds.clear();
    selectedOrderIds.add(data.shipOne);
    renderRateSheet();
    openModal();
  } else if (data.cancelOrder) {
    orders = orders.filter(o => o.id !== data.cancelOrder);
    selectedOrderIds.delete(data.cancelOrder);
    refreshDashboard();
    toast('أُلغي الطلب ' + data.cancelOrder);
  } else if (data.cancelShip) {
    const shipment = shipments.find(s => s.awb === data.cancelShip);
    shipment.cancelled = true;
    addLedgerEntry('topup', `استرجاع قيمة الشحنة الملغاة ${shipment.awb}`, shipment.price);
    refreshDashboard();
    toast('أُلغيت الشحنة واسترجعت قيمتها للمحفظة');
  } else if (data.promo) {
    merchantState.showPromo?.(Number(data.promo));
  } else if (data.slot) {
    target.parentElement
      .querySelectorAll('.slot')
      .forEach(s => s.classList.toggle('on', s === target));
    return;
  } else return;

  saveData();
});

document.addEventListener('change', event => {
  const target = event.target;
  if (dashboardState.role !== 'merchant') return;

  if (target.id === 'periodSelect') merchantState.period = target.value;
  else if (target.id === 'perPage') {
    merchantState.perPage = Number(target.value);
    merchantState.page = 1;
  } else if (target.dataset.filter) {
    merchantState[target.dataset.filter] = target.value;
    merchantState.page = 1;
  } else if (target.dataset.column) {
    if (target.checked) merchantState.hiddenColumns.delete(target.dataset.column);
    else merchantState.hiddenColumns.add(target.dataset.column);
  } else if (target.dataset.shipSelect) {
    const set = merchantState.selectedShipments;
    target.checked ? set.add(target.dataset.shipSelect) : set.delete(target.dataset.shipSelect);
  } else if (target.id === 'selAll') {
    document.querySelectorAll('#pane [data-order], #pane [data-ship-select]').forEach(box => {
      const set = box.dataset.order ? selectedOrderIds : merchantState.selectedShipments;
      const id = box.dataset.order || box.dataset.shipSelect;
      target.checked ? set.add(id) : set.delete(id);
    });
  } else if (target.dataset.calc !== undefined) return;
  else return;

  const reopen = target.closest('.pop')?.id;
  refreshDashboard();
  if (reopen) document.getElementById(reopen).hidden = false; // إبقاء القائمة مفتوحة أثناء التعديل
});

document.addEventListener('input', event => {
  const key = event.target.dataset?.calc;
  if (key === undefined || !$('#calcOut')) return;
  calcForm[key] = event.target.value;
  renderCalcResults();
});

document.addEventListener('submit', event => {
  if (event.target.id !== 'orderForm') return;
  event.preventDefault();
  handleOrderForm(event.target);
});
