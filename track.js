/**
 * شحنتي — نموذج أولي
 * track.js: صفحة تتبع الشحنة للعميل النهائي (#track) — لا تحتاج تسجيل دخول.
 */

function renderTracking(trackingNumber) {
  const result = $('#tres');

  if (!trackingNumber) {
    result.innerHTML = '<div class="empty">أدخل رقم التتبع. جرّب SH7020413</div>';
    return;
  }

  const shipment = shipments.find(s => s.awb === trackingNumber.toUpperCase());
  if (!shipment) {
    result.innerHTML = `<div class="empty">لم نجد شحنة بالرقم ${escapeHtml(trackingNumber)}</div>`;
    return;
  }

  const timeline = STATUS_STEPS.map((step, i) => {
    const classes = [i <= shipment.status ? 'done' : '', i === shipment.status ? 'now' : ''].join(
      ' '
    );
    const isCurrent = i === shipment.status && shipment.status < DELIVERED;
    return `
      <li class="${classes}">
        <b>${step}</b>
        ${isCurrent ? '<br><span class="note">آخر تحديث اليوم</span>' : ''}
      </li>`;
  }).join('');

  result.innerHTML = `
    <div class="row">
      <div>
        <span class="note">رقم التتبع</span><br>
        <b style="font-size:22px">${shipment.awb}</b>
      </div>
      ${statusTag(shipment)}
    </div>
    <p style="margin:12px 0 0">
      من <b>متجر ريحانة للعطور</b> إلى <b>${shipment.city}</b> عبر ${findCarrier(shipment.carrierId).name}
    </p>
    ${etaLine(shipment)}
    <ol class="tl">${timeline}</ol>
    ${
      shipment.status === OUT_FOR_DELIVERY
        ? '<button class="pri" style="width:100%">تواصل مع المندوب</button>'
        : ''
    }`;
}

/** الموعد المتوقع وتوقع التأخير من النموذج */
function etaLine(shipment) {
  const prediction = predictDelay(shipment);
  if (!prediction) return '';
  const risk =
    prediction.probability >= 35
      ? ` <span class="tag ai">⏱ احتمال تأخير ${prediction.probability}%</span>`
      : '';
  return `<div class="eta">الوصول المتوقع: <b>${prediction.expected}</b>${risk}</div>`;
}

$('#tf').addEventListener('submit', event => {
  event.preventDefault();
  renderTracking($('#tn').value.trim());
});
