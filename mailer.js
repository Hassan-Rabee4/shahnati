/**
 * شحنتي — نموذج أولي
 * mailer.js: رموز التحقق (OTP) وإرسالها للبريد.
 *
 * - مع مفاتيح EmailJS في config.js: تُرسل الرسالة فعلاً إلى بريد العميل.
 * - بدونها (وضع العرض): تظهر الرسالة في «صندوق بريد تجريبي» داخل الموقع.
 *
 * ⚠️ في النموذج يُولَّد الرمز في المتصفح. في النسخة الفعلية يُولَّد ويُتحقق منه
 * في الخادم، ويُخزَّن مشفراً، ولا يصل للمتصفح أبداً.
 */

const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const isEmailConfigured = () =>
  Boolean(EMAIL_CONFIG.serviceId && EMAIL_CONFIG.templateId && EMAIL_CONFIG.publicKey);

/** الرموز النشطة: { [email]: { code, purpose, expiresAt, attempts, sentAt } } */
const pendingCodes = {};

function generateCode() {
  const digits = new Uint32Array(1);
  crypto.getRandomValues(digits);
  return String(digits[0] % 10 ** OTP_SETTINGS.length).padStart(OTP_SETTINGS.length, '0');
}

/** h***n@gmail.com */
function maskEmail(email) {
  const [name, domain] = email.split('@');
  const visible = name.length <= 2 ? name[0] : name[0] + '***' + name.slice(-1);
  return `${visible}@${domain}`;
}

/** إنشاء رمز جديد وإرساله. purpose: 'verify' أو 'reset' */
async function sendCode(email, name, purpose = 'verify') {
  const code = generateCode();
  pendingCodes[email] = {
    code,
    purpose,
    attempts: 0,
    sentAt: Date.now(),
    expiresAt: Date.now() + OTP_SETTINGS.expiresInMinutes * 60000,
  };

  if (!isEmailConfigured()) {
    showDemoInbox(email, name, code, purpose);
    return { delivered: 'demo' };
  }

  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAIL_CONFIG.serviceId,
        template_id: EMAIL_CONFIG.templateId,
        user_id: EMAIL_CONFIG.publicKey,
        template_params: { to_email: email, to_name: name, code },
      }),
    });
    if (!response.ok) throw new Error(await response.text());
    return { delivered: 'email' };
  } catch {
    // إن فشل الإرسال الحقيقي نعرض الرمز داخل الموقع حتى لا يتوقف العرض
    showDemoInbox(email, name, code, purpose);
    return { delivered: 'demo', failed: true };
  }
}

/**
 * التحقق من الرمز
 * يرجع: 'ok' | 'wrong' | 'expired' | 'locked' | 'missing'
 */
function checkCode(email, code) {
  const entry = pendingCodes[email];
  if (!entry) return 'missing';
  if (Date.now() > entry.expiresAt) return 'expired';
  if (entry.attempts >= OTP_SETTINGS.maxAttempts) return 'locked';
  if (entry.code !== code) {
    entry.attempts++;
    return entry.attempts >= OTP_SETTINGS.maxAttempts ? 'locked' : 'wrong';
  }
  delete pendingCodes[email];
  return 'ok';
}

const remainingAttempts = email => OTP_SETTINGS.maxAttempts - (pendingCodes[email]?.attempts || 0);
const secondsUntilResend = email =>
  Math.max(
    0,
    OTP_SETTINGS.resendAfterSeconds -
      Math.floor((Date.now() - (pendingCodes[email]?.sentAt || 0)) / 1000)
  );

/* =====================================================================
 * صندوق البريد التجريبي (وضع العرض)
 * ===================================================================== */

function showDemoInbox(email, name, code, purpose) {
  const subject = purpose === 'reset' ? 'إعادة تعيين كلمة المرور' : 'رمز التحقق من بريدك';
  const box = $('#demoInbox');
  box.innerHTML = `
    <div class="inbox-head">
      <span class="inbox-ic">✉</span>
      <div><b>بريد تجريبي</b><small>إلى: ${escapeHtml(email)}</small></div>
      <button class="x" data-close-inbox aria-label="إغلاق">✕</button>
    </div>
    <div class="inbox-body">
      <small>من: شحنتي &lt;no-reply@shahnati.sa&gt; · الآن</small>
      <b>${subject}</b>
      <p>مرحباً ${escapeHtml(name)}، رمز التحقق الخاص بك:</p>
      <div class="inbox-code" dir="ltr">${code}</div>
      <p class="note">صالح لمدة ${OTP_SETTINGS.expiresInMinutes} دقائق. لا تشاركه مع أحد.</p>
      <button class="pri" data-fill-code="${code}" style="width:100%">نسخ الرمز ولصقه</button>
    </div>
    <p class="inbox-foot">وضع العرض: الرسالة تظهر هنا بدل بريدك. لتفعيل الإرسال الحقيقي أضف مفاتيح EmailJS في config.js</p>`;
  box.hidden = false;
  box.classList.remove('in');
  void box.offsetWidth;
  box.classList.add('in');
}

const hideDemoInbox = () => ($('#demoInbox').hidden = true);
