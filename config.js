/**
 * شحنتي — إعدادات المنصة
 *
 * ── تفعيل إرسال رمز التحقق إلى البريد الحقيقي (EmailJS) ──
 * 1. أنشئ حساباً مجانياً في https://www.emailjs.com
 * 2. Email Services ← Add New Service ← اربط بريدك (Gmail مثلاً) وانسخ Service ID
 * 3. Email Templates ← Create New Template، واكتب فيه:
 *      To Email:  {{to_email}}
 *      Subject:   رمز التحقق من شحنتي: {{code}}
 *      Content:   مرحباً {{to_name}}، رمز التحقق الخاص بك هو {{code}} وصالح لمدة 10 دقائق.
 *    واحفظه وانسخ Template ID
 * 4. Account ← General ← انسخ Public Key
 * 5. ضع القيم الثلاث هنا، وارفع الملف على GitHub.
 *
 * إذا بقيت فارغة يعمل الموقع في «وضع العرض»: تظهر الرسالة داخل الموقع بدل البريد.
 */

const EMAIL_CONFIG = {
  serviceId: '',
  templateId: '',
  publicKey: '',
};

/** مدة صلاحية رمز التحقق، وعدد المحاولات، ومهلة إعادة الإرسال */
const OTP_SETTINGS = {
  length: 6,
  expiresInMinutes: 10,
  maxAttempts: 5,
  resendAfterSeconds: 60,
};
