/**
 * شحنتي — نموذج أولي
 * analytics.js: لوحة الإدارة المتقدمة:
 *   1) خريطة السعودية الحية للشحنات
 *   2) رسم الإيرادات والهامش لآخر 30 يوماً، وأداء شركات الشحن
 *   3) حاسبة الأرباح للمستثمر
 *
 * الأرقام هنا عينة تجريبية للعرض. في النسخة الفعلية تُحسب من جدول الشحنات في قاعدة البيانات.
 */

/** تنسيق الأرقام الكبيرة بفواصل الآلاف */
const formatNumber = n => Math.round(n).toLocaleString('en-US');

/** مولد أرقام عشوائية ثابت، حتى تظهر نفس العينة في كل مرة */
function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* =====================================================================
 * عينة آخر 30 يوماً
 * ===================================================================== */

const DAILY_STATS = (() => {
  const random = seededRandom(42);
  return Array.from({ length: 30 }, (_, i) => {
    const day = new Date(2026, 9, 30 + i); // من 30 أكتوبر حتى 28 نوفمبر
    const shipments = Math.round(160 + i * 4 + random() * 60 - (day.getDay() === 5 ? 70 : 0)); // الجمعة أقل
    const revenue = shipments * (19 + random() * 3);
    return { date: day, shipments, revenue, margin: revenue * 0.19 };
  });
})();

/* =====================================================================
 * 1) خريطة السعودية
 * رسم مبسّط بإحداثيات تقريبية (خط الطول، خط العرض) — للعرض وليست خريطة جغرافية دقيقة
 * ===================================================================== */

// prettier-ignore
const KSA_OUTLINE = [
  [34.95,29.35],[36.07,29.19],[36.5,29.5],[37.5,30],[38,30.5],[37,31.5],[39.2,32.15],[40.4,31.9],[42,31.1],
  [44.7,29.2],[46.5,29.1],[47.7,28.5],[48.4,28],[49,27.2],[49.6,26.6],[50.1,26.2],[50.2,25.6],[50.6,24.8],
  [51.2,24.6],[51.6,24.2],[52.6,22.9],[55.2,22.7],[55.6,22],[55,20],[52,19],[49.1,18.6],[48.2,17.5],[47,17],
  [46.4,17.3],[45.2,17.4],[43.6,17.5],[43.2,16.7],[42.8,16.4],[42.5,17.5],[41.8,18.6],[41.2,19.6],[40.5,20.3],
  [39.6,21.4],[39.1,22.4],[38.5,23.6],[37.4,24.6],[36.6,25.6],[35.6,26.9],[35,28],[34.6,28.1],
];

// prettier-ignore
const MAP_CITIES = {
  'الرياض':          { lon: 46.7, lat: 24.7, volume: 5, hub: true },
  'جدة':             { lon: 39.2, lat: 21.5, volume: 4, hub: true, label: 'left' },
  'مكة المكرمة':     { lon: 39.8, lat: 21.4, volume: 3, label: 'below' },
  'المدينة المنورة': { lon: 39.6, lat: 24.5, volume: 3 },
  'الدمام':          { lon: 50.1, lat: 26.4, volume: 4, hub: true },
  'الطائف':          { lon: 40.4, lat: 21.3, volume: 2, label: 'right' },
  'أبها':            { lon: 42.5, lat: 18.2, volume: 2 },
  'تبوك':            { lon: 36.6, lat: 28.4, volume: 2 },
  'حائل':            { lon: 41.7, lat: 27.5, volume: 1 },
  'بريدة':           { lon: 43.98, lat: 26.33, volume: 2 },
  'جازان':           { lon: 42.6, lat: 16.9, volume: 1 },
  'نجران':           { lon: 44.1, lat: 17.5, volume: 1 },
};

// prettier-ignore
const MAP_ROUTES = [
  ['الرياض', 'جدة', 'smsa'], ['الرياض', 'الدمام', 'naqel'], ['جدة', 'المدينة المنورة', 'jt'],
  ['الرياض', 'أبها', 'aramex'], ['جدة', 'تبوك', 'smsa'], ['الدمام', 'بريدة', 'spl'],
  ['الرياض', 'حائل', 'jt'], ['جدة', 'جازان', 'aramex'], ['مكة المكرمة', 'الطائف', 'naqel'],
  ['الرياض', 'نجران', 'smsa'], ['الدمام', 'جدة', 'aramex'], ['الرياض', 'مكة المكرمة', 'jt'],
];

const MAP_SCALE = 40;
const project = ({ lon, lat }) => [(lon - 34.3) * MAP_SCALE, (32.4 - lat) * MAP_SCALE];

/** منحنى بين مدينتين ينحني قليلاً ليبدو كمسار */
function routePath(from, to) {
  const [x1, y1] = project(MAP_CITIES[from]);
  const [x2, y2] = project(MAP_CITIES[to]);
  const curve = 0.18;
  const cx = (x1 + x2) / 2 - (y2 - y1) * curve;
  const cy = (y1 + y2) / 2 + (x2 - x1) * curve;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function saudiMap() {
  const outline = KSA_OUTLINE.map(point =>
    project({ lon: point[0], lat: point[1] })
      .map(n => n.toFixed(1))
      .join(',')
  );

  const routes = MAP_ROUTES.map(([from, to, carrierId], i) => {
    const path = routePath(from, to);
    const color = findCarrier(carrierId).color;
    const duration = 3 + (i % 4);
    const motion = REDUCED_MOTION
      ? ''
      : `<circle r="7" fill="${color}" stroke="#fff" stroke-width="2.5">
           <animateMotion dur="${duration}s" begin="-${(i * 0.45).toFixed(2)}s" repeatCount="indefinite" path="${path}"/>
         </circle>`;
    return `<path d="${path}" class="mroute" stroke="${color}"/>${motion}`;
  }).join('');

  const cities = Object.entries(MAP_CITIES)
    .map(([name, city]) => {
      const [x, y] = project(city);
      const radius = 5 + city.volume * 2.2;
      const pulse =
        city.hub && !REDUCED_MOTION
          ? `<circle cx="${x}" cy="${y}" r="${radius}" class="mpulse"/>`
          : '';
      // موضع اسم المدينة: فوقها افتراضياً، أو بجانبها للمدن المتقاربة (جدة ومكة والطائف)
      const label = {
        above: { lx: x, ly: y - radius - 8, anchor: 'middle' },
        below: { lx: x, ly: y + radius + 26, anchor: 'middle' },
        left: { lx: x - radius - 8, ly: y + 8, anchor: 'end' },
        right: { lx: x + radius + 8, ly: y + 8, anchor: 'start' },
      }[city.label || 'above'];
      return `
      ${pulse}
      <circle cx="${x}" cy="${y}" r="${radius}" class="mcity ${city.hub ? 'hub' : ''}"/>
      <text x="${label.lx}" y="${label.ly}" text-anchor="${label.anchor}" class="mlabel">${name}</text>`;
    })
    .join('');

  return `
    <svg viewBox="-20 -30 900 700" class="ksa" role="img" aria-label="خريطة الشحنات بين مدن المملكة">
      <polygon points="${outline.join(' ')}" class="mland"/>
      ${routes}
      ${cities}
    </svg>`;
}

/** عداد "شحنات اليوم" يزيد كل ثانيتين ليحاكي الحركة الحية */
let liveCounterTimer = 0;
function startLiveCounter() {
  clearInterval(liveCounterTimer);
  let count = 1284;
  const el = $('#liveCount');
  if (!el || REDUCED_MOTION) return;
  liveCounterTimer = setInterval(() => {
    if (!document.body.contains(el)) return clearInterval(liveCounterTimer);
    count += 1 + Math.floor(Math.random() * 3);
    el.textContent = formatNumber(count);
  }, 2000);
}

/* =====================================================================
 * 2) رسم الإيرادات (SVG يُرسم بحجم الشاشة الفعلي)
 * ===================================================================== */

let revenueChartObserver = null;

function drawRevenueChart() {
  const host = $('#revChart');
  if (!host) return;
  revenueChartObserver?.disconnect();

  const draw = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    const pad = { top: 16, right: 12, bottom: 28, left: 52 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const max = Math.max(...DAILY_STATS.map(d => d.revenue)) * 1.1;

    const x = i => pad.left + (i / (DAILY_STATS.length - 1)) * innerW;
    const y = value => pad.top + innerH - (value / max) * innerH;
    const line = key =>
      DAILY_STATS.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join(
        ' '
      );

    const gridLines = [0, 0.25, 0.5, 0.75, 1]
      .map(f => {
        const value = max * f;
        return `
        <line x1="${pad.left}" x2="${width - pad.right}" y1="${y(value)}" y2="${y(value)}" class="cgrid"/>
        <text x="${pad.left - 8}" y="${y(value) + 4}" class="caxis" text-anchor="end">${formatNumber(value / 1000)}k</text>`;
      })
      .join('');

    const step = width < 520 ? 10 : 5;
    const dateLabels = DAILY_STATS.map((d, i) =>
      i % step === 0 || i === DAILY_STATS.length - 1
        ? `<text x="${x(i)}" y="${height - 8}" class="caxis" text-anchor="middle">${d.date.getDate()}/${d.date.getMonth() + 1}</text>`
        : ''
    ).join('');

    host.innerHTML = `
      <svg width="${width}" height="${height}" direction="ltr">
        <defs>
          <linearGradient id="revFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="#0e9f6e" stop-opacity=".28"/>
            <stop offset="1" stop-color="#0e9f6e" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridLines}${dateLabels}
        <path d="${line('revenue')} L${x(DAILY_STATS.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" fill="url(#revFill)"/>
        <path d="${line('revenue')}" class="cline rev"/>
        <path d="${line('margin')}" class="cline mar"/>
        <line class="chover" y1="${pad.top}" y2="${pad.top + innerH}" visibility="hidden"/>
      </svg>
      <div class="ctip" hidden></div>`;

    // التلميح عند تمرير الماوس أو اللمس
    const svg = host.querySelector('svg');
    const hoverLine = host.querySelector('.chover');
    const tip = host.querySelector('.ctip');
    svg.onpointermove = event => {
      const box = svg.getBoundingClientRect();
      const i = Math.round(
        ((event.clientX - box.left - pad.left) / innerW) * (DAILY_STATS.length - 1)
      );
      const d = DAILY_STATS[Math.max(0, Math.min(DAILY_STATS.length - 1, i))];
      const px = x(DAILY_STATS.indexOf(d));
      hoverLine.setAttribute('x1', px);
      hoverLine.setAttribute('x2', px);
      hoverLine.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.style.left = Math.min(width - 170, Math.max(0, px - 80)) + 'px';
      tip.innerHTML = `<b>${d.date.getDate()}/${d.date.getMonth() + 1}</b>
        <span>المبيعات: ${formatSar(Math.round(d.revenue))}</span>
        <span>الهامش: ${formatSar(Math.round(d.margin))}</span>
        <span>الشحنات: ${d.shipments}</span>`;
    };
    svg.onpointerleave = () => {
      hoverLine.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    };
  };

  revenueChartObserver = new ResizeObserver(draw);
  revenueChartObserver.observe(host);
}

/* =====================================================================
 * لوحة الإدارة الرئيسية
 * ===================================================================== */

/** أرقام تجريبية لآخر 30 يوماً تُضاف إلى الشحنات الحالية */
const SAMPLE_MONTHLY_SHIPMENTS = { smsa: 41, aramex: 28, jt: 35, spl: 12, naqel: 19, redbox: 4 };

function carrierPerformanceTable() {
  const rows = CARRIERS.map(carrier => {
    const perf = CARRIER_PERFORMANCE[carrier.id];
    const count =
      shipments.filter(s => s.carrierId === carrier.id).length +
      SAMPLE_MONTHLY_SHIPMENTS[carrier.id];
    return { carrier, perf, count };
  }).sort((a, b) => b.count - a.count);

  return `
    <div class="perf">
      <div class="perf-h"><span>الشركة</span><span>الشحنات</span><span>نجاح التوصيل</span><span>في الموعد</span></div>
      ${rows
        .map(
          ({ carrier, perf, count }) => `
        <div class="perf-r">
          <span>${carrierLogo(carrier)}${carrier.name}</span>
          <span class="n">${count}</span>
          <span><i class="meter"><i style="width:${perf.success}%"></i></i><b class="n">${perf.success}%</b></span>
          <span><i class="meter"><i style="width:${perf.onTime}%;background:#b8f36b"></i></i><b class="n">${perf.onTime}%</b></span>
        </div>`
        )
        .join('')}
    </div>`;
}

adminPanels[''] = () => {
  const monthRevenue = DAILY_STATS.reduce((sum, d) => sum + d.revenue, 0);
  const monthMargin = DAILY_STATS.reduce((sum, d) => sum + d.margin, 0);
  const monthShipments = DAILY_STATS.reduce((sum, d) => sum + d.shipments, 0);
  const firstWeek = DAILY_STATS.slice(0, 7).reduce((s, d) => s + d.shipments, 0);
  const lastWeek = DAILY_STATS.slice(-7).reduce((s, d) => s + d.shipments, 0);
  const growth = Math.round(((lastWeek - firstWeek) / firstWeek) * 100);

  dashboardState.afterRender = () => {
    drawRevenueChart();
    startLiveCounter();
  };

  return (
    pageHeader(
      'لوحة الإدارة',
      'أداء المنصة لآخر 30 يوماً.',
      '<a class="btn pri" href="#admin-profit">حاسبة الأرباح</a>'
    ) +
    kpiCards([
      ['hl', formatSar(Math.round(monthMargin)), 'صافي هامش الربح'],
      ['', formatSar(Math.round(monthRevenue)), 'مبيعات الشحن'],
      ['', formatNumber(monthShipments), 'شحنة'],
      ['', '+' + growth + '%', 'نمو أسبوعي في الشحنات'],
    ]) +
    `<div class="mapcard card">
       <div class="ch">
         <h2>الشحنات الآن</h2>
         <span class="live"><i></i>مباشر · <b id="liveCount" class="n">1,284</b> شحنة اليوم</span>
       </div>
       <div class="mapwrap">${saudiMap()}</div>
       <div class="mlegend">${['smsa', 'aramex', 'jt', 'naqel', 'spl']
         .map(
           id =>
             `<span><i style="background:${findCarrier(id).color}"></i>${findCarrier(id).name}</span>`
         )
         .join('')}</div>
     </div>
     <div class="card">
       <div class="ch">
         <h2>المبيعات والهامش</h2>
         <span class="clegend"><i class="rev"></i>المبيعات <i class="mar"></i>الهامش</span>
       </div>
       <div class="chart" id="revChart"></div>
     </div>
     <div class="card"><h2>أداء شركات الشحن</h2>${carrierPerformanceTable()}</div>
     <p class="note">أرقام لوحة الإدارة عينة تجريبية للعرض.</p>`
  );
};

/* =====================================================================
 * 3) حاسبة الأرباح
 * ===================================================================== */

const SIMULATOR_INPUTS = [
  {
    key: 'shipments',
    label: 'الشحنات شهرياً',
    min: 500,
    max: 50000,
    step: 500,
    value: 5000,
    format: formatNumber,
  },
  {
    key: 'margin',
    label: 'متوسط هامشك على الشحنة',
    min: 1,
    max: 10,
    step: 0.5,
    value: 4,
    format: v => formatSar(v),
  },
  {
    key: 'subscribers',
    label: 'مشتركو الباقة الاحترافية',
    min: 0,
    max: 1000,
    step: 10,
    value: 120,
    format: formatNumber,
  },
  {
    key: 'growth',
    label: 'النمو الشهري المتوقع',
    min: 0,
    max: 15,
    step: 1,
    value: 5,
    format: v => v + '%',
  },
  {
    key: 'costs',
    label: 'التكاليف التشغيلية شهرياً',
    min: 0,
    max: 200000,
    step: 5000,
    value: 40000,
    format: v => formatSar(v),
  },
];
const PRO_PLAN_PRICE = 99;
const simulatorValues = Object.fromEntries(SIMULATOR_INPUTS.map(input => [input.key, input.value]));

/** صافي الربح لكل شهر من الـ12 شهراً القادمة */
function projectProfit({ shipments, margin, subscribers, growth, costs }) {
  return Array.from({ length: 12 }, (_, month) => {
    const factor = (1 + growth / 100) ** month;
    const revenue = shipments * factor * margin + subscribers * factor * PRO_PLAN_PRICE;
    return { month: month + 1, revenue, net: revenue - costs };
  });
}

function updateSimulator() {
  SIMULATOR_INPUTS.forEach(input => {
    $(`#sim-${input.key}-out`).textContent = input.format(simulatorValues[input.key]);
  });

  const months = projectProfit(simulatorValues);
  const first = months[0];
  const yearNet = months.reduce((sum, m) => sum + m.net, 0);
  const breakEven = months.find(m => m.net > 0);
  const maxAbs = Math.max(...months.map(m => Math.abs(m.net)), 1);

  $('#simMonthly').textContent = formatSar(Math.round(first.net));
  $('#simYear').textContent = formatSar(Math.round(yearNet));
  $('#simBreakeven').textContent = breakEven ? `الشهر ${breakEven.month}` : 'خلال أكثر من سنة';
  $('#simFormula').textContent =
    `${formatNumber(simulatorValues.shipments)} شحنة × ${formatSar(simulatorValues.margin)} + ` +
    `${formatNumber(simulatorValues.subscribers)} مشترك × ${PRO_PLAN_PRICE} ر.س − ${formatSar(simulatorValues.costs)} تكاليف`;

  $('#simBars').innerHTML = months
    .map(
      m => `
    <div class="sbar ${m.net < 0 ? 'neg' : ''}" title="الشهر ${m.month}: ${formatSar(Math.round(m.net))}">
      <i style="height:${(Math.abs(m.net) / maxAbs) * 100}%"></i>
      <span>${m.month}</span>
    </div>`
    )
    .join('');
}

adminPanels.profit = () => {
  dashboardState.afterRender = updateSimulator;

  const sliders = SIMULATOR_INPUTS.map(
    input => `
    <label class="sim-in">
      <span>${input.label} <b id="sim-${input.key}-out" class="n"></b></span>
      <input type="range" class="rng" data-sim="${input.key}" min="${input.min}" max="${input.max}"
             step="${input.step}" value="${simulatorValues[input.key]}">
    </label>`
  ).join('');

  return (
    pageHeader('حاسبة الأرباح', 'حرّك المؤشرات وشاهد أرباح المنصة المتوقعة خلال سنة.') +
    `<div class="sim">
       <div class="card">${sliders}</div>
       <div class="sim-out">
         <div class="kpi hl"><b id="simMonthly"></b><span>صافي الربح في الشهر الأول</span></div>
         <div class="kpis" style="margin:14px 0">
           <div class="kpi"><b id="simYear"></b><span>صافي ربح السنة الأولى</span></div>
           <div class="kpi"><b id="simBreakeven"></b><span>نقطة التعادل</span></div>
         </div>
         <div class="card">
           <h2>صافي الربح شهراً بشهر</h2>
           <div class="sbars" id="simBars"></div>
           <p class="note" id="simFormula"></p>
         </div>
       </div>
     </div>
     <p class="note">تقديرات افتراضية للمساعدة في اتخاذ القرار، وليست وعداً بأرباح فعلية.</p>`
  );
};
