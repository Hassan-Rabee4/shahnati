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
  'ادعُ تاجراً واربح': 'Invite a merchant and earn',
  'ر.س': 'SAR',
  'طلبان بعنوان ناقص يحتاجان تصحيحاً': '2 orders with incomplete addresses need fixing',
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

/* =====================================================================
 * النسخة 2: صفحات الحساب الجديدة ولوحة التاجر الموسّعة والصفحة التعريفية
 * ===================================================================== */

// prettier-ignore
Object.assign(EN, {
  // الأشهر والفترات
  يوليو: 'July', أغسطس: 'August', سبتمبر: 'September', أكتوبر: 'October', نوفمبر: 'November', ديسمبر: 'December',
  'هذا الأسبوع': 'This week', 'هذا الشهر': 'This month', 'هذا النصف': 'This half', 'هذه السنة': 'This year', مخصصة: 'Custom',
  أمس: 'Yesterday', 'قبل ساعة': 'An hour ago', 'قبل 3 ساعات': '3 hours ago',
  // صفحات الحساب
  'إنشاء حساب': 'Create account', 'سجّل الدخول إلى حسابك': 'sign in to your account', أو: 'or', '، أو': ', or', و: 'and',
  'الاسم الأول': 'First name', 'اسم العائلة': 'Last name', 'اسم المتجر أو المنشأة': 'Store or business name',
  'ⓘ إن كان لديك متجر على سلة أو زد، استخدم نفس البريد لتسهيل الربط': 'ⓘ If you sell on Salla or Zid, use the same email to make connecting easier',
  'تأكيد كلمة المرور': 'Confirm password', 'رمز الدولة': 'Country code', 'متوسط الشحنات شهرياً': 'Average monthly shipments',
  'منصة متجرك': 'Your store platform', 'كيف عرفت شحنتي؟': 'How did you hear about Shahnati?', اختر: 'Select',
  'أقل من 50 شحنة': 'Under 50 shipments', 'أكثر من 1000 شحنة': 'Over 1,000 shipments',
  'بحث جوجل': 'Google search', 'سناب شات': 'Snapchat', 'إكس (تويتر)': 'X (Twitter)', إنستغرام: 'Instagram',
  'صديق أو تاجر آخر': 'A friend or another merchant', 'متجر تطبيقات سلة أو زد': 'Salla or Zid app store',
  'ليس لدي متجر إلكتروني': "I don't have an online store", 'أوافق على': 'I agree to the', 'إظهار كلمة المرور': 'Show password',
  'الاسم الأول مطلوب': 'First name is required', 'اسم العائلة مطلوب': 'Last name is required', 'اسم المتجر مطلوب': 'Store name is required',
  'كلمة المرور 8 أحرف على الأقل': 'Password must be at least 8 characters', 'رقم الجوال غير صحيح لهذه الدولة': 'Invalid mobile number for this country',
  'يجب الموافقة على الشروط والأحكام': 'You must accept the terms and conditions', 'اختر متوسط الشحنات': 'Select average shipments', 'اختر إجابة': 'Select an answer',
  'تحقق من بريدك الإلكتروني': 'Verify your email', 'إعادة تعيين كلمة المرور': 'Reset password', تأكيد: 'Confirm',
  'لم يصلك الرمز؟': "Didn't get the code?", 'تغيير البريد': 'Change email', 'وصل رمز التحقق إلى البريد التجريبي': 'The code arrived in the demo inbox',
  'أرسلنا رمز التحقق إلى بريدك': 'We sent a verification code to your email', 'تم تأكيد بريدك، أهلاً بك في شحنتي 🎉': 'Email verified, welcome to Shahnati 🎉',
  'البريد الإلكتروني أو رقم الجوال': 'Email or mobile number', تذكرني: 'Remember me', 'نسيت كلمة المرور؟': 'Forgot password?',
  'أنشئ حساباً مجاناً': 'Create a free account', 'أهلاً بعودتك! ادخل إلى لوحتك.': 'Welcome back! Sign in to your dashboard.',
  'أدخل بريدك وسنرسل لك رمزاً لإعادة تعيينها.': "Enter your email and we'll send you a reset code.", 'إرسال الرمز': 'Send code',
  'العودة لتسجيل الدخول': 'Back to sign in', متابعة: 'Continue', 'كلمة المرور الجديدة': 'New password',
  'بريد تجريبي': 'Demo inbox', 'رمز التحقق من بريدك': 'Your email verification code', 'نسخ الرمز ولصقه': 'Copy & paste the code',
  'صالح لمدة 10 دقائق. لا تشاركه مع أحد.': "Valid for 10 minutes. Don't share it with anyone.",
  'وضع العرض: الرسالة تظهر هنا بدل بريدك. لتفعيل الإرسال الحقيقي أضف مفاتيح EmailJS في config.js': 'Demo mode: the email appears here instead of your inbox. Add EmailJS keys in config.js to send real emails.',
  'قارن أسعار كل شركات الشحن في ثوانٍ': 'Compare every carrier’s price in seconds', 'بوليصة بضغطة، والمندوب يستلم من بابك': 'One-click labels, pickup from your door',
  '✨ الذكاء الاصطناعي يختار الشركة الأنسب لكل طلب': '✨ AI picks the best carrier for every order', 'في مكان واحد': 'in one place',
  // هيكل اللوحة
  'طي القائمة': 'Collapse menu', 'فتح القائمة': 'Open menu', 'شحن الحساب': 'Top up', المكافآت: 'Rewards', 'رصيد المكافآت': 'Rewards balance',
  'ادعُ تاجراً': 'Invite a merchant', الإشعارات: 'Notifications', 'تحديد الكل كمقروء': 'Mark all as read', 'تسجيل الخروج': 'Sign out',
  التقارير: 'Reports', 'قنوات البيع': 'Sales channels', 'شركاء الشحن': 'Shipping partners', المستودعات: 'Warehouses', المخزون: 'Inventory',
  المنتجات: 'Products', 'حركة المخزون': 'Stock movements', الأتمتة: 'Automation', المالية: 'Finance', الفواتير: 'Invoices',
  التحصيلات: 'COD collections', التذاكر: 'Tickets', الإعدادات: 'Settings',
  'رصيدك الحالي:': 'Your balance:', 'تحصل على 5 نقاط مع كل شحنة': 'Earn 5 points with every shipment', 'كل 10 نقاط = 1 ريال يُضاف لمحفظتك': 'Every 10 points = 1 SAR added to your wallet',
  '50 ريالاً لك ولكل تاجر تدعوه': '50 SAR for you and every merchant you invite', '50 ر.س لك و50 ر.س له': '50 SAR for you and 50 SAR for them',
  'بعد أول 10 شحنات للتاجر الذي تدعوه': 'after their first 10 shipments', 'رمز الدعوة الخاص بك': 'Your referral code', 'أو أرسل الرابط': 'Or share the link',
  'أو أدخل مبلغاً آخر': 'Or enter another amount', 'مثلاً 750': 'e.g. 750', شحن: 'Top up',
  // رئيسية التاجر
  'شحن سلس في لمحة واحدة — تابع عملياتك وأدرها بسهولة من مكان واحد.': 'Seamless shipping at a glance — track and manage everything in one place.',
  'إنشاء شحنة': 'Create shipment', 'أضف طلباً جديداً واشحنه بسرعة وكفاءة.': 'Add a new order and ship it fast.',
  'ربط متجرك': 'Connect your store', 'اربط سلة أو زد أو Shopify لتصلك الطلبات تلقائياً.': 'Connect Salla, Zid or Shopify to receive orders automatically.',
  'أسعار الشحن والعروض': 'Rates & offers', 'قارن الأسعار وابحث عن أفضل العروض.': 'Compare rates and find the best deals.',
  'ابدأ مع شحنتي': 'Get started with Shahnati', إخفاء: 'Hide', ابدأ: 'Start', 'تأكيد البريد الإلكتروني': 'Verify email',
  'ربط متجرك الإلكتروني': 'Connect your online store', 'إضافة مستودع الاستلام': 'Add a pickup warehouse', 'شحن رصيد المحفظة': 'Top up your wallet', 'إصدار أول شحنة': 'Ship your first order',
  'عرض سريع': 'Quick view', 'عرض التفاصيل ←': 'View details →', 'جميع الطلبات': 'All orders', 'قيد التنفيذ': 'Processing',
  'في انتظار الاستلام': 'Awaiting pickup', 'جاري شحنها': 'In transit', المعلقة: 'On hold', 'تم توصيلها': 'Delivered', مرتجعات: 'Returned',
  المرفوضة: 'Rejected', الملغاة: 'Cancelled',
  'الباقة الاحترافية': 'Pro plan', 'خصم ريال على كل شحنة وربط عدة متاجر': '1 SAR off every shipment and multiple stores', 'اعرف أكثر': 'Learn more',
  '✨ جديد: التصحيح الذكي': '✨ New: smart correction', 'الذكاء الاصطناعي يصحح العناوين الناقصة قبل الشحن': 'AI fixes incomplete addresses before shipping', 'جرّبه الآن': 'Try it now',
  'ادعُ تاجراً واربح 50 ر.س': 'Invite a merchant, earn 50 SAR', 'لك ولصديقك بعد أول 10 شحنات': 'For you and your friend after 10 shipments', 'رمز الدعوة': 'Referral code',
  '✨ مساعدك الذكي': '✨ Your smart assistant', 'طلبات بعنوان ناقص': 'orders with incomplete address', صحّحها: 'Fix them', 'شحنات قد تتأخر': 'shipments may be late', تابعها: 'Track them',
  شركة: 'Carrier', 'الأعلى نجاحاً في مدن عملائك هذا الشهر': "has the highest success rate in your customers' cities this month",
  'إرسال رسالة': 'Send a message', 'راسل فريق الدعم عبر واتساب.': 'Message our support team on WhatsApp.', 'تواصل معنا فوراً': 'Contact us now',
  'احجز موعداً': 'Book a meeting', 'حدد موعداً مع فريقنا للإعداد والتدريب.': 'Schedule onboarding and training with our team.',
  'احجز موعداً مع الفريق': 'Book a meeting with our team', 'جلسة 30 دقيقة عبر Google Meet لإعداد حسابك وتدريبك على المنصة.': 'A 30-minute Google Meet session to set up your account and train you.',
  الوقت: 'Time', 'تأكيد الحجز': 'Confirm booking',
  // الشحنات
  'كل طلباتك وشحناتك من كل المتاجر والشركات في جدول واحد.': 'All your orders and shipments from every store and carrier in one table.',
  'مزامنة الطلبات': 'Sync orders', 'رفع طلبات': 'Upload orders', 'أضف طلب': 'Add order', 'أضف طلباً': 'Add an order',
  'ابحث في الطلبات برقم الطلب أو العميل أو الجوال...': 'Search by order number, customer or phone...', تصفية: 'Filter', 'إظهار الأعمدة': 'Columns',
  'كل المدن': 'All cities', 'كل الشركات': 'All carriers', 'مسح الفلاتر': 'Clear filters', 'تحديد الكل': 'Select all',
  'رقم الطلب': 'Order no.', الأخطاء: 'Errors', المستودع: 'Warehouse', 'اسم العميل': 'Customer', 'عنوان العميل': 'Customer address',
  'هاتف العميل': 'Customer phone', 'العنوان المختصر': 'Short address', 'تاريخ الطلب': 'Order date', 'طريقة الدفع': 'Payment',
  'شركة الشحن': 'Carrier', إجراء: 'Action', 'لم تُشحن': 'Not shipped', 'مدفوع إلكترونياً': 'Prepaid', 'لكل صفحة': 'Per page',
  السابق: 'Previous', التالي: 'Next', 'لا توجد طلبات': 'No orders', 'مستعد لإنشاء شحنة؟': 'Ready to create a shipment?',
  محدد: 'selected', 'إلغاء التحديد': 'Clear selection', 'تصحيح العنوان': 'Fix address', 'إلغاء الطلب': 'Cancel order', 'إلغاء الشحنة': 'Cancel shipment',
  'إنشاء مرتجع': 'Create return', 'رسالة العميل': 'Customer message', البوليصة: 'Label',
  'إضافة طلب جديد': 'Add new order', 'جوال العميل': 'Customer mobile', 'العنوان (الحي، الشارع، العنوان المختصر)': 'Address (district, street, short address)',
  'الدفع عند الاستلام (ر.س)': 'Cash on delivery (SAR)', 'إضافة الطلب': 'Add order', 'سُحب طلب جديد من سلة': 'New order pulled from Salla',
  // الحاسبة
  'احسب تكلفة الشحن قبل إنشاء الطلب، مع الوزن الحجمي وتوصية الذكاء الاصطناعي.': 'Estimate shipping cost before creating an order, with volumetric weight and AI recommendation.',
  'من المستودع': 'From warehouse', 'الوزن الفعلي (كجم)': 'Actual weight (kg)', 'الأبعاد (سم): الطول × العرض × الارتفاع': 'Dimensions (cm): L × W × H',
  الطول: 'Length', العرض: 'Width', الارتفاع: 'Height', 'مبلغ الدفع عند الاستلام (0 إن كان مدفوعاً)': 'COD amount (0 if prepaid)',
  'الوزن الفعلي': 'Actual weight', 'الوزن الحجمي': 'Volumetric weight', 'الوزن المحتسب': 'Chargeable weight', 'إنشاء طلب بهذه البيانات': 'Create order with these details',
  'الوزن الحجمي = الطول × العرض × الارتفاع ÷ 5000. شركات الشحن تحاسب على الأكبر بين الوزن الفعلي والحجمي.': 'Volumetric weight = L × W × H ÷ 5000. Carriers charge the greater of actual and volumetric weight.',
  // التقارير
  'تحليل الأداء والإحصائيات.': 'Performance analytics and statistics.', 'من تاريخ': 'From', 'إلى تاريخ': 'To', الفترة: 'Period',
  'شحنة في الفترة': 'shipments in period', 'مصروف الشحن': 'Shipping spend', 'متوسط تكلفة الشحنة': 'Avg. cost per shipment',
  'نسبة التوصيل الناجح': 'Delivery success rate', 'عدد الطلبات حسب الحالة': 'Orders by status', 'عرض المزيد ←': 'View more →',
  'الشحنات شهرياً': 'Shipments per month', 'توزيع الشحنات على الشركات': 'Shipments by carrier', 'أكثر المدن': 'Top cities',
  'تحصيلات الدفع عند الاستلام في الفترة': 'COD collected in period',
  // قنوات البيع
  'اربط متجرك مع منصات التجارة الإلكترونية المدعومة.': 'Connect your store with supported e-commerce platforms.', 'كل قنوات الربط': 'All channels',
  شوبيفاي: 'Shopify', ووكومرس: 'WooCommerce', ترينديول: 'Trendyol', 'أوبن كارت': 'OpenCart', المطورون: 'Developers',
  'اربط تجارتك الإلكترونية وغير الإلكترونية بسهولة مع منصة عالمية للتجارة.': 'Connect your online and offline business with a global commerce platform.',
  'اربط متجرك في سلة مع تطبيق شحنتي من متجر تطبيقات سلة.': 'Connect your Salla store with the Shahnati app from the Salla app store.',
  'من لوحة تحكم واحدة تُدير تجارتك وتبيع وتشحن وتتابع مدفوعاتك بسهولة.': 'Manage, sell, ship and track payments from a single dashboard.',
  'كل عمل تجاري فريد من نوعه، ويمكنك ربط متجر ووكومرس بسهولة مع شحنتي.': 'Every business is unique, and you can easily connect your WooCommerce store to Shahnati.',
  'اربط متجرك على ترينديول لتصلك طلباته وتشحنها من نفس اللوحة.': 'Connect your Trendyol store to receive and ship its orders from the same dashboard.',
  'مزامنة الطلبات من متجر أوبن كارت وإنشاء الشحنات وتحديث حالتها تلقائياً.': 'Sync OpenCart orders, create shipments and update their status automatically.',
  'اربط أنظمتك مع شحنتي باستخدام واجهة برمجة التطبيقات (API) للتكاملات المخصصة.': 'Connect your systems to Shahnati via our API for custom integrations.',
  'خطوات الربط': 'How to connect', 'فصل الربط': 'Disconnect', مربوط: 'Connected', 'آخر مزامنة قبل دقيقتين': 'Last synced 2 minutes ago',
  'نسخ المفتاح': 'Copy key', 'ربط الآن': 'Connect now', 'جارٍ الربط والتحقق من الصلاحيات...': 'Connecting and verifying permissions...',
  'ادخل لوحة Shopify ← Apps': 'Open Shopify admin → Apps', 'ابحث عن «شحنتي» واضغط Install': 'Search for “Shahnati” and click Install',
  'وافق على صلاحيات قراءة الطلبات وتحديثها': 'Approve permissions to read and update orders', 'ستظهر طلباتك في شحنتي خلال دقائق': 'Your orders will appear in Shahnati within minutes',
  'ادخل لوحة سلة ← متجر التطبيقات': 'Open Salla dashboard → App store', 'ابحث عن «شحنتي» واضغط تثبيت': 'Search for “Shahnati” and click Install',
  'سجّل الدخول بحسابك في شحنتي': 'Sign in with your Shahnati account', 'فعّل المزامنة التلقائية للطلبات': 'Enable automatic order sync',
  'ادخل لوحة زد ← سوق التطبيقات': 'Open Zid dashboard → App market', 'ثبّت تطبيق «شحنتي»': 'Install the “Shahnati” app', 'اسمح بالوصول للطلبات': 'Allow access to orders',
  'اختر المستودع الافتراضي للاستلام': 'Choose the default pickup warehouse', 'ثبّت إضافة «Shahnati Shipping» من ووردبريس': 'Install the “Shahnati Shipping” plugin from WordPress',
  'من الإعدادات انسخ مفتاح API من شحنتي': 'Copy your API key from Shahnati settings', 'الصق المفتاح في إعدادات الإضافة': 'Paste the key in the plugin settings',
  'اضغط «اختبار الاتصال» ثم احفظ': 'Click “Test connection”, then save', 'من حسابك في ترينديول للبائعين افتح «التكاملات»': 'In Trendyol Seller, open “Integrations”',
  'أنشئ مفتاح API للتكامل': 'Create an integration API key', 'أدخل رقم البائع والمفتاح في شحنتي': 'Enter your seller ID and key in Shahnati', 'فعّل المزامنة': 'Enable sync',
  'حمّل إضافة شحنتي لأوبن كارت': 'Download the Shahnati OpenCart extension', 'ارفعها من Extensions ← Installer': 'Upload it from Extensions → Installer',
  'أدخل مفتاح API من الإعدادات': 'Enter the API key from settings', 'فُصل الربط': 'Disconnected',
  // شركاء الشحن
  'الشركات المتاحة لحسابك، وأداؤها، وأسعارها.': 'Carriers available to your account, their performance and rates.', 'يبدأ من': 'From',
  'مدة التوصيل': 'Delivery time', 'نجاح التوصيل': 'Delivery success', 'الوصول في الموعد': 'On-time', 'الدفع عند الاستلام': 'Cash on delivery',
  '✓ متاح': '✓ Available', 'طلب أسعار خاصة': 'Request special rates', 'غير متاحة حالياً': 'Currently unavailable',
  // المستودعات
  'عناوين استلام المندوب لشحناتك.': 'Courier pickup addresses for your shipments.', 'إضافة مستودع': 'Add warehouse', الافتراضي: 'Default',
  'تعيين كافتراضي': 'Set as default', المدينة: 'City', الحي: 'District', 'أوقات الاستلام': 'Pickup hours', 'جوال المسؤول': 'Contact mobile', حذف: 'Delete',
  'مستودع مكة الرئيسي': 'Makkah main warehouse', 'مستودع الرياض': 'Riyadh warehouse', 'يومياً 10ص – 4م': 'Daily 10 AM – 4 PM',
  'الأحد – الخميس 9ص – 1م': 'Sun – Thu 9 AM – 1 PM', 'اسم المستودع': 'Warehouse name', 'مثلاً: مستودع جدة': 'e.g. Jeddah warehouse', 'حي ...': 'District ...',
  'حفظ المستودع': 'Save warehouse', 'اسم المستودع والحي مطلوبان': 'Warehouse name and district are required', 'أُضيف المستودع': 'Warehouse added', 'حُذف المستودع': 'Warehouse deleted',
  // المخزون
  'كميات منتجاتك في كل مستودع.': 'Your product quantities in each warehouse.', 'إضافة منتج': 'Add product', منتج: 'products',
  'قطعة في المخزون': 'units in stock', 'منتجات منخفضة المخزون': 'low-stock products', 'قيمة المخزون': 'Stock value',
  'ابحث باسم المنتج أو رمزه SKU': 'Search by product name or SKU', المنتج: 'Product', السعر: 'Price', الكمية: 'Quantity', الحالة: 'Status',
  متوفر: 'In stock', إنقاص: 'Decrease', زيادة: 'Increase', 'كل دخول وخروج للمنتجات.': 'Every product in and out.', التاريخ: 'Date',
  الحركة: 'Movement', ملاحظة: 'Note', وارد: 'In', صادر: 'Out', 'توريد من المورد': 'Supplier delivery', 'تعديل يدوي': 'Manual adjustment',
  'اسم المنتج': 'Product name', 'رمز المنتج SKU': 'SKU', 'الحد الأدنى للتنبيه': 'Low-stock alert threshold', 'السعر (ر.س)': 'Price (SAR)',
  'حفظ المنتج': 'Save product', 'الاسم ورمز المنتج مطلوبان': 'Name and SKU are required', 'رمز المنتج مستخدم مسبقاً': 'SKU already in use', 'أُضيف المنتج': 'Product added',
  'طلبات سلة': 'Salla orders',
  // الأتمتة
  'دع شحنتي يعمل عنك: قواعد تنفّذ تلقائياً على كل طلب.': 'Let Shahnati work for you: rules that run automatically on every order.',
  'الأتمتة الجاهزة': 'Ready-made automations', 'قواعدك المخصصة': 'Your custom rules', 'قاعدة جديدة': 'New rule', 'قاعدة أتمتة جديدة': 'New automation rule',
  'اختيار الشركة الأنسب تلقائياً': 'Auto-select the best carrier', 'لكل طلب جديد يُحدَّد له تلقائياً الخيار الذي يوصي به الذكاء الاصطناعي.': 'Each new order is automatically assigned the AI-recommended option.',
  'إصدار البوليصة للطلبات المدفوعة': 'Auto-issue labels for prepaid orders', 'الطلبات المدفوعة إلكترونياً وعنوانها سليم تُشحن فور وصولها.': 'Prepaid orders with a valid address ship as soon as they arrive.',
  'رسائل واتساب للعميل': 'WhatsApp messages to customers', 'رسالة تلقائية عند كل تغيير في حالة الشحنة.': 'An automatic message on every shipment status change.',
  'تنبيه انخفاض المخزون': 'Low-stock alert', 'إشعار عندما تقل كمية منتج عن الحد الأدنى.': 'Get notified when a product falls below its minimum.',
  'تعليق الطلبات ذات العنوان الناقص': 'Hold orders with incomplete addresses', 'لا تُشحن حتى يُصحّح العنوان أو يؤكده العميل.': "Won't ship until the address is fixed or confirmed by the customer.",
  'تأكيد الطلب هاتفياً قبل الشحن': 'Confirm orders by phone before shipping',
  'إذا كان': 'If', يساوي: 'equals', 'من ضمن': 'is one of', 'أكبر من': 'is greater than', 'أقل من': 'is less than',
  '← استخدم شركة': '→ use carrier', '← أرسل تنبيه': '→ send alert', '← علّق الطلب': '→ hold order', 'استخدم شركة': 'Use carrier', 'أرسل تنبيه': 'Send alert', 'علّق الطلب': 'Hold order',
  'الوزن (كجم)': 'Weight (kg)', 'مبلغ الدفع عند الاستلام': 'COD amount', المتجر: 'Store', فـ: 'then', 'القيمة، مثل: أبها، تبوك': 'Value, e.g. Abha, Tabuk',
  'حفظ القاعدة': 'Save rule', 'أدخل قيمة الشرط': 'Enter a condition value', 'تنبيه للفريق': 'Team alert', 'أُضيفت القاعدة وستُطبق على الطلبات الجديدة': 'Rule added and will apply to new orders',
  // الفواتير والتحصيلات
  'فواتير ضريبية شهرية متوافقة مع هيئة الزكاة والضريبة والجمارك.': 'Monthly tax invoices compliant with ZATCA.', 'رقم الفاتورة': 'Invoice no.',
  الشهر: 'Month', 'عدد الشحنات': 'Shipments', 'الإجمالي شامل الضريبة': 'Total incl. VAT', 'الشهر الحالي': 'Current month', مدفوعة: 'Paid', عرض: 'View',
  'مبالغ الدفع عند الاستلام التي حصّلتها شركات الشحن لك.': 'Cash-on-delivery amounts collected for you by carriers.', 'إجمالي المحصّل': 'Total collected',
  'حُوّل لمحفظتك (بعد الرسوم)': 'Transferred to your wallet (after fees)', 'قيد التحويل': 'Pending transfer', 'شحنة بالدفع عند الاستلام': 'COD shipments',
  'رقم الشحنة': 'Shipment no.', العميل: 'Customer', المبلغ: 'Amount', 'رسوم التحصيل 1%': 'Collection fee 1%', الصافي: 'Net',
  'حُوّل للمحفظة': 'Transferred', 'لا توجد تحصيلات بعد': 'No collections yet',
  // التذاكر
  'تواصل مع فريق الدعم وتابع طلباتك.': 'Contact our support team and follow up on your requests.', 'تذكرة جديدة': 'New ticket', مفتوحة: 'Open', مغلقة: 'Closed',
  'تأخير شحنة': 'Shipment delay', 'شحنة مفقودة أو تالفة': 'Lost or damaged shipment', 'المالية والفواتير': 'Finance & invoices', 'ربط المتجر': 'Store connection', 'استفسار عام': 'General inquiry',
  'تأخر شحنة إلى أبها': 'Delayed shipment to Abha', 'استفسار عن الفاتورة الضريبية': 'Question about the tax invoice', الموضوع: 'Subject', التصنيف: 'Category',
  'الشحنة (اختياري)': 'Shipment (optional)', التفاصيل: 'Details', إرسال: 'Send', 'الموضوع والتفاصيل مطلوبان': 'Subject and details are required',
  'اكتب ردك...': 'Write a reply...', الرد: 'Reply', 'إغلاق التذكرة': 'Close ticket', 'هذه التذكرة مغلقة': 'This ticket is closed', أنت: 'You', 'فريق شحنتي': 'Shahnati team',
  'الشحنة متأخرة يومين عن الموعد المتوقع، أرجو المتابعة.': 'The shipment is two days late, please follow up.',
  'تواصلنا مع شركة الشحن، والشحنة في مركز الفرز وستخرج للتوصيل غداً بإذن الله.': 'We contacted the carrier; the shipment is at the sorting hub and will be out for delivery tomorrow.',
  'شكراً لتواصلك، استلمنا طلبك وسيرد عليك أحد أعضاء الفريق خلال ساعة عمل.': 'Thanks for reaching out! A team member will reply within one business hour.',
  'أُغلقت التذكرة': 'Ticket closed', 'لا توجد تذاكر': 'No tickets', الآن: 'now',
  // الإعدادات
  'بيانات حسابك، والأمان، والباقة.': 'Your account details, security and plan.', 'الملف الشخصي': 'Profile', 'اسم المتجر': 'Store name',
  '✓ مؤكد': '✓ Verified', 'حفظ التغييرات': 'Save changes', 'تغيير كلمة المرور': 'Change password', 'كلمة المرور الحالية': 'Current password',
  تغيير: 'Change', باقتك: 'Your plan', 'الترقية للاحترافية': 'Upgrade to Pro', 'حُفظت بياناتك': 'Your details were saved',
  'كلمة المرور الحالية غير صحيحة': 'Current password is incorrect', 'كلمة المرور الجديدة 8 أحرف على الأقل': 'New password must be at least 8 characters', 'تم تغيير كلمة المرور': 'Password changed',
  'أنت على الباقة الاحترافية: خصم ريال على كل شحنة وربط عدة متاجر.': "You're on the Pro plan: 1 SAR off every shipment and multiple stores.",
  'رقِّ إلى الاحترافية بـ 99 ر.س شهرياً: خصم ريال على كل شحنة، وربط عدة متاجر، وتقارير متقدمة.': 'Upgrade to Pro for 99 SAR/month: 1 SAR off every shipment, multiple stores and advanced reports.',
  'رُقّي حسابك إلى الباقة الاحترافية 🎉': 'Your account was upgraded to Pro 🎉', احترافي: 'Pro', مجاني: 'Free',
  // الصفحة التعريفية
  الحلول: 'Solutions', الأسعار: 'Pricing', الاعتمادات: 'Accreditations', '✨ اسأل AI': '✨ Ask AI', 'احجز عرضاً توضيحياً': 'Book a demo',
  'معتمد ومسجّل لدى': 'Registered & accredited with', 'مساعد شحنتي': 'Shahnati assistant', 'يجيبك فوراً عن الأسعار والربط والشحن': 'Instant answers about pricing, integrations and shipping',
  'اسأل مساعد شحنتي': 'Ask the Shahnati assistant', 'اكتب سؤالك...': 'Type your question...', سؤالك: 'Your question',
  'أهلاً بك 👋 أنا مساعد شحنتي. اسألني عن الأسعار، ربط المتجر، الدفع عند الاستلام، أو أي شيء عن الشحن.': "Hi 👋 I'm the Shahnati assistant. Ask me about pricing, store integrations, cash on delivery, or anything about shipping.",
  'كم أسعار الشحن؟': 'How much does shipping cost?', 'كيف أربط متجر سلة؟': 'How do I connect a Salla store?', 'هل يوجد دفع عند الاستلام؟': 'Do you support cash on delivery?', 'هل يوجد اشتراك؟': 'Is there a subscription?',
  'أسعار الشحن داخل المملكة تبدأ من': 'Domestic shipping starts from', 'للشحنة حتى 1 كجم، وتختلف حسب الشركة والمدينة والوزن. جرّب': 'per shipment up to 1 kg, varying by carrier, city and weight. Try the',
  'لترى كل الشركات مرتبة.': 'to see every carrier ranked.', 'سؤال جميل! لم أجد إجابة دقيقة له، يسعد فريقنا بمساعدتك عبر': "Great question! I couldn't find an exact answer; our team is happy to help via",
  واتساب: 'WhatsApp', 'جلسة مجانية 30 دقيقة يعرض فيها فريقنا المنصة على بيانات متجرك.': 'A free 30-minute session where our team demos the platform on your store data.',
  الاسم: 'Name', 'اليوم المناسب': 'Preferred day', 'أدخل اسمك': 'Enter your name', 'أدخل بريداً إلكترونياً صحيحاً': 'Enter a valid email', 'رقم الجوال يبدأ بـ 05 ومكوّن من 10 أرقام': 'Mobile must start with 05 and be 10 digits',
  'ادعُ تاجراً واربح': 'Invite a merchant and earn', 'ر.س': 'SAR', 'طلبان بعنوان ناقص يحتاجان تصحيحاً': '2 orders with incomplete addresses need fixing',
  'وزارة التجارة': 'Ministry of Commerce', 'وزارة الاتصالات وتقنية المعلومات': 'Ministry of Communications & IT', 'مجلس التجارة الإلكترونية': 'E-Commerce Council', معروف: 'Maroof', 'رؤية المملكة 2030': 'Saudi Vision 2030',
});

// prettier-ignore
const MONTHS_EN = { يناير: 'Jan', فبراير: 'Feb', مارس: 'Mar', أبريل: 'Apr', مايو: 'May', يونيو: 'Jun', يوليو: 'Jul', أغسطس: 'Aug', سبتمبر: 'Sep', أكتوبر: 'Oct', نوفمبر: 'Nov', ديسمبر: 'Dec' };
const MONTH_NAMES = Object.keys(MONTHS_EN).join('|');

// prettier-ignore
PATTERNS.splice(1, 0,
  [new RegExp(`^(\\d+) (${MONTH_NAMES})( \\d{1,2}:\\d{2})?$`), (d, m, time = '') => `${MONTHS_EN[m]} ${d}${time}`],
  [new RegExp(`^(${MONTH_NAMES}) (\\d{4})$`), (m, y) => `${EN[m]} ${y}`],
  [/^(\d+) طلب بانتظار الشحن$/, n => `${n} orders awaiting shipment`],
  [/^(\d+) رسائل$/, n => `${n} messages`],
  [/^(\d+) نقطة$/, n => `${n} points`],
  [/^(\d+) من (\d+) خطوات مكتملة$/, (a, b) => `${a} of ${b} steps completed`],
  [/^(\d+) – (\d+) شحنة$/, (a, b) => `${a} – ${b} shipments`],
  [/^تفعيل (.+) لحسابي$/, name => `Enable ${tr(name)} for my account`],
  [/^تفعيل القاعدة$/, () => 'Enable rule'],
  [/^تحديد (.+)$/, id => 'Select ' + id],
  [/^عرض (\d+) إلى (\d+) من (\d+) نتيجة$/, (a, b, c) => `Showing ${a} to ${b} of ${c} results`],
  [/^عرض (\d+)$/, n => 'Slide ' + n],
  [/^الرقم (\d+)$/, n => 'Digit ' + n],
  [/^إعادة الإرسال بعد (\d+) ث$/, n => `Resend in ${n}s`],
  [/^إعادة إرسال الرمز$/, () => 'Resend code'],
  [/^الرمز غير صحيح\. متبقي (\d+) محاولات$/, n => `Incorrect code. ${n} attempts left`],
  [/^خدمات شحن (.+) \((\d+) شحنة\)$/, (c, n) => `${tr(c)} shipping services (${n} shipments)`],
  [/^طلب (#\d+)$/, id => 'Order ' + id],
  [/^منخفض \(الحد (\d+)\)$/, n => `Low (min ${n})`],
  [/^قنوات البيع المرتبطة \((\d+)\)$/, n => `Connected channels (${n})`],
  [/^قارن الأسعار واشحن \((\d+)\)$/, n => `Compare rates & ship (${n})`],
  [/^طباعة البوالص \((\d+)\)$/, n => `Print labels (${n})`],
  [/^تحويل (.+) إلى المحفظة$/, amount => `Transfer ${tr(amount)} to wallet`],
  [/^تساوي (.+)$/, amount => `Worth ${tr(amount)}`],
  [/^إلى: (.+)$/, to => 'To: ' + tr(to)],
  [/^(.+) \(تجريبي\)$/, name => `${tr(name)} (sample)`],
  [/^مرحباً (.+)، رمز التحقق الخاص بك:$/, name => `Hi ${name}, your verification code:`],
  [/^أرسلنا رمزاً من (\d+) أرقام إلى$/, n => `We sent a ${n}-digit code to`],
  [/^صالح لمدة (\d+) دقائق$/, n => `Valid for ${n} minutes`],
  [/^قوة كلمة المرور: (.+)$/, s => 'Password strength: ' + ({ 'ضعيفة جداً': 'very weak', ضعيفة: 'weak', متوسطة: 'fair', جيدة: 'good', قوية: 'strong' }[s] || s)],
  [/^تم ربط (.+)، وستصل طلباته تلقائياً$/, name => `${tr(name)} connected; its orders will arrive automatically`],
  [/^أُضيفت تسوية الدفع عند الاستلام (.+)$/, amount => `COD settlement added ${tr(amount)}`],
  [/^مخزون «(.+)» منخفض \((\d+) قطع\)$/, (p, n) => `Low stock: “${p}” (${n} units)`],
  [/^مخزون «(.+)» وصل للحد الأدنى$/, p => `“${p}” reached its minimum stock`],
  [/^الشحنة (SH\d+) (.+)$/, (awb, status) => `Shipment ${awb} ${tr(status).toLowerCase()}`],
  [/^تم الحجز: (.+) الساعة (.+)، وأرسلنا التفاصيل لبريدك$/, (d, t) => `Booked: ${tr(d)} at ${t}. Details sent to your email`],
  [/^فُتحت التذكرة (.+)$/, id => `Ticket ${id} opened`],
  [/^رد جديد على التذكرة (.+)$/, id => `New reply on ticket ${id}`],
  [/^أرسلنا طلب أسعار خاصة مع (.+)، وسيتواصل معك فريقنا$/, c => `Special-rates request sent for ${tr(c)}; our team will contact you`],
  [/^شكراً (.+)! حجزنا لك عرضاً يوم (.+) وسنتواصل معك على (.+)$/, (n, d, p) => `Thanks ${n}! Your demo is booked for ${tr(d)}; we'll contact you at ${p}`],
  [/^محاكاة: في النسخة الفعلية يُفتح تسجيل دخول (.+) \(OAuth\) للموافقة على الربط\.$/, name => `Simulation: the live version opens ${tr(name)} sign-in (OAuth) to approve the connection.`],
  [/^من: شحنتي (.+)$/, from => 'From: Shahnati ' + from],
  [/^ربط (.+)$/, name => 'Connect ' + tr(name)],
);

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
