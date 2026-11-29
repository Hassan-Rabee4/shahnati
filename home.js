/**
 * شحنتي — نموذج أولي
 * home.js: التفاعل في الصفحة الرئيسية:
 *   - نافذة المنتج المتحركة في الأعلى
 *   - خطوات العمل التفاعلية
 *   - حاسبة الأسعار المباشرة
 *   - الباقات (شهري / سنوي)
 *   - الحركة عند التمرير، وزر التواصل العائم
 *
 * كل الحركات تتوقف إذا فعّل المستخدم «تقليل الحركة» في جهازه.
 */

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isHomeVisible = () => document.body.classList.contains('home');

const homeState = {
  initialized: false,
  heroOrderIndex: 1,
  heroTouched: false, // يتوقف التشغيل التلقائي بعد أول تفاعل من الزائر
  heroAwb: 7020501,
  heroStatus: 3,
  stepIndex: 0,
  stepTimer: 0,
  billing: 'monthly',
  calcCity: 'جدة',
  calcCod: false,
};

/* =====================================================================
 * نافذة المنتج في الأعلى
 * ===================================================================== */

const HERO_ORDERS = [
  { id: '#10482', city: 'الرياض', weight: 1, cod: 0 },
  { id: '#10483', city: 'جدة', weight: 2.5, cod: 240 },
  { id: '#10484', city: 'أبها', weight: 1.5, cod: 0 },
  { id: '#10485', city: 'مكة', fullCity: 'مكة المكرمة', weight: 3, cod: 410 },
];

function renderHeroWindow() {
  const order = HERO_ORDERS[homeState.heroOrderIndex];

  const bestOffers = CARRIERS.filter(c => c.active && (!order.cod || c.supportsCod))
    .map(carrier => ({
      carrier,
      price: quotePrice(carrier, { weight: order.weight, city: order.fullCity || order.city }).sell,
    }))
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);

  const ordersList = HERO_ORDERS.map(
    (item, i) => `
      <button class="ord ${i === homeState.heroOrderIndex ? 'on' : ''}" data-hero-order="${i}">
        <span class="ck"></span>${item.id} · ${item.city}<small>${item.weight} كجم</small>
      </button>`
  ).join('');

  const offersList = bestOffers
    .map(
      ({ carrier, price }, i) => `
      <div class="mo ${i === 0 ? 'on' : ''}">
        ${carrierLogo(carrier)}
        <span>${carrier.name}<small>${carrier.minDays}–${carrier.maxDays} أيام</small></span>
        <b>${formatSar(price)}</b>
      </div>`
    )
    .join('');

  $('#hwin').innerHTML = `
    <div class="wl"><h4>طلبات جاهزة للشحن</h4>${ordersList}</div>
    <div class="wr">
      <h4>أفضل الأسعار لطلب ${order.id}</h4>
      ${offersList}
      <button class="mbtn" id="hIssue">إصدار البوليصة</button>
    </div>`;
}

function renderHeroStatus() {
  $('#heroSt').textContent = STATUS_STEPS[homeState.heroStatus];
  $('#heroBar').innerHTML = STATUS_STEPS.map(
    (_step, i) => `<i class="${i <= homeState.heroStatus ? 'd' : ''}"></i>`
  ).join('');
}

function issueHeroLabel() {
  homeState.heroTouched = true;
  const awb = 'SH' + ++homeState.heroAwb;
  $('#heroAwb').textContent = awb;
  $('#heroBc').innerHTML = barcode(awb);

  // إعادة تشغيل حركة "النبضة" على بطاقة البوليصة
  const card = document.querySelector('.fl2');
  card.classList.remove('bump');
  void card.offsetWidth;
  card.classList.add('bump');

  homeState.heroStatus = 0;
  renderHeroStatus();
  toast('صدرت البوليصة ' + awb);
}

/* =====================================================================
 * خطوات العمل التفاعلية
 * ===================================================================== */

const HOW_STEPS = [
  { title: 'سجّل واربط متجرك', text: 'سلة، زد، Shopify أو غيرها، وتظهر طلباتك تلقائياً.' },
  { title: 'قارن واختر', text: 'أسعار ومدد كل الشركات أمامك، اختر الأنسب لكل طلب.' },
  { title: 'أصدر البوليصة', text: 'اطبعها والمندوب يستلم الشحنة من باب متجرك.' },
  { title: 'تابع وحلّل', text: 'تتبع لحظي لك ولعميلك، وتقارير تكلفة وأداء.' },
];
const STEP_DURATION = 4500;

/** الصورة التوضيحية لكل خطوة */
function stepVisual(index) {
  switch (index) {
    case 0:
      return ['سلة', 'زد', 'Shopify', 'WooCommerce']
        .map(
          (name, i) => `
          <div class="vc">
            <img src="${LOGOS[name]}" alt="${name}"><b>${name}</b>
            <span class="ok">${i < 3 ? '✓ مربوط' : 'ربط ←'}</span>
          </div>`
        )
        .join('');

    case 1:
      return CARRIERS.filter(c => c.active)
        .map(carrier => ({
          carrier,
          price: quotePrice(carrier, { weight: 2.5, city: 'جدة' }).sell,
        }))
        .sort((a, b) => a.price - b.price)
        .slice(0, 4)
        .map(
          ({ carrier, price }, i) => `
            <div class="vc" ${i === 0 ? 'style="outline:2px solid #0e9f6e"' : ''}>
              ${carrierLogo(carrier)}<b>${carrier.name}</b><b class="p">${formatSar(price)}</b>
            </div>`
        )
        .join('');

    case 2:
      return `
        <div class="label" style="width:100%;animation:mup .5s both">
          <div class="lh"><span>شحنتي</span>${carrierLogo(findCarrier('smsa'))}</div>
          ${barcode('SH7020502')}
          <div class="awb">SH7020502</div>
          <dl><dt>إلى</dt><dd>فهد القحطاني، جدة</dd><dt>الوزن</dt><dd>2.5 كجم</dd></dl>
        </div>`;

    default: {
      const bars = [38, 55, 47, 70, 62, 84, 76]
        .map((height, i) => `<i style="height:${height}%;animation-delay:${i * 0.06}s"></i>`)
        .join('');
      return `
        <div class="vbars">${bars}</div>
        <div class="vc"><b>تم التوصيل</b><span class="ok">✓ رابط التتبع وصل العميل</span></div>`;
    }
  }
}

function renderSteps() {
  $('#stabs').innerHTML = HOW_STEPS.map(
    (step, i) => `
      <button class="stb" role="tab" data-step="${i}" aria-selected="${i === homeState.stepIndex}">
        <i>${i + 1}</i><b>${step.title}</b><span>${step.text}</span><u></u>
      </button>`
  ).join('');
  $('#sviz').innerHTML = `<div class="vz">${stepVisual(homeState.stepIndex)}</div>`;

  // التقدم التلقائي للخطوة التالية
  clearTimeout(homeState.stepTimer);
  if (!REDUCED_MOTION) {
    homeState.stepTimer = setTimeout(() => {
      if (!isHomeVisible()) return;
      homeState.stepIndex = (homeState.stepIndex + 1) % HOW_STEPS.length;
      renderSteps();
    }, STEP_DURATION);
  }
}

/* =====================================================================
 * حاسبة الأسعار المباشرة
 * الصفوف تُنشأ مرة واحدة ثم تُحدَّث، حتى تتحرك الأشرطة بسلاسة بدل أن تُعاد رسمها.
 * ===================================================================== */

const CALC_CITIES = ['الرياض', 'جدة', 'مكة المكرمة', 'الدمام', 'المدينة المنورة', 'أبها', 'تبوك'];

function initLiveCalculator() {
  $('#hcity').innerHTML = CALC_CITIES.map(
    city =>
      `<button role="radio" data-calc-city="${city}" aria-checked="${city === homeState.calcCity}">${city}</button>`
  ).join('');

  $('#lcout').innerHTML = CARRIERS.map(
    carrier => `
      <div class="lrow" data-carrier="${carrier.id}">
        ${carrierLogo(carrier)}
        <div>
          <b>${carrier.name}</b>
          <small>${carrier.minDays}–${carrier.maxDays} أيام<span class="bt"></span></small>
        </div>
        <span class="pp">—</span>
        <div class="bw"><i></i></div>
      </div>`
  ).join('');

  $('#hw').addEventListener('input', updateLiveCalculator);
}

function updateLiveCalculator() {
  const weight = Number($('#hw').value);
  $('#hwv').textContent = weight + ' كجم';

  const results = CARRIERS.map(carrier => ({
    carrier,
    available: carrier.active && (!homeState.calcCod || carrier.supportsCod),
    price: quotePrice(carrier, { weight, city: homeState.calcCity }).sell,
  }));
  const ranked = results.filter(r => r.available).sort((a, b) => a.price - b.price);
  const maxPrice = Math.max(...results.map(r => r.price));

  results.forEach(result => {
    const row = document.querySelector(`.lrow[data-carrier="${result.carrier.id}"]`);
    const rank = ranked.indexOf(result);

    row.style.order = result.available ? rank : 99; // الترتيب بالسعر عبر CSS order
    row.classList.toggle('no', !result.available);
    row.classList.toggle('best', rank === 0);
    row.querySelector('.pp').textContent = formatSar(result.price);
    row.querySelector('.bw i').style.width = (result.price / maxPrice) * 100 + '%';

    let badge = '';
    if (rank === 0) badge = ' · الأرخص';
    else if (!result.carrier.active) badge = ' · غير متاحة حالياً';
    else if (!result.available) badge = ' · لا يدعم الدفع عند الاستلام';
    row.querySelector('.bt').textContent = badge;
  });

  document
    .querySelectorAll('#hcity button')
    .forEach(button =>
      button.setAttribute('aria-checked', button.dataset.calcCity === homeState.calcCity)
    );
  $('#hcod').setAttribute('aria-checked', homeState.calcCod);
}

/* =====================================================================
 * الباقات
 * ===================================================================== */

function renderPlans() {
  const yearly = homeState.billing === 'yearly';

  document
    .querySelectorAll('#bill button')
    .forEach(button =>
      button.setAttribute('aria-pressed', button.dataset.billing === homeState.billing)
    );

  $('#homePlans').innerHTML = PLANS.map(plan => {
    const price = yearly && plan.yearlyPrice ? plan.yearlyPrice : plan.price;
    const note = yearly && plan.yearlyNote ? plan.yearlyNote : plan.note;
    return `
      <div class="plan ${plan.highlighted ? 'hl' : ''}">
        ${plan.highlighted ? '<span class="tg">الأكثر طلباً</span>' : ''}
        <h3>${plan.name}</h3>
        <div class="pr">${price}</div>
        <span class="note">${note}</span>
        <ul>${plan.features.map(feature => `<li>${feature}</li>`).join('')}</ul>
        <a class="btn ${plan.highlighted ? 'lime' : 'pri'}" href="#register">${plan.cta || 'ابدأ الآن'}</a>
      </div>`;
  }).join('');
}

/* =====================================================================
 * الحركة عند التمرير والعدادات
 * ===================================================================== */

const REVEAL_TARGETS = ['.sh', '.fc', '.plan', '.lc', '.ac', 'details', '.stepsI', '.lcalc', '.cta']
  .map(selector => '#v-home ' + selector)
  .join(',');

/** عدّ رقم من صفر حتى قيمته خلال 0.9 ثانية */
function countUp(element) {
  const target = Number(element.dataset.count);
  if (REDUCED_MOTION) {
    element.textContent = target;
    return;
  }
  const start = performance.now();
  const frame = now => {
    const progress = Math.min(1, (now - start) / 900);
    element.textContent = Math.round(target * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const revealObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        entries =>
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
            if (entry.target.dataset.count) countUp(entry.target);
          }),
        { threshold: 0.15 }
      )
    : null;

function observeReveal() {
  const counters = document.querySelectorAll('[data-count]');

  if (!revealObserver) {
    counters.forEach(counter => (counter.textContent = counter.dataset.count));
    return;
  }

  document.querySelectorAll(REVEAL_TARGETS).forEach(element => {
    if (element.classList.contains('rv')) return;
    element.classList.add('rv');
    revealObserver.observe(element);
  });

  counters.forEach(counter => {
    counter.textContent = '0';
    revealObserver.observe(counter);
  });
}

/* =====================================================================
 * التهيئة والأحداث (مرة واحدة)
 * ===================================================================== */

function startAutoplay() {
  if (REDUCED_MOTION) return;

  // تنقل نافذة المنتج بين الطلبات
  setInterval(() => {
    if (!isHomeVisible() || homeState.heroTouched) return;
    homeState.heroOrderIndex = (homeState.heroOrderIndex + 1) % HERO_ORDERS.length;
    renderHeroWindow();
  }, 3400);

  // تقدم حالة بطاقة التتبع العائمة
  setInterval(() => {
    if (!isHomeVisible()) return;
    homeState.heroStatus = homeState.heroStatus >= DELIVERED ? 1 : homeState.heroStatus + 1;
    renderHeroStatus();
  }, 2600);
}

/** ميلان خفيف لنافذة المنتج مع حركة الماوس (على الكمبيوتر فقط) */
function enableHeroTilt() {
  if (REDUCED_MOTION || !matchMedia('(pointer: fine)').matches) return;
  const stage = document.querySelector('.stage');
  const windowEl = document.querySelector('.win');

  stage.addEventListener('mousemove', event => {
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    windowEl.style.transform = `perspective(1400px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
  });
  stage.addEventListener('mouseleave', () => (windowEl.style.transform = ''));
}

/** إضاءة بطاقات المزايا تحت مؤشر الماوس */
function enableCardSpotlight() {
  document.addEventListener('mousemove', event => {
    const card = event.target.closest && event.target.closest('.fc');
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', event.clientX - box.left + 'px');
    card.style.setProperty('--y', event.clientY - box.top + 'px');
  });
}

function handleHomeClick(event) {
  const target = event.target.closest(
    '[data-hero-order], #hIssue, [data-step], [data-calc-city], #hcod, [data-billing], #fabb'
  );
  if (!target) return;

  if (target.dataset.heroOrder) {
    homeState.heroTouched = true;
    homeState.heroOrderIndex = Number(target.dataset.heroOrder);
    renderHeroWindow();
  } else if (target.id === 'hIssue') {
    issueHeroLabel();
  } else if (target.dataset.step) {
    homeState.stepIndex = Number(target.dataset.step);
    renderSteps();
  } else if (target.dataset.calcCity) {
    homeState.calcCity = target.dataset.calcCity;
    updateLiveCalculator();
  } else if (target.id === 'hcod') {
    homeState.calcCod = !homeState.calcCod;
    updateLiveCalculator();
  } else if (target.dataset.billing) {
    homeState.billing = target.dataset.billing;
    renderPlans();
    observeReveal();
  } else if (target.id === 'fabb') {
    const card = $('#fabc');
    card.hidden = !card.hidden;
    target.setAttribute('aria-expanded', !card.hidden);
  }
}

function initHomeInteractions() {
  if (homeState.initialized) return;
  homeState.initialized = true;

  initLiveCalculator();
  startAutoplay();
  enableHeroTilt();
  enableCardSpotlight();
  document.addEventListener('click', handleHomeClick);
  addEventListener(
    'scroll',
    () => document.querySelector('header').classList.toggle('sc', scrollY > 8),
    { passive: true }
  );
}

/** يُستدعى من الموجّه في كل مرة تُفتح فيها الصفحة الرئيسية */
function renderHome() {
  renderHomeContent();
  initHomeInteractions();
  renderHeroWindow();
  renderHeroStatus();
  renderSteps();
  updateLiveCalculator();
  renderPlans();
  observeReveal();
}
