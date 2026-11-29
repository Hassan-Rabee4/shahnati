/**
 * شحنتي — نموذج أولي
 * auth.js: تسجيل الدخول، وتسجيل التجار الجدد، والصلاحيات.
 *
 * ⚠️ للعرض فقط: التحقق هنا يتم داخل المتصفح.
 * في النسخة الفعلية يتم في الخادم (JWT)، وتُشفّر كلمات المرور بـ Argon2.
 */

const ROLE_NAMES = { admin: 'الإدارة', merchant: 'تاجر', carrier: 'شركة شحن' };
const ROLE_DASHBOARDS = {
  admin: 'لوحة الإدارة',
  merchant: 'لوحة التاجر',
  carrier: 'لوحة شركة الشحن',
};
const SESSION_KEY = 'shahnati_user';

// prettier-ignore
const USERS = [
  { email: 'admin@shahnati.sa', password: 'admin123', role: 'admin',    name: 'مدير المنصة' },
  { email: 'store@rayhana.sa',  password: '123456',   role: 'merchant', name: 'متجر ريحانة للعطور' },
  { email: 'ops@smsa.sa',       password: '123456',   role: 'carrier',  name: 'سمسا',   carrierId: 'smsa' },
  { email: 'ops@aramex.sa',     password: '123456',   role: 'carrier',  name: 'أرامكس', carrierId: 'aramex' },
];
const DEMO_ACCOUNTS = USERS.slice(0, 4);

let currentUser = null;
let pendingRoute = null; // الصفحة المحمية التي حاول الزائر فتحها قبل تسجيل الدخول

/* =====================================================================
 * الجلسة (تُحفظ ما دامت نافذة المتصفح مفتوحة)
 * ===================================================================== */

/** استعادة المستخدم المسجّل من الجلسة (تُستدعى بعد تحميل البيانات المحفوظة) */
function restoreSession() {
  try {
    const savedEmail = sessionStorage.getItem(SESSION_KEY);
    if (savedEmail) currentUser = USERS.find(user => user.email === savedEmail) || null;
  } catch {
    // التخزين غير متاح في بعض المتصفحات، فنكمل بدون حفظ الجلسة
  }
}

function setCurrentUser(user) {
  currentUser = user;
  try {
    if (user) sessionStorage.setItem(SESSION_KEY, user.email);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // تجاهل
  }
}

/* =====================================================================
 * الرأس: أزرار الدخول، أو اسم المستخدم وزر الخروج
 * ===================================================================== */

function renderHeader() {
  const dashLink = $('#dashLink');

  if (!currentUser) {
    dashLink.hidden = true;
    $('#hdb').innerHTML = `
      ${languageButton()}
      <a class="btn line" href="#login">دخول</a>
      <a class="btn pri" href="#register">ابدأ مجاناً</a>`;
    return;
  }

  dashLink.hidden = false;
  dashLink.href = '#' + currentUser.role;
  dashLink.textContent = ROLE_DASHBOARDS[currentUser.role];

  $('#hdb').innerHTML = `
    ${languageButton()}
    <span class="me">
      <span class="av">${escapeHtml(currentUser.name.trim()[0])}</span>
      <span class="nm">
        ${escapeHtml(currentUser.name)}<br>
        <span class="note">${ROLE_NAMES[currentUser.role]}</span>
      </span>
    </span>
    <button id="logout">خروج</button>`;
}

/* =====================================================================
 * صفحة الدخول (#login)
 * ===================================================================== */

function renderLogin() {
  $('#lerr').hidden = true;
  $('#lmsg').textContent = pendingRoute
    ? `صفحة «${ROLE_DASHBOARDS[pendingRoute]}» تتطلب تسجيل الدخول بحساب ${ROLE_NAMES[pendingRoute]}.`
    : 'ادخل إلى لوحتك حسب نوع حسابك.';

  $('#demoAcc').innerHTML = DEMO_ACCOUNTS.map(
    (user, i) => `
      <button class="acc" data-demo-account="${i}">
        <span class="rl">${ROLE_NAMES[user.role]}</span>
        <b>${escapeHtml(user.name)}</b>
        <small>${escapeHtml(user.email)} · ${escapeHtml(user.password)}</small>
      </button>`
  ).join('');
}

function fillDemoAccount(index) {
  const user = DEMO_ACCOUNTS[index];
  $('#le').value = user.email;
  $('#lp').value = user.password;
  $('#lerr').hidden = true;
}

function showFormError(selector, message) {
  const el = $(selector);
  el.textContent = message;
  el.hidden = false;
}

function handleLogin(event) {
  event.preventDefault();
  const email = $('#le').value.trim().toLowerCase();
  const password = $('#lp').value;
  const user = USERS.find(u => u.email === email);

  if (!email || !password) return showFormError('#lerr', 'أدخل البريد الإلكتروني وكلمة المرور');
  if (!user || user.password !== password) {
    return showFormError('#lerr', 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
  }

  setCurrentUser(user);
  $('#lp').value = '';

  // إن كان يحاول فتح صفحة تخص دوره، نعيده إليها
  const destination = pendingRoute === user.role ? pendingRoute : user.role;
  pendingRoute = null;

  toast('مرحباً ' + user.name);
  navigate(destination);
}

/* =====================================================================
 * صفحة التسجيل (#register) — للتجار فقط
 * ===================================================================== */

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SAUDI_MOBILE_PATTERN = /^05\d{8}$/;

function validateRegistration({ name, email, phone, password }) {
  if (!name || !email || !phone || !password) return 'جميع الحقول مطلوبة';
  if (!EMAIL_PATTERN.test(email)) return 'البريد الإلكتروني غير صحيح';
  if (!SAUDI_MOBILE_PATTERN.test(phone)) return 'رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام';
  if (password.length < 6) return 'كلمة المرور 6 أحرف على الأقل';
  if (USERS.some(user => user.email === email)) {
    return 'هذا البريد مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك';
  }
  return null;
}

function handleRegister(event) {
  event.preventDefault();
  const form = {
    name: $('#rn').value.trim(),
    email: $('#re').value.trim().toLowerCase(),
    phone: $('#rph').value.trim(),
    password: $('#rp').value,
  };

  const error = validateRegistration(form);
  if (error) return showFormError('#rerr', error);

  const user = { email: form.email, password: form.password, role: 'merchant', name: form.name };
  USERS.push(user);
  merchants.push({
    name: form.name,
    plan: 'مجاني',
    channels: $('#rpl').value,
    monthlyShipments: 0,
  });

  setCurrentUser(user);
  $('#rf').reset();
  $('#rerr').hidden = true;
  toast('تم إنشاء حسابك، أهلاً بك');
  navigate('merchant');
}

function logout() {
  setCurrentUser(null);
  pendingRoute = null;
  selectedOrderIds.clear();
  toast('تم تسجيل الخروج');
  navigate('home');
}

$('#lf').addEventListener('submit', handleLogin);
$('#rf').addEventListener('submit', handleRegister);
