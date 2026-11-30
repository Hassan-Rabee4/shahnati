/**
 * شحنتي — نموذج أولي
 * router.js: التنقل بين الصفحات، وحماية اللوحات بالصلاحيات، وأحداث لوحات التحكم.
 * يُحمَّل أخيراً لأنه يستخدم دوال كل الملفات السابقة.
 *
 * الروابط:
 *   #home  #calc  #track                             صفحات عامة
 *   #login  #register  #verify  #forgot              صفحات الحساب
 *   #merchant  #admin  #carrier                      لوحات محمية
 *   #merchant-orders                                 لوحة ← تبويب
 */

const PUBLIC_PAGES = {
  home: renderHome,
  calc: renderCalculator,
  track: () => renderTracking($('#tn').value.trim()),
  login: renderLogin,
  register: renderRegister,
  verify: renderVerify,
  forgot: renderForgot,
};
const AUTH_PAGES = ['login', 'register', 'verify', 'forgot'];
const DASHBOARDS = ['merchant', 'admin', 'carrier'];

/** الانتقال إلى صفحة (يعيد الرسم حتى لو كان الرابط نفسه) */
function navigate(page) {
  if (location.hash === '#' + page) route();
  else location.hash = page;
}

/** يقسم الرابط إلى صفحة وتبويب: "merchant-orders" ← ["merchant", "orders"] */
function parseHash() {
  const [page, tab = ''] = location.hash.slice(1).split(/-(.*)/s);
  const known = page in PUBLIC_PAGES || DASHBOARDS.includes(page);
  return known ? { page, tab } : { page: 'home', tab: '' };
}

/** تحويل الرابط دون إضافة خطوة في سجل المتصفح */
function redirect(page) {
  history.replaceState(null, '', '#' + page);
  return { page, tab: '' };
}

/** فحص الصلاحيات: من يحق له رؤية هذه الصفحة؟ */
function guard({ page, tab }) {
  const isDashboard = DASHBOARDS.includes(page);

  // لوحة محمية والزائر غير مسجّل → صفحة الدخول
  if (isDashboard && !currentUser) {
    pendingRoute = page;
    return { page: 'login', tab: '' };
  }
  // مسجّل لكنه يحاول فتح لوحة دور آخر → لوحته هو
  if (isDashboard && currentUser.role !== page) {
    toast('ليس لديك صلاحية لهذه الصفحة');
    return redirect(currentUser.role);
  }
  // مسجّل ويفتح صفحات الحساب → لوحته
  if (AUTH_PAGES.includes(page) && currentUser) {
    return redirect(currentUser.role);
  }
  // صفحة التحقق بلا بريد بانتظار التأكيد → التسجيل
  if (page === 'verify' && !authState.email) return redirect('register');
  if (isDashboard) {
    const resolved = TAB_ALIASES[tab] ?? tab;
    if (!menuKeys(page).includes(resolved)) return { page, tab: '' }; // تبويب غير موجود → الرئيسية
    return { page, tab: resolved };
  }
  return { page, tab };
}

function route() {
  const { page, tab } = guard(parseHash());
  const isDashboard = DASHBOARDS.includes(page);
  const isAuth = AUTH_PAGES.includes(page);
  const sectionId = 'v-' + (isDashboard ? 'app' : isAuth ? 'auth' : page);

  renderHeader();
  closeModal();

  // إظهار القسم المطلوب فقط
  document.querySelectorAll('#v-home, #v-app, main > section').forEach(section => {
    section.hidden = section.id !== sectionId;
  });
  $('main').hidden = page === 'home' || isDashboard;
  if (!isAuth) hideDemoInbox();
  document.body.classList.toggle('inapp', isDashboard);
  document.body.classList.toggle('authpage', isAuth);
  document.body.classList.toggle('home', page === 'home');

  // تمييز الرابط الحالي في القائمة العلوية
  document.querySelectorAll('#nav a').forEach(link => {
    const current =
      link.getAttribute('href') === '#' + page || (isDashboard && link.id === 'dashLink');
    link.toggleAttribute('aria-current', current);
  });

  if (isDashboard) renderDashboard(page, tab);
  else PUBLIC_PAGES[page]();

  saveData();

  window.scrollTo(0, 0);
  document
    .querySelector('#nav a[aria-current]')
    ?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* =====================================================================
 * أحداث لوحات التحكم (مستمع واحد لكل نوع حدث على الصفحة كلها)
 * ===================================================================== */

function handleChange(event) {
  const target = event.target;
  const { filters } = dashboardState;

  if (target.dataset.order) {
    if (target.checked) selectedOrderIds.add(target.dataset.order);
    else selectedOrderIds.delete(target.dataset.order);
    refreshDashboard();
  } else if (target.id === 'allO') {
    orders
      .filter(order => !filters.source || order.source === filters.source)
      .forEach(order =>
        target.checked ? selectedOrderIds.add(order.id) : selectedOrderIds.delete(order.id)
      );
    refreshDashboard();
  } else if (target.id === 'srcF') {
    filters.source = target.value;
    refreshDashboard();
  } else if (target.id === 'importFile') {
    handleImportFile(target.files[0]);
  } else if (target.id === 'cF') {
    filters.carrierView = target.value;
    refreshDashboard();
  }
}

function handleInput(event) {
  const target = event.target;

  // البحث في الشحنات: نعيد الرسم ثم نعيد المؤشر إلى نهاية النص
  if (target.id === 'shQ') {
    dashboardState.filters.search = target.value;
    refreshDashboard();
    const input = $('#shQ');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  // حاسبة الأرباح: تحديث النتائج فقط دون إعادة رسم الصفحة
  if (target.dataset.sim) {
    simulatorValues[target.dataset.sim] = Number(target.value);
    updateSimulator();
  }

  // تعديل هامش شركة من لوحة الإدارة
  if (target.dataset.margin) {
    const carrier = findCarrier(target.dataset.margin);
    const margin = parseFloat(target.value);
    if (!isNaN(margin) && margin >= 0) {
      carrier.margin = margin;
      target.closest('.ccard').querySelector('.sell').textContent = formatSar(
        carrier.cost + margin
      );
    }
  }
}

function pickCarrier(element) {
  if (element.getAttribute('aria-disabled') === 'true') return;
  pickedCarrierId = element.dataset.carrier;
  renderRateSheet();
}

function connectStore(index) {
  const store = STORES[index];
  store.connected = true;
  orders.push({
    id: '#' + (10488 + orders.length),
    customer: 'تركي البقمي',
    city: 'الرياض',
    weight: 2,
    cod: 150,
    source: store.name === 'Shopify' ? 'Shopify' : 'سلة',
  });
  toast('تم ربط ' + store.name + ' وسُحبت طلباته');
  refreshDashboard();
}

function advanceShipment(awb) {
  const shipment = shipments.find(s => s.awb === awb);
  shipment.status++;
  if (shipment.status === DELIVERED) settleCod(shipment); // يُضاف التحصيل لمحفظة التاجر
  refreshDashboard();
  toast(`${shipment.awb}: ${STATUS_STEPS[shipment.status]} · وأُرسلت رسالة واتساب للعميل`);
}

function markReturned(awb) {
  shipments.find(s => s.awb === awb).returned = true;
  refreshDashboard();
  toast('أُنشئ طلب مرتجع وجُدول استلام المندوب');
}

function toggleCarrier(id) {
  const carrier = findCarrier(id);
  carrier.active = !carrier.active;
  refreshDashboard();
}

/** الأزرار حسب id */
const CLICK_BY_ID = {
  cmp: () => {
    renderRateSheet();
    openModal();
  },
  issue: issueShipments,
  logout,
  // هيكل اللوحة
  sbCollapse: toggleCollapse,
  sbOpen: () => $('#shell').classList.add('open'),
  sbBackdrop: () => $('#shell').classList.remove('open'),
  bellBtn: toggleBell,
  markRead: markNotificationsRead,
  rewardsOpen: showRewards,
  redeemPoints,
  giftOpen: showGift,
  topupOpen: showTopupPicker,
  customTopup,
  // المحفظة
  invoiceBtn: showInvoice,
  printInvoice,
  // الطباعة ورفع Excel
  printToday: printPendingLabels,
  importBtn: showImport,
  importSample,
  copyTemplate,
  confirmImport,
  // قاعدة البيانات واللغة
  downloadData,
  copyData,
  langToggle: toggleLanguage,
};

/** الأزرار حسب سمة data-* (القيمة تُمرَّر للدالة) */
const CLICK_BY_DATA = {
  sort: value => {
    dashboardState.filters.sort = value;
    renderRateSheet();
  },
  demoAccount: value => fillDemoAccount(Number(value)),
  copy: copyText,
  store: value => connectStore(Number(value)),
  label: showLabel,
  print: awb => printLabels([awb]),
  message: previewShipmentMessage,
  track: awb => {
    $('#tn').value = awb;
    navigate('track');
  },
  return: markReturned,
  advance: advanceShipment,
  toggleCarrier,
  // الذكاء الاصطناعي
  fix: showAddressFix,
  applyFix: applyAddressFix,
  requestLocation: requestCustomerLocation,
  // المحفظة
  topup: value => showTopup(Number(value)),
  confirmTopup: value => confirmTopup(Number(value)),
};

function handleClick(event) {
  // إغلاق النوافذ المنبثقة عند الضغط خارجها
  document.querySelectorAll('.pop:not([hidden])').forEach(pop => {
    if (!pop.parentElement.contains(event.target)) pop.hidden = true;
  });
  // اختيار رابط من القائمة الجانبية على الجوال يغلقها
  if (event.target.closest('.sb a')) $('#shell')?.classList.remove('open');

  const target = event.target.closest('button, .offer');
  if (!target) return;

  if (target.classList.contains('offer')) return pickCarrier(target);
  if (target.hasAttribute('data-close')) return closeModal();
  if (target.id === 'resetData') return confirmReset(target);
  if (CLICK_BY_ID[target.id]) return CLICK_BY_ID[target.id]();

  const key = Object.keys(target.dataset).find(name => CLICK_BY_DATA[name]);
  if (key) CLICK_BY_DATA[key](target.dataset[key]);
}

/** إعادة الضبط تحتاج ضغطتين متتاليتين لتجنب الحذف بالخطأ */
function confirmReset(button) {
  if (button.dataset.confirming) return resetData();
  button.dataset.confirming = 'yes';
  button.textContent = 'اضغط مرة أخرى للتأكيد';
  button.classList.add('danger');
  setTimeout(() => {
    delete button.dataset.confirming;
    button.textContent = 'إعادة الضبط';
    button.classList.remove('danger');
  }, 3000);
}

function handleKeydown(event) {
  if (event.key === 'Escape') closeModal();
  const isOffer = event.target.classList?.contains('offer');
  if (isOffer && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    pickCarrier(event.target);
  }
}

/* =====================================================================
 * التشغيل
 * ===================================================================== */

// بعد كل تفاعل يُحفظ التغيير في المتصفح
const thenSave = handler => event => {
  handler(event);
  saveData();
};
document.addEventListener('change', thenSave(handleChange));
document.addEventListener('input', thenSave(handleInput));
document.addEventListener('click', thenSave(handleClick));
document.addEventListener('keydown', handleKeydown);
$('#modal').addEventListener('click', event => {
  if (event.target.id === 'modal') closeModal(); // الضغط خارج النافذة يغلقها
});
window.addEventListener('hashchange', route);

loadData();
restoreSession();
applyLanguage();
route();
