/**
 * شحنتي — نموذج أولي
 * storage.js: حفظ البيانات في المتصفح (localStorage) حتى لا تضيع عند إعادة تحميل الصفحة.
 *
 * ⚠️ البيانات تُحفظ في هذا المتصفح وهذا الجهاز فقط، ولا يراها أي مستخدم آخر.
 * في النسخة الفعلية تُحفظ في قاعدة بيانات PostgreSQL على الخادم (انظر database/schema.sql).
 */

const STORAGE_KEY = 'shahnati_db_v3';
let lastSavedAt = null;
let isResetting = false; // يمنع إعادة الحفظ أثناء إعادة الضبط

/** كل البيانات القابلة للحفظ في كائن واحد */
function snapshot() {
  return {
    version: 3,
    savedAt: new Date().toISOString(),
    awbSequence,
    users: USERS,
    merchants,
    orders,
    shipments,
    ledger,
    warehouses,
    products,
    stockMovements,
    tickets,
    notifications,
    automations,
    customRules,
    rewards,
    disabledCarriers: [...disabledCarriers],
    // من الشركات والمتاجر نحفظ ما يتغير فقط
    carriers: CARRIERS.map(({ id, margin, active }) => ({ id, margin, active })),
    stores: STORES.map(({ name, connected }) => ({ name, connected })),
  };
}

function saveData() {
  if (isResetting) return;
  try {
    const data = snapshot();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    lastSavedAt = data.savedAt;
  } catch {
    // التخزين غير متاح (وضع التصفح الخاص مثلاً)، فنكمل بدون حفظ
  }
}

/** استبدال محتوى مصفوفة ثابتة (const) بمحتوى جديد */
const replaceArray = (target, items) => target.splice(0, target.length, ...items);

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);

    replaceArray(USERS, data.users);
    replaceArray(merchants, data.merchants);
    replaceArray(shipments, data.shipments);
    replaceArray(ledger, data.ledger);
    orders = data.orders;
    // مصفوفات النسخة 3 (قد لا توجد في بيانات أقدم)
    const arrays = {
      warehouses,
      products,
      stockMovements,
      tickets,
      notifications,
      automations,
      customRules,
    };
    Object.entries(arrays).forEach(([key, target]) => data[key] && replaceArray(target, data[key]));
    if (data.rewards) Object.assign(rewards, data.rewards);
    (data.disabledCarriers || []).forEach(id => disabledCarriers.add(id));
    awbSequence = data.awbSequence;

    data.carriers.forEach(saved => {
      const carrier = findCarrier(saved.id);
      if (carrier) Object.assign(carrier, saved);
    });
    data.stores.forEach(saved => {
      const store = STORES.find(s => s.name === saved.name);
      if (store) store.connected = saved.connected;
    });

    lastSavedAt = data.savedAt;
  } catch {
    // بيانات تالفة أو قديمة: نبدأ بالبيانات التجريبية
  }
}

/** حذف كل ما حُفظ والعودة للبيانات التجريبية */
function resetData() {
  isResetting = true;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // تجاهل
  }
  location.reload();
}

/* =====================================================================
 * التصدير
 * ===================================================================== */

const exportJson = () => JSON.stringify(snapshot(), null, 2);

/** تنزيل كل البيانات كملف JSON */
function downloadData() {
  const blob = new Blob([exportJson()], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `shahnati-data-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  toast('بدأ تنزيل ملف البيانات');
}

/** نسخ البيانات (بديل التنزيل إن كان المتصفح يمنعه) */
async function copyData() {
  try {
    await navigator.clipboard.writeText(exportJson());
    toast('نُسخت البيانات، الصقها في أي ملف نصي');
  } catch {
    toast('المتصفح منع النسخ، جرّب زر التنزيل');
  }
}
