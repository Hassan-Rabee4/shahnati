/**
 * شحنتي — نموذج أولي
 * i18n.js: التبديل بين العربية والإنجليزية.
 *
 * الواجهة مكتوبة بالعربية، وعند اختيار الإنجليزية:
 *   1) يتحول اتجاه الصفحة إلى LTR
 *   2) يمر مترجم على كل نص ظاهر ويستبدله من القاموس EN (ويراقب أي نص جديد يُرسم)
 *   3) النصوص المتغيرة (أرقام، أسماء) تُترجم بأنماط PATTERNS
 * الاختيار يُحفظ في المتصفح، ويُعاد تحميل الصفحة عند التبديل.
 */

const LANGUAGE_KEY = 'shahnati_lang';
let currentLanguage = 'ar';
try {
  currentLanguage = localStorage.getItem(LANGUAGE_KEY) || 'ar';
} catch {
  // التخزين غير متاح
}

const languageButton = () =>
  `<button class="lang" id="langToggle" aria-label="Language">${currentLanguage === 'ar' ? 'EN' : 'ع'}</button>`;

function toggleLanguage() {
  try {
    localStorage.setItem(LANGUAGE_KEY, currentLanguage === 'ar' ? 'en' : 'ar');
  } catch {
    // تجاهل
  }
  location.reload();
}

/* =====================================================================
 * القاموس: النص العربي ← الإنجليزي
 * (أسماء العملاء والعناوين ورسائل واتساب للعملاء تبقى بالعربية لأنها بيانات)
 * ===================================================================== */

const EN = {
  // عام
  شحنتي: 'Shahnati',
  'شحنتي – نموذج أولي': 'Shahnati – Prototype',
  جديد: 'New',
  الكل: 'All',
  نعم: 'Yes',
  لا: 'No',
  بحث: 'Search',
  نسخ: 'Copy',
  إغلاق: 'Close',
  تجريبي: 'Sample',
  من: 'From',
  إلى: 'To',
  في: 'in',
  أخرى: 'Other',
  دخول: 'Log in',
  خروج: 'Log out',
  تتبع: 'Track',
  'عرض الكل': 'View all',
  اليوم: 'Today',
  غداً: 'Tomorrow',
  الرئيسية: 'Home',
  'حاسبة الأسعار': 'Price calculator',
  'تتبع شحنتك': 'Track shipment',
  لوحتي: 'My dashboard',
  'لوحة التاجر': 'Merchant dashboard',
  'لوحة الإدارة': 'Admin dashboard',
  'لوحة الشركة': 'Carrier dashboard',
  'لوحة شركة الشحن': 'Carrier dashboard',
  'قائمة اللوحة': 'Dashboard menu',
  'تسجيل الدخول': 'Log in',
  'ابدأ مجاناً': 'Start free',
  مباشر: 'Live',
  تصفية: 'Filter',
  الحالة: 'Status',
  التاريخ: 'Date',
  المبلغ: 'Amount',
  الاسم: 'Name',
  مدى: 'mada',
  سنوي: 'Yearly',
  شهري: 'Monthly',
  'وفّر شهرين': 'save 2 months',

  // مدن وشركات ومنصات
  الرياض: 'Riyadh',
  جدة: 'Jeddah',
  'مكة المكرمة': 'Makkah',
  مكة: 'Makkah',
  'المدينة المنورة': 'Madinah',
  الدمام: 'Dammam',
  الخبر: 'Khobar',
  الطائف: 'Taif',
  أبها: 'Abha',
  تبوك: 'Tabuk',
  نجران: 'Najran',
  جازان: 'Jazan',
  حائل: 'Hail',
  بريدة: 'Buraydah',
  سمسا: 'SMSA',
  أرامكس: 'Aramex',
  سبل: 'SPL',
  ناقل: 'Naqel',
  'ريد بوكس': 'RedBox',
  سلة: 'Salla',
  زد: 'Zid',
  'سلة، زد': 'Salla, Zid',
  'API مباشر': 'Direct API',
  'وزارة التجارة': 'Ministry of Commerce',
  'وزارة الاتصالات وتقنية المعلومات': 'Ministry of Communications and IT',
  'مجلس التجارة الإلكترونية': 'E-Commerce Council',
  معروف: 'Maroof',
  'رؤية المملكة 2030': 'Saudi Vision 2030',
  'متجر ريحانة للعطور': 'Rayhana Perfumes',
  'بيت القهوة المختصة': 'Specialty Coffee House',
  'أزياء لُجين': 'Lujain Fashion',
  'مؤسسة الرواد للجملة': 'Al-Rowad Wholesale',
  'حلويات أم سعود (مشروع منزلي)': 'Um Saud Sweets (home business)',
  'مدير المنصة': 'Platform admin',
  'شحنتي للخدمات اللوجستية': 'Shahnati Logistics Services',

  // الصفحة الرئيسية
  'منصة الشحن الموحّدة للمتاجر السعودية': 'The unified shipping platform for Saudi stores',
  'كل شركات الشحن': 'Every shipping carrier',
  'لوحة واحدة': 'one dashboard',
  'اربط متجرك، قارن الأسعار لحظياً، أصدر البوليصة بضغطة، وتابع كل شحناتك ومرتجعاتك من مكان واحد.':
    'Connect your store, compare live rates, print labels in one click, and track every shipment and return in one place.',
  'احسب سعر شحنتك': 'Calculate your rate',
  'بدون رسوم اشتراك': 'No subscription fees',
  'بدون التزام': 'No commitment',
  'ادفع لكل شحنة فقط': 'Pay per shipment only',
  'طلبات جاهزة للشحن': 'Orders ready to ship',
  'إصدار البوليصة': 'Issue label',
  'بوليصة جاهزة': 'Label ready',
  'خرجت للتوصيل': 'Out for delivery',
  'يصل العميل رابط التتبع تلقائياً': 'Customer gets the tracking link automatically',
  'نعمل مع أشهر شركات الشحن ومنصات التجارة الإلكترونية':
    'Working with leading carriers and e-commerce platforms',
  'شركات شحن في لوحة واحدة': 'carriers in one dashboard',
  'منصات متاجر قابلة للربط': 'store platforms to connect',
  'مدينة في حاسبة الأسعار': 'cities in the price calculator',
  'حساب واحد لكل شحناتك': 'account for all your shipments',
  'كل ما يحتاجه متجرك للشحن': 'Everything your store needs to ship',
  'أدوات مصممة للتاجر السعودي، من أول طلب إلى آخر مرتجع.':
    'Tools built for Saudi merchants, from the first order to the last return.',
  'مقارنة أسعار لحظية': 'Live rate comparison',
  'كل الشركات وأسعارها ومددها في قائمة واحدة لكل طلب.':
    'Every carrier, price and delivery time in one list per order.',
  'بوليصة بضغطة': 'One-click labels',
  'أصدر بوليصة طلب واحد أو مئة طلب دفعة واحدة وجاهزة للطباعة.':
    'Issue one label or a hundred at once, ready to print.',
  'الدفع عند الاستلام': 'Cash on delivery',
  'تحصيل المبالغ من العملاء وتحويلها لمحفظتك تلقائياً.':
    'Collect from customers and get paid into your wallet automatically.',
  'إدارة المرتجعات': 'Returns management',
  'أنشئ طلب مرتجع وجدول استلام المندوب من نفس اللوحة.':
    'Create a return and schedule the pickup from the same dashboard.',
  'تتبع بهوية متجرك': 'Branded tracking',
  'صفحة تتبع باسم متجرك ورسائل تلقائية لعميلك.':
    'A tracking page with your store name and automatic customer messages.',
  'تقارير وتحليلات': 'Reports & analytics',
  'تكلفة الشحن ونسب التوصيل وأداء كل شركة بالأرقام.':
    'Shipping cost, delivery rates and carrier performance in numbers.',
  'ابدأ الشحن في 4 خطوات': 'Start shipping in 4 steps',
  'من التسجيل إلى أول شحنة في دقائق.': 'From sign-up to your first shipment in minutes.',
  'سجّل واربط متجرك': 'Sign up & connect',
  'سلة، زد، Shopify أو غيرها، وتظهر طلباتك تلقائياً.':
    'Salla, Zid, Shopify and more. Your orders appear automatically.',
  'قارن واختر': 'Compare & choose',
  'أسعار ومدد كل الشركات أمامك، اختر الأنسب لكل طلب.':
    'Every carrier’s price and time in front of you. Pick the best for each order.',
  'أصدر البوليصة': 'Issue the label',
  'اطبعها والمندوب يستلم الشحنة من باب متجرك.': 'Print it and the courier picks up from your door.',
  'تابع وحلّل': 'Track & analyse',
  'تتبع لحظي لك ولعميلك، وتقارير تكلفة وأداء.':
    'Live tracking for you and your customer, plus cost and performance reports.',
  مربوط: 'Connected',
  'ربط ←': 'Connect →',
  'تم التوصيل': 'Delivered',
  'رابط التتبع وصل العميل': 'Tracking link sent to customer',
  'احسب سعر شحنتك الآن': 'Calculate your rate now',
  'غيّر المدينة والوزن وشاهد الأسعار تتحرك مباشرة.':
    'Change the city and weight and watch prices update live.',
  'مدينة الوجهة': 'Destination city',
  الوزن: 'Weight',
  'سجّل واشحن بهذه الأسعار': 'Sign up and ship at these rates',
  الأرخص: 'Cheapest',
  'غير متاحة حالياً': 'currently unavailable',
  'لا يدعم الدفع عند الاستلام': 'no cash on delivery',
  'التراخيص والاعتمادات': 'Licences & accreditations',
  'منصة سعودية مرخّصة، وبياناتنا الرسمية متاحة للتحقق.':
    'A licensed Saudi platform with verifiable official records.',
  'السجل التجاري': 'Commercial registration',
  'صادر من وزارة التجارة باسم المنشأة المالكة للمنصة.':
    'Issued by the Ministry of Commerce to the company that owns the platform.',
  'رقم السجل': 'CR number',
  'توثيق التجارة الإلكترونية': 'E-commerce authentication',
  'شهادة توثيق المتجر الإلكتروني من المركز السعودي للأعمال.':
    'E-store authentication certificate from the Saudi Business Center.',
  'رقم التوثيق': 'Authentication no.',
  'شهادة ضريبة القيمة المضافة': 'VAT certificate',
  'تسجيل ضريبي لدى هيئة الزكاة والضريبة والجمارك وفواتير إلكترونية متوافقة.':
    'Registered with ZATCA, with compliant e-invoices.',
  'الرقم الضريبي': 'VAT number',
  'العنوان الوطني': 'National address',
  'عنوان وطني مسجل للمنشأة لدى البريد السعودي.': 'A national address registered with Saudi Post.',
  'العنوان المختصر': 'Short address',
  'يُضاف عند الإصدار': 'Added once issued',
  'عرض تجريبي: الشعارات والأرقام تُعتمد في النسخة الرسمية بعد الحصول على الاعتمادات من الجهات المعنية.':
    'Sample display: logos and numbers are confirmed in the official version after the accreditations are obtained.',
  'باقات تناسب حجم متجرك': 'Plans for every store size',
  'ابدأ مجاناً وارتقِ عندما تكبر شحناتك.': 'Start free and upgrade as your shipments grow.',
  'الأكثر طلباً': 'Most popular',
  مجاني: 'Free',
  احترافي: 'Pro',
  مؤسسات: 'Enterprise',
  'حسب الاتفاق': 'Custom',
  'للمتاجر النامية': 'For growing stores',
  'للشركات والجملة': 'For companies & wholesale',
  'ابدأ الآن': 'Start now',
  'تواصل معنا': 'Contact us',
  'ربط متجر واحد': 'One connected store',
  'صفحة تتبع للعميل': 'Customer tracking page',
  'خصم 1 ريال على كل شحنة': 'SAR 1 off every shipment',
  'ربط عدة متاجر': 'Multiple stores',
  'دعم أولوية': 'Priority support',
  'أسعار خاصة': 'Special rates',
  'ربط API مباشر': 'Direct API',
  'مدير حساب': 'Account manager',
  'استلام يومي مجدول': 'Scheduled daily pickup',
  'أسئلة شائعة': 'FAQ',
  'كيف تعمل المنصة؟': 'How does it work?',
  'تسجّل وتربط متجرك فتظهر طلباتك تلقائياً. تختار شركة الشحن من قائمة مقارنة بالأسعار والمدد، ثم نصدر البوليصة ونرسل البيانات لشركة الشحن مباشرة.':
    'Sign up and connect your store, and your orders appear automatically. Pick a carrier from a list compared by price and time, then we issue the label and send the data straight to the carrier.',
  'كيف يُحسب سعر الشحن؟': 'How is the rate calculated?',
  'حسب الوزن ومدينة الوجهة وشركة الشحن. جرّب': 'By weight, destination city and carrier. Try the',
  'لمعرفة السعر قبل التسجيل.': 'to see the price before signing up.',
  'هل تدعمون الدفع عند الاستلام؟': 'Do you support cash on delivery?',
  'نعم مع الشركات التي توفره، وتُحوَّل المبالغ المحصّلة إلى محفظتك في المنصة.':
    'Yes, with carriers that offer it, and collected amounts go to your platform wallet.',
  'هل يوجد شحن دولي؟': 'Do you ship internationally?',
  'نبدأ داخل السعودية، والتوسع لدول الخليج ضمن المرحلة التالية.':
    'We start inside Saudi Arabia, with GCC expansion in the next phase.',
  'كيف يتابع عميلي طلبه؟': 'How does my customer track the order?',
  'يصله رابط تتبع تلقائي، أو يدخل رقم الشحنة في صفحة':
    'They get an automatic tracking link, or enter the number on the',
  'جاهز توفّر على شحناتك؟': 'Ready to save on shipping?',
  'أنشئ حسابك مجاناً وابدأ أول شحنة اليوم.': 'Create your free account and ship today.',
  'أنشئ حسابك مجاناً': 'Create a free account',
  'احسب السعر': 'Get a rate',
  'منصة سعودية تجمع شركات الشحن في مكان واحد للمتاجر الإلكترونية.':
    'A Saudi platform bringing shipping carriers together for online stores.',
  المنصة: 'Platform',
  الشركة: 'Company',
  'من نحن': 'About us',
  'كن شريكاً': 'Become a partner',
  'سياسة الخصوصية': 'Privacy policy',
  'الشروط والأحكام': 'Terms & conditions',
  '© 2026 شحنتي. جميع الحقوق محفوظة.': '© 2026 Shahnati. All rights reserved.',
  'بيانات وأسعار تجريبية لأغراض العرض': 'Sample data and prices for demo purposes',
  'نرد خلال ساعات العمل': 'We reply during working hours',
  'رقم تجريبي': 'Sample number',

  // الحاسبة والتتبع
  'حاسبة أسعار الشحن': 'Shipping rate calculator',
  'أدخل بيانات شحنتك وشاهد أسعار كل الشركات فوراً.':
    'Enter your shipment details and see every carrier’s price instantly.',
  'من مدينة': 'From city',
  'إلى مدينة': 'To city',
  'الوزن (كجم)': 'Weight (kg)',
  'الأسعار المتاحة': 'Available rates',
  'أسعار تجريبية لأغراض العرض.': 'Sample prices for demo purposes.',
  'لا توجد شركة تطابق الخيارات': 'No carrier matches these options',
  'صفحة يراها العميل النهائي برابط يصله عبر الرسائل أو واتساب.':
    'The page your customer opens from the SMS or WhatsApp link.',
  'رقم التتبع، مثال SH7020413': 'Tracking number, e.g. SH7020413',
  'أدخل رقم التتبع. جرّب SH7020413': 'Enter a tracking number. Try SH7020413',
  'رقم التتبع': 'Tracking number',
  'الوصول المتوقع:': 'Expected arrival:',
  'آخر تحديث اليوم': 'Updated today',
  'تواصل مع المندوب': 'Contact the courier',
  'تم إنشاء البوليصة': 'Label created',
  'استلمها المندوب من المتجر': 'Picked up from store',
  'في مركز الفرز': 'At sorting centre',

  // الدخول والتسجيل
  'ادخل إلى لوحتك حسب نوع حسابك.': 'Sign in to your dashboard based on your account type.',
  'البريد الإلكتروني': 'Email',
  'كلمة المرور': 'Password',
  'ليس لديك حساب؟': 'No account?',
  'سجّل متجرك مجاناً': 'Register your store free',
  'حسابات تجريبية للعرض': 'Demo accounts',
  'اضغط على أي حساب لتعبئة بياناته': 'Tap an account to fill its details',
  الإدارة: 'Admin',
  تاجر: 'Merchant',
  'شركة شحن': 'Carrier',
  'أنشئ حساب متجرك': 'Create your store account',
  'مجاناً وبدون التزام. حسابات شركات الشحن والإدارة تُنشأ من الإدارة فقط.':
    'Free with no commitment. Carrier and admin accounts are created by the admin only.',
  'اسم المتجر': 'Store name',
  'رقم الجوال': 'Mobile number',
  'منصة المتجر': 'Store platform',
  '6 أحرف على الأقل': 'At least 6 characters',
  'إنشاء الحساب': 'Create account',
  'لديك حساب؟': 'Have an account?',
  'سجّل الدخول': 'Log in',
  'سجّل متجرك': 'Register your store',
  'جميع الحقول مطلوبة': 'All fields are required',
  'البريد الإلكتروني غير صحيح': 'Invalid email',
  'رقم الجوال يجب أن يبدأ بـ 05 ويتكون من 10 أرقام': 'Mobile must start with 05 and have 10 digits',
  'كلمة المرور 6 أحرف على الأقل': 'Password must be at least 6 characters',
  'هذا البريد مسجّل مسبقاً، سجّل الدخول بدلاً من ذلك':
    'This email is already registered. Log in instead.',
  'أدخل البريد الإلكتروني وكلمة المرور': 'Enter your email and password',
  'البريد الإلكتروني أو كلمة المرور غير صحيحة': 'Wrong email or password',
  'تم تسجيل الخروج': 'Logged out',
  'تم إنشاء حسابك، أهلاً بك': 'Account created, welcome!',
  'ليس لديك صلاحية لهذه الصفحة': 'You don’t have access to this page',

  // لوحة التاجر
  الطلبات: 'Orders',
  الشحنات: 'Shipments',
  المرتجعات: 'Returns',
  المحفظة: 'Wallet',
  المتاجر: 'Stores',
  'ملخص شحناتك اليوم.': 'Your shipping summary for today.',
  'اشحن الطلبات': 'Ship orders',
  'طلبات بانتظار الشحن': 'Orders awaiting shipment',
  'قيد التوصيل': 'In transit',
  'رصيد المحفظة': 'Wallet balance',
  'طلبات جديدة': 'New orders',
  'آخر الشحنات': 'Latest shipments',
  'لا توجد طلبات جديدة': 'No new orders',
  مدفوع: 'Paid',
  'عند الاستلام': 'COD',
  'حدد الطلبات ثم قارن أسعار الشحن.': 'Select orders, then compare shipping rates.',
  'كل المتاجر': 'All stores',
  'تصفية حسب المتجر': 'Filter by store',
  'رفع Excel': 'Upload Excel',
  'طلب محدد': 'selected',
  'قارن الأسعار واشحن': 'Compare rates & ship',
  'لا توجد طلبات جديدة. ستظهر هنا تلقائياً عند وصولها من متجرك.':
    'No new orders. They will appear here automatically from your store.',
  'العنوان ناقص': 'Incomplete address',
  'تصحيح ذكي': 'Smart fix',
  'بانتظار تأكيد العميل': 'Awaiting customer confirmation',
  'اسم الحي غير موجود': 'District missing',
  'العنوان المختصر (الوطني) غير موجود': 'National short address missing',
  'رقم الجوال غير صحيح': 'Invalid mobile number',
  'كل شحناتك من كل الشركات في مكان واحد.': 'All your shipments from every carrier in one place.',
  'طباعة بوالص اليوم': 'Print today’s labels',
  'ابحث برقم التتبع أو اسم العميل': 'Search by tracking number or customer',
  البوليصة: 'Label',
  'رسالة العميل': 'Customer message',
  'إنشاء مرتجع': 'Create return',
  مرتجع: 'Returned',
  'لا توجد شحنات مطابقة': 'No matching shipments',
  'لا توجد مرتجعات': 'No returns',
  'أنشئ المرتجع من صفحة الشحنات بعد التوصيل، ونجدول استلام المندوب من العميل.':
    'Create returns from the shipments page after delivery and we schedule the pickup.',
  'المتاجر المربوطة': 'Connected stores',
  'تُسحب الطلبات من متاجرك تلقائياً كل 5 دقائق.': 'Orders sync from your stores every 5 minutes.',
  'غير مربوط': 'Not connected',
  'آخر مزامنة قبل دقيقتين': 'Last sync 2 minutes ago',
  'أُنشئ طلب مرتجع وجُدول استلام المندوب': 'Return created and pickup scheduled',

  // نافذة الأسعار والبوليصة
  'اختر شركة الشحن': 'Choose a carrier',
  'يتطلب الدفع عند الاستلام': 'requires cash on delivery',
  الأنسب: 'Best match',
  الأسرع: 'Fastest',
  السعر: 'Price',
  السرعة: 'Speed',
  'نسبة نجاح التوصيل في مدينة العميل': 'Delivery success in the customer’s city',
  '«الأنسب» يختاره النموذج بموازنة: السعر': '“Best match” is chosen by the model, weighing: price',
  'بوليصة الشحن': 'Shipping label',
  الدفع: 'Payment',
  'مدفوع مسبقاً': 'Prepaid',
  'متجر ريحانة للعطور، مكة المكرمة': 'Rayhana Perfumes, Makkah',
  'طباعة / حفظ PDF بمقاس A6': 'Print / save PDF (A6)',
  'طباعة / حفظ PDF': 'Print / save PDF',
  'من نافذة الطباعة اختر «حفظ كـ PDF» أو الطابعة الحرارية مباشرة.':
    'In the print dialog choose “Save as PDF” or your thermal printer.',
  'إن لم تظهر نافذة الطباعة، افتح الموقع مباشرة في المتصفح':
    'If the print dialog doesn’t open, open the site directly in your browser',
  'لا توجد بوالص للطباعة': 'No labels to print',

  // الذكاء الاصطناعي
  'التصحيح الذكي للعنوان': 'Smart address fix',
  'العنوان الحالي': 'Current address',
  'اقتراح النموذج': 'Model suggestion',
  'تطبيق الاقتراح': 'Apply suggestion',
  'طلب تأكيد الموقع من العميل': 'Ask the customer to confirm location',
  'طلب تأكيد الموقع': 'Location request',
  'لم يجد النموذج معلومات كافية للتصحيح': 'Not enough information for the model to fix it',
  'نرسل للعميل رسالة واتساب يؤكد فيها موقعه ويرسل عنوانه الوطني.':
    'We send the customer a WhatsApp message to confirm their location and national address.',
  'في النسخة الفعلية: نموذج لغوي يقرأ العنوان المكتوب ويطابقه مع قاعدة العنوان الوطني.':
    'In production: a language model reads the address and matches it against the national address database.',
  'تعرّف النموذج على «دوار المفتاحة» كمعلم معروف داخل حي المفتاحة في أبها، وطابقه مع قاعدة العنوان الوطني.':
    'The model recognised “Al-Muftaha roundabout” as a landmark in Al-Muftaha district, Abha, and matched it with the national address database.',
  'توقع النموذج بناءً على الشركة والمدينة والعنوان':
    'Model prediction based on carrier, city and address',

  // واتساب
  'حساب أعمال موثّق': 'Verified business account',
  'في النسخة الفعلية تُرسل تلقائياً عبر WhatsApp Business API عند كل تغيير في حالة الشحنة.':
    'In production it is sent automatically via the WhatsApp Business API on every status change.',

  // رفع Excel
  'رفع الطلبات من Excel': 'Upload orders from Excel',
  'الأعمدة: العميل، الجوال، المدينة، العنوان، الوزن، الدفع عند الاستلام':
    'Columns: customer, mobile, city, address, weight, COD',
  'اختر ملف Excel أو CSV': 'Choose an Excel or CSV file',
  'أو اسحبه وأفلته هنا': 'or drag and drop it here',
  'جرّب بملف تجريبي': 'Try a sample file',
  'نسخ القالب': 'Copy template',
  العميل: 'Customer',
  المدينة: 'City',
  التحصيل: 'COD',
  العنوان: 'Address',
  ناقص: 'Incomplete',
  سليم: 'Valid',
  'كل العناوين سليمة': 'All addresses valid',
  'نُسخ القالب، الصقه في Excel أو ملف CSV': 'Template copied. Paste it into Excel or a CSV file',

  // المحفظة
  'رصيدك، وعملياتك، وتسويات الدفع عند الاستلام.': 'Your balance, transactions and COD settlements.',
  'الفاتورة الضريبية': 'Tax invoice',
  'الرصيد المتاح': 'Available balance',
  'اشحن رصيدك عبر مدى أو Apple Pay أو التحويل البنكي':
    'Top up with mada, Apple Pay or bank transfer',
  'مصروف الشحن هذا الشهر': 'Shipping spend this month',
  'تحصيلات الدفع عند الاستلام': 'COD collections',
  'سجل العمليات': 'Transactions',
  'شحن رصيد عبر مدى': 'Wallet top-up via mada',
  'شحن الرصيد': 'Top up',
  'بطاقة ائتمانية': 'Credit card',
  'محاكاة: لا يتم خصم أي مبلغ. في النسخة الفعلية يُحوَّل التاجر لبوابة دفع معتمدة.':
    'Simulation: nothing is charged. In production the merchant goes to a licensed payment gateway.',
  'تسوية الدفع عند الاستلام (3 شحنات)': 'COD settlement (3 shipments)',
  'فاتورة ضريبية مبسطة': 'Simplified tax invoice',
  البائع: 'Seller',
  الخدمة: 'Service',
  'الإجمالي قبل الضريبة': 'Subtotal',
  'ضريبة القيمة المضافة 15%': 'VAT 15%',
  'الإجمالي شامل الضريبة': 'Total incl. VAT',
  'رمز QR يحتوي بيانات الفاتورة بصيغة هيئة الزكاة والضريبة والجمارك ويُقرأ بتطبيقها. الرقم الضريبي تجريبي.':
    'The QR code holds the invoice data in ZATCA format and can be read by its app. The VAT number is a sample.',

  // الإدارة
  'أداء المنصة لآخر 30 يوماً.': 'Platform performance, last 30 days.',
  'حاسبة الأرباح': 'Profit calculator',
  'صافي هامش الربح': 'Net margin',
  'مبيعات الشحن': 'Shipping sales',
  شحنة: 'shipments',
  'نمو أسبوعي في الشحنات': 'Weekly shipment growth',
  'الشحنات الآن': 'Shipments now',
  'شحنة اليوم': 'shipments today',
  'خريطة الشحنات بين مدن المملكة': 'Map of shipments between Saudi cities',
  'المبيعات والهامش': 'Sales & margin',
  المبيعات: 'Sales',
  الهامش: 'Margin',
  'أداء شركات الشحن': 'Carrier performance',
  'نجاح التوصيل': 'Delivery success',
  'في الموعد': 'On time',
  'أرقام لوحة الإدارة عينة تجريبية للعرض.': 'Admin figures are sample data for demo.',
  الشركات: 'Carriers',
  التجار: 'Merchants',
  الأرباح: 'Profit',
  الحسابات: 'Accounts',
  البيانات: 'Data',
  'شركات الشحن والهوامش': 'Carriers & margins',
  'عدّل هامشك على كل شركة ويتغير سعر البيع للتاجر فوراً.':
    'Set your margin per carrier and the merchant price updates instantly.',
  'التكلفة المتفق عليها': 'Agreed cost',
  هامشك: 'Your margin',
  'سعر البيع للتاجر': 'Merchant price',
  'كل كجم إضافي': 'Each extra kg',
  'الحسابات والصلاحيات': 'Accounts & permissions',
  'كل حساب يرى لوحته فقط.': 'Each account sees only its own dashboard.',
  'يرى كل شيء: الشركات والهوامش والتجار': 'Sees everything: carriers, margins and merchants',
  'يرى شحناته فقط وتكلفته دون هامش المنصة':
    'Sees only its shipments and its cost, without the platform margin',
  'يرى طلباته وشحناته فقط': 'Sees only their orders and shipments',
  'حرّك المؤشرات وشاهد أرباح المنصة المتوقعة خلال سنة.':
    'Move the sliders to see the platform’s expected profit over a year.',
  'الشحنات شهرياً': 'Shipments per month',
  'متوسط هامشك على الشحنة': 'Average margin per shipment',
  'مشتركو الباقة الاحترافية': 'Pro plan subscribers',
  'النمو الشهري المتوقع': 'Expected monthly growth',
  'التكاليف التشغيلية شهرياً': 'Monthly operating costs',
  'صافي الربح في الشهر الأول': 'Net profit, first month',
  'صافي ربح السنة الأولى': 'Net profit, first year',
  'نقطة التعادل': 'Break-even',
  'خلال أكثر من سنة': 'More than a year',
  'صافي الربح شهراً بشهر': 'Net profit month by month',
  'تقديرات افتراضية للمساعدة في اتخاذ القرار، وليست وعداً بأرباح فعلية.':
    'Hypothetical estimates to support decisions, not a promise of actual profit.',
  'قاعدة البيانات': 'Database',
  'كل ما سُجّل في المنصة: الحسابات، الطلبات، الشحنات، والإعدادات.':
    'Everything recorded on the platform: accounts, orders, shipments and settings.',
  'تنزيل JSON': 'Download JSON',
  'إعادة الضبط': 'Reset',
  'اضغط مرة أخرى للتأكيد': 'Tap again to confirm',
  'البيانات محفوظة في هذا المتصفح فقط': 'Data is stored in this browser only',
  'لم يُحفظ شيء بعد، تُعرض البيانات التجريبية': 'Nothing saved yet, showing sample data',
  'لا توجد سجلات': 'No records',
  البريد: 'Email',
  الدور: 'Role',
  'شركة الشحن': 'Carrier',
  الباقة: 'Plan',
  القنوات: 'Channels',
  'شحنات / شهر': 'Shipments / month',
  'الطلبات بانتظار الشحن': 'Orders awaiting shipment',
  'رقم الطلب': 'Order no.',
  المصدر: 'Source',
  'شركات الشحن': 'Carriers',
  'سعر البيع': 'Price',
  التكلفة: 'Cost',
  مفعّلة: 'Active',
  معطّلة: 'Disabled',
  'نُسخت البيانات، الصقها في أي ملف نصي': 'Data copied. Paste it into any text file',
  'المتصفح منع النسخ، جرّب زر التنزيل': 'The browser blocked copying. Try the download button',
  'بدأ تنزيل ملف البيانات': 'Data file download started',
  'المتصفح منع النسخ': 'The browser blocked copying',

  // شركة الشحن
  'الشحنات المسندة إليكم عبر شحنتي.': 'Shipments assigned to you through Shahnati.',
  'بانتظار الاستلام': 'Awaiting pickup',
  مستحقاتكم: 'Amount due to you',
  'تحتاج إجراء': 'Needs action',
  'كل الشحنات': 'All shipments',
  'لا توجد شحنات نشطة': 'No active shipments',
  'الشحنات المسندة': 'Assigned shipments',
  'حدّثوا الحالة لتصل للتاجر والعميل فوراً.':
    'Update the status and the merchant and customer see it instantly.',
  النشطة: 'Active',
  المسلّمة: 'Delivered',
  'لا توجد شحنات في هذا التصنيف': 'No shipments in this view',
  'تظهر لكم تكلفتكم المتفق عليها فقط، ولا يظهر هامش المنصة.':
    'You see only your agreed cost, never the platform margin.',
  'من متجر ريحانة للعطور، مكة': 'From Rayhana Perfumes, Makkah',
  'وأُرسلت رسالة واتساب للعميل': 'and a WhatsApp message was sent to the customer',
};

/* =====================================================================
 * أنماط النصوص المتغيرة (أرقام وأسماء)
 * ===================================================================== */

const tr = text => EN[text] || translatePhrase(text);
const PM_AM = text => text.replace(/\s?م(?=\s|$)/, ' PM').replace(/\s?ص(?=\s|$)/, ' AM');

const PATTERNS = [
  [/^([✓⚠✨🖨⬆⏱＋−⇄←]️?)\s*(.+)$/u, (icon, rest) => icon + ' ' + tr(rest)],
  [/^([-+]?[\d.,]+) ر\.س$/, n => n + ' SAR'],
  [/^([\d.]+) كجم$/, n => n + ' kg'],
  [/^(\d+)–(\d+) (أيام|يوم)$/, (a, b) => `${a}–${b} days`],
  [/^(\d+) (نوفمبر|أكتوبر)$/, (d, m) => `${m === 'نوفمبر' ? 'Nov' : 'Oct'} ${d}`],
  [/^(\d+) سجل$/, n => n + ' records'],
  [/^(\d+) شحنة\/شهر$/, n => n + ' shipments/mo'],
  [/^(\d+) تاجر مسجل$/, n => n + ' registered merchants'],
  [/^(\d+) طلب محدد$/, n => n + ' orders selected'],
  [/^(\d+) طلب جاهز$/, n => n + ' orders ready'],
  [/^(\d+) بعنوان ناقص$/, n => n + ' with incomplete address'],
  [/^استيراد (\d+) طلب$/, n => `Import ${n} orders`],
  [/^استُوردت (\d+) طلبات$/, n => `Imported ${n} orders`],
  [/^تحديد الكل \((\d+)\)$/, n => `Select all (${n})`],
  [/^اختيار (#\d+)$/, id => 'Select ' + id],
  [/^شحنة (SH\d+)$/, awb => 'Shipment ' + awb],
  [/^ثقة (\d+)%$/, n => `Confidence ${n}%`],
  [/^الشهر (\d+)(: .+)?$/, (n, rest = '') => `Month ${n}${rest ? ': ' + tr(rest.slice(2)) : ''}`],
  [/^نجاح التوصيل (\d+)%$/, n => `Delivery success ${n}%`],
  [/^احتمال تأخير (\d+)%$/, n => `Delay risk ${n}%`],
  [/^خلال (\d+) أيام$/, n => `Within ${n} days`],
  [/^(.+) (\d+)%$/, (label, n) => `${tr(label)} ${n}%`],
  [/^هامش (.+)$/, name => tr(name) + ' margin'],
  [/^تفعيل (.+)$/, name => 'Enable ' + tr(name)],
  [/^لوحة (.+)$/, name => tr(name) + ' dashboard'],
  [/^ربط (.+)$/, name => 'Connect ' + tr(name)],
  [/^عبر (.+)$/, name => 'via ' + tr(name)],
  [/^مرحباً (.+)$/, name => 'Welcome, ' + tr(name)],
  [/^أهلاً، (.+)$/, name => 'Welcome, ' + tr(name)],
  [/^ادفع (.+)$/, amount => 'Pay ' + tr(amount)],
  [/^تحصيل (.+)$/, amount => 'Collect ' + tr(amount)],
  [/^تحديث: (.+)$/, status => 'Update: ' + tr(status)],
  [/^إصدار (\d+) بوالص مع (.+)$/, (n, c) => `Issue ${n} labels with ${tr(c)}`],
  [/^إصدار البوليصة مع (.+)$/, c => 'Issue label with ' + tr(c)],
  [
    /^صدرت (\d+) بوليصة وأُرسلت البيانات إلى (.+)$/,
    (n, c) => `${n} labels issued and sent to ${tr(c)}`,
  ],
  [/^صدرت البوليصة (.+)$/, awb => 'Label issued ' + awb],
  [/^أُضيف (.+) إلى محفظتك$/, amount => `${tr(amount)} added to your wallet`],
  [/^صُحّح العنوان (.+)$/, id => 'Address fixed ' + id],
  [/^تم ربط (.+) وسُحبت طلباته$/, name => `${tr(name)} connected and orders synced`],
  [/^أفضل الأسعار لطلب (.+)$/, id => 'Best rates for order ' + id],
  [/^لم نجد شحنة بالرقم (.+)$/, n => 'No shipment found with number ' + n],
  [
    /^آخر حفظ: (.+)$/,
    date => 'Last saved: ' + PM_AM(date.replace(/\u200f/g, '').replace('،', ',')),
  ],
  [/^([\d.,]+) ر\.س \/ شهرياً$/, n => `${n} SAR / month`],
  [/^تُدفع سنوياً ([\d.,]+) ر\.س$/, n => `Billed yearly: ${n} SAR`],
  [/^(SH\d+): (.+)$/, (awb, status) => `${awb}: ${tr(status)}`],
  [
    /^([\d,]+) شحنة × (.+) \+ ([\d,]+) مشترك × (\d+) ر\.س − (.+) تكاليف$/,
    (n, margin, subs, price, costs) =>
      `${n} shipments × ${tr(margin)} + ${subs} subscribers × ${price} SAR − ${tr(costs)} costs`,
  ],
  [/^(\d\d?:\d\d) ([مص])(.*)$/, (t, p, rest) => `${t} ${p === 'م' ? 'PM' : 'AM'}${rest}`],
  [/^إلى:$/, () => 'To:'],
  [/^رقم الفاتورة: (.+)$/, n => 'Invoice no.: ' + n],
  [
    /^(\d+) من الطلبات المحددة عنوانها ناقص، وقد تتأخر أو يفشل توصيلها\. صحّحها من صفحة الطلبات أولاً\.$/,
    n =>
      `${n} of the selected orders have an incomplete address and may be delayed or fail. Fix them on the orders page first.`,
  ],
  [
    /^صفحة «(.+)» تتطلب تسجيل الدخول بحساب (.+)\.$/,
    (page, role) => `“${tr(page)}” requires logging in with a ${tr(role)} account.`,
  ],
  [/^شحنة (SH\d+) · (.+)$/, (awb, c) => `Shipment ${awb} · ${tr(c)}`],
  [/^(.+) (SH\d+) \(بعد رسوم 1%\)$/, (_label, awb) => `COD collection ${awb} (after 1% fee)`],
];

function translatePhrase(text) {
  if (EN[text]) return EN[text];
  for (const [pattern, build] of PATTERNS) {
    const match = text.match(pattern);
    if (match) return build(...match.slice(1));
  }
  return text;
}

/** ترجمة نص كامل: يُقسم عند « · » ويُترجم كل جزء */
function translateText(text) {
  const trimmed = text.trim();
  if (!/[\u0600-\u06FF]/.test(trimmed)) return text;
  const translated = trimmed
    .replace(/\s+/g, ' ') // النص في HTML قد يمتد على عدة أسطر
    .split(/(\s*·\s*)/)
    .map(part => (part.includes('·') ? part : translatePhrase(part.trim())))
    .join('');
  return text.replace(trimmed, translated);
}

const TRANSLATED_ATTRIBUTES = ['placeholder', 'aria-label', 'title', 'alt'];

/** رسائل العملاء تبقى بالعربية لأنها تصل العميل بلغته */
const KEEP_ARABIC = '.wa-msg, script, style';

function translateNode(root) {
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement?.closest(KEEP_ARABIC)) return;
    const value = translateText(root.nodeValue);
    if (value !== root.nodeValue) root.nodeValue = value;
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE || root.closest(KEEP_ARABIC)) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement.closest(KEEP_ARABIC)) continue;
    const value = translateText(node.nodeValue);
    if (value !== node.nodeValue) node.nodeValue = value;
  }
  [root, ...root.querySelectorAll('*')].forEach(el =>
    TRANSLATED_ATTRIBUTES.forEach(attribute => {
      const value = el.getAttribute(attribute);
      if (value && /[\u0600-\u06FF]/.test(value)) el.setAttribute(attribute, translateText(value));
    })
  );
}

/** تفعيل الإنجليزية: الاتجاه، ثم ترجمة الصفحة ومراقبة أي محتوى جديد */
function applyLanguage() {
  if (currentLanguage !== 'en') return;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.title = 'Shahnati – Prototype';
  translateNode(document.body);

  new MutationObserver(mutations =>
    mutations.forEach(mutation => {
      if (mutation.type === 'characterData') translateNode(mutation.target);
      mutation.addedNodes.forEach(translateNode);
    })
  ).observe(document.body, { childList: true, subtree: true, characterData: true });
}
