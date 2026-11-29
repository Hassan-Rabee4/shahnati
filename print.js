/**
 * شحنتي — نموذج أولي
 * print.js: طباعة البوالص بمقاس A6 (10×15 سم) للطابعات الحرارية، والفواتير.
 *
 * يعتمد على طباعة المتصفح: من نافذة الطباعة اختر «حفظ كـ PDF» لتحصل على ملف PDF.
 * نافذة الطباعة نفسها في CSS (قسم الطباعة): تُخفى الصفحة كلها ويظهر #printArea فقط.
 */

function printableLabel(shipment) {
  const carrier = findCarrier(shipment.carrierId);
  return `
    <section class="plabel">
      <header>
        <b>شحنتي</b>
        ${carrierLogo(carrier)}
      </header>
      <div class="pcode">${barcode(shipment.awb)}<span>${shipment.awb}</span></div>
      <div class="pgrid">
        <div><small>من</small><b>متجر ريحانة للعطور</b><span>مكة المكرمة · 0500000000</span></div>
        <div><small>إلى</small><b>${escapeHtml(shipment.customer)}</b><span>${shipment.city} · ${escapeHtml(shipment.phone || '')}</span></div>
      </div>
      <div class="pfoot">
        <div>
          <small>الدفع</small>
          <b>${shipment.cod ? 'تحصيل ' + formatSar(shipment.cod) : 'مدفوع مسبقاً'}</b>
          <small>${shipment.date} · ${carrier.name}</small>
        </div>
        ${qrSvg(TRACKING_BASE_URL + shipment.awb, 90)}
      </div>
    </section>`;
}

function printHtml(html) {
  $('#printArea').innerHTML = html;
  document.body.classList.add('printing');
  const cleanup = () => {
    document.body.classList.remove('printing');
    $('#printArea').innerHTML = '';
  };
  // داخل عارض Claude تُمنع الطباعة؛ تعمل عند فتح الموقع من GitHub Pages أو مباشرة في المتصفح
  if (window.self !== window.top) toast('إن لم تظهر نافذة الطباعة، افتح الموقع مباشرة في المتصفح');
  setTimeout(() => {
    window.print();
    setTimeout(cleanup, 500);
  }, 50);
}

function printLabels(awbs) {
  const list = awbs.map(awb => shipments.find(s => s.awb === awb)).filter(Boolean);
  if (!list.length) return toast('لا توجد بوالص للطباعة');
  printHtml(list.map(printableLabel).join(''));
}

/** طباعة بوالص اليوم التي لم يستلمها المندوب بعد */
function printPendingLabels() {
  printLabels(shipments.filter(s => s.status === 0 && !s.returned).map(s => s.awb));
}

function printInvoice() {
  printHtml(`<section class="pinvoice">${$('#invoiceDoc').outerHTML}</section>`);
}
