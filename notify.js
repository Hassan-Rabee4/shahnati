/**
 * شحنتي — نموذج أولي
 * notify.js: رسائل واتساب التي تصل العميل عند كل تحديث لشحنته، مع معاينة بشكل المحادثة.
 *
 * في النسخة الفعلية تُرسل عبر WhatsApp Business API بقوالب معتمدة من Meta.
 */

const TRACKING_BASE_URL = 'https://shahnati.sa/t/';

/** نص الرسالة حسب حالة الشحنة */
function shipmentMessage(shipment) {
  const carrier = findCarrier(shipment.carrierId).name;
  const link = TRACKING_BASE_URL + shipment.awb;
  const eta = predictDelay(shipment)?.expected;

  if (shipment.returned) {
    return `مرحباً ${shipment.customer}\nتم تسجيل طلب إرجاع شحنتك ${shipment.awb}، وسيتواصل معك المندوب لاستلامها.`;
  }

  const templates = [
    `مرحباً ${shipment.customer} 👋\nتم شحن طلبك من متجر ريحانة للعطور مع ${carrier} 📦\nرقم التتبع: ${shipment.awb}\nتابع شحنتك: ${link}`,
    `استلم المندوب شحنتك ${shipment.awb} وهي في الطريق إلى مركز الفرز 🚚\nالوصول المتوقع: ${eta}\n${link}`,
    `شحنتك ${shipment.awb} وصلت مركز الفرز في ${shipment.city} 🏢\nالوصول المتوقع: ${eta}\n${link}`,
    `شحنتك ${shipment.awb} خرجت للتوصيل اليوم 🛵${shipment.cod ? `\nفضلاً جهّز مبلغ ${formatSar(shipment.cod)} للدفع عند الاستلام.` : ''}\n${link}`,
    `تم توصيل شحنتك ${shipment.awb} ✅\nشكراً لتسوقك من متجر ريحانة للعطور.\nقيّم تجربة التوصيل: ${link}/rate`,
  ];
  return templates[shipment.status];
}

/** تحويل الروابط في الرسالة إلى روابط ملونة، والأسطر إلى <br> */
const formatMessage = text =>
  escapeHtml(text)
    .replace(/(https:\/\/\S+)/g, '<u>$1</u>')
    .replace(/\n/g, '<br>');

/** معاينة الرسالة بشكل محادثة على الجوال */
function showWhatsAppPreview(recipient, message, title = 'رسالة العميل') {
  const time = new Date().toLocaleTimeString('ar-SA-u-nu-latn', {
    hour: '2-digit',
    minute: '2-digit',
  });

  $('#mbody').innerHTML = `
    <div class="ch">
      <h2>${title}</h2>
      <button class="x" data-close aria-label="إغلاق">✕</button>
    </div>
    <p class="note" style="margin:0 0 12px">
      إلى: ${escapeHtml(recipient.customer)} · <span dir="ltr">${escapeHtml(recipient.phone || '05xxxxxxxx')}</span>
    </p>
    <div class="wa">
      <div class="wa-top">
        <span class="wa-av">ش</span>
        <div><b>شحنتي</b><small>حساب أعمال موثّق</small></div>
      </div>
      <div class="wa-chat">
        <div class="wa-msg">${formatMessage(message)}<span class="wa-time">${time} ✓✓</span></div>
      </div>
    </div>
    <p class="note">في النسخة الفعلية تُرسل تلقائياً عبر WhatsApp Business API عند كل تغيير في حالة الشحنة.</p>`;
  openModal();
}

function previewShipmentMessage(awb) {
  const shipment = shipments.find(s => s.awb === awb);
  showWhatsAppPreview(shipment, shipmentMessage(shipment));
}
