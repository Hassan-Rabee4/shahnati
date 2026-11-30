/**
 * شحنتي — نموذج أولي
 * auth.js: إنشاء الحساب، والتحقق من البريد برمز، وتسجيل الدخول، ونسيت كلمة المرور، والصلاحيات.
 *
 * الصفحات: #register ← #verify ← لوحة التاجر · #login · #forgot
 *
 * ⚠️ للعرض فقط: الحسابات وكلمات المرور في المتصفح.
 * في النسخة الفعلية: الخادم يتحقق ويصدر JWT، وكلمات المرور مشفّرة بـ Argon2.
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
  { email: 'admin@shahnati.sa', password: 'admin123', role: 'admin',    name: 'مدير المنصة', verified: true },
  { email: 'store@rayhana.sa',  password: '123456',   role: 'merchant', name: 'متجر ريحانة للعطور', firstName: 'ريحانة', lastName: '', phone: '+966551234567', verified: true },
  { email: 'ops@smsa.sa',       password: '123456',   role: 'carrier',  name: 'سمسا',   carrierId: 'smsa', verified: true },
  { email: 'ops@aramex.sa',     password: '123456',   role: 'carrier',  name: 'أرامكس', carrierId: 'aramex', verified: true },
];
const DEMO_ACCOUNTS = USERS.slice(0, 4);

let currentUser = null;
let pendingRoute = null; // الصفحة المحمية التي حاول الزائر فتحها قبل الدخول
const authState = { email: '', name: '', purpose: 'verify', resendTimer: 0 };

/* =====================================================================
 * الجلسة
 * ===================================================================== */

/** استعادة المستخدم من الجلسة (بعد تحميل البيانات المحفوظة) */
function restoreSession() {
  try {
    const savedEmail = sessionStorage.getItem(SESSION_KEY);
    if (savedEmail)
      currentUser = USERS.find(user => user.email === savedEmail && user.verified) || null;
  } catch {
    // التخزين غير متاح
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

const findUser = identifier => {
  const value = identifier.trim().toLowerCase();
  const phone = normalizePhone(value, '+966');
  return USERS.find(user => user.email === value || (phone && user.phone === phone));
};

/* =====================================================================
 * الرأس العام للموقع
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
    <a class="btn pri" href="#${currentUser.role}">${ROLE_DASHBOARDS[currentUser.role]}</a>`;
}

/* =====================================================================
 * التحقق من المدخلات
 * ===================================================================== */

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// prettier-ignore
const COUNTRIES = [
  { code: '+966', flag: '🇸🇦', name: 'السعودية', pattern: /^5\d{8}$/ },
  { code: '+971', flag: '🇦🇪', name: 'الإمارات', pattern: /^5\d{8}$/ },
  { code: '+965', flag: '🇰🇼', name: 'الكويت',   pattern: /^[569]\d{7}$/ },
  { code: '+973', flag: '🇧🇭', name: 'البحرين',  pattern: /^3\d{7}$/ },
  { code: '+974', flag: '🇶🇦', name: 'قطر',      pattern: /^[3567]\d{7}$/ },
  { code: '+968', flag: '🇴🇲', name: 'عُمان',     pattern: /^[79]\d{7}$/ },
];

/** "0551234567" + "+966" ← "+966551234567" (أو null إن كان غير صحيح) */
function normalizePhone(raw, countryCode) {
  const country = COUNTRIES.find(c => c.code === countryCode);
  const digits = String(raw)
    .replace(/\D/g, '')
    .replace(/^0+/, '')
    .replace(new RegExp('^' + countryCode.slice(1)), '');
  return country?.pattern.test(digits) ? countryCode + digits : null;
}

/** قوة كلمة المرور: 0 (ضعيفة) – 4 (قوية) */
function passwordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length < 6) score = 0;
  return score;
}
const STRENGTH_LABELS = ['ضعيفة جداً', 'ضعيفة', 'متوسطة', 'جيدة', 'قوية'];

const REGISTER_RULES = {
  firstName: v => (v.trim() ? '' : 'الاسم الأول مطلوب'),
  lastName: v => (v.trim() ? '' : 'اسم العائلة مطلوب'),
  storeName: v => (v.trim() ? '' : 'اسم المتجر مطلوب'),
  email: v =>
    !EMAIL_PATTERN.test(v.trim())
      ? 'البريد الإلكتروني غير صحيح'
      : USERS.some(u => u.email === v.trim().toLowerCase())
        ? 'هذا البريد مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك'
        : '',
  password: v =>
    v.length < 8
      ? 'كلمة المرور 8 أحرف على الأقل'
      : passwordStrength(v) < 2
        ? 'أضف أرقاماً أو حروفاً كبيرة أو رموزاً لتقويتها'
        : '',
  confirm: (v, form) => (v !== form.password.value ? 'كلمتا المرور غير متطابقتين' : ''),
  phone: (v, form) =>
    normalizePhone(v, form.country.value) ? '' : 'رقم الجوال غير صحيح لهذه الدولة',
  monthly: v => (v ? '' : 'اختر متوسط الشحنات'),
  source: v => (v ? '' : 'اختر إجابة'),
  terms: (_v, form) => (form.terms.checked ? '' : 'يجب الموافقة على الشروط والأحكام'),
};

function setFieldError(form, name, message) {
  const field = form.querySelector(`[data-field="${name}"]`);
  if (!field) return;
  field.classList.toggle('bad', Boolean(message));
  field.querySelector('.ferr').textContent = message;
}

function validateField(form, name) {
  const rule = REGISTER_RULES[name];
  if (!rule) return true;
  const message = rule(form[name].value, form);
  setFieldError(form, name, message);
  return !message;
}

/* =====================================================================
 * عناصر النماذج
 * ===================================================================== */

const field = (name, label, input, extra = '') => `
  <div class="fld" data-field="${name}">
    <label for="f-${name}">${label}<i>*</i></label>
    ${input}
    ${extra}
    <span class="ferr" role="alert"></span>
  </div>`;

const textInput = (name, attrs = '') => `<input id="f-${name}" name="${name}" ${attrs}>`;

const passwordInput = (name, autocomplete) => `
  <div class="pw">
    <input id="f-${name}" name="${name}" type="password" autocomplete="${autocomplete}" dir="ltr">
    <button type="button" class="eye" data-toggle-password="f-${name}" aria-label="إظهار كلمة المرور">
      ${svgIcon('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', 20)}
    </button>
  </div>`;

const selectInput = (name, options) => `
  <select id="f-${name}" name="${name}">
    <option value="">اختر</option>
    ${options.map(option => `<option>${option}</option>`).join('')}
  </select>`;

/* =====================================================================
 * الجانب البصري لصفحات الدخول
 * ===================================================================== */

const AUTH_POINTS = [
  'قارن أسعار كل شركات الشحن في ثوانٍ',
  'بوليصة بضغطة، والمندوب يستلم من بابك',
  '✨ الذكاء الاصطناعي يختار الشركة الأنسب لكل طلب',
];

// prettier-ignore
const LIVE_FEED = [
  ['سمسا', 'خرجت للتوصيل', 'الرياض ← جدة'],
  ['أرامكس', 'تم التسليم ✓', 'الدمام ← مكة المكرمة'],
  ['J&T', 'استلمها المندوب', 'جدة ← أبها'],
  ['ناقل', 'في الطريق', 'المدينة المنورة ← تبوك'],
  ['سبل', 'تم التسليم ✓', 'الرياض ← بريدة'],
];

function authVisual() {
  const bubbles = ['سمسا', 'أرامكس', 'J&T', 'ناقل', 'سبل']
    .map(
      (name, i) =>
        `<span class="bub b${i}" data-depth="${(i % 3) + 2}"><img src="${LOGOS[name]}" alt="${name}"></span>`
    )
    .join('');
  const stats = [
    ['liveAuth', '1,284', 'شحنة اليوم'],
    ['', CARRIERS.length, 'شركات شحن'],
    ['', CITIES.length + '+', 'مدينة مغطاة'],
  ]
    .map(
      ([id, value, label]) =>
        `<div><b class="n" ${id ? `id="${id}"` : ''}>${value}</b><span>${label}</span></div>`
    )
    .join('');
  return `
    <div class="auth-visual" aria-hidden="true">
      <i class="av-blob a"></i><i class="av-blob b"></i>
      <div class="av-map" data-depth="1">${saudiMap()}${bubbles}
        <div class="av-feed" id="avFeed"></div>
      </div>
      <h2>كل شركات الشحن<br><em>في مكان واحد</em></h2>
      <ul class="av-points">${AUTH_POINTS.map(point => `<li>${point}</li>`).join('')}</ul>
      <div class="av-stats">${stats}</div>
    </div>`;
}

/** حركة الجانب البصري: بطاقات شحنات حية، وعدّاد، وتتبع الماوس */
let authFeedTimer = 0;
function startAuthVisual() {
  clearInterval(authFeedTimer);
  const feed = $('#avFeed');
  if (!feed) return;
  let i = 0;
  let count = 1284;
  const showNext = () => {
    if (!document.body.contains(feed)) return clearInterval(authFeedTimer);
    const [carrier, status, route] = LIVE_FEED[i++ % LIVE_FEED.length];
    feed.innerHTML = `
      <div class="feed-card">
        <span class="feed-logo"><img src="${LOGOS[carrier]}" alt=""></span>
        <div><b>${status}</b><small>${route}</small></div>
        <i class="feed-dot"></i>
      </div>`;
    count += 1 + Math.floor(Math.random() * 4);
    const counter = $('#liveAuth');
    if (counter) counter.textContent = formatNumber(count);
  };
  showNext();
  if (!REDUCED_MOTION) authFeedTimer = setInterval(showNext, 3200);
}

document.addEventListener('pointermove', event => {
  const visual = event.target.closest?.('.auth-visual');
  if (!visual || REDUCED_MOTION) return;
  const rect = visual.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  visual.querySelectorAll('[data-depth]').forEach(layer => {
    const depth = Number(layer.dataset.depth) * 6;
    layer.style.translate = `${(-x * depth).toFixed(1)}px ${(-y * depth).toFixed(1)}px`;
  });
});

const authLogo = `
  <a class="auth-logo" href="#home">
    <i>${svgIcon('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>', 22)}</i>شحنتي
  </a>`;

/** تبويب «دخول / حساب جديد» أعلى البطاقة */
const authTabs = active => `
  <div class="auth-tabs" data-active="${active}">
    <a href="#login" ${active === 'login' ? 'aria-current="page"' : ''}>تسجيل الدخول</a>
    <a href="#register" ${active === 'register' ? 'aria-current="page"' : ''}>حساب جديد</a>
    <i></i>
  </div>`;

function renderAuthPage(card) {
  $('#v-auth').innerHTML = `
    <div class="auth-wrap">
      <div class="auth-side"><div class="auth-card">${authLogo}${card}</div></div>
      ${authVisual()}
    </div>`;
  startAuthVisual();
}

/** حقل بأيقونة في بدايته */
const MAIL_ICON = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>';
const LOCK_ICON =
  '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';
const withIcon = (paths, html) =>
  `<div class="ic-in"><span class="in-ic">${svgIcon(paths, 19)}</span>${html}</div>`;

/** زر الإرسال: حالة تحميل قصيرة ليشعر المستخدم بالاستجابة */
async function buttonLoading(form, label) {
  const button = form.querySelector('button[type=submit]');
  button.disabled = true;
  button.classList.add('loading');
  button.dataset.label = button.textContent;
  button.innerHTML = `<i class="spin"></i>${label}`;
  await new Promise(resolve => setTimeout(resolve, 650));
  if (!document.body.contains(button)) return;
  button.disabled = false;
  button.classList.remove('loading');
  button.textContent = button.dataset.label;
}

/* =====================================================================
 * 1) إنشاء الحساب
 * ===================================================================== */

const MONTHLY_OPTIONS = ['أقل من 50 شحنة', '50 – 200 شحنة', '200 – 1000 شحنة', 'أكثر من 1000 شحنة'];
const SOURCE_OPTIONS = [
  'بحث جوجل',
  'سناب شات',
  'إكس (تويتر)',
  'إنستغرام',
  'صديق أو تاجر آخر',
  'متجر تطبيقات سلة أو زد',
  'أخرى',
];
const PLATFORM_OPTIONS = [
  'سلة',
  'زد',
  'Shopify',
  'WooCommerce',
  'OpenCart',
  'ليس لدي متجر إلكتروني',
];

function renderRegister() {
  const countryOptions = COUNTRIES.map(
    c => `<option value="${c.code}">${c.flag} ${c.code}</option>`
  ).join('');
  renderAuthPage(`
    ${authTabs('register')}
    <h1>أنشئ حسابك مجاناً</h1>
    <p class="sub">دقيقة واحدة وتبدأ الشحن بأفضل الأسعار.</p>
    <form id="registerForm" novalidate>
      <div class="frow">
        ${field('firstName', 'الاسم الأول', textInput('firstName', 'autocomplete="given-name"'))}
        ${field('lastName', 'اسم العائلة', textInput('lastName', 'autocomplete="family-name"'))}
      </div>
      ${field('storeName', 'اسم المتجر أو المنشأة', textInput('storeName', 'autocomplete="organization"'))}
      ${field(
        'email',
        'البريد الإلكتروني',
        textInput(
          'email',
          'type="email" autocomplete="email" dir="ltr" placeholder="name@example.com"'
        ),
        '<small class="hint">ⓘ إن كان لديك متجر على سلة أو زد، استخدم نفس البريد لتسهيل الربط</small>'
      )}
      ${field(
        'password',
        'كلمة المرور',
        passwordInput('password', 'new-password'),
        '<div class="pw-meter" id="pwMeter"><i></i><i></i><i></i><i></i><span></span></div>'
      )}
      ${field('confirm', 'تأكيد كلمة المرور', passwordInput('confirm', 'new-password'))}
      ${field(
        'phone',
        'رقم الجوال',
        `
        <div class="phone">
          <select name="country" aria-label="رمز الدولة">${countryOptions}</select>
          ${textInput('phone', 'type="tel" inputmode="numeric" autocomplete="tel-national" dir="ltr" placeholder="5X XXX XXXX"')}
        </div>`
      )}
      <div class="frow">
        ${field('monthly', 'متوسط الشحنات شهرياً', selectInput('monthly', MONTHLY_OPTIONS))}
        ${field('platform', 'منصة متجرك', selectInput('platform', PLATFORM_OPTIONS).replace('<option value="">اختر</option>', ''))}
      </div>
      ${field('source', 'كيف عرفت شحنتي؟', selectInput('source', SOURCE_OPTIONS))}
      <div class="fld chk" data-field="terms">
        <label><input type="checkbox" name="terms"> أوافق على <a href="#home">الشروط والأحكام</a> و<a href="#home">سياسة الخصوصية</a></label>
        <span class="ferr" role="alert"></span>
      </div>
      <button class="pri big" type="submit">إنشاء الحساب</button>
    </form>`);
}

function updatePasswordMeter(form) {
  const meter = $('#pwMeter');
  if (!meter) return;
  const value = form.password.value;
  const score = value ? passwordStrength(value) : -1;
  meter.dataset.score = score;
  meter.querySelector('span').textContent = value
    ? 'قوة كلمة المرور: ' + STRENGTH_LABELS[score]
    : '';
}

async function handleRegister(form) {
  const valid = Object.keys(REGISTER_RULES)
    .map(name => validateField(form, name))
    .every(Boolean);
  if (!valid) {
    form.querySelector('.fld.bad input, .fld.bad select')?.focus();
    return;
  }

  const user = {
    email: form.email.value.trim().toLowerCase(),
    password: form.password.value,
    role: 'merchant',
    firstName: form.firstName.value.trim(),
    lastName: form.lastName.value.trim(),
    name: form.storeName.value.trim(),
    phone: normalizePhone(form.phone.value, form.country.value),
    monthly: form.monthly.value,
    platform: form.platform.value,
    source: form.source.value,
    verified: false,
    onboarding: true,
  };
  USERS.push(user);
  merchants.push({ name: user.name, plan: 'مجاني', channels: user.platform, monthlyShipments: 0 });

  await startVerification(user, 'verify');
}

/* =====================================================================
 * 2) رمز التحقق
 * ===================================================================== */

async function startVerification(user, purpose) {
  authState.email = user.email;
  authState.name = user.firstName || user.name;
  authState.purpose = purpose;
  const result = await sendCode(user.email, authState.name, purpose);
  navigate('verify');
  toast(
    result.delivered === 'email'
      ? 'أرسلنا رمز التحقق إلى بريدك'
      : 'وصل رمز التحقق إلى البريد التجريبي'
  );
}

function renderVerify() {
  if (!authState.email) return navigate('register');
  const boxes = Array.from(
    { length: OTP_SETTINGS.length },
    (_, i) =>
      `<input class="otp-in" inputmode="numeric" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="الرقم ${i + 1}">`
  ).join('');
  const title =
    authState.purpose === 'reset' ? 'إعادة تعيين كلمة المرور' : 'تحقق من بريدك الإلكتروني';

  renderAuthPage(`
    <div class="mail-ic">${svgIcon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', 34)}</div>
    <h1>${title}</h1>
    <p class="sub">أرسلنا رمزاً من ${OTP_SETTINGS.length} أرقام إلى <b dir="ltr">${escapeHtml(maskEmail(authState.email))}</b></p>
    <form id="otpForm" novalidate>
      <div class="otp" dir="ltr">${boxes}</div>
      <p class="ferr center" id="otpError" role="alert"></p>
      <button class="pri big" type="submit">تأكيد</button>
    </form>
    <p class="resend">لم يصلك الرمز؟ <button class="linkbtn" id="resendCode" type="button"></button></p>
    <p class="note center">صالح لمدة ${OTP_SETTINGS.expiresInMinutes} دقائق · <a href="#${authState.purpose === 'reset' ? 'forgot' : 'register'}">تغيير البريد</a></p>`);

  document.querySelector('.otp-in').focus();
  startResendTimer();
}

function startResendTimer() {
  clearInterval(authState.resendTimer);
  const tick = () => {
    const button = $('#resendCode');
    if (!button) return clearInterval(authState.resendTimer);
    const seconds = secondsUntilResend(authState.email);
    button.disabled = seconds > 0;
    button.textContent = seconds > 0 ? `إعادة الإرسال بعد ${seconds} ث` : 'إعادة إرسال الرمز';
  };
  tick();
  authState.resendTimer = setInterval(tick, 1000);
}

async function resendCode() {
  await sendCode(authState.email, authState.name, authState.purpose);
  $('#otpError').textContent = '';
  document.querySelectorAll('.otp-in').forEach(input => (input.value = ''));
  document.querySelector('.otp-in').focus();
  startResendTimer();
  toast('أُرسل رمز جديد');
}

const OTP_ERRORS = {
  wrong: email => `الرمز غير صحيح. متبقي ${remainingAttempts(email)} محاولات`,
  expired: () => 'انتهت صلاحية الرمز، اطلب رمزاً جديداً',
  locked: () => 'تجاوزت عدد المحاولات، اطلب رمزاً جديداً',
  missing: () => 'اطلب رمزاً جديداً',
};

function handleOtp() {
  const code = [...document.querySelectorAll('.otp-in')].map(input => input.value).join('');
  if (code.length < OTP_SETTINGS.length) {
    $('#otpError').textContent = 'أدخل الرمز كاملاً';
    return;
  }

  const result = checkCode(authState.email, code);
  if (result !== 'ok') {
    $('#otpError').textContent = OTP_ERRORS[result](authState.email);
    document.querySelector('.otp').classList.add('shake');
    setTimeout(() => document.querySelector('.otp')?.classList.remove('shake'), 500);
    return;
  }

  clearInterval(authState.resendTimer);
  hideDemoInbox();
  const user = USERS.find(u => u.email === authState.email);

  if (authState.purpose === 'reset') {
    authState.resetAllowed = true;
    navigate('forgot');
    return;
  }

  user.verified = true;
  setCurrentUser(user);
  authState.email = '';
  toast('تم تأكيد بريدك، أهلاً بك في شحنتي 🎉');
  navigate(user.role);
}

/** خانات الرمز: رقم واحد لكل خانة، والانتقال تلقائياً، ولصق الرمز كاملاً */
function handleOtpInput(event) {
  const input = event.target;
  const inputs = [...document.querySelectorAll('.otp-in')];
  const digits = input.value.replace(/\D/g, '');

  if (digits.length > 1) {
    fillOtp(digits);
    return;
  }
  input.value = digits;
  if (digits) inputs[inputs.indexOf(input) + 1]?.focus();
  if (inputs.every(box => box.value)) handleOtp();
}

function handleOtpKey(event) {
  const inputs = [...document.querySelectorAll('.otp-in')];
  const index = inputs.indexOf(event.target);
  if (event.key === 'Backspace' && !event.target.value) inputs[index - 1]?.focus();
  if (event.key === 'ArrowLeft') inputs[index + 1]?.focus();
  if (event.key === 'ArrowRight') inputs[index - 1]?.focus();
}

function fillOtp(code) {
  const inputs = [...document.querySelectorAll('.otp-in')];
  if (!inputs.length) return;
  inputs.forEach((input, i) => (input.value = code[i] || ''));
  inputs[Math.min(code.length, inputs.length) - 1]?.focus();
  if (code.length >= inputs.length) handleOtp();
}

/* =====================================================================
 * 3) تسجيل الدخول
 * ===================================================================== */

function renderLogin() {
  const message = pendingRoute
    ? `صفحة «${ROLE_DASHBOARDS[pendingRoute]}» تتطلب تسجيل الدخول بحساب ${ROLE_NAMES[pendingRoute]}.`
    : 'ادخل إلى لوحتك وتابع شحناتك من مكان واحد.';

  renderAuthPage(`
    ${authTabs('login')}
    <h1>أهلاً بعودتك 👋</h1>
    <p class="sub">${message}</p>
    <form id="loginForm" novalidate>
      <div class="fld" data-field="identifier">
        <label for="le">البريد الإلكتروني أو رقم الجوال</label>
        ${withIcon(MAIL_ICON, '<input id="le" name="identifier" autocomplete="username" dir="ltr" placeholder="name@store.sa">')}
        <span class="ferr" role="alert"></span>
      </div>
      <div class="fld" data-field="password">
        <label for="f-lp">كلمة المرور</label>
        ${withIcon(LOCK_ICON, passwordInput('lp', 'current-password').replace('name="lp"', 'name="password"'))}
        <span class="ferr" role="alert"></span>
      </div>
      <div class="row">
        <label class="remember"><input type="checkbox" name="remember" checked> تذكرني</label>
        <a href="#forgot">نسيت كلمة المرور؟</a>
      </div>
      <button class="pri big" type="submit">دخول</button>
    </form>
    <div class="demo">
      <b>حسابات تجريبية للعرض</b><span class="note">اضغط على أي حساب لتعبئة بياناته</span>
      <div id="demoAcc">${DEMO_ACCOUNTS.map(
        (user, i) => `
        <button class="acc r-${user.role}" data-demo-account="${i}">
          <span class="rl">${ROLE_NAMES[user.role]}</span>
          <b>${escapeHtml(user.name)}</b>
          <small>${escapeHtml(user.email)} · ${escapeHtml(user.password)}</small>
        </button>`
      ).join('')}
      </div>
    </div>`);
}

function fillDemoAccount(index) {
  const user = DEMO_ACCOUNTS[index];
  $('#le').value = user.email;
  $('#f-lp').value = user.password;
  document
    .querySelectorAll('#demoAcc .acc')
    .forEach((acc, i) => acc.classList.toggle('on', i === index));
  ['#le', '#f-lp'].forEach(sel => {
    const input = $(sel);
    input.classList.remove('flash');
    void input.offsetWidth; // إعادة تشغيل الحركة
    input.classList.add('flash');
  });
  document.querySelectorAll('#loginForm .fld').forEach(f => f.classList.remove('bad'));
}

async function handleLogin(form) {
  const identifier = form.identifier.value.trim();
  const password = form.password.value;
  setFieldError(form, 'identifier', identifier ? '' : 'أدخل البريد الإلكتروني أو رقم الجوال');
  setFieldError(form, 'password', password ? '' : 'أدخل كلمة المرور');
  if (!identifier || !password) return;

  const user = findUser(identifier);
  if (!user || user.password !== password) {
    setFieldError(form, 'password', 'البيانات غير صحيحة، تأكد من البريد وكلمة المرور');
    return;
  }

  // حساب لم يؤكد بريده بعد: نرسل له رمزاً جديداً
  if (!user.verified) {
    await startVerification(user, 'verify');
    return;
  }

  await buttonLoading(form, 'جارٍ الدخول...');
  setCurrentUser(user);
  form.password.value = '';
  const destination = pendingRoute === user.role ? pendingRoute : user.role;
  pendingRoute = null;
  toast('مرحباً ' + (user.firstName || user.name));
  navigate(destination);
}

/* =====================================================================
 * 4) نسيت كلمة المرور
 * ===================================================================== */

function renderForgot() {
  if (authState.resetAllowed) {
    renderAuthPage(`
      <h1>كلمة مرور جديدة</h1>
      <p class="sub">للحساب <b dir="ltr">${escapeHtml(maskEmail(authState.email))}</b></p>
      <form id="resetForm" novalidate>
        ${field(
          'password',
          'كلمة المرور الجديدة',
          passwordInput('password', 'new-password'),
          '<div class="pw-meter" id="pwMeter"><i></i><i></i><i></i><i></i><span></span></div>'
        )}
        ${field('confirm', 'تأكيد كلمة المرور', passwordInput('confirm', 'new-password'))}
        <button class="pri big" type="submit">حفظ كلمة المرور</button>
      </form>`);
    return;
  }

  renderAuthPage(`
    <div class="mail-ic">${svgIcon('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', 32)}</div>
    <h1>نسيت كلمة المرور؟</h1>
    <p class="sub">أدخل بريدك وسنرسل لك رمزاً لإعادة تعيينها.</p>
    <form id="forgotForm" novalidate>
      <div class="fld" data-field="email">
        <label for="fe">البريد الإلكتروني</label>
        <input id="fe" name="email" type="email" autocomplete="email" dir="ltr">
        <span class="ferr" role="alert"></span>
      </div>
      <button class="pri big" type="submit">إرسال الرمز</button>
    </form>
    <p class="sub center"><a href="#login">العودة لتسجيل الدخول</a></p>`);
}

async function handleForgot(form) {
  const email = form.email.value.trim().toLowerCase();
  const user = USERS.find(u => u.email === email);
  if (!EMAIL_PATTERN.test(email)) return setFieldError(form, 'email', 'البريد الإلكتروني غير صحيح');
  if (!user) return setFieldError(form, 'email', 'لا يوجد حساب بهذا البريد');
  await startVerification(user, 'reset');
}

function handleReset(form) {
  const okPassword = validateField(form, 'password');
  const okConfirm = validateField(form, 'confirm');
  if (!okPassword || !okConfirm) return;
  USERS.find(u => u.email === authState.email).password = form.password.value;
  authState.resetAllowed = false;
  authState.email = '';
  toast('تم تغيير كلمة المرور، سجّل الدخول الآن');
  navigate('login');
}

function logout() {
  setCurrentUser(null);
  pendingRoute = null;
  selectedOrderIds.clear();
  toast('تم تسجيل الخروج');
  navigate('home');
}

/* =====================================================================
 * أحداث نماذج الدخول (مستمع واحد لكل نوع)
 * ===================================================================== */

const AUTH_FORMS = {
  registerForm: handleRegister,
  otpForm: handleOtp,
  loginForm: handleLogin,
  forgotForm: handleForgot,
  resetForm: handleReset,
};

document.addEventListener('submit', event => {
  const handler = AUTH_FORMS[event.target.id];
  if (!handler) return;
  event.preventDefault();
  handler(event.target);
});

document.addEventListener('focusout', event => {
  const form = event.target.form;
  if (form?.id === 'registerForm' && event.target.name && event.target.value)
    validateField(form, event.target.name);
});

document.addEventListener('input', event => {
  const target = event.target;
  if (target.classList.contains('otp-in')) return handleOtpInput(event);
  const form = target.form;
  if (!form || !['registerForm', 'resetForm'].includes(form.id)) return;
  if (target.name === 'password') updatePasswordMeter(form);
  if (form.querySelector(`[data-field="${target.name}"]`)?.classList.contains('bad'))
    validateField(form, target.name);
});

document.addEventListener('keydown', event => {
  if (event.target.classList?.contains('otp-in')) handleOtpKey(event);
});

document.addEventListener('paste', event => {
  if (!event.target.classList?.contains('otp-in')) return;
  event.preventDefault();
  fillOtp((event.clipboardData.getData('text') || '').replace(/\D/g, ''));
});

document.addEventListener('click', event => {
  const target = event.target.closest(
    '[data-toggle-password], [data-fill-code], [data-close-inbox], #resendCode'
  );
  if (!target) return;
  if (target.dataset.togglePassword) {
    const input = document.getElementById(target.dataset.togglePassword);
    input.type = input.type === 'password' ? 'text' : 'password';
    target.classList.toggle('on', input.type === 'text');
  } else if (target.dataset.fillCode) {
    fillOtp(target.dataset.fillCode);
  } else if (target.hasAttribute('data-close-inbox')) {
    hideDemoInbox();
  } else if (target.id === 'resendCode') {
    resendCode();
  }
});
