/**
 * شحنتي — نموذج أولي
 * wallet.js: محفظة التاجر:
 *   - دفتر قيود (Ledger): كل عملية مالية سطر لا يُعدّل، والرصيد = مجموع القيود
 *   - شحن الرصيد (محاكاة الدفع)
 *   - تسويات الدفع عند الاستلام
 *   - الفاتورة الضريبية الإلكترونية برمز QR بصيغة هيئة الزكاة والضريبة والجمارك
 */

const VAT_RATE = 0.15;
const COD_FEE_RATE = 0.01; // رسوم تحصيل 1%
const TOPUP_AMOUNTS = [100, 500, 1000, 2500];

/** بيانات المنصة في الفاتورة (الرقم الضريبي تجريبي بصيغة صحيحة: 15 رقماً يبدأ وينتهي بـ 3) */
const SELLER = { name: 'شحنتي للخدمات اللوجستية', vatNumber: '300000000000003' };

// prettier-ignore
const ledger = [
  { date: '20 نوفمبر', type: 'topup',  label: 'شحن رصيد عبر مدى',                     amount: 1000 },
  { date: '23 نوفمبر', type: 'charge', label: 'شحنة SH7020377 · أرامكس',              amount: -21 },
  { date: '24 نوفمبر', type: 'charge', label: 'شحنة SH7020398 · J&T',                 amount: -16 },
  { date: '25 نوفمبر', type: 'cod',    label: 'تسوية الدفع عند الاستلام (3 شحنات)',  amount: 342.5 },
  { date: '26 نوفمبر', type: 'charge', label: 'شحنة SH7020413 · سمسا',                amount: -19 },
  { date: '27 نوفمبر', type: 'charge', label: 'شحنة SH7020351 · ناقل',                amount: -20 },
];

const walletBalance = () => ledger.reduce((sum, entry) => sum + entry.amount, 0);

function addLedgerEntry(type, label, amount) {
  ledger.push({ date: '28 نوفمبر', type, label, amount });
}

/** يُستدعى عند تسليم شحنة فيها دفع عند الاستلام */
function settleCod(shipment) {
  if (!shipment.cod) return;
  const net = shipment.cod * (1 - COD_FEE_RATE);
  addLedgerEntry('cod', `تحصيل الدفع عند الاستلام ${shipment.awb} (بعد رسوم 1%)`, net);
}

/* =====================================================================
 * صفحة المحفظة (لوحة التاجر ← المحفظة)
 * ===================================================================== */

const LEDGER_ICONS = { topup: '＋', charge: '−', cod: '⇄' };

merchantPanels.wallet = () => {
  const charges = ledger.filter(e => e.type === 'charge').reduce((s, e) => s - e.amount, 0);
  const codTotal = ledger.filter(e => e.type === 'cod').reduce((s, e) => s + e.amount, 0);

  const entries = [...ledger]
    .reverse()
    .map(
      entry => `
    <div class="led ${entry.amount < 0 ? 'out' : 'in'}">
      <span class="led-ic">${LEDGER_ICONS[entry.type]}</span>
      <div><b>${escapeHtml(entry.label)}</b><small>${entry.date}</small></div>
      <b class="n">${entry.amount > 0 ? '+' : ''}${formatSar(entry.amount)}</b>
    </div>`
    )
    .join('');

  return (
    pageHeader(
      'المحفظة',
      'رصيدك، وعملياتك، وتسويات الدفع عند الاستلام.',
      '<button class="pri" id="invoiceBtn">الفاتورة الضريبية</button>'
    ) +
    `<div class="wallet">
       <div class="wcard">
         <span>الرصيد المتاح</span>
         <b class="n">${formatSar(walletBalance())}</b>
         <div class="wtop">${TOPUP_AMOUNTS.map(a => `<button data-topup="${a}">+${a}</button>`).join('')}</div>
         <small>اشحن رصيدك عبر مدى أو Apple Pay أو التحويل البنكي</small>
       </div>
       ${kpiCards([
         ['', formatSar(charges), 'مصروف الشحن هذا الشهر'],
         ['', formatSar(codTotal), 'تحصيلات الدفع عند الاستلام'],
       ])}
     </div>
     <div class="card"><h2>سجل العمليات</h2><div class="ledger">${entries}</div></div>`
  );
};

/* =====================================================================
 * شحن الرصيد (محاكاة بوابة الدفع)
 * ===================================================================== */

function showTopup(amount) {
  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>شحن الرصيد</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <div class="pay">
      <span>المبلغ</span>
      <b class="n">${formatSar(amount)}</b>
    </div>
    <div class="paym">
      <label><input type="radio" name="pm" checked> مدى</label>
      <label><input type="radio" name="pm"> Apple Pay</label>
      <label><input type="radio" name="pm"> بطاقة ائتمانية</label>
    </div>
    <button class="pri" data-confirm-topup="${amount}" style="width:100%;min-height:50px">ادفع ${formatSar(amount)}</button>
    <p class="note">محاكاة: لا يتم خصم أي مبلغ. في النسخة الفعلية يُحوَّل التاجر لبوابة دفع معتمدة.</p>`;
  openModal();
}

function confirmTopup(amount) {
  addLedgerEntry('topup', 'شحن رصيد عبر مدى', amount);
  closeModal();
  refreshDashboard();
  toast(`أُضيف ${formatSar(amount)} إلى محفظتك`);
}

/* =====================================================================
 * الفاتورة الضريبية الإلكترونية
 * رمز QR بصيغة TLV (Tag-Length-Value) المعتمدة في المرحلة الأولى من «فاتورة»:
 *   1 اسم البائع · 2 الرقم الضريبي · 3 وقت الفاتورة · 4 الإجمالي مع الضريبة · 5 مبلغ الضريبة
 * ===================================================================== */

function zatcaTlvBase64(fields) {
  const encoder = new TextEncoder();
  const bytes = [];
  fields.forEach((value, i) => {
    const encoded = encoder.encode(String(value));
    bytes.push(i + 1, encoded.length, ...encoded);
  });
  return btoa(String.fromCharCode(...bytes));
}

/** رسم رمز QR كـ SVG باستخدام مكتبة QRCode (js/vendor/qrcode.js) */
function qrSvg(text, size = 132) {
  const { QRCode, ErrorCorrectLevel } = window.QRCodeLib;
  const qr = new QRCode(-1, ErrorCorrectLevel.M);
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quiet = 4; // هامش أبيض حول الرمز يحتاجه القارئ
  let cells = '';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) cells += `M${col + quiet} ${row + quiet}h1v1h-1z`;
    }
  }
  const total = count + quiet * 2;
  return `<svg class="qr" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">
            <rect width="${total}" height="${total}" fill="#fff"/><path d="${cells}" fill="#000"/></svg>`;
}

function showInvoice() {
  const lines = ledger
    .filter(e => e.type === 'charge')
    .map(e => ({ label: e.label, amount: -e.amount }));
  renderInvoice(lines, 'INV-2026-11-0042', new Date().toLocaleDateString('ar-SA-u-nu-latn'));
}

/** يرسم فاتورة ضريبية لأي بنود {label, amount} (المبالغ شاملة الضريبة) */
function renderInvoice(lines, number, dateLabel) {
  const total = lines.reduce((sum, e) => sum + e.amount, 0);
  const subtotal = total / (1 + VAT_RATE);
  const vat = total - subtotal;
  const issuedAt = new Date().toISOString().slice(0, 19) + 'Z';

  const qr = qrSvg(
    zatcaTlvBase64([SELLER.name, SELLER.vatNumber, issuedAt, total.toFixed(2), vat.toFixed(2)])
  );

  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>الفاتورة الضريبية</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <div class="invoice" id="invoiceDoc">
      <div class="inv-h">
        <div>
          <b>فاتورة ضريبية مبسطة</b>
          <small>رقم الفاتورة: ${number} · ${dateLabel}</small>
        </div>
        ${qr}
      </div>
      <dl>
        <dt>البائع</dt><dd>${SELLER.name}</dd>
        <dt>الرقم الضريبي</dt><dd class="n">${SELLER.vatNumber}</dd>
        <dt>العميل</dt><dd>${escapeHtml(currentUser.name)}</dd>
      </dl>
      <table class="dbt">
        <thead><tr><th>الخدمة</th><th>المبلغ</th></tr></thead>
        <tbody>${lines.map(e => `<tr><td>${escapeHtml(e.label)}</td><td class="n">${formatSar(e.amount)}</td></tr>`).join('')}</tbody>
      </table>
      <div class="inv-t">
        <span>الإجمالي قبل الضريبة</span><b class="n">${formatSar(subtotal)}</b>
        <span>ضريبة القيمة المضافة 15%</span><b class="n">${formatSar(vat)}</b>
        <span>الإجمالي شامل الضريبة</span><b class="n big">${formatSar(total)}</b>
      </div>
    </div>
    <button class="pri" id="printInvoice" style="width:100%;margin-top:12px">طباعة / حفظ PDF</button>
    <p class="note">رمز QR يحتوي بيانات الفاتورة بصيغة هيئة الزكاة والضريبة والجمارك ويُقرأ بتطبيقها. الرقم الضريبي تجريبي.</p>`;
  openModal();
}
