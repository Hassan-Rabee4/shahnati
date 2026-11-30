/**
 * شحنتي — نموذج أولي
 * pages.js: بقية صفحات لوحة التاجر:
 *   التقارير · قنوات البيع · شركاء الشحن · المستودعات · المخزون · الأتمتة
 *   الفواتير · التحصيلات · التذاكر · الإعدادات
 */

/** شركات عطّلها التاجر لحسابه (لا تظهر له في المقارنة) */
const disabledCarriers = new Set();

const pagesState = {
  reportFrom: '2026-06-01',
  reportTo: TODAY,
  channelTab: 'all',
  productQuery: '',
};

/* =====================================================================
 * التقارير
 * ===================================================================== */

const inRange = iso => iso >= pagesState.reportFrom && iso <= pagesState.reportTo;

merchantPanels.reports = () => {
  const rows = allRows().filter(row => inRange(row.createdAt));
  const ships = shipments.filter(s => inRange(s.createdAt) && !s.cancelled);
  const counts = countByGroup(rows);
  const delivered = ships.filter(s => s.status === DELIVERED && !s.returned && !s.rejected).length;
  const spend = ships.reduce((sum, s) => sum + s.price, 0);
  const codTotal = ships
    .filter(s => s.status === DELIVERED && s.cod && !s.returned)
    .reduce((sum, s) => sum + s.cod, 0);

  // الشحنات شهرياً
  const months = {};
  ships.forEach(
    s => (months[s.createdAt.slice(0, 7)] = (months[s.createdAt.slice(0, 7)] || 0) + 1)
  );
  const monthKeys = Object.keys(months).sort();
  const maxMonth = Math.max(1, ...Object.values(months));

  // حصة كل شركة
  const perCarrier = CARRIERS.map(c => ({ c, n: ships.filter(s => s.carrierId === c.id).length }))
    .filter(x => x.n)
    .sort((a, b) => b.n - a.n);

  // أكثر المدن
  const cities = {};
  ships.forEach(s => (cities[s.city] = (cities[s.city] || 0) + 1));
  const topCities = Object.entries(cities)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const statusCards = [
    ...STATUS_GROUPS,
    { key: 'all', label: 'جميع الطلبات', color: '#f97316', icon: 'box' },
  ]
    .map(
      group => `
      <div class="rcard" style="--c:${group.color}">
        <div class="rc-top"><span class="rc-ic">${icon(group.icon, 20)}</span><span class="schip" style="--c:${group.color}">${group.label}</span></div>
        <b class="n">${group.key === 'all' ? rows.length : counts[group.key] || 0}</b>
        <button class="linkbtn" data-status-link="${group.key}">عرض المزيد ←</button>
      </div>`
    )
    .join('');

  return `
    ${pageHeader('التقارير', 'تحليل الأداء والإحصائيات.')}
    <div class="card range">
      <label class="fl">من تاريخ<input type="date" data-report="reportFrom" value="${pagesState.reportFrom}" max="${TODAY}"></label>
      <label class="fl">إلى تاريخ<input type="date" data-report="reportTo" value="${pagesState.reportTo}" max="${TODAY}"></label>
      <label class="fl">الفترة
        <select id="reportPeriod">
          <option value="">مخصصة</option>
          ${PERIODS.filter(p => p.key !== 'today')
            .map(p => `<option value="${p.days}">${p.label}</option>`)
            .join('')}
        </select>
      </label>
    </div>
    ${kpiCards([
      ['hl', ships.length, 'شحنة في الفترة'],
      ['', formatSar(spend), 'مصروف الشحن'],
      ['', ships.length ? formatSar(spend / ships.length) : '—', 'متوسط تكلفة الشحنة'],
      [
        '',
        ships.length ? Math.round((delivered / ships.length) * 100) + '%' : '—',
        'نسبة التوصيل الناجح',
      ],
    ])}
    <div class="card"><h2>عدد الطلبات حسب الحالة</h2><div class="rgrid">${statusCards}</div></div>
    <div class="grid2">
      <div class="card">
        <h2>الشحنات شهرياً</h2>
        <div class="vbar-chart">${
          monthKeys
            .map(
              key => `
          <div class="vb"><b class="n">${months[key]}</b><i style="height:${(months[key] / maxMonth) * 100}%"></i><span>${AR_MONTHS[Number(key.slice(5)) - 1]}</span></div>`
            )
            .join('') || emptyState('لا توجد شحنات في الفترة')
        }
        </div>
      </div>
      <div class="card">
        <h2>توزيع الشحنات على الشركات</h2>
        <div class="bars">${
          perCarrier
            .map(
              ({ c, n }) => `
          <div class="bar"><span>${c.name}</span><div><i style="width:${(n / ships.length) * 100}%;background:${c.color}"></i></div><span class="n">${Math.round((n / ships.length) * 100)}%</span></div>`
            )
            .join('') || emptyState('—')
        }
        </div>
        <h2 style="margin-top:20px">أكثر المدن</h2>
        <div class="cities">${topCities.map(([city, n], i) => `<span><i>${i + 1}</i>${city}<b class="n">${n}</b></span>`).join('')}</div>
      </div>
    </div>
    <div class="card"><h2>تحصيلات الدفع عند الاستلام في الفترة</h2><p class="big-num n">${formatSar(codTotal)}</p></div>`;
};

/* =====================================================================
 * قنوات البيع
 * ===================================================================== */

// prettier-ignore
const CHANNELS = [
  { name: 'Shopify',     label: 'شوبيفاي',   color: '#95bf47', text: 'اربط تجارتك الإلكترونية وغير الإلكترونية بسهولة مع منصة عالمية للتجارة.', steps: ['ادخل لوحة Shopify ← Apps', 'ابحث عن «شحنتي» واضغط Install', 'وافق على صلاحيات قراءة الطلبات وتحديثها', 'ستظهر طلباتك في شحنتي خلال دقائق'] },
  { name: 'سلة',         label: 'سلة',       color: '#004d5a', text: 'اربط متجرك في سلة مع تطبيق شحنتي من متجر تطبيقات سلة.', steps: ['ادخل لوحة سلة ← متجر التطبيقات', 'ابحث عن «شحنتي» واضغط تثبيت', 'سجّل الدخول بحسابك في شحنتي', 'فعّل المزامنة التلقائية للطلبات'] },
  { name: 'زد',          label: 'زد',        color: '#5a2d91', text: 'من لوحة تحكم واحدة تُدير تجارتك وتبيع وتشحن وتتابع مدفوعاتك بسهولة.', steps: ['ادخل لوحة زد ← سوق التطبيقات', 'ثبّت تطبيق «شحنتي»', 'اسمح بالوصول للطلبات', 'اختر المستودع الافتراضي للاستلام'] },
  { name: 'WooCommerce', label: 'ووكومرس',   color: '#7f54b3', text: 'كل عمل تجاري فريد من نوعه، ويمكنك ربط متجر ووكومرس بسهولة مع شحنتي.', steps: ['ثبّت إضافة «Shahnati Shipping» من ووردبريس', 'من الإعدادات انسخ مفتاح API من شحنتي', 'الصق المفتاح في إعدادات الإضافة', 'اضغط «اختبار الاتصال» ثم احفظ'] },
  { name: 'Trendyol',    label: 'ترينديول',  color: '#f27a1a', text: 'اربط متجرك على ترينديول لتصلك طلباته وتشحنها من نفس اللوحة.', steps: ['من حسابك في ترينديول للبائعين افتح «التكاملات»', 'أنشئ مفتاح API للتكامل', 'أدخل رقم البائع والمفتاح في شحنتي', 'فعّل المزامنة'] },
  { name: 'OpenCart',    label: 'أوبن كارت', color: '#23a1d1', text: 'مزامنة الطلبات من متجر أوبن كارت وإنشاء الشحنات وتحديث حالتها تلقائياً.', steps: ['حمّل إضافة شحنتي لأوبن كارت', 'ارفعها من Extensions ← Installer', 'أدخل مفتاح API من الإعدادات', 'فعّل المزامنة'] },
];

const API_KEY = 'shn_live_8f2c1e9a7b4d4c0e';

function channelLogo(channel) {
  return LOGOS[channel.name]
    ? `<span class="ch-logo"><img src="${LOGOS[channel.name]}" alt="${channel.label}"></span>`
    : `<span class="ch-logo txt" style="background:${channel.color}">${channel.name.slice(0, 1)}</span>`;
}

merchantPanels.channels = () => {
  const store = name => STORES.find(s => s.name === name);
  const list =
    pagesState.channelTab === 'linked' ? CHANNELS.filter(c => store(c.name)?.connected) : CHANNELS;

  const cards = list
    .map(channel => {
      const connected = store(channel.name)?.connected;
      return `
      <div class="chn ${connected ? 'on' : ''}">
        <div class="chn-h">${channelLogo(channel)}<b>${channel.label}</b>${connected ? '<span class="schip" style="--c:#22c55e">مربوط</span>' : ''}</div>
        <p>${channel.text}</p>
        ${
          connected
            ? `<div class="chn-meta"><span>${icon('sync', 15)} آخر مزامنة قبل دقيقتين</span><span>${orders.filter(o => o.source === channel.name).length} طلب بانتظار الشحن</span></div>
             <button class="ghostb" data-disconnect="${channel.name}">فصل الربط</button>`
            : `<button class="pri" data-channel-steps="${channel.name}">خطوات الربط</button>`
        }
      </div>`;
    })
    .join('');

  const apiCard =
    pagesState.channelTab === 'all'
      ? `<div class="chn">
         <div class="chn-h"><span class="ch-logo txt" style="background:#0c1a14">&lt;/&gt;</span><b>المطورون</b></div>
         <p>اربط أنظمتك مع شحنتي باستخدام واجهة برمجة التطبيقات (API) للتكاملات المخصصة.</p>
         <div class="copybox"><code dir="ltr">${API_KEY.slice(0, 12)}••••••</code><button data-copy="${API_KEY}">نسخ المفتاح</button></div>
       </div>`
      : '';

  return `
    ${pageHeader('قنوات البيع', 'اربط متجرك مع منصات التجارة الإلكترونية المدعومة.')}
    <div class="seg tabs">
      <button data-channel-tab="all" aria-pressed="${pagesState.channelTab === 'all'}">كل قنوات الربط</button>
      <button data-channel-tab="linked" aria-pressed="${pagesState.channelTab === 'linked'}">قنوات البيع المرتبطة (${STORES.filter(s => s.connected).length})</button>
    </div>
    <div class="chn-grid">${cards}${apiCard}</div>
    ${!list.length ? emptyState('لا توجد قنوات مرتبطة بعد') : ''}`;
};

function showChannelSteps(name) {
  const channel = CHANNELS.find(c => c.name === name);
  $('#mbody').innerHTML = `
    <div class="ch"><h2>ربط ${channel.label}</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <div class="chn-h" style="margin-bottom:12px">${channelLogo(channel)}<b>${channel.label}</b></div>
    <ol class="steps-list">${channel.steps.map(step => `<li>${step}</li>`).join('')}</ol>
    <div class="connect-progress" id="connectProgress" hidden><i></i><span>جارٍ الربط والتحقق من الصلاحيات...</span></div>
    <button class="pri big" data-connect="${channel.name}">ربط الآن</button>
    <p class="note">محاكاة: في النسخة الفعلية يُفتح تسجيل دخول ${channel.label} (OAuth) للموافقة على الربط.</p>`;
  openModal();
}

function connectChannel(name, button) {
  button.disabled = true;
  $('#connectProgress').hidden = false;
  setTimeout(() => {
    const store = STORES.find(s => s.name === name);
    store.connected = true;
    const channel = CHANNELS.find(c => c.name === name);
    notifications.unshift({
      id: Date.now(),
      icon: 'link',
      text: `تم ربط ${channel.label} بنجاح`,
      time: 'الآن',
      read: false,
    });
    closeModal();
    pagesState.channelTab = 'linked';
    refreshDashboard();
    toast(`تم ربط ${channel.label}، وستصل طلباته تلقائياً`);
    saveData();
  }, 1600);
}

/* =====================================================================
 * شركاء الشحن
 * ===================================================================== */

merchantPanels.partners = () => `
  ${pageHeader('شركاء الشحن', 'الشركات المتاحة لحسابك، وأداؤها، وأسعارها.')}
  <div class="cgrid">${CARRIERS.map(carrier => {
    const perf = CARRIER_PERFORMANCE[carrier.id];
    const enabled = carrier.active && !disabledCarriers.has(carrier.id);
    return `
      <div class="ccard ${enabled ? '' : 'off'}">
        <div class="ch" style="margin:0">
          ${carrierLogo(carrier)}
          ${
            carrier.active
              ? `<button class="sw" role="switch" aria-checked="${enabled}" data-partner="${carrier.id}" aria-label="تفعيل ${carrier.name} لحسابي"><i></i></button>`
              : '<span class="schip" style="--c:#64748b">غير متاحة حالياً</span>'
          }
        </div>
        <b>${carrier.name}</b>
        <div class="kv">
          <span>يبدأ من</span><b class="n">${formatSar(carrier.cost + carrier.margin)}</b>
          <span>مدة التوصيل</span><b>${carrier.minDays}–${carrier.maxDays} أيام</b>
          <span>نجاح التوصيل</span><b class="n">${perf.success}%</b>
          <span>الوصول في الموعد</span><b class="n">${perf.onTime}%</b>
          <span>الدفع عند الاستلام</span><b>${carrier.supportsCod ? '✓ متاح' : '—'}</b>
        </div>
        <button class="ghostb" data-special-rates="${carrier.id}">طلب أسعار خاصة</button>
      </div>`;
  }).join('')}
  </div>`;

/* =====================================================================
 * المستودعات
 * ===================================================================== */

merchantPanels.warehouses = () => `
  ${pageHeader('المستودعات', 'عناوين استلام المندوب لشحناتك.', `<button class="pri" id="addWarehouse">${icon('plus', 16)} إضافة مستودع</button>`)}
  <div class="cgrid">${warehouses
    .map(
      w => `
    <div class="ccard">
      <div class="ch" style="margin:0">
        <span class="wh-ic">${icon('warehouse', 24)}</span>
        ${w.isDefault ? '<span class="schip" style="--c:#0e9f6e">الافتراضي</span>' : `<button class="linkbtn" data-default-wh="${w.id}">تعيين كافتراضي</button>`}
      </div>
      <b>${escapeHtml(w.name)}</b>
      <div class="kv">
        <span>المدينة</span><b>${escapeHtml(w.city)}</b>
        <span>الحي</span><b>${escapeHtml(w.district)}</b>
        <span>العنوان المختصر</span><b class="n" dir="ltr">${escapeHtml(w.shortAddress)}</b>
        <span>أوقات الاستلام</span><b>${escapeHtml(w.pickup)}</b>
        <span>جوال المسؤول</span><b class="n" dir="ltr">${escapeHtml(w.contact)}</b>
      </div>
      ${w.isDefault ? '' : `<button class="ghostb" data-delete-wh="${w.id}">حذف</button>`}
    </div>`
    )
    .join('')}
  </div>`;

function showWarehouseForm() {
  $('#mbody').innerHTML = `
    <div class="ch"><h2>إضافة مستودع</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <form id="warehouseForm" novalidate>
      <label class="fl">اسم المستودع<input name="name" placeholder="مثلاً: مستودع جدة"></label>
      <div class="frow">
        <label class="fl">المدينة<select name="city">${CITIES.map(c => `<option>${c}</option>`).join('')}</select></label>
        <label class="fl">الحي<input name="district" placeholder="حي ..."></label>
      </div>
      <div class="frow">
        <label class="fl">العنوان المختصر<input name="shortAddress" dir="ltr" placeholder="ABCD1234"></label>
        <label class="fl">جوال المسؤول<input name="contact" dir="ltr" placeholder="05XXXXXXXX"></label>
      </div>
      <label class="fl">أوقات الاستلام<input name="pickup" value="يومياً 10ص – 4م"></label>
      <p class="ferr" id="whError" role="alert"></p>
      <button class="pri big" type="submit">حفظ المستودع</button>
    </form>`;
  openModal();
}

function handleWarehouseForm(form) {
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.district.trim())
    return ($('#whError').textContent = 'اسم المستودع والحي مطلوبان');
  if (!SHORT_ADDRESS_PATTERN.test(data.shortAddress.toUpperCase()))
    return ($('#whError').textContent = 'العنوان المختصر 4 حروف إنجليزية و4 أرقام، مثل MAWA4471');
  warehouses.push({
    id: 'wh' + Date.now(),
    ...data,
    shortAddress: data.shortAddress.toUpperCase(),
    isDefault: false,
  });
  closeModal();
  refreshDashboard();
  toast('أُضيف المستودع');
}

/* =====================================================================
 * المخزون
 * ===================================================================== */

merchantPanels.inventory = () => {
  const query = pagesState.productQuery.trim();
  const list = products.filter(
    p => !query || p.name.includes(query) || p.sku.includes(query.toUpperCase())
  );
  const low = products.filter(p => p.qty <= p.min).length;
  return `
    ${pageHeader('المنتجات', 'كميات منتجاتك في كل مستودع.', `<button class="pri" id="addProduct">${icon('plus', 16)} إضافة منتج</button>`)}
    ${kpiCards([
      ['hl', products.length, 'منتج'],
      ['', products.reduce((s, p) => s + p.qty, 0), 'قطعة في المخزون'],
      ['', low, 'منتجات منخفضة المخزون'],
      ['', formatSar(products.reduce((s, p) => s + p.qty * p.price, 0)), 'قيمة المخزون'],
    ])}
    <div class="card tbl-card">
      <div class="tbl-tools"><div class="search">${icon('search', 18)}<input id="productQ" placeholder="ابحث باسم المنتج أو رمزه SKU" value="${escapeHtml(query)}"></div></div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>المنتج</th><th>SKU</th><th>المستودع</th><th>السعر</th><th>الكمية</th><th>الحالة</th></tr></thead>
        <tbody>${list
          .map(
            p => `
          <tr>
            <td><b>${escapeHtml(p.name)}</b></td>
            <td class="n" dir="ltr">${p.sku}</td>
            <td>${warehouseName(p.warehouse)}</td>
            <td class="n">${formatSar(p.price)}</td>
            <td><div class="qty"><button data-qty="${p.sku}" data-delta="-1" aria-label="إنقاص">−</button><b class="n">${p.qty}</b><button data-qty="${p.sku}" data-delta="1" aria-label="زيادة">+</button></div></td>
            <td>${p.qty <= p.min ? `<span class="schip" style="--c:#ef4444">منخفض (الحد ${p.min})</span>` : '<span class="schip" style="--c:#22c55e">متوفر</span>'}</td>
          </tr>`
          )
          .join('')}
        </tbody>
      </table></div>
    </div>`;
};

merchantPanels.stock = () => `
  ${pageHeader('حركة المخزون', 'كل دخول وخروج للمنتجات.')}
  <div class="card tbl-card"><div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>التاريخ</th><th>المنتج</th><th>الحركة</th><th>الكمية</th><th>ملاحظة</th></tr></thead>
    <tbody>${stockMovements
      .map(
        m => `
      <tr>
        <td>${m.date}</td>
        <td>${escapeHtml(products.find(p => p.sku === m.sku)?.name || m.sku)}</td>
        <td>${m.type === 'in' ? '<span class="schip" style="--c:#22c55e">وارد</span>' : '<span class="schip" style="--c:#f59e0b">صادر</span>'}</td>
        <td class="n">${m.type === 'in' ? '+' : '−'}${m.qty}</td>
        <td>${escapeHtml(m.note)}</td>
      </tr>`
      )
      .join('')}
    </tbody>
  </table></div></div>`;

function adjustQty(sku, delta) {
  const product = products.find(p => p.sku === sku);
  product.qty = Math.max(0, product.qty + delta);
  stockMovements.unshift({
    date: formatDate(TODAY),
    sku,
    type: delta > 0 ? 'in' : 'out',
    qty: Math.abs(delta),
    note: 'تعديل يدوي',
  });
  if (product.qty === product.min) {
    notifications.unshift({
      id: Date.now(),
      icon: 'box',
      text: `مخزون «${product.name}» وصل للحد الأدنى`,
      time: 'الآن',
      read: false,
    });
  }
  refreshDashboard();
}

function showProductForm() {
  $('#mbody').innerHTML = `
    <div class="ch"><h2>إضافة منتج</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <form id="productForm" novalidate>
      <label class="fl">اسم المنتج<input name="name"></label>
      <div class="frow">
        <label class="fl">رمز المنتج SKU<input name="sku" dir="ltr"></label>
        <label class="fl">المستودع<select name="warehouse">${warehouses.map(w => `<option value="${w.id}">${w.name}</option>`).join('')}</select></label>
      </div>
      <div class="frow">
        <label class="fl">الكمية<input name="qty" type="number" min="0" value="10"></label>
        <label class="fl">الحد الأدنى للتنبيه<input name="min" type="number" min="0" value="5"></label>
      </div>
      <label class="fl">السعر (ر.س)<input name="price" type="number" min="0" value="100"></label>
      <p class="ferr" id="productError" role="alert"></p>
      <button class="pri big" type="submit">حفظ المنتج</button>
    </form>`;
  openModal();
}

function handleProductForm(form) {
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.sku.trim())
    return ($('#productError').textContent = 'الاسم ورمز المنتج مطلوبان');
  if (products.some(p => p.sku === data.sku.trim().toUpperCase()))
    return ($('#productError').textContent = 'رمز المنتج مستخدم مسبقاً');
  products.unshift({
    ...data,
    name: data.name.trim(),
    sku: data.sku.trim().toUpperCase(),
    qty: Number(data.qty),
    min: Number(data.min),
    price: Number(data.price),
  });
  closeModal();
  refreshDashboard();
  toast('أُضيف المنتج');
}

/* =====================================================================
 * الأتمتة
 * ===================================================================== */

const RULE_FIELDS = {
  city: 'المدينة',
  weight: 'الوزن (كجم)',
  cod: 'مبلغ الدفع عند الاستلام',
  source: 'المتجر',
};
const RULE_OPS = { eq: 'يساوي', in: 'من ضمن', gt: 'أكبر من', lt: 'أقل من' };
const RULE_ACTIONS = { carrier: 'استخدم شركة', notify: 'أرسل تنبيه', hold: 'علّق الطلب' };

function ruleSentence(rule) {
  const target = rule.action === 'carrier' ? findCarrier(rule.target)?.name : rule.target;
  return `إذا كان <b>${RULE_FIELDS[rule.field]}</b> ${RULE_OPS[rule.op]} <b>${escapeHtml(rule.value)}</b> ← ${RULE_ACTIONS[rule.action]} ${target ? `<b>${escapeHtml(target)}</b>` : ''}`;
}

merchantPanels.automation = () => `
  ${pageHeader('الأتمتة', 'دع شحنتي يعمل عنك: قواعد تنفّذ تلقائياً على كل طلب.')}
  <div class="card">
    <h2>الأتمتة الجاهزة</h2>
    <div class="autos">${automations
      .map(
        a => `
      <div class="auto">
        <span class="auto-ic">${icon('bolt', 20)}</span>
        <div><b>${a.title}</b><p>${a.text}</p></div>
        <button class="sw" role="switch" aria-checked="${a.on}" data-auto="${a.id}" aria-label="${a.title}"><i></i></button>
      </div>`
      )
      .join('')}
    </div>
  </div>
  <div class="card">
    <div class="ch"><h2>قواعدك المخصصة</h2><button class="pri" id="addRule">${icon('plus', 16)} قاعدة جديدة</button></div>
    <div class="autos">${
      customRules
        .map(
          rule => `
      <div class="auto">
        <span class="auto-ic alt">${icon('filter', 18)}</span>
        <div><p class="rule">${ruleSentence(rule)}</p></div>
        <div class="auto-act">
          <button class="sw" role="switch" aria-checked="${rule.on}" data-rule="${rule.id}" aria-label="تفعيل القاعدة"><i></i></button>
          <button class="ib" data-delete-rule="${rule.id}" title="حذف">${icon('x', 17)}</button>
        </div>
      </div>`
        )
        .join('') || emptyState('لا توجد قواعد مخصصة')
    }
    </div>
  </div>`;

function showRuleForm() {
  const options = map =>
    Object.entries(map)
      .map(([value, label]) => `<option value="${value}">${label}</option>`)
      .join('');
  $('#mbody').innerHTML = `
    <div class="ch"><h2>قاعدة أتمتة جديدة</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <form id="ruleForm" novalidate>
      <span class="lab">إذا كان</span>
      <div class="frow3">
        <select name="field">${options(RULE_FIELDS)}</select>
        <select name="op">${options(RULE_OPS)}</select>
        <input name="value" placeholder="القيمة، مثل: أبها، تبوك">
      </div>
      <span class="lab">فـ</span>
      <div class="frow">
        <select name="action" id="ruleAction">${options(RULE_ACTIONS)}</select>
        <select name="target" id="ruleTarget">${CARRIERS.filter(c => c.active)
          .map(c => `<option value="${c.id}">${c.name}</option>`)
          .join('')}</select>
      </div>
      <p class="ferr" id="ruleError" role="alert"></p>
      <button class="pri big" type="submit">حفظ القاعدة</button>
    </form>`;
  openModal();
}

function handleRuleForm(form) {
  const data = Object.fromEntries(new FormData(form));
  if (!data.value.trim()) return ($('#ruleError').textContent = 'أدخل قيمة الشرط');
  customRules.push({
    id: 'r' + Date.now(),
    ...data,
    value: data.value.trim(),
    target:
      data.action === 'carrier' ? data.target : data.action === 'notify' ? 'تنبيه للفريق' : '',
    on: true,
  });
  closeModal();
  refreshDashboard();
  toast('أُضيفت القاعدة وستُطبق على الطلبات الجديدة');
}

/* =====================================================================
 * المالية: الفواتير والتحصيلات
 * ===================================================================== */

function monthlyInvoices() {
  const months = {};
  shipments
    .filter(s => !s.cancelled)
    .forEach(s => {
      const key = s.createdAt.slice(0, 7);
      months[key] ||= { key, count: 0, total: 0 };
      months[key].count++;
      months[key].total += s.price;
    });
  return Object.values(months).sort((a, b) => (a.key < b.key ? 1 : -1));
}

const monthLabel = key => `${AR_MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`;

merchantPanels.invoices = () => {
  const list = monthlyInvoices();
  return `
    ${pageHeader('الفواتير', 'فواتير ضريبية شهرية متوافقة مع هيئة الزكاة والضريبة والجمارك.')}
    <div class="card tbl-card"><div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>رقم الفاتورة</th><th>الشهر</th><th>عدد الشحنات</th><th>الإجمالي شامل الضريبة</th><th>الحالة</th><th>إجراء</th></tr></thead>
      <tbody>${list
        .map(
          inv => `
        <tr>
          <td class="n">INV-${inv.key.replace('-', '-')}-${String(inv.count).padStart(4, '0')}</td>
          <td>${monthLabel(inv.key)}</td>
          <td class="n">${inv.count}</td>
          <td class="n"><b>${formatSar(inv.total)}</b></td>
          <td>${inv.key === TODAY.slice(0, 7) ? '<span class="schip" style="--c:#3b82f6">الشهر الحالي</span>' : '<span class="schip" style="--c:#22c55e">مدفوعة</span>'}</td>
          <td><button class="ghostb sm" data-invoice="${inv.key}">${icon('report', 16)} عرض</button></td>
        </tr>`
        )
        .join('')}
      </tbody>
    </table></div></div>`;
};

function showMonthInvoice(monthKey) {
  const ships = shipments.filter(s => !s.cancelled && s.createdAt.startsWith(monthKey));
  const perCarrier = CARRIERS.map(c => {
    const list = ships.filter(s => s.carrierId === c.id);
    return {
      label: `خدمات شحن ${c.name} (${list.length} شحنة)`,
      amount: list.reduce((sum, s) => sum + s.price, 0),
    };
  }).filter(line => line.amount);
  renderInvoice(perCarrier, `INV-${monthKey}`, monthLabel(monthKey));
}

merchantPanels.cod = () => {
  const codShipments = shipments.filter(
    s => s.cod && s.status === DELIVERED && !s.returned && !s.cancelled
  );
  const fee = s => s.cod * COD_FEE_RATE;
  const settled = s => daysBetween(s.createdAt, TODAY) > 3;
  const net = list => list.reduce((sum, s) => sum + s.cod - fee(s), 0);
  const total = codShipments.reduce((sum, s) => sum + s.cod, 0);
  const transferred = net(codShipments.filter(settled));
  const pending = net(codShipments.filter(s => !settled(s)));

  return `
    ${pageHeader('التحصيلات', 'مبالغ الدفع عند الاستلام التي حصّلتها شركات الشحن لك.')}
    ${kpiCards([
      ['hl', formatSar(total), 'إجمالي المحصّل'],
      ['', formatSar(transferred), 'حُوّل لمحفظتك (بعد الرسوم)'],
      ['', formatSar(pending), 'قيد التحويل'],
      ['', codShipments.length, 'شحنة بالدفع عند الاستلام'],
    ])}
    <div class="card tbl-card"><div class="tbl-wrap"><table class="tbl">
      <thead><tr><th>رقم الشحنة</th><th>العميل</th><th>الشركة</th><th>المبلغ</th><th>رسوم التحصيل 1%</th><th>الصافي</th><th>الحالة</th></tr></thead>
      <tbody>${
        codShipments
          .slice(0, 30)
          .map(
            s => `
        <tr>
          <td class="n">${s.awb}</td>
          <td>${escapeHtml(s.customer)}</td>
          <td>${findCarrier(s.carrierId).name}</td>
          <td class="n">${formatSar(s.cod)}</td>
          <td class="n">${formatSar(fee(s))}</td>
          <td class="n"><b>${formatSar(s.cod - fee(s))}</b></td>
          <td>${settled(s) ? '<span class="schip" style="--c:#22c55e">حُوّل للمحفظة</span>' : '<span class="schip" style="--c:#f59e0b">قيد التحويل</span>'}</td>
        </tr>`
          )
          .join('') || `<tr><td colspan="7">${emptyState('لا توجد تحصيلات بعد')}</td></tr>`
      }
      </tbody>
    </table></div></div>`;
};

/* =====================================================================
 * التذاكر
 * ===================================================================== */

const TICKET_CATEGORIES = [
  'تأخير شحنة',
  'شحنة مفقودة أو تالفة',
  'المالية والفواتير',
  'ربط المتجر',
  'استفسار عام',
];

merchantPanels.tickets = () => `
  ${pageHeader('التذاكر', 'تواصل مع فريق الدعم وتابع طلباتك.', `<button class="pri" id="newTicket">${icon('plus', 16)} تذكرة جديدة</button>`)}
  <div class="list">${
    tickets
      .map(
        t => `
    <button class="it ticket" data-ticket="${t.id}">
      <span class="oi">${icon('ticket', 18)}</span>
      <div><div class="t">${escapeHtml(t.subject)}</div><div class="m">${t.id} · ${t.category}${t.awb ? ' · ' + t.awb : ''} · ${t.createdAt}</div></div>
      <div class="r">${t.status === 'open' ? '<span class="schip" style="--c:#3b82f6">مفتوحة</span>' : '<span class="schip" style="--c:#64748b">مغلقة</span>'}<span class="m">${t.messages.length} رسائل</span></div>
    </button>`
      )
      .join('') || emptyState('لا توجد تذاكر')
  }
  </div>`;

function showTicketForm() {
  $('#mbody').innerHTML = `
    <div class="ch"><h2>تذكرة جديدة</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <form id="ticketForm" novalidate>
      <label class="fl">الموضوع<input name="subject"></label>
      <div class="frow">
        <label class="fl">التصنيف<select name="category">${TICKET_CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></label>
        <label class="fl">الشحنة (اختياري)<select name="awb"><option value="">—</option>${shipments
          .slice(0, 12)
          .map(s => `<option>${s.awb}</option>`)
          .join('')}</select></label>
      </div>
      <label class="fl">التفاصيل<textarea name="message" rows="4"></textarea></label>
      <p class="ferr" id="ticketError" role="alert"></p>
      <button class="pri big" type="submit">إرسال</button>
    </form>`;
  openModal();
}

function autoReply(ticket) {
  setTimeout(() => {
    ticket.messages.push({
      from: 'support',
      text: 'شكراً لتواصلك، استلمنا طلبك وسيرد عليك أحد أعضاء الفريق خلال ساعة عمل.',
      at: 'الآن',
    });
    notifications.unshift({
      id: Date.now(),
      icon: 'chat',
      text: `رد جديد على التذكرة ${ticket.id}`,
      time: 'الآن',
      read: false,
    });
    if (document.querySelector(`[data-thread="${ticket.id}"]`)) showTicket(ticket.id);
    else if (dashboardState.tab === 'tickets') refreshDashboard();
    saveData();
  }, 1800);
}

function handleTicketForm(form) {
  const data = Object.fromEntries(new FormData(form));
  if (!data.subject.trim() || !data.message.trim())
    return ($('#ticketError').textContent = 'الموضوع والتفاصيل مطلوبان');
  const ticket = {
    id: 'TK-' + (1043 + tickets.length),
    subject: data.subject.trim(),
    category: data.category,
    awb: data.awb,
    status: 'open',
    createdAt: formatDate(TODAY),
    messages: [{ from: 'merchant', text: data.message.trim(), at: 'الآن' }],
  };
  tickets.unshift(ticket);
  showTicket(ticket.id);
  refreshDashboard();
  autoReply(ticket);
  toast(`فُتحت التذكرة ${ticket.id}`);
}

function showTicket(id) {
  const ticket = tickets.find(t => t.id === id);
  $('#mbody').innerHTML = `
    <div class="ch"><h2>${escapeHtml(ticket.subject)}</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <p class="note" style="margin:0 0 12px">${ticket.id} · ${ticket.category}${ticket.awb ? ' · ' + ticket.awb : ''}</p>
    <div class="thread" data-thread="${ticket.id}">${ticket.messages
      .map(
        m => `
      <div class="msg ${m.from}"><p>${escapeHtml(m.text)}</p><small>${m.from === 'support' ? 'فريق شحنتي' : 'أنت'} · ${m.at}</small></div>`
      )
      .join('')}
    </div>
    ${
      ticket.status === 'open'
        ? `<form id="replyForm" class="reply" data-ticket-id="${ticket.id}">
           <input name="text" placeholder="اكتب ردك..." aria-label="الرد">
           <button class="pri" type="submit">إرسال</button>
         </form>
         <button class="linkbtn" data-close-ticket="${ticket.id}">إغلاق التذكرة</button>`
        : '<p class="note center">هذه التذكرة مغلقة</p>'
    }`;
  openModal();
  const thread = document.querySelector('.thread');
  thread.scrollTop = thread.scrollHeight;
}

function handleReply(form) {
  const text = form.text.value.trim();
  if (!text) return;
  const ticket = tickets.find(t => t.id === form.dataset.ticketId);
  ticket.messages.push({ from: 'merchant', text, at: 'الآن' });
  showTicket(ticket.id);
  autoReply(ticket);
}

/* =====================================================================
 * الإعدادات
 * ===================================================================== */

merchantPanels.settings = () => {
  const user = currentUser;
  const merchant = merchants.find(m => m.name === user.name);
  const plan = merchant?.plan || 'مجاني';
  return `
    ${pageHeader('الإعدادات', 'بيانات حسابك، والأمان، والباقة.')}
    <div class="grid2">
      <form class="card" id="profileForm" novalidate>
        <h2>الملف الشخصي</h2>
        <div class="frow">
          <label class="fl">الاسم الأول<input name="firstName" value="${escapeHtml(user.firstName || '')}"></label>
          <label class="fl">اسم العائلة<input name="lastName" value="${escapeHtml(user.lastName || '')}"></label>
        </div>
        <label class="fl">اسم المتجر<input name="name" value="${escapeHtml(user.name)}"></label>
        <label class="fl">البريد الإلكتروني
          <div class="verified"><input value="${escapeHtml(user.email)}" dir="ltr" disabled><span class="schip" style="--c:#22c55e">✓ مؤكد</span></div>
        </label>
        <label class="fl">رقم الجوال<input name="phone" value="${escapeHtml(user.phone || '')}" dir="ltr"></label>
        <button class="pri" type="submit">حفظ التغييرات</button>
      </form>
      <div>
        <form class="card" id="passwordForm" novalidate>
          <h2>تغيير كلمة المرور</h2>
          <label class="fl">كلمة المرور الحالية<input name="current" type="password" dir="ltr"></label>
          <label class="fl">كلمة المرور الجديدة<input name="next" type="password" dir="ltr"></label>
          <p class="ferr" id="pwError" role="alert"></p>
          <button class="pri" type="submit">تغيير</button>
        </form>
        <div class="card">
          <div class="ch"><h2>باقتك</h2><span class="schip" style="--c:#0e9f6e">${plan}</span></div>
          ${
            plan === 'احترافي'
              ? '<p class="note">أنت على الباقة الاحترافية: خصم ريال على كل شحنة وربط عدة متاجر.</p>'
              : `<p class="note">رقِّ إلى الاحترافية بـ 99 ر.س شهرياً: خصم ريال على كل شحنة، وربط عدة متاجر، وتقارير متقدمة.</p>
               <button class="btn lime sm" id="upgradePlan">الترقية للاحترافية</button>`
          }
        </div>
      </div>
    </div>`;
};

function handleProfile(form) {
  const data = Object.fromEntries(new FormData(form));
  const merchant = merchants.find(m => m.name === currentUser.name);
  Object.assign(currentUser, {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    name: data.name.trim() || currentUser.name,
    phone: data.phone.trim(),
  });
  if (merchant) merchant.name = currentUser.name;
  refreshDashboard();
  toast('حُفظت بياناتك');
}

function handlePassword(form) {
  if (form.current.value !== currentUser.password)
    return ($('#pwError').textContent = 'كلمة المرور الحالية غير صحيحة');
  if (form.next.value.length < 8)
    return ($('#pwError').textContent = 'كلمة المرور الجديدة 8 أحرف على الأقل');
  currentUser.password = form.next.value;
  form.reset();
  $('#pwError').textContent = '';
  toast('تم تغيير كلمة المرور');
}

function upgradePlan() {
  const merchant = merchants.find(m => m.name === currentUser.name);
  if (merchant) merchant.plan = 'احترافي';
  addLedgerEntry('subscription', 'اشتراك الباقة الاحترافية (شهر)', -99);
  refreshDashboard();
  toast('رُقّي حسابك إلى الباقة الاحترافية 🎉');
}

/* =====================================================================
 * الأحداث
 * ===================================================================== */

const PAGE_CLICKS_BY_ID = {
  addWarehouse: showWarehouseForm,
  addProduct: showProductForm,
  addRule: showRuleForm,
  newTicket: showTicketForm,
  upgradePlan,
};

const PAGE_CLICKS_BY_DATA = {
  channelTab: v => ((pagesState.channelTab = v), refreshDashboard()),
  channelSteps: showChannelSteps,
  disconnect: name => {
    STORES.find(s => s.name === name).connected = false;
    refreshDashboard();
    toast('فُصل الربط');
  },
  partner: id => {
    disabledCarriers.has(id) ? disabledCarriers.delete(id) : disabledCarriers.add(id);
    refreshDashboard();
  },
  specialRates: id => {
    toast(`أرسلنا طلب أسعار خاصة مع ${findCarrier(id).name}، وسيتواصل معك فريقنا`);
  },
  defaultWh: id => {
    warehouses.forEach(w => (w.isDefault = w.id === id));
    refreshDashboard();
  },
  deleteWh: id => {
    warehouses.splice(
      warehouses.findIndex(w => w.id === id),
      1
    );
    refreshDashboard();
    toast('حُذف المستودع');
  },
  auto: id => {
    const automation = automations.find(a => a.id === id);
    automation.on = !automation.on;
    refreshDashboard();
  },
  rule: id => {
    const rule = customRules.find(r => r.id === id);
    rule.on = !rule.on;
    refreshDashboard();
  },
  deleteRule: id => {
    customRules.splice(
      customRules.findIndex(r => r.id === id),
      1
    );
    refreshDashboard();
  },
  invoice: showMonthInvoice,
  ticket: showTicket,
  closeTicket: id => {
    tickets.find(t => t.id === id).status = 'closed';
    closeModal();
    refreshDashboard();
    toast('أُغلقت التذكرة');
  },
};

document.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target || dashboardState.role !== 'merchant') return;

  if (target.dataset.connect) return connectChannel(target.dataset.connect, target);
  if (target.dataset.qty) {
    adjustQty(target.dataset.qty, Number(target.dataset.delta));
    return saveData();
  }
  if (PAGE_CLICKS_BY_ID[target.id]) {
    PAGE_CLICKS_BY_ID[target.id]();
    return saveData();
  }
  const key = Object.keys(target.dataset).find(name => PAGE_CLICKS_BY_DATA[name]);
  if (key) {
    PAGE_CLICKS_BY_DATA[key](target.dataset[key]);
    saveData();
  }
});

const PAGE_FORMS = {
  warehouseForm: handleWarehouseForm,
  productForm: handleProductForm,
  ruleForm: handleRuleForm,
  ticketForm: handleTicketForm,
  replyForm: handleReply,
  profileForm: handleProfile,
  passwordForm: handlePassword,
};

document.addEventListener('submit', event => {
  const handler = PAGE_FORMS[event.target.id];
  if (!handler) return;
  event.preventDefault();
  handler(event.target);
  saveData();
});

document.addEventListener('change', event => {
  const target = event.target;
  if (target.dataset.report) {
    pagesState[target.dataset.report] = target.value;
    refreshDashboard();
  } else if (target.id === 'reportPeriod' && target.value) {
    pagesState.reportFrom = isoDaysAgo(Number(target.value));
    pagesState.reportTo = TODAY;
    refreshDashboard();
  } else if (target.id === 'ruleAction') {
    const select = $('#ruleTarget');
    select.disabled = target.value !== 'carrier';
    select.hidden = target.value !== 'carrier';
  }
});

document.addEventListener('input', event => {
  if (event.target.id !== 'productQ') return;
  pagesState.productQuery = event.target.value;
  refreshDashboard();
  const input = $('#productQ');
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
});
