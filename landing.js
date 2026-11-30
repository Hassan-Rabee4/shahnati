/**
 * شحنتي — نموذج أولي
 * landing.js: إضافات الصفحة التعريفية:
 *   - «اسأل AI»: مساعد يجيب عن الأسئلة الشائعة فوراً (قواعد كلمات مفتاحية)
 *   - «احجز عرضاً توضيحياً»: نموذج طلب عرض
 *   - شريط «معتمد من» تحت الواجهة، وروابط التمرير في القائمة
 *
 * في النسخة الفعلية يُربط المساعد بنموذج لغوي (LLM) مع قاعدة معرفة المنصة.
 */

const AI_ANSWERS = [
  {
    keys: ['سعر', 'أسعار', 'كم', 'تكلفة', 'رخيص'],
    answer: () => {
      const cheapest = Math.min(...CARRIERS.filter(c => c.active).map(c => c.cost + c.margin));
      return `أسعار الشحن داخل المملكة تبدأ من <b>${formatSar(cheapest)}</b> للشحنة حتى 1 كجم، وتختلف حسب الشركة والمدينة والوزن. جرّب <a href="#calc">حاسبة الأسعار</a> لترى كل الشركات مرتبة.`;
    },
  },
  {
    keys: ['ربط', 'سلة', 'زد', 'شوبيفاي', 'shopify', 'متجر', 'ووكومرس'],
    answer: () =>
      'تربط متجرك بضغطة من «قنوات البيع» في لوحتك: سلة، زد، Shopify، WooCommerce، ترينديول، أوبن كارت، أو عبر API. بعد الربط تصلك الطلبات تلقائياً.',
  },
  {
    keys: ['استلام', 'كاش', 'cod', 'تحصيل', 'نقد'],
    answer: () =>
      'نعم، ندعم الدفع عند الاستلام مع أغلب الشركات. تحصّل الشركة المبلغ من عميلك ويُحوَّل إلى محفظتك في شحنتي برسوم تحصيل 1% فقط.',
  },
  {
    keys: ['تتبع', 'وين', 'أين', 'شحنتي'],
    answer: () =>
      'يصل عميلك رابط تتبع برسالة واتساب عند كل تغيير في حالة الشحنة. ويمكنك التتبع من <a href="#track">صفحة التتبع</a> برقم الشحنة.',
  },
  {
    keys: ['مرتجع', 'ارجاع', 'إرجاع', 'استرجاع'],
    answer: () => 'تنشئ المرتجع بضغطة من جدول الشحنات، ويُجدول استلام المندوب من عميلك تلقائياً.',
  },
  {
    keys: ['اشتراك', 'باقة', 'باقات', 'مجاني', 'رسوم'],
    answer: () =>
      'التسجيل مجاني وبدون رسوم اشتراك، تدفع لكل شحنة فقط. والباقة الاحترافية بـ 99 ر.س شهرياً تعطيك خصم ريال على كل شحنة وربط عدة متاجر.',
  },
  {
    keys: ['شركات', 'شركة', 'سمسا', 'أرامكس', 'ارامكس', 'ناقل'],
    answer: () =>
      `نعمل مع ${CARRIERS.map(c => c.name).join('، ')}. والذكاء الاصطناعي يقترح الأنسب لكل طلب حسب السعر وسرعة التوصيل ونسبة النجاح.`,
  },
  {
    keys: ['تسجيل', 'حساب', 'أبدأ', 'ابدا', 'ابدأ', 'اشترك'],
    answer: () =>
      'أنشئ حسابك في دقيقة من <a href="#register">صفحة التسجيل</a>: الاسم والبريد والجوال، ثم تؤكد بريدك برمز يصلك، وتبدأ الشحن مباشرة.',
  },
];

const AI_SUGGESTIONS = [
  'كم أسعار الشحن؟',
  'كيف أربط متجر سلة؟',
  'هل يوجد دفع عند الاستلام؟',
  'هل يوجد اشتراك؟',
];
const AI_FALLBACK =
  'سؤال جميل! لم أجد إجابة دقيقة له، يسعد فريقنا بمساعدتك عبر <a href="https://wa.me/966500000000" target="_blank" rel="noopener">واتساب</a>، أو <button class="linkbtn" data-book-demo>احجز عرضاً توضيحياً</button>.';

const aiState = { started: false };

function aiMessage(html, from) {
  const body = $('#aiBody');
  body.insertAdjacentHTML('beforeend', `<div class="aic-msg ${from}">${html}</div>`);
  body.scrollTop = body.scrollHeight;
}

function openAi() {
  const card = $('#fabc');
  card.hidden = false;
  $('#fabb').setAttribute('aria-expanded', 'true');
  if (!aiState.started) {
    aiState.started = true;
    aiMessage(
      'أهلاً بك 👋 أنا مساعد شحنتي. اسألني عن الأسعار، ربط المتجر، الدفع عند الاستلام، أو أي شيء عن الشحن.',
      'bot'
    );
    $('#aiSugg').innerHTML = AI_SUGGESTIONS.map(q => `<button data-ai-q="${q}">${q}</button>`).join(
      ''
    );
  }
  $('#aiInput').focus();
}

function closeAi() {
  $('#fabc').hidden = true;
  $('#fabb').setAttribute('aria-expanded', 'false');
}

function askAi(question) {
  aiMessage(escapeHtml(question), 'me');
  $('#aiSugg').innerHTML = '';
  const typing = '<span class="typing"><i></i><i></i><i></i></span>';
  aiMessage(typing, 'bot');
  const normalized = question.toLowerCase();
  const match = AI_ANSWERS.find(item => item.keys.some(key => normalized.includes(key)));
  setTimeout(() => {
    $('#aiBody .aic-msg:last-child').innerHTML = match ? match.answer() : AI_FALLBACK;
  }, 700);
}

/* =====================================================================
 * طلب عرض توضيحي
 * ===================================================================== */

function showDemoRequest() {
  closeAi();
  const days = Array.from({ length: 5 }, (_, i) => isoDaysAgo(-(i + 1)));
  $('#mbody').innerHTML = `
    <div class="ch"><h2>احجز عرضاً توضيحياً</h2><button class="x" data-close aria-label="إغلاق">✕</button></div>
    <p class="note" style="margin:0 0 14px">جلسة مجانية 30 دقيقة يعرض فيها فريقنا المنصة على بيانات متجرك.</p>
    <form id="demoForm" novalidate>
      <div class="frow">
        <label class="fl">الاسم<input name="name" autocomplete="name"></label>
        <label class="fl">اسم المتجر<input name="store"></label>
      </div>
      <div class="frow">
        <label class="fl">البريد الإلكتروني<input name="email" type="email" dir="ltr"></label>
        <label class="fl">رقم الجوال<input name="phone" type="tel" dir="ltr" placeholder="05XXXXXXXX"></label>
      </div>
      <span class="lab">اليوم المناسب</span>
      <div class="slots">${days.map((d, i) => `<button type="button" class="slot ${i ? '' : 'on'}" data-demo-day="${d}">${formatDate(d)}</button>`).join('')}</div>
      <p class="ferr" id="demoError" role="alert"></p>
      <button class="pri big" type="submit">تأكيد الحجز</button>
    </form>`;
  openModal();
}

function handleDemoForm(form) {
  const data = Object.fromEntries(new FormData(form));
  const error = !data.name.trim()
    ? 'أدخل اسمك'
    : !EMAIL_PATTERN.test(data.email.trim())
      ? 'أدخل بريداً إلكترونياً صحيحاً'
      : !/^05\d{8}$/.test(data.phone.replace(/\s/g, ''))
        ? 'رقم الجوال يبدأ بـ 05 ومكوّن من 10 أرقام'
        : '';
  if (error) return ($('#demoError').textContent = error);
  const day = form.querySelector('.slot.on').dataset.demoDay;
  closeModal();
  toast(
    `شكراً ${data.name.trim()}! حجزنا لك عرضاً يوم ${formatDate(day)} وسنتواصل معك على ${data.phone}`
  );
}

/* =====================================================================
 * شريط «معتمد من»
 * ===================================================================== */

function renderTrustLogos() {
  $('#trustLogos').innerHTML = ACCREDITATIONS.map(
    a => `<img src="${a.src}" alt="${a.name}" title="${a.name}" loading="lazy">`
  ).join('');
}

/* =====================================================================
 * الأحداث
 * ===================================================================== */

document.addEventListener('click', event => {
  const target = event.target.closest(
    '[data-open-ai], #fabb, #aiClose, [data-ai-q], [data-book-demo], [data-demo-day], [data-scroll]'
  );
  if (!target) return;
  if (target.id === 'fabb') return $('#fabc').hidden ? openAi() : closeAi();
  if (target.hasAttribute('data-open-ai')) {
    if (!document.body.classList.contains('home')) navigate('home');
    return setTimeout(openAi, 60);
  }
  if (target.id === 'aiClose') return closeAi();
  if (target.dataset.aiQ) return askAi(target.dataset.aiQ);
  if (target.hasAttribute('data-book-demo')) return showDemoRequest();
  if (target.dataset.demoDay) {
    target.parentElement
      .querySelectorAll('.slot')
      .forEach(slot => slot.classList.toggle('on', slot === target));
    return;
  }
  if (target.dataset.scroll) {
    if (location.hash && location.hash !== '#home') navigate('home');
    setTimeout(
      () =>
        document
          .getElementById(target.dataset.scroll)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      60
    );
  }
});

document.addEventListener('submit', event => {
  if (event.target.id === 'aiForm') {
    event.preventDefault();
    const input = $('#aiInput');
    if (input.value.trim()) askAi(input.value.trim());
    input.value = '';
  } else if (event.target.id === 'demoForm') {
    event.preventDefault();
    handleDemoForm(event.target);
  }
});

renderTrustLogos();
